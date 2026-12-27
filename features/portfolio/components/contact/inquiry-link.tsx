"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale } from "@/shared/i18n";
import { scrollToSection } from "@/shared/components/motion/smooth-scroll";
import { inquiryHref, type Inquiry, type Service } from "../../lib/inquiry";

// Keep editable briefs in this tab's memory, never in URLs or analytics.
let pending: Inquiry | undefined;
export function takeInquiry() {
  const next = pending;
  pending = undefined;
  return next;
}
export function prepareInquiry(inquiry: Inquiry) {
  pending = inquiry;
  window.dispatchEvent(new Event("bondeth:inquiry"));
}

export function InquiryLink({
  lang,
  service,
  brief,
  children,
  className,
}: {
  lang: Locale;
  service?: Service;
  brief?: string;
  children: ReactNode;
  className: string;
}) {
  return (
    <Link
      className={className}
      href={inquiryHref(lang, service)}
      prefetch={false}
      onNavigate={(event) => {
        prepareInquiry({ service, brief });
        if (scrollToSection("contact")) event.preventDefault();
      }}
    >
      {children}
    </Link>
  );
}
