// Adapted from PrequelUI Animate Glyph Field (MIT) — https://prequeluianimate.terravidhal.me
const colors: Record<string, string> = {
  "bondeth-ai": "#167caa",
  "bondex-buddy": "#c57424",
  "bondex-notch": "#7761c4",
  "apsara-wallet": "#148567",
  "apsara-talent": "#2668bb",
  "apsara-assistant": "#7652b0",
};

export function coverColor(slug: string) {
  return colors[slug] ?? "#be542e";
}

// Keep a short focal word like the demo's “Signal”. The full localized
// headline remains the article's only h1.
const topics: Record<string, string> = {
  "background-jobs-idempotency-retries": "Queues",
  "can-ai-replace-humans": "AI",
  "contact-form-resend-route-handlers": "Resend",
  "designing-llm-evals-that-catch-regressions": "Evals",
  "hello-world": "Hello World",
  "nextjs-seo-sitemap-og-jsonld": "SEO",
  "rag-in-60-seconds": "RAG",
  "rag-pgvector-postgres": "pgvector",
  "streaming-llm-responses-nextjs": "Streaming",
  "structured-outputs-tool-calling-llms": "JSON",
  "zero-downtime-database-migrations": "Migrations",
};
export function coverTopic(slug: string, tags: string[]) {
  return topics[slug] ?? tags.find((tag) => tag.length <= 12) ?? "Bondeth";
}

export const glyphs =
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·+-*/<>[]{}";
export function glyphIndex(index: number, epoch: number) {
  const value = Math.sin((index + epoch * 977) * 12.9898 * 1.3) * 43758.5453;
  return Math.floor((value - Math.floor(value)) * glyphs.length);
}
export function scanner(width: number, height: number, time: number) {
  return {
    x: width * (0.5 + 0.34 * Math.sin(time * 0.0009)),
    y: height * (0.5 + 0.28 * Math.sin(time * 0.0013 + 0.6)),
  };
}

export function glow(dx: number, dy: number, sigma: number) {
  return Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma));
}

// A still frame for reduced motion, first paint and social previews.
export function coverSvg(slug: string, project: boolean) {
  const scan = scanner(960, 480, project ? 1500 : 900);
  const rows: string[] = [];
  const levels = [0.12, 0.34, 0.82];
  let seed = 0;
  for (const char of slug) seed += char.charCodeAt(0);
  for (let row = 0; row < 27; row++) {
    const layers = ["", "", ""];
    for (let col = 0; col < 100; col++) {
      const x = (col + 0.5) * 9.6,
        y = (row + 0.5) * 18;
      const light =
        0.05 +
        0.5 * glow(x - 480, y - 221, 138) +
        0.85 * glow(x - scan.x, y - scan.y, 77);
      const level = light < 0.06 ? -1 : light < 0.18 ? 0 : light < 0.42 ? 1 : 2;
      const glyph = glyphs[glyphIndex(row * 100 + col, seed)];
      for (let i = 0; i < levels.length; i++)
        layers[i] += level === i ? glyph : " ";
    }
    layers.forEach((text, i) => {
      if (!text.trim()) return;
      const content = text
        .trimEnd()
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
      rows.push(
        `<text y="${row * 18 + 14}" fill="${i === 2 ? coverColor(slug) : "#81776c"}" opacity="${levels[i]}" xml:space="preserve">${content}</text>`,
      );
    });
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="480" viewBox="0 0 960 480" preserveAspectRatio="none"><g font-family="monospace" font-size="16">${rows.join("")}</g></svg>`;
}
