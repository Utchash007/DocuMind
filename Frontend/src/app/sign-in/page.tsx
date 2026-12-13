import type { Metadata } from "next";
import Link from "next/link";
import { EmailSignInForm } from "@/components/auth/email-sign-in-form";
import { Brand } from "@/components/brand";
import { ThemeMenu } from "@/components/theme-menu";
import { Card } from "@/components/ui/card";
import { safeNextPath } from "@/lib/projects";

export const metadata: Metadata = { title: "Welcome" };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const next = safeNextPath((await searchParams).next) ?? undefined;
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10"><Brand /><ThemeMenu /></header>
      <main id="main-content" className="flex flex-1 flex-col items-center justify-center px-5 py-8 sm:py-12">
        <Card className="w-full max-w-[420px] gap-0 rounded-2xl p-7 shadow-sm sm:p-9">
          <div className="mb-7 text-center">
            <h1 className="text-[26px] font-semibold tracking-tight">Welcome to DocuMind</h1>
            <p className="mt-2 text-sm text-muted-foreground">Sign in to your research workspace.</p>
          </div>
          <EmailSignInForm next={next} />
          <p className="mt-6 text-center text-[11px] leading-relaxed text-muted-foreground">Learn about this preview in our <Link href="/help#terms" className="underline underline-offset-2">Terms</Link> and <Link href="/help#privacy" className="underline underline-offset-2">Privacy notes</Link>.</p>
        </Card>
      </main>
    </div>
  );
}
