"use client";

import Link from "next/link";
import { projectHref } from "@/lib/projects";
import { Check, Download, FolderOpen, HardDrive, Menu, MoreHorizontal, PanelLeftOpen, PencilLine, Trash2 } from "lucide-react";
import { useProject } from "@/components/projects/project-provider";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { ThemeMenu } from "@/components/theme-menu";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function ProjectHeader({ isReaderOpen }: { isReaderOpen: boolean }) {
  const { state: { project, conversationId, sidebarCollapsed }, actions } = useProject();
  const storageError = useWorkspace((state) => state.storageError || state.notesError || state.transferError);
  const pending = useWorkspace((state) => state.notesStatus === "loading" || Object.values(state.pendingByScope).some(Boolean));
  return (
    <header className="flex h-[72px] shrink-0 items-center justify-between gap-2 border-b bg-card px-3 sm:gap-4 sm:px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        <SheetTrigger asChild><Button variant="ghost" size={isReaderOpen ? "sm" : "icon"} className={isReaderOpen ? "h-11 shrink-0 gap-1.5 2xl:hidden" : "size-11 shrink-0 lg:hidden"} data-dialog-return-focus aria-label="Open project navigation and sources"><Menu />{isReaderOpen && <span className="hidden sm:inline">Sources</span>}</Button></SheetTrigger>
        {sidebarCollapsed ? <Button variant="ghost" size="icon" className={isReaderOpen ? "hidden shrink-0 2xl:inline-flex" : "hidden shrink-0 lg:inline-flex"} aria-label="Expand sidebar" onClick={() => actions.setSidebarCollapsed(false)}><PanelLeftOpen /></Button> : null}
        <h1 className="flex min-w-0 items-center gap-2 text-sm font-medium" title={project.name}>
          <FolderOpen className="hidden size-4 shrink-0 text-muted-foreground sm:block" />
          <span className="sr-only">Project: </span>
          {conversationId ? (
            <Link href={projectHref(project.id)} className="truncate py-3 hover:underline hover:underline-offset-4">{project.name}</Link>
          ) : <span className="truncate">{project.name}</span>}
        </h1>
      </div>
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <Tooltip><TooltipTrigger asChild><span tabIndex={0} className="hidden items-center gap-1.5 rounded-sm text-xs text-muted-foreground md:flex">{storageError ? <HardDrive className="size-3" /> : <Check className="size-4 text-ready" />}{storageError ? "Sync needs attention" : pending ? "Syncing…" : "Saved"}</span></TooltipTrigger><TooltipContent>{storageError || "Projects, documents, conversations, and saved notes are stored in your account."}</TooltipContent></Tooltip>
        <div className="hidden sm:block"><ThemeMenu /></div>
        <Button variant="outline" size="sm" onClick={() => actions.openPanel({ kind: "export" })} className="h-11 gap-2 px-3 text-sm sm:h-10"><Download className="size-4" /><span className="hidden sm:inline">Export</span><span className="sr-only sm:hidden">Export project</span></Button>
        <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm" aria-label="Project actions" className="size-11 text-muted-foreground sm:size-10"><MoreHorizontal /></Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="w-48"><DropdownMenuItem onSelect={() => actions.openPanel({ kind: "rename" })} className="py-2"><PencilLine />Rename project</DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuItem variant="destructive" onSelect={() => actions.openPanel({ kind: "delete" })} className="py-2"><Trash2 />Delete project</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
      </div>
    </header>
  );
}
