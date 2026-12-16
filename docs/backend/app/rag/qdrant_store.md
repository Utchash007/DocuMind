# app/rag/qdrant_store.py

[Source](../../../../Backend/app/rag/qdrant_store.py) · [Configuration and fresh-index cutover](../../../qdrant.md)

`PDF worker → IndexService.publish_index_version → QdrantChunkStore.upsert → Qdrant`

`Question → retrieve_context → get (scoped BM25) + query (scoped dense) → 50/50 ranker → cited chunks`

| Function | Input → work → output |
| --- | --- |
| `scoped_filter(where)` | Takes a nonempty equality/AND/OR tree from the app, recursively validates and translates **only** scope fields into Qdrant conditions, and returns a Filter. Empty/unsupported expressions raise rather than matching all points. |
| `QdrantChunkStore.__init__(client, name, dim)` | Stores the injected client, destination and required dimension. No network operation. |
| `ensure_ready()` | Checks/creates collection, validates unnamed vector size and Euclid distance, establishes scope indexes. Returns None or raises; never truncates. |
| `upsert(ids, embeddings, documents, metadatas)` | Matches four equal-length batches, derives stable point UUIDs, stores text and original citation metadata with vectors, waits for the write and returns None. |
| `get(where)` | Scrolls matching points until the offset is exhausted. Returns aligned lists of logical IDs, texts and metadata, without loading vectors. |
| `query(query_embeddings, n_results, where)` | Searches constrained vectors and returns per-query logical ID and squared-distance lists, aligned best-first. |
| `delete(where)` | Uses a filtered selector, waits for completion and returns None. Used for one document/version scope, including retry cleanup. |
| `_open_store()` | Reads backend-only environment config, constructs the client, checks the collection and caches the ready adapter. Closes the failed client and rethrows on error. |
| `default_qdrant_collection()` | Synchronously resolves the cached adapter under a lock, lazily and only after app/worker environment loading. |
