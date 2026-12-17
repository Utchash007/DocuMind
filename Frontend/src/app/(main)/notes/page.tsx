"use client";

import Link from "next/link";
import { Bookmark, FileText, NotebookPen } from "lucide-react";
import { LibraryHeader } from "@/components/library-header";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { WorkspaceNotices } from "@/components/workspace-notices";
import { editedLabel, projectHref } from "@/lib/projects";

export default function NotesPage() {
  const notes = useWorkspace((state) => state.notes);
  const status = useWorkspace((state) => state.notesStatus);
  return (
    <div className="flex min-h-dvh flex-col">
      <LibraryHeader current="/notes" />
      <main id="main-content" className="page-width flex-1 space-y-8 py-10 sm:py-16">
        <div>
          <h1 className="font-serif text-4xl font-normal tracking-tight sm:text-5xl">Saved notes</h1>
          <p className="mt-3 max-w-xl text-base leading-7 text-muted-foreground">Saved with each project across your account. Sign in on any device to read or edit them.</p>
        </div>
        <WorkspaceNotices />
        {notes.length ? (
          <ul className="divide-y border-y">
            {notes.toSorted((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)).map((note) => (
              <li key={note.id}>
                <Link href={projectHref(note.projectId)} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-3 py-6 transition-colors hover:bg-card sm:gap-x-6 sm:px-5 md:grid-cols-[auto_minmax(0,1fr)_auto] md:py-8">
                  {note.sourceMessageId ? (
                    <Bookmark aria-label="Saved answer" className="mt-1.5 size-5 fill-pencil/15 text-pencil" />
                  ) : (
                    <NotebookPen aria-label="Note" className="mt-1.5 size-5 text-pencil" />
                  )}
                  <div className="min-w-0">
                    <h2 className="line-clamp-2 font-serif text-2xl leading-tight tracking-tight wrap-anywhere">{note.title}</h2>
                    <p className="mt-2 line-clamp-2 max-w-[70ch] text-base leading-7 wrap-anywhere text-foreground/75">{note.text}</p>
                    {note.citations.length ? (
                      <p className="mt-3 flex items-center gap-2 text-sm text-reference">
                        <FileText className="size-4 shrink-0" />
                        <span className="truncate">{note.citations[0].fileName}</span>
                        <span className="shrink-0">Page {note.citations[0].pageNumber}</span>
                        {note.citations.length > 1 ? <span className="shrink-0">+{note.citations.length - 1}</span> : null}
                      </p>
                    ) : null}
                  </div>
                  <div className="col-start-2 flex flex-wrap gap-x-4 gap-y-2 text-sm md:col-start-3 md:flex-col md:items-end md:pt-1">
                    <time dateTime={note.updatedAt} className="text-muted-foreground">{editedLabel(note.updatedAt)}</time>
                    <span className="font-medium">Open project to edit this note</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : status === "idle" || status === "loading" ? (
          <div role="status" className="divide-y border-y">
            <span className="sr-only">Loading saved notes…</span>
            {[0, 1, 2].map((id) => (
              <div key={id} className="space-y-3 py-8 pl-10">
                <Skeleton className="h-7 w-2/5" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-5 w-1/2" />
              </div>
            ))}
          </div>
        ) : status === "ready" ? (
          <section className="flex flex-col items-center border-t py-16 text-center">
            <Bookmark className="mb-5 size-12 fill-pencil/10 text-pencil" strokeWidth={1.25} />
            <h2 className="font-serif text-3xl tracking-tight">No notes yet</h2>
            <p className="mt-3 max-w-md text-base leading-7 text-muted-foreground">Open a project and save an answer, or add a note from the sidebar.</p>
            <Button asChild className="mt-6 h-11 px-5"><Link href="/">Back to projects</Link></Button>
          </section>
        ) : null}
      </main>
      <SiteFooter showFeedback={false} />
    </div>
  );
}
