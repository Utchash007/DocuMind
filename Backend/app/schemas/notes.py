"""Saved notes, revision-checked edits, and per-browser v2 transfers."""

from datetime import datetime
from typing import Annotated
from uuid import UUID

from pydantic import AwareDatetime, Field, StringConstraints

from app.schemas.common import CamelModel, Citation, RequestModel

Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]
Content = Annotated[str, StringConstraints(min_length=1, pattern=r"\S")]
Revision = Annotated[int, Field(ge=1)]


class Note(CamelModel):
    id: UUID
    project_id: UUID
    source_message_id: UUID | None
    title: str
    text: str
    citations: list[Citation]
    created_at: datetime
    updated_at: datetime
    revision: Revision


class NoteCursor(CamelModel):
    updated_at: AwareDatetime
    id: UUID


class WrittenNote(RequestModel):
    id: UUID
    title: Title
    text: Content


class SavedAnswer(RequestModel):
    source_message_id: UUID
    title: Title


class NoteRevision(RequestModel):
    revision: Revision


class NoteEdit(NoteRevision):
    title: Title
    text: Content


class BrowserNote(WrittenNote):
    """Existing editable v2 content. Citation hints must match server evidence."""

    browser_account_id: Annotated[str, Field(min_length=1)]
    source_message_id: UUID | None = None
    created_at: AwareDatetime
    updated_at: AwareDatetime
    citations: list[Citation]
