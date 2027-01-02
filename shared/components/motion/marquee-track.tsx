"use client";

import { cn } from "@/shared/lib/utils";
import { useEffect, useRef } from "react";

/**
 * Scrolls its children horizontally in an infinite loop and changes speed on
 * hover — the children must be duplicated by the caller for a seamless wrap.
 */
export function MarqueeTrack(props: {
  children: React.ReactNode;
  /** "rtl" scrolls right-to-left, "ltr" scrolls left-to-right */
  direction?: "rtl" | "ltr";
  /** seconds per full loop */
  duration?: number;
  gap?: number;
  className?: string;
}) {
  const {
    children,
    direction = "rtl",
    duration = 30,
    gap = 12,
    className,
  } = props;

  return (
    <div className={cn("overflow-hidden", className)}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap,
          width: "max-content",
          willChange: "transform",
          animation: `marquee-${direction} ${duration}s linear infinite`,
        }}
        className="marquee-track"
      >
        {children}
      </div>
    </div>
  );
}

type Drag = {
  id: number;
  animation: Animation;
  duration: number;
  msPerPixel: number;
  start: number;
  x: number;
  time: number;
  velocity: number;
  moved: boolean;
};

// Both copies have identical widths. Wrap the animation clock instead of
// translating the track separately, so automatic playback keeps the same phase.
function shift({ animation, duration, msPerPixel }: Drag, pixels: number) {
  const time = Number(animation.currentTime) + pixels * msPerPixel;
  animation.currentTime = ((time % duration) + duration) % duration;
}

export function MarqueeRegion({
  children,
  draggable = false,
}: {
  children: React.ReactNode;
  draggable?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const region = ref.current!;
    let drag: Drag | undefined;
    let frame = 0;
    let gliding = false;
    const tracks = Array.from(
      region.querySelectorAll<HTMLElement>(".marquee-track"),
    );

    // Ease from the current speed, including when a new gesture interrupts a glide.
    function ramp(target: number, duration: number, released?: Drag) {
      cancelAnimationFrame(frame);
      const animations = tracks
        .flatMap((track) => track.getAnimations())
        .map((animation) => ({ animation, initial: animation.playbackRate }));
      if (!animations.length) return;
      gliding = !!released;
      const start = performance.now();
      let previous = 0;
      function tick(now: number) {
        const elapsed = Math.max(0, now - start);
        const t = Math.min(1, elapsed / duration);
        const ease = t * t * (3 - 2 * t);
        for (const { animation, initial } of animations) {
          animation.playbackRate = initial + (target - initial) * ease;
        }
        if (released && released.animation.playState !== "idle") {
          // Integrate exponentially decaying swipe velocity in pixels per ms.
          const decay = 165;
          shift(
            released,
            released.velocity *
              decay *
              (Math.exp(-previous / decay) - Math.exp(-elapsed / decay)),
          );
          previous = elapsed;
        }
        if (t < 1) frame = requestAnimationFrame(tick);
        else gliding = false;
      }
      frame = requestAnimationFrame(tick);
    }
    function enter(e: PointerEvent) {
      if (e.pointerType === "mouse" && !drag) ramp(0, 450);
    }
    function leave(e: PointerEvent) {
      // Releasing pointer capture outside the region also fires pointerleave.
      if (e.pointerType === "mouse" && !drag && !gliding) ramp(1, 550);
    }
    function down(e: PointerEvent) {
      if (
        !draggable ||
        drag ||
        !e.isPrimary ||
        e.button !== 0 ||
        !(e.target instanceof Element)
      )
        return;
      const track = tracks.find((el) =>
        el.parentElement?.contains(e.target as Node),
      );
      const animation = track?.getAnimations()[0];
      if (!track || !(animation instanceof CSSAnimation)) return;
      const width = track.getBoundingClientRect().width / 2;
      if (!width) return;
      const duration = Number(animation.effect?.getComputedTiming().duration);
      const sign = animation.animationName === "marquee-ltr" ? 1 : -1;
      drag = {
        id: e.pointerId,
        animation,
        duration,
        msPerPixel: (sign * duration) / width,
        start: e.clientX,
        x: e.clientX,
        time: e.timeStamp,
        velocity: 0,
        moved: false,
      };
      if (!e.target.closest("a")) region.setPointerCapture(e.pointerId);
    }
    function move(e: PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return;
      if (!drag.moved) {
        if (Math.abs(e.clientX - drag.start) < 4) return;
        region.setPointerCapture(e.pointerId);
        drag.moved = true;
        gliding = false;
        region.dataset.dragging = "";
        cancelAnimationFrame(frame);
        for (const track of tracks)
          for (const animation of track.getAnimations())
            animation.playbackRate = 0;
      }
      const dx = e.clientX - drag.x;
      const dt = Math.max(1, e.timeStamp - drag.time);
      const speed = Math.max(-2.5, Math.min(2.5, dx / dt));
      drag.velocity += (speed - drag.velocity) * (1 - Math.exp(-dt / 32));
      drag.x = e.clientX;
      drag.time = e.timeStamp;
      shift(drag, dx);
    }
    function release(e: PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return;
      const released = drag;
      drag = undefined;
      delete region.dataset.dragging;
      if (!released.moved) return;
      if (e.type !== "pointerup") released.velocity = 0;
      else
        released.velocity *= Math.exp(
          -Math.max(0, e.timeStamp - released.time - 24) / 45,
        );
      ramp(1, 800, released);
    }
    const controller = new AbortController();
    const options = { signal: controller.signal };
    region.addEventListener("pointerenter", enter, options);
    region.addEventListener("pointerleave", leave, options);
    region.addEventListener("focusin", () => ramp(0, 300), options);
    region.addEventListener("focusout", () => ramp(1, 450), options);
    if (draggable) {
      region.addEventListener("pointerdown", down, options);
      region.addEventListener("pointermove", move, options);
      region.addEventListener("pointerup", release, options);
      region.addEventListener("pointercancel", release, options);
      region.addEventListener("lostpointercapture", release, options);
      region.dataset.draggable = "";
    }
    return () => {
      delete region.dataset.draggable;
      cancelAnimationFrame(frame);
      controller.abort();
    };
  }, [draggable]);
  return <div ref={ref}>{children}</div>;
}
