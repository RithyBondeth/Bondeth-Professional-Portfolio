import {
  Bot,
  ShieldCheck,
  Orbit,
  FileScan,
  AudioLines,
  Check,
  LockKeyhole,
  TextCursorInput,
  FileText,
  ArrowRight,
  BadgeCheck,
  ListChecks,
  Search,
  type LucideIcon,
} from "lucide-react";
import type { Dictionary } from "@/shared/i18n";
import { getLabDefinitions } from "@/features/labs/domain/catalog";

export interface LabEntry {
  /** Route path below the locale, e.g. "/labs/rag-retrieval". Also the value
   *  a post's `relatedLab` front matter uses to point at this lab. */
  path: string;
  title: string;
  featured?: string;
  description: string;
  /** True when a run calls a hosted model rather than local code. */
  usesLiveModel?: boolean;
  icon: LucideIcon;
  /** Small illustration of what the lab shows, for its card. */
  visual: React.ReactNode;
}

/**
 * Every lab, in display order — the single list behind the /labs index and
 * the homepage's "Labs & writing" section, so the two can never drift.
 */
export function getLabCatalog(labs: Dictionary["labs"]): LabEntry[] {
  const definitions = getLabDefinitions(labs);
  return [
    {
      ...definitions["structured-output"],
      icon: ListChecks,
      visual: (
        <div className="w-full max-w-64 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
          {["72%", "88%", "64%"].map((width, index) => (
            <div
              key={width}
              className="flex items-center gap-3 border-b border-border/50 py-2.5 last:border-0"
            >
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                <BadgeCheck aria-hidden className="size-3.5" />
              </span>
              <span
                className="h-2 rounded-full bg-foreground/10"
                style={{ width }}
              />
              <span className="ml-auto text-xs font-semibold text-primary">
                0{index + 1}
              </span>
            </div>
          ))}
        </div>
      ),
    },
    {
      ...definitions["rag-retrieval"],
      icon: Search,
      visual: (
        <div className="relative w-full max-w-64 space-y-2">
          {[92, 76, 48].map((score, index) => (
            <div
              key={score}
              className="rounded-xl border border-border/70 bg-card px-4 py-3 shadow-sm"
              style={{ marginInlineStart: `${index * 12}px` }}
            >
              <div className="flex items-center gap-3">
                <span className="grid size-7 place-items-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                  {index + 1}
                </span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-foreground/10">
                  <span
                    className="block h-full rounded-full bg-primary"
                    style={{ width: `${score}%` }}
                  />
                </span>
                <span className="text-xs font-semibold text-muted-foreground">
                  {score}%
                </span>
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      ...definitions["llm-evals"],
      icon: BadgeCheck,
      visual: (
        <div className="grid w-full max-w-64 grid-cols-2 gap-3">
          {[
            { score: "100%", tone: "text-primary", fill: "bg-primary/10" },
            { score: "20%", tone: "text-muted-foreground", fill: "bg-card" },
          ].map((item, index) => (
            <div
              key={item.score}
              className={`rounded-2xl border border-border/70 p-4 text-center shadow-sm ${item.fill}`}
            >
              <span className="text-xs font-medium text-muted-foreground">
                0{index + 1}
              </span>
              <p className={`mt-3 text-3xl font-bold ${item.tone}`}>
                {item.score}
              </p>
              <div className="mx-auto mt-3 flex w-fit gap-1">
                {[0, 1, 2, 3].map((dot) => (
                  <span
                    key={dot}
                    className={`size-1.5 rounded-full ${dot <= (index === 0 ? 3 : 0) ? "bg-primary" : "bg-foreground/15"}`}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      ...definitions["ai-agent"],
      icon: Bot,
      visual: (
        <div aria-hidden className="flex items-center gap-2 pt-4 text-primary">
          {[Search, FileText, Bot].map((Icon, i) => (
            <div key={i} className="flex items-center gap-2">
              {i > 0 && (
                <ArrowRight size={16} className="text-muted-foreground" />
              )}
              <span className="grid size-12 place-items-center rounded-xl border border-border/70 bg-card shadow-sm">
                <Icon size={20} />
              </span>
            </div>
          ))}
        </div>
      ),
    },
    {
      ...definitions["prompt-playground"],
      icon: TextCursorInput,
      visual: (
        <div
          aria-hidden
          className="grid w-full max-w-56 grid-cols-2 gap-3 pt-5"
        >
          {["A", "B"].map((key, i) => (
            <div
              key={key}
              className="rounded-xl border border-border/70 bg-card p-3 font-mono text-xs text-primary shadow-sm"
            >
              {key}
              {[95, 66, 80].map((w) => (
                <div
                  key={w}
                  className="mt-2 h-1.5 rounded-full bg-primary/30"
                  style={{ width: (i ? 150 - w : w) + "%" }}
                />
              ))}
            </div>
          ))}
        </div>
      ),
    },
    {
      ...definitions["ai-guardrails"],
      icon: ShieldCheck,
      visual: (
        <div aria-hidden className="mt-4 text-primary">
          <div className="grid gap-2">
            {[Check, LockKeyhole].map((Icon, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-lg border border-border/60 bg-card px-4 py-3 shadow-sm"
              >
                <Icon size={16} />
                <div className="h-2 w-24 rounded-full bg-primary/20" />
                <span className="font-mono text-xs">{i ? "••••" : "✓"}</span>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      ...definitions["semantic-search"],
      icon: Orbit,
      visual: (
        <div aria-hidden className="mt-4 text-primary">
          <div className="relative grid size-32 place-items-center rounded-full border border-primary/25">
            <div className="grid size-20 place-items-center rounded-full border border-primary/40">
              <Search size={20} />
            </div>
            {[
              [22, 32],
              [55, 16],
              [78, 63],
              [30, 70],
              [88, 23],
              [6, 63],
            ].map(([x, y], i) => (
              <span
                key={i}
                style={{ left: x + "%", top: y + "%" }}
                className="absolute size-2.5 rounded-full bg-primary shadow-sm"
              />
            ))}
          </div>
        </div>
      ),
    },
    {
      ...definitions["document-intelligence"],
      icon: FileScan,
      visual: (
        <div aria-hidden className="mt-4 text-primary">
          <div className="flex items-center gap-4 rounded-xl border border-border/60 bg-card p-4 shadow-sm">
            <FileText size={36} />
            <div className="space-y-2">
              {[84, 60, 76, 46].map((w) => (
                <div
                  key={w}
                  className="h-2 rounded-full bg-primary/25"
                  style={{ width: w }}
                />
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      ...definitions["voice-ai"],
      icon: AudioLines,
      visual: (
        <div aria-hidden className="mt-4 text-primary">
          <div className="flex h-24 items-center gap-1">
            {[
              10, 18, 38, 22, 65, 42, 24, 72, 88, 52, 20, 34, 54, 20, 36, 14, 8,
            ].map((h, i) => (
              <span
                className="w-1.5 rounded-full bg-primary"
                style={{ height: h, opacity: 0.4 + h / 160 }}
                key={i}
              />
            ))}
          </div>
        </div>
      ),
    },
  ];
}
