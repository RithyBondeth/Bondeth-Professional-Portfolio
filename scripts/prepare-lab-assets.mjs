import { copyFileSync, mkdirSync } from "node:fs";
import { basename } from "node:path";
const output = "public/lab-runtime/";
mkdirSync(output, { recursive: true });
for (const path of [
  "onnxruntime-web/dist/ort.min.mjs",
  "tesseract.js/dist/worker.min.js",
  "tesseract.js-core/tesseract-core-lstm.wasm.js",
  ...["eng", "khm"].map(
    (lang) =>
      "@tesseract.js-data/" +
      lang +
      "/4.0.0_best_int/" +
      lang +
      ".traineddata.gz",
  ),
  ...[
    "transformers.min.js",
    "ort-wasm-simd-threaded.jsep.wasm",
    "ort-wasm-simd-threaded.jsep.mjs",
  ].map((name) => "@huggingface/transformers/dist/" + name),
])
  copyFileSync("node_modules/" + path, output + basename(path));
