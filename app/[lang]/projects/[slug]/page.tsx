import { DetailProgress } from "@/shared/components/reading/detail-progress";
import { CoverHeader } from "@/shared/components/covers/cover-header";
import { GlyphCover } from "@/shared/components/covers/glyph-cover";
import { GlyphHeading } from "@/shared/components/ui/glyph-mound-text";
import { CoverHero } from "@/shared/components/covers/cover-transition";
import { InquiryLink } from "@/features/portfolio/components/contact/inquiry-link";
import { ArchitectureDiagram } from "@/features/portfolio/components/projects/architecture";
import { Workflow } from "@/features/portfolio/components/projects/workflow";
import { ProjectVisit } from "@/features/portfolio/components/projects/project-visit";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ProjectLogo,
  ProjectMedia,
} from "@/features/portfolio/components/projects/project-media";
import { notFound } from "next/navigation";
import { AnimateIn } from "@/shared/components/motion/animate-in";
import { ProjectLinkIcon } from "@/features/portfolio/components/projects/project-link-icon";
import { TopicCluster } from "@/features/blog/components/topic-cluster";
import { TechBadges } from "@/features/portfolio/components/projects/tech-badges";
import {
  CaseStudy,
  countCaseStudySections,
} from "@/features/portfolio/components/projects/case-study";
import { SkillIconSprite } from "@/features/portfolio/components/skills/skill-icon-sprite";
import { techIconKeys } from "@/features/portfolio/components/projects/tech-icon-map";
import { getLinkLabel } from "@/features/portfolio/domain/project-links";
import { projects, siteConfig } from "@/features/portfolio/data/portfolio";
import { getProjects } from "@/features/portfolio/data/localized-content";
import { getDictionary, hasLocale, locales, type Locale } from "@/shared/i18n";
import { ProjectArtwork } from "@/features/portfolio/components/projects/project-artwork";
import { ProjectCard } from "@/features/portfolio/components/projects/project-card";
import { ProjectSummary } from "@/features/portfolio/components/projects/project-summary";

interface ProjectPageProps {
  params: Promise<{ lang: string; slug: string }>;
}

function getProject(slug: string, lang: Locale) {
  return getProjects(lang).find(
    (project) => project.slug === slug && project.visibility !== "confidential",
  );
}

