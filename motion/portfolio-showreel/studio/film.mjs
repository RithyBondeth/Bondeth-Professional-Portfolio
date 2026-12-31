// Bondeth — independent software studio. All positions are in a 1920 × 1080 stage.
// Sample an exact timestamp, including between beats, without simulation history.
import { makeTransitions } from "./transitions.mjs";
import cues from "./cues.json" with { type: "json" };
import { createCanvas, GlobalFonts, loadImage } from "@napi-rs/canvas";
import { mkdirSync, writeFileSync } from "node:fs";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
for (const [name, family, weight] of [
  ["Display", "ubuntu", 700],
  ["Body", "ubuntu", 400],
  ["Mono", "jetbrains-mono", 500],
]) {
  if (
    !GlobalFonts.registerFromPath(
      "node_modules/@fontsource/" +
        family +
        "/files/" +
        family +
        "-latin-" +
        weight +
        "-normal.woff2",
      name,
    )
  )
    throw Error("Missing " + family);
}
const portrait = process.env.PORTRAIT === "1";
const W = 1920,
  H = 1080,
  canvas = createCanvas(portrait ? H : W, portrait ? W : H),
  g = canvas.getContext("2d");
const { sin, cos, PI, abs, min, max, exp } = Math,
  TAU = PI * 2;
const ivory = "#faf7ef",
  coral = "#fa835c",
  rust = "#b44220",
  ink = "#181716",
  pale = "#ffcfad";
const clamp = (x) => min(1, max(0, x)),
  progress = (t, a, d) => clamp((t - a) / d);
const smooth = (x) => x * x * (3 - 2 * x),
  s = (t, a = 0, d = 0.7) => smooth(progress(t, a, d)),
  out = (t, a = 0, d = 0.7) => 1 - (1 - progress(t, a, d)) ** 4;
const spring = (t, a = 0, d = 0.85) => {
  let u = progress(t, a, d);
  return 1 - (1 - u) ** 3 * cos(5.6 * u);
};
const fract = (x) => x - Math.floor(x),
  rnd = (i) => fract(sin(i * 187.34 + 76.8) * 49128.98);
const shots = {};
for (const [key, src] of Object.entries({
  wallet: "wallet/gallery-overview-en",
  charts: "wallet/gallery-planning-en",
  chat: "assistant/chat-khmer",
  order: "assistant/order-verified",
})) {
  shots[key] = await loadImage(
    "../../../public/projects/apsara-" + src + ".webp",
  );
}
for (const [key, file] of Object.entries({
  system: "projects/bondex-notch/system",
  clipboard: "projects/bondex-notch/clipboard",
  jelly: "project-logos/bondex-buddy",
  buddy: "previews/bondex-buddy-landing-edbc58e43656",
  voice: "previews/bondeth-ai-landing-4e0d38e45698",
}))
  shots[key] = await loadImage("../../../public/" + file + ".webp");
function group(x, y, scale, angle, fn) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.scale(scale, scale);
  fn();
  g.restore();
}
function fade(a, fn) {
  if (a <= 0) return;
  g.save();
  g.globalAlpha *= clamp(a);
  fn();
  g.restore();
}
function path(pts) {
  g.beginPath();
  g.moveTo(...pts[0]);
  for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i]);
}
function poly(pts, c, stroke, lw = 1) {
  path(pts);
  g.closePath();
  if (c) {
    g.fillStyle = c;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = lw;
    g.stroke();
  }
}
function line(pts, c, lw = 1) {
  path(pts);
  g.strokeStyle = c;
  g.lineWidth = lw;
  g.stroke();
}
function box(x, y, w, h, r, col, edge, lw = 1) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (col) {
    g.fillStyle = col;
    g.fill();
  }
  if (edge) {
    g.strokeStyle = edge;
    g.lineWidth = lw;
    g.stroke();
  }
}
function dot(x, y, r, c) {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = c;
  g.fill();
}
function glow(x, y, r, c) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, c);
  gr.addColorStop(1, c.slice(0, 7) + "00");
  dot(x, y, r, gr);
}
function grad(x, y, X, Y, ...colors) {
  let a = g.createLinearGradient(x, y, X, Y);
  colors.forEach((c, i) => a.addColorStop(i / (colors.length - 1), c));
  return a;
}
function type(str, x, y, size, color, font = "Display", align = "left") {
  g.font = size + "px " + font;
  g.textAlign = align;
  g.fillStyle = color;
  g.fillText(str, x, y);
}
function reveal(str, x, y, size, c, t, delay = 0, align = "left") {
  g.save();
  g.font = size + "px Display";
  const width = g.measureText(str).width;
  let pen = x - (align === "center" ? width / 2 : 0);
  const accent = c === coral || c === rust;
  const wave = (beats - 3.4) * 0.43;
  const pass = pen + width * wave;
  const shine = () =>
    accent && wave > -0.33 && wave < 1.33
      ? grad(
          pass - pen - 145,
          0,
          pass - pen + 145,
          -52,
          c,
          c === coral ? "#ffd4a3" : "#de5427",
          c,
        )
      : c;
  g.beginPath();
  g.rect(-2000, y - size * 1.1, 4000, size * 1.4);
  g.clip();
  for (let i = 0; i < str.length; i++) {
    const f = i / str.length;
    const a = out(t, delay + f * 0.48, 0.68);
    // A short travelling lift crosses the second line with the arpeggio.
    const lift = accent ? hit(3.4 + 2.33 * f, 0.42) : 0;
    if (a > 0)
      group(
        pen,
        y + (1 - a) * size * 1.32 - lift * size * 0.045,
        1,
        -0.21 * (1 - a),
        () => {
          g.scale(1, 0.74 + 0.26 * a + 0.03 * lift);
          type(str[i], 0, 0, size, shine());
        },
      );
    pen += g.measureText(str[i]).width;
  }
  g.restore();
}
function note(label, x, y, t, light = false) {
  const a = out(t, 0, 0.65);
  fade(a, () => {
    for (let k = 0; k < 5; k++) {
      const h =
        (5 + 20 * pulse(1, k * 0.085) * (0.6 + 0.4 * sin(1 + k * 0.8))) * a;
      box(x + 8 * k, y - 15 - h / 2, 5, h, 2, light ? rust : coral);
    }
    type(label, x + 60 + (1 - a) * 48, y, 27, light ? rust : pale, "Mono");
  });
}
function crop(img, src, x, y, w, h, r = 0) {
  g.save();
  box(x, y, w, h, r);
  g.clip();
  g.drawImage(img, ...src.map((n) => n * 2.5), x, y, w, h);
  g.restore();
}
function shade(fn) {
  g.save();
  g.shadowBlur = 12;
  g.shadowOffsetY = 22;
  g.shadowColor = "#210e0740";
  fn();
  g.restore();
}
// Re-stage the artwork and copy independently for portrait delivery.
function art(cx, scale, fn) {
  const x = portrait ? 532 : cx,
    y = portrait ? 592 : 540;
  const z = abs(cameraTravel);
  group(
    x + side * cameraTravel * 108,
    y + cameraTravel * 55,
    (portrait ? scale : 1) * (1 + z * 0.34),
    side * cameraTravel * 0.104,
    () => {
      g.translate(-cx, -540);
      fn();
    },
  );
}
function copy(fn) {
  const z = abs(cameraTravel);
  fade(1 - s(z, 0.13, 0.54), () => {
    if (portrait)
      group(
        2 + side * cameraTravel * 122,
        846 + cameraTravel * 324,
        0.89,
        0,
        fn,
      );
    else group(side * cameraTravel * 275, cameraTravel * 66, 1, 0, fn);
  });
}
const backgrounds = new Map();
function back(t, light = false) {
  if (!backgrounds.has(light)) {
    const bg = createCanvas(canvas.width, canvas.height);
    texture(bg.getContext("2d"), light);
    backgrounds.set(light, bg);
  }
  g.drawImage(backgrounds.get(light), 0, 0);
}
function texture(g, light) {
  const t = 0;
  function glow(x, y, r, c) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, c);
    gr.addColorStop(1, c.slice(0, 7) + "00");
    g.fillStyle = gr;
    g.fillRect(0, 0, g.canvas.width, g.canvas.height);
  }

  if (portrait) {
    g.fillStyle = light ? "#f8f5ee" : "#121112";
    g.fillRect(0, 0, H, W);
    glow(
      540 + 110 * cos(t),
      550 + 80 * sin(t),
      840,
      light ? "#ffab844d" : "#b8482944",
    );
    g.fillStyle = light ? "#64251220" : "#edcdac22";
    for (let i = 0; i < 25; i++)
      for (let j = 0; j < 44; j++)
        g.fillRect(i * 46 + ((t * 8) % 46), j * 46, 2, 2);
    return;
  }
  g.fillStyle = light ? "#f8f5ee" : "#121112";
  g.fillRect(0, 0, W, H);
  glow(
    1410 + 110 * cos(t),
    520 + 80 * sin(t),
    950,
    light ? "#ffab844d" : "#b8482944",
  );
  glow(180, 1080, 860, light ? "#e9dad8b0" : "#854e3620");
  g.fillStyle = light ? "#64251220" : "#edcdac22";
  for (let i = 0; i < 44; i++)
    for (let j = 0; j < 25; j++)
      g.fillRect(i * 46 + ((t * 8) % 46), j * 46, 2, 2);
}
function trim(_, light = false) {
  fade(1 - s(abs(cameraTravel), 0, 0.53), () => drawTrim(light));
}
function drawTrim(light) {
  const t = (playhead * 30) / duration;
  const color = light ? ink : ivory,
    sub = light ? "#6d5850" : "#cfbeb0";
  if (portrait) {
    type("BONDETH", 96, 153, 29, color, "Mono");
    type("PHNOM PENH  /  KH", 962, 153, 25, sub, "Mono", "right");
    type("bondeth.dev", 96, 1680, 29, color, "Mono");
    for (let i = 0; i < 60; i++)
      box(
        490 + i * 7,
        1664,
        3,
        (i % 4 === 0 ? 20 : 11) + 9 * pulse(2, i * 0.077),
        1,
        i <= t * 2 ? coral : sub,
      );
    return;
  }
  for (let i = 0; i < 3; i++)
    box(100 + i * 14, 72, 10, 10, 1, i === 1 ? coral : color);
  type("BONDETH", 162, 86, 26, color, "Mono");
  type("PHNOM PENH   /   KH", 1818, 86, 22, sub, "Mono", "right");
  type("bondeth.dev", 100, 1006, 26, color, "Mono");
  for (let j = 0; j < 60; j++) {
    let x = 1170 + j * 11,
      y = 999,
      l = (j % 4 === 0 ? 19 : 9) + 11 * pulse(2, j * 0.077);
    line(
      [
        [x, y - l],
        [x, y],
      ],
      j <= t * 2 ? coral : sub,
      2,
    );
  }
  let x = 1170 + 11 * t * 2;
  dot(x, 966, 5, coral);
}
// Orthographic solid projection. Cull hidden surfaces and depth-sort each block.
function camera(rx, ry, rz) {
  const sx = sin(rx),
    cx = cos(rx),
    sy = sin(ry),
    cy = cos(ry),
    sz = sin(rz),
    cz = cos(rz);
  return (x, y, z) => {
    const a = x * cy + z * sy,
      b = z * cy - x * sy,
      k = y * cx - b * sx;
    return [a * cz - k * sz, a * sz + k * cz, y * sx + b * cx];
  };
}
function solid(cam, x, y, z, w, h, d, colors) {
  const p = Array.from({ length: 8 }, (_, i) =>
    cam(
      x + (i & 1 ? 0.5 : -0.5) * w,
      y + (i & 2 ? 0.5 : -0.5) * h,
      z + (i & 4 ? 0.5 : -0.5) * d,
    ),
  );
  for (const [j, idx] of [
    [0, [4, 5, 7, 6]],
    [1, [0, 4, 6, 2]],
    [1, [5, 1, 3, 7]],
    [2, [0, 1, 5, 4]],
    [3, [6, 7, 3, 2]],
    [1, [1, 0, 2, 3]],
  ]) {
    let q = idx.map((i) => p[i]),
      [a, b, c] = q;
    if ((b[0] - a[0]) * (c[1] - a[1]) <= (b[1] - a[1]) * (c[0] - a[0]))
      continue;
    let col = colors[j];
    poly(
      q.map((v) => v.slice(0, 2)),
      col,
      col,
      0.7,
    );
  }
}
const black = ["#222022", "#464047", "#71645f", "#0a0a0b"],
  cream = [ivory, "#dac6b5", "#ffffff", "#b68c7c"],
  orange = [coral, "#bb4323", "#ffbf8a", "#973019"];
