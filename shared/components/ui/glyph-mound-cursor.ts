import type { GlyphWord } from "./glyph-mound-motion";

type Offset = { x: number; y: number; vx: number; vy: number };
const symbols = ["+", "•", "%", "∗", ":", "/", "#", "×"];

// Keep pointer dynamics independent of the scroll timeline. Offsets belong
// to the sampled ink, so spilled grains can return to their exact origins.
export function createGlyphCursor(
  root: HTMLElement,
  phrases: HTMLElement[],
  wake: () => void,
) {
  let pointer: { x: number; y: number } | undefined;
  let x = 0,
    y = 0,
    radius = 0,
    strength = 0;
  let moving = false;
  let offsets = new WeakMap<object, Offset>();

  function leave() {
    if (!pointer) return;
    pointer = undefined;
    wake();
  }
  function move(event: PointerEvent) {
    if (
      event.pointerType !== "mouse" ||
      event.buttons ||
      (event.target instanceof Element && event.target.closest("button"))
    ) {
      leave();
      return;
    }
    pointer = { x: event.clientX, y: event.clientY };
    wake();
  }

  function reset() {
    pointer = undefined;
    moving = false;
    strength = radius = 0;
    offsets = new WeakMap();
    for (const phrase of phrases) phrase.style.removeProperty("mask-image");
  }

  function update(dt: number) {
    let following = false;
    if (!pointer && !strength && !moving) return;
    if (pointer) {
      const rect = root.getBoundingClientRect();
      const px = pointer.x - rect.left,
        py = pointer.y - rect.top;
      if (px < 0 || py < 0 || px > rect.width || py > rect.height) {
        pointer = undefined;
      } else {
        const follow = strength ? 1 - Math.exp(-dt * 42) : 1;
        x += (px - x) * follow;
        y += (py - y) * follow;
        following = Math.abs(px - x) + Math.abs(py - y) > 0.2;
        radius = Math.min(
          66,
          Math.max(23, parseFloat(getComputedStyle(root).fontSize) * 0.82),
          rect.width * 0.42,
        );
      }
    }
    const target = pointer ? 1 : 0;
    strength += (target - strength) * (1 - Math.exp(-dt * (pointer ? 24 : 12)));
    if (Math.abs(target - strength) < 0.005) strength = target;
    moving = following || strength !== target;
    const mask = strength
      ? `radial-gradient(circle ${radius}px at ${x}px ${y + 16}px, rgb(0 0 0 / ${1 - strength}) 0% 28%, #000 100%)`
      : "";
    for (const phrase of phrases) phrase.style.maskImage = mask;
  }

  function draw(ctx: CanvasRenderingContext2D, words: GlyphWord[], dt: number) {
    if (!strength && !moving && !radius) return;
    const step = Math.min(0.032, dt);
    ctx.save();
    ctx.font = `600 ${Math.max(7, Math.min(11, radius * 0.18))}px monospace`;
    ctx.textAlign = "center";
    for (const word of words) {
      const opacity = Number(word.node.style.opacity || 1);
      for (const grain of word.grains) {
        const dx = grain.x - x,
          dy = grain.y - y;
        const dist = Math.hypot(dx, dy);
        let state = offsets.get(grain);
        if (!state && (!strength || dist >= radius)) continue;
        if (!state) {
          state = { x: 0, y: 0, vx: 0, vy: 0 };
          offsets.set(grain, state);
        }
        const falloff = Math.max(0, 1 - dist / radius);
        const force = strength * falloff * radius * (0.42 + grain.seed * 1.08);
        const theta = Math.atan2(dy, dx) + (grain.bend - 0.5) * 1.72;
        const tx = Math.cos(theta) * force;
        const ty = Math.sin(theta) * force * 0.85;
        // Exact damped spring step with a slightly different frequency for
        // each grain. The response stays consistent across refresh rates.
        const k = 18 + grain.offset * 10;
        const decay = Math.exp(-k * step);
        const ax = state.vx + k * (state.x - tx);
        const ay = state.vy + k * (state.y - ty);
        state.x = tx + (state.x - tx + ax * step) * decay;
        state.y = ty + (state.y - ty + ay * step) * decay;
        state.vx = (state.vx - k * ax * step) * decay;
        state.vy = (state.vy - k * ay * step) * decay;
        const speed = Math.hypot(state.vx, state.vy);
        if (speed > 1 || Math.hypot(tx - state.x, ty - state.y) > 0.08)
          moving = true;
        else if (!force) {
          offsets.delete(grain);
          continue;
        }
        const px = grain.x + state.x,
          py = grain.y + state.y;
        const alpha = opacity * Math.min(1, Math.hypot(state.x, state.y) / 5);
        if (speed > 45) {
          ctx.globalAlpha = alpha * 0.36;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - state.vx * 0.018, py - state.vy * 0.018);
          ctx.stroke();
        }
        ctx.globalAlpha = alpha * (0.62 + 0.38 * grain.seed);
        if (grain.bend < 0.18) {
          ctx.fillText(
            symbols[Math.floor(grain.seed * symbols.length)],
            px,
            py,
          );
        } else {
          const size = (1 + grain.offset) * Math.min(1.8, radius / 38);
          ctx.fillRect(px - size / 2, py - size / 2, size, size);
        }
      }
    }
    ctx.restore();
    if (!moving && !strength) reset();
  }

  root.addEventListener("pointermove", move, { passive: true });
  root.addEventListener("pointerleave", leave);
  root.addEventListener("pointercancel", leave);
  root.addEventListener("pointerdown", leave);
  window.addEventListener("blur", leave);
  return {
    update,
    draw,
    reset,
    get active() {
      return !!pointer || !!strength || moving;
    },
    get moving() {
      return moving;
    },
    // Deflect particles that are already in flight during a scroll dissolve.
    repel(px: number, py: number) {
      if (!strength) return 0;
      const distance = Math.max(1, Math.hypot(px - x, py - y));
      return (Math.max(0, radius - distance) * strength * 0.8) / distance;
    },
    get x() {
      return x;
    },
    get y() {
      return y;
    },
    dispose() {
      reset();
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("pointercancel", leave);
      root.removeEventListener("pointerdown", leave);
      window.removeEventListener("blur", leave);
    },
  };
}
