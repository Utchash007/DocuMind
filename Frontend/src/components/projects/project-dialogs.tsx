"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Document, Project } from "@/lib/api-types";
import { documentUploadDetails, projectHref } from "@/lib/projects";
import { v2ErrorMessage } from "@/services/v2http";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

function ProjectNameDialog({ title, description, initialName, initialDescription, submitLabel, onSubmit, onClose, busy }: {
  title: string; description: string; initialName: string; initialDescription?: string; submitLabel: string;
  onSubmit: (name: string, description: string | null) => void; onClose: () => void; busy?: boolean;
}) {
  const id = useId();
  const [name, setName] = useState(initialName);
  const [desc, setDesc] = useState(initialDescription ?? "");
  function submit(event: FormEvent) {
    event.preventDefault();
    if (name.trim()) onSubmit(name.trim(), desc.trim() ? desc.trim() : null);
  }
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[90dvh] gap-6 overflow-y-auto p-6 sm:max-w-md">
        <DialogHeader><DialogTitle className="pr-5 font-serif text-2xl leading-tight font-normal tracking-tight">{title}</DialogTitle><DialogDescription className="leading-6 wrap-anywhere">{description}</DialogDescription></DialogHeader>
        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-2"><label htmlFor={id} className="text-sm font-medium">Project name</label><Input id={id} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Quantum Computing Basics" maxLength={120} required className="h-11" /></div>
          <div className="grid gap-2"><label htmlFor={`${id}-desc`} className="text-sm font-medium">Description <span className="font-normal text-muted-foreground">{initialDescription === undefined ? "(optional)" : "(read only)"}</span></label><Textarea id={`${id}-desc`} readOnly={initialDescription !== undefined} value={desc} onChange={(event) => setDesc(event.target.value)} placeholder={initialDescription === undefined ? "What is this project about?" : "No description"} maxLength={1000} rows={2} className="max-h-44 min-h-24 resize-y" /></div>
          <DialogFooter className="-mx-6 -mb-6 bg-transparent px-6 py-5 *:h-11 *:px-4"><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button type="submit" disabled={!name.trim() || busy}>{busy ? "Saving…" : submitLabel}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function CreateProjectDialog({ onClose }: { onClose: () => void }) {
  const createProject = useWorkspace((state) => state.createProject);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function create(name: string, description: string | null) {
    setBusy(true);
    try {
      const project = await createProject({ name, description });
      if (!project) return;
      onClose();
      router.push(projectHref(project.id));
    } catch (error) {
      toast.error(v2ErrorMessage(error));
    } finally { setBusy(false); }
  }
  return <ProjectNameDialog title="A new space for your ideas" description="Give your project a name. You can add PDF sources next." initialName="" submitLabel="Create project" onSubmit={create} onClose={onClose} busy={busy} />;
}

export function RenameProjectDialog({ project, onClose }: { project: Project; onClose: () => void }) {
  const renameProject = useWorkspace((state) => state.renameProject);
  const [busy, setBusy] = useState(false);
  async function rename(name: string) {
    setBusy(true);
    try { await renameProject(project.id, name); onClose(); toast.success("Project renamed."); }
    catch (error) { toast.error(v2ErrorMessage(error)); }
    finally { setBusy(false); }
  }
  return <ProjectNameDialog title="Rename project" description="A good name makes your research easier to find." initialName={project.name} initialDescription={project.description ?? ""} submitLabel="Save name" onSubmit={rename} onClose={onClose} busy={busy} />;
}

export function DeleteProjectDialog({ project, onClose, onDeleted, savedNoteCount }: { project: Project; onClose: () => void; onDeleted?: () => void; savedNoteCount?: number }) {
  const deleteProject = useWorkspace((state) => state.deleteProject);
  const [busy, setBusy] = useState(false);
  async function remove() {
    setBusy(true);
    try {
      const ok = await deleteProject(project.id);
      if (!ok) return;
      onClose();
      onDeleted?.();
      toast.success("Project deletion started. Cleanup continues in the background.");
    } catch (error) {
      toast.error(v2ErrorMessage(error));
    } finally { setBusy(false); }
  }
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[90dvh] gap-6 overflow-y-auto p-6 sm:max-w-md">
        <DialogHeader><DialogTitle className="pr-5 font-serif text-2xl leading-tight font-normal tracking-tight">Delete this project?</DialogTitle><DialogDescription className="leading-6 wrap-anywhere">This removes “{project.name}”, its conversations, documents and {savedNoteCount != null ? `${savedNoteCount} saved ${savedNoteCount === 1 ? "note" : "notes"}` : "saved notes"} from your workspace. Cleanup of stored PDFs runs in the background and cannot be undone.</DialogDescription></DialogHeader>
        <DialogFooter className="-mx-6 -mb-6 bg-transparent px-6 py-5 *:h-11 *:px-4"><Button variant="outline" onClick={onClose}>Keep project</Button><Button variant="destructive" disabled={busy} onClick={() => void remove()}><Trash2 />{busy ? "Deleting…" : "Delete project"}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DeleteDocumentDialog({ projectId, document, onClose }: { projectId: string; document: Document; onClose: () => void }) {
  const deleteDocumentTask = useWorkspace((state) => state.deleteDocumentTask);
  const [busy, setBusy] = useState(false);
  async function remove() {
    setBusy(true);
    try { await deleteDocumentTask(projectId, document.id); onClose(); toast.success("Document deletion started."); }
    catch (error) { toast.error(v2ErrorMessage(error)); }
    finally { setBusy(false); }
  }
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[90dvh] gap-6 overflow-y-auto p-6 sm:max-w-md">
        <DialogHeader><DialogTitle className="pr-5 font-serif text-2xl leading-tight font-normal tracking-tight">Delete this document?</DialogTitle><DialogDescription className="leading-6 wrap-anywhere">This permanently removes “{document.fileName}” ({documentUploadDetails(document)}) from this project. Cleanup of the stored PDF runs in the background and cannot be undone.</DialogDescription></DialogHeader>
        <DialogFooter className="-mx-6 -mb-6 bg-transparent px-6 py-5 *:h-11 *:px-4"><Button variant="outline" disabled={busy} onClick={onClose}>Keep document</Button><Button variant="destructive" disabled={busy} onClick={() => void remove()}><Trash2 />{busy ? "Deleting…" : "Delete document"}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function CreateConversationDialog({ projectId, onClose, onCreated }: { projectId: string; onClose: () => void; onCreated: (conversationId: string) => void }) {
  const createConversationForProject = useWorkspace((state) => state.createConversationForProject);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const id = useId();
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const conversation = await createConversationForProject(projectId, title.trim() || undefined);
      if (!conversation) return;
      onClose();
      onCreated(conversation.id);
    } catch (error) {
      toast.error(v2ErrorMessage(error));
    } finally { setBusy(false); }
  }
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[90dvh] gap-6 overflow-y-auto p-6 sm:max-w-md">
        <DialogHeader><DialogTitle className="pr-5 font-serif text-2xl leading-tight font-normal tracking-tight">New conversation</DialogTitle><DialogDescription className="leading-6 wrap-anywhere">Conversations in a project share its sources but keep separate histories.</DialogDescription></DialogHeader>
        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-2"><label htmlFor={id} className="text-sm font-medium">Title <span className="font-normal text-muted-foreground">(optional)</span></label><Input id={id} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Explain transformers" maxLength={120} className="h-11" /></div>
          <DialogFooter className="-mx-6 -mb-6 bg-transparent px-6 py-5 *:h-11 *:px-4"><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button type="submit" disabled={busy}>{busy ? "Creating…" : "Create conversation"}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function RenameConversationDialog({ projectId, conversationId, initialTitle, onClose }: { projectId: string; conversationId: string; initialTitle: string; onClose: () => void }) {
  const renameConversation = useWorkspace((state) => state.renameConversation);
  const [title, setTitle] = useState(initialTitle);
  const [busy, setBusy] = useState(false);
  const id = useId();
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    try { await renameConversation(projectId, conversationId, title.trim()); onClose(); toast.success("Conversation renamed."); }
    catch (error) { toast.error(v2ErrorMessage(error)); }
    finally { setBusy(false); }
  }
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[90dvh] gap-6 overflow-y-auto p-6 sm:max-w-md">
        <DialogHeader><DialogTitle className="pr-5 font-serif text-2xl leading-tight font-normal tracking-tight">Rename conversation</DialogTitle><DialogDescription className="leading-6 wrap-anywhere">A good title makes it easy to return to this thread.</DialogDescription></DialogHeader>
        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-2"><label htmlFor={id} className="text-sm font-medium">Title</label><Input id={id} value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} required className="h-11" /></div>
          <DialogFooter className="-mx-6 -mb-6 bg-transparent px-6 py-5 *:h-11 *:px-4"><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button type="submit" disabled={!title.trim() || busy}>{busy ? "Saving…" : "Save"}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DeleteConversationDialog({ projectId, conversationId, title, onClose }: { projectId: string; conversationId: string; title: string | null; onClose: () => void }) {
  const deleteConversationForProject = useWorkspace((state) => state.deleteConversationForProject);
  const [busy, setBusy] = useState(false);
  async function remove() {
    setBusy(true);
    try { await deleteConversationForProject(projectId, conversationId); onClose(); toast.success("Conversation deleted."); }
    catch (error) { toast.error(v2ErrorMessage(error)); }
    finally { setBusy(false); }
  }
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[90dvh] gap-6 overflow-y-auto p-6 sm:max-w-md">
        <DialogHeader><DialogTitle className="pr-5 font-serif text-2xl leading-tight font-normal tracking-tight">Delete this conversation?</DialogTitle><DialogDescription className="leading-6 wrap-anywhere">This permanently removes “{title ?? "Untitled conversation"}” and its messages. Sources and saved notes are kept.</DialogDescription></DialogHeader>
        <DialogFooter className="-mx-6 -mb-6 bg-transparent px-6 py-5 *:h-11 *:px-4"><Button variant="outline" onClick={onClose}>Keep conversation</Button><Button variant="destructive" disabled={busy} onClick={() => void remove()}><Trash2 />{busy ? "Deleting…" : "Delete"}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
