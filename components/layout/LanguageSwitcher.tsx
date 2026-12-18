"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import * as m from "motion/react-m";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { locales, type Locale } from "@/config/site";
import { content, getLocalizedPath } from "@/content";
import { AppIcon } from "@/components/ui";
import { ChevronDown, Globe } from "lucide-react";

import { motionTokens } from "@/lib/motion";
import { cn } from "@/lib/cn";

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const pathname = usePathname() ?? `/${locale}/`;
  const [, routeLocale, ...segments] = pathname.split("/");
  const current = locales.includes(routeLocale as Locale)
    ? (routeLocale as Locale)
    : locale;
  const slug = segments.filter(Boolean).map(decodeURIComponent).join("/");
  const pageKey =
    Object.entries(content[current].routes).find(
      ([, value]) => value === slug,
    )?.[0] ?? "home";

  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setFocusedIndex((prev) => Math.min(prev + 1, locales.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setFocusedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === "Enter" && focusedIndex >= 0) {
        e.preventDefault();
        const target = locales[focusedIndex];
        window.location.href = getLocalizedPath(
          target,
          pageKey in content[target].routes ? pageKey : "home",
        );
      } else if (e.key === "Tab") {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, focusedIndex, pageKey]);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  return (
    <div className="relative" dir={locale === "ar" ? "rtl" : "ltr"}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={content[locale].ui.languageSwitcher}
        className={cn(
          "inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-control transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-champagne-700 focus-visible:outline-offset-2",
          "bg-champagne-50 text-navy-900 hover:bg-champagne-100 border border-champagne-200"
        )}
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={() => setFocusedIndex(-1)}
      >
        <AppIcon icon={Globe} size={16} strokeWidth={1.75} className="shrink-0" />
        <span className="tracking-wide uppercase">{current.toUpperCase()}</span>
        <AppIcon
          icon={ChevronDown}
          size={14}
          strokeWidth={2}
          className={cn(
            "shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            isOpen && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <m.div
            ref={dropdownRef}
            role="listbox"
            aria-label={content[locale].ui.languageSwitcher}
            className="absolute top-full start-0 z-50 mt-2 min-w-[160px] rtl:start-auto rtl:end-0"
            initial={reduceMotion ? false : { opacity: 0, y: -8, scaleY: 0.95 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scaleY: 0.95 }}
            transition={{ duration: motionTokens.duration.standard, ease: motionTokens.easing }}
          >
            <div className="rounded-card bg-surface border border-champagne-200 shadow-menu overflow-hidden p-2">
              {locales.map((target, index) => {
                const isCurrent = target === current;
                const href = getLocalizedPath(
                  target,
                  pageKey in content[target].routes ? pageKey : "home",
                );
                return (
                  <Link
                    key={target}
                    href={href}
                    hrefLang={target}
                    lang={target}
                    role="option"
                    aria-selected={isCurrent}
                    tabIndex={isCurrent ? 0 : -1}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-control text-sm font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-champagne-700 focus-visible:outline-offset-2",
                      isCurrent
                        ? "bg-champagne-100 text-navy-900"
                        : "text-neutral-700 hover:bg-champagne-50 hover:text-navy-900"
                    )}
                    onMouseEnter={() => setFocusedIndex(index)}
                    onMouseLeave={() => setFocusedIndex(-1)}
                    onFocus={() => setFocusedIndex(index)}
                    onClick={() => setIsOpen(false)}
                  >
                    <span
                      className={cn(
                        "font-medium transition-colors duration-200",
                        isCurrent ? "text-champagne-700" : "text-neutral-700"
                      )}
                    >
                      {content[target].languageName}
                    </span>
                    {isCurrent && (
                      <AppIcon
                        icon={ChevronDown}
                        size={14}
                        strokeWidth={2}
                        className="ms-auto text-champagne-600 rtl:-scale-x-100"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}