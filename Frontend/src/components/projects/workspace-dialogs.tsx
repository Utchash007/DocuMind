"use client";

import dynamic from "next/dynamic";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, BookOpenText, Check, Copy, Download, FileText, GraduationCap, HelpCircle, RotateCcw, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { documentStatusLabel, documentUploadDetails, markdownFilename, projectMarkdown, conversationHref, conversationMarkdown } from "@/lib/projects";
import type { Message, Note } from "@/lib/api-types";
import { documentFileUrl, listDocuments } from "@/services/projects/documents";
import { fetchAllMessages, getConversation, listConversations } from "@/services/projects/conversations";
import { fetchAllNotes } from "@/services/projects/notes";
import { collectPages, isAbortError, v2ErrorMessage } from "@/services/v2http";
import { Citations } from "@/components/chat/citations";
import { DocumentUploadDialog } from "@/components/documents/source-upload-dialog";
import { CreateConversationDialog, DeleteConversationDialog, DeleteDocumentDialog, DeleteProjectDialog, RenameConversationDialog, RenameProjectDialog } from "@/components/projects/project-dialogs";
import { useProject } from "@/components/projects/project-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { projectScope } from "@/lib/projects";

const Markdown = dynamic(() => import("@/components/chat/markdown"));

export function ProjectDialogs() {
  const { state: { project, panel }, actions } = useProject();
  const router = useRouter();
  if (!panel) return null;
  if (panel.kind === "upload") return <DocumentUploadDialog projectId={project.id} onClose={actions.closePanel} />;
  if (panel.kind === "rename") return <RenameProjectDialog project={project} onClose={actions.closePanel} />;
  if (panel.kind === "delete") return <DeleteProjectDialogWrapper onClose={actions.closePanel} onDeleted={() => router.replace("/")} />;
  if (panel.kind === "conversation-create") return <CreateConversationDialog projectId={project.id} onClose={actions.closePanel} onCreated={(conversationId) => router.push(conversationHref(project.id, conversationId))} />;
  if (panel.kind === "conversation-rename") return <RenameConversationDialogWrapper conversationId={panel.conversationId} onClose={actions.closePanel} />;
  if (panel.kind === "conversation-delete") return <DeleteConversationDialogWrapper conversationId={panel.conversationId} onClose={actions.closePanel} />;
  if (panel.kind === "document") return <DocumentDialog documentId={panel.documentId} />;
  if (panel.kind === "document-delete") return <DeleteDocumentDialogWrapper documentId={panel.documentId} onClose={actions.closePanel} />;
  if (panel.kind === "note") return <NoteDialog key={panel.original?.id ?? "new"} original={panel.original} />;
  if (panel.kind === "guide") return <GuideDialog />;
  if (panel.kind === "export") return <ExportDialog />;
  return null;
}

function RenameConversationDialogWrapper({ conversationId, onClose }: { conversationId: string; onClose: () => void }) {
  const identity = useWorkspace((state) => state.identity);
  const { state: { project } } = useProject();
  const conversation = useWorkspace((state) => (identity ? state.conversationDetailByScope[`${identity}:${project.id}:${conversationId}`] : undefined));
  const conversations = useWorkspace((state) => (identity ? state.conversationsByScope[projectScope(identity, project.id)]?.items.find((item) => item.id === conversationId) : undefined));
  return <RenameConversationDialog projectId={project.id} conversationId={conversationId} initialTitle={conversation?.title ?? conversations?.title ?? ""} onClose={onClose} />;
}

function DeleteConversationDialogWrapper({ conversationId, onClose }: { conversationId: string; onClose: () => void }) {
  const identity = useWorkspace((state) => state.identity);
  const { state: { project } } = useProject();
  const conversation = useWorkspace((state) => (identity ? state.conversationDetailByScope[`${identity}:${project.id}:${conversationId}`] : undefined));
  const conversations = useWorkspace((state) => (identity ? state.conversationsByScope[projectScope(identity, project.id)]?.items.find((item) => item.id === conversationId) : undefined));
  return <DeleteConversationDialog projectId={project.id} conversationId={conversationId} title={conversation?.title ?? conversations?.title ?? null} onClose={onClose} />;
}

function DeleteProjectDialogWrapper({ onClose, onDeleted }: { onClose: () => void; onDeleted: () => void }) {
  const { state: { project } } = useProject();
  const notes = useWorkspace((state) => state.notes);
  const savedNoteCount = notes.filter((note) => note.projectId === project.id).length;
  return <DeleteProjectDialog project={project} onClose={onClose} onDeleted={onDeleted} savedNoteCount={savedNoteCount} />;
}

