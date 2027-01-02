"use client";

import {
  isMotionReduced,
  subscribeToMotionPreference,
} from "@/shared/lib/motion-preference";
import { MOTION } from "@/shared/lib/motion-timing";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Box, FileText, Languages, Monitor } from "lucide-react";
import { NAV_ICON_BUTTON } from "@/shared/lib/utils";
import { trackCvDownload } from "@/features/portfolio/lib/track-cv-download";
import { scrollToSection } from "@/shared/components/motion/smooth-scroll";
import {
  navLinks,
  exploreNavLinks,
  topNavLinks,
  siteConfig,
} from "@/features/portfolio/data/portfolio";
import { MenuIcon, CloseIcon } from "@/shared/components/icons/icons";
import { Logo } from "@/shared/components/icons/logo";
import { RobotArt } from "@/shared/components/mascot/robot-art";
import ThemeToggle from "@/shared/components/theme/theme-toggle";
import { OPEN_COMMAND_PALETTE } from "@/shared/lib/command-palette-events";
import { OPEN_CHATBOT } from "@/shared/lib/chatbot-events";
import {
  locales,
  localizeHref,
  getDictionary,
  type Locale,
  type Dictionary,
} from "@/shared/i18n";

function navKeyFromHref(href: string): keyof Dictionary["nav"] {
  return href.replace("/#", "").replace("/", "") as keyof Dictionary["nav"];
}

// Section ids grouped under the desktop "Explore" dropdown — used to decide
// whether the trigger button (rather than one of the now-hidden links)
// should pick up the active-link underline.
const EXPLORE_IDS: string[] = exploreNavLinks.map(({ href }) =>
  navKeyFromHref(href),
);

function openCommandPalette() {
  window.dispatchEvent(new CustomEvent(OPEN_COMMAND_PALETTE));
}

/** Persists the chosen locale so the middleware can honour it on the next visit. */
function persistLocaleCookie(target: Locale) {
  document.cookie = `NEXT_LOCALE=${target};path=/;max-age=31536000`;
}

/* These take the full SVG props like every icon in components/utils/icons, NOT
   just `className`. They used to take only `className`, which silently dropped
   the `data-btn-glyph` marker at the call site — so `.btn-fx`'s hover glyph
   animation never ran on the search or theme buttons, while it did on every
   icon that came from the shared module. */
