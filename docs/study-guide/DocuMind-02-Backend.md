# DocuMind Backend: Learn it by following a request

Start with [DocuMind-00-Start-Here.md](DocuMind-00-Start-Here.md), then consult the [per-function backend index](DocuMind-02A-Backend-Function-Index.md) when you encounter an unfamiliar call.

Source snapshot: Windows checkout, Feature/Cite-PDF, base f226ad7, including the working-tree citation reader. This is static code reading, not a claim that configured services were run. File and line references point at this snapshot.

## 1. Keep four kinds of state separate

| System | Owns | Does not own |
|---|---|---|
| Appwrite Auth | Email code identity/session | The project ownership FK |
| Appwrite Storage | Original private PDF bytes | The ready-to-query flag |
| PostgreSQL | The internal users/projects/documents/conversations/messages/notes; jobs, epochs, current index pointer | PDF bytes and vector similarity |
| Chroma Cloud | Chunks, metadata and embedding vectors by document/version | Authorization decisions or whether a document is currently queryable |
| Groq / Hugging Face or Jina | Answer generation / embedding computation | Project state |

~~~mermaid
flowchart LR
  B["Browser: React / Next.js"] -->|cookie + JSON, multipart or Range| N["Next.js API: auth and allowlisted /api/backend"]
  N -->|JWT minted server-side| F["FastAPI: router and dependencies"]
  N --> A["Appwrite Auth"]
  F --> A
  F --> P["PostgreSQL: rows and durable jobs"]
  F --> S["Appwrite private PDF storage"]
  P -->|leases| W["Separate PDF worker"]
  W --> S
  W --> E["Hugging Face or Jina embeddings"]
  W --> C["Chroma documind_chunks_v2"]
  F --> E
  F --> C
  F --> G["Groq structured answer"]
~~~

Read in order: Backend/app/main.py (router wiring), api/users.py + auth/principal.py (identity), api/projects.py + repositories/projects.py (simple CRUD), api/documents.py + jobs/queue.py (external side effects), workers/processor.py (index), api/messages.py + repositories/messages.py (concurrency), rag/ (answer). Schemas are HTTP/data shapes; repositories manipulate rows; adapters encapsulate remote services. Do not confuse Pydantic validation with authorization.

## 2. Authentication, profile and object authorization

Browser login uses Next routes under Frontend/src/app/api/auth/. When the browser calls /api/backend, the route handler allowlists the endpoint/method/query and checks same origin on writes. It reads the HttpOnly session cookie, calls createSessionJwt and forwards a short-lived Bearer JWT; it does not trust a client-provided Authorization value. FastAPI verifies the token through Appwrite (auth/principal.py: extract_bearer_token → verify_appwrite_identity → PrincipalResolver.resolve_principal; framework dispatch via get_principal). /me bootstraps or updates the internal application user and is deliberately available before onboarding. Workspace routes require an onboarded principal. The repositories scope UUIDs to the internal user and the correct parent object. Knowing a document or conversation UUID does not grant access.

~~~mermaid
sequenceDiagram
  participant Browser
  participant Next as Next API /api/backend
  participant Auth as Appwrite Auth
  participant API as FastAPI
  participant DB as PostgreSQL
  Browser->>Next: GET /api/backend/me (HttpOnly cookie)
  Next->>Auth: createSessionJwt
  Auth-->>Next: JWT
  Next->>API: GET /me with Authorization Bearer
  API->>Auth: verify_appwrite_identity
  API->>DB: resolve/bootstrap internal user
  API-->>Browser: ApplicationUser through proxy
~~~

A foreign or missing workspace object is generally indistinguishable (404). Missing/expired auth is 401. A valid login does not bypass onboarding. Read the error envelope via auth/errors.py and the api_error helpers; the proxy sometimes emits a differently shaped JSON error before FastAPI is reached. Next protects private PDFs end to end, sends Cache-Control no-store, and retains existing Range headers; the working-tree citation proxy adds Content-Length only when it describes returned unencoded PDF bytes.

## 3. Upload, worker, and the publication fence

In api/documents.py, upload_document resolves the request id, calls _read_bounded_upload (PDF name and byte budget), validates the PDF bytes and extraction, reserves a document UUID and Appwrite file ID, and persists an awaiting_upload job. The private file write is an external operation, not part of the SQL transaction. Finalization promotes the durable job when storage is confirmed; reconciliation can examine expired reservations rather than pretending both systems share a transaction. An HTTP 202 means accepted, not indexed.

