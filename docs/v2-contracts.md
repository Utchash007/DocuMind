# DocuMind v2 API contracts

FastAPI publishes its route and schema reference at `/docs` and `/openapi.json`. The web app calls the allowlisted routes through `/api/backend` with a session-bound credential. [Backend reference](backend/README.md) · [TypeScript DTOs](../Frontend/src/lib/api-types.ts).

## Direct PDF uploads

1. The browser posts to `/api/backend/projects/{projectId}/uploads/ticket` with a UUID `Idempotency-Key` and no file. Next.js checks the request origin and session and calls FastAPI’s `POST /projects/{projectId}/uploads/ticket` with a server-minted Appwrite JWT. FastAPI checks onboarding and project ownership and returns `200 {ticket}` with `Cache-Control: no-store`. Next.js adds `uploadUrl` from its configured API origin.
2. The browser posts multipart field `file` directly to `POST /projects/{projectId}/uploads` at that URL. It sends `Authorization: Upload <ticket>` and the same `Idempotency-Key`, without cross-origin cookies. This route is excluded from the Next.js allowlist. Keep the ticket in memory and out of URLs, logs and persistent storage.
3. The API verifies the signature and five-minute expiry, reloads the account, rechecks onboarding and project ownership, then runs the same PDF validation, reservation and private storage operations as `POST /projects/{projectId}/documents`. The original JWT-authenticated endpoint remains available. Both return `202 {document, job}`. Poll `GET /jobs/{jobId}` through the proxy for processing status.

Tickets authorize one user, project and request key. A ticket may be replayed until expiry, including after sign-out. Reusing a key with identical content returns the original pair. Different content returns `409`. Invalid, expired or mismatched tickets return `401`, incomplete onboarding returns `403`, and inaccessible projects return `404`. A missing or invalid UUID key or invalid PDF returns `422`. PDFs require extractable text and are limited to 25 MiB and 200 pages.

## Saved notes

Notes belong to a project; the live project's `user_id` determines ownership. Each route requires a verified, onboarded account. Foreign and deleted projects return `404`. All note responses contain `id`, `projectId`, nullable `sourceMessageId`, `title`, Markdown `text`, `citations`, ISO `createdAt` and `updatedAt`, and integer `revision` (initially `1`).

| Method and FastAPI path | Request and result |
| --- | --- |
| `GET /notes` | All notes in the caller's live projects, newest `updatedAt` then greatest UUID first. |
| `GET /projects/{projectId}/notes` | Same ordering, limited to one owned project. Both lists return `{items, nextCursor}`; `cursor` is opaque, `limit` defaults to 50 (up to 200 directly, 100 through the proxy). |
| `POST /projects/{projectId}/notes` | Handwritten: `{id, title, text}`, with a stable client UUID. Bookmark: `{sourceMessageId, title}`. Returns the persisted note (`200`), including on a matching replay. A bookmark copies text and verified citations from the project's assistant message. |
| `PATCH /projects/{projectId}/notes/{noteId}` | `{revision, title, text}`. Returns the edited note with an incremented revision. |
| `DELETE /projects/{projectId}/notes/{noteId}` | JSON `{revision}`. Returns `204` with no body. |
| `POST /projects/{projectId}/notes/transfer` | Transfer one account-keyed v2 browser snapshot; returns the persisted note (`200`). See below. |

Titles are trimmed, nonblank, and at most 120 characters. Markdown must contain a non-whitespace character; indentation is preserved. Normal edits cannot change evidence, the owner, or the source. A stale edit or delete returns `409` and leaves the current row intact. Deleting a conversation detaches the source message while preserving the note and citations; a project tombstone hides its notes immediately and hard deletion cascades.

### Existing browser notes

`a2v2notes002` creates the table without touching existing workspace rows. Only a browser can read its own local storage. On session restore the client sends `{browserAccountId, id, sourceMessageId, title, text, citations, createdAt, updatedAt}` from `notemind-notes:<encoded Appwrite user ID>`. The server compares `browserAccountId` to the verified identity and independently checks project ownership. Handwritten notes keep their UUID. For a composite `projectId:messageId` bookmark, the client sends the message UUID as `id` and `sourceMessageId`; the server derives a stable note UUID, or matches a bookmark already saved for that message.

Transfer keeps the edited title, Markdown, and timestamps. Evidence must match the owned source answer or a previously confirmed snapshot. A missing source with no citations can transfer as an independent note. A conflicting version or unverifiable citation returns `409`; malformed data, unavailable projects, and network failures also leave the browser original available. The client removes only the exact snapshot acknowledged by the server and offers retry and JSON recovery for remaining entries. Unsaved drafts and the retired `notemind-workspace` payload are not transfer inputs.

## Vector storage

See [Qdrant setup and index contract](qdrant.md). No application DB migration or vector backfill is performed.