function robot(t, x, y, unit, assemble) {
  const a = assemble ? 1 - out(t, 0.06, 1.55) : 0;
  const cam = camera(
    0.19 + 0.09 * sin(t * 2.1),
    -0.33 + 0.21 * sin(t * 1.95) + a * 3.2,
    -0.08 + 0.075 * sin(t * 1.6) + a * 0.8,
  );
  const blink = 1 - 0.9 * exp(-1 * (((t % 2.5) - 1.86) / 0.075) ** 2);
  group(x, y + 17 * sin(t * 2.9), unit / 20, 0, () => {
    const pieces = [
      [0, -102, 0, 42, 90, 41, black],
      [0, -158, 0, 116, 55, 57, orange],
      [-280, 32, 0, 78, 159, 88, black],
      [280, 32, 0, 78, 159, 88, black],
      [-290, 32, 48, 42, 115, 10, orange],
      [290, 32, 48, 42, 115, 10, orange],
      // Stepped ceramic case, inset visor and illuminated smile.
      [0, 49, 0, 534, 306, 166, black],
      [0, 49, 0, 464, 354, 166, black],
      [0, 49, 88, 494, 275, 18, cream],
      [0, 49, 88, 436, 314, 18, cream],
      [0, 49, 101, 421, 174, 12, black],
      [0, 49, 101, 358, 235, 12, black],
      [-142, -46, 110, 47, 10, 5, black.map(() => "#535966")],
      ...[-1, 1].flatMap((k) => [
        [k * 98 + 9 * sin(t * 2), 24, 111, 74, 57 * blink, 7, cream],
        [k * 98 + 9 * sin(t * 2), 24, 111, 40, 96 * blink, 7, cream],
        [k * 171, 77, 111, 36, 17, 7, orange],
        [k * 54, 98, 111, 36, 19, 7, orange],
      ]),
      [0, 115, 111, 80, 19, 7, orange],
    ];
    const blocks = pieces.map(([x, y, z, w, h, d, c], i) => {
      let k = assemble ? 1 - out(t, i * 0.024, 1.12) : 0;
      x += k * (rnd(i) - 0.5) * 2300;
      y += k * (rnd(i + 32) - 0.5) * 1800;
      z += k * (rnd(i + 123) - 0.5) * 1400;
      return { depth: cam(x, y, z)[2], args: [x, y, z, w, h, d, c], i };
    });
    // The face plates and eyes sit just above the front plane.
    // After docking, composite the facial inlays in physical attachment
    // order. Their centroids are behind the face centre on a turned head.
    const depth = (b) => (a > 0.14 ? b.depth : b.i >= 8 ? 500 + b.i : b.depth);
    blocks.sort((l, r) => depth(l) - depth(r));
    for (const b of blocks) solid(cam, ...b.args);
  });
}
// Parametric torus knot. Separate filaments swing around a common spine.
function coil(t, x, y, scale, alpha = 1) {
  const proj = camera(0.53 + 0.26 * sin(t * 1.2), t * 0.42, 0.25 + t * 0.19);
  group(x, y, scale, 0, () =>
    fade(alpha, () => {
      for (let j = 0; j < 40; j++) {
        const k = (j / 40) * TAU + t * 0.63,
          pts = [];
        for (let n = 0; n <= 180; n++) {
          let u = (n * TAU) / 180,
            p = 3 * u + t * 0.65,
            r = 302 + 112 * cos(p) + 88 * cos(k + u * 5);
          const [x, y] = proj(
            r * cos(2 * u),
            r * sin(2 * u),
            130 * sin(p) + 90 * sin(k + u * 5),
          );
          pts.push([x, y]);
        }
        line(
          pts,
          j % 6 === 0 ? "#ffdbab9c" : "#ff795666",
          j % 6 === 0 ? 2 : 1.3,
        );
        if (j % 2 === 0) {
          const n = fract(t * 0.22 + j * 0.233) * 180,
            i = Math.floor(n),
            f = n - i;
          const [x, y] = pts[i].map((v, k) => v + (pts[i + 1][k] - v) * f);
          dot(x, y, j % 4 ? 4 : 6, ivory);
        }
      }
    }),
  );
}
function orbit(t, x, y, rad, light = false) {
  group(x, y, 1, t * 0.12, () => {
    for (let k = 0; k < 3; k++) {
      let r = rad + k * 25;
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.lineWidth = 1.4;
      g.strokeStyle = light ? "#90452638" : "#ffe3c53c";
      g.stroke();
      let a = (k * TAU) / 3 + t * (k % 2 ? -0.5 : 0.4);
      g.beginPath();
      g.arc(0, 0, r, a, a + 0.44);
      g.strokeStyle = light ? rust : coral;
      g.lineWidth = 3;
      g.stroke();
      dot(r * cos(a), r * sin(a), 8, light ? rust : coral);
    }
    for (let k = 0; k < 96; k++) {
      const a = (TAU * k) / 96,
        r = rad + 63,
        b = r + (k % 4 ? 5 : 16) + 19 * pulse(2, k / 24);
      line(
        [
          [r * cos(a), r * sin(a)],
          [b * cos(a), b * sin(a)],
        ],
        light ? "#b9472255" : "#ffd8bc80",
        2,
      );
    }
  });
}
function field(t, x, y, light = false) {
  for (let i = 0; i < 54; i++) {
    const a = rnd(i),
      b = rnd(267 + i),
      u = TAU * a + t * (0.12 + 0.22 * b),
      r = 320 + 550 * b;
    let X = x + r * cos(u),
      Y = y + r * 0.78 * sin(u);
    if (X < 855) continue;
    const size = 3 + 15 * rnd(124 + i) ** 4;
    group(X, Y, 1, u * 2, () =>
      box(
        -size / 2,
        -size / 2,
        size,
        size,
        2,
        i % 3 ? coral : light ? ink : pale,
      ),
    );
  }
}
// Personal chapters. Artwork and typography have independent portrait layouts.
const photos = {};
for (const [key, file] of Object.entries({
  founder: "../portrait-v7.png",
  code: "../../../public/bondeth-profile.webp",
  booth: "../../../public/recognition/francotech-booth.webp",
  pavilion: "../../../public/recognition/francotech-portrait.webp",
  ceremony: "../../../public/recognition/award-ceremony.webp",
  award: "../../../public/recognition/portrait-close.webp",
}))
  photos[key] = await loadImage(file);