~~~mermaid
sequenceDiagram
  participant UI as Browser
  participant API as upload_document
  participant DB as PostgreSQL queue
  participant Store as Appwrite Storage
  participant W as PDF worker
  participant E as Embedding provider
  participant C as Chroma
  UI->>API: multipart file + optional Idempotency-Key
  API->>API: validate bytes and text extraction
  API->>DB: reserve document and awaiting_upload job
  API->>Store: create private file with reserved ID
  API->>DB: confirm / enqueue
  API-->>UI: 202 document and job
  W->>DB: claim_next_jobs; owner, lease token, expiry
  W->>Store: download original PDF
  W->>W: extract page-bound chunks
  W->>E: embed chunks in batches
  W->>C: publish_index_version (versioned namespace)
  W->>DB: complete_job guarded by lease, scope and epoch
  UI->>API: GET /jobs/{job_id}
~~~

Worker chain: pdf_worker.main → run_worker → run_worker_once → reconciliation and claim → DocumentProcessor.process → _process_document (or _process_delete). Processing starts heartbeat, checks timeout and liveness, downloads to a temp file, extracts and always unlinks the staging file, embeds, writes the index, checks written count, records stage progress, rechecks liveness, and calls complete_job. The job enters stages including chunking, embedding, indexing, publishing. The final database check, not the existence of Chroma documents, makes the new version queryable. queue.py's lease_is_current, evaluate_publication and complete_job implement that fence. Renew/progress/fail require the same live worker/token. Retryable failure waits before a bounded retry (retry_wait); exhausted/nonretryable work fails. The reconciler handles expired leases, aged awaiting_upload reservations and stale versions. Delete requests hide/tombstone authoritative rows before asynchronous external cleanup; a stale worker cannot publish a deleted target by finishing late.

**Mental model:** a lease says who may finish; an epoch says which document state may finish; an index version says which vectors readers may search. A PostgreSQL commit cannot roll back an Appwrite or Chroma request. Store stable IDs, keep retries idempotent, check leases on publication and clean obsolete external artifacts.

## 4. From a chat turn to a persisted, grounded answer

Frontend sends a question and a client-generated clientRequestId scoped by project/conversation. POST is not a token stream. GET history uses position order and an opaque cursor. Retrying uses the latest failed/interrupted user turn and does not insert a second user row; cancel invalidates active generation.

~~~mermaid
sequenceDiagram
  participant UI
  participant API as api/messages.py
  participant DB as repositories/messages.py
  participant R as rag/retrieval.py
  participant G as rag/generation.py
  UI->>API: POST messages {content, clientRequestId}
  API->>DB: _claim_tx: insert or reuse user row; generation token
  API->>DB: resolve_authorized_sources and record_snapshot
  API->>DB: load_history_turns in separate short transaction
  API->>R: retrieve_context(question, authorized source snapshot)
  R-->>API: ranked chunk contexts
  API->>G: generate_answer from context + history
  G->>G: refine_citations against retrieved text
  API->>DB: persist_assistant_answer iff token/snapshot/scope still valid
  API-->>UI: TurnResponse or actionable error
~~~

Follow _run_claimed_turn line by line: claim writes are already committed; snapshot and history reads are short transactions; network generation happens outside them; persist opens a new transaction and fences out cancellation, changed snapshot or deleted scope. With no ready sources the user row survives but the failed turn is marked and the API returns 409 no_ready_sources. Unavailable index/generator returns retryable 503. Unexpected generation/history failures return safe 500; cancel or lost claim returns 409 or 404 if the conversation is no longer there. Provider work may finish after cancel, but its late answer may not commit.

RAG is not training. rag/pdf.py extracts one page at a time and chunks text; chunk IDs identify document/version/page/sequence. rag/embeddings.py batches requests to the configured provider (mock vectors are opt-in only). rag/indexing.py writes seven metadata keys: user_id, project_id, document_id, index_version, source, page, chunk_id. rag/retrieval.py builds a filter for exact document/version pairs, revalidates corpus rows, combines normalized BM25 and dense score equally (dense similarity 1/(1+distance)); the default generator gets four best results. History can clarify the question, not substitute as source evidence. rag/generation.py builds messages, calls the structured Groq interface, and calls citations.refine_citations to attach passage/page data grounded in the retrieved chunks.

**Worked example:** A dense distance of 0.25 yields 0.8; a BM25 score of 3 with maximum 6 yields 0.5. The combined score is 0.65. A candidate with better scores still must be rejected if it comes from a document/version pair outside the authorized snapshot.

## 5. Follow a citation back to its PDF

The persisted Citation includes documentId, fileName, pageNumber, chunkId, text and indexVersion in Frontend/src/lib/api-types.ts. Click → PdfCitationReader → documentFileUrl(projectId, documentId) → Next authenticated proxy → download_document_file → get_owned_document_or_404 → storage.open_storage_range. The UI reuses an already loaded document for another citation in that same document. Continuous page scrolling and exact-match highlights take place in the React reader, not through a new Python endpoint. Navigation uses document UUIDs (same filename is not same document).

