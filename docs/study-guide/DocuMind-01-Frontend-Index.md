# Frontend function atlas: inputs, behavior, outputs

Read [the walkthrough](DocuMind-01-Frontend.md) first. Paths are relative to Frontend/. Every card describes declarations in source order. Return types come from the project TypeScript checker; Promise<T> resolves later to T; void means no useful result, not no side effects. JSX describes UI. Guards and calls show representative paths, not a runtime trace. Inline event handlers and effect callbacks can execute later. Named functions have their own entries. Memoized values / dynamic bindings are identified as bindings instead of handwritten functions.

## `src/app/(main)/layout.tsx`

### `MainLayout` · L4

- **Kind:** function.
- **Inputs:** `{ children }: { children: ReactNode }`.
- **What it does:** Composes: `RequireAuth()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <RequireAuth>`.

## `src/app/(main)/notes/page.tsx`

### `NotesPage` · L12

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `notes.length`, `status === "idle" || status === "loading"`, `status === "ready"`. Invokes: `useWorkspace`, `notes.toSorted((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)).map`, `notes.toSorted`. Nested callback work: `Date.parse`, `projectHref`. Composes: `Brand()`, `ThemeMenu()`, `AccountMenu()`, `WorkspaceNotices()`, `Link(href, className)`, `Bookmark(className)`, `Plus(className)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <div>`.

## `src/app/(main)/page.tsx`

### `ProjectsDashboardPage` · L6

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Composes: `ProjectLibrary()`, `SiteFooter()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <div>`.

## `src/app/(main)/projects/[projectId]/conversations/[conversationId]/loading.tsx`

### `LoadingConversation` · L3

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Composes: `WorkspaceSkeleton()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <WorkspaceSkeleton>`.

## `src/app/(main)/projects/[projectId]/conversations/[conversationId]/page.tsx`

### `ConversationPage` · L8

- **Kind:** function.
- **Inputs:** `{ params }: { params: Promise<{ projectId: string; conversationId: string }> }`.
- **What it does:** Checks/branches: `!isUuid(projectId) || !isUuid(conversationId)`. Invokes: `isUuid`, `notFound`. Composes: `ProjectWorkspace(projectId, conversationId)`.
- **Returns:** `Promise<JSX.Element>` · Source outcomes: `JSX <ProjectWorkspace>`.

## `src/app/(main)/projects/[projectId]/loading.tsx`

### `LoadingProject` · L3

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Composes: `WorkspaceSkeleton()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <WorkspaceSkeleton>`.

## `src/app/(main)/projects/[projectId]/page.tsx`

### `ProjectPage` · L8

- **Kind:** function.
- **Inputs:** `{ params }: { params: Promise<{ projectId: string }> }`.
- **What it does:** Checks/branches: `!isUuid(projectId)`. Invokes: `isUuid`, `notFound`. Composes: `ProjectWorkspace(projectId)`.
- **Returns:** `Promise<JSX.Element>` · Source outcomes: `JSX <ProjectWorkspace>`.

## `src/app/api/auth/otp/request/route.ts`

### `POST` · L15

- **Kind:** function.
- **Inputs:** `request: Request`.
- **What it does:** Checks/branches: `!sameOrigin(request)`, `typeof payload?.email === "string"`, `!email || email.length > 320 || !EMAIL_PATTERN.test(email)`, `!checkRateLimit(~otp-request:email:${email.toLowerCase()}~, OTP_REQUEST_LIMIT, OTP_LIMIT_W…`, `error instanceof AuthConfigError`, `error instanceof AppwriteError`, `error.status === 429`, `error.status >= 500 || error.status === 0`. Invokes: `sameOrigin`, `NextResponse.json`, `request.json().catch`, `request.json`, `payload.email.trim`, `EMAIL_PATTERN.test`, `clientIp`, `checkRateLimit`, `email.toLowerCase`, `requestOtp`.
- **Returns:** `Promise<NextResponse<{ detail: { code: string; message: string; }; }> | NextResponse<{ userId: string; email: string; expiresAt: number; }>>` · Source outcomes: `NextResponse.json( { detail: { code: "forbidden", message: "This request was rejected. Please try again from the sign-in page." } }, { …`; `NextResponse.json( { detail: { code: "validation_error", message: "Enter a valid email address." } }, { status: 422 }, )`; `NextResponse.json( { detail: { code: "rate_limited", message: "Too many sign-in attempts. Wait a few minutes before trying again." } },…`; `NextResponse.json({ userId: challenge.userId, email, expiresAt: challenge.expiresAt })`; `NextResponse.json( { detail: { code: "service_unavailable", message: "Email sign-in is not configured yet." } }, { status: 503 }, )`.

## `src/app/api/auth/otp/verify/route.ts`

### `POST` · L5

- **Kind:** function.
- **Inputs:** `request: Request`.
- **What it does:** Checks/branches: `!sameOrigin(request)`, `typeof payload?.userId === "string"`, `typeof payload?.code === "string"`, `!userId || userId.length > 64`, `!/^[0-9]{6}$/.test(code)`, `!checkRateLimit(~otp-verify:user:${userId}~, OTP_VERIFY_LIMIT, OTP_LIMIT_WINDOW_MS)`, `error instanceof AuthConfigError`, `error instanceof AppwriteError`. Invokes: `sameOrigin`, `NextResponse.json`, `request.json().catch`, `request.json`, `payload.userId.trim`, `/^[0-9]{6}$/.test`, `checkRateLimit`, `verifyOtp`, `cookies`, `cookieStore.set`, `sessionCookieName`, `isSecureRequest`, `fetchSessionUser`.
- **Returns:** `Promise<NextResponse<{ detail: { code: string; message: string; }; }> | NextResponse<{ user: SessionUser; }>>` · Source outcomes: `NextResponse.json( { detail: { code: "forbidden", message: "This request was rejected. Please try again from the sign-in page." } }, { …`; `NextResponse.json( { detail: { code: "validation_error", message: "Could not verify the code. Please request a new code." } }, { status…`; `NextResponse.json( { detail: { code: "validation_error", message: "Enter the six-digit code from your email." } }, { status: 422 }, )`; `NextResponse.json( { detail: { code: "rate_limited", message: "Too many sign-in attempts. Wait a few minutes before trying again." } },…`; `NextResponse.json({ user })`.

## `src/app/api/auth/session/route.ts`

### `anonymous` · L5

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `NextResponse.json`.
- **Returns:** `NextResponse<{ user: null; appUser: null; }>` · Source outcomes: `NextResponse.json({ user: null, appUser: null })`.

### `GET` · L7

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `!secret`, `!context`, `error instanceof AppwriteError && error.status === 401`, `error instanceof AuthConfigError`, `error instanceof AppwriteError && error.status >= 500`. Invokes: `cookies`, `cookieStore.get`, `sessionCookieName`, `anonymous`, `loadSessionContext`, `cookieStore.delete`, `NextResponse.json`. State/effect operations (including registered callbacks): `secret updated`.
- **Returns:** `Promise<NextResponse<{ user: null; appUser: null; }> | NextResponse<{ user: SessionUser; appUser: import("D:/AI_Projects/Documind/Frontend/src/lib/api-types").ApplicationUser; }> | NextResponse<...>>` · Source outcomes: `anonymous()`; `NextResponse.json(context)`; `NextResponse.json( { detail: { code: "service_unavailable", message: "Email sign-in is not configured yet." } }, { status: 503 }, )`; `NextResponse.json( { detail: { code: "service_unavailable", message: error.message } }, { status: 503 }, )`; `NextResponse.json( { detail: { code: "service_unavailable", message: "Could not restore your session. Please try again." } }, { status:…`.

### `DELETE` · L49

- **Kind:** function.
- **Inputs:** `request: Request`.
- **What it does:** Checks/branches: `!sameOrigin(request)`, `secret`, `error instanceof AppwriteError && error.status !== 401`, `error instanceof AuthConfigError`, `throws error`. Invokes: `sameOrigin`, `NextResponse.json`, `cookies`, `cookieStore.get`, `sessionCookieName`, `deleteSession`, `cookieStore.delete`.
- **Returns:** `Promise<NextResponse<{ detail: { code: string; message: string; }; }> | NextResponse<{ ok: boolean; }>>` · Source outcomes: `NextResponse.json( { detail: { code: "forbidden", message: "This request was rejected. Please try again." } }, { status: 403 }, )`; `NextResponse.json( { detail: { code: "service_unavailable", message: error.message } }, { status: 503 }, )`; `NextResponse.json( { detail: { code: "service_unavailable", message: "Email sign-in is not configured yet." } }, { status: 503 }, )`; `NextResponse.json({ ok: true })`.

## `src/app/api/backend/[...path]/route.ts`

### `proxy` · L8

- **Kind:** function.
- **Inputs:** `request: Request; context: ProxyContext`.
- **What it does:** Checks/branches: `(!health && !route) || path.some((part) => !part || part.includes("/") || part.includes("\…`, `route && !route.methods.includes(method)`, `!validBackendQuery(search, isRead && !!route?.list)`, `!isRead && !sameOrigin(request)`, `Number(request.headers.get("content-length")) > 26 * 1024 * 1024`, `value`, `!health`, `!secret`. Invokes: `request.method.toUpperCase`, `backendRoute`, `path.some`, `Response.json`, `route.methods.includes`, `route.methods.join`, `validBackendQuery`, `sameOrigin`, `Number`, `request.headers.get`, `backendOrigin`, `AbortSignal.timeout`, `headers.set`, `cookies`, `cookieStore.get`, `sessionCookieName`. Nested callback work: `part.includes`.
- **Returns:** `Promise<Response>` · Source outcomes: `Response.json({ detail: "API route not found." }, { status: 404 })`; `Response.json({ code: "method_not_allowed", message: "Method not allowed." }, { status: 405, headers: { Allow: route.methods.join(", ")…`; `Response.json({ code: "validation_error", message: "Unsupported query parameters." }, { status: 422 })`; `Response.json({ code: "forbidden", message: "Cross-origin request rejected." }, { status: 403 })`; `Response.json({ code: "file_too_large", message: "Request exceeds the upload limit." }, { status: 413 })`.

### `GET` · L103

- **Kind:** function.
- **Inputs:** `request: Request; context: ProxyContext`.
- **What it does:** Invokes: `proxy`.
- **Returns:** `Promise<Response>` · Source outcomes: `proxy(request, context)`.

### `POST` · L107

- **Kind:** function.
- **Inputs:** `request: Request; context: ProxyContext`.
- **What it does:** Invokes: `proxy`.
- **Returns:** `Promise<Response>` · Source outcomes: `proxy(request, context)`.

### `PATCH` · L111

- **Kind:** function.
- **Inputs:** `request: Request; context: ProxyContext`.
- **What it does:** Invokes: `proxy`.
- **Returns:** `Promise<Response>` · Source outcomes: `proxy(request, context)`.

### `PUT` · L115

- **Kind:** function.
- **Inputs:** `request: Request; context: ProxyContext`.
- **What it does:** Invokes: `proxy`.
- **Returns:** `Promise<Response>` · Source outcomes: `proxy(request, context)`.

### `DELETE` · L119

- **Kind:** function.
- **Inputs:** `request: Request; context: ProxyContext`.
- **What it does:** Invokes: `proxy`.
- **Returns:** `Promise<Response>` · Source outcomes: `proxy(request, context)`.

Type contracts: `ProxyContext`.

## `src/app/error.tsx`

### `ErrorPage` · L7

- **Kind:** function.
- **Inputs:** `{ reset }: { error: Error & { digest?: string }; reset: () => void }`.
- **What it does:** Composes: `Button(onClick)`, `RotateCcw()`, `Button(variant, asChild)`, `Link(href)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <main>`.

## `src/app/help/page.tsx`

### `HelpPage` · L17

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `steps.map`. Composes: `Brand()`, `ThemeMenu()`, `Button(asChild, variant, size, className)`, `Link(href)`, `ArrowLeft()`, `BookOpenText(className)`, `Icon(className)`, `Link(href, className)`, `SiteFooter()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <div>`.

## `src/app/layout.tsx`

### `RootLayout` · L12

- **Kind:** function.
- **Inputs:** `{ children }: { children: ReactNode }`.
- **What it does:** Composes: `AppProviders()`, `VercelAnalytics()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <html>`.

## `src/app/not-found.tsx`

### `NotFound` · L6

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Composes: `BrandMark(className)`, `Button(asChild, className)`, `Link(href)`, `ArrowLeft()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <main>`.

## `src/app/onboarding/page.tsx`

### `OnboardingPage` · L13

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `secret`, `error instanceof AppwriteError && error.status === 401`, `throws error`, `!context`, `context.appUser.onboardingCompleted`. Invokes: `cookies`, `cookieStore.get`, `sessionCookieName`, `loadSessionContext`, `redirect`. State/effect operations (including registered callbacks): `context updated`. Composes: `Brand()`, `ThemeMenu()`, `Card(className)`, `BrandMark(className)`, `OnboardingForm(appUser)`, `Link(href, className)`.
- **Returns:** `Promise<JSX.Element>` · Source outcomes: `JSX <div>`.

## `src/app/sign-in/page.tsx`

### `SignInPage` · L10

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Composes: `Brand()`, `ThemeMenu()`, `Card(className)`, `BrandMark(className)`, `EmailSignInForm()`, `Link(href, className)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <div>`.

## `src/components/account-menu.tsx`

### `AccountMenu` · L13

- **Kind:** function.
- **Inputs:** `{ variant = "compact" }: { variant?: "compact" | "sidebar" }`.
- **What it does:** Checks/branches: `!state.user`, `variant === "sidebar"`, `state.user.name`, `pending`. Invokes: `useAuth`, `useRouter`, `useState`, `useTransition`, `Array.from(label)[0]?.toUpperCase`, `Array.from`. State/effect operations (including registered callbacks): `event.preventDefault`. Nested callback work: `event.preventDefault`, `signOut`. Composes: `DropdownMenu(open, onOpenChange)`, `DropdownMenuTrigger(asChild)`, `Button(variant, aria-label, className)`, `MoreVertical(className)`, `Button(variant, size, aria-label, className)`, `DropdownMenuContent(align, className)`, `DropdownMenuLabel(className)`, `HardDrive(className)`, `DropdownMenuSeparator()`, `DropdownMenuItem(asChild, className)`, `Link(href)`, `CircleHelp()`, `DropdownMenuItem(disabled, onSelect, className)`, `Loader2(className)`, `LogOut()`.
- **Returns:** `JSX.Element | null` · Source outcomes: `null`; `JSX fragment`.

### `signOut` · L22 · inside `AccountMenu`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `startTransition`. State/effect operations (including registered callbacks): `actions.signOut`, `setOpen`, `router.replace`, `toast.success`, `toast.error`. Nested callback work: `actions.signOut`, `setOpen`, `router.replace`, `toast.success`, `toast.error`, `authErrorMessage`.
- **Returns:** `void`.

## `src/components/auth/email-sign-in-form.tsx`

### `EmailSignInForm` · L15

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `challenge`, `state.loading`, `state.error`, `pending === "refresh"`, `state.user`, `state.appUser && !state.appUser.onboardingCompleted`, `error || expired`, `pending === "verify"`. Invokes: `useAuth`, `useRouter`, `useState`, `useRef`, `Math.max`, `Math.ceil`, `useEffect`, `Boolean`, `email.trim`. State/effect operations (including registered callbacks): `codeRef.current?.focus`, `emailRef.current?.focus`, `setNow`, `setCode`, `event.target.value.replace(/\D/g, "").slice`, `event.target.value.replace`, `setError`, `setChallenge`, `setNotice`, `event.preventDefault`, `setEmail`. Nested callback work: `codeRef.current?.focus`, `emailRef.current?.focus`, `window.setInterval`, `setNow`, `Date.now`, `window.clearInterval`, `refreshSession`, `setCode`, `event.target.value.replace(/\D/g, "").slice`, `event.target.value.replace`, `setError`, `setChallenge`. Composes: `Loader2(className)`, `Button(variant, className, disabled, onClick)`, `RefreshCw(className)`, `Button(asChild, className)`, `Link(href)`, `ArrowRight()`, `Input(ref, id, name, type, inputMode, autoComplete, pattern, minLength, maxLength, required, value, onChange, readOnly, aria-describedby, aria-invalid, placeholder, className)`, `Button(type, disabled, className)`, `Button(type, variant, size, disabled, onClick, className)`, `ArrowLeft()`, `Input(ref, id, name, type, autoComplete, autoCapitalize, spellCheck, maxLength, required, value, onChange, readOnly, aria-describedby, placeholder, className)`, `Mail()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX fragment`.

### `sendCode` · L49 · inside `EmailSignInForm`

- **Kind:** function.
- **Inputs:** `resend: boolean = false`.
- **What it does:** Checks/branches: `pending || (resend && remaining > 0)`, `resend`, `resend && challenge`. Invokes: `setPending`, `setError`, `setNotice`, `requestEmailCode`, `Date.now`, `setNow`, `setChallenge`, `setCode`, `authErrorMessage`. State/effect operations (including registered callbacks): `setPending`, `setError`, `setNotice`, `setNow`, `setChallenge`, `setCode`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `verifyCode` · L68 · inside `EmailSignInForm`

- **Kind:** function.
- **Inputs:** `event: FormEvent<HTMLFormElement>`.
- **What it does:** Checks/branches: `pending || !challenge || expired`, `appUser`, `active.current`, `appUser.onboardingCompleted`. Invokes: `event.preventDefault`, `setPending`, `setError`, `setNotice`, `actions.signIn`, `setCode`, `setChallenge`, `router.replace`, `authErrorMessage`, `codeRef.current?.focus`, `codeRef.current?.select`. State/effect operations (including registered callbacks): `event.preventDefault`, `setPending`, `setError`, `setNotice`, `actions.signIn`, `setCode`, `setChallenge`, `router.replace`, `codeRef.current?.focus`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `refreshSession` · L90 · inside `EmailSignInForm`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `setPending`, `actions.refreshSession`. State/effect operations (including registered callbacks): `setPending`, `actions.refreshSession`.
- **Returns:** `Promise<void>`.

## `src/components/auth/onboarding-form.tsx`

### `todayIso` · L13

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `String(now.getMonth() + 1).padStart`, `String`, `now.getMonth`, `String(now.getDate()).padStart`, `now.getDate`, `now.getFullYear`.
- **Returns:** `string` · Source outcomes: `~${now.getFullYear()}-${month}-${day}~`.

### `OnboardingForm` · L20

- **Kind:** function.
- **Inputs:** `{ appUser }: { appUser: ApplicationUser }`.
- **What it does:** Checks/branches: `fieldError.name`, `fieldError.dateOfBirth`, `error`, `pending`. Invokes: `useAuth`, `useRouter`, `useState`, `useRef`, `todayIso`, `Boolean`. State/effect operations (including registered callbacks): `setName`, `setFieldError`, `setError`, `setDateOfBirth`. Nested callback work: `setName`, `setFieldError`, `setError`, `setDateOfBirth`, `signOut`. Composes: `Input(ref, id, name, type, autoComplete, maxLength, required, value, onChange, readOnly, aria-invalid, aria-describedby, placeholder, className)`, `Input(ref, id, name, type, autoComplete, max, required, value, onChange, readOnly, aria-invalid, aria-describedby, className)`, `Button(type, disabled, className)`, `Loader2(className)`, `ArrowRight()`, `Button(type, variant, size, disabled, onClick, className)`, `Link(href, className)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <form>`.

### `submit` · L32 · inside `OnboardingForm`

- **Kind:** function.
- **Inputs:** `event: FormEvent<HTMLFormElement>`.
- **What it does:** Checks/branches: `pending`, `!name.trim()`, `!dateOfBirth`, `dateOfBirth > today`, `nextErrors.name`, `nextErrors.dateOfBirth`, `!updated.onboardingCompleted`, `throws new Error("Could not complete your profile. Please try again.")`. Invokes: `event.preventDefault`, `name.trim`, `setFieldError`, `nameRef.current?.focus`, `dobRef.current?.focus`, `setPending`, `setError`, `updateProfile`, `actions.refreshSession`, `router.replace`, `authErrorMessage`. State/effect operations (including registered callbacks): `event.preventDefault`, `nextErrors.name updated`, `nextErrors.dateOfBirth updated`, `setFieldError`, `nameRef.current?.focus`, `dobRef.current?.focus`, `setPending`, `setError`, `actions.refreshSession`, `router.replace`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `signOut` · L63 · inside `OnboardingForm`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `pending`. Invokes: `setPending`, `actions.signOut`, `router.replace`, `setError`, `authErrorMessage`. State/effect operations (including registered callbacks): `setPending`, `actions.signOut`, `router.replace`, `setError`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

## `src/components/auth/require-auth.tsx`

### `RequireAuth` · L8

- **Kind:** function.
- **Inputs:** `{ children }: { children: ReactNode }`.
- **What it does:** Checks/branches: `state.loading || !authenticated`, `state.loading`, `incomplete && pathname !== "/onboarding"`. Invokes: `useAuth`, `usePathname`, `useRouter`, `Boolean`, `useEffect`. State/effect operations (including registered callbacks): `router.replace`. Nested callback work: `router.replace`. Composes: `Loader2(className)`.
- **Returns:** `string | number | bigint | boolean | JSX.Element | Iterable<ReactNode> | Promise<AwaitedReactNode> | null | undefined` · Source outcomes: `JSX <main>`; `children`.

## `src/components/brand.tsx`

### `BrandMark` · L5

- **Kind:** function.
- **Inputs:** `{ className }: { className?: string }`.
- **What it does:** Invokes: `cn`. Composes: `BookOpenText(className, strokeWidth)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <span>`.

### `Brand` · L13

- **Kind:** function.
- **Inputs:** `{ className }: { className?: string }`.
- **What it does:** Invokes: `cn`. Composes: `Link(href, aria-label, className)`, `BrandMark()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Link>`.

## `src/components/chat/chat-composer.tsx`

### `ChatComposer` · L11

- **Kind:** function.
- **Inputs:** `{ projectId, conversationId, readyDocumentCount, onAddSources }: { projectId: string; conversationId: string; readyDocumentCount: number; onAddSources: () => void; }`.
- **What it does:** Checks/branches: `identity`, `draftKey !== prevDraftKey`, `hasSources`, `readyDocumentCount === 1`, `pending`. Invokes: `useWorkspace`, `conversationScope`, `useState`, `useId`, `setPrevDraftKey`, `setInput`, `input.trim`. State/effect operations (including registered callbacks): `setPrevDraftKey`, `setInput`, `event.preventDefault`, `event.currentTarget.form?.requestSubmit`. Nested callback work: `conversationScope`, `change`, `event.preventDefault`, `event.currentTarget.form?.requestSubmit`, `stopMessage`. Composes: `Textarea(id, value, onChange, onKeyDown, disabled, maxLength, rows, placeholder, className)`, `Tooltip()`, `TooltipTrigger(asChild)`, `Button(type, variant, size, aria-label, onClick, className)`, `Plus()`, `TooltipContent()`, `Square(className)`, `Button(type, size, disabled, aria-label, className)`, `ArrowUp(className)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <div>`.

### `submit` · L40 · inside `ChatComposer`

- **Kind:** function.
- **Inputs:** `event: FormEvent`.
- **What it does:** Checks/branches: `!input.trim() || pending || !hasSources`, `draftKey`. Invokes: `event.preventDefault`, `input.trim`, `setInput`, `clearDraft`, `sendMessage`. State/effect operations (including registered callbacks): `event.preventDefault`, `setInput`.
- **Returns:** `void` · Source outcomes: `void`.

### `change` · L49 · inside `ChatComposer`

- **Kind:** function.
- **Inputs:** `value: string`.
- **What it does:** Checks/branches: `draftKey`. Invokes: `setInput`, `setDraft`. State/effect operations (including registered callbacks): `setInput`, `setDraft`.
- **Returns:** `void`.

## `src/components/chat/chat-message.tsx`

### `Markdown` · L15

- **Kind:** dynamic binding.
- **Inputs:** `none`.
- **What it does:** Invokes: `import`.
- **Binding type:** `ComponentType<{ text: string; }>` · Source outcomes: `import("@/components/chat/markdown")`.

### `loading` · L15 · inside `Markdown`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Composes: `Skeleton(className)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Skeleton>`.

### `ChatMessage` · L17

- **Kind:** function.
- **Inputs:** `{ message, projectId, onOpenCitation }: { message: Message; projectId: string; onOpenCitation?: OpenCitation }`.
- **What it does:** Checks/branches: `message.role === "user"`, `message.generationStatus === "pending" || message.generationStatus === "generating"`, `failed`, `message.generationStatus === "cancelled"`, `message.role === "system"`. Composes: `AssistantMessage(message, projectId, onOpenCitation)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <article>`; `JSX <AssistantMessage>`.

### `AssistantMessage` · L40

- **Kind:** function.
- **Inputs:** `{ message, projectId, onOpenCitation }: { message: Message; projectId: string; onOpenCitation?: OpenCitation }`.
- **What it does:** Checks/branches: `message.citations?.length`, `saved`. Invokes: `useWorkspace`, `useState`, `Boolean`. Nested callback work: `state.notes.find`, `copy`, `toggleBookmark`. Composes: `Sparkles(className, strokeWidth)`, `Markdown(text)`, `Citations(citations, projectId, onOpenCitation)`, `Tooltip()`, `TooltipTrigger(asChild)`, `Button(variant, size, onClick, aria-label, className)`, `Copy(className)`, `TooltipContent()`, `Button(variant, size, disabled, aria-pressed, onClick, className)`, `BookmarkCheck(className)`, `Bookmark(className)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <article>`.

### `toggleBookmark` · L46 · inside `AssistantMessage`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `saved`, `!isAbortError(error)`. Invokes: `setBusy`, `removeNote`, `bookmarkAnswer`, `toast.success`, `isAbortError`, `toast.error`, `v2ErrorMessage`. State/effect operations (including registered callbacks): `setBusy`, `toast.success`, `toast.error`.
- **Returns:** `Promise<void>`.

### `copy` · L55 · inside `AssistantMessage`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `navigator.clipboard.writeText`, `toast.success`, `toast.error`. State/effect operations (including registered callbacks): `toast.success`, `toast.error`.
- **Returns:** `Promise<void>`.

