import "server-only";
import { guideCue } from "../domain/guide";

import { getLabDefinitions } from "@/features/labs/domain/catalog";
import { getAllPosts } from "@/features/blog/server";
import { getDictionary, type Locale } from "@/shared/i18n";
import { getProjects } from "@/features/portfolio/data/localized-content";
import {
  CHAT_SECTIONS,
  paths,
  expressions,
  type ChatCard,
  type ChatCardKind,
  type ChatSection,
  type ChatStreamEvent,
} from "@/features/chatbot/domain/types";

/**
 * Byte can suggest an expression and a tour. Section links and cards are
 * resolved here from approved IDs and public portfolio data.
 */

const MAX_CARDS = 3;

const SECTION_LABELS: Record<Locale, Record<ChatSection, string>> = {
  en: {
    about: "About",
    "current-focus": "Current focus",
    skills: "Skills",
    experience: "Experience",
    education: "Education",
    services: "Services",
    process: "How we’ll work together",
    recognition: "Recognition",
    projects: "Projects",
    writing: "Labs & writing",
    media: "Videos",
    showreel: "Showreel",
    recommendations: "Professional references",
    contact: "Contact",
  },
  km: {
    about: "អំពីខ្ញុំ",
    "current-focus": "អ្វីដែលកំពុងធ្វើ",
    skills: "ជំនាញ",
    experience: "បទពិសោធន៍",
    education: "ការសិក្សា",
    services: "សេវាកម្ម",
    process: "របៀបធ្វើការ",
    recognition: "ការទទួលស្គាល់",
    projects: "គម្រោង",
    writing: "ពិសោធន៍ និងអត្ថបទ",
    media: "វីដេអូ",
    showreel: "វីដេអូណែនាំ",
    recommendations: "អនុសាសន៍",
    contact: "ទំនាក់ទំនង",
  },
};

const presentation = {
  reply: {
    type: "string",
    description: "Short, grounded answer in the visitor’s language. No links.",
  },
  mood: { type: "string", enum: expressions },
  tour: {
    type: "string",
    enum: paths,
    description: "Optional relevant next step. Omit if unsure.",
  },
} as const;

