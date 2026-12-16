# NoteMind frontend

An account-owned project research workspace for DocuMind v2, with Appwrite email-code sign-in and profile onboarding. Built with Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, and Zustand. Projects, PDF metadata, conversations, and saved notes persist in PostgreSQL.

The interface uses the [Chalk theme from tweakcn](https://tweakcn.com/r/themes/cmmjgn9pc000404lg7c2q0fl6), with light, dark, and system appearance settings. Theme tokens and shared styles live in [`src/app/globals.css`](src/app/globals.css).

## Run locally

Start the [FastAPI backend and PDF worker](../docs/getting-started.md#4-start-the-api-worker-and-frontend) in separate terminals, with a migrated application database. Run these commands from `Frontend/`:

```powershell
npm install
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm run dev
```

If `.env.local` already exists, merge the settings rather than replacing it. Configure Appwrite below, then open [localhost:3000/sign-in](http://localhost:3000/sign-in) to sign in with an email code. Open [localhost:3000](http://localhost:3000) for the public introduction or your project library if signed in.

### Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `BACKEND_URL` | `http://127.0.0.1:8000` | Server-only FastAPI origin used by the Next.js proxy; `CORS_ORIGIN_FROM_BACKEND` is the fallback when the frontend and API are hosted separately |
| `NEXT_PUBLIC_API_BASE_URL` | `/api/backend` | Browser API base URL; compiled into the frontend at build time |
| `APPWRITE_ENDPOINT` | Public fallback, then cloud endpoint | Server-side Appwrite API endpoint, including `/v1` |
| `APPWRITE_PROJECT_ID` | Public fallback | Server Appwrite project ID, matching FastAPI |
| `APPWRITE_API_KEY` | Unset, required | Server-only auth key for session secrets; never exposed to the browser |
| `NEXT_PUBLIC_APPWRITE_ENDPOINT` / `NEXT_PUBLIC_APPWRITE_PROJECT_ID` | Unset | Optional public fallback settings; server-only values take precedence |

The default setup sends browser requests through `/api/backend`, including multipart uploads and PDF previews. Keep Qdrant, Groq, and embedding-provider credentials in the backend's repository-root `.env`.

For production:

```powershell
npm run build
npm run start
```

### Deploy to Vercel

1. Import the repository in Vercel and set **Root Directory** to `Frontend` (framework preset: Next.js).
2. Add `BACKEND_URL` (the deployed FastAPI origin, or `CORS_ORIGIN_FROM_BACKEND` as its fallback), `APPWRITE_ENDPOINT`, `APPWRITE_PROJECT_ID`, and `APPWRITE_API_KEY` as server-only environment variables. Keep `NEXT_PUBLIC_API_BASE_URL=/api/backend`; add the optional `NEXT_PUBLIC_APPWRITE_*` fallbacks only if needed.
3. Register the Vercel production hostname as an Appwrite **Web** platform and add it to the backend's `CORS_FROM_FRONTEND`. For preview deployments, register each hostname or set the backend's `CORS_FROM_FRONTEND_REGEX` (for example `^https://[a-z0-9-]+\.vercel\.app$`).
4. Deploy, then enable **Web Analytics** in the Vercel project's Analytics tab. The tracking component is integrated in `src/app/layout.tsx` through `VercelAnalytics` and filters `/api/backend/` upload/download URLs; it is inert locally and does not change the platform's 4.5 MB function request-body cap.

The API, PDF worker, PostgreSQL database, and Qdrant index are not hosted by this Vercel project. The repository's `Backend/scripts/start-render.sh` can run the API and worker together on one free Render web service; see [Deploy the API and worker on Render](../README.md#deploy-the-api-and-worker-on-render-free-plan). Vercel Functions cap request bodies at **4.5 MB** by default (20 MiB is an opt-in beta), so PDFs above that limit cannot pass through `/api/backend`; supporting the full 25 MiB budget requires a direct-to-backend upload flow. Chat, notes, exports, and smaller PDFs work through the proxy.

### Appwrite email-code authentication

1. Create or select an Appwrite project and enable **Email OTP** in its Auth settings.
2. Add a **Web** platform for `localhost`. Also register `127.0.0.1` if you use it, and your deployed website hostname.
3. Copy the API endpoint and project ID from the project settings into `Frontend/.env.local`:

   ```env
    APPWRITE_ENDPOINT=https://<REGION>.cloud.appwrite.io/v1
    APPWRITE_PROJECT_ID=your-project-id
    APPWRITE_API_KEY=your-server-auth-key
   ```

4. Restart the development server, or rebuild for production. Configure an auth API key for the Next.js server; keep it server-only. FastAPI/worker also need their backend Appwrite settings and a private PDF bucket. Public fallback changes require rebuilding.
5. At `/sign-in`, enter an email, click **Send sign-in code**, then enter the six-digit code from your inbox. Use the account menu in the dashboard or project sidebar to sign out.

The browser always restores `/api/auth/session` and sends email-code requests through the Next.js auth routes. Those routes validate the server configuration and return retryable errors when unavailable; public Appwrite variables are optional and do not gate the sign-in form.

The browser calls `/api/auth/otp/request` and `/api/auth/otp/verify`. Next.js uses server-side `node-appwrite` for email tokens and session creation, retaining the user ID returned by Appwrite and its expiry. The UI supports six-digit codes, a 60-second resend countdown, changing email, and rate-limit/delivery errors. New emails create Appwrite accounts. Authentication secrets never appear in safe browser DTOs.

Appwrite Cloud supplies email delivery out of the box. Self-hosted Appwrite needs working SMTP configuration; custom email content is managed in Appwrite’s email templates. See [Email OTP](https://appwrite.io/docs/products/auth/email-otp) and [message templates](https://appwrite.io/docs/products/auth/message-templates).

Next.js stores the session secret in a host-only HttpOnly, SameSite cookie (`Secure` on HTTPS); JavaScript cannot read it. `AuthProvider` checks `/api/auth/session` on startup and refocus. Session-bound server clients mint short-lived JWTs, which the backend proxy forwards to FastAPI for identity and ownership verification. Browser-supplied authorization/owner headers are not trusted. Missing configuration and verification outages fail closed; session lookup can be retried without consuming another code.

`src/proxy.ts` is an optimistic cookie-presence route gate, not authoritative authorization. `RequireAuth` and the session/backend checks enforce verified access and onboarding. `/onboarding` collects name and date of birth. Sign-out, session expiry, or account changes clear visible workspace data, abort requests/polls, and ignore late responses. Auth/proxy mutations enforce same-origin requests. In-process OTP throttling is not a distributed rate limiter; configure production ingress accordingly.

## Screens and interactions

| Route | Features |
| --- | --- |
| `/sign-in` | Email-code sign-in, resend/change-email, and session recovery |
| `/onboarding` | Required name/date-of-birth profile completion |
| `/welcome` | Public introduction to learning and research with PDFs, sample citations and FAQ |
| `/` | Public introduction without a session cookie. Authenticated project dashboard with creation, search (`Ctrl/Cmd + K`), sorting, renaming, and deletion |
| `/projects/[projectId]` | Project sources, processing status, conversations, notes, and export |
| `/projects/[projectId]/conversations/[conversationId]` | Persisted conversation, retry/cancel, and citations |
| `/notes` | Saved notes from all live projects owned by the signed-in account |
| `/help` | Getting started, storage/privacy information, and connection troubleshooting |

- Upload PDFs with extractable text, up to 25 MiB and 200 pages. There is no global shared-file picker.
- Uploads show per-file progress/errors and can continue while navigating between projects in the app.
- Questions use only ready documents owned by the current project. Enter sends; Shift + Enter inserts a newline.
- Answers arrive as complete JSON turns. Retry only the latest failed or expired-active user turn. Cancelled turns require a new question.
- Citation chips show the supporting passage and open the source PDF at its one-based page number.
- Save answers as notes, write your own notes, and edit Markdown with a preview.
- Generate an overview, FAQ, or study guide in the project conversation.
- **Export** copies or downloads Markdown containing sources, notes, conversations, and citations.
- Desktop sidebars collapse; narrow screens use a navigation drawer.

## Workspace storage and authentication scope

PostgreSQL owns project/document metadata, conversations/messages, saved notes, and durable processing jobs. Private PDFs live in Appwrite Storage; published chunks live in `documind_chunks_v2`. Reloads re-fetch canonical data. An upload's `202 {document, job}` means accepted, not ready to answer; the worker must publish a completed index first.

Saved notes sync across devices. When a browser restores an onboarded account, it checks `notemind-notes:<encoded Appwrite user ID>` for entries that still need to transfer. Each entry is removed only after the server confirms its contents. Retries reuse the same identity; conflicting edits, missing projects, and unverifiable citations remain on the device with retry and download controls. Unsaved drafts remain in `notemind-drafts:<encoded Appwrite user ID>`. Sign-out clears visible account data and cancels in-flight sync. **Export** collects all message and project-note pages, including notes in projects with no conversations. See the [saved notes API contract](../docs/v2-contracts.md#saved-notes).

V1 APIs, browser-data import, unresolved citation DTOs, and `/notebooks/[id]` compatibility routes are removed. `notemind-workspace` is not read or automatically deleted. Existing server data and external storage are not migrated or cleaned up by this removal. Billing, collaboration, OCR, and non-PDF uploads are not implemented.

## Code map

| Path | Responsibility |
| --- | --- |
| `src/app/(main)/` | Project/conversation and account-note routes |
| `src/app/api/auth/`, `src/lib/server/auth.ts` | Server OTP/session flow and session-bound JWTs |
| `src/lib/server/auth-config.ts`, `backend-routes.ts`, `src/proxy.ts` | Shared cookie/origin settings, exact resource/method/query allowlist, and route gate |
| `src/app/api/backend/[...path]/route.ts` | Allowlisted FastAPI proxy, PDF range requests, timeouts, and HTTP error forwarding |
| `src/components/auth/email-sign-in-form.tsx` | Email/code forms, resend countdown, expiry, errors, and success navigation |
| `src/components/auth/require-auth.tsx` | Workspace route gate, session-loading state, and sign-in redirects |
| `src/components/providers/auth-provider.tsx` | Account session restoration, sign-in, sign-out, and shared account state |
| `src/components/account-menu.tsx` | Signed-in library/sidebar account identity and sign-out |
| `src/components/projects/` | Dashboard, project shell/provider, chat, dialogs, and loading skeleton |
| `src/components/chat/` | Composer, Markdown answers, actions, and citations |
| `src/components/documents/` | Project PDF upload and processing tasks |
| `src/components/ui/` | shadcn/ui primitives |
| `src/store/` | Account-owned resource caches, saved-note transfer, browser drafts, identity reset, and request cancellation |
| `src/services/projects/`, `users/me.ts`, `v2http.ts` | Typed v2 API transport, uploads/polling, profile, and error parsing |
| `src/lib/api-types.ts` | Backend-aligned v2 DTOs; `types.ts` contains auth and liveness shapes |
| `src/app/globals.css` | Chalk tokens, local shadcn state variants, and shared styling |

The checked-in shadcn components use local CSS state variants and `tw-animate-css`. The frontend builds from its own `package.json` and `package-lock.json`.

Next.js and `eslint-config-next` are pinned to the same version. The scoped `minimatch` override supplies the patched release for TypeScript lint tooling while preserving older consumers' APIs. Review `npm audit` findings and apply targeted dependency updates; `npm audit fix --force` can downgrade packages across major versions and break these integrations.

Messages use JSON `content` and UUID `clientRequestId`, never filename selection. Cancellation resolves an optimistic request's persisted message ID, keeps new sends blocked while settling, and uses the server outcome rather than inventing cancelled state. See [the API contract](../docs/v2-contracts.md). The proxy preserves ranges/idempotency keys and buffers up to 26 MiB for 25 MiB multipart uploads.

## Verification

From `Frontend/`:

```powershell
npx next typegen
npm run lint
npm run build
npx tsc --noEmit --incremental false
```

Project unit/browser tests, fixtures, both Playwright configurations, test output, and `test:unit`/`test:e2e` scripts were removed by request on 2026-11-11. The direct `@playwright/test` development dependency was also removed. The commands above are the current static checks.

See [development and verification](../README.md#development-and-verification) for the scope of the saved-note checks. Live Appwrite delivery/cookies and PDF-provider connectivity/answer quality require a configured backend. Backend implementation details are in the [mirrored Python reference](../docs/backend/README.md).

## Chat PDF citation reader

Chat citation chips open the private PDF in a right-hand pane on desktop and a full-screen sheet on mobile. The conversation stays mounted. Scroll vertically through the PDF without switching pages manually. The page indicator follows your position, and the reader only draws nearby pages. The reader highlights only unique exact matches on the cited page and keeps the stored quote visible when no location is found. Saved-note citations retain their previous passage dialog.

PDF.js and its same-version local worker are loaded on demand. Verify existing citations, a wrapped sentence, a repeated sentence, page rotation, rapid switching, desktop chat alongside the reader, mobile focus restoration, and the production worker and private full/range requests.
