"""Qdrant transport for DocuMind's versioned chunk index (sync API and worker)."""
from __future__ import annotations

import os
from functools import lru_cache
from threading import Lock
from urllib.parse import urlsplit
from uuid import NAMESPACE_URL, uuid5

from qdrant_client import QdrantClient, models
from qdrant_client.http.exceptions import UnexpectedResponse

from app.config import vector_collection_name
from app.rag.embeddings import EmbeddingConfig

SCOPE_KEYS = ("user_id", "project_id", "document_id", "index_version")
SCROLL_SIZE = 128


def scoped_filter(where: dict) -> models.Filter:
    """Translate the application's AND/OR tree without separating document/version pairs."""
    if not isinstance(where, dict) or len(where) != 1:
        raise ValueError("a single non-empty scope expression is required")
    key, value = next(iter(where.items()))
    if key in ("$and", "$or") and isinstance(value, list) and value:
        conditions = [scoped_filter(clause) for clause in value]
        return models.Filter(**{"must" if key == "$and" else "should": conditions})
    if key not in SCOPE_KEYS or not isinstance(value, str) or not value:
        raise ValueError("invalid chunk scope")
    return models.Filter(must=[models.FieldCondition(key=key, match=models.MatchValue(value=value))])


class QdrantChunkStore:
    """Keep Qdrant's internal point UUID separate from the stable, human-readable citation ID."""

    def __init__(self, client: QdrantClient, name: str, dim: int):
        self.client, self.name, self.dim = client, name, dim

    def ensure_ready(self):
        """Create a missing index, never replace an existing collection or change its metric."""
        if not self.client.collection_exists(self.name):
            try:
                self.client.create_collection(self.name, vectors_config=models.VectorParams(
                    size=self.dim, distance=models.Distance.EUCLID))
            except UnexpectedResponse as exc:
                if exc.status_code != 409:  # another API/worker process won creation
                    raise
        info = self.client.get_collection(self.name)
        params = info.config.params.vectors
        if not isinstance(params, models.VectorParams) or (
            params.size != self.dim or params.distance != models.Distance.EUCLID
        ):
            raise ValueError(f"Qdrant collection must use unnamed {self.dim}-D Euclid vectors. "
                             "Select a fresh QDRANT_COLLECTION; no existing data was changed.")
        for key in SCOPE_KEYS:
            field = info.payload_schema.get(key)
            if field is None:
                self.client.create_payload_index(self.name, key, models.PayloadSchemaType.KEYWORD, wait=True)
            elif field.data_type != models.PayloadSchemaType.KEYWORD:
                raise ValueError(f"Qdrant payload index {key} must have type keyword")

    def upsert(self, *, ids, embeddings, documents, metadatas):
        points = []
        for logical, vector, text, metadata in zip(ids, embeddings, documents, metadatas, strict=True):
            if metadata["chunk_id"] != logical or len(vector) != self.dim:
                raise ValueError("chunk identity or embedding dimension mismatch")
            points.append(models.PointStruct(id=str(uuid5(NAMESPACE_URL, "documind:chunk:" + logical)),
                vector=list(vector), payload={**metadata, "text": text}))
        self.client.upsert(self.name, points=points, wait=True)

    def delete(self, *, where):
        self.client.delete(self.name, points_selector=models.FilterSelector(filter=scoped_filter(where)), wait=True)

    def get(self, *, where):
        """Scroll the entire authorized BM25 corpus; a single Qdrant scroll returns only one page."""
        filt, offset = scoped_filter(where), None
        result = {"ids": [], "documents": [], "metadatas": []}
        while True:
            rows, offset = self.client.scroll(self.name, scroll_filter=filt, limit=SCROLL_SIZE,
                                              offset=offset, with_payload=True, with_vectors=False)
            for row in rows:
                metadata = dict(row.payload or {})
                result["documents"].append(metadata.pop("text", None))
                result["ids"].append(metadata.get("chunk_id"))
                result["metadatas"].append(metadata)
            if offset is None:
                return result

    def query(self, *, query_embeddings, n_results, where):
        filt = scoped_filter(where)
        ids, distances = [], []
        for vector in query_embeddings:
            if len(vector) != self.dim:
                raise ValueError("query embedding dimension mismatch")
            hits = self.client.query_points(self.name, query=list(vector), query_filter=filt, limit=n_results,
                    with_payload=["chunk_id"], with_vectors=False).points
            ids.append([(hit.payload or {}).get("chunk_id") for hit in hits])
            # Qdrant Euclid reports L2, whereas the existing hybrid ranker takes squared L2.
            distances.append([hit.score ** 2 for hit in hits])
        return {"ids": ids, "distances": distances}


@lru_cache(maxsize=1)
def _open_store():
    url = os.getenv("QDRANT_URL", "").strip()
    key = os.getenv("QDRANT_API_KEY", "").strip()
    parsed = urlsplit(url)
    if not parsed.hostname or parsed.scheme not in {"http", "https"}:
        raise ValueError("Set QDRANT_URL to the cluster endpoint, not the cluster ID.")
    if parsed.hostname not in {"localhost", "127.0.0.1", "::1"} and (parsed.scheme != "https" or not key):
        raise ValueError("Qdrant Cloud requires an HTTPS endpoint and a Database API key.")
    client = QdrantClient(url=url, api_key=key or None, timeout=30)
    try:
        store = QdrantChunkStore(client, vector_collection_name(), EmbeddingConfig.from_env().dim)
        store.ensure_ready()
        return store
    except Exception:
        client.close()
        raise


_open_lock = Lock()


def default_qdrant_collection():
    """Open once per process after application configuration is loaded (not at import time)."""
    with _open_lock:
        return _open_store()
