"use client";

import { useId, useState, type FormEvent } from "react";
import { ArrowUp, Plus, Square } from "lucide-react";
import { conversationScope, sourceAvailabilityCopy, type SourceAvailability } from "@/lib/projects";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function ChatComposer({ projectId, conversationId, readyDocumentCount, source, onAddSources }: {
  projectId: string;
  conversationId: string;
  readyDocumentCount: number;
  source: SourceAvailability;
  onAddSources: () => void;
}) {
  const identity = useWorkspace((state) => state.identity);
  const draftKey = identity ? conversationScope(identity, projectId, conversationId) : "";
  const savedDraft = useWorkspace((state) => (draftKey ? state.drafts[draftKey] : undefined));
  const setDraft = useWorkspace((state) => state.setDraft);
  const clearDraft = useWorkspace((state) => state.clearDraft);
  const pending = useWorkspace((state) => {
    const id = state.identity;
    return id ? state.pendingByScope[conversationScope(id, projectId, conversationId)] ?? false : false;
  });
  const sendMessage = useWorkspace((state) => state.sendMessage);
  const stopMessage = useWorkspace((state) => state.stopMessage);
  const [input, setInput] = useState("");
  const [prevDraftKey, setPrevDraftKey] = useState(draftKey);
  const inputId = useId();
  const sourceStatusId = useId();

  // Adjust draft when switching conversations (render-phase, not an effect).
  if (draftKey !== prevDraftKey) {
    setPrevDraftKey(draftKey);
    setInput(savedDraft ?? "");
  }

  const hasSources = readyDocumentCount > 0;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!input.trim() || pending || !hasSources) return;
    const query = input.trim();
    setInput("");
    if (draftKey) clearDraft(draftKey);
    void sendMessage(projectId, conversationId, query);
  }

  function change(value: string) {
    setInput(value);
    if (draftKey) setDraft(draftKey, value);
  }

  return (
    <div className="shrink-0 px-4 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] sm:px-8 sm:pb-5">
      <form onSubmit={submit} aria-label="Ask about project sources" className="mx-auto max-w-[760px] rounded-2xl border border-input/55 bg-card shadow-xs focus-within:border-reference focus-within:ring-2 focus-within:ring-reference/30">
        <label htmlFor={inputId} className="sr-only">Ask a question</label>
        <Textarea
          id={inputId} value={input} onChange={(event) => change(event.target.value)}
          onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }}
          disabled={!hasSources} aria-describedby={sourceStatusId} maxLength={8000} rows={1}
          placeholder={hasSources ? "Ask a question about your sources..." : undefined}
          className="max-h-[min(10rem,26dvh)] min-h-14 resize-none rounded-2xl border-0 bg-transparent! px-4 pt-4 pb-2 text-base shadow-none focus-visible:ring-0 md:text-base disabled:opacity-70 sm:px-5"
        />
        <div className="flex items-center justify-between gap-3 px-2 pt-1 pb-2 sm:pr-3">
          <div className="flex items-center gap-2">
            <Tooltip><TooltipTrigger asChild><Button type="button" variant="ghost" size="icon-sm" aria-label="Add sources to project" onClick={onAddSources} className="size-11 rounded-xl text-reference"><Plus /></Button></TooltipTrigger><TooltipContent>Add PDF sources</TooltipContent></Tooltip>
            <span id={sourceStatusId} className="text-xs text-muted-foreground">{hasSources ? readyDocumentCount + (readyDocumentCount === 1 ? " ready source" : " ready sources") : sourceAvailabilityCopy[source]}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-muted-foreground lg:inline">Shift + Enter for a new line</span>
            {pending ? (
              <Button type="button" variant="secondary" size="icon" aria-label="Stop response" onClick={() => stopMessage(projectId, conversationId)} className="size-11 rounded-xl"><Square className="size-3.5 fill-current" /></Button>
            ) : (
              <Button type="submit" size="icon" disabled={!input.trim() || !hasSources} aria-label="Send question" className="size-11 rounded-xl"><ArrowUp className="size-4" /></Button>
            )}
          </div>
        </div>
      </form>
      <p className="mt-2 text-center text-xs text-muted-foreground">DocuMind can make mistakes. Verify important info.</p>
    </div>
  );
}
