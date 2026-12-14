import Link from "next/link";
import { StatusLayout } from "@/components/status-layout";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <StatusLayout title="Page not found" description="This page may have moved, or the link may be incomplete.">
      <Button asChild className="h-11 px-5"><Link href="/">Back to projects</Link></Button>
      <Button variant="outline" asChild className="h-11 px-5"><Link href="/help">Help</Link></Button>
    </StatusLayout>
  );
}
