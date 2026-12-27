/**
 * The wire format between /api/chat and the Byte chat panel.
 *
 * The route streams newline-delimited JSON: one event per line, so the client
 * can render text as it arrives and drop in cards or a section jump the moment
 * the model calls a tool. Errors raised before the stream opens (rate limit,
 * bad input, upstream refusal) still come back as a plain JSON `{ error }`
 * with a non-2xx status.
 */

export const CHAT_SECTIONS = [
  "about",
  "current-focus",
  "skills",
  "experience",
  "education",
  "services",
  "process",
  "recognition",
  "projects",
  "writing",
  "media",
  "recommendations",
  "contact",
] as const;

export type ChatSection = (typeof CHAT_SECTIONS)[number];

export type ChatCardKind = "project" | "post" | "lab";

export interface ChatCard {
  kind: ChatCardKind;
  title: string;
  description: string;
  /** Locale-prefixed, app-internal path. */
  href: string;
  /** Short mono footnote: year and platform, format and reading time. */
  meta?: string;
}

export interface ChatSectionJump {
  section: ChatSection;
  label: string;
  /** Locale-prefixed homepage anchor, e.g. "/en#projects". */
  href: string;
}

type ChatTourPath = "hiring" | "product" | "ai";

export interface ChatTourStep {
  title: string;
  content: string;
  cards?: ChatCard[];
  section: ChatSectionJump;
}

export interface ChatTour {
  id: ChatTourPath;
  label: string;
  description: string;
  steps: ChatTourStep[];
}

export type ChatStreamEvent =
  | { type: "text"; delta: string }
  | { type: "cards"; cards: ChatCard[] }
  | ({ type: "section" } & ChatSectionJump)
  | { type: "error"; message: string }
  | { type: "done" };
