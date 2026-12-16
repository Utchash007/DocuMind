# `app/rag/retrieval.py`

[Source](../../../../Backend/app/rag/retrieval.py) · [Backend index](../../README.md)

Scoped hybrid search over `documind_chunks_v2`. `BEST_N=4`; `DENSE_CANDIDATES=10`. `Embedder` accepts text sequences and returns ordered vectors. `NoReadySourcesError` and `IndexUnavailableError` are marker exceptions without local methods, translated by message routes to 409 and 503 respectively.

Frozen dataclass `RetrievedChunk` carries chunk ID/text/page/source and UUID document/version/user/project identities. Its constructor is generated; it does not perform Pydantic validation. The row conversion below supplies the checked values.

## Functions

### `get_qdrant_collection()`

**Arguments:** None. **Returns:** Canonical Qdrant collection. **Work:** Lazily imports/calls `indexing.default_qdrant_collection`, which may contact/create the collection. There is no collection cache in this wrapper.

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-get-chroma-collection"></a>

#### Line-by-line execution

[Current source: lines 70–74](../../../../Backend/app/rag/retrieval.py#L69-L73). Line numbers below are file line numbers, not a separate example.

**Parameters and binding**

No parameters.

**Declared result:** No return annotation; follow the return/yield lines below. Python supplies None when a non-generator reaches the end without return.

**Numbered source**

```text
  69 | def get_qdrant_collection():
  70 |     """Resolve the canonical v2 collection lazily; tests inject a double."""
  71 |     from app.rag.indexing import default_qdrant_collection
  72 |
  73 |     return default_qdrant_collection()
```

**What each line does** (blank lines are visual separators)

| Line | Detailed operation |
| --- | --- |
| L69 | Define `get_qdrant_collection`; bind its arguments when called. The body executes only when invoked. |
| L70 | Function docstring: descriptive metadata, not an executed processing step. The walkthrough follows the executable body when older wording differs. |
| L71 | Import `default_qdrant_collection` from `app.rag.indexing`; inside a function this import is deferred until this path is reached. |
| L73 | Compute the return value: `default_qdrant_collection()` — Call [default_qdrant_collection](indexing.md#walk-default-chroma-collection) with the shown arguments; the linked walkthrough explains its validation, work, and return value. Return that value and end this call; enclosing finally/context-manager cleanup still runs before control reaches the caller. |

<!-- END LINE WALKTHROUGH -->

### `default_embedder(texts: Sequence[str]) -> list[list[float]]`

**Arguments:** Ordered query texts. **Returns:** Configured-provider vectors. **Work:** Builds `EmbeddingConfig.from_env()` and `EmbeddingService`, materializes the texts, then calls `embed_texts(..., task="retrieval.query")`. Jina uses its query adapter; HF ignores that hint. Mock vectors require the explicit environment opt-in read by the config.

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-default-embedder"></a>

#### Line-by-line execution

[Current source: lines 77–87](../../../../Backend/app/rag/retrieval.py#L76-L86). Line numbers below are file line numbers, not a separate example.

**Parameters and binding**

| Parameter | Type / default | Meaning |
| --- | --- | --- |
| `texts` | `Sequence[str]`; required; positional or keyword | Input text sequence; embedding output preserves its order. |

**Declared result:** `list[list[float]]`. The overview above explains the returned value and failure cases.

**Numbered source**

```text
  76 | def default_embedder(texts: Sequence[str]) -> list[list[float]]:
  77 |     """Embed queries with the configured provider, without silent fallback."""
  78 |     from app.rag.embeddings import (
  79 |         TASK_RETRIEVAL_QUERY,
  80 |         EmbeddingConfig,
  81 |         EmbeddingService,
  82 |     )
  83 |
  84 |     return EmbeddingService(EmbeddingConfig.from_env()).embed_texts(
  85 |         list(texts), task=TASK_RETRIEVAL_QUERY
  86 |     )
```

**What each line does** (blank lines are visual separators)

| Line | Detailed operation |
| --- | --- |
| L76 | Define `default_embedder`; bind its arguments when called. The body executes only when invoked. |
| L77 | Function docstring: descriptive metadata, not an executed processing step. The walkthrough follows the executable body when older wording differs. |
| L78 | Import `TASK_RETRIEVAL_QUERY`, `EmbeddingConfig`, `EmbeddingService` from `app.rag.embeddings`; inside a function this import is deferred until this path is reached. |
| L79 | Continue the operation begun at L79: Import `TASK_RETRIEVAL_QUERY`, `EmbeddingConfig`, `EmbeddingService` from `app.rag.embeddings`; inside a function this import is deferred until this path is reached. |
| L80 | Continue the operation begun at L79: Import `TASK_RETRIEVAL_QUERY`, `EmbeddingConfig`, `EmbeddingService` from `app.rag.embeddings`; inside a function this import is deferred until this path is reached. |
| L81 | Continue the operation begun at L79: Import `TASK_RETRIEVAL_QUERY`, `EmbeddingConfig`, `EmbeddingService` from `app.rag.embeddings`; inside a function this import is deferred until this path is reached. |
| L82 | Close the parenthesized expression; delimiters only group the preceding operation. |
| L84 | Compute the return value: `EmbeddingService(EmbeddingConfig.from_env()).embed_texts(list(texts), task=TASK_RETRIEVAL_QUERY)` — Embed input texts in order using the selected provider/configuration; configured mock mode substitutes deterministic vectors; first obtain the receiver: `EmbeddingService(EmbeddingConfig.from_env())` — Construct `EmbeddingService` with the shown fields; its class/model initialization rules apply; inputs include `list(texts)` — Materialize the iterable in order into a list (or create an empty list). Return that value and end this call; enclosing finally/context-manager cleanup still runs before control reaches the caller. |
| L85 | `list(texts)` — Materialize the iterable in order into a list (or create an empty list). |
| L86 | Close the expression/container begun at L85; this delimiter adds no separate operation. The enclosing call/assignment uses the completed value. |

<!-- END LINE WALKTHROUGH -->

### `build_retrieval_where(*, user_id: UUID, project_id: UUID, authorized_sources) -> dict[str, Any]`

- **Arguments:** Verified internal owner/project IDs and `AuthorizedSource` sequence.
- **Returns:** One fully scoped `$and` clause for one pair, or `$or` of such clauses for several pairs.
- **Work:** Deduplicates and lexically sorts string `(document_id, index_version)` pairs, rejects an empty set with `NoReadySourcesError`, and calls `version_where` with owner/project plus each correlated pair. Independent document/version lists are never combined. Type annotations expect owner/project UUIDs; this function does not separately runtime-validate their presence.

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-build-retrieval-where"></a>

#### Line-by-line execution

[Current source: lines 90–119](../../../../Backend/app/rag/retrieval.py#L89-L118). Line numbers below are file line numbers, not a separate example.

**Parameters and binding**

| Parameter | Type / default | Meaning |
| --- | --- | --- |
| `user_id` | `UUID`; required; keyword-only | Internal PostgreSQL user UUID used for owner scoping, not the Appwrite account ID. |
| `project_id` | `UUID`; required; keyword-only | Project UUID used to constrain resource lookup or provider metadata. |
| `authorized_sources` | `Sequence[AuthorizedSource]`; required; keyword-only | Exact authorized document/version pairs; these bound the evidence search. |

**Declared result:** `dict[str, Any]`. The overview above explains the returned value and failure cases.

**Numbered source**

```text
  89 | def build_retrieval_where(
  90 |     *,
  91 |     user_id: UUID,
  92 |     project_id: UUID,
  93 |     authorized_sources: Sequence[AuthorizedSource],
  94 | ) -> dict[str, Any]:
  95 |     """Build the Qdrant ``where`` filter for an exact authorized pair set.
  96 |
  97 |     Each permitted pair compiles to one ``$and`` clause (via
  98 |     :func:`version_where` — document and version correlated per
  99 |     clause, never emitted as independent lists); several pairs compile
 100 |     to an ``$or`` of those clauses.
 101 |     """
 102 |     pairs = sorted(
 103 |         {(str(source.document_id), str(source.index_version)) for source in authorized_sources}
 104 |     )
 105 |     if not pairs:
 106 |         raise NoReadySourcesError(
 107 |             "No completed documents are available to answer this question."
 108 |         )
 109 |     clauses = [
 110 |         version_where(
 111 |             user_id=user_id,
 112 |             project_id=project_id,
 113 |             document_id=document_id,
 114 |             index_version=index_version,
 115 |         )
 116 |         for document_id, index_version in pairs
 117 |     ]
 118 |     return clauses[0] if len(clauses) == 1 else {"$or": clauses}
```

**What each line does** (blank lines are visual separators)

| Line | Detailed operation |
| --- | --- |
| L89 | Define `build_retrieval_where`; bind its arguments when called. The body executes only when invoked. |
| L90 | Make every following named parameter keyword-only; callers cannot supply those values positionally. |
| L91 | Declare parameter `user_id` with annotation `UUID`. Internal PostgreSQL user UUID used for owner scoping, not the Appwrite account ID. |
| L92 | Declare parameter `project_id` with annotation `UUID`. Project UUID used to constrain resource lookup or provider metadata. |
| L93 | Declare parameter `authorized_sources` with annotation `Sequence[AuthorizedSource]`. Exact authorized document/version pairs; these bound the evidence search. |
| L94 | Finish/continue the signature; the declared return annotation is `dict[str, Any]`. An annotation documents the contract but does not enforce ordinary Python return values. |
| L95 | Function docstring: descriptive metadata, not an executed processing step. The walkthrough follows the executable body when older wording differs. |
| L97 | Continuation of the function's docstring; no branch, assignment, or provider/database operation executes on this line. |
| L98 | Continuation of the function's docstring; no branch, assignment, or provider/database operation executes on this line. |
| L99 | Continuation of the function's docstring; no branch, assignment, or provider/database operation executes on this line. |
| L100 | Continuation of the function's docstring; no branch, assignment, or provider/database operation executes on this line. |
| L101 | Continuation of the function's docstring; no branch, assignment, or provider/database operation executes on this line. |
| L102 | Evaluate the right-hand side, then bind/store it in `pairs`: `sorted({(str(source.document_id), str(source.index_version)) for source in authorized_sources})` — Create a sorted list using the supplied key/reverse options; equal keys retain input order. |
| L103 | Convert the input to its string representation. |
| L104 | Close the expression/container begun at L103; this delimiter adds no separate operation. The enclosing call/assignment uses the completed value. |
| L105 | Evaluate the branch condition: invert the truthiness of `pairs`. If truthy, enter L107; otherwise skip this indented block and continue after it. |
| L106 | Raise `NoReadySourcesError('No completed documents are available to answer this question.')`; stop the normal path and transfer control to the nearest matching exception handler. |
| L107 | Supply positional argument 1 to `NoReadySourcesError`: `'No completed documents are available to answer this question.'`. |
| L108 | Close the expression/container begun at L107; this delimiter adds no separate operation. The enclosing call/assignment uses the completed value. |
| L109 | Evaluate the right-hand side, then bind/store it in `clauses`: iterate `pairs`, binding each item to `(document_id, index_version)`; produce `version_where(user_id=user_id, project_id=project_id, document_id=document_id, index_version=index_version)` into a new list. |
| L110 | `version_where(user_id=user_id, project_id=project_id, document_id=document_id, index_version=index_version)` — Call [version_where](indexing.md#walk-version-where) with the shown arguments; the linked walkthrough explains its validation, work, and return value. |
| L111 | Supply `user_id` = `user_id`. Internal PostgreSQL user UUID used for owner scoping, not the Appwrite account ID. Evaluate the value as: the current `user_id` value. |
| L112 | Supply `project_id` = `project_id`. Project UUID used to constrain resource lookup or provider metadata. Evaluate the value as: the current `project_id` value. |
| L113 | Supply `document_id` = `document_id`. Document UUID; filenames do not establish document identity. Evaluate the value as: the current `document_id` value. |
| L114 | Supply `index_version` = `index_version`. UUID of one document's vector-index namespace, separate from its active publication pointer. Evaluate the value as: the current `index_version` value. |
| L115 | Close the expression/container begun at L111; this delimiter adds no separate operation. The enclosing call/assignment uses the completed value. |
| L116 | Contribute build a tuple containing `document_id`, `index_version` to the expression being assembled. |
| L117 | Close the expression/container begun at L110; this delimiter adds no separate operation. The enclosing call/assignment uses the completed value. |
| L118 | Compute the return value: check `len(clauses) == 1`; when true use look up index/key `0` in `clauses`; a missing key or out-of-range index raises, otherwise build a dictionary from the shown key/value entries, evaluating values now; ** entries expand another mapping (only the selected branch is evaluated). Return that value and end this call; enclosing finally/context-manager cleanup still runs before control reaches the caller. |

<!-- END LINE WALKTHROUGH -->

### `_chunk_from_row(*, chunk_id, text, metadata, allowed_pairs, user_id, project_id) -> RetrievedChunk | None`

- **Arguments:** Provider row ID/text/metadata, allowed UUID pairs, expected owner/project UUIDs.
- **Returns:** Validated immutable chunk or `None` for a rejected row.
- **Work:** Requires truthy row ID/text/metadata, parses four metadata UUIDs, integer page, source string, and metadata chunk-ID string. Rejects parse failures, foreign owner/project, unauthorized exact pair, empty source/chunk ID, and page <1. Uses the **metadata** chunk ID in the returned object; the separate provider row ID is checked for presence but not equality. It does not verify the canonical encoded-ID format, strip the text/source, or derive ownership from filenames.

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk--chunk-from-row"></a>

#### Line-by-line execution

[Current source: lines 122–165](../../../../Backend/app/rag/retrieval.py#L121-L164). Line numbers below are file line numbers, not a separate example.

**Parameters and binding**

| Parameter | Type / default | Meaning |
| --- | --- | --- |
| `chunk_id` | `str \| None`; required; keyword-only | Caller-supplied chunk id; each read, transformation, and validation is traced below. |
| `text` | `str \| None`; required; keyword-only | Text to split, hash, normalize, or embed as shown by this function's body. |
| `metadata` | `dict[str, Any] \| None`; required; keyword-only | Caller-supplied metadata; each read, transformation, and validation is traced below. |
| `allowed_pairs` | `set[tuple[UUID, UUID]]`; required; keyword-only | Caller-supplied allowed pairs; each read, transformation, and validation is traced below. |
| `user_id` | `UUID`; required; keyword-only | Internal PostgreSQL user UUID used for owner scoping, not the Appwrite account ID. |
| `project_id` | `UUID`; required; keyword-only | Project UUID used to constrain resource lookup or provider metadata. |

**Declared result:** `RetrievedChunk | None`. The overview above explains the returned value and failure cases.

**Numbered source**

```text
 121 | def _chunk_from_row(
 122 |     *,
 123 |     chunk_id: str | None,
 124 |     text: str | None,
 125 |     metadata: dict[str, Any] | None,
 126 |     allowed_pairs: set[tuple[UUID, UUID]],
 127 |     user_id: UUID,
 128 |     project_id: UUID,
 129 | ) -> RetrievedChunk | None:
 130 |     """Validate one corpus row against the authorized pairs.
 131 |
 132 |     Returns ``None`` for rows with missing metadata or for rows outside
 133 |     the authorized (document, version) pairs — including cross-pairings
 134 |     (a document paired with another document's version) and foreign
 135 |     user/project rows that a broken filter might admit.
 136 |     """
 137 |     if not chunk_id or not text or not metadata:
 138 |         return None
 139 |     try:
 140 |         row_user = UUID(str(metadata["user_id"]))
 141 |         row_project = UUID(str(metadata["project_id"]))
 142 |         row_document = UUID(str(metadata["document_id"]))
 143 |         row_version = UUID(str(metadata["index_version"]))
 144 |         page_number = int(metadata["page"])
 145 |         source = str(metadata["source"])
 146 |         metadata_chunk_id = str(metadata["chunk_id"])
 147 |     except (KeyError, TypeError, ValueError):
 148 |         return None
 149 |     if row_user != user_id or row_project != project_id:
 150 |         return None
 151 |     if (row_document, row_version) not in allowed_pairs:
 152 |         return None
 153 |     if not source or not metadata_chunk_id or page_number < 1:
 154 |         return None
 155 |     return RetrievedChunk(
 156 |         chunk_id=metadata_chunk_id,
 157 |         text=text,
 158 |         page_number=page_number,
 159 |         source=source,
 160 |         document_id=row_document,
 161 |         index_version=row_version,
 162 |         user_id=row_user,
 163 |         project_id=row_project,
 164 |     )
```

**What each line does** (blank lines are visual separators)

| Line | Detailed operation |
| --- | --- |
| L121 | Define `_chunk_from_row`; bind its arguments when called. The body executes only when invoked. |
| L122 | Make every following named parameter keyword-only; callers cannot supply those values positionally. |
| L123 | Declare parameter `chunk_id` with annotation `str \| None`. Caller-supplied chunk id; its uses and transformations are traced below. |
| L124 | Declare parameter `text` with annotation `str \| None`. Text to split, hash, normalize, or embed as shown by this function's body. |
| L125 | Declare parameter `metadata` with annotation `dict[str, Any] \| None`. Caller-supplied metadata; its uses and transformations are traced below. |
| L126 | Declare parameter `allowed_pairs` with annotation `set[tuple[UUID, UUID]]`. Caller-supplied allowed pairs; its uses and transformations are traced below. |
| L127 | Declare parameter `user_id` with annotation `UUID`. Internal PostgreSQL user UUID used for owner scoping, not the Appwrite account ID. |
| L128 | Declare parameter `project_id` with annotation `UUID`. Project UUID used to constrain resource lookup or provider metadata. |
| L129 | Finish/continue the signature; the declared return annotation is `RetrievedChunk \| None`. An annotation documents the contract but does not enforce ordinary Python return values. |
| L130 | Function docstring: descriptive metadata, not an executed processing step. The walkthrough follows the executable body when older wording differs. |
| L132 | Continuation of the function's docstring; no branch, assignment, or provider/database operation executes on this line. |
| L133 | Continuation of the function's docstring; no branch, assignment, or provider/database operation executes on this line. |
| L134 | Continuation of the function's docstring; no branch, assignment, or provider/database operation executes on this line. |
| L135 | Continuation of the function's docstring; no branch, assignment, or provider/database operation executes on this line. |
| L136 | Continuation of the function's docstring; no branch, assignment, or provider/database operation executes on this line. |
| L137 | Evaluate the branch condition: evaluate `not chunk_id or not text or (not metadata)` left-to-right with short-circuit OR: use the first truthy operand, otherwise the last; the result is an operand value, not necessarily a bool. If truthy, enter L139; otherwise skip this indented block and continue after it. |
| L138 | Compute the return value: None (no value). Return that value and end this call; enclosing finally/context-manager cleanup still runs before control reaches the caller. |
| L139 | Enter the protected block; failures are matched against `(KeyError, TypeError, ValueError)` in order. |
| L140 | Evaluate the right-hand side, then bind/store it in `row_user`: `UUID(str(metadata['user_id']))` — Parse or construct a UUID; invalid text raises a conversion error; inputs include `str(metadata['user_id'])` — Convert the input to its string representation. |
| L141 | Evaluate the right-hand side, then bind/store it in `row_project`: `UUID(str(metadata['project_id']))` — Parse or construct a UUID; invalid text raises a conversion error; inputs include `str(metadata['project_id'])` — Convert the input to its string representation. |
| L142 | Evaluate the right-hand side, then bind/store it in `row_document`: `UUID(str(metadata['document_id']))` — Parse or construct a UUID; invalid text raises a conversion error; inputs include `str(metadata['document_id'])` — Convert the input to its string representation. |
| L143 | Evaluate the right-hand side, then bind/store it in `row_version`: `UUID(str(metadata['index_version']))` — Parse or construct a UUID; invalid text raises a conversion error; inputs include `str(metadata['index_version'])` — Convert the input to its string representation. |
| L144 | Evaluate the right-hand side, then bind/store it in `page_number`: `int(metadata['page'])` — Convert the input to an integer (using the optional numeric base). |
| L145 | Evaluate the right-hand side, then bind/store it in `source`: `str(metadata['source'])` — Convert the input to its string representation. |
| L146 | Evaluate the right-hand side, then bind/store it in `metadata_chunk_id`: `str(metadata['chunk_id'])` — Convert the input to its string representation. |
| L147 | Handle `(KeyError, TypeError, ValueError)`; only a matching error from the associated try enters this body. |
| L148 | Compute the return value: None (no value). Return that value and end this call; enclosing finally/context-manager cleanup still runs before control reaches the caller. |
| L149 | Evaluate the branch condition: evaluate `row_user != user_id or row_project != project_id` left-to-right with short-circuit OR: use the first truthy operand, otherwise the last; the result is an operand value, not necessarily a bool. If truthy, enter L151; otherwise skip this indented block and continue after it. |
| L150 | Compute the return value: None (no value). Return that value and end this call; enclosing finally/context-manager cleanup still runs before control reaches the caller. |
| L151 | Evaluate the branch condition: compare whether `(row_document, row_version)` is absent from `allowed_pairs`. If truthy, enter L153; otherwise skip this indented block and continue after it. |
| L152 | Compute the return value: None (no value). Return that value and end this call; enclosing finally/context-manager cleanup still runs before control reaches the caller. |
| L153 | Evaluate the branch condition: evaluate `not source or not metadata_chunk_id or page_number < 1` left-to-right with short-circuit OR: use the first truthy operand, otherwise the last; the result is an operand value, not necessarily a bool. If truthy, enter L155; otherwise skip this indented block and continue after it. |
| L154 | Compute the return value: None (no value). Return that value and end this call; enclosing finally/context-manager cleanup still runs before control reaches the caller. |
| L155 | Compute the return value: `RetrievedChunk` with the arguments detailed below — Construct `RetrievedChunk` with the shown fields; its class/model initialization rules apply. Return that value and end this call; enclosing finally/context-manager cleanup still runs before control reaches the caller. |
| L156 | Supply `chunk_id` = `metadata_chunk_id`.  Evaluate the value as: the current `metadata_chunk_id` value. |
| L157 | Supply `text` = `text`. Text to split, hash, normalize, or embed as shown by this function's body. Evaluate the value as: the current `text` value. |
| L158 | Supply `page_number` = `page_number`.  Evaluate the value as: the current `page_number` value. |
| L159 | Supply `source` = `source`.  Evaluate the value as: the current `source` value. |
| L160 | Supply `document_id` = `row_document`. Document UUID; filenames do not establish document identity. Evaluate the value as: the current `row_document` value. |
| L161 | Supply `index_version` = `row_version`. UUID of one document's vector-index namespace, separate from its active publication pointer. Evaluate the value as: the current `row_version` value. |
| L162 | Supply `user_id` = `row_user`. Internal PostgreSQL user UUID used for owner scoping, not the Appwrite account ID. Evaluate the value as: the current `row_user` value. |
| L163 | Supply `project_id` = `row_project`. Project UUID used to constrain resource lookup or provider metadata. Evaluate the value as: the current `row_project` value. |
| L164 | Close the expression/container begun at L156; this delimiter adds no separate operation. The enclosing call/assignment uses the completed value. |

<!-- END LINE WALKTHROUGH -->

### `merge_hybrid_scores(*, chunks, bm25_scores: dict[str, float], dense_scores: dict[str, float]) -> list[tuple[RetrievedChunk, float]]`

**Arguments:** Validated chunks, raw sparse scores, dense similarities keyed by chunk ID. **Returns:** All `(chunk, combined_score)` pairs sorted best-first. **Work:** Normalizes BM25 by its maximum when positive, otherwise uses zero; missing branch scores are zero. Combines `0.5 * dense + 0.5 * sparse`, then stable-sorts descending. Does not limit result count or convert distances itself.

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-merge-hybrid-scores"></a>

#### Line-by-line execution

[Current source: lines 168–190](../../../../Backend/app/rag/retrieval.py#L167-L189). Line numbers below are file line numbers, not a separate example.

**Parameters and binding**

| Parameter | Type / default | Meaning |
| --- | --- | --- |
| `chunks` | `Sequence[RetrievedChunk]`; required; keyword-only | PDF text chunks with the metadata required by this operation. |
| `bm25_scores` | `dict[str, float]`; required; keyword-only | Caller-supplied bm25 scores; each read, transformation, and validation is traced below. |
| `dense_scores` | `dict[str, float]`; required; keyword-only | Caller-supplied dense scores; each read, transformation, and validation is traced below. |

**Declared result:** `list[tuple[RetrievedChunk, float]]`. The overview above explains the returned value and failure cases.

**Numbered source**

```text
 167 | def merge_hybrid_scores(
 168 |     *,
 169 |     chunks: Sequence[RetrievedChunk],
 170 |     bm25_scores: dict[str, float],
 171 |     dense_scores: dict[str, float],
 172 | ) -> list[tuple[RetrievedChunk, float]]:
 173 |     """Rank chunks with the preserved 0.5/0.5 hybrid merger (best first).
 174 |
 175 |     ``bm25_scores`` are normalized by their maximum (zero when the
 176 |     maximum is not positive); ``dense_scores`` carry the
 177 |     ``1 / (1 + distance)`` similarity (missing candidates score zero).
 178 |     """
 179 |     max_bm25 = max(bm25_scores.values()) if bm25_scores else 1.0
 180 |     scored: list[tuple[RetrievedChunk, float]] = []
 181 |     for chunk in chunks:
 182 |         dense_sim = dense_scores.get(chunk.chunk_id, 0.0)
 183 |         sparse_sim = (
 184 |             bm25_scores.get(chunk.chunk_id, 0.0) / max_bm25 if max_bm25 > 0 else 0.0
 185 |         )
 186 |         combined = 0.5 * dense_sim + 0.5 * sparse_sim
 187 |         scored.append((chunk, combined))
 188 |     scored.sort(key=lambda item: item[1], reverse=True)
 189 |     return scored
```

**What each line does** (blank lines are visual separators)

| Line | Detailed operation |
| --- | --- |
| L167 | Define `merge_hybrid_scores`; bind its arguments when called. The body executes only when invoked. |
| L168 | Make every following named parameter keyword-only; callers cannot supply those values positionally. |
| L169 | Declare parameter `chunks` with annotation `Sequence[RetrievedChunk]`. PDF text chunks with the metadata required by this operation. |
| L170 | Declare parameter `bm25_scores` with annotation `dict[str, float]`. Caller-supplied bm25 scores; its uses and transformations are traced below. |
| L171 | Declare parameter `dense_scores` with annotation `dict[str, float]`. Caller-supplied dense scores; its uses and transformations are traced below. |
| L172 | Finish/continue the signature; the declared return annotation is `list[tuple[RetrievedChunk, float]]`. An annotation documents the contract but does not enforce ordinary Python return values. |
| L173 | Function docstring: descriptive metadata, not an executed processing step. The walkthrough follows the executable body when older wording differs. |
| L175 | Continuation of the function's docstring; no branch, assignment, or provider/database operation executes on this line. |
| L176 | Continuation of the function's docstring; no branch, assignment, or provider/database operation executes on this line. |
| L177 | Continuation of the function's docstring; no branch, assignment, or provider/database operation executes on this line. |
| L178 | Continuation of the function's docstring; no branch, assignment, or provider/database operation executes on this line. |
| L179 | Evaluate the right-hand side, then bind/store it in `max_bm25`: check `bm25_scores`; when true use `max(bm25_scores.values())` — Choose the largest supplied value; nested min/max calls implement the stated bound, otherwise `1.0` (only the selected branch is evaluated). |
| L180 | Evaluate the right-hand side, then bind/store it in `scored`: build a list containing no items. |
| L181 | Iterate `chunks` (the current `chunks` value), assigning each item to `chunk`. Execute the indented body once per item; an empty iterable skips it. |
| L182 | Evaluate the right-hand side, then bind/store it in `dense_sim`: `dense_scores.get(chunk.chunk_id, 0.0)` — Look up `chunk.chunk_id` in `dense_scores`, using `0.0` when the key is absent (an existing null value is not replaced). |
| L183 | Evaluate the right-hand side, then bind/store it in `sparse_sim`: check `max_bm25 > 0`; when true use divide `bm25_scores.get(chunk.chunk_id, 0.0)` and `max_bm25`, following the parentheses/operator precedence shown in `bm25_scores.get(chunk.chunk_id, 0.0) / max_bm25`, otherwise `0.0` (only the selected branch is evaluated). |
| L184 | `bm25_scores.get(chunk.chunk_id, 0.0)` — Look up `chunk.chunk_id` in `bm25_scores`, using `0.0` when the key is absent (an existing null value is not replaced). |
| L185 | Close the parenthesized expression; delimiters only group the preceding operation. |
| L186 | Evaluate the right-hand side, then bind/store it in `combined`: add/concatenate `0.5 * dense_sim` and `0.5 * sparse_sim`, following the parentheses/operator precedence shown in `0.5 * dense_sim + 0.5 * sparse_sim`. |
| L187 | `scored.append((chunk, combined))` — Append one object to the mutable list in place. The return value is not assigned here. |
| L188 | `scored.sort(key=lambda item: item[1], reverse=True)` — Invoke `scored.sort` with the shown inputs and use its result; see the function overview for its role in this flow. The return value is not assigned here. |
| L189 | Compute the return value: the current `scored` value. Return that value and end this call; enclosing finally/context-manager cleanup still runs before control reaches the caller. |

<!-- END LINE WALKTHROUGH -->

### `_is_embedding_provider_error(exc: BaseException) -> bool`

**Arguments:** Caught error. **Returns:** Whether it is `EmbeddingProviderError`. **Work:** Imports the type lazily, returns false if that import fails, otherwise uses `isinstance`.

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk--is-embedding-provider-error"></a>

#### Line-by-line execution

[Current source: lines 193–199](../../../../Backend/app/rag/retrieval.py#L192-L198). Line numbers below are file line numbers, not a separate example.

**Parameters and binding**

| Parameter | Type / default | Meaning |
| --- | --- | --- |
| `exc` | `BaseException`; required; positional or keyword | Caller-supplied exc; each read, transformation, and validation is traced below. |

**Declared result:** `bool`. The overview above explains the returned value and failure cases.

**Numbered source**

```text
 192 | def _is_embedding_provider_error(exc: BaseException) -> bool:
 193 |     """True when ``exc`` is A4's embedding-provider failure type."""
 194 |     try:
 195 |         from app.rag.embeddings import EmbeddingProviderError
 196 |     except ImportError:
 197 |         return False
 198 |     return isinstance(exc, EmbeddingProviderError)
```

**What each line does** (blank lines are visual separators)

| Line | Detailed operation |
| --- | --- |
| L192 | Define `_is_embedding_provider_error`; bind its arguments when called. The body executes only when invoked. |
| L193 | Function docstring: descriptive metadata, not an executed processing step. The walkthrough follows the executable body when older wording differs. |
| L194 | Enter the protected block; failures are matched against `ImportError` in order. |
| L195 | Import `EmbeddingProviderError` from `app.rag.embeddings`; inside a function this import is deferred until this path is reached. |
| L196 | Handle `ImportError`; only a matching error from the associated try enters this body. |
| L197 | Compute the return value: `False`. Return that value and end this call; enclosing finally/context-manager cleanup still runs before control reaches the caller. |
| L198 | Compute the return value: `isinstance(exc, EmbeddingProviderError)` — Check the runtime type against the supplied class or tuple of classes. Return that value and end this call; enclosing finally/context-manager cleanup still runs before control reaches the caller. |

<!-- END LINE WALKTHROUGH -->

### `_embed_query(embedder: Embedder, question: str) -> list[float]`

**Arguments:** Embedding callable and question. **Returns:** First vector from `embedder([question])`. **Work:** Converts recognized embedding-provider failures into `IndexUnavailableError` with their cause. Other errors, including an empty/malformed injected result, propagate unchanged; vector validation is the embedder's job.

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk--embed-query"></a>

#### Line-by-line execution

[Current source: lines 202–211](../../../../Backend/app/rag/retrieval.py#L201-L210). Line numbers below are file line numbers, not a separate example.

**Parameters and binding**

| Parameter | Type / default | Meaning |
| --- | --- | --- |
| `embedder` | `Embedder`; required; positional or keyword | Embedding collaborator; the function selects its default only where explicitly shown. |
| `question` | `str`; required; positional or keyword | Current user question, separate from historical messages and PDF evidence. |

**Declared result:** `list[float]`. The overview above explains the returned value and failure cases.

**Numbered source**

```text
 201 | def _embed_query(embedder: Embedder, question: str) -> list[float]:
 202 |     """Embed the query, mapping provider outages to 503 (retryable)."""
 203 |     try:
 204 |         return embedder([question])[0]
 205 |     except Exception as exc:
 206 |         if _is_embedding_provider_error(exc):
 207 |             raise IndexUnavailableError(
 208 |                 f"embedding provider unavailable: {exc}"
 209 |             ) from exc
 210 |         raise
```

**What each line does** (blank lines are visual separators)

| Line | Detailed operation |
| --- | --- |
| L201 | Define `_embed_query`; bind its arguments when called. The body executes only when invoked. |
| L202 | Function docstring: descriptive metadata, not an executed processing step. The walkthrough follows the executable body when older wording differs. |
| L203 | Enter the protected block; failures are matched against `Exception` in order. |
| L204 | Compute the return value: look up index/key `0` in `embedder([question])`; a missing key or out-of-range index raises. Return that value and end this call; enclosing finally/context-manager cleanup still runs before control reaches the caller. |
| L205 | Handle `Exception` and bind it to `exc`; only a matching error from the associated try enters this body. |
| L206 | Evaluate the branch condition: `_is_embedding_provider_error(exc)` — Call [_is_embedding_provider_error](#walk--is-embedding-provider-error) with the shown inputs; its own walkthrough describes the delegated branches, side effects, and result. If truthy, enter L208; otherwise skip this indented block and continue after it. |
| L207 | Raise `IndexUnavailableError(f'embedding provider unavailable: {exc}')`; stop the normal path and transfer control to the nearest matching exception handler. Explicitly chain `exc` as its cause. |
| L208 | Supply positional argument 1 to `IndexUnavailableError`: format a string by inserting `exc` into the literal text; !r uses repr, and this formatting does not escape or redact values. |
| L209 | Contribute the current `exc` value to the expression being assembled. |
| L210 | Re-raise the currently handled exception with its traceback; no replacement result is returned. |

<!-- END LINE WALKTHROUGH -->

### `retrieve_context(*, question: str, user_id: UUID, project_id: UUID, authorized_sources, collection=None, embedder=None, best_n=4) -> list[RetrievedChunk]`

- **Arguments:** Question, authenticated scope, exact authorized-source snapshot, optional collection/embedder collaborators, result slice size.
- **Returns:** Best-ranked validated chunks, normally up to four.
- **Work:** Rejects empty sources, builds one filter and allowed-pair set, resolves collaborators, and loads the scoped corpus with `collection.get(where=where)`. Zips IDs/documents/metadata (unequal arrays truncate to the shortest), validates each row, and fails with `IndexUnavailableError` if none remain. Builds a BM25 corpus from those chunks and scores the question. Embeds the question, then calls `collection.query` with the **same filter** and up to `min(10, valid_chunk_count)` dense candidates. Converts first-query distances to `1 / (1 + distance)`, merges scores, and slices `[:best_n]`.
- **Scope/error details:** Only corpus-validated chunks can appear in the result; unexpected dense IDs cannot add foreign text. Dense score entries themselves are not reparsed as chunks. Collection/query errors and malformed distance payloads are not globally wrapped here. `best_n` is used as a Python slice without positive-bound validation. Supplying missing/wrong-type owner IDs cannot match valid parsed row UUIDs; normal callers provide both explicitly. No SQL writes or prompt history are involved.

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-retrieve-context"></a>

#### Line-by-line execution

[Current source: lines 214–292](../../../../Backend/app/rag/retrieval.py#L213-L296). Line numbers below are file line numbers, not a separate example.

**Parameters and binding**

| Parameter | Type / default | Meaning |
| --- | --- | --- |
| `question` | `str`; required; keyword-only | Current user question, separate from historical messages and PDF evidence. |
| `user_id` | `UUID`; required; keyword-only | Internal PostgreSQL user UUID used for owner scoping, not the Appwrite account ID. |
| `project_id` | `UUID`; required; keyword-only | Project UUID used to constrain resource lookup or provider metadata. |
| `authorized_sources` | `Sequence[AuthorizedSource]`; required; keyword-only | Exact authorized document/version pairs; these bound the evidence search. |
| `collection` | `Any \| None`; default `None`; keyword-only | Injected Qdrant-compatible collection; null selects the default when implemented. |
| `embedder` | `Embedder \| None`; default `None`; keyword-only | Embedding collaborator; the function selects its default only where explicitly shown. |
| `best_n` | `int`; default `BEST_N`; keyword-only | Caller-supplied best n; each read, transformation, and validation is traced below. |

**Declared result:** `list[RetrievedChunk]`. The overview above explains the returned value and failure cases.

**Numbered source**

```text
 213 | def retrieve_context(
 214 |     *,
 215 |     question: str,
 216 |     user_id: UUID,
 217 |     project_id: UUID,
 218 |     authorized_sources: Sequence[AuthorizedSource],
 219 |     collection: Any | None = None,
 220 |     embedder: Embedder | None = None,
 221 |     best_n: int = BEST_N,
 222 | ) -> list[RetrievedChunk]:
 223 |     """Retrieve the best ``best_n`` chunks from authorized sources.
 224 |
 225 |     Both branches (BM25 corpus load and dense query) use the identical
 226 |     exact-pair filter from :func:`build_retrieval_where`, and every
 227 |     corpus row is re-validated against the authorized pairs before
 228 |     scoring.
 229 |     """
 230 |     if not authorized_sources:
 231 |         raise NoReadySourcesError(
 232 |             "No completed documents are available to answer this question."
 233 |         )
 234 |     where = build_retrieval_where(
 235 |         user_id=user_id,
 236 |         project_id=project_id,
 237 |         authorized_sources=authorized_sources,
 238 |     )
 239 |     allowed_pairs = {
 240 |         (source.document_id, source.index_version) for source in authorized_sources
 241 |     }
 242 |     embedder = embedder or default_embedder
 243 |     try:
 244 |         collection = collection or get_qdrant_collection()
 245 |         data = collection.get(where=where)
 246 |     except Exception as exc:
 247 |         raise IndexUnavailableError("Vector index is unavailable. Please retry.") from exc
 248 |     chunks: list[RetrievedChunk] = []
 249 |     for chunk_id, text, metadata in zip(
 250 |         data.get("ids") or [],
 251 |         data.get("documents") or [],
 252 |         data.get("metadatas") or [],
 253 |     ):
 254 |         chunk = _chunk_from_row(
 255 |             chunk_id=chunk_id,
 256 |             text=text,
 257 |             metadata=metadata,
 258 |             allowed_pairs=allowed_pairs,
 259 |             user_id=user_id,
 260 |             project_id=project_id,
 261 |         )
 262 |         if chunk is not None:
 263 |             chunks.append(chunk)
 264 |     if not chunks:
 265 |         raise IndexUnavailableError(
 266 |             "Retrieved no content from the authorized sources yet. "
 267 |             "Please retry shortly."
 268 |         )
 269 |
 270 |     corpus = [
 271 |         {"id": chunk.chunk_id, "text": chunk.text, "metadata": {"source": chunk.source, "page": chunk.page_number, "chunk_id": chunk.chunk_id}}
 272 |         for chunk in chunks
 273 |     ]
 274 |     bm25 = BM25Retriever(corpus)
 275 |     bm25_scores = bm25.get_scores(question)
 276 |
 277 |     query_vector = _embed_query(embedder, question)
 278 |     try:
 279 |         vector_results = collection.query(
 280 |             query_embeddings=[query_vector],
 281 |             n_results=min(DENSE_CANDIDATES, len(chunks)),
 282 |             where=where,
 283 |         )
 284 |     except Exception as exc:
 285 |         raise IndexUnavailableError("Vector search is unavailable. Please retry.") from exc
 286 |     dense_scores: dict[str, float] = {}
 287 |     if vector_results and vector_results.get("ids"):
 288 |         for identifier, distance in zip(
 289 |             vector_results["ids"][0], vector_results["distances"][0]
 290 |         ):
 291 |             dense_scores[identifier] = 1.0 / (1.0 + distance)
 292 |
 293 |     scored = merge_hybrid_scores(
 294 |         chunks=chunks, bm25_scores=bm25_scores, dense_scores=dense_scores
 295 |     )
 296 |     return [chunk for chunk, _score in scored[:best_n]]
```

**What each line does** (blank lines are visual separators)

| Line | Detailed operation |
| --- | --- |
| L213 | Define `retrieve_context`; bind its arguments when called. The body executes only when invoked. |
| L214 | Make every following named parameter keyword-only; callers cannot supply those values positionally. |
| L215 | Declare parameter `question` with annotation `str`. Current user question, separate from historical messages and PDF evidence. |
| L216 | Declare parameter `user_id` with annotation `UUID`. Internal PostgreSQL user UUID used for owner scoping, not the Appwrite account ID. |
| L217 | Declare parameter `project_id` with annotation `UUID`. Project UUID used to constrain resource lookup or provider metadata. |
| L218 | Declare parameter `authorized_sources` with annotation `Sequence[AuthorizedSource]`. Exact authorized document/version pairs; these bound the evidence search. |
| L219 | Declare parameter `collection` with annotation `Any \| None`. Injected Qdrant-compatible collection; null selects the default when implemented. |
| L220 | Declare parameter `embedder` with annotation `Embedder \| None`. Embedding collaborator; the function selects its default only where explicitly shown. |
| L221 | Declare parameter `best_n` with annotation `int`. Caller-supplied best n; its uses and transformations are traced below. |
| L222 | Finish/continue the signature; the declared return annotation is `list[RetrievedChunk]`. An annotation documents the contract but does not enforce ordinary Python return values. |
| L223 | Function docstring: descriptive metadata, not an executed processing step. The walkthrough follows the executable body when older wording differs. |
| L225 | Continuation of the function's docstring; no branch, assignment, or provider/database operation executes on this line. |
| L226 | Continuation of the function's docstring; no branch, assignment, or provider/database operation executes on this line. |
| L227 | Continuation of the function's docstring; no branch, assignment, or provider/database operation executes on this line. |
| L228 | Continuation of the function's docstring; no branch, assignment, or provider/database operation executes on this line. |
| L229 | Continuation of the function's docstring; no branch, assignment, or provider/database operation executes on this line. |
| L230 | Evaluate the branch condition: invert the truthiness of `authorized_sources`. If truthy, enter L232; otherwise skip this indented block and continue after it. |
| L231 | Raise `NoReadySourcesError('No completed documents are available to answer this question.')`; stop the normal path and transfer control to the nearest matching exception handler. |
| L232 | Supply positional argument 1 to `NoReadySourcesError`: `'No completed documents are available to answer this question.'`. |
| L233 | Close the expression/container begun at L232; this delimiter adds no separate operation. The enclosing call/assignment uses the completed value. |
| L234 | Evaluate the right-hand side, then bind/store it in `where`: `build_retrieval_where(user_id=user_id, project_id=project_id, authorized_sources=authorized_sources)` — Call [build_retrieval_where](#walk-build-retrieval-where) with the shown inputs; its own walkthrough describes the delegated branches, side effects, and result. |
| L235 | Supply `user_id` = `user_id`. Internal PostgreSQL user UUID used for owner scoping, not the Appwrite account ID. Evaluate the value as: the current `user_id` value. |
| L236 | Supply `project_id` = `project_id`. Project UUID used to constrain resource lookup or provider metadata. Evaluate the value as: the current `project_id` value. |
| L237 | Supply `authorized_sources` = `authorized_sources`. Exact authorized document/version pairs; these bound the evidence search. Evaluate the value as: the current `authorized_sources` value. |
| L238 | Close the expression/container begun at L235; this delimiter adds no separate operation. The enclosing call/assignment uses the completed value. |
| L239 | Evaluate the right-hand side, then bind/store it in `allowed_pairs`: iterate `authorized_sources`, binding each item to `source`; produce `(source.document_id, source.index_version)` into a set of unique values. |
| L240 | Contribute build a tuple containing `source.document_id`, `source.index_version` to the expression being assembled. |
| L241 | Close the parenthesized expression; delimiters only group the preceding operation. |
| L243 | Evaluate the right-hand side, then bind/store it in `collection`: evaluate `collection or get_qdrant_collection()` left-to-right with short-circuit OR: use the first truthy operand, otherwise the last; the result is an operand value, not necessarily a bool. |
| L242 | Evaluate the right-hand side, then bind/store it in `embedder`: evaluate `embedder or default_embedder` left-to-right with short-circuit OR: use the first truthy operand, otherwise the last; the result is an operand value, not necessarily a bool. |
| L244 | Evaluate the right-hand side, then bind/store it in `data`: `collection.get(where=where)` — Load Qdrant records matching the supplied exact metadata filter and requested fields. |
| L248 | Evaluate the right-hand side, then bind/store it in `chunks`: build a list containing no items. |
| L249 | Iterate `zip(data.get('ids') or [], data.get('documents') or [], data.get('metadatas') or [])` (`zip(data.get('ids') or [], data.get('documents') or [], data.get('metadatas') or [])` — Pair corresponding iterable items in order; ordinary zip stops at the shortest input), assigning each item to `(chunk_id, text, metadata)`. Execute the indented body once per item; an empty iterable skips it. |
| L250 | `data.get('ids')` — Look up `'ids'` in `data`, using None when the key is absent (an existing null value is not replaced). |
| L251 | `data.get('documents')` — Look up `'documents'` in `data`, using None when the key is absent (an existing null value is not replaced). |
| L252 | `data.get('metadatas')` — Look up `'metadatas'` in `data`, using None when the key is absent (an existing null value is not replaced). |
| L253 | Close the expression/container begun at L248; this delimiter adds no separate operation. The enclosing call/assignment uses the completed value. |
| L254 | Evaluate the right-hand side, then bind/store it in `chunk`: `_chunk_from_row(chunk_id=chunk_id, text=text, metadata=metadata, allowed_pairs=allowed_pairs, user_id=user_id, project_id=project_id)` — Call [_chunk_from_row](#walk--chunk-from-row) with the shown inputs; its own walkthrough describes the delegated branches, side effects, and result. |
| L255 | Supply `chunk_id` = `chunk_id`.  Evaluate the value as: the current `chunk_id` value. |
| L256 | Supply `text` = `text`. Text to split, hash, normalize, or embed as shown by this function's body. Evaluate the value as: the current `text` value. |
| L257 | Supply `metadata` = `metadata`.  Evaluate the value as: the current `metadata` value. |
| L258 | Supply `allowed_pairs` = `allowed_pairs`.  Evaluate the value as: the current `allowed_pairs` value. |
| L259 | Supply `user_id` = `user_id`. Internal PostgreSQL user UUID used for owner scoping, not the Appwrite account ID. Evaluate the value as: the current `user_id` value. |
| L260 | Supply `project_id` = `project_id`. Project UUID used to constrain resource lookup or provider metadata. Evaluate the value as: the current `project_id` value. |
| L261 | Close the expression/container begun at L253; this delimiter adds no separate operation. The enclosing call/assignment uses the completed value. |
| L262 | Evaluate the branch condition: compare whether `chunk` is not the same object as `None`. If truthy, enter L262; otherwise skip this indented block and continue after it. |
| L263 | `chunks.append(chunk)` — Append one object to the mutable list in place. The return value is not assigned here. |
| L264 | Evaluate the branch condition: invert the truthiness of `chunks`. If truthy, enter L264; otherwise skip this indented block and continue after it. |
| L265 | Raise `IndexUnavailableError('Retrieved no content from the authorized sources yet. Please retry shortly.')`; stop the normal path and transfer control to the nearest matching exception handler. |
| L266 | Supply positional argument 1 to `IndexUnavailableError`: `'Retrieved no content from the authorized sources yet. Please retry shortly.'`. |
| L267 | Supply positional argument 1 to `IndexUnavailableError`: `'Retrieved no content from the authorized sources yet. Please retry shortly.'`. |
| L268 | Close the expression/container begun at L264; this delimiter adds no separate operation. The enclosing call/assignment uses the completed value. |
| L270 | Evaluate the right-hand side, then bind/store it in `corpus`: iterate `chunks`, binding each item to `chunk`; produce `{'id': chunk.chunk_id, 'text': chunk.text, 'metadata': {'source': chunk.source, 'page': chunk.page_number, 'chunk_id': chunk.chunk_id}}` into a new list. |
| L271 | Add mapping entry `'id'`: the `chunk_id` attribute of `chunk`. Add mapping entry `'text'`: the `text` attribute of `chunk`. Add mapping entry `'metadata'`: build a dictionary from the shown key/value entries, evaluating values now; ** entries expand another mapping. |
| L272 | Contribute the current `chunk` value to the expression being assembled. |
| L273 | Close the expression/container begun at L269; this delimiter adds no separate operation. The enclosing call/assignment uses the completed value. |
| L274 | Evaluate the right-hand side, then bind/store it in `bm25`: `BM25Retriever(corpus)` — Construct `BM25Retriever` with the shown fields; its class/model initialization rules apply. |
| L275 | Evaluate the right-hand side, then bind/store it in `bm25_scores`: `bm25.get_scores(question)` — Invoke `bm25.get_scores` with the shown inputs and use its result; see the function overview for its role in this flow. |
| L277 | Evaluate the right-hand side, then bind/store it in `query_vector`: `_embed_query(embedder, question)` — Call [_embed_query](#walk--embed-query) with the shown inputs; its own walkthrough describes the delegated branches, side effects, and result. |
| L278 | Evaluate the right-hand side, then bind/store it in `vector_results`: `collection.query(query_embeddings=[query_vector], n_results=min(DENSE_CANDIDATES, len(chunks)), where=where)` — Run a dense Qdrant nearest-neighbor query using the supplied vectors, exact metadata filter, and requested result fields. |
| L279 | Supply `query_embeddings` = `[query_vector]`.  Evaluate the value as: build a list containing `query_vector`. |
| L280 | Supply `n_results` = `min(DENSE_CANDIDATES, len(chunks))`.  Evaluate the value as: `min(DENSE_CANDIDATES, len(chunks))` — Choose the smallest supplied value; nested min/max calls implement the stated bound; inputs include `len(chunks)` — Count the items/characters in the supplied container/string. |
| L281 | Supply `where` = `where`.  Evaluate the value as: the current `where` value. |
| L282 | Close the expression/container begun at L277; this delimiter adds no separate operation. The enclosing call/assignment uses the completed value. |
| L286 | Evaluate the right-hand side, then bind/store it in `dense_scores`: create an empty dictionary. |
| L287 | Evaluate the branch condition: evaluate `vector_results and vector_results.get('ids')` left-to-right with short-circuit AND: stop at the first falsy operand, otherwise use the last; the result is an operand value, not necessarily a bool. If truthy, enter L284; otherwise skip this indented block and continue after it. |
| L288 | Iterate `zip(vector_results['ids'][0], vector_results['distances'][0])` (`zip(vector_results['ids'][0], vector_results['distances'][0])` — Pair corresponding iterable items in order; ordinary zip stops at the shortest input), assigning each item to `(identifier, distance)`. Execute the indented body once per item; an empty iterable skips it. |
| L289 | Supply positional argument 1 to `zip`: look up index/key `0` in `vector_results['ids']`; a missing key or out-of-range index raises. |
| L290 | Close the expression/container begun at L284; this delimiter adds no separate operation. The enclosing call/assignment uses the completed value. |
| L291 | Evaluate the right-hand side, then bind/store it in `dense_scores[identifier]`: divide `1.0` and `1.0 + distance`, following the parentheses/operator precedence shown in `1.0 / (1.0 + distance)`. |
| L293 | Evaluate the right-hand side, then bind/store it in `scored`: `merge_hybrid_scores(chunks=chunks, bm25_scores=bm25_scores, dense_scores=dense_scores)` — Call [merge_hybrid_scores](#walk-merge-hybrid-scores) with the shown inputs; its own walkthrough describes the delegated branches, side effects, and result. |
| L294 | Supply `chunks` = `chunks`. PDF text chunks with the metadata required by this operation. Evaluate the value as: the current `chunks` value. Supply `bm25_scores` = `bm25_scores`.  Evaluate the value as: the current `bm25_scores` value. Supply `dense_scores` = `dense_scores`.  Evaluate the value as: the current `dense_scores` value. |
| L295 | Close the expression/container begun at L289; this delimiter adds no separate operation. The enclosing call/assignment uses the completed value. |
| L296 | Compute the return value: iterate `scored[:best_n]`, binding each item to `(chunk, _score)`; produce `chunk` into a new list. Return that value and end this call; enclosing finally/context-manager cleanup still runs before control reaches the caller. |

<!-- END LINE WALKTHROUGH -->
