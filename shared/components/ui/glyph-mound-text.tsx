"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useReducedMotion } from "@/shared/hooks/use-reduced-motion";
import type { Locale } from "@/shared/i18n";
import { animateGlyphs } from "./glyph-mound-motion";
import styles from "./glyph-mound-text.module.css";

type Props = {
  text: string;
  alternate?: string;
  lang?: Locale;
  variant?: "role" | "name" | "heading";
  className: string;
};

export function GlyphMoundText({
  text,
  alternate,
  lang,
  className,
  variant = "role",
}: Props) {
  const root = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const phrases = alternate ? [text, alternate] : [text];
  useEffect(() => {
    const element = root.current;
    if (!element || reduced || paused) return;
    return animateGlyphs(element);
  }, [text, alternate, reduced, paused]);

  return (
    <span
      ref={root}
      className={styles.stage + " " + className}
      data-rotate={!!alternate}
      data-glyph={variant}
    >
      {alternate && <span className="sr-only">{phrases.join(" · ")}</span>}
      {phrases.map((phrase) => (
        <span
          key={phrase}
          className={styles.phrase}
          aria-hidden={alternate ? true : undefined}
          data-phrase=""
        >
          {phrase.split(" ").map((word, i) => (
            <span key={i}>
              {i > 0 ? " " : ""}
              <span className={styles.word} data-word="">
                {word}
              </span>
            </span>
          ))}
        </span>
      ))}
      <canvas aria-hidden="true" className={styles.canvas} />
      {alternate && !reduced && (
        <button
          type="button"
          lang={lang}
          className={styles.control}
          data-paused={paused}
          aria-label={
            lang === "km"
              ? paused
                ? "បន្តចលនាចំណងជើង"
                : "ផ្អាកចលនាចំណងជើង"
              : paused
                ? "Resume title animation"
                : "Pause title animation"
          }
          onClick={() => setPaused(!paused)}
        >
          {paused ? (
            <Play size={14} aria-hidden />
          ) : (
            <Pause size={14} aria-hidden />
          )}
        </button>
      )}
    </span>
  );
}

export function GlyphHeading({ children }: { children: string }) {
  return (
    <GlyphMoundText
      variant="heading"
      text={children}
      className="inline-grid min-w-0 max-w-full align-top"
    />
  );
}
