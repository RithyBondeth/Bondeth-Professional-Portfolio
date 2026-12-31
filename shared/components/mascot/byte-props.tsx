import type { MascotSection } from "./section-mascot";
import s from "./byte-props.module.css";

const ink = "#20232b",
  paper = "#fffcf1",
  orange = "var(--brand-pixel)",
  gold = "#ffc45b",
  mint = "#58e4b1";

function Heart({ x, y }: { x: number; y: number }) {
  return (
    <path
      transform={`translate(${x} ${y})`}
      d="M1 0h3v1h2V0h3v1h1v4H9v1H8v1H7v1H6v1H4V8H3V7H2V6H1V5H0V1h1Z"
      fill="#f16a56"
      stroke={ink}
      strokeWidth=".8"
    />
  );
}
function Plane() {
  return (
    <g className={s.plane}>
      <path
        d="M19 30l17-6-6 15-4-6-4 2 1-4Z"
        fill={paper}
        stroke={ink}
        strokeWidth="1.3"
      />
      <path d="M23 31l11-6-8 8-4 2Z" fill={orange} />
    </g>
  );
}
function Star({ x, y }: { x: number; y: number }) {
  return (
    <path
      fill={gold}
      stroke={ink}
      strokeWidth=".6"
      transform={`translate(${x} ${y})`}
      d="M3 0h2v2h1v1h2v2H6v1H5v2H3V6H2V5H0V3h2V2h1Z"
    />
  );
}

