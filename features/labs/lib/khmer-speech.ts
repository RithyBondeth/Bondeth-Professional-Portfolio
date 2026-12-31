// Spoken forms for recurring names and acronyms in portfolio answers.
const pronunciation: Record<string, string> = {
  "techo scholar": "តេជោ ស្កូឡា",
  bondeth: "បណ្ឌិត",
  "phnom penh": "ភ្នំពេញ",
  ai: "អេ អាយ",
  api: "អេ ភី អាយ",
  llm: "អែល អែល អឹម",
  rag: "រ៉េក",
  "next.js": "ណិច ជេអេស",
  "nest.js": "ណេស ជេអេស",
  react: "រីអាក់",
  typescript: "ថាយស្គ្រីប",
  javascript: "ចាវ៉ាស្គ្រីប",
  python: "ផាយថុន",
  fastapi: "ហ្វាស អេ ភី អាយ",
  postgresql: "ប៉ុសក្រេស គ្យូអែល",
  redis: "រេឌីស",
  docker: "ដុកឃ័រ",
  flutter: "ហ្វ្លាត់ធើ",
};

// Keep inference bounded even when the answer contains no spaces.
export function khmerSentences(answer: string) {
  const text = answer
    .normalize("NFC")
    .replace(/\[[\w-]+\]/g, "")
    .replace(
      /techo scholar|phnom penh|ne(?:xt|st)\.js|[a-z]+/gi,
      (word) => pronunciation[word.toLowerCase()] ?? word,
    )
    .replace(/[*_`#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const parts: string[] = [];
  for (const sentence of text.split(/(?<=[។៕!?])|(?<=\.)\s+/u)) {
    if (!/[ក-ឳa-z0-9០-៩]/i.test(sentence)) continue;
    if (sentence.length <= 150) {
      parts.push(sentence.trim());
      continue;
    }
    const words = new Intl.Segmenter("km", { granularity: "word" });
    let chunk = "";
    for (const { segment } of words.segment(sentence)) {
      if (
        chunk &&
        (chunk.length + segment.length > 150 ||
          (chunk.length > 95 && /^[,;\s]/.test(segment)))
      ) {
        parts.push(chunk.trim());
        chunk = "";
      }
      chunk += segment;
      while (chunk.length > 150) {
        parts.push(chunk.slice(0, 150));
        chunk = chunk.slice(150);
      }
    }
    if (chunk.trim()) parts.push(chunk.trim());
  }
  return parts;
}

// Use one media element across sentences so playbackRate preserves pitch.
// Unlock playback during the user gesture, before downloading the weights.
export function playKhmer(
  answer: string,
  speed: number,
  cache: { current: { answer: string; clips: Blob[] } | null },
  callbacks: {
    status: (message: string) => void;
    started: () => void;
    finish: (failed: boolean) => void;
  },
) {
  const parts = khmerSentences(answer);
  if (!parts.length) throw Error("No speech content");
  const replay = cache.current?.answer === answer ? cache.current.clips : null;
  const worker = replay
    ? null
    : new Worker("/voice/km/synthesize.mjs", { type: "module" });
  const player = new Audio();
  const queue: Blob[] = replay?.slice() ?? [];
  const generated: Blob[] = [];
  let closed = false,
    busy = true,
    complete = false,
    started = false;
  let objectUrl = "";
  const cancel = () => {
    closed = true;
    worker?.terminate();
    player.pause();
    player.removeAttribute("src");
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    queue.length = 0;
  };
  function end(failed: boolean) {
    if (closed) return;
    cancel();
    callbacks.finish(failed);
  }
  function next() {
    if (closed || busy) return;
    const clip = queue.shift();
    if (!clip) {
      if (complete) end(false);
      return;
    }
    busy = true;
    objectUrl = URL.createObjectURL(clip);
    player.src = objectUrl;
    player.playbackRate = speed;
    player.onplaying = () => {
      if (!closed && !started) {
        started = true;
        callbacks.started();
      }
    };
    void player.play().catch(() => end(true));
  }
  player.onended = () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = "";
    busy = false;
    next();
  };
  player.onerror = () => end(true);
  if (!worker) {
    busy = false;
    complete = true;
    next();
    return cancel;
  }
  cache.current = null;
  worker.onerror = () => end(true);
  worker.onmessage = ({ data }) => {
    if (closed) return;
    if (data.error) return end(true);
    if (data.clip) {
      generated.push(data.clip);
      queue.push(data.clip);
      complete = data.last;
      if (complete) {
        cache.current = { answer, clips: generated };
        worker.terminate();
      }
      next();
    } else if (typeof data.progress === "number") {
      callbacks.status("កំពុងទាញយកសំឡេងខ្មែរ · " + data.progress + "%");
    } else callbacks.status("កំពុងបង្កើតសំឡេងខ្មែរ…");
  };
  callbacks.status("កំពុងរៀបចំសំឡេងខ្មែរ…");
  player.src = "/voice/km/silence.wav";
  void player.play().catch(() => end(true));
  worker.postMessage(parts);
  return cancel;
}
