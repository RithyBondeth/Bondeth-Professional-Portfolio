"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { SectionHeading } from "@/features/portfolio/components/section-heading";
import Link from "next/link";
import { ArrowUpRight, Pause, Play, X } from "lucide-react";
import poster from "@/public/thumbnails/bondeth-studio.webp";
import { useReducedMotion } from "@/shared/hooks/use-reduced-motion";
import type { Locale } from "@/shared/i18n";

const caseStudies = [
  { slug: "bondex-notch", name: "Bondex Notch" },
  { slug: "bondex-buddy", name: "Bondex Buddy" },
  { slug: "bondeth-ai", name: "Bondeth AI" },
  { slug: "apsara-wallet", name: "Apsara Wallet" },
  { slug: "apsara-assistant", name: "Apsara Assistant" },
];

export default function LandingShowreel({ lang }: { lang: Locale }) {
  const khmer = lang === "km";
  const reducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const teaserRef = useRef<HTMLVideoElement>(null);
  const filmRef = useRef<HTMLVideoElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [previewPaused, setPreviewPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [filmOpen, setFilmOpen] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting && entry.intersectionRatio >= 0.25);
      },
      { threshold: 0.25 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // The preview is decorative. Keep it muted and pause it when the page or film
  // is out of view. Reduced-motion visitors continue to see the poster.
  const previewEnabled = !reducedMotion && visible;
  useEffect(() => {
    const teaser = teaserRef.current;
    if (!teaser) return;
    const syncPlayback = () => {
      if (document.hidden || filmOpen || previewPaused) {
        teaser.pause();
      } else {
        void teaser.play().catch(() => {
          // A blocked autoplay still leaves the poster and play button usable.
        });
      }
    };
    syncPlayback();
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      document.removeEventListener("visibilitychange", syncPlayback);
      teaser.pause();
    };
  }, [previewEnabled, filmOpen, previewPaused]);

  const openFilm = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    teaserRef.current?.pause();
    dialog.showModal();
    setFilmOpen(true);
    void filmRef.current?.play().catch(() => {
      // Native video controls remain available if playback needs another tap.
    });
  };

  const closeFilm = () => dialogRef.current?.close();

  return (
    <section
      id="showreel"
      aria-labelledby="showreel-heading"
      className="relative px-6 py-10 lg:py-16"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-7 lg:grid-cols-[.74fr_1.26fr] lg:gap-12">
          <div>
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-primary">
              {khmer
                ? "ស្ទូឌីយោ Bondeth · ១ នាទី ២៨ វិនាទី"
                : "Bondeth studio · 01:28"}
            </p>
            <SectionHeading
              section="showreel"
              id="showreel-heading"
              className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl"
            >
              {khmer ? "ដំណើររបស់ខ្ញុំ" : "My story in motion."}
            </SectionHeading>
            <p className="mt-4 max-w-md text-base leading-7 text-field-muted-foreground">
              {khmer
                ? "ខ្ញុំ ហែម ឫទ្ធីបណ្ឌិត ជាអ្នកអភិវឌ្ឍកម្មវិធីនៅភ្នំពេញ។ នេះជាដំណើររបស់ខ្ញុំ ពីការបង្កើតហាងអនឡាញជាមួយក្រុមឯករាជ្យ រហូតដល់ការបង្កើតអេក្រង់អន្តរកម្មសម្រាប់ស្តង់កម្ពុជា។"
                : "I’m Rithy Bondeth, a developer in Phnom Penh. Here’s how I went from building online shops with a freelance team to creating the interactive display for the Cambodia Pavilion."}
            </p>
            <a
              href="#contact"
              className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline"
            >
              {khmer ? "ពិភាក្សាអំពីគម្រោងរបស់អ្នក" : "Discuss your project"}
              <ArrowUpRight size={17} aria-hidden />
            </a>
          </div>
          <div
            ref={stageRef}
            className="group relative aspect-video overflow-hidden rounded-xl border border-border/70 bg-card shadow-[0_24px_80px_rgb(0_0_0/.13)] sm:rounded-2xl"
          >
            <Image
              src={poster}
              alt=""
              fill
              sizes="(min-width: 1024px) 700px, 100vw"
              className="object-cover"
            />
            {previewEnabled && (
              <video
                ref={teaserRef}
                muted
                loop
                playsInline
                preload="none"
                poster={poster.src}
                src="/videos/bondeth-studio-preview.mp4"
                aria-hidden="true"
                className="absolute inset-0 size-full object-cover"
              />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/45 via-transparent to-black/10"
            />
            <button
              type="button"
              onClick={openFilm}
              aria-label={
                khmer
                  ? "ចាក់វីដេអូណែនាំ ១ នាទី ២៨ វិនាទី"
                  : "Play the 1-minute 28-second showreel"
              }
              className="absolute inset-0 flex items-end justify-start p-3 sm:p-5 focus-visible:outline-4 focus-visible:outline-offset-[-4px] focus-visible:outline-primary"
            >
              <span className="flex items-center gap-2 rounded-full border border-white/35 bg-black/75 p-1.5 text-sm font-semibold text-white shadow-lg transition motion-safe:group-hover:scale-105 sm:pr-5">
                <span className="flex size-8 items-center justify-center rounded-full bg-primary-fill text-primary-foreground sm:size-10">
                  <Play size={17} fill="currentColor" aria-hidden="true" />
                </span>
                <span className="hidden sm:inline">
                  {khmer ? "ទស្សនាវីដេអូ" : "Watch the film"}
                </span>
              </span>
            </button>
            {previewEnabled && (
              <button
                type="button"
                className="absolute bottom-3 right-3 grid size-11 place-items-center rounded-full border border-white/35 bg-black/70 text-white hover:bg-black sm:bottom-5 sm:right-5"
                onClick={() => setPreviewPaused((value) => !value)}
                aria-label={
                  previewPaused
                    ? khmer
                      ? "បន្តវីដេអូខ្លី"
                      : "Resume preview"
                    : khmer
                      ? "ផ្អាកវីដេអូខ្លី"
                      : "Pause preview"
                }
              >
                {previewPaused ? (
                  <Play size={17} aria-hidden />
                ) : (
                  <Pause size={17} aria-hidden />
                )}
              </button>
            )}
          </div>
        </div>
        <nav
          aria-label={
            khmer ? "គម្រោងក្នុងវីដេអូ" : "Projects featured in the video"
          }
          className="mt-6 flex flex-wrap gap-x-5 gap-y-1 border-t border-border/60 pt-3"
        >
          {caseStudies.map(({ slug, name }) => (
            <Link
              key={slug}
              href={`/${lang}/projects/${slug}`}
              className="inline-flex min-h-10 items-center gap-1.5 text-xs font-medium text-foreground hover:text-primary hover:underline"
            >
              {name}
              <ArrowUpRight aria-hidden size={13} />
            </Link>
          ))}
        </nav>
        <details className="mt-2 max-w-4xl text-xs leading-6 text-muted-foreground">
          <summary className="w-fit cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
            {khmer ? "អានសេចក្ដីសង្ខេបវីដេអូ" : "Read the video summary"}
          </summary>
          <p className="mt-2">
            {khmer
              ? "ខ្ញុំរៀបរាប់ពីការហាត់ការ ការងារឯករាជ្យ និងតួនាទីវិស្វករសូហ្វវែរនៅ DEBC។ រូបភាពបង្ហាញពីស្តង់កម្ពុជានៅ FrancoTech និងពិធីទទួលបណ្ណសរសើរ។ ប្លុក 3D ផ្គុំគ្នាជារ៉ូបូត ហើយប្ដូរទៅជាអក្សរ B។ Bondex Notch បង្ហាញស្ថានភាពប្រព័ន្ធ Mac។ Bondex Buddy ជាមិត្តភក្តិលើផ្ទៃអេក្រង់ដែលជួយកំណត់ម៉ោងផ្តោតអារម្មណ៍ និងរំលឹកកិច្ចការ។ ខ្ញុំកំពុងបង្កើត Bondeth AI ដើម្បីបម្លែងសំឡេងទៅជាអត្ថបទ និងអត្ថបទទៅជាសំឡេងជាភាសាខ្មែរ និងអង់គ្លេស។ Apsara Wallet តាមដានការចំណាយជារៀល និងដុល្លារ។ Apsara Assistant បង្ហាញការជជែកជាភាសាខ្មែរ និងការបញ្ជាក់ការបញ្ជាទិញ។ ស្រទាប់បីបង្ហាញពីការភ្ជាប់កម្មវិធី API និងទិន្នន័យ។ វីដេអូបញ្ចប់ដោយអាសយដ្ឋាន bondeth.dev និងមានតន្ត្រីដោយគ្មានសំឡេងនិយាយ។"
              : "I introduce myself and trace my path from a web internship and freelance projects to software engineering at DEBC. Photos show the Cambodia Pavilion at FrancoTech and the certificate I received for helping workers register online. My tools orbit a pixel robot before a swarm of blocks forms the letter B. I check my Mac’s system activity in Bondex Notch and finish a task with Bondex Buddy. I’m building Bondeth AI for Khmer and English speech. Apsara Wallet tracks spending in two currencies, and Apsara Assistant turns Khmer chats into verified orders. I close with an invitation to work with me at bondeth.dev. Music accompanies the on-screen text."}
          </p>
        </details>
      </div>

      <dialog
        ref={dialogRef}
        aria-label={khmer ? "វីដេអូណែនាំរបស់ Bondeth" : "Bondeth studio film"}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeFilm();
        }}
        onClose={() => {
          filmRef.current?.pause();
          if (filmRef.current) filmRef.current.currentTime = 0;
          setFilmOpen(false);
        }}
        className="fixed inset-0 m-auto w-[min(96vw,1200px)] max-w-none overflow-visible rounded-xl border border-white/15 bg-black p-0 text-white shadow-[0_30px_100px_rgb(0_0_0/.5)] backdrop:bg-black/85 sm:rounded-2xl"
      >
        <button
          type="button"
          onClick={closeFilm}
          aria-label={khmer ? "បិទវីដេអូ" : "Close video"}
          className="absolute top-3 right-3 z-10 flex size-10 items-center justify-center rounded-full border border-white/30 bg-black/70 text-white hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:top-4 sm:right-4"
        >
          <X size={20} aria-hidden="true" />
        </button>
        <video
          ref={filmRef}
          controls
          playsInline
          preload="none"
          width={1920}
          height={1080}
          poster={poster.src}
          aria-label={
            khmer
              ? "វីដេអូស្នាដៃរបស់ស្ទូឌីយោ Bondeth"
              : "Bondeth studio showreel"
          }
          aria-describedby="showreel-summary"
          className="aspect-video w-full rounded-xl bg-black sm:rounded-2xl"
        >
          <source src="/videos/bondeth-studio.mp4" type="video/mp4" />
          <track
            kind="subtitles"
            src="/videos/bondeth-studio.en.vtt"
            srcLang="en"
            label="English"
          />
          <track
            kind="subtitles"
            src="/videos/bondeth-studio.km.vtt"
            srcLang="km"
            label="ខ្មែរ"
            default={khmer}
          />
          <a href="/videos/bondeth-studio.mp4">
            {khmer ? "ទាញយកវីដេអូ" : "Download the showreel"}
          </a>
        </video>
        <span id="showreel-summary" className="sr-only">
          {khmer
            ? "ដំណើរអាជីព និងស្នាដៃបង្កើតកម្មវិធីរបស់ ហែម ឫទ្ធីបណ្ឌិត នៅភ្នំពេញ។"
            : "Rithy Bondeth’s career, public projects and software work in Phnom Penh."}
        </span>
      </dialog>
    </section>
  );
}