// Draw directly on Byte's 34 × 38 grid. Moving parts have their own pivots.
function Accessory({
  role,
  active,
  bonus,
}: {
  role: MascotSection;
  active: boolean;
  bonus: boolean;
}) {
  switch (role) {
    case "hero":
      return (
        active && (
          <g className={s.twinkle}>
            <Star x={-3} y={5} />
            <Star x={27} y={-2} />
          </g>
        )
      );
    case "showreel":
      return (
        <>
          <g className={s.board}>
            <path d="M19 28h16v11H19Z" />
            <path fill={paper} d="M21 30h12v1H21Zm0 3h5v1h-5Zm0 3h10v1H21Z" />
            <g className={s.clap}>
              <path d="M19 24h16v4H19Z" />
              <path
                fill={paper}
                d="M20 25h3l-2 2h-2Zm5 0h3l-2 2h-3Zm5 0h3l-2 2h-3Z"
              />
            </g>
          </g>
          {active && (
            <g className={s.play}>
              <path d="M9 12h16v9H9Z" />
              <path fill={bonus ? gold : paper} d="M15 12l6 4-6 4Z" />
            </g>
          )}
        </>
      );
    case "about":
      return (
        <>
          <g className={s.love}>
            <Heart x={12} y={28} />
          </g>
          {active && (
            <g className={s.rise}>
              <Heart x={23} y={4} />
            </g>
          )}
        </>
      );
    case "current-focus":
      return (
        <g className={s.aim}>
          <circle
            cx="30"
            cy="29"
            r="7"
            fill={paper}
            stroke={ink}
            strokeWidth="1.5"
          />
          <circle
            cx="30"
            cy="29"
            r="4.5"
            fill="none"
            stroke={orange}
            strokeWidth="2"
          />
          <path
            className={s.scan}
            d="M29 20h2v6h-2Zm0 12h2v6h-2Zm-8-4h6v2h-6Zm12 0h6v2h-6Z"
          />
          <path fill={bonus ? mint : orange} d="M29 28h2v2h-2Z" />
        </g>
      );
    case "skills":
      return (
        <>
          <g className={s.gear}>
            <path
              d="M0 23h4v2h2v-1h2v3H7v2h2v4H7v2h1v2H5v-1H4v2H0v-2h-2v1h-2v-3h1v-1h-2v-4h2v-2h-1v-3h3v1h1Z"
              stroke={ink}
              fill={gold}
            />
            <circle cx="2" cy="31" r="3" />
          </g>
          <g className={s.wrench}>
            <path
              d="M24 34l6-8v-4l3-2v4h3v-3l2 3-2 4h-3l-6 9Z"
              fill="#b8c8d2"
              stroke={ink}
              strokeWidth="1.5"
            />
          </g>
        </>
      );
    case "experience":
      return (
        <g className={s.case}>
          <path d="M26 30v-4h7v4" stroke={ink} strokeWidth="2" fill="none" />
          <path
            d="M22 29h15v10H22Z"
            fill="#99543a"
            stroke={ink}
            strokeWidth="1.5"
          />
          <path d="M22 33h15v1H22Z" />
          <path fill={gold} d="M28 32h3v3h-3Z" />
        </g>
      );
    case "education":
      return (
        <>
          <g className={s.cap}>
            <path d="M9 2h16v5H9Z" />
            <path d="M4 1l13-5 13 5-13 5Z" fill="#38425a" stroke={ink} />
            <path fill={gold} d="M27 1h1v5h1v3h-3V6h1Z" />
          </g>
          <g className={s.book}>
            <path
              d="M6 28l11 2 11-2v10l-11 2-11-2Z"
              stroke={ink}
              strokeWidth="1.5"
              fill={paper}
            />
            <path d="M16 30h2v9h-2Zm-7 1h5v1H9Zm11 0h5v1h-5Zm0 3h4v1h-4Z" />
          </g>
        </>
      );
    case "recognition":
      return (
        <g className={s.cup}>
          <path
            d="M21 25h15v4l-2 2H23l-2-2Z"
            fill="none"
            stroke={ink}
            strokeWidth="2"
          />
          <path
            d="M24 23h9v7l-3 3v3h3v2h-9v-2h3v-3l-3-3Z"
            fill={gold}
            stroke={ink}
            strokeWidth="1.3"
          />
          <path d="M25 24h2v5h-2Z" fill={paper} />
        </g>
      );
    case "services":
      return (
        <>
          <g className={s.build}>
            <path
              d="M19 26h17v13H19Z"
              stroke={ink}
              strokeWidth="1.5"
              fill={paper}
            />
            <path d="M19 26h17v3H19Z" />
            <path d="M20 27h2v1h-2Z" fill={gold} />
            <path className={s.block} d="M21 31h5v6h-5Z" fill={orange} />
            <path className={s.lines} d="M28 31h6v2h-6Zm0 4h4v2h-4Z" />
          </g>
          {active && (
            <path
              className={s.thumb}
              d="M0 30h3l2-6h2v5h5l-2 8H0Z"
              fill={gold}
              stroke={ink}
            />
          )}
        </>
      );
    case "projects":
      return (
        <>
          {[1, 27].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <path d="M0 29h1v-3h4v3h1v8H0Z" stroke={ink} fill="#bac7cc" />
              <path d="M0 32h6v3H0Z" fill={orange} />
              {active && (
                <g className={s.flame}>
                  <path fill={orange} d="M0 38h6v5H5v3H4v3H2v-3H1v-3H0Z" />
                  <path fill={gold} d="M2 38h2v6H2Z" />
                </g>
              )}
            </g>
          ))}
          {active && (
            <path
              className={s.dust}
              fill="#ad9785"
              d="M0 39h4v2H0Zm7 2h3v2H7Zm16 0h3v2h-3Zm6-2h5v2h-5Z"
            />
          )}
        </>
      );
    case "github":
      return (
        <>
          <g className={s.laptop}>
            <path
              d="M6 27h22v12H6Z"
              stroke={ink}
              strokeWidth="1.5"
              fill="#393f4d"
            />
            <path
              fill={mint}
              d="M11 30h3v1h2v3h-2v1h-3v-1h2v-3h-2Zm7 4h5v1h-5Z"
            />
            <path d="M3 38h28v2H3Z" />
          </g>
          {active &&
            [0, 1, 2, 3].map((i) => (
              <path
                key={i}
                className={s.commit}
                style={{ animationDelay: i * 140 + "ms" }}
                fill={i % 2 ? mint : "#269061"}
                d={`M${28 + (i % 2) * 5} ${7 - Math.floor(i / 2) * 5}h4v4h-4Z`}
              />
            ))}
        </>
      );
    case "writing":
      return (
        <>
          <path
            d="M4 25h16v15H4Z"
            fill={paper}
            stroke={ink}
            strokeWidth="1.5"
          />
          <path className={s.lines} d="M7 28h10v1H7Zm0 4h9v1H7Zm0 4h6v1H7Z" />
          <path
            className={s.pen}
            d="M14 36l1-5 11-11 4 4-11 11Z"
            fill={gold}
            stroke={ink}
            strokeWidth="1.5"
          />
        </>
      );
    case "media":
      return (
        <>
          {active && (
            <g className={s.print}>
              <path d="M23 25h13v15H23Z" fill={paper} stroke={ink} />
              <path d="M25 27h9v9h-9Z" fill="#84cabc" />
              <path d="M25 36l4-6 5 6Z" fill={ink} />
            </g>
          )}
          <g className={s.camera}>
            <path
              d="M6 28h6v-3h10v3h6v11H6Z"
              stroke={ink}
              strokeWidth="1.5"
              fill="#565b65"
            />
            <circle cx="17" cy="33" r="4" stroke={paper} strokeWidth="1.5" />
            <path fill={orange} d="M23 29h3v2h-3Z" />
            {active && (
              <g className={s.flash}>
                <Star x={21} y={23} />
              </g>
            )}
          </g>
        </>
      );
    case "recommendations":
      return (
        <>
          <g className={s.quote}>
            <path
              d="M21 25h16v10h-8l-4 4v-4h-4Z"
              fill={paper}
              stroke={ink}
              strokeWidth="1.5"
            />
            <path d="M24 28h10v1H24Zm0 3h7v1h-7Z" />
          </g>
          {active && (
            <g className={s.rise}>
              <Heart x={1} y={3} />
            </g>
          )}
        </>
      );
    case "contact":
    case "sent":
      return (
        <>
          <g className={s.mail}>
            <path
              d="M18 27h18v12H18Z"
              fill={paper}
              stroke={ink}
              strokeWidth="1.5"
            />
            <path
              d="M18 27l9 7 9-7"
              fill="none"
              stroke={ink}
              strokeWidth="1.5"
            />
          </g>
          {active && <Plane />}
        </>
      );
    case "lost":
      return (
        <>
          <path
            className={s.question}
            fill={orange}
            stroke={ink}
            strokeWidth=".6"
            d="M28 0h2v-2h6v2h2v5h-2v2h-2v2h-3V5h3V1h-3v2h-3Zm3 11h3v3h-3Z"
          />
          {active && (
            <path
              className={s.point}
              fill={orange}
              stroke={ink}
              d="M27 31h4v8h4l-6 6-6-6h4Z"
            />
          )}
        </>
      );
  }
}

