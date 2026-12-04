# `app/api/notes.py`

[Source](../../../../Backend/app/api/notes.py) · [Backend index](../../README.md) · [HTTP contract](../../../v2-contracts.md#saved-notes)

The notes router exposes two lists and four mutations. `OnboardedPrincipalDep` supplies the verified identity and `DbSessionDep` provides a synchronous session. Each mutation validates its result inside a transaction; the context commits before FastAPI sends success and rolls back on error. The [repository](../repositories/notes.md) checks ownership, provenance, and revisions. Request and response fields are in [schemas/notes](../schemas/notes.md).

All parameters below are positional-or-keyword in Python. FastAPI binds path/query/body fields or injects dependencies as indicated. Parameters without a default are required.

### `account_notes` → `PaginatedResponse[Note]`

Returns one newest-first page across the caller’s live projects. An unknown or incomplete identity cannot list notes. A malformed cursor returns `422`.

| Parameter | Annotation / default | Binding |
| --- | --- | --- |
| `principal` | `OnboardedPrincipalDep` | Auth dependency |
| `session` | `DbSessionDep` | Database dependency |
| `cursor` | `str \| None = None` | Opaque query cursor |
| `limit` | `PageSize = 50` | Query integer from 1 to 200 |

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-account-notes"></a>

[Current source: lines 20–23](../../../../Backend/app/api/notes.py#L20-L23)

```text
  20 | @router.get("/notes")
  21 | def account_notes(principal: OnboardedPrincipalDep, session: DbSessionDep,
  22 |                   cursor: str | None = None, limit: PageSize = 50) -> PaginatedResponse[Note]:
  23 |     return notes.list_notes(session, principal.id, None, cursor, limit)
```

| Line | Operation |
| --- | --- |
| L20 | Register `GET /notes`. |
| L21 | Require the onboarded principal and request session. |
| L22 | Bind optional pagination inputs and declare the typed page response. |
| L23 | List by the internal user ID; passing `None` includes all their live projects. |

<!-- END LINE WALKTHROUGH -->

### `project_notes` → `PaginatedResponse[Note]`

Uses the same page format and ordering as `account_notes`. A missing, foreign, or tombstoned project returns `404`.

| Parameter | Annotation / default | Binding |
| --- | --- | --- |
| `project_id` | `UUID` | Project path segment |
| `principal` | `OnboardedPrincipalDep` | Auth dependency |
| `session` | `DbSessionDep` | Database dependency |
| `cursor` | `str \| None = None` | Query cursor |
| `limit` | `PageSize = 50` | Query integer from 1 to 200 |

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-project-notes"></a>

[Current source: lines 26–29](../../../../Backend/app/api/notes.py#L26-L29)

```text
  26 | @router.get(PROJECT_NOTES)
  27 | def project_notes(project_id: UUID, principal: OnboardedPrincipalDep, session: DbSessionDep,
  28 |                   cursor: str | None = None, limit: PageSize = 50) -> PaginatedResponse[Note]:
  29 |     return notes.list_notes(session, principal.id, project_id, cursor, limit)
```

| Line | Operation |
| --- | --- |
| L26 | Register GET on `/projects/{project_id}/notes`. |
| L27 | Bind the path UUID and inject both dependencies. |
| L28 | Validate the page arguments and declare the page of notes. |
| L29 | Restrict the listing by verified user and path project. |

<!-- END LINE WALKTHROUGH -->

### `create_note` → `Note`

Returns the persisted handwritten note or bookmark, including on a matching retry. A missing source returns `404`; conflicting note IDs return `409`.

| Parameter | Annotation | Binding |
| --- | --- | --- |
| `project_id` | `UUID` | Project path segment |
| `body` | `WrittenNote \| SavedAnswer` | One of the two creation bodies |
| `principal` | `OnboardedPrincipalDep` | Auth dependency |
| `session` | `DbSessionDep` | Database dependency |

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-create-note"></a>

[Current source: lines 32–35](../../../../Backend/app/api/notes.py#L32-L35)

```text
  32 | @router.post(PROJECT_NOTES)
  33 | def create_note(project_id: UUID, body: WrittenNote | SavedAnswer, principal: OnboardedPrincipalDep, session: DbSessionDep) -> Note:
  34 |     with session.begin():
  35 |         return Note.model_validate(notes.create_note(session, principal.id, project_id, body))
```

| Line | Operation |
| --- | --- |
| L32 | Register POST on the project notes collection. |
| L33 | Bind one validated body, the target project and the dependencies. |
| L34 | Start the write transaction. |
| L35 | Create or replay the row and convert it to its public DTO before leaving the transaction. |

<!-- END LINE WALKTHROUGH -->

### `transfer_note` → `Note`

Receives one browser snapshot. A stale account identity returns `403` before any note write. A conflict returns `409`; success acknowledges one saved note.

| Parameter | Annotation | Binding |
| --- | --- | --- |
| `project_id` | `UUID` | Project path segment |
| `body` | `BrowserNote` | Account, identity, content, dates and citation snapshot |
| `principal` | `OnboardedPrincipalDep` | Verified Appwrite ID and internal user ID |
| `session` | `DbSessionDep` | Database dependency |

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-transfer-note"></a>

[Current source: lines 38–43](../../../../Backend/app/api/notes.py#L38-L43)

```text
  38 | @router.post(PROJECT_NOTES + "/transfer")
  39 | def transfer_note(project_id: UUID, body: BrowserNote, principal: OnboardedPrincipalDep, session: DbSessionDep) -> Note:
  40 |     if body.browser_account_id != principal.appwrite_user_id:
  41 |         raise_api_error(403, ErrorCode.FORBIDDEN, "The signed-in account changed. Refresh before transferring notes.")
  42 |     with session.begin():
  43 |         return Note.model_validate(notes.transfer_note(session, principal.id, project_id, body))
```

| Line | Operation |
| --- | --- |
| L38 | Register the project-specific transfer POST. |
| L39 | Validate one browser snapshot and resolve the caller. |
| L40 | Compare the browser storage owner with the verified Appwrite account, not the internal UUID. |
| L41 | Reject a mismatch without touching the table. |
| L42 | Open one transaction for the matching account. |
| L43 | Pass the internal user ID to the ownership-checked transfer and return the validated row. |

<!-- END LINE WALKTHROUGH -->

### `edit_note` → `Note`

Changes the title and Markdown of the expected revision. Returns the updated note, or `404` for an inaccessible row and `409` for a stale revision.

| Parameter | Annotation | Binding |
| --- | --- | --- |
| `project_id`, `note_id` | `UUID` each | Project and note path segments |
| `body` | `NoteEdit` | New content and expected revision |
| `principal` | `OnboardedPrincipalDep` | Auth dependency |
| `session` | `DbSessionDep` | Database dependency |

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-edit-note"></a>

[Current source: lines 46–53](../../../../Backend/app/api/notes.py#L46-L53)

```text
  46 | @router.patch(PROJECT_NOTES + "/{note_id}")
  47 | def edit_note(project_id: UUID, note_id: UUID, body: NoteEdit, principal: OnboardedPrincipalDep, session: DbSessionDep) -> Note:
  48 |     with session.begin():
  49 |         row = notes.note_for_edit(session, principal.id, project_id, note_id, body.revision)
  50 |         row.title, row.text = body.title, body.text
  51 |         row.revision += 1
  52 |         session.flush()
  53 |         return Note.model_validate(row)
```

| Line | Operation |
| --- | --- |
| L46 | Register PATCH for an individual project note. |
| L47 | Bind both UUIDs, the edit body and dependencies. |
| L48 | Start the check-and-update transaction. |
| L49 | Lock the owned row and check the revision the editor saw. |
| L50 | Change only the title and Markdown body. |
| L51 | Advance the revision, preventing another edit of the old version. |
| L52 | Issue the update, including the ORM modification timestamp. |
| L53 | Validate the post-update row for the response. |

<!-- END LINE WALKTHROUGH -->

### `delete_note` → `Response`

Deletes one currently owned note and returns an empty `204` response. Missing rows return `404`; a stale revision returns `409` without deleting the new version.

| Parameter | Annotation | Binding |
| --- | --- | --- |
| `project_id`, `note_id` | `UUID` each | Project and note path segments |
| `body` | `NoteRevision` | JSON containing the expected revision |
| `principal` | `OnboardedPrincipalDep` | Auth dependency |
| `session` | `DbSessionDep` | Database dependency |

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-delete-note"></a>

[Current source: lines 56–60](../../../../Backend/app/api/notes.py#L56-L60)

```text
  56 | @router.delete(PROJECT_NOTES + "/{note_id}", status_code=204)
  57 | def delete_note(project_id: UUID, note_id: UUID, body: NoteRevision, principal: OnboardedPrincipalDep, session: DbSessionDep) -> Response:
  58 |     with session.begin():
  59 |         session.delete(notes.note_for_edit(session, principal.id, project_id, note_id, body.revision))
  60 |     return Response(status_code=204)
```

| Line | Operation |
| --- | --- |
| L56 | Register DELETE with success status 204. |
| L57 | Bind the target and expected revision. |
| L58 | Begin the transaction. |
| L59 | Mark the locked, revision-checked note for deletion; exiting commits it. |
| L60 | Return success after commit, with no body. |

<!-- END LINE WALKTHROUGH -->
