"use client";

import { useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMotionValue, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { useReducedMotion } from "motion/react";
import type { Locale } from "@/config/site";
import { content, getLocalizedPath } from "@/content";
import { useDirection } from "@/lib/direction";
import { cn } from "@/lib/cn";

interface NavLinkItem {
  key: string;
  label: string;
  href: string;
  isMegaTrigger?: boolean;
}

export function NavLinks({
  locale,
  onMegaTriggerHover,
  onMegaTriggerLeave,
}: {
  locale: Locale;
  onMegaTriggerHover?: () => void;
  onMegaTriggerLeave?: () => void;
}) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const { rtl } = useDirection(locale);
  const data = content[locale];
  const ui = data.ui;

  const links: NavLinkItem[] = [
    { key: "services", label: data.nav.services, href: getLocalizedPath(locale, "services"), isMegaTrigger: true },
    { key: "about", label: data.nav.about, href: getLocalizedPath(locale, "about") },
    { key: "downloads", label: data.nav.downloads, href: getLocalizedPath(locale, "downloads") },
    { key: "contact", label: data.nav.contact, href: getLocalizedPath(locale, "contact") },
  ];

  const currentKey = links.find((link) => {
    const linkPath = link.href.replace(/^\//, "");
    const currentPath = pathname.replace(/^\//, "");
    return currentPath.startsWith(linkPath) || (link.key === "services" && currentPath.startsWith("de/") && data.services.some((s) => currentPath.includes(s.slug)));
  })?.key;

  const indicatorX = useMotionValue(0);
  const indicatorWidth = useMotionValue(0);
  const indicatorTransform = useTransform(
    [indicatorX, indicatorWidth],
    ([x, w]) => `translateX(${x}px) scaleX(${w})`
  );

  const updateIndicator = useCallback(
    (el: HTMLElement | null, container: HTMLElement | null) => {
      if (!el || !container) return;
      const rect = el.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      indicatorX.set(rect.left - containerRect.left + (rtl ? rect.width : 0));
      indicatorWidth.set(1);
    },
    [indicatorWidth, indicatorX, rtl]
  );

  return (
    <nav
      aria-label={ui.mainNavigation}
      className={cn(
        "hidden lg:flex items-center gap-4 lg:gap-6 relative nav-links-container"
      )}
      style={{ minWidth: 0 }}
    >
      <m.div
        aria-hidden="true"
        className="absolute bottom-0 h-px bg-champagne-500 origin-start rtl:origin-end"
        style={{
          left: rtl ? "auto" : 0,
          right: rtl ? 0 : "auto",
          transform: reduceMotion ? undefined : indicatorTransform,
          transformOrigin: rtl ? "right" : "left",
        }}
      />

      {links.map((link) => {
        const isMega = link.isMegaTrigger;
        const isCurrent = link.key === currentKey;
        return (
          <Link
            key={link.key}
            href={link.href}
            aria-current={isCurrent ? "page" : undefined}
            className="relative py-4 px-2 lg:px-3 text-sm lg:text-base font-medium whitespace-nowrap transition-colors duration-200 nav-link-responsive"
            style={{
              color: isCurrent ? "rgb(194 177 149)" : "rgb(242 235 227)",
            }}
            onMouseEnter={(e) => {
              updateIndicator(
                e.currentTarget.querySelector(`[data-nav-link="${link.key}"]`),
                e.currentTarget.closest("nav")
              );
              if (isMega) onMegaTriggerHover?.();
            }}
            onMouseLeave={() => {
              if (isMega) onMegaTriggerLeave?.();
            }}
            onFocus={(e) => {
              updateIndicator(
                e.currentTarget.querySelector(`[data-nav-link="${link.key}"]`),
                e.currentTarget.closest("nav")
              );
            }}
          >
            <span
              data-nav-link={link.key}
              className="relative z-10"
              style={{
                textDecorationLine: isCurrent ? "underline" : "none",
                textDecorationColor: "rgb(194 177 149)",
                textUnderlineOffset: "4px",
              }}
            >
              {link.label}
            </span>
            <span
              aria-hidden="true"
              className="absolute bottom-0 start-0 h-px bg-champagne-500 origin-start scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] rtl:origin-end"
              style={{
                transformOrigin: rtl ? "right" : "left",
                transform: isCurrent ? "scaleX(1)" : "scaleX(0)",
              }}
            />
          </Link>
        );
      })}
    </nav>
  );
}
