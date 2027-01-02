import { createGlyphCursor } from "./glyph-mound-cursor";
// Adapts the glyph tiers and curved particle flight from @kedhareswer's
// Glyph Mound Voice Input. The destination is the actual typeset role.
const tiers = [".,:+-~", "1ij/|rxvt", "JUQ0Zmwpdb", "*#%8BMW@"];
const clamp = (v: number) => Math.max(0, Math.min(1, v));
function smooth(v: number) {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
}
function noise(i: number) {
  const n = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return n - Math.floor(n);
}

type Grain = {
  x: number;
  y: number;
  seed: number;
  offset: number;
  bend: number;
};
export type GlyphWord = { node: HTMLElement; grains: Grain[] };

// Sample the font once per layout, including kerning and Khmer shaping. The
// canvas only draws the moving grains. The final type stays native HTML.
function measure(word: HTMLElement, stage: DOMRect): GlyphWord {
  const box = word.getBoundingClientRect();
  const style = getComputedStyle(word);
  const mask = document.createElement("canvas");
  mask.width = Math.ceil(box.width);
  mask.height = Math.ceil(box.height);
  const ctx = mask.getContext("2d", { willReadFrequently: true });
  const grains: Grain[] = [];
  if (!ctx || !mask.width || !mask.height) return { node: word, grains };
  ctx.font = style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
  ctx.letterSpacing =
    style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
  const text = word.textContent ?? "";
  const metrics = ctx.measureText(text);
  const baseline =
    (box.height +
      (metrics.fontBoundingBoxAscent ?? metrics.actualBoundingBoxAscent) -
      (metrics.fontBoundingBoxDescent ?? metrics.actualBoundingBoxDescent)) /
    2;
  ctx.fillText(text, 0, baseline);
  const pixels = ctx.getImageData(0, 0, mask.width, mask.height).data;
  const pitch = Math.max(3, Math.round(box.height / 14));
  for (let y = 1; y < mask.height; y += pitch) {
    for (let x = 1; x < mask.width; x += pitch) {
      const i = y * mask.width + x;
      if (pixels[i * 4 + 3] > 70)
        grains.push({
          x: box.x - stage.x + x,
          y: box.y - stage.y + y,
          seed: noise(i),
          offset: noise(i + 19),
          bend: noise(i + 73),
        });
    }
  }
  return { node: word, grains };
}

