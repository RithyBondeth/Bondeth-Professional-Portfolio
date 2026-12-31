import { env, pipeline } from "./lab-runtime/transformers.min.js";
env.allowLocalModels = false;
env.backends.onnx.wasm.numThreads = 1;
env.backends.onnx.wasm.wasmPaths = new URL(
  "./lab-runtime/",
  self.location.href,
).href;
let encoder;
self.onmessage = async ({ data }) => {
  try {
    encoder ??= await pipeline(
      "feature-extraction",
      "Xenova/multilingual-e5-small",
      {
        revision: "761b726dd34fb83930e26aab4e9ac3899aa1fa78",
        device: "wasm",
        dtype: "q8",
        progress_callback: (event) => {
          if (event.status === "progress" && event.file.endsWith(".onnx"))
            self.postMessage({ progress: Math.round(event.progress) });
        },
      },
    );
    const vectors = [];
    for (const [index, text] of data.entries()) {
      const vector = await encoder((index ? "passage: " : "query: ") + text, {
        pooling: "mean",
        normalize: true,
      });
      vectors.push(Array.from(vector.data));
    }
    self.postMessage({ vectors });
  } catch {
    self.postMessage({ error: true });
  }
};
