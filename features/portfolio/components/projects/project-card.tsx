import { CoverLink } from "@/shared/components/covers/cover-transition";
import {
  ProjectLogo,
  ProjectMedia,
} from "@/features/portfolio/components/projects/project-media";
import { ProjectCardSurface } from "@/features/portfolio/components/projects/project-card-surface";
import { TechBadges } from "@/features/portfolio/components/projects/tech-badges";
import { ProjectLinkIcon } from "@/features/portfolio/components/projects/project-link-icon";
import { ProjectSummary } from "@/features/portfolio/components/projects/project-summary";
import {
  getLinkLabel,
  getMediaBadge,
  getPrimaryLink,
} from "@/features/portfolio/domain/project-links";
import type { Project } from "@/features/portfolio/domain";
import type { Dictionary, Locale } from "@/shared/i18n";

export function ProjectCard(props: {
  project: Project;
  dict: Dictionary;
  lang: Locale;
  eagerPreview?: boolean;
  featured?: boolean;
}) {
  const { project, dict, lang, eagerPreview, featured } = props;
  const primary = getPrimaryLink(project);
  const featuredResult =
    project.visibility === "public" ? project.featuredResult : undefined;
  const detailHref = `/${lang}/projects/${project.slug}`;
  const badge = project.status
    ? { label: dict.projects.status[project.status], live: false }
    : getMediaBadge(project);

  return (
    <ProjectCardSurface>
      <article className="card-interactive project-card group flex h-full flex-col overflow-hidden rounded-lg border border-border/60 bg-card">
        <div className="project-card-preview relative aspect-video overflow-hidden bg-muted">
          <ProjectMedia
            project={project}
            fallback={dict.projects.previewUnavailable}
            openLabel={dict.projects.openPreview}
            closeLabel={dict.projects.closePreview}
            eager={eagerPreview}
          />

          {badge && (
            <div
              className={`absolute right-3 top-3 flex items-center gap-1 rounded-lg border bg-background/80 px-2 py-1 backdrop-blur-sm ${
                badge.live ? "border-emerald-500/25" : "border-border/60"
              }`}
            >
              {badge.live && (
                <span className="h-1.5 w-1.5 rounded-full bg-status-success" />
              )}
              <span
                className={`font-mono text-[9px] ${
                  badge.live
                    ? "text-status-success"
                    : "text-field-muted-foreground"
                }`}
              >
                {badge.label}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-3 p-5">
          <div className="flex items-center gap-3">
            <ProjectLogo project={project} />
            <div className="min-w-0">
              <p className="mb-1 text-[10px] leading-snug text-field-muted-foreground">
                {dict.projects.groups[project.group]} · {project.category}
              </p>
              <h3 className="project-card-title text-base font-semibold leading-snug text-foreground">
                {project.visibility === "confidential" ? (
                  project.title
                ) : (
                  <CoverLink
                    href={detailHref}
                    className="rounded-sm hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                  >
                    {project.title}
                  </CoverLink>
                )}
              </h3>
            </div>
            {project.visibility !== "public" && (
              <span className="ml-auto shrink-0 max-w-[32%] rounded-lg border border-status-warning/25 bg-status-warning/5 px-1.5 py-0.5 text-left font-mono text-[9px] text-status-warning">
                {project.visibility === "limited"
                  ? dict.projects.limitedProject
                  : dict.projects.confidentialProject}
              </span>
            )}
          </div>

          <div className="flex-1 space-y-3">
            <p className="text-sm leading-relaxed text-field-muted-foreground">
              {project.visibility === "confidential"
                ? dict.projects.confidentialCard
                : project.description}
            </p>
            {featured && featuredResult && (
              <ProjectSummary
                role={project.role}
                result={featuredResult}
                labels={dict.projects}
              />
            )}
          </div>

          <TechBadges tags={project.tags.slice(0, 6)} />

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border/40 pt-3">
            {project.visibility !== "confidential" && (
              <CoverLink
                href={
                  project.caseStudy && !featuredResult
                    ? `${detailHref}#project-case-study`
                    : detailHref
                }
                aria-label={`${
                  project.caseStudy
                    ? dict.projects.caseStudy.read
                    : dict.projects.viewDetails
                }: ${project.title}`}
                className="btn-fx btn-fx-primary inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-primary-fill px-3 text-xs font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                {project.caseStudy
                  ? dict.projects.caseStudy.read
                  : dict.projects.viewDetails}
                <span aria-hidden data-card-arrow>
                  →
                </span>
              </CoverLink>
            )}

            {primary ? (
              <a
                href={primary.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-field-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                aria-label={`${getLinkLabel(primary.kind, dict)}: ${project.title}`}
              >
                <span aria-hidden="true" className="shrink-0">
                  <ProjectLinkIcon
                    kind={primary.kind}
                    className="h-3.5 w-3.5"
                  />
                </span>
                {getLinkLabel(primary.kind, dict)}
              </a>
            ) : project.visibility === "confidential" ? (
              <span className="ml-auto font-mono text-[10px] text-status-warning">
                {dict.projects.confidentialProject}
              </span>
            ) : (
              <span className="ml-auto font-mono text-[10px] text-muted-foreground">
                {dict.projects.noDemo}
              </span>
            )}
          </div>
        </div>
      </article>
    </ProjectCardSurface>
  );
}
