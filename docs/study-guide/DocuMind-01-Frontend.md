# Learn the DocuMind frontend by following one question

Open [the source atlas](DocuMind-01-Frontend-Index.md) beside this chapter. The atlas covers 98 TypeScript/TSX files under `Frontend/src`, including declarations, line numbers, child components, props and selected calls. This chapter explains *why* those parts fit together. Source: local Windows branch `Feature/Cite-PDF`. These are source traces, not evidence that a live deployment or authenticated browser journey passed. All paths below start at `Frontend/src/`.

## 1. Draw the screen before reading the code

Imagine asking “What changed in the second visit?” and clicking a citation on page 7. The text box does not talk to a database. It asks a store action to send a turn. The server returns two messages, one of which carries evidence. The returned citation is data, not a highlighted picture. Only when you click does a separate component load the private PDF, find the quote on page 7 and draw rectangles on top of the rendered page.

Read these files in order: `components/chat/chat-composer.tsx` → `store/conversations/slice.ts` → `services/projects/conversations.ts` → `app/api/backend/[...path]/route.ts` → `components/chat/chat-message.tsx` → `components/chat/citations.tsx` → `components/projects/project-workspace.tsx` → `components/projects/pdf-citation-reader.tsx`. You will cross the same boundaries in the upload, note and project features.

**Five different relationships.** “Renders” means JSX creates a child; “passes” means a prop is available to that child; “calls” means JavaScript actually invokes a function; “subscribes” means a later change causes a re-render; “requests” means information crosses the network. A diagram that treats all five as calls loses the most important part of React.

```mermaid
flowchart TD
  R[RootLayout] --> A[AppProviders]
  A --> T[ThemeProvider and TooltipProvider]
  T --> AU[AuthProvider]
  AU --> W[WorkspaceProvider]
  W --> M[Protected main layout: RequireAuth]
  M --> L[Library route: ProjectLibrary]
  M --> N[Notes route: NotesPage]
  M --> PW[Project or conversation route: ProjectWorkspace]
  PW --> P[ProjectProvider]
  P --> S[ProjectShell]
  S --> PH[ProjectHeader]
  S --> PS[ProjectSidebar]
  S --> C[ConversationChat]
  S --> D[ProjectDialogs]
  S --> PDF[PdfCitationReader when selected]
  C --> CM[ChatMessage]
  C --> CC[ChatComposer]
  CM --> AM[AssistantMessage]
  AM --> CI[Citations]
  AM --> MD[Markdown]
  PDF --> ST[PdfPageStack]
  ST --> PG[PdfPage per mounted page]
```

Diagram omits DOM elements, decorative icons and layout-only wrappers. The atlas lists actual JSX by owner. Next route segments are not ordinary React calls: their layouts receive a `children` slot from the router. Parentheses in `app/(main)` group files without adding a segment to the URL. Square brackets bind IDs from the URL. A `loading.tsx` file supplies a route loading surface, while a `WorkspaceSkeleton` in the workspace handles project data the client has not yet obtained. An empty project, a missing project, and an unresolved project are three different screens.

## 2. Put each piece of state in the right home

| Owner | Example | Why it lives there |
|---|---|---|
| URL | Project and optional conversation ID | Reloads and deep links should open the same place. |
| AuthProvider | Authenticated user, loading and refresh actions | The whole protected app needs one interpretation of the session. |
| WorkspaceProvider / Zustand | Projects, documents, jobs, messages, notes, request state | Siblings need the same records, and asynchronous tasks can outlive a dialog. |
| ProjectProvider | Project scope, panel/dialog and navigation actions | Header, sidebar and dialogs coordinate without every intermediate element forwarding every prop. |
| ProjectShell | Selected citation, owning scope, trigger element, jump counter | Reader and chat share a selection; it is temporary, not a saved note or route. |
| PDF reader/page | Resource, zoom, visible page, measurements, matching rectangles | These values depend on the current PDF or viewport and should not survive a closed reader. |

