# DocuMind backend: function-by-function reference

Companion to [DocuMind-02-Backend.md](DocuMind-02-Backend.md). Snapshot: Feature/Cite-PDF, base f226ad7.

Every named Python function/method and nested named declaration under Backend/app and Backend/migrations appears below. Entries are derived from the checked-out Python AST without importing the application. Signatures show annotations/defaults. The body evidence names actual calls and branch expressions; it is intentionally bounded in very large functions. Framework injection, protocols and runtime dispatch are not inferred from an apparent call target. “No explicit raise” does not mean a call cannot fail. Constructors, protocols and implicit None returns are identified rather than treated as ordinary API payloads. A few central paths add curated explanations; read the chapter first for sequence diagrams.

## Backend/app/api/__init__.py

No explicit named function declarations.

## Backend/app/api/conversations.py

### api_error · L42–52

`def api_error(status_code: int, code: ErrorCode, message: str, **ids: object) -> HTTPException`

- **Inputs:** `status_code`, `code`, `message`, `**ids`.
- **Does:** Build an `{"detail": ApiError}` HTTP error (frozen envelope).
  - Direct call sites: `ApiError(code=code, message=message, **ids).model_dump`, `ApiError`, `HTTPException`.
  - Setup/computed values: `payload ← ApiError(code=code, message=message, **ids).model_dump(by_alias=True, mode='json')`.
- **Returns:** `HTTPException(status_code=status_code, detail=payload)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### get_current_principal · L55–76

`def get_current_principal(request: Request) -> AuthenticatedUser`

- **Inputs:** `request`; request/dependency types: `Request`.
- **Does:** Verify the Appwrite principal and require completed onboarding.
  - Direct call sites: `request.headers.get('Authorization', '').strip`, `get_principal_resolver().resolve_principal`, `get_principal_resolver`, `api_error`, `getattr`.
  - Setup/computed values: `authorization ← request.headers.get('Authorization', '').strip()`, `user ← get_principal_resolver().resolve_principal(authorization)`.
  - Branch/loop conditions: `not bool(getattr(user, 'onboarding_completed', False))`.
- **Returns:** `user`.
  - Error paths: Raises `re-raises current exception`, `api_error(503, ErrorCode.SERVICE_UNAVAILABLE, 'Identity verification is temporarily unavailable.')`, `api_error(403, ErrorCode.ONBOARDING_REQUIRED, 'Complete your profile before using the workspace.')`. Handles `HTTPException`, `Exception`.

### get_session_factory_dep · L79–81

`def get_session_factory_dep() -> sessionmaker`

- **Inputs:** No explicit caller-supplied arguments; consults `get_session_factory`.
- **Does:** Return the production session factory for short request transactions.
  - Direct call sites: `get_session_factory`.
- **Returns:** `get_session_factory()`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### list_conversations · L94–116

`def list_conversations(project_id: Annotated[UUID, Path()], principal: PrincipalDep, factory: SessionFactoryDep, cursor: Annotated[str | None, Query(description='Opaque nextCursor from the previous page')]=None, limit: Annotated[int, Query(ge=1, le=200, description='Bounded page size (1-200)')]=50) -> PaginatedResponse[ConversationDto]`

- **Inputs:** `project_id`, `principal`, `factory`, `cursor`, `limit`; request/dependency types: `Annotated[UUID, Path()]`, `PrincipalDep`, `SessionFactoryDep`, `Annotated[str | None, Query(description='Opaque nextCursor from the previous page')]`, `Annotated[int, Query(ge=1, le=200, description='Bounded page size (1-200)')]`; obtains context from `request_transaction(factory)`.
- **Does:** List a project's conversations newest-activity-first (`{items, nextCursor}`).
  - Dispatch/decoration: `router.get('', response_model=PaginatedResponse[ConversationDto], response_model_by_alias=True)`.
  - Direct call sites: `request_transaction`, `repo.list_conversations`, `api_error`.
- **Returns:** `repo.list_conversations(session, user_id=principal.id, project_id=project_id, cursor=cursor, limit=limit)`.
  - Error paths: Raises `api_error(404, ErrorCode.NOT_FOUND, str(exc))`, `api_error(422, ErrorCode.VALIDATION_ERROR, str(exc))`. Handles `repo.NotFoundError`, `CursorError`.

### create_conversation · L120–138

`def create_conversation(project_id: Annotated[UUID, Path()], body: ConversationCreateRequest, principal: PrincipalDep, factory: SessionFactoryDep) -> ConversationDto`

- **Inputs:** `project_id`, `body`, `principal`, `factory`; request/dependency types: `Annotated[UUID, Path()]`, `ConversationCreateRequest`, `PrincipalDep`, `SessionFactoryDep`; obtains context from `request_transaction(factory)`.
- **Does:** Create an independent conversation (`201` with the persisted row).
  - Dispatch/decoration: `router.post('', response_model=ConversationDto, status_code=201, response_model_by_alias=True)`.
  - Direct call sites: `request_transaction`, `repo.create_conversation`, `api_error`.
- **Returns:** `repo.create_conversation(session, user_id=principal.id, project_id=project_id, title=body.title)`.
  - Error paths: Raises `api_error(404, ErrorCode.NOT_FOUND, str(exc))`. Handles `repo.NotFoundError`.

### get_conversation · L142–160

`def get_conversation(project_id: Annotated[UUID, Path()], conversation_id: Annotated[UUID, Path()], principal: PrincipalDep, factory: SessionFactoryDep) -> ConversationDto`

- **Inputs:** `project_id`, `conversation_id`, `principal`, `factory`; request/dependency types: `Annotated[UUID, Path()]`, `PrincipalDep`, `SessionFactoryDep`; obtains context from `request_transaction(factory)`.
- **Does:** Read one owned conversation.
  - Dispatch/decoration: `router.get('/{conversation_id}', response_model=ConversationDto, response_model_by_alias=True)`.
  - Direct call sites: `request_transaction`, `repo.get_conversation`, `api_error`.
- **Returns:** `repo.get_conversation(session, user_id=principal.id, project_id=project_id, conversation_id=conversation_id)`.
  - Error paths: Raises `api_error(404, ErrorCode.NOT_FOUND, str(exc))`. Handles `repo.NotFoundError`.

### rename_conversation · L164–184

`def rename_conversation(project_id: Annotated[UUID, Path()], conversation_id: Annotated[UUID, Path()], body: ConversationUpdateRequest, principal: PrincipalDep, factory: SessionFactoryDep) -> ConversationDto`

- **Inputs:** `project_id`, `conversation_id`, `body`, `principal`, `factory`; request/dependency types: `Annotated[UUID, Path()]`, `ConversationUpdateRequest`, `PrincipalDep`, `SessionFactoryDep`; obtains context from `request_transaction(factory)`.
- **Does:** Rename an owned conversation.
  - Dispatch/decoration: `router.patch('/{conversation_id}', response_model=ConversationDto, response_model_by_alias=True)`.
  - Direct call sites: `request_transaction`, `repo.rename_conversation`, `api_error`.
- **Returns:** `repo.rename_conversation(session, user_id=principal.id, project_id=project_id, conversation_id=conversation_id, title=body.title)`.
  - Error paths: Raises `api_error(404, ErrorCode.NOT_FOUND, str(exc))`. Handles `repo.NotFoundError`.

### delete_conversation · L188–207

`def delete_conversation(project_id: Annotated[UUID, Path()], conversation_id: Annotated[UUID, Path()], principal: PrincipalDep, factory: SessionFactoryDep) -> ConversationDeleteAccepted`

- **Inputs:** `project_id`, `conversation_id`, `principal`, `factory`; request/dependency types: `Annotated[UUID, Path()]`, `PrincipalDep`, `SessionFactoryDep`; obtains context from `request_transaction(factory)`.
- **Does:** Delete a conversation and its messages synchronously (`200`).
  - Dispatch/decoration: `router.delete('/{conversation_id}', response_model=ConversationDeleteAccepted, response_model_by_alias=True)`.
  - Direct call sites: `request_transaction`, `repo.delete_conversation`, `api_error`, `ConversationDeleteAccepted`.
  - Setup/computed values: `deleted_id ← repo.delete_conversation(session, user_id=principal.id, project_id=project_id, conversation_id=conversation_id)`.
- **Returns:** `ConversationDeleteAccepted(conversation_id=deleted_id, accepted=True)`.
  - Error paths: Raises `api_error(404, ErrorCode.NOT_FOUND, str(exc))`. Handles `repo.NotFoundError`.

## Backend/app/api/documents.py

### _validation_error · L111–123

`def _validation_error(message: str, *, project_id: UUID | None=None, document_id: UUID | None=None) -> None`

- **Inputs:** `message`, `project_id`, `document_id`.
- **Does:** Invokes `raise_api_error`.
  - Direct call sites: `raise_api_error`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _resolve_upload_request_id · L126–136

`def _resolve_upload_request_id(raw: str | None, *, project_id: UUID) -> UUID`

- **Inputs:** `raw`, `project_id`.
- **Does:** Invokes `raw.strip`, `uuid.uuid4`, `UUID`, `_validation_error`.
  - Direct call sites: `raw.strip`, `uuid.uuid4`, `UUID`, `_validation_error`, `AssertionError`.
  - Branch/loop conditions: `raw is None or not raw.strip()`.
- **Returns:** `uuid.uuid4()`, `UUID(raw.strip())`.
  - Error paths: Raises `AssertionError('unreachable')`. Handles `(ValueError, AttributeError, TypeError)`.

### _read_bounded_upload · L139–160

`def _read_bounded_upload(file: UploadFile, *, project_id: UUID) -> tuple[bytes, str]`

- **Inputs:** `file`, `project_id`.
- **Does:** Invokes `is_pdf_filename`, `_validation_error`, `AssertionError`, `file.file.seek`.
  - Direct call sites: `is_pdf_filename`, `_validation_error`, `AssertionError`, `file.file.seek`, `file.file.read`.
  - Setup/computed values: `filename ← file.filename or ''`, `data ← file.file.read(MAX_PDF_SIZE_BYTES + 1)`.
  - Branch/loop conditions: `not is_pdf_filename(filename)`, `not data`, `len(data) > MAX_PDF_SIZE_BYTES`.
- **Returns:** `(data, filename)`.
  - Error paths: Raises `AssertionError('unreachable')`. Handles `Exception`.

### _check_extractable · L163–177

`def _check_extractable(data: bytes, filename: str, *, project_id: UUID) -> None`

- **Inputs:** `data`, `filename`, `project_id`; obtains context from `NamedTemporaryFile(suffix='.pdf', delete=False)`.
- **Does:** Reject invalid, textless or over-budget PDFs before reservation.
  - Direct call sites: `NamedTemporaryFile`, `Path`, `tmp.write`, `extract_pdf_chunks`, `_validation_error`, `staged.unlink`.
  - Setup/computed values: `staged ← None`, `staged ← Path(tmp.name)`.
  - Branch/loop conditions: `staged is not None`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - State changes / write-like calls: `tmp.write`, `staged.unlink`.
  - Error paths: Handles `PdfError`.

### list_documents · L188–203

`def list_documents(project_id: UUID, principal: OnboardedPrincipalDep, session: SessionDep, cursor: Annotated[str | None, Query()]=None, limit: Annotated[int, Query(ge=1, le=200)]=50) -> PaginatedResponse[DocumentDto]`

- **Inputs:** `project_id`, `principal`, `session`, `cursor`, `limit`; request/dependency types: `OnboardedPrincipalDep`, `SessionDep`, `Annotated[str | None, Query()]`, `Annotated[int, Query(ge=1, le=200)]`.
- **Does:** GET .../documents -> paginated owner-scoped listing (forged project -> 404).
  - Dispatch/decoration: `router.get('/projects/{project_id}/documents', response_model=PaginatedResponse[DocumentDto])`.
  - Direct call sites: `list_owned_documents`, `PaginatedResponse[DocumentDto]`, `document_to_dto`.
  - Setup/computed values: `(rows, next_cursor) ← list_owned_documents(session, user_id=principal.id, project_id=project_id, cursor=cursor, limit=limit)`.
- **Returns:** `PaginatedResponse[DocumentDto](items=[document_to_dto(row) for row in rows], next_cursor=next_cursor)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### upload_document · L216–367

`def upload_document(project_id: UUID, file: Annotated[UploadFile, File()], principal: OnboardedPrincipalDep, session: SessionDep, storage: Annotated[object, Depends(get_storage_adapter)], job_queue: Annotated[DirectJobQueue, Depends(get_job_queue)], idempotency_key: Annotated[str | None, Header(alias='Idempotency-Key')]=None) -> UploadAcceptance`

- **Inputs:** `project_id`, `file`, `principal`, `session`, `storage`, `job_queue`, `idempotency_key`; request/dependency types: `Annotated[UploadFile, File()]`, `OnboardedPrincipalDep`, `SessionDep`, `Annotated[object, Depends(get_storage_adapter)]`, `Annotated[DirectJobQueue, Depends(get_job_queue)]`, `Annotated[str | None, Header(alias='Idempotency-Key')]`.
- **Does:** Validate before reservation; reserve PostgreSQL records and a stable Appwrite file ID, then send bytes externally and finalize job readiness. Accepted is not indexed.
  - Dispatch/decoration: `router.post('/projects/{project_id}/documents', response_model=UploadAcceptance, status_code=202)`.
  - Direct call sites: `get_owned_project_or_404`, `_read_bounded_upload`, `validate_pdf_bytes`, `_validation_error`, `AssertionError`, `_check_extractable`, `_resolve_upload_request_id`, `uuid.uuid4`, `generate_appwrite_file_id`, `default_bucket_id`, `raise_api_error`, `reserve_upload`, `session.rollback`, `session.commit`, `UploadAcceptance`, `document_to_dto`. (Additional calls in source.)
  - Setup/computed values: `(data, file_name) ← _read_bounded_upload(file, project_id=project_id)`, `content_sha256 ← validate_pdf_bytes(data, file_name)`, `upload_request_id ← _resolve_upload_request_id(idempotency_key, project_id=project_id)`, `document_id ← uuid.uuid4()`, `appwrite_file_id ← generate_appwrite_file_id()`.
  - Branch/loop conditions: `is_duplicate`, `complete`.
- **Returns:** `UploadAcceptance(document=document_to_dto(document), job=job_to_dto(job))`.
  - State changes / write-like calls: `session.rollback`, `session.commit`.
  - Error paths: Raises `AssertionError('unreachable')`, `re-raises current exception`. Handles `ValueError`, `RuntimeError`, `DocumentConflictError`, `StorageUnavailableError`, `Exception`, `StorageNotFoundError`.

### read_document · L378–391

`def read_document(project_id: UUID, document_id: UUID, principal: OnboardedPrincipalDep, session: SessionDep) -> DocumentDto`

- **Inputs:** `project_id`, `document_id`, `principal`, `session`; request/dependency types: `OnboardedPrincipalDep`, `SessionDep`.
- **Does:** GET .../documents/{id} -> owner-scoped read.
  - Dispatch/decoration: `router.get('/projects/{project_id}/documents/{document_id}', response_model=DocumentDto)`.
  - Direct call sites: `get_owned_document_or_404`, `document_to_dto`.
  - Setup/computed values: `document ← get_owned_document_or_404(session, user_id=principal.id, project_id=project_id, document_id=document_id)`.
- **Returns:** `document_to_dto(document)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### delete_document · L399–463

`def delete_document(project_id: UUID, document_id: UUID, principal: OnboardedPrincipalDep, session: SessionDep, job_queue: Annotated[DirectJobQueue, Depends(get_job_queue)]) -> DocumentDeleteAccepted`

- **Inputs:** `project_id`, `document_id`, `principal`, `session`, `job_queue`; request/dependency types: `OnboardedPrincipalDep`, `SessionDep`, `Annotated[DirectJobQueue, Depends(get_job_queue)]`.
- **Does:** DELETE .../documents/{id} -> 202 {projectId, documentId, jobId}.
  - Dispatch/decoration: `router.delete('/projects/{project_id}/documents/{document_id}', response_model=DocumentDeleteAccepted, status_code=202)`.
  - Direct call sites: `_query_doc`, `raise_api_error`, `session.rollback`, `default_bucket_id`, `AssertionError`, `tombstone_document`, `enqueue_document_delete`, `session.commit`, `DocumentDeleteAccepted`.
  - Setup/computed values: `existing ← _query_doc(session, user_id=principal.id, project_id=project_id, document_id=document_id, include_deleted=True)`, `document ← existing`, `bucket_id ← default_bucket_id()`, `delete_job ← enqueue_document_delete(session, document=document, bucket_id=bucket_id, job_queue=job_queue)`.
  - Branch/loop conditions: `existing is None`, `existing.deleted_at is not None`.
- **Returns:** `DocumentDeleteAccepted(project_id=project_id, document_id=document.id, job_id=delete_job.id)`.
  - State changes / write-like calls: `session.rollback`, `session.commit`.
  - Error paths: Raises `AssertionError('unreachable')`, `re-raises current exception`. Handles `RuntimeError`, `Exception`.

### download_document_file · L467–554

`def download_document_file(project_id: UUID, document_id: UUID, request: Request, principal: OnboardedPrincipalDep, session: SessionDep, storage: Annotated[object, Depends(get_storage_adapter)]) -> Response`

- **Inputs:** `project_id`, `document_id`, `request`, `principal`, `session`, `storage`; request/dependency types: `Request`, `OnboardedPrincipalDep`, `SessionDep`, `Annotated[object, Depends(get_storage_adapter)]`.
- **Does:** The DB ownership lookup must succeed before storage is accessed. A ranged file is still private, and a 206 returns just the requested bytes, not a published URL.
  - Dispatch/decoration: `router.get('/projects/{project_id}/documents/{document_id}/file')`.
  - Direct call sites: `get_owned_document_or_404`, `default_bucket_id`, `raise_api_error`, `AssertionError`, `storage.open_storage_range`, `Response`, `_inline_disposition`, `str(k).lower`.
  - Setup/computed values: `document ← get_owned_document_or_404(session, user_id=principal.id, project_id=project_id, document_id=document_id)`, `bucket_id ← default_bucket_id()`, `range_header ← request.headers.get('Range')`, `(chunk, headers) ← storage.open_storage_range(bucket_id=bucket_id, file_id=document.appwrite_file_id, range_header=range_header)`, `disposition ← _inline_disposition(document.file_name)`.
  - Branch/loop conditions: `content_range is not None`.
- **Returns:** `Response(status_code=416, headers={'Accept-Ranges': 'bytes', 'Content-Range': f'bytes */{exc.size}', 'Content-Type': 'application/pdf'})`, `Response(content=chunk, status_code=status_code, headers=response_headers)`.
  - State changes / write-like calls: `response_headers['Content-Range'] ← content_range`.
  - Error paths: Raises `AssertionError('unreachable')`. Handles `RuntimeError`, `RangeNotSatisfiableError`, `StorageNotFoundError`, `StorageUnavailableError`.

### retry_document · L562–631

`def retry_document(project_id: UUID, document_id: UUID, principal: OnboardedPrincipalDep, session: SessionDep, job_queue: Annotated[DirectJobQueue, Depends(get_job_queue)]) -> UploadAcceptance`

- **Inputs:** `project_id`, `document_id`, `principal`, `session`, `job_queue`; request/dependency types: `OnboardedPrincipalDep`, `SessionDep`, `Annotated[DirectJobQueue, Depends(get_job_queue)]`.
- **Does:** POST .../documents/{id}/retry -> 202 with a new queued job.
  - Dispatch/decoration: `router.post('/projects/{project_id}/documents/{document_id}/retry', response_model=UploadAcceptance, status_code=202)`.
  - Direct call sites: `get_owned_document_or_404`, `nonterminal_process_job`, `session.rollback`, `raise_api_error`, `AssertionError`, `default_bucket_id`, `prepare_document_retry`, `session.commit`, `UploadAcceptance`, `document_to_dto`, `job_to_dto`.
  - Setup/computed values: `document ← get_owned_document_or_404(session, user_id=principal.id, project_id=project_id, document_id=document_id)`, `active ← nonterminal_process_job(session, target_document_id=document.id)`, `bucket_id ← default_bucket_id()`, `(document, job) ← prepare_document_retry(session, document=document, bucket_id=bucket_id, job_queue=job_queue)`.
  - Branch/loop conditions: `active is not None`, `document.status != 'Failed'`.
- **Returns:** `UploadAcceptance(document=document_to_dto(document), job=job_to_dto(job))`.
  - State changes / write-like calls: `session.rollback`, `session.commit`.
  - Error paths: Raises `AssertionError('unreachable')`, `re-raises current exception`. Handles `RuntimeError`, `Exception`.

### read_job · L640–647

`def read_job(job_id: UUID, principal: OnboardedPrincipalDep, session: SessionDep) -> ProcessingJobDto`

- **Inputs:** `job_id`, `principal`, `session`; request/dependency types: `OnboardedPrincipalDep`, `SessionDep`.
- **Does:** GET /jobs/{jobId} -> owner-scoped status incl. tombstones.
  - Dispatch/decoration: `router.get('/jobs/{job_id}', response_model=ProcessingJobDto)`.
  - Direct call sites: `get_owned_job_or_404`, `job_to_dto`.
  - Setup/computed values: `job ← get_owned_job_or_404(session, user_id=principal.id, job_id=job_id)`.
- **Returns:** `job_to_dto(job)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _inline_disposition · L650–657

`def _inline_disposition(filename: str) -> str`

- **Inputs:** `filename`.
- **Does:** `inline; filename="..."` with RFC 5987 fallback for unicode.
  - Direct call sites: `filename.encode('ascii', 'ignore').decode('ascii').strip`, `filename.encode('ascii', 'ignore').decode`, `filename.encode`, `ascii_name.replace('\\', '\\\\').replace`, `ascii_name.replace`, `_rfc5987_encode`.
  - Setup/computed values: `ascii_name ← filename.encode('ascii', 'ignore').decode('ascii').strip() or 'document.pdf'`, `escaped ← ascii_name.replace('\\', '\\\\').replace('"', '\\"')`, `encoded ← _rfc5987_encode(filename)`.
  - Branch/loop conditions: `ascii_name != filename`.
- **Returns:** `f"""inline; filename="{escaped}"; filename*=UTF-8''{encoded}"""`, `f'inline; filename="{escaped}"'`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _rfc5987_encode · L660–663

`def _rfc5987_encode(value: str) -> str`

- **Inputs:** `value`.
- **Does:** Invokes `quote`.
  - Direct call sites: `quote`.
- **Returns:** `quote(value, safe='')`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/api/messages.py

### get_answer_generator_dep · L65–92

`def get_answer_generator_dep() -> Callable[..., GeneratedAnswer]`

- **Inputs:** No explicit caller-supplied arguments.
- **Does:** Return the production answer generator (Groq/Instructor).
- **Returns:** `_generate`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### get_answer_generator_dep._generate · L75–90

`def get_answer_generator_dep._generate(*, question: str, history, authorized_sources, user_id=None, project_id=None, **_kwargs) -> GeneratedAnswer`

- **Inputs:** `question`, `history`, `authorized_sources`, `user_id`, `project_id`, `**_kwargs`.
- **Does:** Invokes `generation_mod.generate_answer`.
  - Direct call sites: `generation_mod.generate_answer`.
- **Returns:** `generation_mod.generate_answer(question=question, history=history, authorized_sources=authorized_sources, user_id=user_id, project_id=project_id)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### list_messages · L99–123

`def list_messages(project_id: Annotated[UUID, Path()], conversation_id: Annotated[UUID, Path()], principal: PrincipalDep, factory: SessionFactoryDep, cursor: Annotated[str | None, Query(description='Opaque nextCursor from the previous page')]=None, limit: Annotated[int, Query(ge=1, le=200, description='Bounded page size (1-200)')]=50) -> PaginatedResponse[MessageDto]`

- **Inputs:** `project_id`, `conversation_id`, `principal`, `factory`, `cursor`, `limit`; request/dependency types: `Annotated[UUID, Path()]`, `PrincipalDep`, `SessionFactoryDep`, `Annotated[str | None, Query(description='Opaque nextCursor from the previous page')]`, `Annotated[int, Query(ge=1, le=200, description='Bounded page size (1-200)')]`; obtains context from `request_transaction(factory)`.
- **Does:** Paginated history in chronological (`position`) order.
  - Dispatch/decoration: `router.get('', response_model=PaginatedResponse[MessageDto], response_model_by_alias=True)`.
  - Direct call sites: `request_transaction`, `conversations_repo.list_messages`, `api_error`.
- **Returns:** `conversations_repo.list_messages(session, user_id=principal.id, project_id=project_id, conversation_id=conversation_id, cursor=cursor, limit=limit)`.
  - Error paths: Raises `api_error(404, ErrorCode.NOT_FOUND, str(exc))`, `api_error(422, ErrorCode.VALIDATION_ERROR, str(exc))`. Handles `NotFoundError`, `CursorError`.

### post_message · L127–160

`def post_message(project_id: Annotated[UUID, Path()], conversation_id: Annotated[UUID, Path()], body: MessageCreateRequest, principal: PrincipalDep, factory: SessionFactoryDep, answer_generator: AnswerGeneratorDep) -> TurnResponse`

- **Inputs:** `project_id`, `conversation_id`, `body`, `principal`, `factory`, `answer_generator`; request/dependency types: `Annotated[UUID, Path()]`, `MessageCreateRequest`, `PrincipalDep`, `SessionFactoryDep`, `AnswerGeneratorDep`.
- **Does:** Submit `{content, clientRequestId}` and return the persisted turn.
  - Dispatch/decoration: `router.post('', response_model=TurnResponse, response_model_by_alias=True)`.
  - Direct call sites: `_claim_tx`, `_run_claimed_turn`.
  - Setup/computed values: `claim ← _claim_tx(factory=factory, project_id=project_id, conversation_id=conversation_id, user_id=principal.id, content=body.content, cl…`.
  - Branch/loop conditions: `claim.is_replay`.
- **Returns:** `claim.replay_result`, `_run_claimed_turn(user_id=principal.id, project_id=project_id, conversation_id=conversation_id, claim=claim, factory=factory, answer_generator=answer_generator)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### retry_message · L164–222

`def retry_message(project_id: Annotated[UUID, Path()], conversation_id: Annotated[UUID, Path()], message_id: Annotated[UUID, Path()], body: MessageRetryRequest, principal: PrincipalDep, factory: SessionFactoryDep, answer_generator: AnswerGeneratorDep) -> TurnResponse`

- **Inputs:** `project_id`, `conversation_id`, `message_id`, `body`, `principal`, `factory`, `answer_generator`; request/dependency types: `Annotated[UUID, Path()]`, `MessageRetryRequest`, `PrincipalDep`, `SessionFactoryDep`, `AnswerGeneratorDep`; obtains context from `request_transaction(factory)`.
- **Does:** Retry the latest failed/interrupted user turn (no new user row).
  - Dispatch/decoration: `router.post('/{message_id}/retry', response_model=TurnResponse, response_model_by_alias=True)`.
  - Direct call sites: `request_transaction`, `lifecycle.reclaim_turn_for_retry`, `api_error`, `_run_claimed_turn`.
  - Setup/computed values: `claim ← lifecycle.reclaim_turn_for_retry(session, user_id=principal.id, project_id=project_id, conversation_id=conversation_id, message_i…`.
- **Returns:** `_run_claimed_turn(user_id=principal.id, project_id=project_id, conversation_id=conversation_id, claim=claim, factory=factory, answer_generator=answer_generator)`.
  - Error paths: Raises `api_error(404, ErrorCode.NOT_FOUND, str(exc))`, `api_error(409, ErrorCode.DUPLICATE_REQUEST_CONFLICT, str(exc), message_id=exc.message_id, conversation_id=exc.conversation_id, project_id=project_id)`, `api_error(409, ErrorCode.ACTIVE_TURN_IN_PROGRESS, str(exc), message_id=exc.active_message_id, conversation_id=exc.conversation_id, project_id=project_id)`, `api_error(409, ErrorCode.INVALID_STATE, str(exc), message_id=message_id, conversation_id=conversation_id, project_id=project_id)`. Handles `NotFoundError`, `DuplicateRequestConflict`, `ActiveTurnInProgress`, `InvalidStateError`.

### cancel_message · L226–256

`def cancel_message(project_id: Annotated[UUID, Path()], conversation_id: Annotated[UUID, Path()], message_id: Annotated[UUID, Path()], principal: PrincipalDep, factory: SessionFactoryDep) -> MessageCancelResponse`

- **Inputs:** `project_id`, `conversation_id`, `message_id`, `principal`, `factory`; request/dependency types: `Annotated[UUID, Path()]`, `PrincipalDep`, `SessionFactoryDep`; obtains context from `request_transaction(factory)`.
- **Does:** Cancel the active turn; a late provider response cannot commit.
  - Dispatch/decoration: `router.post('/{message_id}/cancel', response_model=MessageCancelResponse, response_model_by_alias=True)`.
  - Direct call sites: `request_transaction`, `lifecycle.cancel_turn`, `api_error`, `MessageCancelResponse`.
  - Setup/computed values: `(message, cancelled) ← lifecycle.cancel_turn(session, user_id=principal.id, project_id=project_id, conversation_id=conversation_id, message_id=message_i…`.
- **Returns:** `MessageCancelResponse(user_message=message, cancelled=cancelled)`.
  - Error paths: Raises `api_error(404, ErrorCode.NOT_FOUND, str(exc))`, `api_error(409, ErrorCode.INVALID_STATE, str(exc), message_id=message_id, conversation_id=conversation_id, project_id=project_id)`. Handles `NotFoundError`, `InvalidStateError`.

### _claim_tx · L264–324

`def _claim_tx(*, factory, project_id: UUID, conversation_id: UUID, user_id: UUID, content: str, client_request_id: UUID)`

- **Inputs:** `factory`, `project_id`, `conversation_id`, `user_id`, `content`, `client_request_id`; obtains context from `request_transaction(factory)`.
- **Does:** Claim a turn in its own transaction. A claim includes the generation token used by later cancellation and publication checks.
  - Direct call sites: `request_transaction`, `lifecycle.claim_new_turn`, `api_error`.
- **Returns:** `lifecycle.claim_new_turn(session, user_id=user_id, project_id=project_id, conversation_id=conversation_id, content=content, client_request_id=client_request_id)`.
  - Error paths: Raises `api_error(404, ErrorCode.NOT_FOUND, str(exc))`, `api_error(409, ErrorCode.DUPLICATE_REQUEST_CONFLICT, str(exc), message_id=exc.message_id, conversation_id=exc.conversation_id, project_id=project_id)`, `api_error(409, ErrorCode.ACTIVE_TURN_IN_PROGRESS, str(exc), message_id=exc.active_message_id, conversation_id=exc.conversation_id, project_id=project_id)`, `api_error(409, ErrorCode.INVALID_STATE, str(exc), conversation_id=conversation_id, project_id=project_id)`, `api_error(500, ErrorCode.INTERNAL_ERROR, 'This turn could not be reconciled; please retry.', conversation_id=conversation_id, project_id=project_id)`. Handles `NotFoundError`, `DuplicateRequestConflict`, `ActiveTurnInProgress`, `InvalidStateError`, `ClaimLostError`.

### _run_claimed_turn · L327–515

`def _run_claimed_turn(*, user_id: UUID, project_id: UUID, conversation_id: UUID, claim, factory, answer_generator: Callable[..., GeneratedAnswer]) -> TurnResponse`

- **Inputs:** `user_id`, `project_id`, `conversation_id`, `claim`, `factory`, `answer_generator`; obtains context from `request_transaction(factory)`.
- **Does:** Load source snapshot and recent history in short transactions, call external providers outside the transaction, then persist under the original token and current resource constraints.
  - Direct call sites: `request_transaction`, `lifecycle.resolve_authorized_sources`, `lifecycle.record_snapshot`, `_mark_failed`, `api_error`, `lifecycle.load_history_turns`, `time.perf_counter`, `answer_generator`, `lifecycle.persist_assistant_answer`, `lifecycle.get_turn_status`.
  - Setup/computed values: `snapshot ← lifecycle.resolve_authorized_sources(session, user_id=user_id, project_id=project_id)`, `claim.snapshot ← snapshot`, `history ← lifecycle.load_history_turns(session, conversation_id=conversation_id)`, `started ← time.perf_counter()`, `generated ← answer_generator(question=claim.content, history=history, authorized_sources=claim.snapshot, user_id=user_id, project_id=project_…`.
  - Branch/loop conditions: `isinstance(exc, SnapshotMismatchError)`, `status is None`, `status == 'cancelled'`.
- **Returns:** `lifecycle.persist_assistant_answer(session, user_id=user_id, project_id=project_id, conversation_id=conversation_id, user_message_id=claim.user_message_id, generation_token=claim.generation_token, snapshot=cla…`.
  - State changes / write-like calls: `claim.snapshot ← snapshot`.
  - Error paths: Raises `api_error(409, ErrorCode.NO_READY_SOURCES, str(exc), message_id=claim.user_message_id, conversation_id=conversation_id, project_id=project_id)`, `api_error(404, ErrorCode.NOT_FOUND, str(exc))`, `api_error(500, ErrorCode.INTERNAL_ERROR, 'Failed to prepare the answer.', message_id=claim.user_message_id, conversation_id=conversation_id, project_id=project_id)`, `api_error(503, ErrorCode.SERVICE_UNAVAILABLE, 'Answer generation is temporarily unavailable. Please retry.', message_id=claim.user_message_id, conversation_id=conversation_id, project_id=project_id)`, `api_error(500, ErrorCode.INTERNAL_ERROR, 'Answer generation failed.', message_id=claim.user_message_id, conversation_id=conversation_id, project_id=project_id)`, `api_error(404, ErrorCode.NOT_FOUND, 'The conversation is no longer available.', conversation_id=conversation_id, project_id=project_id)`, `api_error(409, ErrorCode.INVALID_STATE, message, message_id=claim.user_message_id, conversation_id=conversation_id, project_id=project_id)`. Handles `NoReadySourcesError`, `NotFoundError`, `Exception`, `(NoReadySourcesError, RetrievalNoReadySources)`, `(IndexUnavailableError, GenerationError)`, `ClaimLostError`.

### _mark_failed · L518–532

`def _mark_failed(*, factory, user_message_id: UUID, generation_token: UUID, error_code: str, error_message: str) -> bool`

- **Inputs:** `factory`, `user_message_id`, `generation_token`, `error_code`, `error_message`; obtains context from `request_transaction(factory)`.
- **Does:** Best-effort failure mark (own transaction, token-guarded).
  - Direct call sites: `request_transaction`, `lifecycle.mark_turn_failed`.
- **Returns:** `lifecycle.mark_turn_failed(session, user_message_id=user_message_id, generation_token=generation_token, error_code=error_code, error_message=error_message)`, `False`.
  - Error paths: Handles `Exception`.

## Backend/app/api/notes.py

### account_notes · L21–23

`def account_notes(principal: OnboardedPrincipalDep, session: DbSessionDep, cursor: str | None=None, limit: PageSize=50) -> PaginatedResponse[Note]`

- **Inputs:** `principal`, `session`, `cursor`, `limit`; request/dependency types: `OnboardedPrincipalDep`, `DbSessionDep`.
- **Does:** Invokes `notes.list_notes`.
  - Dispatch/decoration: `router.get('/notes')`.
  - Direct call sites: `notes.list_notes`.
- **Returns:** `notes.list_notes(session, principal.id, None, cursor, limit)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### project_notes · L27–29

`def project_notes(project_id: UUID, principal: OnboardedPrincipalDep, session: DbSessionDep, cursor: str | None=None, limit: PageSize=50) -> PaginatedResponse[Note]`

- **Inputs:** `project_id`, `principal`, `session`, `cursor`, `limit`; request/dependency types: `OnboardedPrincipalDep`, `DbSessionDep`.
- **Does:** Invokes `notes.list_notes`.
  - Dispatch/decoration: `router.get(PROJECT_NOTES)`.
  - Direct call sites: `notes.list_notes`.
- **Returns:** `notes.list_notes(session, principal.id, project_id, cursor, limit)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### create_note · L33–35

`def create_note(project_id: UUID, body: WrittenNote | SavedAnswer, principal: OnboardedPrincipalDep, session: DbSessionDep) -> Note`

- **Inputs:** `project_id`, `body`, `principal`, `session`; request/dependency types: `OnboardedPrincipalDep`, `DbSessionDep`; obtains context from `session.begin()`.
- **Does:** Invokes `session.begin`, `Note.model_validate`, `notes.create_note`.
  - Dispatch/decoration: `router.post(PROJECT_NOTES)`.
  - Direct call sites: `session.begin`, `Note.model_validate`, `notes.create_note`.
- **Returns:** `Note.model_validate(notes.create_note(session, principal.id, project_id, body))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### transfer_note · L39–43

`def transfer_note(project_id: UUID, body: BrowserNote, principal: OnboardedPrincipalDep, session: DbSessionDep) -> Note`

- **Inputs:** `project_id`, `body`, `principal`, `session`; request/dependency types: `OnboardedPrincipalDep`, `DbSessionDep`; obtains context from `session.begin()`.
- **Does:** Invokes `raise_api_error`, `session.begin`, `Note.model_validate`, `notes.transfer_note`.
  - Dispatch/decoration: `router.post(PROJECT_NOTES + '/transfer')`.
  - Direct call sites: `raise_api_error`, `session.begin`, `Note.model_validate`, `notes.transfer_note`.
  - Branch/loop conditions: `body.browser_account_id != principal.appwrite_user_id`.
- **Returns:** `Note.model_validate(notes.transfer_note(session, principal.id, project_id, body))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### edit_note · L47–53

`def edit_note(project_id: UUID, note_id: UUID, body: NoteEdit, principal: OnboardedPrincipalDep, session: DbSessionDep) -> Note`

- **Inputs:** `project_id`, `note_id`, `body`, `principal`, `session`; request/dependency types: `OnboardedPrincipalDep`, `DbSessionDep`; obtains context from `session.begin()`.
- **Does:** Invokes `session.begin`, `notes.note_for_edit`, `session.flush`, `Note.model_validate`.
  - Dispatch/decoration: `router.patch(PROJECT_NOTES + '/{note_id}')`.
  - Direct call sites: `session.begin`, `notes.note_for_edit`, `session.flush`, `Note.model_validate`.
  - Setup/computed values: `row ← notes.note_for_edit(session, principal.id, project_id, note_id, body.revision)`, `(row.title, row.text) ← (body.title, body.text)`, `row.revision ← 1`.
- **Returns:** `Note.model_validate(row)`.
  - State changes / write-like calls: `row.revision ← 1`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### delete_note · L57–60

`def delete_note(project_id: UUID, note_id: UUID, body: NoteRevision, principal: OnboardedPrincipalDep, session: DbSessionDep) -> Response`

- **Inputs:** `project_id`, `note_id`, `body`, `principal`, `session`; request/dependency types: `OnboardedPrincipalDep`, `DbSessionDep`; obtains context from `session.begin()`.
- **Does:** Invokes `session.begin`, `session.delete`, `notes.note_for_edit`, `Response`.
  - Dispatch/decoration: `router.delete(PROJECT_NOTES + '/{note_id}', status_code=204)`.
  - Direct call sites: `session.begin`, `session.delete`, `notes.note_for_edit`, `Response`.
- **Returns:** `Response(status_code=204)`.
  - State changes / write-like calls: `session.delete`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/api/projects.py

### get_current_principal · L74–85

`def get_current_principal(authorization: Annotated[str | None, Header(alias='Authorization')]=None) -> AuthenticatedUser`

- **Inputs:** `authorization`; request/dependency types: `Annotated[str | None, Header(alias='Authorization')]`.
- **Does:** Resolve the principal through Appwrite and the internal-user repository.
  - Direct call sites: `get_principal_resolver().resolve_principal`, `get_principal_resolver`.
- **Returns:** `get_principal_resolver().resolve_principal(authorization or '')`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### require_onboarded · L88–96

`def require_onboarded(principal: AuthenticatedUser) -> AuthenticatedUser`

- **Inputs:** `principal`.
- **Does:** Enforce completed onboarding for every workspace route.
  - Direct call sites: `raise_api_error`.
  - Branch/loop conditions: `not principal.onboarding_completed`.
- **Returns:** `principal`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _get_onboarded_principal · L99–102

`def _get_onboarded_principal(principal: Annotated[AuthenticatedUser, Depends(get_current_principal)]) -> AuthenticatedUser`

- **Inputs:** `principal`; request/dependency types: `Annotated[AuthenticatedUser, Depends(get_current_principal)]`.
- **Does:** Invokes `require_onboarded`.
  - Direct call sites: `require_onboarded`.
- **Returns:** `require_onboarded(principal)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _paginated_dto · L112–116

`def _paginated_dto(rows, next_cursor: str | None) -> PaginatedResponse[ProjectDto]`

- **Inputs:** `rows`, `next_cursor`.
- **Does:** Invokes `PaginatedResponse[ProjectDto]`, `project_to_dto`.
  - Direct call sites: `PaginatedResponse[ProjectDto]`, `project_to_dto`.
- **Returns:** `PaginatedResponse[ProjectDto](items=[project_to_dto(row) for row in rows], next_cursor=next_cursor)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### list_projects · L120–130

`def list_projects(principal: OnboardedPrincipalDep, session: SessionDep, cursor: Annotated[str | None, Query()]=None, limit: Annotated[int, Query(ge=1, le=200)]=50) -> PaginatedResponse[ProjectDto]`

- **Inputs:** `principal`, `session`, `cursor`, `limit`; request/dependency types: `OnboardedPrincipalDep`, `SessionDep`, `Annotated[str | None, Query()]`, `Annotated[int, Query(ge=1, le=200)]`.
- **Does:** GET /projects -> paginated owner-scoped listing.
  - Dispatch/decoration: `router.get('', response_model=PaginatedResponse[ProjectDto])`.
  - Direct call sites: `list_owned_projects`, `_paginated_dto`.
  - Setup/computed values: `(rows, next_cursor) ← list_owned_projects(session, user_id=principal.id, cursor=cursor, limit=limit)`.
- **Returns:** `_paginated_dto(rows, next_cursor)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### create_project · L134–151

`def create_project(payload: ProjectCreateRequest, principal: OnboardedPrincipalDep, session: SessionDep) -> ProjectDto`

- **Inputs:** `payload`, `principal`, `session`; request/dependency types: `ProjectCreateRequest`, `OnboardedPrincipalDep`, `SessionDep`.
- **Does:** POST /projects -> create (system stamps the internal owner).
  - Dispatch/decoration: `router.post('', response_model=ProjectDto, status_code=201)`.
  - Direct call sites: `create_owned_project`, `session.rollback`, `session.commit`, `project_to_dto`.
  - Setup/computed values: `project ← create_owned_project(session, user_id=principal.id, name=payload.name, description=payload.description)`.
- **Returns:** `project_to_dto(project)`.
  - State changes / write-like calls: `session.rollback`, `session.commit`.
  - Error paths: Raises `re-raises current exception`. Handles `Exception`.

### read_project · L155–164

`def read_project(project_id: UUID, principal: OnboardedPrincipalDep, session: SessionDep) -> ProjectDto`

- **Inputs:** `project_id`, `principal`, `session`; request/dependency types: `OnboardedPrincipalDep`, `SessionDep`.
- **Does:** GET /projects/{id} -> owner-scoped read (404 if forged/foreign).
  - Dispatch/decoration: `router.get('/{project_id}', response_model=ProjectDto)`.
  - Direct call sites: `get_owned_project_or_404`, `project_to_dto`.
  - Setup/computed values: `project ← get_owned_project_or_404(session, user_id=principal.id, project_id=project_id)`.
- **Returns:** `project_to_dto(project)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### update_project · L168–199

`def update_project(project_id: UUID, payload: ProjectUpdateRequest, principal: OnboardedPrincipalDep, session: SessionDep) -> ProjectDto`

- **Inputs:** `project_id`, `payload`, `principal`, `session`; request/dependency types: `ProjectUpdateRequest`, `OnboardedPrincipalDep`, `SessionDep`.
- **Does:** PATCH /projects/{id} -> rename / change description.
  - Dispatch/decoration: `router.patch('/{project_id}', response_model=ProjectDto)`.
  - Direct call sites: `get_owned_project_or_404`, `session.rollback`, `raise_api_error`, `update_owned_project`, `session.commit`, `project_to_dto`.
  - Setup/computed values: `project ← get_owned_project_or_404(session, user_id=principal.id, project_id=project_id)`, `fields_set ← set(payload.model_fields_set)`, `project ← update_owned_project(session, project, name=payload.name, description=payload.description, fields_set=fields_set)`.
  - Branch/loop conditions: `not fields_set`.
- **Returns:** `project_to_dto(project)`.
  - State changes / write-like calls: `set`, `session.rollback`, `session.commit`.
  - Error paths: Raises `re-raises current exception`. Handles `Exception`.

### delete_project · L203–276

`def delete_project(project_id: UUID, principal: OnboardedPrincipalDep, session: SessionDep, job_queue: Annotated[DirectJobQueue, Depends(get_job_queue)]) -> ProjectDeleteAccepted`

- **Inputs:** `project_id`, `principal`, `session`, `job_queue`; request/dependency types: `OnboardedPrincipalDep`, `SessionDep`, `Annotated[DirectJobQueue, Depends(get_job_queue)]`.
- **Does:** DELETE /projects/{id} -> 202 while cleanup is pending.
  - Dispatch/decoration: `router.delete('/{project_id}', response_model=ProjectDeleteAccepted, status_code=202)`.
  - Direct call sites: `_query_project`, `raise_api_error`, `session.rollback`, `list_live_documents_for_project`, `default_bucket_id`, `tombstone_document`, `enqueue_document_delete`, `tombstone_project`, `session.commit`, `ProjectDeleteAccepted`.
  - Setup/computed values: `project_or_none ← _query_project(session, user_id=principal.id, project_id=project_id, include_deleted=True)`, `project ← project_or_none`, `documents ← list_live_documents_for_project(session, project_id=project.id)`, `bucket_id ← None`, `bucket_id ← default_bucket_id()`.
  - Branch/loop conditions: `project_or_none is None`, `project_or_none.deleted_at is not None`, `documents`.
- **Returns:** `ProjectDeleteAccepted(project_id=project.id, accepted=True)`.
  - State changes / write-like calls: `session.rollback`, `session.commit`.
  - Error paths: Raises `re-raises current exception`. Handles `RuntimeError`, `Exception`.

## Backend/app/api/users.py

### read_me · L35–41

`def read_me(principal: PrincipalDep) -> ApplicationUser`

- **Inputs:** `principal`; request/dependency types: `PrincipalDep`; obtains context from `request_transaction()`.
- **Does:** Return (and idempotently bootstrap) the signed-in application user.
  - Dispatch/decoration: `router.get('', response_model=ApplicationUser, response_model_by_alias=True)`.
  - Direct call sites: `request_transaction`, `get_user`, `unauthenticated`, `ApplicationUser.model_validate`.
  - Setup/computed values: `user ← get_user(session, principal.id)`.
  - Branch/loop conditions: `user is None`.
- **Returns:** `ApplicationUser.model_validate(user)`.
  - Error paths: Raises `unauthenticated()`.

### update_me · L45–56

`def update_me(payload: ProfileUpdateRequest, principal: PrincipalDep) -> ApplicationUser`

- **Inputs:** `payload`, `principal`; request/dependency types: `ProfileUpdateRequest`, `PrincipalDep`; obtains context from `request_transaction()`.
- **Does:** Complete or update the caller's profile; onboarding is derived.
  - Dispatch/decoration: `router.patch('', response_model=ApplicationUser, response_model_by_alias=True)`.
  - Direct call sites: `request_transaction`, `update_profile`, `unauthenticated`, `ApplicationUser.model_validate`.
  - Setup/computed values: `user ← update_profile(session, user_id=principal.id, name=payload.name, date_of_birth=payload.date_of_birth)`.
  - Branch/loop conditions: `user is None`.
- **Returns:** `ApplicationUser.model_validate(user)`.
  - Error paths: Raises `unauthenticated()`.

## Backend/app/auth/__init__.py

### __getattr__ · L42–50

`def __getattr__(name: str)`

- **Inputs:** `name`.
- **Does:** Invokes `getattr`, `AttributeError`.
  - Direct call sites: `getattr`, `AttributeError`.
  - Branch/loop conditions: `name in _EXPORTS`.
- **Returns:** `getattr(principal, _EXPORTS[name])`.
  - Error paths: Raises `AttributeError(f'module {__name__!r} has no attribute {name!r}')`.

### __dir__ · L53–54

`def __dir__() -> list[str]`

- **Inputs:** No explicit caller-supplied arguments; consults `sorted`.
- **Does:** Invokes `sorted`.
  - Direct call sites: `sorted`.
- **Returns:** `sorted(__all__)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/auth/config.py

### appwrite_endpoint · L21–26

`def appwrite_endpoint() -> str`

- **Inputs:** No explicit caller-supplied arguments; consults `os.environ.get('APPWRITE_ENDPOINT', '').strip`, `os.environ.get('NEXT_PUBLIC_APPWRITE_ENDPOINT', '').strip`, `(endpoint or DEFAULT_ENDPOINT).rstrip`.
- **Does:** Invokes `os.environ.get('APPWRITE_ENDPOINT', '').strip`, `os.environ.get('NEXT_PUBLIC_APPWRITE_ENDPOINT', '').strip`, `(endpoint or DEFAULT_ENDPOINT).rstrip`.
  - Direct call sites: `os.environ.get('APPWRITE_ENDPOINT', '').strip`, `os.environ.get('NEXT_PUBLIC_APPWRITE_ENDPOINT', '').strip`, `(endpoint or DEFAULT_ENDPOINT).rstrip`.
  - Setup/computed values: `endpoint ← os.environ.get('APPWRITE_ENDPOINT', '').strip() or os.environ.get('NEXT_PUBLIC_APPWRITE_ENDPOINT', '').strip()`.
- **Returns:** `(endpoint or DEFAULT_ENDPOINT).rstrip('/')`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### appwrite_project_id · L29–33

`def appwrite_project_id() -> str`

- **Inputs:** No explicit caller-supplied arguments; consults `os.environ.get('APPWRITE_PROJECT_ID', '').strip`, `os.environ.get('NEXT_PUBLIC_APPWRITE_PROJECT_ID', '').strip`.
- **Does:** Invokes `os.environ.get('APPWRITE_PROJECT_ID', '').strip`, `os.environ.get('NEXT_PUBLIC_APPWRITE_PROJECT_ID', '').strip`.
  - Direct call sites: `os.environ.get('APPWRITE_PROJECT_ID', '').strip`, `os.environ.get('NEXT_PUBLIC_APPWRITE_PROJECT_ID', '').strip`.
- **Returns:** `os.environ.get('APPWRITE_PROJECT_ID', '').strip() or os.environ.get('NEXT_PUBLIC_APPWRITE_PROJECT_ID', '').strip()`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### appwrite_configured · L36–37

`def appwrite_configured() -> bool`

- **Inputs:** No explicit caller-supplied arguments; consults `appwrite_project_id`.
- **Does:** Invokes `appwrite_project_id`.
  - Direct call sites: `appwrite_project_id`.
- **Returns:** `bool(appwrite_project_id())`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/auth/errors.py

### _error · L18–24

`def _error(status_code: int, code: ErrorCode, message: str) -> HTTPException`

- **Inputs:** `status_code`, `code`, `message`.
- **Does:** Invokes `ApiError`, `HTTPException`, `error.model_dump`.
  - Direct call sites: `ApiError`, `HTTPException`, `error.model_dump`.
  - Setup/computed values: `error ← ApiError(code=code, message=message)`.
- **Returns:** `HTTPException(status_code=status_code, detail=error.model_dump(by_alias=True))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### unauthenticated · L27–28

`def unauthenticated(message: str='Sign in to access NoteMind.') -> HTTPException`

- **Inputs:** `message`.
- **Does:** Invokes `_error`.
  - Direct call sites: `_error`.
- **Returns:** `_error(401, ErrorCode.UNAUTHENTICATED, message)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### onboarding_required · L31–34

`def onboarding_required(message: str='Complete your profile to continue.') -> HTTPException`

- **Inputs:** `message`.
- **Does:** Invokes `_error`.
  - Direct call sites: `_error`.
- **Returns:** `_error(403, ErrorCode.ONBOARDING_REQUIRED, message)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### forbidden · L37–38

`def forbidden(message: str='You do not have access to this resource.') -> HTTPException`

- **Inputs:** `message`.
- **Does:** Invokes `_error`.
  - Direct call sites: `_error`.
- **Returns:** `_error(403, ErrorCode.FORBIDDEN, message)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### not_found · L41–42

`def not_found(message: str='The requested resource does not exist.') -> HTTPException`

- **Inputs:** `message`.
- **Does:** Invokes `_error`.
  - Direct call sites: `_error`.
- **Returns:** `_error(404, ErrorCode.NOT_FOUND, message)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### conflict · L45–46

`def conflict(message: str) -> HTTPException`

- **Inputs:** `message`.
- **Does:** Invokes `_error`.
  - Direct call sites: `_error`.
- **Returns:** `_error(409, ErrorCode.CONFLICT, message)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### service_unavailable · L49–52

`def service_unavailable(message: str='Identity verification is temporarily unavailable. Please try again.') -> HTTPException`

- **Inputs:** `message`.
- **Does:** Invokes `_error`.
  - Direct call sites: `_error`.
- **Returns:** `_error(503, ErrorCode.SERVICE_UNAVAILABLE, message)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/auth/principal.py

### extract_bearer_token · L63–71

`def extract_bearer_token(authorization_header: str) -> str`

- **Inputs:** `authorization_header`.
- **Does:** Return the token from `Authorization: Bearer <token>` or 401.
  - Direct call sites: `authorization_header.partition`, `scheme.lower`, `unauthenticated`, `token.strip`, `any`, `character.isspace`.
  - Setup/computed values: `(scheme, separator, token) ← authorization_header.partition(' ')`, `token ← token.strip()`.
  - Branch/loop conditions: `not separator or scheme.lower() != 'bearer'`, `not token or any((character.isspace() for character in token))`.
- **Returns:** `token`.
  - Error paths: Raises `unauthenticated()`.

### verify_appwrite_identity · L74–111

`def verify_appwrite_identity(token: str) -> dict[str, str]`

- **Inputs:** `token`.
- **Does:** Verify `token` through Appwrite; return the verified identity.
  - Direct call sites: `config.appwrite_project_id`, `config.appwrite_endpoint`, `service_unavailable`, `Client().set_endpoint(endpoint).set_project(project_id).set_jwt`, `Client().set_endpoint(endpoint).set_project`, `Client().set_endpoint`, `Client`, `Account`, `getattr`, `unauthenticated`, `str(user.get('$id') or '').strip`, `str(user.get('email') or '').strip().lower`, `str(user.get('email') or '').strip`.
  - Setup/computed values: `project_id ← config.appwrite_project_id()`, `endpoint ← config.appwrite_endpoint()`, `client ← Client().set_endpoint(endpoint).set_project(project_id).set_jwt(token)`, `user ← Account(client).get()`, `code ← getattr(error, 'code', None)`.
  - Branch/loop conditions: `not project_id`, `isinstance(code, int) and code in (401, 403)`, `not appwrite_user_id or not email`.
- **Returns:** `{'appwrite_user_id': appwrite_user_id, 'email': email}`.
  - Error paths: Raises `service_unavailable('Identity verification is not configured. Please try again.')`, `service_unavailable()`, `unauthenticated()`, `unauthenticated('An email account is required to access NoteMind.')`. Handles `Exception`, `AppwriteException`.

### PrincipalResolver.__init__ · L121–127

`def PrincipalResolver.__init__(self, verify_identity: IdentityVerifier | None=None, session_scope: SessionScope | None=None) -> None`

- **Inputs:** `verify_identity`, `session_scope`; request/dependency types: `SessionScope | None`.
- **Does:** Computes `self._verify_identity ← verify_identity or verify_appwrite_identity`, `self._session_scope ← session_scope or (lambda: request_transaction())`.
  - Setup/computed values: `self._verify_identity ← verify_identity or verify_appwrite_identity`, `self._session_scope ← session_scope or (lambda: request_transaction())`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self._verify_identity ← verify_identity or verify_appwrite_identity`, `self._session_scope ← session_scope or (lambda: request_transaction())`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### PrincipalResolver.resolve_principal · L129–143

`def PrincipalResolver.resolve_principal(self, authorization_header: str) -> AuthenticatedUser`

- **Inputs:** `authorization_header`; instance/class dependencies read: `self._verify_identity`, `self._session_scope`; obtains context from `self._session_scope()`.
- **Does:** Verify external identity before resolving the internal application user. Claims provided by the caller are not a replacement for the verified provider response.
  - Direct call sites: `extract_bearer_token`, `self._verify_identity`, `self._session_scope`, `bootstrap_user`, `AuthenticatedUser`.
  - Setup/computed values: `token ← extract_bearer_token(authorization_header)`, `identity ← self._verify_identity(token)`, `user ← bootstrap_user(session, appwrite_user_id=identity['appwrite_user_id'], email=identity['email'])`.
- **Returns:** `AuthenticatedUser(id=user.id, appwrite_user_id=user.appwrite_user_id, email=user.email, onboarding_completed=user.onboarding_completed)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### get_principal_resolver · L149–154

`def get_principal_resolver() -> PrincipalResolver`

- **Inputs:** No explicit caller-supplied arguments; consults `PrincipalResolver`.
- **Does:** Default resolver factory (tests override this via FastAPI).
  - Direct call sites: `PrincipalResolver`.
  - Setup/computed values: `_default_resolver ← PrincipalResolver()`.
  - Branch/loop conditions: `_default_resolver is None`.
- **Returns:** `_default_resolver`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### get_principal · L157–162

`def get_principal(resolver: Annotated[PrincipalResolver, Depends(get_principal_resolver)], authorization: Annotated[str | None, Header()]=None) -> AuthenticatedUser`

- **Inputs:** `resolver`, `authorization`; request/dependency types: `Annotated[PrincipalResolver, Depends(get_principal_resolver)]`, `Annotated[str | None, Header()]`.
- **Does:** FastAPI dependency: the verified principal for this request.
  - Direct call sites: `resolver.resolve_principal`.
- **Returns:** `resolver.resolve_principal(authorization or '')`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### require_onboarded · L165–171

`def require_onboarded(principal: Annotated[AuthenticatedUser, Depends(get_principal)]) -> AuthenticatedUser`

- **Inputs:** `principal`; request/dependency types: `Annotated[AuthenticatedUser, Depends(get_principal)]`.
- **Does:** FastAPI dependency: the principal, with profile completion enforced.
  - Direct call sites: `onboarding_required`.
  - Branch/loop conditions: `not principal.onboarding_completed`.
- **Returns:** `principal`.
  - Error paths: Raises `onboarding_required()`.

## Backend/app/config.py

### load_application_env · L11–16

`def load_application_env(path: Path=ROOT_ENV_PATH) -> None`

- **Inputs:** `path`.
- **Does:** Invokes `dotenv_values`.
  - Direct call sites: `dotenv_values`.
  - Branch/loop conditions: `name != 'TEST_DATABASE_URL' and value is not None`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/db/__init__.py

No explicit named function declarations.

## Backend/app/db/base.py

### utcnow · L18–24

`def utcnow() -> datetime`

- **Inputs:** No explicit caller-supplied arguments; consults `datetime.now`.
- **Does:** Timezone-aware "now" used as the Python-side timestamp default.
  - Direct call sites: `datetime.now`.
- **Returns:** `datetime.now(timezone.utc)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### uuid_pk · L46–53

`def uuid_pk() -> Mapped[UUID]`

- **Inputs:** No explicit caller-supplied arguments; consults `mapped_column`, `func.gen_random_uuid`.
- **Does:** Application UUID primary key (Python default + PG server default).
  - Direct call sites: `mapped_column`, `func.gen_random_uuid`.
- **Returns:** `mapped_column(Uuid, primary_key=True, default=uuid4, server_default=func.gen_random_uuid())`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### created_at_col · L56–63

`def created_at_col() -> Mapped[datetime]`

- **Inputs:** No explicit caller-supplied arguments; consults `mapped_column`, `DateTime`, `func.now`.
- **Does:** Timezone-aware creation timestamp with a `now()` server default.
  - Direct call sites: `mapped_column`, `DateTime`, `func.now`.
- **Returns:** `mapped_column(DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now())`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### updated_at_col · L66–74

`def updated_at_col() -> Mapped[datetime]`

- **Inputs:** No explicit caller-supplied arguments; consults `mapped_column`, `DateTime`, `func.now`.
- **Does:** Timezone-aware update timestamp, refreshed on every ORM update.
  - Direct call sites: `mapped_column`, `DateTime`, `func.now`.
- **Returns:** `mapped_column(DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now(), onupdate=utcnow)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/db/models.py

### _in_list · L86–88

`def _in_list(column: str, values: tuple[str, ...]) -> str`

- **Inputs:** `column`, `values`.
- **Does:** Invokes `', '.join`.
  - Direct call sites: `', '.join`.
  - Setup/computed values: `rendered ← ', '.join((f"'{value}'" for value in values))`.
- **Returns:** `f'{column} IN ({rendered})'`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/db/queries.py

### get_owned_project · L22–36

`def get_owned_project(session: Session, *, user_id: UUID, project_id: UUID, include_deleted: bool=False) -> Project | None`

- **Inputs:** `session`, `user_id`, `project_id`, `include_deleted`; request/dependency types: `Session`.
- **Does:** Return the project iff it exists and belongs to `user_id`.
  - Direct call sites: `select(Project).where`, `select`, `statement.where`, `Project.deleted_at.is_`, `session.scalar`.
  - Setup/computed values: `statement ← select(Project).where(Project.id == project_id, Project.user_id == user_id)`, `statement ← statement.where(Project.deleted_at.is_(None))`.
  - Branch/loop conditions: `not include_deleted`.
- **Returns:** `session.scalar(statement)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### get_owned_document · L39–62

`def get_owned_document(session: Session, *, user_id: UUID, project_id: UUID, document_id: UUID, include_deleted: bool=False) -> Document | None`

- **Inputs:** `session`, `user_id`, `project_id`, `document_id`, `include_deleted`; request/dependency types: `Session`.
- **Does:** Return the document iff its project belongs to `user_id`.
  - Direct call sites: `select(Document).join(Project, Project.id == Document.project_id).where`, `select(Document).join`, `select`, `statement.where`, `Document.deleted_at.is_`, `Project.deleted_at.is_`, `session.scalar`.
  - Setup/computed values: `statement ← select(Document).join(Project, Project.id == Document.project_id).where(Document.id == document_id, Document.project_id == projec…`, `statement ← statement.where(Document.deleted_at.is_(None), Project.deleted_at.is_(None))`.
  - Branch/loop conditions: `not include_deleted`.
- **Returns:** `session.scalar(statement)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### get_owned_conversation · L65–85

`def get_owned_conversation(session: Session, *, user_id: UUID, project_id: UUID, conversation_id: UUID, include_deleted: bool=False) -> Conversation | None`

- **Inputs:** `session`, `user_id`, `project_id`, `conversation_id`, `include_deleted`; request/dependency types: `Session`.
- **Does:** Return the conversation iff its project belongs to `user_id`.
  - Direct call sites: `select(Conversation).join(Project, Project.id == Conversation.project_id).where`, `select(Conversation).join`, `select`, `statement.where`, `Project.deleted_at.is_`, `session.scalar`.
  - Setup/computed values: `statement ← select(Conversation).join(Project, Project.id == Conversation.project_id).where(Conversation.id == conversation_id, Conversation.…`, `statement ← statement.where(Project.deleted_at.is_(None))`.
  - Branch/loop conditions: `not include_deleted`.
- **Returns:** `session.scalar(statement)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### get_owned_job · L88–104

`def get_owned_job(session: Session, *, user_id: UUID, job_id: UUID) -> ProcessingJob | None`

- **Inputs:** `session`, `user_id`, `job_id`; request/dependency types: `Session`.
- **Does:** Return the job iff its immutable `owner_user_id` snapshot matches.
  - Direct call sites: `session.scalar`, `select(ProcessingJob).where`, `select`.
- **Returns:** `session.scalar(select(ProcessingJob).where(ProcessingJob.id == job_id, ProcessingJob.owner_user_id == user_id))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### next_message_position · L107–128

`def next_message_position(session: Session, *, conversation_id: UUID) -> int`

- **Inputs:** `session`, `conversation_id`; request/dependency types: `Session`.
- **Does:** Allocate the next monotonic `position` inside a conversation.
  - Direct call sites: `session.scalar`, `select(Conversation.id).where(Conversation.id == conversation_id).with_for_update`, `select(Conversation.id).where`, `select`, `LookupError`, `select(func.coalesce(func.max(Message.position), 0)).where`, `func.coalesce`.
  - Setup/computed values: `locked ← session.scalar(select(Conversation.id).where(Conversation.id == conversation_id).with_for_update())`, `current_max ← session.scalar(select(func.coalesce(func.max(Message.position), 0)).where(Message.conversation_id == conversation_id))`.
  - Branch/loop conditions: `locked is None`.
- **Returns:** `int(current_max or 0) + 1`.
  - Error paths: Raises `LookupError(f'conversation not found: {conversation_id}')`.

## Backend/app/db/session.py

### validate_test_database_url · L43–63

`def validate_test_database_url(url: str, application_url: str | None=None) -> str`

- **Inputs:** `url`, `application_url`.
- **Does:** Validate an explicitly supplied, disposable PostgreSQL test target.
  - Direct call sites: `make_url`, `target.get_backend_name`, `re.search`, `ValueError`, `any`, `identity`, `RuntimeError`.
  - Setup/computed values: `target ← make_url(url)`, `application ← make_url(application_url)`.
  - Branch/loop conditions: `target.get_backend_name() != 'postgresql' or not re.search('(^|[_-])tests?([_-]|$)', target.database or '', re.IGNORECASE)`, `any((key in target.query for key in ('host', 'hostaddr', 'port', 'dbname', 'service')))`, `application_url`, `identity(target) == identity(application)`.
- **Returns:** `url`.
  - Error paths: Raises `ValueError('not a clearly named PostgreSQL test database')`, `ValueError('connection target overrides are not allowed')`, `ValueError('same database as the application')`, `RuntimeError('TEST_DATABASE_URL must target a separate, clearly test-named PostgreSQL database.')`. Handles `(ArgumentError, ValueError, TypeError)`.

### validate_test_database_url.identity · L57–58

`def validate_test_database_url.identity(value)`

- **Inputs:** `value`.
- **Does:** Invokes `(value.host or '').lower`.
  - Direct call sites: `(value.host or '').lower`.
- **Returns:** `((value.host or '').lower(), value.port or 5432, value.database)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### get_database_url · L66–83

`def get_database_url(environment: str | None=None) -> str`

- **Inputs:** `environment`.
- **Does:** Return the database URL for `environment` from the environment.
  - Direct call sites: `(environment or ENV_DEFAULT).strip().lower`, `(environment or ENV_DEFAULT).strip`, `os.environ.get(variable, '').strip`, `RuntimeError`, `validate_test_database_url`, `os.environ.get('DATABASE_URL', '').strip`.
  - Setup/computed values: `env ← (environment or ENV_DEFAULT).strip().lower()`, `variable ← 'TEST_DATABASE_URL' if env == ENV_TEST else 'DATABASE_URL'`, `url ← os.environ.get(variable, '').strip()`.
  - Branch/loop conditions: `env == ENV_TEST`, `not url`.
- **Returns:** `validate_test_database_url(url, os.environ.get('DATABASE_URL', '').strip() or None)`, `url`.
  - Error paths: Raises `RuntimeError(f'{variable} is required (environment={env!r}) but is not set. Refusing to fall back to another database URL.')`.

### make_engine · L86–93

`def make_engine(database_url: str | None=None, *, environment: str | None=None) -> Engine`

- **Inputs:** `database_url`, `environment`.
- **Does:** Create a synchronous SQLAlchemy engine for PostgreSQL (psycopg); driverless URLs are normalized onto psycopg 3.
  - Direct call sites: `normalize_postgres_url`, `get_database_url`, `create_engine`.
  - Setup/computed values: `url ← normalize_postgres_url(database_url or get_database_url(environment))`.
- **Returns:** `create_engine(url, pool_pre_ping=True, future=True)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### make_session_factory · L96–123

`def make_session_factory(database_url: str | None=None, *, environment: str | None=None, expire_on_commit: bool=False) -> sessionmaker[Session]`

- **Inputs:** `database_url`, `environment`, `expire_on_commit`.
- **Does:** Return a cached `sessionmaker` for the resolved database URL.
  - Direct call sites: `get_database_url`, `sessionmaker`, `make_engine`.
  - Setup/computed values: `url ← database_url or get_database_url(environment)`, `cached ← _FACTORY_CACHE.get(url)`, `factory ← sessionmaker(bind=make_engine(url), autoflush=False, autocommit=False, expire_on_commit=expire_on_commit, future=True)`, `_FACTORY_CACHE[url] ← factory`.
  - Branch/loop conditions: `cached is not None`.
- **Returns:** `cached`, `factory`.
  - State changes / write-like calls: `_FACTORY_CACHE[url] ← factory`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### get_session_factory · L126–128

`def get_session_factory(environment: str | None=None) -> sessionmaker[Session]`

- **Inputs:** `environment`.
- **Does:** Lazily resolve the request-scoped session factory from the env.
  - Direct call sites: `make_session_factory`.
- **Returns:** `make_session_factory(environment=environment)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### make_worker_session_factory · L131–150

`def make_worker_session_factory(database_url: str | None=None, *, environment: str | None=None) -> sessionmaker[Session]`

- **Inputs:** `database_url`, `environment`.
- **Does:** Session factory for the PDF worker (separate, uncached-by-default).
  - Direct call sites: `get_database_url`, `sessionmaker`, `make_engine`.
  - Setup/computed values: `url ← database_url or get_database_url(environment)`.
- **Returns:** `sessionmaker(bind=make_engine(url), autoflush=False, autocommit=False, expire_on_commit=False, future=True)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### request_transaction · L154–173

`def request_transaction(session_factory: sessionmaker[Session] | None=None) -> Iterator[Session]`

- **Inputs:** `session_factory`; request/dependency types: `sessionmaker[Session] | None`; obtains context from `factory()`, `session.begin()`.
- **Does:** Run a short unit of work: commit on success, rollback on error.
  - Dispatch/decoration: `contextmanager`.
  - Direct call sites: `get_session_factory`, `factory`, `session.begin`.
  - Setup/computed values: `factory ← session_factory or get_session_factory()`.
- **Returns:** Yields `session`.
  - Error paths: Raises `re-raises current exception`. Handles `Exception`.

### worker_transaction · L177–188

`def worker_transaction(session_factory: sessionmaker[Session] | None=None) -> Iterator[Session]`

- **Inputs:** `session_factory`; request/dependency types: `sessionmaker[Session] | None`; obtains context from `session_factory()`, `session.begin()`.
- **Does:** Worker counterpart of :func:`request_transaction` (same semantics).
  - Dispatch/decoration: `contextmanager`.
  - Direct call sites: `make_worker_session_factory`, `session_factory`, `session.begin`.
  - Setup/computed values: `session_factory ← make_worker_session_factory()`.
  - Branch/loop conditions: `session_factory is None`.
- **Returns:** Yields `session`.
  - Error paths: Raises `re-raises current exception`. Handles `Exception`.

### get_db · L191–202

`def get_db() -> Iterator[Session]`

- **Inputs:** No explicit caller-supplied arguments; obtains context from `factory()`.
- **Does:** FastAPI dependency yielding a request-scoped session.
  - Direct call sites: `get_session_factory`, `factory`.
  - Setup/computed values: `factory ← get_session_factory()`.
- **Returns:** Yields `session`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### normalize_postgres_url · L205–214

`def normalize_postgres_url(url: str) -> str`

- **Inputs:** `url`.
- **Does:** Map a driverless PostgreSQL URL onto the installed psycopg 3 dialect.
  - Direct call sites: `re.sub`.
- **Returns:** `re.sub('^postgres(?:ql)?://', 'postgresql+psycopg://', url, count=1, flags=re.IGNORECASE)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/jobs/__init__.py

No explicit named function declarations.

## Backend/app/jobs/errors.py

### JobError.__init__ · L85–97

`def JobError.__init__(self, code: str, message: str, *, detail: str | None=None) -> None`

- **Inputs:** `code`, `message`, `detail`.
- **Does:** Invokes `ValueError`, `super().__init__`, `super`.
  - Direct call sites: `ValueError`, `super().__init__`, `super`.
  - Setup/computed values: `self.code ← code`, `self.message ← message`, `self.detail ← detail`.
  - Branch/loop conditions: `code not in ALL_ERROR_CODES`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self.code ← code`, `self.message ← message`, `self.detail ← detail`.
  - Error paths: Raises `ValueError(f'unknown job error code: {code!r}')`.

### JobError.retryable · L100–101

`def JobError.retryable(self) -> bool`

- **Inputs:** No explicit caller-supplied arguments; instance/class dependencies read: `self.code`.
- **Does:** Exposes `self.code in RETRYABLE_ERROR_CODES`.
  - Dispatch/decoration: `property`.
- **Returns:** `self.code in RETRYABLE_ERROR_CODES`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobError.__repr__ · L103–104

`def JobError.__repr__(self) -> str`

- **Inputs:** No explicit caller-supplied arguments; instance/class dependencies read: `self.code`, `self.message`.
- **Does:** Exposes `f'JobError(code={self.code!r}, message={self.message!r})'`.
- **Returns:** `f'JobError(code={self.code!r}, message={self.message!r})'`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### safe_message · L107–116

`def safe_message(exc: BaseException, *, limit: int=500) -> str`

- **Inputs:** `exc`, `limit`.
- **Does:** Bounded, single-line summary of an unexpected exception for logs/DB.
  - Direct call sites: `' '.join`, `str(exc).split`, `type`.
  - Setup/computed values: `text ← ' '.join(str(exc).split())`, `text ← text[:limit - 3] + '...'`.
  - Branch/loop conditions: `len(text) > limit`.
- **Returns:** `text or type(exc).__name__`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### compute_backoff_seconds · L119–140

`def compute_backoff_seconds(attempt: int, *, base_seconds: int=5, cap_seconds: int=3600, jitter_seed: str='') -> int`

- **Inputs:** `attempt`, `base_seconds`, `cap_seconds`, `jitter_seed`.
- **Does:** Bounded exponential backoff before the next attempt.
  - Direct call sites: `hashlib.sha256(jitter_seed.encode('utf-8')).hexdigest`, `hashlib.sha256`, `jitter_seed.encode`.
  - Setup/computed values: `exponent ← max(0, attempt - 1)`, `delay ← base_seconds * 2 ** exponent`, `digest ← hashlib.sha256(jitter_seed.encode('utf-8')).hexdigest()`, `jitter ← int(digest[:8], 16) % max(1, base_seconds)`, `delay ← jitter`.
  - Branch/loop conditions: `jitter_seed`.
- **Returns:** `min(delay, cap_seconds)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/jobs/ports.py

### StoragePort.inspect_storage_file · L34–35

`def StoragePort.inspect_storage_file(self, *, bucket_id: str, file_id: str) -> StorageFileInfo`

- **Inputs:** `bucket_id`, `file_id`.
- **Does:** Declares an adapter method; implementation supplied elsewhere.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### StoragePort.open_storage_range · L37–40

`def StoragePort.open_storage_range(self, *, bucket_id: str, file_id: str, range_header: str | None) -> tuple[bytes, dict[str, str]]`

- **Inputs:** `bucket_id`, `file_id`, `range_header`.
- **Does:** Declares an adapter method; implementation supplied elsewhere.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### StoragePort.delete_storage_file · L42–43

`def StoragePort.delete_storage_file(self, *, bucket_id: str, file_id: str) -> None`

- **Inputs:** `bucket_id`, `file_id`.
- **Does:** Declares an adapter method; implementation supplied elsewhere.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### EmbedderPort.embed_texts · L49–50

`def EmbedderPort.embed_texts(self, texts: Sequence[str]) -> list[list[float]]`

- **Inputs:** `texts`.
- **Does:** Declares an adapter method; implementation supplied elsewhere.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### IndexPort.publish_index_version · L56–66

`def IndexPort.publish_index_version(self, *, user_id: UUID | str, project_id: UUID | str, document_id: UUID | str, index_version: UUID | str, chunks: Sequence[PdfChunk], embeddings: Sequence[Sequence[float]] | None=None) -> int`

- **Inputs:** `user_id`, `project_id`, `document_id`, `index_version`, `chunks`, `embeddings`.
- **Does:** Declares an adapter method; implementation supplied elsewhere.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### IndexPort.delete_index_version · L68–76

`def IndexPort.delete_index_version(self, *, user_id: UUID | str | None=None, project_id: UUID | str | None=None, document_id: UUID | str, index_version: UUID | str) -> None`

- **Inputs:** `user_id`, `project_id`, `document_id`, `index_version`.
- **Does:** Declares an adapter method; implementation supplied elsewhere.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### QueuePort.claim_next_jobs · L82–85

`def QueuePort.claim_next_jobs(self, *, worker_id: str, limit: int, lease_seconds: int) -> list[JobClaim]`

- **Inputs:** `worker_id`, `limit`, `lease_seconds`.
- **Does:** Pick available jobs under a PostgreSQL transaction and assign a new fenced lease. The worker uses the returned lease owner/token to prove liveness on later updates.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### QueuePort.renew_job_lease · L87–90

`def QueuePort.renew_job_lease(self, *, job_id: UUID, lease_token: int, worker_id: str, lease_seconds: int) -> bool`

- **Inputs:** `job_id`, `lease_token`, `worker_id`, `lease_seconds`.
- **Does:** Declares an adapter method; implementation supplied elsewhere.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### QueuePort.update_progress · L92–102

`def QueuePort.update_progress(self, *, job_id: UUID, lease_token: int, worker_id: str, stage: str | None=None, progress_current: int | None=None, progress_total: int | None=None) -> bool`

- **Inputs:** `job_id`, `lease_token`, `worker_id`, `stage`, `progress_current`, `progress_total`.
- **Does:** Declares an adapter method; implementation supplied elsewhere.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### QueuePort.complete_job · L104–107

`def QueuePort.complete_job(self, *, job_id: UUID, lease_token: int, worker_id: str, chunk_count: int | None=None) -> bool`

- **Inputs:** `job_id`, `lease_token`, `worker_id`, `chunk_count`.
- **Does:** A success update is guarded at publication time, not merely at download start. Only the authoritative PostgreSQL active version can become visible to retrieval.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### QueuePort.fail_job · L109–120

`def QueuePort.fail_job(self, *, job_id: UUID, lease_token: int, worker_id: str, error_code: str, error_message: str, retryable: bool, **backoff: Any) -> bool`

- **Inputs:** `job_id`, `lease_token`, `worker_id`, `error_code`, `error_message`, `retryable`, `**backoff`.
- **Does:** Failure policy separates a future retry with bounded backoff from a terminal error; an older worker does not get to reschedule another worker’s claim.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### QueuePort.load_job_context · L122–123

`def QueuePort.load_job_context(self, job_id: UUID) -> Any`

- **Inputs:** `job_id`.
- **Does:** Declares an adapter method; implementation supplied elsewhere.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/jobs/queue.py

### JobContext.storage_file_id · L148–149

`def JobContext.storage_file_id(self) -> str | None`

- **Inputs:** No explicit caller-supplied arguments; instance/class dependencies read: `self.file_id`, `self.doc_appwrite_file_id`.
- **Does:** Exposes `self.file_id or self.doc_appwrite_file_id`.
  - Dispatch/decoration: `property`.
- **Returns:** `self.file_id or self.doc_appwrite_file_id`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobContext.storage_bucket_id · L152–153

`def JobContext.storage_bucket_id(self) -> str | None`

- **Inputs:** No explicit caller-supplied arguments; instance/class dependencies read: `self.bucket_id`.
- **Does:** Exposes `self.bucket_id`.
  - Dispatch/decoration: `property`.
- **Returns:** `self.bucket_id`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobContext.storage_file_name · L156–157

`def JobContext.storage_file_name(self) -> str | None`

- **Inputs:** No explicit caller-supplied arguments; instance/class dependencies read: `self.file_name`, `self.doc_file_name`.
- **Does:** Exposes `self.file_name or self.doc_file_name`.
  - Dispatch/decoration: `property`.
- **Returns:** `self.file_name or self.doc_file_name`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### lease_is_current · L176–193

`def lease_is_current(*, status: str | None, lease_owner: str | None, lease_token: int | None, lease_expires_at: datetime | None, worker_id: str, token: int, now: datetime) -> bool`

- **Inputs:** `status`, `lease_owner`, `lease_token`, `lease_expires_at`, `worker_id`, `token`, `now`.
- **Does:** This predicate ties processing ownership to status, token, owner and expiration together. A matching worker name alone is not enough.
- **Returns:** `status == STATUS_RUNNING and lease_owner == worker_id and (lease_token == token) and (lease_expires_at is not None) and (lease_expires_at > now)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### evaluate_publication · L196–238

`def evaluate_publication(job: Any, document: Any, project: Any, *, worker_id: str, lease_token: int, now: datetime) -> tuple[bool, str]`

- **Inputs:** `job`, `document`, `project`, `worker_id`, `lease_token`, `now`.
- **Does:** Check job, document and project together before publishing. A valid lease alone does not permit writing to a stale epoch or deleted scope.
  - Direct call sites: `lease_is_current`, `getattr`.
  - Branch/loop conditions: `job.status == STATUS_SUCCEEDED`, `document is not None and document.active_index_version == job.index_version`, `job.status != STATUS_RUNNING`, `not lease_is_current(status=job.status, lease_owner=job.lease_owner, lease_token=job.lease_token, lease_expires_at=job.lease_expires_at, worker_id=worker_id, token=lease_token, now=now)`, `job.index_version is None`, `document is None or getattr(document, 'deleted_at', None) is not None`, `project is not None and project.deleted_at is not None`, `document.processing_epoch != job.target_epoch`.
- **Returns:** `(True, 'already_published')`, `(False, 'already_terminal')`, `(False, 'lease_lost')`, `(False, 'missing_index_version')`, `(False, 'document_gone')`, `(False, 'project_gone')`, `(False, 'epoch_mismatch')`, `(True, 'ok')`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _clear_lease · L241–248

`def _clear_lease(job: ProcessingJob) -> None`

- **Inputs:** `job`.
- **Does:** Computes `job.lease_owner ← None`, `job.lease_expires_at ← None`.
  - Setup/computed values: `job.lease_owner ← None`, `job.lease_expires_at ← None`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - State changes / write-like calls: `job.lease_owner ← None`, `job.lease_expires_at ← None`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _snapshot_get · L251–254

`def _snapshot_get(snapshot: Mapping[str, Any] | None, key: str, default: Any=None) -> Any`

- **Inputs:** `snapshot`, `key`, `default`.
- **Does:** Exposes `snapshot.get(key, default)`, `default`.
  - Branch/loop conditions: `isinstance(snapshot, Mapping)`.
- **Returns:** `snapshot.get(key, default)`, `default`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### enqueue_job · L262–320

`def enqueue_job(session: Session, *, owner_user_id: UUID, project_id: UUID, target_document_id: UUID, document_id: UUID | None, kind: str, target_epoch: int, resource_snapshot: dict[str, Any], available_at: datetime | None=None, max_attempts: int=3, status: str=STATUS_QUEUED, stage: str | None=None) -> ProcessingJob`

- **Inputs:** `session`, `owner_user_id`, `project_id`, `target_document_id`, `document_id`, `kind`, `target_epoch`, `resource_snapshot`, `available_at`, `max_attempts`, `status`, `stage`; request/dependency types: `Session`; obtains context from `session.begin_nested()`.
- **Does:** Insert or return one active job row in the caller's transaction.
  - Direct call sites: `ValueError`, `ProcessingJob`, `utcnow`, `find_nonterminal_job`, `session.begin_nested`, `session.add`, `session.flush`.
  - Setup/computed values: `job ← ProcessingJob(document_id=document_id, owner_user_id=owner_user_id, project_id=project_id, target_document_id=target_document_id,…`, `existing ← find_nonterminal_job(session, target_document_id=target_document_id, kind=kind)`, `winner ← find_nonterminal_job(session, target_document_id=target_document_id, kind=kind)`.
  - Branch/loop conditions: `max_attempts < 1`, `not isinstance(resource_snapshot, dict)`, `existing is not None`, `winner is not None`.
- **Returns:** `existing`, `winner`, `job`.
  - State changes / write-like calls: `session.add`, `session.flush`.
  - Error paths: Raises `ValueError('max_attempts must be >= 1')`, `ValueError('resource_snapshot must be a JSON object')`, `re-raises current exception`. Handles `IntegrityError`.

### find_nonterminal_job · L323–335

`def find_nonterminal_job(session: Session, *, target_document_id: UUID, kind: str) -> ProcessingJob | None`

- **Inputs:** `session`, `target_document_id`, `kind`; request/dependency types: `Session`.
- **Does:** Fetch the active job for a target/kind, if one exists.
  - Direct call sites: `session.scalar`, `select(ProcessingJob).where`, `select`, `ProcessingJob.status.in_`.
- **Returns:** `session.scalar(select(ProcessingJob).where(ProcessingJob.target_document_id == target_document_id, ProcessingJob.kind == kind, ProcessingJob.status.in_((STATUS_AWAITING_UPLOAD, STATUS_QUEUED, STATUS_RUNNING, S…`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### claim_next_jobs · L343–420

`def claim_next_jobs(session: Session, *, worker_id: str, limit: int, lease_seconds: int) -> list[JobClaim]`

- **Inputs:** `session`, `worker_id`, `limit`, `lease_seconds`; request/dependency types: `Session`.
- **Does:** Pick available jobs under a PostgreSQL transaction and assign a new fenced lease. The worker uses the returned lease owner/token to prove liveness on later updates.
  - Direct call sites: `utcnow`, `session.scalars(select(ProcessingJob).where(ProcessingJob.status.in_((STATUS_QUEUED, STATUS_RETRY_WAIT)), ProcessingJob.available_at <= now, ProcessingJob.attempt_count < ProcessingJob.max_attempts).order_by(P…`, `session.scalars`, `select(ProcessingJob).where(ProcessingJob.status.in_((STATUS_QUEUED, STATUS_RETRY_WAIT)), ProcessingJob.available_at <= now, ProcessingJob.attempt_count < ProcessingJob.max_attempts).order_by(ProcessingJob.ava…`, `select(ProcessingJob).where(ProcessingJob.status.in_((STATUS_QUEUED, STATUS_RETRY_WAIT)), ProcessingJob.available_at <= now, ProcessingJob.attempt_count < ProcessingJob.max_attempts).order_by`, `select(ProcessingJob).where`, `select`, `ProcessingJob.status.in_`, `_clear_lease`, `timedelta`, `uuid4`, `JobClaim`, `session.flush`.
  - Setup/computed values: `now ← utcnow()`, `rows ← session.scalars(select(ProcessingJob).where(ProcessingJob.status.in_((STATUS_QUEUED, STATUS_RETRY_WAIT)), ProcessingJob.available…`, `claims ← []`, `document ← session.get(Document, job.target_document_id) if job.target_document_id else None`, `job.status ← STATUS_CANCELLED`.
  - Branch/loop conditions: `limit < 1`, `job.target_document_id`, `document is None or (document.deleted_at is not None and job.kind != KIND_DELETE)`, `job.kind == KIND_DELETE`, `job.kind == KIND_PROCESS`, `job.index_version is not None`, `document.processing_epoch == job.target_epoch`.
- **Returns:** `[]`, `claims`.
  - State changes / write-like calls: `job.status ← STATUS_CANCELLED`, `job.finished_at ← now`, `job.last_error_code ← CANCELLED_MARKER`, `job.last_error_message ← 'document was deleted before the job was claimed'`, `job.attempt_count ← (job.attempt_count or 0) + 1`, `job.lease_token ← (job.lease_token or 0) + 1`, `job.lease_owner ← worker_id`, `job.lease_expires_at ← now + timedelta(seconds=lease_seconds)`, `job.status ← STATUS_RUNNING`, `job.stage ← STAGE_DELETING if job.kind == KIND_DELETE else STAGE_EXTRACTING`, `job.finished_at ← None`, `snapshot['superseded_index_versions'] ← superseded`, `superseded.append`, `claims.append`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### renew_job_lease · L423–444

`def renew_job_lease(session: Session, *, job_id: UUID, lease_token: int, worker_id: str, lease_seconds: int) -> bool`

- **Inputs:** `session`, `job_id`, `lease_token`, `worker_id`, `lease_seconds`; request/dependency types: `Session`.
- **Does:** Compare-and-set heartbeat.  False when the claim is no longer ours.
  - Direct call sites: `utcnow`, `session.execute`, `update(ProcessingJob).where(ProcessingJob.id == job_id, ProcessingJob.status == STATUS_RUNNING, ProcessingJob.lease_owner == worker_id, ProcessingJob.lease_token == lease_token, ProcessingJob.lease_expires_at …`, `update(ProcessingJob).where`, `update`, `timedelta`.
  - Setup/computed values: `now ← utcnow()`, `result ← session.execute(update(ProcessingJob).where(ProcessingJob.id == job_id, ProcessingJob.status == STATUS_RUNNING, ProcessingJob.lea…`.
- **Returns:** `bool(result.rowcount)`.
  - State changes / write-like calls: `session.execute`, `update`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### update_progress · L447–479

`def update_progress(session: Session, *, job_id: UUID, lease_token: int, worker_id: str, stage: str | None=None, progress_current: int | None=None, progress_total: int | None=None) -> bool`

- **Inputs:** `session`, `job_id`, `lease_token`, `worker_id`, `stage`, `progress_current`, `progress_total`; request/dependency types: `Session`.
- **Does:** Guarded stage/progress update (same fencing guard as renewal).
  - Direct call sites: `utcnow`, `session.execute`, `update(ProcessingJob).where(ProcessingJob.id == job_id, ProcessingJob.status == STATUS_RUNNING, ProcessingJob.lease_owner == worker_id, ProcessingJob.lease_token == lease_token, ProcessingJob.lease_expires_at …`, `update(ProcessingJob).where`, `update`.
  - Setup/computed values: `now ← utcnow()`, `values ← {}`, `values['stage'] ← stage`, `values['progress_current'] ← progress_current`, `values['progress_total'] ← progress_total`.
  - Branch/loop conditions: `stage is not None`, `progress_current is not None`, `progress_total is not None`, `not values`.
- **Returns:** `True`, `bool(result.rowcount)`.
  - State changes / write-like calls: `values['stage'] ← stage`, `values['progress_current'] ← progress_current`, `values['progress_total'] ← progress_total`, `session.execute`, `update`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### complete_job · L487–561

`def complete_job(session: Session, *, job_id: UUID, lease_token: int, worker_id: str, chunk_count: int | None=None) -> bool`

- **Inputs:** `session`, `job_id`, `lease_token`, `worker_id`, `chunk_count`; request/dependency types: `Session`.
- **Does:** A success update is guarded at publication time, not merely at download start. Only the authoritative PostgreSQL active version can become visible to retrieval.
  - Direct call sites: `utcnow`, `session.scalar`, `select(ProcessingJob).where(ProcessingJob.id == job_id).with_for_update`, `select(ProcessingJob).where`, `select`, `lease_is_current`, `evaluate_publication`, `ValueError`, `_clear_lease`, `session.flush`.
  - Setup/computed values: `now ← utcnow()`, `job ← session.scalar(select(ProcessingJob).where(ProcessingJob.id == job_id).with_for_update())`, `document ← session.get(Document, job.target_document_id)`, `project ← session.get(Project, job.project_id)`.
  - Branch/loop conditions: `job is None`, `job.status == STATUS_SUCCEEDED`, `job.kind != KIND_PROCESS`, `job.kind == KIND_DELETE`, `not lease_is_current(status=job.status, lease_owner=job.lease_owner, lease_token=job.lease_token, lease_expires_at=job.lease_expires_at, worker_id=worker_id, token=lease_token, now=now)`, `not allowed`, `job.kind == KIND_PROCESS`, `chunk_count is not None`, `count is None`.
- **Returns:** `False`, `True`, `bool(document is not None and document.active_index_version == job.index_version)`.
  - State changes / write-like calls: `document.status ← 'Completed'`, `document.active_index_version ← job.index_version`, `document.chunk_count ← int(count)`, `document.processed_at ← now`, `document.processing_error ← None`, `document.chroma_collection ← COLLECTION_NAME`, `document.chroma_document_id ← str(job.index_version)`, `job.status ← STATUS_SUCCEEDED`, `job.stage ← None`, `job.finished_at ← now`, `job.last_error_code ← None`, `job.last_error_message ← None`, `session.flush`.
  - Error paths: Raises `ValueError('complete_job needs chunk_count (or progress_total) for process jobs')`.

### fail_job · L564–627

`def fail_job(session: Session, *, job_id: UUID, lease_token: int, worker_id: str, error_code: str, error_message: str, retryable: bool, backoff_base_seconds: int=DEFAULT_BACKOFF_BASE_SECONDS, backoff_cap_seconds: int=DEFAULT_BACKOFF_CAP_SECONDS) -> bool`

- **Inputs:** `session`, `job_id`, `lease_token`, `worker_id`, `error_code`, `error_message`, `retryable`, `backoff_base_seconds`, `backoff_cap_seconds`; request/dependency types: `Session`.
- **Does:** Failure policy separates a future retry with bounded backoff from a terminal error; an older worker does not get to reschedule another worker’s claim.
  - Direct call sites: `utcnow`, `session.scalar`, `select(ProcessingJob).where(ProcessingJob.id == job_id).with_for_update`, `select(ProcessingJob).where`, `select`, `lease_is_current`, `timedelta`, `compute_backoff_seconds`, `_clear_lease`, `session.flush`.
  - Setup/computed values: `now ← utcnow()`, `job ← session.scalar(select(ProcessingJob).where(ProcessingJob.id == job_id).with_for_update())`, `job.last_error_code ← error_code`, `job.last_error_message ← error_message`, `will_retry ← retryable and (job.attempt_count or 0) < (job.max_attempts or 1)`.
  - Branch/loop conditions: `job is None or not lease_is_current(status=job.status, lease_owner=job.lease_owner, lease_token=job.lease_token, lease_expires_at=job.lease_expires_at, worker_id=worker_id, token=lease_token, now=now)`, `will_retry`, `job.kind == KIND_PROCESS`, `document is not None and document.deleted_at is None and (document.processing_epoch == job.target_epoch)`.
- **Returns:** `False`, `True`.
  - State changes / write-like calls: `job.last_error_code ← error_code`, `job.last_error_message ← error_message`, `job.status ← STATUS_RETRY_WAIT`, `job.stage ← None`, `job.available_at ← now + timedelta(seconds=compute_backoff_seconds(job.attempt_count or 1, base_seconds=backoff_base_seconds, cap_seconds=backoff_cap_seconds, jitt…`, `job.status ← STATUS_FAILED`, `job.finished_at ← now`, `document.status ← 'Failed'`, `document.processing_error ← f'{error_code}: {error_message}'`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### cancel_job · L630–649

`def cancel_job(session: Session, *, job_id: UUID, reason: str) -> bool`

- **Inputs:** `session`, `job_id`, `reason`; request/dependency types: `Session`.
- **Does:** Cancel a nonterminal job (deletion/retry invalidation).
  - Direct call sites: `session.scalar`, `select(ProcessingJob).where(ProcessingJob.id == job_id).with_for_update`, `select(ProcessingJob).where`, `select`, `utcnow`, `_clear_lease`, `session.flush`.
  - Setup/computed values: `job ← session.scalar(select(ProcessingJob).where(ProcessingJob.id == job_id).with_for_update())`, `job.lease_token ← (job.lease_token or 0) + 1`, `job.status ← STATUS_CANCELLED`, `job.finished_at ← utcnow()`, `job.last_error_code ← CANCELLED_MARKER`.
  - Branch/loop conditions: `job is None or job.status in TERMINAL_STATUSES`.
- **Returns:** `False`, `True`.
  - State changes / write-like calls: `job.lease_token ← (job.lease_token or 0) + 1`, `job.status ← STATUS_CANCELLED`, `job.finished_at ← utcnow()`, `job.last_error_code ← CANCELLED_MARKER`, `job.last_error_message ← reason`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### load_job_context · L657–694

`def load_job_context(session: Session, job_id: UUID) -> JobContext | None`

- **Inputs:** `session`, `job_id`; request/dependency types: `Session`.
- **Does:** Load a job plus its snapshot/document facts for the worker.
  - Direct call sites: `JobContext`, `_snapshot_get`.
  - Setup/computed values: `job ← session.get(ProcessingJob, job_id)`, `document ← session.get(Document, job.target_document_id)`, `snapshot ← dict(job.resource_snapshot or {})`.
  - Branch/loop conditions: `job is None`, `document`.
- **Returns:** `None`, `JobContext(job_id=job.id, kind=job.kind, status=job.status, target_document_id=job.target_document_id, target_epoch=job.target_epoch, owner_user_id=job.owner_user_id, project_id=job.project_id, document_id=job…`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### find_expired_awaiting_upload · L697–716

`def find_expired_awaiting_upload(session: Session, *, cutoff: datetime, limit: int) -> list[JobContext]`

- **Inputs:** `session`, `cutoff`, `limit`; request/dependency types: `Session`.
- **Does:** Jobs still `awaiting_upload` past their TTL (reconciliation).
  - Direct call sites: `session.scalars(select(ProcessingJob).where(ProcessingJob.status == STATUS_AWAITING_UPLOAD, ProcessingJob.created_at <= cutoff).order_by(ProcessingJob.created_at).limit(limit).with_for_update(skip_locked=True)…`, `session.scalars`, `select(ProcessingJob).where(ProcessingJob.status == STATUS_AWAITING_UPLOAD, ProcessingJob.created_at <= cutoff).order_by(ProcessingJob.created_at).limit(limit).with_for_update`, `select(ProcessingJob).where(ProcessingJob.status == STATUS_AWAITING_UPLOAD, ProcessingJob.created_at <= cutoff).order_by(ProcessingJob.created_at).limit`, `select(ProcessingJob).where(ProcessingJob.status == STATUS_AWAITING_UPLOAD, ProcessingJob.created_at <= cutoff).order_by`, `select(ProcessingJob).where`, `select`, `load_job_context`.
  - Setup/computed values: `rows ← session.scalars(select(ProcessingJob).where(ProcessingJob.status == STATUS_AWAITING_UPLOAD, ProcessingJob.created_at <= cutoff).o…`, `contexts ← []`, `context ← load_job_context(session, row.id)`.
  - Branch/loop conditions: `context is not None`.
- **Returns:** `contexts`.
  - State changes / write-like calls: `contexts.append`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### apply_awaiting_upload_outcome · L719–773

`def apply_awaiting_upload_outcome(session: Session, *, job_id: UUID, outcome: str, error_code: str | None=None, error_message: str | None=None) -> bool`

- **Inputs:** `session`, `job_id`, `outcome`, `error_code`, `error_message`; request/dependency types: `Session`.
- **Does:** Apply a reconciliation outcome for an `awaiting_upload` job.
  - Direct call sites: `utcnow`, `session.scalar`, `select(ProcessingJob).where(ProcessingJob.id == job_id).with_for_update`, `select(ProcessingJob).where`, `select`, `_snapshot_get`, `_clear_lease`, `ValueError`, `session.flush`.
  - Setup/computed values: `now ← utcnow()`, `job ← session.scalar(select(ProcessingJob).where(ProcessingJob.id == job_id).with_for_update())`, `document ← session.get(Document, job.target_document_id)`, `snapshot ← dict(job.resource_snapshot or {})`, `job.status ← STATUS_QUEUED`.
  - Branch/loop conditions: `job is None or job.status != STATUS_AWAITING_UPLOAD`, `outcome == 'queued'`, `document is not None and document.deleted_at is None`, `_snapshot_get(snapshot, 'expected_size_bytes') is not None`, `_snapshot_get(snapshot, 'expected_sha256') is not None`, `outcome == 'failed'`, `document is not None and document.deleted_at is None and (document.processing_epoch == job.target_epoch)`.
- **Returns:** `False`, `True`.
  - State changes / write-like calls: `job.status ← STATUS_QUEUED`, `job.available_at ← now`, `job.stage ← None`, `document.file_size ← int(_snapshot_get(snapshot, 'expected_size_bytes'))`, `document.content_sha256 ← str(_snapshot_get(snapshot, 'expected_sha256'))`, `document.upload_completed_at ← now`, `job.status ← STATUS_FAILED`, `job.finished_at ← now`, `job.last_error_code ← error_code`, `job.last_error_message ← error_message`, `document.status ← 'Failed'`, `document.processing_error ← f'{error_code}: {error_message}'`, `session.flush`.
  - Error paths: Raises `ValueError(f'unknown awaiting-upload outcome: {outcome!r}')`.

### find_expired_leases · L776–794

`def find_expired_leases(session: Session, *, now: datetime, limit: int) -> list[JobContext]`

- **Inputs:** `session`, `now`, `limit`; request/dependency types: `Session`.
- **Does:** `running` jobs whose lease has expired (worker presumably dead).
  - Direct call sites: `session.scalars(select(ProcessingJob).where(ProcessingJob.status == STATUS_RUNNING, ProcessingJob.lease_expires_at.is_not(None), ProcessingJob.lease_expires_at <= now).order_by(ProcessingJob.lease_expires_at).…`, `session.scalars`, `select(ProcessingJob).where(ProcessingJob.status == STATUS_RUNNING, ProcessingJob.lease_expires_at.is_not(None), ProcessingJob.lease_expires_at <= now).order_by(ProcessingJob.lease_expires_at).limit(limit).wit…`, `select(ProcessingJob).where(ProcessingJob.status == STATUS_RUNNING, ProcessingJob.lease_expires_at.is_not(None), ProcessingJob.lease_expires_at <= now).order_by(ProcessingJob.lease_expires_at).limit`, `select(ProcessingJob).where(ProcessingJob.status == STATUS_RUNNING, ProcessingJob.lease_expires_at.is_not(None), ProcessingJob.lease_expires_at <= now).order_by`, `select(ProcessingJob).where`, `select`, `ProcessingJob.lease_expires_at.is_not`, `load_job_context`.
  - Setup/computed values: `rows ← session.scalars(select(ProcessingJob).where(ProcessingJob.status == STATUS_RUNNING, ProcessingJob.lease_expires_at.is_not(None), …`, `contexts ← []`, `context ← load_job_context(session, row.id)`.
  - Branch/loop conditions: `context is not None`.
- **Returns:** `contexts`.
  - State changes / write-like calls: `contexts.append`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### expire_lease · L797–851

`def expire_lease(session: Session, *, job_id: UUID, now: datetime, backoff_base_seconds: int=DEFAULT_BACKOFF_BASE_SECONDS, backoff_cap_seconds: int=DEFAULT_BACKOFF_CAP_SECONDS) -> str`

- **Inputs:** `session`, `job_id`, `now`, `backoff_base_seconds`, `backoff_cap_seconds`; request/dependency types: `Session`.
- **Does:** Revoke one expired lease: requeue with backoff or fail.
  - Direct call sites: `session.scalar`, `select(ProcessingJob).where(ProcessingJob.id == job_id).with_for_update`, `select(ProcessingJob).where`, `select`, `timedelta`, `compute_backoff_seconds`, `_clear_lease`, `session.flush`.
  - Setup/computed values: `job ← session.scalar(select(ProcessingJob).where(ProcessingJob.id == job_id).with_for_update())`, `job.last_error_code ← ERROR_LEASE_EXPIRED`, `job.last_error_message ← 'worker lease expired without heartbeat'`, `job.status ← STATUS_RETRY_WAIT`, `job.stage ← None`.
  - Branch/loop conditions: `job is None or job.status != STATUS_RUNNING or job.lease_expires_at is None or (job.lease_expires_at > now)`, `(job.attempt_count or 0) < (job.max_attempts or 1)`, `job.kind == KIND_PROCESS`, `document is not None and document.deleted_at is None and (document.processing_epoch == job.target_epoch)`.
- **Returns:** `'skipped'`, `STATUS_RETRY_WAIT`, `STATUS_FAILED`.
  - State changes / write-like calls: `job.last_error_code ← ERROR_LEASE_EXPIRED`, `job.last_error_message ← 'worker lease expired without heartbeat'`, `job.status ← STATUS_RETRY_WAIT`, `job.stage ← None`, `job.available_at ← now + timedelta(seconds=compute_backoff_seconds(job.attempt_count or 1, base_seconds=backoff_base_seconds, cap_seconds=backoff_cap_seconds, jitt…`, `job.status ← STATUS_FAILED`, `job.finished_at ← now`, `document.status ← 'Failed'`, `document.processing_error ← f'{ERROR_LEASE_EXPIRED}: worker lease expired without heartbeat'`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### cancel_jobs_for_deleted_documents · L854–893

`def cancel_jobs_for_deleted_documents(session: Session, *, limit: int, reason: str='document was deleted') -> int`

- **Inputs:** `session`, `limit`, `reason`; request/dependency types: `Session`.
- **Does:** Cancel nonterminal *processing* jobs whose document is tombstoned/gone.
  - Direct call sites: `session.scalars(select(ProcessingJob).outerjoin(Document, Document.id == ProcessingJob.target_document_id).where(ProcessingJob.kind != KIND_DELETE, ProcessingJob.status.in_((STATUS_QUEUED, STATUS_RUNNING, STAT…`, `session.scalars`, `select(ProcessingJob).outerjoin(Document, Document.id == ProcessingJob.target_document_id).where(ProcessingJob.kind != KIND_DELETE, ProcessingJob.status.in_((STATUS_QUEUED, STATUS_RUNNING, STATUS_RETRY_WAIT)),…`, `select(ProcessingJob).outerjoin(Document, Document.id == ProcessingJob.target_document_id).where`, `select(ProcessingJob).outerjoin`, `select`, `ProcessingJob.status.in_`, `Document.id.is_`, `Document.deleted_at.is_not`, `utcnow`, `_clear_lease`, `session.flush`.
  - Setup/computed values: `rows ← session.scalars(select(ProcessingJob).outerjoin(Document, Document.id == ProcessingJob.target_document_id).where(ProcessingJob.ki…`, `count ← 0`, `job.lease_token ← (job.lease_token or 0) + 1`, `job.status ← STATUS_CANCELLED`, `job.finished_at ← utcnow()`.
- **Returns:** `count`.
  - State changes / write-like calls: `job.lease_token ← (job.lease_token or 0) + 1`, `job.status ← STATUS_CANCELLED`, `job.finished_at ← utcnow()`, `job.last_error_code ← CANCELLED_MARKER`, `job.last_error_message ← reason`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### find_stale_index_versions · L896–957

`def find_stale_index_versions(session: Session, *, now: datetime, grace_seconds: int, limit: int) -> list[SweepCandidate]`

- **Inputs:** `session`, `now`, `grace_seconds`, `limit`; request/dependency types: `Session`.
- **Does:** Index namespaces eligible for the grace-period sweep.
  - Direct call sites: `timedelta`, `session.scalars(select(ProcessingJob).where(ProcessingJob.kind == KIND_PROCESS, ProcessingJob.status.in_(TERMINAL_STATUSES) & ProcessingJob.index_version.is_not(None) & ProcessingJob.finished_at.is_not(None) &…`, `session.scalars`, `select(ProcessingJob).where(ProcessingJob.kind == KIND_PROCESS, ProcessingJob.status.in_(TERMINAL_STATUSES) & ProcessingJob.index_version.is_not(None) & ProcessingJob.finished_at.is_not(None) & (ProcessingJob.…`, `select(ProcessingJob).where`, `select`, `ProcessingJob.status.in_`, `ProcessingJob.index_version.is_not`, `ProcessingJob.finished_at.is_not`, `ProcessingJob.resource_snapshot.op('?')`, `ProcessingJob.resource_snapshot.op`, `versions.extend`, `seen.add`, `SweepCandidate`, `UUID`.
  - Setup/computed values: `cutoff ← now - timedelta(seconds=grace_seconds)`, `rows ← session.scalars(select(ProcessingJob).where(ProcessingJob.kind == KIND_PROCESS, ProcessingJob.status.in_(TERMINAL_STATUSES) & Pro…`, `candidates ← []`, `seen ← set()`, `document ← session.get(Document, job.target_document_id)`.
  - Branch/loop conditions: `document`, `job.index_version is not None`, `active is not None and version == str(active)`, `job.status == STATUS_SUCCEEDED and version == str(job.index_version)`, `key in seen`.
- **Returns:** `candidates`.
  - State changes / write-like calls: `set`, `versions.append`, `versions.extend`, `seen.add`, `candidates.append`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### get_active_version · L960–967

`def get_active_version(session: Session, target_document_id: UUID) -> tuple[bool, UUID | None]`

- **Inputs:** `session`, `target_document_id`; request/dependency types: `Session`.
- **Does:** Return `(document_exists_live, active_index_version)`.
  - Setup/computed values: `document ← session.get(Document, target_document_id)`.
  - Branch/loop conditions: `document is None or document.deleted_at is not None`.
- **Returns:** `(False, None)`, `(True, document.active_index_version)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueueStore.__init__ · L985–986

`def JobQueueStore.__init__(self, session_factory: Any) -> None`

- **Inputs:** `session_factory`.
- **Does:** Computes `self._factory ← session_factory`.
  - Setup/computed values: `self._factory ← session_factory`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self._factory ← session_factory`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueueStore._tx · L989–992

`def JobQueueStore._tx(self, fn: Any) -> Any`

- **Inputs:** `fn`; instance/class dependencies read: `self._factory`; obtains context from `self._factory()`, `session.begin()`.
- **Does:** Invokes `self._factory`, `session.begin`, `fn`.
  - Direct call sites: `self._factory`, `session.begin`, `fn`.
- **Returns:** `fn(session)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueueStore.enqueue_job · L995–996

`def JobQueueStore.enqueue_job(self, **kwargs: Any) -> ProcessingJob`

- **Inputs:** `**kwargs`; instance/class dependencies read: `self._tx`.
- **Does:** Invokes `self._tx`.
  - Direct call sites: `self._tx`.
- **Returns:** `self._tx(lambda s: enqueue_job(s, **kwargs))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueueStore.find_nonterminal_job · L998–999

`def JobQueueStore.find_nonterminal_job(self, **kwargs: Any) -> ProcessingJob | None`

- **Inputs:** `**kwargs`; instance/class dependencies read: `self._tx`.
- **Does:** Invokes `self._tx`.
  - Direct call sites: `self._tx`.
- **Returns:** `self._tx(lambda s: find_nonterminal_job(s, **kwargs))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueueStore.claim_next_jobs · L1001–1004

`def JobQueueStore.claim_next_jobs(self, *, worker_id: str, limit: int, lease_seconds: int) -> list[JobClaim]`

- **Inputs:** `worker_id`, `limit`, `lease_seconds`; instance/class dependencies read: `self._tx`.
- **Does:** Pick available jobs under a PostgreSQL transaction and assign a new fenced lease. The worker uses the returned lease owner/token to prove liveness on later updates.
  - Direct call sites: `self._tx`.
- **Returns:** `self._tx(lambda s: claim_next_jobs(s, worker_id=worker_id, limit=limit, lease_seconds=lease_seconds))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueueStore.renew_job_lease · L1006–1013

`def JobQueueStore.renew_job_lease(self, *, job_id: UUID, lease_token: int, worker_id: str, lease_seconds: int) -> bool`

- **Inputs:** `job_id`, `lease_token`, `worker_id`, `lease_seconds`; instance/class dependencies read: `self._tx`.
- **Does:** Invokes `self._tx`.
  - Direct call sites: `self._tx`.
- **Returns:** `self._tx(lambda s: renew_job_lease(s, job_id=job_id, lease_token=lease_token, worker_id=worker_id, lease_seconds=lease_seconds))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueueStore.update_progress · L1015–1035

`def JobQueueStore.update_progress(self, *, job_id: UUID, lease_token: int, worker_id: str, stage: str | None=None, progress_current: int | None=None, progress_total: int | None=None) -> bool`

- **Inputs:** `job_id`, `lease_token`, `worker_id`, `stage`, `progress_current`, `progress_total`; instance/class dependencies read: `self._tx`.
- **Does:** Invokes `self._tx`.
  - Direct call sites: `self._tx`.
- **Returns:** `self._tx(lambda s: update_progress(s, job_id=job_id, lease_token=lease_token, worker_id=worker_id, stage=stage, progress_current=progress_current, progress_total=progress_total))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueueStore.complete_job · L1037–1044

`def JobQueueStore.complete_job(self, *, job_id: UUID, lease_token: int, worker_id: str, chunk_count: int | None=None) -> bool`

- **Inputs:** `job_id`, `lease_token`, `worker_id`, `chunk_count`; instance/class dependencies read: `self._tx`.
- **Does:** A success update is guarded at publication time, not merely at download start. Only the authoritative PostgreSQL active version can become visible to retrieval.
  - Direct call sites: `self._tx`.
- **Returns:** `self._tx(lambda s: complete_job(s, job_id=job_id, lease_token=lease_token, worker_id=worker_id, chunk_count=chunk_count))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueueStore.fail_job · L1046–1070

`def JobQueueStore.fail_job(self, *, job_id: UUID, lease_token: int, worker_id: str, error_code: str, error_message: str, retryable: bool, backoff_base_seconds: int=DEFAULT_BACKOFF_BASE_SECONDS, backoff_cap_seconds: int=DEFAULT_BACKOFF_CAP_SECONDS) -> bool`

- **Inputs:** `job_id`, `lease_token`, `worker_id`, `error_code`, `error_message`, `retryable`, `backoff_base_seconds`, `backoff_cap_seconds`; instance/class dependencies read: `self._tx`.
- **Does:** Failure policy separates a future retry with bounded backoff from a terminal error; an older worker does not get to reschedule another worker’s claim.
  - Direct call sites: `self._tx`.
- **Returns:** `self._tx(lambda s: fail_job(s, job_id=job_id, lease_token=lease_token, worker_id=worker_id, error_code=error_code, error_message=error_message, retryable=retryable, backoff_base_seconds=backoff_base_seconds, b…`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueueStore.cancel_job · L1072–1073

`def JobQueueStore.cancel_job(self, *, job_id: UUID, reason: str) -> bool`

- **Inputs:** `job_id`, `reason`; instance/class dependencies read: `self._tx`.
- **Does:** Invokes `self._tx`.
  - Direct call sites: `self._tx`.
- **Returns:** `self._tx(lambda s: cancel_job(s, job_id=job_id, reason=reason))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueueStore.load_job_context · L1076–1078

`def JobQueueStore.load_job_context(self, job_id: UUID) -> JobContext | None`

- **Inputs:** `job_id`; instance/class dependencies read: `self._factory`; obtains context from `self._factory()`.
- **Does:** Invokes `self._factory`, `load_job_context`.
  - Direct call sites: `self._factory`, `load_job_context`.
- **Returns:** `load_job_context(session, job_id)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueueStore.find_expired_awaiting_upload · L1080–1081

`def JobQueueStore.find_expired_awaiting_upload(self, *, cutoff: datetime, limit: int) -> list[JobContext]`

- **Inputs:** `cutoff`, `limit`; instance/class dependencies read: `self._tx`.
- **Does:** Invokes `self._tx`.
  - Direct call sites: `self._tx`.
- **Returns:** `self._tx(lambda s: find_expired_awaiting_upload(s, cutoff=cutoff, limit=limit))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueueStore.apply_awaiting_upload_outcome · L1083–1090

`def JobQueueStore.apply_awaiting_upload_outcome(self, *, job_id: UUID, outcome: str, error_code: str | None=None, error_message: str | None=None) -> bool`

- **Inputs:** `job_id`, `outcome`, `error_code`, `error_message`; instance/class dependencies read: `self._tx`.
- **Does:** Invokes `self._tx`.
  - Direct call sites: `self._tx`.
- **Returns:** `self._tx(lambda s: apply_awaiting_upload_outcome(s, job_id=job_id, outcome=outcome, error_code=error_code, error_message=error_message))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueueStore.find_expired_leases · L1092–1093

`def JobQueueStore.find_expired_leases(self, *, now: datetime, limit: int) -> list[JobContext]`

- **Inputs:** `now`, `limit`; instance/class dependencies read: `self._tx`.
- **Does:** Invokes `self._tx`.
  - Direct call sites: `self._tx`.
- **Returns:** `self._tx(lambda s: find_expired_leases(s, now=now, limit=limit))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueueStore.expire_lease · L1095–1096

`def JobQueueStore.expire_lease(self, *, job_id: UUID, now: datetime, **backoff: int) -> str`

- **Inputs:** `job_id`, `now`, `**backoff`; instance/class dependencies read: `self._tx`.
- **Does:** Invokes `self._tx`.
  - Direct call sites: `self._tx`.
- **Returns:** `self._tx(lambda s: expire_lease(s, job_id=job_id, now=now, **backoff))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueueStore.cancel_jobs_for_deleted_documents · L1098–1099

`def JobQueueStore.cancel_jobs_for_deleted_documents(self, *, limit: int) -> int`

- **Inputs:** `limit`; instance/class dependencies read: `self._tx`.
- **Does:** Invokes `self._tx`.
  - Direct call sites: `self._tx`.
- **Returns:** `self._tx(lambda s: cancel_jobs_for_deleted_documents(s, limit=limit))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueueStore.find_stale_index_versions · L1101–1106

`def JobQueueStore.find_stale_index_versions(self, *, now: datetime, grace_seconds: int, limit: int) -> list[SweepCandidate]`

- **Inputs:** `now`, `grace_seconds`, `limit`; instance/class dependencies read: `self._tx`.
- **Does:** Invokes `self._tx`.
  - Direct call sites: `self._tx`.
- **Returns:** `self._tx(lambda s: find_stale_index_versions(s, now=now, grace_seconds=grace_seconds, limit=limit))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueueStore.get_active_version · L1108–1110

`def JobQueueStore.get_active_version(self, target_document_id: UUID) -> tuple[bool, UUID | None]`

- **Inputs:** `target_document_id`; instance/class dependencies read: `self._factory`; obtains context from `self._factory()`.
- **Does:** Invokes `self._factory`, `get_active_version`.
  - Direct call sites: `self._factory`, `get_active_version`.
- **Returns:** `get_active_version(session, target_document_id)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/jobs/reconcile.py

### ReconcileReport.add · L72–73

`def ReconcileReport.add(self, action: str) -> None`

- **Inputs:** `action`; instance/class dependencies read: `self.actions`.
- **Does:** Implements Add.
- **Returns:** No explicit value return; returns None if execution falls through.
  - State changes / write-like calls: `self.actions.append`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### AwaitingUploadOutcomeError.__init__ · L79–81

`def AwaitingUploadOutcomeError.__init__(self, message: str) -> None`

- **Inputs:** `message`.
- **Does:** Invokes `super().__init__`, `super`.
  - Direct call sites: `super().__init__`, `super`.
  - Setup/computed values: `self.message ← message`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self.message ← message`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### awaiting_upload_outcome · L84–121

`def awaiting_upload_outcome(*, info: StorageFileInfo | None, expected_size_bytes: int | None) -> tuple[str, str | None, str | None]`

- **Inputs:** `info`, `expected_size_bytes`.
- **Does:** Pure decision: queue vs. fail an expired `awaiting_upload` job.
  - Setup/computed values: `chunks_complete ← True`, `chunks_complete ← info.chunks_uploaded >= info.chunks_total`.
  - Branch/loop conditions: `info is None`, `info.chunks_total > 0`, `not info.completed and (not chunks_complete)`, `expected_size_bytes is not None and info.size is not None and (int(info.size) != int(expected_size_bytes))`.
- **Returns:** `('failed', ERROR_STORAGE_MISSING, 'reconciled upload file is missing from storage')`, `('failed', ERROR_UPLOAD_INCOMPLETE, f'reconciled upload is incomplete ({info.chunks_uploaded}/{info.chunks_total} chunks)')`, `('failed', ERROR_UPLOAD_INCOMPLETE, f'reconciled upload size {info.size} does not match expected {expected_size_bytes}')`, `('queued', None, None)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### lease_expiry_outcome · L124–126

`def lease_expiry_outcome(*, attempt_count: int, max_attempts: int) -> str`

- **Inputs:** `attempt_count`, `max_attempts`.
- **Does:** Pure decision: requeue (`retry_wait`) or fail an expired lease.
  - Branch/loop conditions: `attempt_count < max_attempts`.
- **Returns:** `'retry_wait' if attempt_count < max_attempts else 'failed'`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### sweep_eligible · L129–144

`def sweep_eligible(*, candidate_version: UUID | str, active_version: UUID | str | None, document_live: bool) -> bool`

- **Inputs:** `candidate_version`, `active_version`, `document_live`.
- **Does:** Pure guard: may this namespace be swept right now?
  - Branch/loop conditions: `not document_live`, `active_version is None`.
- **Returns:** `True`, `str(candidate_version) != str(active_version)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### Reconciler.__init__ · L150–169

`def Reconciler.__init__(self, store: JobQueueStore, *, storage: StoragePort | None=None, index_service: IndexPort | None=None, awaiting_upload_ttl_seconds: int=DEFAULT_AWAITING_UPLOAD_TTL_SECONDS, sweep_grace_seconds: int=DEFAULT_SWEEP_GRACE_SECONDS, batch_size: int=50, backoff_base_seconds: int=5, backoff_cap_seconds: int=3600) -> None`

- **Inputs:** `store`, `storage`, `index_service`, `awaiting_upload_ttl_seconds`, `sweep_grace_seconds`, `batch_size`, `backoff_base_seconds`, `backoff_cap_seconds`.
- **Does:** Computes `self.store ← store`, `self.storage ← storage`.
  - Setup/computed values: `self.store ← store`, `self.storage ← storage`, `self.index_service ← index_service`, `self.awaiting_upload_ttl_seconds ← awaiting_upload_ttl_seconds`, `self.sweep_grace_seconds ← sweep_grace_seconds`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self.store ← store`, `self.storage ← storage`, `self.index_service ← index_service`, `self.awaiting_upload_ttl_seconds ← awaiting_upload_ttl_seconds`, `self.sweep_grace_seconds ← sweep_grace_seconds`, `self.batch_size ← batch_size`, `self.backoff_base_seconds ← backoff_base_seconds`, `self.backoff_cap_seconds ← backoff_cap_seconds`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### Reconciler.reconcile_awaiting_upload · L172–198

`def Reconciler.reconcile_awaiting_upload(self, now: datetime) -> ReconcileReport`

- **Inputs:** `now`; instance/class dependencies read: `self.awaiting_upload_ttl_seconds`, `self.store`, `self.batch_size`, `self._inspect_awaiting_upload`, `self._delete_partial_storage`.
- **Does:** Invokes `ReconcileReport`, `timedelta`, `self.store.find_expired_awaiting_upload`, `self._inspect_awaiting_upload`.
  - Direct call sites: `ReconcileReport`, `timedelta`, `self.store.find_expired_awaiting_upload`, `self._inspect_awaiting_upload`, `log.warning`, `self.store.apply_awaiting_upload_outcome`, `report.add`, `self._delete_partial_storage`.
  - Setup/computed values: `report ← ReconcileReport()`, `cutoff ← now - timedelta(seconds=self.awaiting_upload_ttl_seconds)`, `candidates ← self.store.find_expired_awaiting_upload(cutoff=cutoff, limit=self.batch_size)`, `(outcome, error_code, error_message) ← self._inspect_awaiting_upload(context)`, `applied ← self.store.apply_awaiting_upload_outcome(job_id=context.job_id, outcome=outcome, error_code=error_code, error_message=error_messa…`.
  - Branch/loop conditions: `not applied`, `outcome == 'queued'`.
- **Returns:** `report`.
  - State changes / write-like calls: `report.queued_uploads ← 1`, `report.failed_uploads ← 1`, `report.add`.
  - Error paths: Handles `AwaitingUploadOutcomeError`.

### Reconciler._inspect_awaiting_upload · L200–217

`def Reconciler._inspect_awaiting_upload(self, context: JobContext) -> tuple[str, str | None, str | None]`

- **Inputs:** `context`; instance/class dependencies read: `self.storage`.
- **Does:** Invokes `AwaitingUploadOutcomeError`, `self.storage.inspect_storage_file`, `safe_message`, `awaiting_upload_outcome`.
  - Direct call sites: `AwaitingUploadOutcomeError`, `self.storage.inspect_storage_file`, `safe_message`, `awaiting_upload_outcome`.
  - Setup/computed values: `bucket_id ← context.storage_bucket_id`, `file_id ← context.storage_file_id`, `info ← self.storage.inspect_storage_file(bucket_id=bucket_id, file_id=file_id)`.
  - Branch/loop conditions: `bucket_id is None or file_id is None`, `self.storage is None`.
- **Returns:** `('failed', ERROR_STORAGE_MISSING, 'job has no storage bucket/file reference')`, `awaiting_upload_outcome(info=info, expected_size_bytes=context.expected_size_bytes)`.
  - Error paths: Raises `AwaitingUploadOutcomeError('storage adapter is not configured')`, `AwaitingUploadOutcomeError(f'storage inspection failed: {safe_message(exc)}')`. Handles `Exception`.

### Reconciler._delete_partial_storage · L219–232

`def Reconciler._delete_partial_storage(self, context: JobContext) -> None`

- **Inputs:** `context`; instance/class dependencies read: `self.storage`.
- **Does:** Best-effort cleanup of an abandoned partial upload.
  - Direct call sites: `self.storage.delete_storage_file`, `log.warning`, `safe_message`.
  - Setup/computed values: `bucket_id ← context.storage_bucket_id`, `file_id ← context.storage_file_id`.
  - Branch/loop conditions: `bucket_id is None or file_id is None or self.storage is None`.
- **Returns:** `None`.
  - Error paths: Handles `Exception`.

### Reconciler.reconcile_expired_leases · L235–251

`def Reconciler.reconcile_expired_leases(self, now: datetime) -> ReconcileReport`

- **Inputs:** `now`; instance/class dependencies read: `self.store`, `self.batch_size`, `self.backoff_base_seconds`, `self.backoff_cap_seconds`.
- **Does:** Invokes `ReconcileReport`, `self.store.find_expired_leases`, `self.store.expire_lease`, `report.add`.
  - Direct call sites: `ReconcileReport`, `self.store.find_expired_leases`, `self.store.expire_lease`, `report.add`.
  - Setup/computed values: `report ← ReconcileReport()`, `candidates ← self.store.find_expired_leases(now=now, limit=self.batch_size)`, `outcome ← self.store.expire_lease(job_id=context.job_id, now=now, backoff_base_seconds=self.backoff_base_seconds, backoff_cap_seconds=self.…`, `report.requeued_leases ← 1`, `report.failed_leases ← 1`.
  - Branch/loop conditions: `outcome == 'retry_wait'`, `outcome == 'failed'`.
- **Returns:** `report`.
  - State changes / write-like calls: `report.requeued_leases ← 1`, `report.failed_leases ← 1`, `report.add`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### Reconciler.reconcile_orphaned_jobs · L254–260

`def Reconciler.reconcile_orphaned_jobs(self) -> ReconcileReport`

- **Inputs:** No explicit caller-supplied arguments; instance/class dependencies read: `self.store`, `self.batch_size`.
- **Does:** Invokes `ReconcileReport`, `self.store.cancel_jobs_for_deleted_documents`, `report.add`.
  - Direct call sites: `ReconcileReport`, `self.store.cancel_jobs_for_deleted_documents`, `report.add`.
  - Setup/computed values: `report ← ReconcileReport()`, `cancelled ← self.store.cancel_jobs_for_deleted_documents(limit=self.batch_size)`, `report.cancelled_orphans ← cancelled`.
  - Branch/loop conditions: `cancelled`.
- **Returns:** `report`.
  - State changes / write-like calls: `report.cancelled_orphans ← cancelled`, `report.add`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### Reconciler.sweep_stale_versions · L263–304

`def Reconciler.sweep_stale_versions(self, now: datetime) -> ReconcileReport`

- **Inputs:** `now`; instance/class dependencies read: `self.index_service`, `self.store`, `self.sweep_grace_seconds`, `self.batch_size`.
- **Does:** Invokes `ReconcileReport`, `self.store.find_stale_index_versions`, `self.store.get_active_version`, `sweep_eligible`.
  - Direct call sites: `ReconcileReport`, `self.store.find_stale_index_versions`, `self.store.get_active_version`, `sweep_eligible`, `report.add`, `self.index_service.delete_index_version`, `log.warning`, `safe_message`.
  - Setup/computed values: `report ← ReconcileReport()`, `candidates ← self.store.find_stale_index_versions(now=now, grace_seconds=self.sweep_grace_seconds, limit=self.batch_size)`, `(live, active) ← self.store.get_active_version(candidate.target_document_id)`, `report.skipped_active_versions ← 1`, `report.swept_versions ← 1`.
  - Branch/loop conditions: `self.index_service is None`, `not sweep_eligible(candidate_version=candidate.index_version, active_version=active, document_live=live)`.
- **Returns:** `report`.
  - State changes / write-like calls: `report.skipped_active_versions ← 1`, `report.swept_versions ← 1`, `report.add`.
  - Error paths: Handles `Exception`.

### Reconciler.run_once · L306–332

`def Reconciler.run_once(self, now: datetime | None=None) -> ReconcileReport`

- **Inputs:** `now`.
- **Does:** Run all four passes; one pass failing never blocks the rest.
  - Direct call sites: `utcnow`, `ReconcileReport`, `fn`, `log.warning`, `safe_message`, `total.actions.extend`.
  - Setup/computed values: `moment ← now or utcnow()`, `total ← ReconcileReport()`, `passes ← (('awaiting_upload', lambda: self.reconcile_awaiting_upload(moment)), ('expired_leases', lambda: self.reconcile_expired_leases(mo…`, `part ← fn()`, `total.queued_uploads ← part.queued_uploads`.
- **Returns:** `total`.
  - State changes / write-like calls: `total.queued_uploads ← part.queued_uploads`, `total.failed_uploads ← part.failed_uploads`, `total.requeued_leases ← part.requeued_leases`, `total.failed_leases ← part.failed_leases`, `total.cancelled_orphans ← part.cancelled_orphans`, `total.swept_versions ← part.swept_versions`, `total.skipped_active_versions ← part.skipped_active_versions`, `total.actions.extend`.
  - Error paths: Handles `Exception`.

## Backend/app/limits.py

No explicit named function declarations.

## Backend/app/main.py

### read_root · L49–50

`def read_root() -> dict[str, str]`

- **Inputs:** No explicit caller-supplied arguments.
- **Does:** Exposes `{'message': 'Welcome to DocuMind API'}`.
  - Dispatch/decoration: `app.get('/')`.
- **Returns:** `{'message': 'Welcome to DocuMind API'}`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### health_check · L54–61

`def health_check() -> dict[str, object]`

- **Inputs:** No explicit caller-supplied arguments; consults `os.getenv`.
- **Does:** Invokes `os.getenv`.
  - Dispatch/decoration: `app.get('/health')`.
  - Direct call sites: `os.getenv`.
- **Returns:** `{'status': 'healthy', 'config': {'groq_api_key_loaded': bool(os.getenv('GROQ_API_KEY')), 'chroma_host_loaded': bool(os.getenv('CHROMA_HOST'))}}`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/rag/__init__.py

No explicit named function declarations.

## Backend/app/rag/citations.py

### refine_citations · L42–87

`def refine_citations(*, retrieved_chunks: Sequence[RetrievedChunk], model_citations: Sequence[ModelCitationLike]) -> list[Citation]`

- **Inputs:** `retrieved_chunks`, `model_citations`.
- **Does:** Resolve only citations backed by text in the retrieved chunks, retaining source metadata. History is not new evidence.
  - Direct call sites: `match_citation_to_chunk`, `Citation`.
  - Setup/computed values: `matching_chunks ← [{'id': chunk.chunk_id, 'text': chunk.text, 'metadata': {'source': chunk.source, 'page': chunk.page_number, 'chunk_id': chunk.chu…`, `refined ← []`, `match ← match_citation_to_chunk(matching_chunks, model_citation.sentence, model_citation.filename, model_citation.page)`, `(chunk, exact_sentence) ← match`, `retrieved ← next((c for c in retrieved_chunks if c.chunk_id == chunk['id']))`.
  - Branch/loop conditions: `match is None`.
- **Returns:** `refined`.
  - State changes / write-like calls: `refined.append`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/rag/embeddings.py

### EmbeddingProviderError.__init__ · L68–70

`def EmbeddingProviderError.__init__(self, message: str) -> None`

- **Inputs:** `message`.
- **Does:** Invokes `super().__init__`, `super`.
  - Direct call sites: `super().__init__`, `super`.
  - Setup/computed values: `self.message ← message`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self.message ← message`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### deterministic_fallback_embedding · L73–88

`def deterministic_fallback_embedding(text: str, *, dim: int=EMBEDDING_DIM) -> list[float]`

- **Inputs:** `text`, `dim`.
- **Does:** Deterministic pseudo-random unit vector for a text (mock mode only).
  - Direct call sites: `hashlib.md5(text.encode('utf-8')).hexdigest`, `hashlib.md5`, `text.encode`, `random.Random`, `rng.uniform`, `math.sqrt`, `sum`.
  - Setup/computed values: `seed ← int(hashlib.md5(text.encode('utf-8')).hexdigest(), 16)`, `rng ← random.Random(seed)`, `vector ← [rng.uniform(-1.0, 1.0) for _ in range(dim)]`, `magnitude ← math.sqrt(sum((x * x for x in vector)))`, `vector ← [x / magnitude for x in vector]`.
  - Branch/loop conditions: `magnitude > 0`.
- **Returns:** `vector`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### mock_embeddings_allowed_from_env · L91–94

`def mock_embeddings_allowed_from_env(env: dict[str, str] | None=None) -> bool`

- **Inputs:** `env`.
- **Does:** True iff `DOCUMIND_ALLOW_MOCK_EMBEDDINGS` is explicitly enabled.
  - Direct call sites: `value.strip().lower`, `value.strip`.
  - Setup/computed values: `value ← (env if env is not None else os.environ).get(MOCK_ENV_VAR, '')`.
  - Branch/loop conditions: `env is not None`.
- **Returns:** `value.strip().lower() in {'1', 'true', 'yes', 'on'}`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### EmbeddingConfig.__post_init__ · L109–114

`def EmbeddingConfig.__post_init__(self) -> None`

- **Inputs:** No explicit caller-supplied arguments; instance/class dependencies read: `self.provider`.
- **Does:** Invokes `ValueError`.
  - Direct call sites: `ValueError`.
  - Branch/loop conditions: `self.provider not in EMBEDDING_PROVIDERS`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: Raises `ValueError(f'embedding provider must be one of {EMBEDDING_PROVIDERS!r}, got {self.provider!r}')`.

### EmbeddingConfig.request_url · L117–120

`def EmbeddingConfig.request_url(self) -> str`

- **Inputs:** No explicit caller-supplied arguments; instance/class dependencies read: `self.provider`, `self.api_url`, `self.model_id`.
- **Does:** Exposes `self.api_url or JINA_API_URL`, `self.api_url or f'{HF_API_BASE}/{self.model_id}/pipeline/feature-extraction'`.
  - Dispatch/decoration: `property`.
  - Branch/loop conditions: `self.provider == PROVIDER_JINA`.
- **Returns:** `self.api_url or JINA_API_URL`, `self.api_url or f'{HF_API_BASE}/{self.model_id}/pipeline/feature-extraction'`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### EmbeddingConfig.from_env · L123–153

`def EmbeddingConfig.from_env(cls, env: dict[str, str] | None=None, *, allow_mock: bool | None=None) -> 'EmbeddingConfig'`

- **Inputs:** `env`, `allow_mock`.
- **Does:** Build from environment; mock mode only via explicit opt-in.
  - Dispatch/decoration: `classmethod`.
  - Direct call sites: `mock_embeddings_allowed_from_env`, `(source.get(EMBEDDING_PROVIDER_ENV_VAR) or PROVIDER_HF).strip().lower`, `(source.get(EMBEDDING_PROVIDER_ENV_VAR) or PROVIDER_HF).strip`, `ValueError`, `(source.get('JINA_EMBEDDING_MODEL') or JINA_EMBEDDING_MODEL).strip`, `cls`.
  - Setup/computed values: `source ← env if env is not None else os.environ`, `mock ← mock_embeddings_allowed_from_env(source) if allow_mock is None else allow_mock`, `provider ← (source.get(EMBEDDING_PROVIDER_ENV_VAR) or PROVIDER_HF).strip().lower()`, `model_id ← (source.get('JINA_EMBEDDING_MODEL') or JINA_EMBEDDING_MODEL).strip()`.
  - Branch/loop conditions: `env is not None`, `allow_mock is None`, `provider not in EMBEDDING_PROVIDERS`, `provider == PROVIDER_JINA`.
- **Returns:** `cls(provider=PROVIDER_JINA, model_id=model_id, dim=JINA_EMBEDDING_DIM, allow_mock=mock)`, `cls(allow_mock=mock)`.
  - Error paths: Raises `ValueError(f'{EMBEDDING_PROVIDER_ENV_VAR} must be one of {EMBEDDING_PROVIDERS!r}, got {provider!r}')`.

### EmbeddingService.__init__ · L169–185

`def EmbeddingService.__init__(self, config: EmbeddingConfig | None=None, *, api_key: str | None=None, http_post: HttpPost | None=None) -> None`

- **Inputs:** `config`, `api_key`, `http_post`; instance/class dependencies read: `self.config`.
- **Does:** Invokes `EmbeddingConfig`.
  - Direct call sites: `EmbeddingConfig`.
  - Setup/computed values: `self.config ← config or EmbeddingConfig()`, `self._api_key ← api_key or None`, `self._api_key ← os.environ.get('JINA_API_KEY') or None`, `self._api_key ← os.environ.get('HF_API_KEY') or os.environ.get('HF_TOKEN') or None`, `self._http_post ← http_post or httpx.post`.
  - Branch/loop conditions: `api_key is not None`, `self.config.provider == PROVIDER_JINA`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self.config ← config or EmbeddingConfig()`, `self._api_key ← api_key or None`, `self._api_key ← os.environ.get('JINA_API_KEY') or None`, `self._api_key ← os.environ.get('HF_API_KEY') or os.environ.get('HF_TOKEN') or None`, `self._http_post ← http_post or httpx.post`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### EmbeddingService.allow_mock · L188–189

`def EmbeddingService.allow_mock(self) -> bool`

- **Inputs:** No explicit caller-supplied arguments; instance/class dependencies read: `self.config`.
- **Does:** Exposes `self.config.allow_mock`.
  - Dispatch/decoration: `property`.
- **Returns:** `self.config.allow_mock`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### EmbeddingService.embed_texts · L191–220

`def EmbeddingService.embed_texts(self, texts: Sequence[str], *, task: str | None=None) -> list[list[float]]`

- **Inputs:** `texts`, `task`; instance/class dependencies read: `self.config`, `self._embed_batch`.
- **Does:** Embed `texts` in batches of `config.batch_size`.
  - Direct call sites: `deterministic_fallback_embedding`, `embeddings.extend`, `self._embed_batch`.
  - Setup/computed values: `items ← list(texts)`, `embeddings ← []`, `batch_size ← max(1, self.config.batch_size)`.
  - Branch/loop conditions: `not items`, `self.config.allow_mock`.
- **Returns:** `[]`, `[deterministic_fallback_embedding(text, dim=self.config.dim) for text in items]`, `embeddings`.
  - State changes / write-like calls: `embeddings.extend`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### EmbeddingService._embed_batch · L222–227

`def EmbeddingService._embed_batch(self, batch: list[str], *, task: str | None=None) -> list[list[float]]`

- **Inputs:** `batch`, `task`; instance/class dependencies read: `self.config`, `self._embed_jina_batch`, `self._embed_hf_batch`.
- **Does:** Invokes `self._embed_jina_batch`, `self._embed_hf_batch`.
  - Direct call sites: `self._embed_jina_batch`, `self._embed_hf_batch`.
  - Branch/loop conditions: `self.config.provider == PROVIDER_JINA`.
- **Returns:** `self._embed_jina_batch(batch, task=task)`, `self._embed_hf_batch(batch)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### EmbeddingService._embed_hf_batch · L229–231

`def EmbeddingService._embed_hf_batch(self, batch: list[str]) -> list[list[float]]`

- **Inputs:** `batch`; instance/class dependencies read: `self._post`, `self._validate`.
- **Does:** Invokes `self._post`, `self._validate`.
  - Direct call sites: `self._post`, `self._validate`.
  - Setup/computed values: `payload ← self._post({'inputs': batch, 'options': {'wait_for_model': True}})`.
- **Returns:** `self._validate(payload, expected=len(batch))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### EmbeddingService._embed_jina_batch · L233–249

`def EmbeddingService._embed_jina_batch(self, batch: list[str], *, task: str | None=None) -> list[list[float]]`

- **Inputs:** `batch`, `task`; instance/class dependencies read: `self._api_key`, `self._post`, `self.config`, `self._validate_jina`.
- **Does:** Invokes `EmbeddingProviderError`, `self._post`, `self._validate_jina`.
  - Direct call sites: `EmbeddingProviderError`, `self._post`, `self._validate_jina`.
  - Setup/computed values: `payload ← self._post({'model': self.config.model_id, 'input': batch, 'task': task or TASK_RETRIEVAL_PASSAGE, 'dimensions': self.config.dim,…`.
  - Branch/loop conditions: `not self._api_key`.
- **Returns:** `self._validate_jina(payload, expected=len(batch))`.
  - Error paths: Raises `EmbeddingProviderError('JINA_API_KEY is not configured for the jina embedding provider')`.

### EmbeddingService._post · L251–273

`def EmbeddingService._post(self, payload: dict[str, object]) -> object`

- **Inputs:** `payload`; instance/class dependencies read: `self._api_key`, `self._http_post`, `self.config`.
- **Does:** Invokes `self._http_post`, `EmbeddingProviderError`, `str(getattr(response, 'text', '') or '').strip`, `getattr`.
  - Direct call sites: `self._http_post`, `EmbeddingProviderError`, `str(getattr(response, 'text', '') or '').strip`, `getattr`, `response.json`.
  - Setup/computed values: `headers ← {}`, `headers['Authorization'] ← f'Bearer {self._api_key}'`, `response ← self._http_post(self.config.request_url, headers=headers, json=payload, timeout=self.config.timeout_seconds)`, `detail ← str(getattr(response, 'text', '') or '').strip()`, `suffix ← f': {detail[:300]}' if detail else ''`.
  - Branch/loop conditions: `self._api_key`, `response.status_code != 200`, `detail`.
- **Returns:** `response.json()`.
  - State changes / write-like calls: `headers['Authorization'] ← f'Bearer {self._api_key}'`.
  - Error paths: Raises `EmbeddingProviderError(f'embedding provider request failed: {exc}')`, `EmbeddingProviderError(f'embedding provider returned HTTP {response.status_code}{suffix}')`, `EmbeddingProviderError(f'embedding provider returned invalid JSON: {exc}')`. Handles `Exception`.

### EmbeddingService._validate_jina · L275–307

`def EmbeddingService._validate_jina(self, payload: object, *, expected: int) -> list[list[float]]`

- **Inputs:** `payload`, `expected`; instance/class dependencies read: `self._validate`.
- **Does:** Validate Jina's OpenAI-shaped `{"data": [{"index", "embedding"}]}`.
  - Direct call sites: `EmbeddingProviderError`, `type`, `any`, `self._validate`.
  - Setup/computed values: `data ← payload.get('data')`, `count ← len(data) if isinstance(data, list) else 'n/a'`, `ordered ← [None] * expected`, `index ← item.get('index', position)`, `ordered[index] ← item.get('embedding')`.
  - Branch/loop conditions: `not isinstance(payload, dict)`, `not isinstance(data, list) or len(data) != expected`, `isinstance(data, list)`, `not isinstance(item, dict)`, `not isinstance(index, int) or isinstance(index, bool) or (not 0 <= index < expected)`, `ordered[index] is not None`, `any((vector is None for vector in ordered))`.
- **Returns:** `self._validate(ordered, expected=expected)`.
  - State changes / write-like calls: `ordered[index] ← item.get('embedding')`.
  - Error paths: Raises `EmbeddingProviderError(f'embedding provider returned {type(payload).__name__}, expected an object')`, `EmbeddingProviderError(f'embedding provider returned {count} vectors, expected {expected}')`, `EmbeddingProviderError('embedding provider returned a non-object data item')`, `EmbeddingProviderError(f'embedding provider returned an invalid vector index {index!r}')`, `EmbeddingProviderError(f'embedding provider returned duplicate vector index {index}')`, `EmbeddingProviderError('embedding provider returned fewer vectors than requested')`.

### EmbeddingService._validate · L309–330

`def EmbeddingService._validate(self, payload: object, *, expected: int) -> list[list[float]]`

- **Inputs:** `payload`, `expected`; instance/class dependencies read: `self.config`.
- **Does:** Invokes `EmbeddingProviderError`, `type`, `all`, `math.isfinite`.
  - Direct call sites: `EmbeddingProviderError`, `type`, `all`, `math.isfinite`.
  - Setup/computed values: `dim ← self.config.dim`, `vectors ← []`, `values ← [float(component) for component in vector]`.
  - Branch/loop conditions: `not isinstance(payload, list) or len(payload) != expected`, `isinstance(payload, list)`, `not isinstance(vector, (list, tuple)) or len(vector) != dim`, `not all((math.isfinite(value) for value in values))`.
- **Returns:** `vectors`.
  - State changes / write-like calls: `vectors.append`.
  - Error paths: Raises `EmbeddingProviderError(f"embedding provider returned {type(payload).__name__} of length {(len(payload) if isinstance(payload, list) else 'n/a')}, expected {expected}")`, `EmbeddingProviderError(f'embedding vector must have {dim} dimensions')`, `EmbeddingProviderError('embedding vector has non-numeric values')`, `EmbeddingProviderError('embedding vector has non-finite values')`. Handles `(TypeError, ValueError)`.

## Backend/app/rag/generation.py

### build_llm_messages · L56–118

`def build_llm_messages(*, question: str, history: Sequence[HistoryTurn], context_chunks: Sequence[RetrievedChunk]) -> list[dict[str, str]]`

- **Inputs:** `question`, `history`, `context_chunks`.
- **Does:** Assemble system + user messages for the structured LLM call.
  - Direct call sites: `question.strip`, `ValueError`, `turn.content.strip`, `'\n'.join`, `'\n\n'.join`.
  - Setup/computed values: `history_lines ← [f'[{turn.role}] {turn.content}' for turn in history if turn.content.strip()]`, `history_block ← 'Conversation history (context only - not source evidence):\n' + '\n'.join(history_lines) + '\n\n' if history_lines else ''`, `evidence_lines ← [f'[Document Chunk {rank + 1} | Source: {chunk.source} | Page {chunk.page_number}]: {chunk.text}' for rank, chunk in enumerate(co…`, `evidence_block ← '\n\n'.join(evidence_lines) if evidence_lines else '(no source evidence retrieved)'`, `user_content ← f'{history_block}Source evidence from authorized documents:\n{evidence_block}\n\nQuestion: {question}'`.
  - Branch/loop conditions: `not question.strip()`, `history_lines`, `evidence_lines`.
- **Returns:** `[{'role': 'system', 'content': 'You are a meticulous, document-answering assistant. Answer the user\'s question using ONLY the provided source evidence as evidence. Conversation history, when present, is conte…`.
  - Error paths: Raises `ValueError('question must not be blank')`.

### default_groq_client · L121–128

`def default_groq_client()`

- **Inputs:** No explicit caller-supplied arguments; consults `os.getenv`, `GenerationError`, `Groq`.
- **Does:** Build the Groq client from the environment per request.
  - Direct call sites: `os.getenv`, `GenerationError`, `Groq`.
  - Setup/computed values: `api_key ← os.getenv('GROQ_API_KEY')`.
  - Branch/loop conditions: `not api_key`.
- **Returns:** `Groq(api_key=api_key)`.
  - Error paths: Raises `GenerationError('GROQ_API_KEY environment variable is missing.')`.

### generate_answer · L131–189

`def generate_answer(*, question: str, history: Sequence[HistoryTurn], authorized_sources: Sequence[AuthorizedSource], user_id: Any | None=None, project_id: Any | None=None, collection: Any | None=None, embedder: Any | None=None, groq_client: Any | None=None) -> GeneratedAnswer`

- **Inputs:** `question`, `history`, `authorized_sources`, `user_id`, `project_id`, `collection`, `embedder`, `groq_client`.
- **Does:** Prompt with authorized chunk text and bounded history, parse structured model output and refine citations against those chunks. No database writes here.
  - Direct call sites: `retrieve_context`, `build_llm_messages`, `default_groq_client`, `instructor.from_groq(llm, mode=instructor.Mode.JSON).chat.completions.create`, `instructor.from_groq`, `GenerationError`, `refine_citations`, `ModelCitationLike`, `GeneratedAnswer`.
  - Setup/computed values: `chunks ← retrieve_context(question=question, user_id=user_id, project_id=project_id, authorized_sources=authorized_sources, collection=col…`, `messages ← build_llm_messages(question=question, history=history, context_chunks=chunks)`, `llm ← groq_client or default_groq_client()`, `structured ← instructor.from_groq(llm, mode=instructor.Mode.JSON).chat.completions.create(model=MODEL_NAME, response_model=ModelAnswer, messag…`, `citations ← refine_citations(retrieved_chunks=chunks, model_citations=[ModelCitationLike(sentence=citation.sentence, page=citation.page, file…`.
- **Returns:** `GeneratedAnswer(answer=structured.answer, citations=citations)`.
  - Error paths: Raises `re-raises current exception`, `GenerationError(f'Answer generation failed: {exc}')`. Handles `GenerationError`, `Exception`.

## Backend/app/rag/indexing.py

### IndexWriteError.__init__ · L63–65

`def IndexWriteError.__init__(self, message: str) -> None`

- **Inputs:** `message`.
- **Does:** Invokes `super().__init__`, `super`.
  - Direct call sites: `super().__init__`, `super`.
  - Setup/computed values: `self.message ← message`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self.message ← message`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### chunk_id_for · L68–77

`def chunk_id_for(document_id: UUID | str | None, index_version: UUID | str | None, page_number: int, sub_index: int) -> str`

- **Inputs:** `document_id`, `index_version`, `page_number`, `sub_index`.
- **Does:** Re-export of the canonical chunk-ID builder (see `app.rag.pdf`).
  - Direct call sites: `_build`.
- **Returns:** `_build(document_id, index_version, page_number, sub_index)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### build_metadata · L80–97

`def build_metadata(*, user_id: UUID | str, project_id: UUID | str, document_id: UUID | str, index_version: UUID | str, chunk: PdfChunk) -> dict[str, Any]`

- **Inputs:** `user_id`, `project_id`, `document_id`, `index_version`, `chunk`.
- **Does:** Canonical v2 metadata for one chunk (exactly the 7 frozen keys).
- **Returns:** `{'user_id': str(user_id), 'project_id': str(project_id), 'document_id': str(document_id), 'index_version': str(index_version), 'source': chunk.source, 'page': int(chunk.page_number), 'chunk_id': chunk.chunk_id}`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### version_where · L100–121

`def version_where(*, user_id: UUID | str | None=None, project_id: UUID | str | None=None, document_id: UUID | str | None=None, index_version: UUID | str | None=None) -> dict[str, Any]`

- **Inputs:** `user_id`, `project_id`, `document_id`, `index_version`.
- **Does:** Chroma `where` filter for an exact (document, version) scope.
  - Direct call sites: `ValueError`.
  - Setup/computed values: `clauses ← []`.
  - Branch/loop conditions: `user_id is not None`, `project_id is not None`, `document_id is not None`, `index_version is not None`, `not clauses`, `len(clauses) == 1`.
- **Returns:** `clauses[0]`, `{'$and': clauses}`.
  - State changes / write-like calls: `clauses.append`.
  - Error paths: Raises `ValueError('version_where requires at least one scope clause')`.

### ChromaCollection.upsert · L127–135

`def ChromaCollection.upsert(self, *, ids: Sequence[str], embeddings: Sequence[Sequence[float]], documents: Sequence[str], metadatas: Sequence[dict[str, Any]]) -> None`

- **Inputs:** `ids`, `embeddings`, `documents`, `metadatas`.
- **Does:** Declares an adapter method; implementation supplied elsewhere.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### ChromaCollection.delete · L137–138

`def ChromaCollection.delete(self, *, where: dict[str, Any] | None=None, ids: Sequence[str] | None=None) -> None`

- **Inputs:** `where`, `ids`.
- **Does:** Declares an adapter method; implementation supplied elsewhere.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### default_chroma_collection · L141–155

`def default_chroma_collection()`

- **Inputs:** No explicit caller-supplied arguments; consults `chromadb.CloudClient`, `client.get_or_create_collection`.
- **Does:** Build the production `documind_chunks_v2` collection.
  - Direct call sites: `chromadb.CloudClient`, `client.get_or_create_collection`.
  - Setup/computed values: `client ← chromadb.CloudClient(api_key=os.environ.get('CHROMA_API_KEY'), tenant=os.environ.get('CHROMA_TENANT'), database=os.environ.get('C…`.
- **Returns:** `client.get_or_create_collection(name=COLLECTION_NAME)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### IndexService.__init__ · L171–180

`def IndexService.__init__(self, collection_factory: Callable[[], ChromaCollection] | None=None, *, batch_size: int=INDEX_BATCH_SIZE, embedder: Any | None=None) -> None`

- **Inputs:** `collection_factory`, `batch_size`, `embedder`.
- **Does:** Computes `self._factory ← collection_factory or default_chroma_collection`, `self.batch_size ← max(1, batch_size)`.
  - Setup/computed values: `self._factory ← collection_factory or default_chroma_collection`, `self.batch_size ← max(1, batch_size)`, `self._embedder ← embedder`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self._factory ← collection_factory or default_chroma_collection`, `self.batch_size ← max(1, batch_size)`, `self._embedder ← embedder`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### IndexService.publish_index_version · L182–247

`def IndexService.publish_index_version(self, *, user_id: UUID | str, project_id: UUID | str, document_id: UUID | str, index_version: UUID | str, chunks: Sequence[PdfChunk], embeddings: Sequence[Sequence[float]] | None=None) -> int`

- **Inputs:** `user_id`, `project_id`, `document_id`, `index_version`, `chunks`, `embeddings`; instance/class dependencies read: `self._embedder`, `self._collection`, `self.batch_size`.
- **Does:** Write deterministic chunk IDs in the requested document/version namespace; the database activation fence remains separate from this external write.
  - Direct call sites: `IndexWriteError`, `self._embedder.embed_texts`, `self._collection`, `build_metadata`, `collection.upsert`.
  - Setup/computed values: `items ← list(chunks)`, `embeddings ← self._embedder.embed_texts([chunk.text for chunk in items])`, `vectors ← list(embeddings)`, `collection ← self._collection()`, `written ← 0`.
  - Branch/loop conditions: `not items`, `embeddings is None`, `self._embedder is None`, `len(vectors) != len(items)`.
- **Returns:** `written`.
  - State changes / write-like calls: `collection.upsert`.
  - Error paths: Raises `IndexWriteError('refusing to publish an empty index version')`, `IndexWriteError('embeddings are required: pass embeddings or an embedder')`, `IndexWriteError(f'index-time embedding failed: {exc}')`, `IndexWriteError(f'chunk/vector count mismatch: {len(items)} chunks, {len(vectors)} vectors')`, `re-raises current exception`, `IndexWriteError(f'chroma upsert failed: {exc}')`. Handles `Exception`, `IndexWriteError`.

### IndexService.delete_index_version · L249–271

`def IndexService.delete_index_version(self, *, user_id: UUID | str | None=None, project_id: UUID | str | None=None, document_id: UUID | str, index_version: UUID | str) -> None`

- **Inputs:** `user_id`, `project_id`, `document_id`, `index_version`; instance/class dependencies read: `self._collection`.
- **Does:** Idempotently delete one (document, version) namespace.
  - Direct call sites: `self._collection`, `collection.delete`, `version_where`, `IndexWriteError`.
  - Setup/computed values: `collection ← self._collection()`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - State changes / write-like calls: `collection.delete`.
  - Error paths: Raises `re-raises current exception`, `IndexWriteError(f'chroma namespace delete failed: {exc}')`. Handles `IndexWriteError`, `Exception`.

### IndexService.delete_all_versions · L273–291

`def IndexService.delete_all_versions(self, *, user_id: UUID | str | None=None, project_id: UUID | str | None=None, document_id: UUID | str, index_versions: Sequence[UUID | str]) -> int`

- **Inputs:** `user_id`, `project_id`, `document_id`, `index_versions`; instance/class dependencies read: `self.delete_index_version`.
- **Does:** Delete every known version of a document; returns attempts.
  - Direct call sites: `self.delete_index_version`.
  - Setup/computed values: `attempts ← 0`, `attempts ← 1`.
- **Returns:** `attempts`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### IndexService._collection · L293–299

`def IndexService._collection(self) -> ChromaCollection`

- **Inputs:** No explicit caller-supplied arguments; instance/class dependencies read: `self._factory`.
- **Does:** Invokes `self._factory`, `IndexWriteError`.
  - Direct call sites: `self._factory`, `IndexWriteError`.
- **Returns:** `self._factory()`.
  - Error paths: Raises `re-raises current exception`, `IndexWriteError(f'chroma collection unavailable: {exc}')`. Handles `IndexWriteError`, `Exception`.

## Backend/app/rag/pdf.py

### PdfError.__init__ · L36–39

`def PdfError.__init__(self, message: str, *, pages_extracted: int=0) -> None`

- **Inputs:** `message`, `pages_extracted`.
- **Does:** Invokes `super().__init__`, `super`.
  - Direct call sites: `super().__init__`, `super`.
  - Setup/computed values: `self.message ← message`, `self.pages_extracted ← pages_extracted`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self.message ← message`, `self.pages_extracted ← pages_extracted`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### chunk_id_for · L66–83

`def chunk_id_for(document_id: UUID | str | None, index_version: UUID | str | None, page_number: int, sub_index: int) -> str`

- **Inputs:** `document_id`, `index_version`, `page_number`, `sub_index`.
- **Does:** Deterministic chunk ID: document/version/page/chunk.
  - Direct call sites: `ValueError`.
  - Branch/loop conditions: `document_id is not None and index_version is not None`, `document_id is not None or index_version is not None`.
- **Returns:** `f'{document_id}:{index_version}:p{page_number}:c{sub_index}'`, `f'preflight:p{page_number}:c{sub_index}'`.
  - Error paths: Raises `ValueError('document_id and index_version must be supplied together')`.

### chunk_page_text · L86–136

`def chunk_page_text(text: str, *, page_number: int, file_name: str, document_id: UUID | str | None, index_version: UUID | str | None, target_chars: int=MAX_CHUNK_TARGET) -> list[PdfChunk]`

- **Inputs:** `text`, `page_number`, `file_name`, `document_id`, `index_version`, `target_chars`.
- **Does:** Group one page's sentences into ~`target_chars` chunks.
  - Direct call sites: `re.sub('\\s+', ' ', text).strip`, `re.sub`, `split_into_sentences`, `PdfChunk`, `chunk_id_for`, `' '.join`.
  - Setup/computed values: `cleaned ← re.sub('\\s+', ' ', text).strip()`, `chunks ← []`, `current ← []`, `current_len ← 0`, `sub_index ← 0`.
  - Branch/loop conditions: `not cleaned`, `current_len >= target_chars`, `current`.
- **Returns:** `[]`, `chunks`.
  - State changes / write-like calls: `current.append`, `chunks.append`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### extract_pdf_chunks · L139–203

`def extract_pdf_chunks(pdf_path: Path, *, file_name: str, document_id: UUID | str | None=None, index_version: UUID | str | None=None, max_pages: int=DEFAULT_MAX_PDF_PAGES, max_file_bytes: int=DEFAULT_MAX_PDF_BYTES, target_chars: int=MAX_CHUNK_TARGET) -> list[PdfChunk]`

- **Inputs:** `pdf_path`, `file_name`, `document_id`, `index_version`, `max_pages`, `max_file_bytes`, `target_chars`.
- **Does:** Extract page-bound chunks from `pdf_path` (blocking, sync).
  - Direct call sites: `Path`, `path.stat`, `PdfMalformedError`, `PdfFileTooLargeError`, `pypdf.PdfReader`, `PdfPageLimitError`, `page.extract_text`, `chunks.extend`, `chunk_page_text`, `PdfTextlessError`.
  - Setup/computed values: `path ← Path(pdf_path)`, `size ← path.stat().st_size`, `reader ← pypdf.PdfReader(str(path))`, `pages ← list(reader.pages)`, `chunks ← []`.
  - Branch/loop conditions: `size > max_file_bytes`, `size == 0`, `len(pages) > max_pages`, `not chunks`.
- **Returns:** `chunks`.
  - State changes / write-like calls: `chunks.extend`.
  - Error paths: Raises `PdfMalformedError(f'PDF is not readable: {exc}')`, `PdfFileTooLargeError(f'PDF is {size} bytes, exceeding the {max_file_bytes}-byte limit')`, `PdfMalformedError('PDF file is empty')`, `PdfMalformedError(f'PDF could not be parsed: {exc}')`, `PdfPageLimitError(f'PDF has {len(pages)} pages, exceeding the {max_pages}-page limit')`, `PdfMalformedError(f'PDF parsing failed on page {page_number} after {pages_extracted} page(s): {exc}', pages_extracted=pages_extracted)`, `PdfTextlessError(f'PDF contains no extractable text ({len(pages)} page(s) parsed)')`. Handles `OSError`, `Exception`.

### PdfExtractionService.__init__ · L214–216

`def PdfExtractionService.__init__(self, *, max_pages: int=DEFAULT_MAX_PDF_PAGES, max_file_bytes: int=DEFAULT_MAX_PDF_BYTES) -> None`

- **Inputs:** `max_pages`, `max_file_bytes`.
- **Does:** Computes `self.max_pages ← max_pages`, `self.max_file_bytes ← max_file_bytes`.
  - Setup/computed values: `self.max_pages ← max_pages`, `self.max_file_bytes ← max_file_bytes`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self.max_pages ← max_pages`, `self.max_file_bytes ← max_file_bytes`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### PdfExtractionService.extract_pdf_chunks · L218–233

`def PdfExtractionService.extract_pdf_chunks(self, pdf_path: Path, *, file_name: str, document_id: UUID | str | None=None, index_version: UUID | str | None=None) -> list[PdfChunk]`

- **Inputs:** `pdf_path`, `file_name`, `document_id`, `index_version`; instance/class dependencies read: `self.max_pages`, `self.max_file_bytes`.
- **Does:** Invokes `extract_pdf_chunks`.
  - Direct call sites: `extract_pdf_chunks`.
- **Returns:** `extract_pdf_chunks(pdf_path, file_name=file_name, document_id=document_id, index_version=index_version, max_pages=self.max_pages, max_file_bytes=self.max_file_bytes)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/rag/retrieval.py

### get_chroma_collection · L70–74

`def get_chroma_collection()`

- **Inputs:** No explicit caller-supplied arguments; consults `default_chroma_collection`.
- **Does:** Resolve the canonical v2 collection lazily; tests inject a double.
  - Direct call sites: `default_chroma_collection`.
- **Returns:** `default_chroma_collection()`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### default_embedder · L77–87

`def default_embedder(texts: Sequence[str]) -> list[list[float]]`

- **Inputs:** `texts`.
- **Does:** Embed queries with the configured provider, without silent fallback.
  - Direct call sites: `EmbeddingService(EmbeddingConfig.from_env()).embed_texts`, `EmbeddingService`, `EmbeddingConfig.from_env`.
- **Returns:** `EmbeddingService(EmbeddingConfig.from_env()).embed_texts(list(texts), task=TASK_RETRIEVAL_QUERY)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### build_retrieval_where · L90–119

`def build_retrieval_where(*, user_id: UUID, project_id: UUID, authorized_sources: Sequence[AuthorizedSource]) -> dict[str, Any]`

- **Inputs:** `user_id`, `project_id`, `authorized_sources`.
- **Does:** Build the Chroma `where` filter for an exact authorized pair set.
  - Direct call sites: `sorted`, `NoReadySourcesError`, `version_where`.
  - Setup/computed values: `pairs ← sorted({(str(source.document_id), str(source.index_version)) for source in authorized_sources})`, `clauses ← [version_where(user_id=user_id, project_id=project_id, document_id=document_id, index_version=index_version) for document_id, ind…`.
  - Branch/loop conditions: `not pairs`, `len(clauses) == 1`.
- **Returns:** `clauses[0] if len(clauses) == 1 else {'$or': clauses}`.
  - Error paths: Raises `NoReadySourcesError('No completed documents are available to answer this question.')`.

### _chunk_from_row · L122–165

`def _chunk_from_row(*, chunk_id: str | None, text: str | None, metadata: dict[str, Any] | None, allowed_pairs: set[tuple[UUID, UUID]], user_id: UUID, project_id: UUID) -> RetrievedChunk | None`

- **Inputs:** `chunk_id`, `text`, `metadata`, `allowed_pairs`, `user_id`, `project_id`.
- **Does:** Validate one corpus row against the authorized pairs.
  - Direct call sites: `UUID`, `RetrievedChunk`.
  - Setup/computed values: `row_user ← UUID(str(metadata['user_id']))`, `row_project ← UUID(str(metadata['project_id']))`, `row_document ← UUID(str(metadata['document_id']))`, `row_version ← UUID(str(metadata['index_version']))`, `page_number ← int(metadata['page'])`.
  - Branch/loop conditions: `not chunk_id or not text or (not metadata)`, `row_user != user_id or row_project != project_id`, `(row_document, row_version) not in allowed_pairs`, `not source or not metadata_chunk_id or page_number < 1`.
- **Returns:** `None`, `RetrievedChunk(chunk_id=metadata_chunk_id, text=text, page_number=page_number, source=source, document_id=row_document, index_version=row_version, user_id=row_user, project_id=row_project)`.
  - Error paths: Handles `(KeyError, TypeError, ValueError)`.

### merge_hybrid_scores · L168–190

`def merge_hybrid_scores(*, chunks: Sequence[RetrievedChunk], bm25_scores: dict[str, float], dense_scores: dict[str, float]) -> list[tuple[RetrievedChunk, float]]`

- **Inputs:** `chunks`, `bm25_scores`, `dense_scores`.
- **Does:** Rank chunks with the preserved 0.5/0.5 hybrid merger (best first).
  - Direct call sites: `scored.sort`.
  - Setup/computed values: `max_bm25 ← max(bm25_scores.values()) if bm25_scores else 1.0`, `scored ← []`, `dense_sim ← dense_scores.get(chunk.chunk_id, 0.0)`, `sparse_sim ← bm25_scores.get(chunk.chunk_id, 0.0) / max_bm25 if max_bm25 > 0 else 0.0`, `combined ← 0.5 * dense_sim + 0.5 * sparse_sim`.
  - Branch/loop conditions: `bm25_scores`, `max_bm25 > 0`.
- **Returns:** `scored`.
  - State changes / write-like calls: `scored.append`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _is_embedding_provider_error · L193–199

`def _is_embedding_provider_error(exc: BaseException) -> bool`

- **Inputs:** `exc`.
- **Does:** True when `exc` is A4's embedding-provider failure type.
- **Returns:** `False`, `isinstance(exc, EmbeddingProviderError)`.
  - Error paths: Handles `ImportError`.

### _embed_query · L202–211

`def _embed_query(embedder: Embedder, question: str) -> list[float]`

- **Inputs:** `embedder`, `question`.
- **Does:** Embed the query, mapping provider outages to 503 (retryable).
  - Direct call sites: `embedder`, `_is_embedding_provider_error`, `IndexUnavailableError`.
  - Branch/loop conditions: `_is_embedding_provider_error(exc)`.
- **Returns:** `embedder([question])[0]`.
  - Error paths: Raises `IndexUnavailableError(f'embedding provider unavailable: {exc}')`, `re-raises current exception`. Handles `Exception`.

### retrieve_context · L214–292

`def retrieve_context(*, question: str, user_id: UUID, project_id: UUID, authorized_sources: Sequence[AuthorizedSource], collection: Any | None=None, embedder: Embedder | None=None, best_n: int=BEST_N) -> list[RetrievedChunk]`

- **Inputs:** `question`, `user_id`, `project_id`, `authorized_sources`, `collection`, `embedder`, `best_n`.
- **Does:** Search only permitted document/version pairs and recheck returned rows. Semantic and lexical hits are merged only after scope checks.
  - Direct call sites: `NoReadySourcesError`, `build_retrieval_where`, `get_chroma_collection`, `_chunk_from_row`, `IndexUnavailableError`, `BM25Retriever`, `bm25.get_scores`, `_embed_query`, `collection.query`, `merge_hybrid_scores`.
  - Setup/computed values: `where ← build_retrieval_where(user_id=user_id, project_id=project_id, authorized_sources=authorized_sources)`, `allowed_pairs ← {(source.document_id, source.index_version) for source in authorized_sources}`, `collection ← collection or get_chroma_collection()`, `embedder ← embedder or default_embedder`, `data ← collection.get(where=where)`.
  - Branch/loop conditions: `not authorized_sources`, `chunk is not None`, `not chunks`, `vector_results and vector_results.get('ids')`.
- **Returns:** `[chunk for chunk, _score in scored[:best_n]]`.
  - State changes / write-like calls: `dense_scores[identifier] ← 1.0 / (1.0 + distance)`, `chunks.append`.
  - Error paths: Raises `NoReadySourcesError('No completed documents are available to answer this question.')`, `IndexUnavailableError('Retrieved no content from the authorized sources yet. Please retry shortly.')`.

## Backend/app/rag/text.py

### split_into_sentences · L8–10

`def split_into_sentences(text: str) -> list[str]`

- **Inputs:** `text`.
- **Does:** Invokes `re.split`, `s.strip`.
  - Direct call sites: `re.split`, `s.strip`.
  - Setup/computed values: `sentences ← re.split('(?<=[.!?])\\s+', text)`.
- **Returns:** `[s.strip() for s in sentences if s.strip()]`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### BM25Retriever.__init__ · L14–30

`def BM25Retriever.__init__(self, corpus: list[dict])`

- **Inputs:** `corpus`; instance/class dependencies read: `self.corpus_size`, `self.doc_lens`, `self.doc_freqs`, `self.idf`.
- **Does:** Invokes `sum`, `c['text'].split`, `chunk['text'].lower().split`, `chunk['text'].lower`.
  - Direct call sites: `sum`, `c['text'].split`, `chunk['text'].lower().split`, `chunk['text'].lower`, `Counter`, `math.log`.
  - Setup/computed values: `self.corpus ← corpus`, `self.corpus_size ← len(corpus)`, `self.avg_doc_len ← sum((len(c['text'].split()) for c in corpus)) / self.corpus_size if self.corpus_size > 0 else 1`, `self.doc_freqs ← []`, `self.idf ← {}`.
  - Branch/loop conditions: `self.corpus_size > 0`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self.corpus ← corpus`, `self.corpus_size ← len(corpus)`, `self.avg_doc_len ← sum((len(c['text'].split()) for c in corpus)) / self.corpus_size if self.corpus_size > 0 else 1`, `self.doc_freqs ← []`, `self.idf ← {}`, `self.doc_lens ← []`, `self.idf[word] ← math.log((self.corpus_size - doc_count + 0.5) / (doc_count + 0.5) + 1.0)`, `self.doc_lens.append`, `self.doc_freqs.append`, `words_in_docs.append`, `set`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### BM25Retriever.get_scores · L32–46

`def BM25Retriever.get_scores(self, query: str, k1=1.5, b=0.75) -> dict`

- **Inputs:** `query`, `k1`, `b`; instance/class dependencies read: `self.corpus`, `self.doc_lens`, `self.doc_freqs`, `self.idf`, `self.avg_doc_len`.
- **Does:** Invokes `query.lower().split`, `query.lower`.
  - Direct call sites: `query.lower().split`, `query.lower`.
  - Setup/computed values: `query_words ← query.lower().split()`, `scores ← {}`, `score ← 0.0`, `doc_len ← self.doc_lens[i]`, `doc_freq ← self.doc_freqs[i]`.
  - Branch/loop conditions: `word in doc_freq`.
- **Returns:** `scores`.
  - State changes / write-like calls: `scores[chunk['id']] ← score`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### match_citation_to_chunk · L49–70

`def match_citation_to_chunk(chunks: list[dict], sentence: str, filename: str | None=None, page: int | None=None) -> tuple[dict, str] | None`

- **Inputs:** `chunks`, `sentence`, `filename`, `page`.
- **Does:** Invokes `re.findall`, `sentence.lower`, `split_into_sentences`, `candidate.lower`.
  - Direct call sites: `re.findall`, `sentence.lower`, `split_into_sentences`, `candidate.lower`, `query_words.intersection`.
  - Setup/computed values: `query_tokens ← re.findall('\\w+', sentence.lower())`, `query_words ← set(query_tokens)`, `best_match ← None`, `best_score ← (False, 0.0, 0.0, False, False)`, `metadata ← chunk['metadata']`.
  - Branch/loop conditions: `not query_words`, `words`, `overlap > 0 and score > best_score`.
- **Returns:** `None`, `best_match`.
  - State changes / write-like calls: `set`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/repositories/__init__.py

No explicit named function declarations.

## Backend/app/repositories/conversations.py

### to_conversation_dto · L51–59

`def to_conversation_dto(row: Conversation) -> ConversationDto`

- **Inputs:** `row`.
- **Does:** Convert an ORM conversation row to its public DTO.
  - Direct call sites: `ConversationDto`.
- **Returns:** `ConversationDto(id=row.id, project_id=row.project_id, title=row.title, created_at=row.created_at, updated_at=row.updated_at)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### to_message_dto · L62–83

`def to_message_dto(row: Message) -> MessageDto`

- **Inputs:** `row`.
- **Does:** Convert an ORM message row to its public DTO.
  - Direct call sites: `Citation`, `MessageDto`.
  - Setup/computed values: `citations ← [Citation(**entry) for entry in row.citations] if row.citations is not None else None`.
  - Branch/loop conditions: `row.citations is not None`.
- **Returns:** `MessageDto(id=row.id, conversation_id=row.conversation_id, role=row.role, content=row.content, position=row.position, citations=citations, message_metadata=row.message_metadata, client_request_id=row.client_re…`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### require_owned_project · L86–91

`def require_owned_project(session: Session, *, user_id: UUID, project_id: UUID)`

- **Inputs:** `session`, `user_id`, `project_id`; request/dependency types: `Session`.
- **Does:** Return the project or raise :class:`NotFoundError`.
  - Direct call sites: `get_owned_project`, `NotFoundError`.
  - Setup/computed values: `project ← get_owned_project(session, user_id=user_id, project_id=project_id)`.
  - Branch/loop conditions: `project is None`.
- **Returns:** `project`.
  - Error paths: Raises `NotFoundError(f'project not found: {project_id}')`.

### require_owned_conversation · L94–110

`def require_owned_conversation(session: Session, *, user_id: UUID, project_id: UUID, conversation_id: UUID)`

- **Inputs:** `session`, `user_id`, `project_id`, `conversation_id`; request/dependency types: `Session`.
- **Does:** Return the conversation or raise :class:`NotFoundError`.
  - Direct call sites: `get_owned_conversation`, `NotFoundError`.
  - Setup/computed values: `conversation ← get_owned_conversation(session, user_id=user_id, project_id=project_id, conversation_id=conversation_id)`.
  - Branch/loop conditions: `conversation is None`.
- **Returns:** `conversation`.
  - Error paths: Raises `NotFoundError(f'conversation not found: {conversation_id}')`.

### list_conversations · L113–151

`def list_conversations(session: Session, *, user_id: UUID, project_id: UUID, cursor: str | None, limit: int) -> PaginatedResponse[ConversationDto]`

- **Inputs:** `session`, `user_id`, `project_id`, `cursor`, `limit`; request/dependency types: `Session`.
- **Does:** List a project's conversations newest-activity-first.
  - Direct call sites: `require_owned_project`, `select(Conversation).where(Conversation.project_id == project_id).order_by`, `select(Conversation).where`, `select`, `Conversation.updated_at.desc`, `Conversation.id.desc`, `_decode`, `statement.where`, `or_`, `statement.limit`, `session.scalars`, `encode_cursor`, `last.updated_at.isoformat`, `PaginatedResponse[ConversationDto]`, `to_conversation_dto`.
  - Setup/computed values: `statement ← select(Conversation).where(Conversation.project_id == project_id).order_by(Conversation.updated_at.desc(), Conversation.id.desc())`, `payload ← _decode(payload_cursor=cursor, kind='conversation')`, `seen_updated_at ← payload['updatedAt']`, `seen_id ← payload['id']`, `statement ← statement.where(or_(Conversation.updated_at < seen_updated_at, (Conversation.updated_at == seen_updated_at) & (Conversation.id < …`.
  - Branch/loop conditions: `cursor`, `len(rows) > limit`.
- **Returns:** `PaginatedResponse[ConversationDto](items=[to_conversation_dto(row) for row in rows], next_cursor=next_cursor)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### create_conversation · L154–166

`def create_conversation(session: Session, *, user_id: UUID, project_id: UUID, title: str | None) -> ConversationDto`

- **Inputs:** `session`, `user_id`, `project_id`, `title`; request/dependency types: `Session`.
- **Does:** Create a conversation in an owned project.
  - Direct call sites: `require_owned_project`, `Conversation`, `session.add`, `session.flush`, `to_conversation_dto`.
  - Setup/computed values: `row ← Conversation(project_id=project_id, title=title)`.
- **Returns:** `to_conversation_dto(row)`.
  - State changes / write-like calls: `session.add`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### get_conversation · L169–183

`def get_conversation(session: Session, *, user_id: UUID, project_id: UUID, conversation_id: UUID) -> ConversationDto`

- **Inputs:** `session`, `user_id`, `project_id`, `conversation_id`; request/dependency types: `Session`.
- **Does:** Read one owned conversation.
  - Direct call sites: `require_owned_conversation`, `to_conversation_dto`.
  - Setup/computed values: `row ← require_owned_conversation(session, user_id=user_id, project_id=project_id, conversation_id=conversation_id)`.
- **Returns:** `to_conversation_dto(row)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### rename_conversation · L186–203

`def rename_conversation(session: Session, *, user_id: UUID, project_id: UUID, conversation_id: UUID, title: str) -> ConversationDto`

- **Inputs:** `session`, `user_id`, `project_id`, `conversation_id`, `title`; request/dependency types: `Session`.
- **Does:** Rename an owned conversation (bumps `updated_at` via ORM onupdate).
  - Direct call sites: `require_owned_conversation`, `session.flush`, `to_conversation_dto`.
  - Setup/computed values: `row ← require_owned_conversation(session, user_id=user_id, project_id=project_id, conversation_id=conversation_id)`, `row.title ← title`.
- **Returns:** `to_conversation_dto(row)`.
  - State changes / write-like calls: `row.title ← title`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### delete_conversation · L206–232

`def delete_conversation(session: Session, *, user_id: UUID, project_id: UUID, conversation_id: UUID) -> UUID`

- **Inputs:** `session`, `user_id`, `project_id`, `conversation_id`; request/dependency types: `Session`.
- **Does:** Delete an owned conversation and its messages in one transaction.
  - Direct call sites: `require_owned_conversation`, `session.delete`, `session.flush`.
  - Setup/computed values: `row ← require_owned_conversation(session, user_id=user_id, project_id=project_id, conversation_id=conversation_id)`, `deleted_id ← row.id`.
- **Returns:** `deleted_id`.
  - State changes / write-like calls: `session.delete`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### list_messages · L235–273

`def list_messages(session: Session, *, user_id: UUID, project_id: UUID, conversation_id: UUID, cursor: str | None, limit: int) -> PaginatedResponse[MessageDto]`

- **Inputs:** `session`, `user_id`, `project_id`, `conversation_id`, `cursor`, `limit`; request/dependency types: `Session`.
- **Does:** List a conversation's history chronologically by `position`.
  - Direct call sites: `require_owned_conversation`, `select(Message).where(Message.conversation_id == conversation_id).order_by`, `select(Message).where`, `select`, `Message.position.asc`, `_decode`, `statement.where`, `statement.limit`, `session.scalars`, `encode_cursor`, `PaginatedResponse[MessageDto]`, `to_message_dto`.
  - Setup/computed values: `statement ← select(Message).where(Message.conversation_id == conversation_id).order_by(Message.position.asc())`, `payload ← _decode(payload_cursor=cursor, kind='message')`, `statement ← statement.where(Message.position > payload['position'])`, `statement ← statement.limit(limit + 1)`, `rows ← list(session.scalars(statement))`.
  - Branch/loop conditions: `cursor`, `len(rows) > limit`.
- **Returns:** `PaginatedResponse[MessageDto](items=[to_message_dto(row) for row in rows], next_cursor=next_cursor)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _decode · L276–297

`def _decode(*, payload_cursor: str, kind: str) -> dict`

- **Inputs:** `payload_cursor`, `kind`.
- **Does:** Decode and validate a cursor payload for the given list kind.
  - Direct call sites: `decode_cursor`, `CursorError`, `datetime.fromisoformat`, `UUID`.
  - Setup/computed values: `payload ← decode_cursor(payload_cursor)`, `updated_at ← datetime.fromisoformat(str(payload['updatedAt']))`, `rid ← UUID(str(payload['id']))`, `position ← int(payload['position'])`.
  - Branch/loop conditions: `kind == 'conversation'`, `updated_at.tzinfo is None`, `position < 1`.
- **Returns:** `{'updatedAt': updated_at, 'id': rid}`, `{'position': position}`.
  - Error paths: Raises `CursorError('cursor is invalid')`. Handles `ValueError`, `(KeyError, ValueError, TypeError)`.

## Backend/app/repositories/documents.py

### document_to_dto · L81–82

`def document_to_dto(document: Document) -> DocumentDto`

- **Inputs:** `document`.
- **Does:** Invokes `DocumentDto.model_validate`.
  - Direct call sites: `DocumentDto.model_validate`.
- **Returns:** `DocumentDto.model_validate(document)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### job_to_dto · L85–86

`def job_to_dto(job: ProcessingJob) -> ProcessingJobDto`

- **Inputs:** `job`.
- **Does:** Invokes `ProcessingJobDto.model_validate`.
  - Direct call sites: `ProcessingJobDto.model_validate`.
- **Returns:** `ProcessingJobDto.model_validate(job)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### DocumentConflictError.__init__ · L97–99

`def DocumentConflictError.__init__(self, *, document: Document, message: str='duplicate_request_conflict') -> None`

- **Inputs:** `document`, `message`.
- **Does:** Invokes `super().__init__`, `super`.
  - Direct call sites: `super().__init__`, `super`.
  - Setup/computed values: `self.document ← document`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self.document ← document`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _raise_api · L114–118

`def _raise_api(status_code: int, code: ErrorCode, message: str, **ids: Any) -> None`

- **Inputs:** `status_code`, `code`, `message`, `**ids`.
- **Does:** Invokes `ApiError(code=code, message=message, **ids).model_dump`, `ApiError`, `HTTPException`.
  - Direct call sites: `ApiError(code=code, message=message, **ids).model_dump`, `ApiError`, `HTTPException`.
  - Setup/computed values: `detail ← ApiError(code=code, message=message, **ids).model_dump(by_alias=True, mode='json')`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: Raises `HTTPException(status_code=status_code, detail=detail)`.

### _utcnow · L121–122

`def _utcnow() -> datetime`

- **Inputs:** No explicit caller-supplied arguments; consults `datetime.now`.
- **Does:** Invokes `datetime.now`.
  - Direct call sites: `datetime.now`.
- **Returns:** `datetime.now(timezone.utc)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### DirectJobQueue.enqueue_job · L140–180

`def DirectJobQueue.enqueue_job(self, session: Session, *, owner_user_id: UUID, project_id: UUID, target_document_id: UUID, document_id: UUID | None, kind: str, target_epoch: int, resource_snapshot: dict[str, Any], available_at: datetime | None=None, max_attempts: int=3, status: str='awaiting_upload', stage: str | None='uploading') -> ProcessingJob`

- **Inputs:** `session`, `owner_user_id`, `project_id`, `target_document_id`, `document_id`, `kind`, `target_epoch`, `resource_snapshot`, `available_at`, `max_attempts`, `status`, `stage`; request/dependency types: `Session`.
- **Does:** Idempotent insert per the nonterminal (target, kind) index.
  - Direct call sites: `enqueue_durable_job`.
  - Setup/computed values: `job ← enqueue_durable_job(session, owner_user_id=owner_user_id, project_id=project_id, target_document_id=target_document_id, document_…`.
- **Returns:** `job`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### DirectJobQueue.cancel_job · L182–193

`def DirectJobQueue.cancel_job(self, session: Session, *, job_id: UUID, reason: str) -> bool`

- **Inputs:** `session`, `job_id`, `reason`; request/dependency types: `Session`; instance/class dependencies read: `self._NONTERMINAL`.
- **Does:** Cancel one nonterminal job; False when already terminal/missing.
  - Direct call sites: `_utcnow`, `session.flush`.
  - Setup/computed values: `job ← session.get(ProcessingJob, job_id)`, `job.status ← 'cancelled'`, `job.finished_at ← _utcnow()`, `job.last_error_code ← 'cancelled'`, `job.last_error_message ← reason[:1000] if reason else 'cancelled'`.
  - Branch/loop conditions: `job is None or job.status not in self._NONTERMINAL`, `job.last_error_code is None`, `reason`.
- **Returns:** `False`, `True`.
  - State changes / write-like calls: `job.status ← 'cancelled'`, `job.finished_at ← _utcnow()`, `job.last_error_code ← 'cancelled'`, `job.last_error_message ← reason[:1000] if reason else 'cancelled'`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### DirectJobQueue.cancel_process_jobs_for_document · L195–199

`def DirectJobQueue.cancel_process_jobs_for_document(self, session: Session, *, document_id: UUID, reason: str) -> list[ProcessingJob]`

- **Inputs:** `session`, `document_id`, `reason`; request/dependency types: `Session`.
- **Does:** Cancel every nonterminal `process_document` job for a document.
  - Direct call sites: `cancel_process_jobs`.
- **Returns:** `cancel_process_jobs(session, document_id=document_id, reason=reason)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### cancel_process_jobs · L202–231

`def cancel_process_jobs(session: Session, *, document_id: UUID, reason: str) -> list[ProcessingJob]`

- **Inputs:** `session`, `document_id`, `reason`; request/dependency types: `Session`.
- **Does:** Cancel every nonterminal `process_document` job for a document.
  - Direct call sites: `session.execute(select(ProcessingJob).where(ProcessingJob.target_document_id == document_id, ProcessingJob.kind == 'process_document', ProcessingJob.status.in_(('awaiting_upload', 'queued', 'running', 'retry_w…`, `session.execute`, `select(ProcessingJob).where`, `select`, `ProcessingJob.status.in_`, `_utcnow`, `session.flush`.
  - Setup/computed values: `jobs ← list(session.execute(select(ProcessingJob).where(ProcessingJob.target_document_id == document_id, ProcessingJob.kind == 'process_…`, `cancelled ← []`, `job.status ← 'cancelled'`, `job.finished_at ← _utcnow()`, `job.last_error_code ← 'cancelled'`.
  - Branch/loop conditions: `job.last_error_code is None`, `cancelled`.
- **Returns:** `cancelled`.
  - State changes / write-like calls: `job.status ← 'cancelled'`, `job.finished_at ← _utcnow()`, `job.last_error_code ← 'cancelled'`, `job.last_error_message ← reason[:1000]`, `session.execute`, `cancelled.append`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### get_job_queue · L234–236

`def get_job_queue() -> DirectJobQueue`

- **Inputs:** No explicit caller-supplied arguments; consults `DirectJobQueue`.
- **Does:** FastAPI factory for the default queue (A0 overrides with A4's queue).
  - Direct call sites: `DirectJobQueue`.
- **Returns:** `DirectJobQueue()`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _get_owned_project · L244–253

`def _get_owned_project(session: Session, *, user_id: UUID, project_id: UUID, include_deleted: bool=False)`

- **Inputs:** `session`, `user_id`, `project_id`, `include_deleted`; request/dependency types: `Session`.
- **Does:** Invokes `_query_owned_project`.
  - Direct call sites: `_query_owned_project`.
- **Returns:** `_query_owned_project(session, user_id=user_id, project_id=project_id, include_deleted=include_deleted)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### get_document_by_upload_request · L256–265

`def get_document_by_upload_request(session: Session, *, project_id: UUID, upload_request_id: UUID) -> Document | None`

- **Inputs:** `session`, `project_id`, `upload_request_id`; request/dependency types: `Session`.
- **Does:** Find the document reserved for one idempotency key in one project.
  - Direct call sites: `session.scalar`, `select(Document).where`, `select`.
- **Returns:** `session.scalar(select(Document).where(Document.project_id == project_id, Document.upload_request_id == upload_request_id))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _latest_process_job · L268–279

`def _latest_process_job(session: Session, *, target_document_id: UUID) -> ProcessingJob | None`

- **Inputs:** `session`, `target_document_id`; request/dependency types: `Session`.
- **Does:** Invokes `session.scalar`, `select(ProcessingJob).where(ProcessingJob.target_document_id == target_document_id, ProcessingJob.kind == 'process_document').order_by(ProcessingJob.created_at.desc(), ProcessingJob.id.desc()).limit`, `select(ProcessingJob).where(ProcessingJob.target_document_id == target_document_id, ProcessingJob.kind == 'process_document').order_by`, `select(ProcessingJob).where`.
  - Direct call sites: `session.scalar`, `select(ProcessingJob).where(ProcessingJob.target_document_id == target_document_id, ProcessingJob.kind == 'process_document').order_by(ProcessingJob.created_at.desc(), ProcessingJob.id.desc()).limit`, `select(ProcessingJob).where(ProcessingJob.target_document_id == target_document_id, ProcessingJob.kind == 'process_document').order_by`, `select(ProcessingJob).where`, `select`, `ProcessingJob.created_at.desc`, `ProcessingJob.id.desc`.
- **Returns:** `session.scalar(select(ProcessingJob).where(ProcessingJob.target_document_id == target_document_id, ProcessingJob.kind == 'process_document').order_by(ProcessingJob.created_at.desc(), ProcessingJob.id.desc()).l…`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### reserve_upload · L287–398

`def reserve_upload(session: Session, *, owner_user_id: UUID, project_id: UUID, document_id: UUID, appwrite_file_id: str, file_name: str, file_size: int, mime_type: str, upload_request_id: UUID, content_sha256: str, bucket_id: str, job_queue: DirectJobQueue) -> tuple[Document, ProcessingJob, bool]`

- **Inputs:** `session`, `owner_user_id`, `project_id`, `document_id`, `appwrite_file_id`, `file_name`, `file_size`, `mime_type`, `upload_request_id`, `content_sha256`, `bucket_id`, `job_queue`; request/dependency types: `Session`; obtains context from `session.begin_nested()`.
- **Does:** Create Pending + awaiting_upload atomically, or return the duplicate.
  - Direct call sites: `get_document_by_upload_request`, `DocumentConflictError`, `_latest_process_job`, `job_queue.enqueue_job`, `make_resource_snapshot`, `Document`, `session.begin_nested`, `session.add`, `session.flush`, `ValueError`.
  - Setup/computed values: `existing ← get_document_by_upload_request(session, project_id=project_id, upload_request_id=upload_request_id)`, `job ← _latest_process_job(session, target_document_id=existing.id)`, `job ← job_queue.enqueue_job(session, owner_user_id=owner_user_id, project_id=project_id, target_document_id=existing.id, document_id=ex…`, `job.status ← 'awaiting_upload'`, `job.stage ← 'uploading'`.
  - Branch/loop conditions: `existing is not None`, `existing.content_sha256 is not None and existing.content_sha256 != content_sha256`, `existing.content_sha256 is None and existing.file_size not in (None, file_size)`, `job is None`, `job.status not in ('awaiting_upload', 'queued', 'running', 'retry_wait')`, `winner is not None`, `winner_job is not None`, `winner.content_sha256 is not None and winner.content_sha256 != content_sha256`.
- **Returns:** `(existing, job, True)`, `(winner, winner_job, True)`, `(document, job, False)`.
  - State changes / write-like calls: `job.status ← 'awaiting_upload'`, `job.stage ← 'uploading'`, `session.add`, `session.flush`.
  - Error paths: Raises `DocumentConflictError(document=existing)`, `DocumentConflictError(document=winner)`, `DocumentConflictError(document=winner) if winner is not None else ValueError('document reservation failed')`. Handles `IntegrityError`.

### confirm_upload_completion · L401–423

`def confirm_upload_completion(session: Session, *, document: Document, job: ProcessingJob) -> bool`

- **Inputs:** `session`, `document`, `job`; request/dependency types: `Session`.
- **Does:** Conditionally queue a storage-complete upload.
  - Direct call sites: `_utcnow`, `session.flush`.
  - Setup/computed values: `now ← _utcnow()`, `document.upload_completed_at ← now`, `job.status ← 'queued'`, `job.stage ← None`.
  - Branch/loop conditions: `job.status != 'awaiting_upload'`, `document.upload_completed_at is None`.
- **Returns:** `False`, `True`.
  - State changes / write-like calls: `document.upload_completed_at ← now`, `job.status ← 'queued'`, `job.stage ← None`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### prepare_document_retry · L426–472

`def prepare_document_retry(session: Session, *, document: Document, bucket_id: str, job_queue: DirectJobQueue) -> tuple[Document, ProcessingJob]`

- **Inputs:** `session`, `document`, `bucket_id`, `job_queue`; request/dependency types: `Session`.
- **Does:** Create a fresh queued job for a Failed document and advance its epoch.
  - Direct call sites: `cancel_process_jobs`, `_utcnow`, `session.flush`, `job_queue.enqueue_job`, `_job_owner`, `make_resource_snapshot`.
  - Setup/computed values: `document.processing_epoch ← int(document.processing_epoch or 0) + 1`, `document.status ← 'Pending'`, `document.processing_error ← None`, `document.upload_completed_at ← _utcnow()`, `job ← job_queue.enqueue_job(session, owner_user_id=_job_owner(session, document), project_id=document.project_id, target_document_id=do…`.
  - Branch/loop conditions: `document.upload_completed_at is None`, `job.status not in ('queued',)`.
- **Returns:** `(document, job)`.
  - State changes / write-like calls: `document.processing_epoch ← int(document.processing_epoch or 0) + 1`, `document.status ← 'Pending'`, `document.processing_error ← None`, `document.upload_completed_at ← _utcnow()`, `job.status ← 'queued'`, `job.stage ← None`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _job_owner · L475–488

`def _job_owner(session: Session, document: Document) -> UUID`

- **Inputs:** `session`, `document`; request/dependency types: `Session`.
- **Does:** Resolve `owner_user_id` from the document's project row.
  - Direct call sites: `session.scalar`, `select(_Project.user_id).where`, `select`, `ValueError`.
  - Setup/computed values: `owner ← session.scalar(select(_Project.user_id).where(_Project.id == document.project_id))`.
  - Branch/loop conditions: `owner is None`.
- **Returns:** `owner`.
  - Error paths: Raises `ValueError(f'project not found for document {document.id}')`.

### tombstone_document · L491–497

`def tombstone_document(session: Session, document: Document, *, now: datetime | None=None) -> Document`

- **Inputs:** `session`, `document`, `now`; request/dependency types: `Session`.
- **Does:** Invokes `_utcnow`, `session.flush`.
  - Direct call sites: `_utcnow`, `session.flush`.
  - Setup/computed values: `document.deleted_at ← now or _utcnow()`.
  - Branch/loop conditions: `document.deleted_at is None`.
- **Returns:** `document`.
  - State changes / write-like calls: `document.deleted_at ← now or _utcnow()`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### enqueue_document_delete · L500–536

`def enqueue_document_delete(session: Session, *, document: Document, bucket_id: str, job_queue: DirectJobQueue) -> ProcessingJob`

- **Inputs:** `session`, `document`, `bucket_id`, `job_queue`; request/dependency types: `Session`.
- **Does:** Cancel processing + enqueue the `delete_document` cleanup job.
  - Direct call sites: `cancel_process_jobs`, `make_resource_snapshot`, `job_queue.enqueue_job`, `_job_owner`, `session.flush`.
  - Setup/computed values: `snapshot ← make_resource_snapshot(bucket_id=bucket_id, file_id=document.appwrite_file_id, file_name=document.file_name, file_size=int(docume…`, `delete_job ← job_queue.enqueue_job(session, owner_user_id=_job_owner(session, document), project_id=document.project_id, target_document_id=do…`, `delete_job.status ← 'queued'`, `delete_job.stage ← 'deleting'`.
  - Branch/loop conditions: `document.active_index_version is not None`, `delete_job.kind == 'delete_document'`.
- **Returns:** `delete_job`.
  - State changes / write-like calls: `delete_job.status ← 'queued'`, `delete_job.stage ← 'deleting'`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _parse_doc_cursor · L544–560

`def _parse_doc_cursor(cursor: str) -> tuple[datetime, UUID]`

- **Inputs:** `cursor`.
- **Does:** Invokes `decode_cursor`, `ValueError`, `datetime.fromisoformat`, `created_at.replace`.
  - Direct call sites: `decode_cursor`, `ValueError`, `datetime.fromisoformat`, `created_at.replace`, `UUID`, `_raise_api`.
  - Setup/computed values: `payload ← decode_cursor(cursor)`, `created_raw ← payload.get('c')`, `id_raw ← payload.get('i')`, `created_at ← datetime.fromisoformat(created_raw)`, `created_at ← created_at.replace(tzinfo=timezone.utc)`.
  - Branch/loop conditions: `not isinstance(created_raw, str) or not isinstance(id_raw, str)`, `created_at.tzinfo is None`.
- **Returns:** `(created_at, document_id)`.
  - Error paths: Raises `ValueError('malformed cursor payload')`, `exc`. Handles `(ValueError, TypeError)`.

### list_owned_documents · L563–617

`def list_owned_documents(session: Session, *, user_id: UUID, project_id: UUID, cursor: str | None, limit: int) -> tuple[list[Document], str | None]`

- **Inputs:** `session`, `user_id`, `project_id`, `cursor`, `limit`; request/dependency types: `Session`.
- **Does:** Live documents of an owned project, newest-first, keyset-paginated.
  - Direct call sites: `_raise_api`, `_get_owned_project`, `select(Document).where(Document.project_id == project_id, Document.deleted_at.is_(None)).order_by(Document.created_at.desc(), Document.id.desc()).limit`, `select(Document).where(Document.project_id == project_id, Document.deleted_at.is_(None)).order_by`, `select(Document).where`, `select`, `Document.deleted_at.is_`, `Document.created_at.desc`, `Document.id.desc`, `_parse_doc_cursor`, `statement.where`, `or_`, `session.execute(statement).scalars().all`, `session.execute(statement).scalars`, `session.execute`, `encode_cursor`. (Additional calls in source.)
  - Setup/computed values: `project ← _get_owned_project(session, user_id=user_id, project_id=project_id, include_deleted=False)`, `statement ← select(Document).where(Document.project_id == project_id, Document.deleted_at.is_(None)).order_by(Document.created_at.desc(), Doc…`, `(created_before, id_before) ← _parse_doc_cursor(cursor)`, `statement ← statement.where(or_(Document.created_at < created_before, (Document.created_at == created_before) & (Document.id < id_before)))`, `rows ← list(session.execute(statement).scalars().all())`.
  - Branch/loop conditions: `limit < 1 or limit > 200`, `project is None`, `cursor is not None`, `len(rows) > limit`.
- **Returns:** `(rows, next_cursor)`.
  - State changes / write-like calls: `session.execute`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### list_live_documents_for_project · L620–633

`def list_live_documents_for_project(session: Session, *, project_id: UUID) -> list[Document]`

- **Inputs:** `session`, `project_id`; request/dependency types: `Session`.
- **Does:** All live documents of a project (cleanup enumeration).
  - Direct call sites: `session.execute(select(Document).where(Document.project_id == project_id, Document.deleted_at.is_(None)).order_by(Document.created_at.asc(), Document.id.asc())).scalars().all`, `session.execute(select(Document).where(Document.project_id == project_id, Document.deleted_at.is_(None)).order_by(Document.created_at.asc(), Document.id.asc())).scalars`, `session.execute`, `select(Document).where(Document.project_id == project_id, Document.deleted_at.is_(None)).order_by`, `select(Document).where`, `select`, `Document.deleted_at.is_`, `Document.created_at.asc`, `Document.id.asc`.
- **Returns:** `list(session.execute(select(Document).where(Document.project_id == project_id, Document.deleted_at.is_(None)).order_by(Document.created_at.asc(), Document.id.asc())).scalars().all())`.
  - State changes / write-like calls: `session.execute`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### find_awaiting_upload_jobs · L641–669

`def find_awaiting_upload_jobs(session: Session, *, cutoff: datetime, limit: int=100) -> list[ProcessingJob]`

- **Inputs:** `session`, `cutoff`, `limit`; request/dependency types: `Session`.
- **Does:** Stalled `awaiting_upload` jobs older than `cutoff`, oldest-first.
  - Direct call sites: `cutoff.replace`, `session.execute(select(ProcessingJob).where(ProcessingJob.status == 'awaiting_upload', ProcessingJob.created_at < cutoff).order_by(ProcessingJob.created_at.asc(), ProcessingJob.id.asc()).limit(limit)).scalars(…`, `session.execute(select(ProcessingJob).where(ProcessingJob.status == 'awaiting_upload', ProcessingJob.created_at < cutoff).order_by(ProcessingJob.created_at.asc(), ProcessingJob.id.asc()).limit(limit)).scalars`, `session.execute`, `select(ProcessingJob).where(ProcessingJob.status == 'awaiting_upload', ProcessingJob.created_at < cutoff).order_by(ProcessingJob.created_at.asc(), ProcessingJob.id.asc()).limit`, `select(ProcessingJob).where(ProcessingJob.status == 'awaiting_upload', ProcessingJob.created_at < cutoff).order_by`, `select(ProcessingJob).where`, `select`, `ProcessingJob.created_at.asc`, `ProcessingJob.id.asc`.
  - Setup/computed values: `cutoff ← cutoff.replace(tzinfo=timezone.utc)`.
  - Branch/loop conditions: `cutoff.tzinfo is None`.
- **Returns:** `list(session.execute(select(ProcessingJob).where(ProcessingJob.status == 'awaiting_upload', ProcessingJob.created_at < cutoff).order_by(ProcessingJob.created_at.asc(), ProcessingJob.id.asc()).limit(limit)).sca…`.
  - State changes / write-like calls: `session.execute`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### nonterminal_process_job · L672–684

`def nonterminal_process_job(session: Session, *, target_document_id: UUID) -> ProcessingJob | None`

- **Inputs:** `session`, `target_document_id`; request/dependency types: `Session`.
- **Does:** Any nonterminal `process_document` job for a document, if present.
  - Direct call sites: `session.scalar`, `select(ProcessingJob).where`, `select`, `ProcessingJob.status.in_`.
- **Returns:** `session.scalar(select(ProcessingJob).where(ProcessingJob.target_document_id == target_document_id, ProcessingJob.kind == 'process_document', ProcessingJob.status.in_(('awaiting_upload', 'queued', 'running', 'r…`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/repositories/messages.py

### DuplicateRequestConflict.__init__ · L70–73

`def DuplicateRequestConflict.__init__(self, *, message_id: UUID, conversation_id: UUID) -> None`

- **Inputs:** `message_id`, `conversation_id`.
- **Does:** Invokes `super().__init__`, `super`.
  - Direct call sites: `super().__init__`, `super`.
  - Setup/computed values: `self.message_id ← message_id`, `self.conversation_id ← conversation_id`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self.message_id ← message_id`, `self.conversation_id ← conversation_id`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### ActiveTurnInProgress.__init__ · L79–82

`def ActiveTurnInProgress.__init__(self, *, active_message_id: UUID, conversation_id: UUID) -> None`

- **Inputs:** `active_message_id`, `conversation_id`.
- **Does:** Invokes `super().__init__`, `super`.
  - Direct call sites: `super().__init__`, `super`.
  - Setup/computed values: `self.active_message_id ← active_message_id`, `self.conversation_id ← conversation_id`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self.active_message_id ← active_message_id`, `self.conversation_id ← conversation_id`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### SnapshotMismatchError.__init__ · L105–107

`def SnapshotMismatchError.__init__(self, code: str, message: str) -> None`

- **Inputs:** `code`, `message`.
- **Does:** Invokes `super().__init__`, `super`.
  - Direct call sites: `super().__init__`, `super`.
  - Setup/computed values: `self.code ← code`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self.code ← code`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### claim_new_turn · L138–189

`def claim_new_turn(session: Session, *, user_id: UUID, project_id: UUID, conversation_id: UUID, content: str, client_request_id: UUID) -> Claim`

- **Inputs:** `session`, `user_id`, `project_id`, `conversation_id`, `content`, `client_request_id`; request/dependency types: `Session`.
- **Does:** Insert or reuse the user row for a new message submission.
  - Direct call sites: `_owned_conversation`, `_settle_expired_turns`, `session.scalar`, `select(Message).where`, `select`, `_handle_duplicate`, `_active_turn`, `ActiveTurnInProgress`, `_insert_user_turn`.
  - Setup/computed values: `conversation ← _owned_conversation(session, user_id=user_id, project_id=project_id, conversation_id=conversation_id)`, `existing ← session.scalar(select(Message).where(Message.conversation_id == conversation.id, Message.role == 'user', Message.client_request_i…`, `active ← _active_turn(session, conversation_id=conversation.id)`, `claim ← _insert_user_turn(session, conversation_id=conversation.id, content=content, client_request_id=client_request_id)`.
  - Branch/loop conditions: `existing is not None`, `active is not None`.
- **Returns:** `_handle_duplicate(session, existing=existing, content=content, conversation_id=conversation.id)`, `claim`.
  - Error paths: Raises `ActiveTurnInProgress(active_message_id=active.id, conversation_id=conversation.id)`.

### reclaim_turn_for_retry · L192–234

`def reclaim_turn_for_retry(session: Session, *, user_id: UUID, project_id: UUID, conversation_id: UUID, message_id: UUID, client_request_id: UUID | None) -> Claim`

- **Inputs:** `session`, `user_id`, `project_id`, `conversation_id`, `message_id`, `client_request_id`; request/dependency types: `Session`.
- **Does:** Re-claim the latest eligible failed/interrupted user turn.
  - Direct call sites: `_owned_conversation`, `_settle_expired_turns`, `session.scalar`, `select(Message).where`, `select`, `NotFoundError`, `DuplicateRequestConflict`, `_retry_failed_turn`.
  - Setup/computed values: `conversation ← _owned_conversation(session, user_id=user_id, project_id=project_id, conversation_id=conversation_id)`, `message ← session.scalar(select(Message).where(Message.id == message_id, Message.conversation_id == conversation.id, Message.role == 'user'…`.
  - Branch/loop conditions: `message is None`, `client_request_id is not None and client_request_id != message.client_request_id`.
- **Returns:** `_retry_failed_turn(session, message=message, conversation_id=conversation.id)`.
  - Error paths: Raises `NotFoundError(f'message not found: {message_id}')`, `DuplicateRequestConflict(message_id=message.id, conversation_id=conversation.id)`.

### _retry_failed_turn · L237–269

`def _retry_failed_turn(session: Session, *, message: Message, conversation_id: UUID) -> Claim`

- **Inputs:** `session`, `message`, `conversation_id`; request/dependency types: `Session`.
- **Does:** Apply identical eligibility to explicit retry and same-key resend.
  - Direct call sites: `session.scalar`, `select(Message.position).where(Message.conversation_id == conversation_id, Message.role == 'user').order_by(Message.position.desc()).limit`, `select(Message.position).where(Message.conversation_id == conversation_id, Message.role == 'user').order_by`, `select(Message.position).where`, `select`, `Message.position.desc`, `InvalidStateError`, `ActiveTurnInProgress`, `_active_turn`, `_reactivate`.
  - Setup/computed values: `latest ← session.scalar(select(Message.position).where(Message.conversation_id == conversation_id, Message.role == 'user').order_by(Messag…`, `active ← _active_turn(session, conversation_id=conversation_id)`.
  - Branch/loop conditions: `latest is None or message.position != latest`, `message.generation_status in ACTIVE_STATUSES`, `message.generation_status != 'failed'`, `active is not None`.
- **Returns:** `_reactivate(session, message=message, conversation_id=conversation_id)`.
  - Error paths: Raises `InvalidStateError('Only the latest turn can be retried.')`, `ActiveTurnInProgress(active_message_id=message.id, conversation_id=conversation_id)`, `InvalidStateError('Only a failed or interrupted turn can be retried.')`, `ActiveTurnInProgress(active_message_id=active.id, conversation_id=conversation_id)`.

### _handle_duplicate · L272–304

`def _handle_duplicate(session: Session, *, existing: Message, content: str, conversation_id: UUID) -> Claim`

- **Inputs:** `session`, `existing`, `content`, `conversation_id`; request/dependency types: `Session`.
- **Does:** Invokes `DuplicateRequestConflict`, `Claim`, `_load_completed_turn`, `ActiveTurnInProgress`.
  - Direct call sites: `DuplicateRequestConflict`, `Claim`, `_load_completed_turn`, `ActiveTurnInProgress`, `_retry_failed_turn`, `InvalidStateError`.
  - Setup/computed values: `status ← existing.generation_status`.
  - Branch/loop conditions: `existing.content != content`, `status == 'completed'`, `status in ACTIVE_STATUSES`, `status == 'failed'`.
- **Returns:** `Claim(user_message_id=existing.id, conversation_id=conversation_id, content=existing.content, client_request_id=existing.client_request_id, is_replay=True, replay_result=_load_completed_turn(session, user_mess…`, `_retry_failed_turn(session, message=existing, conversation_id=conversation_id)`.
  - Error paths: Raises `DuplicateRequestConflict(message_id=existing.id, conversation_id=conversation_id)`, `ActiveTurnInProgress(active_message_id=existing.id, conversation_id=conversation_id)`, `InvalidStateError('This turn was cancelled; submit a new request.')`.

### _insert_user_turn · L307–337

`def _insert_user_turn(session: Session, *, conversation_id: UUID, content: str, client_request_id: UUID) -> Claim`

- **Inputs:** `session`, `conversation_id`, `content`, `client_request_id`; request/dependency types: `Session`.
- **Does:** Invokes `utcnow`, `uuid.uuid4`, `timedelta`, `next_message_position`.
  - Direct call sites: `utcnow`, `uuid.uuid4`, `timedelta`, `next_message_position`, `Message`, `session.add`, `session.flush`, `Claim`.
  - Setup/computed values: `now ← utcnow()`, `token ← uuid.uuid4()`, `expires_at ← now + timedelta(seconds=GENERATION_LEASE_SECONDS)`, `position ← next_message_position(session, conversation_id=conversation_id)`, `row ← Message(conversation_id=conversation_id, role='user', content=content, position=position, client_request_id=client_request_id, ge…`.
- **Returns:** `Claim(user_message_id=row.id, conversation_id=conversation_id, content=content, generation_token=token, generation_expires_at=expires_at, client_request_id=client_request_id)`.
  - State changes / write-like calls: `session.add`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _reactivate · L340–360

`def _reactivate(session: Session, *, message: Message, conversation_id: UUID) -> Claim`

- **Inputs:** `session`, `message`, `conversation_id`; request/dependency types: `Session`.
- **Does:** Invokes `utcnow`, `uuid.uuid4`, `timedelta`, `session.flush`.
  - Direct call sites: `utcnow`, `uuid.uuid4`, `timedelta`, `session.flush`, `Claim`.
  - Setup/computed values: `now ← utcnow()`, `token ← uuid.uuid4()`, `expires_at ← now + timedelta(seconds=GENERATION_LEASE_SECONDS)`, `message.generation_status ← 'generating'`, `message.generation_token ← token`.
- **Returns:** `Claim(user_message_id=message.id, conversation_id=conversation_id, content=message.content, generation_token=token, generation_expires_at=expires_at, client_request_id=message.client_request_id)`.
  - State changes / write-like calls: `message.generation_status ← 'generating'`, `message.generation_token ← token`, `message.generation_expires_at ← expires_at`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _settle_expired_turns · L363–386

`def _settle_expired_turns(session: Session, *, conversation_id: UUID) -> None`

- **Inputs:** `session`, `conversation_id`; request/dependency types: `Session`.
- **Does:** Force expired active turns to `failed` (interrupted).
  - Direct call sites: `utcnow`, `session.execute`, `update(Message).where`, `update`, `Message.generation_status.in_`, `session.flush`.
  - Setup/computed values: `now ← utcnow()`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - State changes / write-like calls: `session.execute`, `update`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _active_turn · L389–399

`def _active_turn(session: Session, *, conversation_id: UUID) -> Message | None`

- **Inputs:** `session`, `conversation_id`; request/dependency types: `Session`.
- **Does:** Return the unexpired pending/generating user turn, if any.
  - Direct call sites: `utcnow`, `session.scalar`, `select(Message).where`, `select`, `Message.generation_status.in_`.
  - Setup/computed values: `now ← utcnow()`.
- **Returns:** `session.scalar(select(Message).where(Message.conversation_id == conversation_id, Message.role == 'user', Message.generation_status.in_(ACTIVE_STATUSES), Message.generation_expires_at > now))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### select_history_rows · L407–430

`def select_history_rows(rows_desc: Sequence[Message], *, max_messages: int=HISTORY_MAX_MESSAGES, char_budget: int=HISTORY_CHAR_BUDGET) -> list[Message]`

- **Inputs:** `rows_desc`, `max_messages`, `char_budget`.
- **Does:** Select the newest rows within the prompt budget (pure helper).
  - Direct call sites: `selected.reverse`.
  - Setup/computed values: `selected ← []`, `used ← 0`, `used ← len(row.content)`.
  - Branch/loop conditions: `len(selected) >= max_messages`, `selected and used + len(row.content) > char_budget`.
- **Returns:** `selected`.
  - State changes / write-like calls: `selected.append`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### load_history_turns · L433–467

`def load_history_turns(session: Session, *, conversation_id: UUID, max_messages: int=HISTORY_MAX_MESSAGES, char_budget: int=HISTORY_CHAR_BUDGET) -> list[HistoryTurn]`

- **Inputs:** `session`, `conversation_id`, `max_messages`, `char_budget`; request/dependency types: `Session`.
- **Does:** Load recent completed turns as generation context.
  - Direct call sites: `session.scalars`, `select(Message).where(Message.conversation_id == conversation_id, (Message.role == 'assistant') | (Message.role == 'user') & (Message.generation_status == 'completed')).order_by`, `select(Message).where`, `select`, `Message.position.desc`, `select_history_rows`, `HistoryTurn`.
  - Setup/computed values: `rows ← list(session.scalars(select(Message).where(Message.conversation_id == conversation_id, (Message.role == 'assistant') | (Message.r…`, `history_rows ← select_history_rows(rows, max_messages=max_messages, char_budget=char_budget)`.
- **Returns:** `[HistoryTurn(role=row.role, content=row.content, position=row.position) for row in history_rows]`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### resolve_authorized_sources · L470–509

`def resolve_authorized_sources(session: Session, *, user_id: UUID, project_id: UUID) -> list[AuthorizedSource]`

- **Inputs:** `session`, `user_id`, `project_id`; request/dependency types: `Session`.
- **Does:** Resolve the project's retrievable (document, active version) pairs.
  - Direct call sites: `get_owned_project`, `NotFoundError`, `session.scalars`, `select(Document).where`, `select`, `Document.deleted_at.is_`, `Document.active_index_version.is_not`, `AuthorizedSource`, `sources.sort`, `NoReadySourcesError`.
  - Setup/computed values: `rows ← list(session.scalars(select(Document).where(Document.project_id == project_id, Document.status == 'Completed', Document.deleted_a…`, `sources ← [AuthorizedSource(document_id=row.id, index_version=row.active_index_version, file_name=row.file_name) for row in rows if row.act…`.
  - Branch/loop conditions: `get_owned_project(session, user_id=user_id, project_id=project_id) is None`, `not sources`.
- **Returns:** `sources`.
  - Error paths: Raises `NotFoundError(f'project not found: {project_id}')`, `NoReadySourcesError('No completed documents are available to answer this question.')`.

### snapshot_document_ids · L512–521

`def snapshot_document_ids(sources: Sequence[AuthorizedSource]) -> list[dict[str, str]]`

- **Inputs:** `sources`.
- **Does:** Serialize an authorized-source snapshot for turn metadata.
- **Returns:** `[{'documentId': str(source.document_id), 'indexVersion': str(source.index_version), 'fileName': source.file_name} for source in sources]`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### record_snapshot · L524–537

`def record_snapshot(session: Session, *, user_message_id: UUID, snapshot: Sequence[AuthorizedSource]) -> None`

- **Inputs:** `session`, `user_message_id`, `snapshot`; request/dependency types: `Session`.
- **Does:** Persist the source snapshot into the claimed turn's metadata.
  - Direct call sites: `snapshot_document_ids`, `session.flush`.
  - Setup/computed values: `row ← session.get(Message, user_message_id)`, `metadata ← dict(row.message_metadata or {})`, `metadata['sourceSnapshot'] ← snapshot_document_ids(snapshot)`, `row.message_metadata ← metadata`.
  - Branch/loop conditions: `row is None`.
- **Returns:** `None`.
  - State changes / write-like calls: `metadata['sourceSnapshot'] ← snapshot_document_ids(snapshot)`, `row.message_metadata ← metadata`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### snapshot_matches · L540–544

`def snapshot_matches(snapshot: Sequence[AuthorizedSource], current: Sequence[AuthorizedSource]) -> bool`

- **Inputs:** `snapshot`, `current`.
- **Does:** True when the authorized pairs are identical (order-insensitive).
- **Returns:** `{(s.document_id, s.index_version) for s in snapshot} == {(s.document_id, s.index_version) for s in current}`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### persist_assistant_answer · L552–641

`def persist_assistant_answer(session: Session, *, user_id: UUID, project_id: UUID, conversation_id: UUID, user_message_id: UUID, generation_token: UUID, snapshot: Sequence[AuthorizedSource], answer: str, citations: Sequence[Citation], model: str, latency_ms: int) -> TurnResponse`

- **Inputs:** `session`, `user_id`, `project_id`, `conversation_id`, `user_message_id`, `generation_token`, `snapshot`, `answer`, `citations`, `model`, `latency_ms`; request/dependency types: `Session`.
- **Does:** Publish only if the generation claim, scope and source snapshot remain valid. This keeps a late response from overwriting a cancelled or invalidated turn.
  - Direct call sites: `get_owned_conversation`, `ClaimLostError`, `session.scalar`, `select(Message).where`, `select`, `utcnow`, `resolve_authorized_sources`, `SnapshotMismatchError`, `snapshot_matches`, `next_message_position`, `Message`, `citation.model_dump`, `snapshot_document_ids`, `session.add`, `session.flush`, `TurnResponse`. (Additional calls in source.)
  - Setup/computed values: `conversation ← get_owned_conversation(session, user_id=user_id, project_id=project_id, conversation_id=conversation_id)`, `user_message ← session.scalar(select(Message).where(Message.id == user_message_id, Message.conversation_id == conversation_id, Message.role == '…`, `now ← utcnow()`, `current ← resolve_authorized_sources(session, user_id=user_id, project_id=project_id)`, `position ← next_message_position(session, conversation_id=conversation_id)`.
  - Branch/loop conditions: `conversation is None`, `user_message is None`, `user_message.generation_status not in ACTIVE_STATUSES or user_message.generation_token != generation_token or (user_message.generation_expires_at is not None and user_message.generation_expires_at <= now)`, `not snapshot_matches(snapshot, current)`.
- **Returns:** `TurnResponse(user_message=to_message_dto(user_message), assistant_message=to_message_dto(assistant))`.
  - State changes / write-like calls: `user_message.generation_status ← 'completed'`, `user_message.generation_token ← None`, `user_message.generation_expires_at ← None`, `session.add`, `session.flush`.
  - Error paths: Raises `ClaimLostError('conversation no longer accessible')`, `ClaimLostError('user turn no longer exists')`, `ClaimLostError('generation claim is stale (cancelled or expired)')`, `SnapshotMismatchError('snapshot_invalid', 'source snapshot no longer valid')`, `SnapshotMismatchError('snapshot_changed', 'source snapshot changed during generation')`. Handles `(NoReadySourcesError, NotFoundError)`.

### mark_turn_failed · L644–682

`def mark_turn_failed(session: Session, *, user_message_id: UUID, generation_token: UUID, error_code: str, error_message: str) -> bool`

- **Inputs:** `session`, `user_message_id`, `generation_token`, `error_code`, `error_message`; request/dependency types: `Session`.
- **Does:** Mark an active turn `failed` when the claim is still current.
  - Direct call sites: `session.scalar`, `select(Message).where`, `select`, `utcnow().isoformat`, `utcnow`, `session.flush`.
  - Setup/computed values: `row ← session.scalar(select(Message).where(Message.id == user_message_id, Message.role == 'user'))`, `metadata ← dict(row.message_metadata or {})`, `metadata['error'] ← {'code': error_code, 'message': error_message[:500], 'at': utcnow().isoformat()}`, `row.message_metadata ← metadata`, `row.generation_status ← 'failed'`.
  - Branch/loop conditions: `row is None`, `row.generation_status not in ACTIVE_STATUSES or row.generation_token != generation_token`.
- **Returns:** `False`, `True`.
  - State changes / write-like calls: `metadata['error'] ← {'code': error_code, 'message': error_message[:500], 'at': utcnow().isoformat()}`, `row.message_metadata ← metadata`, `row.generation_status ← 'failed'`, `row.generation_token ← None`, `row.generation_expires_at ← None`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### cancel_turn · L685–723

`def cancel_turn(session: Session, *, user_id: UUID, project_id: UUID, conversation_id: UUID, message_id: UUID) -> tuple[MessageDto, bool]`

- **Inputs:** `session`, `user_id`, `project_id`, `conversation_id`, `message_id`; request/dependency types: `Session`.
- **Does:** Cancel the active turn; the token is invalidated so late answers die.
  - Direct call sites: `_owned_conversation`, `session.scalar`, `select(Message).where`, `select`, `NotFoundError`, `session.flush`, `to_message_dto`, `InvalidStateError`.
  - Setup/computed values: `conversation ← _owned_conversation(session, user_id=user_id, project_id=project_id, conversation_id=conversation_id)`, `row ← session.scalar(select(Message).where(Message.id == message_id, Message.conversation_id == conversation.id, Message.role == 'user'…`, `row.generation_status ← 'cancelled'`, `row.generation_token ← None`, `row.generation_expires_at ← None`.
  - Branch/loop conditions: `row is None`, `row.generation_status in ACTIVE_STATUSES`, `row.generation_status == 'cancelled'`.
- **Returns:** `(to_message_dto(row), True)`.
  - State changes / write-like calls: `row.generation_status ← 'cancelled'`, `row.generation_token ← None`, `row.generation_expires_at ← None`, `session.flush`.
  - Error paths: Raises `NotFoundError(f'message not found: {message_id}')`, `InvalidStateError('Only an active turn can be cancelled.')`.

### get_turn_status · L726–750

`def get_turn_status(session: Session, *, user_id: UUID, project_id: UUID, conversation_id: UUID, message_id: UUID) -> MessageDto`

- **Inputs:** `session`, `user_id`, `project_id`, `conversation_id`, `message_id`; request/dependency types: `Session`.
- **Does:** Return the current user-turn DTO for reconciliation after disconnect.
  - Direct call sites: `_owned_conversation`, `session.scalar`, `select(Message).where`, `select`, `NotFoundError`, `to_message_dto`.
  - Setup/computed values: `row ← session.scalar(select(Message).where(Message.id == message_id, Message.conversation_id == conversation_id, Message.role == 'user'…`.
  - Branch/loop conditions: `row is None`.
- **Returns:** `to_message_dto(row)`.
  - Error paths: Raises `NotFoundError(f'message not found: {message_id}')`.

### _owned_conversation · L758–767

`def _owned_conversation(session, *, user_id, project_id, conversation_id) -> Conversation`

- **Inputs:** `session`, `user_id`, `project_id`, `conversation_id`.
- **Does:** Invokes `get_owned_conversation`, `NotFoundError`.
  - Direct call sites: `get_owned_conversation`, `NotFoundError`.
  - Setup/computed values: `conversation ← get_owned_conversation(session, user_id=user_id, project_id=project_id, conversation_id=conversation_id)`.
  - Branch/loop conditions: `conversation is None`.
- **Returns:** `conversation`.
  - Error paths: Raises `NotFoundError(f'conversation not found: {conversation_id}')`.

### _load_completed_turn · L770–785

`def _load_completed_turn(session, *, user_message, conversation_id) -> TurnResponse`

- **Inputs:** `session`, `user_message`, `conversation_id`.
- **Does:** Invokes `session.scalar`, `select(Message).where`, `select`, `ClaimLostError`.
  - Direct call sites: `session.scalar`, `select(Message).where`, `select`, `ClaimLostError`, `TurnResponse`, `to_message_dto`.
  - Setup/computed values: `assistant ← session.scalar(select(Message).where(Message.conversation_id == conversation_id, Message.role == 'assistant', Message.reply_to_me…`.
  - Branch/loop conditions: `assistant is None`.
- **Returns:** `TurnResponse(user_message=to_message_dto(user_message), assistant_message=to_message_dto(assistant))`.
  - Error paths: Raises `ClaimLostError('completed turn has no assistant reply')`.

### _fail_turn_locked · L788–794

`def _fail_turn_locked(user_message: Message, *, code: str) -> None`

- **Inputs:** `user_message`, `code`.
- **Does:** Computes `user_message.generation_status ← 'failed'`, `user_message.generation_token ← None`.
  - Setup/computed values: `user_message.generation_status ← 'failed'`, `user_message.generation_token ← None`, `user_message.generation_expires_at ← None`, `metadata ← dict(user_message.message_metadata or {})`, `metadata['error'] ← {'code': code, 'message': 'Sources changed while answering.'}`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - State changes / write-like calls: `user_message.generation_status ← 'failed'`, `user_message.generation_token ← None`, `user_message.generation_expires_at ← None`, `metadata['error'] ← {'code': code, 'message': 'Sources changed while answering.'}`, `user_message.message_metadata ← metadata`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/repositories/notes.py

### list_notes · L18–35

`def list_notes(session: Session, user_id: UUID, project_id: UUID | None, cursor: str | None, limit: int) -> PaginatedResponse[NoteDto]`

- **Inputs:** `session`, `user_id`, `project_id`, `cursor`, `limit`; request/dependency types: `Session`.
- **Does:** Read one newest-first page across the account or within one live project.
  - Direct call sites: `select(Note).join(Project).where`, `select(Note).join`, `select`, `Project.deleted_at.is_`, `get_owned_project_or_404`, `query.where`, `NoteCursor.model_validate`, `decode_cursor`, `raise_api_error`, `tuple_`, `session.scalars(query.order_by(Note.updated_at.desc(), Note.id.desc()).limit(limit + 1)).all`, `session.scalars`, `query.order_by(Note.updated_at.desc(), Note.id.desc()).limit`, `query.order_by`, `Note.updated_at.desc`, `Note.id.desc`. (Additional calls in source.)
  - Setup/computed values: `query ← select(Note).join(Project).where(Project.user_id == user_id, Project.deleted_at.is_(None))`, `query ← query.where(Note.project_id == project_id)`, `after ← NoteCursor.model_validate(decode_cursor(cursor))`, `query ← query.where(tuple_(Note.updated_at, Note.id) < (after.updated_at, after.id))`, `rows ← session.scalars(query.order_by(Note.updated_at.desc(), Note.id.desc()).limit(limit + 1)).all()`.
  - Branch/loop conditions: `project_id is not None`, `cursor is not None`, `len(rows) > limit`.
- **Returns:** `PaginatedResponse[NoteDto](items=items, next_cursor=next_cursor)`.
  - Error paths: Handles `(ValueError, TypeError)`.

### _lock_project · L38–44

`def _lock_project(session: Session, user_id: UUID, project_id: UUID) -> None`

- **Inputs:** `session`, `user_id`, `project_id`; request/dependency types: `Session`.
- **Does:** Serialize note writes with other note writes and project tombstoning.
  - Direct call sites: `session.scalar`, `select(Project.id).where(Project.id == project_id, Project.user_id == user_id, Project.deleted_at.is_(None)).with_for_update`, `select(Project.id).where`, `select`, `Project.deleted_at.is_`, `raise_api_error`.
  - Setup/computed values: `project ← session.scalar(select(Project.id).where(Project.id == project_id, Project.user_id == user_id, Project.deleted_at.is_(None)).with_…`.
  - Branch/loop conditions: `project is None`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _source · L47–51

`def _source(session: Session, project_id: UUID, message_id: UUID) -> Message | None`

- **Inputs:** `session`, `project_id`, `message_id`; request/dependency types: `Session`.
- **Does:** Resolve only assistant messages from this project; keep the source alive until commit.
  - Direct call sites: `session.scalar`, `select(Message).join(Conversation).where(Conversation.project_id == project_id, Message.id == message_id, Message.role == 'assistant').with_for_update`, `select(Message).join(Conversation).where`, `select(Message).join`, `select`.
- **Returns:** `session.scalar(select(Message).join(Conversation).where(Conversation.project_id == project_id, Message.id == message_id, Message.role == 'assistant').with_for_update(read=True, of=Message))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _citations · L54–59

`def _citations(message: Message) -> list[dict[str, Any]]`

- **Inputs:** `message`.
- **Does:** Copy only supported, verified citation DTOs from the owned answer.
  - Direct call sites: `Citation.model_validate(item).model_dump`, `Citation.model_validate`, `raise_api_error`.
- **Returns:** `[Citation.model_validate(item).model_dump(mode='json', by_alias=True) for item in message.citations or []]`.
  - Error paths: Handles `ValidationError`.

### _insert · L62–68

`def _insert(session: Session, note_id: UUID, project_id: UUID, **values: Any) -> Note`

- **Inputs:** `session`, `note_id`, `project_id`, `**values`; request/dependency types: `Session`.
- **Does:** Do not overwrite another note, including a client UUID collision in a different project.
  - Direct call sites: `session.scalar`, `insert(Note).values(id=note_id, project_id=project_id, **values).on_conflict_do_nothing().returning`, `insert(Note).values(id=note_id, project_id=project_id, **values).on_conflict_do_nothing`, `insert`, `raise_api_error`.
  - Setup/computed values: `row ← session.scalar(insert(Note).values(id=note_id, project_id=project_id, **values).on_conflict_do_nothing().returning(Note))`.
  - Branch/loop conditions: `row is None`.
- **Returns:** `row`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### create_note · L71–86

`def create_note(session: Session, user_id: UUID, project_id: UUID, data: WrittenNote | SavedAnswer) -> Note`

- **Inputs:** `session`, `user_id`, `project_id`, `data`; request/dependency types: `Session`.
- **Does:** Create a handwritten note or bookmark the server's original answer exactly once.
  - Direct call sites: `_lock_project`, `_source`, `raise_api_error`, `session.scalar`, `select(Note).where`, `select`, `_insert`, `uuid4`, `_citations`.
  - Setup/computed values: `message ← _source(session, project_id, data.source_message_id)`, `saved ← session.scalar(select(Note).where(Note.project_id == project_id, Note.source_message_id == message.id))`, `existing ← session.scalar(select(Note).where(Note.id == data.id, Note.project_id == project_id))`.
  - Branch/loop conditions: `isinstance(data, SavedAnswer)`, `message is None`, `saved is not None`, `existing is not None and existing.source_message_id is None and ((existing.title, existing.text) == (data.title, data.text))`.
- **Returns:** `saved`, `_insert(session, uuid4(), project_id, source_message_id=message.id, title=data.title, text=message.content, citations=_citations(message))`, `existing`, `_insert(session, data.id, project_id, title=data.title, text=data.text)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### transfer_note · L89–112

`def transfer_note(session: Session, user_id: UUID, project_id: UUID, data: BrowserNote) -> Note`

- **Inputs:** `session`, `user_id`, `project_id`, `data`; request/dependency types: `Session`.
- **Does:** Preserve device edits and dates without replacing newer server content or trusting browser evidence.
  - Direct call sites: `_lock_project`, `uuid5`, `item.model_dump`, `_source`, `session.scalars(select(Note).where(Note.project_id == project_id, match)).all`, `session.scalars`, `select(Note).where`, `select`, `raise_api_error`, `_citations`, `_insert`.
  - Setup/computed values: `source_id ← data.source_message_id`, `note_id ← uuid5(project_id, str(source_id)) if source_id else data.id`, `browser_citations ← [item.model_dump(mode='json', by_alias=True) for item in data.citations]`, `source ← _source(session, project_id, source_id) if source_id else None`, `live_source_id ← source.id if source else None`.
  - Branch/loop conditions: `source_id`, `source`, `matches`, `len(matches) == 1 and existing.source_message_id == live_source_id and ((existing.title, existing.text, existing.citations) == (data.title, data.text, browser_citations))`, `citations != browser_citations`.
- **Returns:** `existing`, `_insert(session, note_id, project_id, title=data.title, text=data.text, citations=citations, source_message_id=live_source_id, created_at=data.created_at, updated_at=data.updated_at)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### note_for_edit · L115–123

`def note_for_edit(session: Session, user_id: UUID, project_id: UUID, note_id: UUID, revision: int) -> Note`

- **Inputs:** `session`, `user_id`, `project_id`, `note_id`, `revision`; request/dependency types: `Session`.
- **Does:** Check project ownership and the editor's original revision in the write transaction.
  - Direct call sites: `_lock_project`, `session.scalar`, `select(Note).where(Note.id == note_id, Note.project_id == project_id).with_for_update`, `select(Note).where`, `select`, `raise_api_error`.
  - Setup/computed values: `row ← session.scalar(select(Note).where(Note.id == note_id, Note.project_id == project_id).with_for_update())`.
  - Branch/loop conditions: `row is None`, `row.revision != revision`.
- **Returns:** `row`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/repositories/projects.py

### raise_api_error · L75–96

`def raise_api_error(status_code: int, code: ErrorCode, message: str, *, project_id: UUID | None=None, document_id: UUID | None=None, job_id: UUID | None=None, message_id: UUID | None=None, conversation_id: UUID | None=None) -> None`

- **Inputs:** `status_code`, `code`, `message`, `project_id`, `document_id`, `job_id`, `message_id`, `conversation_id`.
- **Does:** Raise an HTTP error with `{"detail": ApiError}` (camelCase IDs).
  - Direct call sites: `ApiError(code=code, message=message, project_id=project_id, document_id=document_id, job_id=job_id, message_id=message_id, conversation_id=conversation_id).model_dump`, `ApiError`, `HTTPException`.
  - Setup/computed values: `detail ← ApiError(code=code, message=message, project_id=project_id, document_id=document_id, job_id=job_id, message_id=message_id, conver…`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: Raises `HTTPException(status_code=status_code, detail=detail)`.

### _utcnow · L99–100

`def _utcnow() -> datetime`

- **Inputs:** No explicit caller-supplied arguments; consults `datetime.now`.
- **Does:** Invokes `datetime.now`.
  - Direct call sites: `datetime.now`.
- **Returns:** `datetime.now(timezone.utc)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### project_to_dto · L103–105

`def project_to_dto(project: Project) -> ProjectDto`

- **Inputs:** `project`.
- **Does:** Convert an ORM project to its public DTO (never exposes owner IDs).
  - Direct call sites: `ProjectDto.model_validate`.
- **Returns:** `ProjectDto.model_validate(project)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### get_owned_project_or_404 · L113–133

`def get_owned_project_or_404(session: Session, *, user_id: UUID, project_id: UUID, include_deleted: bool=False) -> Project`

- **Inputs:** `session`, `user_id`, `project_id`, `include_deleted`; request/dependency types: `Session`.
- **Does:** Invokes `_query_owned_project`, `raise_api_error`.
  - Direct call sites: `_query_owned_project`, `raise_api_error`.
  - Setup/computed values: `project ← _query_owned_project(session, user_id=user_id, project_id=project_id, include_deleted=include_deleted)`.
  - Branch/loop conditions: `project is None`.
- **Returns:** `project`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### get_owned_document_or_404 · L136–159

`def get_owned_document_or_404(session: Session, *, user_id: UUID, project_id: UUID, document_id: UUID, include_deleted: bool=False) -> Document`

- **Inputs:** `session`, `user_id`, `project_id`, `document_id`, `include_deleted`; request/dependency types: `Session`.
- **Does:** Invokes `_query_owned_document`, `raise_api_error`.
  - Direct call sites: `_query_owned_document`, `raise_api_error`.
  - Setup/computed values: `document ← _query_owned_document(session, user_id=user_id, project_id=project_id, document_id=document_id, include_deleted=include_deleted)`.
  - Branch/loop conditions: `document is None`.
- **Returns:** `document`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### get_owned_conversation_or_404 · L162–186

`def get_owned_conversation_or_404(session: Session, *, user_id: UUID, project_id: UUID, conversation_id: UUID, include_deleted: bool=False) -> Conversation`

- **Inputs:** `session`, `user_id`, `project_id`, `conversation_id`, `include_deleted`; request/dependency types: `Session`.
- **Does:** Conversation -> project -> user lookup for A5 handlers.
  - Direct call sites: `_query_owned_conversation`, `raise_api_error`.
  - Setup/computed values: `conversation ← _query_owned_conversation(session, user_id=user_id, project_id=project_id, conversation_id=conversation_id, include_deleted=inclu…`.
  - Branch/loop conditions: `conversation is None`.
- **Returns:** `conversation`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### get_owned_job_or_404 · L189–208

`def get_owned_job_or_404(session: Session, *, user_id: UUID, job_id: UUID) -> ProcessingJob`

- **Inputs:** `session`, `user_id`, `job_id`; request/dependency types: `Session`.
- **Does:** Return the job iff its snapshot `owner_user_id` matches.
  - Direct call sites: `_query_owned_job`, `raise_api_error`.
  - Setup/computed values: `job ← _query_owned_job(session, user_id=user_id, job_id=job_id)`.
  - Branch/loop conditions: `job is None`.
- **Returns:** `job`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _parse_project_cursor · L216–234

`def _parse_project_cursor(cursor: str) -> tuple[datetime, UUID]`

- **Inputs:** `cursor`.
- **Does:** Invokes `decode_cursor`, `ValueError`, `datetime.fromisoformat`, `updated_at.replace`.
  - Direct call sites: `decode_cursor`, `ValueError`, `datetime.fromisoformat`, `updated_at.replace`, `UUID`, `raise_api_error`.
  - Setup/computed values: `payload ← decode_cursor(cursor)`, `updated_raw ← payload.get('u')`, `id_raw ← payload.get('i')`, `updated_at ← datetime.fromisoformat(updated_raw)`, `updated_at ← updated_at.replace(tzinfo=timezone.utc)`.
  - Branch/loop conditions: `not isinstance(updated_raw, str) or not isinstance(id_raw, str)`, `updated_at.tzinfo is None`.
- **Returns:** `(updated_at, project_id)`.
  - Error paths: Raises `ValueError('malformed cursor payload')`, `exc`. Handles `(ValueError, TypeError)`.

### list_owned_projects · L237–282

`def list_owned_projects(session: Session, *, user_id: UUID, cursor: str | None, limit: int) -> tuple[list[Project], str | None]`

- **Inputs:** `session`, `user_id`, `cursor`, `limit`; request/dependency types: `Session`.
- **Does:** Return `(items, next_cursor)` for live projects of `user_id`.
  - Direct call sites: `raise_api_error`, `select(Project).where(Project.user_id == user_id, Project.deleted_at.is_(None)).order_by(Project.updated_at.desc(), Project.id.desc()).limit`, `select(Project).where(Project.user_id == user_id, Project.deleted_at.is_(None)).order_by`, `select(Project).where`, `select`, `Project.deleted_at.is_`, `Project.updated_at.desc`, `Project.id.desc`, `_parse_project_cursor`, `statement.where`, `or_`, `session.execute(statement).scalars().all`, `session.execute(statement).scalars`, `session.execute`, `encode_cursor`, `last.updated_at.isoformat`.
  - Setup/computed values: `statement ← select(Project).where(Project.user_id == user_id, Project.deleted_at.is_(None)).order_by(Project.updated_at.desc(), Project.id.de…`, `(updated_before, id_before) ← _parse_project_cursor(cursor)`, `statement ← statement.where(or_(Project.updated_at < updated_before, (Project.updated_at == updated_before) & (Project.id < id_before)))`, `rows ← list(session.execute(statement).scalars().all())`, `next_cursor ← None`.
  - Branch/loop conditions: `limit < 1 or limit > 200`, `cursor is not None`, `len(rows) > limit`.
- **Returns:** `(rows, next_cursor)`.
  - State changes / write-like calls: `session.execute`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### create_owned_project · L290–301

`def create_owned_project(session: Session, *, user_id: UUID, name: str, description: str | None) -> Project`

- **Inputs:** `session`, `user_id`, `name`, `description`; request/dependency types: `Session`.
- **Does:** Create a project owned by `user_id`.  Name is already trimmed by DTO.
  - Direct call sites: `Project`, `session.add`, `session.flush`.
  - Setup/computed values: `project ← Project(user_id=user_id, name=name, description=description)`.
- **Returns:** `project`.
  - State changes / write-like calls: `session.add`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### update_owned_project · L304–333

`def update_owned_project(session: Session, project: Project, *, name: str | None, description: str | None, fields_set: set[str]) -> Project`

- **Inputs:** `session`, `project`, `name`, `description`, `fields_set`; request/dependency types: `Session`.
- **Does:** Apply a PATCH body to `project`.
  - Direct call sites: `name.strip`, `raise_api_error`, `description.strip`, `session.flush`.
  - Setup/computed values: `project.name ← name.strip()`, `project.description ← None if description is None else description.strip() or None`.
  - Branch/loop conditions: `'name' in fields_set`, `name is None or not name.strip()`, `'description' in fields_set`, `description is None`.
- **Returns:** `project`.
  - State changes / write-like calls: `project.name ← name.strip()`, `project.description ← None if description is None else description.strip() or None`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### tombstone_project · L336–346

`def tombstone_project(session: Session, project: Project, *, now: datetime | None=None) -> Project`

- **Inputs:** `session`, `project`, `now`; request/dependency types: `Session`.
- **Does:** Mark a project deleted (tombstone); cleanup jobs are enqueued by the caller.
  - Direct call sites: `_utcnow`, `session.flush`.
  - Setup/computed values: `project.deleted_at ← now or _utcnow()`.
  - Branch/loop conditions: `project.deleted_at is None`.
- **Returns:** `project`.
  - State changes / write-like calls: `project.deleted_at ← now or _utcnow()`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/repositories/users.py

### normalize_email · L31–32

`def normalize_email(email: str) -> str`

- **Inputs:** `email`.
- **Does:** Invokes `email.strip().lower`, `email.strip`.
  - Direct call sites: `email.strip().lower`, `email.strip`.
- **Returns:** `email.strip().lower()`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### get_user · L35–36

`def get_user(session: Session, user_id: UUID) -> User | None`

- **Inputs:** `session`, `user_id`; request/dependency types: `Session`.
- **Does:** Exposes `session.get(User, user_id)`.
- **Returns:** `session.get(User, user_id)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _find_by_appwrite_id · L39–42

`def _find_by_appwrite_id(session: Session, appwrite_user_id: str) -> User | None`

- **Inputs:** `session`, `appwrite_user_id`; request/dependency types: `Session`.
- **Does:** Invokes `session.scalar`, `select(User).where`, `select`.
  - Direct call sites: `session.scalar`, `select(User).where`, `select`.
- **Returns:** `session.scalar(select(User).where(User.appwrite_user_id == appwrite_user_id))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _find_by_email · L45–46

`def _find_by_email(session: Session, email: str) -> User | None`

- **Inputs:** `session`, `email`; request/dependency types: `Session`.
- **Does:** Invokes `session.scalar`, `select(User).where`, `select`.
  - Direct call sites: `session.scalar`, `select(User).where`, `select`.
- **Returns:** `session.scalar(select(User).where(User.email == email))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _sync_email · L49–57

`def _sync_email(session: Session, user: User, email: str) -> None`

- **Inputs:** `session`, `user`, `email`; request/dependency types: `Session`.
- **Does:** Adopt the verified email unless another identity already owns it.
  - Direct call sites: `_find_by_email`.
  - Setup/computed values: `owner ← _find_by_email(session, email)`, `user.email ← email`.
  - Branch/loop conditions: `user.email == email`, `owner is not None and owner.id != user.id`.
- **Returns:** `None`.
  - State changes / write-like calls: `user.email ← email`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### bootstrap_user · L60–99

`def bootstrap_user(session: Session, *, appwrite_user_id: str, email: str) -> User`

- **Inputs:** `session`, `appwrite_user_id`, `email`; request/dependency types: `Session`; obtains context from `session.begin_nested()`.
- **Does:** Return the row for `appwrite_user_id`, creating it on first login.
  - Direct call sites: `normalize_email`, `_find_by_appwrite_id`, `_sync_email`, `session.flush`, `session.begin_nested`, `User`, `session.add`, `conflict`.
  - Setup/computed values: `normalized ← normalize_email(email)`, `existing ← _find_by_appwrite_id(session, appwrite_user_id)`, `user ← User(appwrite_user_id=appwrite_user_id, email=normalized, onboarding_completed=False)`.
  - Branch/loop conditions: `existing is not None`.
- **Returns:** `existing`, `user`.
  - State changes / write-like calls: `session.flush`, `session.add`.
  - Error paths: Raises `conflict('That email address is already associated with another account.')`. Handles `IntegrityError`.

### update_profile · L102–123

`def update_profile(session: Session, *, user_id: UUID, name: str, date_of_birth: date) -> User | None`

- **Inputs:** `session`, `user_id`, `name`, `date_of_birth`; request/dependency types: `Session`.
- **Does:** Store the validated profile; onboarding completion is server-derived.
  - Direct call sites: `derive_onboarding_completed`, `session.flush`.
  - Setup/computed values: `user ← session.get(User, user_id)`, `user.name ← name`, `user.date_of_birth ← date_of_birth`, `user.onboarding_completed ← derive_onboarding_completed(name, date_of_birth)`.
  - Branch/loop conditions: `user is None`.
- **Returns:** `None`, `user`.
  - State changes / write-like calls: `user.name ← name`, `user.date_of_birth ← date_of_birth`, `user.onboarding_completed ← derive_onboarding_completed(name, date_of_birth)`, `session.flush`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/schemas/__init__.py

No explicit named function declarations.

## Backend/app/schemas/common.py

### to_camel · L30–40

`def to_camel(name: str) -> str`

- **Inputs:** `name`.
- **Does:** Convert a snake_case attribute name to camelCase (`_id` aware).
  - Direct call sites: `name.split`, `''.join`, `part[:1].upper`.
  - Setup/computed values: `(head, *tail) ← name.split('_')`.
  - Branch/loop conditions: `not tail`.
- **Returns:** `name`, `head + ''.join((part[:1].upper() + part[1:] for part in tail if part))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### Citation._strip · L180–184

`def Citation._strip(cls, value: str) -> str`

- **Inputs:** `value`.
- **Does:** Invokes `value.strip`, `ValueError`.
  - Dispatch/decoration: `field_validator('file_name', 'chunk_id', 'text')`, `classmethod`.
  - Direct call sites: `value.strip`, `ValueError`.
  - Setup/computed values: `stripped ← value.strip()`.
  - Branch/loop conditions: `not stripped`.
- **Returns:** `stripped`.
  - Error paths: Raises `ValueError('value must not be blank')`.

### encode_cursor · L211–214

`def encode_cursor(payload: dict[str, Any]) -> str`

- **Inputs:** `payload`.
- **Does:** Encode a server-side cursor payload as an opaque base64url string.
  - Direct call sites: `json.dumps(payload, separators=(',', ':'), sort_keys=True).encode`, `json.dumps`, `base64.urlsafe_b64encode(raw).decode('ascii').rstrip`, `base64.urlsafe_b64encode(raw).decode`, `base64.urlsafe_b64encode`.
  - Setup/computed values: `raw ← json.dumps(payload, separators=(',', ':'), sort_keys=True).encode('utf-8')`.
- **Returns:** `base64.urlsafe_b64encode(raw).decode('ascii').rstrip('=')`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### decode_cursor · L217–233

`def decode_cursor(cursor: str) -> dict[str, Any]`

- **Inputs:** `cursor`.
- **Does:** Decode a cursor produced by :func:`encode_cursor`.
  - Direct call sites: `cursor.strip`, `ValueError`, `base64.urlsafe_b64decode`, `padded.encode`, `json.loads`, `decoded.decode`.
  - Setup/computed values: `padded ← cursor.strip() + '=' * (-len(cursor.strip()) % 4)`, `decoded ← base64.urlsafe_b64decode(padded.encode('ascii'))`, `payload ← json.loads(decoded.decode('utf-8'))`.
  - Branch/loop conditions: `not cursor or not cursor.strip()`, `not isinstance(payload, dict)`.
- **Returns:** `payload`.
  - Error paths: Raises `ValueError('cursor must not be blank')`, `ValueError('invalid cursor')`. Handles `Exception`.

## Backend/app/schemas/conversations.py

### _strip_title · L21–27

`def _strip_title(value: str) -> str`

- **Inputs:** `value`.
- **Does:** Invokes `value.strip`, `ValueError`.
  - Direct call sites: `value.strip`, `ValueError`.
  - Setup/computed values: `stripped ← value.strip()`.
  - Branch/loop conditions: `not stripped`, `len(stripped) > 255`.
- **Returns:** `stripped`.
  - Error paths: Raises `ValueError('title must not be blank')`, `ValueError('title must be at most 255 characters')`.

### ConversationCreateRequest._title · L35–36

`def ConversationCreateRequest._title(cls, value: str | None) -> str | None`

- **Inputs:** `value`.
- **Does:** Invokes `_strip_title`.
  - Dispatch/decoration: `field_validator('title')`, `classmethod`.
  - Direct call sites: `_strip_title`.
  - Branch/loop conditions: `value is None`.
- **Returns:** `None if value is None else _strip_title(value)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### ConversationUpdateRequest._title · L46–47

`def ConversationUpdateRequest._title(cls, value: str) -> str`

- **Inputs:** `value`.
- **Does:** Invokes `_strip_title`.
  - Dispatch/decoration: `field_validator('title')`, `classmethod`.
  - Direct call sites: `_strip_title`.
- **Returns:** `_strip_title(value)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/schemas/documents.py

No explicit named function declarations.

## Backend/app/schemas/jobs.py

### ProcessingJob.is_terminal · L40–41

`def ProcessingJob.is_terminal(self) -> bool`

- **Inputs:** No explicit caller-supplied arguments; instance/class dependencies read: `self.status`.
- **Does:** Exposes `self.status in TERMINAL_JOB_STATUSES`.
- **Returns:** `self.status in TERMINAL_JOB_STATUSES`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/schemas/messages.py

### MessageCreateRequest._content · L61–64

`def MessageCreateRequest._content(cls, value: str) -> str`

- **Inputs:** `value`.
- **Does:** Invokes `value.strip`, `ValueError`.
  - Dispatch/decoration: `field_validator('content')`, `classmethod`.
  - Direct call sites: `value.strip`, `ValueError`.
  - Branch/loop conditions: `not value.strip()`.
- **Returns:** `value`.
  - Error paths: Raises `ValueError('content must not be blank')`.

## Backend/app/schemas/notes.py

No explicit named function declarations.

## Backend/app/schemas/projects.py

### _strip · L13–17

`def _strip(value: str) -> str`

- **Inputs:** `value`.
- **Does:** Invokes `value.strip`, `ValueError`.
  - Direct call sites: `value.strip`, `ValueError`.
  - Setup/computed values: `stripped ← value.strip()`.
  - Branch/loop conditions: `not stripped`.
- **Returns:** `stripped`.
  - Error paths: Raises `ValueError('value must not be blank')`.

### ProjectCreateRequest._name · L35–39

`def ProjectCreateRequest._name(cls, value: str) -> str`

- **Inputs:** `value`.
- **Does:** Invokes `_strip`, `ValueError`.
  - Dispatch/decoration: `field_validator('name')`, `classmethod`.
  - Direct call sites: `_strip`, `ValueError`.
  - Setup/computed values: `checked ← _strip(value)`.
  - Branch/loop conditions: `len(checked) > 255`.
- **Returns:** `checked`.
  - Error paths: Raises `ValueError('name must be at most 255 characters')`.

### ProjectCreateRequest._description · L43–48

`def ProjectCreateRequest._description(cls, value: str | None) -> str | None`

- **Inputs:** `value`.
- **Does:** Invokes `value.strip`.
  - Dispatch/decoration: `field_validator('description')`, `classmethod`.
  - Direct call sites: `value.strip`.
  - Setup/computed values: `stripped ← value.strip()`.
  - Branch/loop conditions: `value is None`.
- **Returns:** `None`, `stripped or None`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### ProjectUpdateRequest._name · L59–65

`def ProjectUpdateRequest._name(cls, value: str | None) -> str | None`

- **Inputs:** `value`.
- **Does:** Invokes `_strip`, `ValueError`.
  - Dispatch/decoration: `field_validator('name')`, `classmethod`.
  - Direct call sites: `_strip`, `ValueError`.
  - Setup/computed values: `checked ← _strip(value)`.
  - Branch/loop conditions: `value is None`, `len(checked) > 255`.
- **Returns:** `None`, `checked`.
  - Error paths: Raises `ValueError('name must be at most 255 characters')`.

### ProjectUpdateRequest._description · L69–72

`def ProjectUpdateRequest._description(cls, value: str | None) -> str | None`

- **Inputs:** `value`.
- **Does:** Invokes `value.strip`.
  - Dispatch/decoration: `field_validator('description')`, `classmethod`.
  - Direct call sites: `value.strip`.
  - Branch/loop conditions: `value is None`.
- **Returns:** `None`, `value.strip() or None`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### ProjectUpdateRequest.has_changes · L74–76

`def ProjectUpdateRequest.has_changes(self) -> bool`

- **Inputs:** No explicit caller-supplied arguments; instance/class dependencies read: `self.name`, `self.description`.
- **Does:** True when the PATCH body carries at least one field.
- **Returns:** `self.name is not None or self.description is not None`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/schemas/services.py

### PrincipalResolver.resolve_principal · L109–115

`def PrincipalResolver.resolve_principal(self, authorization_header: str) -> Any`

- **Inputs:** `authorization_header`.
- **Does:** Verify external identity before resolving the internal application user. Claims provided by the caller are not a replacement for the verified provider response.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### OwnedResourceLookups.get_owned_project · L121–124

`def OwnedResourceLookups.get_owned_project(self, session: Session, *, user_id: UUID, project_id: UUID, include_deleted: bool=False) -> Project | None`

- **Inputs:** `session`, `user_id`, `project_id`, `include_deleted`; request/dependency types: `Session`.
- **Does:** Declares an adapter method; implementation supplied elsewhere.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### OwnedResourceLookups.get_owned_document · L126–135

`def OwnedResourceLookups.get_owned_document(self, session: Session, *, user_id: UUID, project_id: UUID, document_id: UUID, include_deleted: bool=False) -> Document | None`

- **Inputs:** `session`, `user_id`, `project_id`, `document_id`, `include_deleted`; request/dependency types: `Session`.
- **Does:** Declares an adapter method; implementation supplied elsewhere.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### OwnedResourceLookups.get_owned_conversation · L137–146

`def OwnedResourceLookups.get_owned_conversation(self, session: Session, *, user_id: UUID, project_id: UUID, conversation_id: UUID, include_deleted: bool=False) -> Conversation | None`

- **Inputs:** `session`, `user_id`, `project_id`, `conversation_id`, `include_deleted`; request/dependency types: `Session`.
- **Does:** Declares an adapter method; implementation supplied elsewhere.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### OwnedResourceLookups.get_owned_job · L148–149

`def OwnedResourceLookups.get_owned_job(self, session: Session, *, user_id: UUID, job_id: UUID) -> ProcessingJob | None`

- **Inputs:** `session`, `user_id`, `job_id`; request/dependency types: `Session`.
- **Does:** Declares an adapter method; implementation supplied elsewhere.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### StorageAdapter.create_storage_file · L155–159

`def StorageAdapter.create_storage_file(self, *, bucket_id: str, file_id: str, data: bytes, mime_type: str) -> StorageFileInfo`

- **Inputs:** `bucket_id`, `file_id`, `data`, `mime_type`.
- **Does:** Upload with a pre-reserved file ID and owner-only access.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### StorageAdapter.inspect_storage_file · L161–163

`def StorageAdapter.inspect_storage_file(self, *, bucket_id: str, file_id: str) -> StorageFileInfo`

- **Inputs:** `bucket_id`, `file_id`.
- **Does:** Return size/fingerprint/chunk completion for reconciliation.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### StorageAdapter.open_storage_range · L165–169

`def StorageAdapter.open_storage_range(self, *, bucket_id: str, file_id: str, range_header: str | None) -> tuple[bytes, dict[str, str]]`

- **Inputs:** `bucket_id`, `file_id`, `range_header`.
- **Does:** Return (chunk bytes, response headers) for inline PDF serving.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### StorageAdapter.delete_storage_file · L171–173

`def StorageAdapter.delete_storage_file(self, *, bucket_id: str, file_id: str) -> None`

- **Inputs:** `bucket_id`, `file_id`.
- **Does:** Idempotent delete: already-missing files count as deleted.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueue.enqueue_job · L179–195

`def JobQueue.enqueue_job(self, session: Session, *, owner_user_id: UUID, project_id: UUID, target_document_id: UUID, document_id: UUID | None, kind: JobKind, target_epoch: int, resource_snapshot: dict[str, Any], available_at: datetime | None=None, max_attempts: int=3) -> ProcessingJob`

- **Inputs:** `session`, `owner_user_id`, `project_id`, `target_document_id`, `document_id`, `kind`, `target_epoch`, `resource_snapshot`, `available_at`, `max_attempts`; request/dependency types: `Session`.
- **Does:** Insert the job in the caller's transaction (idempotent per
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueue.claim_next_jobs · L197–202

`def JobQueue.claim_next_jobs(self, session: Session, *, worker_id: str, limit: int, lease_seconds: int) -> list[JobClaim]`

- **Inputs:** `session`, `worker_id`, `limit`, `lease_seconds`; request/dependency types: `Session`.
- **Does:** Pick available jobs under a PostgreSQL transaction and assign a new fenced lease. The worker uses the returned lease owner/token to prove liveness on later updates.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueue.renew_job_lease · L204–208

`def JobQueue.renew_job_lease(self, session: Session, *, job_id: UUID, lease_token: int, worker_id: str, lease_seconds: int) -> bool`

- **Inputs:** `session`, `job_id`, `lease_token`, `worker_id`, `lease_seconds`; request/dependency types: `Session`.
- **Does:** Compare-and-set heartbeat; False when the claim is no longer ours.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueue.complete_job · L210–215

`def JobQueue.complete_job(self, session: Session, *, job_id: UUID, lease_token: int, worker_id: str) -> bool`

- **Inputs:** `session`, `job_id`, `lease_token`, `worker_id`; request/dependency types: `Session`.
- **Does:** A success update is guarded at publication time, not merely at download start. Only the authoritative PostgreSQL active version can become visible to retrieval.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueue.fail_job · L217–229

`def JobQueue.fail_job(self, session: Session, *, job_id: UUID, lease_token: int, worker_id: str, error_code: str, error_message: str, retryable: bool) -> bool`

- **Inputs:** `session`, `job_id`, `lease_token`, `worker_id`, `error_code`, `error_message`, `retryable`; request/dependency types: `Session`.
- **Does:** Failure policy separates a future retry with bounded backoff from a terminal error; an older worker does not get to reschedule another worker’s claim.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### JobQueue.cancel_job · L231–233

`def JobQueue.cancel_job(self, session: Session, *, job_id: UUID, reason: str) -> bool`

- **Inputs:** `session`, `job_id`, `reason`; request/dependency types: `Session`.
- **Does:** Cancel a nonterminal job (deletion/retry invalidation).
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### PdfPipeline.extract_pdf_chunks · L239–241

`def PdfPipeline.extract_pdf_chunks(self, pdf_path: Path, *, file_name: str) -> list[PdfChunk]`

- **Inputs:** `pdf_path`, `file_name`.
- **Does:** Page-bound chunks (~800 chars, one page per chunk, 1-based pages).
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### PdfPipeline.embed_texts · L243–245

`def PdfPipeline.embed_texts(self, texts: Sequence[str]) -> list[list[float]]`

- **Inputs:** `texts`.
- **Does:** Batch embeddings; production never silently uses mock vectors.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### PdfPipeline.publish_index_version · L247–251

`def PdfPipeline.publish_index_version(self, *, user_id: UUID, project_id: UUID, document_id: UUID, index_version: UUID, chunks: Sequence[PdfChunk]) -> None`

- **Inputs:** `user_id`, `project_id`, `document_id`, `index_version`, `chunks`.
- **Does:** Write chunks into the fresh `index_version` namespace.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### PdfPipeline.delete_index_version · L253–257

`def PdfPipeline.delete_index_version(self, *, user_id: UUID, project_id: UUID, document_id: UUID, index_version: UUID) -> None`

- **Inputs:** `user_id`, `project_id`, `document_id`, `index_version`.
- **Does:** Idempotent delete of one index namespace (all versions on cleanup).
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### AnswerGenerator.generate_answer · L263–273

`def AnswerGenerator.generate_answer(self, *, question: str, history: Sequence[HistoryTurn], authorized_sources: Sequence[AuthorizedSource], user_id: UUID, project_id: UUID) -> GeneratedAnswer`

- **Inputs:** `question`, `history`, `authorized_sources`, `user_id`, `project_id`.
- **Does:** Prompt with authorized chunk text and bounded history, parse structured model output and refine citations against those chunks. No database writes here.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/schemas/users.py

### derive_onboarding_completed · L13–26

`def derive_onboarding_completed(name: str | None, date_of_birth: date | None) -> bool`

- **Inputs:** `name`, `date_of_birth`.
- **Does:** Server-side onboarding derivation: both required fields present.
  - Direct call sites: `name.strip`, `date.today`.
- **Returns:** `bool(name is not None and name.strip() != '' and (date_of_birth is not None) and (date_of_birth <= date.today()))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### ProfileUpdateRequest._strip_name · L54–58

`def ProfileUpdateRequest._strip_name(cls, value: str) -> str`

- **Inputs:** `value`.
- **Does:** Invokes `value.strip`, `ValueError`.
  - Dispatch/decoration: `field_validator('name')`, `classmethod`.
  - Direct call sites: `value.strip`, `ValueError`.
  - Setup/computed values: `stripped ← value.strip()`.
  - Branch/loop conditions: `not stripped`.
- **Returns:** `stripped`.
  - Error paths: Raises `ValueError('name must not be blank')`.

### ProfileUpdateRequest._dob_not_future · L62–65

`def ProfileUpdateRequest._dob_not_future(cls, value: date) -> date`

- **Inputs:** `value`.
- **Does:** Invokes `date.today`, `ValueError`.
  - Dispatch/decoration: `field_validator('date_of_birth')`, `classmethod`.
  - Direct call sites: `date.today`, `ValueError`.
  - Branch/loop conditions: `value > date.today()`.
- **Returns:** `value`.
  - Error paths: Raises `ValueError('date_of_birth must not be in the future')`.

## Backend/app/services/__init__.py

No explicit named function declarations.

## Backend/app/services/storage.py

### StorageNotFoundError.__init__ · L175–178

`def StorageNotFoundError.__init__(self, bucket_id: str, file_id: str) -> None`

- **Inputs:** `bucket_id`, `file_id`.
- **Does:** Invokes `super().__init__`, `super`.
  - Direct call sites: `super().__init__`, `super`.
  - Setup/computed values: `self.bucket_id ← bucket_id`, `self.file_id ← file_id`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self.bucket_id ← bucket_id`, `self.file_id ← file_id`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### RangeNotSatisfiableError.__init__ · L192–194

`def RangeNotSatisfiableError.__init__(self, size: int) -> None`

- **Inputs:** `size`.
- **Does:** Invokes `super().__init__`, `super`.
  - Direct call sites: `super().__init__`, `super`.
  - Setup/computed values: `self.size ← size`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self.size ← size`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### generate_appwrite_file_id · L205–213

`def generate_appwrite_file_id() -> str`

- **Inputs:** No explicit caller-supplied arguments; consults `uuid.uuid4`.
- **Does:** Allocate a reserved Appwrite file ID (32 lowercase hex chars).
  - Direct call sites: `uuid.uuid4`.
- **Returns:** `uuid.uuid4().hex`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### sha256_hex · L216–218

`def sha256_hex(data: bytes) -> str`

- **Inputs:** `data`.
- **Does:** Content fingerprint stored as `document.content_sha256`.
  - Direct call sites: `hashlib.sha256(data).hexdigest`, `hashlib.sha256`.
- **Returns:** `hashlib.sha256(data).hexdigest()`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### is_pdf_filename · L221–232

`def is_pdf_filename(filename: str) -> bool`

- **Inputs:** `filename`.
- **Does:** True when `filename` is a bare `.pdf` basename.
  - Direct call sites: `filename.strip`, `any`, `filename.lower().endswith`, `filename.lower`.
  - Branch/loop conditions: `not filename or filename.strip() != filename`, `any((c in filename for c in ('/', '\\', ':', '\x00')))`, `filename != filename.strip()`.
- **Returns:** `False`, `filename.lower().endswith(PDF_EXTENSION) and len(filename) > len(PDF_EXTENSION)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### validate_pdf_bytes · L235–256

`def validate_pdf_bytes(data: bytes, filename: str, *, max_size: int=MAX_PDF_SIZE_BYTES) -> str`

- **Inputs:** `data`, `filename`, `max_size`.
- **Does:** Validate staged PDF bytes; return the SHA-256 hex fingerprint.
  - Direct call sites: `is_pdf_filename`, `ValueError`, `data.startswith`, `sha256_hex`.
  - Branch/loop conditions: `not is_pdf_filename(filename)`, `not data`, `len(data) > max_size`, `not data.startswith(PDF_MAGIC)`.
- **Returns:** `sha256_hex(data)`.
  - Error paths: Raises `ValueError('Only PDF files are supported.')`, `ValueError('PDF file is empty.')`, `ValueError(f'PDF file exceeds the {max_size}-byte limit.')`.

### owner_file_permissions · L259–275

`def owner_file_permissions(appwrite_user_id: str) -> list[str]`

- **Inputs:** `appwrite_user_id`.
- **Does:** Owner-only Appwrite permission strings for one file.
  - Direct call sites: `appwrite_user_id.strip`, `ValueError`.
  - Setup/computed values: `target ← f'user:{appwrite_user_id}'`.
  - Branch/loop conditions: `not appwrite_user_id or not appwrite_user_id.strip()`.
- **Returns:** `[f'read("{target}")', f'update("{target}")', f'delete("{target}")']`.
  - Error paths: Raises `ValueError('appwrite_user_id is required for owner permissions')`.

### make_resource_snapshot · L278–304

`def make_resource_snapshot(*, bucket_id: str, file_id: str, file_name: str, file_size: int, content_sha256: str, chroma_collection: str=V2_CHROMA_COLLECTION, active_index_version: str | None=None) -> dict[str, Any]`

- **Inputs:** `bucket_id`, `file_id`, `file_name`, `file_size`, `content_sha256`, `chroma_collection`, `active_index_version`.
- **Does:** Immutable `processing_jobs.resource_snapshot` for one document.
  - Setup/computed values: `snapshot ← {'bucket_id': bucket_id, 'file_id': file_id, 'file_name': file_name, 'file_size': file_size, 'content_sha256': content_sha256, 'c…`, `snapshot['active_index_version'] ← active_index_version`.
  - Branch/loop conditions: `active_index_version is not None`.
- **Returns:** `snapshot`.
  - State changes / write-like calls: `snapshot['active_index_version'] ← active_index_version`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### apply_range · L307–361

`def apply_range(data: bytes, range_header: str | None, *, mime_type: str=PDF_MIME_TYPE) -> tuple[bytes, dict[str, str]]`

- **Inputs:** `data`, `range_header`, `mime_type`.
- **Does:** Slice `data` per an HTTP `Range` header; return `(bytes, headers)`.
  - Direct call sites: `range_header.strip`, `_RANGE_RE.match`, `match.group`, `_RANGE_SINGLE_RE.match`, `rest.strip`, `single.group`, `RangeNotSatisfiableError`.
  - Setup/computed values: `size ← len(data)`, `headers ← {'Accept-Ranges': 'bytes', 'Content-Type': mime_type, 'Content-Length': str(size)}`, `match ← _RANGE_RE.match(range_header)`, `rest ← match.group('rest')`, `single ← _RANGE_SINGLE_RE.match(rest.strip())`.
  - Branch/loop conditions: `not range_header or not range_header.strip()`, `match is None`, `',' in rest`, `single is None`, `start_raw == '' and end_raw == ''`, `size == 0`, `start_raw == ''`, `suffix == 0`, `end_raw != ''`, `start > end or start >= size`, `end >= size`.
- **Returns:** `(data, headers)`, `(sliced, headers)`.
  - State changes / write-like calls: `headers['Content-Length'] ← str(len(sliced))`, `headers['Content-Range'] ← f'bytes {start}-{end}/{size}'`.
  - Error paths: Raises `RangeNotSatisfiableError(size)`.

### _get_env · L364–369

`def _get_env(*names: str) -> str`

- **Inputs:** `*names`.
- **Does:** Invokes `os.environ.get(name, '').strip`.
  - Direct call sites: `os.environ.get(name, '').strip`.
  - Setup/computed values: `value ← os.environ.get(name, '').strip()`.
  - Branch/loop conditions: `value`.
- **Returns:** `value`, `''`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### default_bucket_id · L372–379

`def default_bucket_id() -> str`

- **Inputs:** No explicit caller-supplied arguments; consults `_get_env`, `RuntimeError`.
- **Does:** Resolve the private PDF bucket ID, or raise `RuntimeError` if unset.
  - Direct call sites: `_get_env`, `RuntimeError`.
  - Setup/computed values: `bucket ← _get_env(APPWRITE_BUCKET_ENV, 'appwrite_file_key')`.
  - Branch/loop conditions: `not bucket`.
- **Returns:** `bucket`.
  - Error paths: Raises `RuntimeError(f'{APPWRITE_BUCKET_ENV} is required but is not set.')`.

### storage_config · L382–412

`def storage_config() -> dict[str, str]`

- **Inputs:** No explicit caller-supplied arguments; consults `_get_env`, `RuntimeError`, `', '.join`.
- **Does:** Resolve endpoint/project/key/bucket or raise `RuntimeError`.
  - Direct call sites: `_get_env`, `RuntimeError`, `', '.join`.
  - Setup/computed values: `endpoint ← _get_env(APPWRITE_ENDPOINT_ENV, 'appwrite_site_endpoint', 'APPWRITE_ENDPOINT')`, `project_id ← _get_env(APPWRITE_PROJECT_ID_ENV, 'appwrite_project_id')`, `api_key ← _get_env(APPWRITE_API_KEY_ENV, 'appwrite', 'APPWRITE_API_KEY')`, `bucket ← _get_env(APPWRITE_BUCKET_ENV, 'appwrite_file_key')`, `missing ← [label for label, value in ((APPWRITE_ENDPOINT_ENV, endpoint), (APPWRITE_PROJECT_ID_ENV, project_id), (APPWRITE_API_KEY_ENV, api_…`.
  - Branch/loop conditions: `missing`.
- **Returns:** `{'endpoint': endpoint, 'project_id': project_id, 'api_key': api_key, 'bucket_id': bucket}`.
  - Error paths: Raises `RuntimeError('Appwrite Storage configuration missing: ' + ', '.join(missing))`.

### AppwriteStorageAdapter.__init__ · L429–450

`def AppwriteStorageAdapter.__init__(self, *, endpoint: str, project_id: str, api_key: str, bucket_id: str | None=None) -> None`

- **Inputs:** `endpoint`, `project_id`, `api_key`, `bucket_id`.
- **Does:** Invokes `default_bucket_id`, `Client().set_endpoint(endpoint).set_project(project_id).set_key`, `Client().set_endpoint(endpoint).set_project`, `Client().set_endpoint`.
  - Direct call sites: `default_bucket_id`, `Client().set_endpoint(endpoint).set_project(project_id).set_key`, `Client().set_endpoint(endpoint).set_project`, `Client().set_endpoint`, `Client`, `Storage`.
  - Setup/computed values: `self.endpoint ← endpoint`, `self.project_id ← project_id`, `self._api_key ← api_key`, `self.bucket_id ← bucket_id or default_bucket_id()`, `client ← Client().set_endpoint(endpoint).set_project(project_id).set_key(api_key)`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self.endpoint ← endpoint`, `self.project_id ← project_id`, `self._api_key ← api_key`, `self.bucket_id ← bucket_id or default_bucket_id()`, `self.storage ← Storage(client)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### AppwriteStorageAdapter._metadata_to_info · L455–480

`def AppwriteStorageAdapter._metadata_to_info(metadata: dict[str, Any], *, bucket_id: str, file_id: str) -> StorageFileInfo`

- **Inputs:** `metadata`, `bucket_id`, `file_id`.
- **Does:** Invokes `StorageFileInfo`.
  - Dispatch/decoration: `staticmethod`.
  - Direct call sites: `StorageFileInfo`.
  - Setup/computed values: `size ← int(metadata.get('sizeOriginal', metadata.get('size_original', 0)) or 0)`, `mime ← str(metadata.get('mimeType', metadata.get('mime_type', PDF_MIME_TYPE)) or PDF_MIME_TYPE)`, `chunks_total ← int(metadata.get('chunksTotal', metadata.get('chunks_total', 0)) or 0)`, `chunks_uploaded ← int(metadata.get('chunksUploaded', metadata.get('chunks_uploaded', 0)) or 0)`, `chunks_total ← 1`.
  - Branch/loop conditions: `chunks_total == 0 and size > 0`.
- **Returns:** `StorageFileInfo(file_id=str(metadata.get('$id', metadata.get('id', file_id))), bucket_id=str(metadata.get('bucketId', metadata.get('bucket_id', bucket_id))), size=size, mime_type=mime, chunks_uploaded=chunks_u…`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### AppwriteStorageAdapter._wrap · L482–502

`def AppwriteStorageAdapter._wrap(self, bucket_id: str, file_id: str, action: Any) -> Any`

- **Inputs:** `bucket_id`, `file_id`, `action`.
- **Does:** Invokes `action`, `str(exc.type or '').lower`, `str(exc.message).lower`, `StorageNotFoundError`.
  - Direct call sites: `action`, `str(exc.type or '').lower`, `str(exc.message).lower`, `StorageNotFoundError`, `StorageConflictError`, `StorageUnavailableError`.
  - Setup/computed values: `code ← int(exc.code or 0)`, `exc_type ← str(exc.type or '').lower()`.
  - Branch/loop conditions: `code == 404 or 'not_found' in exc_type or 'not found' in str(exc.message).lower()`, `code == 409 or 'conflict' in exc_type or 'already exists' in str(exc.message).lower()`.
- **Returns:** `action()`.
  - Error paths: Raises `StorageNotFoundError(bucket_id, file_id)`, `StorageConflictError(f'storage file already exists: bucket={bucket_id!r} file={file_id!r}')`, `StorageUnavailableError(f'storage operation failed ({code}): {exc.message}')`, `re-raises current exception`, `StorageUnavailableError(f'storage operation failed: {exc}')`. Handles `AppwriteException`, `StorageError`, `Exception`.

### AppwriteStorageAdapter.create_storage_file · L506–544

`def AppwriteStorageAdapter.create_storage_file(self, *, bucket_id: str, file_id: str, data: bytes, mime_type: str, owner_appwrite_user_id: str | None=None, file_name: str | None=None) -> StorageFileInfo`

- **Inputs:** `bucket_id`, `file_id`, `data`, `mime_type`, `owner_appwrite_user_id`, `file_name`; instance/class dependencies read: `self._wrap`, `self._metadata_to_info`.
- **Does:** Upload with a pre-reserved file ID and owner-only access.
  - Direct call sites: `ValueError`, `owner_file_permissions`, `InputFile.from_bytes`, `self._wrap`, `self._metadata_to_info`.
  - Setup/computed values: `permissions ← owner_file_permissions(owner_appwrite_user_id) if owner_appwrite_user_id is not None else None`, `filename ← file_name or f'{file_id}{PDF_EXTENSION}'`, `input_file ← InputFile.from_bytes(data, filename, mime_type)`, `metadata ← self._wrap(bucket_id, file_id, _create)`.
  - Branch/loop conditions: `not data`, `owner_appwrite_user_id is not None`.
- **Returns:** `self._metadata_to_info(metadata, bucket_id=bucket_id, file_id=file_id)`.
  - Error paths: Raises `ValueError('data must not be empty')`.

### AppwriteStorageAdapter.create_storage_file._create · L538–541

`def AppwriteStorageAdapter.create_storage_file._create() -> dict[str, Any]`

- **Inputs:** No explicit caller-supplied arguments; instance/class dependencies read: `self.storage`.
- **Does:** Invokes `self.storage.create_file`.
  - Direct call sites: `self.storage.create_file`.
- **Returns:** `self.storage.create_file(bucket_id, file_id, input_file, permissions)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### AppwriteStorageAdapter.inspect_storage_file · L546–551

`def AppwriteStorageAdapter.inspect_storage_file(self, *, bucket_id: str, file_id: str) -> StorageFileInfo`

- **Inputs:** `bucket_id`, `file_id`; instance/class dependencies read: `self._wrap`, `self._metadata_to_info`.
- **Does:** Return size/fingerprint/chunk completion for reconciliation.
  - Direct call sites: `self._wrap`, `self._metadata_to_info`.
  - Setup/computed values: `metadata ← self._wrap(bucket_id, file_id, lambda: self.storage.get_file(bucket_id, file_id))`.
- **Returns:** `self._metadata_to_info(metadata, bucket_id=bucket_id, file_id=file_id)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### AppwriteStorageAdapter.open_storage_range · L553–573

`def AppwriteStorageAdapter.open_storage_range(self, *, bucket_id: str, file_id: str, range_header: str | None) -> tuple[bytes, dict[str, str]]`

- **Inputs:** `bucket_id`, `file_id`, `range_header`; instance/class dependencies read: `self._wrap`.
- **Does:** Return (chunk bytes, response headers) for inline PDF serving.
  - Direct call sites: `self._wrap`, `bytes`, `StorageUnavailableError`, `type`, `raw.encode`, `apply_range`.
  - Setup/computed values: `raw ← self._wrap(bucket_id, file_id, lambda: self.storage.get_file_download(bucket_id, file_id))`, `raw ← bytes(raw)`, `data ← raw.encode() if isinstance(raw, str) else raw`.
  - Branch/loop conditions: `isinstance(raw, (bytearray, memoryview))`, `not isinstance(raw, (bytes, str))`, `isinstance(raw, str)`.
- **Returns:** `apply_range(data, range_header)`.
  - Error paths: Raises `StorageUnavailableError(f'unexpected storage download type: {type(raw).__name__}')`.

### AppwriteStorageAdapter.delete_storage_file · L575–581

`def AppwriteStorageAdapter.delete_storage_file(self, *, bucket_id: str, file_id: str) -> None`

- **Inputs:** `bucket_id`, `file_id`; instance/class dependencies read: `self._wrap`.
- **Does:** Idempotent delete: already-missing files count as deleted.
  - Direct call sites: `self._wrap`.
- **Returns:** `None`.
  - Error paths: Handles `StorageNotFoundError`.

### InMemoryStorageAdapter.__init__ · L605–613

`def InMemoryStorageAdapter.__init__(self, *, default_complete: bool=True) -> None`

- **Inputs:** `default_complete`.
- **Does:** Computes `self._files ← {}`, `self.calls ← []`.
  - Setup/computed values: `self._files ← {}`, `self.calls ← []`, `self.fail_next_create ← None`, `self.fail_next_inspect ← None`, `self.fail_next_download ← None`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self._files ← {}`, `self.calls ← []`, `self.fail_next_create ← None`, `self.fail_next_inspect ← None`, `self.fail_next_download ← None`, `self.fail_next_delete ← None`, `self.incomplete_next_create ← False`, `self.default_complete ← default_complete`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### InMemoryStorageAdapter.seed_file · L617–637

`def InMemoryStorageAdapter.seed_file(self, *, bucket_id: str, file_id: str, data: bytes, mime_type: str=PDF_MIME_TYPE, permissions: list[str] | None=None, complete: bool=True) -> StorageFileInfo`

- **Inputs:** `bucket_id`, `file_id`, `data`, `mime_type`, `permissions`, `complete`; instance/class dependencies read: `self._files`, `self._info`.
- **Does:** Invokes `bytes`, `self._info`.
  - Direct call sites: `bytes`, `self._info`.
  - Setup/computed values: `chunks_total ← 1`, `chunks_uploaded ← 1 if complete else 0`, `self._files[bucket_id, file_id] ← {'data': bytes(data), 'mime_type': mime_type, 'permissions': list(permissions) if permissions else [], 'file_name': f'{file_id}{P…`.
  - Branch/loop conditions: `complete`, `permissions`.
- **Returns:** `self._info(bucket_id, file_id)`.
  - State changes / write-like calls: `self._files[bucket_id, file_id] ← {'data': bytes(data), 'mime_type': mime_type, 'permissions': list(permissions) if permissions else [], 'file_name': f'{file_id}{PDF_EXTENSION}',…`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### InMemoryStorageAdapter.mark_complete · L639–644

`def InMemoryStorageAdapter.mark_complete(self, *, bucket_id: str, file_id: str) -> StorageFileInfo`

- **Inputs:** `bucket_id`, `file_id`; instance/class dependencies read: `self._files`, `self._info`.
- **Does:** Invokes `StorageNotFoundError`, `self._info`.
  - Direct call sites: `StorageNotFoundError`, `self._info`.
  - Setup/computed values: `entry ← self._files.get((bucket_id, file_id))`, `entry['chunks_uploaded'] ← entry['chunks_total']`.
  - Branch/loop conditions: `entry is None`.
- **Returns:** `self._info(bucket_id, file_id)`.
  - State changes / write-like calls: `entry['chunks_uploaded'] ← entry['chunks_total']`.
  - Error paths: Raises `StorageNotFoundError(bucket_id, file_id)`.

### InMemoryStorageAdapter.permissions_for · L646–650

`def InMemoryStorageAdapter.permissions_for(self, *, bucket_id: str, file_id: str) -> list[str]`

- **Inputs:** `bucket_id`, `file_id`; instance/class dependencies read: `self._files`.
- **Does:** Invokes `StorageNotFoundError`.
  - Direct call sites: `StorageNotFoundError`.
  - Setup/computed values: `entry ← self._files.get((bucket_id, file_id))`.
  - Branch/loop conditions: `entry is None`.
- **Returns:** `list(entry['permissions'])`.
  - Error paths: Raises `StorageNotFoundError(bucket_id, file_id)`.

### InMemoryStorageAdapter.stored_bytes · L652–656

`def InMemoryStorageAdapter.stored_bytes(self, *, bucket_id: str, file_id: str) -> bytes`

- **Inputs:** `bucket_id`, `file_id`; instance/class dependencies read: `self._files`.
- **Does:** Invokes `StorageNotFoundError`, `bytes`.
  - Direct call sites: `StorageNotFoundError`, `bytes`.
  - Setup/computed values: `entry ← self._files.get((bucket_id, file_id))`.
  - Branch/loop conditions: `entry is None`.
- **Returns:** `bytes(entry['data'])`.
  - Error paths: Raises `StorageNotFoundError(bucket_id, file_id)`.

### InMemoryStorageAdapter.has_file · L658–659

`def InMemoryStorageAdapter.has_file(self, *, bucket_id: str, file_id: str) -> bool`

- **Inputs:** `bucket_id`, `file_id`; instance/class dependencies read: `self._files`.
- **Does:** Exposes `(bucket_id, file_id) in self._files`.
- **Returns:** `(bucket_id, file_id) in self._files`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### InMemoryStorageAdapter._info · L663–676

`def InMemoryStorageAdapter._info(self, bucket_id: str, file_id: str) -> StorageFileInfo`

- **Inputs:** `bucket_id`, `file_id`; instance/class dependencies read: `self._files`.
- **Does:** Invokes `StorageFileInfo`.
  - Direct call sites: `StorageFileInfo`.
  - Setup/computed values: `entry ← self._files[bucket_id, file_id]`, `size ← len(entry['data'])`, `total ← int(entry['chunks_total'])`, `uploaded ← int(entry['chunks_uploaded'])`.
- **Returns:** `StorageFileInfo(file_id=file_id, bucket_id=bucket_id, size=size, mime_type=str(entry['mime_type']), chunks_uploaded=uploaded, chunks_total=total, completed=size > 0 and total > 0 and (uploaded >= total))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### InMemoryStorageAdapter.create_storage_file · L680–727

`def InMemoryStorageAdapter.create_storage_file(self, *, bucket_id: str, file_id: str, data: bytes, mime_type: str, owner_appwrite_user_id: str | None=None, file_name: str | None=None) -> StorageFileInfo`

- **Inputs:** `bucket_id`, `file_id`, `data`, `mime_type`, `owner_appwrite_user_id`, `file_name`; instance/class dependencies read: `self.calls`, `self.fail_next_create`, `self._files`, `self.default_complete`, `self.incomplete_next_create`, `self._info`.
- **Does:** Invokes `StorageConflictError`, `ValueError`, `owner_file_permissions`, `bytes`.
  - Direct call sites: `StorageConflictError`, `ValueError`, `owner_file_permissions`, `bytes`, `self._info`.
  - Setup/computed values: `(exc, self.fail_next_create) ← (self.fail_next_create, None)`, `complete ← self.default_complete and (not self.incomplete_next_create)`, `self.incomplete_next_create ← False`, `permissions ← owner_file_permissions(owner_appwrite_user_id) if owner_appwrite_user_id is not None else []`, `self._files[bucket_id, file_id] ← {'data': bytes(data), 'mime_type': mime_type, 'permissions': permissions, 'file_name': file_name or f'{file_id}{PDF_EXTENSION}', …`.
  - Branch/loop conditions: `self.fail_next_create is not None`, `(bucket_id, file_id) in self._files`, `not data`, `owner_appwrite_user_id is not None`, `complete`.
- **Returns:** `self._info(bucket_id, file_id)`.
  - State changes / write-like calls: `self.incomplete_next_create ← False`, `self._files[bucket_id, file_id] ← {'data': bytes(data), 'mime_type': mime_type, 'permissions': permissions, 'file_name': file_name or f'{file_id}{PDF_EXTENSION}', 'chunks_total':…`, `self.calls.append`.
  - Error paths: Raises `exc`, `StorageConflictError(f'storage file already exists: bucket={bucket_id!r} file={file_id!r}')`, `ValueError('data must not be empty')`.

### InMemoryStorageAdapter.inspect_storage_file · L729–736

`def InMemoryStorageAdapter.inspect_storage_file(self, *, bucket_id: str, file_id: str) -> StorageFileInfo`

- **Inputs:** `bucket_id`, `file_id`; instance/class dependencies read: `self.calls`, `self.fail_next_inspect`, `self._files`, `self._info`.
- **Does:** Invokes `StorageNotFoundError`, `self._info`.
  - Direct call sites: `StorageNotFoundError`, `self._info`.
  - Setup/computed values: `(exc, self.fail_next_inspect) ← (self.fail_next_inspect, None)`.
  - Branch/loop conditions: `self.fail_next_inspect is not None`, `(bucket_id, file_id) not in self._files`.
- **Returns:** `self._info(bucket_id, file_id)`.
  - State changes / write-like calls: `self.calls.append`.
  - Error paths: Raises `exc`, `StorageNotFoundError(bucket_id, file_id)`.

### InMemoryStorageAdapter.open_storage_range · L738–753

`def InMemoryStorageAdapter.open_storage_range(self, *, bucket_id: str, file_id: str, range_header: str | None) -> tuple[bytes, dict[str, str]]`

- **Inputs:** `bucket_id`, `file_id`, `range_header`; instance/class dependencies read: `self.calls`, `self.fail_next_download`, `self._files`.
- **Does:** Invokes `StorageNotFoundError`, `apply_range`, `bytes`.
  - Direct call sites: `StorageNotFoundError`, `apply_range`, `bytes`.
  - Setup/computed values: `(exc, self.fail_next_download) ← (self.fail_next_download, None)`, `entry ← self._files[bucket_id, file_id]`.
  - Branch/loop conditions: `self.fail_next_download is not None`, `(bucket_id, file_id) not in self._files`.
- **Returns:** `apply_range(bytes(entry['data']), range_header, mime_type=str(entry['mime_type']))`.
  - State changes / write-like calls: `self.calls.append`.
  - Error paths: Raises `exc`, `StorageNotFoundError(bucket_id, file_id)`.

### InMemoryStorageAdapter.delete_storage_file · L755–761

`def InMemoryStorageAdapter.delete_storage_file(self, *, bucket_id: str, file_id: str) -> None`

- **Inputs:** `bucket_id`, `file_id`; instance/class dependencies read: `self.calls`, `self.fail_next_delete`, `self._files`.
- **Does:** Invokes `self._files.pop`.
  - Direct call sites: `self._files.pop`.
  - Setup/computed values: `(exc, self.fail_next_delete) ← (self.fail_next_delete, None)`.
  - Branch/loop conditions: `self.fail_next_delete is not None`.
- **Returns:** `None`.
  - State changes / write-like calls: `self.calls.append`, `self._files.pop`.
  - Error paths: Raises `exc`.

### get_storage_adapter · L769–783

`def get_storage_adapter() -> AppwriteStorageAdapter`

- **Inputs:** No explicit caller-supplied arguments; consults `storage_config`, `AppwriteStorageAdapter`.
- **Does:** Resolve the real adapter from server env (never at import time).
  - Direct call sites: `storage_config`, `AppwriteStorageAdapter`.
  - Setup/computed values: `config ← storage_config()`.
- **Returns:** `AppwriteStorageAdapter(endpoint=config['endpoint'], project_id=config['project_id'], api_key=config['api_key'], bucket_id=config['bucket_id'])`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/workers/__init__.py

No explicit named function declarations.

## Backend/app/workers/pdf_worker.py

### _env_int · L121–129

`def _env_int(env: dict[str, str], name: str, default: int) -> int`

- **Inputs:** `env`, `name`, `default`.
- **Does:** Invokes `env.get(name, '').strip`, `log.warning`.
  - Direct call sites: `env.get(name, '').strip`, `log.warning`.
  - Setup/computed values: `raw ← env.get(name, '').strip()`.
  - Branch/loop conditions: `not raw`.
- **Returns:** `default`, `int(raw)`.
  - Error paths: Handles `ValueError`.

### _default_worker_id · L132–133

`def _default_worker_id() -> str`

- **Inputs:** No explicit caller-supplied arguments; consults `socket.gethostname`, `os.getpid`, `uuid.uuid4`.
- **Does:** Invokes `socket.gethostname`, `os.getpid`, `uuid.uuid4`.
  - Direct call sites: `socket.gethostname`, `os.getpid`, `uuid.uuid4`.
- **Returns:** `f'worker-{socket.gethostname()}-{os.getpid()}-{uuid.uuid4().hex[:6]}'`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### WorkerConfig.__post_init__ · L153–158

`def WorkerConfig.__post_init__(self) -> None`

- **Inputs:** No explicit caller-supplied arguments; instance/class dependencies read: `self.max_file_bytes`, `self.max_pages`, `self.concurrency`, `self.poll_interval_seconds`, `self.lease_seconds`.
- **Does:** Invokes `ValueError`.
  - Direct call sites: `ValueError`.
  - Setup/computed values: `self.concurrency ← max(1, self.concurrency)`, `self.poll_interval_seconds ← max(0, self.poll_interval_seconds)`, `self.lease_seconds ← max(5, self.lease_seconds)`.
  - Branch/loop conditions: `self.max_file_bytes < DEFAULT_MAX_PDF_BYTES or self.max_pages < DEFAULT_MAX_PDF_PAGES`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - State changes / write-like calls: `self.concurrency ← max(1, self.concurrency)`, `self.poll_interval_seconds ← max(0, self.poll_interval_seconds)`, `self.lease_seconds ← max(5, self.lease_seconds)`.
  - Error paths: Raises `ValueError("Worker PDF limits must cover the API's 25 MiB / 200-page budget.")`.

### WorkerConfig.from_env · L161–181

`def WorkerConfig.from_env(cls, env: dict[str, str] | None=None, **overrides: Any) -> 'WorkerConfig'`

- **Inputs:** `env`, `**overrides`.
- **Does:** Invokes `source.get('DOCUMIND_WORKER_ID', '').strip`, `_default_worker_id`, `_env_int`, `values.update`.
  - Dispatch/decoration: `classmethod`.
  - Direct call sites: `source.get('DOCUMIND_WORKER_ID', '').strip`, `_default_worker_id`, `_env_int`, `values.update`, `cls`.
  - Setup/computed values: `source ← env if env is not None else os.environ`, `values ← dict(worker_id=source.get('DOCUMIND_WORKER_ID', '').strip() or _default_worker_id(), poll_interval_seconds=_env_int(source, 'DOCU…`.
  - Branch/loop conditions: `env is not None`.
- **Returns:** `cls(**values)`.
  - State changes / write-like calls: `values.update`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### WorkerConfig.processor_config · L183–192

`def WorkerConfig.processor_config(self) -> ProcessorConfig`

- **Inputs:** No explicit caller-supplied arguments; instance/class dependencies read: `self.worker_id`, `self.lease_seconds`, `self.max_file_bytes`, `self.max_pages`, `self.job_timeout_seconds`, `self.backoff_base_seconds`, `self.backoff_cap_seconds`.
- **Does:** Invokes `ProcessorConfig`.
  - Direct call sites: `ProcessorConfig`.
- **Returns:** `ProcessorConfig(worker_id=self.worker_id, lease_seconds=self.lease_seconds, max_file_bytes=self.max_file_bytes, max_pages=self.max_pages, job_timeout_seconds=self.job_timeout_seconds, backoff_base_seconds=self…`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### build_storage_adapter · L195–207

`def build_storage_adapter() -> StoragePort`

- **Inputs:** No explicit caller-supplied arguments; consults `RuntimeError`, `get_storage_adapter`.
- **Does:** Lazily load the configured Appwrite storage adapter.
  - Direct call sites: `RuntimeError`, `get_storage_adapter`.
- **Returns:** `get_storage_adapter()`.
  - Error paths: Raises `RuntimeError('A3 storage adapter (app.services.storage) is not available; the worker cannot process uploads until it lands (see docs/v2-contracts.md section 6).')`. Handles `ImportError`.

### build_default_dependencies · L210–232

`def build_default_dependencies(config: WorkerConfig) -> tuple[JobQueueStore, StoragePort, EmbedderPort, IndexPort]`

- **Inputs:** `config`.
- **Does:** Production wiring: PG queue, private storage, embeddings, Chroma.
  - Direct call sites: `EmbeddingConfig.from_env`, `(os.environ.get('JINA_API_KEY') or '').strip`, `RuntimeError`, `JobQueueStore`, `make_worker_session_factory`, `build_storage_adapter`, `log.warning`, `EmbeddingService`, `IndexService`.
  - Setup/computed values: `embedding_config ← EmbeddingConfig.from_env()`, `store ← JobQueueStore(make_worker_session_factory())`, `storage ← build_storage_adapter()`, `embedder ← EmbeddingService(embedding_config)`, `index_service ← IndexService()`.
  - Branch/loop conditions: `embedding_config.provider == PROVIDER_JINA and (not (os.environ.get('JINA_API_KEY') or '').strip())`, `embedding_config.allow_mock`.
- **Returns:** `(store, storage, embedder, index_service)`.
  - Error paths: Raises `RuntimeError('JINA_API_KEY is required when DOCUMIND_EMBEDDING_PROVIDER=jina')`.

### run_worker_once · L235–289

`def run_worker_once(config: WorkerConfig, *, queue: QueuePort, storage: StoragePort, embedder: EmbedderPort | None=None, index_service: IndexPort | None=None, reconciler: Reconciler | None=None, processor: DocumentProcessor | None=None) -> tuple[ReconcileReport, list[ProcessOutcome]]`

- **Inputs:** `config`, `queue`, `storage`, `embedder`, `index_service`, `reconciler`, `processor`; obtains context from `ThreadPoolExecutor(max_workers=config.concurrency, thread_name_prefix='pdf-job')`.
- **Does:** One loop iteration: reconcile, claim one batch, process it.
  - Direct call sites: `Reconciler`, `reconciler.run_once`, `queue.claim_next_jobs`, `DocumentProcessor`, `config.processor_config`, `processor.process`, `ThreadPoolExecutor`, `pool.submit`, `as_completed`, `future.result`, `log.exception`.
  - Setup/computed values: `reconciler ← Reconciler(queue, storage=storage, index_service=index_service, awaiting_upload_ttl_seconds=config.awaiting_upload_ttl_seconds, s…`, `report ← reconciler.run_once()`, `claims ← queue.claim_next_jobs(worker_id=config.worker_id, limit=config.concurrency, lease_seconds=config.lease_seconds)`, `processor ← DocumentProcessor(queue=queue, storage=storage, embedder=embedder, index_service=index_service, config=config.processor_config())`, `outcomes ← []`.
  - Branch/loop conditions: `reconciler is None`, `not claims`, `processor is None`, `config.concurrency <= 1 or len(claims) <= 1`.
- **Returns:** `(report, [])`, `(report, outcomes)`.
  - State changes / write-like calls: `outcomes.append`.
  - Error paths: Handles `Exception`.

### run_worker · L292–353

`def run_worker(config: WorkerConfig, *, queue: QueuePort, storage: StoragePort, embedder: EmbedderPort | None=None, index_service: IndexPort | None=None, stop_event: threading.Event | None=None) -> None`

- **Inputs:** `config`, `queue`, `storage`, `embedder`, `index_service`, `stop_event`.
- **Does:** Poll loop.  `SIGTERM`/`SIGINT` stop after in-flight jobs.
  - Direct call sites: `threading.Event`, `Reconciler`, `DocumentProcessor`, `config.processor_config`, `log.info`, `stop.is_set`, `run_worker_once`, `log.exception`, `ReconcileReport`, `stop.wait`.
  - Setup/computed values: `stop ← stop_event or threading.Event()`, `reconciler ← Reconciler(queue, storage=storage, index_service=index_service, awaiting_upload_ttl_seconds=config.awaiting_upload_ttl_seconds, s…`, `processor ← DocumentProcessor(queue=queue, storage=storage, embedder=embedder, index_service=index_service, config=config.processor_config())`, `(report, outcomes) ← run_worker_once(config, queue=queue, storage=storage, embedder=embedder, index_service=index_service, reconciler=reconciler, proc…`, `(report, outcomes) ← (ReconcileReport(), [])`.
  - Branch/loop conditions: `not stop.is_set()`, `report.actions`, `not outcomes and (not stop.is_set())`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: Handles `Exception`.

### main · L356–401

`def main(argv: Sequence[str] | None=None) -> int`

- **Inputs:** `argv`.
- **Does:** Invokes `argparse.ArgumentParser`, `parser.add_argument`, `parser.parse_args`, `logging.basicConfig`.
  - Direct call sites: `argparse.ArgumentParser`, `parser.add_argument`, `parser.parse_args`, `logging.basicConfig`, `load_application_env`, `WorkerConfig.from_env`, `build_default_dependencies`, `run_worker_once`, `print`, `threading.Event`, `signal.signal`, `run_worker`.
  - Setup/computed values: `parser ← argparse.ArgumentParser(prog='pdf_worker', description='DocuMind PDF job worker')`, `args ← parser.parse_args(argv)`, `config ← WorkerConfig.from_env(worker_id=args.worker_id, poll_interval_seconds=args.poll_interval, concurrency=args.concurrency, lease_sec…`, `(store, storage, embedder, index_service) ← build_default_dependencies(config)`, `(report, outcomes) ← run_worker_once(config, queue=store, storage=storage, embedder=embedder, index_service=index_service)`.
  - Branch/loop conditions: `args.once`.
- **Returns:** `0`.
  - Error paths: Handles `(ValueError, OSError)`.

### main._request_stop · L391–393

`def main._request_stop(signum: int, _frame: Any) -> None`

- **Inputs:** `signum`, `_frame`.
- **Does:** Invokes `log.info`.
  - Direct call sites: `log.info`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - State changes / write-like calls: `stop.set`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/app/workers/processor.py

### _kind_str · L74–75

`def _kind_str(kind: Any) -> str`

- **Inputs:** `kind`.
- **Does:** Invokes `getattr`.
  - Direct call sites: `getattr`.
- **Returns:** `str(getattr(kind, 'value', kind))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### ProcessorConfig.heartbeat_interval_seconds · L92–93

`def ProcessorConfig.heartbeat_interval_seconds(self) -> int`

- **Inputs:** No explicit caller-supplied arguments; instance/class dependencies read: `self.lease_seconds`.
- **Does:** Exposes `max(1, min(30, self.lease_seconds // 3))`.
  - Dispatch/decoration: `property`.
- **Returns:** `max(1, min(30, self.lease_seconds // 3))`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _Heartbeat.__init__ · L107–125

`def _Heartbeat.__init__(self, queue: QueuePort, *, job_id: UUID, lease_token: int, worker_id: str, lease_seconds: int, interval_seconds: int) -> None`

- **Inputs:** `queue`, `job_id`, `lease_token`, `worker_id`, `lease_seconds`, `interval_seconds`.
- **Does:** Invokes `threading.Event`.
  - Direct call sites: `threading.Event`.
  - Setup/computed values: `self._queue ← queue`, `self._job_id ← job_id`, `self._token ← lease_token`, `self._worker_id ← worker_id`, `self._lease_seconds ← lease_seconds`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self._queue ← queue`, `self._job_id ← job_id`, `self._token ← lease_token`, `self._worker_id ← worker_id`, `self._lease_seconds ← lease_seconds`, `self._interval ← interval_seconds`, `self.lost ← threading.Event()`, `self._stop ← threading.Event()`, `self._thread ← None`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _Heartbeat.start · L127–129

`def _Heartbeat.start(self) -> None`

- **Inputs:** No explicit caller-supplied arguments; instance/class dependencies read: `self._run`, `self._thread`.
- **Does:** Invokes `threading.Thread`, `self._thread.start`.
  - Direct call sites: `threading.Thread`, `self._thread.start`.
  - Setup/computed values: `self._thread ← threading.Thread(target=self._run, name='lease-heartbeat', daemon=True)`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - State changes / write-like calls: `self._thread ← threading.Thread(target=self._run, name='lease-heartbeat', daemon=True)`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _Heartbeat.stop · L131–134

`def _Heartbeat.stop(self) -> None`

- **Inputs:** No explicit caller-supplied arguments; instance/class dependencies read: `self._stop`, `self._thread`.
- **Does:** Invokes `self._thread.join`.
  - Direct call sites: `self._thread.join`.
  - Branch/loop conditions: `self._thread is not None`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - State changes / write-like calls: `self._stop.set`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _Heartbeat._run · L136–150

`def _Heartbeat._run(self) -> None`

- **Inputs:** No explicit caller-supplied arguments; instance/class dependencies read: `self._stop`, `self._interval`, `self._queue`, `self._job_id`, `self._token`, `self._worker_id`, `self._lease_seconds`, `self.lost`.
- **Does:** Invokes `self._stop.wait`, `self._queue.renew_job_lease`, `log.warning`, `safe_message`.
  - Direct call sites: `self._stop.wait`, `self._queue.renew_job_lease`, `log.warning`, `safe_message`.
  - Setup/computed values: `renewed ← self._queue.renew_job_lease(job_id=self._job_id, lease_token=self._token, worker_id=self._worker_id, lease_seconds=self._lease_se…`.
  - Branch/loop conditions: `not self._stop.wait(self._interval)`, `not renewed`.
- **Returns:** `None`.
  - State changes / write-like calls: `self.lost.set`.
  - Error paths: Handles `Exception`.

### DocumentProcessor.__init__ · L156–173

`def DocumentProcessor.__init__(self, *, queue: QueuePort, storage: StoragePort, embedder: EmbedderPort | None=None, index_service: IndexPort | None=None, extractor: PdfExtractionService | None=None, config: ProcessorConfig) -> None`

- **Inputs:** `queue`, `storage`, `embedder`, `index_service`, `extractor`, `config`.
- **Does:** Invokes `PdfExtractionService`.
  - Direct call sites: `PdfExtractionService`.
  - Setup/computed values: `self.queue ← queue`, `self.storage ← storage`, `self.embedder ← embedder`, `self.index_service ← index_service`, `self.extractor ← extractor or PdfExtractionService(max_pages=config.max_pages, max_file_bytes=config.max_file_bytes)`.
- **Returns:** Constructor returns None; initializes instance fields.
  - State changes / write-like calls: `self.queue ← queue`, `self.storage ← storage`, `self.embedder ← embedder`, `self.index_service ← index_service`, `self.extractor ← extractor or PdfExtractionService(max_pages=config.max_pages, max_file_bytes=config.max_file_bytes)`, `self.config ← config`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### DocumentProcessor.process · L176–200

`def DocumentProcessor.process(self, claim: JobClaim) -> ProcessOutcome`

- **Inputs:** `claim`; instance/class dependencies read: `self.queue`, `self._process_delete`, `self._process_document`, `self._fail`.
- **Does:** Invokes `_kind_str`, `self.queue.load_job_context`, `ProcessOutcome`, `self._process_delete`.
  - Direct call sites: `_kind_str`, `self.queue.load_job_context`, `ProcessOutcome`, `self._process_delete`, `self._process_document`, `self._fail`, `log.exception`, `safe_message`.
  - Setup/computed values: `kind ← _kind_str(claim.kind)`, `context ← None`, `context ← self.queue.load_job_context(claim.job_id)`.
  - Branch/loop conditions: `context is None or context.status != 'running' or context.lease_token != claim.lease_token`, `kind == KIND_DELETE`.
- **Returns:** `ProcessOutcome(claim.job_id, kind, OUTCOME_STALE, 'claim no longer current')`, `self._process_delete(claim, context)`, `self._process_document(claim, context)`, `self._fail(claim, exc.code, exc.message, exc.retryable, context=None)`, `self._fail(claim, ERROR_EMBEDDING_PROVIDER, exc.message, True, context=None)`, `self._fail(claim, ERROR_INDEX_WRITE, exc.message, True, context=None)`, `self._fail(claim, exc.code, exc.message, False, context=None)`, `self._fail(claim, ERROR_UNEXPECTED, safe_message(exc), True, context=None)`.
  - Error paths: Handles `JobError`, `EmbeddingProviderError`, `IndexWriteError`, `PdfError`, `Exception`.

### DocumentProcessor._process_document · L203–273

`def DocumentProcessor._process_document(self, claim: JobClaim, context: Any) -> ProcessOutcome`

- **Inputs:** `claim`, `context`; instance/class dependencies read: `self._start_heartbeat`, `self._timed_out`, `self._fail`, `self._still_live`, `self._cancel`, `self._download_pdf`, `self._lease_lost`, `self.extractor`, `self._progress`, `self._embed`, `self.index_service`, `self.queue`, `self.config`.
- **Does:** Pull private PDF bytes, extract, embed and index outside the publication transaction. Remove the temporary PDF, maintain heartbeat, and complete under a live lease.
  - Direct call sites: `time.monotonic`, `self._start_heartbeat`, `self._timed_out`, `self._fail`, `self._still_live`, `self._cancel`, `self._download_pdf`, `heartbeat.lost.is_set`, `self._lease_lost`, `self.extractor.extract_pdf_chunks`, `pdf_path.unlink`, `self._progress`, `self._embed`, `JobError`, `self.index_service.publish_index_version`, `self.queue.complete_job`. (Additional calls in source.)
  - Setup/computed values: `started ← time.monotonic()`, `heartbeat ← self._start_heartbeat(claim)`, `pdf_path ← self._download_pdf(context)`, `chunks ← self.extractor.extract_pdf_chunks(pdf_path, file_name=context.storage_file_name or context.file_id or 'document.pdf', document_id…`, `embeddings ← self._embed(claim, heartbeat, chunks)`.
  - Branch/loop conditions: `self._timed_out(started, claim)`, `self._still_live(context.target_document_id) is False`, `heartbeat.lost.is_set()`, `not self._progress(claim, stage='chunking', current=0, total=len(chunks))`, `isinstance(embeddings, ProcessOutcome)`, `not self._progress(claim, stage='embedding', current=len(chunks), total=len(chunks))`, `self.index_service is None`, `not self._progress(claim, stage='indexing', current=0, total=len(chunks))`, `written != len(chunks)`, `not self._progress(claim, stage='indexing', current=written, total=len(chunks))`, `not self._progress(claim, stage='publishing', current=written, total=len(chunks))`, `not published`.
- **Returns:** `self._fail(claim, ERROR_JOB_TIMEOUT, 'job exceeded its time budget', True, context)`, `self._cancel(claim, 'document was deleted during processing')`, `self._lease_lost(claim, heartbeat)`, `embeddings`.
  - State changes / write-like calls: `pdf_path.unlink`.
  - Error paths: Raises `JobError(ERROR_UNEXPECTED, 'index service is not configured')`, `JobError(ERROR_INDEX_WRITE, f'index wrote {written} of {len(chunks)} chunks')`.

### DocumentProcessor._download_pdf · L275–338

`def DocumentProcessor._download_pdf(self, context: Any) -> Path`

- **Inputs:** `context`; instance/class dependencies read: `self.storage`, `self.config`.
- **Does:** Invokes `JobError`, `self.storage.inspect_storage_file`, `safe_message`, `tempfile.NamedTemporaryFile`.
  - Direct call sites: `JobError`, `self.storage.inspect_storage_file`, `safe_message`, `tempfile.NamedTemporaryFile`, `Path`, `hashlib.sha256`, `self.storage.open_storage_range`, `digest.update`, `handle.write`, `handle.flush`, `handle.close`, `path.unlink`, `digest.hexdigest`, `str(expected_sha).lower`.
  - Setup/computed values: `bucket_id ← context.storage_bucket_id`, `file_id ← context.storage_file_id`, `info ← self.storage.inspect_storage_file(bucket_id=bucket_id, file_id=file_id)`, `size ← int(info.size) if info.size is not None else context.expected_size_bytes`, `handle ← tempfile.NamedTemporaryFile(suffix='.pdf', delete=False)`.
  - Branch/loop conditions: `bucket_id is None or file_id is None`, `info.size is not None`, `size is not None and size > self.config.max_file_bytes`, `expected is None or downloaded < expected`, `expected is not None`, `not chunk_bytes`, `expected is not None and downloaded < expected`, `downloaded > self.config.max_file_bytes`, `expected_sha and digest.hexdigest() != str(expected_sha).lower()`.
- **Returns:** `path`.
  - State changes / write-like calls: `digest.update`, `handle.write`, `handle.flush`, `handle.close`, `path.unlink`.
  - Error paths: Raises `JobError(ERROR_STORAGE_UNAVAILABLE, 'job has no storage bucket/file reference')`, `JobError(ERROR_STORAGE_UNAVAILABLE, f'storage inspection failed: {safe_message(exc)}')`, `JobError(ERROR_FILE_TOO_LARGE, f'stored PDF is {size} bytes, exceeding the {self.config.max_file_bytes}-byte limit')`, `JobError(ERROR_STORAGE_UNAVAILABLE, f'storage read failed: {safe_message(exc)}')`, `JobError(ERROR_STORAGE_UNAVAILABLE, f'storage returned a short read ({downloaded} of {expected} bytes)')`, `JobError(ERROR_FILE_TOO_LARGE, f'downloaded PDF exceeds the {self.config.max_file_bytes}-byte limit')`, `re-raises current exception`, `JobError(ERROR_FINGERPRINT_MISMATCH, 'downloaded PDF does not match the expected fingerprint')`. Handles `Exception`, `BaseException`.

### DocumentProcessor._embed · L340–358

`def DocumentProcessor._embed(self, claim: JobClaim, heartbeat: _Heartbeat, chunks: Sequence[Any]) -> list[list[float]] | ProcessOutcome`

- **Inputs:** `claim`, `heartbeat`, `chunks`; instance/class dependencies read: `self.embedder`, `self.config`, `self._lease_lost`, `self._progress`.
- **Does:** Invokes `JobError`, `heartbeat.lost.is_set`, `self._lease_lost`, `self.embedder.embed_texts`.
  - Direct call sites: `JobError`, `heartbeat.lost.is_set`, `self._lease_lost`, `self.embedder.embed_texts`, `embeddings.extend`, `self._progress`.
  - Setup/computed values: `texts ← [chunk.text for chunk in chunks]`, `embeddings ← []`, `batch_size ← max(1, self.config.embed_batch_size)`, `batch ← texts[start:start + batch_size]`, `batch_embeddings ← self.embedder.embed_texts(batch)`.
  - Branch/loop conditions: `self.embedder is None`, `heartbeat.lost.is_set()`, `len(batch_embeddings) != len(batch)`, `not self._progress(claim, stage='embedding', current=len(embeddings), total=len(texts))`.
- **Returns:** `self._lease_lost(claim, heartbeat)`, `embeddings`.
  - State changes / write-like calls: `embeddings.extend`.
  - Error paths: Raises `JobError(ERROR_UNEXPECTED, 'embedding service is not configured')`, `JobError(ERROR_UNEXPECTED, 'embedding provider returned a mismatched count')`.

### DocumentProcessor._process_delete · L361–415

`def DocumentProcessor._process_delete(self, claim: JobClaim, context: Any) -> ProcessOutcome`

- **Inputs:** `claim`, `context`; instance/class dependencies read: `self._start_heartbeat`, `self.index_service`, `self._lease_lost`, `self._progress`, `self.storage`, `self.queue`, `self.config`.
- **Does:** Invokes `self._start_heartbeat`, `heartbeat.lost.is_set`, `self._lease_lost`, `self.index_service.delete_index_version`.
  - Direct call sites: `self._start_heartbeat`, `heartbeat.lost.is_set`, `self._lease_lost`, `self.index_service.delete_index_version`, `self._progress`, `self.storage.delete_storage_file`, `JobError`, `safe_message`, `self.queue.complete_job`, `ProcessOutcome`, `_kind_str`, `heartbeat.stop`.
  - Setup/computed values: `heartbeat ← self._start_heartbeat(claim)`, `snapshot ← context.resource_snapshot or {}`, `seen ← []`, `version ← str(snapshot['active_index_version'])`, `version ← str(context.doc_active_index_version)`.
  - Branch/loop conditions: `str(version) not in seen`, `snapshot.get('active_index_version')`, `version not in seen`, `context.doc_active_index_version is not None`, `context.index_version is not None`, `self.index_service is not None`, `heartbeat.lost.is_set()`, `not self._progress(claim, stage='deleting', current=position, total=total)`, `bucket_id is not None and file_id is not None`, `not self._progress(claim, stage='deleting', current=total, total=total)`, `not published`.
- **Returns:** `self._lease_lost(claim, heartbeat)`, `ProcessOutcome(claim.job_id, _kind_str(claim.kind), OUTCOME_STALE, 'completion fenced out')`, `ProcessOutcome(claim.job_id, _kind_str(claim.kind), OUTCOME_SUCCEEDED)`.
  - State changes / write-like calls: `seen.append`.
  - Error paths: Raises `JobError(ERROR_STORAGE_UNAVAILABLE, f'storage delete failed: {safe_message(exc)}')`. Handles `Exception`.

### DocumentProcessor._start_heartbeat · L418–428

`def DocumentProcessor._start_heartbeat(self, claim: JobClaim) -> _Heartbeat`

- **Inputs:** `claim`; instance/class dependencies read: `self.queue`, `self.config`.
- **Does:** Invokes `_Heartbeat`, `heartbeat.start`.
  - Direct call sites: `_Heartbeat`, `heartbeat.start`.
  - Setup/computed values: `heartbeat ← _Heartbeat(self.queue, job_id=claim.job_id, lease_token=int(claim.lease_token), worker_id=self.config.worker_id, lease_seconds=se…`.
- **Returns:** `heartbeat`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### DocumentProcessor._progress · L430–446

`def DocumentProcessor._progress(self, claim: JobClaim, *, stage: str, current: int | None, total: int | None) -> bool`

- **Inputs:** `claim`, `stage`, `current`, `total`; instance/class dependencies read: `self.queue`, `self.config`.
- **Does:** Invokes `self.queue.update_progress`, `log.warning`, `safe_message`.
  - Direct call sites: `self.queue.update_progress`, `log.warning`, `safe_message`.
- **Returns:** `bool(self.queue.update_progress(job_id=claim.job_id, lease_token=int(claim.lease_token), worker_id=self.config.worker_id, stage=stage, progress_current=current, progress_total=total))`, `False`.
  - Error paths: Handles `Exception`.

### DocumentProcessor._lease_lost · L448–451

`def DocumentProcessor._lease_lost(self, claim: JobClaim, heartbeat: _Heartbeat) -> ProcessOutcome`

- **Inputs:** `claim`, `heartbeat`.
- **Does:** Invokes `heartbeat.lost.is_set`, `log.info`, `ProcessOutcome`, `_kind_str`.
  - Direct call sites: `heartbeat.lost.is_set`, `log.info`, `ProcessOutcome`, `_kind_str`.
  - Branch/loop conditions: `not heartbeat.lost.is_set()`.
- **Returns:** `ProcessOutcome(claim.job_id, _kind_str(claim.kind), OUTCOME_LEASE_LOST, 'lease no longer current')`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### DocumentProcessor._still_live · L453–462

`def DocumentProcessor._still_live(self, target_document_id: UUID) -> bool | None`

- **Inputs:** `target_document_id`; instance/class dependencies read: `self.queue`.
- **Does:** Re-check liveness cheaply; None = unknown (assume live).
  - Direct call sites: `getattr`, `checker`.
  - Setup/computed values: `checker ← getattr(self.queue, 'get_active_version', None)`, `(live, _active) ← checker(target_document_id)`.
  - Branch/loop conditions: `checker is None`.
- **Returns:** `None`, `bool(live)`.
  - Error paths: Handles `Exception`.

### DocumentProcessor._timed_out · L464–468

`def DocumentProcessor._timed_out(self, started: float, claim: JobClaim) -> bool`

- **Inputs:** `started`, `claim`; instance/class dependencies read: `self.config`.
- **Does:** Invokes `time.monotonic`, `log.warning`.
  - Direct call sites: `time.monotonic`, `log.warning`.
  - Branch/loop conditions: `time.monotonic() - started <= self.config.job_timeout_seconds`.
- **Returns:** `False`, `True`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### DocumentProcessor._cancel · L470–477

`def DocumentProcessor._cancel(self, claim: JobClaim, reason: str) -> ProcessOutcome`

- **Inputs:** `claim`, `reason`; instance/class dependencies read: `self.queue`.
- **Does:** Invokes `getattr`, `cancel`, `ProcessOutcome`, `_kind_str`.
  - Direct call sites: `getattr`, `cancel`, `ProcessOutcome`, `_kind_str`.
  - Setup/computed values: `cancel ← getattr(self.queue, 'cancel_job', None)`.
  - Branch/loop conditions: `cancel is not None`.
- **Returns:** `ProcessOutcome(claim.job_id, _kind_str(claim.kind), OUTCOME_CANCELLED, reason)`.
  - State changes / write-like calls: `cancel`.
  - Error paths: Handles `Exception`.

### DocumentProcessor._fail · L479–509

`def DocumentProcessor._fail(self, claim: JobClaim, error_code: str, error_message: str, retryable: bool, context: Any | None) -> ProcessOutcome`

- **Inputs:** `claim`, `error_code`, `error_message`, `retryable`, `context`; instance/class dependencies read: `self.queue`, `self.config`.
- **Does:** Invokes `self.queue.fail_job`, `log.warning`, `safe_message`, `ProcessOutcome`.
  - Direct call sites: `self.queue.fail_job`, `log.warning`, `safe_message`, `ProcessOutcome`, `_kind_str`.
  - Setup/computed values: `applied ← self.queue.fail_job(job_id=claim.job_id, lease_token=int(claim.lease_token), worker_id=self.config.worker_id, error_code=error_co…`, `will_retry ← retryable`, `will_retry ← retryable and context.attempt_count < context.max_attempts`, `status ← OUTCOME_RETRY_WAIT if will_retry else OUTCOME_FAILED`.
  - Branch/loop conditions: `not applied`, `context is not None`, `will_retry`.
- **Returns:** `ProcessOutcome(claim.job_id, _kind_str(claim.kind), OUTCOME_STALE, 'fail write failed')`, `ProcessOutcome(claim.job_id, _kind_str(claim.kind), OUTCOME_STALE, 'fail fenced out')`, `ProcessOutcome(claim.job_id, _kind_str(claim.kind), status, f'{error_code}: {error_message}')`.
  - Error paths: Handles `Exception`.

## Backend/migrations/env.py

### _environment_name · L42–53

`def _environment_name() -> str`

- **Inputs:** No explicit caller-supplied arguments; consults `getattr`, `str(item).partition`, `key.strip`, `value.strip().lower`, `value.strip`.
- **Does:** Parse `-x environment=<name>` from the Alembic command line.
  - Direct call sites: `getattr`, `str(item).partition`, `key.strip`, `value.strip().lower`, `value.strip`.
  - Setup/computed values: `raw ← getattr(getattr(config, 'cmd_opts', None), 'x', None) or []`, `(key, sep, value) ← str(item).partition('=')`.
  - Branch/loop conditions: `sep and key.strip() == 'environment'`.
- **Returns:** `value.strip().lower() or 'default'`, `'default'`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### _database_url · L56–66

`def _database_url() -> str`

- **Inputs:** No explicit caller-supplied arguments; consults `_environment_name`, `os.environ.get(variable, '').strip`, `RuntimeError`, `normalize_postgres_url`.
- **Does:** Resolve the online URL, failing closed; driverless PostgreSQL URLs are normalized onto psycopg 3.
  - Direct call sites: `_environment_name`, `os.environ.get(variable, '').strip`, `RuntimeError`, `normalize_postgres_url`.
  - Setup/computed values: `env_name ← _environment_name()`, `variable ← 'TEST_DATABASE_URL' if env_name == 'test' else 'DATABASE_URL'`, `url ← os.environ.get(variable, '').strip()`.
  - Branch/loop conditions: `env_name == 'test'`, `not url`.
- **Returns:** `normalize_postgres_url(url)`.
  - Error paths: Raises `RuntimeError(f'{variable} is required for Alembic environment {env_name!r} but is not set. Refusing to fall back to another database URL.')`.

### run_migrations_offline · L69–78

`def run_migrations_offline() -> None`

- **Inputs:** No explicit caller-supplied arguments; obtains context from `context.begin_transaction()`.
- **Does:** Render migrations to SQL without a live database.
  - Direct call sites: `context.configure`, `context.begin_transaction`, `context.run_migrations`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### run_migrations_online · L81–97

`def run_migrations_online() -> None`

- **Inputs:** No explicit caller-supplied arguments; obtains context from `connectable.connect()`, `context.begin_transaction()`.
- **Does:** Run migrations against the environment-selected database.
  - Direct call sites: `config.get_section`, `_database_url`, `engine_from_config`, `connectable.connect`, `context.configure`, `context.begin_transaction`, `context.run_migrations`.
  - Setup/computed values: `configuration ← config.get_section(config.config_ini_section, {})`, `configuration['sqlalchemy.url'] ← _database_url()`, `connectable ← engine_from_config(configuration, prefix='sqlalchemy.', poolclass=pool.NullPool)`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - State changes / write-like calls: `configuration['sqlalchemy.url'] ← _database_url()`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/migrations/versions/a1v2init0001_v2_initial_schema.py

### upgrade · L38–486

`def upgrade() -> None`

- **Inputs:** No explicit caller-supplied arguments; consults `op.execute`, `op.create_table`, `sa.Column`, `sa.String`, `sa.text`.
- **Does:** Invokes `op.execute`, `op.create_table`, `sa.Column`, `sa.String`.
  - Direct call sites: `op.execute`, `op.create_table`, `sa.Column`, `sa.String`, `sa.text`, `sa.PrimaryKeyConstraint`, `sa.UniqueConstraint`, `sa.CheckConstraint`, `sa.ForeignKeyConstraint`, `op.create_index`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - State changes / write-like calls: `op.execute`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### downgrade · L489–495

`def downgrade() -> None`

- **Inputs:** No explicit caller-supplied arguments; consults `op.drop_table`.
- **Does:** Invokes `op.drop_table`.
  - Direct call sites: `op.drop_table`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

## Backend/migrations/versions/a2v2notes002_project_notes.py

### upgrade · L13–44

`def upgrade() -> None`

- **Inputs:** No explicit caller-supplied arguments; consults `op.create_table`, `sa.Column`, `sa.Uuid`, `sa.func.gen_random_uuid`, `sa.ForeignKey`.
- **Does:** Invokes `op.create_table`, `sa.Column`, `sa.Uuid`, `sa.func.gen_random_uuid`.
  - Direct call sites: `op.create_table`, `sa.Column`, `sa.Uuid`, `sa.func.gen_random_uuid`, `sa.ForeignKey`, `sa.String`, `sa.Text`, `JSONB`, `sa.DateTime`, `sa.func.now`, `sa.Integer`, `sa.CheckConstraint`, `op.create_index`, `sa.text`, `op.execute`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - State changes / write-like calls: `op.execute`.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

### downgrade · L47–48

`def downgrade() -> None`

- **Inputs:** No explicit caller-supplied arguments; consults `op.drop_table`.
- **Does:** Invokes `op.drop_table`.
  - Direct call sites: `op.drop_table`.
- **Returns:** No explicit value return; returns None if execution falls through.
  - Error paths: no explicit raise or except in this body; errors from called dependencies are not enumerated here.

Inventory: 404 declarations across 57 Python source files.
