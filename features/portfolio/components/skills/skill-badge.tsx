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

export function SkillBadge({ skill }: { skill: Skill }) {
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
      <span className="skill-badge-name">{skill.name}</span>
    </li>
  );
}