File responses: 200 full, 206 partial with Content-Range, 416 unsatisfiable with bytes */length. Missing backing storage is 503 in download_document_file, distinct from 404 for a deleted/foreign document record. No new save or RAG generation happens on clicking a citation.

## 6. Request shapes and practical debugging

- Common list routes accept limit 1–200, default 50, and the returned nextCursor if more rows exist. Treat cursors as opaque and tied to their resource scope.
- Project create/update sends name/description as allowed by ProjectCreateRequest/ProjectUpdateRequest; server derives owner. Conversations use their dedicated create/update schemas and path UUIDs.
- Upload sends multipart field file, plus an optional Idempotency-Key. Poll job after 202; inspect status/stage/progress before retrying. Read-only listing and download do not enqueue jobs.
- A message create body sends content and clientRequestId. Retry keeps original user message identity. Cancellation addresses the active user message ID. Message errors can carry message/conversation/project IDs in the structured error.
- Notes are PostgreSQL-backed. Create accepts handwritten or saved-answer variants, edit/delete use revision checks, transfer imports only the verified account's eligible browser note. Consult docs/v2-contracts.md for exact JSON examples and revisions.
- If the UI gets 401, trace its session before investigating RAG. If uploads are accepted but stuck, inspect worker process and job status before the embeddings provider. If accepted and ready but not retrievable, inspect project ownership, active index version and each exact pair. If citation opens the right page without highlight, inspect text-layer matching before changing retrieval.
- Distinguish Next errors from FastAPI errors with status and origin. Avoid printing credentials, session cookies, OTP values or private PDF payloads when debugging.

## 7. Local run and operations

Read docs/getting-started.md before starting. The repo recommends Node 24+ and Python 3.11+. Use an isolated PostgreSQL, a private Appwrite bucket and a development project; configure Chroma, Groq, and the embedding provider. Use Backend/.env.example and Frontend/.env.example to see variable names. Put backend config in root .env, frontend config in Frontend/.env.local, never commit credentials. Apply Alembic to the chosen development database only; it reads DATABASE_URL from the shell. Typical Windows commands (instructions, not executed for this guide):

~~~powershell
# Backend directory; after venv/dependencies and development DATABASE_URL setup
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m uvicorn app.main:app --port 8000 --reload
# Separate Backend terminal
.\.venv\Scripts\python.exe -m app.workers.pdf_worker
# Separate Frontend terminal
npm run dev
~~~

The app, API, and worker are distinct processes. A 200 from /health only says the API can answer that endpoint, not that Appwrite, PostgreSQL, Chroma, and the worker are all working. To validate manually using isolated data: sign in; create project; upload two known text-bearing PDFs; wait for job completion; ask known cross-PDF question; open cited page; save and edit a note. Verify cancellation/conflicts, private files and restart recovery only in a controlled dev setup. Use SIGINT/terminal Ctrl+C for each local process and verify exit. Source docs record older project test runners as retired, not current. Frontend lint, standalone TypeScript and build checks do not replace end-to-end verification.

## 8. Rebuild it yourself: six exercises

1. **Memory sketch (5 minutes).** Draw Next, API, PostgreSQL, Appwrite, worker, Chroma and providers. Write one noun each system owns. Compare with section 1.
2. **CRUD (20 minutes).** In scratch code, build a route that creates a project and lists only the authenticated account's. Send a forged owner value as a design exercise: the API must use the principal, not accept an owner from JSON. Explain why the repository still checks on read.
3. **Durable jobs (35 minutes).** Mock a document queue. Stop worker A after one claim, expire its lease, let B claim, and assert only B can publish. Add an epoch change and show why even B cannot overwrite the superseded document. Keep all data synthetic.
4. **Hybrid RAG (40 minutes).** Use four handwritten paragraphs and fixed mock vectors. Implement exact document/version eligibility, BM25 normalization, dense conversion and ranking. Remove all ready sources and verify that search stops instead of casting a wider net.
5. **Conversation races (45 minutes).** Model claim, snapshot, external work, guarded persist. Cancel between provider start and completion; the user row can survive, but zero assistant answers should be inserted. Replay the same clientRequestId and explain what is deduplicated.
6. **Cross-stack trace (30 minutes).** Trace an old citation to the API. List what goes over the network and what stays in the viewer; test a wrapped sentence, two equal quotes and same-name PDFs using synthetic fixtures. Explain why no reindex is needed.

Close the guide and answer: What makes a PDF ready? What does 202 mean? Which ID is used in SQL, which in Appwrite, and which in retrieval? What prevents an old worker or cancelled generation from publishing? If you cannot answer one, reopen its sequence diagram and re-implement the smallest example without the production code.

## 9. Verified FastAPI route reference (31)

