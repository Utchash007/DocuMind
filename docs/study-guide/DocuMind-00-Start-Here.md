# DocuMind: start here

A code-reading workbook for NoteMind, the app in the DocuMind repository. Review snapshot: Windows checkout, branch `Feature/Cite-PDF`, base commit `f226ad7`, including the local working-tree citation reader and continuous scrolling. A commit hash does not identify the uncommitted changes by itself.

## Where to start

- **00 — Start Here**: the whole system in one picture, a study sequence, and cross-stack labs.
- **[Frontend guide](DocuMind-01-Frontend.md)**: component trees, who owns each piece of state, what props go down and callbacks come back up, route handlers, API clients, and the scrollable PDF reader.
- **[Backend guide](DocuMind-02-Backend.md)**: FastAPI routes and dependencies, PostgreSQL, Appwrite, queue and worker, Chroma and BM25, answer generation, storage, and failure paths.
- **[Frontend function/component index](DocuMind-01-Frontend-Index.md)** and **[backend function index](DocuMind-02A-Backend-Function-Index.md)**: look up a specific component, hook, router handler, or Python method. A static function inventory is a navigation aid, not a runtime trace. Dynamic dispatch, dependencies, callbacks, and React re-renders are documented separately.

Read one feature vertically before reading a whole folder horizontally. Trace one real button from the browser to the state change that makes the UI render again. On mobile, use the text traces if a Markdown viewer does not render Mermaid. On desktop, open a companion chapter beside VS Code and use **Ctrl+P** for files and **Ctrl+Shift+F** for names.

## The app in one picture

~~~mermaid
flowchart LR
    U[User] --> R[React UI / NoteMind]
    R --> N[Next.js same-origin routes]
    N -->|Server-side bearer for protected API calls| F[FastAPI]
    N -->|OTP / session| A[Appwrite identity]
    F -->|Rows, messages, jobs| P[(PostgreSQL)]
    F -->|Private PDF bytes| S[Appwrite Storage]
    P -->|Claim durable job| W[Python indexing worker]
    W -->|Read PDF, extract and index| C[(Chroma)]
    W -->|Read private file| S
    W -->|Mark job and document state| P
    F -->|Find authorized passages| C
    F -->|Question and retrieved context| G[Groq]
    F -->|Answer and citations| N
    N --> R
    R -->|Same-origin file GET| N
    R -->|Draw pages and text in the browser| V[PDF.js reader]
~~~

**Text version**

1. **Browser / React** = what the user sees. It holds drafts, selected sources, selected conversations, and PDF reader state.
2. **Next.js** = serves the UI and is also a small server in front of FastAPI. A browser request and an upstream request are two separate HTTP hops.
3. **FastAPI** = API boundaries, validation, ownership, orchestration. It is not your database or your PDF worker.
4. **Appwrite** = identity and original private PDF bytes. **PostgreSQL** = application records, chat data and durable jobs. **Chroma** = vectors to retrieve context, not your canonical chat history.
5. **PDF indexing worker** = separate Python process. Upload can succeed while indexing is not ready yet. The job queue lets these happen at different times.
6. **Groq** = generates the answer after retrieval. It does not grant access to documents or draw highlights.
7. **PDF.js web worker** = browser-side PDF processing. Entirely different from the Python indexing worker. Opening an existing citation does not require reindexing.

### A useful vocabulary

| Term | Say it in your own words |
|---|---|
| Component | A UI unit. It draws from inputs and state; it is not itself a web endpoint. |
| Prop and callback | A parent passes inputs and functions down; a child invokes a callback when something happens. |
| Hook | Code that connects a component to React state, effects or other reusable behavior. |
| DTO / schema | A named, validated shape for data crossing a boundary. |
| Proxy | A server that receives one request and makes another on your behalf. Here it keeps server credentials away from browser code. |
| Dependency injection | The route declares needs such as the signed-in caller or a DB session; FastAPI supplies them before the function executes. |
| Queue | Durable work waiting to happen. The caller can get a response before a background job finishes. |
| Chunk, embedding, retrieval | A portion of text, its numeric representation, and the process of finding candidate passages. |
| Citation | The pointer back to evidence. Treat the answer text, evidence quote, and PDF location as separate things. |
| Range request | Ask for some bytes of a file. A byte range is not a PDF page number. |
| Virtualization | Keep the scroll space for many pages but only draw pages near the viewport. |

## Three clocks: click, request, and job

A click is synchronous from React’s point of view until the handler starts asynchronous work. The fetch has its own latency. An upload may enqueue an indexing job with an independent lifetime. Do not diagnose all three by staring at a single loading spinner.

~~~mermaid
sequenceDiagram
    participant C as Chat and source UI
    participant N as Next.js proxy
    participant A as FastAPI
    participant D as PostgreSQL
    participant W as Indexing worker
    C->>N: Upload a PDF
    N->>A: Forward authenticated upload
    A->>D: Record document and durable job
    A-->>C: Upload accepted through proxy
    W->>D: Claim and process job
    W->>D: Publish outcome
    C->>N: Check document/job state
    N->>A: Forward status request
    A-->>C: Report state through proxy
