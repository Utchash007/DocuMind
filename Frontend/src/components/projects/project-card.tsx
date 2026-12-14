"use client";

import Link from "next/link";
import { MoreHorizontal, PencilLine, Trash2 } from "lucide-react";
import type { Project } from "@/lib/api-types";
import { editedLabel, projectHref } from "@/lib/projects";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const bindings = ["bg-reference", "bg-ready", "bg-pencil", "bg-primary"];

export function ProjectCard({ project, onRename, onDelete }: { project: Project; onRename: () => void; onDelete: () => void }) {
  // Keep a project's binding consistent across sorting, filtering and renaming.
  const binding = bindings[parseInt(project.id[0], 16) % bindings.length];
  return (
    <Card className="relative min-h-52 gap-0 rounded-l-md rounded-r-xl py-0 pr-5 pl-6 ring-border transition-colors hover:bg-secondary/70 has-focus-visible:ring-2 has-focus-visible:ring-reference">
      <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 ${binding}`} />
      <h2 className="mt-6 font-serif text-2xl leading-tight font-normal tracking-tight">
        <Link href={projectHref(project.id)} aria-label={`Open project ${project.name}`} className="outline-none after:absolute after:inset-0">
          <span className="line-clamp-2 wrap-anywhere">{project.name}</span>
        </Link>
      </h2>
      <p className="mt-3 mb-6 line-clamp-2 text-sm leading-6 wrap-anywhere text-muted-foreground">{project.description || "Open to add sources and start a conversation."}</p>
      <div className="mt-auto flex items-center justify-between gap-3 border-t py-1">
        <time dateTime={project.updatedAt} className="text-xs text-muted-foreground">{editedLabel(project.updatedAt)}</time>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={`Project options for ${project.name}`} className="relative z-10 -mr-2 size-11 text-muted-foreground"><MoreHorizontal /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onSelect={onRename} className="py-2"><PencilLine />Rename</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={onDelete} className="py-2"><Trash2 />Delete project</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Card>
  );
}
