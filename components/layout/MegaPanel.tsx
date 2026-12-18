"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import * as m from "motion/react-m";
import { useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/config/site";
import { content, getLocalizedPath } from "@/content";
import { AppIcon } from "@/components/ui";
import { ChevronRight, ArrowRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useDirection } from "@/lib/direction";
import { cn } from "@/lib/cn";
import type { RefObject } from "react";
import { motionTokens } from "@/lib/motion";

const serviceIcons: Record<string, LucideIcon> = {
  auslaenderrecht: Globe2,
  verkehrsrecht: CarFront,
  arbeitsrecht: BriefcaseBusiness,
  familienrecht: HeartHandshake,
  mietrecht: House,
  strafrecht: Scale,
};

import { Globe2, CarFront, BriefcaseBusiness, HeartHandshake, House, Scale } from "lucide-react";

// Dropdown timing. Tweak these values to change the hover forgiveness.
// openDelay : how long the pointer must rest on the trigger before opening
// closeDelay: how long after leaving trigger/panel before closing
export const megaTiming = {
  openDelay: 120,
  closeDelay: 350,
  transition: 0.22,
  slideY: -6,
} as const;

interface MegaPanelProps {
  locale: Locale;
  isOpen: boolean;
  onClose: () => void;
  triggerRef: RefObject<HTMLAnchorElement | null>;
  panelPosition: { top?: string; left?: string; right?: string; position: "absolute" };
  onPanelMouseEnter: () => void;
  onPanelMouseLeave: () => void;
  onAlign: (align: "start" | "end") => void;
  keyboardOpenRef: RefObject<boolean>;
}

export function MegaPanel({ locale, isOpen, onClose, triggerRef, panelPosition, onPanelMouseEnter, onPanelMouseLeave, onAlign, keyboardOpenRef }: MegaPanelProps) {
  const reduceMotion = useReducedMotion();
  const { rtl } = useDirection(locale);
  const data = content[locale];
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [align, setAlign] = useState<"start" | "end">("start");

  const services = data.services;
  const activeServiceId = services.find(
    (s) => pathname.includes(`/${s.slug}/`) || pathname.endsWith(`/${s.slug}`)
  )?.id;

  // Recompute alignment when the panel opens and on resize so it never
  // overflows the viewport (flips start <-> end).
  useEffect(() => {
    if (!isOpen) return;
    const compute = () => {
      const trigger = triggerRef.current;
      const panel = panelRef.current;
      if (!trigger || !panel) return;
      const tv = trigger.getBoundingClientRect();
      const pv = panel.getBoundingClientRect();
      const vw = window.innerWidth;
      let flip = false;
      if (rtl) {
        if (tv.right - pv.width < 8) flip = true;
      } else {
        if (tv.left + pv.width > vw - 8) flip = true;
      }
      setAlign(() => (flip ? "end" : "start"));
    };
    compute();
    window.addEventListener("resize", compute);
    return () => window.removeEventListener("resize", compute);
  }, [isOpen, rtl, triggerRef]);

  useEffect(() => {
    onAlign(align);
  }, [align, onAlign]);

  // Focus the first menu item when opened from the keyboard.
  useEffect(() => {
    if (!isOpen || !keyboardOpenRef.current) return;
    keyboardOpenRef.current = false;
    requestAnimationFrame(() => {
      firstLinkRef.current?.focus();
    });
  }, [isOpen, keyboardOpenRef]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        triggerRef.current?.focus();
      } else if (e.key === "ArrowDown" && hoveredIndex !== null && hoveredIndex < services.length - 1) {
        e.preventDefault();
        setHoveredIndex(hoveredIndex + 1);
        setFocusedIndex(hoveredIndex + 1);
      } else if (e.key === "ArrowUp" && hoveredIndex !== null && hoveredIndex > 0) {
        e.preventDefault();
        setHoveredIndex(hoveredIndex - 1);
        setFocusedIndex(hoveredIndex - 1);
      } else if (e.key === "Tab" && e.shiftKey && focusedIndex === 0) {
        e.preventDefault();
        onClose();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, hoveredIndex, focusedIndex, onClose, triggerRef, services.length]);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node) && triggerRef.current && !triggerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose, triggerRef]);

  const IconComponent = (id: string): LucideIcon =>
    serviceIcons[id] || Scale;

  return (
    <m.div
      ref={panelRef}
      role="menu"
      aria-label={data.nav.services}
      className="fixed top-full left-0 right-0 z-50"
      data-state={isOpen ? "open" : "closed"}
      style={{
        ...panelPosition,
        visibility: isOpen ? "visible" : "hidden",
        pointerEvents: isOpen ? "auto" : "none",
        transition: `visibility ${megaTiming.transition}s allow-discrete`,
      }}
      onMouseEnter={onPanelMouseEnter}
      onMouseLeave={onPanelMouseLeave}
      initial={reduceMotion ? false : { clipPath: "inset(0 0 100% 0)" }}
      animate={{ clipPath: reduceMotion ? "inset(0 0 0% 0)" : "inset(0 0 0% 0)" }}
      exit={reduceMotion ? { clipPath: "inset(0 0 100% 0)" } : { clipPath: "inset(0 0 100% 0)" }}
      transition={{ duration: motionTokens.duration.slow, ease: motionTokens.easing }}
    >
      {/* Invisible hover bridge: extends the trigger's hover area down to
            the panel so the pointer never leaves the hover zone when
            moving from the trigger into the panel. */}
      <span
        className="absolute left-0 right-0 bottom-full h-[10px] z-[60]"
        aria-hidden
        onMouseEnter={onPanelMouseEnter}
        onMouseLeave={onPanelMouseLeave}
      />
      <div
        className="relative bg-navy-950 border-b border-champagne-500/30 shadow-[0_30px_60px_-20px_rgba(15,32,55,0.4)]"
      >
        <div className="max-w-content mx-auto px-5 sm:px-8 lg:px-12 py-10 lg:py-16 grid lg:grid-cols-[1.2fr_2.8fr] gap-12">
          <div className="relative aspect-[4/3] min-h-[280px] max-h-[400px] overflow-hidden rounded-card">
            <m.div
              className="absolute inset-0 bg-navy-800"
              initial={reduceMotion ? false : { opacity: 0.4 }}
              animate={{ opacity: 0.6 }}
              transition={{ duration: motionTokens.duration.standard }}
            />
            {services.map((service, index) => {
              const Icon = IconComponent(service.id);
              return (
                <m.div
                  key={service.id}
                  className="absolute inset-0 flex items-center justify-center p-8"
                  initial={false}
                  animate={{
                    opacity: hoveredIndex === index || (hoveredIndex === null && index === 0) ? 1 : 0,
                  }}
                  transition={{
                    duration: motionTokens.duration.standard,
                    ease: motionTokens.easing,
                  }}
                >
                  <div className="relative w-full h-full">
                    <Icon
                      size={120}
                      strokeWidth={1}
                      className="text-champagne-500/30 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                    />
                    <div className="absolute inset-0 bg-gradient-to-br from-navy-900/80 via-navy-900/40 to-champagne-900/20" />
                    <div className="relative z-10 p-6 text-center text-paper">
                      <p className="tracking-eyebrow text-champagne-300 text-xs font-semibold uppercase mb-2">
                        {service.title}
                      </p>
                      <p className="font-serif text-2xl sm:text-3xl font-light leading-tight max-w-xs mx-auto">
                        {service.summary}
                      </p>
                    </div>
                  </div>
                </m.div>
              );
            })}
          </div>

          <div className="space-y-3">
            {services.map((service, index) => {
              const isActive =
                hoveredIndex === index ||
                activeServiceId === services[index]?.id ||
                (hoveredIndex === null && index === 0);
              const Icon = IconComponent(service.id);
              return (
                <Link
                  key={service.id}
                  href={getLocalizedPath(locale, service.id)}
                  role="menuitem"
                  tabIndex={isActive ? 0 : -1}
                  className={cn(
                    "group relative flex items-center gap-4 px-4 py-5 rounded-control transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    "hover:bg-navy-900/50 focus-visible:outline-2 focus-visible:outline-champagne-500 focus-visible:outline-offset-2"
                  )}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onFocus={() => setFocusedIndex(index)}
                  onBlur={() => setFocusedIndex(null)}
                  onClick={onClose}
                >
                  <m.span
                    className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500"
                    style={{
                      backgroundColor: isActive ? "rgb(154 125 79 / 0.2)" : "transparent",
                      borderColor: isActive ? "rgb(154 125 79)" : "transparent",
                      borderWidth: isActive ? "1px" : "0",
                    }}
                  >
                    <Icon
                      size={20}
                      strokeWidth={1.75}
                      className={cn("transition-all duration-500", isActive ? "text-champagne-400" : "text-champagne-500/50")}
                    />
                  </m.span>
                  <div className="flex-1 min-w-0 text-start">
                    <div className="flex items-center gap-3">
                      <m.span
                        className="font-serif text-xl font-normal transition-colors duration-300"
                        style={{ color: isActive ? "rgb(242 235 227)" : "rgb(194 177 149 / 0.7)" }}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </m.span>
                      <m.span
                        className="font-medium text-base transition-colors duration-300"
                        style={{ color: isActive ? "rgb(242 235 227)" : "rgb(194 177 149 / 0.7)" }}
                      >
                        {service.title}
                      </m.span>
                    </div>
                    <m.p
                      className="text-sm leading-6 mt-1 transition-colors duration-300 line-clamp-1"
                      style={{ color: isActive ? "rgb(194 177 149 / 0.6)" : "rgb(194 177 149 / 0.4)" }}
                    >
                      {service.summary}
                    </m.p>
                  </div>
                  <m.div
                    className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center border border-champagne-500/30 transition-all duration-500"
                    style={{
                      borderColor: isActive ? "rgb(154 125 79)" : "rgb(194 177 149 / 0.3)",
                      backgroundColor: isActive ? "rgb(154 125 79 / 0.1)" : "transparent",
                      transform: isActive ? "translateX(4px)" : "translateX(0)",
                    }}
                  >
                    <AppIcon
                      icon={rtl ? ChevronRight : ArrowRight}
                      size={16}
                      strokeWidth={1.75}
                      className={cn("transition-transform duration-500", isActive && "translate-x-1 rtl:-translate-x-1")}
                    />
                  </m.div>
                </Link>
              );
            })}
            <Link
              href={getLocalizedPath(locale, "services")}
              role="menuitem"
              className="group flex items-center gap-4 px-4 py-5 rounded-control transition-colors duration-300 hover:bg-navy-900/50 focus-visible:outline-2 focus-visible:outline-champagne-500 focus-visible:outline-offset-2"
              onClick={onClose}
            >
              <div className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center border border-champagne-500/30 transition-colors group-hover:border-champagne-500" />
              <div className="flex-1 text-start">
                <p className="font-medium text-base text-champagne-200 group-hover:text-champagne-100 transition-colors">
                  Alle Rechtsgebiete ansehen
                </p>
                <p className="text-sm text-champagne-500/50">Übersicht aller sechs Fachbereiche</p>
              </div>
              <AppIcon
                icon={rtl ? ChevronRight : ArrowRight}
                size={16}
                strokeWidth={1.75}
                className="text-champagne-500/50 group-hover:text-champagne-400 transition-all duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 rtl:rotate-180"
              />
            </Link>
          </div>
        </div>
      </div>
    </m.div>
  );
}
