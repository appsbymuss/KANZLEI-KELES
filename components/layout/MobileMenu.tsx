"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import * as m from "motion/react-m";
import { AnimatePresence, useReducedMotion } from "motion/react";
import type { Locale } from "@/config/site";
import { content, getLocalizedPath } from "@/content";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { ButtonLink } from "@/components/ui";
import { AppIcon } from "@/components/ui";
import { Phone, Mail, MessageCircle, ChevronDown, ChevronRight } from "lucide-react";
import { useDirection } from "@/lib/direction";
import { motionTokens } from "@/lib/motion";
import { site } from "@/config/site";
import { cn } from "@/lib/cn";
import { CornerMotif } from "@/components/ui/CornerMotif";
import { GrainOverlay } from "@/components/ui/GrainOverlay";

interface MobileMenuProps {
  locale: Locale;
  isOpen: boolean;
  onClose: () => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
}

const serviceIcons: Record<string, React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>> = {
  auslaenderrecht: () => <Globe2 />,
  verkehrsrecht: () => <CarFront />,
  arbeitsrecht: () => <BriefcaseBusiness />,
  familienrecht: () => <HeartHandshake />,
  mietrecht: () => <House />,
  strafrecht: () => <Scale />,
};

import { Globe2, CarFront, BriefcaseBusiness, HeartHandshake, House, Scale } from "lucide-react";

