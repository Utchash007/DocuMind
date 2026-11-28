"""Project ownership, saved-answer snapshots, and retry-safe browser transfers."""

from typing import Any
from uuid import UUID, uuid4, uuid5

from pydantic import ValidationError
from sqlalchemy import select, tuple_
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.db.models import Conversation, Message, Note, Project
from app.repositories.projects import get_owned_project_or_404, raise_api_error
from app.schemas.common import Citation, ErrorCode, PaginatedResponse, decode_cursor, encode_cursor
from app.schemas.notes import BrowserNote, NoteCursor, SavedAnswer, WrittenNote
from app.schemas.notes import Note as NoteDto


def list_notes(session: Session, user_id: UUID, project_id: UUID | None, cursor: str | None, limit: int) -> PaginatedResponse[NoteDto]:
    """Read one newest-first page across the account or within one live project."""
    query = select(Note).join(Project).where(Project.user_id == user_id, Project.deleted_at.is_(None))
    if project_id is not None:
        get_owned_project_or_404(session, user_id=user_id, project_id=project_id)
        query = query.where(Note.project_id == project_id)
    if cursor is not None:
        try:
            after = NoteCursor.model_validate(decode_cursor(cursor))
        except (ValueError, TypeError):
            raise_api_error(422, ErrorCode.VALIDATION_ERROR, "Invalid notes cursor.")
        query = query.where(tuple_(Note.updated_at, Note.id) < (after.updated_at, after.id))
    rows = session.scalars(query.order_by(Note.updated_at.desc(), Note.id.desc()).limit(limit + 1)).all()
    items = [NoteDto.model_validate(row) for row in rows[:limit]]
    next_cursor = None
    if len(rows) > limit:
        next_cursor = encode_cursor({"updatedAt": items[-1].updated_at.isoformat(), "id": str(items[-1].id)})
    return PaginatedResponse[NoteDto](items=items, next_cursor=next_cursor)


def _lock_project(session: Session, user_id: UUID, project_id: UUID) -> None:
    """Serialize note writes with other note writes and project tombstoning."""
    project = session.scalar(select(Project.id).where(
        Project.id == project_id, Project.user_id == user_id, Project.deleted_at.is_(None)
    ).with_for_update())
    if project is None:
        raise_api_error(404, ErrorCode.NOT_FOUND, "Project not found.")


def _source(session: Session, project_id: UUID, message_id: UUID) -> Message | None:
    """Resolve only assistant messages from this project; keep the source alive until commit."""
    return session.scalar(select(Message).join(Conversation).where(
        Conversation.project_id == project_id, Message.id == message_id, Message.role == "assistant"
    ).with_for_update(read=True, of=Message))


def _citations(message: Message) -> list[dict[str, Any]]:
    """Copy only supported, verified citation DTOs from the owned answer."""
    try:
        return [Citation.model_validate(item).model_dump(mode="json", by_alias=True) for item in message.citations or []]
    except ValidationError:
        raise_api_error(409, ErrorCode.CONFLICT, "This answer contains unsupported citations.")


def _insert(session: Session, note_id: UUID, project_id: UUID, **values: Any) -> Note:
    """Do not overwrite another note, including a client UUID collision in a different project."""
    row = session.scalar(insert(Note).values(id=note_id, project_id=project_id, **values)
                         .on_conflict_do_nothing().returning(Note))
    if row is None:
        raise_api_error(409, ErrorCode.CONFLICT, "This note identifier is already in use.")
    return row


def create_note(session: Session, user_id: UUID, project_id: UUID, data: WrittenNote | SavedAnswer) -> Note:
    """Create a handwritten note or bookmark the server's original answer exactly once."""
    _lock_project(session, user_id, project_id)
    if isinstance(data, SavedAnswer):
        message = _source(session, project_id, data.source_message_id)
        if message is None:
            raise_api_error(404, ErrorCode.NOT_FOUND, "Source answer not found.")
        saved = session.scalar(select(Note).where(Note.project_id == project_id, Note.source_message_id == message.id))
        if saved is not None:
            return saved
        return _insert(session, uuid4(), project_id, source_message_id=message.id,
                       title=data.title, text=message.content, citations=_citations(message))
    existing = session.scalar(select(Note).where(Note.id == data.id, Note.project_id == project_id))
    if existing is not None and existing.source_message_id is None and (existing.title, existing.text) == (data.title, data.text):
        return existing
    return _insert(session, data.id, project_id, title=data.title, text=data.text)


def transfer_note(session: Session, user_id: UUID, project_id: UUID, data: BrowserNote) -> Note:
    """Preserve device edits and dates without replacing newer server content or trusting browser evidence."""
    _lock_project(session, user_id, project_id)
    source_id = data.source_message_id
    note_id = uuid5(project_id, str(source_id)) if source_id else data.id
    browser_citations = [item.model_dump(mode="json", by_alias=True) for item in data.citations]
    source = _source(session, project_id, source_id) if source_id else None
    live_source_id = source.id if source else None
    match = Note.id == note_id
    if source_id:
        match = match | (Note.source_message_id == source_id)
    matches = session.scalars(select(Note).where(Note.project_id == project_id, match)).all()
    if matches:
        existing = matches[0]
        if (len(matches) == 1 and existing.source_message_id == live_source_id
                and (existing.title, existing.text, existing.citations) == (data.title, data.text, browser_citations)):
            return existing
        raise_api_error(409, ErrorCode.CONFLICT, "The account and browser have different versions of this note.")

    citations = _citations(source) if source else []
    if citations != browser_citations:
        raise_api_error(409, ErrorCode.CONFLICT, "The browser citations could not be verified against the source answer.")
    return _insert(session, note_id, project_id, title=data.title, text=data.text, citations=citations,
                   source_message_id=live_source_id, created_at=data.created_at, updated_at=data.updated_at)


def note_for_edit(session: Session, user_id: UUID, project_id: UUID, note_id: UUID, revision: int) -> Note:
    """Check project ownership and the editor's original revision in the write transaction."""
    _lock_project(session, user_id, project_id)
    row = session.scalar(select(Note).where(Note.id == note_id, Note.project_id == project_id).with_for_update())
    if row is None:
        raise_api_error(404, ErrorCode.NOT_FOUND, "Note not found.")
    if row.revision != revision:
        raise_api_error(409, ErrorCode.CONFLICT, "This note changed on another device. Reopen it to use the latest version.")
    return row
