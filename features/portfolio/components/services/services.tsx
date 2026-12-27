import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Monitor,
  PanelsTopLeft,
  Smartphone,
} from "lucide-react";
import { AnimateIn, StaggerIn } from "@/shared/components/motion/animate-in";
import { SectionHeading } from "@/features/portfolio/components/section-heading";
import { Magnetic } from "@/shared/components/motion/magnetic";
import { getDictionary, type Locale } from "@/shared/i18n";

import { InquiryLink } from "../contact/inquiry-link";
import { offerings } from "../../lib/inquiry";
const SERVICE_ICONS = [PanelsTopLeft, Smartphone, Bot, Monitor];

export default function LandingServices(props: { lang: Locale }) {
  const { lang } = props;
  const { services } = getDictionary(lang);

  return (
    <section
      id="services"
      className="relative isolate overflow-clip px-6 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <AnimateIn from="left">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary">
            {lang === "km" ? "អ្វីដែលខ្ញុំផ្តល់ជូន" : "What I can help with"}
          </p>
        </AnimateIn>

        <div className="mt-3 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <SectionHeading
              section="services"
              className="text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl"
            >
              {services.heading}
            </SectionHeading>
            <AnimateIn from="up" distance={24} delay={0.1}>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-field-muted-foreground">
                {services.blurb}
              </p>
            </AnimateIn>
          </div>

          <AnimateIn from="right" distance={30} delay={0.08}>
            <Magnetic strength={0.3} className="inline-block">
              <Link
                href={`/${lang}/#contact`}
                className="inline-flex min-h-11 shrink-0 items-center gap-2 btn-fx btn-fx-primary rounded-lg bg-primary-fill px-4 font-mono text-xs font-medium text-primary-foreground"
              >
                {services.discussProject}
                <ArrowRight aria-hidden data-btn-arrow className="size-3.5" />
              </Link>
            </Magnetic>
          </AnimateIn>
        </div>

        <StaggerIn
          className="mt-12 grid gap-4 sm:grid-cols-2"
          from="zoom-in"
          pattern="alternate"
          cycle={2}
          stagger={0.1}
          depart
          staggerFrom="center"
        >
          {services.items.map((service, index) => {
            const Icon = SERVICE_ICONS[index] ?? Monitor;
            const offer = offerings[index];

            return (
              <article
                key={service.title}
                className="card-interactive group rounded-lg border border-border/60 bg-background/70 p-5 sm:p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <span
                    data-card-icon
                    className="flex size-10 items-center justify-center rounded-lg border border-primary/20 bg-primary/5 text-primary"
                  >
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground transition-colors duration-300 group-hover:text-primary">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-foreground">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {service.body}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4">
                  <Link
                    href={`/${lang}/projects/${offer.slug}`}
                    className="inline-flex min-h-11 items-center text-sm font-medium underline decoration-primary/50 underline-offset-4 hover:text-primary"
                  >
                    {offer.example}
                  </Link>
                  <InquiryLink
                    lang={lang}
                    service={offer.id}
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline"
                  >
                    {services.discussSolution}
                    <ArrowRight aria-hidden data-card-arrow size={15} />
                  </InquiryLink>
                </div>
              </article>
            );
          })}
        </StaggerIn>
      </div>
    </section>
  );
}
