"use client";

import { isMotionReduced } from "@/shared/lib/motion-preference";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Jumps to an in-page section using the browser's native, interruptible scroll.
 * Native scrolling preserves refresh restoration and avoids placing the whole
 * application inside a fixed, transformed wrapper.
 */
export function scrollToSection(id: string, animate = true) {
  const el = document.getElementById(id);
  if (!el) return false;
  const panel = el.closest("details");
  if (panel) panel.open = true;
  if (animate && el.matches("section")) {
    el.tabIndex = -1;
    el.focus({preventScroll:true});
  }
  el.scrollIntoView({ behavior: animate && !isMotionReduced() ? "smooth" : "auto", block: "start" });
  return true;
}

/**
 * Keeps the existing layout boundary while leaving scrolling native. The old
 * site-wide virtual scroller changed this wrapper to `position: fixed` during
 * hydration, which could blank restored/hash positions until GSAP refreshed.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // One passive signal for decorative effects. No React renders are needed while scrolling.
  useEffect(() => {
    const root = document.documentElement;
    let previousY = window.scrollY;
    let previousTime = performance.now();
    let timer = 0;
    const finish = () => {
      timer = 0;
      delete root.dataset.scrolling;
    };
    const scroll = () => {
      const now = performance.now();
      const y = window.scrollY;
      const dt = Math.min(40, Math.max(8, now - previousTime));
      const fast = Math.abs(y - previousY) > dt * 1.25;
      previousTime = now;
      previousY = y;
      // Keep the lighter treatment until momentum has fully settled.
      if (!timer) root.dataset.scrolling = fast ? "fast" : "";
      else if (fast && root.dataset.scrolling !== "fast")
        root.dataset.scrolling = "fast";
      window.clearTimeout(timer);
      timer = window.setTimeout(finish, 150);
    };
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", scroll);
      window.clearTimeout(timer);
      finish();
    };
  }, []);

  // Cross-route hash links can resolve before the destination section mounts.
  // Retry for a few frames; normal refresh restoration remains browser-owned.
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;

    let frame = 0;
    let attempts = 0;
    const findTarget = () => {
      // A visitor may already have followed another in-page link during hydration.
      const focused = document.activeElement;
      if (focused?.matches("section[tabindex='-1']") && focused.id !== hash) return;
      if (scrollToSection(hash, false) || attempts >= 4) return;
      attempts += 1;
      frame = requestAnimationFrame(findTarget);
    };
    frame = requestAnimationFrame(findTarget);
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return (
    <div id="smooth-wrapper" className="flex-1">
      <div id="smooth-content" className="min-h-full flex flex-col">
        {children}
      </div>
    </div>
  );
}