function SearchIcon({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
      {...props}
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function ChevronDownIcon({
  className,
  ...props
}: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
      {...props}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function LanguageSwitcher(props: { lang: Locale; label: string }) {
  const { lang, label } = props;

  const pathname = usePathname();

  // With two locales this is a straight toggle; the modulo keeps it honest if a
  // third is ever added — it would then cycle rather than silently stick.
  const next = locales[(locales.indexOf(lang) + 1) % locales.length];

  function switchedPath(target: Locale): string {
    const rest = pathname.replace(/^\/(en|km)(?=\/|$)/, "");
    return `/${target}${rest}`;
  }

  function handleSwitch(target: Locale) {
    persistLocaleCookie(target);
  }

  // A <Link>, not a <button>: this navigates, so it has to keep its href for
  // middle-click, "open in new tab", and crawlers following the alternate
  // locale. It only *looks* like the theme toggle — see NAV_ICON_BUTTON.
  return (
    <Link
      href={switchedPath(next)}
      prefetch={false}
      onClick={() => handleSwitch(next)}
      aria-label={label}
      title={label}
      className={NAV_ICON_BUTTON}
    >
      <Languages data-btn-glyph className="w-3.5 h-3.5" />
    </Link>
  );
}

export default function Navbar(props: { lang: Locale }) {
  const { lang } = props;
  const dict = getDictionary(lang);

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [navHidden, setNavHidden] = useState(false);

  const pathname = usePathname();
  const linksRef = useRef<HTMLUListElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const exploreRef = useRef<HTMLLIElement>(null);
  const menuOpenRef = useRef(false);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const hiddenRef = useRef(false);
  const onHome = pathname === `/${lang}`;
  const isExploreActive = EXPLORE_IDS.includes(activeSection);

  // On the homepage, animate section links with the native helper and update
  // the URL without triggering a route render. From another route, let Link
  // navigate normally; the destination resolves its hash after mounting.
  function handleNavClick(e: React.MouseEvent, href: string) {
    if (!href.startsWith("/#") || !onHome) return;
    e.preventDefault();
    scrollToSection(href.replace("/#", ""));
    history.replaceState(null, "", `/${lang}${href.slice(1)}`);
    setMenuOpen(false);
  }

  // Close the "Explore" dropdown on an outside click or Escape.
  useEffect(() => {
    if (!exploreOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        exploreRef.current &&
        !exploreRef.current.contains(e.target as Node)
      ) {
        setExploreOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExploreOpen(false);
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [exploreOpen]);

  useEffect(() => {
    menuOpenRef.current = menuOpen || exploreOpen;
    // Opening the menu must always bring the bar back.
    if (menuOpenRef.current && hiddenRef.current) {
      hiddenRef.current = false;
      setNavHidden(false);
    }
  }, [menuOpen, exploreOpen]);

  useEffect(() => {
    const sectionIds = navLinks
      .map(({ href }) => href)
      .filter((href) => href.startsWith("/#"))
      .map((href) => href.replace("/#", ""));
    const activePage = topNavLinks.find(({ href }) => {
      if (href.startsWith("/#")) return false;
      const localizedHref = localizeHref(href, lang);
      return (
        pathname === localizedHref || pathname.startsWith(`${localizedHref}/`)
      );
    });

    // Cache document positions. Recalculate when a section changes size
    // (including deferred images and content-visibility), not on every scroll.
    let positions: { id: string; top: number }[] = [];
    let dirty = true;
    let anchor = window.scrollY;
    let reduced = isMotionReduced();
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 20);

      // Measure travel from the last turning point. Small trackpad deltas
      // add up, while a few pixels of jitter won't reverse the transition.
      const pinned = reduced || menuOpenRef.current || y <= 400;
      const hidden = hiddenRef.current;
      const nextHidden = !pinned && (hidden ? y > anchor - 8 : y > anchor + 16);
      if (pinned || nextHidden !== hidden) anchor = y;
      else anchor = hidden ? Math.max(anchor, y) : Math.min(anchor, y);
      if (nextHidden !== hidden) {
        hiddenRef.current = nextHidden;
        setNavHidden(nextHidden);
      }

      const threshold = window.innerHeight * 0.35;
      let current = "";

      if (activePage) {
        current = navKeyFromHref(activePage.href);
      } else {
        if (dirty) {
          positions = sectionIds
            .flatMap((id) => {
              const section = document.getElementById(id);
              return section
                ? [{ id, top: section.getBoundingClientRect().top + y }]
                : [];
            })
            .sort((a, b) => a.top - b.top);
          dirty = false;
        }
        for (const section of positions) {
          if (section.top > y + threshold) break;
          current = section.id;
        }
      }
      setActiveSection(current);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    const measure = () => {
      dirty = true;
      onScroll();
    };
    const observer = new ResizeObserver(measure);
    if (!activePage) {
      document
        .querySelectorAll("main, main > section")
        .forEach((el) => observer.observe(el));
    }
    const unsubscribe = subscribeToMotionPreference(() => {
      reduced = isMotionReduced();
      measure();
    });
    return () => {
      unsubscribe();
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [lang, pathname]);

  // One sliding underline glides between active links instead of each link
  // painting its own — jumps instantly under reduced motion.
  useEffect(() => {
    const ul = linksRef.current;
    const indicator = indicatorRef.current;
    if (!ul || !indicator) return;

    const place = (animate: boolean) => {
      // Explore-grouped sections don't render their own top-level link — the
      // underline should sit under the dropdown trigger instead.
      const targetId = EXPLORE_IDS.includes(activeSection)
        ? "explore-trigger"
        : activeSection;
      const active = ul.querySelector<HTMLElement>(
        `[data-nav-id="${targetId}"]`,
      );
      if (!active) {
        indicator.style.opacity = "0";
        return;
      }
      const reduce = isMotionReduced();
      indicator.style.transitionDuration =
        animate && !reduce ? `${MOTION.entrance}ms` : "0ms";
      indicator.style.transform = `translateX(${active.offsetLeft + 10}px)`;
      indicator.style.width = `${Math.max(0, active.offsetWidth - 20)}px`;
      indicator.style.opacity = "1";
    };

    place(true);
    const onResize = () => place(false);
    window.addEventListener("resize", onResize);
    const unsubscribe = subscribeToMotionPreference(onResize);
    return () => {
      unsubscribe();
      window.removeEventListener("resize", onResize);
    };
  }, [activeSection]);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuToggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <nav
      onFocusCapture={() => {
        hiddenRef.current = false;
        setNavHidden(false);
      }}
      className={`fixed top-3 left-3 right-3 z-50 py-1 mx-auto max-w-6xl overflow-hidden rounded-2xl border transition-[background-color,border-color,box-shadow,translate] duration-300 ease-out lg:overflow-visible ${
        navHidden ? "-translate-y-[calc(100%+1rem)]" : "translate-y-0"
      } ${
        scrolled || menuOpen
          ? "border-border/70 bg-background/97 shadow-2xl shadow-black/12 dark:shadow-black/45"
          : "border-border/45 bg-background/90 shadow-lg shadow-black/6"
      }`}
    >
      <div className="mx-auto flex items-center justify-between px-4 py-2.5 sm:px-5">
        {/* Brand Section */}
        <Link
          href={`/${lang}`}
          prefetch={false}
          aria-label={siteConfig.name}
          className="flex items-center hover:opacity-80 transition-opacity"
        >
          <Logo className="text-base" />
          <span className="sr-only">{siteConfig.name}</span>
        </Link>

        {/* Desktop Links Section */}
        <ul
          ref={linksRef}
          className="relative hidden lg:flex items-center gap-0.5 xl:gap-1"
        >
          {/* Sliding active-link underline (decorative) */}
          <span
            ref={indicatorRef}
            aria-hidden
            className="pointer-events-none absolute bottom-0 left-0 h-px w-0 rounded-full bg-primary/70 opacity-0 transition-[transform,width,opacity] ease-[cubic-bezier(.22,.85,.29,1.13)]"
          />
          {/* Explore dropdown — groups the homepage's own scroll-sections
              (About, Skills, Experience, Education, Services) so the bar
              keeps real destinations front and center. */}
          <li ref={exploreRef} className="relative">
            <button
              type="button"
              data-nav-id="explore-trigger"
              onClick={() => setExploreOpen((o) => !o)}
              aria-haspopup="true"
              aria-expanded={exploreOpen}
              className={`relative flex items-center gap-1 px-2.5 xl:px-3 py-1.5 text-xs font-mono tracking-wide whitespace-nowrap transition-colors duration-200 rounded-lg ${
                isExploreActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-foreground/5"
              }`}
            >
              {dict.nav.explore}
              <ChevronDownIcon
                className={`w-3 h-3 transition-transform duration-200 ${exploreOpen ? "rotate-180" : ""}`}
              />
            </button>
            <ul
              inert={!exploreOpen}
              aria-hidden={!exploreOpen}
              className={`absolute left-0 top-full z-60 mt-2 flex min-w-40 origin-top flex-col gap-0.5 rounded-lg border border-border bg-background/95 p-1 shadow-xl shadow-black/10 backdrop-blur-md transition-[opacity,translate] duration-200 ease-out dark:shadow-black/40 ${
                exploreOpen
                  ? "translate-y-0 opacity-100"
                  : "pointer-events-none -translate-y-1 opacity-0"
              }`}
            >
              {exploreNavLinks.map(({ href }) => {
                const id = href.replace("/#", "");
                const isActive = activeSection === id;
                return (
                  <li key={href}>
                    <Link
                      href={localizeHref(href, lang)}
                      prefetch={href.startsWith("/#") ? false : null}
                      aria-current={isActive ? "location" : undefined}
                      onClick={(e) => {
                        handleNavClick(e, href);
                        setExploreOpen(false);
                      }}
                      className={`block rounded-lg px-3 py-1.5 text-xs font-mono tracking-wide whitespace-nowrap transition-colors ${
                        isActive
                          ? "text-primary bg-primary/5"
                          : "text-muted-foreground hover:text-foreground hover:bg-foreground/5"
                      }`}
                    >
                      {dict.nav[navKeyFromHref(href)]}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </li>
          {topNavLinks.map(({ href }) => {
            const id = href.replace("/#", "").replace("/", "");
            const isActive = activeSection === id;
            return (
              <li key={href}>
                <Link
                  href={localizeHref(href, lang)}
                  prefetch={href.startsWith("/#") ? false : null}
                  data-nav-id={id}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(e) => handleNavClick(e, href)}
                  className={`relative px-2.5 xl:px-3 py-1.5 text-xs font-mono tracking-wide whitespace-nowrap transition-colors duration-200 rounded-lg ${
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-foreground/5"
                  }`}
                >
                  {dict.nav[navKeyFromHref(href)]}
                </Link>
              </li>
            );
          })}
          <li aria-hidden className="mx-2 h-4 w-px bg-border" />
          <li>
            <button
              type="button"
              onClick={openCommandPalette}
              aria-label={dict.commandPalette.open}
              className="btn-fx btn-fx-outline flex items-center gap-2 pl-2.5 pr-2 py-1.5 text-xs font-mono text-muted-foreground border border-border/60 rounded-lg hover:text-foreground"
            >
              <SearchIcon data-btn-glyph className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">
                {dict.commandPalette.open}
              </span>
            </button>
          </li>
          <li>
            <a
              target="_blank"
              rel="noopener"
              href={`${siteConfig.bondethOS}/${lang}`}
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-1.5 rounded-lg px-2 py-2 font-mono text-xs text-primary hover:bg-primary/10"
            >
              <Monitor size={15} aria-hidden />
              BondethOS
            </a>
          </li>
          <li>
            <a
              href={siteConfig.world3d}
              target="_blank"
              rel="noopener"
              aria-label={dict.nav.world3d}
              title={dict.nav.world3d}
              className={NAV_ICON_BUTTON}
            >
              <Box data-btn-glyph className="w-3.5 h-3.5" />
            </a>
          </li>
          <li>
            {/* The readable resume, not the file. The PDF is one tracked click
                away on that page, and an HTML resume is what a phone, a search
                engine and the Khmer locale can all actually use. */}
            <Link
              href={`/${lang}/resume`}
              aria-label={dict.nav.resume}
              title={dict.nav.resume}
              className={NAV_ICON_BUTTON}
            >
              <FileText data-btn-glyph className="w-3.5 h-3.5" />
            </Link>
          </li>
          <li>
            <LanguageSwitcher lang={lang} label={dict.nav.toggleLanguage} />
          </li>
          <li>
            <ThemeToggle label={dict.nav.toggleTheme} />
          </li>
        </ul>

        {/* Mobile Right Section */}
        <div className="flex items-center gap-1 lg:hidden">
          <button
            type="button"
            onClick={openCommandPalette}
            aria-label={dict.commandPalette.open}
            className={NAV_ICON_BUTTON}
          >
            <SearchIcon data-btn-glyph className="w-3.5 h-3.5" />
          </button>
          <LanguageSwitcher lang={lang} label={dict.nav.toggleLanguage} />
          <button
            ref={menuToggleRef}
            className="btn-fx btn-fx-icon flex size-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={dict.nav.toggleMenu}
            aria-controls="mobile-navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <CloseIcon data-btn-glyph className="w-5 h-5" />
            ) : (
              <MenuIcon data-btn-glyph className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Section */}
      <div
        id="mobile-navigation"
        inert={!menuOpen}
        className={`lg:hidden grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          menuOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain">
          <ul className="flex flex-col gap-1 border-t border-border px-6 py-4">
            <li className="flex justify-between gap-2">
              {(["projects", "experience", "contact"] as const).map((id) => (
                <Link
                  key={id}
                  href={localizeHref("/#" + id, lang)}
                  prefetch={false}
                  onClick={(e) => {
                    handleNavClick(e, "/#" + id);
                    setMenuOpen(false);
                  }}
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-primary"
                >
                  {dict.nav[id]}
                </Link>
              ))}
            </li>
            <li className="flex items-center justify-between text-sm">
              {dict.nav.toggleTheme}
              <ThemeToggle label={dict.nav.toggleTheme} />
            </li>
            <li className="mb-2 md:hidden">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  window.dispatchEvent(
                    new CustomEvent(OPEN_CHATBOT, {
                      detail: menuToggleRef.current,
                    }),
                  );
                }}
                className="flex min-h-11 w-full items-center gap-2.5 rounded-lg border border-border bg-card px-3 text-left text-sm font-semibold text-foreground hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <RobotArt variant="head" className="w-5 shrink-0" />
                {dict.nav.askByte}
              </button>
            </li>
            {navLinks
              .filter(
                ({ href }) =>
                  !["/#projects", "/#experience", "/#contact"].includes(href),
              )
              .map(({ href }) => {
                const id = href.replace("/#", "").replace("/", "");
                const isActive = activeSection === id;
                return (
                  <li key={href}>
                    <Link
                      href={localizeHref(href, lang)}
                      prefetch={href.startsWith("/#") ? false : null}
                      aria-current={isActive ? "location" : undefined}
                      onClick={(e) => {
                        handleNavClick(e, href);
                        setMenuOpen(false);
                      }}
                      className={`flex min-h-11 items-center gap-2 rounded-lg border-l px-3 text-xs font-mono transition-all ${
                        isActive
                          ? "text-primary bg-primary/5 border-primary"
                          : "text-muted-foreground border-transparent hover:text-foreground hover:border-border"
                      }`}
                    >
                      {dict.nav[navKeyFromHref(href)]}
                    </Link>
                  </li>
                );
              })}
            <li>
              <a
                target="_blank"
                rel="noopener"
                href={`${siteConfig.bondethOS}/${lang}`}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-11 items-center gap-2 px-3 text-xs font-mono text-primary"
              >
                <Monitor size={15} aria-hidden />
                BondethOS
                <ArrowUpRight className="w-3 h-3" aria-hidden />
              </a>
            </li>
            <li>
              <a
                href={siteConfig.world3d}
                target="_blank"
                rel="noopener"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-11 items-center gap-2 rounded-lg border-l border-transparent px-3 text-xs font-mono text-muted-foreground transition-all hover:border-border hover:text-foreground"
              >
                <Box className="w-3.5 h-3.5" aria-hidden />
                {dict.nav.world3d}
                <ArrowUpRight className="w-3 h-3" aria-hidden />
              </a>
            </li>
            <li className="mt-2 pt-3 border-t border-border/50">
              <a
                href={siteConfig.resume}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackCvDownload("navbar-mobile");
                  setMenuOpen(false);
                }}
                className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 text-xs font-mono text-primary transition-colors hover:bg-primary/10"
              >
                {dict.nav.resumeMobile}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
