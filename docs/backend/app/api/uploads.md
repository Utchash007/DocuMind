# `app/api/uploads.py`

[Source](../../../../Backend/app/api/uploads.py) · [Backend index](../../README.md) · [Upload contract](../../../v2-contracts.md#direct-pdf-uploads)

The router handles the two steps of a browser upload under `/projects/{project_id}/uploads`. Next.js proxies only the ticket request. The browser sends the PDF to the API with a signed ticket and the same UUID `Idempotency-Key` (`UploadKey`). Both steps use synchronous handlers.

`TICKET_TTL_SECONDS` is 300. The ticket contains an internal UUID, an expiry and a signature. The signature covers the project and the request UUID as well. No Appwrite JWT, session secret, email or API key appears in it. Possession authorizes retries for that request until expiry, including after sign-out. The database enforces idempotency. All API processes need the same backend storage key. Rotating it invalidates outstanding tickets.

## `_signature`

Compute a hexadecimal HMAC-SHA256 tag for the upload scope. Missing storage configuration returns HTTP 503.

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk--signature"></a>

#### Line-by-line execution

[Current source: lines 27–35](../../../../Backend/app/api/uploads.py#L27-L35).

**Parameters and binding**

| Parameter | Type / default | Meaning |
| --- | --- | --- |
| `user_id` | `UUID`, required, positional or keyword | Internal UUID from the authenticated account. |
| `project_id` | `UUID`, required, positional or keyword | Project UUID in the request path. |
| `key` | `UUID`, required, positional or keyword | Request UUID bound to this ticket. |
| `expires` | `int`, required, positional or keyword | Unix expiry time in seconds. |

**Declared result** `str`

**Numbered source**

```text
  27 | def _signature(user_id: UUID, project_id: UUID, key: UUID, expires: int) -> str:
  28 |     """Derive a purpose-specific signing key shared by all API processes."""
  29 |     try:
  30 |         secret = storage_config()["api_key"].encode()
  31 |     except RuntimeError:
  32 |         raise service_unavailable("PDF storage is not configured.") from None
  33 |     signing_key = hmac.digest(secret, b"documind/pdf-upload/v1", "sha256")
  34 |     scope = f"{user_id}:{project_id}:{key}:{expires}".encode()
  35 |     return hmac.digest(signing_key, scope, "sha256").hex()
```

**What each line does**

| Line | Detailed operation |
| --- | --- |
| L27 | Accept the four typed values that identify this upload. |
| L28 | Describe the signing key’s purpose. |
| L29 | Guard the storage configuration lookup. |
| L30 | Read the backend’s server-only storage key as bytes. |
| L31 | Handle missing storage settings. |
| L32 | Return a safe 503 without exposing configuration details. |
| L33 | Derive a separate signing key using a versioned upload label. |
| L34 | Encode the three canonical UUIDs and integer expiry in a fixed order. |
| L35 | Return the hexadecimal signature for the scoped message. |

<!-- END LINE WALKTHROUGH -->

## `issue_upload_ticket`

Authorize an onboarded project owner and issue a five-minute ticket. A foreign or deleted project returns HTTP 404. The call creates no document or job.

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-issue-upload-ticket"></a>

#### Line-by-line execution

[Current source: lines 38–51](../../../../Backend/app/api/uploads.py#L38-L51).

**Parameters and binding**

| Parameter | Type / default | Meaning |
| --- | --- | --- |
| `project_id` | `UUID`, required, positional or keyword | Project UUID in the request path. |
| `idempotency_key` | `UploadKey`, required, positional or keyword | Required UUID from the Idempotency-Key header. |
| `principal` | `OnboardedPrincipalDep`, required, positional or keyword | Verified and onboarded user for this operation. |
| `session` | `SessionDep`, required, positional or keyword | Request-scoped SQLAlchemy session. |
| `response` | `Response`, required, positional or keyword | FastAPI response that carries the cache directive. |

**Declared result** `UploadTicket`

**Numbered source**

```text
  38 | @router.post("/ticket")
  39 | def issue_upload_ticket(
  40 |     project_id: UUID,
  41 |     idempotency_key: UploadKey,
  42 |     principal: OnboardedPrincipalDep,
  43 |     session: SessionDep,
  44 |     response: Response,
  45 | ) -> UploadTicket:
  46 |     """Only a verified, onboarded project owner can authorize an upload."""
  47 |     get_owned_project_or_404(session, user_id=principal.id, project_id=project_id)
  48 |     expires = int(time.time()) + TICKET_TTL_SECONDS
  49 |     signature = _signature(principal.id, project_id, idempotency_key, expires)
  50 |     response.headers["Cache-Control"] = "no-store"
  51 |     return UploadTicket(ticket=f"{principal.id}.{expires}.{signature}")
```

**What each line does**

| Line | Detailed operation |
| --- | --- |
| L38 | Register the authenticated POST at the ticket subpath. |
| L39 | Define the synchronous ticket handler. |
| L40 | Bind `project_id`. Project UUID in the request path. |
| L41 | Bind `idempotency_key`. Required UUID from the Idempotency-Key header. |
| L42 | Bind `principal`. Verified and onboarded user for this operation. |
| L43 | Bind `session`. Request-scoped SQLAlchemy session. |
| L44 | Bind `response`. FastAPI response that carries the cache directive. |
| L45 | Declare `UploadTicket` as the result type. |
| L46 | Describe the account and ownership requirements. |
| L47 | Check the project against the verified user and reject tombstones. |
| L48 | Set the expiry to five minutes after issuance. |
| L49 | Sign the owner, target project, request UUID and deadline together. |
| L50 | Prevent caching of the credential. |
| L51 | Return the user UUID, expiry and signature in the ticket DTO. |

<!-- END LINE WALKTHROUGH -->

## `_upload_principal`

Reject malformed, expired and mismatched credentials with HTTP 401. Reload the account and enforce onboarding before returning the principal. An incomplete profile returns HTTP 403.

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk--upload-principal"></a>

#### Line-by-line execution

[Current source: lines 54–78](../../../../Backend/app/api/uploads.py#L54-L78).

**Parameters and binding**

| Parameter | Type / default | Meaning |
| --- | --- | --- |
| `project_id` | `UUID`, required, positional or keyword | Project UUID in the request path. |
| `idempotency_key` | `UploadKey`, required, positional or keyword | Required UUID from the Idempotency-Key header. |
| `session` | `SessionDep`, required, positional or keyword | Request-scoped SQLAlchemy session. |
| `authorization` | `Annotated[str \| None, Header()]`, default None, positional or keyword | Upload scheme and ticket from the Authorization header. |

**Declared result** `AuthenticatedUser`

**Numbered source**

```text
  54 | def _upload_principal(
  55 |     project_id: UUID,
  56 |     idempotency_key: UploadKey,
  57 |     session: SessionDep,
  58 |     authorization: Annotated[str | None, Header()] = None,
  59 | ) -> AuthenticatedUser:
  60 |     """Accept a signed ticket only for the direct upload and its original key."""
  61 |     scheme, _, ticket = (authorization or "").partition(" ")
  62 |     invalid = unauthenticated("Upload authorization expired or invalid. Try uploading again.")
  63 |     if scheme.lower() != "upload" or len(ticket) > 128:
  64 |         raise invalid
  65 |     try:
  66 |         owner, expiry, signature = ticket.split(".")
  67 |         user_id, expires = UUID(owner), int(expiry)
  68 |     except ValueError:
  69 |         raise invalid from None
  70 |     if expires <= time.time() or not signature.isascii():
  71 |         raise invalid
  72 |     expected = _signature(user_id, project_id, idempotency_key, expires)
  73 |     if not hmac.compare_digest(signature, expected):
  74 |         raise invalid
  75 |     user = get_user(session, user_id)
  76 |     if user is None:
  77 |         raise invalid
  78 |     return require_onboarded(AuthenticatedUser.model_validate(user))
```

**What each line does**

| Line | Detailed operation |
| --- | --- |
| L54 | Define the authentication dependency used only by the direct upload. |
| L55 | Bind `project_id`. Project UUID in the request path. |
| L56 | Bind `idempotency_key`. Required UUID from the Idempotency-Key header. |
| L57 | Bind `session`. Request-scoped SQLAlchemy session. |
| L58 | Bind `authorization`. Upload scheme and ticket from the Authorization header. |
| L59 | Declare `AuthenticatedUser` as the result type. |
| L60 | Document the scope of the signed credential. |
| L61 | Split the header at the first space, using empty strings if absent. |
| L62 | Prepare a uniform 401 error for invalid credentials. |
| L63 | Check the scheme and bound parsing work before splitting the ticket. |
| L64 | Reject the wrong scheme or an oversized credential. |
| L65 | Guard parsing of untrusted header text. |
| L66 | Require exactly three dot-separated fields. |
| L67 | Parse the internal UUID and integer deadline. |
| L68 | Catch malformed fields or the wrong number of parts. |
| L69 | Return the common authentication failure without a parser traceback. |
| L70 | Check the deadline and require an ASCII signature for comparison. |
| L71 | Reject expired or non-ASCII input. |
| L72 | Recompute the tag using the actual project path and request header. |
| L73 | Compare the supplied and expected tags with compare_digest. |
| L74 | Reject tampering or scope mismatches before looking up the account. |
| L75 | Load the current user record by the authenticated UUID. |
| L76 | Detect an account removed since issuance. |
| L77 | Reject tickets for missing accounts. |
| L78 | Validate the account as an internal principal and enforce onboarding again. |

<!-- END LINE WALKTHROUGH -->

## `upload_pdf`

Pass a verified direct upload to [the shared document handler](documents.md#walk-upload-document). It checks current ownership and the PDF, then handles reservation, private storage and the durable job. A successful response carries the document and job with HTTP 202.

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-upload-pdf"></a>

#### Line-by-line execution

[Current source: lines 81–100](../../../../Backend/app/api/uploads.py#L81-L100).

**Parameters and binding**

| Parameter | Type / default | Meaning |
| --- | --- | --- |
| `project_id` | `UUID`, required, positional or keyword | Project UUID in the request path. |
| `file` | `Annotated[UploadFile, File()]`, required, positional or keyword | Multipart PDF supplied by the browser. |
| `idempotency_key` | `UploadKey`, required, positional or keyword | Required UUID from the Idempotency-Key header. |
| `principal` | `Annotated[AuthenticatedUser, Depends(_upload_principal)]`, required, positional or keyword | Verified and onboarded user for this operation. |
| `session` | `SessionDep`, required, positional or keyword | Request-scoped SQLAlchemy session. |
| `storage` | `Annotated[object, Depends(get_storage_adapter)]`, required, positional or keyword | Private Appwrite storage adapter. |
| `job_queue` | `Annotated[DirectJobQueue, Depends(get_job_queue)]`, required, positional or keyword | Durable processing queue used during reservation. |

**Declared result** `UploadAcceptance`

**Numbered source**

```text
  81 | @router.post("", status_code=202)
  82 | def upload_pdf(
  83 |     project_id: UUID,
  84 |     file: Annotated[UploadFile, File()],
  85 |     idempotency_key: UploadKey,
  86 |     principal: Annotated[AuthenticatedUser, Depends(_upload_principal)],
  87 |     session: SessionDep,
  88 |     storage: Annotated[object, Depends(get_storage_adapter)],
  89 |     job_queue: Annotated[DirectJobQueue, Depends(get_job_queue)],
  90 | ) -> UploadAcceptance:
  91 |     """Reuse the owner check, preflight, reservation and private storage flow."""
  92 |     return upload_document(
  93 |         project_id=project_id,
  94 |         file=file,
  95 |         principal=principal,
  96 |         session=session,
  97 |         storage=storage,
  98 |         job_queue=job_queue,
  99 |         idempotency_key=str(idempotency_key),
 100 |     )
```

**What each line does**

| Line | Detailed operation |
| --- | --- |
| L81 | Register the direct multipart POST at the router prefix with HTTP 202. |
| L82 | Define the synchronous PDF upload handler. |
| L83 | Bind `project_id`. Project UUID in the request path. |
| L84 | Bind `file`. Multipart PDF supplied by the browser. |
| L85 | Bind `idempotency_key`. Required UUID from the Idempotency-Key header. |
| L86 | Bind `principal`. Verified and onboarded user for this operation. |
| L87 | Bind `session`. Request-scoped SQLAlchemy session. |
| L88 | Bind `storage`. Private Appwrite storage adapter. |
| L89 | Bind `job_queue`. Durable processing queue used during reservation. |
| L90 | Declare `UploadAcceptance` as the result type. |
| L91 | Document the shared validation and storage path. |
| L92 | Delegate to the existing document upload implementation. |
| L93 | Pass the same project used for ticket verification. |
| L94 | Forward the multipart file for bounded reading and full preflight. |
| L95 | Use the verified account for ownership checks and storage permissions. |
| L96 | Reuse the request session for reservation and finalization. |
| L97 | Forward the private storage dependency. |
| L98 | Supply the queue for the processing job. |
| L99 | Convert the verified UUID to the original handler’s header representation. |
| L100 | Return the original acceptance DTO, preserving errors and replay behavior. |

<!-- END LINE WALKTHROUGH -->
