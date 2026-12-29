import { MascotLoader } from "@/shared/components/mascot/mascot-loader";
import { Skeleton } from "@/shared/components/ui/skeleton";

/**
 * Loading UI for a single blog post. Mirrors blog/[slug]/page.tsx: cover,
 * back link, header meta, title, and the article/TOC two-column grid.
 */
export default function BlogPostLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading post"
      className="flex-1 pb-16 sm:pb-24 bg-background font-sans"
    >
      <MascotLoader label="Loading post" />
      <Skeleton className="h-[clamp(25rem,36vw,33rem)] w-full rounded-none" />
      <div className="mx-auto max-w-[75rem] px-6 pt-8 sm:pt-10">
        <Skeleton className="h-5 w-full max-w-3xl" />
        <Skeleton className="mt-3 h-5 w-2/3 max-w-xl" />

        {/* Article body + TOC */}
        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,768px)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton
                key={i}
                className="h-4"
                style={{ width: `${90 - (i % 4) * 12}%` }}
              />
            ))}
            <Skeleton className="mt-6 h-40 w-full rounded-lg" />
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton
                key={`b-${i}`}
                className="h-4"
                style={{ width: `${85 - (i % 3) * 15}%` }}
              />
            ))}
          </div>

          {/* TOC (desktop) */}
          <div className="hidden space-y-3 lg:block">
            <Skeleton className="h-3 w-24" />
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-3 w-40" />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
