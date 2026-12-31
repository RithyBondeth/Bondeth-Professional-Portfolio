// Run with Node 22.18+ after changing Byte's shared pixel geometry.
import sharp from "sharp";
import { writeFile } from "node:fs/promises";
import {
  ROBOT_MARK,
  ROBOT_LIGHT_PALETTE,
  ROBOT_DARK_PALETTE,
} from "../shared/components/mascot/robot-geometry.ts";

const pixels = ROBOT_MARK.map(
  ([x, y, w, h, paint]) =>
    `<rect class="${paint}" x="${x}" y="${y}" width="${w}" height="${h}"/>`,
).join("\n");
const css = (palette) =>
  Object.entries(palette)
    .map(([name, color]) => `.${name}{fill:${color}}`)
    .join("");
const icon = (
  size,
  touch = false,
) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 40 40">
<style>
.bg{fill:#FAF9F5}${css(ROBOT_LIGHT_PALETTE)}
@media (prefers-color-scheme: dark){.bg{fill:#141413}${css(ROBOT_DARK_PALETTE)}}
</style>
<rect class="bg" width="40" height="40" rx="${touch ? 0 : 8}"/>
<g transform="translate(3 7)">
${pixels}
</g>
</svg>
`;
await writeFile("app/icon.svg", icon(32));
await sharp(Buffer.from(icon(180, true)))
  .png()
  .toFile("app/apple-icon.png");

// ICO directory entries point to the three embedded PNGs.
const sizes = [16, 32, 48];
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
const chunks = [header];
let offset = header.length;
for (const [index, size] of sizes.entries()) {
  const png = await sharp(Buffer.from(icon(192)))
    .resize(size)
    .png()
    .toBuffer();
  const pos = 6 + index * 16;
  header[pos] = header[pos + 1] = size;
  header.writeUInt16LE(1, pos + 4);
  header.writeUInt16LE(32, pos + 6);
  header.writeUInt32LE(png.length, pos + 8);
  header.writeUInt32LE(offset, pos + 12);
  chunks.push(png);
  offset += png.length;
}
await writeFile("app/favicon.ico", Buffer.concat(chunks));
