/**
 * Byte, the portfolio mascot, as pixel geometry.
 *
 * Plain data rather than markup so the same robot can be drawn by three very
 * different renderers without drifting apart: the animated React mascot (CSS
 * variables, mood faces), the OG images (Satori — literal colours, no CSS),
 * and the favicon generator. Every rect is `[x, y, width, height, paint]` on a
 * 34 × 38 grid; the head-only crop is the top 26 rows.
 */

export type RobotPaint =
  | "ink"
  | "face"
  | "shade"
  | "accent"
  | "light"
  | "visor"
  | "glint"
  | "copper"
  | "peach"
  | "rim"
  | "reflection"
  | "bezel"
  | "depth"
  | "white"
  | "led"
  | "edge"
  | "warm";
export type RobotRect = readonly [number, number, number, number, RobotPaint];

export type RobotMood =
  "idle" | "happy" | "wink" | "wave" | "think" | "load" | "sleep" | "surprised";

export const ROBOT_FULL_VIEWBOX = { width: 34, height: 38 } as const;
export const ROBOT_HEAD_VIEWBOX = { width: 34, height: 26 } as const;

// Overlap the strips so the corners stay seamless at fractional scales.
function panel(
  x: number,
  y: number,
  w: number,
  h: number,
  paint: RobotPaint,
  bevel = 1,
): RobotRect[] {
  return [
    [x + bevel, y, w - 2 * bevel, h, paint],
    [x, y + bevel, w, h - 2 * bevel, paint],
  ];
}

function mirrored(left: RobotRect[]): RobotRect[] {
  return left.map(([x, y, w, h, paint]) => [
    ROBOT_FULL_VIEWBOX.width - x - w,
    y,
    w,
    h,
    paint,
  ]);
}

const ear: RobotRect[] = [
  ...panel(0, 12, 6, 9, "ink"),
  [1, 13, 4, 7, "copper"],
  [1, 13, 3, 5, "accent"],
  [1, 14, 1, 3, "peach"],
];
export const ROBOT_EARS = [...ear, ...mirrored(ear)];

export const ROBOT_ANTENNA_STEM: RobotRect[] = [
  [16, 3, 2, 5, "ink"],
  [16, 5, 0.5, 1, "shade"],
  [14, 6, 6, 2, "ink"],
];
export const ROBOT_ANTENNA_TIP: RobotRect[] = [
  ...panel(14, 0, 6, 5, "ink"),
  [15, 1, 4, 3, "accent"],
  [15, 1, 2, 1, "peach"],
  [15, 3.5, 4, 0.5, "copper"],
  [15.5, 1.5, 1, 0.5, "face"],
];

export const ROBOT_HEAD: RobotRect[] = [
  ...panel(3, 7, 28, 18, "ink", 2),
  ...panel(4, 8, 26, 16, "shade", 2),
  ...panel(4, 8, 25, 15, "face", 2),
  ...panel(6, 10, 22, 12, "visor", 2),
  [6, 8, 21, 0.5, "white"],
  [6, 22.5, 21, 0.5, "rim"],
  [8, 10, 18, 1, "bezel"],
  [8, 21, 18, 1, "depth"],
  [7, 12, 1, 1, "glint"],
  [8, 11, 2, 1, "reflection"],
  [12, 11, 1, 0.5, "glint"],
  [26, 19, 1, 1, "glint"],
  [23, 20, 3, 1, "bezel"],
  [7, 17, 2, 1, "accent"],
  [25, 17, 2, 1, "accent"],
  [7, 17, 1, 0.5, "peach"],
  [25, 17, 1, 0.5, "peach"],
];

export const ROBOT_TORSO: RobotRect[] = [
  [13, 25, 8, 2, "ink"],
  [15, 25, 4, 1, "shade"],
  ...panel(8, 26, 18, 12, "ink", 2),
  ...panel(10, 27, 14, 9, "copper"),
  ...panel(10, 27, 14, 8, "accent"),
  [11, 27, 12, 1, "peach"],
  [14, 27, 6, 1, "copper"],
  [15, 27, 4, 0.5, "shade"],
  [11, 35, 12, 0.5, "edge"],
  // Recessed power indicator and speaker grille.
  [11, 29, 5, 3, "visor"],
  [12, 30, 3, 1, "light"],
  [12, 30, 1, 0.5, "led"],
  [12, 33, 1, 1, "copper"],
  [14, 33, 1, 1, "copper"],
  [16, 33, 1, 1, "copper"],
  // Pixel B.
  [19, 29, 1, 5, "visor"],
  [20, 29, 1, 1, "visor"],
  [21, 30, 1, 1, "visor"],
  [20, 31, 1, 1, "visor"],
  [21, 32, 1, 1, "visor"],
  [20, 33, 1, 1, "visor"],
];

