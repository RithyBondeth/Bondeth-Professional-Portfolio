"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type MouseEvent,
} from "react";

export const FULLSCREEN_PANEL_WIDTH = 768;
type Position = { x: number; y: number };

type Dock = {
  horizontal: "left" | "right";
  vertical: "top" | "bottom";
};

function calculateDocking(
  x: number,
  y: number,
  width: number,
  height: number,
  viewportWidth: number,
  viewportHeight: number,
): { dock: Dock; shift: Position } {
  const dock: Dock = {
    horizontal: x + width / 2 < viewportWidth / 2 ? "left" : "right",
    vertical: y + height / 2 < viewportHeight / 2 ? "top" : "bottom",
  };

  if (viewportWidth < FULLSCREEN_PANEL_WIDTH) {
    return { dock, shift: { x: 0, y: 0 } };
  }

  const margin = 12;
  const panelWidth = Math.min(388, viewportWidth - 32);
  const panelHeight = Math.min(540, viewportHeight - 112);
  const naturalLeft = dock.horizontal === "left" ? x : x + width - panelWidth;
  const naturalTop = dock.vertical === "top" ? y : y + height - panelHeight;
  const naturalRight = naturalLeft + panelWidth;
  const naturalBottom = naturalTop + panelHeight;
  const shiftX =
    naturalLeft < margin
      ? margin - naturalLeft
      : naturalRight > viewportWidth - margin
        ? viewportWidth - margin - naturalRight
        : 0;
  const shiftY =
    naturalTop < margin
      ? margin - naturalTop
      : naturalBottom > viewportHeight - margin
        ? viewportHeight - margin - naturalBottom
        : 0;

  return { dock, shift: { x: shiftX, y: shiftY } };
}

// Keep position and pointer capture independent of the lazy chat panel.
export function useLauncher(toggle: () => void) {
  const ref = useRef<HTMLElement>(null);
  const drag = useRef<{
    id: number;
    left: number;
    top: number;
    x: number;
    y: number;
  } | null>(null);
  const moved = useRef(false);
  const [phase, setPhase] = useState<"drag" | "land">();
  const [position, setPosition] = useState<Position | null>(null);
  const [dock, setDock] = useState<Dock>({
    horizontal: "right",
    vertical: "bottom",
  });
  const [shift, setShift] = useState({ x: 0, y: 0 });
  function move(left: number, top: number) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect?.width) return;
    const { width, height } = rect;
    const x = Math.max(12, Math.min(left, window.innerWidth - width - 12));
    const y = Math.max(12, Math.min(top, window.innerHeight - height - 12));
    const next = calculateDocking(
      x,
      y,
      width,
      height,
      window.innerWidth,
      window.innerHeight,
    );
    setPosition({ x, y });
    setDock(next.dock);
    setShift(next.shift);
  }
  useEffect(() => {
    if (!position) return;
    const resize = () => move(position.x, position.y);
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [position]);
  useEffect(() => {
    if (phase !== "land") return;
    const timer = window.setTimeout(() => setPhase(undefined), 600);
    return () => window.clearTimeout(timer);
  }, [phase]);

  function stop(e: PointerEvent<HTMLButtonElement>) {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    if (moved.current) setPhase("land");
  }
  const events = {
    "data-carry": phase,
    onPointerDown(e: PointerEvent<HTMLButtonElement>) {
      const rect = ref.current?.getBoundingClientRect();
      if (!rect || !e.isPrimary || e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      moved.current = false;
      drag.current = {
        id: e.pointerId,
        left: rect.left,
        top: rect.top,
        x: e.clientX,
        y: e.clientY,
      };
    },
    onPointerMove(e: PointerEvent<HTMLButtonElement>) {
      const start = drag.current;
      if (!start || start.id !== e.pointerId) return;
      const dx = e.clientX - start.x,
        dy = e.clientY - start.y;
      if (!moved.current && Math.hypot(dx, dy) < 5) return;
      moved.current = true;
      setPhase("drag");
      move(start.left + dx, start.top + dy);
    },
    onPointerUp: stop,
    onPointerCancel: stop,
    onLostPointerCapture: stop,
    onClick(e: MouseEvent<HTMLButtonElement>) {
      if (!moved.current || e.detail === 0) toggle();
      moved.current = false;
    },
  };
  const style: CSSProperties | undefined = position
    ? ({
        left: position.x,
        top: position.y,
        right: "auto",
        bottom: "auto",
        "--panel-shift-x": shift.x + "px",
        "--panel-shift-y": shift.y + "px",
      } as CSSProperties)
    : undefined;
  const attach = useCallback((element: HTMLElement | null) => {
    ref.current = element;
  }, []);
  return { attach, style, dock, events, dragging: phase === "drag" };
}
export type Launcher = ReturnType<typeof useLauncher>;