`WorkspaceProvider` supplies the store; `useWorkspace(selector)` subscribes to the specific part a component reads. In `store/workspace-store.ts`, workspace creation assembles action classes for projects, conversations, documents and notes. `flattenActions` exposes actions on the store; reducers transform collections, while actions perform I/O and decide when to dispatch. A selector reading one conversation must not accidentally display the previous user's last conversation. Follow `projectScope` and `conversationScope` at their call sites: an identity participates in the keys. A request captures an identity/generation; actions check whether its result is still current before applying it. Ending a fetch is useful; ignoring a late result is still necessary.

A React **prop** is an input, not inherited global state. `ConversationChat` renders `ChatMessage` with `message`, `projectId` and `onOpenCitation`, but renders `ChatComposer` with `projectId`, `conversationId`, `readyDocumentCount` and `onAddSources`. The message does not need access to the editable draft. The composer does not need a PDF instance. Data goes down; event callbacks let a child signal intent up. A **ref** can hold a DOM node or pending scroll target without forcing a new render every time it changes.

## 3. Entry, sign-in and ownership

1. `EmailSignInForm` starts an OTP challenge. `POST /api/auth/otp/request` receives `{email}`; the route validates input and calls server-side `requestOtp`. The browser receives `{userId,email,expiresAt}`, not a session.
2. `POST /api/auth/otp/verify` receives `{userId,code}`. `verifyOtp` issues the session; the Next route sets a cookie, fetches the session user and returns `{user}`. Refresh uses `GET /api/auth/session` → `loadSessionContext`. Logout uses DELETE on the session route.
3. `RequireAuth` gates protected pages while auth resolves. `OnboardingForm.submit` checks the fields, calls `updateProfile`, refreshes the session and navigates. An authenticated session and a completed profile are separate facts.
4. On a protected project API call the browser sends a same-origin cookie, not an Appwrite secret in the request JSON. The Next route exchanges the session for a short-lived JWT, then forwards it to FastAPI. The backend still has to check ownership. Hiding a project card only changes what is visible in a browser.

**Rebuild from memory:** draw two arrows named “verify code” and “read PDF.” Which endpoint receives the OTP? Which receives the document UUID? If your PDF component accepts the OTP or a storage credential, your boundary is wrong.

## 4. Open the library, a project and its chat

`ProjectLibrary` subscribes to the list for the current identity and calls `loadProjects`/ `refreshProjects`. A list item is not a complete workspace. Following a project link renders `ProjectWorkspace`, which loads project detail and lists of documents and conversations; an active conversation also needs detail. The project is provided to `ProjectShell`. The shell counts ready documents using the document's `Completed` status (the count is computed in `ProjectWorkspace` and passed down). Without an active conversation, `ConversationChat` can show project home instead of message history. With one, it subscribes to scoped messages, cursor, pending and error state.

`ProjectHeader` and `ProjectSidebar` are siblings of chat. `ProjectDialogs` chooses the active dialog. `project-dialogs.tsx` contains project/conversation CRUD dialogs; `workspace-dialogs.tsx` coordinates documents, notes, guides and export. This separates “which panel is open?” from “what persisted data does it edit?” For a rename, start at a `submit`/ `rename` handler, find its store action, then the service `PATCH` call. On success follow the reducer back to the data read by the sidebar. For deletion, an accepted response can represent scheduled cleanup, not proof that every underlying object already disappeared.

## 5. Upload and indexing: three meanings of “done”

```mermaid
sequenceDiagram
  participant U as PdfDropzone / DocumentUploadDialog
  participant S as DocumentsActions
  participant F as uploadDocument (XHR)
  participant A as Next proxy and API
  participant B as Worker / persistent job
  U->>S: uploadDocuments(project, selected files)
  S->>F: validated PDF + progress callback + request key
  F->>A: POST documents, multipart field file
  F-->>U: progress via store updates
  A-->>S: accepted document and job
  A-->>B: queued processing
  S->>A: getJob(jobId)
  B-->>A: job status is persisted
  S->>A: getDocument(projectId, documentId)
  S-->>U: scoped job and document updates
```

