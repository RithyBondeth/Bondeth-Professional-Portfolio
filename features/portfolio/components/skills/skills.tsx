import { projects, skillGroups } from "@/features/portfolio/data/portfolio";
import { getDictionary, type Locale } from "@/shared/i18n";
import { Plus } from "lucide-react";
import {
  MarqueeRegion,
  MarqueeTrack,
} from "@/shared/components/motion/marquee-track";
import "./skills.css";
import { SectionHeading } from "@/features/portfolio/components/section-heading";
import { SkillBadge } from "@/features/portfolio/components/skills/skill-badge";

export default function LandingSkills({ lang }: { lang: Locale }) {
  const dict = getDictionary(lang);
  const skills = skillGroups.flatMap((group) => group.skills);
  const tags = new Set(projects.flatMap((project) => project.tags));
  const count = Math.ceil(skills.length / 3);

  return (
    <section
      id="skills"
      className="relative isolate overflow-clip px-6 py-10 lg:py-16"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          section="skills"
          className="text-3xl font-bold sm:text-4xl lg:text-5xl"
        >
          {dict.skills.heading}
        </SectionHeading>
        <div className="technology-frame">
          <Plus
            aria-hidden
            strokeWidth={1}
            className="absolute -top-3 -right-3 hidden md:block"
          />
          <Plus
            aria-hidden
            strokeWidth={1}
            className="absolute -bottom-3 -left-3 hidden md:block"
          />
          <MarqueeRegion draggable>
            {[0, 1, 2].map((row) => {
              const logos = (duplicate: boolean) =>
                skills
                  .slice(row * count, (row + 1) * count)
                  .map((skill) => (
                    <SkillBadge
                      key={skill.name}
                      skill={skill}
                      duplicate={duplicate}
                      href={
                        tags.has(skill.name)
                          ? `/${lang}/projects?skill=${encodeURIComponent(skill.name)}`
                          : undefined
                      }
                    />
                  ));
              return (
                <MarqueeTrack
                  key={row}
                  direction={row === 1 ? "rtl" : "ltr"}
                  duration={60}
                  gap={0}
                  className="technology-row"
                >
                  <ul>{logos(false)}</ul>
                  <ul aria-hidden="true">{logos(true)}</ul>
                </MarqueeTrack>
              );
            })}
          </MarqueeRegion>
        </div>
      </div>
    </section>
  );
}
