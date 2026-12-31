import * as ort from "/lab-runtime/ort.min.mjs";

ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = new URL("/lab-runtime/", self.location.href).href;
const url =
  "https://huggingface.co/sengtha/khmer-tts-female-v2/resolve/c6fde511a839c4f20cdce96e2a35735d493030d2/khmer_tts_v3.onnx";
const bytes = 114696756;
const digest =
  "4a7dbd45b74892c83d95bf742d380725c977db481f0163701b519c568d206a12";

async function verify(data) {
  if (data.byteLength !== bytes) return false;
  const hash = await crypto.subtle.digest("SHA-256", data);
  return (
    Array.from(new Uint8Array(hash), (n) =>
      n.toString(16).padStart(2, "0"),
    ).join("") === digest
  );
}

async function weights() {
  let cache;
  try {
    cache = await caches.open("voice-km-v1");
    const saved = await cache.match(url);
    if (saved) {
      const data = await saved.arrayBuffer();
      if (await verify(data)) return data;
      await cache.delete(url);
    }
  } catch {
    /* Private browsing may disable storage. */
  }
  const response = await fetch(url, {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(180000),
  });
  if (!response.ok || !response.body) throw Error("Download failed");
  const reader = response.body.getReader();
  const data = new Uint8Array(bytes);
  let offset = 0,
    previous = -1;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    data.set(value, offset);
    offset += value.length;
    const progress = Math.floor((offset * 100) / bytes);
    if (progress !== previous) self.postMessage({ progress });
    previous = progress;
  }
  if (offset !== bytes || !(await verify(data)))
    throw Error("Invalid voice file");
  if (cache) await cache.put(url, new Response(data)).catch(() => {});
  return data.buffer;
}

async function init() {
  const [meta, model] = await Promise.all([
    fetch(new URL("./tts_meta.json", import.meta.url)).then((r) => r.json()),
    weights(),
  ]);
  self.postMessage({ loading: true });
  const session = await ort.InferenceSession.create(model, {
    executionProviders: ["wasm"],
  });
  return { session, meta };
}

// Convert mono PCM to WAV and leave a short pause between phrases.
function wav(samples, rate) {
  const length = samples.length + Math.round(rate * 0.15);
  const bytes = new ArrayBuffer(44 + length * 2);
  const view = new DataView(bytes);
  const tag = (i, s) => {
    for (const c of s) view.setUint8(i++, c.charCodeAt(0));
  };
  tag(0, "RIFF");
  view.setUint32(4, bytes.byteLength - 8, true);
  tag(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  tag(36, "data");
  view.setUint32(40, length * 2, true);
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  if (!(peak > 0.001 && Number.isFinite(peak))) throw Error("Invalid audio");
  for (let i = 0; i < samples.length; i++)
    view.setInt16(44 + 2 * i, (samples[i] * 27000) / peak, true);
  return new Blob([bytes], { type: "audio/wav" });
}

self.onmessage = async ({ data: sentences }) => {
  try {
    const { session, meta } = await init();
    const vocab = new Map(meta.vocab.map((c, i) => [c, BigInt(i)]));
    const blank = vocab.get(meta.blank);
    for (const [i, text] of sentences.entries()) {
      const ids = [blank];
      for (const c of text) if (vocab.has(c)) ids.push(vocab.get(c), blank);
      if (ids.length < 3) throw Error("Unsupported text");
      const { y } = await session.run({
        x: new ort.Tensor("int64", BigInt64Array.from(ids), [1, ids.length]),
        x_lengths: new ort.Tensor(
          "int64",
          BigInt64Array.of(BigInt(ids.length)),
          [1],
        ),
      });
      const clip = wav(y.data, meta.sample_rate);
      y.dispose();
      self.postMessage({ clip, last: i === sentences.length - 1 });
    }
  } catch (error) {
    console.warn("Khmer speech synthesis failed", error.message);
    self.postMessage({ error: true });
  }
};