## `src/components/chat/citations.tsx`

### `Citations` · L13

- **Kind:** function.
- **Inputs:** `{ citations, projectId, onOpenCitation }: { citations: Citation[]; projectId?: string; onOpenCitation?: OpenCitation }`.
- **What it does:** Checks/branches: `active && projectId`. Invokes: `useState`, `citations.map`, `documentFileUrl`. State/effect operations (including registered callbacks): `setActive`. Nested callback work: `onOpenCitation`, `setActive`. Composes: `Tooltip(key)`, `TooltipTrigger(asChild)`, `Button(variant, size, aria-label, onClick, className)`, `FileText(className)`, `TooltipContent()`, `Dialog(open, onOpenChange)`, `DialogContent(className)`, `DialogHeader()`, `DialogTitle(className)`, `Quote(className)`, `DialogDescription(className)`, `DialogFooter()`, `Button(asChild)`, `ArrowUpRight()`, `Button(variant, onClick)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX fragment`.

Type contracts: `OpenCitation`.

## `src/components/chat/markdown.tsx`

### `Markdown` · L7

- **Kind:** function.
- **Inputs:** `{ text }: { text: string }`.
- **What it does:** Composes: `ReactMarkdown(remarkPlugins, skipHtml, components)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <div>`.

### `a` · L8 · inside `Markdown`

- **Kind:** function.
- **Inputs:** `{ href, children }: ClassAttributes<HTMLAnchorElement> & AnchorHTMLAttributes<HTMLAnchorElement> & ExtraProps`.
- **What it does:** Computes: `JSX <a>`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <a>`.

## `src/components/documents/source-upload-dialog.tsx`

### `PdfDropzone` · L12

- **Kind:** function.
- **Inputs:** `{ disabled, onFiles }: { disabled: boolean; onFiles: (files: File[]) => void }`.
- **What it does:** Invokes: `useRef`, `useState`, `cn`. State/effect operations (including registered callbacks): `event.preventDefault`, `setDragging`. Nested callback work: `onFiles`, `Array.from`, `inputRef.current?.click`, `event.preventDefault`, `setDragging`. Composes: `Button(variant, disabled, onClick, onDragOver, onDragLeave, onDrop, className)`, `Upload(className)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX fragment`.

### `drop` · L15 · inside `PdfDropzone`

- **Kind:** function.
- **Inputs:** `event: DragEvent<HTMLButtonElement>`.
- **What it does:** Checks/branches: `!disabled`. Invokes: `event.preventDefault`, `setDragging`, `onFiles`, `Array.from`. State/effect operations (including registered callbacks): `event.preventDefault`, `setDragging`.
- **Returns:** `void`.

### `DocumentUploadDialog` · L32

- **Kind:** function.
- **Inputs:** `{ projectId, onClose }: { projectId: string; onClose: () => void }`.
- **What it does:** Checks/branches: `uploadingProjectId === projectId`, `uploading && uploadingProjectId !== projectId`, `queue.length`, `documents.length`, `uploading`. Invokes: `useWorkspace`, `queue.map`, `documents.map`. Nested callback work: `projectScope`, `close`, `uploadDocuments`, `documents.find`, `cn`, `documentStatusLabel`, `jobStageLabel`. Composes: `Dialog(open, onOpenChange)`, `DialogContent(className)`, `DialogHeader()`, `DialogTitle(className)`, `DialogDescription()`, `PdfDropzone(disabled, onFiles)`, `CircleAlert(className)`, `Check(className)`, `Loader2(className)`, `FileText(className)`, `Button(variant, size, disabled, aria-label)`, `RotateCcw()`, `DialogFooter(className)`, `Button(variant, onClick)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Dialog>`.

### `close` · L44 · inside `DocumentUploadDialog`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `!uploading && uploadingProjectId === projectId`. Invokes: `clearUploadQueue`, `onClose`.
- **Returns:** `void`.

## `src/components/feedback-button.tsx`

### `FeedbackButton` · L10

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `useState`, `feedback.trim`. State/effect operations (including registered callbacks): `setFeedback`. Nested callback work: `setFeedback`, `copyFeedback`. Composes: `Dialog()`, `DialogTrigger(asChild)`, `DialogContent(className)`, `DialogHeader()`, `DialogTitle(className)`, `MessageSquare(className)`, `DialogDescription()`, `Textarea(id, value, onChange, placeholder, className, maxLength)`, `DialogFooter()`, `Button(onClick, disabled)`, `Copy()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Dialog>`.

### `copyFeedback` · L12 · inside `FeedbackButton`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `navigator.clipboard.writeText`, `feedback.trim`, `toast.success`, `toast.error`. State/effect operations (including registered callbacks): `toast.success`, `toast.error`.
- **Returns:** `Promise<void>`.

## `src/components/icons/icons.tsx`

### `Svg` · L6

- **Kind:** function.
- **Inputs:** `{className = "h-5 w-5", children}: IconProps & {children: ReactNode}`.
- **What it does:** Computes: `JSX <svg>`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <svg>`.

### `GridIcon` · L23

- **Kind:** function.
- **Inputs:** `props: IconProps`.
- **What it does:** Composes: `Svg(...)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Svg>`.

### `FileIcon` · L34

- **Kind:** function.
- **Inputs:** `props: IconProps`.
- **What it does:** Composes: `Svg(...)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Svg>`.

### `FolderIcon` · L43

- **Kind:** function.
- **Inputs:** `props: IconProps`.
- **What it does:** Composes: `Svg(...)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Svg>`.

### `ChatIcon` · L50

- **Kind:** function.
- **Inputs:** `props: IconProps`.
- **What it does:** Composes: `Svg(...)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Svg>`.

### `NoteIcon` · L58

- **Kind:** function.
- **Inputs:** `props: IconProps`.
- **What it does:** Composes: `Svg(...)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Svg>`.

### `GearIcon` · L67

- **Kind:** function.
- **Inputs:** `props: IconProps`.
- **What it does:** Composes: `Svg(...)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Svg>`.

### `HelpIcon` · L76

- **Kind:** function.
- **Inputs:** `props: IconProps`.
- **What it does:** Composes: `Svg(...)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Svg>`.

### `SendIcon` · L86

- **Kind:** function.
- **Inputs:** `props: IconProps`.
- **What it does:** Composes: `Svg(...)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Svg>`.

### `PlusIcon` · L95

- **Kind:** function.
- **Inputs:** `props: IconProps`.
- **What it does:** Composes: `Svg(...)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Svg>`.

### `SpinnerIcon` · L104

- **Kind:** function.
- **Inputs:** `props: IconProps`.
- **What it does:** Composes: `Svg(...)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Svg>`.

### `SparkleIcon` · L112

- **Kind:** function.
- **Inputs:** `props: IconProps`.
- **What it does:** Composes: `Svg(...)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Svg>`.

Type contracts: `IconProps`.

## `src/components/projects/conversation-chat.tsx`

### `ConversationChat` · L19

- **Kind:** function.
- **Inputs:** `{ readyDocumentCount, onOpenCitation }: { readyDocumentCount: number; onOpenCitation?: OpenCitation }`.
- **What it does:** Checks/branches: `latestTurn?.generationStatus === "pending" || latestTurn?.generationStatus === "generating…`, `!activeId`, `nextCursor`, `messagesStatus === "loading" && !messages.length`, `!messages.length`, `pending`, `(error || retryable) && !pending`, `retryable`. Invokes: `useProject`, `useWorkspace`, `messages.findLast`, `useState`, `useEffect`, `latestTurn?.id.startsWith`, `useRef`, `messages.map`. State/effect operations (including registered callbacks): `setTimeout`, `container.scrollTo`, `actions.openPanel`. Nested callback work: `conversationScope`, `Date.parse`, `Number.isFinite`, `setTimeout`, `clearTimeout`, `loadMessages`, `messages.at`, `container.scrollTo`, `window.matchMedia`, `loadOlder`, `actions.openPanel`, `cancelTurn`. Composes: `ProjectHome(readyDocumentCount)`, `WorkspaceNotices()`, `Button(variant, size, onClick)`, `Loader2(className)`, `EmptyChat(readyDocumentCount, onAddSources)`, `ChatMessage(key, message, projectId, onOpenCitation)`, `Sparkles(className)`, `Button(variant, size, className, onClick)`, `Square(className)`, `Button(variant, size, disabled, onClick)`, `RotateCcw(className)`, `FileUp(className)`, `ChatComposer(projectId, conversationId, readyDocumentCount, onAddSources)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <ProjectHome>`; `JSX fragment`.

### `checkExpiry` · L35 · inside `ConversationChat`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `remaining > 0`. Invokes: `Date.now`, `setTimeout`, `Math.min`, `setExpiredDeadline`. State/effect operations (including registered callbacks): `timer updated`, `setTimeout`, `setExpiredDeadline`.
- **Returns:** `void`.

### `loadOlder` · L73 · inside `ConversationChat`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `container`. Invokes: `loadOlderMessages`. State/effect operations (including registered callbacks): `anchorRef.current updated`.
- **Returns:** `Promise<void>`.

### `EmptyChat` · L127

- **Kind:** function.
- **Inputs:** `{ readyDocumentCount, onAddSources }: { readyDocumentCount: number; onAddSources: () => void }`.
- **What it does:** Checks/branches: `!hasSources`, `readyDocumentCount === 1`, `!conversationId`. Invokes: `useProject`, `useWorkspace`. Nested callback work: `start`. Composes: `BrandMark(className)`, `Button(onClick, className)`, `FileUp(className)`, `FileText(className)`, `ArrowUpRight(className)`, `Layers3(className)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <section>`.

### `start` · L131 · inside `EmptyChat`

- **Kind:** function.
- **Inputs:** `prompt: string`.
- **What it does:** Checks/branches: `!conversationId`. Invokes: `sendMessage`.
- **Returns:** `void` · Source outcomes: `void`.

### `ProjectHome` · L152

- **Kind:** function.
- **Inputs:** `{ readyDocumentCount }: { readyDocumentCount: number }`.
- **What it does:** Checks/branches: `conversations.length`. Invokes: `useProject`, `useWorkspace`, `conversations.map`. State/effect operations (including registered callbacks): `actions.openPanel`. Nested callback work: `projectScope`, `actions.openPanel`, `encodeURIComponent`. Composes: `WorkspaceNotices()`, `Button(onClick)`, `FileUp(className)`, `Button(variant, onClick)`, `PlusIcon()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <div>`.

