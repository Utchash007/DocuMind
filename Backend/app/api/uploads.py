"""Authorize a browser upload through Next.js, then receive the PDF directly."""

from __future__ import annotations

import hmac
import time
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, File, Header, Response, UploadFile

from app.api.documents import upload_document
from app.api.projects import OnboardedPrincipalDep, SessionDep, require_onboarded
from app.auth.errors import service_unavailable, unauthenticated
from app.repositories.documents import DirectJobQueue, get_job_queue
from app.repositories.projects import get_owned_project_or_404
from app.repositories.users import get_user
from app.schemas.documents import UploadAcceptance, UploadTicket
from app.schemas.users import AuthenticatedUser
from app.services.storage import get_storage_adapter, storage_config

router = APIRouter(prefix="/projects/{project_id}/uploads", tags=["documents"])
UploadKey = Annotated[UUID, Header(alias="Idempotency-Key")]
TICKET_TTL_SECONDS = 300


def _signature(user_id: UUID, project_id: UUID, key: UUID, expires: int) -> str:
    """Derive a purpose-specific signing key shared by all API processes."""
    try:
        secret = storage_config()["api_key"].encode()
    except RuntimeError:
        raise service_unavailable("PDF storage is not configured.") from None
    signing_key = hmac.digest(secret, b"documind/pdf-upload/v1", "sha256")
    scope = f"{user_id}:{project_id}:{key}:{expires}".encode()
    return hmac.digest(signing_key, scope, "sha256").hex()


@router.post("/ticket")
def issue_upload_ticket(
    project_id: UUID,
    idempotency_key: UploadKey,
    principal: OnboardedPrincipalDep,
    session: SessionDep,
    response: Response,
) -> UploadTicket:
    """Only a verified, onboarded project owner can authorize an upload."""
    get_owned_project_or_404(session, user_id=principal.id, project_id=project_id)
    expires = int(time.time()) + TICKET_TTL_SECONDS
    signature = _signature(principal.id, project_id, idempotency_key, expires)
    response.headers["Cache-Control"] = "no-store"
    return UploadTicket(ticket=f"{principal.id}.{expires}.{signature}")


def _upload_principal(
    project_id: UUID,
    idempotency_key: UploadKey,
    session: SessionDep,
    authorization: Annotated[str | None, Header()] = None,
) -> AuthenticatedUser:
    """Accept a signed ticket only for the direct upload and its original key."""
    scheme, _, ticket = (authorization or "").partition(" ")
    invalid = unauthenticated("Upload authorization expired or invalid. Try uploading again.")
    if scheme.lower() != "upload" or len(ticket) > 128:
        raise invalid
    try:
        owner, expiry, signature = ticket.split(".")
        user_id, expires = UUID(owner), int(expiry)
    except ValueError:
        raise invalid from None
    if expires <= time.time() or not signature.isascii():
        raise invalid
    expected = _signature(user_id, project_id, idempotency_key, expires)
    if not hmac.compare_digest(signature, expected):
        raise invalid
    user = get_user(session, user_id)
    if user is None:
        raise invalid
    return require_onboarded(AuthenticatedUser.model_validate(user))


@router.post("", status_code=202)
def upload_pdf(
    project_id: UUID,
    file: Annotated[UploadFile, File()],
    idempotency_key: UploadKey,
    principal: Annotated[AuthenticatedUser, Depends(_upload_principal)],
    session: SessionDep,
    storage: Annotated[object, Depends(get_storage_adapter)],
    job_queue: Annotated[DirectJobQueue, Depends(get_job_queue)],
) -> UploadAcceptance:
    """Reuse the owner check, preflight, reservation and private storage flow."""
    return upload_document(
        project_id=project_id,
        file=file,
        principal=principal,
        session=session,
        storage=storage,
        job_queue=job_queue,
        idempotency_key=str(idempotency_key),
    )