`validatePdfFile` checks the filename suffix, nonzero bytes and the 25 MiB cap. These are convenience checks, not proof a file is a real, parseable PDF. The upload service uses XHR instead of the ordinary JSON wrapper to observe upload progress. The browser constructs the multipart boundary. The server accepts the document and queues a job; the browser does not perform the indexing. Compare **bytes sent**, **job accepted** and **document Completed**. Only the last can contribute to the ready-source count.

`startJobPolling` → `#schedulePoll` → `#pollStep` reads a durable job and refreshes document state. Backoff uses a capped delay: `min(2000 × 1.5^attempt, 15000)` milliseconds on rescheduling paths. Terminal states and cleanup stop unnecessary polling. A retry is an explicit document action; the frontend should not start a second ingestion just because a status query was slow. For the familiar “upload says 100%, but I cannot ask questions” case, inspect the accepted document/job IDs and the later document status before debugging the chat composer.

## 6. Submit a turn, lose the response, recover

```mermaid
sequenceDiagram
  participant UI as ChatComposer.submit
  participant S as ConversationsActions
  participant H as services/projects/conversations
  participant P as Next proxy
  participant A as FastAPI
  UI->>S: sendMessage(projectId, conversationId, text)
  S->>S: validate, reserve turn, insert optimistic message
  S->>H: sendMessage(..., {content,clientRequestId}, signal)
  H->>P: POST .../conversations/{c}/messages
  P->>A: allowed path + bearer JWT + JSON
  A-->>P: TurnResponse
  P-->>H: JSON response
  H-->>S: userMessage and assistantMessage
  S->>S: reconcile by client request ID and scope
  S-->>UI: subscribed chat paints authoritative messages
```

`ChatComposer.submit` prevents native form submission and trims input. Store action `sendMessage` rejects a blank or over-8,000-character question and guards competing work. The service with the same name is not recursive: it is a thin HTTP client. The path identifies the **project and conversation**. The body supplies only the new question and stable request ID, for example `{"content":"What changed?","clientRequestId":"<UUID>"}`. An optimistic row is drawn before the server returns so the UI responds immediately. `TurnResponse` contains `userMessage` **and** `assistantMessage`; a server message may carry citations. This is a completed HTTP turn, not a stream of tokens.

**Why have both a message ID and a client request ID?** A server message ID names a stored row. The request ID is known before a row exists. If a request succeeded remotely but its response was lost, generating a new ID on a blind resend could produce a duplicate. `retryMessage` distinguishes a locally optimistic turn from a persisted failed/expired message; the latter has an addressed `/messages/{messageId}/retry` route. `cancelTurn` can ask the API to cancel an existing turn; aborting a client request alone does not prove the server stopped. `MessageCancelResponse` includes the user message and a boolean `cancelled`. Read both branches rather than treating every response as “cancelled.”

`ConversationChat.loadOlder` accounts for changed height when older messages are prepended. Otherwise “load earlier” could visually move you to a different paragraph. `AssistantMessage` gives rich text to `Markdown`, exposes copy/bookmark controls and passes evidence into `Citations`. A row’s React key represents identity, not its visual position after pagination.

## 7. A click on Evidence: the PDF is not part of the answer JSON

A `Citation` has `documentId, fileName, pageNumber, chunkId, text, indexVersion`. Use the ID to open the file, the page and stored quotation to locate the evidence, and the filename to label it. The file route is document-scoped; including an index version in evidence does not turn the download into a version-pinned API.

```mermaid
flowchart LR
  A[Citations: chip clicked] --> B{onOpenCitation supplied?}
  B -- no --> C[Existing passage dialog and direct link]
  B -- yes --> D[ProjectShell.openCitation]
  D --> E[Store selection and increment jump]
  E --> F[PdfCitationReader and loadPdfJs]
  F --> G[documentFileUrl then pdfjs.getDocument]
  G --> H[GET private file through Next and FastAPI]
  H --> I[PdfPageStack computes visible range]
  I --> J[PdfPage paints canvas and text layer]
  J --> K[matchCitation on cited page]
  K --> L[Unique plausible rectangles: highlight]
  K --> M[No reliable rectangles: preserve quote]
```

