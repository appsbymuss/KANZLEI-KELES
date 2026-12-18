"use client";

import { useEffect, useRef, useState } from "react";
import * as m from "motion/react-m";
import { useReducedMotion, useMotionValue, useSpring } from "motion/react";
import { cn } from "@/lib/cn";
import type { Locale } from "@/config/site";
import { content } from "@/content";
import { AUTOPLAY_INTERVAL, TRANSITION_DURATION } from "@/content/hero";

interface HeroProgressProps {
  activeIndex: number;
  count: number;
  locale: Locale;
  rtl: boolean;
  reduceMotion: boolean;
  isTransitioning: boolean;
  transitionDuration: number;
  className?: string;
}

export function HeroProgress({
  activeIndex,
  count,
  locale,
  rtl,
  reduceMotion,
  isTransitioning,
  transitionDuration,
  className,
}: HeroProgressProps) {
  const ui = content[locale].ui;
  const reduceMotionPref = useReducedMotion() ?? false;
  const isReduced = reduceMotion || reduceMotionPref;

  // Progress motion value (0 to 1 over the slide duration)
  const progress = useMotionValue(0);
  const springConfig = { stiffness: isReduced ? 1000 : 50, damping: isReduced ? 100 : 30, mass: 0.8 } as const;
  const progressSpring = useSpring(progress, springConfig);

  // Rolling counter digits
  const [currentSlide, setCurrentSlide] = useState(activeIndex + 1);

  // Start/reset progress animation
  const startProgress = () => {
    if (isReduced) {
      progress.set(0);
      progress.jump(1);
      return;
    }
    progress.set(0);
    // Animate to 1 over AUTOPLAY_INTERVAL via spring config
    progress.set(1);
  };

  const resetProgress = () => {
    progress.set(0);
  };

  // Update progress on slide change
  useEffect(() => {
    if (isTransitioning) {
      resetProgress();
    } else {
      startProgress();
    }
  }, [activeIndex, isTransitioning]);

  // Update counter with rolling animation
  useEffect(() => {
    setCurrentSlide(activeIndex + 1);
  }, [activeIndex]);

  // Segment fill direction
  const fillDirection = rtl ? "right" : "left";
  const segmentWidth = 100 / count;

  return (
    <div
      className={cn(
        "relative",
        "flex items-center gap-3",
        className,
      )}
      role="group"
      aria-label={ui.hero?.progressLabel ?? "Slideshow-Fortschritt"}
      aria-live="off"
    >
      {/* Segment progress bars */}
      <div
        className={cn(
          "relative flex items-center gap-1.5",
          "h-1.5",
          "w-full max-w-[320px]",
          rtl ? "flex-row-reverse" : "flex-row",
        )}
        role="progressbar"
        aria-valuenow={Math.round(progressSpring.get() * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={ui.hero?.progressAriaLabel ?? "Folie-Fortschritt"}
      >
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            className={cn(
              "relative flex-1 h-full rounded-sm overflow-hidden",
              "bg-champagne-500/10 border border-champagne-500/20",
              "hover:border-champagne-500/40 hover:bg-champagne-500/20",
              "focus-visible:outline-2 focus-visible:outline-champagne-500 focus-visible:outline-offset-1",
              "transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
              "touch-manipulation min-h-[44px] min-w-[44px]",
              i === activeIndex && "z-10",
            )}
            onClick={() => {
              // This will be handled by parent via onSegmentClick if needed
              // For now, we emit a custom event
              window.dispatchEvent(new CustomEvent("hero-segment-click", { detail: { index: i } }));
            }}
            aria-label={`${ui.hero?.slideLabel ?? "Folie"} ${i + 1} ${ui.hero?.ofLabel ?? "von"} ${count}`}
            aria-current={i === activeIndex ? "true" : "false"}
            aria-disabled={isReduced ? "true" : "false"}
          >
            {/* Fill bar */}
            <m.div
              className="absolute inset-y-0 h-full rounded-sm"
              style={{
                width: i < activeIndex
                  ? "100%"
                  : i === activeIndex
                  ? `${progressSpring.get() * 100}%`
                  : "0%",
                transformOrigin: rtl ? "right" : "left",
                background: i === activeIndex
                  ? "linear-gradient(90deg, #9A7D4F 0%, #AE9772 100%)"
                  : "linear-gradient(90deg, #9A7D4F 0%, #AE9772 100%)",
                opacity: i <= activeIndex ? 1 : 0.3,
                transition: `width ${isReduced ? 0 : AUTOPLAY_INTERVAL}ms linear, opacity 300ms ease`,
              }}
              aria-hidden="true"
            />
            {/* Segment number */}
            <span
              className={cn(
                "absolute -top-7 start-1/2 -translate-x-1/2 text-[10px] font-mono tabular-nums",
                "text-champagne-500/70",
                "transition-opacity duration-200",
                i === activeIndex ? "opacity-100 text-champagne-300" : "opacity-60",
                rtl && "start-auto end-1/2 translate-x-1/2",
              )}
              aria-hidden="true"
            >
              {String(i + 1).padStart(2, "0")}
            </span>
          </button>
        ))}
      </div>

      {/* Counter display: "01 / 05" with rolling digits */}
      <div
        className={cn(
          "flex items-center gap-1.5 font-mono tabular-nums text-xs",
          "text-champagne-300",
          "min-w-[4.5rem]",
          rtl ? "flex-row-reverse" : "flex-row",
        )}
        aria-hidden="true"
      >
        <m.span
          className="relative overflow-hidden h-5 w-7"
          animate={{ y: 0 }}
        >
          {Array.from({ length: 10 }, (_, i) => (
            <span
              key={i}
              className="absolute w-full h-full flex items-center justify-center"
              style={{ transform: `translateY(${(-currentSlide + 1 + i) * 100}%)` }}
            >
              {String(i).padStart(2, "0")}
            </span>
          ))}
        </m.span>
        <span className="text-champagne-500/50" aria-hidden="true">/</span>
        <span className="w-7 text-end tabular-nums" aria-hidden="true">
          {String(count).padStart(2, "0")}
        </span>
      </div>

      {/* Listen for segment clicks from parent */}
      <style jsx>{`
        @keyframes roll-digit {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .digit-roll {
          animation: roll-digit 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>
    </div>
  );
}

/** Segment click handler - to be used by parent */
export function useHeroProgressSegmentClick(onSegmentClick: (index: number) => void) {
  useEffect(() => {
    const handler = (e: CustomEvent) => onSegmentClick(e.detail.index);
    window.addEventListener("hero-segment-click", handler as EventListener);
    return () => window.removeEventListener("hero-segment-click", handler as EventListener);
  }, [onSegmentClick]);
}