import { Skeleton } from "@/components/ui/skeleton";

export function WorkspaceSkeleton() {
  return (
    <main id="main-content" aria-label="Loading project" aria-busy="true" className="flex h-dvh overflow-hidden">
      <div className="hidden w-72 shrink-0 space-y-8 border-r bg-sidebar p-6 lg:block">
        <Skeleton className="h-8 w-36" />
        {[1, 2, 3].map((section) => (
          <div key={section} className="space-y-4 border-t pt-4">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-3/4" />
          </div>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex h-[72px] items-center border-b bg-card px-5"><Skeleton className="h-6 w-44" /></div>
        <div className="mx-auto max-w-[920px] px-5 py-10 sm:px-10 sm:py-16">
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="mt-4 h-5 w-1/2" />
          <Skeleton className="mt-6 h-11 w-48" />
          <div className="mt-16 divide-y border-y">
            {[1, 2, 3].map((row) => <div key={row} className="py-5"><Skeleton className="h-6 w-2/3" /></div>)}
          </div>
        </div>
      </div>
    </main>
  );
}
