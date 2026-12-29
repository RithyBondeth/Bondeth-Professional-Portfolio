"use client";

import { useEffect, useRef } from "react";
import "./tile-scrollbar.css";

const columns = 3,
  rows = 8,
  count = columns * rows,
  compactColumns = 8;
const tileSize = 30,
  gap = 5,
  idleMs = 1500,
  offset = 112;

type Section = { label: string; top: number; target: number };

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

export function TileScrollbar({
  label,
  introLabel,
  hint,
}: {
  label: string;
  introLabel: string;
  hint: string;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const trayRef = useRef<HTMLDivElement | null>(null);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const tipNameRef = useRef<HTMLSpanElement | null>(null);
  const tipPctRef = useRef<HTMLSpanElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const pctRef = useRef<HTMLSpanElement | null>(null);
  const hintRef = useRef<HTMLParagraphElement | null>(null);
  const tileRefs = useRef<(HTMLDivElement | null)[]>([]);

  // The host page's scrollbar is hidden by attribute rather than by a bare
  // `html { }` rule, so nothing leaks into a page that does not mount this.
  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute("data-tsb-hide-scrollbar", "");
    return () => html.removeAttribute("data-tsb-hide-scrollbar");
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const tray = trayRef.current;
    const tip = tipRef.current;
    if (!root || !stage || !tray || !tip) return;

    const main = root.closest("main")!;
    const body = main.querySelector("[data-tile-content]");
    const doc = (document.scrollingElement ||
      document.documentElement) as HTMLElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const compactMq = matchMedia("(max-width: 1023px), (max-height: 620px)");

    let secs: Section[] = [];
    let meta: { section: number; starts: number }[] = [];
    let viewH = 0;
    let max = 0;
    let compact = false;
    let cols = columns;
    let current = -1;
    let hot = -1;
    let hovering = false;
    let drag: { x: number; y: number; moved: boolean; tile: number } | null =
      null;
    let kbIndex: number | null = null;
    let kbTime = 0;
    let idleTimer = 0;

    /* ---- Idle: the tray softens back into the page when you are not using it ---- */

    const wake = () => {
      if (root.dataset.awake !== "true") root.dataset.awake = "true";
      clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        if (hovering || drag || tray.matches(":focus-visible")) return;
        root.dataset.awake = "false";
      }, idleMs);
    };

    /* ---- Geometry ---- */

    const sectionAt = (scrollTop: number) => {
      const line = scrollTop + viewH * 0.35;
      let active = -1;
      secs.forEach((s, i) => {
        if (s.top <= line) active = i;
      });
      return active;
    };

    const layout = () => {
      viewH = doc.clientHeight;
      max = Math.max(0, doc.scrollHeight - viewH);
      root.hidden = max < 2;
      if (root.hidden) return;

      compact = compactMq.matches;
      cols = Math.max(1, Math.round(compact ? compactColumns : columns));
      const tile = compact
        ? Math.min(
            20,
            Math.max(14, Math.floor((innerWidth - 176) / compactColumns)),
          )
        : tileSize;
      const g = compact ? Math.max(2, Math.round(gap * 0.8)) : gap;
      const pad = compact ? 4 : 10;

      root.dataset.ready = "";
      root.dataset.compact = String(compact);
      tray.style.setProperty("--tsb-cols", String(cols));
      tray.style.setProperty("--tsb-tile", tile + "px");
      tray.style.setProperty("--tsb-gap", g + "px");
      tray.style.setProperty("--tsb-pad", pad + "px");

      // The tray is tilted, so its footprint on the page is wider and shorter
      // than its own box. Start from the projected bounding box; `fit` below
      // corrects whatever this misses.
      const rowsNow = Math.ceil(count / cols);
      const trayW = cols * tile + (cols - 1) * g + pad * 2;
      const trayH = rowsNow * tile + (rowsNow - 1) * g + pad * 2;
      const rx = ((compact ? 48 : 46) * Math.PI) / 180;
      const rz = ((compact ? 6 : 12) * Math.PI) / 180;
      const estW = Math.ceil(
        trayW * Math.cos(rz) + trayH * Math.cos(rx) * Math.sin(rz) + 12,
      );
      const estH = Math.ceil(
        trayH * Math.cos(rx) * Math.cos(rz) +
          trayW * Math.sin(rz) +
          (compact ? 0 : 12),
      );
      stage.style.width = estW + "px";
      stage.style.height = estH + "px";

      const scrollTop = doc.scrollTop;
      const nodes = body
        ? body.querySelectorAll("h2, h3[id^='project-']")
        : main.querySelectorAll(".prose :is(h2,h3)[id]");
      secs = [];
      for (const node of nodes) {
        if (!node.getClientRects().length || node.closest("dialog")) continue;
        const top = node.getBoundingClientRect().top + scrollTop;
        const accessible = node.cloneNode(true) as Element;
        accessible
          .querySelectorAll('[aria-hidden="true"]')
          .forEach((el) => el.remove());
        const label = accessible.textContent.trim();
        if (label)
          secs.push({ label, top, target: clamp(top - offset, 0, max) });
      }
      // Side-by-side lab panels share a single vertical scroll destination.
      secs.sort((a, b) => a.top - b.top);
      secs = secs.filter(
        (section, i) => i === 0 || section.top - secs[i - 1].top > 12,
      );

      meta = tileRefs.current.map((el, index) => {
        const lo = (index / count) * max;
        const hi = ((index + 1) / count) * max;
        const last = index === count - 1;
        const starts = secs.findIndex(
          (s) => s.target >= lo && (s.target < hi || (last && s.target <= hi)),
        );
        const section = starts >= 0 ? starts : sectionAt((lo + hi) / 2);
        if (el) {
          el.dataset.alt = String(section % 2 !== 0);
          el.dataset.start = String(starts >= 0);
        }
        return { section, starts };
      });

      current = -1;
      update();
      fit(estW, estH);
    };

    // The tilt, the lift on the raised tile and the rise are all applied by CSS,
    // so the only footprint worth trusting is the one the browser reports. The
    // stage does not clip, but the caption sits under it in flow — an estimate
    // that runs short puts the tray on top of its own label, which is exactly
    // what a tall narrow tray does.
    const fit = (estW: number, estH: number) => {
      const t = tray.getBoundingClientRect();
      const s = stage.getBoundingClientRect();
      const dx = Math.max(0, s.left - t.left, t.right - s.right);
      const dy = Math.max(0, s.top - t.top, t.bottom - s.bottom);
      if (dx > 0.5) stage.style.width = Math.ceil(estW + dx * 2) + "px";
      if (!compact && dy > 0.5)
        stage.style.height = Math.ceil(estH + dy * 2) + "px";
    };

    /* ---- Render scroll position ---- */

    const update = () => {
      if (root.hidden) return;
      const st = doc.scrollTop;
      const p = max ? clamp(st / max, 0, 1) : 0;
      const cur = Math.min(count - 1, Math.floor(p * count));
      const fill = (p * count - cur) * 100;

      if (cur !== current) {
        tileRefs.current.forEach((el, i) => {
          if (el)
            el.dataset.state = i < cur ? "done" : i === cur ? "now" : "todo";
        });
        current = cur;
      }
      tileRefs.current[cur]?.style.setProperty(
        "--tsb-fill",
        fill.toFixed(1) + "%",
      );

      let sec = sectionAt(st);
      if (p > 0.999 && secs.length) sec = secs.length - 1;
      const name = sec >= 0 ? secs[sec].label : introLabel;
      const pct = Math.round(p * 100);

      if (labelRef.current && labelRef.current.textContent !== name)
        labelRef.current.textContent = name;
      if (pctRef.current && pctRef.current.textContent !== pct + "%")
        pctRef.current.textContent = pct + "%";
      const valueText = pct + "%, " + name;
      if (tray.getAttribute("aria-valuetext") !== valueText) {
        tray.setAttribute("aria-valuenow", String(pct));
        tray.setAttribute("aria-valuetext", valueText);
      }

      wake();
    };

    /* ---- Scrolling ---- */

    const scrollToTop = (top: number, smooth: boolean) => {
      window.scrollTo({
        top: clamp(top, 0, max),
        behavior: smooth && !reduce.matches ? "smooth" : "auto",
      });
    };
    const scrollToProgress = (p: number, smooth: boolean) =>
      scrollToTop(p * max, smooth);
    const goToTile = (index: number, smooth: boolean) => {
      const m = meta[index];
      if (m && m.starts >= 0) scrollToTop(secs[m.starts].target, smooth);
      else scrollToProgress(index / count, smooth);
    };

    /* ---- Tooltip ---- */

    const placeTip = (index: number) => {
      const el = tileRefs.current[index];
      if (!el) return;
      const r = el.getBoundingClientRect();
      const t = tray.getBoundingClientRect();
      if (compact) {
        const edge = tip.offsetWidth / 2 + 12;
        tip.style.left =
          clamp(r.left + r.width / 2, edge, innerWidth - edge) + "px";
        tip.style.top = t.top - 14 + "px";
        tip.style.transform = "translate(-50%, -100%)";
      } else {
        tip.style.left = t.left - 14 + "px";
        tip.style.top = r.top + r.height / 2 + "px";
        tip.style.transform = "translate(-100%, -50%)";
      }
    };

    const setHot = (index: number) => {
      if (index === hot) return;

      tileRefs.current[hot]?.removeAttribute("data-hot");
      if (index >= 0) tileRefs.current[index]?.setAttribute("data-hot", "true");
      hot = index;
      if (index < 0) {
        tip.dataset.on = "false";
        return;
      }
      const s = secs[meta[index]?.section ?? -1];
      if (tipNameRef.current)
        tipNameRef.current.textContent = s ? s.label : introLabel;
      if (tipPctRef.current) {
        const progress =
          meta[index].starts >= 0 && s ? s.target / max : index / count;
        tipPctRef.current.textContent = Math.round(progress * 100) + "%";
      }
      placeTip(index);
      tip.dataset.on = "true";
    };

    /* ---- Pointer ---- */

    const tileAt = (x: number, y: number) => {
      const el = document.elementFromPoint(x, y);
      const tileEl =
        el instanceof Element ? el.closest<HTMLElement>(".tsb-tile") : null;
      return tileEl && tray.contains(tileEl)
        ? Number(tileEl.dataset.index)
        : -1;
    };

    const leave = () => {
      hovering = false;
      setHot(-1);
      wake();
    };

    const onEnter = () => {
      hovering = true;
      wake();
    };
    const onLeave = () => {
      if (!drag) leave();
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || !e.isPrimary) return;
      tray.setPointerCapture(e.pointerId);
      const tile = tileAt(e.clientX, e.clientY);
      drag = { x: e.clientX, y: e.clientY, moved: false, tile };
      hovering = true;
      setHot(tile);
      wake();
    };

    const onMove = (e: PointerEvent) => {
      if (!e.isPrimary) return;
      // pointerenter does not re-fire when the tray moves under a stationary
      // cursor, so enter alone is not enough to keep the tray awake.
      hovering = true;
      wake();
      const tile = tileAt(e.clientX, e.clientY);
      if (drag) {
        if (
          !drag.moved &&
          Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 4
        ) {
          drag.moved = true;
          root.dataset.dragging = "true";
        }
        if (drag.moved && tile >= 0) {
          // Scrub continuously: where you are across the tile refines the jump.
          const r = tileRefs.current[tile]!.getBoundingClientRect();
          const frac = clamp((e.clientX - r.left) / r.width, 0, 0.999);
          scrollToProgress((tile + frac) / count, false);
        }
      }
      if (tile >= 0 || !drag) setHot(tile);
    };

    const endDrag = (e: PointerEvent) => {
      drag = null;
      root.dataset.dragging = "false";
      if (tray.hasPointerCapture(e.pointerId))
        tray.releasePointerCapture(e.pointerId);
      const over = document.elementFromPoint(e.clientX, e.clientY);
      const stillOver =
        e.pointerType === "mouse" &&
        over instanceof Node &&
        tray.contains(over);
      if (stillOver) wake();
      else leave();
    };

    const onUp = (e: PointerEvent) => {
      if (!e.isPrimary) return;
      const d = drag;
      if (!d) return;
      if (!d.moved) {
        // A lifted tile can move away from the pointer before release.
        const target = d.tile >= 0 ? d.tile : tileAt(e.clientX, e.clientY);
        if (target >= 0) goToTile(target, true);
      }
      endDrag(e);
    };

    /* ---- Keyboard ---- */

    const onKey = (e: KeyboardEvent) => {
      const step = (
        {
          ArrowRight: 1,
          ArrowLeft: -1,
          ArrowDown: cols,
          ArrowUp: -cols,
        } as Record<string, number>
      )[e.key];
      const st = doc.scrollTop;

      if (step !== undefined) {
        // Chain quick presses even while a smooth scroll is still travelling.
        const recent = performance.now() - kbTime < 700;
        const base = recent && kbIndex !== null ? kbIndex : current;
        const next = clamp(base + step, 0, count - 1);
        kbIndex = next;
        kbTime = performance.now();
        scrollToProgress(next / count, true);
      } else if (e.key === "PageDown") scrollToTop(st + viewH * 0.9, true);
      else if (e.key === "PageUp") scrollToTop(st - viewH * 0.9, true);
      else if (e.key === "Home") scrollToTop(0, true);
      else if (e.key === "End") scrollToTop(max, true);
      else return;
      e.preventDefault();
    };

    /* ---- Wiring ---- */

    let scrollFrame = 0;
    const onScroll = () => {
      if (!scrollFrame) {
        scrollFrame = requestAnimationFrame(() => {
          scrollFrame = 0;
          update();
        });
      }
    };

    let disposed = false;
    let layoutFrame = 0;
    const relayout = () => {
      if (disposed) return;
      cancelAnimationFrame(layoutFrame);
      layoutFrame = requestAnimationFrame(layout);
    };

    const dismissHint = () => {
      if (hintRef.current) hintRef.current.dataset.gone = "true";
    };
    const onScrollHint = () => {
      if (scrollY > innerHeight * 0.6) dismissHint();
    };

    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("scroll", onScrollHint, { passive: true });
    addEventListener("resize", relayout);
    const ro = new ResizeObserver(relayout);
    ro.observe(document.body);
    const content = body ?? main.querySelector(".prose");
    if (content) ro.observe(content);
    compactMq.addEventListener("change", relayout);
    if (document.fonts) document.fonts.ready.then(relayout).catch(() => {});

    tray.addEventListener("pointerenter", onEnter);
    tray.addEventListener("pointerleave", onLeave);
    tray.addEventListener("pointermove", onMove);
    tray.addEventListener("pointerdown", onDown);
    tray.addEventListener("pointerup", onUp);
    tray.addEventListener("pointercancel", endDrag);
    tray.addEventListener("keydown", onKey);
    tray.addEventListener("focus", wake);
    tray.addEventListener("blur", wake);

    const hintEvents = ["pointerenter", "pointerdown", "focusin"] as const;
    hintEvents.forEach((type) =>
      root.addEventListener(type, dismissHint, { once: true }),
    );

    layout();

    return () => {
      disposed = true;
      cancelAnimationFrame(scrollFrame);
      cancelAnimationFrame(layoutFrame);
      clearTimeout(idleTimer);
      removeEventListener("scroll", onScroll);
      removeEventListener("scroll", onScrollHint);
      removeEventListener("resize", relayout);
      ro.disconnect();
      compactMq.removeEventListener("change", relayout);
      tray.removeEventListener("pointerenter", onEnter);
      tray.removeEventListener("pointerleave", onLeave);
      tray.removeEventListener("pointermove", onMove);
      tray.removeEventListener("pointerdown", onDown);
      tray.removeEventListener("pointerup", onUp);
      tray.removeEventListener("pointercancel", endDrag);
      tray.removeEventListener("keydown", onKey);
      tray.removeEventListener("focus", wake);
      tray.removeEventListener("blur", wake);
      hintEvents.forEach((type) => root.removeEventListener(type, dismissHint));
    };
  }, [introLabel]);

  return (
    <>
      <div
        ref={rootRef}
        className="tsb-root"
        data-awake="false"
        data-compact="false"
        data-dragging="false"
      >
        <div ref={stageRef} className="tsb-stage">
          <div
            ref={trayRef}
            className="tsb-tray"
            role="scrollbar"
            tabIndex={0}
            aria-label={label}
            aria-controls="main-content"
            aria-orientation="vertical"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={0}
          >
            {Array.from({ length: count }, (_, i) => (
              <div
                key={i}
                ref={(el) => {
                  tileRefs.current[i] = el;
                }}
                className="tsb-tile"
                data-index={i}
                data-state="todo"
              />
            ))}
          </div>
        </div>
        <p className="tsb-caption" aria-hidden="true">
          <span ref={labelRef} className="tsb-caption-name">
            {introLabel}
          </span>
          <span ref={pctRef} className="tsb-caption-pct">
            0%
          </span>
        </p>
        {hint ? (
          <p ref={hintRef} className="tsb-hint" data-gone="false">
            {hint}
          </p>
        ) : null}
      </div>
      <div ref={tipRef} className="tsb-tip" data-on="false" aria-hidden="true">
        <span ref={tipNameRef} />
        <span ref={tipPctRef} className="tsb-tip-pct" />
      </div>
    </>
  );
}
