import Link from "next/link";
import { Bookmark, CircleHelp, Library } from "lucide-react";
import { AccountMenu } from "@/components/account-menu";
import { Brand } from "@/components/brand";
import { ThemeMenu } from "@/components/theme-menu";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const destinations = [
  { href: "/", label: "Projects", icon: Library },
  { href: "/notes", label: "Saved notes", icon: Bookmark },
] as const;

export function LibraryHeader({ current }: { current: (typeof destinations)[number]["href"] }) {
  return (
    <header className="border-b bg-card">
      <div className="page-width flex flex-wrap items-center justify-between md:h-18 md:gap-x-8">
        <Brand className="max-[360px]:gap-1.5 max-[360px]:[&>span:last-child]:text-lg" />
        <nav aria-label="Library" className="order-last flex h-12 w-full gap-6 md:order-none md:h-full md:w-auto md:flex-1">
          {destinations.map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={current === href ? "page" : undefined}
              className="flex items-center gap-2 border-b-2 border-transparent px-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:border-reference aria-[current=page]:text-reference"
            >
              <Icon className="size-4" />{label}
            </Link>
          ))}
        </nav>
        <div className="flex h-16 items-center">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" asChild className="size-11 text-muted-foreground">
                <Link href="/help" aria-label="Help and getting started"><CircleHelp /></Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Help &amp; getting started</TooltipContent>
          </Tooltip>
          <ThemeMenu />
          <span aria-hidden="true" className="mx-2 hidden h-5 w-px bg-border md:block" />
          <AccountMenu />
        </div>
      </div>
    </header>
  );
}