function firstPerson(u, light, label, title, lines, size = 130) {
  copy(() => {
    const textColor = light ? ink : ivory;
    note(label, 105, 300, u, light);
    reveal(title[0], 96, 455, size, textColor, u, 0.04);
    reveal(title[1], 96, 455 + size, size, light ? rust : coral, u, 0.22);
    lines.forEach((str, i) => {
      const a = out(beats, 0.85 + 0.5 * i, 1.24);
      fade(a, () =>
        type(
          str,
          104 + 45 * (1 - a),
          690 + i * 57 + (1 - a) * 32,
          43,
          textColor,
          "Body",
        ),
      );
    });
  });
}
function photograph(image, x, y, w, h, angle, zoom = 1) {
  const foreground = image === photos.pavilion || image === photos.award;
  const solo = image === photos.code;
  const k = foreground ? 1 : -1;
  const fan = s(beats, 2.5, 1.6) - s(beats, 7.3, 1.9);
  const lift = hit(foreground ? 6 : 4, 1.14);
  const drift = sin((PI * beats) / 4);
  group(
    x + k * (24 * fan + 9 * drift),
    y - 19 * lift + 13 * k * cos((PI * beats) / 4),
    1 + 0.044 * lift + (foreground ? 0.036 * fan : 0),
    angle + 0.046 * k * fan + 0.021 * drift,
    () => {
      box(-w / 2 - 9, -h / 2 + 12, w + 24, h + 26, 33, "#160e0a35");
      box(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 29, ivory, "#c3afa5", 1.5);
      box(-w / 2, -h / 2, w, h, 21);
      g.clip();
      const scale =
        max(w / image.width, h / image.height) *
        zoom *
        (1 + 0.05 * s(beats, 1, 7) + 0.012 * pulse(4));
      const sw = w / scale,
        sh = h / scale;
      g.drawImage(
        image,
        (image.width - sw) * (0.5 + drift * 0.19),
        (image.height - sh) * 0.4,
        sw,
        sh,
        -w / 2,
        -h / 2,
        w,
        h,
      );
      sweep(-w / 2, -h / 2, w, h, solo ? 3 : foreground ? 5 : 2);
    },
  );
}
function hello(u) {
  back(u);
  art(1390, 0.96, () => {
    const z = out(u, 0, 1.58);
    field(u * 0.72, 1390, 535);
    orbit(u, 1390, 535, 350 + 20 * sin(u * 0.81) + 14 * pulse(2));
    group(
      1390,
      550 + 74 * (1 - z) - 12 * sin((PI * beats) / 5),
      0.85 +
        0.15 * z +
        0.032 * sin(u * 0.5) +
        0.027 * s(beats, 2, 5) +
        0.012 * pulse(4),
      0,
      () => {
        dot(
          0,
          0,
          341,
          grad(-211, -315, 172, 330, "#ffbb82", "#f37d55", "#99361e"),
        );
        g.save();
        box(-375, -455, 750, 845, 84);
        g.clip();
        g.drawImage(photos.founder, -288, -403, 576, 812);
        g.restore();
      },
    );
    // A second, foreground arc passes in front of the portrait.
    for (let j = 0; j < 4; j++) {
      g.beginPath();
      g.ellipse(
        1390,
        590,
        439 + j * 6,
        203 + j * 8,
        -0.29 + 0.09 * sin(u),
        0.17,
        2.98,
      );
      g.strokeStyle = j === 0 ? pale : "#ffad7959";
      g.lineWidth = j ? 1.25 : 3;
      g.stroke();
    }
    for (let k = 0; k < 3; k++) {
      const a = fract((beats - 0.5 * k) / 4);
      fade(sin(a * PI) * 0.67, () => {
        g.beginPath();
        g.arc(
          1390,
          535,
          368 + a * 135,
          beats * 0.25 + k * 2,
          beats * 0.25 + k * 2 + 1.34,
        );
        g.lineWidth = 3.5 * (1 - a) + 1;
        g.strokeStyle = k === 1 ? ivory : coral;
        g.stroke();
      });
    }
    const p = 0.17 + 2.81 * s(u, 0.16, 5.87),
      a = -0.29 + 0.09 * sin(u);
    dot(
      1390 + 439 * cos(p) * cos(a) - 203 * sin(p) * sin(a),
      590 + 439 * cos(p) * sin(a) + 203 * sin(p) * cos(a),
      9,
      ivory,
    );
  });
  firstPerson(
    u,
    false,
    "PHNOM PENH   /   CAMBODIA",
    ["Hi, I’m", "Rithy Bondeth."],
    ["I’m a full-stack developer", "and AI engineer."],
    112,
  );
  trim(u);
}
function freelance(u) {
  back(u, true);
  firstPerson(
    u,
    true,
    "2023 – 2024   /   FREELANCE",
    ["Working for", "clients."],
    [
      "On a freelance team, I built",
      "online shops and platforms",
      "for service businesses.",
    ],
    124,
  );
  art(1390, 0.91, () => {
    const a = out(u, 0.15, 1.43);
    orbit(u, 1390, 526, 344, true);
    group(
      1390,
      535 + 96 * (1 - a),
      0.92 + 0.08 * a,
      0.08 * sin(0.58 * u),
      () => {
        photograph(photos.code, 0, 0, 617, 687, -0.06, 1 + 0.04 * s(u, 0, 6));
        const dx = spring(beats, 1, 1.55) * (1 + 0.058 * pulse(4, 1));
        group(-284, -226 + 11 * sin(u * 1.47), dx, -0.06, () => {
          box(-127, -65, 254, 130, 22, ink);
          type("</>", 0, 33, 84, coral, "Mono", "center");
        });
        group(
          227,
          240 + 15 * cos(u * 1.4),
          spring(beats, 3, 1.7) * (1 + 0.047 * hit(8)),
          0.02,
          () => {
            box(-187, -57, 374, 114, 23, ivory, "#d8c9bb");
            dot(-136, 0, 25, "#0b805e");
            line(
              [
                [-148, 0],
                [-139, 9],
                [-123, -10],
              ],
              ivory,
              5,
            );
            type("Order received", -89, 12, 32, ink);
          },
        );
      },
    );
  });
  trim(u, true);
}
function career(u) {
  back(u);
  firstPerson(
    u,
    false,
    "MY CAREER   /   CAMBODIA",
    ["From intern", "to engineer."],
    [
      "I build web and mobile apps",
      "at the Digital Economy and",
      "Business Committee.",
    ],
    119,
  );
  art(1390, 1, () => {
    const roles = [
      ["2022", "ALLWEB", "Web development intern"],
      ["2023 – 2024", "Freelance", "Web and mobile developer"],
      ["2025 – PRESENT", "DEBC", "Software engineer"],
    ];
    const x = 1060;
    line(
      [
        [x, 241],
        [x, 776],
      ],
      "#ffb68942",
      3,
    );
    const route = 265 * (s(beats, 2, 2) + s(beats, 6, 2));
    line(
      [
        [x, 241],
        [x, 241 + route],
      ],
      coral,
      4,
    );
    roles.forEach(([year, company, role], i) => {
      const y = 241 + 265 * i,
        a = out(beats, i * 4 - 0.9, 1.75);
      fade(a, () =>
        group(
          x + 81 + 110 * (1 - a) + 12 * hit(i * 4),
          y,
          1 + 0.033 * hit(i * 4),
          0,
          () => {
            const scan = s(beats, 4 * i, 2.5);
            fade(sin(scan * PI), () =>
              box(-24, -64, 610 * scan + 1, 221, 22, "#ff93601c"),
            );
            type(year, 0, -11, 29, pale, "Mono");
            type(company, -2, 64, 72, ivory);
            type(role, 1, 125, 37, ivory, "Body");
          },
        ),
      );
      dot(x, y, 19, ink);
      dot(x, y, 13, route + 1 >= i * 265 ? coral : "#73635b");
    });
    glow(x, 241 + route, 62 + 48 * pulse(2), "#ff8a5799");
    dot(x, 241 + route, 8, ivory);
    g.beginPath();
    g.arc(x, 241 + route, 27 + 4 * sin(u * 4), 0, TAU);
    g.strokeStyle = pale;
    g.lineWidth = 2;
    g.stroke();
  });
  trim(u);
}
function documentary(u, award) {
  const light = !award;
  back(u, light);
  if (award)
    firstPerson(
      u,
      false,
      "NOVEMBER 2026   /   RECOGNITION",
      ["A moment", "of pride."],
      [
        "I was recognized for helping",
        "workers in Cambodia’s informal",
        "economy register online.",
      ],
      131,
    );
  else
    firstPerson(
      u,
      true,
      "FRANCOTECH 2026   /   PHNOM PENH",
      ["Cambodia", "Pavilion."],
      [
        "I built the interactive display",
        "visitors used to explore",
        "Cambodia’s digital economy.",
      ],
      136,
    );
  art(1390, 0.94, () => {
    const a = out(u, 0, 1.27),
      swing = s(u, 1.5, 3.5);
    orbit(u, 1390, 532, 340, light);
    group(
      1390,
      534 + (1 - a) * 86,
      0.87 + 0.13 * a,
      -0.12 + 0.09 * swing,
      () => {
        const X = award ? photos.ceremony : photos.booth;
        photograph(
          X,
          (award ? -163 : -117) + 28 * swing,
          -42,
          award ? 512 : 476,
          award ? 426 : 644,
          -0.09 + 0.07 * sin(0.6 * u),
          1.01 + 0.04 * swing,
        );
        const b = out(u, 0.69, 1.66);
        group(
          (award ? 205 : 146) + 163 * (1 - b),
          69 + 130 * (1 - b),
          0.81 + 0.19 * b,
          0.22 - 0.09 * swing,
          () => {
            photograph(
              award ? photos.award : photos.pavilion,
              0,
              0,
              award ? 382 : 431,
              award ? 538 : 666,
              0,
              1.01 + 0.048 * (1 - swing),
            );
          },
        );
      },
    );
  });
  trim(u, light);
}
function toolkit(u) {
  back(u);
  firstPerson(
    u,
    false,
    "HOW I WORK   /   MY TOOLKIT",
    ["The tools", "I use."],
    [
      "I build with TypeScript for web,",
      "Flutter for mobile and Python",
      "for AI.",
    ],
    123,
  );
  art(1380, 0.92, () => {
    const center = 1380;
    orbit(u, center, 548, 363);
    const marks = ["React", "Next.js", "Nest.js", "Python", "Flutter", "SQL"];
    const satellites = marks.map((name, i) => {
      const a =
        (TAU * i) / marks.length +
        u * 0.39 +
        0.21 * s(beats, 2, 2) +
        0.31 * s(beats, 4, 2);
      return {
        name,
        depth: sin(a),
        x: center + 327 * cos(a),
        y: 536 + 278 * sin(a) - 83 * cos(a),
        i,
      };
    });
    function badge({ name, depth, x, y, i }) {
      const z =
        out(beats, 0.14 + i * 0.36, 1.63) *
        (0.91 + 0.14 * depth) *
        (1 + 0.13 * hit(2 + i * 0.75));
      if (z <= 0) return;
      group(x, y, z, 0, () => {
        box(-101, -43, 202, 86, 20, ivory, "#41281d", 3);
        type(name, 0, 12, 34, ink, "Mono", "center");
      });
    }
    satellites.filter((p) => p.depth <= 0).forEach(badge);
    robot(u * 0.86, center, 523, 12.6, true);
    satellites.filter((p) => p.depth > 0).forEach(badge);
  });
  trim(u);
}
// Each web panel gets its own depth, including the dashboard tiles and cursor.
function plane(cam, x, y, z, fn) {
  let [a, b] = cam(1, 0, 0),
    [c, d] = cam(0, 1, 0),
    [e, f] = cam(x, y, z);
  g.save();
  g.transform(a, b, c, d, e, f);
  fn();
  g.restore();
}
// Product shots use projected planes with independent depths. All input
// and response cues are expressed in beats from the scene's downbeat.
function panel(pic, x, y, w, h, r, source = [0, 0, pic.width, pic.height]) {
  g.save();
  box(x, y, w, h, r);
  g.clip();
  g.drawImage(pic, ...source, x, y, w, h);
  g.restore();
}
function pointer(x, y) {
  group(x, y, 1 - 0.17 * hit(4), 0, () => {
    poly(
      [
        [0, 0],
        [6, 57],
        [23, 43],
        [38, 68],
        [48, 61],
        [34, 37],
        [57, 35],
      ],
      ink,
      ivory,
      3,
    );
    const k = s(beats, 4, 0.85);
    fade(sin(k * PI), () => {
      g.beginPath();
      g.arc(0, 0, 56 * k, 0, TAU);
      g.strokeStyle = coral;
      g.lineWidth = 5;
      g.stroke();
    });
  });
}
function notch(u) {
  back(u, true);
  firstPerson(
    u,
    true,
    "01   /   MACOS",
    ["Bondex", "Notch."],
    [
      "I turned the Mac notch into",
      "a live view of music, tasks",
      "and system activity.",
    ],
    142,
  );
  art(1378, 0.92, () => {
    orbit(u, 1378, 535, 341, true);
    const open = spring(beats, 1, 2.85),
      details = s(beats, 4, 1.65);
    const pop = s(beats, 5, 1.65) - s(beats, 9.5, 1.7);
    const view = camera(
      0.15 - 0.24 * s(beats, 1, 6),
      -0.55 + 0.84 * s(beats, -0.4, 9),
      -0.055 + 0.08 * s(beats, 1, 7),
    );
    group(1378, 538 + 28 * cos((beats * PI) / 6), 0.91 + 0.05 * pop, 0, () => {
      for (const depth of [-30, -20, -7, 0])
        plane(view, 0, 0, depth, () => {
          box(
            -492,
            -325,
            984,
            650,
            44,
            depth === 0
              ? "#121215"
              : grad(
                  -490,
                  -325,
                  490,
                  325,
                  "#646164",
                  ivory,
                  "#8b898e",
                  ivory,
                  "#55555d",
                ),
          );
        });
      plane(view, 0, 0, 2, () => {
        g.save();
        box(-477, -311, 954, 620, 31);
        g.clip();
        box(
          -477,
          -311,
          954,
          620,
          0,
          grad(
            -290,
            -310,
            413,
            306,
            "#192941",
            "#2074ca",
            "#173262",
            "#4790b2",
          ),
        );
        for (let j = 0; j < 27; j++) {
          let pts = [];
          for (let i = 0; i <= 50; i++)
            pts.push([
              -505 + i * 21,
              125 + j * 10 + 102 * sin(i * 0.107 + j * 0.038 + beats * 0.24),
            ]);
          line(pts, "#90e7ff77", 2);
        }
        sweep(-477, -311, 954, 620, 2);
        g.restore();
        box(-137, -316, 274, 55, 20, "#111115");
        dot(0, -287, 8, "#35353d");
        const w = 129 + 304 * open,
          h = 52 + 398 * open;
        box(-w, -310, w * 2, h, 23, "#0a0a0d");
        fade(s(beats, 1.3, 1.35), () => {
          g.save();
          box(-w, -310, w * 2, h, 23);
          g.clip();
          panel(
            shots.clipboard,
            -416,
            -288,
            832,
            405,
            23,
            [133, 102, 1334, 654],
          );
          fade(details, () =>
            panel(
              shots.system,
              -416,
              -288,
              832,
              405,
              23,
              [133, 102, 1334, 654],
            ),
          );
          g.restore();
        });
      });
      plane(view, 0, 0, 30 + 190 * pop, () => {
        fade(s(beats, 5, 1.35), () => {
          const y = -78 + 224 * pop;
          group(0, y, 1 + 0.26 * pop, 0, () => {
            box(-329, -82, 658, 164, 28, "#101115", "#88939a", 2);
            panel(shots.system, -318, -71, 636, 142, 18, [165, 307, 950, 211]);
            for (let j = -1; j <= 1; j++) {
              const q = s(beats, 5 + j * 0.45, 2.1);
              fade(sin(q * PI), () =>
                box(j * 211 - 99, -66, 198, 132, 15, null, "#ffbf80", 4),
              );
            }
          });
        });
      });
      plane(view, 0, 0, 230, () =>
        fade(s(beats, 2, 1) * (1 - s(beats, 4.2, 1.2)), () => {
          const q = s(beats, 2.3, 1.7);
          pointer(265 - 398 * q, 202 - 427 * q);
        }),
      );
      plane(view, 0, 0, 16, () => {
        const silver = grad(
          -560,
          0,
          560,
          0,
          "#837f7a",
          ivory,
          "#bbbabc",
          ivory,
          "#736f73",
        );
        poly(
          [
            [-496, 302],
            [496, 302],
            [548, 351],
            [530, 363],
            [-530, 363],
            [-548, 351],
          ],
          silver,
        );
        box(-107, 303, 214, 13, 6, "#8b8b8e");
      });
    });
  });
  trim(u, true);
}
function buddy(u) {
  back(u);
  firstPerson(
    u,
    false,
    "02   /   DESKTOP",
    ["Bondex", "Buddy."],
    [
      "I made a pixel companion",
      "that keeps my focus timer",
      "and tasks close by.",
    ],
    140,
  );
  art(1370, 0.93, () => {
    const focus = s(beats, 2, 2);
    const check = s(beats, 7.5, 0.5);
    const view = camera(
      0.07 * sin(beats * 0.45),
      0.34 - 0.59 * s(beats, 0.5, 8),
      0.062 - 0.11 * s(beats, 2, 6),
    );
    group(1370, 524, 0.94 + 0.037 * sin(beats * 0.5), 0, () => {
      plane(view, 0, 0, 0, () => {
        box(-472, -325, 944, 650, 40, "#0a2232", "#72bacd", 2);
        g.save();
        box(-458, -310, 916, 620, 30);
        g.clip();
        // Mirror a clean section of the supplied underwater habitat.
        for (const dir of [-1, 1]) {
          g.save();
          g.scale(dir, 1);
          panel(shots.buddy, -1, -310, 460, 620, 0, [752, 55, 247, 310]);
          g.restore();
        }
        box(
          -458,
          -310,
          916,
          620,
          0,
          grad(0, -310, 0, 310, "#0d275933", "#0a173054"),
        );
        // Reflected water and bubbles sit on separate depth planes.
        for (let i = 0; i < 45; i++) {
          const p = fract(rnd(i) + beats * (0.031 + 0.022 * rnd(i + 76)));
          const x = -446 + 894 * rnd(i * 7) + sin(i + beats * 0.44) * 13;
          fade(sin(PI * p) * 0.72, () =>
            dot(x, 316 - 630 * p, 1 + 4 * rnd(i * 2), "#7ae4f5"),
          );
        }
        g.restore();
      });
      plane(view, 0, 0, 132, () => {
        group(
          -178 + 24 * focus,
          -30 - 96 * focus + 11 * sin(beats * 1.22),
          0.84 + 0.19 * focus,
          0,
          () => {
            box(-195, -136, 390, 272, 26, "#0b2331", "#6fade3", 2);
            type("FOCUS", -152, -69, 26, "#9de9ed", "Mono");
            const elapsed = Math.floor(max(0, beats) / 2);
            type(
              elapsed ? "24:" + String(60 - elapsed) : "25:00",
              0,
              22,
              85,
              "#b0f7ed",
              "Mono",
              "center",
            );
            box(-156, 65, 312, 11, 5, "#2d4b5a");
            for (let j = 0; j < 30; j++)
              box(
                -156 + 10.4 * j,
                65,
                7,
                11,
                3,
                pulse(2, j / 15) > 0.25 ? "#73e6da" : "#518899",
              );
          },
        );
      });
      plane(view, 0, 0, 173, () => {
        const a = spring(beats, 4, 2.15);
        if (a > 0)
          group(94, 241 + 50 * (1 - a), a, 0, () => {
            box(-265, -59, 530, 118, 23, "#f4fffb", "#98d7c7", 3);
            box(-230, -23, 46, 46, 12, check ? "#207866" : null, "#207866", 3);
            type("Finish the demo", -152, 13, 40, ink);
            if (check > 0)
              line(
                [
                  [-220, 0],
                  [-210, 11],
                  [-210 + 19 * check, 11 - check * 25],
                ],
                ivory,
                5,
              );
            line(
              [
                [-154, 0],
                [-154 + 312 * check, 0],
              ],
              "#207866",
              3,
            );
          });
        // Blue Jelly jumps off the habitat and lands on the task card.
        const q = s(beats, 5, 3);
        const x = 222 - 128 * q,
          y = -43 + 75 * q - 124 * sin(PI * q) - 18 * pulse(2);
        fade(s(beats, -0.2, 1.55), () =>
          group(
            x,
            y,
            1.58 - 0.58 * q + 0.16 * hit(8),
            0.13 * sin((PI * beats) / 2),
            () => {
              glow(0, 0, 137, "#5deaff5c");
              g.imageSmoothingEnabled = false;
              g.drawImage(shots.jelly, -88, -88, 176, 176);
            },
          ),
        );
        for (let j = 0; j < 16; j++) {
          const a = (j * TAU) / 16,
            k = s(beats, 8, 1.68);
          if (k > 0 && k < 1)
            fade(sin(PI * k), () =>
              box(
                94 + cos(a) * 222 * k,
                35 + sin(a) * 180 * k,
                13,
                13,
                2,
                j % 2 ? coral : "#81e8ff",
              ),
            );
        }
      });
    });
  });
  trim(u);
}
function voice(u) {
  back(u, true);
  firstPerson(
    u,
    true,
    "03   /   VOICE AI",
    ["Bondeth", "AI."],
    [
      "I’m building speech tools",
      "for people who switch",
      "between Khmer and English.",
    ],
    135,
  );
  art(1363, 0.93, () => {
    const life = s(beats, 2, 2) - s(beats, 9, 2);
    const cam = camera(
      -0.07 + 0.19 * life,
      -0.35 + 0.48 * s(beats, 0, 7),
      -0.08 + 0.114 * s(beats, 1, 6),
    );
    orbit(u, 1370, 540, 358, true);
    group(1363, 536 - 52 * life, 0.97 + 0.06 * life, 0, () => {
      plane(cam, 0, 0, 0, () => {
        box(-446, -283, 892, 566, 24, "#3e302a");
        panel(shots.voice, -436, -273, 872, 546, 16);
      });
      plane(cam, 0, 0, 172, () => {
        const a = spring(beats, 1.7, 2.36);
        if (a > 0)
          group(-158, 259 + 41 * (1 - a), a, 0, () => {
            box(-264, -99, 528, 198, 28, "#241c19", coral, 2);
            type("KH  /  EN", -222, -44, 27, pale, "Mono");
            const progress = s(beats, 2.5, 7);
            for (let i = 0; i < 52; i++) {
              const q = i / 51;
              const h =
                8 +
                89 *
                  sin(q * PI) *
                  (0.17 + 0.38 * rnd(i + 10) + 0.45 * pulse(1, q * 0.77));
              box(
                -223 + 8.6 * i,
                28 - h / 2,
                5,
                h,
                2,
                q < progress ? coral : "#bcab97",
              );
            }
            const x = -223 + progress * 440;
            line(
              [
                [x, -27],
                [x, 82],
              ],
              ivory,
              2,
            );
            dot(x, 82, 5, ivory);
          });
      });
      plane(cam, 0, 0, 239, () => {
        const p = spring(beats, 4, 2.36);
        if (p > 0)
          group(213, -55 + sin(beats * 0.75) * 17, p, 0, () => {
            box(-211, -139, 422, 278, 24, ivory, "#be7a40", 2);
            panel(shots.voice, -200, -128, 400, 256, 21, [1170, 335, 680, 445]);
            for (let k = 0; k < 3; k++) {
              const a = fract(beats / 2 - k / 3);
              fade(0.74 * sin(PI * a), () => {
                g.beginPath();
                g.arc(124, -48, 55 + 122 * a, -0.55, 0.55);
                g.strokeStyle = rust;
                g.lineWidth = 3;
                g.stroke();
              });
            }
          });
      });
    });
  });
  trim(u, true);
}
function phone(pic, col, x, y, scale, angle, turn) {
  group(x, y, scale, angle, () => {
    const cam = camera(-0.08, turn, 0);
    for (let i = -20; i <= 0; i += 4)
      plane(cam, 0, 0, i, () => {
        box(
          -188,
          -391,
          376,
          782,
          61,
          i === 0 ? ink : i === -20 ? "#555055" : "#807770",
          "#282628",
          2,
        );
      });
    plane(cam, 0, 0, 2, () => {
      crop(pic, [40 + col * 216, 96, 128, 267], -187, -390, 374, 780, 60);
      box(-187, -390, 374, 780, 60, null, "#ffffff99", 2);
      const sheen = grad(
        -190,
        -145,
        180,
        44,
        "#ffffff00",
        "#ffffff2b",
        "#ffffff00",
      );
      box(-186, -389, 372, 778, 59, sheen);
      g.save();
      box(-186, -389, 372, 778, 59);
      g.clip();
      sweep(-186, -389, 372, 778, 2 + col);
      g.restore();
    });
  });
}
function mobile(t) {
  const u = t - 8.55,
    a = out(u, 0, 0.82),
    fan = spring(beats, 0.7, 2.65),
    sw = s(beats, 5, 2),
    z = 0.1 * hit(4, 1.2) + 0.18 * s(beats, 8, 2.5);
  back(t);
  art(1308, 0.88, () => {
    for (let i = 0; i < 26; i++) {
      let y = 940 - i * 13;
      line(
        Array.from({ length: 98 }, (_, n) => [
          n * 21,
          y + (100 + i * 5) * sin(n * 0.058 + u * 1.1 + i * 0.05),
        ]),
        "#ffad774a",
        1.3,
      );
    }
    field(t, 1330, 500);
  });
  firstPerson(
    t - 8.55,
    false,
    "04   /   MOBILE APPS",
    ["Apsara", "Wallet."],
    ["I built a spending tracker", "for riel and dollars."],
    141,
  );
  art(1308, 0.88, () => {
    group(
      1308 - 110 * z,
      546 + 920 * (1 - a),
      0.93 + z * 0.65,
      -0.1 + 0.11 * sin(u * 1.4) + 0.3 * z,
      () => {
        for (let i of [-1, 1]) {
          let f = fan - 0.25 * sin(sw * PI);
          phone(
            i < 0 ? shots.wallet : shots.charts,
            i < 0 ? 1 : 2,
            i * f * 343,
            14 + 24 * sin(u * 2 + i) - 42 * hit(i < 0 ? 3 : 4, 1),
            0.82,
            i * (0.21 + 0.047 * pulse(4, i)) * f,
            -i * 0.53 * f,
          );
        }
        const spin = sw * PI;
        phone(
          sw < 0.5 ? shots.wallet : shots.charts,
          0,
          0,
          -16 + 12 * sin(u * 3),
          1.04 + 0.04 * pulse(4),
          -0.04,
          spin - (sw >= 0.5 ? PI : 0),
        );
      },
    );
  });
  trim(t);
}
function assistant(t) {
  const u = t - 12.82,
    a = s(beats, 5, 1.5);
  back(t, true);
  firstPerson(
    t - 12.82,
    true,
    "05   /   AI INTEGRATION",
    ["Apsara", "Assistant."],
    ["My AI assistant turns Khmer", "chats into verified orders."],
    136,
  );
  art(1371, 0.96, () => {
    const x = 1371,
      y = 535;
    coil(t, x, y, 1.04, 0.76);
    orbit(t, x, y, 357, true);
    group(
      x,
      y - 12 * cos((beats * PI) / 3),
      1 + 0.024 * pulse(4),
      0.042 * sin(u * 2),
      () => {
        fade(1 - a, () =>
          group(-150 * a, 0, 0.92 + 0.08 * out(u, 0, 0.67), -0.13 * a, () => {
            shade(() => box(-427, -274, 854, 548, 40, "#fff"));
            for (const [i, src] of [
              [0, [120, 98, 209, 46]],
              [1, [266, 152, 255, 49]],
              [2, [120, 205, 271, 46]],
              [3, [199, 259, 322, 68]],
            ]) {
              let k = spring(beats, 0.25 + i, 1.5) * (1 + 0.03 * hit(i + 1));
              if (k > 0)
                group(
                  (src[0] - 320) * 1.9,
                  (src[1] - 208) * 2.03 + 28 * (1 - k),
                  k,
                  0,
                  () =>
                    crop(shots.chat, src, 0, 0, src[2] * 1.9, src[3] * 1.9, 11),
                );
            }
          }),
        );
        fade(a, () =>
          group(
            170 * (1 - a),
            0,
            0.84 + 0.16 * spring(beats, 5.3, 2.3),
            0.08 * (1 - a),
            () => {
              shade(() => box(-444, -205, 888, 410, 31, "#fff"));
              crop(shots.order, [148, 244, 345, 150], -431, -187, 862, 375, 18);
              let q = spring(beats, 6.6, 1.75) * (1 + 0.066 * hit(9));
              if (q > 0)
                group(282, -196, q, 0, () => {
                  dot(0, 0, 64, "#107458");
                  let p = s(beats, 7.36, 0.64);
                  line(
                    [
                      [-30, 0],
                      [-9, 21],
                      [-9 + p * 44, 21 - p * 46],
                    ],
                    ivory,
                    9,
                  );
                });
            },
          ),
        );
      },
    );
  });
  trim(t, true);
}
function stack(t) {
  const u = t - 16.98,
    z = s(beats, 8, 3.5);
  back(t);
  art(1375, 0.83, () => field(t, 1380, 545));
  copy(() => {
    note("06   /   CUSTOM SOFTWARE", 104, 316, u);
    reveal("Connect", 95, 479, 138, ivory, u, 0.04);
    reveal("your tools.", 95, 618, 138, coral, u, 0.17);
    fade(out(u, 0.55), () =>
      type("I connect apps, APIs and data.", 105, 750, 44, pale, "Body"),
    );
  });
  art(1375, 0.83, () => {
    const cam = camera(1.05 + 0.12 * sin(u * 1.5), 0, 0);
    group(1375, 556, 0.94 + 0.08 * sin(u * 1.6) + z * 0.54, 0, () => {
      for (let i = 0; i < 3; i++) {
        let a = spring(beats, i - 0.24, 2.65),
          Z =
            (i - 1) * (318 + 22 * cos(u * 2) + 21 * pulse(2)) + 1500 * (1 - a);
        const theta = -0.53 + 0.38 * sin(u * 1.83) + 0.87 * (1 - a) + z * 1.44;
        const proj = (x, y, z) =>
          cam(
            x * cos(theta) - y * sin(theta),
            y * cos(theta) + x * sin(theta),
            z,
          );
        // The copper paths connect the same three physical ports on all planes.
        if (i > 0 && a > 0.2)
          for (let m = -1; m <= 1; m++) {
            const x = m * 143,
              y = -m * 53,
              prev = Z - 318 - 22 * cos(u * 2) - 21 * pulse(2),
              p = fract(beats * 0.5 + m * 0.25);
            line(
              [proj(x, y, prev).slice(0, 2), proj(x, y, Z).slice(0, 2)],
              "#ffa678ad",
              3,
            );
            const [X, Y] = proj(x, y, prev + (Z - prev) * p);
            glow(X, Y, 38 + 27 * pulse(1, m * 0.25), "#ff733dbb");
            dot(X, Y, 8, ivory);
          }
        for (let j = -16; j <= 0; j += 8)
          plane(proj, 0, 0, Z + j, () => {
            box(
              -280,
              -280,
              560,
              560,
              50,
              j < 0
                ? "#853419"
                : grad(-275, -275, 250, 240, "#fba577", "#e7643f", "#9f361e"),
              pale,
              3,
            );
            if (j < 0) return;
            box(-250, -250, 500, 500, 35, null, "#ffe0cc77", 2);
            for (let q = -2; q <= 2; q++) {
              let d = q * 62;
              line(
                [
                  [-250, d],
                  [-170, d],
                  [-120, d * 0.58],
                  [135, d * 0.58],
                  [170, d],
                  [250, d],
                ],
                "#571d1b94",
                4,
              );
              dot(-228, d, 8, pale);
              dot(228, d, 8, pale);
            }
            box(-143, -92, 286, 184, 29, ink, pale, 4);
            type(["DATA", "API", "APP"][i], 0, 23, 69, ivory, "Mono", "center");
          });
      }
    });
  });
  trim(t);
}
function end(t) {
  const u = t - 25.3;
  back(t);
  art(1440, 1, () => field(t, 1430, 502));
  art(1440, 1, () => {
    const x = 1440,
      y = 531;
    coil(t, x, y, 0.93, 0.67);
    robot(u, x, y, 15.5, true);
  });
  copy(() => {
    note("BONDETH   /   AVAILABLE FOR PROJECTS", 103, 326, u);
    reveal("Let’s build", 93, 494, 141, ivory, u, 0.09);
    reveal("your idea.", 93, 638, 141, coral, u, 0.22);
    let a = spring(beats, 2.64, 1.94);
    fade(a, () =>
      group(
        105,
        753 + (1 - a) * 72,
        1 + 0.03 * hit(6) + 0.022 * hit(8),
        0,
        () => {
          box(0, -66, 549, 120, 60, ivory);
          type("bondeth.dev", 48, 15, 59, ink);
          group(464 + 11 * pulse(2), -5 - 11 * pulse(2), 1, 0, () => {
            line(
              [
                [-20, 20],
                [20, -20],
              ],
              rust,
              7,
            );
            line(
              [
                [-16, -20],
                [20, -20],
                [20, 16],
              ],
              rust,
              7,
            );
          });
        },
      ),
    );
  });
  trim(t);
}
// A single cast of 3D blocks travels along helical paths. The blocks dock twice,
// then open a tunnel whose vanishing point becomes the next scene's iris.
const glyph = [
  "11111111000",
  "11111111110",
  "11100001111",
  "11100000111",
  "11100001111",
  "11111111100",
  "11111111100",
  "11100001111",
  "11100000111",
  "11100000111",
  "11100001111",
  "11111111110",
  "11111111000",
];
const bot = [
  "00000007770000000",
  "00000000800000000",
  "00011111111111000",
  "00110000000001100",
  "07100110001100170",
  "07100110001100170",
  "07107007070070170",
  "00110000700001100",
  "00011111111111000",
];
function grid(mask) {
  return mask.flatMap((str, y) =>
    [...str].flatMap((v, x) =>
      v === "0"
        ? []
        : [
            [
              x - (str.length - 1) * 0.5,
              y - (mask.length - 1) * 0.5,
              v !== "1",
            ],
          ],
    ),
  );
}
const mascot = grid(bot),
  letter = grid(glyph);
