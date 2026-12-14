"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { StatusLayout } from "@/components/status-layout";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <StatusLayout title="Something interrupted your workspace." description="Try loading the page again to continue.">
      <Button onClick={reset} className="h-11 px-5"><RotateCcw />Try again</Button>
      <Button variant="outline" asChild className="h-11 px-5"><Link href="/">Back to projects</Link></Button>
    </StatusLayout>
  );
}
