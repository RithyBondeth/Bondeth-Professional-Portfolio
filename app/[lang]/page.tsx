import LandingProcess from "@/features/portfolio/components/process/process";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LandingHero from "@/features/portfolio/components/hero/hero";
import LandingShowreel from "@/features/portfolio/components/showreel/showreel";
import LandingAbout from "@/features/portfolio/components/about/about";
import LandingSkills from "@/features/portfolio/components/skills/skills";
import LandingExperience from "@/features/portfolio/components/experience/experience";
import LandingEducation from "@/features/portfolio/components/education/education";
import LandingRecognition from "@/features/portfolio/components/recognition/recognition";
import LandingServices from "@/features/portfolio/components/services/services";
import LandingProjects from "@/features/portfolio/components/projects/projects";
import LandingGithub from "@/features/portfolio/components/github/github";
import LandingWriting from "@/features/portfolio/components/writing/writing";
import LandingMedia from "@/features/portfolio/components/media/media";
import LandingRecommendations from "@/features/portfolio/components/recommendations/recommendations";
import LandingContact from "@/features/portfolio/components/contact/contact";
import { hasLocale } from "@/shared/i18n";
import {
  landingMetadata,
  landingStructuredData,
} from "@/features/portfolio/lib/landing-seo";

interface HomePageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({
  params,
}: HomePageProps): Promise<Metadata> {
  const { lang } = await params;

  if (!hasLocale(lang)) notFound();
  return landingMetadata(lang);
}

export default async function IndexPage({ params }: HomePageProps) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    // data-scroll-story: every reveal on this page also animates out as it
    // leaves the viewport (see the scroll-driven reveals in globals.css).
    <main id="main-content" tabIndex={-1} data-scroll-story>
      {/* Structured Data (JSON-LD) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(landingStructuredData(lang)).replace(
            /</g,
            "\\u003c",
          ),
        }}
      />

      <LandingHero lang={lang} />
      <LandingProjects lang={lang} />
      <LandingShowreel lang={lang} />
      <LandingServices lang={lang} />
      <LandingProcess lang={lang} />
      <LandingAbout lang={lang} />
      <LandingExperience lang={lang} />
      <LandingEducation lang={lang} />
      <LandingRecognition lang={lang} />
      <LandingRecommendations lang={lang} />
      <LandingSkills lang={lang} />
      <LandingWriting lang={lang} />
      <LandingGithub lang={lang} />
      <LandingMedia lang={lang} />
      <LandingContact lang={lang} />
    </main>
  );
}
