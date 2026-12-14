import type { ReactNode } from "react";
import { Brand } from "@/components/brand";
import { ThemeMenu } from "@/components/theme-menu";

export function StatusLayout({ children, title, description }: {
  children: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="page-width flex h-18 items-center justify-between"><Brand /><ThemeMenu /></header>
      <main id="main-content" className="page-width flex flex-1 flex-col justify-center pb-20">
        <div className="border-l-2 border-pencil pl-6 sm:pl-10">
          <h1 className="max-w-2xl font-serif text-4xl tracking-tight sm:text-6xl">{title}</h1>
          <p className="mt-5 text-lg leading-7 text-muted-foreground">{description}</p>
          <div className="mt-8 flex flex-wrap gap-3">{children}</div>
        </div>
      </main>
    </div>
  );
}
