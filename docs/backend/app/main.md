# `app/main.py`

[Source](../../../Backend/app/main.py) · [Backend index](../README.md)

Creates the synchronous FastAPI application exported as `app` (title `DocuMind Backend`, version `2.0.0`). Importing the module first loads the repository-root application environment, then registers the user, project, document/job, [direct upload](api/uploads.md), conversation, message, and [saved-note](api/notes.md) routers. Provider clients and database connections are resolved later by dependencies.

## Configuration and middleware

`CORS_FROM_FRONTEND` is split on commas or newlines, stripped, stripped of a trailing slash, and empty entries are discarded. Its default allows `http://localhost:3000` and `http://127.0.0.1:3000`; separately hosted frontends add their exact production origin (for example `https://your-app.vercel.app`). `CORS_ORIGINS` is a legacy alias used only when `CORS_FROM_FRONTEND` is empty. Optional `CORS_FROM_FRONTEND_REGEX` (legacy `CORS_ORIGIN_REGEX`) matches dynamic hosts such as Vercel preview deployments. CORS allows all methods and headers, caches preflight responses for 600 seconds, and sets `allow_credentials=False` because the API authenticates through JWTs or scoped upload tickets. FastAPI supplies its usual OpenAPI, Swagger, and ReDoc endpoints.

## Functions

### `read_root() -> dict[str, str]`

- **Arguments:** None; registered as public `GET /`.
- **Returns:** `{"message": "Welcome to DocuMind API"}`.
- **Work:** Constructs the response dictionary directly. It performs no authentication, database query, or provider request.

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-read-root"></a>

#### Line-by-line execution

[Current source: lines 50–52](../../../Backend/app/main.py#L50-L52). Line numbers below are file line numbers, not a separate example.

**Parameters and binding**

No parameters.

**Declared result:** `dict[str, str]`. The overview above explains the returned value and failure cases.

**Numbered source**

```text
  50 | @app.get("/")
  51 | def read_root() -> dict[str, str]:
  52 |     return {"message": "Welcome to DocuMind API"}
```

**What each line does** (blank lines are visual separators)

| Line | Detailed operation |
| --- | --- |
| L50 | Register the public root GET handler. |
| L51 | Define the synchronous handler, with no dependencies or input. |
| L52 | Return the welcome message as JSON. |

<!-- END LINE WALKTHROUGH -->

### `health_check() -> dict[str, object]`

- **Arguments:** None; registered as public `GET /health`.
- **Returns:** `status: "healthy"` and a `config` object containing `groq_api_key_loaded` and `qdrant_url_loaded` booleans.
- **Work:** Reads `GROQ_API_KEY` and `QDRANT_URL` from the process environment and converts their presence/nonempty value to `bool`. These are configuration-presence indicators; the function does not contact Groq, Qdrant, PostgreSQL, or Appwrite.

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-health-check"></a>

#### Line-by-line execution

[Current source: lines 55–63](../../../Backend/app/main.py#L55-L63). Line numbers below are file line numbers, not a separate example.

**Parameters and binding**

No parameters.

**Declared result:** `dict[str, object]`. The overview above explains the returned value and failure cases.

**Numbered source**

```text
  55 | @app.get("/health")
  56 | def health_check() -> dict[str, object]:
  57 |     return {
  58 |         "status": "healthy",
  59 |         "config": {
  60 |             "groq_api_key_loaded": bool(os.getenv("GROQ_API_KEY")),
  61 |             "qdrant_url_loaded": bool(os.getenv("QDRANT_URL")),
  62 |         },
  63 |     }
```

**What each line does** (blank lines are visual separators)

| Line | Detailed operation |
| --- | --- |
| L55 | Register the public health GET handler. |
| L56 | Define the synchronous handler with a dictionary result. |
| L57 | Construct its response. |
| L58 | Report the application's static liveness status. |
| L59 | Start the configuration-presence object. |
| L60 | Report whether `GROQ_API_KEY` is nonempty, without exposing it. |
| L61 | Report whether `QDRANT_URL` is nonempty. |
| L62 | Finish the configuration object. |
| L63 | Return the assembled response. |

<!-- END LINE WALKTHROUGH -->