const count = Math.max(mascot.length, letter.length);
const mix = (a, b, p) => a + (b - a) * p;
function tunnel(u) {
  const w = canvas.width,
    h = canvas.height;
  // Brief expansion on each of the three internal musical accents.
  const impact = Object.values(cues.accents).reduce((sum, hit) => {
    const since = playhead / beat - hit;
    return sum + exp(-((since / (since < 0 ? 0.19 : 0.43)) ** 2));
  }, 0);
  const fly = s(u, 6.55, 2.66);
  const cx = mix(w * 0.5, portrait ? 532 : 1370, fly),
    cy = mix(h * 0.5, portrait ? 592 : 545, fly);
  back(u);
  group(cx, cy, 1 + 0.043 * impact, 0, () => {
    glow(0, 0, 670, "#ff824918");
    const phase = u * 0.53 + fly * 3.4 + 0.026 * sin(beats * PI);
    // Twelve nested, continuously advancing mechanical rings.
    for (let k = 0; k < 12; k++) {
      const q = fract(k / 12 + phase * 0.076);
      const radius = 76 + 1210 * q * q + 12 * pulse(1, k / 12);
      fade(0.8 * sin(q * PI), () => {
        group(0, 0, 1, k * 0.2 + u * (k % 2 ? -0.068 : 0.076), () => {
          for (let j = 0; j < 6; j++) {
            const a = (TAU * j) / 6;
            g.beginPath();
            g.arc(0, 0, radius, a + 0.027, a + 0.985);
            g.lineWidth = k % 3 === 0 ? 2.3 : 1.35;
            g.strokeStyle = k % 3 === 0 ? "#e8946c95" : "#fd977954";
            g.stroke();
            const b = a + 0.09 + fract(k * 0.2 + u * 0.09) * 0.8;
            dot(
              radius * cos(b),
              radius * sin(b),
              2 + q * 4,
              k % 2 ? coral : pale,
            );
          }
        });
      });
    }
    // Double helix of warm light trails, orbiting a moving camera.
    for (let arm = 0; arm < 14; arm++) {
      const pts = [];
      const theta = (arm * TAU) / 14 + phase * 0.8;
      for (let j = 0; j <= 54; j++) {
        let d = j / 54,
          r = 90 + d * d * 1210;
        const a = theta + 1.67 * d + sin(d * 6 - u * 0.82) * 0.3;
        pts.push([cos(a) * r, sin(a) * r]);
      }
      line(pts, arm % 3 === 0 ? "#ffbe903f" : "#fa87512b", 1.6);
    }
    const particles = [];
    const turn = s(u, 3.02, 1.87);
    const twist = -0.4 + 0.55 * sin(u * 1.11) + turn * TAU + fly * 1.58;
    const view = camera(
      0.13 + 0.16 * cos(u * 1.98),
      twist,
      0.1 * sin(u * 2.2) + fly * 0.42,
    );
    for (let i = 0; i < count; i++) {
      const depth = i / count;
      const [mx, my, mark] = mascot[i % mascot.length];
      const [bx, by] = letter[i % letter.length];
      const assemble = s(u, 0.13 + 0.71 * depth, 1.53);
      const swap = s(u, 2.96 + 0.45 * depth, 1.57);
      const launch = s(u, 6.3 + 0.62 * depth, 1.86);
      const scatter = 1 - assemble + sin(PI * swap) * 0.79 + launch;
      const a = i * 2.39996 + u * 1.74 + depth * 5.2;
      const radius = (360 + 500 * rnd(i)) * scatter;
      let x = mix(mx * 50, bx * 54, swap) + cos(a) * radius;
      let y = mix(my * 50, by * 54, swap) + sin(a) * radius;
      let z = sin(depth * 13 + u * 2.1) * 340 * scatter;
      const q = view(x, y, z);
      const rz = launch * 420 + q[2] * 0.53;
      const persp = 1330 / (1330 - rz);
      let size =
        mix(46, 49, swap) * (1 - 0.64 * scatter) * (1 - s(u, 7.02, 0.95));
      if (i >= mascot.length) size *= 1 - assemble + swap;
      if (i >= letter.length) size *= 1 - swap + launch;
      const shine = exp(-1 * ((u - 4.86 - depth * 1.17) / 0.21) ** 2);
      const hot = (mark && swap < 0.5) || swap > 0.5 || i >= mascot.length;
      const color = hot
        ? shine > 0.4
          ? ["#fff3cc", "#e97648", "#fffdee", "#b44725"]
          : orange
        : cream;
      if (size > 0.1)
        particles.push({
          x: q[0] * persp,
          y: q[1] * persp,
          size: size * persp,
          z: rz,
          color,
          a,
          scatter,
          shine,
        });
    }
    particles.sort((l, r) => l.z - r.z);
    for (const p of particles) {
      if (p.scatter > 0.15)
        line(
          [
            [p.x + p.y * 0.16 * p.scatter, p.y - p.x * 0.16 * p.scatter],
            [p.x, p.y],
          ],
          "#ff926770",
          2,
        );
      const local = camera(
        0.15 + 0.19 * cos(u * 1.98) + p.scatter * p.a,
        twist + p.scatter * 3,
        0.1 * sin(u * 2.2) + p.scatter * 1.2,
      );
      const cube = (x, y, z) => {
        const v = local(x, y, z);
        return [v[0] + p.x, v[1] + p.y, v[2]];
      };
      solid(cube, 0, 0, 0, p.size, p.size, p.size * 1.45, p.color);
      if (p.shine > 0.05) glow(p.x, p.y, 64, "#ffad6c55");
    }
    // Depth streaks accelerate past the lens during the exit.
    for (let i = 0; i < 174; i++) {
      const a = i * 2.4 + u * 0.19;
      const d = fract(rnd(2 * i) + u * 0.13 + fly * 0.55);
      const r = 275 + 1030 * d * d;
      const trail = 4 + 100 * fly * d * d;
      line(
        [
          [r * cos(a), r * sin(a)],
          [(r + trail) * cos(a), (r + trail) * sin(a)],
        ],
        i % 4 ? "#f9906377" : "#fff0dcad",
        d * 2 + 0.7,
      );
    }
  });
  const logo = s(u, 4.17, 1.04) * (1 - s(u, 6.1, 0.84));
  fade(logo, () =>
    type("B O N D E T H", w / 2, h / 2 + 442, 47, ivory, "Display", "center"),
  );
  fade(s(u, 7.45, 0.68), () =>
    reveal(
      "Selected work",
      cx,
      cy + 41,
      portrait ? 97 : 116,
      ivory,
      u,
      7.43,
      "center",
    ),
  );
  trim(u);
}
const beat = 60 / cues.bpm;
const duration = cues.bars * 4 * beat;
const shotsByName = {
  hello,
  freelance,
  career,
  pavilion: (u) => documentary(u, false),
  recognition: (u) => documentary(u, true),
  toolkit,
  tunnel,
  notch: (u) => notch(u),
  buddy: (u) => buddy(u),
  voice: (u) => voice(u),
  mobile: (u) => mobile(8.55 + u * 0.575),
  assistant: (u) => assistant(12.82 + u * 0.65),
  stack: (u) => stack(16.98 + u * 0.55),
  end: (u) => end(25.3 + u * 0.78),
};
const scenes = [{ to: "hello", bar: 0 }, ...cues.cuts].map((cue) => ({
  ...cue,
  at: cue.bar * 4 * beat,
  draw: shotsByName[cue.to],
}));
const transition = makeTransitions({
  g,
  portrait,
  photos,
  line,
  poly,
  dot,
  glow,
  grad,
  group,
  fade,
  box,
  s,
  mix,
  rnd,
  coral,
  pale,
  ivory,
});
let playhead = 0,
  beats = 0;
