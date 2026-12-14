"use client";

import { useDeferredValue, useEffect, useRef, useState } from "react";
import { BookOpenText, Cloud, Plus, Search, X } from "lucide-react";
import { LibraryHeader } from "@/components/library-header";
import { ProjectCard } from "@/components/projects/project-card";
import { CreateProjectDialog, DeleteProjectDialog, RenameProjectDialog } from "@/components/projects/project-dialogs";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { WorkspaceNotices } from "@/components/workspace-notices";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { projectScope } from "@/lib/projects";
import type { Project } from "@/lib/api-types";

type LibraryDialog = { kind: "create" } | { kind: "rename" | "delete"; project: Project } | null;

export function ProjectLibrary() {
  const identity = useWorkspace((state) => state.identity);
  const page = useWorkspace((state) => (identity ? state.projectsByUser[projectScope(identity, "list")] : undefined));
  const loadProjects = useWorkspace((state) => state.loadProjects);
  const refreshProjects = useWorkspace((state) => state.refreshProjects);
  const nextCursor = page?.nextCursor;
  const status = page?.status ?? "idle";
  const projects = page?.items ?? [];
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("recent");
  const [dialog, setDialog] = useState<LibraryDialog>(null);
  const deferredSearch = useDeferredValue(search).trim().toLowerCase();
  const searchRef = useRef<HTMLInputElement>(null);
  const filtered = projects.filter((project) => project.name.toLowerCase().includes(deferredSearch)).toSorted((a, b) =>
    sort === "name" ? a.name.localeCompare(b.name) : Date.parse(b[sort === "created" ? "createdAt" : "updatedAt"]) - Date.parse(a[sort === "created" ? "createdAt" : "updatedAt"]),
  );

  useEffect(() => { if (identity) void loadProjects({ reset: true }); }, [identity, loadProjects]);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    document.addEventListener("keydown", focusSearch);
    return () => document.removeEventListener("keydown", focusSearch);
  }, []);

  const loading = status === "loading" || status === "idle";
  const noMatch = status === "ready" && deferredSearch !== "" && !filtered.length;
  const empty = status === "ready" && !projects.length && !deferredSearch && !nextCursor;

  return (
    <>
      <LibraryHeader current="/" />
      <main id="main-content" className="page-width flex-1 space-y-8 py-10 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <h1 className="font-serif text-4xl font-normal tracking-tight sm:text-5xl">Projects</h1>
            <p className="mt-3 max-w-xl text-base leading-7 text-muted-foreground">Select a project to start chatting with your sources.</p>
          </div>
          <Button onClick={() => setDialog({ kind: "create" })} disabled={!identity} data-dialog-return-focus className="h-11 gap-2 px-5">
            <Plus />New project
          </Button>
        </div>
        <WorkspaceNotices />
        <div className="flex flex-wrap items-center justify-between gap-3 border-y py-4">
          <div className="relative w-full md:max-w-64 lg:max-w-sm">
            <label htmlFor="project-search" className="sr-only">Search projects</label>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={searchRef} id="project-search" type="search"
              value={search} onChange={(event) => setSearch(event.target.value)}
              placeholder="Search projects..." aria-keyshortcuts="Control+k Meta+k"
              className="h-11 bg-card pr-12 pl-10 lg:pr-28 [&::-webkit-search-cancel-button]:hidden"
            />
            {search ? (
              <Button variant="ghost" size="icon-sm" onClick={() => { setSearch(""); searchRef.current?.focus(); }} aria-label="Clear search" className="absolute top-1/2 right-0 size-11 -translate-y-1/2"><X /></Button>
            ) : (
              <kbd aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded border px-2 py-0.5 font-sans text-xs text-muted-foreground lg:block">Ctrl / ⌘ K</kbd>
            )}
          </div>
          <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground md:w-auto md:flex-1 md:justify-end md:gap-x-4">
            <span role="status" className="tabular-nums">
              {loading ? "Loading projects…" : status === "ready" ? `${projects.length}${nextCursor ? "+" : ""} ${projects.length === 1 && !nextCursor ? "project" : "projects"}` : null}
            </span>
            <Tooltip>
              <TooltipTrigger asChild><span tabIndex={0} className="flex items-center gap-1.5 rounded-sm"><Cloud className="size-4" /><span className="max-[440px]:sr-only">Your account</span></span></TooltipTrigger>
              <TooltipContent>Projects, conversations, and saved notes are available across devices. Drafts stay in this browser.</TooltipContent>
            </Tooltip>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger aria-label="Sort projects" size="sm" className="ml-auto border-border bg-card px-3 text-foreground data-[size=sm]:h-11 md:ml-0"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Recently edited</SelectItem>
                <SelectItem value="created">Recently created</SelectItem>
                <SelectItem value="name">Name (ascending)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        {status === "error" ? (
          <div role="alert" className="rounded-xl border border-destructive/20 bg-card p-8">
            <p className="font-medium">Projects could not be loaded</p>
            <p className="mt-2 text-sm wrap-anywhere text-muted-foreground">{page?.error}</p>
            <Button variant="outline" className="mt-5 h-11 px-4" onClick={() => void refreshProjects()}>Try again</Button>
          </div>
        ) : loading && !projects.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading projects">
            {[0, 1, 2].map((id) => <Skeleton key={id} className="h-52 rounded-l-md rounded-r-xl border-l-4" />)}
          </div>
        ) : empty ? (
          <GettingStartedCard />
        ) : noMatch ? (
          <div className="py-10 text-center">
            <Search className="mx-auto mb-4 size-7 text-muted-foreground" />
            <h2 className="font-serif text-2xl tracking-tight">No projects found</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 wrap-anywhere text-muted-foreground">{nextCursor ? `No loaded projects match “${deferredSearch}”. More projects may match, so load more to keep searching.` : "Try another name, or create a project for your next idea."}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {nextCursor ? <Button variant="outline" className="h-11 px-4" onClick={() => void loadProjects({ cursor: nextCursor })}>Load more projects</Button> : null}
              <Button variant="outline" className="h-11 px-4" onClick={() => setSearch("")}>Clear search</Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project) => (
              <ProjectCard key={project.id} project={project} onRename={() => setDialog({ kind: "rename", project })} onDelete={() => setDialog({ kind: "delete", project })} />
            ))}
          </div>
        )}
        {nextCursor && status !== "error" && !noMatch ? (
          <div className="text-center">
            <Button variant="outline" className="h-11 px-4" disabled={loading} onClick={() => void loadProjects({ cursor: nextCursor })}>Load more projects</Button>
          </div>
        ) : null}
      </main>
      {dialog?.kind === "create" ? <CreateProjectDialog onClose={() => setDialog(null)} /> : null}
      {dialog?.kind === "rename" ? <RenameProjectDialog project={dialog.project} onClose={() => setDialog(null)} /> : null}
      {dialog?.kind === "delete" ? <DeleteProjectDialog project={dialog.project} onClose={() => setDialog(null)} /> : null}
    </>
  );
}

function GettingStartedCard() {
  return (
    <section className="flex flex-col items-center py-10 text-center sm:py-16">
      <BookOpenText aria-hidden="true" className="mb-5 size-12 text-reference" strokeWidth={1.25} />
      <h2 className="font-serif text-3xl tracking-tight">No projects yet</h2>
      <p className="mt-3 max-w-md text-base leading-7 text-muted-foreground">Choose <strong className="font-medium text-foreground">New project</strong>, add a PDF, ask a question, and check the cited page to verify the answer.</p>
    </section>
  );
}
