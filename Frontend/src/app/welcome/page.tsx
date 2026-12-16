import Link from "next/link";
import { BookOpen, Plus } from "lucide-react";
import { Brand } from "@/components/brand";
import { PhotoCredit } from "@/components/photo-credit";
import { SiteFooter } from "@/components/site-footer";
import { ThemeMenu } from "@/components/theme-menu";
import { Button } from "@/components/ui/button";
import { StudyExample } from "./study-example";
import "./welcome.css";

const workflow = [
  ["Collect your reading", "Create a project for a course or research question. Add the PDFs you want to read together."],
  ["Ask across sources", "Start a conversation, compare findings and open the cited pages to check the evidence."],
  ["Build your notes", "Save an answer, edit it in your own words and export the project as Markdown."],
];

const questions = [
  ["Which PDFs can I use?", "Upload PDFs with selectable text, up to 25 MiB and 200 pages each. Convert image-only scans to searchable PDFs first."],
  ["Can I trust every answer?", "Generated answers can be wrong. Select a citation to read the supporting passage and check the original PDF in context."],
  ["Can I continue on another device?", "Yes. Sign in with the same email to open your projects, conversations and saved notes. Unsaved drafts stay in the original browser."],
];

export const metadata = {
  title: "Study and research with your PDFs",
  description: "Ask questions about your PDFs, check answers against the cited pages, and save research notes in DocuMind.",
};

export default function WelcomePage() {
  return (
    <>
      <header className="page-width flex h-20 items-center justify-between gap-3">
        <Brand />
        <nav aria-label="Main" className="flex items-center gap-2 text-sm font-medium sm:gap-5">
          <a href="#workflow" className="hidden py-3 hover:underline md:block">How it works</a>
          <a href="#questions" className="hidden py-3 hover:underline md:block">FAQ</a>
          <Link href="/help" className="hidden py-3 hover:underline sm:block">Help</Link>
          <span className="hidden h-5 border-l sm:block" aria-hidden="true" />
          <ThemeMenu />
          <Button variant="outline" asChild className="h-11 rounded-full bg-card px-5">
            <Link href="/sign-in">Sign in</Link>
          </Button>
        </nav>
      </header>
      <main id="main-content">
        <section className="page-width study-hero">
          <div>
            <h1 className="font-serif font-normal">Learn from<br />your own PDFs.</h1>
            <p className="mt-4 max-w-md text-base leading-relaxed sm:mt-6 text-foreground/75 sm:text-xl">
              Ask questions, check cited passages, and save notes as you read.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-1 sm:mt-9 sm:gap-4">
              <Button asChild className="h-12 rounded-full px-4 text-sm sm:px-6 sm:text-base">
                <Link href="/sign-in">Get started</Link>
              </Button>
              <Button asChild variant="ghost" className="h-12 gap-2 rounded-full px-2 text-sm sm:px-3 sm:text-base">
                <a href="#workflow"><BookOpen aria-hidden="true" className="size-5" />How it works</a>
              </Button>
            </div>
          </div>
          <StudyExample />
        </section>
        <section id="workflow" className="border-y bg-card">
          <div className="page-width grid gap-10 py-16 md:grid-cols-2 md:gap-8 lg:py-24">
            <h2 className="font-serif text-4xl tracking-tight sm:text-5xl">From reading list to research notes</h2>
            <ol className="divide-y">
              {workflow.map(([title, text], index) => (
                <li key={title} className="flex gap-5 py-7 first:pt-0 last:pb-0">
                  <span aria-hidden="true" className="font-serif text-2xl text-reference">0{index + 1}</span>
                  <div>
                    <h3 className="text-xl font-medium tracking-tight">{title}</h3>
                    <p className="mt-2 max-w-[50ch] text-pretty leading-7 text-foreground/75">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section className="page-width py-20 lg:py-32">
          <h2 className="font-serif text-4xl tracking-tight sm:text-5xl">What would you ask?</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            <figure className="border-l-2 border-pencil pl-6">
              <figcaption className="text-sm font-medium text-pencil">Studying for an exam</figcaption>
              <blockquote className="mt-4 font-serif text-2xl leading-snug sm:text-3xl">“Can you turn this chapter into practice questions and show me where to check each answer?”</blockquote>
            </figure>
            <figure className="border-l-2 border-reference pl-6">
              <figcaption className="text-sm font-medium text-reference">Reviewing the literature</figcaption>
              <blockquote className="mt-4 font-serif text-2xl leading-snug sm:text-3xl">“Where do these papers disagree, and how might their methods explain the difference?”</blockquote>
            </figure>
          </div>
        </section>
        <section id="questions" className="page-width grid gap-8 pb-20 md:grid-cols-2 lg:pb-28">
          <div>
            <h2 className="font-serif text-4xl tracking-tight sm:text-5xl">Before you start</h2>
            <Button asChild className="mt-7 h-12 rounded-full px-6 text-base">
              <Link href="/sign-in">Get started</Link>
            </Button>
          </div>
          <div className="divide-y border-y">
            {questions.map(([question, answer]) => (
              <details key={question} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-6 text-lg font-medium hover:text-reference">
                  {question}<Plus aria-hidden="true" className="size-5 shrink-0 group-open:rotate-45" />
                </summary>
                <p className="pb-6 leading-7 text-foreground/75">{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter showFeedback={false}>
        <p className="mb-1 text-xs leading-5">Glacier example adapted from the{" "}
          <a className="underline underline-offset-2" href="https://www.usgs.gov/water-science-school/science/glaciers-things-know">USGS Water Science School</a>.
        </p>
        <PhotoCredit />
      </SiteFooter>
    </>
  );
}