export const ROBOT_ARM_LEFT: RobotRect[] = [
  [7, 28, 3, 4, "ink"],
  ...panel(3, 27, 6, 9, "ink"),
  [4, 28, 4, 4, "shade"],
  [4, 28, 3, 3, "face"],
  [4, 33, 4, 2, "accent"],
  [4, 34.5, 4, 0.5, "copper"],
  [4, 33, 3, 0.5, "peach"],
  [4.5, 28, 2, 0.5, "white"],
  [4, 31, 3, 0.5, "rim"],
];
export const ROBOT_ARM_RIGHT = mirrored(ROBOT_ARM_LEFT);

function openEye(x: number): RobotRect[] {
  return [
    ...panel(x, 12, 4, 5, "face"),
    [x + 1, 16, 2, 1, "warm"],
    [x + 0.5, 13, 1, 1, "white"],
    [x + 3, 15, 0.5, 1, "warm"],
  ];
}
const eye = openEye(10);
const OPEN_EYES = [...eye, ...openEye(20)];
const arch: RobotRect[] = [
  [10, 15, 1, 2, "face"],
  [11, 14, 2, 2, "face"],
  [13, 15, 1, 2, "face"],
];
const HAPPY_EYES = [...arch, ...mirrored(arch)];
const SMILE: RobotRect[] = [
  [13, 18, 2, 1, "peach"],
  [15, 19, 4, 1, "peach"],
  [19, 18, 2, 1, "peach"],
  [14, 18.5, 1, 1, "peach"],
  [19, 18.5, 1, 1, "peach"],
];
const CHEEKS: RobotRect[] = [
  [8, 18, 2, 1, "accent"],
  [24, 18, 2, 1, "accent"],
];

export interface RobotFace {
  eyes: readonly RobotRect[];
  mouth: readonly RobotRect[];
  cheeks?: readonly RobotRect[];
}

export const ROBOT_FACES: Record<RobotMood, RobotFace> = {
  idle: { eyes: OPEN_EYES, mouth: SMILE },
  happy: { eyes: HAPPY_EYES, mouth: SMILE, cheeks: CHEEKS },
  wave: { eyes: OPEN_EYES, mouth: SMILE, cheeks: CHEEKS },
  wink: {
    eyes: [...eye, [20, 15, 4, 1, "face"], [22, 14, 2, 1, "face"]],
    mouth: SMILE,
    cheeks: CHEEKS,
  },
  think: {
    eyes: [
      [11, 12, 3, 4, "face"],
      [21, 12, 3, 4, "face"],
    ],
    mouth: [[16, 18, 4, 1, "peach"]],
  },
  load: {
    eyes: OPEN_EYES,
    mouth: [
      [13, 18, 2, 2, "peach"],
      [16, 18, 2, 2, "peach"],
      [19, 18, 2, 2, "peach"],
    ],
  },
  sleep: {
    eyes: [
      [10, 16, 4, 1, "face"],
      [20, 16, 4, 1, "face"],
    ],
    mouth: [[16, 19, 2, 1, "peach"]],
  },
  surprised: {
    eyes: [...panel(9, 12, 5, 5, "face"), ...panel(20, 12, 5, 5, "face")],
    mouth: [...panel(15, 18, 4, 3, "peach"), [16, 19, 2, 1, "visor"]],
  },
};

export const ROBOT_MARK = [
  ...ROBOT_EARS,
  ...ROBOT_ANTENNA_STEM,
  ...ROBOT_ANTENNA_TIP,
  ...ROBOT_HEAD,
  ...OPEN_EYES,
  ...SMILE,
];

// Keep the ceramic shell and display consistent as the page changes theme.
export const ROBOT_LIGHT_PALETTE: Record<RobotPaint, string> = {
  ink: "#141413",
  face: "#FFFCF1",
  shade: "#B9B6AC",
  accent: "#D97757",
  light: "#58E4B1",
  visor: "#20232B",
  glint: "#414753",
  copper: "#A24932",
  peach: "#FFB58C",
  white: "#FFFFFF",
  rim: "#E4DECE",
  reflection: "#535966",
  bezel: "#303541",
  depth: "#171921",
  led: "#C1FFE5",
  edge: "#C56344",
  warm: "#E0DCCD",
};

export const ROBOT_DARK_PALETTE: Record<RobotPaint, string> = {
  ...ROBOT_LIGHT_PALETTE,
  ink: "#FAF9F5",
};

export const ROBOT_CSS_PALETTE: Record<RobotPaint, string> = {
  ...ROBOT_LIGHT_PALETTE,
  ink: "var(--foreground)",
  accent: "var(--brand-pixel)",
};
