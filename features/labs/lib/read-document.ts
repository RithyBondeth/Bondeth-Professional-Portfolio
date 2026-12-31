import { maxText } from "../domain/documents";
import type { Worker as OCRWorker } from "tesseract.js";

async function recognize(image: File | string, signal: AbortSignal) {
  const { createWorker } = await import("tesseract.js");
  signal.throwIfAborted();
  const base = location.origin + "/lab-runtime";
  let worker: OCRWorker | undefined;
  let abort: () => void;
  const cancelled = new Promise<never>((_, reject) => {
    abort = () => reject(Error("cancelled"));
    signal.addEventListener("abort", abort, { once: true });
  });
  try {
    const task = async () => {
      worker = await createWorker(["eng", "khm"], 1, {
        workerPath: base + "/worker.min.js",
        workerBlobURL: false,
        langPath: base,
        corePath: base + "/tesseract-core-lstm.wasm.js",
        cacheMethod: "none",
        errorHandler: () => abort(),
      });
      if (signal.aborted) {
        await worker.terminate();
        throw Error("cancelled");
      }
      return (await worker.recognize(image)).data.text.trim();
    };
    return await Promise.race([task(), cancelled]);
  } finally {
    signal.removeEventListener("abort", abort!);
    await worker?.terminate();
  }
}

async function readDocument(file: File, signal: AbortSignal) {
  signal.throwIfAborted();
  if (file.size > 3 * 1024 * 1024) throw Error("size");
  let text: string;
  if (/\.pdf$/i.test(file.name)) {
    const { getDocumentProxy, extractText, renderPageAsImage } =
      await import("unpdf");
    const pdf = await getDocumentProxy(
      new Uint8Array(await file.arrayBuffer()),
    );
    try {
      if (pdf.numPages > 30) throw Error("pages");
      const pages = (await extractText(pdf)).text;
      let scans = 0;
      for (let i = 0; i < pages.length; i++) {
        signal.throwIfAborted();
        if (pages[i].trim()) continue;
        if (++scans > 3) throw Error("scans");
        const image = await renderPageAsImage(pdf, i + 1, {
          width: 1400,
          maxCanvasPixels: 12000000,
          toDataURL: true,
        });
        pages[i] = await recognize(image, signal);
      }
      text = pages.join("\n\n");
    } finally {
      await pdf.loadingTask.destroy();
    }
  } else if (/\.(txt|md|csv)$/i.test(file.name)) {
    text = new TextDecoder("utf-8", { fatal: true }).decode(
      await file.arrayBuffer(),
    );
  } else if (/\.(png|jpe?g)$/i.test(file.name)) {
    const bitmap = await createImageBitmap(file);
    const pixels = bitmap.width * bitmap.height;
    bitmap.close();
    if (pixels > 12000000) throw Error("pixels");
    text = await recognize(file, signal);
  } else throw Error("type");
  if (!text.trim() || text.includes("\0") || text.length > maxText)
    throw Error("text");
  return text.replaceAll("\f", "\n");
}

export async function readDocuments(files: File[], signal: AbortSignal) {
  if (!files.length || files.length > 4) throw Error("files");
  const deadline = AbortSignal.any([signal, AbortSignal.timeout(90000)]);
  const docs: string[] = [];
  for (const file of files) {
    docs.push(await readDocument(file, deadline));
    deadline.throwIfAborted();
    if (docs.join("\f").length > maxText) throw Error("length");
  }
  return docs.join("\f");
}