~~~

This diagram omits storage and detailed transaction boundaries on purpose; follow the backend chapter for the actual route functions and order. Think: **upload accepted ≠ PDF ready ≠ answer complete**.

## The route-reading recipe

Use this card for any traced feature:

~~~text
Action: What exactly did I click or submit?
UI: What is the leaf component? Which callback goes to its parent?
State: Who owns the inputs? What changes before the request?
Browser HTTP: What method/path/body/cookie leaves the browser?
Proxy: Where is the upstream URL built? How is identity forwarded?
FastAPI: Which function handles the route? Which dependency runs first?
Domain: Which service, repository or provider performs the work?
Effects: What is written, queued, indexed, or streamed?
Response: What is returned on success and notable failures?
React: What state changes after await, and what appears on screen?
~~~

### Worked boundary example: opening a chat citation

`Citations` invokes the callback supplied via `ChatMessage` and `ConversationChat`. The workspace owns selection; the reader uses that selection, not the contents of chat state, to decide which PDF to open. The app can therefore keep chat mounted while the PDF opens independently.

`documentFileUrl(projectId, documentId)` constructs a same-origin URL. The PDF.js loader requests file bytes, potentially in chunks, through Next.js. FastAPI’s `download_document_file` checks the project/document ownership using `get_owned_document_or_404`, then asks the storage adapter for the requested range. Byte streaming finishes back at PDF.js; it paints the viewport and produces a text layer. The browser compares the stored citation quote with **that page**, highlights a unique match, and displays the quote without guessing if the match is ambiguous. A scroll update changes the reader page indicator, not chat state. The frontend chapter shows the current reader’s exact internals.

~~~
Citation chip
  -> onOpenCitation callback
  -> workspace reader selection
  -> PDF.js document loader + same-origin file URL
  -> Next.js authenticated proxy
  -> FastAPI download_document_file
  -> ownership guard -> Appwrite storage range
  <- 200/full or 206/range bytes
  -> browser canvas/text layer -> exact-match overlay
~~~

**Change one variable to understand the design:** Same filename + different document UUID must open a different PDF. Same document + different citation can reuse bytes but must jump to a different location. Same citation + duplicate quote must not guess which line to highlight.

## A study sequence that ends with writing code

| Session | Read and trace | Rebuild on a toy project | Check yourself without reading |
|---|---|---|---|
| 1. The three entry points | App routes, FastAPI app setup, Python worker entry point | Draw the system in six boxes and label what each stores | Why can a PDF be uploaded even if the worker is off? |
| 2. React composition | Workspace layouts, project selection, conversation and composer | Build a parent with a child button, callback, draft field, and conditional side pane | Which state must stay mounted to preserve the draft? |
| 3. Auth and a protected read | OTP UI, Next.js route, backend dependency and ownership | Use a fake authenticated “get my project” function with two dummy users | Can a UUID by itself establish permission? Why not? |
| 4. Upload and indexing | Upload call, document/job state, queue claim and PDF worker | Store a toy job, claim it, transition it to ready or failed | How would you distinguish upload failure from indexing failure? |
| 5. Chat and retrieval | Request payload, authorized source selection, dense + BM25 ranking and response | Rank toy passages with a keyword score and a fake similarity score; select top four | Where are candidate source IDs constrained, and why before generation? |
| 6. Citation reader | Callback, file proxy, range response, page virtualization, highlight geometry | Build a scrollable array with placeholders and a “jump to page” control; add unique quote matching | Why doesn’t a PDF byte range tell you the page number? |
| 7. Independent debug session | Trace a failure from symptom to owning layer | Add a fake 401 and a duplicate quote to your toy app | Can you explain which part should change and which must not? |

### Capstone: build a tiny version before modifying DocuMind

1. Build a React chat shell and an independently scrolling document pane with mock pages. Nothing async.
2. Add a minimal local API with a fake document list and issue a small JSON request. Validate a wrong body and display a readable error.
3. Add a pretend upload queue and status changes using dummy data. Keep the UI submit result and job result separate.
4. Return an answer with a document ID, page, and source quote. Test unique, missing, and repeated quotes. Keep filenames purely presentational.
5. Add a mock “user B” and verify it cannot see user A’s project. Use test identities and dummy files, never real secrets or personal PDFs.
6. Finally open DocuMind and redo the trace. For every difference, ask whether it comes from authentication, persistence, real PDFs, or handling delayed work.

**Memory routine:** Close the guide and draw the shortest correct trace. Reopen the corresponding chapter and fix just the step you got wrong. The next day rewrite the handler in a toy file without copying. A week later explain the same flow by debugging a failure from the UI backward.

## Scope and safety of this workbook

Source inspection is not a live service test. Paths and behavior refer to the inspected checkout, not a deployed release. The guides do not need your environment values, tokens or uploaded PDFs. Examples use placeholders. Dependency/vendor implementations and generated build output are out of scope; the runnable application’s handwritten code and its boundaries are the subject. Keep secrets out of screenshots, logs, and any copy of this guide.
