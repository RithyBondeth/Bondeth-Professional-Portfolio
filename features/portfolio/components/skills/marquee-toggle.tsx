"use client";

import { Pause, Play } from "lucide-react";
import { useState } from "react";

import type { Locale } from "@/shared/i18n";

export function MarqueeToggle({ lang }: { lang: Locale }) {
  const [paused, setPaused] = useState(false);
  const label =
    lang === "km"
      ? paused
        ? "បន្តចលនាបច្ចេកវិទ្យា"
        : "ផ្អាកចលនា និងបង្ហាញបច្ចេកវិទ្យាទាំងអស់"
      : paused
        ? "Resume technology animation"
        : "Pause and show all technologies";
  return (
    <button
      type="button"
      data-paused={paused}
      className="absolute -top-6 right-6 z-10 grid size-12 place-items-center rounded-full text-muted-foreground hover:text-primary motion-reduce:hidden"
      aria-label={label}
      title={label}
      onClick={() => setPaused(!paused)}
    >
      <span className="grid size-8 place-items-center rounded-full border border-border bg-background">
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </span>
    </button>
  );
}
