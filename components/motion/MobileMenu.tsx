"use client";

import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import type { KeyboardEvent, ReactNode, SyntheticEvent } from "react";
import { useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { AppIcon } from "@/components/ui";
import { motionTokens } from "@/lib/motion";

export function MobileMenu({
  label,
  navLabel,
  children,
}: {
  label: string;
  navLabel: string;
  children: ReactNode;
}) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  function handleKeyDown(event: KeyboardEvent<HTMLDetailsElement>) {
    if (!detailsRef.current?.open) return;
    if (event.key === "Escape") {
      event.preventDefault();
      detailsRef.current.open = false;
      detailsRef.current.querySelector("summary")?.focus();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = Array.from(
      detailsRef.current.querySelectorAll<HTMLElement>(
        'summary, a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((element) => element.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function handleToggle(event: SyntheticEvent<HTMLDetailsElement>) {
    setOpen(event.currentTarget.open);
  }

  return (
    <details
      ref={detailsRef}
      className="mobile-menu group relative ms-auto xl:hidden"
      onKeyDown={handleKeyDown}
      onToggle={handleToggle}
    >
      <summary
        aria-label={label}
        aria-controls="mobile-primary-navigation"
        aria-expanded={open}
        className="header-mobile-summary rounded-control border-line text-navy-900 focus-visible:outline-champagne-700 inline-flex min-h-11 cursor-pointer list-none items-center gap-2 border px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <span>{label}</span>
        <AnimatePresence initial={false} mode="wait">
          <m.span
            key={open ? "close" : "open"}
            aria-hidden="true"
            initial={reduceMotion ? false : { rotate: -90 }}
            animate={{ rotate: 0 }}
            exit={reduceMotion ? { rotate: 0 } : { rotate: 90 }}
            transition={{
              duration: reduceMotion ? 0 : motionTokens.duration.quick,
              ease: motionTokens.easing,
            }}
            className="inline-flex"
          >
            <AppIcon icon={open ? X : Menu} size={18} strokeWidth={1.75} />
          </m.span>
        </AnimatePresence>
      </summary>
      <nav
        id="mobile-primary-navigation"
        aria-label={navLabel}
        className="mobile-menu-panel max-h-menu-panel rounded-card border-line bg-surface shadow-menu absolute end-0 top-full z-50 mt-2 hidden w-72 grid-cols-1 gap-1 overflow-y-auto border p-3 text-start group-open:grid"
      >
        {children}
      </nav>
    </details>
  );
}
