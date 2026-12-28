"use client";

import Link from "next/link";
import { useState, useRef, useEffect, useCallback } from "react";
import { AnimatePresence } from "motion/react";
import { useReducedMotion, useScroll, useMotionValueEvent } from "motion/react";
import * as m from "motion/react-m";
import type { Locale } from "@/config/site";
import { content, getLocalizedPath } from "@/content";
import { site } from "@/config/site";
import { Logo } from "@/components/Logo";
import { NavLinks } from "@/components/layout/NavLinks";
import { MegaPanel } from "@/components/layout/MegaPanel";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { MobileMenuButton } from "@/components/layout/MobileMenuButton";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { ButtonLink, Container } from "@/components/ui";
import { AppIcon } from "@/components/ui";
import { Phone, ChevronRight } from "lucide-react";
import { useDirection } from "@/lib/direction";
import { motionTokens } from "@/lib/motion";
import { cn } from "@/lib/cn";

export const HEADER_HEIGHT = 88;
const SCROLL_THRESHOLD = 40;
const HIDE_THRESHOLD = 120;

// Mega dropdown timing. Tweak these to change hover forgiveness.
// openDelay : how long the pointer must rest on the trigger before opening
// closeDelay: how long after leaving trigger/panel before closing
export const MEGA_OPEN_DELAY = 120; // ms — brushing past won't trigger it
export const MEGA_CLOSE_DELAY = 350; // ms — forgiving exit into the panel

