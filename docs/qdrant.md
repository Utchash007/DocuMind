# Qdrant setup: fresh index

The FastAPI backend and PDF worker must use the **same** cluster, collection and embedding configuration. Nothing goes in Next.js. In the repository-root `.env` (or both services' deployment environment), set:

```dotenv
QDRANT_URL=https://<cluster-endpoint-from-Qdrant-Cloud>
QDRANT_API_KEY=<database-api-key>
# Optional; this is the default:
QDRANT_COLLECTION=documind_chunks_v2
```

1. In Qdrant Cloud copy the **cluster endpoint**. The cluster ID alone is not a URL. Use a **Database API key**, not a Cloud Management key. Keep it private. Give the key collection read/write access and permission to create the collection and keyword payload indexes, or have an administrator pre-create them using the schema below.
2. Install the updated `Backend/requirements.txt` in your backend environment; restart both the API and PDF worker. On Render, set the same variables on every participating service before redeploying. Old `CHROMA_*` environment variables are ignored. The public health endpoint reports configuration presence, not connectivity.
3. Upload a small text PDF **in a new project**; wait until processing completes and ask for a fact unique to the PDF. Verify its citation opens the right PDF and page. This checks the real endpoint, credentials, embedding provider, worker, and retrieval together.

**No migration.** This change does not read, copy, delete or reprocess old Chroma vectors, PDF files or database records. Existing Completed documents remain marked Completed in PostgreSQL but do not have searchable chunks in a fresh Qdrant collection. To index a document again without disturbing existing records, upload its original PDF in a new project. In an existing project identical uploads may be deduplicated; the ordinary Retry endpoint is for Failed documents, not Completed ones. Previous answers are not rewritten. Historical SQL columns and persisted snapshot keys retain their old names for schema compatibility. If retiring Chroma, separately manage retention and access to the old provider; new cleanup jobs only affect Qdrant.

## Index contract

The first vector operation, not startup, checks/creates an **unnamed Euclidean** vector collection, default `documind_chunks_v2`. Dimension is 384 for the default Hugging Face provider or 1024 for Jina. Changing the model or provider requires a fresh collection and freshly indexed documents, even if dimensions match. An incompatible collection raises an error; it is never recreated or truncated. Use a collection dedicated to this application. Each point carries text plus `user_id`, `project_id`, `document_id`, `index_version`, `source`, `page`, `chunk_id`. The four scope fields require **keyword indexes** for filtered operations on Cloud. Pre-provisioning lets you grant narrower application permissions.

The API and worker use the [same adapter](../Backend/app/rag/qdrant_store.py). The worker turns each stable citation ID into a deterministic UUID for Qdrant and stores the original ID in the payload. Reads scroll every authorized page for BM25; dense search uses the identical owner/project and correlated document/version filter. Qdrant's Euclidean distance is squared to keep the previous squared-L2 ranking scale, then combined equally with BM25. Deleting an index version does not delete the collection or another version.

Official references: [cluster access](https://qdrant.tech/documentation/cloud/cluster-access/), [collections](https://qdrant.tech/documentation/concepts/collections/), [payload indexing](https://qdrant.tech/documentation/concepts/indexing/#payload-index).
