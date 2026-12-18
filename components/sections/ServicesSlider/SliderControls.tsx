"use client";

import * as m from "motion/react-m";
import { useMotionValue, useReducedMotion, useSpring } from "motion/react";
import type { Locale } from "@/config/site";

interface SliderControlsProps {
  locale: Locale;
  pageCount: number;
  activePage: number;
  ready: boolean;
  copy: {
    prev: string;
    next: string;
    goTo: string;
  };
  onSelectPage: (page: number) => void;
  onPrevious: () => void;
  onNext: () => void;
}

function ArrowButton({
  direction,
  label,
  onClick,
}: {
  direction: "previous" | "next";
  label: string;
  onClick: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 240, damping: 22, mass: 0.35 });
  const springY = useSpring(y, { stiffness: 240, damping: 22, mass: 0.35 });

  function moveMagnet(event: React.PointerEvent<HTMLButtonElement>) {
    if (reduceMotion || event.pointerType !== "mouse") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;
    const bounds = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - bounds.left - bounds.width / 2) * 0.12);
    y.set((event.clientY - bounds.top - bounds.height / 2) * 0.12);
  }

  return (
    <m.button
      type="button"
      className="service-slider__arrow-button group border-gold-600 text-navy-800 focus-visible:outline-gold-700 flex size-11 min-h-11 min-w-11 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-3"
      style={{ x: reduceMotion ? 0 : springX, y: reduceMotion ? 0 : springY }}
      aria-label={label}
      onClick={onClick}
      onPointerMove={moveMagnet}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      <svg
        className={`service-slider__arrow-icon size-5 rtl:rotate-180 ${direction === "previous" ? "service-slider__arrow-icon--previous" : "service-slider__arrow-icon--next"}`}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        {direction === "previous" ? (
          <path d="m15 5-7 7 7 7" />
        ) : (
          <path d="m9 5 7 7-7 7" />
        )}
      </svg>
    </m.button>
  );
}

export function SliderControls({
  locale,
  pageCount,
  activePage,
  ready,
  copy,
  onSelectPage,
  onPrevious,
  onNext,
}: SliderControlsProps) {
  return (
    <div
      className="service-slider__controls flex min-h-11 items-center justify-between gap-6"
      aria-hidden={!ready || undefined}
      style={{ visibility: ready ? "visible" : "hidden" }}
    >
      <div
        className="flex min-h-11 items-center gap-1"
        role="group"
        aria-label={copy.goTo.replace("{n}", "").trim()}
      >
        {Array.from({ length: pageCount }, (_, page) => (
          <button
            key={page}
            type="button"
            className="focus-visible:outline-gold-700 flex min-h-11 min-w-10 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-1"
            aria-label={copy.goTo.replace(
              "{n}",
              new Intl.NumberFormat(locale).format(page + 1),
            )}
            aria-current={page === activePage ? "page" : undefined}
            onClick={() => onSelectPage(page)}
          >
            <span
              className={`service-slider__segment block h-[2px] transition-[width,background-color] duration-300 ${page === activePage ? "bg-gold-700 w-9" : "w-5 bg-neutral-500"}`}
              aria-hidden="true"
            />
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <ArrowButton
          direction="previous"
          label={copy.prev}
          onClick={onPrevious}
        />
        <ArrowButton direction="next" label={copy.next} onClick={onNext} />
      </div>
    </div>
  );
}