Browser workspace calls use the /api/backend prefix; the Python paths below omit it. Statuses below show success paths; errors are separate. For each handler and every backend function, see the [backend function index](DocuMind-02A-Backend-Function-Index.md) for inputs and dependencies, implementation steps, returned values, effects, guards and errors.

| Path | Success response | Handler |
|---|---|---|
| GET `/projects/{project_id}/conversations` | 200: `PaginatedResponse[ConversationDto]` | `Backend/app/api/conversations.py:94` · `list_conversations` |
| POST `/projects/{project_id}/conversations` | 201: `ConversationDto` | `Backend/app/api/conversations.py:120` · `create_conversation` |
| GET `/projects/{project_id}/conversations/{conversation_id}` | 200: `ConversationDto` | `Backend/app/api/conversations.py:142` · `get_conversation` |
| PATCH `/projects/{project_id}/conversations/{conversation_id}` | 200: `ConversationDto` | `Backend/app/api/conversations.py:164` · `rename_conversation` |
| DELETE `/projects/{project_id}/conversations/{conversation_id}` | 200: `ConversationDeleteAccepted` | `Backend/app/api/conversations.py:188` · `delete_conversation` |
| GET `/projects/{project_id}/documents` | 200: `PaginatedResponse[DocumentDto]` | `Backend/app/api/documents.py:188` · `list_documents` |
| POST `/projects/{project_id}/documents` | 202: `UploadAcceptance` | `Backend/app/api/documents.py:216` · `upload_document` |
| GET `/projects/{project_id}/documents/{document_id}` | 200: `DocumentDto` | `Backend/app/api/documents.py:378` · `read_document` |
| DELETE `/projects/{project_id}/documents/{document_id}` | 202: `DocumentDeleteAccepted` | `Backend/app/api/documents.py:399` · `delete_document` |
| GET `/projects/{project_id}/documents/{document_id}/file` | 200 / 206: `PDF bytes` | `Backend/app/api/documents.py:467` · `download_document_file` |
| POST `/projects/{project_id}/documents/{document_id}/retry` | 202: `UploadAcceptance` | `Backend/app/api/documents.py:562` · `retry_document` |
| GET `/jobs/{job_id}` | 200: `ProcessingJobDto` | `Backend/app/api/documents.py:640` · `read_job` |
| GET `/projects/{project_id}/conversations/{conversation_id}/messages` | 200: `PaginatedResponse[MessageDto]` | `Backend/app/api/messages.py:99` · `list_messages` |
| POST `/projects/{project_id}/conversations/{conversation_id}/messages` | 200: `TurnResponse` | `Backend/app/api/messages.py:127` · `post_message` |
| POST `/projects/{project_id}/conversations/{conversation_id}/messages/{message_id}/retry` | 200: `TurnResponse` | `Backend/app/api/messages.py:164` · `retry_message` |
| POST `/projects/{project_id}/conversations/{conversation_id}/messages/{message_id}/cancel` | 200: `MessageCancelResponse` | `Backend/app/api/messages.py:226` · `cancel_message` |
| GET `/notes` | 200: `note page` | `Backend/app/api/notes.py:21` · `account_notes` |
| GET `/projects/{project_id}/notes` | 200: `note page` | `Backend/app/api/notes.py:27` · `project_notes` |
| POST `/projects/{project_id}/notes` | 200: `note DTO` | `Backend/app/api/notes.py:33` · `create_note` |
| POST `/projects/{project_id}/notes/transfer` | 200: `note DTO` | `Backend/app/api/notes.py:39` · `transfer_note` |
| PATCH `/projects/{project_id}/notes/{note_id}` | 200: `note DTO` | `Backend/app/api/notes.py:47` · `edit_note` |
| DELETE `/projects/{project_id}/notes/{note_id}` | 204: `no body` | `Backend/app/api/notes.py:57` · `delete_note` |
| GET `/projects` | 200: `PaginatedResponse[ProjectDto]` | `Backend/app/api/projects.py:120` · `list_projects` |
| POST `/projects` | 201: `ProjectDto` | `Backend/app/api/projects.py:134` · `create_project` |
| GET `/projects/{project_id}` | 200: `ProjectDto` | `Backend/app/api/projects.py:155` · `read_project` |
| PATCH `/projects/{project_id}` | 200: `ProjectDto` | `Backend/app/api/projects.py:168` · `update_project` |
| DELETE `/projects/{project_id}` | 202: `ProjectDeleteAccepted` | `Backend/app/api/projects.py:203` · `delete_project` |
| GET `/me` | 200: `ApplicationUser` | `Backend/app/api/users.py:35` · `read_me` |
| PATCH `/me` | 200: `ApplicationUser` | `Backend/app/api/users.py:45` · `update_me` |
| GET `/` | 200: `see code` | `Backend/app/main.py:49` · `read_root` |
| GET `/health` | 200: `health object` | `Backend/app/main.py:54` · `health_check` |
