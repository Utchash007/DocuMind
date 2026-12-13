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
                className="h-11 gap-2 rounded-lg bg-card/80 px-3 text-xs font-normal text-muted-foreground"
              >
                <FileText className="size-3.5 shrink-0" />
                <span className="max-w-40 truncate">{citation.fileName}</span>
                <span className="shrink-0">Page {citation.pageNumber}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>{citation.fileName}</TooltipContent>
          </Tooltip>
        ))}
      </div>
      <Dialog open={active !== null} onOpenChange={(open) => { if (!open) setActive(null); }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Quote className="size-4 text-muted-foreground" />Source passage</DialogTitle>
            <DialogDescription className="break-all">
              {active?.fileName ?? "Supporting source"}, page {active?.pageNumber ?? "?"}
            </DialogDescription>
          </DialogHeader>
          <blockquote className="max-h-[50dvh] overflow-y-auto rounded-xl border bg-background/65 p-5 text-sm leading-7">{active?.text}</blockquote>
          <DialogFooter>
            {active && projectId ? (
              <Button asChild><a href={documentFileUrl(projectId, active.documentId, active.pageNumber)} target="_blank" rel="noopener noreferrer">Open PDF at page {active.pageNumber}<ArrowUpRight /></a></Button>
            ) : (
              <Button variant="outline" onClick={() => setActive(null)}>Close passage</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
