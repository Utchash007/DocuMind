# `app/schemas/notes.py`

[Source](../../../../Backend/app/schemas/notes.py) · [Backend index](../../README.md) · [HTTP contract](../../../v2-contracts.md#saved-notes)

Defines the wire models for [saved-note routes](../api/notes.md). `CamelModel` reads ORM attributes and serializes camelCase. `RequestModel` also rejects unknown top-level fields. `Citation` is the shared verified-evidence shape from [common.md](common.md).

| Type | Fields and validation |
| --- | --- |
| `Title`, `Content`, `Revision` | Title: trim, then 1–120 characters. Markdown: at least one non-whitespace character, without stripping indentation. Revision: integer ≥1. |
| `Note` | Response: UUID `id` and `projectId`, nullable UUID `sourceMessageId`, `title`, `text`, `citations: list[Citation]`, `createdAt`, `updatedAt`, `revision`. No account identifier is exposed. |
| `NoteCursor` | Internal keyset position: timezone-aware `updatedAt` and UUID `id`. The client receives an opaque encoding. |
| `WrittenNote` | Stable client UUID `id`, validated `title`, and Markdown `text`. There is no client evidence field. |
| `SavedAnswer` | UUID `sourceMessageId` and `title`. The backend reads the answer and its citations from the owned project. |
| `NoteRevision` | Expected revision for deletion. |
| `NoteEdit` | Expected revision plus replacement `title` and `text`. |
| `BrowserNote` | Extends `WrittenNote` with nonempty `browserAccountId`, optional `sourceMessageId` (default `None`), timezone-aware `createdAt`/`updatedAt`, and a required citation list. The [repository](../repositories/notes.md) checks provenance before insertion. |

There are no locally defined methods or functions. Pydantic applies field and inherited model validation when constructing each DTO.