export function MobileMenu({ locale, isOpen, onClose, triggerRef }: MobileMenuProps) {
  const reduceMotion = useReducedMotion();
  const { rtl } = useDirection(locale);
  const data = content[locale];
  const nav = data.nav;
  const ui = data.ui;
  const [expandedService, setExpandedService] = useState<string | null>(null);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const menuRef = useRef<HTMLDivElement>(null);
  const services = data.services;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        triggerRef.current?.focus();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setFocusedIndex((prev) => {
          const maxIndex = services.length + 4; // services + downloads + about + contact + cta
          return Math.min(prev + 1, maxIndex);
        });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setFocusedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === "Enter" && focusedIndex >= 0) {
        e.preventDefault();
        // Handle enter on focused item
      } else if (e.key === "Tab" && e.shiftKey && focusedIndex === 0) {
        e.preventDefault();
        onClose();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose, triggerRef, services.length]);

  useEffect(() => {
    if (isOpen && !reduceMotion) {
      const lenis = window.__lenis;
      if (lenis) lenis.stop();
      return () => {
        if (lenis) lenis.start();
      };
    }
  }, [isOpen, reduceMotion]);

  const handleServiceClick = (serviceId: string) => {
    if (expandedService === serviceId) {
      setExpandedService(null);
    } else {
      setExpandedService(serviceId);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <m.div
        className="fixed inset-0 z-[60] flex"
        role="dialog"
        aria-modal="true"
        aria-label={ui.mainNavigation}
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduceMotion ? 0.01 : motionTokens.duration.standard }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <GrainOverlay />
        <CornerMotif className="pointer-events-none absolute end-0 top-0 h-64 w-64 text-champagne-300 opacity-60 md:h-96 md:w-96" />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute end-watermark-end top-watermark-top select-none font-secondary text-watermark leading-none text-paper/5"
        >
          KK
        </span>

        <m.div
          ref={menuRef}
          className="relative z-10 w-full max-w-lg ms-auto flex flex-col bg-navy-950"
          initial={reduceMotion ? false : { clipPath: "circle(0% at 100% 0%)" }}
          animate={{ clipPath: "circle(150% at 100% 0%)" }}
          exit={reduceMotion ? { clipPath: "circle(0% at 100% 0%)" } : { clipPath: "circle(0% at 100% 0%)" }}
          transition={{
            duration: reduceMotion ? 0.01 : motionTokens.duration.cinematic,
            ease: [0.16, 1, 0.3, 1] as const,
          }}
        >
          <div className="flex flex-col flex-1 overflow-y-auto px-6 py-10 pb-20 sm:px-8 lg:px-12">
            <nav aria-label={ui.mainNavigation} className="space-y-1">
              <Link
                href={getLocalizedPath(locale, "home")}
                className={cn(
                  "block py-4 px-2 font-primary text-2xl sm:text-3xl lg:text-4xl font-light leading-tight tracking-tight",
                  "text-paper hover:text-champagne-200 transition-colors duration-300",
                  focusedIndex === 0 && "text-champagne-300"
                )}
                onClick={onClose}
                onFocus={() => setFocusedIndex(0)}
              >
                {nav.home}
              </Link>

              <div className="border-t border-champagne-500/20 my-4" />

              {services.map((service, index) => {
                const IconComponent = serviceIcons[service.id] || (() => <Scale />);
                const isExpanded = expandedService === service.id;
                const linkIndex = index + 1;
                return (
                  <div key={service.id} className="space-y-2">
                    <button
                      type="button"
                      className={cn(
                        "w-full flex items-center justify-between gap-4 py-4 px-2 font-primary text-2xl sm:text-3xl lg:text-4xl font-light leading-tight tracking-tight",
                        "text-paper hover:text-champagne-200 transition-colors duration-300",
                        focusedIndex === linkIndex && "text-champagne-300"
                      )}
                      onClick={() => handleServiceClick(service.id)}
                      onFocus={() => setFocusedIndex(linkIndex)}
                      aria-expanded={isExpanded}
                      aria-controls={`mobile-sub-${service.id}`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <m.span
                          className="shrink-0 font-primary text-xl font-normal transition-colors duration-300"
                          style={{ color: isExpanded ? "rgb(194 177 149)" : "rgb(242 235 227)" }}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </m.span>
                        <span>{service.title}</span>
                      </span>
                      <m.div
                        className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center border border-champagne-500/30 transition-all duration-500"
                        style={{
                          borderColor: isExpanded ? "rgb(154 125 79)" : "rgb(194 177 149 / 0.3)",
                          backgroundColor: isExpanded ? "rgb(154 125 79 / 0.1)" : "transparent",
                          transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                        }}
                        aria-hidden="true"
                      >
                        <AppIcon
                          icon={rtl ? ChevronRight : ChevronDown}
                          size={16}
                          strokeWidth={1.75}
                        />
                      </m.div>
                    </button>

                    <AnimatePresence>
                      {isExpanded && (
                        <m.div
                          id={`mobile-sub-${service.id}`}
                          className="pl-14 space-y-2 pb-2 border-s border-champagne-500/20 rtl:border-e rtl:border-s-0"
                          initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                          transition={{ duration: motionTokens.duration.standard, ease: motionTokens.easing }}
                        >
                          {service.subservices.map((sub) => (
                            <Link
                              key={sub.anchor}
                              href={getLocalizedPath(locale, service.id) + `#${sub.anchor}`}
                              className="block py-3 px-2 text-base font-medium text-champagne-500/70 hover:text-champagne-200 transition-colors duration-200"
                              onClick={onClose}
                            >
                              {sub.title}
                            </Link>
                          ))}
                        </m.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}

              <div className="border-t border-champagne-500/20 my-4" />

              <Link
                href={getLocalizedPath(locale, "downloads")}
                className={cn(
                  "block py-4 px-2 font-primary text-2xl sm:text-3xl lg:text-4xl font-light leading-tight tracking-tight",
                  "text-paper hover:text-champagne-200 transition-colors duration-300",
                  focusedIndex === services.length + 1 && "text-champagne-300"
                )}
                onClick={onClose}
                onFocus={() => setFocusedIndex(services.length + 1)}
              >
                {nav.downloads}
              </Link>

              <Link
                href={getLocalizedPath(locale, "about")}
                className={cn(
                  "block py-4 px-2 font-primary text-2xl sm:text-3xl lg:text-4xl font-light leading-tight tracking-tight",
                  "text-paper hover:text-champagne-200 transition-colors duration-300",
                  focusedIndex === services.length + 2 && "text-champagne-300"
                )}
                onClick={onClose}
                onFocus={() => setFocusedIndex(services.length + 2)}
              >
                {nav.about}
              </Link>

              <Link
                href={getLocalizedPath(locale, "contact")}
                className={cn(
                  "block py-4 px-2 font-primary text-2xl sm:text-3xl lg:text-4xl font-light leading-tight tracking-tight",
                  "text-paper hover:text-champagne-200 transition-colors duration-300",
                  focusedIndex === services.length + 3 && "text-champagne-300"
                )}
                onClick={onClose}
                onFocus={() => setFocusedIndex(services.length + 3)}
              >
                {nav.contact}
              </Link>
            </nav>

            <div className="mt-8 pt-8 border-t border-champagne-500/20 space-y-6">
              <div>
                <p className="tracking-eyebrow text-champagne-500/70 text-xs font-semibold uppercase mb-4">
                  {nav.languages}
                </p>
                <LanguageSwitcher locale={locale} />
              </div>

              <div className="space-y-3">
                <a
                  href={`tel:${site.phone.replaceAll(" ", "")}`}
                  className="flex items-center gap-3 text-base font-medium text-paper hover:text-champagne-200 transition-colors duration-200"
                >
                  <AppIcon icon={Phone} size={20} strokeWidth={1.75} className="text-champagne-500" />
                  {site.phone}
                </a>
                <a
                  href={`mailto:${site.email}`}
                  className="flex items-center gap-3 text-base font-medium text-paper hover:text-champagne-200 transition-colors duration-200"
                >
                  <AppIcon icon={Mail} size={20} strokeWidth={1.75} className="text-champagne-500" />
                  {site.email}
                </a>
                <a
                  href={`https://wa.me/${site.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 text-base font-medium text-paper hover:text-champagne-200 transition-colors duration-200"
                >
                  <AppIcon icon={MessageCircle} size={20} strokeWidth={1.75} className="text-champagne-500" />
                  WhatsApp
                </a>
              </div>

              <ButtonLink
                href={getLocalizedPath(locale, "contact")}
                variant="primary"
                size="lg"
                className="w-full mt-4"
                onClick={onClose}
              >
                {nav.appointment}
                <AppIcon
                  icon={rtl ? ChevronRight : ChevronRight}
                  size={18}
                  strokeWidth={1.75}
                  className="rtl:rotate-180"
                />
              </ButtonLink>
            </div>
          </div>
        </m.div>
      </m.div>
    </AnimatePresence>
  );
}