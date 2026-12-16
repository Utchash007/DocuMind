import Link from "next/link";
import type { ReactNode } from "react";
import { FeedbackButton } from "@/components/feedback-button";

export function SiteFooter({ children, showFeedback = true }: { children?: ReactNode; showFeedback?: boolean }) {
  return (
    <footer className="border-t">
      <div className="page-width flex flex-wrap items-center justify-between gap-4 py-6 text-sm text-muted-foreground">
        <nav aria-label="Footer" className="flex items-center gap-6">
          <Link href="/help#privacy" className="inline-flex min-h-11 items-center rounded-sm hover:text-foreground">Privacy</Link>
          <Link href="/help#terms" className="inline-flex min-h-11 items-center rounded-sm hover:text-foreground">Terms</Link>
          <Link href="/help" className="inline-flex min-h-11 items-center rounded-sm hover:text-foreground">Help</Link>
        </nav>
        <div className="flex items-center gap-3"><span>DocuMind © 2026</span>{showFeedback && <FeedbackButton />}</div>
        {children && <div className="w-full">{children}</div>}
      </div>
    </footer>
  );
}
