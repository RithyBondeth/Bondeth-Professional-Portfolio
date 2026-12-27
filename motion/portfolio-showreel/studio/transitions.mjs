// All distances are in stage pixels. The two scenes remain live under each
// moving matte. The same paths drive clipping, reflections and rim lighting.
export function makeTransitions({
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
}) {
  const { sin, cos, PI, abs, exp, max, min } = Math,
    tau = PI * 2;
  const { width: w, height: h } = g.canvas;
  const ax = portrait ? 532 : 1360,
    ay = portrait ? 592 : 538;
  const metal = [
    "#301d1b",
    "#8c3822",
    "#ff8653",
    "#ffc490",
    "#ffe7cc",
    "#eb633b",
    "#793623",
  ];
  const light = "#fff6db";

  function flare(x, y, size, angle) {
    if (size <= 0.001) return;
    group(x, y, size, angle, () => {
      glow(0, 0, 175, "#ff793c78");
      glow(0, 0, 62, "#ffba68a8");
      for (const [a, len, ht] of [
        [0, 376, 2],
        [0, 170, 6],
        [PI / 2, 51, 1.5],
      ]) {
        group(0, 0, 1, a, () => {
          poly(
            [
              [-len, 0],
              [0, -ht],
              [len, 0],
              [0, ht],
            ],
            grad(-len, 0, len, 0, "#ff955100", "#fff7cb", "#ff955100"),
          );
        });
      }
      dot(0, 0, 5, light);
    });
  }
  function inside(draw) {
    g.save();
    g.clip();
    draw();
    g.restore();
  }

  // Orbit in the portrait, zoom through a pixel in the toolkit, pull a
  // browser window out of the vanishing point, then fly through the chip.
  function lens(mode, dir, b, draw) {
    const p = s(b, -1.16, 2.56),
      strength = sin(PI * p);
    const iris = mode === "orbit",
      chip = mode === "chip",
      square = mode === "pixel";
    const drift = iris ? s(p, 0.32, 0.63) : p;
    const x = mix(ax, w / 2, drift),
      y = mix(iris ? ay - 140 : ay, h / 2, drift);
    const r = 0.01 + 1610 * (0.23 * p + 0.77 * p * p);
    const roll = dir * (1 - p) ** 2 * (chip ? 1.36 : square ? 1.95 : 0.44);
    const aspect = mode === "browser" ? 1.6 : chip ? 1.12 : 1;
    const round = iris ? 1 : square ? 0.09 : chip ? 0.18 : 0.075;
    const stretch = chip ? 1 - 0.5 * (1 - p) ** 2 : 1;
    function contour(R, rot) {
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.scale(aspect, stretch);
      g.beginPath();
      if (iris) g.arc(0, 0, R, 0, tau);
      else g.roundRect(-R, -R, R * 2, R * 2, R * round);
      g.restore();
    }
    contour(r, roll);
    inside(draw);
    if (strength < 0.0001) return;
    // Light catches the leading bevel first. Reflected copies rotate at
    // different speeds to give a sense of travelling through real thickness.
    const hot = exp(-((b * 4) ** 2));
    fade(strength, () => {
      for (let i = 5; i >= 0; i--) {
        const d = i * (24 + 10 * i) * strength,
          R = r + d;
        contour(R, roll + dir * 0.034 * i * strength);
        g.lineWidth = i === 0 ? 16 + 11 * hot : i === 1 ? 4 : 1.8;
        g.strokeStyle =
          i === 0
            ? grad(x - r, y - r, x + r, y + r, ...metal)
            : i === 1
              ? pale
              : "#ff975eac";
        g.stroke();
      }
      for (let i = 0; i < 3; i++) {
        const R = r + strength * (15 + 37 * i);
        contour(R, roll + dir * 0.01 * i);
        g.lineWidth = 1.6;
        g.strokeStyle = i === 0 ? light : coral;
        g.setLineDash(i === 0 ? [11, 8] : [42, 120]);
        g.lineDashOffset = dir * p * 600;
        g.stroke();
        g.setLineDash([]);
      }
      if (iris) {
        for (let i = 0; i < 120; i++) {
          const a = (i * tau) / 120 + p * dir * 1.7;
          const length = i % 10 ? (i % 2 ? 8 : 15) : 35;
          const R = r + 62 * strength;
          line(
            [
              [x + cos(a) * R, y + sin(a) * R],
              [x + cos(a) * (R + length), y + sin(a) * (R + length)],
            ],
            i % 10 ? pale : light,
            2.3,
          );
        }
        for (let j = 0; j < 3; j++) {
          const a = (p - 0.44) * dir * 4.2 + PI + (j * tau) / 3;
          g.beginPath();
          g.arc(x, y, r + 3, a - 0.73, a);
          g.lineWidth = 6;
          g.strokeStyle = light;
          g.stroke();
          flare(
            x + cos(a) * r,
            y + sin(a) * r,
            j ? 0.48 : 1.25 + 0.52 * hot,
            0,
          );
        }
      } else {
        // Parallel traces run along the four edges like a circuit board.
        group(x, y, 1, roll, () => {
          g.scale(aspect, stretch);
          for (let j = 0; j < 4; j++) {
            group(0, 0, 1, (j * PI) / 2, () => {
              for (let i = 0; i < 28; i++) {
                const k = (i / 27 - 0.5) * 1.59,
                  X = k * r;
                const len = 12 + rnd(i + 13 * j) * 102 * strength;
                const u = r + 18;
                if (square) {
                  const side = min(28, r * 0.062) * (0.35 + 0.65 * rnd(i + 1));
                  box(X, u + len, side, side, 1, i % 3 ? coral : pale);
                } else {
                  line(
                    [
                      [X, u],
                      [X, u + len],
                      [X + 12, u + len + 12],
                    ],
                    i % 4 ? "#ffa27199" : ivory,
                    2,
                  );
                  dot(X + 12, u + len + 12, 3, pale);
                }
              }
              const k = (p * 2 - 1) * r * 0.83;
              flare(j % 2 ? k : -k, r, j % 2 ? 0.52 : 1.3 + hot * 0.4, 0);
            });
          }
        });
      }
      // Radial streaks vary with lens velocity and distance from the axis.
      for (let i = 0; i < 98; i++) {
        const a = i * 2.39996 + dir * p * 0.18;
        const R = (125 + 1330 * rnd(i + 74)) * (0.42 + 1.44 * p);
        const l = R * (0.03 + 0.23 * rnd(i)) * strength;
        line(
          [
            [x + R * cos(a), y + R * sin(a)],
            [x + (R + l) * cos(a), y + (R + l) * sin(a)],
          ],
          i % 5 ? "#ff9e6c60" : "#ffdeb997",
          1 + 2 * rnd(i),
        );
      }
    });
  }
  // A travelling crest turns the timeline into a bundle of light fibres.
  // For the chat scene the same motion runs up the phone as a waveform.
  function silk(mode, dir, b, draw) {
    const p = s(b, -1.48, 1.48 * 2),
      m = sin(p * PI);
    const up = mode === "wave",
      width = up ? h : w,
      height = up ? w : h;
    const point = (v, j) => {
      const a = v * 5.1 - p * 4 + j * 0.018;
      const bend = up ? sin(9.6 * v - p * 4 + j * 0.072) * 100 : sin(a) * 178;
      const twist = cos(v * 4 + p * 5) * sin(j * 0.044) * 99;
      const X = mix(-430, width + 430, p) + m * (bend + j * 2.65 + twist);
      return up ? [height * v, h - X] : [dir > 0 ? X : w - X, height * v];
    };
    const strand = (j) =>
      Array.from({ length: 73 }, (_, i) => point(i / 72, j));
    const path = strand(0);
    g.beginPath();
    for (const pt of path) g.lineTo(...pt);
    if (up) {
      g.lineTo(w, h);
      g.lineTo(0, h);
    } else {
      g.lineTo(dir > 0 ? 0 : w, h);
      g.lineTo(dir > 0 ? 0 : w, 0);
    }
    g.closePath();
    inside(draw);
    fade(m, () => {
      for (let i = -39; i <= 39; i++) {
        const j = i * 1.6,
          pts = strand(j);
        if (i === -6)
          poly([...pts, ...strand(9.6).reverse()], grad(0, 0, w, h, ...metal));
        const q = (i + 39) / 78;
        const color =
          i % 6 === 0 ? light : i % 2 === 0 ? "#ff865dbc" : "#ffba867b";
        line(pts, color, i % 6 === 0 ? 2.6 : 1.4);
        if (i % 3 === 0) {
          const v = (rnd(i + 63) + p * 0.86) % 1;
          const [x, y] = point(v, j);
          dot(x, y, 2.2 + sin(q * PI) * 3, i % 2 ? pale : coral);
        }
      }
      for (let i = -1; i <= 1; i++) {
        const j = 12 * i;
        const v = dir === 1 ? p : 1 - p;
        const trail = Array.from({ length: 21 }, (_, k) =>
          point(v - (k / 20) * dir * 0.27, j),
        );
        line(trail, light, 3.2);
        flare(...point(v, j), i === 0 ? 1.65 : 0.58, up ? 0 : -0.16);
      }
    });
  }

  // A strip of actual frames travels between the pavilion and ceremony.
  function film(b, draw) {
    const p = s(b, -1.5, 3),
      m = sin(PI * p);
    const theta = -0.21 + 0.37 * p;
    const x = mix(-560, w + 560, p);
    const len = h + 1080;
    g.save();
    g.translate(x, h / 2);
    g.rotate(theta);
    g.beginPath();
    g.rect(-3900, -len / 2, 3900, len);
    g.restore();
    inside(draw);
    group(x, h / 2, 1, theta, () => {
      const fw = portrait ? 332 : 417;
      box(
        -fw / 2 - 26,
        -len / 2,
        fw + 52,
        len,
        0,
        grad(-fw / 2 - 26, 0, fw / 2 + 26, 0, ...metal),
      );
      box(-fw / 2 - 14, -len / 2, fw + 28, len, 0, "#1b1211");
      for (let side of [-1, 1]) {
        for (let i = -35; i < 36; i++)
          box(
            side * (fw / 2 - 10) - 10,
            i * 52 - 107 * p,
            20,
            31,
            4,
            "#ffe7c6",
          );
        line(
          [
            [side * (fw / 2 + 43), -len / 2],
            [side * (fw / 2 + 43), len / 2],
          ],
          pale,
          2,
        );
      }
      const cells = [
        photos.booth,
        photos.pavilion,
        photos.ceremony,
        photos.award,
      ];
      for (let i = -4; i <= 6; i++) {
        const picture = cells[(i + 5) % 4];
        const W = fw - 66,
          H = W * 0.78;
        const y = (i - 2.2 * p) * (H + 16);
        const scale = max(W / picture.width, H / picture.height);
        const sw = W / scale,
          sh = H / scale;
        g.drawImage(
          picture,
          (picture.width - sw) / 2,
          (picture.height - sh) * 0.35,
          sw,
          sh,
          -W / 2,
          y - H / 2,
          W,
          H,
        );
        box(-W / 2, y - H / 2, W, H, 1, "#ff76252d", pale, 1);
      }
      const hot = exp(-((b * 3.8) ** 2));
      fade(m, () => {
        box(
          -fw * 0.9,
          -len / 2,
          fw * 1.8,
          len,
          0,
          grad(
            -fw * 0.9,
            0,
            fw * 0.9,
            0,
            "#ff853d00",
            "#f16b3550",
            "#ffbe8244",
            "#ff7d3b00",
          ),
        );
        flare(-fw * 0.51, (p - 0.5) * h, 1.3 + hot, -theta);
        flare(fw * 0.51, (0.5 - p) * h, 0.88, -theta);
      });
    });
  }

  // Offset section planes open in sequence. The three handset panels fan
  // upward, the pavilion's fins descend, and PCB traces run across the stack.
  function planes(mode, dir, b, draw) {
    const across = mode === "circuit",
      mobile = mode === "panels";
    const n = across ? 13 : mobile ? 3 : 7;
    const W = across ? h : w,
      H = across ? w : h;
    const theta = mobile ? -0.136 : across ? 0.105 : 0.18;
    const span = (W + H * 0.28) / n,
      start = -H * 0.14;
    const pt = (x, y) => {
      const a = x + theta * (y - H * 0.5);
      return across ? [y, a] : [a, dir === 1 ? h - y : y];
    };
    const planes = Array.from({ length: n }, (_, i) => {
      const q = i / (n - 1);
      const lag = mobile
        ? abs(0.5 - q) * 1.5 - 0.48
        : across
          ? sin(q * 4.1 - 2.05) * 0.42
          : 0.5 - q;
      const u = s(b - lag, -1.03, 2.06),
        a = start + i * span;
      return { u, a, y: mix(-340, H + 340, u) };
    });
    g.beginPath();
    for (const { a, y } of planes) {
      g.moveTo(...pt(a, -100));
      g.lineTo(...pt(a + span + 0.5, -100));
      g.lineTo(...pt(a + span + 0.5, y));
      g.lineTo(...pt(a, y));
      g.closePath();
    }
    inside(draw);
    planes.forEach(({ a, y, u }, i) => {
      const m = sin(PI * u),
        d = mobile ? 152 : across ? 66 : 108;
      fade(m, () => {
        const rect = (offset, depth, fill) => {
          const v = y + offset;
          poly(
            [
              pt(a, v),
              pt(a + span, v),
              pt(a + span, v + depth),
              pt(a, v + depth),
            ],
            fill,
          );
        };
        rect(
          -d * 1.7,
          d * 3,
          grad(
            ...pt(a, y - d * 1.7),
            ...pt(a, y + d * 1.3),
            "#23161100",
            "#28130a99",
            "#ff803b55",
            "#ff803b00",
          ),
        );
        rect(
          -d * 0.62,
          d,
          grad(...pt(a, y - d * 0.62), ...pt(a, y + d * 0.38), ...metal),
        );
        for (let k = -2; k < 4; k++) {
          const z = y + k * (14 + d * 0.34);
          line(
            [pt(a, z), pt(a + span, z)],
            k === 1 ? light : pale,
            k === 1 ? 4 : 1.5,
          );
        }
        const v = across ? 7 : mobile ? 20 : 10;
        for (let j = 1; j < v; j++) {
          const pos = a + (span * j) / v;
          const length = (72 + 224 * rnd(i * 18 + j)) * m;
          const head = pt(pos, y + length);
          line([pt(pos, y), head], j % 2 ? "#ffa271cc" : "#ffe0bcaa", 2);
          if (across) dot(...head, 4, pale);
          else if (j % 3 === 0)
            line([pt(pos, y - length), pt(pos, y - 24)], pale, 1.8);
        }
        if (i % 2 === 0 || mobile)
          flare(
            ...pt(a + span * u, y + d * 0.36),
            mobile ? 1.22 : 0.74,
            across ? 0 : theta,
          );
      });
    });
  }
  return function transition({ motion, direction }, beat, draw) {
    if (motion === "film") film(beat, draw);
    else if (["orbit", "chip", "pixel", "browser"].includes(motion))
      lens(motion, direction, beat, draw);
    else if (motion === "wave" || motion === "ribbon")
      silk(motion, direction, beat, draw);
    else planes(motion, direction, beat, draw);
  };
}
