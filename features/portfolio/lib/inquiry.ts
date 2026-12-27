import type { Locale } from "@/shared/i18n";

export const offerings = [
  { id: "web", slug: "apsara-talent", example: "Apsara Talent" },
  { id: "mobile", slug: "apsara-wallet", example: "Apsara Wallet" },
  { id: "ai", slug: "apsara-assistant", example: "Apsara Assistant" },
  { id: "desktop", slug: "bondex-notch", example: "Bondex Notch" },
] as const;
export type Service = (typeof offerings)[number]["id"];
export type Inquiry = { service?: Service; brief?: string };

export function inquiryHref(lang: Locale, service?: Service) {
  return "/" + lang + (service ? "?service=" + service : "") + "#contact";
}
