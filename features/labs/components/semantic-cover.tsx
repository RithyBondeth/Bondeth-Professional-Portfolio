import styles from "./semantic-cover.module.css";

// A small, deterministic embedding map. Keep the points inside the lens
// separate so the nearest neighbours can be shown at a larger scale.
const clusters = [
  [62, 106, 39, 29],
  [129, 48, 41, 20],
  [234, 60, 45, 26],
  [263, 144, 45, 28],
  [115, 165, 48, 24],
];

export function SemanticCover() {
  return (
    <svg
      aria-hidden="true"
      data-semantic-cover=""
      viewBox="0 0 340 210"
      className={styles.map}
      fill="none"
    >
      <g stroke="currentColor" strokeWidth=".8" opacity=".22">
        {[50, 85, 120, 155, 190, 225, 260, 295].map((x) => (
          <path key={x} d={`M${x} 30v154`} strokeDasharray="1 5" />
        ))}
        {[52, 87, 122, 157].map((y) => (
          <path key={y} d={`M24 ${y}h292`} strokeDasharray="1 5" />
        ))}
      </g>
      {clusters.map(([cx, cy, w, h], group) => (
        <g key={cx} fill={group % 2 ? "var(--foreground)" : "currentColor"}>
          {Array.from({ length: 27 }, (_, i) => {
            const angle = i * 2.4 + group;
            const d = Math.sqrt((i + 1) / 27);
            return (
              <circle
                key={i}
                cx={+(cx + w * d * Math.cos(angle)).toFixed(2)}
                cy={+(cy + h * d * Math.sin(angle)).toFixed(2)}
                opacity={0.17 + (i % 5) * 0.09}
                r={i % 6 === 0 ? 3.2 : 1.65}
              />
            );
          })}
        </g>
      ))}
      <g
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeDasharray="2 5"
        className={styles.route}
      >
        <path d="M39 116Q84 141 125 77M92 161Q135 164 154 125M179 87Q237 28 285 53M224 120Q259 103 300 155" />
      </g>
      <g className={styles.lens}>
        <path d="M192 131l47 47" stroke="var(--foreground)" strokeWidth="12" />
        <path
          d="M211 150l29 29"
          stroke="var(--foreground)"
          strokeWidth="23"
          strokeLinecap="round"
        />
        <path
          d="M211 150l29 29"
          stroke="var(--primary-fill)"
          strokeWidth="17"
          strokeLinecap="round"
        />
        <path
          d="M212 146l29 29"
          stroke="white"
          opacity=".48"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle
          cx="158"
          cy="97"
          r="59"
          fill="var(--background)"
          stroke="var(--foreground)"
          strokeWidth="4"
        />
        <circle
          cx="158"
          cy="97"
          r="53"
          fill="var(--primary-fill)"
          fillOpacity=".1"
          stroke="currentColor"
          strokeOpacity=".5"
        />
        <circle
          cx="158"
          cy="97"
          r="37"
          stroke="currentColor"
          strokeDasharray="2 4"
          opacity=".5"
        />
        <path
          d="M116 96l24-32 34 6 25 24-26 36-36-11-21-23m24-32 17 33-20 22m37-49-17 27 16 33m-57-34 41 1 42-3"
          stroke="currentColor"
          strokeOpacity=".65"
          strokeWidth="1.6"
        />
        {[
          [116, 96],
          [140, 64],
          [174, 70],
          [199, 94],
          [173, 130],
          [137, 119],
        ].map(([x, y], i) => (
          <circle
            key={x}
            cx={x}
            cy={y}
            r={i % 2 ? 6 : 4.5}
            fill={i % 2 ? "var(--primary-fill)" : "var(--card)"}
            stroke="currentColor"
            strokeWidth="1.7"
          />
        ))}
        <circle
          cx="157"
          cy="97"
          r="15"
          fill="var(--primary-fill)"
          fillOpacity=".3"
          className={styles.pulse}
        />
        <circle
          cx="157"
          cy="97"
          r="9"
          fill="var(--primary-fill)"
          stroke="var(--foreground)"
          strokeWidth="2"
        />
        <path
          d="M153 97l3 3 5-6"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M112 82a48 48 0 0 1 34-31"
          stroke="white"
          strokeWidth="4"
          strokeLinecap="round"
          opacity=".65"
        />
      </g>
      <g className={styles.match}>
        <rect
          x="214"
          y="60"
          width="89"
          height="36"
          rx="10"
          fill="var(--card)"
          stroke="var(--border)"
        />
        <path
          d="M225 71h9l5 5v10h-14zm9 0v5h5m-11 4h7m-7 3h5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <text
          x="247"
          y="83"
          fill="var(--foreground)"
          fontSize="15"
          fontWeight="600"
          fontFamily="monospace"
        >
          0.96
        </text>
        <circle cx="292" cy="78" r="3" fill="var(--primary-fill)" />
      </g>
    </svg>
  );
}
