"use client";

import { GlyphHeading } from "@/shared/components/ui/glyph-mound-text";
import { useState } from "react";
import {
  MessagesSquare,
  ListChecks,
  PenTool,
  Code2,
  Rocket,
  Check,
} from "lucide-react";
import { SectionMascot } from "@/shared/components/mascot/section-mascot";
import type { Locale } from "@/shared/i18n";

const steps = [
  {
    icon: MessagesSquare,
    role: "recommendations",
    en: [
      "Discovery",
      "We start with the people who will use the product. Show me how they handle the task today and where they get stuck.",
      "A brief with one clear goal",
    ],
    km: [
      "ស្វែងយល់",
      "យើងចាប់ផ្ដើមពីអ្នកប្រើប្រាស់។ បង្ហាញខ្ញុំពីរបៀបដែលពួកគេធ្វើការសព្វថ្ងៃ និងបញ្ហាដែលជួប។",
      "សេចក្ដីសង្ខេប និងគោលដៅច្បាស់លាស់",
    ],
  },
  {
    icon: ListChecks,
    role: "current-focus",
    en: [
      "Planning",
      "We decide what belongs in the first release, what can wait and how we’ll know the product works.",
      "Scope, milestones and an estimate",
    ],
    km: [
      "រៀបផែនការ",
      "យើងកំណត់មុខងារសម្រាប់កំណែដំបូង អ្វីដែលអាចទុកពេលក្រោយ និងវិធីវាស់លទ្ធផល។",
      "វិសាលភាព ដំណាក់កាល និងការប៉ាន់ស្មាន",
    ],
  },
  {
    icon: PenTool,
    role: "writing",
    en: [
      "Design",
      "I map out the main steps and turn them into a prototype. You can try the flow and flag awkward moments before I build it.",
      "A clickable prototype",
    ],
    km: [
      "រចនា",
      "ខ្ញុំរៀបចំលំដាប់នៃការប្រើប្រាស់ជាគំរូ ដើម្បីឱ្យអ្នកសាកល្បង និងផ្តល់មតិមុនពេលអភិវឌ្ឍ។",
      "គំរូអាចចុចសាកល្បងបាន",
    ],
  },
  {
    icon: Code2,
    role: "github",
    en: [
      "Development",
      "I build one working feature at a time. We review progress together and test the tricky cases on the devices your users rely on.",
      "A working preview for feedback",
    ],
    km: [
      "អភិវឌ្ឍ",
      "ខ្ញុំបង្កើតមុខងារម្ដងមួយៗ។ យើងពិនិត្យវឌ្ឍនភាព និងសាកល្បងលើឧបករណ៍របស់អ្នកប្រើប្រាស់។",
      "កំណែសាកល្បងសម្រាប់ផ្ដល់មតិ",
    ],
  },
  {
    icon: Rocket,
    role: "projects",
    en: [
      "Launch & support",
      "I take the product live, walk your team through it and agree with you on how we’ll handle fixes and future updates.",
      "A handover guide and a support plan",
    ],
    km: [
      "ដាក់ឱ្យប្រើ និងគាំទ្រ",
      "ខ្ញុំដាក់ផលិតផលឱ្យប្រើ ណែនាំក្រុមរបស់អ្នក និងពិភាក្សាអំពីការកែបញ្ហានិងបច្ចុប្បន្នភាព។",
      "ឯកសារប្រគល់ការងារ និងផែនការគាំទ្រ",
    ],
  },
] as const;

export default function Process({ lang }: { lang: Locale }) {
  const [current, select] = useState(0);
  const [title, summary, result] = steps[current][lang];
  const km = lang === "km";
  return (
    <section
      id="process"
      aria-labelledby="process-title"
      className="mx-auto max-w-6xl px-6 py-12"
    >
      <p className="font-mono text-xs uppercase tracking-[.25em] text-primary">
        {km ? "ដំណើរការ" : "Process"}
      </p>
      <h2
        id="process-title"
        className="mt-3 text-3xl font-bold sm:text-4xl lg:text-5xl"
      >
        <GlyphHeading>
          {km ? "របៀបធ្វើការជាមួយគ្នា" : "How we’ll work together"}
        </GlyphHeading>
      </h2>
      <div className="relative mt-5 grid grid-cols-5 pt-16">
        <div className="absolute inset-x-[10%] top-[86px] h-0.5 bg-border">
          <div
            className="h-full origin-left bg-primary motion-safe:transition-transform motion-safe:duration-500"
            style={{ transform: "scaleX(" + current / 4 + ")" }}
          />
          <div
            className="absolute -top-[85px] -translate-x-1/2 motion-safe:transition-[left] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(.2,.85,.3,1.12)]"
            style={{ left: current * 25 + "%" }}
          >
            <SectionMascot
              key={current}
              className="!w-11"
              section={steps[current].role}
              label={title}
            />
          </div>
        </div>
        {steps.map(({ icon: Icon, ...step }, i) => (
          <button
            key={step.en[0]}
            aria-pressed={i === current}
            aria-label={i + 1 + ". " + step[lang][0]}
            onClick={() => select(i)}
            className="group relative flex flex-col items-center gap-3 rounded-md"
          >
            <span className="grid size-11 place-items-center rounded-full border border-border bg-background transition-colors group-hover:border-primary group-aria-pressed:border-primary-fill group-aria-pressed:bg-primary-fill group-aria-pressed:text-primary-foreground">
              <Icon size={19} />
            </span>
            <span className="hidden text-sm font-semibold group-aria-pressed:text-primary md:block">
              {step[lang][0]}
            </span>
          </button>
        ))}
      </div>
      <div
        aria-live="polite"
        aria-atomic="true"
        className="mt-7 grid items-center gap-4 rounded-xl border border-border/70 bg-card p-5 sm:p-7 md:grid-cols-[1.5fr_1fr] md:gap-10"
      >
        <div>
          <h3 className="mb-2 font-semibold">
            <span className="mr-3 font-mono text-sm text-primary">
              0{current + 1} / 05
            </span>
            {title}
          </h3>
          <p className="text-sm leading-7 text-field-muted-foreground">
            {summary}
          </p>
        </div>
        <p className="flex items-center gap-3 text-sm font-semibold">
          <Check className="shrink-0 text-primary" size={20} />
          {result}
        </p>
      </div>
    </section>
  );
}