export function animateGlyphs(root: HTMLElement) {
  const canvas = root.querySelector("canvas")!;
  const context = canvas.getContext("2d");
  const phrases = Array.from(
    root.querySelectorAll<HTMLElement>("[data-phrase]"),
  );
  if (!context || !phrases.length) return;
  const ctx = context;
  const rotating = phrases.length > 1;
  const heading = root.dataset.glyph === "heading";
  const name = root.dataset.glyph === "name";
  const prominent = rotating || name;
  const scrollLinked = heading || name;
  let width = 0,
    height = 0,
    center = 0,
    peak = 0;
  let words: GlyphWord[][] = [];
  let padding = 0;
  let upperEdge = false;

  let target = 0;
  let positionDirty = true;
  // On resume, keep the settled role on screen until its next handoff.
  const settled = phrases.findIndex(
    (phrase) => phrase.style.visibility === "visible",
  );
  let current = Math.max(0, settled),
    elapsed = 0,
    last = 0;
  let visible = false,
    finished = !scrollLinked && settled >= 0,
    ready = false,
    transitioning = false;
  let frame = 0,
    timer = 0;
  function wake() {
    if (visible && ready && !document.hidden && !frame)
      frame = requestAnimationFrame(draw);
  }
  const cursor = createGlyphCursor(root, phrases, wake);
  const count = phrases[0].querySelectorAll("[data-word]").length;
  const stagger = rotating
    ? 0.22
    : heading
      ? Math.min(0.068, 0.24 / Math.max(1, count - 1))
      : 0.095;
  const flight = rotating ? 0.64 : name ? 0.56 : heading ? 0.38 : 0.47;

  function layout() {
    const rect = root.getBoundingClientRect();
    const reuse =
      width === rect.width && height === rect.height && words.length > 0;
    if (reuse && canvas.width) return;
    width = rect.width;
    height = rect.height;
    if (!width || !height) return;
    const scale = Math.min(devicePixelRatio, scrollLinked ? 1.25 : 2);
    // Allow the outer arcs to spill past the text without moving its line box.
    padding = Math.min(34, height * 0.56);
    canvas.style.top = -padding + "px";
    canvas.style.height = height + 2 * padding + "px";
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round((height + 2 * padding) * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, padding * scale);
    // Keep the sampled letter positions between visits, not a full-size bitmap.
    if (reuse) return;
    peak = Math.min(height * 0.58, prominent ? 69 : heading ? 38 : 26);
    center = rotating ? Math.min(width * 0.45, 235) : width / 2;
    // A fling only needs the text nodes for opacity. Defer canvas readback
    // until a particle actually needs the letter mask, then reuse it.
    words = phrases.map((phrase) =>
      Array.from(
        phrase.querySelectorAll<HTMLElement>("[data-word]"),
        (node) => {
          let grains: Grain[] | undefined;
          return {
            node,
            get grains() {
              return (grains ??= measure(
                node,
                root.getBoundingClientRect(),
              ).grains);
            },
          };
        },
      ),
    );
  }
  // Mirror the launch point at the lower edge so the debris travels
  // toward the viewport interior regardless of scroll direction.
  function originY(y: number) {
    return scrollLinked && !upperEdge ? height - y : y;
  }
  function mound(t: number, amount: number) {
    const pitch = prominent && height > 55 ? 8 : 5;
    const radius = Math.min(width * 0.4, prominent ? 192 : heading ? 150 : 95);
    const tick = Math.floor(t * 12);
    const c = center + Math.sin(t * 5) * radius * 0.09;
    ctx.font = "600 " + (pitch + 2) + "px monospace";
    ctx.textAlign = "center";
    for (let col = -Math.floor(radius / pitch); col <= radius / pitch; col++) {
      const x = c + col * pitch;
      const d = (col * pitch) / radius;
      const ridge = Math.pow(1 - Math.abs(d), 1.32);
      const hump =
        0.34 * Math.exp(-(((d - 0.32 * Math.sin(t * 6)) / 0.17) ** 2));
      const level =
        peak * amount * (ridge * (0.83 + 0.11 * Math.sin(11 * t)) + hump);
      for (let row = 0; row * pitch < level + pitch; row++) {
        const strength = clamp((level - row * pitch) / (peak * 0.48));
        const seed = noise(col * 89 + row * 113 + tick);
        if (seed > (0.31 + 0.69 * strength) * amount) continue;
        const set = tiers[Math.floor(strength * 3.99)];
        ctx.globalAlpha = (0.44 + 0.56 * strength) * amount;
        ctx.fillText(
          set[Math.floor(noise(seed) * set.length)],
          x,
          originY(height - row * pitch - 3),
        );
      }
    }
  }
  function stream(word: GlyphWord, progress: number, reverse: boolean) {
    if (progress < 0 || progress > 1.47) return;
    // Thin only the in-flight effect. Cursor scatter keeps the full letter mask.
    const stride = scrollLinked ? 3 : 1;
    const grains = word.grains;
    for (let i = 0; i < grains.length; i += stride) {
      const { x, y, seed, offset, bend } = grains[i];
      const age = progress - seed * 0.27;
      if (age < 0 || age > 1.2) continue;
      const q = smooth(age);
      const u = reverse ? 1 - q : q;
      const a = 1 - u;
      const sx = center + (offset - 0.5) * width * 0.21;
      const sy = originY(height - peak * (0.33 + 0.55 * bend));
      const cx = (sx + x) / 2 + (bend - 0.5) * Math.min(width * 0.35, 142);
      const arc = peak * (0.33 + offset * 0.93);
      const cy =
        scrollLinked && !upperEdge
          ? Math.min(height + padding, Math.max(y, sy) + arc)
          : Math.max(3 - padding, Math.min(y, sy) - arc);
      // Seeded eddies taper to zero at both ends. Scrubbing backwards
      // retraces the same curves, including the individual depth layers.
      const drift = scrollLinked ? 4 * u * a * padding : 0;
      const angle = seed * 2 * Math.PI + u * 4;
      let px =
        a * a * sx +
        2 * a * u * cx +
        u * u * x +
        drift * Math.sin(angle) * offset;
      let py =
        a * a * sy +
        2 * a * u * cy +
        u * u * y +
        drift * Math.cos(angle) * 0.55;
      const push = cursor.repel(px, py);
      px += (px - cursor.x) * push;
      py += (py - cursor.y) * push;
      const alpha = smooth(age * 5) * smooth((1.2 - age) * 3.4);
      ctx.globalAlpha = alpha * 0.86;
      const size = (prominent ? 2.3 : 1.45) * (0.65 + offset);
      if ((prominent || (heading && height >= 32)) && bend < 0.13 && u < 0.91) {
        ctx.fillText(tiers[2][Math.floor(seed * 70) % tiers[2].length], px, py);
      } else {
        ctx.fillRect(px - size / 2, py - size / 2, size, size);
      }
      // Trace along the tangent to make the fastest part of the arc legible.
      if (!scrollLinked && u > 0.08 && u < 0.92 && seed > 0.54) {
        const trail = (reverse ? 1 : -1) * u * a * 0.24;
        ctx.globalAlpha = alpha * 0.38;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(
          px + trail * (a * (cx - sx) + u * (x - cx)),
          py + trail * (a * (cy - sy) + u * (y - cy)),
        );
        ctx.stroke();
      }
    }
  }
  function show(word: GlyphWord, amount: number) {
    const style = word.node.style;
    if (style.opacity === String(amount)) return;
    style.opacity = String(amount);
    if (scrollLinked) return;
    style.filter =
      amount > 0 && amount < 1
        ? `blur(${(1 - amount) * (rotating ? 7 : 3)}px)`
        : "";
  }
  function stop() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    frame = timer = last = 0;
  }
  function schedule() {
    if (!visible || document.hidden || !ready || !width || frame || timer)
      return;
    if (finished) {
      if (!rotating) return;
      timer = window.setTimeout(() => {
        timer = 0;
        current = 1 - current;
        transitioning = true;
        elapsed = 0;
        finished = false;
        schedule();
      }, 3400);
    } else frame = requestAnimationFrame(draw);
  }
  const duration = (name ? 0.15 : 0.09) + stagger * (count - 1) + flight * 1.5;
  function onScroll() {
    positionDirty = true;
    schedule();
  }
  function followScroll(dt: number, fast: boolean) {
    if (positionDirty) {
      const rect = root.getBoundingClientRect();
      const distance = Math.min(rect.bottom, innerHeight - rect.top);
      // Keep the launch point stable during a burst, even across the midpoint.
      if (elapsed === 0 || elapsed === duration)
        upperEdge = rect.top + rect.height / 2 < innerHeight / 2;
      // Leave the site's 88px anchor offset in the fully legible zone.
      const band = Math.min(
        88 + rect.height,
        Math.min(120, innerHeight * 0.15) + rect.height * 0.26,
      );
      target = duration * clamp(distance / band);
      positionDirty = false;
    }
    // Follow the edge closely on exit. Cap the incoming speed so a large
    // scroll jump still reveals the letters instead of skipping the effect.
    const delta = target - elapsed;
    if (Math.abs(delta) < 0.001) {
      elapsed = target;
      return;
    }

    // A fling can cross a full section in the time a normal burst takes.
    if (fast) {
      elapsed +=
        Math.sign(delta) * Math.min(Math.abs(delta), dt * duration * 8);
      return;
    }
    const speed = root.hasAttribute("data-ready") ? 2.6 : 1.25;
    elapsed += Math.min(dt * speed, delta * (1 - Math.exp(-dt / 0.034)));
  }
  function draw(now: number) {
    frame = 0;
    if (!width || !height) return;
    const dt = last ? Math.min(64, now - last) / 1000 : 1 / 60;
    last = now;
    const fast = document.documentElement.dataset.scrolling === "fast";
    const hadCursor = cursor.active;
    cursor.update(dt);
    if (scrollLinked) {
      followScroll(dt, fast);
      if (!canvas.width) {
        if (elapsed === duration && !hadCursor) {
          last = 0;
          return;
        }
        layout();
      }
    } else if (!finished) elapsed += dt;
    // Give the name a short head start before the role gathers below it.
    const t =
      transitioning || scrollLinked ? elapsed : Math.max(0, elapsed - 0.24);
    const incoming = words[current];
    const lead = transitioning ? 0.54 : heading ? 0.09 : name ? 0.15 : 0.21;
    const lastLaunch = lead + stagger * (incoming.length - 1);
    ctx.clearRect(0, -padding, width, height + 2 * padding);
    if (!fast || hadCursor)
      ctx.fillStyle = ctx.strokeStyle = getComputedStyle(root).color;
    if (!finished) {
      const rise = smooth(t / (transitioning ? 0.58 : heading ? 0.19 : 0.37));
      if (!fast) mound(t, rise * (1 - smooth((t - lastLaunch) / 0.45)));
      if (transitioning) {
        const old = 1 - current;
        words[old].forEach((word, i) => {
          const age = t - i * 0.045;
          show(word, 1 - smooth(age / 0.34));
          if (!fast) stream(word, age / 0.51, true);
        });
        if (t > 0.9) phrases[old].style.visibility = "hidden";
      }
      incoming.forEach((word, i) => {
        const age = t - lead - i * stagger;
        if (!fast) stream(word, age / flight, false);
        const resolve = rotating ? 0.42 : heading ? 0.23 : 0.29;
        show(word, smooth((age - flight * 0.78) / resolve));
      });
      phrases[current].style.visibility = "visible";
      if (root.hasAttribute("data-waiting")) {
        root.dataset.ready = "";
        delete root.dataset.waiting;
      }
      if (!scrollLinked && t > lastLaunch + flight * 1.5) finished = true;
    }
    if (hadCursor) {
      if (transitioning && !finished && t < 0.5)
        cursor.draw(ctx, words[1 - current], dt);
      cursor.draw(ctx, incoming, dt);
    }
    if (scrollLinked && elapsed === target) {
      if (!cursor.active && elapsed === duration) releaseCanvas();
      // Restore the suspended particles if a fling lands midway through a title.
      if (fast && target > 0 && target < duration) wake();
    } else schedule();
    if (cursor.moving) wake();
    if (!frame) last = 0;
  }
  function visibility() {
    if (!visible || document.hidden) stop();
    else {
      schedule();
      if (cursor.active) wake();
    }
  }
  function releaseCanvas() {
    canvas.width = canvas.height = 0;
  }

  function untrack() {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
  }
  const observer = new IntersectionObserver((entries) => {
    if (disposed) return;
    for (const entry of entries) {
      visible = entry.isIntersecting;
      if (!visible) {
        stop();
        cursor.reset();
        if (finished) ctx.clearRect(0, -padding, width, height + 2 * padding);
        if (scrollLinked) {
          untrack();
          resize.disconnect();
          if (ready) {
            releaseCanvas();
            elapsed = target = 0;
            ready = false;
            root.dataset.waiting = "";
            for (const word of words[current]) show(word, 1);
          }
        }
        continue;
      }
      if (scrollLinked) {
        positionDirty = true;
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
      }
      if (fontsReady) {
        if (!ready) start();
        else layout();
      }
      visibility();
    }
  });
  const resize = new ResizeObserver(() => {
    if (!disposed && ready && visible) {
      positionDirty = true;
      layout();
      schedule();
    }
  });
  function start() {
    layout();
    if (!width || !height) return;
    ready = true;
    resize.observe(root);
    schedule();
  }
  let disposed = false,
    fontsReady = false;
  if (scrollLinked || settled < 0) root.dataset.waiting = "";
  observer.observe(root);
  document.addEventListener("visibilitychange", visibility);
  document.fonts.ready.then(() => {
    if (disposed) return;
    fontsReady = true;
    if (visible) start();
  });
  function settle() {
    if (disposed) return;
    disposed = true;
    cursor.dispose();
    stop();
    untrack();
    observer.disconnect();
    resize.disconnect();
    document.removeEventListener("visibilitychange", visibility);
    delete root.dataset.waiting;
    if (!ready) return;
    canvas.width = canvas.height = 0;
    words = [];
    root.dataset.ready = "";
    phrases.forEach((phrase, i) => {
      phrase.style.visibility = i === current ? "visible" : "hidden";
      phrase.querySelectorAll<HTMLElement>("[data-word]").forEach((word) => {
        word.style.opacity = "";
        word.style.filter = "";
      });
    });
  }
  return settle;
}