function DeleteDocumentDialogWrapper({ documentId, onClose }: { documentId: string; onClose: () => void }) {
  const identity = useWorkspace((state) => state.identity);
  const { state: { project } } = useProject();
  const document = useWorkspace((state) => (identity ? state.documentsByScope[projectScope(identity, project.id)]?.items.find((item) => item.id === documentId) : undefined));
  if (!document) return null;
  return <DeleteDocumentDialog projectId={project.id} document={document} onClose={onClose} />;
}

function DocumentDialog({ documentId }: { documentId: string }) {
  const { state: { project }, actions } = useProject();
  const identity = useWorkspace((state) => state.identity);
  const document = useWorkspace((state) => (identity ? state.documentsByScope[projectScope(identity, project.id)]?.items.find((item) => item.id === documentId) : undefined));
  const retryDocumentTask = useWorkspace((state) => state.retryDocumentTask);
  const deleteDocumentTask = useWorkspace((state) => state.deleteDocumentTask);
  const loadDocuments = useWorkspace((state) => state.loadDocuments);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const deleteTriggerRef = useRef<HTMLButtonElement>(null);
  if (!document) return null;
  const fileUrl = documentFileUrl(project.id, document.id);
  const docId = document.id;
  async function retry() {
    setBusy(true);
    try { await retryDocumentTask(project.id, docId); toast.success("Processing restarted."); void loadDocuments(project.id, { reset: true }); }
    catch (error) { toast.error(v2ErrorMessage(error)); }
    finally { setBusy(false); }
  }
  async function remove() {
    setBusy(true);
    try { await deleteDocumentTask(project.id, docId); actions.closePanel(); toast.success("Document deletion started."); }
    catch (error) { toast.error(v2ErrorMessage(error)); }
    finally { setBusy(false); }
  }
  return (
    <Dialog open onOpenChange={(open) => { if (!open) actions.closePanel(); }}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:p-6 sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex min-w-0 items-center gap-2 pr-6 font-serif text-2xl font-normal tracking-tight"><FileText className="size-5 shrink-0 text-reference" /><span className="truncate">{document.fileName}</span></DialogTitle>
          <DialogDescription>{documentStatusLabel(document.status)}{document.chunkCount ? ` · ${document.chunkCount} chunks` : ""}{document.processingError ? ` — ${document.processingError}` : ""}. Original PDF for {project.name}.</DialogDescription>
        </DialogHeader>
        {document.status === "Completed" ? (
          <iframe src={fileUrl} title={`PDF preview of ${document.fileName}`} className="h-[55dvh] w-full rounded-lg border bg-muted" />
        ) : (
          <div className="rounded-xl border border-dashed px-5 py-10 text-center text-sm text-muted-foreground">
            {document.status === "Failed" ? `Processing failed${document.processingError ? `: ${document.processingError}` : ""}.` : "The PDF is not ready to preview yet. Processing continues in the background."}
          </div>
        )}
        {confirmDelete ? (
          <div role="alert" className="space-y-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
            <p className="text-sm text-foreground wrap-anywhere">Delete “{document.fileName}” ({documentUploadDetails(document)})? This permanently removes it from this project and queues cleanup of the stored PDF. It cannot be undone.</p>
            <div className="flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" autoFocus disabled={busy} onClick={() => { setConfirmDelete(false); requestAnimationFrame(() => deleteTriggerRef.current?.focus({ preventScroll: true })); }}>Keep document</Button>
              <Button type="button" variant="destructive" disabled={busy} onClick={() => void remove()}><Trash2 className="size-3.5" />{busy ? "Deleting…" : "Delete document"}</Button>
            </div>
          </div>
        ) : null}
        <DialogFooter className="sm:justify-between">
          <div className="flex gap-2">
            <Button ref={deleteTriggerRef} variant="ghost" disabled={busy} onClick={() => setConfirmDelete(true)} className="text-xs text-destructive"><Trash2 className="size-3.5" />Delete document</Button>
            {document.status === "Failed" ? <Button variant="outline" disabled={busy} onClick={() => void retry()}><RotateCcw />Retry processing</Button> : null}
          </div>
          {document.status === "Completed" ? <Button asChild><a href={fileUrl} target="_blank" rel="noopener noreferrer">Open PDF<ArrowUpRight /></a></Button> : <Button variant="outline" onClick={actions.closePanel}>Close</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NoteDialog({ original }: { original?: Note }) {
  const { state: { project }, actions } = useProject();
  const saveNote = useWorkspace((state) => state.saveNote);
  const removeNote = useWorkspace((state) => state.removeNote);
  const [noteId] = useState(() => original?.id ?? crypto.randomUUID());
  const [title, setTitle] = useState(original?.title ?? "");
  const [text, setText] = useState(original?.text ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const deleteTriggerRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  async function persist(remove = false) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      if (remove && original) await removeNote(original);
      else await saveNote(project.id, noteId, title, text, original);
      actions.closePanel();
      toast.success(remove ? "Note deleted." : "Note saved.");
    } catch (cause) { if (!isAbortError(cause)) setError(v2ErrorMessage(cause)); }
    finally { setBusy(false); }
  }
  return (
    <Dialog open onOpenChange={(open) => { if (!open && !busy) actions.closePanel(); }}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:p-6 sm:max-w-2xl">
        <DialogHeader><DialogTitle className="pr-7 font-serif text-2xl font-normal tracking-tight">{original ? "Your saved note" : "Keep a thought"}</DialogTitle><DialogDescription>{original ? "Make this insight your own. Markdown is supported." : "Capture an idea or connection. Your note is saved with this project across devices."}</DialogDescription></DialogHeader>
        <form onSubmit={(event: FormEvent) => { event.preventDefault(); void persist(); }} className="space-y-4" aria-busy={busy}>
          <fieldset disabled={busy} className="space-y-4">
            <div className="space-y-2"><label htmlFor={`${id}-title`} className="text-xs font-medium">Title</label><Input id={`${id}-title`} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Give your note a title" maxLength={120} required className="h-11" /></div>
            <Tabs defaultValue="write" className="gap-3"><TabsList><TabsTrigger value="write">Write</TabsTrigger><TabsTrigger value="preview">Preview</TabsTrigger></TabsList><TabsContent value="write"><label htmlFor={`${id}-text`} className="sr-only">Note content</label><Textarea id={`${id}-text`} value={text} onChange={(event) => setText(event.target.value)} placeholder="What’s worth remembering?" maxLength={30000} required className="max-h-80 min-h-56 bg-background p-4 leading-7 md:text-base" /></TabsContent><TabsContent value="preview" className="max-h-80 min-h-56 overflow-y-auto rounded-lg border p-4">{text.trim() ? <Markdown text={text} /> : <p className="text-sm text-muted-foreground">Your formatted note will appear here.</p>}</TabsContent></Tabs>
          </fieldset>
          {original?.citations.length ? <Citations citations={original.citations} projectId={project.id} /> : null}
          {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
          {confirmDelete && original ? (
            <div role="alert" className="space-y-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
              <p className="text-sm text-foreground wrap-anywhere">Delete “{original.title}”? This permanently removes this saved note from the project. It cannot be undone.</p>
              <div className="flex flex-wrap justify-end gap-2">
                <Button type="button" variant="outline" autoFocus disabled={busy} onClick={() => { setConfirmDelete(false); requestAnimationFrame(() => deleteTriggerRef.current?.focus({ preventScroll: true })); }}>Keep note</Button>
                <Button type="button" variant="destructive" disabled={busy} onClick={() => void persist(true)}><Trash2 />{busy ? "Deleting…" : "Delete note"}</Button>
              </div>
            </div>
          ) : null}
          <DialogFooter className="sm:justify-between"><div>{original ? <Button ref={deleteTriggerRef} type="button" variant="ghost" className="text-destructive" disabled={busy} onClick={() => setConfirmDelete(true)}><Trash2 />Delete note</Button> : null}</div><div className="flex justify-end gap-2"><Button type="button" variant="outline" disabled={busy} onClick={actions.closePanel}>Cancel</Button><Button type="submit" disabled={busy || !title.trim() || !text.trim()}><Check />Save note</Button></div></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const guideOptions = [
  { id: "summary", icon: BookOpenText, title: "Source overview", text: "The main ideas, in a clear and concise summary.", prompt: "Create a clear overview of this project's sources, organized into key ideas and important findings. Include supporting page citations." },
  { id: "faq", icon: HelpCircle, title: "Frequently asked questions", text: "Questions and answers that get to the heart of it.", prompt: "Create a frequently asked questions guide from the sources in this project. Give useful questions and clear answers, with supporting citations." },
  { id: "study", icon: GraduationCap, title: "Study guide", text: "Core concepts, definitions, and questions to explore.", prompt: "Create a study guide from this project's sources. Include core concepts, important definitions, connections, and practice questions. Cite the source pages for factual explanations." },
];

function GuideDialog() {
  const { state: { project, conversationId }, actions } = useProject();
  const router = useRouter();
  const [selected, setSelected] = useState("summary");
  const sendMessage = useWorkspace((state) => state.sendMessage);
  const createConversationForProject = useWorkspace((state) => state.createConversationForProject);
  const [busy, setBusy] = useState(false);
  async function generate() {
    const guide = guideOptions.find((option) => option.id === selected);
    if (!guide) return;
    setBusy(true);
    try {
      let targetConversationId = conversationId;
      if (!targetConversationId) {
        const created = await createConversationForProject(project.id, guide.title);
        if (!created) return;
        targetConversationId = created.id;
      }
      actions.closePanel();
      router.push(conversationHref(project.id, targetConversationId));
      void sendMessage(project.id, targetConversationId, guide.prompt);
    } catch (error) {
      toast.error(v2ErrorMessage(error));
    } finally { setBusy(false); }
  }
  return (
    <Dialog open onOpenChange={(open) => { if (!open) actions.closePanel(); }}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg sm:p-6">
        <DialogHeader><DialogTitle className="pr-7 font-serif text-2xl font-normal tracking-tight">A fresh perspective on your sources</DialogTitle><DialogDescription>Choose a guide to generate in your conversation. You can save the result as a note.</DialogDescription></DialogHeader>
        <fieldset className="space-y-2"><legend className="sr-only">Guide format</legend>{guideOptions.map(({ id, icon: Icon, title, text }) => <label key={id} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors hover:bg-muted/50 ${selected === id ? "border-reference/50 bg-reference/10" : ""}`}><input type="radio" name="guide-format" value={id} checked={selected === id} onChange={() => setSelected(id)} className="mt-1 accent-reference" /><Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><span><span className="block text-sm font-medium">{title}</span><span className="mt-1 block text-xs leading-5 text-muted-foreground">{text}</span></span></label>)}</fieldset>
        <DialogFooter><Button disabled={busy} onClick={() => void generate()}><Sparkles />{busy ? "Creating…" : "Generate guide"}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ExportDialog() {
  const { state: { project, conversationId }, actions } = useProject();
  const transferring = useWorkspace((state) => state.notesStatus === "loading");
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  const [markdown, setMarkdown] = useState("");
  const [busy, setBusy] = useState(false);

  async function build() {
    setBusy(true);
    const controller = new AbortController();
    request.current = controller;
    const { signal } = controller;
    try {
      if (conversationId) {
        const [conversation, messages, notes] = await Promise.all([
          getConversation(project.id, conversationId, signal), fetchAllMessages(project.id, conversationId, signal), fetchAllNotes(signal, project.id),
        ]);
        setMarkdown(conversationMarkdown(project, conversation, messages, notes));
      } else {
        const [documents, conversations, notes] = await Promise.all([
          collectPages((cursor) => listDocuments(project.id, { cursor: cursor ?? undefined, limit: 100, signal })),
          collectPages((cursor) => listConversations(project.id, { cursor: cursor ?? undefined, limit: 100, signal })),
          fetchAllNotes(signal, project.id),
        ]);
        const messagesByConversation: Record<string, Message[]> = {};
        for (const conversation of conversations) messagesByConversation[conversation.id] = await fetchAllMessages(project.id, conversation.id, signal);
        setMarkdown(projectMarkdown(project, documents, conversations, messagesByConversation, notes));
      }
    } catch (error) {
      if (!signal.aborted) toast.error(v2ErrorMessage(error));
    } finally { setBusy(false); }
  }

  async function copy() {
    try { await navigator.clipboard.writeText(markdown); toast.success("Copied as Markdown."); }
    catch { toast.error("Copy is unavailable. Use Download Markdown instead."); }
  }
  function download() {
    const text = markdown;
    if (!text) return;
    const url = URL.createObjectURL(new Blob([text], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = markdownFilename(project.name);
    document.body.appendChild(link);
    link.click();
    link.remove();
    requestAnimationFrame(() => URL.revokeObjectURL(url));
    toast.success("Project exported.");
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) actions.closePanel(); }}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg sm:p-6">
        <DialogHeader><DialogTitle className="pr-7 font-serif text-2xl font-normal tracking-tight">Export what you’ve learned</DialogTitle><DialogDescription>Export this {conversationId ? "conversation" : "project"} as Markdown, including the project’s saved notes and verified citations.</DialogDescription></DialogHeader>
        <div className="border-y py-5">
          <p className="font-medium wrap-anywhere">{project.name}</p>
          {!markdown ? <Button variant="outline" size="sm" className="mt-4" disabled={busy || transferring} onClick={() => void build()}>{busy ? "Collecting pages…" : transferring ? "Syncing notes…" : "Collect all pages"}</Button> : <p className="mt-4 text-xs text-muted-foreground">Markdown collected. Copy or download it.</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" disabled={busy || !markdown} onClick={() => void copy()}><Copy />Copy Markdown</Button>
          <Button disabled={busy || !markdown} onClick={download}><Download />Download Markdown</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
