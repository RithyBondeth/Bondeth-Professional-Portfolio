"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Mic, Volume2, Square } from "lucide-react";
import { playKhmer } from "../lib/khmer-speech";
import { localVoiceAnswer } from "../domain/voice-answers";
import { track } from "@vercel/analytics";
import {
  localResearch,
  validAgentRun,
  type AgentRun,
} from "../domain/experiments";

import {
  Controls,
  useExperiment,
  chip,
  editor,
  panel,
  report,
  type LabProps,
} from "./experiment-controls";
import { experimentCopy } from "./experiment-copy";
import {
  RunHistory,
  startTrace,
  usageMetrics,
  useRunHistory,
} from "./run-history";

interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  abort: () => void;
  stop?: () => void;
  onresult: (e: {
    results: ArrayLike<ArrayLike<{ transcript: string }>>;
  }) => void;
  onerror: (event: { error: string }) => void;
  onend: () => void;
}
type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};
type Inputs = { text: string; rate: number; live: boolean };
export function VoiceLab(props: LabProps) {
  const { lang } = props;
  const km = lang === "km",
    locale = km ? "km-KH" : "en-US";
  const c = experimentCopy[lang];
  const { inputs, result, pending, update, start, finish, postLab } =
    useExperiment<Inputs, { answer: string; fallback: boolean; clip?: string }>(
      {
        text: c.agentPresets[0][1],
        rate: 1,
        live: false,
      },
    );
  const history = useRunHistory<Inputs>(lang);
  const [firstSpeech, setFirstSpeech] = useState<number>();
  const [firstAudio, setFirstAudio] = useState<number>();
  const [answerMs, setAnswerMs] = useState<number>();
  const silence = useRef<number | undefined>(undefined);
  const deadline = useRef<number | undefined>(undefined);
  const clearTimers = useCallback(() => {
    clearTimeout(silence.current);
    clearTimeout(deadline.current);
  }, []);
  const recorder = useRef<Recognition | null>(null);
  const lastNarration = useRef<{ answer: string; clips: Blob[] } | null>(null);
  const cancelKhmer = useRef<(() => void) | null>(null);
  const [voiceStatus, setVoiceStatus] = useState("");
  const audio = useRef<HTMLAudioElement | null>(null);
  const finishListening = useRef<() => void>(() => {});
  const playback = useRef<SpeechSynthesisUtterance | null>(null);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [message, setMessage] = useState("");
  const micError = km
    ? "មិនអាចស្ដាប់បាន។ សូមពិនិត្យសិទ្ធិមីក្រូហ្វូន ឬវាយសំណួរ។"
    : "Speech input unavailable. Check microphone permission or type a question.";
  const voiceError = km
    ? "មិនអាចអានចម្លើយនេះបានទេ។ សូមប្ដូរទៅរបៀបក្នុងទំព័រ ឬអានអត្ថបទ។"
    : "No usable English voice was found. The text is still available.";
  const stop = useCallback(() => {
    clearTimers();
    const active = recorder.current;
    recorder.current = null;
    active?.abort();
    cancelKhmer.current?.();
    cancelKhmer.current = null;
    const clip = audio.current;
    audio.current = null;
    clip?.pause();
    if (playback.current) {
      playback.current = null;
      window.speechSynthesis?.cancel();
    }
  }, [clearTimers]);
  useEffect(() => () => stop(), [stop]);
  function edit(patch: Partial<Inputs>) {
    stop();
    setListening(false);
    setSpeaking(false);
    setVoiceStatus("");
    setMessage("");
    setAnswerMs(undefined);
    setFirstAudio(undefined);
    if (patch.text !== undefined) {
      lastNarration.current = null;
      setFirstSpeech(undefined);
    }
    update(patch);
  }
  function listen() {
    edit({});
    const w = window as SpeechWindow;
    const Engine = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Engine) {
      setMessage(micError);
      return;
    }
    try {
      const speech = new Engine();
      recorder.current = speech;
      speech.lang = locale;
      speech.interimResults = true;
      speech.continuous = true;
      setFirstSpeech(undefined);
      const started = performance.now();
      let heard = false;
      let ending = false;
      const end = () => {
        if (recorder.current !== speech) return;
        stop();
        setListening(false);
        if (!heard) setMessage(micError);
      };
      // Request a final transcript before disconnecting the microphone.
      const finalize = () => {
        if (ending || recorder.current !== speech) return;
        ending = true;
        clearTimers();
        if (!speech.stop) return end();
        deadline.current = window.setTimeout(end, 1500);
        try {
          speech.stop();
        } catch {
          end();
        }
      };
      finishListening.current = finalize;
      silence.current = window.setTimeout(finalize, 10000);
      deadline.current = window.setTimeout(finalize, 30000);
      speech.onresult = (e) => {
        if (recorder.current !== speech) return;
        const text = Array.from(e.results, (r) => r[0]?.transcript ?? "")
          .join(" ")
          .trim();
        if (text) {
          if (!heard) setFirstSpeech(Math.round(performance.now() - started));
          heard = true;
          clearTimeout(silence.current);
          if (!ending) silence.current = window.setTimeout(finalize, 2500);
          update({ text: text.slice(0, 300) });
        } else setMessage(micError);
      };
      speech.onerror = (event) => {
        if (recorder.current === speech) {
          clearTimers();
          recorder.current = null;
          setListening(false);
          if (event.error === "network")
            setMessage(
              km
                ? "មិនអាចភ្ជាប់សេវាសម្គាល់សំឡេងបានទេ។ សូមវាយសំណួរ។"
                : "Speech recognition could not connect. Type your question or try again.",
            );
          else if (event.error === "no-speech" && !heard)
            setMessage(
              km
                ? "មិនបានឮសំឡេងទេ។ សូមនិយាយម្ដងទៀត។"
                : "No speech detected. Please try again.",
            );
          else if (!heard) setMessage(micError);
        }
      };
      speech.onend = () => {
        if (recorder.current === speech) {
          clearTimers();
          if (!heard) setMessage(micError);
          recorder.current = null;
          setListening(false);
        }
      };
      setListening(true);
      speech.start();
    } catch {
      clearTimers();
      setListening(false);
      recorder.current = null;
      setMessage(micError);
    }
  }
  function speak() {
    if (!result) return;
    setMessage("");
    try {
      const synth = window.speechSynthesis;
      const voices = synth?.getVoices() ?? [];
      const voice =
        voices.find(
          (v) =>
            v.lang.replace("_", "-").toLowerCase() === locale.toLowerCase(),
        ) ?? voices.find((v) => v.lang.toLowerCase().split(/[-_]/)[0] === lang);
      setFirstAudio(undefined);
      if (!voice && result.clip) {
        const clip = new Audio(result.clip);
        audio.current = clip;
        clip.playbackRate = inputs.rate;
        const started = performance.now();
        const finishClip = (failed: boolean) => {
          if (audio.current !== clip) return;
          audio.current = null;
          setSpeaking(false);
          if (failed) setMessage(voiceError);
        };
        clip.onplaying = () => {
          if (audio.current === clip)
            setFirstAudio(Math.round(performance.now() - started));
        };
        clip.onended = () => finishClip(false);
        clip.onerror = () => finishClip(true);
        setSpeaking(true);
        void clip.play().catch(() => finishClip(true));
        return;
      }
      if (km && !voice) {
        const started = performance.now();
        setSpeaking(true);
        cancelKhmer.current = playKhmer(
          result.answer,
          inputs.rate,
          lastNarration,
          {
            status: setVoiceStatus,
            started: () => {
              setFirstAudio(Math.round(performance.now() - started));
              setVoiceStatus("");
            },
            finish: (failed) => {
              cancelKhmer.current = null;
              setSpeaking(false);
              setVoiceStatus(
                failed
                  ? "មិនអាចផ្ទុកសំឡេងខ្មែរបានទេ។ សូមពិនិត្យអ៊ីនធឺណិត រួចសាកម្ដងទៀត។"
                  : "",
              );
            },
          },
        );
        return;
      }
      if (!voice && voices.length) {
        setMessage(voiceError);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(
        result.answer.replace(/\[[\w-]+\]/g, ""),
      );
      utterance.lang = locale;
      utterance.rate = inputs.rate;
      if (voice) utterance.voice = voice;
      playback.current = utterance;
      const started = performance.now();
      utterance.onstart = () => {
        if (playback.current === utterance)
          setFirstAudio(Math.round(performance.now() - started));
      };
      utterance.onend = () => {
        if (playback.current === utterance) {
          setSpeaking(false);
          playback.current = null;
        }
      };
      utterance.onerror = () => {
        if (playback.current === utterance) {
          setSpeaking(false);
          playback.current = null;
          setMessage(voiceError);
        }
      };
      setSpeaking(true);
      synth.speak(utterance);
    } catch {
      playback.current = null;
      setSpeaking(false);
      setMessage(voiceError);
    }
  }
  async function run() {
    stop();
    setSpeaking(false);
    setVoiceStatus("");
    setMessage("");
    const signal = start(),
      trace = startTrace();
    let data: AgentRun | undefined;
    if (inputs.live) {
      try {
        const reply = await postLab<AgentRun>(
          "ai-agent",
          { goal: inputs.text, limit: 1, lang, voice: true },
          signal,
          true,
        );
        if (validAgentRun(reply, 1)) {
          history.session.accept(reply);
          data = reply;
        }
      } catch {
        /* Keep the local transcript path available. */
      }
      if (signal.aborted) return;
      trace.mark(c.live);
    }
    const fallback = inputs.live && !data;
    data ??= history.session.local(JSON.stringify(["local", inputs.text]), () =>
      localResearch(inputs.text, 1, (key) => trace.mark(c[key])),
    );
    const { answer, clip } =
      inputs.live && !fallback
        ? { answer: data.answer ?? c.empty, clip: undefined }
        : localVoiceAnswer(data.sources[0]?.id, km, c.empty);
    trace.mark(c.answer);
    setAnswerMs(Math.round(performance.now() - trace.started));
    finish({ answer, fallback, clip });
    history.save({
      title: fallback
        ? history.labels.fallback
        : inputs.live
          ? c.live
          : c.local,
      inputs,
      summary: answer,
      output: data.answer ? { ...data, answer } : data,
      metrics: [
        ...(firstSpeech !== undefined
          ? [
              [km ? "ពាក្យដំបូង" : "First transcript", firstSpeech + " ms"] as [
                string,
                string,
              ],
            ]
          : []),
        [c.matches, data.matches.length],
        [km ? "ល្បឿន" : "Speed", inputs.rate + "×"],
        ...usageMetrics(data.usage, history.labels),
      ],
      stages: trace.stages,
    });
    track("lab_run", { lab: "voice-ai", live: inputs.live });
  }
  const halt = km ? "បញ្ឈប់" : "Stop";
  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-2">
        <form
          className={panel}
          onSubmit={(e) => {
            e.preventDefault();
            if (inputs.live) return;
            if (!pending && !listening && inputs.text.trim()) void run();
          }}
        >
          <h2 className="text-lg font-semibold">
            {km ? "សួរអំពីប្រវត្តិរូប" : "Ask about the portfolio"}
          </h2>
          <p className="my-4 text-xs leading-6 text-muted-foreground">
            {km
              ? "កម្មវិធីរុករកអាចផ្ញើសំឡេង ឬអត្ថបទទៅសេវាសំឡេង។ របៀបក្នុងទំព័រមានសំឡេងខ្មែរជាស្រេច។ បើឧបករណ៍គ្មានសំឡេងខ្មែរ កម្មវិធីនឹងបង្កើតសំឡេងសម្រាប់ចម្លើយ AI ផ្ទាល់នៅលើឧបករណ៍របស់អ្នក។ អ្នកអាចវាយសំណួរជំនួស។"
              : "Your browser may send audio or text to a speech service. Language support varies by device. You can always type instead."}
          </p>
          <button
            type="button"
            className={chip + " inline-flex items-center gap-2"}
            disabled={pending}
            onClick={() => (listening ? finishListening.current() : listen())}
          >
            {listening ? <Square size={16} /> : <Mic size={16} />}
            {listening ? halt : km ? "ចាប់ផ្ដើមនិយាយ" : "Start speaking"} ·{" "}
            {locale}
          </button>
          <p className="mt-2 text-xs leading-6 text-muted-foreground">
            {km
              ? "ចាប់ផ្ដើមនិយាយដើម្បីផ្អាកការអាន។ ការស្ដាប់ឈប់ក្រោយស្ងាត់ ២,៥ វិនាទី ឬក្រោយ ៣០ វិនាទី។"
              : "Start speaking to interrupt playback. Dictation stops after 2.5 seconds without new words or 30 seconds total."}
          </p>
          <p role="status" className="my-3 text-xs text-primary">
            {listening ? (km ? "កំពុងស្ដាប់…" : "Listening…") : message}
          </p>
          <label className="block text-sm">
            {km ? "អត្ថបទសំណួរ" : "Question transcript"}
            <textarea
              className={editor}
              rows={5}
              value={inputs.text}
              maxLength={300}
              onChange={(e) => edit({ text: e.target.value })}
            />
          </label>
          {history.runs.length > 0 && (
            <details className="mt-3 text-sm">
              <summary className="cursor-pointer text-primary">
                {km ? "បន្តសំណួរមុន" : "Follow up on a previous question"}
              </summary>
              <p className="my-2 text-xs">
                {km
                  ? "ជ្រើសសំណួរដើម្បីបន្ថែមបរិបទទៅអត្ថបទ ហើយកែសម្រួលមុនផ្ញើ។"
                  : "Choose a question to add its context to the editable transcript before sending."}
              </p>
              {history.runs.slice(0, 3).map((run) => (
                <button
                  type="button"
                  key={run.id}
                  className={chip + " my-1 block max-w-full truncate"}
                  onClick={() =>
                    edit({
                      text:
                        run.inputs.text.slice(0, 120) +
                        " — " +
                        inputs.text.slice(0, 177),
                    })
                  }
                >
                  + {run.inputs.text}
                </button>
              ))}
            </details>
          )}
          <Controls
            onLiveRun={run}
            {...props}
            live={inputs.live}
            pending={pending}
            disabled={listening || !inputs.text.trim()}
            submit={km ? "ស្វែងរកចម្លើយ" : "Get answer"}
            toggle={(live) => edit({ live })}
            cancel={() => edit({})}
            description={inputs.live ? c.agentLive : c.agentLocal}
          />
        </form>
        <section className={report} aria-live="polite">
          <h2 className="text-lg font-semibold">{c.answer}</h2>
          {result?.fallback && (
            <p className="mt-4 text-sm text-status-warning">{c.fallback}</p>
          )}
          <p className="my-5 min-h-36 whitespace-pre-wrap rounded-lg border border-border/50 bg-black/30 p-4 text-sm leading-7 wrap-anywhere">
            {pending
              ? c.pending
              : (result?.answer ??
                (km
                  ? "ពិនិត្យសំណួររួចស្វែងរកចម្លើយ។"
                  : "Review the transcript and get an answer to play it aloud."))}
          </p>
          <p className="mb-3 text-xs leading-6 text-muted-foreground">
            {firstSpeech !== undefined &&
              (km ? "អត្ថបទដំបូង " : "First transcript ") +
                firstSpeech +
                " ms · "}
            {answerMs !== undefined &&
              (km ? "ចម្លើយ " : "Answer ") + answerMs + " ms "}
            {firstAudio !== undefined &&
              (km ? "· សំឡេងដំបូង " : "· Playback start ") + firstAudio + " ms"}
          </p>
          <label className="block text-sm">
            {km ? "ល្បឿនអាន" : "Playback speed"} · {inputs.rate}×
            <input
              className="block min-h-11 w-full accent-primary"
              type="range"
              min={0.6}
              max={1.5}
              step={0.1}
              value={inputs.rate}
              disabled={speaking || pending}
              onChange={(e) => {
                const rate = Number(e.target.value);
                update({ rate });
                if (result) finish(result);
              }}
            />
          </label>
          {km && result && !result.clip && (
            <p className="mt-3 text-xs leading-6 text-muted-foreground">
              បើគ្មានសំឡេងខ្មែរលើឧបករណ៍ ការចុច «អានចម្លើយ»
              លើកដំបូងនឹងទាញយកឯកសារសំឡេងប្រហែល ១៣៧ MB។
              ចម្លើយត្រូវបានបម្លែងទៅជាសំឡេងក្នុងកម្មវិធីរុករក។
            </p>
          )}
          {voiceStatus && (
            <p role="status" className="mt-2 text-xs text-primary">
              {voiceStatus}
            </p>
          )}
          <button
            disabled={!result}
            type="button"
            className={
              chip + " inline-flex items-center gap-2 disabled:opacity-50"
            }
            onClick={() => {
              if (speaking) {
                stop();
                setVoiceStatus("");
                setSpeaking(false);
              } else speak();
            }}
          >
            {speaking ? <Square size={16} /> : <Volume2 size={16} />}
            {speaking ? halt : km ? "អានចម្លើយ" : "Read aloud"}
          </button>
          {km && (
            <a
              href="/voice/km/credits.txt"
              className="mt-3 block text-xs text-muted-foreground underline"
            >
              ប្រភពសំឡេងខ្មែរ · CC BY-SA 4.0
            </a>
          )}
        </section>
      </div>
      <RunHistory
        key={history.runs[0]?.id}
        history={history}
        lab="voice-ai"
        restore={(saved) => {
          edit({ ...saved, live: props.liveAvailable && saved.live });
          document
            .querySelector<HTMLTextAreaElement>("main form textarea")
            ?.focus();
        }}
      />
    </div>
  );
}