The shell owns `scope, citation, trigger, jump`, not the message component. Scope uses identity + project + conversation. Re-clicking the same chip is an event even when the citation data is identical, so the jump number changes. The shell can close a competing navigation sheet, leave chat mounted, and return focus to a still-connected trigger on close. Desktop uses a right-hand pane; below the 1024 px desktop breakpoint the same reader is presented in a sheet. The draft stays with chat, not the viewer. A saved note without the callback keeps the passage dialog. No separate backend “highlight this text” request occurs.

**Why scrolling works without painting 400 canvases.** `makePageLayout` computes a height and top offset per page, using measured aspect ratios when known and estimates otherwise. There is a 16 px gap. Suppose three pages each occupy 800 px: page tops are 0, 816 and 1632. At scroll offset 900 the visible content belongs to page 2. `pageAt` uses binary search over sorted positions. A tall scroll surface represents the whole document; only nearby pages mount `PdfPage`. Overscan is at least 250 px or 60% of viewport height, with a limit around the center of five pages on either side. Memory for layout metadata still grows with page count; rendered bitmap memory is bounded separately. `measurePage` corrects estimated geometry. Page number plus relative position within a page gives a better zoom/resize anchor than remembering 900 raw pixels.

`goTo` makes a navigation request. `reportScroll` derives which page is actually visible; a toolbar click and a scroll event are different directions of data flow. `onPaint` can refine an initial jump to the evidence once the text layer exists. `cancelPendingJump` stops a deferred jump when the reader starts navigating by hand. Otherwise a late paint could pull the viewport back against the reader's wishes. Invalid citation pages can offer browsing at page 1 while explicitly reporting the invalid target; the reader must not imply that page 1 is the cited evidence.

**Pixels versus evidence.** `PdfPage` uses the same PDF viewport for a canvas and a selectable text layer. Bitmap scale is capped by device pixel ratio, 2 and a roughly four-million-pixel budget. `matchCitation` walks text nodes and line breaks, folds common ligatures and runs of whitespace, and skips soft hyphens. It retains mappings from normalized UTF-16 positions to original DOM text offsets. A ligature that expands to two letters illustrates why simply indexing into the original DOM string would fail. It rejects an empty target, a missing match or a second occurrence, constructs native DOM ranges, translates their rectangles into page-local coordinates and rejects some discontinuous geometries. These are heuristics, not full document-layout understanding. No fuzzy matching, OCR or blanket removal of visible hyphens is implied. A repeated sentence or scanned page should yield the stored quote and “Exact location unavailable on this page,” not a guessed yellow mark.

## 8. Notes, guide generation and export: three different operations

- **Save a note.** `NoteDialog.persist` delegates through `NotesActions`. Manual creations send a title, text and client-generated ID; bookmarking references the source message. Editing includes `revision`; deletion includes it too. A revision protects against overwriting edits made after the note was read. `#enqueue` and `#write` coordinate local writes; a browser queue alone cannot resolve conflicts between two devices. `refreshNotes` reloads server notes; `#transferStoredNotes` handles older persisted notes. A composer draft is not a saved note.
- **Generate a guide.** `GuideDialog.generate` chooses a predefined prompt and creates a conversation if needed, closes the panel, navigates as needed and calls the normal chat send action. A guide is a guided use of conversations; do not search for a special “generate guide” PDF endpoint.
- **Export.** `ExportDialog.build` reads the required conversation/messages/notes or project collections and uses `conversationMarkdown` or `projectMarkdown`. `fetchAllMessages`, `fetchAllNotes` and `collectPages` matter because the screen can hold only one page of records. `copy` and `download` then act on the built Markdown. Export is not another model call. An export based solely on the visible messages would silently drop older history.