// Smooth attacks and longer releases, in beats from the current downbeat.
function hit(at, decay = 0.46) {
  const d = beats - at;
  return exp(-((d / (d < 0 ? 0.18 : decay)) ** 2));
}
function pulse(period = 1, offset = 0) {
  const at = Math.floor((beats - offset) / period) * period + offset;
  return hit(at) + hit(at + period);
}
function sweep(x, y, w, h, b) {
  const a = s(beats, b, 2.25);
  if (a === 0 || a === 1) return;
  const X = x - w * 0.4 + a * w * 1.8;
  g.fillStyle = grad(
    X - w * 0.23,
    y,
    X + w * 0.23,
    y + h * 0.14,
    "#fff5de00",
    "#fff3df38",
    "#fff5de00",
  );
  g.fillRect(x, y, w, h);
}
let cameraTravel = 0,
  side = 0;

// The caption plane travels faster than the artwork. The framing settles
// to its original position at both ends of the four-beat overlap.
function paint(index, t, travel = 0, direction = 0) {
  const { at, draw, to } = scenes[index];
  cameraTravel = travel;
  side = direction;
  const z = abs(travel);
  const cx = canvas.width / 2,
    cy = canvas.height / 2;
  g.save();
  g.translate(cx + travel * direction * cx * 0.044, cy);
  g.rotate(travel * direction * 0.032);
  g.scale(1 + 0.165 * z, 1 + 0.165 * z);
  g.translate(-cx, -cy);
  const u = t - at;
  beats = u / beat;
  draw(to === "tunnel" || to === "hello" ? u : max(0, u + 0.59));
  g.restore();
}

