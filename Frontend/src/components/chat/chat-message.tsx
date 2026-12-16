"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Bookmark, BookmarkCheck, Copy, Sparkles } from "lucide-react";
import { toast } from "sonner";
import type { Message } from "@/lib/api-types";
import { isAbortError, v2ErrorMessage } from "@/services/v2http";
import { Citations, type OpenCitation } from "@/components/chat/citations";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const Markdown = dynamic(() => import("@/components/chat/markdown"), { loading: () => <Skeleton className="h-20 w-full" /> });

export function ChatMessage({ message, projectId, onOpenCitation, isSending = false, interrupted = false }: { message: Message; projectId: string; onOpenCitation?: OpenCitation; isSending?: boolean; interrupted?: boolean }) {
  if (message.role === "user") {
    const failed = message.generationStatus === "failed" || message.generationStatus === "cancelled";
    return (
      <article aria-label="Your question" className="message-item flex justify-end">
        <div className="max-w-[92%] rounded-2xl rounded-tr-sm bg-secondary px-5 py-3.5 text-base leading-7 wrap-anywhere whitespace-pre-wrap sm:max-w-[78%]">
          {message.content}
          {isSending ? (
            <p className="mt-2 text-xs text-muted-foreground">Sending…</p>
          ) : null}
          {!isSending && (failed || interrupted) ? (
            <p className="mt-2 text-xs font-medium text-destructive">{message.generationStatus === "cancelled" ? "Stopped" : "Not answered yet"}</p>
          ) : null}
        </div>
      </article>
    );
  }
  if (message.role === "system") {
    return <article aria-label="System note" className="message-item text-xs text-muted-foreground">{message.content}</article>;
  }
  return <AssistantMessage message={message} projectId={projectId} onOpenCitation={onOpenCitation} />;
}

function AssistantMessage({ message, projectId, onOpenCitation }: { message: Message; projectId: string; onOpenCitation?: OpenCitation }) {
  const saved = useWorkspace((state) => state.notes.find((note) => note.projectId === projectId && note.sourceMessageId === message.id));
  const notesReady = useWorkspace((state) => state.notesStatus === "ready");
  const bookmarkAnswer = useWorkspace((state) => state.bookmarkAnswer);
  const removeNote = useWorkspace((state) => state.removeNote);
  const [busy, setBusy] = useState(false);
  async function toggleBookmark() {
    setBusy(true);
    try {
      if (saved) await removeNote(saved);
      else await bookmarkAnswer(projectId, message);
      toast.success(saved ? "Answer removed from notes." : "Answer saved to notes.");
    } catch (error) { if (!isAbortError(error)) toast.error(v2ErrorMessage(error)); }
    finally { setBusy(false); }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(message.content); toast.success("Answer copied."); }
    catch { toast.error("Copy is unavailable. Select the answer text to copy it."); }
  }
  return (
    <article aria-label="DocuMind response" className="message-item">
      <div className="min-w-0 flex-1">
        <p className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold"><Sparkles className="size-4 text-reference" />DocuMind<span className="text-xs font-normal text-muted-foreground">Grounded in your sources</span></p>
        <Markdown text={message.content} />
        {message.citations?.length ? <div className="mt-4"><Citations citations={message.citations} projectId={projectId} onOpenCitation={onOpenCitation} /></div> : null}
        <div className="mt-2 -ml-2 flex items-center gap-1">
          <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon-sm" onClick={() => void copy()} aria-label="Copy answer" className="size-11 text-muted-foreground"><Copy className="size-3.5" /></Button></TooltipTrigger><TooltipContent>Copy answer</TooltipContent></Tooltip>
          <Button
            variant="ghost" size="sm"
            disabled={!notesReady || busy} aria-pressed={Boolean(saved)} onClick={() => void toggleBookmark()}
            className="h-11 gap-2 text-xs text-muted-foreground aria-pressed:text-pencil"
          >
            {saved ? <BookmarkCheck className="size-3.5" /> : <Bookmark className="size-3.5" />}{saved ? "Saved to notes" : "Save to notes"}
          </Button>
        </div>
      </div>
    </article>
  );
}
