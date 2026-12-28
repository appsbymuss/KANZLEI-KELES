"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import * as m from "motion/react-m";
import { useReducedMotion, useScroll, useTransform } from "motion/react";
import type { Locale } from "@/config/site";
import { content } from "@/content";
import { site } from "@/config/site";
import { ButtonLink, Container } from "@/components/ui";
import { AppIcon } from "@/components/ui";
import { Phone, MessageCircle } from "lucide-react";

import { motionTokens } from "@/lib/motion";
import { cn } from "@/lib/cn";

export function MobileActionBar({ locale }: { locale: Locale }) {
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const data = content[locale];
  const nav = data.nav;
  const ui = data.ui;
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  useEffect(() => {
    const update = () => {
      const currentScrollY = window.scrollY;
      const heroHeight = window.innerHeight * 0.8;
      const delta = currentScrollY - lastScrollY;

      setScrolledPastHero(currentScrollY > heroHeight);

      if (Math.abs(delta) > 8) {
        setIsVisible(delta < 0 || currentScrollY < 120);
        setLastScrollY(currentScrollY);
      }
    };

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [lastScrollY]);

  const y = useTransform(scrollY, [0, 100], [0, 100]);

  if (!scrolledPastHero || !isVisible) return null;

  return (
    <m.nav
      aria-label={ui.quickContact}
      className="fixed inset-x-0 bottom-0 z-30"
      initial={reduceMotion ? false : { y: 100 }}
      animate={{ y: reduceMotion ? 0 : 100 }}
      exit={{ y: 100 }}
      transition={{ duration: motionTokens.duration.standard, ease: motionTokens.easing }}
      style={{ transformOrigin: "bottom", y: reduceMotion ? 0 : y }}
    >
      <Container className="flex justify-around gap-2 px-3 pt-2 pb-safe-bottom bg-navy-950/95 backdrop-blur border-t border-champagne-500/20">
        <Link
          className={cn(
            "rounded-control hover:bg-navy-800 focus-visible:outline-champagne-300 inline-flex min-h-11 items-center justify-center gap-2 px-4 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2",
            "flex-1 max-w-[120px]"
          )}
          href={`tel:${site.phone.replaceAll(" ", "")}`}
        >
          <AppIcon icon={Phone} size={18} strokeWidth={1.75} />
          <span className="hidden sm:inline">{ui.call}</span>
        </Link>
        <Link
          className={cn(
            "rounded-control hover:bg-navy-800 focus-visible:outline-champagne-300 inline-flex min-h-11 items-center justify-center gap-2 px-4 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2",
            "flex-1 max-w-[120px]"
          )}
          href={`https://wa.me/${site.whatsapp}`}
          target="_blank"
          rel="noreferrer"
        >
          <AppIcon icon={MessageCircle} size={18} strokeWidth={1.75} />
          <span className="hidden sm:inline">WhatsApp</span>
        </Link>
        <ButtonLink
          href={site.calendlyUrl}
          target="_blank"
          rel="noreferrer"
          variant="primary"
          size="sm"
          className="flex-1 max-w-[160px]"
        >
          {nav.appointment}
        </ButtonLink>
      </Container>
    </m.nav>
  );
}