## 9. Read network failures with a boundary in mind

The browser service layer builds paths under `/api/backend`. `services/v2http.ts` centralizes ordinary JSON handling, structured errors, query strings, pagination and timeouts. The docs upload and the PDF viewer intentionally use different transports. `app/api/backend/[...path]/route.ts` dispatches to `proxy`, which checks the method/path/query against `lib/server/backend-routes.ts`, validates write origins, applies a request-size ceiling, mints the JWT when needed, and streams through the upstream response. Compare a 25 MiB file limit with the proxy's 26 MiB request limit: the latter includes multipart overhead. Hosting may impose an independent smaller limit.

For a file request, the frontend uses a same-origin GET and may send a byte range. A response can be full (200) or partial (206). Example: `Content-Range: bytes 200-299/1200` describes 100 returned bytes, not a 1,200-byte response. The proxy forwards `Content-Length` only for suitable PDF responses with safe encoding and consistency checks. Incorrect lengths break range consumers; reading the whole PDF just to measure it defeats streaming. A 416 is a range failure, not evidence the document was deleted.

| Symptom | Look first | Wrong conclusion to avoid |
|---|---|---|
| OTP requested but still signed out | Verify-route result, session cookie, subsequent session refresh | A successful challenge is a completed sign-in. |
| Upload reached 100%; no ready documents | Job polling and latest document status | The progress bar measured indexing. |
| Duplicate-looking message after a network failure | Optimistic row, request ID, authoritative row | Send a new question with a fresh ID immediately. |
| Note update rejected | Revision and server state | Assume the second device’s edits do not matter. |
| PDF opens but there is no highlight | Actual page, text layer, repeated/missing quote | Every PDF page includes selectable text. |
| Private PDF does not open | HTTP status, session and upstream availability; do not log credentials | A storage outage proves deletion. |
| Export omits older messages | Cursor and collection loops | The currently rendered list is the whole conversation. |

## 10. Practice until you can implement without copying

1. **Predict a re-render.** Identify which component should change if only zoom changes. Answer: viewer/page stack; there is no need to reload conversation history. Explain why lifting zoom into a global store would increase coupling.
2. **Rebuild a chip.** Sketch a component accepting `citation` and an optional `onOpenCitation`. Record the trigger button on click. Test mentally both with and without the callback: chat opens the reader, notes retain their dialog.
3. **Implement page lookup on paper.** Given tops `[0,816,1632]`, predict page for 900 and 1700 (2 and 3). Now grow page 1 from 800 to 1000: page 2 top becomes 1016. Why is raw scrollTop insufficient to keep reading the same paragraph?
4. **Trace a race.** Open project A, immediately switch to B, then let A’s response finish. Annotate the store scope before and after. Expected: A’s response must not populate B’s visible list. Repeat with two documents sharing a filename.
5. **Make a deliberate fixture.** On paper design three page text layers: a unique wrapped sentence, two identical sentences, and no text. Predict highlight / fallback / fallback. Add a visible hyphen where the stored quote has none: your implementation should not invent a match.
6. **Build the smallest vertical change.** Suppose the user wants a visible note revision. Start from `api-types.ts` to identify whether the data already exists, find who selects the note, then display it in the owning component. Do not create an endpoint merely because a new label is wanted. For a new server field instead, update backend response schema, frontend wire type, consuming view and error/empty-state behavior together.
7. **Teach back in 90 seconds.** Without notes, name the owner, event, path/body, response and failure state for upload, send, citation, bookmark and export. If one arrow is vague, use the [source atlas](DocuMind-01-Frontend-Index.md) to find the exact function and its immediate caller.

**Further reading inside the tree.** The atlas lists the UI primitives (sheet, dialog, button, tooltip, skeleton), brand/theme/account components, Help page, error/not-found routes, instrumentation, analytics and the shared utilities individually. For a visual style change inspect the primitive and its consuming layout; for behavior inspect the owning component and its event handler first. A presentation primitive should not suddenly know a project ID or make authenticated API calls.
