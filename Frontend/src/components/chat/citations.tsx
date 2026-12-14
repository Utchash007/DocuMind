"use client";

import { useState } from "react";
import { ArrowUpRight, FileText, Quote } from "lucide-react";
import type { Citation } from "@/lib/api-types";
import { documentFileUrl } from "@/services/projects/documents";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export type OpenCitation = (citation: Citation, trigger: HTMLButtonElement) => void;

export function Citations({ citations, projectId, onOpenCitation }: { citations: Citation[]; projectId?: string; onOpenCitation?: OpenCitation }) {
  const [active, setActive] = useState<Citation | null>(null);
  return (
    <>
      <div className="flex flex-wrap items-center gap-2" aria-label="Supporting citations">
        {citations.map((citation, index) => (
          <Tooltip key={`${citation.fileName}-${citation.pageNumber}-${index}`}>
            <TooltipTrigger asChild>
              <Button
                variant="outline" size="sm"
                aria-label={`View citation from ${citation.fileName}, page ${citation.pageNumber}`}
                onClick={(event) => onOpenCitation ? onOpenCitation(citation, event.currentTarget) : setActive(citation)}
                className="h-11 max-w-full gap-2 rounded-lg border-reference/15 bg-reference/10 px-3 text-[13px] text-reference hover:bg-reference/15 hover:text-reference dark:border-reference/20 dark:bg-reference/10 dark:hover:bg-reference/15"
              >
                <FileText className="size-3.5 shrink-0" />
                <span className="min-w-0 max-w-48 truncate">{citation.fileName}</span>
                <span className="shrink-0 border-l border-reference/30 pl-2 tabular-nums">Page {citation.pageNumber}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>{citation.fileName}</TooltipContent>
          </Tooltip>
        ))}
      </div>
      <Dialog open={active !== null} onOpenChange={(open) => { if (!open) setActive(null); }}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg sm:p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 font-serif text-2xl font-normal tracking-tight"><Quote className="size-5 text-reference" />Source passage</DialogTitle>
            <DialogDescription className="wrap-anywhere">
              {active?.fileName ?? "Supporting source"}, page {active?.pageNumber ?? "?"}
            </DialogDescription>
          </DialogHeader>
          <blockquote className="max-h-[50dvh] overflow-y-auto border-l-2 border-pencil bg-highlight/25 px-4 py-3 font-serif text-lg leading-7 wrap-anywhere">{active?.text}</blockquote>
          <DialogFooter>
            {active && projectId ? (
              <Button asChild><a href={documentFileUrl(projectId, active.documentId, active.pageNumber)} target="_blank" rel="noopener noreferrer">Open PDF at page {active.pageNumber}<ArrowUpRight /></a></Button>
            ) : (
              <Button variant="outline" className="h-11 px-4" onClick={() => setActive(null)}>Close passage</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
