"use client";

import type { OpenCitation } from "@/components/chat/citations";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ChevronRight, FileText, FileUp, Layers3, Loader2, MessageCircle, MessageSquarePlus, RotateCcw, Sparkles, Square } from "lucide-react";
import type { Message } from "@/lib/api-types";
import Link from "next/link";
import { ChatComposer } from "@/components/chat/chat-composer";
import { ChatMessage } from "@/components/chat/chat-message";
import { useProject } from "@/components/projects/project-provider";
import { conversationScope, editedLabel, projectScope, sourceAvailability, sourceAvailabilityCopy, type SourceAvailability } from "@/lib/projects";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { WorkspaceNotices } from "@/components/workspace-notices";
import { Button } from "@/components/ui/button";

const emptyMessages: Message[] = [];

export function ConversationChat({ readyDocumentCount, onOpenCitation }: { readyDocumentCount: number; onOpenCitation?: OpenCitation }) {
  const { state: { project, conversationId }, actions } = useProject();
  const identity = useWorkspace((state) => state.identity);
  const documentsPage = useWorkspace((state) => identity ? state.documentsByScope[projectScope(identity, project.id)] : undefined);
  const isUploading = useWorkspace((state) => state.isUploading && state.uploadingProjectId === project.id);
  const loadDocuments = useWorkspace((state) => state.loadDocuments);
  const source = sourceAvailability(documentsPage, readyDocumentCount, isUploading);
  const retrySources = () => { void loadDocuments(project.id, { reset: true }); };
  const activeId = conversationId ?? "";
  const messages = useWorkspace((state) => (identity && activeId ? state.messagesByScope[conversationScope(identity, project.id, activeId)]?.items ?? emptyMessages : emptyMessages));
  const nextCursor = useWorkspace((state) => (identity && activeId ? state.messagesByScope[conversationScope(identity, project.id, activeId)]?.nextCursor ?? null : null));
  const messagesStatus = useWorkspace((state) => (identity && activeId ? state.messagesByScope[conversationScope(identity, project.id, activeId)]?.status ?? "idle" : "idle"));
  const messagesError = useWorkspace((state) => (identity && activeId ? state.messagesByScope[conversationScope(identity, project.id, activeId)]?.error ?? null : null));
  const pending = useWorkspace((state) => (identity && activeId ? state.pendingByScope[conversationScope(identity, project.id, activeId)] ?? false : false));
  const error = useWorkspace((state) => (identity && activeId ? state.errorsByScope[conversationScope(identity, project.id, activeId)] : undefined));
  const latestTurn = messages.findLast((message) => message.role === "user");
  const deadline = latestTurn?.generationStatus === "pending" || latestTurn?.generationStatus === "generating" ? latestTurn.generationExpiresAt : null;
  const [expiredDeadline, setExpiredDeadline] = useState<string | null>(null);
  const [olderError, setOlderError] = useState<string | null>(null);
  const [olderBusy, setOlderBusy] = useState(false);
  useEffect(() => {
    if (!deadline) return;
    const expiresAt = Date.parse(deadline);
    if (!Number.isFinite(expiresAt)) return;
    function checkExpiry() {
      const remaining = expiresAt - Date.now();
      if (remaining > 0) timer = setTimeout(checkExpiry, Math.min(remaining, 2_147_483_647));
      else setExpiredDeadline(deadline);
    }
    let timer = setTimeout(checkExpiry, 0);
    return () => clearTimeout(timer);
  }, [deadline]);
  const stopped = latestTurn?.generationStatus === "cancelled";
  const turnError = error && latestTurn?.generationStatus !== "completed" && (error.messageId === latestTurn?.id || (error.clientRequestId && error.clientRequestId === latestTurn?.clientRequestId)) ? error : undefined;
  const expired = Boolean(deadline && deadline === expiredDeadline);
  const retryable = stopped || latestTurn?.generationStatus === "failed" || Boolean(latestTurn?.id.startsWith("optimistic:")) || expired;
  const retryMessage = useWorkspace((state) => state.retryMessage);
  const cancelTurn = useWorkspace((state) => state.cancelTurn);
  const loadMessages = useWorkspace((state) => state.loadMessages);
  const loadOlderMessages = useWorkspace((state) => state.loadOlderMessages);
  const scrollRef = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const anchorRef = useRef<number | null>(null);

  useEffect(() => {
    if (identity && activeId) void loadMessages(project.id, activeId);
  }, [identity, activeId, project.id, loadMessages]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    // Preserve scroll when prepending history: restore distance from top.
    if (anchorRef.current !== null) {
      container.scrollTop = container.scrollHeight - anchorRef.current;
      anchorRef.current = null;
      return;
    }
    if (following.current || messages.at(-1)?.role === "user") {
      container.scrollTo({ top: container.scrollHeight, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
  }, [messages, pending]);

  async function loadOlder() {
    const container = scrollRef.current;
    if (container) anchorRef.current = container.scrollHeight - container.scrollTop;
    setOlderError(null);
    setOlderBusy(true);
    try { await loadOlderMessages(project.id, activeId); }
    catch (cause) {
      anchorRef.current = null;
      setOlderError(cause instanceof Error ? cause.message : "Earlier messages could not be loaded.");
    } finally { setOlderBusy(false); }
  }

  if (!activeId) return <ProjectHome readyDocumentCount={readyDocumentCount} source={source} onReloadSources={retrySources} />;

  return (
    <>
      <div
        ref={scrollRef}
        onScroll={(event) => { const element = event.currentTarget; following.current = element.scrollHeight - element.scrollTop - element.clientHeight < 100; }}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 py-6 sm:px-8 sm:py-8"
      >
        <div className="mx-auto w-full max-w-[760px]"><WorkspaceNotices /></div>
        {nextCursor ? (
          <div className="mx-auto mb-4 w-full max-w-[760px] text-center">
            <Button variant="outline" size="sm" disabled={olderBusy} onClick={() => void loadOlder()}>{olderBusy ? "Loading earlier messages…" : "Load earlier messages"}</Button>
            {olderError ? (
              <div role="alert" className="mt-3 rounded-xl border border-destructive/20 bg-card p-4 text-left">
                <p className="text-sm font-medium">Earlier messages could not be loaded</p>
                <p className="mt-1.5 text-xs leading-6 text-muted-foreground">{olderError}</p>
                <Button variant="outline" size="sm" className="mt-3" disabled={olderBusy} onClick={() => void loadOlder()}><RotateCcw className="size-3.5" />Retry earlier messages</Button>
              </div>
            ) : null}
          </div>
        ) : null}
        {!messages.length && messagesStatus === "error" ? (
          <div role="alert" className="mx-auto w-full max-w-[760px] rounded-xl border border-destructive/20 bg-card p-4">
            <p className="text-sm font-medium">Conversation could not be loaded</p>
            <p className="mt-1.5 text-xs leading-6 text-muted-foreground">{messagesError}</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => void loadMessages(project.id, activeId)}><RotateCcw className="size-3.5" />Retry</Button>
          </div>
        ) : !messages.length && messagesStatus !== "ready" ? (
          <div role="status" className="mx-auto flex w-full max-w-[760px] items-center gap-3 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />Loading conversation…</div>
        ) : !messages.length ? (
          <EmptyChat readyDocumentCount={readyDocumentCount} source={source} onReloadSources={retrySources} onAddSources={() => actions.openPanel({ kind: "upload" })} />
        ) : (
          <>
            {messagesStatus === "error" ? (
              <div role="alert" className="mx-auto mb-4 w-full max-w-[760px] rounded-xl border border-destructive/20 bg-card p-4">
                <p className="text-sm font-medium">Conversation could not be refreshed</p>
                <p className="mt-1.5 text-xs leading-6 text-muted-foreground">{messagesError} Showing the messages already loaded.</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={() => void loadMessages(project.id, activeId)}><RotateCcw className="size-3.5" />Retry</Button>
              </div>
            ) : null}
            <div role="log" aria-label="Conversation" aria-live="polite" aria-relevant="additions" className="mx-auto flex w-full max-w-[760px] flex-col gap-8 pt-3 pb-4">
              {messages.map((message) => <ChatMessage key={message.id} message={message} projectId={project.id} onOpenCitation={onOpenCitation} isSending={message === latestTurn && pending && (message.generationStatus === "pending" || message.generationStatus === "generating")} interrupted={message === latestTurn && Boolean(turnError || expired)} />)}
            </div>
          </>
        )}
        {pending ? (
          <div role="status" className="mx-auto mt-5 mb-4 flex w-full max-w-[760px] items-center gap-3 text-xs text-muted-foreground">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border bg-card"><Sparkles className="size-3.5" /></span>
            <Loader2 className="size-3.5 animate-spin" />Reading your sources…
            <Button variant="outline" size="sm" className="ml-auto" onClick={() => void cancelTurn(project.id, activeId)}><Square className="size-3" />Cancel</Button>
          </div>
        ) : null}
        {(turnError || retryable) && !pending ? (
          <div role="alert" className="mx-auto mt-5 w-full max-w-[760px] rounded-xl border border-destructive/20 bg-card p-4">
            <p className="text-sm font-medium">{stopped ? "Response stopped." : "We couldn't finish that answer."}</p>
            <p className="mt-1.5 text-xs leading-6 text-muted-foreground">{stopped ? "Try the same question again as a new turn." : turnError?.message ?? "You can retry the latest question without creating a duplicate."}</p>
            <div className="mt-3 flex gap-2">
              {retryable ? <Button variant="outline" size="sm" disabled={!readyDocumentCount} onClick={() => void retryMessage(project.id, activeId)}><RotateCcw className="size-3.5" />Retry question</Button> : <Button variant="outline" size="sm" onClick={() => void loadMessages(project.id, activeId)}><RotateCcw className="size-3.5" />Check status</Button>}
            </div>
          </div>
        ) : null}
      </div>
      {(source === "error" || source === "partial" || (source === "ready" && documentsPage?.status === "error")) && (messages.length > 0 || messagesStatus !== "ready" || source === "ready") ? (
        <div className="mx-auto w-full max-w-[760px] px-4 pt-2 sm:px-8"><SourceNotice source={source === "ready" ? "error" : source} onReload={retrySources} /></div>
      ) : null}
      <ChatComposer projectId={project.id} conversationId={activeId} readyDocumentCount={readyDocumentCount} source={source} onAddSources={() => actions.openPanel({ kind: "upload" })} />
    </>
  );
}

function SourceNotice({ source, onReload }: { source: SourceAvailability; onReload: () => void }) {
  return <div className="mt-3 text-sm leading-6 text-muted-foreground">
    <p role="status">{sourceAvailabilityCopy[source]}</p>
    {source === "error" || source === "partial" ? <Button variant="outline" size="sm" className="mt-3" onClick={onReload}><RotateCcw />{source === "error" ? "Retry loading sources" : "Check all sources"}</Button> : null}
  </div>;
}

function EmptyChat({ readyDocumentCount, source, onReloadSources, onAddSources }: { readyDocumentCount: number; source: SourceAvailability; onReloadSources: () => void; onAddSources: () => void }) {
  const { state: { project, conversationId } } = useProject();
  const sendMessage = useWorkspace((state) => state.sendMessage);
  const hasSources = readyDocumentCount > 0;
  function start(prompt: string) {
    if (!conversationId) return;
    void sendMessage(project.id, conversationId, prompt);
  }
  return (
    <section aria-label="Start a conversation" className="mx-auto flex w-full max-w-[640px] flex-1 flex-col justify-center py-6 sm:py-12">
      <div>
        <h2 className="font-serif text-4xl leading-tight tracking-tight text-balance sm:text-5xl">What would you like to know?</h2>
        <SourceNotice source={source} onReload={onReloadSources} />
        {source === "empty" || source === "failed" ? <Button onClick={onAddSources} className="mt-6 h-11 gap-2 px-4"><FileUp className="size-4" />{source === "empty" ? "Add your first PDF" : "Add another PDF"}</Button> : null}
        {hasSources ? <p className="mt-2 text-sm text-ready">A conversation grounded in {readyDocumentCount} {readyDocumentCount === 1 ? "ready source" : "ready sources"}.</p> : null}
      </div>
      <div className="mt-8 divide-y border-y">
        <button disabled={!hasSources || !conversationId} onClick={() => void start("Summarize the main ideas and key findings across the sources in this project. Include supporting citations.")} className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-2 py-5 text-left transition-colors enabled:hover:bg-card disabled:cursor-default disabled:text-muted-foreground"><FileText className="size-5" /><span><span className="block font-medium">Summarize all sources</span><span className="mt-1 block text-sm leading-5 text-muted-foreground">Get a high-level overview of everything you’ve uploaded.</span></span><ChevronRight className="size-4 text-muted-foreground" /></button>
        <button disabled={!hasSources || !conversationId} onClick={() => void start("Identify the key themes and recurring ideas across the sources in this project. Explain connections and include supporting citations.")} className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-2 py-5 text-left transition-colors enabled:hover:bg-card disabled:cursor-default disabled:text-muted-foreground"><Layers3 className="size-5" /><span><span className="block font-medium">Extract key themes</span><span className="mt-1 block text-sm leading-5 text-muted-foreground">Identify recurring patterns and topics across documents.</span></span><ChevronRight className="size-4 text-muted-foreground" /></button>
      </div>
      {!conversationId ? <p className="mt-4 text-center text-xs text-muted-foreground">Create a conversation from the sidebar to start asking questions.</p> : null}
    </section>
  );
}

function ProjectHome({ readyDocumentCount, source, onReloadSources }: { readyDocumentCount: number; source: SourceAvailability; onReloadSources: () => void }) {
  const { state: { project }, actions } = useProject();
  const identity = useWorkspace((state) => state.identity);
  const conversationsPage = useWorkspace((state) => (identity ? state.conversationsByScope[projectScope(identity, project.id)] : undefined));
  const conversations = conversationsPage?.items ?? [];
  const documentsPage = useWorkspace((state) => (identity ? state.documentsByScope[projectScope(identity, project.id)] : undefined));
  const documentsCount = documentsPage?.items.length ?? 0;
  const canAsk = readyDocumentCount > 0;
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-5 py-10 sm:px-10 sm:py-16">
      <div className="mx-auto w-full max-w-[840px]">
        <WorkspaceNotices />
        <section aria-label="Project overview">
          <h2 className="font-serif text-4xl tracking-tight wrap-anywhere sm:text-5xl">{project.name}</h2>
          {project.description ? <p className="mt-4 max-w-[65ch] leading-7 wrap-anywhere whitespace-pre-line text-muted-foreground">{project.description}</p> : null}
          {source === "ready" ? (
            <p className="mt-4 flex items-center gap-2 text-sm text-ready">
              <CheckCircle2 className="size-4" />
              {readyDocumentCount} of {documentsCount}{documentsPage?.nextCursor ? "+" : ""} {documentsCount === 1 && !documentsPage?.nextCursor ? "source" : "sources"} ready
            </p>
          ) : null}
          {source !== "ready" || documentsPage?.status === "error" ? <SourceNotice source={documentsPage?.status === "error" ? "error" : source} onReload={onReloadSources} /> : null}
          <div className="mt-6 flex flex-wrap gap-2">
            <Button variant={canAsk ? "default" : "outline"} className="h-11 gap-2 px-4" onClick={() => actions.openPanel({ kind: "conversation-create" })}>
              <MessageSquarePlus />New conversation
            </Button>
            <Button variant={canAsk ? "outline" : "default"} className="h-11 gap-2 px-4" onClick={() => actions.openPanel({ kind: "upload" })}>
              <FileUp />Add PDF
            </Button>
          </div>
        </section>
        <section className="mt-12 sm:mt-16" aria-label="Project conversations">
          <h3 className="flex items-baseline gap-3 border-b pb-4 font-serif text-2xl tracking-tight">
            Conversations
            {conversations.length || conversationsPage?.status === "ready" ? (
              <span className="font-sans text-sm tracking-normal text-muted-foreground tabular-nums">{conversations.length}{conversationsPage?.nextCursor ? "+" : ""}</span>
            ) : null}
          </h3>
          {conversations.length ? (
            <ul className="divide-y border-b">
              {conversations.map((conversation) => (
                <li key={conversation.id}>
                  <Link href={`/projects/${encodeURIComponent(project.id)}/conversations/${encodeURIComponent(conversation.id)}`} className="flex items-center gap-4 px-2 py-5 transition-colors hover:bg-card">
                    <MessageCircle className="size-5 shrink-0 text-reference" />
                    <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-5">
                      <span className="line-clamp-2 font-medium wrap-anywhere">{conversation.title ?? "Untitled conversation"}</span>
                      <time dateTime={conversation.updatedAt} className="shrink-0 text-xs text-muted-foreground">{editedLabel(conversation.updatedAt)}</time>
                    </span>
                    <span className="sr-only">Open conversation</span>
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : conversationsPage?.status === "ready" ? (
            <p className="py-6 text-sm leading-6 text-muted-foreground">Create a conversation to start asking questions about your ready sources.</p>
          ) : null}
          {conversationsPage?.status === "error" ? (
            <p className="py-6 text-sm text-destructive" role="alert">{conversationsPage.error} Open project navigation to retry.</p>
          ) : !conversations.length && conversationsPage?.status !== "ready" ? (
            <p role="status" className="py-6 text-sm text-muted-foreground">Loading conversations…</p>
          ) : null}
        </section>
      </div>
    </div>
  );
}
