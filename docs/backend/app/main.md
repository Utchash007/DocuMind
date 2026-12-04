# `app/main.py`

[Source](../../../Backend/app/main.py) · [Backend index](../README.md)

Creates the synchronous FastAPI application exported as `app` (title `DocuMind Backend`, version `2.0.0`). Importing the module first loads the repository-root application environment, then registers the user, project, document/job, conversation, message, and [saved-note](api/notes.md) routers. Provider clients and database connections are resolved later by dependencies.

## Configuration and middleware

`CORS_FROM_FRONTEND` is split on commas or newlines, stripped, stripped of a trailing slash, and empty entries are discarded. Its default allows `http://localhost:3000` and `http://127.0.0.1:3000`; separately hosted frontends add their exact production origin (for example `https://your-app.vercel.app`). `CORS_ORIGINS` is a legacy alias used only when `CORS_FROM_FRONTEND` is empty. Optional `CORS_FROM_FRONTEND_REGEX` (legacy `CORS_ORIGIN_REGEX`) matches dynamic hosts such as Vercel preview deployments. CORS allows all methods and headers, caches preflight responses for 600 seconds, and sets `allow_credentials=False` because the API authenticates with bearer JWTs rather than browser cookies. FastAPI supplies its usual OpenAPI, Swagger, and ReDoc endpoints.

## Functions

### `read_root() -> dict[str, str]`

- **Arguments:** None; registered as public `GET /`.
- **Returns:** `{"message": "Welcome to DocuMind API"}`.
- **Work:** Constructs the response dictionary directly. It performs no authentication, database query, or provider request.

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-read-root"></a>

#### Line-by-line execution

[Current source: lines 48–50](../../../Backend/app/main.py#L48-L50). Line numbers below are file line numbers, not a separate example.

**Parameters and binding**

No parameters.

**Declared result:** `dict[str, str]`. The overview above explains the returned value and failure cases.

**Numbered source**

```text
  48 | @app.get("/")
  49 | def read_root() -> dict[str, str]:
  50 |     return {"message": "Welcome to DocuMind API"}
```

**What each line does** (blank lines are visual separators)

| Line | Detailed operation |
| --- | --- |
| L48 | Register the public root GET handler. |
| L49 | Define the synchronous handler, with no dependencies or input. |
| L50 | Return the welcome message as JSON. |

<!-- END LINE WALKTHROUGH -->

### `health_check() -> dict[str, object]`

- **Arguments:** None; registered as public `GET /health`.
- **Returns:** `status: "healthy"` and a `config` object containing `groq_api_key_loaded` and `chroma_host_loaded` booleans.
- **Work:** Reads `GROQ_API_KEY` and `CHROMA_HOST` from the process environment and converts their presence/nonempty value to `bool`. These are configuration-presence indicators; the function does not contact Groq, Chroma, PostgreSQL, or Appwrite.

<!-- BEGIN LINE WALKTHROUGH -->
<a id="walk-health-check"></a>

#### Line-by-line execution

[Current source: lines 53–61](../../../Backend/app/main.py#L53-L61). Line numbers below are file line numbers, not a separate example.

**Parameters and binding**

No parameters.

**Declared result:** `dict[str, object]`. The overview above explains the returned value and failure cases.

**Numbered source**

```text
  53 | @app.get("/health")
  54 | def health_check() -> dict[str, object]:
  55 |     return {
  56 |         "status": "healthy",
  57 |         "config": {
  58 |             "groq_api_key_loaded": bool(os.getenv("GROQ_API_KEY")),
  59 |             "chroma_host_loaded": bool(os.getenv("CHROMA_HOST")),
  60 |         },
  61 |     }
```

**What each line does** (blank lines are visual separators)

| Line | Detailed operation |
| --- | --- |
| L53 | Register the public health GET handler. |
| L54 | Define the synchronous handler with a dictionary result. |
| L55 | Construct its response. |
| L56 | Report the application's static liveness status. |
| L57 | Start the configuration-presence object. |
| L58 | Report whether `GROQ_API_KEY` is nonempty, without exposing it. |
| L59 | Report whether `CHROMA_HOST` is nonempty. |
| L60 | Finish the configuration object. |
| L61 | Return the assembled response. |

<!-- END LINE WALKTHROUGH -->
