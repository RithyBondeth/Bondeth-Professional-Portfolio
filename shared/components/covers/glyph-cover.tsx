"use client";

// Adapted from PrequelUI Animate Glyph Field (MIT) — https://prequeluianimate.terravidhal.me
import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import { canvasBudget, lightCanvas } from "@/shared/lib/canvas-budget";
import { useReducedMotion } from "@/shared/hooks/use-reduced-motion";
import { coverColor, glyphs, glyphIndex, glow, scanner } from "./artwork";
import styles from "./glyph-cover.module.css";

type Point = { x: number; y: number; at: number };
type Pulse = Point & { strength: number };

export function GlyphCover({
  slug,
  kind = "blog",
  children,
}: {
  slug: string;
  kind?: "blog" | "project" | "lab";
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const host = root.current;
    if (!host || reduced) return;
    const canvas = host.querySelector("canvas")!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const budget = canvasBudget(30, 20);
    let frame = 0,
      last = 0,
      time = 0,
      nextPulse = 0,
      epoch = -1;
    let visible = false,
      width = 0,
      height = 0,
      sigma = 0;
    let trail: Point[] = [],
      pulses: Pulse[] = [];
    const cells: { x: number; y: number; base: number; char: string }[] = [];
    const resize = () => {
      width = host.clientWidth;
      height = host.clientHeight;
      if (!visible || !width || !height) return;
      const dpr = Math.min(
        window.devicePixelRatio || 1,
        lightCanvas() ? 1.25 : 2,
      );
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font =
        "12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      sigma = Math.max(70, Math.min(width, height) * 0.16);
      cells.length = 0;
      epoch = -1;
      for (let y = 9; y < height + 9; y += 18) {
        for (let x = 4.8; x < width + 4.8; x += 9.6) {
          cells.push({
            x,
            y,
            base:
              0.05 +
              0.5 * glow(x - width * 0.5, y - height * 0.46, sigma * 1.8),
            char: "",
          });
        }
      }
    };

    // Keep the rendered cover in place while the page is moving.
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (
        last &&
        (document.documentElement.hasAttribute("data-scrolling") ||
          now - last < budget.interval)
      )
        return;
      const started = performance.now();
      time += last ? Math.min(100, now - last) : 0;
      last = now;
      const scan = scanner(width, height, time);
      if (time >= nextPulse) {
        pulses.push({ ...scan, at: time, strength: 0.95 });
        nextPulse = time + 2400;
      }
      trail = trail.filter((p) => time - p.at < 760);
      pulses = pulses.filter((p) => time - p.at < 4200);
      const tick = Math.floor(time / 720);
      const dark = document.documentElement.dataset.theme === "dark";
      const base = dark ? "#e9e7e2" : "#2b2930";
      const accent = dark && kind !== "project" ? "#ed966b" : coverColor(slug);
      ctx.clearRect(0, 0, width, height);
      for (const [i, cell] of cells.entries()) {
        const { x, y } = cell;
        if (epoch !== tick) cell.char = glyphs[glyphIndex(i, tick)];
        let value = cell.base + 0.85 * glow(x - scan.x, y - scan.y, sigma);
        for (const p of trail) {
          const fade = 1 - (time - p.at) / 760;
          value += 0.62 * fade * fade * glow(x - p.x, y - p.y, 41);
        }
        // A wave changes only the brightness of existing letters.
        for (const p of pulses) {
          const age = (time - p.at) / 4200;
          if (age < 0) continue;
          const radius = (620 * age) / (1 + 0.68 * age);
          const distance = Math.sqrt((x - p.x) ** 2 + (y - p.y) ** 2) - radius;
          if (Math.abs(distance) < 43)
            value +=
              Math.exp((-distance * distance) / 190) *
              Math.exp(-Math.max(0, age - 0.35) / 1.2) *
              p.strength;
        }
        if (value < 0.06) continue;
        ctx.globalAlpha = value < 0.18 ? 0.12 : value < 0.42 ? 0.34 : 0.88;
        ctx.fillStyle = value < 0.42 ? base : accent;
        ctx.fillText(cell.char, x, y);
      }
      budget.record(performance.now() - started);
      epoch = tick;
      if (!canvas.hasAttribute("data-active")) canvas.dataset.active = "";
    };
    const sync = () => {
      if (!visible || document.hidden) {
        cancelAnimationFrame(frame);
        frame = last = 0;
        trail = [];
        pulses = [];
        delete canvas.dataset.active;
        canvas.width = canvas.height = 0;
      } else if (!frame) {
        resize();
        frame = requestAnimationFrame(draw);
      }
    };
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const observer = new ResizeObserver(resize);
    intersection.observe(host);
    observer.observe(host);
    const point = (event: PointerEvent) => {
      if (
        !frame ||
        (event.target instanceof Element && event.target.closest("dialog"))
      )
        return;
      const rect = host.getBoundingClientRect();
      const p = {
        x: ((event.clientX - rect.left) * width) / rect.width,
        y: ((event.clientY - rect.top) * height) / rect.height,
        at: time,
      };
      if (event.type === "pointerdown") {
        pulses = [
          ...pulses.slice(-3),
          { ...p, strength: 1 },
          { ...p, at: time + 70, strength: 0.6 },
        ];
      } else {
        const previous = trail.at(-1);
        if (!previous || Math.hypot(p.x - previous.x, p.y - previous.y) >= 18)
          trail = [...trail.slice(-13), p];
      }
    };
    document.addEventListener("visibilitychange", sync);
    host.addEventListener("pointermove", point, { passive: true });
    host.addEventListener("pointerdown", point, { passive: true });
    return () => {
      visible = false;
      sync();
      intersection.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      host.removeEventListener("pointermove", point);
      host.removeEventListener("pointerdown", point);
    };
  }, [slug, kind, reduced]);
  return (
    <div className={styles.field} data-cover={slug} data-detail="" ref={root}>
      <Image
        src={`/api/covers/${kind}-${slug}?v=3`}
        fill
        unoptimized
        alt=""
        loading="eager"
        className={styles.art}
      />
      <canvas aria-hidden="true" width="0" height="0" />
      {children}
    </div>
  );
}
