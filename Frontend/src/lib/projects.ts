import type {
  Citation, Conversation, Document, Message, Note, Project,
} from "@/lib/api-types";

export const UUID_PATTERN = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

// ---- Scopes & routes (cache keys are always scoped by internal user) ----

export function projectScope(userId: string, projectId: string): string {
  return `${userId}:${projectId}`;
}

export function conversationScope(userId: string, projectId: string, conversationId: string): string {
  return `${userId}:${projectId}:${conversationId}`;
}

export function projectHref(projectId: string): string {
  return `/projects/${encodeURIComponent(projectId)}`;
}

export function conversationHref(projectId: string, conversationId: string): string {
  return `${projectHref(projectId)}/conversations/${encodeURIComponent(conversationId)}`;
}

/** Internal destination carried through sign-in, or null when unsafe or absent. */
export function safeNextPath(value: string | string[] | null | undefined): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || raw.length > 2048) return null;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return null;
  if (/[\u0000-\u001f\u007f\\]/.test(raw)) return null;
  const pathname = raw.split(/[?#]/)[0];
  if (pathname === "/sign-in" || pathname === "/onboarding") {
    // A proxy redirect can wrap the real destination inside these routes.
    const inner = new URLSearchParams(raw.slice(pathname.length).split("?")[1]?.split("#")[0] ?? "").get("next");
    return inner && inner !== raw ? safeNextPath(inner) : null;
  }
  if (pathname.startsWith("/api/")) return null;
  return raw;
}

// ---- Display helpers (NoteMind wireframe: monochrome, Chalk tokens) ----

export function noteTitle(text: string): string {
  return text.replace(/[#*_>`]/g, "").trim().split(/\r?\n/)[0].slice(0, 72) || "Saved answer";
}

export function editedLabel(timestamp: string): string {
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(timestamp)) / 60_000));
  if (minutes < 1) return "Edited just now";
  if (minutes < 60) return `Edited ${minutes}m ago`;
  if (minutes < 1440) return `Edited ${Math.floor(minutes / 60)}h ago`;
  if (minutes < 2880) return "Edited yesterday";
  return `Edited ${new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(timestamp))}`;
}

export function formatFileSize(bytes: number | null | undefined): string {
  if (bytes == null) return "—";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function documentStatusLabel(status: Document["status"]): string {
  switch (status) {
    case "Completed": return "Ready";
    case "Processing": return "Processing";
    case "Failed": return "Failed";
    default: return "Pending";
  }
}

export const sourceAvailabilityCopy = {
  ready: "Ask a question about your sources.",
  loading: "Checking your sources…",
  empty: "Add a PDF to start asking questions.",
  uploading: "Your PDFs are uploading.",
  processing: "Your PDFs are processing. You can ask a question when one is ready.",
  failed: "No PDF is ready. Open Sources to retry processing, or add another PDF.",
  error: "Your sources could not be loaded.",
  partial: "More sources may be available. Check all sources to see if one is ready.",
} as const;

export type SourceAvailability = keyof typeof sourceAvailabilityCopy;

export function sourceAvailability(
  page: { status: "idle" | "loading" | "ready" | "error"; nextCursor: string | null; items: readonly { status: Document["status"] }[] } | undefined,
  readyCount: number,
  uploading = false,
): SourceAvailability {
  if (readyCount > 0) return "ready";
  if (page?.status === "error") return "error";
  if (uploading) return "uploading";
  if (page?.items.some(({ status }) => status === "Pending" || status === "Processing")) return "processing";
  if (!page || page.status !== "ready") return "loading";
  if (page.nextCursor) return "partial";
  if (page.items.some(({ status }) => status === "Failed")) return "failed";
  return "empty";
}

/** Label details that tell same-name PDFs apart in confirmations. */
export function documentUploadDetails(document: Document): string {
  const uploaded = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(document.createdAt));
  return document.fileSize != null ? `${formatFileSize(document.fileSize)}, uploaded ${uploaded}` : `uploaded ${uploaded}`;
}

export function citationLocation(citation: Citation): string {
  return citation.fileName ? `${citation.fileName}, page ${citation.pageNumber ?? "?"}` : `page ${citation.pageNumber ?? "?"}`;
}

/** Account-keyed browser snapshot written before notes moved to PostgreSQL. */
export type LocalNote = Omit<Note, "sourceMessageId" | "revision">;

function citationMarkdown(citations: Citation[] | null | undefined): string {
  const items = citations ?? [];
  if (!items.length) return "";
  return items.map((citation) => `> ${citation.text}\n> — ${citationLocation(citation)}`).join("\n\n");
}

function conversationSection(conversation: Conversation, messages: Message[]): string {
  const sorted = [...messages].toSorted((a, b) => a.position - b.position);
  return [
    `## ${conversation.title || "Conversation"}`,
    sorted.map((message) => `### ${message.role === "user" ? "You" : "DocuMind"}\n\n${message.content}\n\n${citationMarkdown(message.citations)}`).join("\n\n") || "No conversation yet.",
  ].join("\n\n");
}

function notesSection(notes: Note[]) {
  return `## Saved notes\n\n${notes.map((note) => `### ${note.title}\n\n${note.text}\n\n${citationMarkdown(note.citations)}`).join("\n\n") || "No saved notes."}`;
}

export function conversationMarkdown(project: Project, conversation: Conversation, messages: Message[], notes: Note[]): string {
  return [`# ${project.name}`, "Exported from DocuMind", conversationSection(conversation, messages), notesSection(notes)].join("\n\n");
}

export function projectMarkdown(project: Project, documents: Document[], conversations: Conversation[], messagesByConversation: Record<string, Message[]>, notes: Note[]): string {
  const sections = conversations.map((conversation) =>
    conversationSection(conversation, messagesByConversation[conversation.id] ?? []),
  );
  return [
    `# ${project.name}`,
    "Exported from DocuMind",
    project.description ? `${project.description}\n` : "",
    `## Sources\n\n${documents.map((document) => `- ${document.fileName} (${documentStatusLabel(document.status)})`).join("\n") || "No sources added."}`,
    sections.join("\n\n---\n\n") || "## Conversation\n\nNo conversations yet.",
    notesSection(notes),
  ].join("\n\n");
}

export function markdownFilename(title: string, fallback = "project"): string {
  const clean = title.replace(/[^\p{L}\p{N} _-]/gu, "").trim().replace(/\s+/g, "-").slice(0, 80);
  return `${clean || fallback}.md`;
}
