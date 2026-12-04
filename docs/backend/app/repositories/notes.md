# `app/repositories/notes.py`

[Source](../../../../Backend/app/repositories/notes.py) · [Backend index](../../README.md) · [HTTP routes](../api/notes.md)

Database reads derive ownership from `notes.project_id → projects.user_id`. Writes take a project lock so two note operations on the same project cannot both decide to create or edit the same note. The caller owns the transaction. No method contacts Appwrite Storage, Chroma, or a model provider.

Unless noted otherwise, all parameters in the tables below are required and accept positional or keyword binding.

### `list_notes` → `PaginatedResponse[NoteDto]`

Return one page ordered by descending `(updated_at, id)`; use the extra row only to decide whether another page exists. A project-scoped request checks ownership even for an empty page. A malformed cursor yields `422`.

| Parameter | Annotation | Meaning |
| --- | --- | --- |
| `session` | `Session` | Request's SQLAlchemy session |
| `user_id` | `UUID` | Verified internal user |
| `project_id` | `UUID \| None` | One live project, or `None` for account-wide results |
| `cursor` | `str \| None` | Position from the preceding page |
| `limit` | `int` | Positive, bounded by the HTTP handler |

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-list-notes"></a>

[Current source: lines 18–35](../../../../Backend/app/repositories/notes.py#L18-L35)

```text
  18 | def list_notes(session: Session, user_id: UUID, project_id: UUID | None, cursor: str | None, limit: int) -> PaginatedResponse[NoteDto]:
  19 |     """Read one newest-first page across the account or within one live project."""
  20 |     query = select(Note).join(Project).where(Project.user_id == user_id, Project.deleted_at.is_(None))
  21 |     if project_id is not None:
  22 |         get_owned_project_or_404(session, user_id=user_id, project_id=project_id)
  23 |         query = query.where(Note.project_id == project_id)
  24 |     if cursor is not None:
  25 |         try:
  26 |             after = NoteCursor.model_validate(decode_cursor(cursor))
  27 |         except (ValueError, TypeError):
  28 |             raise_api_error(422, ErrorCode.VALIDATION_ERROR, "Invalid notes cursor.")
  29 |         query = query.where(tuple_(Note.updated_at, Note.id) < (after.updated_at, after.id))
  30 |     rows = session.scalars(query.order_by(Note.updated_at.desc(), Note.id.desc()).limit(limit + 1)).all()
  31 |     items = [NoteDto.model_validate(row) for row in rows[:limit]]
  32 |     next_cursor = None
  33 |     if len(rows) > limit:
  34 |         next_cursor = encode_cursor({"updatedAt": items[-1].updated_at.isoformat(), "id": str(items[-1].id)})
  35 |     return PaginatedResponse[NoteDto](items=items, next_cursor=next_cursor)
```

| Line | Operation |
| --- | --- |
| L18 | Accept a user scope, optional project and keyset pagination inputs. |
| L19 | Describe the two listing scopes. |
| L20 | Join notes to projects; require the caller's user UUID and exclude tombstones. |
| L21 | Check whether the caller requested a specific project. |
| L22 | Raise `404` if that project is not live and owned. |
| L23 | Further restrict notes to that project. |
| L24 | Apply a keyset boundary only when a cursor was supplied. |
| L25 | Start cursor decoding and validation. |
| L26 | Decode the opaque cursor and validate both the aware timestamp and UUID. |
| L27 | Catch a malformed encoding or invalid fields. |
| L28 | Return a structured validation error. |
| L29 | Keep rows strictly before the last `(updated_at, id)` tuple. |
| L30 | Read at most `limit + 1` rows in descending tuple order. |
| L31 | Validate only rows returned to the caller as public note DTOs. |
| L32 | Default to the last page. |
| L33 | Detect the lookahead row. |
| L34 | Encode the last *returned* row, leaving the lookahead row for the next page. |
| L35 | Build the typed page. |

<!-- END LINE WALKTHROUGH -->

### `_lock_project` → `None`

Obtain a row lock for an owned, live project until the caller commits or rolls back. An inaccessible project produces `404`.

| Parameter | Annotation | Meaning |
| --- | --- | --- |
| `session` | `Session` | Write transaction |
| `user_id`, `project_id` | `UUID` each | Verified owner and target project |

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk--lock-project"></a>

[Current source: lines 38–44](../../../../Backend/app/repositories/notes.py#L38-L44)

```text
  38 | def _lock_project(session: Session, user_id: UUID, project_id: UUID) -> None:
  39 |     """Serialize note writes with other note writes and project tombstoning."""
  40 |     project = session.scalar(select(Project.id).where(
  41 |         Project.id == project_id, Project.user_id == user_id, Project.deleted_at.is_(None)
  42 |     ).with_for_update())
  43 |     if project is None:
  44 |         raise_api_error(404, ErrorCode.NOT_FOUND, "Project not found.")
```

| Line | Operation |
| --- | --- |
| L38 | Accept the owner and project for a write. |
| L39 | Describe why writes take the project lock. |
| L40 | Select only the project's UUID. |
| L41 | Require the correct project, owner and live state. |
| L42 | Execute the query with `FOR UPDATE`. |
| L43 | Check whether a live owned row was found. |
| L44 | Reject writes to nonexistent or inaccessible projects identically. |

<!-- END LINE WALKTHROUGH -->

### `_source` → `Message | None`

Resolve a bookmark's assistant message within an already authorized project. Returns `None` for missing, wrong-role, or out-of-project messages.

| Parameter | Annotation | Meaning |
| --- | --- | --- |
| `session` | `Session` | Write transaction |
| `project_id`, `message_id` | `UUID` each | Authorized project and proposed source |

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk--source"></a>

[Current source: lines 47–51](../../../../Backend/app/repositories/notes.py#L47-L51)

```text
  47 | def _source(session: Session, project_id: UUID, message_id: UUID) -> Message | None:
  48 |     """Resolve only assistant messages from this project; keep the source alive until commit."""
  49 |     return session.scalar(select(Message).join(Conversation).where(
  50 |         Conversation.project_id == project_id, Message.id == message_id, Message.role == "assistant"
  51 |     ).with_for_update(read=True, of=Message))
```

| Line | Operation |
| --- | --- |
| L47 | Declare the optional ORM result. |
| L48 | Document the lifetime needed to copy evidence safely. |
| L49 | Resolve project membership through the message's conversation. |
| L50 | Match the project, message ID, and assistant role together. |
| L51 | Read with `FOR SHARE OF messages`, protecting the source until the transaction ends. |

<!-- END LINE WALKTHROUGH -->

### `_citations` → `list[dict[str, Any]]`

Copy the persisted source's evidence to JSON-safe wire dictionaries, preserving order. Unsupported historical data results in `409` rather than an invented citation.

| Parameter | Annotation | Meaning |
| --- | --- | --- |
| `message` | `Message` | Already scoped assistant answer |

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk--citations"></a>

[Current source: lines 54–59](../../../../Backend/app/repositories/notes.py#L54-L59)

```text
  54 | def _citations(message: Message) -> list[dict[str, Any]]:
  55 |     """Copy only supported, verified citation DTOs from the owned answer."""
  56 |     try:
  57 |         return [Citation.model_validate(item).model_dump(mode="json", by_alias=True) for item in message.citations or []]
  58 |     except ValidationError:
  59 |         raise_api_error(409, ErrorCode.CONFLICT, "This answer contains unsupported citations.")
```

| Line | Operation |
| --- | --- |
| L54 | Accept the answer whose evidence should be copied. |
| L55 | Identify the owned message as the source of evidence. |
| L56 | Begin checked conversion. |
| L57 | Validate each citation using the common DTO and serialize UUIDs and camelCase fields; null evidence becomes `[]`. |
| L58 | Catch a citation that the current schema cannot represent. |
| L59 | Reject the operation without copying partial evidence. |

<!-- END LINE WALKTHROUGH -->

### `_insert` → `Note`

Insert a new note, including generated defaults in the returned ORM row. A UUID or source uniqueness conflict returns `409` without overwriting or disclosing another note.

| Parameter | Annotation | Meaning |
| --- | --- | --- |
| `session` | `Session` | Write transaction |
| `note_id`, `project_id` | `UUID` each | Note identity and authorized parent |
| `**values` | `Any` | Variadic keyword arguments: validated row fields selected by the repository |

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk--insert"></a>

[Current source: lines 62–68](../../../../Backend/app/repositories/notes.py#L62-L68)

```text
  62 | def _insert(session: Session, note_id: UUID, project_id: UUID, **values: Any) -> Note:
  63 |     """Do not overwrite another note, including a client UUID collision in a different project."""
  64 |     row = session.scalar(insert(Note).values(id=note_id, project_id=project_id, **values)
  65 |                          .on_conflict_do_nothing().returning(Note))
  66 |     if row is None:
  67 |         raise_api_error(409, ErrorCode.CONFLICT, "This note identifier is already in use.")
  68 |     return row
```

| Line | Operation |
| --- | --- |
| L62 | Receive the note identity, project, and column values. |
| L63 | Document the non-overwrite rule. |
| L64 | Build the PostgreSQL insert with the scoped identifiers. |
| L65 | Execute `ON CONFLICT DO NOTHING RETURNING`; conflicts produce no row. |
| L66 | Detect that no insert occurred. |
| L67 | Return the generic conflict rather than reading an out-of-scope winner. |
| L68 | Return the row that was actually inserted. |

<!-- END LINE WALKTHROUGH -->

### `create_note` → `Note`

For bookmarks, the source UUID is the idempotency key and the persisted answer supplies the content. For handwritten notes, an equal replay uses the client's existing UUID; a differing payload cannot overwrite it.

| Parameter | Annotation | Meaning |
| --- | --- | --- |
| `session` | `Session` | Write transaction |
| `user_id`, `project_id` | `UUID` each | Verified internal owner and requested project |
| `data` | `WrittenNote \| SavedAnswer` | Validated creation body |

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-create-note"></a>

[Current source: lines 71–86](../../../../Backend/app/repositories/notes.py#L71-L86)

```text
  71 | def create_note(session: Session, user_id: UUID, project_id: UUID, data: WrittenNote | SavedAnswer) -> Note:
  72 |     """Create a handwritten note or bookmark the server's original answer exactly once."""
  73 |     _lock_project(session, user_id, project_id)
  74 |     if isinstance(data, SavedAnswer):
  75 |         message = _source(session, project_id, data.source_message_id)
  76 |         if message is None:
  77 |             raise_api_error(404, ErrorCode.NOT_FOUND, "Source answer not found.")
  78 |         saved = session.scalar(select(Note).where(Note.project_id == project_id, Note.source_message_id == message.id))
  79 |         if saved is not None:
  80 |             return saved
  81 |         return _insert(session, uuid4(), project_id, source_message_id=message.id,
  82 |                        title=data.title, text=message.content, citations=_citations(message))
  83 |     existing = session.scalar(select(Note).where(Note.id == data.id, Note.project_id == project_id))
  84 |     if existing is not None and existing.source_message_id is None and (existing.title, existing.text) == (data.title, data.text):
  85 |         return existing
  86 |     return _insert(session, data.id, project_id, title=data.title, text=data.text)
```

| Line | Operation |
| --- | --- |
| L71 | Accept either of the two validated creation bodies. |
| L72 | State the shared create-or-replay contract. |
| L73 | Validate and lock the project before looking for a prior save. |
| L74 | Select the bookmark path for `SavedAnswer`. |
| L75 | Look up the assistant answer in the project. |
| L76 | Detect a missing or inaccessible source. |
| L77 | Stop with `404`. |
| L78 | Look for an existing bookmark with this source. |
| L79 | Check for a previous save. |
| L80 | Return it without resetting user edits. |
| L81 | Allocate a fresh note UUID and link the source message. |
| L82 | Persist the requested title, the server's text, and validated source evidence. |
| L83 | For handwritten input, look up the client UUID within this project. |
| L84 | Accept a replay only for an unlinked note with matching title and text. |
| L85 | Return that persisted row. |
| L86 | Insert the handwritten note or report the key collision. |

<!-- END LINE WALKTHROUGH -->

### `transfer_note` → `Note`

Transfer one v2 browser note under the locked project. Insertion keeps edited content and original timestamps. A retry comparing equal to an existing snapshot returns it without updating its timestamps or revision. Disagreement about source, content, or evidence returns `409` so the browser retains its copy.

| Parameter | Annotation | Meaning |
| --- | --- | --- |
| `session` | `Session` | Write transaction |
| `user_id`, `project_id` | `UUID` each | Verified internal owner and requested project |
| `data` | `BrowserNote` | Snapshot whose Appwrite storage owner was checked by the route |

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-transfer-note"></a>

[Current source: lines 89–112](../../../../Backend/app/repositories/notes.py#L89-L112)

```text
  89 | def transfer_note(session: Session, user_id: UUID, project_id: UUID, data: BrowserNote) -> Note:
  90 |     """Preserve device edits and dates without replacing newer server content or trusting browser evidence."""
  91 |     _lock_project(session, user_id, project_id)
  92 |     source_id = data.source_message_id
  93 |     note_id = uuid5(project_id, str(source_id)) if source_id else data.id
  94 |     browser_citations = [item.model_dump(mode="json", by_alias=True) for item in data.citations]
  95 |     source = _source(session, project_id, source_id) if source_id else None
  96 |     live_source_id = source.id if source else None
  97 |     match = Note.id == note_id
  98 |     if source_id:
  99 |         match = match | (Note.source_message_id == source_id)
 100 |     matches = session.scalars(select(Note).where(Note.project_id == project_id, match)).all()
 101 |     if matches:
 102 |         existing = matches[0]
 103 |         if (len(matches) == 1 and existing.source_message_id == live_source_id
 104 |                 and (existing.title, existing.text, existing.citations) == (data.title, data.text, browser_citations)):
 105 |             return existing
 106 |         raise_api_error(409, ErrorCode.CONFLICT, "The account and browser have different versions of this note.")
 107 |
 108 |     citations = _citations(source) if source else []
 109 |     if citations != browser_citations:
 110 |         raise_api_error(409, ErrorCode.CONFLICT, "The browser citations could not be verified against the source answer.")
 111 |     return _insert(session, note_id, project_id, title=data.title, text=data.text, citations=citations,
 112 |                    source_message_id=live_source_id, created_at=data.created_at, updated_at=data.updated_at)
```

| Line | Operation |
| --- | --- |
| L89 | Receive the verified owner and validated browser snapshot. |
| L90 | State the two preservation rules: keep edits and trust only server evidence. |
| L91 | Serialize the transfer with competing writes to the live owned project. |
| L92 | Read the optional historical assistant-message UUID. |
| L93 | Derive a repeatable UUIDv5 for composite bookmark identities; keep handwritten UUIDs unchanged. |
| L94 | Normalize browser citation DTOs for comparison. |
| L95 | Resolve a proposed source only through the authorized project. |
| L96 | Record the live FK or `None` for a detached or handwritten note. |
| L97 | Match notes by the chosen note UUID. |
| L98 | Recognize a browser bookmark. |
| L99 | Also match a bookmark previously created normally, whose note UUID may differ. |
| L100 | Read matching IDs or sources inside this project only. Both keys are unique. |
| L101 | Handle an existing snapshot before attempting insertion. |
| L102 | Inspect the candidate row. |
| L103 | Require exactly one match and the same live or detached source. |
| L104 | Require equal title, Markdown, and ordered normalized citations. |
| L105 | Acknowledge the existing note without altering it. |
| L106 | Reject an ambiguous identity or a different version. |
| L108 | For a new row, take citations from the authorized answer, or an empty list without one. |
| L109 | Compare the server evidence against the browser list. |
| L110 | Keep unverifiable material out of PostgreSQL and report a conflict. |
| L111 | Insert the browser's title and edited text with server-derived evidence. |
| L112 | Attach the live source if present and preserve the two browser timestamps. |

<!-- END LINE WALKTHROUGH -->

### `note_for_edit` → `Note`

Return the locked note only if it is still the revision the caller saw. The [edit and delete handlers](../api/notes.md) perform their mutation in the same transaction.

| Parameter | Annotation | Meaning |
| --- | --- | --- |
| `session` | `Session` | Write transaction |
| `user_id`, `project_id`, `note_id` | `UUID` each | Verified owner, target project and note |
| `revision` | `int` | Positive revision captured when the editor or bookmark action began |

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-note-for-edit"></a>

[Current source: lines 115–123](../../../../Backend/app/repositories/notes.py#L115-L123)

```text
 115 | def note_for_edit(session: Session, user_id: UUID, project_id: UUID, note_id: UUID, revision: int) -> Note:
 116 |     """Check project ownership and the editor's original revision in the write transaction."""
 117 |     _lock_project(session, user_id, project_id)
 118 |     row = session.scalar(select(Note).where(Note.id == note_id, Note.project_id == project_id).with_for_update())
 119 |     if row is None:
 120 |         raise_api_error(404, ErrorCode.NOT_FOUND, "Note not found.")
 121 |     if row.revision != revision:
 122 |         raise_api_error(409, ErrorCode.CONFLICT, "This note changed on another device. Reopen it to use the latest version.")
 123 |     return row
```

| Line | Operation |
| --- | --- |
| L115 | Accept the expected revision along with the scoped identifiers. |
| L116 | Document that ownership and version are checked before mutation. |
| L117 | Lock the live project for the verified user. |
| L118 | Lock the note that matches both UUIDs. |
| L119 | Detect an inaccessible or deleted note. |
| L120 | Return `404`. |
| L121 | Compare the database revision with the caller's original revision. |
| L122 | Return `409` if another write has advanced the row. |
| L123 | Hand the still-locked ORM object to the caller. |

<!-- END LINE WALKTHROUGH -->