export function Header({ locale }: { locale: Locale }) {
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const { rtl } = useDirection(locale); // Sets dir attribute on HTML for RTL support
  const data = content[locale];
  const nav = data.nav;
  const ui = data.ui;

  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [megaAlign, setMegaAlign] = useState<"start" | "end">("start");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);

  const headerRef = useRef<HTMLElement>(null);
  const megaTriggerRef = useRef<HTMLAnchorElement>(null);
  const mobileMenuTriggerRef = useRef<HTMLButtonElement>(null);

  // Timing refs — cleared on re-enter and on unmount
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const panelHoveredRef = useRef(false);
  const keyboardOpenRef = useRef<boolean>(false);

  const clearOpenTimer = useCallback(() => {
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
  }, []);
  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openMega = useCallback(() => {
    clearCloseTimer();
    clearOpenTimer();
    openTimerRef.current = window.setTimeout(() => setMegaOpen(true), MEGA_OPEN_DELAY);
  }, [clearCloseTimer, clearOpenTimer]);

  const closeMega = useCallback(() => {
    clearOpenTimer();
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      if (!panelHoveredRef.current) setMegaOpen(false);
    }, MEGA_CLOSE_DELAY);
  }, [clearOpenTimer, clearCloseTimer]);

  const handleMegaTriggerEnter = useCallback(() => {
    clearCloseTimer();
    openMega();
  }, [clearCloseTimer, openMega]);

  const handleMegaTriggerLeave = useCallback(() => {
    clearOpenTimer();
    closeMega();
  }, [clearOpenTimer, closeMega]);

  const handlePanelMouseEnter = useCallback(() => {
    panelHoveredRef.current = true;
    clearCloseTimer();
  }, [clearCloseTimer]);

  const handlePanelMouseLeave = useCallback(() => {
    panelHoveredRef.current = false;
    closeMega();
  }, [closeMega]);

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      clearOpenTimer();
      clearCloseTimer();
    };
  }, [clearOpenTimer, clearCloseTimer]);

  // Expose header height as CSS variable for hero to use
  useEffect(() => {
    document.documentElement.style.setProperty('--header-h', `${HEADER_HEIGHT}px`);
  }, []);

  // Resolve the initial scroll state on the client so a page that loads
  // already scrolled (anchor link / refresh) applies the scrolled state
  // immediately. SSR always renders the solid navy "top" state (scrolled=false).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setScrolled(window.scrollY > SCROLL_THRESHOLD);
    setLastScrollY(window.scrollY);
  }, []);

  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = lastScrollY;
    setScrolled(current > SCROLL_THRESHOLD);

    if (reduceMotion || megaOpen || mobileMenuOpen) {
      setHidden(false);
      setLastScrollY(current);
      return;
    }

    if (current < HIDE_THRESHOLD || current < previous - 8) {
      setHidden(false);
    } else if (current > previous + 12) {
      setHidden(true);
    }
    setLastScrollY(current);
  });

  useEffect(() => {
    const handleRouteChange = () => {
      setMegaOpen(false);
      setMobileMenuOpen(false);
    };
    window.addEventListener("popstate", handleRouteChange);
    return () => window.removeEventListener("popstate", handleRouteChange);
  }, []);

  // Mutual exclusion: when resizing up to laptop/desktop, close the mobile
  // overlay so the desktop nav is the only navigation visible (and vice versa
  // is handled by the lg:hidden mobile button / lg:flex desktop nav split).
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const handleChange = () => {
      if (mq.matches) setMobileMenuOpen(false);
    };
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  // Skip-to-content: jump instantly to #main-content, bypassing Lenis / smooth scroll.
  const handleSkipClick = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
      if (lenis) lenis.stop();
      const html = document.documentElement;
      const prevScrollBehavior = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";
      const el = document.getElementById("main-content");
      if (el) {
        el.focus();
      }
      // Restore smooth scrolling / Lenis after the jump.
      setTimeout(() => {
        html.style.scrollBehavior = prevScrollBehavior;
        if (lenis) lenis.start();
      }, 100);
    },
    [],
  );

  // Panel position — computed by MegaPanel on open/resize so it never
  // overflows the viewport (flips start <-> end, RTL-aware).
  const megaPosition = {
    top: "100%",
    position: "absolute" as const,
    ...(rtl
      ? megaAlign === "start"
        ? { right: "0" }
        : { left: "0" }
      : megaAlign === "start"
        ? { left: "0" }
        : { right: "0" }),
  };

  return (
    <>
      {/* Skip to content - first focusable element in the DOM, before the header.
          Visually hidden by default (translateY), appears on :focus-visible only.
          Never uses display: none so it stays in the accessibility tree. */}
      <a
        className={cn(
          "skip-link",
          "z-100 rounded-full border border-champagne-500/60 bg-paper text-navy-900",
          "px-5 py-3 text-sm font-medium",
          "translate-y-[-200%] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
          "focus-visible:translate-y-0 focus-visible:outline-2 focus-visible:outline-champagne-500 focus-visible:outline-offset-2",
          rtl ? "top-[16px] end-[16px]" : "top-[16px] start-[16px]",
        )}
        href="#main-content"
        onClick={handleSkipClick}
      >
        {ui.skipLink}
      </a>

      {/* Spacer with fixed height to prevent layout shift */}
      <div style={{ height: HEADER_HEIGHT }} aria-hidden="true" />

      <m.header
        ref={headerRef}
        className={cn(
          "fixed top-0 left-0 right-0 z-40",
          "transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        )}
        initial={false}
        animate={{
          y: hidden ? "-100%" : 0,
          backgroundColor: scrolled
            ? `rgba(15, 32, 55, 0.82)`
            : "#0F2037",
          backdropFilter: scrolled ? "blur(14px)" : "none",
          borderBottomColor: "rgb(154 125 79 / 0.3)",
          borderBottomWidth: "1px",
          boxShadow: scrolled
            ? "0 30px 60px -20px rgba(15, 32, 55, 0.25)"
            : "none",
          paddingTop: scrolled ? 14 : 28,
          paddingBottom: scrolled ? 14 : 28,
        }}
        transition={{
          y: { duration: reduceMotion ? 0 : motionTokens.duration.micro, ease: motionTokens.easing },
          backgroundColor: { duration: 0.3, ease: motionTokens.easing },
          backdropFilter: { duration: 0.3, ease: motionTokens.easing },
          borderBottomColor: { duration: 0.3, ease: motionTokens.easing },
          boxShadow: { duration: 0.3, ease: motionTokens.easing },
          paddingTop: { duration: 0.3, ease: motionTokens.easing },
          paddingBottom: { duration: 0.3, ease: motionTokens.easing },
        }}
        style={{
          transformOrigin: "top",
          height: HEADER_HEIGHT,
          backgroundColor: scrolled
            ? `rgba(15, 32, 55, 0.82)`
            : "#0F2037",
          backdropFilter: scrolled ? "blur(14px)" : "none",
          paddingTop: scrolled ? 14 : 28,
          paddingBottom: scrolled ? 14 : 28,
        }}
      >
        <ScrollProgress locale={locale} />

        <Container className="relative flex items-center justify-between gap-4 h-full">
          <Link
            href={getLocalizedPath(locale, "home")}
            aria-label={`${data.nav.home} – ${site.firm}`}
            className="shrink-0"
          >
            {/* Logo is always the light version on the navy header, in every state. */}
            <div
              className="shrink-0"
              style={{ transform: `scale(${scrolled ? 0.8 : 1})` }}
            >
              <Logo variant="light" ariaLabel={`${site.firm} – ${data.nav.home}`} />
            </div>
          </Link>

          <nav className="hidden lg:flex lg:flex-1 lg:justify-center" aria-label={ui.mainNavigation}>
            <NavLinks
              locale={locale}
              onMegaTriggerHover={handleMegaTriggerEnter}
              onMegaTriggerLeave={handleMegaTriggerLeave}
            />
          </nav>

          <div className="hidden lg:flex items-center gap-4 ms-auto">
            <a
              className={cn(
                "rounded-full bg-champagne-50/70 text-navy-900 border border-champagne-200/60 px-3 py-2",
                "hover:bg-champagne-100 hover:text-champagne-700 transition-colors duration-200",
                "focus-visible:outline-2 focus-visible:outline-champagne-700 focus-visible:outline-offset-2",
                "backdrop-blur-sm",
              )}
              href={`tel:${site.phone.replaceAll(" ", "")}`}
              aria-label={ui.call}
            >
              <AppIcon icon={Phone} size={16} strokeWidth={1.75} />
            </a>

            <LanguageSwitcher locale={locale} />

            <ButtonLink
              href={site.calendlyUrl}
              target="_blank"
              rel="noreferrer"
              variant="primary"
              size="sm"
              className="ms-2"
            >
              {nav.appointment}
              <AppIcon
                icon={ChevronRight}
                size={16}
                strokeWidth={1.75}
                className="rtl:rotate-180"
              />
            </ButtonLink>
          </div>

          <div className="lg:hidden flex items-center gap-2 ms-auto">
            <a
              className="rounded-control bg-champagne-50 text-navy-900 hover:bg-champagne-100 border border-champagne-200 p-2 focus-visible:outline-2 focus-visible:outline-champagne-700"
              href={`tel:${site.phone.replaceAll(" ", "")}`}
              aria-label={ui.call}
            >
              <AppIcon icon={Phone} size={20} strokeWidth={1.75} />
            </a>

            <MobileMenuButton
              isOpen={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              ariaLabel={ui.menuLabel}
              ariaControls="mobile-menu"
            />
          </div>
        </Container>

        <AnimatePresence>
          {megaOpen && (
            <MegaPanel
              locale={locale}
              isOpen={megaOpen}
              onClose={() => setMegaOpen(false)}
              triggerRef={megaTriggerRef}
              panelPosition={megaPosition}
              onPanelMouseEnter={handlePanelMouseEnter}
              onPanelMouseLeave={handlePanelMouseLeave}
              onAlign={setMegaAlign}
              keyboardOpenRef={keyboardOpenRef}
            />
          )}
        </AnimatePresence>
      </m.header>

      <MobileMenu
        locale={locale}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        triggerRef={mobileMenuTriggerRef}
      />

      <MobileActionBar locale={locale} />
    </>
  );
}
