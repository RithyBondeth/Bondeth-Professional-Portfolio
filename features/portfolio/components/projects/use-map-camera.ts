"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";

type Point = { x: number; y: number };
type View = Point & { scale: number };
const initial: View = { x: 0, y: 0, scale: 1 };
const clamp = (value: number, bound: number) =>
  Math.min(bound, Math.max(-bound, value));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const midpoint = (a: Point, b: Point) => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});

export function useMapCamera(expanded: boolean) {
  const viewport = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLOListElement>(null);
  const [view, setView] = useState(initial);
  const pointers = useRef(new Map<number, Point>());
  const moved = useRef(false);
  const origin = useRef<Point>({ x: 0, y: 0 });

  // Work in viewport pixels. Leave enough of the diagram visible to grab again.
  function move(scaleBy: number, anchor?: Point, dx = 0, dy = 0) {
    const frame = viewport.current,
      content = board.current;
    if (!frame || !content) return;
    const rect = frame.getBoundingClientRect();
    const x = anchor ? anchor.x - rect.left - rect.width / 2 : 0;
    const y = anchor ? anchor.y - rect.top - rect.height / 2 : 0;
    const width = content.offsetWidth,
      height = content.offsetHeight;
    setView((old) => {
      const scale = Math.min(4, Math.max(0.5, old.scale * scaleBy));
      const ratio = scale / old.scale;
      return {
        scale,
        x: clamp(
          x + (old.x - x) * ratio + dx,
          Math.max(0, (width * scale - rect.width) / 2) + rect.width * 0.28,
        ),
        y: clamp(
          y + (old.y - y) * ratio + dy,
          Math.max(0, (height * scale - rect.height) / 2) + rect.height * 0.28,
        ),
      };
    });
  }
  function reset() {
    const frame = viewport.current,
      content = board.current;
    const fit =
      frame && content
        ? Math.min(1, frame.clientHeight / content.offsetHeight)
        : 1;
    setView({ ...initial, scale: fit });
  }
  useEffect(() => {
    const frame = viewport.current;
    if (!frame) return;
    function wheel(event: WheelEvent) {
      // Leave normal document scrolling alone outside fullscreen.
      if (!expanded && !event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : 1);
      move(Math.exp(-clamp(delta, 120) * 0.002), {
        x: event.clientX,
        y: event.clientY,
      });
    }
    frame.addEventListener("wheel", wheel, { passive: false });
    const contacts = pointers.current;
    return () => {
      frame.removeEventListener("wheel", wheel);
      contacts.clear();
    };
  }, [expanded]);

  function release(e: PointerEvent) {
    pointers.current.delete(e.pointerId);
  }
  const handlers = {
    onPointerDown(e: PointerEvent<HTMLDivElement>) {
      const contacts = pointers.current;
      if (e.button !== 0 || contacts.size >= 2) return;
      const point = { x: e.clientX, y: e.clientY };
      if (!contacts.size) {
        moved.current = false;
        origin.current = point;
      } else moved.current = true;
      contacts.set(e.pointerId, point);
      // Capture on the original target so a tap still activates its button.
      (e.target as Element).setPointerCapture(e.pointerId);
    },
    onPointerMove(e: PointerEvent<HTMLDivElement>) {
      const contacts = pointers.current;
      const prev = contacts.get(e.pointerId);
      if (!prev) return;
      const now = { x: e.clientX, y: e.clientY };
      if (!moved.current && distance(now, origin.current) < 5) return;
      moved.current = true;
      const other = Array.from(contacts.values()).find(
        (point) => point !== prev,
      );
      contacts.set(e.pointerId, now);
      if (other) {
        const anchor = midpoint(prev, other);
        move(
          distance(now, other) / Math.max(1, distance(prev, other)),
          anchor,
          (now.x - prev.x) / 2,
          (now.y - prev.y) / 2,
        );
      } else move(1, undefined, now.x - prev.x, now.y - prev.y);
    },
    onPointerUp: release,
    onPointerCancel: release,
    onLostPointerCapture: release,
    onClickCapture(e: React.MouseEvent) {
      if (moved.current && e.detail) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
  };
  return { viewport, board, view, move, reset, handlers };
}
