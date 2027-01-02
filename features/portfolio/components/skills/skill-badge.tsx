import Link from "next/link";
import Image from "next/image";
import type { Skill } from "@/features/portfolio/domain";
import {
  hasSkillIcon,
  skillIconId,
} from "@/features/portfolio/components/skills/skill-icon-id";

// Multicolor artwork from Gil Barbara’s SVG Logos (CC0), @iconify-json/logos 1.2.21.
// https://github.com/gilbarbara/logos
const artwork: Record<string, string> = {
  SiPython: "python",
  SiVite: "vitejs",
  SiGo: "go",
  FaJava: "java",
  SiKubernetes: "kubernetes",
  SiFirebase: "firebase-icon",
  SiDart: "dart",
  SiLinux: "linux-tux",
  SiGooglecloud: "google-cloud",
  SiGooglegemini: "google-gemini-icon",
  SiHuggingface: "hugging-face-icon",
  SiFlutter: "flutter-icon",
  SiNodedotjs: "nodejs-icon",
  SiSwift: "swift",
  SiKotlin: "kotlin-icon",
  SiCloudflare: "cloudflare-icon",
  SiPostgresql: "postgresql",
  SiRedis: "redis",
  SiGit: "git-icon",
  SiGithubactions: "github-actions",
  SiMongodb: "mongodb-icon",
  SiNetlify: "netlify-icon",
  SiVuedotjs: "vue",
};

export function SkillBadge({
  skill,
  href,
  duplicate,
}: {
  skill: Skill;
  href?: string;
  duplicate?: boolean;
}) {
  const logo = artwork[skill.icon];
  return (
    <li
      className="skill-badge"
      style={
        {
          "--brand-light": skill.colorLight ?? skill.color,
          "--brand-dark": skill.color,
        } as React.CSSProperties
      }
    >
      {logo ? (
        <Image
          src={`/technology/${logo}.svg`}
          width={24}
          height={24}
          unoptimized
          alt=""
          className="skill-badge-icon object-contain"
        />
      ) : (
        hasSkillIcon(skill.icon) && (
          <svg className="skill-badge-icon" aria-hidden focusable="false">
            <use href={`#${skillIconId(skill.icon)}`} />
          </svg>
        )
      )}
      {href ? (
        <Link
          prefetch={false}
          draggable={false}
          href={href}
          tabIndex={duplicate ? -1 : undefined}
          className="skill-badge-name underline decoration-primary/40 underline-offset-4 after:absolute after:inset-0 hover:text-primary"
        >
          {skill.name}
        </Link>
      ) : (
        <span className="skill-badge-name">{skill.name}</span>
      )}
    </li>
  );
}