// A second, section-specific reward appears on activation, including for
// keyboard users. Keep these separate from the entrance choreography.
function Reward({ role }: { role: MascotSection }) {
  switch (role) {
    case "hero":
      return (
        <g className={s.rise}>
          <Heart x={26} y={3} />
        </g>
      );
    case "projects":
      return (
        <g className={s.trail}>
          <Star x={-4} y={32} />
          <Star x={28} y={35} />
          <Star x={15} y={38} />
        </g>
      );
    case "showreel":
      return (
        <g className={s.ticket}>
          <path
            d="M-4 27h15v4H9v3h2v4H-4v-4h2v-3h-2Z"
            fill={gold}
            stroke={ink}
          />
          <path d="M2 29l5 3-5 3Z" />
        </g>
      );
    case "about":
      return (
        <g className={s.rise}>
          <Heart x={-2} y={7} />
        </g>
      );
    case "current-focus":
    case "sent":
    case "lost":
      return (
        <path
          className={s.tick}
          d="M-1 2l4 4 8-8"
          stroke={mint}
          strokeWidth="3"
          fill="none"
        />
      );
    case "skills":
      return (
        <g className={s.twinkle}>
          <Star x={-4} y={17} />
          <Star x={26} y={9} />
        </g>
      );
    case "experience":
      return (
        <g className={s.ticket}>
          <path d="M24 21h11v11H24Z" stroke={ink} fill={paper} />
          <path d="M26 23h7v2h-7Zm0 4h4v2h-4Z" fill={orange} />
        </g>
      );
    case "education":
      return (
        <g className={s.ticket}>
          <path d="M-1 25h12v14H-1Z" stroke={ink} fill={paper} />
          <path d="M1 28h8v1H1Zm0 3h6v1H1Z" />
          <circle cx="8" cy="36" r="2" fill={orange} />
        </g>
      );
    case "recognition":
      return (
        <g className={s.burst}>
          <Star x={-5} y={3} />
          <Star x={29} y={0} />
          <path fill={orange} d="M-4 16h3v3h-3ZM24 -5h3v3h-3Z" />
          <path fill={mint} d="M36 15h3v3h-3ZM7 -4h3v3H7Z" />
        </g>
      );
    case "services":
      return (
        <path
          className={s.tick}
          d="M24 32l3 3 6-6"
          fill="none"
          stroke={mint}
          strokeWidth="2"
        />
      );
    case "github":
      return (
        <g className={s.ticket} fill={mint} stroke={ink} strokeWidth=".6">
          <path d="M4 0L-2 5l6 5 2-2-4-3 4-3ZM10 0l6 5-6 5-2-2 4-3-4-3Z" />
        </g>
      );
    case "writing":
      return (
        <path
          className={s.tick}
          d="M7 36l3-4 1 5 3-2 3 1"
          fill="none"
          stroke={orange}
          strokeWidth="1.7"
        />
      );
    case "media":
      return (
        <g className={s.ticket}>
          <Heart x={-1} y={21} />
        </g>
      );
    case "recommendations":
      return (
        <g className={s.twinkle}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} x={i * 8 - 3} y={-5} />
          ))}
        </g>
      );
    case "contact":
      return (
        <path
          className={s.stamp}
          d="M24 29h8v8h-8Z"
          fill={orange}
          stroke={ink}
        />
      );
  }
}

export function ByteProps({
  section,
  active,
  surprise,
}: {
  section: MascotSection;
  active: boolean;
  surprise: boolean;
}) {
  return (
    <svg
      className={s.props}
      aria-hidden="true"
      viewBox="0 0 34 38"
      fill={ink}
      shapeRendering="crispEdges"
    >
      <Accessory role={section} active={active} bonus={surprise} />
      {surprise ? (
        <Reward role={section} />
      ) : active &&
        (section === "recognition" ||
          section === "skills" ||
          section === "sent") ? (
        <g className={s.burst}>
          <Star x={-3} y={3} />
          <Star x={27} y={0} />
        </g>
      ) : null}
    </svg>
  );
}
