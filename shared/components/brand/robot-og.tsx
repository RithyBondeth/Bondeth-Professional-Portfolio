import {
  ROBOT_MARK,
  ROBOT_DARK_PALETTE,
  ROBOT_LIGHT_PALETTE,
  ROBOT_HEAD_VIEWBOX,
} from "@/shared/components/mascot/robot-geometry";

/**
 * Byte's head for Satori-rendered OG images. Satori resolves neither CSS
 * variables nor stylesheets, so this draws from the literal palettes; the
 * geometry is the same data the live logo uses. `inverse` is for dark grounds.
 */
export function RobotOg({
  size = 64,
  inverse = false,
}: {
  size?: number;
  inverse?: boolean;
}) {
  const palette = inverse ? ROBOT_DARK_PALETTE : ROBOT_LIGHT_PALETTE;
  const { width, height } = ROBOT_HEAD_VIEWBOX;

  return (
    <svg
      width={(size * width) / height}
      height={size}
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      xmlns="http://www.w3.org/2000/svg"
    >
      {ROBOT_MARK.map(([x, y, w, h, paint]) => (
        <rect
          key={`${x}-${y}-${w}-${h}`}
          x={x}
          y={y}
          width={w}
          height={h}
          fill={palette[paint]}
        />
      ))}
    </svg>
  );
}
