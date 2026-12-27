"use client";
import Link from "next/link";
import {
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import { isMotionReduced } from "@/shared/lib/motion-preference";

let origin: { path: string; box: DOMRect; image: string; at: number } | null =
  null;

// Capture only on real, same-tab navigations. Never delay the router for animation.
export function ProjectLink(props: ComponentProps<typeof Link>) {
  const anchor = useRef<HTMLAnchorElement>(null);
  return (
    <Link
      {...props}
      ref={anchor}
      onNavigate={() => {
        origin = null;
        const link = anchor.current;
        if (!link || link.hash || isMotionReduced()) return;
        const preview = link
          .closest("article")
          ?.querySelector(".project-card-preview");
        if (!preview) return;
        const box = preview.getBoundingClientRect();
        if (box.bottom <= 0 || box.top >= innerHeight) return;
        origin = {
          path: link.pathname,
          box,
          image: preview.querySelector("img")?.currentSrc ?? "",
          at: performance.now(),
        };
      }}
    />
  );
}

export function ProjectHeroMedia({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const start = origin;
    const element = ref.current;
    if (!element || isMotionReduced() || !element.animate) return;
    let animation: Animation | undefined;
    const frame = requestAnimationFrame(() => {
      origin = null;
      const end = element.getBoundingClientRect();
      if (
        !end.width ||
        !end.height ||
        end.top >= innerHeight ||
        end.bottom <= 0
      )
        return;
      const move =
        start &&
        start.path === location.pathname &&
        performance.now() - start.at < 1600;
      const from = move
        ? `translate(${start.box.x - end.x}px,${start.box.y - end.y}px) scale(${start.box.width / end.width},${start.box.height / end.height})`
        : "translateX(20px)";
      const timing = { duration: 520, easing: "cubic-bezier(.22,1,.36,1)" };
      animation = element.animate(
        [
          { transform: from, opacity: move ? 1 : 0 },
          { transform: "none", opacity: 1 },
        ],
        timing,
      );
      if (move && start.image) {
        const cover = new Image();
        cover.alt = "";
        cover.src = start.image;
        cover.className =
          "pointer-events-none absolute inset-0 size-full object-cover";
        element.append(cover);
        const fade = cover.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 380,
          delay: 110,
          fill: "both",
        });
        fade.onfinish = () => cover.remove();
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      animation?.cancel();
    };
  }, []);
  return (
    <div
      ref={ref}
      className="relative origin-top-left overflow-hidden rounded-xl border border-border/60 bg-card shadow-2xl shadow-black/10"
    >
      {children}
    </div>
  );
}
