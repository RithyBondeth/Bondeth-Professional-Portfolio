import Link from "next/link";
import type { ReactNode } from "react";

export function CoverHeader({
  href,
  backLabel,
  title,
  children,
}: {
  href: string;
  backLabel: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <header className="relative bg-linear-to-t from-background via-background/70 via-35% to-transparent to-80%">
      <div className="mx-auto flex min-h-[clamp(25rem,36vw,33rem)] max-w-[75rem] flex-col justify-between gap-16 px-6 pt-28 pb-8 sm:pt-32 sm:pb-10">
        <Link
          href={href}
          className="group flex min-h-11 w-fit items-center gap-2 rounded-full border border-border/60 bg-card/95 px-4 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/30 hover:text-primary"
        >
          <span
            aria-hidden="true"
            className="group-hover:-translate-x-1 transition-transform"
          >
            ←
          </span>
          {backLabel}
        </Link>
        <div className="max-w-3xl">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {children}
          </div>
          <h1 className="text-balance text-3xl font-bold leading-tight text-foreground sm:text-4xl lg:text-5xl [overflow-wrap:anywhere]">
            {title}
          </h1>
        </div>
      </div>
    </header>
  );
}
