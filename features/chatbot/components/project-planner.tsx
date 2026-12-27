"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { prepareInquiry } from "@/features/portfolio/components/contact/inquiry-link";
import { offerings, inquiryHref } from "@/features/portfolio/lib/inquiry";
import { scrollToSection } from "@/shared/components/motion/smooth-scroll";
import { getDictionary, type Locale } from "@/shared/i18n";

const examples = [
  ["apsara-talent", "Apsara Talent", "askdb", "AskDB"],
  ["apsara-wallet", "Apsara Wallet", "romlerk", "Romlerk"],
  ["apsara-assistant", "Apsara Assistant", "bondeth-ai", "Bondeth AI"],
  ["bondex-notch", "Bondex Notch", "bondex-buddy", "Bondex Buddy"],
];
export function ProjectPlanner({
  lang,
  close,
}: {
  lang: Locale;
  close: () => void;
}) {
  const router = useRouter();
  const km = lang === "km";
  const [selected, select] = useState(0);
  const [goal, setGoal] = useState("");
  const [people, setPeople] = useState("");
  const [date, setDate] = useState("");
  const [preview, edit] = useState<string | null>(null);
  const service = offerings[selected].id;
  const types = getDictionary(lang).contact.form.projectTypes;
  const titles = km
    ? ["គេហទំព័រ", "ទូរស័ព្ទ", "AI", "កុំព្យូទ័រ"]
    : ["Web", "Mobile", "AI", "Desktop"];
  const labels = km
    ? ["ប្រភេទគម្រោង", "គោលដៅ", "អ្នកប្រើប្រាស់", "កាលបរិច្ឆេទគោលដៅ"]
    : ["Project", "Goal", "Audience", "Target date"];
  const example = examples[selected];
  return (
    <form
      className="flex min-h-0 flex-1 flex-col gap-2 px-4 py-2 text-sm text-foreground"
      onSubmit={(e) => {
        e.preventDefault();
        if (preview === null) {
          if (!goal.trim()) return;
          edit(
            [types[selected], goal, people, date]
              .map((value, i) =>
                value.trim() ? labels[i] + " — " + value.trim() : "",
              )
              .filter(Boolean)
              .join("\n"),
          );

          return;
        }
        if (!preview.trim()) return;
        prepareInquiry({ service, brief: preview.trim() });
        close();
        if (!scrollToSection("contact"))
          router.push(inquiryHref(lang, service));
      }}
    >
      <div
        key={preview === null ? "questions" : "brief"}
        className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-1"
      >
        {preview === null ? (
          <>
            <fieldset>
              <legend className="mb-2 font-semibold">
                {km ? "ចង់បង្កើតអ្វី?" : "What are you building?"}
              </legend>
              <div className="grid grid-cols-4 gap-1">
                {titles.map((title, index) => (
                  <button
                    type="button"
                    key={title}
                    aria-pressed={index === selected}
                    onClick={() => select(index)}
                    className="min-h-11 rounded-lg border border-border text-xs aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary"
                  >
                    {title}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-wrap gap-x-3 text-xs" aria-live="polite">
              {[0, 2].map((i) => (
                <Link
                  key={example[i]}
                  className="inline-flex min-h-9 items-center gap-1 font-medium text-primary hover:underline"
                  href={"/" + lang + "/projects/" + example[i]}
                  onNavigate={close}
                >
                  {example[i + 1]} <ArrowUpRight size={14} />
                </Link>
              ))}
            </div>
            <label>
              {km
                ? "តើវាគួរជួយដោះស្រាយបញ្ហាអ្វី?"
                : "What should it help people do?"}
              <textarea
                required
                maxLength={1800}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                rows={2}
                className="mt-1 w-full rounded-lg border border-border bg-background p-2"
                placeholder={
                  km ? "ឧ. កក់ពេលតាមទូរស័ព្ទ" : "e.g. Book a visit from a phone"
                }
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[people, date].map((value, i) => (
                <label key={i}>
                  {labels[i + 2]}
                  <input
                    value={value}
                    onChange={(e) => (i ? setDate : setPeople)(e.target.value)}
                    maxLength={150}
                    placeholder={km ? "មិនចាំបាច់" : "Optional"}
                    className="mt-1 h-11 w-full rounded-lg border border-border bg-background px-2"
                  />
                </label>
              ))}
            </div>
          </>
        ) : (
          <>
            <label>
              {km ? "កែសម្រួលសេចក្ដីសង្ខេប" : "Edit your brief"}
              <textarea
                className="mt-2 w-full rounded-lg border border-border bg-background p-3"
                rows={6}
                required
                maxLength={3000}
                value={preview}
                onChange={(e) => edit(e.target.value)}
              />
            </label>
            <button
              type="button"
              onClick={() => edit(null)}
              className="min-h-10 self-start text-primary hover:underline"
            >
              {km ? "ត្រឡប់ក្រោយ" : "Back to questions"}
            </button>
          </>
        )}
        <p className="text-xs leading-relaxed text-field-muted-foreground">
          {km
            ? "សេចក្ដីព្រាងនៅលើឧបករណ៍នេះ រហូតដល់អ្នកផ្ញើតាមទម្រង់ទំនាក់ទំនង។"
            : "Only you can send the final contact form."}
        </p>
      </div>
      <button
        type="submit"
        disabled={!(preview ?? goal).trim()}
        className="min-h-11 shrink-0 rounded-lg bg-primary-fill font-semibold text-primary-foreground disabled:opacity-50"
      >
        {preview === null
          ? km
            ? "បង្កើតសេចក្ដីសង្ខេប"
            : "Create brief"
          : km
            ? "ពិនិត្យក្នុងទម្រង់ទំនាក់ទំនង"
            : "Review in contact form"}
      </button>
    </form>
  );
}
