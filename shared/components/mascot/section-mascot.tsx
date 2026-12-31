"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { useReducedMotion } from "@/shared/hooks/use-reduced-motion";
import { RobotArt } from "./robot-art";
import type { RobotMood } from "./robot-geometry";
import { useMascotGaze } from "./use-mascot-gaze";
import { ByteProps } from "./byte-props";
import styles from "./mascot.module.css";

// Rest, entrance, hover and activation faces. The accessories share this clock.
const roles = {
  hero: ["idle", "wave", "happy", "wink"],
  showreel: ["idle", "surprised", "wink", "happy"],
  about: ["idle", "happy", "wave", "wink"],
  "current-focus": ["idle", "think", "surprised", "happy"],
  skills: ["idle", "wink", "think", "happy"],
  experience: ["idle", "happy", "wink", "wave"],
  education: ["idle", "think", "happy", "wink"],
  recognition: ["happy", "happy", "wink", "surprised"],
  services: ["idle", "think", "wink", "happy"],
  projects: ["idle", "happy", "surprised", "wink"],
  github: ["idle", "think", "wink", "happy"],
  writing: ["idle", "think", "happy", "wink"],
  media: ["idle", "wink", "surprised", "happy"],
  recommendations: ["happy", "happy", "think", "wink"],
  contact: ["idle", "wave", "wink", "happy"],
  sent: ["happy", "happy", "wave", "wink"],
  lost: ["surprised", "surprised", "think", "wink"],
} as const satisfies Record<
  string,
  readonly [RobotMood, RobotMood, RobotMood, RobotMood]
>;

export type MascotSection = keyof typeof roles;
type Action = "enter" | "hover" | "play";
const durations = { enter: 2400, hover: 1400, play: 2100 };

export function SectionMascot({
  section,
  label,
  className,
}: {
  section: MascotSection;
  label?: string;
  className?: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();
  const { lang } = useParams();
  const [visible, setVisible] = useState(false);
  const [cue, setCue] = useState<{ action: Action; id: number } | null>(null);
  const serial = useRef(0);
  const entered = useRef(false);
  useMascotGaze(ref, { enabled: visible && !reduced, range: 1.3 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let pendingUntil = 0;
    const guide = () => {
      const box = el.getBoundingClientRect();
      if (box.top >= 0 && box.bottom <= window.innerHeight) {
        setCue({ action: "play", id: ++serial.current });
      } else pendingUntil = performance.now() + 3500;
    };
    el.addEventListener("byte:guide", guide);
    const observer = new IntersectionObserver(
      ([entry]) => {
        const active = entry.isIntersecting && entry.intersectionRatio >= 0.35;
        setVisible(active);
        if (!active) setCue(null);
        else if (pendingUntil > performance.now()) {
          pendingUntil = 0;
          entered.current = true;
          setCue({ action: "play", id: ++serial.current });
        } else if (!entered.current && !reduced) {
          entered.current = true;
          // A fast keyboard activation can arrive before the observer callback.
          const entrance = { action: "enter", id: ++serial.current } as const;
          setCue((current) => current ?? entrance);
        }
      },
      { threshold: [0, 0.35] },
    );
    observer.observe(el);
    return () => {
      el.removeEventListener("byte:guide", guide);
      observer.disconnect();
    };
  }, [reduced]);

  useEffect(() => {
    if (!cue) return;
    const timer = window.setTimeout(
      () => setCue(null),
      reduced ? 1200 : durations[cue.action],
    );
    return () => window.clearTimeout(timer);
  }, [cue, reduced]);

  const action = cue?.action;
  const mood =
    roles[section][
      action === "play"
        ? 3
        : action === "hover"
          ? 2
          : action === "enter"
            ? 1
            : 0
    ];
  const name = lang === "km" ? "លេងជាមួយ Byte" : "Play with Byte";
  return (
    <button
      type="button"
      ref={ref}
      className={`${styles.sectionIcon} ${className ?? ""}`}
      aria-label={label ? `${name} · ${label}` : name}
      data-section-mascot={section}
      data-phase={action ?? "rest"}
      data-performed={!!action || undefined}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse" && !reduced && action !== "play")
          setCue({ action: "hover", id: ++serial.current });
      }}
      onClick={() => setCue({ action: "play", id: ++serial.current })}
    >
      <span
        className={styles.stage}
        key={cue?.id ?? 0}
        style={
          {
            "--scene-time": `${action ? durations[action] : 0}ms`,
          } as React.CSSProperties
        }
      >
        <RobotArt mood={mood} boot={section === "hero" && action === "enter"} />
        <ByteProps
          section={section}
          active={!!action}
          surprise={action === "play"}
        />
      </span>
    </button>
  );
}
