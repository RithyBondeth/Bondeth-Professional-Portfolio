"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { isMotionReduced } from "@/shared/lib/motion-preference";
import { TileScrollbar } from "./tile-scrollbar";

export function ReadingProgress({
  backToTopLabel,
  ...labels
}: {
  backToTopLabel: string;
  label: string;
  introLabel: string;
  hint: string;
}) {
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const update = () => setShowTop(window.scrollY > 600);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <>
      <TileScrollbar {...labels} />
      {showTop && (
        <button
          type="button"
          aria-label={backToTopLabel}
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: isMotionReduced() ? "instant" : "smooth",
            })
          }
          className="fixed bottom-6 left-2 z-40 flex size-11 items-center justify-center rounded-full border border-border/60 bg-card/90 text-foreground shadow-lg backdrop-blur transition-colors hover:border-primary/40 hover:text-primary sm:left-6"
        >
          <ArrowUp className="size-4" aria-hidden />
        </button>
      )}
    </>
  );
}