export function generateStaticParams() {
  return locales.flatMap((lang) =>
    projects
      .filter((project) => project.visibility !== "confidential")
      .map((project) => ({ lang, slug: project.slug })),
  );
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};

  const project = getProject(slug, lang);
  if (!project) return {};

  return {
    metadataBase: new URL(siteConfig.url),
    title: project.title,
    description: project.description,
    alternates: {
      canonical: `/${lang}/projects/${slug}`,
      languages: {
        en: `/en/projects/${slug}`,
        km: `/km/projects/${slug}`,
        "x-default": `/en/projects/${slug}`,
      },
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.description,
    },
    openGraph: {
      locale: lang === "km" ? "km_KH" : "en_US",
      type: "website",
      url: `/${lang}/projects/${slug}`,
      title: project.title,
      description: project.description,
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();

  const project = getProject(slug, lang);
  if (!project) notFound();

  const dict = getDictionary(lang);
  const caseStudy = project.caseStudy;
  const featuredResult =
    project.visibility === "public" ? project.featuredResult : undefined;
  // The case study's problem section stands in for the overview card, and the
  // sections after it keep counting from where it stops.
  const firstSection = caseStudy ? countCaseStudySections(caseStudy) + 1 : 1;
  const sectionLabel = (offset: number) =>
    String(firstSection + offset).padStart(2, "0");

  // Everything a visitor could actually navigate to, in the curated order the
  // constants file declares. Confidential projects have no detail route, so
  // they must not appear as a prev/next destination either.
  const siblings = getProjects(lang).filter(
    (item) => item.visibility !== "confidential",
  );
  const index = siblings.findIndex((item) => item.slug === project.slug);
  const previousProject = index > 0 ? siblings[index - 1] : null;
  const nextProject =
    index >= 0 && index < siblings.length - 1 ? siblings[index + 1] : null;

  // Related by shared domain, falling back to platform when a project carries
  // no domains. Practice work is excluded unless you're already looking at it,
  // so a government platform never recommends a Tesla clone.
  const domains = new Set(project.domains ?? []);
  const related = siblings
    .filter((item) => item.slug !== project.slug)
    .filter((item) =>
      project.tier === "practice" ? true : item.tier !== "practice",
    )
    .filter((item) =>
      domains.size > 0
        ? (item.domains ?? []).some((d) => domains.has(d))
        : item.group === project.group,
    )
    .slice(0, 3);

  const visibilityLabel =
    project.visibility === "limited"
      ? dict.projects.limitedProject
      : dict.projects.publicProject;

  const projectJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    inLanguage: lang,
    author: {
      "@type": "Person",
      name: "Rithy Bondeth",
      url: siteConfig.url + "/" + lang,
    },
    keywords: project.tags,
    ...(project.image
      ? { image: new URL(project.image, siteConfig.url).href }
      : {}),
    name: project.title,
    description: project.description,
    url: `${siteConfig.url}/${lang}/projects/${project.slug}`,
  };

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex-1 bg-background pb-16 sm:pb-24 font-sans"
    >
      <DetailProgress lang={lang} slug={project.slug} />
      <ProjectVisit slug={project.slug} lang={lang} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(projectJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Icon geometry for the tech badges below, defined once. */}
      <SkillIconSprite
        icons={[project, ...related].flatMap((item) => techIconKeys(item.tags))}
      />

      <CoverHero>
        <GlyphCover kind="project" slug={project.slug}>
          <CoverHeader
            href={`/${lang}/projects`}
            backLabel={dict.projects.backToProjects}
            title={project.title}
          >
            <p className="text-sm font-semibold text-primary">
              {project.category}
            </p>
          </CoverHeader>
        </GlyphCover>
      </CoverHero>
      <div data-tile-content="project" className="mx-auto max-w-[67rem] px-6">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <AnimateIn from="left" distance={40}>
              <div className="flex items-center gap-4">
                <ProjectLogo project={project} detail />
                <div className="flex min-w-0 flex-wrap items-center gap-3">
                  <span className="rounded-lg border border-primary/20 bg-primary/5 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-primary">
                    {visibilityLabel}
                  </span>
                  {project.status && (
                    <span className="rounded-lg border border-border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      {dict.projects.status[project.status]}
                    </span>
                  )}
                  <span className="font-mono text-xs text-muted-foreground">
                    {dict.projects.groups[project.group]}
                  </span>
                  {project.domains?.map((domain) => (
                    <span
                      key={domain}
                      className="font-mono text-xs text-muted-foreground"
                    >
                      · {domain}
                    </span>
                  ))}
                  {project.year && (
                    <span className="font-mono text-xs text-muted-foreground">
                      · {project.year}
                    </span>
                  )}
                </div>
              </div>
              <p className="mt-6 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
                {project.description}
              </p>
              {featuredResult && (
                <ProjectSummary
                  role={project.role}
                  result={featuredResult}
                  labels={dict.projects}
                  className="mt-6 max-w-2xl gap-3 sm:grid-cols-[auto_1fr] sm:gap-6 sm:text-sm"
                />
              )}
            </AnimateIn>
          </div>

          <div
            className="relative overflow-hidden rounded-xl border border-border/60 bg-card shadow-2xl shadow-black/10"
            data-project-preview=""
          >
            <ProjectMedia
              project={project}
              fallback={dict.projects.previewUnavailable}
              openLabel={dict.projects.openPreview}
              closeLabel={dict.projects.closePreview}
              detail
            />
          </div>
        </div>

        {project.visibility === "limited" && (
          <AnimateIn from="up" delay={0.1}>
            <aside className="mt-12 rounded-lg border border-status-warning/25 bg-status-warning/5 p-5">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-status-warning">
                {dict.projects.limitedNoticeTitle}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {dict.projects.limitedNotice}
              </p>
            </aside>
          </AnimateIn>
        )}

        {caseStudy && (
          <>
            {project.overview && (
              <section className="mt-12 max-w-3xl border-l-2 border-primary/30 pl-5">
                <h2 className="mb-2 text-sm font-semibold text-foreground">
                  <GlyphHeading>{dict.projects.overview}</GlyphHeading>
                </h2>
                <p className="text-sm leading-7 text-muted-foreground">
                  {project.overview}
                </p>
              </section>
            )}

            {project.visibility === "public" && (
              <ArchitectureDiagram
                slug={project.slug}
                lang={lang}
                repo={project.links.find((link) => link.kind === "repo")?.url}
              />
            )}
            <CaseStudy
              caseStudy={caseStudy}
              lang={lang}
              dict={dict}
              title={project.title}
            />
          </>
        )}

        <Workflow slug={project.slug} lang={lang} />
        <ProjectArtwork project={project} dict={dict} />

        <div
          className={`grid gap-6 ${caseStudy ? "mt-6" : "mt-16 md:grid-cols-2"}`}
        >
          {!caseStudy && (
            <AnimateIn from="up">
              <section className="h-full rounded-lg border border-border/60 bg-card p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                  {sectionLabel(0)} / {dict.projects.overview}
                </p>
                <h2 className="mt-4 text-xl font-semibold text-foreground">
                  <GlyphHeading>{dict.projects.overview}</GlyphHeading>
                </h2>
                {/* `overview`, not `description` — the hero above already shows
                  the description, and this card used to repeat it verbatim. */}
                <p className="mt-4 text-sm leading-7 text-muted-foreground">
                  {project.overview ?? project.description}
                </p>
              </section>
            </AnimateIn>
          )}

          <AnimateIn from="up" delay={0.08}>
            <section className="h-full rounded-lg border border-border/60 bg-card p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                {sectionLabel(caseStudy ? 0 : 1)} / {dict.projects.technologies}
              </p>
              <h2 className="mt-4 text-xl font-semibold text-foreground">
                <GlyphHeading>{dict.projects.technologies}</GlyphHeading>
              </h2>
              <TechBadges tags={project.tags} size="md" className="mt-5" />

              {project.role && !featuredResult && (
                <div className="mt-6 border-t border-border/50 pt-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                    {dict.projects.myRole}
                  </p>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    {project.role}
                  </p>
                </div>
              )}
            </section>
          </AnimateIn>
        </div>

        {/* Renders only when there's something real to report — an empty
            "Outcome" heading is worse than no heading at all. */}
        {project.outcomes && project.outcomes.length > 0 && (
          <AnimateIn from="up" delay={0.1}>
            <section className="mt-6 rounded border border-border/60 bg-card p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                {sectionLabel(caseStudy ? 1 : 2)} / {dict.projects.outcome}
              </p>
              <h2 className="mt-4 text-xl font-semibold text-foreground">
                <GlyphHeading>{dict.projects.outcome}</GlyphHeading>
              </h2>
              <ul className="mt-5 flex flex-col gap-3">
                {project.outcomes.map((item) => (
                  <li
                    key={item}
                    className="flex gap-3 text-sm leading-7 text-muted-foreground"
                  >
                    <span
                      aria-hidden
                      className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </AnimateIn>
        )}

        {project.links.length > 0 && (
          <AnimateIn from="up" delay={0.12}>
            <section className="mt-6 rounded-lg border border-border/60 bg-card p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                {sectionLabel(
                  (caseStudy ? 1 : 2) + (project.outcomes?.length ? 1 : 0),
                )}{" "}
                / {dict.projects.publicResources}
              </p>
              <h2 className="mt-4 text-xl font-semibold text-foreground">
                <GlyphHeading>{dict.projects.publicResources}</GlyphHeading>
              </h2>
              <div className="mt-5 flex flex-wrap gap-3">
                {project.links.map((link, index) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    // The head of the list is the project's main entry point,
                    // so it gets the filled treatment and the rest sit beside it.
                    className={
                      index === 0
                        ? "btn-fx btn-fx-primary inline-flex items-center gap-2 rounded-lg bg-primary-fill px-4 py-2.5 font-mono text-xs text-primary-foreground"
                        : "btn-fx inline-flex items-center gap-2 rounded-lg border border-border/60 bg-muted/40 px-4 py-2.5 font-mono text-xs text-muted-foreground hover:border-primary/30 hover:text-primary"
                    }
                  >
                    {getLinkLabel(link.kind, dict)}
                    <ProjectLinkIcon kind={link.kind} className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            </section>
          </AnimateIn>
        )}

        {project.visibility === "public" && (
          <aside className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-6">
            <h2 className="text-xl font-semibold">
              <GlyphHeading>
                {lang === "km"
                  ? "តើអ្នកមានគម្រោងស្រដៀងគ្នាដែរទេ?"
                  : "Have a similar project in mind?"}
              </GlyphHeading>
            </h2>
            <InquiryLink
              lang={lang}
              service={
                project.category === "macOS"
                  ? "desktop"
                  : project.category === "Mobile"
                    ? "mobile"
                    : project.group === "ai-data" ||
                        project.slug === "apsara-assistant"
                      ? "ai"
                      : "web"
              }
              className="btn-fx btn-fx-primary inline-flex min-h-12 items-center gap-2 rounded-full bg-primary-fill px-5 text-sm font-semibold text-primary-foreground"
            >
              {lang === "km"
                ? "បង្កើតគម្រោងស្រដៀងគ្នា"
                : "Build something similar"}{" "}
              <span aria-hidden>↗</span>
            </InquiryLink>
          </aside>
        )}
        {/* Writing and labs covering the same ground, when this project has any. */}
        <TopicCluster
          lang={lang}
          current="project"
          relatedPostSlug={project.relatedPost}
          relatedLabPath={project.relatedLab}
        />

        {/* The page used to end here, with `back` as the only way out. */}
        {related.length > 0 && (
          <AnimateIn from="up" className="mt-16">
            <h2 className="font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">
              <GlyphHeading>{dict.projects.relatedProjects}</GlyphHeading>
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProjectCard
                  key={item.slug}
                  project={item}
                  dict={dict}
                  lang={lang}
                />
              ))}
            </div>
          </AnimateIn>
        )}

        {(previousProject || nextProject) && (
          <AnimateIn from="up" className="mt-12">
            <nav
              aria-label={`${dict.projects.previousProject} / ${dict.projects.nextProject}`}
              className="grid gap-3 border-t border-border/40 pt-8 sm:grid-cols-2"
            >
              {previousProject ? (
                <Link
                  href={`/${lang}/projects/${previousProject.slug}`}
                  className="group rounded-lg border border-border/60 bg-card/40 p-4 transition-colors hover:border-primary/40"
                >
                  <span className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    <span aria-hidden>←</span>
                    {dict.projects.previousProject}
                  </span>
                  <span className="line-clamp-2 text-sm font-semibold leading-snug text-foreground group-hover:text-primary">
                    {previousProject.title}
                  </span>
                </Link>
              ) : (
                <span />
              )}
              {nextProject && (
                <Link
                  href={`/${lang}/projects/${nextProject.slug}`}
                  className="group rounded-lg border border-border/60 bg-card/40 p-4 text-right transition-colors hover:border-primary/40"
                >
                  <span className="mb-2 flex items-center justify-end gap-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    {dict.projects.nextProject}
                    <span aria-hidden>→</span>
                  </span>
                  <span className="line-clamp-2 text-sm font-semibold leading-snug text-foreground group-hover:text-primary">
                    {nextProject.title}
                  </span>
                </Link>
              )}
            </nav>
          </AnimateIn>
        )}
      </div>
    </main>
  );
}