export const CHAT_TOOLS = [
  {
    type: "function",
    function: {
      name: "guide",
      description:
        "Answer with an expression and optionally suggest a guided tour.",
      parameters: {
        type: "object",
        properties: presentation,
        required: ["reply", "mood"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "show_work",
      description:
        "Show the visitor up to 3 of Bondeth's projects, blog posts, or interactive labs as clickable cards in the chat. Use it whenever an example, a project, an article, or a demo would answer the question better than a description.",
      parameters: {
        type: "object",
        properties: {
          ...presentation,
          items: {
            type: "array",
            maxItems: MAX_CARDS,
            items: {
              type: "object",
              properties: {
                type: { type: "string", enum: ["project", "post", "lab"] },
                slug: {
                  type: "string",
                  description: "Exact slug from the site catalog.",
                },
              },
              required: ["type", "slug"],
            },
          },
        },
        required: ["items", "reply", "mood"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "open_section",
      description:
        "Take the visitor to a section of the portfolio homepage, e.g. contact when they want to reach Bondeth, services when they ask what he offers.",
      parameters: {
        type: "object",
        properties: {
          ...presentation,
          section: { type: "string", enum: [...CHAT_SECTIONS] },
        },
        required: ["section", "reply", "mood"],
      },
    },
  },
] as const;

interface Catalog {
  project: Map<string, ChatCard>;
  post: Map<string, ChatCard>;
  lab: Map<string, ChatCard>;
}

export async function buildChatCatalog(lang: Locale): Promise<Catalog> {
  const dict = getDictionary(lang);
  const projects = getProjects(lang)
    // Confidential work has no detail page to link to.
    .filter((project) => project.visibility !== "confidential")
    .map((project): [string, ChatCard] => [
      project.slug,
      {
        kind: "project",
        title: project.title,
        description: project.description,
        href: `/${lang}/projects/${project.slug}`,
        meta: [project.year, project.category].filter(Boolean).join(" · "),
      },
    ]);

  const posts = (await getAllPosts(lang)).map((post): [string, ChatCard] => [
    post.slug,
    {
      kind: "post",
      title: post.title,
      description: post.excerpt ?? "",
      href: `/${lang}/blog/${post.slug}`,
      meta: `${post.readingTime} ${dict.blog.minRead}`,
    },
  ]);

  const labs = Object.values(getLabDefinitions(dict.labs)).map(
    (lab): [string, ChatCard] => {
      const slug = lab.path.replace("/labs/", "");
      return [
        slug,
        {
          kind: "lab",
          title: lab.title,
          description: lab.description,
          href: `/${lang}${lab.path}`,
        },
      ];
    },
  );

  return {
    project: new Map(projects),
    post: new Map(posts),
    lab: new Map(labs),
  };
}

/** The catalog as the model sees it: slugs and titles, nothing else. */
export function describeCatalogForPrompt(catalog: Catalog) {
  const list = (kind: ChatCardKind) =>
    [...catalog[kind]]
      .map(([slug, card]) => `- ${slug}: ${card.title}`)
      .join("\n");

  return `Use one tool at most. Include the complete answer in reply (1–3 sentences). Choose wave to welcome, think for a tradeoff, happy for a useful discovery, wink for a tip, surprised for a milestone, idle for a neutral answer. Consider the conversation, prioritizing the latest question. Suggest tour hiring for recruiters, product for building or pricing, ai for experiments, only if relevant. Never infer sensitive traits. A tour is optional and starts only on click. When recommending a tour, name its actual first stop. Hiring starts at Experience, product at Services, and AI at Current Focus (before the demos in Writing).
- show_work: choose 1–3 exact slugs below and explain why they fit. Cards provide links.
- open_section: only when asked to navigate. For a brief, point to Plan a project. Never claim a request was sent.
- guide: when a visitor would benefit from a tour or a conversational reaction. Otherwise answer directly in text.

Projects:
${list("project")}

Blog posts:
${list("post")}

Labs:
${list("lab")}`;
}

export interface ToolOutcome {
  /** What the model reads back as the tool result. */
  result: string;
  /** What the visitor sees, if anything. */
  event?: ChatStreamEvent;
  answer?: { reply: string; cue: ReturnType<typeof guideCue> };
}

function parseArguments(raw: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(raw || "{}");
    return typeof value === "object" && value !== null
      ? (value as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export function executeChatTool(
  name: string,
  rawArguments: string,
  catalog: Catalog,
  lang: Locale,
): ToolOutcome {
  const args = parseArguments(rawArguments);
  if (!args) return { result: "Invalid arguments. Answer without this tool." };

  const reply = typeof args.reply === "string" ? args.reply.trim() : "";
  const answer = reply ? { reply, cue: guideCue(args) } : undefined;
  if (name === "guide") return { answer, result: "Answer in prose." };

  if (name === "show_work") {
    const requested = Array.isArray(args.items)
      ? args.items.slice(0, MAX_CARDS)
      : [];
    const cards: ChatCard[] = [];
    const missing: string[] = [];

    for (const item of requested) {
      if (typeof item !== "object" || item === null) continue;
      const { type, slug } = item as { type?: unknown; slug?: unknown };
      if (typeof slug !== "string") continue;

      const card =
        type === "project" || type === "post" || type === "lab"
          ? catalog[type].get(slug)
          : undefined;
      if (card && !cards.includes(card)) cards.push(card);
      else if (!card) missing.push(slug);
    }

    if (cards.length === 0) {
      return {
        result: `Nothing was shown: ${missing.join(", ") || "no items"} not found. Answer in prose and do not mention cards.`,
      };
    }

    const shown = cards
      .map((card) => `${card.title} (${card.kind})`)
      .join("; ");
    return {
      result: `Shown to the visitor as cards: ${shown}.${missing.length ? ` Not found: ${missing.join(", ")}.` : ""} Now write a short intro to them.`,
      answer,
      event: { type: "cards", cards },
    };
  }

  if (name === "open_section") {
    const section = CHAT_SECTIONS.find((value) => value === args.section);
    if (!section)
      return { result: "Unknown section. Answer without this tool." };

    const label = SECTION_LABELS[lang][section];
    return {
      result: `The visitor was given a link to the "${label}" section of the homepage. Briefly say what they will find there.`,
      answer,
      event: { type: "section", section, label, href: `/${lang}#${section}` },
    };
  }

  return { result: `Unknown tool "${name}". Answer without tools.` };
}