### `PlusIcon` · L189

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Computes: `JSX <span>`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <span>`.

## `src/components/projects/pdf-citation-match.ts`

### `normalizeParts` · L6

- **Kind:** function.
- **Inputs:** `parts: { text: string; node?: Text }[]`.
- **What it does:** Checks/branches: `part.node`, `char === "\u00ad"`, `/\s/u.test(char)`, `normalized === " " && (!text || text.endsWith(" "))`. Invokes: `/\s/u.test`, `text.endsWith`, `offsets.push`, `text.trimEnd`. State/effect operations (including registered callbacks): `offset updated`.
- **Returns:** `{ text: string; offsets: (SourceOffset | undefined)[]; }` · Source outcomes: `{ text: text.trimEnd(), offsets }`.

### `matchCitation` · L25

- **Kind:** function.
- **Inputs:** `layer: HTMLElement; quote: string; page: HTMLElement = layer`.
- **What it does:** Checks/branches: `node instanceof Text`, `node instanceof HTMLBRElement`, `!target`, `start < 0 || normalized.text.indexOf(target, start + 1) >= 0`, `!source`, `rect.width < 1 || rect.height < 1`, `last`, `(horizontal && horizontalGap > Math.max(last.height, next.height) * 3) || (vertical && ver…`. Invokes: `document.createTreeWalker`, `walker.nextNode`, `parts.push`, `normalizeParts`, `normalized.text.indexOf`, `normalized.offsets.slice`, `matches.get`, `matches.set`, `page.getBoundingClientRect`, `document.createRange`, `range.setStart`, `range.setEnd`, `range.getClientRects`, `result.at`, `Math.abs`, `Math.min`.
- **Returns:** `HighlightRect[]` · Source outcomes: `[]`; `result`.

Type contracts: `SourceOffset`, `HighlightRect`.

## `src/components/projects/pdf-citation-reader.tsx`

### `subscribeDesktop` · L13

- **Kind:** function.
- **Inputs:** `notify: () => void`.
- **What it does:** Invokes: `window.matchMedia`, `query.addEventListener`. Nested callback work: `query.removeEventListener`.
- **Returns:** `() => void` · Source outcomes: `() => query.removeEventListener("change", notify)`.

### `isDesktop` · L18

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `window.matchMedia`.
- **Returns:** `boolean` · Source outcomes: `window.matchMedia(desktopQuery).matches`.

### `isDesktopOnServer` · L19

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Computes: `false`.
- **Returns:** `boolean` · Source outcomes: `false`.

### `loadPdfJs` · L21

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `import`, `new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString`. State/effect operations (including registered callbacks): `pdfjs.GlobalWorkerOptions.workerSrc updated`.
- **Returns:** `Promise<{ default: typeof import("D:/AI_Projects/Documind/Frontend/node_modules/pdfjs-dist/types/src/pdf"); AbortException: typeof AbortException; AnnotationEditorLayer: typeof AnnotationEditorLayer; ... 59 more ...; XfaLayer: typeof XfaLayer; }>` · Source outcomes: `pdfjs`.

### `pdfError` · L27

- **Kind:** function.
- **Inputs:** `error: unknown`.
- **What it does:** Checks/branches: `error && typeof error === "object" && "status" in error`, `status === 401`, `status === 403 || status === 404`, `error instanceof Error && error.name === "InvalidPDFException"`.
- **Returns:** `"Session expired. Sign in again to open the PDF." | "This PDF is no longer available." | "This file could not be read as a PDF." | "Could not load the PDF. Try again."` · Source outcomes: `"Session expired. Sign in again to open the PDF."`; `"This PDF is no longer available."`; `"This file could not be read as a PDF."`; `"Could not load the PDF. Try again."`.

### `PdfCitationReader` · L37

- **Kind:** function.
- **Inputs:** `{ projectId, citation, jump, onClose }: { projectId: string; citation: Citation; jump: number; onClose: () => void; }`.
- **What it does:** Checks/branches: `loaded?.url === url && loaded.retry === retry`, `result && "pdf" in result`, `request?.jump === jump`, `validCitation`, `reading?.key === jumpKey`, `pdf`, `desktop`. Invokes: `useSyncExternalStore`, `documentFileUrl`, `useState`, `JSON.stringify`, `Number.isInteger`, `useCallback`, `useEffect`, `Math.round`. State/effect operations (including registered callbacks): `setReading`, `setLoaded`, `task?.destroy().catch`, `task?.destroy`, `setZoom`, `setRetry`, `event.preventDefault`. Nested callback work: `setReading`, `loadPdfJs().then`, `loadPdfJs`, `pdfjs.getDocument`, `task.promise.then`, `setLoaded`, `pdfError`, `task?.destroy().catch`, `task?.destroy`, `goTo`, `Math.min`, `Math.max`. Composes: `Button(size, variant, onClick, aria-label)`, `Button(size, variant, disabled, onClick)`, `Button(size, variant, disabled, onClick, aria-label)`, `Button(size, variant, onClick)`, `PdfPageStack(key, pdf, zoom, jump, target, focusQuote, citation, onPage)`, `Sheet(open, onOpenChange)`, `SheetContent(showCloseButton, className, onCloseAutoFocus)`, `SheetTitle(className)`, `SheetDescription(className)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <aside>`; `JSX <Sheet>`.

### `reportPage` · L54 · inside `PdfCitationReader`

- **Kind:** useCallback binding.
- **Inputs:** `key: string; page: number`.
- **What it does:** Invokes: `setReading`. State/effect operations (including registered callbacks): `setReading`.
- **Returns:** `void`.

### `goTo` · L76 · inside `PdfCitationReader`

- **Kind:** function.
- **Inputs:** `target: number; focusQuote: boolean = false`.
- **What it does:** Invokes: `setRequest`. State/effect operations (including registered callbacks): `setRequest`.
- **Returns:** `void`.

### `makePageLayout` · L121

- **Kind:** function.
- **Inputs:** `count: number; width: number; ratios: ReadonlyMap<number, number>`.
- **What it does:** Invokes: `ratios.get`, `ratios.values().next`, `ratios.values`, `Array.from`. Nested callback work: `Math.ceil`, `ratios.get`.
- **Returns:** `{ number: number; top: number; height: number; }[]` · Source outcomes: `Array.from({ length: count }, (_, index) => { const number = index + 1; const height = Math.ceil(width * (ratios.get(number) ?? estimat…`.

### `pageAt` · L133

- **Kind:** function.
- **Inputs:** `layout: ReturnType<typeof makePageLayout>; point: number`.
- **What it does:** Checks/branches: `point < item.top + item.height + pageGap / 2`. State/effect operations (including registered callbacks): `right updated`, `left updated`.
- **Returns:** `{ number: number; top: number; height: number; }` · Source outcomes: `layout[left]`.

### `PdfPageStack` · L145

- **Kind:** function.
- **Inputs:** `{ pdf, zoom, jump, target, focusQuote, citation, onPage }: { pdf: PDFDocumentProxy; zoom: number; jump: string; target: number; focusQuote: boolean; citation: Citation; onPage: (key: string, page: number) => void; }`.
- **What it does:** Checks/branches: `targetChanged`, `final`. Invokes: `useRef`, `useState`, `Math.max`, `Math.min`, `Math.round`, `useMemo`, `pageAt`, `layout.slice`, `useLayoutEffect`, `useCallback`, `layout.at`, `visible.map`. State/effect operations (including registered callbacks): `setSize`, `setView`, `setRatios`, `viewport.scrollTo`. Nested callback work: `makePageLayout`, `Math.max`, `setSize`, `observer.observe`, `observer.disconnect`, `pageAt`, `Math.min`, `setView`, `onPage`, `requestAnimationFrame`, `cancelAnimationFrame`, `setRatios`. Composes: `PdfPage(pdf, number, width, measurePage, onPaint, quote)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <div>`.

### `layout` · L159 · inside `PdfPageStack`

- **Kind:** useMemo binding.
- **Inputs:** `none`.
- **What it does:** Invokes: `makePageLayout`, `Math.max`.
- **Binding type:** `{ number: number; top: number; height: number; }[]` · Source outcomes: `makePageLayout(pdf.numPages, Math.max(width, 1), ratios)`.

### `reportScroll` · L181 · inside `PdfPageStack`

- **Kind:** useCallback binding.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `!viewport`, `!current`. Invokes: `pageAt`, `Math.min`, `setView`, `onPage`. State/effect operations (including registered callbacks): `anchor.current updated`, `setView`.
- **Returns:** `void` · Source outcomes: `void`.

### `measurePage` · L208 · inside `PdfPageStack`

- **Kind:** useCallback binding.
- **Inputs:** `number: number; ratio: number`.
- **What it does:** Invokes: `setRatios`. State/effect operations (including registered callbacks): `setRatios`. Nested callback work: `previous.get`, `new Map(previous).set`.
- **Returns:** `void`.

### `onPaint` · L212 · inside `PdfPageStack`

- **Kind:** useCallback binding.
- **Inputs:** `number: number; firstRect?: HighlightRect`.
- **What it does:** Checks/branches: `pending.current !== jump || number !== citation.pageNumber || !viewport`, `page && firstRect`. Invokes: `viewport.scrollTo`, `Math.max`, `reportScroll`. State/effect operations (including registered callbacks): `pending.current updated`, `viewport.scrollTo`.
- **Returns:** `void` · Source outcomes: `void`.

### `cancelPendingJump` · L223 · inside `PdfPageStack`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** State/effect operations (including registered callbacks): `pending.current updated`.
- **Returns:** `void`.

### `PdfPage` · L238

- **Kind:** function.
- **Inputs:** `{ pdf, number, quote, width, measurePage, onPaint }: { pdf: PDFDocumentProxy; number: number; quote: string | null; width: number; measurePage: (number: number, ratio: number) => void; onPaint: (number: number, firstRect?: HighlightRect) => void; }`.
- **What it does:** Checks/branches: `paint?.pdf === pdf && paint.key === key`, `shown?.error`, `shown && !shown.error && quote && !shown.rectangles.length`. Invokes: `useRef`, `useState`, `JSON.stringify`, `useEffect`, `shown?.rectangles.map`. State/effect operations (including registered callbacks): `setPaint`. Nested callback work: `document.createElement`, `page.append`, `host.prepend`, `Promise.all([loadPdfJs(), pdf.getPage(number)]).then`, `Promise.all`, `loadPdfJs`, `pdf.getPage`, `pdfPage.getViewport`, `measurePage`, `Math.min`, `Math.sqrt`, `Math.ceil`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX fragment`.

Type contracts: `Load`.

## `src/components/projects/project-card.tsx`

### `ProjectCard` · L11

- **Kind:** function.
- **Inputs:** `{ project, onRename, onDelete }: { project: Project; onRename: () => void; onDelete: () => void }`.
- **What it does:** Invokes: `projectHref`, `editedLabel`. Composes: `Card(className)`, `BookOpenText(className, strokeWidth)`, `DropdownMenu()`, `DropdownMenuTrigger(asChild)`, `Button(variant, size, aria-label, className)`, `MoreHorizontal()`, `DropdownMenuContent(align, className)`, `DropdownMenuItem(onSelect, className)`, `PencilLine()`, `DropdownMenuSeparator()`, `DropdownMenuItem(variant, onSelect, className)`, `Trash2()`, `Link(href, aria-label, className)`, `ArrowUpRight(className)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Card>`.

## `src/components/projects/project-dialogs.tsx`

### `ProjectNameDialog` · L16

- **Kind:** function.
- **Inputs:** `{ title, description, initialName, initialDescription, submitLabel, onSubmit, onClose, busy }: { title: string; description: string; initialName: string; initialDescription?: string; submitLabel: string; onSubmit: (name: string, description: string | null) => void; onClose: () => void; busy?: boolean; }`.
- **What it does:** Checks/branches: `busy`. Invokes: `useId`, `useState`, `name.trim`. State/effect operations (including registered callbacks): `setName`, `setDesc`. Nested callback work: `onClose`, `setName`, `setDesc`. Composes: `Dialog(open, onOpenChange)`, `DialogContent(className)`, `DialogHeader()`, `NotebookPen(className)`, `DialogTitle(className)`, `DialogDescription()`, `Input(id, value, onChange, placeholder, maxLength, required, className)`, `Textarea(id, value, onChange, placeholder, maxLength, rows)`, `DialogFooter()`, `Button(type, variant, onClick)`, `Button(type, disabled)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Dialog>`.

### `submit` · L23 · inside `ProjectNameDialog`

- **Kind:** function.
- **Inputs:** `event: FormEvent`.
- **What it does:** Checks/branches: `name.trim()`, `desc.trim()`. Invokes: `event.preventDefault`, `name.trim`, `onSubmit`, `desc.trim`. State/effect operations (including registered callbacks): `event.preventDefault`.
- **Returns:** `void`.

### `CreateProjectDialog` · L41

- **Kind:** function.
- **Inputs:** `{ onClose }: { onClose: () => void }`.
- **What it does:** Invokes: `useWorkspace`, `useState`, `useRouter`. Composes: `ProjectNameDialog(title, description, initialName, submitLabel, onSubmit, onClose, busy)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <ProjectNameDialog>`.

### `create` · L45 · inside `CreateProjectDialog`

- **Kind:** function.
- **Inputs:** `name: string; description: string | null`.
- **What it does:** Checks/branches: `!project`. Invokes: `setBusy`, `createProject`, `onClose`, `router.push`, `projectHref`, `toast.error`, `v2ErrorMessage`. State/effect operations (including registered callbacks): `setBusy`, `router.push`, `toast.error`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `RenameProjectDialog` · L59

- **Kind:** function.
- **Inputs:** `{ project, onClose }: { project: Project; onClose: () => void }`.
- **What it does:** Invokes: `useWorkspace`, `useState`. Composes: `ProjectNameDialog(title, description, initialName, initialDescription, submitLabel, onSubmit, onClose, busy)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <ProjectNameDialog>`.

### `rename` · L62 · inside `RenameProjectDialog`

- **Kind:** function.
- **Inputs:** `name: string`.
- **What it does:** Invokes: `setBusy`, `renameProject`, `onClose`, `toast.success`, `toast.error`, `v2ErrorMessage`. State/effect operations (including registered callbacks): `setBusy`, `toast.success`, `toast.error`.
- **Returns:** `Promise<void>`.

### `DeleteProjectDialog` · L71

- **Kind:** function.
- **Inputs:** `{ project, onClose, onDeleted }: { project: Project; onClose: () => void; onDeleted?: () => void }`.
- **What it does:** Checks/branches: `busy`. Invokes: `useWorkspace`, `useState`. Nested callback work: `onClose`, `remove`. Composes: `Dialog(open, onOpenChange)`, `DialogContent()`, `DialogHeader()`, `DialogTitle()`, `DialogDescription()`, `DialogFooter()`, `Button(variant, onClick)`, `Button(variant, disabled, onClick)`, `Trash2()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Dialog>`.

### `remove` · L74 · inside `DeleteProjectDialog`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `!ok`. Invokes: `setBusy`, `deleteProject`, `onClose`, `onDeleted`, `toast.success`, `toast.error`, `v2ErrorMessage`. State/effect operations (including registered callbacks): `setBusy`, `toast.success`, `toast.error`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `CreateConversationDialog` · L96

- **Kind:** function.
- **Inputs:** `{ projectId, onClose, onCreated }: { projectId: string; onClose: () => void; onCreated: (conversationId: string) => void }`.
- **What it does:** Checks/branches: `busy`. Invokes: `useWorkspace`, `useState`, `useId`. State/effect operations (including registered callbacks): `setTitle`. Nested callback work: `onClose`, `setTitle`. Composes: `Dialog(open, onOpenChange)`, `DialogContent(className)`, `DialogHeader()`, `DialogTitle(className)`, `DialogDescription()`, `Input(id, value, onChange, placeholder, maxLength, className)`, `DialogFooter()`, `Button(type, variant, onClick)`, `Button(type, disabled)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Dialog>`.

### `submit` · L101 · inside `CreateConversationDialog`

- **Kind:** function.
- **Inputs:** `event: FormEvent`.
- **What it does:** Checks/branches: `!conversation`. Invokes: `event.preventDefault`, `setBusy`, `createConversationForProject`, `title.trim`, `onClose`, `onCreated`, `toast.error`, `v2ErrorMessage`. State/effect operations (including registered callbacks): `event.preventDefault`, `setBusy`, `toast.error`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `RenameConversationDialog` · L126

- **Kind:** function.
- **Inputs:** `{ projectId, conversationId, initialTitle, onClose }: { projectId: string; conversationId: string; initialTitle: string; onClose: () => void }`.
- **What it does:** Checks/branches: `busy`. Invokes: `useWorkspace`, `useState`, `useId`, `title.trim`. State/effect operations (including registered callbacks): `setTitle`. Nested callback work: `onClose`, `setTitle`. Composes: `Dialog(open, onOpenChange)`, `DialogContent(className)`, `DialogHeader()`, `DialogTitle()`, `DialogDescription()`, `Input(id, value, onChange, maxLength, required, className)`, `DialogFooter()`, `Button(type, variant, onClick)`, `Button(type, disabled)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Dialog>`.

### `submit` · L131 · inside `RenameConversationDialog`

- **Kind:** function.
- **Inputs:** `event: FormEvent`.
- **What it does:** Checks/branches: `!title.trim()`. Invokes: `event.preventDefault`, `title.trim`, `setBusy`, `renameConversation`, `onClose`, `toast.success`, `toast.error`, `v2ErrorMessage`. State/effect operations (including registered callbacks): `event.preventDefault`, `setBusy`, `toast.success`, `toast.error`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `DeleteConversationDialog` · L152

- **Kind:** function.
- **Inputs:** `{ projectId, conversationId, title, onClose }: { projectId: string; conversationId: string; title: string | null; onClose: () => void }`.
- **What it does:** Checks/branches: `busy`. Invokes: `useWorkspace`, `useState`. Nested callback work: `onClose`, `remove`. Composes: `Dialog(open, onOpenChange)`, `DialogContent()`, `DialogHeader()`, `DialogTitle()`, `DialogDescription()`, `DialogFooter()`, `Button(variant, onClick)`, `Button(variant, disabled, onClick)`, `Trash2()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Dialog>`.

### `remove` · L155 · inside `DeleteConversationDialog`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `setBusy`, `deleteConversationForProject`, `onClose`, `toast.success`, `toast.error`, `v2ErrorMessage`. State/effect operations (including registered callbacks): `setBusy`, `toast.success`, `toast.error`.
- **Returns:** `Promise<void>`.

## `src/components/projects/project-header.tsx`

### `ProjectHeader` · L12

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `sidebarCollapsed`, `storageError`, `pending`. Invokes: `useProject`, `useWorkspace`. State/effect operations (including registered callbacks): `actions.setSidebarCollapsed`, `actions.openPanel`. Nested callback work: `Object.values(state.pendingByScope).some`, `Object.values`, `actions.setSidebarCollapsed`, `actions.openPanel`. Composes: `SheetTrigger(asChild)`, `Button(variant, size, className, data-dialog-return-focus, aria-label)`, `Menu()`, `Button(variant, size, className, aria-label, onClick)`, `PanelLeftOpen()`, `Tooltip()`, `TooltipTrigger(asChild)`, `HardDrive(className)`, `Check(className)`, `TooltipContent()`, `ThemeMenu()`, `Button(variant, size, onClick, className)`, `Share2(className)`, `DropdownMenu()`, `DropdownMenuTrigger(asChild)`, `Button(variant, size, aria-label, className)`, `MoreHorizontal()`, `DropdownMenuContent(align, className)`, `DropdownMenuItem(onSelect, className)`, `PencilLine()`, `DropdownMenuSeparator()`, `DropdownMenuItem(variant, onSelect, className)`, `Trash2()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <header>`.

## `src/components/projects/project-library.tsx`

### `ProjectLibrary` · L24

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `search`, `loading`, `projects.length === 1`, `page?.status === "error"`, `!deferredSearch`, `!projects.length && !deferredSearch`, `nextCursor && !loading`, `!loading && deferredSearch && !filtered.length`. Invokes: `useWorkspace`, `useState`, `useDeferredValue(search).trim().toLowerCase`, `useDeferredValue(search).trim`, `useDeferredValue`, `useRef`, `projects.filter`, `useEffect`, `[0, 1, 2].map`, `filtered.map`. State/effect operations (including registered callbacks): `setSearch`, `searchRef.current?.focus`, `setDialog`. Nested callback work: `projectScope`, `project.name.toLowerCase().includes`, `project.name.toLowerCase`, `a.name.localeCompare`, `Date.parse`, `loadProjects`, `document.addEventListener`, `document.removeEventListener`, `setSearch`, `searchRef.current?.focus`, `setDialog`, `refreshProjects`. Composes: `Brand()`, `Search(className)`, `Input(ref, id, type, value, onChange, placeholder, className)`, `Button(variant, size, onClick, aria-label, className)`, `X()`, `Tooltip()`, `TooltipTrigger(asChild)`, `Button(variant, size, asChild, className)`, `Link(href, aria-label)`, `CircleHelp()`, `TooltipContent()`, `ThemeMenu()`, `AccountMenu()`, `Button(onClick, disabled, className)`, `Plus(className)`, `WorkspaceNotices()`, `HardDrive(className)`, `Select(value, onValueChange)`, `SelectTrigger(aria-label, size, className)`, `SelectValue()`, `SelectContent()`, `SelectItem(value)`, `Button(variant, className, onClick)`, `Skeleton(key, className)`, `Plus(className, strokeWidth)`, `ProjectCard(key, project, onRename, onDelete)`, `GettingStartedCard()`, `Button(variant, onClick)`, `Button(variant, onClick, className)`, `CreateProjectDialog(onClose)`, `RenameProjectDialog(project, onClose)`, `DeleteProjectDialog(project, onClose)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX fragment`.

### `focusSearch` · L44 · inside `ProjectLibrary`

- **Kind:** function.
- **Inputs:** `event: KeyboardEvent`.
- **What it does:** Checks/branches: `(event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k"`. Invokes: `event.key.toLowerCase`, `event.preventDefault`, `searchRef.current?.focus`. State/effect operations (including registered callbacks): `event.key.toLowerCase`, `event.preventDefault`, `searchRef.current?.focus`.
- **Returns:** `void`.

### `GettingStartedCard` · L116

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Composes: `Card(className)`, `Sparkles(className)`, `FileUp(className)`, `ArrowRight(className)`, `BookOpenText(className)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Card>`.

Type contracts: `LibraryDialog`.

## `src/components/projects/project-provider.tsx`

### `ProjectProvider` · L28

- **Kind:** function.
- **Inputs:** `{ project, conversationId, children }: { project: Project; conversationId: string | null; children: ReactNode }`.
- **What it does:** Invokes: `useState`, `projectScope`. State/effect operations (including registered callbacks): `setMobileNavigationOpen`, `setPanel`. Nested callback work: `setMobileNavigationOpen`, `setPanel`. Composes: `ProjectContext(value)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <ProjectContext>`.

### `openPanel` · L36 · inside `ProjectProvider`

- **Kind:** function.
- **Inputs:** `next: ProjectPanel`.
- **What it does:** Invokes: `setMobileNavigationOpen`, `setPanel`. State/effect operations (including registered callbacks): `setMobileNavigationOpen`, `setPanel`.
- **Returns:** `void`.

### `closePanel` · L37 · inside `ProjectProvider`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `setPanel`. State/effect operations (including registered callbacks): `setPanel`.
- **Returns:** `void` · Source outcomes: `setPanel(null)`.

### `useProject` · L44

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `!context`, `throws new Error("Project components must be inside ProjectProvider.")`. Invokes: `use`.
- **Returns:** `ProjectContextValue` · Source outcomes: `context`.

Type contracts: `ProjectPanel`, `ProjectContextValue`.

## `src/components/projects/project-sidebar.tsx`

### `ProjectSidebar` · L21

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `uploadingProjectId === project.id`, `conversationsPage?.status === "error"`, `conversations.length`, `documents.length`, `queue.length`, `queue.some((task) => task.status === "error")`, `readyCount > 0`, `readyCount === 1`. Invokes: `useId`, `useProject`, `useWorkspace`, `notes.filter((note) => note.projectId === project.id).toSorted`, `notes.filter`, `documents.filter`, `conversations.map`, `documents.map`, `queue.some`, `projectNotes.map`. State/effect operations (including registered callbacks): `actions.setSidebarCollapsed`, `actions.openPanel`. Nested callback work: `projectScope`, `Date.parse`, `actions.setSidebarCollapsed`, `actions.openPanel`, `conversationHref`, `documentJobId`. Composes: `Brand()`, `Button(variant, size, className, aria-label, onClick)`, `PanelLeftClose()`, `Button(asChild, variant, size, className)`, `Link(href)`, `ArrowLeft(className)`, `Button(variant, size, aria-label, onClick)`, `MessageSquarePlus()`, `Link(href, className, aria-label)`, `DropdownMenu()`, `DropdownMenuTrigger(asChild)`, `Button(variant, size, aria-label, className)`, `MoreHorizontal()`, `DropdownMenuContent(align, className)`, `DropdownMenuItem(onSelect, className)`, `PencilLine()`, `DropdownMenuSeparator()`, `DropdownMenuItem(variant, onSelect, className)`, `Trash2()`, `Button(variant, size, onClick, className)`, `Plus()`, `Button(variant, size, data-dialog-return-focus, aria-label, onClick)`, `DocumentRow(key, document, jobStage)`, `FileUp(className)`, `CircleAlert(className)`, `Loader2(className)`, `Bookmark(className)`, `Sparkles(className)`, `Button(variant, size, className, disabled, onClick)`, `ArrowRight(className)`, `AccountMenu(variant)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <div>`.

### `documentJobId` · L129

- **Kind:** function.
- **Inputs:** `document: Document; jobsById: Record<string, unknown>`.
- **What it does:** Checks/branches: `job && typeof job === "object" && (job as { targetDocumentId?: string }).targetDocumentId …`. Invokes: `Object.entries`.
- **Returns:** `string` · Source outcomes: `id`; `""`.

### `DocumentRow` · L136

- **Kind:** function.
- **Inputs:** `{ document, jobStage }: { document: Document; jobStage?: string | null }`.
- **What it does:** Checks/branches: `document.status === "Completed"`, `document.status === "Failed"`, `isProcessing`, `jobStage`, `document.processingError`. Invokes: `useProject`, `useWorkspace`, `useState`, `documentStatusLabel`, `jobStageLabel`. State/effect operations (including registered callbacks): `actions.openPanel`. Nested callback work: `actions.openPanel`, `retry`, `remove`. Composes: `Icon(className)`, `DropdownMenu()`, `DropdownMenuTrigger(asChild)`, `Button(variant, size, aria-label, className)`, `MoreHorizontal()`, `DropdownMenuContent(align, className)`, `DropdownMenuItem(onSelect, className, disabled)`, `RotateCcw()`, `DropdownMenuItem(variant, onSelect, className, disabled)`, `Trash2()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <li>`.

### `retry` · L143 · inside `DocumentRow`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `setBusy`, `retryDocumentTask`, `toast.success`, `toast.error`, `v2ErrorMessage`. State/effect operations (including registered callbacks): `setBusy`, `toast.success`, `toast.error`.
- **Returns:** `Promise<void>`.

### `remove` · L149 · inside `DocumentRow`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `setBusy`, `deleteDocumentTask`, `toast.success`, `toast.error`, `v2ErrorMessage`. State/effect operations (including registered callbacks): `setBusy`, `toast.success`, `toast.error`.
- **Returns:** `Promise<void>`.

## `src/components/projects/project-workspace.tsx`

### `PdfCitationReader` · L20

- **Kind:** dynamic binding.
- **Inputs:** `none`.
- **What it does:** Invokes: `import`.
- **Binding type:** `ComponentType<{ projectId: string; citation: Citation; jump: number; onClose: () => void; }>` · Source outcomes: `import("./pdf-citation-reader")`.

### `ProjectWorkspace` · L22

- **Kind:** function.
- **Inputs:** `{ projectId, conversationId }: { projectId: string; conversationId?: string | null }`.
- **What it does:** Checks/branches: `prevProjectId !== projectId`, `!identity`, `!project && !loadError`, `!project`. Invokes: `useWorkspace`, `useState`, `setPrevProjectId`, `setLoadError`, `useEffect`, `documents.filter`. State/effect operations (including registered callbacks): `setPrevProjectId`, `setLoadError`. Nested callback work: `projectScope`, `loadProjectDetail(projectId).catch`, `loadProjectDetail`, `setLoadError`, `loadDocuments`, `loadConversations`, `loadConversationDetail(projectId, conversationId).catch`, `loadConversationDetail`. Composes: `WorkspaceSkeleton()`, `BookOpenText(className)`, `Button(asChild, className)`, `Link(href)`, `ArrowLeft()`, `ProjectProvider(key, project, conversationId)`, `ProjectShell(readyDocumentCount)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <WorkspaceSkeleton>`; `JSX <main>`; `JSX <ProjectProvider>`.

### `ProjectShell` · L71

- **Kind:** function.
- **Inputs:** `{ readyDocumentCount }: { readyDocumentCount: number }`.
- **What it does:** Checks/branches: `selection?.scope === scope`, `selection && selection.scope !== scope`, `!state.sidebarCollapsed`, `active`. Invokes: `useProject`, `useWorkspace`, `JSON.stringify`, `useState`, `setSelection`. State/effect operations (including registered callbacks): `setSelection`, `event.preventDefault`. Nested callback work: `event.preventDefault`. Composes: `Sheet(open, onOpenChange)`, `ProjectSidebar()`, `SheetContent(side, className, onCloseAutoFocus)`, `SheetTitle(className)`, `SheetDescription(className)`, `ProjectHeader()`, `ConversationChat(readyDocumentCount, onOpenCitation)`, `PdfCitationReader(key, projectId, citation, jump, onClose)`, `ProjectDialogs()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Sheet>`.

### `openCitation` · L78 · inside `ProjectShell`

- **Kind:** function.
- **Inputs:** `citation: Citation; trigger: HTMLButtonElement`.
- **What it does:** Invokes: `actions.setMobileNavigationOpen`, `setSelection`. State/effect operations (including registered callbacks): `actions.setMobileNavigationOpen`, `setSelection`.
- **Returns:** `void`.

### `closeCitation` · L82 · inside `ProjectShell`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `setSelection`, `requestAnimationFrame`. State/effect operations (including registered callbacks): `setSelection`, `active.trigger.focus`. Nested callback work: `active.trigger.focus`.
- **Returns:** `void`.

## `src/components/projects/workspace-dialogs.tsx`

### `Markdown` · L26

- **Kind:** dynamic binding.
- **Inputs:** `none`.
- **What it does:** Invokes: `import`.
- **Binding type:** `ComponentType<{ text: string; }>` · Source outcomes: `import("@/components/chat/markdown")`.

### `ProjectDialogs` · L28

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `!panel`, `panel.kind === "upload"`, `panel.kind === "rename"`, `panel.kind === "delete"`, `panel.kind === "conversation-create"`, `panel.kind === "conversation-rename"`, `panel.kind === "conversation-delete"`, `panel.kind === "document"`. Invokes: `useProject`, `useRouter`. State/effect operations (including registered callbacks): `router.replace`, `router.push`. Nested callback work: `router.replace`, `router.push`, `conversationHref`. Composes: `DocumentUploadDialog(projectId, onClose)`, `RenameProjectDialog(project, onClose)`, `DeleteProjectDialog(project, onClose, onDeleted)`, `CreateConversationDialog(projectId, onClose, onCreated)`, `RenameConversationDialogWrapper(conversationId, onClose)`, `DeleteConversationDialogWrapper(conversationId, onClose)`, `DocumentDialog(documentId)`, `NoteDialog(key, original)`, `GuideDialog()`, `ExportDialog()`.
- **Returns:** `JSX.Element | null` · Source outcomes: `null`; `JSX <DocumentUploadDialog>`; `JSX <RenameProjectDialog>`; `JSX <DeleteProjectDialog>`; `JSX <CreateConversationDialog>`.

### `RenameConversationDialogWrapper` · L45

- **Kind:** function.
- **Inputs:** `{ conversationId, onClose }: { conversationId: string; onClose: () => void }`.
- **What it does:** Invokes: `useWorkspace`, `useProject`. Nested callback work: `state.conversationsByScope[projectScope(identity, project.id)]?.items.find`, `projectScope`. Composes: `RenameConversationDialog(projectId, conversationId, initialTitle, onClose)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <RenameConversationDialog>`.

### `DeleteConversationDialogWrapper` · L53

- **Kind:** function.
- **Inputs:** `{ conversationId, onClose }: { conversationId: string; onClose: () => void }`.
- **What it does:** Invokes: `useWorkspace`, `useProject`. Nested callback work: `state.conversationsByScope[projectScope(identity, project.id)]?.items.find`, `projectScope`. Composes: `DeleteConversationDialog(projectId, conversationId, title, onClose)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <DeleteConversationDialog>`.

### `DocumentDialog` · L61

- **Kind:** function.
- **Inputs:** `{ documentId }: { documentId: string }`.
- **What it does:** Checks/branches: `!document`, `document.chunkCount`, `document.processingError`, `document.status === "Completed"`, `document.status === "Failed"`. Invokes: `useProject`, `useWorkspace`, `useState`, `documentFileUrl`, `documentStatusLabel`. State/effect operations (including registered callbacks): `actions.closePanel`. Nested callback work: `state.documentsByScope[projectScope(identity, project.id)]?.items.find`, `projectScope`, `actions.closePanel`, `remove`, `retry`. Composes: `Dialog(open, onOpenChange)`, `DialogContent(className)`, `DialogHeader()`, `DialogTitle(className)`, `FileText(className)`, `DialogDescription()`, `DialogFooter(className)`, `Button(variant, disabled, onClick, className)`, `Trash2(className)`, `Button(variant, disabled, onClick)`, `RotateCcw()`, `Button(asChild)`, `ArrowUpRight()`, `Button(variant, onClick)`.
- **Returns:** `JSX.Element | null` · Source outcomes: `null`; `JSX <Dialog>`.

### `retry` · L72 · inside `DocumentDialog`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `setBusy`, `retryDocumentTask`, `toast.success`, `loadDocuments`, `toast.error`, `v2ErrorMessage`. State/effect operations (including registered callbacks): `setBusy`, `toast.success`, `toast.error`.
- **Returns:** `Promise<void>`.

### `remove` · L78 · inside `DocumentDialog`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `setBusy`, `deleteDocumentTask`, `actions.closePanel`, `toast.success`, `toast.error`, `v2ErrorMessage`. State/effect operations (including registered callbacks): `setBusy`, `actions.closePanel`, `toast.success`, `toast.error`.
- **Returns:** `Promise<void>`.

### `NoteDialog` · L110

- **Kind:** function.
- **Inputs:** `{ original }: { original?: Note }`.
- **What it does:** Checks/branches: `original`, `text.trim()`, `original?.citations.length`, `error`. Invokes: `useProject`, `useWorkspace`, `useState`, `useId`, `text.trim`, `title.trim`. State/effect operations (including registered callbacks): `actions.closePanel`, `event.preventDefault`, `setTitle`, `setText`. Nested callback work: `crypto.randomUUID`, `actions.closePanel`, `event.preventDefault`, `persist`, `setTitle`, `setText`. Composes: `Dialog(open, onOpenChange)`, `DialogContent(className)`, `DialogHeader()`, `DialogTitle(className)`, `DialogDescription()`, `Input(id, value, onChange, placeholder, maxLength, required, className)`, `Tabs(defaultValue, className)`, `TabsList()`, `TabsTrigger(value)`, `TabsContent(value)`, `Textarea(id, value, onChange, placeholder, maxLength, required, className)`, `TabsContent(value, className)`, `Markdown(text)`, `Citations(citations, projectId)`, `DialogFooter(className)`, `Button(type, variant, className, disabled, onClick)`, `Trash2()`, `Button(type, variant, disabled, onClick)`, `Button(type, disabled)`, `Check()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Dialog>`.

### `persist` · L120 · inside `NoteDialog`

- **Kind:** function.
- **Inputs:** `remove: boolean = false`.
- **What it does:** Checks/branches: `busy`, `remove && original`, `remove`, `!isAbortError(cause)`. Invokes: `setBusy`, `setError`, `removeNote`, `saveNote`, `actions.closePanel`, `toast.success`, `isAbortError`, `v2ErrorMessage`. State/effect operations (including registered callbacks): `setBusy`, `setError`, `actions.closePanel`, `toast.success`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `GuideDialog` · L156

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `busy`. Invokes: `useProject`, `useRouter`, `useState`, `useWorkspace`, `guideOptions.map`. State/effect operations (including registered callbacks): `actions.closePanel`, `setSelected`. Nested callback work: `actions.closePanel`, `setSelected`, `generate`. Composes: `Dialog(open, onOpenChange)`, `DialogContent(className)`, `DialogHeader()`, `Sparkles(className)`, `DialogTitle(className)`, `DialogDescription()`, `Icon(className)`, `DialogFooter()`, `Button(disabled, onClick)`, `Sparkles()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Dialog>`.

### `generate` · L163 · inside `GuideDialog`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `!guide`, `!targetConversationId`, `!created`. Invokes: `guideOptions.find`, `setBusy`, `createConversationForProject`, `actions.closePanel`, `router.push`, `conversationHref`, `sendMessage`, `toast.error`, `v2ErrorMessage`. State/effect operations (including registered callbacks): `setBusy`, `targetConversationId updated`, `actions.closePanel`, `router.push`, `toast.error`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `ExportDialog` · L192

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `conversationId`, `!markdown`, `busy`, `transferring`. Invokes: `useProject`, `useWorkspace`, `useRef`, `useEffect`, `useState`. State/effect operations (including registered callbacks): `request.current?.abort`, `actions.closePanel`. Nested callback work: `request.current?.abort`, `actions.closePanel`, `build`, `copy`. Composes: `Dialog(open, onOpenChange)`, `DialogContent(className)`, `DialogHeader()`, `Share2(className)`, `DialogTitle(className)`, `DialogDescription()`, `Button(variant, size, className, disabled, onClick)`, `DialogFooter()`, `Button(variant, disabled, onClick)`, `Copy()`, `Button(disabled, onClick)`, `Download()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Dialog>`.

### `build` · L200 · inside `ExportDialog`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `conversationId`, `!signal.aborted`. Invokes: `setBusy`, `Promise.all`, `getConversation`, `fetchAllMessages`, `fetchAllNotes`, `setMarkdown`, `conversationMarkdown`, `collectPages`, `projectMarkdown`, `toast.error`, `v2ErrorMessage`. State/effect operations (including registered callbacks): `setBusy`, `request.current updated`, `setMarkdown`, `messagesByConversation[conversation.id] updated`, `toast.error`. Nested callback work: `listDocuments`, `listConversations`.
- **Returns:** `Promise<void>`.

### `copy` · L226 · inside `ExportDialog`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `navigator.clipboard.writeText`, `toast.success`, `toast.error`. State/effect operations (including registered callbacks): `toast.success`, `toast.error`.
- **Returns:** `Promise<void>`.

### `download` · L230 · inside `ExportDialog`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `!text`. Invokes: `URL.createObjectURL`, `document.createElement`, `markdownFilename`, `document.body.appendChild`, `link.click`, `link.remove`, `requestAnimationFrame`, `toast.success`. State/effect operations (including registered callbacks): `link.href updated`, `link.download updated`, `toast.success`. Nested callback work: `URL.revokeObjectURL`.
- **Returns:** `void` · Source outcomes: `void`.

## `src/components/projects/workspace-skeleton.tsx`

### `WorkspaceSkeleton` · L3

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Composes: `Skeleton(className)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <main>`.

## `src/components/providers/app-providers.tsx`

### `AppProviders` · L10

- **Kind:** function.
- **Inputs:** `{ children }: { children: ReactNode }`.
- **What it does:** Composes: `ThemeProvider(attribute, defaultTheme, enableSystem, disableTransitionOnChange)`, `TooltipProvider(delayDuration)`, `AuthProvider()`, `WorkspaceProvider()`, `Toaster(position, closeButton)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <ThemeProvider>`.

## `src/components/providers/auth-provider.tsx`

### `AuthProvider` · L26

- **Kind:** function.
- **Inputs:** `{ children }: { children: ReactNode }`.
- **What it does:** Invokes: `useState`, `useRef`, `useCallback`, `useEffect`, `useMemo`. State/effect operations (including registered callbacks): `setState`. Nested callback work: `fetchSessionContext`, `setState`, `authErrorMessage`, `loadSession`, `refreshSession`, `window.addEventListener`, `window.removeEventListener`, `createEmailCodeSession`, `deleteCurrentSession`. Composes: `AuthContext(value)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <AuthContext>`.

### `loadSession` · L33 · inside `AuthProvider`

- **Kind:** useCallback binding.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `request === generation.current`. Invokes: `fetchSessionContext`, `setState`. State/effect operations (including registered callbacks): `setState`. Nested callback work: `authErrorMessage`.
- **Returns:** `Promise<SessionContext | null>` · Source outcomes: `context`; `null`.

### `refreshSession` · L45 · inside `AuthProvider`

- **Kind:** useCallback binding.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `!mutating.current`. Invokes: `loadSession`.
- **Returns:** `Promise<void>`.

### `onFocus` · L51 · inside `AuthProvider`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `refreshSession`.
- **Returns:** `void`.

### `signIn` · L59 · inside `AuthProvider`

- **Kind:** useCallback binding.
- **Inputs:** `userId: string; code: string`.
- **What it does:** Checks/branches: `mutating.current`, `context?.user && !context.appUser`. Invokes: `createEmailCodeSession`, `loadSession`, `setState`. State/effect operations (including registered callbacks): `mutating.current updated`, `setState`.
- **Returns:** `Promise<ApplicationUser | null>` · Source outcomes: `null`; `context?.appUser ?? null`.

### `signOut` · L76 · inside `AuthProvider`

- **Kind:** useCallback binding.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `mutating.current`, `throws new Error("Please wait for the current account request to finish.")`. Invokes: `deleteCurrentSession`, `setState`. State/effect operations (including registered callbacks): `mutating.current updated`, `setState`.
- **Returns:** `Promise<void>`.

### `value` · L88 · inside `AuthProvider`

- **Kind:** useMemo binding.
- **Inputs:** `none`.
- **What it does:** Computes: `{ state, actions: { refreshSession, signIn, signOut } }`.
- **Binding type:** `{ state: AuthState; actions: { refreshSession: () => Promise<void>; signIn: (userId: string, code: string) => Promise<ApplicationUser | null>; signOut: () => Promise<...>; }; }` · Source outcomes: `{ state, actions: { refreshSession, signIn, signOut } }`.

### `useAuth` · L92

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `!auth`, `throws new Error("Account components must be inside AuthProvider.")`. Invokes: `use`.
- **Returns:** `AuthContextValue` · Source outcomes: `auth`.

Type contracts: `AuthState`, `AuthContextValue`.

## `src/components/providers/vercel-analytics.tsx`

### `VercelAnalytics` · L11

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Composes: `Analytics(beforeSend)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Analytics>`.

## `src/components/providers/workspace-provider.tsx`

### `identityOf` · L13

- **Kind:** function.
- **Inputs:** `state: { user: { id: string } | null; loading: boolean; error: string | null }`.
- **What it does:** Checks/branches: `state.loading || state.error || !state.user`.
- **Returns:** `string | null` · Source outcomes: `null`; `state.user.id`.

### `WorkspaceProvider` · L18

- **Kind:** function.
- **Inputs:** `{ children }: { children: ReactNode }`.
- **What it does:** Invokes: `useAuth`, `identityOf`, `useState`, `useLayoutEffect`, `useEffect`. State/effect operations (including registered callbacks): `controller.abort`. Nested callback work: `store.getState().setIdentity`, `store.getState`, `store.getState().checkConnection`, `fetchApplicationUser`, `store.getState().setApplicationUser`, `store.getState().refreshNotes`, `errorCodeOf`, `controller.abort`, `store.getState().internal_cancelProjectRequests`, `store.getState().internal_cancelDocumentRequests`, `store.getState().internal_cancelConversations`, `store.getState().internal_cancelNotes`. Composes: `WorkspaceContext(value)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <WorkspaceContext>`.

### `useWorkspace` · L64

- **Kind:** function.
- **Inputs:** `selector: (state: WorkspaceStore) => T`.
- **What it does:** Checks/branches: `!store`, `throws new Error("Workspace components must be inside WorkspaceProvider.")`. Invokes: `use`, `useStore`.
- **Returns:** `T` · Source outcomes: `useStore(store, selector)`.

### `useProjectsPage` · L71

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `useWorkspace`. Nested callback work: `projectScope`.
- **Returns:** `ProjectsPage | undefined` · Source outcomes: `useWorkspace((state) => (identity ? state.projectsByUser[projectScope(identity, "list")] : undefined))`.

### `useProjectDetail` · L76

- **Kind:** function.
- **Inputs:** `projectId: string`.
- **What it does:** Invokes: `useWorkspace`. Nested callback work: `projectScope`.
- **Returns:** `Project | undefined` · Source outcomes: `useWorkspace((state) => (identity ? state.projectDetailByUser[projectScope(identity, projectId)] : undefined))`.

## `src/components/site-footer.tsx`

### `SiteFooter` · L4

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Composes: `Link(href, className)`, `FeedbackButton()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <footer>`.

## `src/components/theme-menu.tsx`

### `ThemeMenu` · L8

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `useTheme`. Composes: `DropdownMenu()`, `DropdownMenuTrigger(asChild)`, `Button(variant, size, aria-label, className)`, `Sun(className)`, `Moon(className)`, `DropdownMenuContent(align, className)`, `DropdownMenuLabel()`, `DropdownMenuSeparator()`, `DropdownMenuRadioGroup(value, onValueChange)`, `DropdownMenuRadioItem(value, className)`, `Sun()`, `Moon()`, `Monitor()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <DropdownMenu>`.

## `src/components/ui/alert.tsx`

### `Alert` · L21

- **Kind:** function.
- **Inputs:** `{ className, variant, ...props }: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>`.
- **What it does:** Invokes: `cn`, `alertVariants`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <div>`.

### `AlertTitle` · L36

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<"div">`.
- **What it does:** Invokes: `cn`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <div>`.

### `AlertDescription` · L49

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<"div">`.
- **What it does:** Invokes: `cn`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <div>`.

### `AlertAction` · L65

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<"div">`.
- **What it does:** Invokes: `cn`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <div>`.

## `src/components/ui/badge.tsx`

### `Badge` · L29

- **Kind:** function.
- **Inputs:** `{ className, variant = "default", asChild = false, ...props }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { asChild?: boolean }`.
- **What it does:** Checks/branches: `asChild`. Invokes: `cn`, `badgeVariants`. Composes: `Comp(data-slot, data-variant, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <Comp>`.

## `src/components/ui/button.tsx`

### `Button` · L43

- **Kind:** function.
- **Inputs:** `{ className, variant = "default", size = "default", asChild = false, ...props }: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }`.
- **What it does:** Checks/branches: `asChild`. Invokes: `cn`, `buttonVariants`. Composes: `Comp(data-slot, data-variant, data-size, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <Comp>`.

## `src/components/ui/card.tsx`

### `Card` · L4

- **Kind:** function.
- **Inputs:** `{ className, size = "default", ...props }: React.ComponentProps<"div"> & { size?: "default" | "sm" }`.
- **What it does:** Invokes: `cn`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <div>`.

### `CardHeader` · L22

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<"div">`.
- **What it does:** Invokes: `cn`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <div>`.

### `CardTitle` · L35

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<"div">`.
- **What it does:** Invokes: `cn`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <div>`.

### `CardDescription` · L48

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<"div">`.
- **What it does:** Invokes: `cn`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <div>`.

### `CardAction` · L58

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<"div">`.
- **What it does:** Invokes: `cn`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <div>`.

### `CardContent` · L71

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<"div">`.
- **What it does:** Invokes: `cn`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <div>`.

### `CardFooter` · L81

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<"div">`.
- **What it does:** Invokes: `cn`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <div>`.

## `src/components/ui/dialog.tsx`

### `Dialog` · L10

- **Kind:** function.
- **Inputs:** `{ ...props }: React.ComponentProps<typeof DialogPrimitive.Root>`.
- **What it does:** Composes: `DialogPrimitive.Root(data-slot, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DialogPrimitive.Root>`.

### `DialogTrigger` · L16

- **Kind:** function.
- **Inputs:** `{ ...props }: React.ComponentProps<typeof DialogPrimitive.Trigger>`.
- **What it does:** Composes: `DialogPrimitive.Trigger(data-slot, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DialogPrimitive.Trigger>`.

### `DialogPortal` · L22

- **Kind:** function.
- **Inputs:** `{ ...props }: React.ComponentProps<typeof DialogPrimitive.Portal>`.
- **What it does:** Composes: `DialogPrimitive.Portal(data-slot, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DialogPrimitive.Portal>`.

### `DialogClose` · L28

- **Kind:** function.
- **Inputs:** `{ ...props }: React.ComponentProps<typeof DialogPrimitive.Close>`.
- **What it does:** Composes: `DialogPrimitive.Close(data-slot, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DialogPrimitive.Close>`.

### `DialogOverlay` · L34

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>`.
- **What it does:** Invokes: `cn`. Composes: `DialogPrimitive.Overlay(data-slot, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DialogPrimitive.Overlay>`.

### `canRestoreFocus` · L50

- **Kind:** function.
- **Inputs:** `element: HTMLElement | null`.
- **What it does:** Invokes: `element.getClientRects`, `element.closest`.
- **Returns:** `boolean` · Source outcomes: `!!element?.isConnected && element.getClientRects().length > 0 && !element.closest('[role="dialog"][data-state="closed"]')`.

### `DialogContent` · L55

- **Kind:** function.
- **Inputs:** `{ className, children, showCloseButton = true, onOpenAutoFocus, onCloseAutoFocus, ...props }: React.ComponentProps<typeof DialogPrimitive.Content> & { showCloseButton?: boolean }`.
- **What it does:** Invokes: `React.useRef`, `cn`. State/effect operations (including registered callbacks): `event.preventDefault`, `target.focus`. Nested callback work: `active?.closest('[role="menu"]')?.getAttribute`, `active?.closest`, `document.getElementById`, `onOpenAutoFocus`, `onCloseAutoFocus`, `canRestoreFocus`, `[...document.querySelectorAll<HTMLElement>("[data-dialog-return-focus]")].find`, `document.querySelectorAll`, `event.preventDefault`, `target.focus`. Composes: `DialogPortal()`, `DialogOverlay()`, `DialogPrimitive.Content(data-slot, className, ..., onOpenAutoFocus, onCloseAutoFocus)`, `DialogPrimitive.Close(data-slot, asChild)`, `Button(variant, className, size)`, `XIcon()`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DialogPortal>`.

### `DialogHeader` · L115

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<"div">`.
- **What it does:** Invokes: `cn`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <div>`.

### `DialogFooter` · L125

- **Kind:** function.
- **Inputs:** `{ className, showCloseButton = false, children, ...props }: React.ComponentProps<"div"> & { showCloseButton?: boolean }`.
- **What it does:** Invokes: `cn`. Composes: `DialogPrimitive.Close(asChild)`, `Button(variant)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <div>`.

### `DialogTitle` · L152

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>`.
- **What it does:** Invokes: `cn`. Composes: `DialogPrimitive.Title(data-slot, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DialogPrimitive.Title>`.

### `DialogDescription` · L168

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>`.
- **What it does:** Invokes: `cn`. Composes: `DialogPrimitive.Description(data-slot, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DialogPrimitive.Description>`.

## `src/components/ui/dropdown-menu.tsx`

### `DropdownMenu` · L8

- **Kind:** function.
- **Inputs:** `{ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Root>`.
- **What it does:** Composes: `DropdownMenuPrimitive.Root(data-slot, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DropdownMenuPrimitive.Root>`.

### `DropdownMenuPortal` · L14

- **Kind:** function.
- **Inputs:** `{ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>`.
- **What it does:** Composes: `DropdownMenuPrimitive.Portal(data-slot, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DropdownMenuPrimitive.Portal>`.

### `DropdownMenuTrigger` · L22

- **Kind:** function.
- **Inputs:** `{ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>`.
- **What it does:** Composes: `DropdownMenuPrimitive.Trigger(data-slot, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DropdownMenuPrimitive.Trigger>`.

### `DropdownMenuContent` · L33

- **Kind:** function.
- **Inputs:** `{ className, align = "start", sideOffset = 4, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Content>`.
- **What it does:** Invokes: `cn`. Composes: `DropdownMenuPrimitive.Portal()`, `DropdownMenuPrimitive.Content(data-slot, sideOffset, align, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DropdownMenuPrimitive.Portal>`.

### `DropdownMenuGroup` · L52

- **Kind:** function.
- **Inputs:** `{ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Group>`.
- **What it does:** Composes: `DropdownMenuPrimitive.Group(data-slot, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DropdownMenuPrimitive.Group>`.

### `DropdownMenuItem` · L60

- **Kind:** function.
- **Inputs:** `{ className, inset, variant = "default", ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & { inset?: boolean variant?: "default" | "destructive" }`.
- **What it does:** Invokes: `cn`. Composes: `DropdownMenuPrimitive.Item(data-slot, data-inset, data-variant, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DropdownMenuPrimitive.Item>`.

### `DropdownMenuCheckboxItem` · L83

- **Kind:** function.
- **Inputs:** `{ className, children, checked, inset, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem> & { inset?: boolean }`.
- **What it does:** Invokes: `cn`. Composes: `DropdownMenuPrimitive.CheckboxItem(data-slot, data-inset, className, checked, ...)`, `DropdownMenuPrimitive.ItemIndicator()`, `CheckIcon()`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DropdownMenuPrimitive.CheckboxItem>`.

### `DropdownMenuRadioGroup` · L117

- **Kind:** function.
- **Inputs:** `{ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>`.
- **What it does:** Composes: `DropdownMenuPrimitive.RadioGroup(data-slot, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DropdownMenuPrimitive.RadioGroup>`.

### `DropdownMenuRadioItem` · L128

- **Kind:** function.
- **Inputs:** `{ className, children, inset, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem> & { inset?: boolean }`.
- **What it does:** Invokes: `cn`. Composes: `DropdownMenuPrimitive.RadioItem(data-slot, data-inset, className, ...)`, `DropdownMenuPrimitive.ItemIndicator()`, `CheckIcon()`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DropdownMenuPrimitive.RadioItem>`.

### `DropdownMenuLabel` · L160

- **Kind:** function.
- **Inputs:** `{ className, inset, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Label> & { inset?: boolean }`.
- **What it does:** Invokes: `cn`. Composes: `DropdownMenuPrimitive.Label(data-slot, data-inset, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DropdownMenuPrimitive.Label>`.

### `DropdownMenuSeparator` · L180

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>`.
- **What it does:** Invokes: `cn`. Composes: `DropdownMenuPrimitive.Separator(data-slot, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DropdownMenuPrimitive.Separator>`.

### `DropdownMenuShortcut` · L193

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<"span">`.
- **What it does:** Invokes: `cn`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <span>`.

### `DropdownMenuSub` · L209

- **Kind:** function.
- **Inputs:** `{ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Sub>`.
- **What it does:** Composes: `DropdownMenuPrimitive.Sub(data-slot, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DropdownMenuPrimitive.Sub>`.

### `DropdownMenuSubTrigger` · L215

- **Kind:** function.
- **Inputs:** `{ className, inset, children, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> & { inset?: boolean }`.
- **What it does:** Invokes: `cn`. Composes: `DropdownMenuPrimitive.SubTrigger(data-slot, data-inset, className, ...)`, `ChevronRightIcon(className)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DropdownMenuPrimitive.SubTrigger>`.

### `DropdownMenuSubContent` · L239

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.SubContent>`.
- **What it does:** Invokes: `cn`. Composes: `DropdownMenuPrimitive.SubContent(data-slot, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <DropdownMenuPrimitive.SubContent>`.

## `src/components/ui/input.tsx`

### `Input` · L4

- **Kind:** function.
- **Inputs:** `{ className, type, ...props }: React.ComponentProps<"input">`.
- **What it does:** Invokes: `cn`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <input>`.

## `src/components/ui/select.tsx`

### `Select` · L8

- **Kind:** function.
- **Inputs:** `{ ...props }: React.ComponentProps<typeof SelectPrimitive.Root>`.
- **What it does:** Composes: `SelectPrimitive.Root(data-slot, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <SelectPrimitive.Root>`.

### `SelectGroup` · L14

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Group>`.
- **What it does:** Invokes: `cn`. Composes: `SelectPrimitive.Group(data-slot, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <SelectPrimitive.Group>`.

### `SelectValue` · L27

- **Kind:** function.
- **Inputs:** `{ ...props }: React.ComponentProps<typeof SelectPrimitive.Value>`.
- **What it does:** Composes: `SelectPrimitive.Value(data-slot, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <SelectPrimitive.Value>`.

### `SelectTrigger` · L33

- **Kind:** function.
- **Inputs:** `{ className, size = "default", children, ...props }: React.ComponentProps<typeof SelectPrimitive.Trigger> & { size?: "sm" | "default" }`.
- **What it does:** Invokes: `cn`. Composes: `SelectPrimitive.Trigger(data-slot, data-size, className, ...)`, `SelectPrimitive.Icon(asChild)`, `ChevronDownIcon(className)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <SelectPrimitive.Trigger>`.

### `SelectContent` · L59

- **Kind:** function.
- **Inputs:** `{ className, children, position = "item-aligned", align = "center", ...props }: React.ComponentProps<typeof SelectPrimitive.Content>`.
- **What it does:** Invokes: `cn`. Composes: `SelectPrimitive.Portal()`, `SelectPrimitive.Content(data-slot, data-align-trigger, className, position, align, ...)`, `SelectScrollUpButton()`, `SelectPrimitive.Viewport(data-position, className)`, `SelectScrollDownButton()`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <SelectPrimitive.Portal>`.

### `SelectLabel` · L92

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Label>`.
- **What it does:** Invokes: `cn`. Composes: `SelectPrimitive.Label(data-slot, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <SelectPrimitive.Label>`.

### `SelectItem` · L105

- **Kind:** function.
- **Inputs:** `{ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Item>`.
- **What it does:** Invokes: `cn`. Composes: `SelectPrimitive.Item(data-slot, className, ...)`, `SelectPrimitive.ItemIndicator()`, `CheckIcon(className)`, `SelectPrimitive.ItemText()`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <SelectPrimitive.Item>`.

### `SelectSeparator` · L129

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Separator>`.
- **What it does:** Invokes: `cn`. Composes: `SelectPrimitive.Separator(data-slot, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <SelectPrimitive.Separator>`.

### `SelectScrollUpButton` · L142

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>`.
- **What it does:** Invokes: `cn`. Composes: `SelectPrimitive.ScrollUpButton(data-slot, className, ...)`, `ChevronUpIcon()`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <SelectPrimitive.ScrollUpButton>`.

### `SelectScrollDownButton` · L161

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>`.
- **What it does:** Invokes: `cn`. Composes: `SelectPrimitive.ScrollDownButton(data-slot, className, ...)`, `ChevronDownIcon()`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <SelectPrimitive.ScrollDownButton>`.

## `src/components/ui/separator.tsx`

### `Separator` · L7

- **Kind:** function.
- **Inputs:** `{ className, orientation = "horizontal", decorative = true, ...props }: React.ComponentProps<typeof SeparatorPrimitive.Root>`.
- **What it does:** Invokes: `cn`. Composes: `SeparatorPrimitive.Root(data-slot, decorative, orientation, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <SeparatorPrimitive.Root>`.

## `src/components/ui/sheet.tsx`

### `Sheet` · L10

- **Kind:** function.
- **Inputs:** `{ ...props }: React.ComponentProps<typeof SheetPrimitive.Root>`.
- **What it does:** Composes: `SheetPrimitive.Root(data-slot, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <SheetPrimitive.Root>`.

### `SheetTrigger` · L14

- **Kind:** function.
- **Inputs:** `{ ...props }: React.ComponentProps<typeof SheetPrimitive.Trigger>`.
- **What it does:** Composes: `SheetPrimitive.Trigger(data-slot, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <SheetPrimitive.Trigger>`.

### `SheetClose` · L20

- **Kind:** function.
- **Inputs:** `{ ...props }: React.ComponentProps<typeof SheetPrimitive.Close>`.
- **What it does:** Composes: `SheetPrimitive.Close(data-slot, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <SheetPrimitive.Close>`.

### `SheetPortal` · L26

- **Kind:** function.
- **Inputs:** `{ ...props }: React.ComponentProps<typeof SheetPrimitive.Portal>`.
- **What it does:** Composes: `SheetPrimitive.Portal(data-slot, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <SheetPrimitive.Portal>`.

### `SheetOverlay` · L32

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Overlay>`.
- **What it does:** Invokes: `cn`. Composes: `SheetPrimitive.Overlay(data-slot, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <SheetPrimitive.Overlay>`.

### `SheetContent` · L48

- **Kind:** function.
- **Inputs:** `{ className, children, side = "right", showCloseButton = true, ...props }: React.ComponentProps<typeof SheetPrimitive.Content> & { side?: "top" | "right" | "bottom" | "left" showCloseButton?: boolean }`.
- **What it does:** Invokes: `cn`. Composes: `SheetPortal()`, `SheetOverlay()`, `SheetPrimitive.Content(data-slot, data-side, className, ...)`, `SheetPrimitive.Close(data-slot, asChild)`, `Button(variant, className, size)`, `XIcon()`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <SheetPortal>`.

### `SheetHeader` · L89

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<"div">`.
- **What it does:** Invokes: `cn`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <div>`.

### `SheetFooter` · L99

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<"div">`.
- **What it does:** Invokes: `cn`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <div>`.

### `SheetTitle` · L109

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Title>`.
- **What it does:** Invokes: `cn`. Composes: `SheetPrimitive.Title(data-slot, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <SheetPrimitive.Title>`.

### `SheetDescription` · L125

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Description>`.
- **What it does:** Invokes: `cn`. Composes: `SheetPrimitive.Description(data-slot, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <SheetPrimitive.Description>`.

## `src/components/ui/skeleton.tsx`

### `Skeleton` · L3

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<"div">`.
- **What it does:** Invokes: `cn`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <div>`.

## `src/components/ui/sonner.tsx`

### `Toaster` · L7

- **Kind:** function.
- **Inputs:** `{ ...props }: ToasterProps`.
- **What it does:** Invokes: `useTheme`. Composes: `Sonner(theme, className, icons, style, toastOptions, ...)`, `CircleCheckIcon(className)`, `InfoIcon(className)`, `TriangleAlertIcon(className)`, `OctagonXIcon(className)`, `Loader2Icon(className)`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <Sonner>`.

## `src/components/ui/tabs.tsx`

### `Tabs` · L8

- **Kind:** function.
- **Inputs:** `{ className, orientation = "horizontal", ...props }: React.ComponentProps<typeof TabsPrimitive.Root>`.
- **What it does:** Invokes: `cn`. Composes: `TabsPrimitive.Root(data-slot, data-orientation, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <TabsPrimitive.Root>`.

### `TabsList` · L41

- **Kind:** function.
- **Inputs:** `{ className, variant = "default", ...props }: React.ComponentProps<typeof TabsPrimitive.List> & VariantProps<typeof tabsListVariants>`.
- **What it does:** Invokes: `cn`, `tabsListVariants`. Composes: `TabsPrimitive.List(data-slot, data-variant, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <TabsPrimitive.List>`.

### `TabsTrigger` · L57

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>`.
- **What it does:** Invokes: `cn`. Composes: `TabsPrimitive.Trigger(data-slot, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <TabsPrimitive.Trigger>`.

### `TabsContent` · L76

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>`.
- **What it does:** Invokes: `cn`. Composes: `TabsPrimitive.Content(data-slot, className, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <TabsPrimitive.Content>`.

## `src/components/ui/textarea.tsx`

### `Textarea` · L4

- **Kind:** function.
- **Inputs:** `{ className, ...props }: React.ComponentProps<"textarea">`.
- **What it does:** Invokes: `cn`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <textarea>`.

## `src/components/ui/tooltip.tsx`

### `TooltipProvider` · L7

- **Kind:** function.
- **Inputs:** `{ delayDuration = 0, ...props }: React.ComponentProps<typeof TooltipPrimitive.Provider>`.
- **What it does:** Composes: `TooltipPrimitive.Provider(data-slot, delayDuration, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <TooltipPrimitive.Provider>`.

### `Tooltip` · L20

- **Kind:** function.
- **Inputs:** `{ ...props }: React.ComponentProps<typeof TooltipPrimitive.Root>`.
- **What it does:** Composes: `TooltipPrimitive.Root(data-slot, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <TooltipPrimitive.Root>`.

### `TooltipTrigger` · L26

- **Kind:** function.
- **Inputs:** `{ ...props }: React.ComponentProps<typeof TooltipPrimitive.Trigger>`.
- **What it does:** Composes: `TooltipPrimitive.Trigger(data-slot, ...)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <TooltipPrimitive.Trigger>`.

### `TooltipContent` · L32

- **Kind:** function.
- **Inputs:** `{ className, sideOffset = 0, children, ...props }: React.ComponentProps<typeof TooltipPrimitive.Content>`.
- **What it does:** Invokes: `cn`. Composes: `TooltipPrimitive.Portal()`, `TooltipPrimitive.Content(data-slot, sideOffset, className, ...)`, `TooltipPrimitive.Arrow(className)`.
- **Returns:** `React.JSX.Element` · Source outcomes: `JSX <TooltipPrimitive.Portal>`.

## `src/components/workspace-notices.tsx`

### `WorkspaceNotices` · L10

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `storageError`, `notesError`, `transferError`, `connection === "offline"`. Invokes: `useWorkspace`. Nested callback work: `refreshNotes`, `Promise.all`, `checkConnection`, `refreshProjects`. Composes: `Alert(variant)`, `HardDrive()`, `AlertTitle()`, `AlertDescription()`, `Button(variant, size, onClick)`, `Alert()`, `Alert(className)`, `WifiOff()`, `AlertTitle(className)`, `RotateCcw()`.
- **Returns:** `JSX.Element` · Source outcomes: `JSX <div>`.

### `downloadBrowserCopy` · L19 · inside `WorkspaceNotices`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `!owner`, `raw === null`. Invokes: `localStorage.getItem`, `notesStorageKey`, `refreshNotes`, `URL.createObjectURL`, `document.createElement`, `link.click`, `requestAnimationFrame`, `toast.error`. State/effect operations (including registered callbacks): `link.href updated`, `link.download updated`, `toast.error`. Nested callback work: `URL.revokeObjectURL`.
- **Returns:** `void` · Source outcomes: `void`.

## `src/instrumentation.ts`

### `register` · L18

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `process.env.NEXT_RUNTIME !== "nodejs"`, `!process.env.NEW_RELIC_LICENSE_KEY?.trim()`, `!newrelic || !agent`, `agent.collector?.isConnected?.()`. Invokes: `process.env.NEW_RELIC_LICENSE_KEY?.trim`, `import`, `newRelicAgent`, `agent.collector?.isConnected`. State/effect operations (including registered callbacks): `setTimeout`. Nested callback work: `setTimeout`, `agent.once`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `done` · L33 · inside `register`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `clearTimeout`, `agent.removeListener`, `resolve`.
- **Returns:** `void`.

## `src/lib/analytics.ts`

### `beforeSend` · L10

- **Kind:** function.
- **Inputs:** `event: BeforeSendEvent`.
- **What it does:** Checks/branches: `EXCLUDED_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix))`. Invokes: `EXCLUDED_PATH_PREFIXES.some`. Nested callback work: `pathname.startsWith`.
- **Returns:** `BeforeSendEvent | null` · Source outcomes: `null`; `event`.

## `src/lib/api-types.ts`

Type contracts: `DocumentStatus`, `MessageRole`, `GenerationStatus`, `JobKind`, `JobStatus`, `JobStage`, `ErrorCode`, `ApiError`, `ErrorEnvelope`, `CursorPageParams`, `PaginatedResponse`, `Citation`, `Note`, `ApplicationUser`, `ProfileUpdateRequest`, `Project`, `ProjectCreateRequest`, `ProjectUpdateRequest`, `ProjectDeleteAccepted`, `ProcessingJob`, `Document`, `DocumentDeleteAccepted`, `UploadAcceptance`, `Conversation`, `ConversationCreateRequest`, `ConversationUpdateRequest`, `ConversationDeleteAccepted`, `Message`, `MessageCreateRequest`, `TurnResponse`, `MessageRetryRequest`, `MessageCancelResponse`.

No named callable in this file; inspect its type, constant or re-export declarations as applicable.

## `src/lib/documents.ts`

### `uploadFilename` · L1

- **Kind:** function.
- **Inputs:** `filename: string`.
- **What it does:** Invokes: `filename.replace`.
- **Returns:** `string` · Source outcomes: `filename.replace(/\.pdf$/i, ".pdf")`.

## `src/lib/projects.ts`

### `isUuid` · L7

- **Kind:** function.
- **Inputs:** `value: string`.
- **What it does:** Invokes: `UUID_PATTERN.test`.
- **Returns:** `boolean` · Source outcomes: `UUID_PATTERN.test(value)`.

### `projectScope` · L13

- **Kind:** function.
- **Inputs:** `userId: string; projectId: string`.
- **What it does:** Computes: `~${userId}:${projectId}~`.
- **Returns:** `string` · Source outcomes: `~${userId}:${projectId}~`.

### `conversationScope` · L17

- **Kind:** function.
- **Inputs:** `userId: string; projectId: string; conversationId: string`.
- **What it does:** Computes: `~${userId}:${projectId}:${conversationId}~`.
- **Returns:** `string` · Source outcomes: `~${userId}:${projectId}:${conversationId}~`.

### `projectHref` · L21

- **Kind:** function.
- **Inputs:** `projectId: string`.
- **What it does:** Invokes: `encodeURIComponent`.
- **Returns:** `string` · Source outcomes: `~/projects/${encodeURIComponent(projectId)}~`.

### `conversationHref` · L25

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string`.
- **What it does:** Invokes: `projectHref`, `encodeURIComponent`.
- **Returns:** `string` · Source outcomes: `~${projectHref(projectId)}/conversations/${encodeURIComponent(conversationId)}~`.

### `noteTitle` · L31

- **Kind:** function.
- **Inputs:** `text: string`.
- **What it does:** Invokes: `text.replace(/[#*_>~]/g, "").trim().split(/\r?\n/)[0].slice`, `text.replace(/[#*_>~]/g, "").trim().split`, `text.replace(/[#*_>~]/g, "").trim`, `text.replace`.
- **Returns:** `string` · Source outcomes: `text.replace(/[#*_>~]/g, "").trim().split(/\r?\n/)[0].slice(0, 72) || "Saved answer"`.

### `editedLabel` · L35

- **Kind:** function.
- **Inputs:** `timestamp: string`.
- **What it does:** Checks/branches: `minutes < 1`, `minutes < 60`, `minutes < 1440`, `minutes < 2880`. Invokes: `Math.max`, `Math.floor`, `Date.now`, `Date.parse`, `new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format`.
- **Returns:** `string` · Source outcomes: `"Edited just now"`; `~Edited ${minutes}m ago~`; `~Edited ${Math.floor(minutes / 60)}h ago~`; `"Edited yesterday"`; `~Edited ${new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(timestamp))}~`.

### `formatFileSize` · L44

- **Kind:** function.
- **Inputs:** `bytes: number | null | undefined`.
- **What it does:** Checks/branches: `bytes == null`, `bytes < 1024 * 1024`. Invokes: `Math.max`, `Math.round`, `(bytes / (1024 * 1024)).toFixed`.
- **Returns:** `string` · Source outcomes: `"—"`; `~${Math.max(1, Math.round(bytes / 1024))} KB~`; `~${(bytes / (1024 * 1024)).toFixed(1)} MB~`.

### `documentStatusLabel` · L50

- **Kind:** function.
- **Inputs:** `status: Document["status"]`.
- **What it does:** Checks/branches: `case "Completed"`, `case "Processing"`, `case "Failed"`.
- **Returns:** `string` · Source outcomes: `"Ready"`; `"Processing"`; `"Failed"`; `"Pending"`.

### `citationLocation` · L59

- **Kind:** function.
- **Inputs:** `citation: Citation`.
- **What it does:** Checks/branches: `citation.fileName`.
- **Returns:** `string` · Source outcomes: `citation.fileName ? ~${citation.fileName}, page ${citation.pageNumber ?? "?"}~ : ~page ${citation.pageNumber ?? "?"}~`.

### `citationMarkdown` · L66

- **Kind:** function.
- **Inputs:** `citations: Citation[] | null | undefined`.
- **What it does:** Checks/branches: `!items.length`. Invokes: `items.map`. Nested callback work: `citationLocation`.
- **Returns:** `string` · Source outcomes: `""`; `items.map((citation) => ~> ${citation.text}\n> — ${citationLocation(citation)}~).join("\n\n")`.

### `conversationSection` · L72

- **Kind:** function.
- **Inputs:** `conversation: Conversation; messages: Message[]`.
- **What it does:** Invokes: `[...messages].toSorted`, `sorted.map`. Nested callback work: `citationMarkdown`.
- **Returns:** `string` · Source outcomes: `[ ~## ${conversation.title || "Conversation"}~, sorted.map((message) => ~### ${message.role === "user" ? "You" : "DocuMind"}\n\n${messa…`.

### `notesSection` · L80

- **Kind:** function.
- **Inputs:** `notes: Note[]`.
- **What it does:** Invokes: `notes.map`. Nested callback work: `citationMarkdown`.
- **Returns:** `string` · Source outcomes: `~## Saved notes\n\n${notes.map((note) => ~### ${note.title}\n\n${note.text}\n\n${citationMarkdown(note.citations)}~).join("\n\n") || "N…`.

### `conversationMarkdown` · L84

- **Kind:** function.
- **Inputs:** `project: Project; conversation: Conversation; messages: Message[]; notes: Note[]`.
- **What it does:** Invokes: `conversationSection`, `notesSection`.
- **Returns:** `string` · Source outcomes: `[~# ${project.name}~, "Exported from DocuMind", conversationSection(conversation, messages), notesSection(notes)].join("\n\n")`.

### `projectMarkdown` · L88

- **Kind:** function.
- **Inputs:** `project: Project; documents: Document[]; conversations: Conversation[]; messagesByConversation: Record<string, Message[]>; notes: Note[]`.
- **What it does:** Checks/branches: `project.description`. Invokes: `conversations.map`, `documents.map`, `sections.join`, `notesSection`. Nested callback work: `conversationSection`, `documentStatusLabel`.
- **Returns:** `string` · Source outcomes: `[ ~# ${project.name}~, "Exported from DocuMind", project.description ? ~${project.description}\n~ : "", ~## Sources\n\n${documents.map(…`.

### `markdownFilename` · L102

- **Kind:** function.
- **Inputs:** `title: string; fallback: string = "project"`.
- **What it does:** Invokes: `title.replace(/[^\p{L}\p{N} _-]/gu, "").trim().replace(/\s+/g, "-").slice`, `title.replace(/[^\p{L}\p{N} _-]/gu, "").trim().replace`, `title.replace(/[^\p{L}\p{N} _-]/gu, "").trim`, `title.replace`.
- **Returns:** `string` · Source outcomes: `~${clean || fallback}.md~`.

Type contracts: `LocalNote`.

## `src/lib/server/auth-config.ts`

### `backendOrigin` · L8

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Computes: `( process.env.BACKEND_URL || process.env.CORS_ORIGIN_FROM_BACKEND || "http://127.0.0.1:8000" ).replace(/\/+$/, "")`.
- **Returns:** `string` · Source outcomes: `( process.env.BACKEND_URL || process.env.CORS_ORIGIN_FROM_BACKEND || "http://127.0.0.1:8000" ).replace(/\/+$/, "")`.

### `appwriteProjectId` · L16

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `process.env.APPWRITE_PROJECT_ID?.trim`, `process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID?.trim`.
- **Returns:** `string` · Source outcomes: `process.env.APPWRITE_PROJECT_ID?.trim() || process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID?.trim() || ""`.

### `sessionCookieName` · L20

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `appwriteProjectId`.
- **Returns:** `string` · Source outcomes: `~a_session_${appwriteProjectId()}~`.

### `sameOrigin` · L24

- **Kind:** function.
- **Inputs:** `request: Request`.
- **What it does:** Checks/branches: `!candidate`, `!rawHost || !/^[a-z0-9.-]+(:\d{1,5})?$|^\[[0-9a-f:]+\](:\d{1,5})?$/i.test(rawHost)`, `rawProto === "https" || rawProto === "http"`, `protocol !== "https" && protocol !== "http"`. Invokes: `request.headers.get`, `request.headers.get("x-forwarded-host")?.split(",")[0]?.trim`, `request.headers.get("x-forwarded-host")?.split`, `request.headers.get("host")?.trim`, `/^[a-z0-9.-]+(:\d{1,5})?$|^\[[0-9a-f:]+\](:\d{1,5})?$/i.test`, `request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim`, `request.headers.get("x-forwarded-proto")?.split`, `new URL(request.url).protocol.replace`.
- **Returns:** `boolean` · Source outcomes: `false`; `new URL(candidate).origin === expected.origin`.

## `src/lib/server/auth.ts`

### `envLimit` · L24

- **Kind:** function.
- **Inputs:** `name: string; fallback: number`.
- **What it does:** Checks/branches: `Number.isFinite(parsed) && parsed > 0`. Invokes: `Number.parseInt`, `Number.isFinite`.
- **Returns:** `number` · Source outcomes: `Number.isFinite(parsed) && parsed > 0 ? parsed : fallback`.

### `constructor` · L44 · inside `AuthConfigError`

- **Kind:** constructor.
- **Inputs:** `none`.
- **What it does:** Initializes an instance of `AuthConfigError`. Invokes: `super`.
- **Returns:** `AuthConfigError`.

### `constructor` · L52 · inside `AppwriteError`

- **Kind:** constructor.
- **Inputs:** `status: number; type: string; message: string`.
- **What it does:** Initializes an instance of `AppwriteError`. Invokes: `super`. State/effect operations (including registered callbacks): `this.status updated`, `this.type updated`.
- **Returns:** `AppwriteError`.

### `endpoint` · L59

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `process.env.APPWRITE_ENDPOINT?.trim`, `process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT?.trim`, `value.trim().replace`, `value.trim`.
- **Returns:** `string` · Source outcomes: `value.trim().replace(/\/+$/, "")`.

### `projectId` · L65

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `appwriteProjectId`.
- **Returns:** `string` · Source outcomes: `appwriteProjectId()`.

### `apiKey` · L69

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `(process.env.APPWRITE_API_KEY ?? "").trim`.
- **Returns:** `string` · Source outcomes: `(process.env.APPWRITE_API_KEY ?? "").trim()`.

### `requireConfig` · L73

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `!project`, `throws new AuthConfigError()`. Invokes: `projectId`, `endpoint`.
- **Returns:** `{ endpoint: string; project: string; }` · Source outcomes: `{ endpoint: endpoint(), project }`.

### `createAdminAccount` · L79

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `!key`, `throws new AuthConfigError()`. Invokes: `requireConfig`, `apiKey`, `new Client().setEndpoint(endpointValue).setProject(project).setKey`, `new Client().setEndpoint(endpointValue).setProject`, `new Client().setEndpoint`.
- **Returns:** `Account` · Source outcomes: `new Account(client)`.

### `createSessionAccount` · L87

- **Kind:** function.
- **Inputs:** `secret: string`.
- **What it does:** Invokes: `requireConfig`, `new Client().setEndpoint(endpointValue).setProject(project).setSession`, `new Client().setEndpoint(endpointValue).setProject`, `new Client().setEndpoint`.
- **Returns:** `Account` · Source outcomes: `new Account(client)`.

### `requestOtp` · L93

- **Kind:** function.
- **Inputs:** `email: string`.
- **What it does:** Checks/branches: `!token.userId || !Number.isFinite(expiresAt)`, `throws new AppwriteError(502, "bad_gateway", "Could not start code verification. Please request a new code.")`, `throws toAppwriteError(error, "Could not send the sign-in code. Please try again.")`. Invokes: `createAdminAccount`, `account.createEmailToken`, `ID.unique`, `Date.parse`, `Number.isFinite`, `toAppwriteError`.
- **Returns:** `Promise<{ userId: string; expiresAt: number; }>` · Source outcomes: `{ userId: token.userId, expiresAt }`.

### `verifyOtp` · L107

- **Kind:** function.
- **Inputs:** `userId: string; code: string`.
- **What it does:** Checks/branches: `!session.secret || !session.expire`, `throws new AppwriteError(502, "bad_gateway", "Could not create a session. Please try again.")`, `throws toAppwriteError(error, "Could not verify the code. Please try again.")`. Invokes: `createAdminAccount`, `account.createSession`, `toAppwriteError`.
- **Returns:** `Promise<Models.Session>` · Source outcomes: `session`.

### `fetchSessionUser` · L120

- **Kind:** function.
- **Inputs:** `secret: string`.
- **What it does:** Checks/branches: `!user.email`, `throws new AppwriteError(401, "unauthenticated", "An email account is required to access DocuMind.")`, `throws toAppwriteError(error, "Could not restore your session. Please try again.")`. Invokes: `createSessionAccount`, `account.get`, `toAppwriteError`.
- **Returns:** `Promise<SessionUser>` · Source outcomes: `{ id: user.$id, email: user.email, name: user.name ?? "" }`.

### `deleteSession` · L133

- **Kind:** function.
- **Inputs:** `secret: string`.
- **What it does:** Checks/branches: `throws toAppwriteError(error, "Could not sign out. Please try again.")`. Invokes: `createSessionAccount`, `account.deleteSession`, `toAppwriteError`.
- **Returns:** `Promise<void>`.

### `createSessionJwt` · L142

- **Kind:** function.
- **Inputs:** `secret: string`.
- **What it does:** Checks/branches: `payload && typeof payload === "object" && "jwt" in payload`, `!jwt`, `throws new AppwriteError(502, "bad_gateway", "Could not create a session token. Please try again.")`, `throws toAppwriteError(error, "Could not create a session token. Please try again.")`. Invokes: `requireConfig`, `new Client().setEndpoint(endpointValue).setProject(project).setSession`, `new Client().setEndpoint(endpointValue).setProject`, `new Client().setEndpoint`, `client.call`, `String`, `toAppwriteError`.
- **Returns:** `Promise<string>` · Source outcomes: `jwt`.

### `createAdminUsersJwt` · L163

- **Kind:** function.
- **Inputs:** `userId: string; sessionId: string`.
- **What it does:** Checks/branches: `!key`, `throws new AuthConfigError()`, `!jwt.jwt`, `throws new AppwriteError(502, "bad_gateway", "Could not create a session token. Please try again.")`, `throws toAppwriteError(error, "Could not create a session token. Please try again.")`. Invokes: `requireConfig`, `apiKey`, `new Client().setEndpoint(endpointValue).setProject(project).setKey`, `new Client().setEndpoint(endpointValue).setProject`, `new Client().setEndpoint`, `users.createJWT`, `toAppwriteError`.
- **Returns:** `Promise<string>` · Source outcomes: `jwt.jwt`.

### `toAppwriteError` · L178

- **Kind:** function.
- **Inputs:** `error: unknown; fallback: string`.
- **What it does:** Checks/branches: `error instanceof AuthConfigError`, `throws error`, `error instanceof AppwriteError`, `error instanceof AppwriteException`, `status === 401 || status === 403`, `status === 429`, `status >= 500 || status === 0`, `error instanceof TypeError`.
- **Returns:** `AppwriteError` · Source outcomes: `new AppwriteError(status, error.type || "unauthenticated", error.message || fallback)`; `new AppwriteError(429, error.type || "rate_limited", "Too many attempts. Wait a few minutes before trying again.")`; `new AppwriteError(503, error.type || "service_unavailable", "Email sign-in is temporarily unavailable. Please try again.")`; `new AppwriteError(status, error.type || "invalid_request", error.message || fallback)`; `new AppwriteError(503, "service_unavailable", "Could not connect to the sign-in service. Check your connection and try again.")`.

### `isSecureRequest` · L200

- **Kind:** function.
- **Inputs:** `request?: Request`.
- **What it does:** Checks/branches: `request`, `forwarded`. Invokes: `request.headers.get`, `forwarded.split(",")[0].trim`, `forwarded.split`, `headers`, `headersList.get`.
- **Returns:** `Promise<boolean>` · Source outcomes: `forwarded.split(",")[0].trim() === "https"`; `new URL(request.url).protocol === "https:"`; `false`; `process.env.NODE_ENV === "production" && process.env.VERCEL === "1"`.

### `checkRateLimit` · L223

- **Kind:** function.
- **Inputs:** `key: string; max: number; windowMs: number`.
- **What it does:** Checks/branches: `bucket.resetAt <= now`, `!bucket || bucket.resetAt <= now`. Invokes: `Date.now`, `buckets.delete`, `buckets.get`, `buckets.set`.
- **Returns:** `boolean` · Source outcomes: `true`; `bucket.count <= max`.

### `clientIp` · L237

- **Kind:** function.
- **Inputs:** `request: Request`.
- **What it does:** Checks/branches: `forwarded`. Invokes: `request.headers.get`, `forwarded.split(",")[0].trim`, `forwarded.split`, `request.headers.get("x-client-ip")?.trim`.
- **Returns:** `string` · Source outcomes: `forwarded.split(",")[0].trim() || "unknown"`; `request.headers.get("x-client-ip")?.trim() || "unknown"`.

### `callBackendMe` · L253

- **Kind:** function.
- **Inputs:** `jwt: string; method: "GET" | "PATCH"; body?: unknown`.
- **What it does:** Checks/branches: `body === undefined`. Invokes: `backendOrigin`, `fetch`, `JSON.stringify`, `AbortSignal.timeout`, `response.json().catch`, `response.json`.
- **Returns:** `Promise<BackendResult<T>>` · Source outcomes: `{ ok: response.ok, status: response.status, data }`; `{ ok: false, status: 0, data: null }`.

### `loadSessionContext` · L276

- **Kind:** function.
- **Inputs:** `secret: string | null`.
- **What it does:** Checks/branches: `!secret`, `!me.ok`, `me.status === 401`, `throws new AppwriteError(503, "service_unavailable", "Could not restore your workspace. Please try again.")`, `!me.data`. Invokes: `fetchSessionUser`, `createSessionJwt`, `callBackendMe`.
- **Returns:** `Promise<SessionContext>` · Source outcomes: `null`; `{ user, appUser: me.data }`.

Type contracts: `SessionUser`, `Bucket`, `BackendResult`, `SessionContext`.

## `src/lib/server/backend-routes.ts`

### `backendRoute` · L23

- **Kind:** function.
- **Inputs:** `path: string[]`.
- **What it does:** Checks/branches: `path.some((part) => !part || part === "." || part === ".." || /[\\/\x00-\x1f]/.test(part))`. Invokes: `path.some`, `routes.find`. Nested callback work: `/[\\/\x00-\x1f]/.test`, `route.pattern.test`, `path.join`.
- **Returns:** `{ pattern: RegExp; path: string; methods: string[]; list?: undefined; } | { pattern: RegExp; path: string; methods: string[]; list: boolean; } | undefined` · Source outcomes: `undefined`; `routes.find((route) => route.pattern.test(path.join("/")))`.

### `validBackendQuery` · L28

- **Kind:** function.
- **Inputs:** `query: URLSearchParams; list: boolean`.
- **What it does:** Checks/branches: `!list || !["cursor", "limit"].includes(name) || seen.has(name)`, `name === "limit" && (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 100)`. Invokes: `["cursor", "limit"].includes`, `seen.has`, `/^\d+$/.test`, `Number`, `seen.add`.
- **Returns:** `boolean` · Source outcomes: `false`; `true`.

## `src/lib/server/newrelic-agent.ts`

### `resolutionBases` · L25

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `process.cwd`. Nested callback work: `Boolean`.
- **Returns:** `string[]` · Source outcomes: `[ process.argv[1], ~${process.cwd()}/package.json~, ~${process.cwd()}/server.js~, ].filter((value): value is string => Boolean(value))`.

### `agentRequire` · L33

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `resolutionBases`, `createRequire`, `requireFromApp`.
- **Returns:** `NewRelicApi | null` · Source outcomes: `requireFromApp(AGENT_SPECIFIER) as NewRelicApi`; `null`.

### `newRelicAgent` · L49

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `cached !== undefined`. Invokes: `agentRequire`. State/effect operations (including registered callbacks): `cached updated`.
- **Returns:** `NewRelicApi | null` · Source outcomes: `cached`.

## `src/lib/types.ts`

Type contracts: `AuthUser`, `EmailCodeChallenge`, `HealthResponse`.

No named callable in this file; inspect its type, constant or re-export declarations as applicable.

## `src/lib/utils.ts`

No named callable in this file; inspect its type, constant or re-export declarations as applicable.

## `src/proxy.ts`

### `proxy` · L14

- **Kind:** function.
- **Inputs:** `request: NextRequest`.
- **What it does:** Checks/branches: `PUBLIC_PATHS.includes(pathname) || PUBLIC_PREFIXES.some((prefix) => pathname === prefix ||…`, `projectId`, `!secret`, `pathname.startsWith("/api/")`. Invokes: `PUBLIC_PATHS.includes`, `PUBLIC_PREFIXES.some`, `PUBLIC_EXACT.includes`, `NextResponse.next`, `appwriteProjectId`, `sessionCookieName`, `request.cookies.get`, `pathname.startsWith`, `NextResponse.json`, `url.searchParams.set`, `NextResponse.redirect`. Nested callback work: `pathname.startsWith`.
- **Returns:** `NextResponse<unknown>` · Source outcomes: `NextResponse.next()`; `NextResponse.json( { detail: { code: "unauthenticated", message: "Sign in to access DocuMind." } }, { status: 401 }, )`; `NextResponse.redirect(url)`.

## `src/services/api/api.ts`

### `constructor` · L4 · inside `ApiError`

- **Kind:** constructor.
- **Inputs:** `message: string; status: number`.
- **What it does:** Initializes an instance of `ApiError`. Invokes: `super`. State/effect operations (including registered callbacks): `this.name updated`.
- **Returns:** `ApiError`.

### `responseError` · L10

- **Kind:** function.
- **Inputs:** `payload: unknown; status: number`.
- **What it does:** Checks/branches: `payload && typeof payload === "object" && "detail" in payload`, `typeof payload.detail === "string"`, `Array.isArray(payload.detail)`. Invokes: `Array.isArray`, `payload.detail.map((item: { msg?: string }) => item.msg).filter(Boolean).join`, `payload.detail.map((item: { msg?: string }) => item.msg).filter`, `payload.detail.map`.
- **Returns:** `string` · Source outcomes: `payload.detail`; `payload.detail.map((item: { msg?: string }) => item.msg).filter(Boolean).join(". ")`; `~The server could not complete this request (${status}). Please try again.~`.

### `apiFetch` · L20

- **Kind:** function.
- **Inputs:** `path: string; init: RequestInit = {}; timeoutMs: number = 15_000`.
- **What it does:** Checks/branches: `init.signal`, `!response.ok`, `throws new ApiError(responseError(payload, response.status), response.status)`, `payload === null`, `throws new ApiError("The server returned an unreadable response. Please try again.", 502)`, `error instanceof ApiError || init.signal?.aborted`, `throws error`, `timeout.aborted`. Invokes: `AbortSignal.timeout`, `AbortSignal.any`, `fetch`, `response.json().catch`, `response.json`, `responseError`.
- **Returns:** `Promise<T>` · Source outcomes: `payload as T`.

### `errorMessage` · L38

- **Kind:** function.
- **Inputs:** `error: unknown`.
- **What it does:** Checks/branches: `error instanceof Error`.
- **Returns:** `string` · Source outcomes: `error instanceof Error ? error.message : "Something went wrong. Please try again."`.

## `src/services/auth/auth.ts`

### `postJson` · L14

- **Kind:** function.
- **Inputs:** `path: string; body: unknown`.
- **What it does:** Checks/branches: `!response.ok`, `throws new AuthRequestError(payload, response.status)`, `payload === null`, `throws new TypeError("Could not connect to the sign-in service. Check your connection and try again.")`. Invokes: `fetch`, `JSON.stringify`, `response.json().catch`, `response.json`.
- **Returns:** `Promise<T>` · Source outcomes: `payload as T`.

### `constructor` · L30 · inside `AuthRequestError`

- **Kind:** constructor.
- **Inputs:** `payload: DetailError | null; status: number`.
- **What it does:** Initializes an instance of `AuthRequestError`. Checks/branches: `detail && typeof detail === "object" && !Array.isArray(detail)`, `typeof detail === "string"`, `Array.isArray(detail)`, `text`. Invokes: `Array.isArray`, `detail.map((item) => item?.msg).filter(Boolean).join`, `detail.map((item) => item?.msg).filter`, `detail.map`, `super`. State/effect operations (including registered callbacks): `code updated`, `message updated`, `this.name updated`, `this.status updated`, `this.code updated`.
- **Returns:** `AuthRequestError`.

### `fetchCurrentUser` · L50

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `fetchSessionContext`.
- **Returns:** `Promise<AuthUser | null>` · Source outcomes: `context.user`.

### `fetchSessionContext` · L55

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `!response.ok`, `throws new AuthRequestError(payload, response.status)`, `!payload`, `throws new TypeError("Could not connect to the sign-in service. Check your connection and try again.")`. Invokes: `fetch`, `response.json().catch`, `response.json`.
- **Returns:** `Promise<SessionContext>` · Source outcomes: `{ user: payload.user ?? null, appUser: payload.appUser ?? null }`.

### `requestEmailCode` · L63

- **Kind:** function.
- **Inputs:** `email: string`.
- **What it does:** Checks/branches: `!payload.userId || !Number.isFinite(payload.expiresAt)`, `throws new Error("Could not start code verification. Please request a new code.")`. Invokes: `email.trim`, `postJson`, `Number.isFinite`.
- **Returns:** `Promise<EmailCodeChallenge>` · Source outcomes: `{ userId: payload.userId, email: normalizedEmail, expiresAt: payload.expiresAt }`.

### `createEmailCodeSession` · L70

- **Kind:** function.
- **Inputs:** `userId: string; code: string`.
- **What it does:** Checks/branches: `!/^[0-9]{6}$/.test(code)`, `throws new Error("Enter the six-digit code from your email.")`, `!payload.user?.email`, `throws new Error("Could not restore your session. Please try again.")`. Invokes: `/^[0-9]{6}$/.test`, `postJson`.
- **Returns:** `Promise<AuthUser>` · Source outcomes: `payload.user`.

### `deleteCurrentSession` · L77

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `response.ok`, `response.status === 401`, `throws new AuthRequestError(payload, response.status)`. Invokes: `fetch`, `response.json().catch`, `response.json`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `updateProfile` · L85

- **Kind:** function.
- **Inputs:** `name: string; dateOfBirth: string`.
- **What it does:** Invokes: `apiFetch`, `JSON.stringify`.
- **Returns:** `Promise<ApplicationUser>` · Source outcomes: `apiFetch<ApplicationUser>("/me", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, dateO…`.

### `authErrorMessage` · L93

- **Kind:** function.
- **Inputs:** `error: unknown`.
- **What it does:** Checks/branches: `error instanceof TypeError`, `error instanceof AuthRequestError`, `error.code === "invalid_code"`, `error.code === "rate_limited"`, `error.code === "service_unavailable"`, `error.code === "validation_error"`, `error.status === 0`, `error.status >= 500`.
- **Returns:** `string` · Source outcomes: `"Could not connect to the sign-in service. Check your connection and try again."`; `"This code is invalid or has expired. Check the code or request a new one."`; `"Too many attempts. Wait a few minutes before trying again."`; `"Email sign-in is temporarily unavailable. Please try again."`; `error.message`.

Type contracts: `SessionContext`, `DetailError`.

## `src/services/health/health.ts`

### `fetchHealth` · L4

- **Kind:** function.
- **Inputs:** `signal?: AbortSignal`.
- **What it does:** Invokes: `apiFetch`.
- **Returns:** `Promise<HealthResponse>` · Source outcomes: `apiFetch<HealthResponse>("/health", { signal }, 5_000)`.

## `src/services/projects/conversations.ts`

### `seg` · L8

- **Kind:** function.
- **Inputs:** `id: string`.
- **What it does:** Invokes: `encodeURIComponent`.
- **Returns:** `string` · Source outcomes: `encodeURIComponent(id)`.

### `base` · L9

- **Kind:** function.
- **Inputs:** `projectId: string`.
- **What it does:** Invokes: `seg`.
- **Returns:** `string` · Source outcomes: `~/projects/${seg(projectId)}/conversations~`.

### `convBase` · L10

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string`.
- **What it does:** Invokes: `base`, `seg`.
- **Returns:** `string` · Source outcomes: `~${base(projectId)}/${seg(conversationId)}~`.

### `msgBase` · L11

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string`.
- **What it does:** Invokes: `convBase`.
- **Returns:** `string` · Source outcomes: `~${convBase(projectId, conversationId)}/messages~`.

### `listConversations` · L13

- **Kind:** function.
- **Inputs:** `projectId: string; params: CursorPageParams & { signal?: AbortSignal } = {}`.
- **What it does:** Invokes: `v2Fetch`, `base`, `queryString`.
- **Returns:** `Promise<PaginatedResponse<Conversation>>` · Source outcomes: `v2Fetch<PaginatedResponse<Conversation>>(~${base(projectId)}${queryString({ cursor: params.cursor, limit: params.limit ?? 50 })}~, { si…`.

### `createConversation` · L17

- **Kind:** function.
- **Inputs:** `projectId: string; input: ConversationCreateRequest = {}; signal?: AbortSignal`.
- **What it does:** Invokes: `v2Fetch`, `base`, `JSON.stringify`.
- **Returns:** `Promise<Conversation>` · Source outcomes: `v2Fetch<Conversation>(base(projectId), { method: "POST", body: JSON.stringify(input), signal }, 30_000)`.

### `getConversation` · L21

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string; signal?: AbortSignal`.
- **What it does:** Invokes: `v2Fetch`, `convBase`.
- **Returns:** `Promise<Conversation>` · Source outcomes: `v2Fetch<Conversation>(convBase(projectId, conversationId), { signal })`.

### `updateConversation` · L25

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string; input: ConversationUpdateRequest; signal?: AbortSignal`.
- **What it does:** Invokes: `v2Fetch`, `convBase`, `JSON.stringify`.
- **Returns:** `Promise<Conversation>` · Source outcomes: `v2Fetch<Conversation>(convBase(projectId, conversationId), { method: "PATCH", body: JSON.stringify(input), signal }, 30_000)`.

### `deleteConversation` · L29

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string; signal?: AbortSignal`.
- **What it does:** Invokes: `v2Fetch`, `convBase`.
- **Returns:** `Promise<ConversationDeleteAccepted>` · Source outcomes: `result ?? { conversationId, accepted: true }`.

### `listMessages` · L34

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string; params: CursorPageParams & { signal?: AbortSignal } = {}`.
- **What it does:** Invokes: `v2Fetch`, `msgBase`, `queryString`.
- **Returns:** `Promise<PaginatedResponse<Message>>` · Source outcomes: `v2Fetch<PaginatedResponse<Message>>( ~${msgBase(projectId, conversationId)}${queryString({ cursor: params.cursor, limit: params.limit ?…`.

### `fetchAllMessages` · L42

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string; signal?: AbortSignal; pageSize: number = 50`.
- **What it does:** Invokes: `collectPages`, `all.toSorted`. Nested callback work: `listMessages`.
- **Returns:** `Promise<Message[]>` · Source outcomes: `all.toSorted((a, b) => a.position - b.position)`.

### `sendMessage` · L47

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string; input: MessageCreateRequest; signal?: AbortSignal`.
- **What it does:** Checks/branches: `!input.content || input.content.length > 8000`, `throws new Error("Questions must be between 1 and 8000 characters.")`, `!input.clientRequestId`, `throws new Error("A client request id is required to send a message.")`. Invokes: `v2Fetch`, `msgBase`, `JSON.stringify`.
- **Returns:** `Promise<TurnResponse>` · Source outcomes: `v2Fetch<TurnResponse>(msgBase(projectId, conversationId), { method: "POST", body: JSON.stringify(input), signal }, 120_000)`.

### `retryMessage` · L53

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string; messageId: string; input: MessageRetryRequest = {}; signal?: AbortSignal`.
- **What it does:** Invokes: `v2Fetch`, `msgBase`, `seg`, `JSON.stringify`.
- **Returns:** `Promise<TurnResponse>` · Source outcomes: `v2Fetch<TurnResponse>(~${msgBase(projectId, conversationId)}/${seg(messageId)}/retry~, { method: "POST", body: JSON.stringify(input), s…`.

### `cancelMessage` · L57

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string; messageId: string; signal?: AbortSignal`.
- **What it does:** Invokes: `v2Fetch`, `msgBase`, `seg`.
- **Returns:** `Promise<MessageCancelResponse>` · Source outcomes: `v2Fetch<MessageCancelResponse>(~${msgBase(projectId, conversationId)}/${seg(messageId)}/cancel~, { method: "POST", signal }, 30_000)`.

## `src/services/projects/documents.ts`

### `seg` · L6

- **Kind:** function.
- **Inputs:** `id: string`.
- **What it does:** Invokes: `encodeURIComponent`.
- **Returns:** `string` · Source outcomes: `encodeURIComponent(id)`.

### `listDocuments` · L9

- **Kind:** function.
- **Inputs:** `projectId: string; params: CursorPageParams & { signal?: AbortSignal } = {}`.
- **What it does:** Invokes: `v2Fetch`, `seg`, `queryString`.
- **Returns:** `Promise<PaginatedResponse<Document>>` · Source outcomes: `v2Fetch<PaginatedResponse<Document>>( ~/projects/${seg(projectId)}/documents${queryString({ cursor: params.cursor, limit: params.limit …`.

### `getDocument` · L16

- **Kind:** function.
- **Inputs:** `projectId: string; documentId: string; signal?: AbortSignal`.
- **What it does:** Invokes: `v2Fetch`, `seg`.
- **Returns:** `Promise<Document>` · Source outcomes: `v2Fetch<Document>(~/projects/${seg(projectId)}/documents/${seg(documentId)}~, { signal })`.

### `deleteDocument` · L20

- **Kind:** function.
- **Inputs:** `projectId: string; documentId: string; signal?: AbortSignal`.
- **What it does:** Invokes: `v2Fetch`, `seg`.
- **Returns:** `Promise<DocumentDeleteAccepted>` · Source outcomes: `result ?? { projectId, documentId, jobId: "", accepted: true }`.

### `retryDocument` · L27

- **Kind:** function.
- **Inputs:** `projectId: string; documentId: string; signal?: AbortSignal`.
- **What it does:** Invokes: `v2Fetch`, `seg`.
- **Returns:** `Promise<UploadAcceptance>` · Source outcomes: `v2Fetch<UploadAcceptance>(~/projects/${seg(projectId)}/documents/${seg(documentId)}/retry~, { method: "POST", signal }, 30_000)`.

### `documentFileUrl` · L32

- **Kind:** function.
- **Inputs:** `projectId: string; documentId: string; page?: number`.
- **What it does:** Checks/branches: `page`. Invokes: `seg`.
- **Returns:** `string` · Source outcomes: `page ? ~${base}#page=${page}~ : base`.

### `validatePdfFile` · L37

- **Kind:** function.
- **Inputs:** `file: File`.
- **What it does:** Checks/branches: `!/\.pdf$/i.test(file.name)`, `file.size === 0`, `file.size > MAX_PDF_SIZE_BYTES`. Invokes: `/\.pdf$/i.test`.
- **Returns:** `string | null` · Source outcomes: `"Only PDF documents are supported."`; `"This file is empty. Choose a PDF with text."`; `"PDFs must be 25 MiB or smaller (up to 200 pages)."`; `null`.

### `uploadDocument` · L56

- **Kind:** function.
- **Inputs:** `projectId: string; file: File; options: UploadOptions = {}`.
- **What it does:** Checks/branches: `options.signal?.aborted`. Invokes: `seg`, `Promise.reject`. Nested callback work: `xhr.open`, `xhr.setRequestHeader`, `xhr.upload.addEventListener`, `options.onProgress`, `xhr.addEventListener`, `fail`, `JSON.parse`, `succeed`, `v2ResponseError`, `form.append`, `options.signal?.addEventListener`, `abort`.
- **Returns:** `Promise<UploadAcceptance>` · Source outcomes: `Promise.reject(new DOMException("Aborted", "AbortError"))`; `new Promise((resolve, reject) => { const xhr = new XMLHttpRequest(); let settled = false; const cleanup = () => options.signal?.removeE…`.

### `cleanup` · L63 · inside `uploadDocument`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `options.signal?.removeEventListener`.
- **Returns:** `void | undefined` · Source outcomes: `options.signal?.removeEventListener("abort", abort)`.

### `fail` · L64 · inside `uploadDocument`

- **Kind:** function.
- **Inputs:** `error: Error`.
- **What it does:** Checks/branches: `!settled`. Invokes: `cleanup`, `reject`. State/effect operations (including registered callbacks): `settled updated`.
- **Returns:** `void`.

### `succeed` · L65 · inside `uploadDocument`

- **Kind:** function.
- **Inputs:** `value: UploadAcceptance`.
- **What it does:** Checks/branches: `!settled`. Invokes: `cleanup`, `resolve`. State/effect operations (including registered callbacks): `settled updated`.
- **Returns:** `void`.

### `abort` · L66 · inside `uploadDocument`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `fail`, `xhr.abort`. State/effect operations (including registered callbacks): `xhr.abort`.
- **Returns:** `void`.

Type contracts: `UploadOptions`.

## `src/services/projects/jobs.ts`

### `isJobTerminal` · L6

- **Kind:** function.
- **Inputs:** `job: Pick<ProcessingJob, "status">`.
- **What it does:** Invokes: `TERMINAL.has`.
- **Returns:** `boolean` · Source outcomes: `TERMINAL.has(job.status)`.

### `getJob` · L10

- **Kind:** function.
- **Inputs:** `jobId: string; signal?: AbortSignal`.
- **What it does:** Invokes: `v2Fetch`, `encodeURIComponent`.
- **Returns:** `Promise<ProcessingJob>` · Source outcomes: `v2Fetch<ProcessingJob>(~/jobs/${encodeURIComponent(jobId)}~, { signal }, 15_000)`.

### `jobStageLabel` · L14

- **Kind:** function.
- **Inputs:** `stage: ProcessingJob["stage"]`.
- **What it does:** Checks/branches: `case "uploading"`, `case "extracting"`, `case "chunking"`, `case "embedding"`, `case "indexing"`, `case "publishing"`, `case "deleting"`.
- **Returns:** `string` · Source outcomes: `"Uploading"`; `"Extracting text"`; `"Chunking"`; `"Embedding"`; `"Indexing"`.

## `src/services/projects/notes.ts`

### `projectNotes` · L5

- **Kind:** function.
- **Inputs:** `id: string`.
- **What it does:** Invokes: `encodeURIComponent`.
- **Returns:** `string` · Source outcomes: `~/projects/${encodeURIComponent(id)}/notes~`.

### `fetchAllNotes` · L7

- **Kind:** function.
- **Inputs:** `signal?: AbortSignal; projectId?: string`.
- **What it does:** Checks/branches: `projectId`. Invokes: `projectNotes`, `collectPages`. Nested callback work: `v2Fetch`, `queryString`.
- **Returns:** `Promise<Note[]>` · Source outcomes: `collectPages((cursor) => v2Fetch<PaginatedResponse<Note>>(~${path}${queryString({ cursor, limit: 100 })}~, { signal }))`.

### `createNote` · L12

- **Kind:** function.
- **Inputs:** `projectId: string; body: Pick<Note, "id" | "title" | "text"> | { sourceMessageId: string; title: string }; signal: AbortSignal`.
- **What it does:** Invokes: `v2Fetch`, `projectNotes`, `JSON.stringify`.
- **Returns:** `Promise<Note>` · Source outcomes: `v2Fetch<Note>(projectNotes(projectId), { method: "POST", body: JSON.stringify(body), signal })`.

### `editNote` · L16

- **Kind:** function.
- **Inputs:** `note: Note; title: string; text: string; signal: AbortSignal`.
- **What it does:** Invokes: `v2Fetch`, `projectNotes`, `encodeURIComponent`, `JSON.stringify`.
- **Returns:** `Promise<Note>` · Source outcomes: `v2Fetch<Note>(~${projectNotes(note.projectId)}/${encodeURIComponent(note.id)}~, { method: "PATCH", body: JSON.stringify({ title, text, …`.

### `deleteNote` · L22

- **Kind:** function.
- **Inputs:** `note: Note; signal: AbortSignal`.
- **What it does:** Invokes: `v2Fetch`, `projectNotes`, `encodeURIComponent`, `JSON.stringify`.
- **Returns:** `Promise<void>` · Source outcomes: `v2Fetch<void>(~${projectNotes(note.projectId)}/${encodeURIComponent(note.id)}~, { method: "DELETE", body: JSON.stringify({ revision: no…`.

### `transferBrowserNote` · L28

- **Kind:** function.
- **Inputs:** `browserAccountId: string; note: LocalNote; signal: AbortSignal`.
- **What it does:** Checks/branches: `id.startsWith(prefix)`, `!isUuid(projectId) || !isUuid(uuid)`, `throws new Error("This browser note has an invalid project or note ID.")`, `!saved || !isUuid(saved.id) || saved.projectId !== projectId.toLowerCase() || (sourceMessa…`, `throws new Error("The server did not confirm this browser note.")`. Invokes: `id.startsWith`, `id.slice`, `isUuid`, `v2Fetch`, `projectNotes`, `JSON.stringify`, `projectId.toLowerCase`, `id.toLowerCase`, `sourceMessageId?.toLowerCase`, `title.trim`.
- **Returns:** `Promise<Note>` · Source outcomes: `saved`.

## `src/services/projects/projects.ts`

### `seg` · L7

- **Kind:** function.
- **Inputs:** `id: string`.
- **What it does:** Invokes: `encodeURIComponent`.
- **Returns:** `string` · Source outcomes: `encodeURIComponent(id)`.

### `listProjects` · L9

- **Kind:** function.
- **Inputs:** `params: CursorPageParams & { signal?: AbortSignal } = {}`.
- **What it does:** Invokes: `v2Fetch`, `queryString`.
- **Returns:** `Promise<PaginatedResponse<Project>>` · Source outcomes: `v2Fetch<PaginatedResponse<Project>>(~/projects${queryString({ cursor: params.cursor, limit: params.limit ?? 50 })}~, { signal: params.s…`.

### `createProject` · L13

- **Kind:** function.
- **Inputs:** `input: ProjectCreateRequest; signal?: AbortSignal`.
- **What it does:** Invokes: `v2Fetch`, `JSON.stringify`.
- **Returns:** `Promise<Project>` · Source outcomes: `v2Fetch<Project>("/projects", { method: "POST", body: JSON.stringify(input), signal }, 30_000)`.

### `getProject` · L17

- **Kind:** function.
- **Inputs:** `projectId: string; signal?: AbortSignal`.
- **What it does:** Invokes: `v2Fetch`, `seg`.
- **Returns:** `Promise<Project>` · Source outcomes: `v2Fetch<Project>(~/projects/${seg(projectId)}~, { signal })`.

### `updateProject` · L21

- **Kind:** function.
- **Inputs:** `projectId: string; input: ProjectUpdateRequest; signal?: AbortSignal`.
- **What it does:** Invokes: `v2Fetch`, `seg`, `JSON.stringify`.
- **Returns:** `Promise<Project>` · Source outcomes: `v2Fetch<Project>(~/projects/${seg(projectId)}~, { method: "PATCH", body: JSON.stringify(input), signal }, 30_000)`.

### `deleteProject` · L26

- **Kind:** function.
- **Inputs:** `projectId: string; signal?: AbortSignal`.
- **What it does:** Invokes: `v2Fetch`, `seg`.
- **Returns:** `Promise<ProjectDeleteAccepted>` · Source outcomes: `result ?? { projectId, accepted: true }`.

## `src/services/users/me.ts`

### `fetchApplicationUser` · L5

- **Kind:** function.
- **Inputs:** `signal?: AbortSignal`.
- **What it does:** Invokes: `v2Fetch`.
- **Returns:** `Promise<ApplicationUser>` · Source outcomes: `v2Fetch<ApplicationUser>("/me", { signal }, 15_000)`.

### `updateApplicationUser` · L9

- **Kind:** function.
- **Inputs:** `input: ProfileUpdateRequest; signal?: AbortSignal`.
- **What it does:** Invokes: `v2Fetch`, `JSON.stringify`.
- **Returns:** `Promise<ApplicationUser>` · Source outcomes: `v2Fetch<ApplicationUser>("/me", { method: "PATCH", body: JSON.stringify(input), signal }, 15_000)`.

## `src/services/v2http.ts`

### `constructor` · L17 · inside `V2ApiError`

- **Kind:** constructor.
- **Inputs:** `message: string; status: number; detail: ApiError | string | unknown[] | null; code: ErrorCode | null`.
- **What it does:** Initializes an instance of `V2ApiError`. Checks/branches: `detail && typeof detail === "object" && !Array.isArray(detail)`. Invokes: `super`, `Array.isArray`. State/effect operations (including registered callbacks): `this.name updated`, `this.status updated`, `this.detail updated`, `this.code updated`, `this.jobId updated`, `this.messageId updated`, `this.documentId updated`, `this.projectId updated`, `this.conversationId updated`.
- **Returns:** `V2ApiError`.

### `isV2ApiError` · L31

- **Kind:** function.
- **Inputs:** `error: unknown`.
- **What it does:** Computes: `error instanceof V2ApiError`.
- **Returns:** `boolean` · Source outcomes: `error instanceof V2ApiError`.

### `errorCodeOf` · L35

- **Kind:** function.
- **Inputs:** `error: unknown`.
- **What it does:** Checks/branches: `isV2ApiError(error)`. Invokes: `isV2ApiError`.
- **Returns:** `ErrorCode | null` · Source outcomes: `isV2ApiError(error) ? error.code : null`.

### `isAbortError` · L39

- **Kind:** function.
- **Inputs:** `error: unknown; signal?: AbortSignal`.
- **What it does:** Checks/branches: `signal?.aborted`.
- **Returns:** `boolean` · Source outcomes: `true`; `error instanceof DOMException && error.name === "AbortError"`.

### `parseDetail` · L44

- **Kind:** function.
- **Inputs:** `payload: unknown`.
- **What it does:** Checks/branches: `!payload || typeof payload !== "object"`, `!("detail" in payload)`, `"code" in payload && "message" in payload`, `typeof detail === "string" || Array.isArray(detail)`, `detail && typeof detail === "object"`. Invokes: `Array.isArray`.
- **Returns:** `string | ApiError | unknown[] | null` · Source outcomes: `null`; `"code" in payload && "message" in payload ? payload as ApiError : null`; `detail as string | unknown[]`; `detail as ApiError`.

### `detailToMessage` · L55

- **Kind:** function.
- **Inputs:** `detail: ApiError | string | unknown[] | null; status: number`.
- **What it does:** Checks/branches: `typeof detail === "string" && detail.trim()`, `Array.isArray(detail)`, `messages.length`, `detail && typeof detail === "object" && "message" in detail && typeof (detail as ApiError)…`, `status === 401`, `status === 403`, `status === 404`, `status === 409`. Invokes: `detail.trim`, `Array.isArray`, `detail .map`, `messages.join`, `(detail as ApiError).message.trim`. Nested callback work: `String`.
- **Returns:** `string` · Source outcomes: `detail`; `messages.join(". ")`; `(detail as ApiError).message`; `"Your session has expired. Please sign in again."`; `"You do not have access to this workspace."`.

### `detailToCode` · L75

- **Kind:** function.
- **Inputs:** `detail: ApiError | string | unknown[] | null`.
- **What it does:** Checks/branches: `detail && typeof detail === "object" && !Array.isArray(detail) && "code" in detail`, `typeof code === "string" && (known as string[]).includes(code)`. Invokes: `Array.isArray`, `(known as string[]).includes`.
- **Returns:** `ErrorCode | null` · Source outcomes: `code as ErrorCode`; `null`.

### `v2ErrorMessage` · L88

- **Kind:** function.
- **Inputs:** `error: unknown`.
- **What it does:** Checks/branches: `isV2ApiError(error)`, `error instanceof Error`. Invokes: `isV2ApiError`.
- **Returns:** `string` · Source outcomes: `error.message`; `error instanceof Error ? error.message : "Something went wrong. Please try again."`.

### `v2ResponseError` · L93

- **Kind:** function.
- **Inputs:** `payload: unknown; status: number`.
- **What it does:** Invokes: `parseDetail`, `detailToMessage`, `detailToCode`.
- **Returns:** `V2ApiError` · Source outcomes: `new V2ApiError(detailToMessage(detail, status), status, detail, detailToCode(detail))`.

### `queryString` · L98

- **Kind:** function.
- **Inputs:** `params: Record<string, string | number | null | undefined>`.
- **What it does:** Checks/branches: `value === null || value === undefined || value === ""`, `text`. Invokes: `Object.entries`, `search.set`, `String`, `search.toString`.
- **Returns:** `string` · Source outcomes: `text ? ~?${text}~ : ""`.

### `collectPages` · L108

- **Kind:** function.
- **Inputs:** `readPage: (cursor: string | null) => Promise<PaginatedResponse<T>>`.
- **What it does:** Checks/branches: `cursor && cursors.has(cursor)`, `throws new Error("The server returned a repeated page. Refresh and try again.")`, `cursor`. Invokes: `readPage`, `items.set`, `cursors.has`, `cursors.add`, `items.values`. State/effect operations (including registered callbacks): `cursor updated`.
- **Returns:** `Promise<T[]>` · Source outcomes: `[...items.values()]`.

### `v2Fetch` · L134

- **Kind:** function.
- **Inputs:** `path: string; init: RequestInit & V2FetchOptions = {}; timeoutMs: number = 30_000`.
- **What it does:** Checks/branches: `init.signal`, `!headers["Content-Type"] && !headers["content-type"] && hasBody && !isForm`, `init.signal?.aborted || (error instanceof DOMException && error.name === "AbortError" && i…`, `throws error`, `timeout.aborted`, `throws new V2ApiError("This is taking longer than expected. Please try again.", 408, null, null)`, `throws new V2ApiError("Could not connect to the backend. Check that the API server is running and try again.", 0, null, null)`, `response.status === 204`. Invokes: `AbortSignal.timeout`, `AbortSignal.any`, `fetch`, `response.json().catch`, `response.json`, `v2ResponseError`. State/effect operations (including registered callbacks): `headers["Content-Type"] updated`, `response updated`.
- **Returns:** `Promise<T>` · Source outcomes: `undefined as T`; `payload as T`.

### `v2FetchMaybeEmpty` · L164

- **Kind:** function.
- **Inputs:** `path: string; init: RequestInit & V2FetchOptions = {}; timeoutMs: number = 30_000`.
- **What it does:** Invokes: `v2Fetch`.
- **Returns:** `Promise<T | undefined>` · Source outcomes: `v2Fetch<T | undefined>(path, init, timeoutMs)`.

### `newIdempotencyKey` · L168

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `crypto.randomUUID`.
- **Returns:** `string` · Source outcomes: `crypto.randomUUID()`.

Type contracts: `V2FetchOptions`.

## `src/store/conversations/reducer.ts`

### `conversationsReducer` · L28

- **Kind:** function.
- **Inputs:** `state: Record<string, ConversationsPage>; action: ConversationAction`.
- **What it does:** Checks/branches: `case "reset"`, `case "set-loading"`, `case "set-page"`, `case "set-error"`, `case "upsert"`, `page.items.some((item) => item.id === action.conversation.id)`, `page.status === "idle"`, `case "remove"`. Invokes: `page.items.some`, `page.items.map`, `page.items.filter`.
- **Returns:** `Record<string, ConversationsPage>` · Source outcomes: `{}`; `{ ...state, [action.scope]: { ...(state[action.scope] ?? emptyConversationsPage), status: "loading" } }`; `{ ...state, [action.scope]: action.page }`; `{ ...state, [action.scope]: { ...(state[action.scope] ?? emptyConversationsPage), status: "error", error: action.error } }`; `{ ...state, [action.scope]: { ...page, items, status: page.status === "idle" ? "ready" : page.status } }`.

### `dedupeSort` · L59

- **Kind:** function.
- **Inputs:** `messages: Message[]`.
- **What it does:** Invokes: `byId.set`, `[...byId.values()].toSorted`, `byId.values`.
- **Returns:** `Message[]` · Source outcomes: `[...byId.values()].toSorted((a, b) => a.position - b.position)`.

### `messagesReducer` · L65

- **Kind:** function.
- **Inputs:** `state: Record<string, MessagesPage>; action: MessagesAction`.
- **What it does:** Checks/branches: `case "reset"`, `case "set-loading"`, `case "set-page"`, `case "set-error"`, `case "prepend"`, `case "append"`, `case "replace-optimistic"`, `case "update"`. Invokes: `dedupeSort`, `page.items.filter`, `page.items.map`.
- **Returns:** `Record<string, MessagesPage>` · Source outcomes: `{}`; `{ ...state, [action.scope]: { ...(state[action.scope] ?? emptyMessagesPage), status: "loading" } }`; `{ ...state, [action.scope]: action.page }`; `{ ...state, [action.scope]: { ...(state[action.scope] ?? emptyMessagesPage), status: "error", error: action.error } }`; `{ ...state, [action.scope]: { ...page, items: dedupeSort([...action.messages, ...page.items]), nextCursor: action.nextCursor, status: "…`.

Type contracts: `ConversationsPage`, `MessagesPage`, `ConversationAction`, `MessagesAction`.

## `src/store/conversations/slice.ts`

### `constructor` · L44 · inside `ConversationsActions`

- **Kind:** constructor.
- **Inputs:** `set: StoreSetter<WorkspaceStore>; get: () => WorkspaceStore`.
- **What it does:** Initializes an instance of `ConversationsActions`. State/effect operations (including registered callbacks): `this.#set updated`, `this.#get updated`.
- **Returns:** `ConversationsActions`.

### `#identityNow` · L49 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `identity`. Invokes: `this.#get`. State/effect operations (including registered callbacks): `this.#get`.
- **Returns:** `{ userId: string; generation: number; } | null` · Source outcomes: `identity ? { userId: identity, generation: identityGeneration } : null`.

### `#current` · L54 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `generation: number`.
- **What it does:** Invokes: `this.#get`. State/effect operations (including registered callbacks): `this.#get`.
- **Returns:** `boolean` · Source outcomes: `this.#get().identityGeneration === generation`.

### `#key` · L58 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string`.
- **What it does:** Checks/branches: `identity`. Invokes: `this.#identityNow`, `conversationScope`. State/effect operations (including registered callbacks): `this.#identityNow`.
- **Returns:** `string | null` · Source outcomes: `identity ? conversationScope(identity.userId, projectId, conversationId) : null`.

### `#projectKey` · L63 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `projectId: string`.
- **What it does:** Checks/branches: `identity`. Invokes: `this.#identityNow`, `projectScope`. State/effect operations (including registered callbacks): `this.#identityNow`.
- **Returns:** `string | null` · Source outcomes: `identity ? projectScope(identity.userId, projectId) : null`.

### `#track` · L68 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `key: string; controller: AbortController`.
- **What it does:** Invokes: `this.#requests.set`. State/effect operations (including registered callbacks): `this.#requests.set`, `this.#requests.get`, `this.#requests.delete`. Nested callback work: `this.#requests.get`, `this.#requests.delete`.
- **Returns:** `() => void` · Source outcomes: `() => { if (this.#requests.get(key) === controller) this.#requests.delete(key); }`.

### `loadConversations` · L73 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `projectId: string; options: { cursor?: string; reset?: boolean } = {}`.
- **What it does:** Checks/branches: `!identity`, `previous?.status === "loading" && !options.reset`, `!this.#current(identity.generation) || controller.signal.aborted`, `options.reset || !options.cursor`. Invokes: `this.#identityNow`, `projectScope`, `this.#get`, `this.#track`, `this.#set`, `listConversations`, `this.#current`, `page.items.filter`, `done`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#get`, `this.#track`, `this.#set`, `this.#current`. Nested callback work: `conversationsReducer`, `(previous?.items ?? []).some`, `v2ErrorMessage`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `createConversationForProject` · L95 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `projectId: string; title?: string`.
- **What it does:** Checks/branches: `!identity`, `!this.#current(identity.generation)`. Invokes: `this.#identityNow`, `title?.trim().slice`, `title?.trim`, `createConversation`, `this.#current`, `projectScope`, `this.#set`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#current`, `this.#set`. Nested callback work: `conversationsReducer`, `conversationScope`.
- **Returns:** `Promise<Conversation | null>` · Source outcomes: `null`; `conversation`.

### `renameConversation` · L109 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string; title: string`.
- **What it does:** Checks/branches: `!identity`, `!trimmed`, `!this.#current(identity.generation)`. Invokes: `this.#identityNow`, `title.trim().slice`, `title.trim`, `updateConversation`, `this.#current`, `projectScope`, `this.#set`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#current`, `this.#set`. Nested callback work: `conversationsReducer`, `conversationScope`.
- **Returns:** `Promise<Conversation | null>` · Source outcomes: `null`; `conversation`.

### `deleteConversationForProject` · L124 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string`.
- **What it does:** Checks/branches: `!identity`, `!this.#current(identity.generation)`. Invokes: `this.#identityNow`, `conversationScope`, `this.#turnControllers.get(key)?.abort`, `this.#turnControllers.get`, `this.#turnControllers.delete`, `this.#requests.get(~${key}${suffix}~)?.abort`, `this.#requests.get`, `this.#requests.delete`, `deleteConversation`, `this.#current`, `projectScope`, `this.#set`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#turnControllers.get(key)?.abort`, `this.#turnControllers.get`, `this.#turnControllers.delete`, `this.#requests.get(~${key}${suffix}~)?.abort`, `this.#requests.get`, `this.#requests.delete`, `this.#current`, `this.#set`. Nested callback work: `Object.fromEntries`, `Object.entries(state.messagesByScope).filter`, `Object.entries`, `Object.entries(state.conversationDetailByScope).filter`, `Object.entries(state.pendingByScope).filter`, `Object.entries(state.errorsByScope).filter`, `conversationsReducer`.
- **Returns:** `Promise<boolean>` · Source outcomes: `false`; `true`.

### `loadConversationDetail` · L150 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string`.
- **What it does:** Checks/branches: `!identity`, `!this.#current(identity.generation) || controller.signal.aborted`, `throws new Error(v2ErrorMessage(error))`. Invokes: `this.#identityNow`, `conversationScope`, `this.#track`, `getConversation`, `this.#current`, `projectScope`, `this.#set`, `v2ErrorMessage`, `done`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#track`, `this.#current`, `this.#set`. Nested callback work: `conversationsReducer`.
- **Returns:** `Promise<Conversation | null>` · Source outcomes: `null`; `conversation`.

### `loadMessages` · L171 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string`.
- **What it does:** Checks/branches: `!identity || !key`, `previous?.status === "loading"`, `!this.#current(identity.generation) || controller.signal.aborted`, `optimistic.length`. Invokes: `this.#identityNow`, `this.#key`, `this.#get`, `this.#track`, `this.#set`, `listMessages`, `this.#current`, `page.items.filter((item) => item.role === "user").map`, `page.items.filter`, `(current?.items ?? []).filter`, `done`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#key`, `this.#get`, `this.#track`, `this.#set`, `this.#current`. Nested callback work: `messagesReducer`, `item.id.startsWith`, `persistedKeys.has`, `v2ErrorMessage`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `loadOlderMessages` · L197 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string`.
- **What it does:** Checks/branches: `!identity || !key`, `!cursor`, `!this.#current(identity.generation) || controller.signal.aborted`, `throws new Error(v2ErrorMessage(error))`. Invokes: `this.#identityNow`, `this.#key`, `this.#get`, `this.#track`, `listMessages`, `this.#current`, `this.#set`, `v2ErrorMessage`, `done`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#key`, `this.#get`, `this.#track`, `this.#current`, `this.#set`. Nested callback work: `messagesReducer`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `sendMessage` · L215 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string; content: string`.
- **What it does:** Checks/branches: `!identity || !key`, `!text || text.length > 8000`, `this.#get().pendingByScope[key]`. Invokes: `this.#identityNow`, `this.#key`, `content.trim`, `this.#get`, `this.internal_sendTurn`, `crypto.randomUUID`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#key`, `this.#get`, `this.internal_sendTurn`.
- **Returns:** `Promise<boolean>` · Source outcomes: `false`; `this.internal_sendTurn(projectId, conversationId, text, crypto.randomUUID(), null)`.

### `retryMessage` · L225 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string`.
- **What it does:** Checks/branches: `!identity || !key || this.#get().pendingByScope[key]`, `error?.code === "cancelled" || failed?.generationStatus === "cancelled"`, `failed && !failed.id.startsWith("optimistic:") && failed.generationStatus !== "failed" && …`, `!query`, `failed && !failed.id.startsWith("optimistic:") && failed.id`, `failed?.clientRequestId`. Invokes: `this.#identityNow`, `this.#key`, `this.#get`, `[...(page?.items ?? [])].reverse().find`, `[...(page?.items ?? [])].reverse`, `failed.id.startsWith`, `Date.parse`, `Date.now`, `this.internal_retryTurn`, `this.internal_sendTurn`, `crypto.randomUUID`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#key`, `this.#get`, `this.internal_retryTurn`, `this.internal_sendTurn`.
- **Returns:** `Promise<boolean>` · Source outcomes: `false`; `this.internal_retryTurn(projectId, conversationId, failed.id, query)`; `this.internal_sendTurn(projectId, conversationId, query, failed.clientRequestId, null, true)`; `this.internal_sendTurn(projectId, conversationId, query, crypto.randomUUID(), null, true)`.

### `stopMessage` · L246 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string`.
- **What it does:** Checks/branches: `!key`. Invokes: `this.#key`, `this.#turnControllers.get(key)?.abort`, `this.#turnControllers.get`. State/effect operations (including registered callbacks): `this.#key`, `this.#turnControllers.get(key)?.abort`, `this.#turnControllers.get`.
- **Returns:** `void` · Source outcomes: `void`.

### `cancelTurn` · L252 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string`.
- **What it does:** Checks/branches: `!identity || !key`, `!active || (!this.#turnControllers.has(key) && active.generationStatus !== "pending" && ac…`, `active.id.startsWith("optimistic:")`, `!current()`, `throws new Error("Question has not reached the server yet. Retry to recover its status.")`, `!response.cancelled`, `this.#requests.get(~${key}#cancel~) === controller && current()`. Invokes: `this.#identityNow`, `this.#key`, `this.#get`, `[...(page?.items ?? [])].reverse().find`, `[...(page?.items ?? [])].reverse`, `this.#turnControllers.has`, `this.#turnControllers.get(key)?.abort`, `this.#turnControllers.get`, `this.#turnControllers.delete`, `this.#requests.get(~${key}#cancel~)?.abort`, `this.#requests.get`, `this.#track`, `this.#set`, `active.id.startsWith`, `listMessages`, `current`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#key`, `this.#get`, `this.#turnControllers.has`, `this.#turnControllers.get(key)?.abort`, `this.#turnControllers.get`, `this.#turnControllers.delete`, `this.#requests.get(~${key}#cancel~)?.abort`, `this.#requests.get`, `this.#track`, `this.#set`, `active updated`. Nested callback work: `messagesReducer`, `v2ErrorMessage`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `current` · L264 · inside `cancelTurn`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `this.#current`. State/effect operations (including registered callbacks): `this.#current`.
- **Returns:** `boolean` · Source outcomes: `this.#current(identity.generation) && !controller.signal.aborted`.

### `internal_cancelChatRequests` · L294 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `this.#requests.values`, `controller.abort`, `this.#requests.clear`, `this.#turnControllers.values`, `this.#turnControllers.clear`, `this.#set`. State/effect operations (including registered callbacks): `this.#requests.values`, `controller.abort`, `this.#requests.clear`, `this.#turnControllers.values`, `this.#turnControllers.clear`, `this.#set`.
- **Returns:** `void`.

### `internal_cancelConversations` · L302 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `this.internal_cancelChatRequests`, `this.#set`. State/effect operations (including registered callbacks): `this.internal_cancelChatRequests`, `this.#set`.
- **Returns:** `void`.

### `internal_sendTurn` · L307 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string; text: string; clientRequestId: string; _placeholder: null; isRetry: boolean = false`.
- **What it does:** Checks/branches: `!identity || !key`, `!isRetry || !existing.some((item) => item.clientRequestId === clientRequestId)`, `!this.#current(generation) || this.#turnControllers.get(key) !== controller`, `aborted`, `isV2ApiError(error)`, `isV2ApiError(error) && error.status >= 400 && error.status < 500 && code !== "active_turn_…`, `this.#turnControllers.get(key) === controller`, `this.#current(generation)`. Invokes: `this.#identityNow`, `this.#key`, `this.#get`, `existing.reduce`, `new Date().toISOString`, `existing.some`, `this.#set`, `this.#turnControllers.set`, `sendMessage`, `this.#current`, `this.#turnControllers.get`, `this.#get().loadConversations(projectId).catch`, `this.#get().loadConversations`, `v2ErrorMessage`, `isV2ApiError`, `this.loadMessages(projectId, conversationId).catch`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#key`, `this.#get`, `this.#set`, `this.#turnControllers.set`, `this.#current`, `this.#turnControllers.get`, `this.#get().loadConversations(projectId).catch`, `this.#get().loadConversations`, `this.loadMessages(projectId, conversationId).catch`, `this.loadMessages`, `this.#turnControllers.delete`. Nested callback work: `Math.max`, `messagesReducer`, `Object.fromEntries`, `Object.entries(state.errorsByScope).filter`, `Object.entries`.
- **Returns:** `Promise<boolean>` · Source outcomes: `false`; `true`.

### `internal_retryTurn` · L365 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `projectId: string; conversationId: string; messageId: string; query: string`.
- **What it does:** Checks/branches: `!identity || !key`, `!this.#current(generation) || this.#turnControllers.get(key) !== controller`, `aborted`, `this.#turnControllers.get(key) === controller`, `this.#current(generation)`. Invokes: `this.#identityNow`, `this.#key`, `this.#turnControllers.set`, `this.#set`, `retryMessage`, `this.#current`, `this.#turnControllers.get`, `v2ErrorMessage`, `this.#turnControllers.delete`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#key`, `this.#turnControllers.set`, `this.#set`, `this.#current`, `this.#turnControllers.get`, `this.#turnControllers.delete`. Nested callback work: `Object.fromEntries`, `Object.entries(state.errorsByScope).filter`, `Object.entries`, `messagesReducer`, `isV2ApiError`.
- **Returns:** `Promise<boolean>` · Source outcomes: `false`; `true`.

### `internal_dispatchConversations` · L406 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `action: Parameters<typeof conversationsReducer>[1]`.
- **What it does:** Invokes: `this.#set`. State/effect operations (including registered callbacks): `this.#set`. Nested callback work: `conversationsReducer`.
- **Returns:** `void` · Source outcomes: `this.#set((state) => ({ conversationsByScope: conversationsReducer(state.conversationsByScope, action) }))`.

### `internal_dispatchMessages` · L409 · inside `ConversationsActions`

- **Kind:** function.
- **Inputs:** `action: Parameters<typeof messagesReducer>[1]`.
- **What it does:** Invokes: `this.#set`. State/effect operations (including registered callbacks): `this.#set`. Nested callback work: `messagesReducer`.
- **Returns:** `void` · Source outcomes: `this.#set((state) => ({ messagesByScope: messagesReducer(state.messagesByScope, action) }))`.

Type contracts: `TurnError`, `ConversationsState`, `ConversationsAction`.

## `src/store/documents/reducer.ts`

### `documentsReducer` · L20

- **Kind:** function.
- **Inputs:** `state: Record<string, DocumentsPage>; action: DocumentsAction`.
- **What it does:** Checks/branches: `case "reset"`, `case "set-loading"`, `case "set-page"`, `case "set-error"`, `case "upsert-document"`, `page.items.some((item) => item.id === action.document.id)`, `page.status === "idle"`, `case "remove-document"`. Invokes: `page.items.some`, `page.items.map`, `page.items.filter`.
- **Returns:** `Record<string, DocumentsPage>` · Source outcomes: `{}`; `{ ...state, [action.scope]: { ...(state[action.scope] ?? emptyDocumentsPage), status: "loading" } }`; `{ ...state, [action.scope]: action.page }`; `{ ...state, [action.scope]: { ...(state[action.scope] ?? emptyDocumentsPage), status: "error", error: action.error } }`; `{ ...state, [action.scope]: { ...page, items, status: page.status === "idle" ? "ready" : page.status } }`.

Type contracts: `DocumentsPage`, `DocumentsAction`.

## `src/store/documents/slice.ts`

### `constructor` · L54 · inside `DocumentsActions`

- **Kind:** constructor.
- **Inputs:** `set: StoreSetter<WorkspaceStore>; get: () => WorkspaceStore`.
- **What it does:** Initializes an instance of `DocumentsActions`. State/effect operations (including registered callbacks): `this.#set updated`, `this.#get updated`.
- **Returns:** `DocumentsActions`.

### `#identityNow` · L59 · inside `DocumentsActions`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `identity`. Invokes: `this.#get`. State/effect operations (including registered callbacks): `this.#get`.
- **Returns:** `{ userId: string; generation: number; } | null` · Source outcomes: `identity ? { userId: identity, generation: identityGeneration } : null`.

### `#current` · L64 · inside `DocumentsActions`

- **Kind:** function.
- **Inputs:** `generation: number`.
- **What it does:** Invokes: `this.#get`. State/effect operations (including registered callbacks): `this.#get`.
- **Returns:** `boolean` · Source outcomes: `this.#get().identityGeneration === generation`.

### `loadDocuments` · L68 · inside `DocumentsActions`

- **Kind:** function.
- **Inputs:** `projectId: string; options: { cursor?: string; reset?: boolean } = {}`.
- **What it does:** Checks/branches: `!identity`, `previous?.status === "loading" && !options.reset`, `!this.#current(identity.generation) || controller.signal.aborted`, `options.reset || !options.cursor`, `!TERMINAL_DOCUMENT.has(document.status) && document.id`. Invokes: `this.#identityNow`, `projectScope`, `this.#get`, `this.#requests.add`, `this.#set`, `listDocuments`, `this.#current`, `page.items.filter`, `TERMINAL_DOCUMENT.has`, `this.#requests.delete`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#get`, `this.#requests.add`, `this.#set`, `this.#current`, `this.#requests.delete`. Nested callback work: `documentsReducer`, `(previous?.items ?? []).some`, `v2ErrorMessage`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `checkConnection` · L103 · inside `DocumentsActions`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `controller.signal.aborted`. Invokes: `this.#requests.add`, `this.#set`, `fetchHealth`, `this.#requests.delete`. State/effect operations (including registered callbacks): `this.#requests.add`, `this.#set`, `this.#requests.delete`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `uploadDocuments` · L119 · inside `DocumentsActions`

- **Kind:** function.
- **Inputs:** `files: File[]; projectId: string`.
- **What it does:** Checks/branches: `!identity || !files.length || this.#get().isUploading`, `controller.signal.aborted || !this.#current(generation)`, `validationError`, `!controller.signal.aborted && this.#current(generation)`. Invokes: `this.#identityNow`, `this.#get`, `new Map(files.map((file) => [file.name.toLowerCase(), file])).values`, `files.map`, `unique.map`, `this.#uploadControllers.add`, `this.#set`, `unique.entries`, `this.#current`, `this.internal_dispatchUpload`, `validatePdfFile`, `uploadDocument`, `newIdempotencyKey`, `projectScope`, `this.startJobPolling`, `v2ErrorMessage`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#get`, `this.#uploadControllers.add`, `this.#set`, `this.#current`, `this.internal_dispatchUpload`, `this.startJobPolling`, `this.#uploadControllers.delete`. Nested callback work: `file.name.toLowerCase`, `crypto.randomUUID`, `this.#current`, `this.internal_dispatchUpload`, `Math.round`, `documentsReducer`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `onProgress` · L144 · inside `uploadDocuments`

- **Kind:** function.
- **Inputs:** `loaded: number; total: number`.
- **What it does:** Checks/branches: `controller.signal.aborted || !this.#current(generation)`, `total > 0`. Invokes: `this.#current`, `this.internal_dispatchUpload`, `Math.round`. State/effect operations (including registered callbacks): `this.#current`, `this.internal_dispatchUpload`.
- **Returns:** `void` · Source outcomes: `void`.

### `retryDocumentTask` · L175 · inside `DocumentsActions`

- **Kind:** function.
- **Inputs:** `projectId: string; documentId: string`.
- **What it does:** Checks/branches: `!identity`, `!this.#current(identity.generation)`. Invokes: `this.#identityNow`, `retryDocument`, `this.#current`, `projectScope`, `this.#set`, `this.startJobPolling`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#current`, `this.#set`, `this.startJobPolling`. Nested callback work: `documentsReducer`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `deleteDocumentTask` · L188 · inside `DocumentsActions`

- **Kind:** function.
- **Inputs:** `projectId: string; documentId: string`.
- **What it does:** Checks/branches: `!identity`, `!this.#current(identity.generation)`, `result.jobId`. Invokes: `this.#identityNow`, `deleteDocument`, `this.#current`, `projectScope`, `this.#set`, `this.startJobPolling`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#current`, `this.#set`, `this.startJobPolling`. Nested callback work: `documentsReducer`.
- **Returns:** `Promise<boolean>` · Source outcomes: `false`; `true`.

### `clearUploadQueue` · L204 · inside `DocumentsActions`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `!this.#get().isUploading`. Invokes: `this.#get`, `this.#set`. State/effect operations (including registered callbacks): `this.#get`, `this.#set`.
- **Returns:** `void`.

### `startJobPolling` · L210 · inside `DocumentsActions`

- **Kind:** function.
- **Inputs:** `jobId: string; projectId: string`.
- **What it does:** Checks/branches: `!identity || !jobId`, `this.#pollTimers.has(jobId)`. Invokes: `this.#identityNow`, `this.#pollTimers.has`, `this.#pollAttempts.set`, `this.#schedulePoll`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#pollTimers.has`, `this.#pollAttempts.set`, `this.#schedulePoll`.
- **Returns:** `void` · Source outcomes: `void`.

### `stopJobPolling` · L218 · inside `DocumentsActions`

- **Kind:** function.
- **Inputs:** `jobId: string`.
- **What it does:** Checks/branches: `timer`. Invokes: `this.#pollTimers.get`, `clearTimeout`, `this.#pollTimers.delete`, `this.#pollAttempts.delete`, `this.#pollControllers.get(jobId)?.abort`, `this.#pollControllers.get`, `this.#pollControllers.delete`. State/effect operations (including registered callbacks): `this.#pollTimers.get`, `this.#pollTimers.delete`, `this.#pollAttempts.delete`, `this.#pollControllers.get(jobId)?.abort`, `this.#pollControllers.get`, `this.#pollControllers.delete`.
- **Returns:** `void`.

### `#schedulePoll` · L227 · inside `DocumentsActions`

- **Kind:** function.
- **Inputs:** `jobId: string; projectId: string; generation: number; delay: number`.
- **What it does:** Checks/branches: `this.#pollTimers.has(jobId)`. Invokes: `this.#pollTimers.has`, `setTimeout`, `this.#pollTimers.set`. State/effect operations (including registered callbacks): `this.#pollTimers.has`, `setTimeout`, `this.#pollTimers.delete`, `this.#pollStep`, `this.#pollTimers.set`. Nested callback work: `this.#pollTimers.delete`, `this.#pollStep`.
- **Returns:** `void` · Source outcomes: `void`.

### `#pollStep` · L236 · inside `DocumentsActions`

- **Kind:** function.
- **Inputs:** `jobId: string; projectId: string; generation: number`.
- **What it does:** Checks/branches: `!this.#current(generation) || !this.#get().identity`, `!identity`, `!this.#current(generation) || controller.signal.aborted`, `job.targetDocumentId`, `!this.#current(generation)`, `TERMINAL_DOCUMENT.has(document.status)`, `isV2ApiError(error) && error.status === 404`, `!isJobTerminal(job)`. Invokes: `this.#current`, `this.#get`, `this.#identityNow`, `this.#pollControllers.set`, `getJob`, `this.#set`, `isJobTerminal`, `getDocument`, `projectScope`, `TERMINAL_DOCUMENT.has`, `isV2ApiError`, `this.#pollAttempts.get`, `this.#pollAttempts.set`, `this.#schedulePoll`, `Math.min`, `this.#pollAttempts.delete`. State/effect operations (including registered callbacks): `this.#current`, `this.#get`, `this.#identityNow`, `this.#pollControllers.set`, `this.#set`, `terminal updated`, `this.#pollAttempts.get`, `this.#pollAttempts.set`, `this.#schedulePoll`, `this.#pollAttempts.delete`, `this.internal_dispatchUpload`, `this.#pollControllers.get`. Nested callback work: `documentsReducer`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `internal_cancelDocumentRequests` · L295 · inside `DocumentsActions`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `this.#get().connectionStatus === "offline"`. Invokes: `controller.abort`, `this.#requests.clear`, `this.#uploadControllers.clear`, `this.#pollTimers.keys`, `this.stopJobPolling`, `this.#set`, `this.#get`. State/effect operations (including registered callbacks): `controller.abort`, `this.#requests.clear`, `this.#uploadControllers.clear`, `this.#pollTimers.keys`, `this.stopJobPolling`, `this.#set`, `this.#get`.
- **Returns:** `void`.

### `internal_dispatchDocuments` · L304 · inside `DocumentsActions`

- **Kind:** function.
- **Inputs:** `action: Parameters<typeof documentsReducer>[1]`.
- **What it does:** Invokes: `this.#set`. State/effect operations (including registered callbacks): `this.#set`. Nested callback work: `documentsReducer`.
- **Returns:** `void` · Source outcomes: `this.#set((state) => ({ documentsByScope: documentsReducer(state.documentsByScope, action) }))`.

### `internal_dispatchUpload` · L307 · inside `DocumentsActions`

- **Kind:** function.
- **Inputs:** `id: string; update: Partial<UploadTaskV2>`.
- **What it does:** Invokes: `this.#set`. State/effect operations (including registered callbacks): `this.#set`. Nested callback work: `state.uploadQueue.map`.
- **Returns:** `void` · Source outcomes: `this.#set((state) => ({ uploadQueue: state.uploadQueue.map((task) => (task.id === id ? { ...task, ...update } : task)) }))`.

Type contracts: `UploadTaskV2`, `DocumentsState`, `DocumentsAction`.

## `src/store/flatten-actions.ts`

### `flattenActions` · L1

- **Kind:** function.
- **Inputs:** `instance: T`.
- **What it does:** Checks/branches: `key === "constructor"`, `typeof value === "function"`. Invokes: `Object.keys`, `Object.getOwnPropertyNames`, `Object.getPrototypeOf`, `value.bind`. State/effect operations (including registered callbacks): `actions[key] updated`.
- **Returns:** `Pick<T, keyof T>` · Source outcomes: `actions as Pick<T, keyof T>`.

## `src/store/notes/reducer.ts`

### `notesReducer` · L10

- **Kind:** function.
- **Inputs:** `notes: Note[]; action: NotesAction`.
- **What it does:** Checks/branches: `case "reset"`, `case "replace-all"`, `case "save"`, `index >= 0`, `case "remove"`, `case "remove-project"`. Invokes: `notes.findIndex`, `notes.map`, `notes.filter`.
- **Returns:** `Note[]` · Source outcomes: `[]`; `action.notes`; `notes.map((note, i) => (i === index ? action.note : note))`; `[action.note, ...notes]`; `notes.filter((note) => note.id !== action.id)`.

Type contracts: `NotesAction`.

## `src/store/notes/slice.ts`

### `constructor` · L36 · inside `NotesActions`

- **Kind:** constructor.
- **Inputs:** `set: StoreSetter<WorkspaceStore>; get: () => WorkspaceStore`.
- **What it does:** Initializes an instance of `NotesActions`. State/effect operations (including registered callbacks): `this.#set updated`, `this.#get updated`.
- **Returns:** `NotesActions`.

### `#enqueue` · L42 · inside `NotesActions`

- **Kind:** function.
- **Inputs:** `task: (signal: AbortSignal) => Promise<void>`.
- **What it does:** Checks/branches: `!this.#get().identity`. Invokes: `this.#get`, `Promise.reject`, `this.#queue.then`, `result.catch`. State/effect operations (including registered callbacks): `this.#get`, `this.#queue.then`, `this.#queue updated`. Nested callback work: `signal.throwIfAborted`, `task`.
- **Returns:** `Promise<void>` · Source outcomes: `Promise.reject(new Error("Sign in to access your notes."))`; `result`.

### `refreshNotes` · L53 · inside `NotesActions`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `!owner`, `this.#refresh`. Invokes: `this.#get`, `Promise.resolve`, `this.#set`, `this.#enqueue`. State/effect operations (including registered callbacks): `this.#get`, `this.#set`, `this.#refresh updated`, `this.#enqueue`, `this.internal_dispatchNotes`, `this.#removedProjects.has`, `this.#transferStoredNotes`. Nested callback work: `fetchAllNotes`, `signal.throwIfAborted`, `this.internal_dispatchNotes`, `notes.filter`, `this.#removedProjects.has`, `this.#transferStoredNotes`, `v2ErrorMessage`, `this.#set`.
- **Returns:** `Promise<void>` · Source outcomes: `Promise.resolve()`; `this.#refresh`.

### `#transferStoredNotes` · L74 · inside `NotesActions`

- **Kind:** function.
- **Inputs:** `owner: string; signal: AbortSignal`.
- **What it does:** Checks/branches: `!isLocalNote(entry)`, `isV2ApiError(error) && ![404, 409, 422].includes(error.status)`, `remaining`, `remaining === 1`. Invokes: `readBrowserNotes`, `signal.throwIfAborted`, `isLocalNote`, `transferBrowserNote`, `this.#upsert`, `acknowledgeBrowserNote`, `v2ErrorMessage`, `isV2ApiError`, `[404, 409, 422].includes`. State/effect operations (including registered callbacks): `reason updated`, `this.#upsert`.
- **Returns:** `Promise<string | null>` · Source outcomes: `remaining ? ~${remaining} browser ${remaining === 1 ? "note still needs" : "notes still need"} to transfer. ${reason}~ : null`.

### `#upsert` · L97 · inside `NotesActions`

- **Kind:** function.
- **Inputs:** `note: Note`.
- **What it does:** Checks/branches: `!this.#removedProjects.has(note.projectId)`. Invokes: `this.#removedProjects.has`, `this.internal_dispatchNotes`. State/effect operations (including registered callbacks): `this.#removedProjects.has`, `this.internal_dispatchNotes`.
- **Returns:** `void`.

### `#write` · L101 · inside `NotesActions`

- **Kind:** function.
- **Inputs:** `task: (signal: AbortSignal) => Promise<void>`.
- **What it does:** Invokes: `this.#enqueue(task).catch`, `this.#enqueue`. State/effect operations (including registered callbacks): `this.#enqueue(task).catch`, `this.#enqueue`, `this.refreshNotes`. Nested callback work: `signal.throwIfAborted`, `isV2ApiError`, `[404, 409].includes`, `this.refreshNotes`.
- **Returns:** `Promise<void>` · Source outcomes: `this.#enqueue(task).catch((error) => { signal.throwIfAborted(); if (isV2ApiError(error) && [404, 409].includes(error.status)) void this…`.

### `saveNote` · L110 · inside `NotesActions`

- **Kind:** function.
- **Inputs:** `projectId: string; id: string; title: string; text: string; original?: Note`.
- **What it does:** Invokes: `this.#write`. State/effect operations (including registered callbacks): `this.#write`, `this.#upsert`. Nested callback work: `editNote`, `createNote`, `signal.throwIfAborted`, `this.#upsert`.
- **Returns:** `Promise<void>` · Source outcomes: `this.#write(async (signal) => { const saved = original ? await editNote(original, title, text, signal) : await createNote(projectId, { …`.

### `bookmarkAnswer` · L116 · inside `NotesActions`

- **Kind:** function.
- **Inputs:** `projectId: string; message: Message`.
- **What it does:** Invokes: `this.#write`. State/effect operations (including registered callbacks): `this.#write`, `this.#upsert`. Nested callback work: `createNote`, `noteTitle`, `signal.throwIfAborted`, `this.#upsert`.
- **Returns:** `Promise<void>` · Source outcomes: `this.#write(async (signal) => { const saved = await createNote(projectId, { sourceMessageId: message.id, title: noteTitle(message.conte…`.

### `removeNote` · L122 · inside `NotesActions`

- **Kind:** function.
- **Inputs:** `note: Note`.
- **What it does:** Invokes: `this.#write`. State/effect operations (including registered callbacks): `this.#write`, `this.internal_dispatchNotes`. Nested callback work: `deleteNote`, `signal.throwIfAborted`, `this.internal_dispatchNotes`.
- **Returns:** `Promise<void>` · Source outcomes: `this.#write(async (signal) => { await deleteNote(note, signal); signal.throwIfAborted(); this.internal_dispatchNotes({ type: "remove", …`.

### `internal_removeProjectNotes` · L128 · inside `NotesActions`

- **Kind:** function.
- **Inputs:** `projectId: string`.
- **What it does:** Invokes: `this.#removedProjects.add`, `this.internal_dispatchNotes`. State/effect operations (including registered callbacks): `this.#removedProjects.add`, `this.internal_dispatchNotes`.
- **Returns:** `void`.

### `internal_cancelNotes` · L133 · inside `NotesActions`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `this.#controller.abort`, `Promise.resolve`, `this.#removedProjects.clear`. State/effect operations (including registered callbacks): `this.#controller.abort`, `this.#controller updated`, `this.#queue updated`, `this.#refresh updated`, `this.#removedProjects.clear`.
- **Returns:** `void`.

### `setDraft` · L141 · inside `NotesActions`

- **Kind:** function.
- **Inputs:** `key: string; text: string`.
- **What it does:** Invokes: `this.#set`, `this.#persistDrafts`. State/effect operations (including registered callbacks): `this.#set`, `this.#persistDrafts`.
- **Returns:** `void`.

### `clearDraft` · L146 · inside `NotesActions`

- **Kind:** function.
- **Inputs:** `key: string`.
- **What it does:** Invokes: `this.#set`, `this.#persistDrafts`. State/effect operations (including registered callbacks): `this.#set`, `this.#persistDrafts`.
- **Returns:** `void`.

### `internal_dispatchNotes` · L155 · inside `NotesActions`

- **Kind:** function.
- **Inputs:** `action: Parameters<typeof notesReducer>[1]`.
- **What it does:** Invokes: `this.#set`. State/effect operations (including registered callbacks): `this.#set`. Nested callback work: `notesReducer`.
- **Returns:** `void` · Source outcomes: `this.#set((state) => ({ notes: notesReducer(state.notes, action) }))`.

### `#persistDrafts` · L158 · inside `NotesActions`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `identity`, `writeLocalDrafts(identity, drafts)`. Invokes: `this.#get`, `this.#set`, `writeLocalDrafts`. State/effect operations (including registered callbacks): `this.#get`, `this.#set`.
- **Returns:** `void`.

Type contracts: `NotesState`, `NotesAction`.

## `src/store/persistence.ts`

### `isRecord` · L3

- **Kind:** function.
- **Inputs:** `value: unknown`.
- **What it does:** Invokes: `Array.isArray`.
- **Returns:** `boolean` · Source outcomes: `!!value && typeof value === "object" && !Array.isArray(value)`.

### `isDate` · L7

- **Kind:** function.
- **Inputs:** `value: unknown`.
- **What it does:** Invokes: `Number.isFinite`, `Date.parse`.
- **Returns:** `boolean` · Source outcomes: `typeof value === "string" && Number.isFinite(Date.parse(value))`.

### `isCitation` · L11

- **Kind:** function.
- **Inputs:** `value: unknown`.
- **What it does:** Invokes: `isRecord`, `value.text.trim`, `value.fileName.trim`, `isUuid`, `value.chunkId.trim`, `Number.isInteger`.
- **Returns:** `boolean` · Source outcomes: `isRecord(value) && typeof value.text === "string" && value.text.trim().length > 0 && typeof value.fileName === "string" && value.fileNa…`.

### `isLocalNote` · L20

- **Kind:** function.
- **Inputs:** `value: unknown`.
- **What it does:** Invokes: `isRecord`, `Array.isArray`, `value.citations.every`, `isDate`.
- **Returns:** `boolean` · Source outcomes: `isRecord(value) && typeof value.id === "string" && typeof value.projectId === "string" && typeof value.title === "string" && typeof val…`.

### `notesStorageKey` · L27

- **Kind:** function.
- **Inputs:** `userId: string`.
- **What it does:** Invokes: `encodeURIComponent`.
- **Returns:** `string` · Source outcomes: `~notemind-notes:${encodeURIComponent(userId)}~`.

### `draftsStorageKey` · L31

- **Kind:** function.
- **Inputs:** `userId: string`.
- **What it does:** Invokes: `encodeURIComponent`.
- **Returns:** `string` · Source outcomes: `~notemind-drafts:${encodeURIComponent(userId)}~`.

### `readBrowserNotes` · L35

- **Kind:** function.
- **Inputs:** `userId: string`.
- **What it does:** Checks/branches: `raw === null`, `!Array.isArray(entries)`, `throws new Error("The browser's saved notes could not be read.")`. Invokes: `localStorage.getItem`, `notesStorageKey`, `JSON.parse`, `Array.isArray`.
- **Returns:** `unknown[]` · Source outcomes: `[]`; `entries`.

### `acknowledgeBrowserNote` · L43

- **Kind:** function.
- **Inputs:** `userId: string; note: LocalNote; signal: AbortSignal`.
- **What it does:** Checks/branches: `navigator.locks`. Invokes: `notesStorageKey`, `navigator.locks.request`, `removeConfirmedSnapshot`.
- **Returns:** `Promise<void>`.

### `removeConfirmedSnapshot` · L45 · inside `acknowledgeBrowserNote`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `index === -1`, `entries.length`. Invokes: `signal.throwIfAborted`, `readBrowserNotes`, `JSON.stringify`, `entries.findIndex`, `entries.splice`, `localStorage.setItem`, `localStorage.removeItem`. State/effect operations (including registered callbacks): `localStorage.setItem`, `localStorage.removeItem`. Nested callback work: `JSON.stringify`.
- **Returns:** `void` · Source outcomes: `void`.

### `readLocalDrafts` · L59

- **Kind:** function.
- **Inputs:** `userId: string`.
- **What it does:** Checks/branches: `typeof window === "undefined" || !userId`, `!raw`, `!isRecord(parsed)`. Invokes: `localStorage.getItem`, `draftsStorageKey`, `JSON.parse`, `isRecord`, `Object.fromEntries`, `Object.entries(parsed).filter`, `Object.entries`.
- **Returns:** `Record<string, string>` · Source outcomes: `{}`; `Object.fromEntries(Object.entries(parsed).filter(([, v]) => typeof v === "string")) as Record<string, string>`.

### `writeLocalDrafts` · L72

- **Kind:** function.
- **Inputs:** `userId: string; drafts: Record<string, string>`.
- **What it does:** Checks/branches: `typeof window === "undefined" || !userId`. Invokes: `localStorage.setItem`, `draftsStorageKey`, `JSON.stringify`. State/effect operations (including registered callbacks): `localStorage.setItem`.
- **Returns:** `boolean` · Source outcomes: `false`; `true`.

## `src/store/projects/reducer.ts`

### `projectsReducer` · L20

- **Kind:** function.
- **Inputs:** `state: Record<string, ProjectsPage>; action: ProjectsAction`.
- **What it does:** Checks/branches: `case "reset"`, `case "set-loading"`, `case "set-page"`, `case "set-error"`, `case "upsert"`, `page.items.some((item) => item.id === action.project.id)`, `page.status === "idle"`, `case "remove"`. Invokes: `page.items.some`, `page.items.map`, `page.items.filter`.
- **Returns:** `Record<string, ProjectsPage>` · Source outcomes: `{}`; `{ ...state, [action.scope]: { ...(state[action.scope] ?? emptyProjectsPage), status: "loading" } }`; `{ ...state, [action.scope]: action.page }`; `{ ...state, [action.scope]: { ...(state[action.scope] ?? emptyProjectsPage), status: "error", error: action.error } }`; `{ ...state, [action.scope]: { ...page, items, status: page.status === "idle" ? "ready" : page.status } }`.

### `upsertProjectMap` · L41

- **Kind:** function.
- **Inputs:** `state: Record<string, Project>; project: Project`.
- **What it does:** Computes: `{ ...state, [project.id]: project }`.
- **Returns:** `Record<string, Project>` · Source outcomes: `{ ...state, [project.id]: project }`.

### `removeProjectMaps` · L45

- **Kind:** function.
- **Inputs:** `detail: Record<string, Project>; projectId: string`.
- **What it does:** Invokes: `Object.fromEntries`, `Object.entries(detail).filter`, `Object.entries`. Nested callback work: `key.endsWith`.
- **Returns:** `Record<string, Project>` · Source outcomes: `Object.fromEntries(Object.entries(detail).filter(([key]) => !key.endsWith(~:${projectId}~)))`.

Type contracts: `ProjectsPage`, `ProjectsAction`.

## `src/store/projects/slice.ts`

### `constructor` · L26 · inside `ProjectsActions`

- **Kind:** constructor.
- **Inputs:** `set: StoreSetter<WorkspaceStore>; get: () => WorkspaceStore`.
- **What it does:** Initializes an instance of `ProjectsActions`. State/effect operations (including registered callbacks): `this.#set updated`, `this.#get updated`.
- **Returns:** `ProjectsActions`.

### `#identityNow` · L31 · inside `ProjectsActions`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Checks/branches: `identity`. Invokes: `this.#get`. State/effect operations (including registered callbacks): `this.#get`.
- **Returns:** `{ userId: string; generation: number; } | null` · Source outcomes: `identity ? { userId: identity, generation: identityGeneration } : null`.

### `#current` · L36 · inside `ProjectsActions`

- **Kind:** function.
- **Inputs:** `generation: number`.
- **What it does:** Invokes: `this.#get`. State/effect operations (including registered callbacks): `this.#get`.
- **Returns:** `boolean` · Source outcomes: `this.#get().identityGeneration === generation`.

### `loadProjects` · L40 · inside `ProjectsActions`

- **Kind:** function.
- **Inputs:** `options: { cursor?: string; reset?: boolean } = {}`.
- **What it does:** Checks/branches: `!identity`, `previous?.status === "loading" && !options.reset`, `!this.#current(identity.generation) || controller.signal.aborted`, `options.reset || !options.cursor`, `this.#requests.get(scope) === controller`. Invokes: `this.#identityNow`, `projectScope`, `this.#get`, `this.#requests.set`, `this.#set`, `listProjects`, `this.#current`, `page.items.filter`, `this.#requests.get`, `this.#requests.delete`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#get`, `this.#requests.set`, `this.#set`, `this.#current`, `this.#requests.get`, `this.#requests.delete`. Nested callback work: `projectsReducer`, `(previous?.items ?? []).some`, `v2ErrorMessage`.
- **Returns:** `Promise<void>` · Source outcomes: `void`.

### `refreshProjects` · L70 · inside `ProjectsActions`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `this.loadProjects`. State/effect operations (including registered callbacks): `this.loadProjects`.
- **Returns:** `Promise<void>` · Source outcomes: `this.loadProjects({ reset: true })`.

### `loadProjectDetail` · L72 · inside `ProjectsActions`

- **Kind:** function.
- **Inputs:** `projectId: string`.
- **What it does:** Checks/branches: `!identity`, `!this.#current(identity.generation) || controller.signal.aborted`, `throws new Error(v2ErrorMessage(error))`, `this.#requests.get(key) === controller`. Invokes: `this.#identityNow`, `projectScope`, `this.#requests.set`, `getProject`, `this.#current`, `this.#set`, `v2ErrorMessage`, `this.#requests.get`, `this.#requests.delete`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#requests.set`, `this.#current`, `this.#set`, `this.#requests.get`, `this.#requests.delete`. Nested callback work: `projectsReducer`, `projectScope`.
- **Returns:** `Promise<Project | null>` · Source outcomes: `null`; `project`.

### `createProject` · L94 · inside `ProjectsActions`

- **Kind:** function.
- **Inputs:** `input: ProjectCreateRequest`.
- **What it does:** Checks/branches: `!identity`, `!name`, `!this.#current(identity.generation)`, `isV2ApiError(error) && (error.code === "onboarding_required" || error.code === "unauthenti…`, `throws error`, `throws new Error(v2ErrorMessage(error))`. Invokes: `this.#identityNow`, `input.name.trim().slice`, `input.name.trim`, `createProject`, `this.#current`, `this.#set`, `isV2ApiError`, `v2ErrorMessage`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#current`, `this.#set`. Nested callback work: `projectScope`, `projectsReducer`.
- **Returns:** `Promise<Project | null>` · Source outcomes: `null`; `project`.

### `renameProject` · L113 · inside `ProjectsActions`

- **Kind:** function.
- **Inputs:** `projectId: string; name: string`.
- **What it does:** Checks/branches: `!identity`, `!trimmed`, `!this.#current(identity.generation)`. Invokes: `this.#identityNow`, `name.trim().slice`, `name.trim`, `updateProject`, `this.#current`, `this.#set`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#current`, `this.#set`. Nested callback work: `projectScope`, `projectsReducer`.
- **Returns:** `Promise<Project | null>` · Source outcomes: `null`; `project`.

### `updateProjectDescription` · L127 · inside `ProjectsActions`

- **Kind:** function.
- **Inputs:** `projectId: string; description: string | null`.
- **What it does:** Checks/branches: `!identity`, `!this.#current(identity.generation)`. Invokes: `this.#identityNow`, `updateProject`, `this.#current`, `this.#set`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#current`, `this.#set`. Nested callback work: `projectScope`, `projectsReducer`.
- **Returns:** `Promise<Project | null>` · Source outcomes: `null`; `project`.

### `deleteProject` · L139 · inside `ProjectsActions`

- **Kind:** function.
- **Inputs:** `projectId: string`.
- **What it does:** Checks/branches: `!identity`, `!this.#current(identity.generation)`. Invokes: `this.#identityNow`, `deleteProject`, `this.#current`, `this.#get().internal_removeProjectNotes`, `this.#get`, `this.#set`. State/effect operations (including registered callbacks): `this.#identityNow`, `this.#current`, `this.#get().internal_removeProjectNotes`, `this.#get`, `this.#set`. Nested callback work: `projectsReducer`, `projectScope`, `removeProjectMaps`.
- **Returns:** `Promise<boolean>` · Source outcomes: `false`; `true`.

### `internal_cancelProjectRequests` · L152 · inside `ProjectsActions`

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `this.#requests.values`, `controller.abort`, `this.#requests.clear`. State/effect operations (including registered callbacks): `this.#requests.values`, `controller.abort`, `this.#requests.clear`.
- **Returns:** `void`.

### `internal_dispatchProjects` · L157 · inside `ProjectsActions`

- **Kind:** function.
- **Inputs:** `action: Parameters<typeof projectsReducer>[1]`.
- **What it does:** Invokes: `this.#set`. State/effect operations (including registered callbacks): `this.#set`. Nested callback work: `projectsReducer`.
- **Returns:** `void` · Source outcomes: `this.#set((state) => ({ projectsByUser: projectsReducer(state.projectsByUser, action) }))`.

Type contracts: `ProjectsState`, `ProjectsAction`.

## `src/store/types.ts`

Type contracts: `StoreSetter`.

No named callable in this file; inspect its type, constant or re-export declarations as applicable.

## `src/store/workspace-store.ts`

### `createWorkspaceStore` · L31

- **Kind:** function.
- **Inputs:** `none`.
- **What it does:** Invokes: `createStore<WorkspaceStore>()`, `createStore`. Nested callback work: `flattenActions`, `identityActions`.
- **Returns:** `StoreApi<WorkspaceStore>` · Source outcomes: `store`.

### `identityActions` · L32 · inside `createWorkspaceStore`

- **Kind:** function.
- **Inputs:** `set: StoreSetter<WorkspaceStore>; get: () => WorkspaceStore`.
- **What it does:** Nested callback work: `get`, `get().internal_cancelProjectRequests`, `get().internal_cancelDocumentRequests`, `get().internal_cancelConversations`, `get().internal_cancelNotes`, `set`, `readLocalDrafts`, `get().setIdentity`.
- **Returns:** `{ setIdentity: (identity: string | null) => void; setApplicationUser: (user: ApplicationUser | null) => void; resetWorkspaceForIdentity: (identity: string | null) => void; }` · Source outcomes: `{ setIdentity: (identity: string | null) => { const current = get().identity; if (current === identity) return; // Synchronous isolatio…`.

### `setIdentity` · L33 · inside `identityActions`

- **Kind:** function.
- **Inputs:** `identity: string | null`.
- **What it does:** Checks/branches: `current === identity`, `identity`. Invokes: `get`, `get().internal_cancelProjectRequests`, `get().internal_cancelDocumentRequests`, `get().internal_cancelConversations`, `get().internal_cancelNotes`, `set`, `readLocalDrafts`.
- **Returns:** `void` · Source outcomes: `void`.

### `setApplicationUser` · L54 · inside `identityActions`

- **Kind:** function.
- **Inputs:** `user: ApplicationUser | null`.
- **What it does:** Invokes: `set`.
- **Returns:** `void` · Source outcomes: `set({ applicationUser: user })`.

### `resetWorkspaceForIdentity` · L55 · inside `identityActions`

- **Kind:** function.
- **Inputs:** `identity: string | null`.
- **What it does:** Invokes: `get().setIdentity`, `get`.
- **Returns:** `void` · Source outcomes: `get().setIdentity(identity)`.

Type contracts: `IdentityState`, `WorkspaceStore`, `WorkspaceStoreApi`.

## `src/types/newrelic.d.ts`

### `on` · L12

- **Kind:** signature only.
- **Inputs:** `event: string; listener: (...args: unknown[]) => void`.
- **What it does:** Declares a callable contract; no implementation here.
- **Returns:** `void`.

### `once` · L13

- **Kind:** signature only.
- **Inputs:** `event: string; listener: (...args: unknown[]) => void`.
- **What it does:** Declares a callable contract; no implementation here.
- **Returns:** `void`.

### `removeListener` · L14

- **Kind:** signature only.
- **Inputs:** `event: string; listener: (...args: unknown[]) => void`.
- **What it does:** Declares a callable contract; no implementation here.
- **Returns:** `void`.

### `getBrowserTimingHeader` · L27

- **Kind:** signature only.
- **Inputs:** `options?: NewRelicBrowserTimingOptions`.
- **What it does:** Declares a callable contract; no implementation here.
- **Returns:** `string | null`.

Type contracts: `NewRelicAgent`, `NewRelicBrowserTimingOptions`, `NewRelicApi`.

