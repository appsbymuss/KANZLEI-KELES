"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import { site, type Locale } from "@/config/site";
import { content } from "@/content";
import { Container, Heading, Text, ButtonLink, CornerMotif } from "@/components/ui";
import { AppIcon } from "@/components/ui";
import { ArrowUpRight, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import { useDirection } from "@/lib/direction";

// Lazy-load the heavy slideshow component to reduce initial bundle
const HeroSlideshow = dynamic(
  () => import("./HeroSlideshow").then((mod) => mod.HeroSlideshow),
  { ssr: false, loading: () => <HeroSlideshowFallback /> }
);

interface HeroProps {
  locale: Locale;
}

export function Hero({ locale }: HeroProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const { rtl, direction } = useDirection(locale);
  const data = content[locale];
  const nav = data.nav;
  const ui = data.ui;
  const home = data.pages.home;

  const [jsReady, setJsReady] = useState(false);
  const [logoIntroDone, setLogoIntroDone] = useState(false);

  // Mark JS as ready for CSS fallback (after 1s max)
  useEffect(() => {
    const timer = setTimeout(() => setJsReady(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Listen for logo intro completion (if AnimatedLogo dispatches an event)
  useEffect(() => {
    const handleIntroDone = () => setLogoIntroDone(true);
    window.addEventListener("logo-intro-done", handleIntroDone);
    // Check asynchronously in case the intro event fired before this component mounted.
    const checkFrame = window.requestAnimationFrame(() => {
      if ((window as unknown as { __LOGO_INTRO_DONE__?: boolean }).__LOGO_INTRO_DONE__) {
        handleIntroDone();
      }
    });
    return () => {
      window.cancelAnimationFrame(checkFrame);
      window.removeEventListener("logo-intro-done", handleIntroDone);
    };
  }, []);

  const shouldAnimate = jsReady && logoIntroDone && !reduceMotion;

  return (
    <section
      id="hero"
      className={cn(
        "relative isolate overflow-hidden bg-navy-950 text-paper",
        "min-h-[calc(100dvh-5.5rem)]", // 100dvh minus header (88px = 5.5rem)
        reduceMotion && "motion-reduce",
        rtl && "rtl",
      )}
      dir={direction}
      aria-roledescription="carousel"
      aria-label={ui.hero?.carouselLabel ?? "Kanzlei Keles – Hero-Slideshow"}
      role="region"
    >
      {/* Subtle ambient atmosphere */}
      <div
        className="absolute inset-0 pointer-events-none -z-20"
        aria-hidden="true"
        style={{
          background: `
            radial-gradient(ellipse at 20% 20%, rgba(154,125,79,0.03) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 80%, rgba(15,32,55,0.1) 0%, transparent 40%),
            linear-gradient(180deg, #0F2037 0%, #091321 100%)
          `,
        }}
      />

      {/* Background grain overlay */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <svg className="h-full w-full opacity-[0.025]" xmlns="http://www.w3.org/2000/svg">
          <filter id="hero-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="5" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#hero-grain)" />
        </svg>
      </div>

      {/* Corner motif (editorial detail) */}
      <CornerMotif
        className={cn(
          "pointer-events-none absolute opacity-35 text-champagne-300",
          rtl ? "start-0 top-0" : "end-0 top-0",
          "md:h-96 md:w-96 lg:h-[28rem] lg:w-[28rem] xl:h-[36rem] xl:w-[36rem]",
        )}
      />

      {/* Watermark */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute select-none font-serif text-watermark leading-none text-paper/4",
          rtl ? "start-watermark-end top-watermark-top" : "end-watermark-end top-watermark-top",
        )}
      >
        KK
      </span>

      {/* Hero Slideshow (arch-masked images) */}
      <HeroSlideshow
        locale={locale}
        reduceMotion={reduceMotion}
        rtl={rtl}
      />

      {/* Desktop: Text content block on start side */}
      <div
        className={cn(
          "relative z-20 hidden lg:flex min-h-[calc(100dvh-5.5rem)] items-end px-8 py-20 xl:px-16 xl:py-28",
          rtl ? "justify-start" : "justify-end",
        )}
      >
        <Container className="max-w-content w-full">
          <div
            className={cn(
              "max-w-[46ch] space-y-8",
              rtl ? "text-end pr-8" : "text-start pl-8",
              shouldAnimate ? "opacity-0 translate-y-6" : "opacity-100 translate-y-0",
            )}
            style={{
              transition: shouldAnimate
                ? "opacity 1.6s cubic-bezier(0.22,1,0.36,1) 0.4s, transform 1.6s cubic-bezier(0.22,1,0.36,1) 0.4s"
                : "none",
            }}
          >
            {/* Eyebrow with gold accent line */}
            <div className="relative inline-block mb-6">
              <p className="tracking-eyebrow !text-[#F2EBE3] text-xs font-semibold uppercase">
                {ui.homeLocation}
              </p>
              <span
                className="absolute bottom-[-8px] h-0.5 w-16 bg-gradient-to-r from-champagne-500 via-champagne-300 to-champagne-400"
                style={{ [rtl ? "right" : "left"]: 0 }}
                aria-hidden="true"
              />
            </div>

            {/* Headline — huge serif, one word italic gold with gradient */}
            <Heading level="h1" tone="inverse" className="max-w-heading leading-[1.0]">
              <span className="font-serif text-display font-light tracking-tight">
                {home.heading.split(" ").map((word, i) => {
                  const isGoldWord = i === Math.floor(home.heading.split(" ").length / 2);
                  return (
                    <span
                      key={i}
                      className={cn(
                        isGoldWord && "italic relative",
                        isGoldWord && "bg-gradient-to-r from-champagne-200 via-champagne-300 to-champagne-400 bg-clip-text text-transparent",
                      )}
                    >
                      {word}
                      {isGoldWord && (
                        <span
                          className="absolute bottom-[-3px] left-0 right-0 h-0.5 bg-gradient-to-r from-champagne-400 to-champagne-200 opacity-70"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                  );
                })}
              </span>
            </Heading>

            {/* Paragraph + buttons */}
            <div className="space-y-7 max-w-3xl">
              <Text tone="inverse" className="text-xl leading-8 !text-[#F2EBE3] max-w-[42ch]">
                {ui.homeIntro}
              </Text>
              <Text tone="inverse" className="text-lg leading-7 !text-[#F2EBE3]/80 max-w-[42ch]">
                {ui.appointmentIntro}
              </Text>

              {/* Primary CTA — premium */}
              <ButtonLink
                href={site.calendlyUrl}
                target="_blank"
                rel="noreferrer"
                variant="primary"
                size="lg"
                className={cn(
                  "min-h-12 min-w-[220px] relative overflow-hidden",
                  "before:content-[''] before:absolute before:inset-0 before:bg-gradient-to-r before:from-champagne-500 before:via-champagne-400 before:to-champagne-500 before:opacity-0 before:transition-opacity before:duration-400",
                  "hover:before:opacity-100",
                  "focus-visible:outline-2 focus-visible:outline-champagne-500 focus-visible:outline-offset-2",
                  rtl ? "ms-auto" : "me-auto",
                )}
              >
                <span className="relative z-10 flex items-center gap-3">
                  {nav.appointment}
                  <AppIcon
                    icon={ArrowUpRight}
                    size={18}
                    strokeWidth={1.75}
                    className={cn(
                      "rtl:-scale-x-100",
                      "transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]",
                      "group-hover:translate-x-1.5 rtl:group-hover:-translate-x-1.5",
                    )}
                  />
                </span>
              </ButtonLink>

              {/* Phone link — refined */}
              <a
                className={cn(
                  "inline-flex min-h-12 items-center gap-4 font-medium",
                  "text-paper hover:text-paper",
                  "transition-colors duration-300",
                  rtl ? "ms-auto" : "me-auto",
                )}
                href="tel:+4915254673186"
              >
                <span className="relative p-3 rounded-full bg-champagne-500/10 hover:bg-champagne-500/20 transition-all duration-300 group relative">
                  <AppIcon icon={Phone} size={20} strokeWidth={1.75} className="!text-[#AE9772] group-hover:!text-[#C2B195] transition-colors" />
                  <span className="absolute inset-0 rounded-full bg-gradient-to-r from-champagne-500/20 to-champagne-300/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </span>
                <span className="relative underline underline-offset-4 decoration-champagne-500/50 hover:decoration-champagne-300 hover:decoration-2 transition-all duration-300">
                  {ui.call}
                </span>
              </a>
            </div>
          </div>
        </Container>
      </div>

      {/* Mobile/Tablet text is rendered inside HeroSlideshow */}

      {/* Entrance animation styles */}
      <style jsx>{`
        @keyframes headline-reveal {
          from { clip-path: inset(100% 0 0 0); opacity: 0; }
          to { clip-path: inset(0 0 0 0); opacity: 1; }
        }
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(28px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes gold-line-draw {
          from { width: 0; opacity: 0; }
          to { width: 100%; opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .headline-enter, .content-enter {
            animation: none !important;
            opacity: 1 !important;
            clip-path: inset(0 0 0 0) !important;
            transform: none !important;
          }
        }
      `}</style>
    </section>
  );
}

/** Fallback shown while HeroSlideshow loads (or SSR) */
function HeroSlideshowFallback() {
  return (
    <div
      className="absolute inset-0 bg-navy-950"
      aria-hidden="true"
      style={{ 
        background: "linear-gradient(180deg, #0F2037 0%, #091321 100%)",
        backgroundImage: `
          radial-gradient(ellipse at 20% 20%, rgba(154,125,79,0.03) 0%, transparent 50%),
          radial-gradient(ellipse at 80% 80%, rgba(15,32,55,0.1) 0%, transparent 40%)
        `
      }}
    >
      <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'url("/logo.svg")', backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundSize: "40rem" }} />
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <svg className="h-full w-full opacity-[0.025]" xmlns="http://www.w3.org/2000/svg">
          <filter id="hero-grain-fallback">
            <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="5" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#hero-grain-fallback)" />
        </svg>
      </div>
    </div>
  );
}
