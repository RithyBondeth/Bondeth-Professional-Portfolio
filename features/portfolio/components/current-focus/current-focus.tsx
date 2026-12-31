import { SectionMascot } from "@/shared/components/mascot/section-mascot";
import { StatusChip } from "@/shared/components/status-chip";
import { getDictionary, type Locale } from "@/shared/i18n";

export default function LandingCurrentFocus(props: { lang: Locale }) {
  const { lang } = props;
  const { currentFocus } = getDictionary(lang);

  return (
    <div id="current-focus" className="mt-6">
      <h3
        aria-label={currentFocus.heading}
        className="flex items-center gap-3 text-lg font-semibold"
      >
        <SectionMascot section="current-focus" label={currentFocus.heading} />
        {currentFocus.heading}
      </h3>
      <dl className="my-4 space-y-3 text-sm leading-relaxed">
        {currentFocus.items.map((item) => (
          <div key={item.label} className="grid gap-1 sm:grid-cols-[7rem_1fr]">
            <dt className="font-semibold text-primary">{item.label}</dt>
            <dd className="text-field-muted-foreground">{item.value}</dd>
          </div>
        ))}
      </dl>
      <StatusChip>{currentFocus.status}</StatusChip>
    </div>
  );
}
