import type { Metadata } from "next";
import { recognitions, siteConfig } from "@/features/portfolio/data/portfolio";
import { offerings, inquiryHref } from "@/features/portfolio/lib/inquiry";
import { type Locale, getDictionary } from "@/shared/i18n";
import { getSiteConfig } from "@/features/portfolio/data/localized-content";

function landingInfo(lang: Locale) {
  const localized = getSiteConfig(lang);
  const title = `Rithy Bondeth — ${localized.title}`;
  const description =
    lang === "km"
      ? localized.tagline
      : "Explore Rithy Bondeth’s full-stack and AI work in Phnom Penh, Cambodia, from bilingual hiring platforms to native macOS apps and interactive 3D experiences.";
  const url = `${siteConfig.url}/${lang}`;
  return { localized, title, description, url };
}

export function landingMetadata(lang: Locale): Metadata {
  const { title, description, url } = landingInfo(lang);
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      languages: { en: "/en", km: "/km", "x-default": "/en" },
      types: { "application/rss+xml": "/feed.xml" },
    },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: siteConfig.name,
      locale: lang === "km" ? "km_KH" : "en_US",
      alternateLocale: lang === "km" ? "en_US" : "km_KH",
    },
    twitter: { card: "summary_large_image", title, description },
    robots: { index: true, follow: true, "max-image-preview": "large" },
  };
}

export function landingStructuredData(lang: Locale) {
  const { localized, title, description, url } = landingInfo(lang);
  const personId = siteConfig.url + "/#person";
  const { services } = getDictionary(lang);
  const person = {
    "@id": personId,
    image: siteConfig.url + "/bondeth.webp",
    description,
    "@type": "Person",
    name: "Rithy Bondeth",
    alternateName: localized.name,
    jobTitle: localized.title,
    url,
    email: `mailto:${siteConfig.email}`,
    sameAs: [
      siteConfig.github,
      siteConfig.linkedin,
      siteConfig.facebook,
      siteConfig.instagram,
      siteConfig.youtube,
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Phnom Penh",
      addressCountry: "KH",
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: services.heading,
      itemListElement: offerings.map(({ id }, index) => ({
        "@type": "Offer",
        url: siteConfig.url + inquiryHref(lang, id),
        itemOffered: {
          "@type": "Service",
          name: services.items[index].title,
          description: services.items[index].body,
        },
      })),
    },
    award: recognitions.map(
      (item) => `${item.title}, ${item.issuer} (${item.date.slice(0, 4)})`,
    ),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      person,
      {
        "@type": "ProfilePage",
        "@id": url + "#profile",
        url,
        name: title,
        description,
        inLanguage: lang,
        mainEntity: { "@id": personId },
      },
    ],
  };
}
