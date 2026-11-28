"""Authenticated account/project listings and transactional saved-note writes."""

from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Query, Response

from app.auth.principal import OnboardedPrincipalDep
from app.db.session import DbSessionDep
from app.repositories import notes
from app.repositories.projects import raise_api_error
from app.schemas.common import ErrorCode, PaginatedResponse
from app.schemas.notes import BrowserNote, Note, NoteEdit, NoteRevision, SavedAnswer, WrittenNote

router = APIRouter(tags=["notes"])
PageSize = Annotated[int, Query(ge=1, le=200)]
PROJECT_NOTES = "/projects/{project_id}/notes"


@router.get("/notes")
def account_notes(principal: OnboardedPrincipalDep, session: DbSessionDep,
                  cursor: str | None = None, limit: PageSize = 50) -> PaginatedResponse[Note]:
    return notes.list_notes(session, principal.id, None, cursor, limit)


@router.get(PROJECT_NOTES)
def project_notes(project_id: UUID, principal: OnboardedPrincipalDep, session: DbSessionDep,
                  cursor: str | None = None, limit: PageSize = 50) -> PaginatedResponse[Note]:
    return notes.list_notes(session, principal.id, project_id, cursor, limit)


@router.post(PROJECT_NOTES)
def create_note(project_id: UUID, body: WrittenNote | SavedAnswer, principal: OnboardedPrincipalDep, session: DbSessionDep) -> Note:
    with session.begin():
        return Note.model_validate(notes.create_note(session, principal.id, project_id, body))


@router.post(PROJECT_NOTES + "/transfer")
def transfer_note(project_id: UUID, body: BrowserNote, principal: OnboardedPrincipalDep, session: DbSessionDep) -> Note:
    if body.browser_account_id != principal.appwrite_user_id:
        raise_api_error(403, ErrorCode.FORBIDDEN, "The signed-in account changed. Refresh before transferring notes.")
    with session.begin():
        return Note.model_validate(notes.transfer_note(session, principal.id, project_id, body))


@router.patch(PROJECT_NOTES + "/{note_id}")
def edit_note(project_id: UUID, note_id: UUID, body: NoteEdit, principal: OnboardedPrincipalDep, session: DbSessionDep) -> Note:
    with session.begin():
        row = notes.note_for_edit(session, principal.id, project_id, note_id, body.revision)
        row.title, row.text = body.title, body.text
        row.revision += 1
        session.flush()
        return Note.model_validate(row)


@router.delete(PROJECT_NOTES + "/{note_id}", status_code=204)
def delete_note(project_id: UUID, note_id: UUID, body: NoteRevision, principal: OnboardedPrincipalDep, session: DbSessionDep) -> Response:
    with session.begin():
        session.delete(notes.note_for_edit(session, principal.id, project_id, note_id, body.revision))
    return Response(status_code=204)
