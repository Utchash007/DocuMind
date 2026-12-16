import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileUp, MessageCircle, NotebookPen } from "lucide-react";
import { Brand } from "@/components/brand";
import { SiteFooter } from "@/components/site-footer";
import { ThemeMenu } from "@/components/theme-menu";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Help & getting started" };

const steps = [
  { icon: NotebookPen, title: "Create a project", text: "Sign in, complete your profile, and give your project a name. Each project keeps its own sources and conversations." },
  { icon: FileUp, title: "Bring your sources", text: "Upload PDFs with selectable text, up to 25 MiB and 200 pages. Wait for background processing to finish before asking questions." },
  { icon: MessageCircle, title: "Ask, explore, and keep", text: "Ask a question or use a suggested prompt. Open page citations to check the original PDF, and save useful answers as editable notes." },
];

export default function HelpPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b">
        <div className="page-width flex h-18 items-center justify-between">
          <Brand />
          <div className="flex items-center gap-3">
            <ThemeMenu />
            <Button asChild variant="outline" className="h-11 px-4"><Link href="/sign-in">Sign in</Link></Button>
          </div>
        </div>
      </header>
      <main id="main-content" className="page-width grid flex-1 gap-8 py-10 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-16 md:py-16">
        <aside>
          <nav aria-label="Help topics" className="flex flex-wrap gap-x-5 gap-y-1 text-sm md:sticky md:top-8 md:flex-col md:border-l md:pl-5">
            <Button asChild variant="ghost" className="-ml-2 h-11 w-fit md:mb-5">
              <Link href="/"><ArrowLeft />Back to projects</Link>
            </Button>
            {[
              ["getting-started", "Getting started"], ["sign-in", "Email codes"], ["privacy", "Privacy & data"],
              ["terms", "Terms"], ["scans", "Scanned PDFs"],
            ].map(([id, title]) => (
              <a key={id} href={`#${id}`} className="py-2.5 text-muted-foreground hover:text-foreground hover:underline">{title}</a>
            ))}
          </nav>
        </aside>
        <article className="max-w-[43rem] text-base leading-7">
          <h1 id="getting-started" className="scroll-mt-8 font-serif text-4xl tracking-tight sm:text-5xl">Getting started</h1>
          <p className="mt-4 text-lg leading-8 text-muted-foreground">DocuMind brings your documents, questions, and ideas into one focused workspace.</p>
          <ol className="my-10 space-y-7">
            {steps.map(({ icon: Icon, title, text }, index) => (
              <li key={title} className="flex gap-4">
                <Icon className="mt-1 size-5 shrink-0 text-reference" aria-hidden="true" />
                <div>
                  <h2 className="text-lg font-semibold">{index + 1}. {title}</h2>
                  <p className="mt-1 text-foreground/75">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <section id="sign-in" className="scroll-mt-8 border-t py-8"><h2 className="font-serif text-3xl tracking-tight">Sign in with an email code</h2><p className="mt-3 max-w-[65ch] leading-7 text-foreground/75">On the <Link href="/sign-in" className="underline underline-offset-2">welcome screen</Link>, enter your email to receive a six-digit Appwrite code. Enter it before the displayed expiry. If it doesn’t arrive, check spam and use Resend after the countdown. New emails create accounts. Complete your name and date of birth on the profile screen before opening projects. Use the account menu to sign out.</p></section>
          <section id="privacy" className="scroll-mt-8 border-t py-8"><h2 className="font-serif text-3xl tracking-tight">Privacy & your data</h2><div className="mt-3 max-w-[65ch] space-y-3 leading-7 text-foreground/75"><p>Projects, conversations, and saved notes belong to your account and are available across devices. Existing browser notes transfer when you sign in on that browser. Each original stays there until the server confirms it. Unsaved drafts stay on the device. Use Export in a project for a Markdown copy.</p><p>Appwrite manages accounts and sessions. Next.js keeps the session secret in an HttpOnly cookie and forwards short-lived tokens to the backend, which checks account ownership.</p><p>Original PDFs live in private Appwrite Storage. Extracted text is indexed in Qdrant and processed by the configured embedding and answer providers. Filenames are labels, not shared document identities.</p><p>Deleting a project or source hides it and queues PDF/index cleanup. Answers cite verified document IDs, index versions, and pages.</p></div></section>
          <section id="terms" className="scroll-mt-8 border-t py-8"><h2 className="font-serif text-3xl tracking-tight">About this preview</h2><p className="mt-3 max-w-[65ch] leading-7 text-foreground/75">This preview provides account-owned research projects with required email-code sign-in. Billing and collaborative sharing are not enabled. Generated answers can be incomplete or incorrect; check cited passages in the original PDFs. You can retry a failed answer or ask a stopped question again.</p></section>
          <section id="scans" className="scroll-mt-8 border-t py-8"><h2 className="font-serif text-3xl tracking-tight">Scanned PDFs</h2><p className="mt-3 max-w-[65ch] leading-7 text-foreground/75">Scanned PDFs need selectable text before upload. A PDF without selectable text cannot be searched or cited, so convert it first and then upload the converted file.</p></section>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
