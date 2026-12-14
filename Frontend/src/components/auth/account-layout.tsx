import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { ThemeMenu } from "@/components/theme-menu";
import { PhotoCredit } from "@/components/photo-credit";
import mountain from "@/app/alaska.jpg";

export function AccountLayout({ children, title, description }: {
  children: ReactNode;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="page-width flex h-20 items-center justify-between">
        <Brand />
        <div className="flex items-center gap-4">
          <Link href="/help#sign-in" className="py-3 text-sm font-medium hover:underline">Help</Link>
          <ThemeMenu />
        </div>
      </header>
      <main id="main-content" className="page-width grid flex-1 items-center gap-12 py-10 md:grid-cols-2 md:py-14">
        <div className="mx-auto w-full max-w-[25rem]">
          <h1 className="font-serif text-4xl leading-tight tracking-tight sm:text-[2.65rem]">{title}</h1>
          {description && <p className="mt-3 mb-9 leading-6 text-muted-foreground">{description}</p>}
          {children}
          <p className="mt-7 border-t pt-5 text-sm leading-6 text-muted-foreground">
            Learn about this preview in our <Link href="/help#terms" className="whitespace-nowrap underline underline-offset-4">Terms</Link> and <Link href="/help#privacy" className="whitespace-nowrap underline underline-offset-4">Privacy notes</Link>.
          </p>
        </div>
        <figure className="hidden min-w-0 md:block">
          <Image src={mountain} alt="Glacier and mountain ridge in Alaska" sizes="45vw" className="max-h-[65svh] min-h-96 w-full rounded-xl object-cover object-[38%_center] aspect-[4/5]" />
          <figcaption className="mt-3"><PhotoCredit /></figcaption>
        </figure>
      </main>
    </div>
  );
}
