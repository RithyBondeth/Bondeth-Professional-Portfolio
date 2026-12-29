import "server-only";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { RobotOg } from "@/shared/components/brand/robot-og";
import { coverSvg, coverTopic } from "./artwork";

// Satori (next/og) ships only a Latin font, so Khmer text renders as tofu.
// Fetch a subsetted Kantumruy Pro from Google Fonts for posts that need it.
const KHMER_REGEX = /[ក-៿]/;

async function loadKhmerFont(text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=Kantumruy+Pro&text=${encodeURIComponent(text)}`,
      { headers: { "User-Agent": "Mozilla/5.0" } },
    ).then((response) => response.text());

    const fontUrl = css.match(/src:\s*url\((.+?)\)/)?.[1];
    if (!fontUrl) return null;

    return await fetch(fontUrl).then((response) => response.arrayBuffer());
  } catch {
    // Never fail image generation over a font fetch — fall back to Latin.
    return null;
  }
}

export async function socialCover(
  slug: string,
  title: string,
  tags: string[],
  project = false,
  thumbnail?: Buffer,
) {
  const font = KHMER_REGEX.test(title) ? await loadKhmerFont(title) : null;
  const preview = thumbnail
    ? await sharp(thumbnail)
        .resize({ width: 820, height: 352, fit: "inside" })
        .png()
        .toBuffer()
    : null;
  const art = await sharp(Buffer.from(coverSvg(slug, project)))
    .resize(1200, 430, { fit: "cover" })
    .flatten({ background: "#faf6ed" })
    .composite(preview ? [{ input: preview, gravity: "center" }] : [])
    .png()
    .toBuffer();
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        background: "#191816",
        width: "100%",
        height: "100%",
        color: "#faf9f5",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 96,
          fontWeight: 700,
          color: "#2b2930",
          textShadow: "0 0 18px #faf6ed",
          width: 1200,
          height: 430,
          backgroundImage: `url(data:image/png;base64,${art.toString("base64")})`,
        }}
      >
        {project ? null : coverTopic(slug, tags)}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          margin: "24px 48px 12px",
          fontSize: 24,
          color: "#e99770",
        }}
      >
        <RobotOg inverse size={32} /> Bondeth · {project ? "Projects" : "Blog"}
      </div>
      <div
        style={{
          display: "flex",
          margin: "0 48px",
          fontFamily: font ? "Kantumruy Pro" : "sans-serif",
          fontSize: title.length > 65 ? 34 : 42,
          lineHeight: 1.28,
          fontWeight: 700,
        }}
      >
        {title}
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: font
        ? [{ name: "Kantumruy Pro", data: font, weight: 400 }]
        : undefined,
    },
  );
}