// Ease the camera for two beats on either side of each musical downbeat.
// A matte moves across two independently animated planes at the cut.
function frame(t) {
  g.resetTransform();
  playhead = t;
  const next = scenes.findIndex(
    (scene, i) => i > 0 && abs(t - scene.at) < 2 * beat,
  );
  if (next < 0) {
    paint(
      scenes.findLastIndex(({ at }) => t >= at),
      t,
    );
    return;
  }
  const cut = scenes[next],
    b = (t - cut.at) / beat;
  const exit = s(b, -2, 2.95),
    enter = 1 - s(b, -0.95, 2.95);
  const incoming = () => paint(next, t, -enter, cut.direction);
  if (b >= 1.6) {
    incoming();
    return;
  }
  paint(next - 1, t, exit, cut.direction);
  if (b <= -1.6) return;
  transition(cut, b, incoming);
}
// The loop reuses the live camera and mattes. The portrait's local clock
// crosses 1.5 s at the wrap, so position and velocity both stay continuous.
function teaser(t) {
  g.resetTransform();
  const id = scenes.findIndex((scene) => scene.to === "tunnel");
  const origin = scenes[id].at;
  const time = t < 5 ? t + 1.5 : t - 8.5;
  const logoTime = origin + t - 2.5;
  const entering = t < 5;
  const cut = entering ? scenes[id] : scenes[1];
  const b = (t - (entering ? 2.5 : 9)) / beat;
  const portraitShot = (z) => {
    playhead = time;
    paint(0, time, z, cut.direction);
  };
  const logoShot = (z) => {
    playhead = logoTime;
    paint(id, logoTime, z, cut.direction);
  };
  const [from, to] = entering
    ? [portraitShot, logoShot]
    : [logoShot, portraitShot];
  const incoming = () => to(s(b, -0.95, 2.95) - 1);
  if (b >= 1.6) return incoming();
  from(s(b, -2, 2.95));
  if (b > -1.6) transition(cut, b, incoming);
}
if (process.argv[2] === "poster") {
  frame(1.5);
  writeFileSync(
    "../../../tmp/studio/studio.webp",
    canvas.toBuffer("image/webp", 94),
  );
} else if (process.argv[2] === "stills") {
  const dir = portrait ? "../../../tmp/studio/vertical" : "../../../tmp/studio";
  mkdirSync(dir, { recursive: true });
  const frames =
    process.argv.length > 3
      ? process.argv.slice(3).map(Number)
      : [2, 9, 17, 24, 30, 35, 38.6, 41.6, 44.6, 49, 55, 61, 67, 73];
  for (const t of frames) {
    frame(t);
    writeFileSync(dir + "/" + t + ".png", canvas.toBuffer("image/png"));
  }
} else {
  const fps = 120;
  const loop = process.argv[2] === "loop";
  const draw = loop ? teaser : frame;
  const start = Number(process.env.START || 0),
    stop = Number(process.env.STOP || (loop ? 10 : duration));
  for (let i = start * fps; i < stop * fps; i++) {
    draw(i / fps);
    if (!process.stdout.write(canvas.data()))
      await once(process.stdout, "drain");
    if (i % fps === 0) console.error(i / fps + " / " + stop + " s");
  }
}
