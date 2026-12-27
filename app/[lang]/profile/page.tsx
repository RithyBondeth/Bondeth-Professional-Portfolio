import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "@/shared/i18n";
import {
  getExperiences,
  getProjects,
  getRecognitions,
  getSiteConfig,
} from "@/features/portfolio/data/localized-content";
import { selectFeatured } from "@/features/portfolio/data/featured";
import { ResumeActions } from "@/features/portfolio/components/resume/resume-actions";
import { SectionHeading } from "@/features/portfolio/components/section-heading";

type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const title = getDictionary(lang).hero.profile;
  const description = getSiteConfig(lang).tagline;
  const images = [
    new URL(`/${lang}/opengraph-image`, getSiteConfig(lang).url).href,
  ];
  return {
    metadataBase: new URL(getSiteConfig(lang).url),
    title,
    description,
    alternates: {
      canonical: `/${lang}/profile`,
      languages: {
        en: "/en/profile",
        km: "/km/profile",
        "x-default": "/en/profile",
      },
    },
    openGraph: {
      title,
      description,
      images,
      url: `/${lang}/profile`,
      type: "profile",
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function QuickProfile({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const site = getSiteConfig(lang);
  const dict = getDictionary(lang);
  const roles = getExperiences(lang);
  const projects = selectFeatured(getProjects(lang)).slice(0, 3);
  const awards = getRecognitions(lang);
  const skills = Array.from(
    new Set([
      ...(roles[0]?.tags ?? []),
      ...projects.flatMap((project) => project.tags),
    ]),
  )

    .slice(0, 13);
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-full max-w-5xl px-6 pt-32 pb-16 print:py-0 print:text-sm"
    >
      <header className="border-b border-border pb-6 print:pb-2">
        <Link
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary print:hidden"
          href={`/${lang}`}
        >
          ← {lang === "km" ? "ស្នាដៃទាំងអស់" : "Full portfolio"}
        </Link>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          {lang === "km" ? "ហែម ឫទ្ធីបណ្ឌិត" : "Rithy Bondeth"}
        </h1>
        <p className="mt-2 text-xl font-semibold text-primary">{site.title}</p>
        <p className="mt-3 max-w-2xl leading-7 text-field-muted-foreground">
          {site.tagline}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
          <ResumeActions
            source="quick-profile"
            downloadLabel={dict.resume.downloadPdf}
            printLabel={dict.resume.print}
          />
          <a
            href={`mailto:${site.email}`}
            className="inline-flex min-h-11 items-center break-all text-sm font-medium underline underline-offset-4"
          >
            {site.email}
          </a>
          <Link
            className="inline-flex min-h-11 items-center font-semibold text-primary print:hidden"
            href={`/${lang}#contact`}
          >
            {dict.hero.getInTouch} →
          </Link>
        </div>
      </header>
      <div className="mt-7 grid gap-8 md:grid-cols-2 print:grid-cols-2">
        <div className="space-y-7">
          <section>
            <SectionHeading section="skills" className="text-xl font-bold">
              {dict.nav.skills}
            </SectionHeading>
            <p className="mt-3 text-sm leading-7">{skills.join(" · ")}</p>
          </section>
          <section>
            <SectionHeading section="experience" className="text-xl font-bold">
              {dict.nav.experience}
            </SectionHeading>
            <ol className="mt-4 space-y-3 border-l border-primary/40 pl-4">
              {roles.map((role) => (
                <li
                  key={role.company}
                  className="break-inside-avoid text-sm leading-6"
                >
                  <span className="text-xs font-medium text-primary">
                    {role.period}
                  </span>
                  <p className="font-semibold">{role.role}</p>
                  <p className="text-field-muted-foreground">{role.company}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
        <div className="space-y-7">
          <section>
            <SectionHeading section="projects" className="text-xl font-bold">
              {dict.nav.projects}
            </SectionHeading>
            <ul className="mt-4 space-y-3">
              {projects.map((project) => (
                <li key={project.slug} className="break-inside-avoid">
                  <Link
                    className="block rounded-xl border border-border bg-card p-4 hover:border-primary"
                    href={`/${lang}/projects/${project.slug}`}
                  >
                    <strong className="text-primary">{project.title} →</strong>
                    <p className="mt-1 text-sm leading-6 text-field-muted-foreground print:hidden">
                      {project.description}
                    </p>
                    <p className="mt-1 text-sm font-medium leading-6">
                      {project.featuredResult}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <SectionHeading section="recognition" className="text-xl font-bold">
              {dict.nav.recognition}
            </SectionHeading>
            <ul className="mt-3 space-y-3">
              {awards.map((item) => (
                <li key={item.id}>
                  <Link
                    className="block text-sm leading-6 hover:underline"
                    href={`/${lang}#recognition`}
                  >
                    <strong>{item.title}</strong>
                    <p className="text-field-muted-foreground">
                      {item.issuer} · {item.dateLabel}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
