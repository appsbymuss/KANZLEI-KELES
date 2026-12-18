"use client";

import * as m from "motion/react-m";
import { useReducedMotion } from "motion/react";
import { Magnetic } from "@/components/motion/MotionElements";
import { AppIcon } from "@/components/ui";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { motionTokens } from "@/lib/motion";
import type { Locale } from "@/config/site";
import { content } from "@/content";

function PlayIcon({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M7 5v14l12-7z" />
    </svg>
  );
}

function PauseIcon({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
    </svg>
  );
}

interface HeroControlsProps {
  prev: () => void;
  next: () => void;
  disabledPrev: boolean;
  disabledNext: boolean;
  locale: Locale;
  rtl: boolean;
  reduceMotion: boolean;
  autoplayPaused: boolean;
  onToggleAutoplay: () => void;
  className?: string;
}

export function HeroControls({
  prev,
  next,
  disabledPrev,
  disabledNext,
  locale,
  rtl,
  reduceMotion,
  autoplayPaused,
  onToggleAutoplay,
  className,
}: HeroControlsProps) {
  const ui = content[locale].ui;
  const reduceMotionPref = useReducedMotion() ?? false;

  const prevIcon = rtl ? ChevronRight : ChevronLeft;
  const nextIcon = rtl ? ChevronLeft : ChevronRight;

  const buttonClass = cn(
    "relative flex h-10 w-10 min-h-0 min-w-0 items-center justify-center rounded-full",
    "relative flex h-10 w-10 min-h-0 min-w-0 items-center justify-center rounded-full",
    "border-2 border-[#AE9772]/50 bg-gradient-to-br from-[#AE9772]/20 to-[#9A7D4F]/10 backdrop-blur-sm text-[#AE9772]",
    "hover:border-[#C2B195] hover:bg-gradient-to-br hover:from-[#AE9772]/30 hover:to-[#9A7D4F]/20 hover:shadow-[0_0_30px_rgba(154,125,79,0.4)] hover:scale-105",
    "focus-visible:outline-2 focus-visible:outline-[#AE9772] focus-visible:outline-offset-2",
    "transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
    "disabled:opacity-30 disabled:pointer-events-none",
    reduceMotion && "transition-none",
  );

  const playPauseClass = cn(
    buttonClass,
    "h-11 w-11",
    autoplayPaused ? "hover:bg-[#AE9772]/20" : "hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400",
  );

  return (
    <div
      className={cn("flex items-center gap-2", className)}
      role="group"
      aria-label={ui.hero?.controlsLabel ?? "Slideshow-Steuerung"}
    >
      {/* Previous button */}
      <Magnetic strength={5}>
        <button
          type="button"
          className={buttonClass}
          onClick={prev}
          disabled={disabledPrev || reduceMotionPref}
          aria-label={ui.hero?.prevLabel ?? "Vorherige Folie"}
          aria-disabled={disabledPrev || reduceMotionPref}
        >
          <AppIcon icon={prevIcon} size={18} strokeWidth={1.75} className="text-[#AE9772] group-hover:text-[#C2B195] transition-colors group-hover:translate-x-[-2px] rtl:group-hover:translate-x-[2px]" />
          <span className="sr-only">{ui.hero?.prevLabel ?? "Vorherige"}</span>
        </button>
      </Magnetic>

      {/* Play/Pause button */}
      <Magnetic strength={5}>
        <button
          type="button"
          className={playPauseClass}
          onClick={onToggleAutoplay}
          aria-label={autoplayPaused ? (ui.hero?.playLabel ?? "Autoplay starten") : (ui.hero?.pauseLabel ?? "Autoplay pausieren")}
          aria-pressed={!autoplayPaused}
        >
          {autoplayPaused ? (
            <PlayIcon className="h-5 w-5 text-[#AE9772] group-hover:text-[#C2B195] group-hover:scale-110 transition-all duration-300" />
          ) : (
            <PauseIcon className="h-5 w-5 text-[#AE9772] group-hover:text-[#C2B195]" />
          )}
          <span className="sr-only">{autoplayPaused ? (ui.hero?.playLabel ?? "Starten") : (ui.hero?.pauseLabel ?? "Pausieren")}</span>
        </button>
      </Magnetic>

      {/* Next button */}
      <Magnetic strength={5}>
        <button
          type="button"
          className={buttonClass}
          onClick={next}
          disabled={disabledNext || reduceMotionPref}
          aria-label={ui.hero?.nextLabel ?? "Nächste Folie"}
          aria-disabled={disabledNext || reduceMotionPref}
        >
          <AppIcon icon={nextIcon} size={18} strokeWidth={1.75} className="text-[#AE9772] group-hover:text-[#C2B195] transition-colors group-hover:translate-x-[2px] rtl:group-hover:translate-x-[-2px]" />
          <span className="sr-only">{ui.hero?.nextLabel ?? "Nächste"}</span>
        </button>
      </Magnetic>

      {/* Reduced motion notice */}
      {(reduceMotion || reduceMotionPref) && (
        <span className="!text-[#AE9772]/60 text-xs font-medium hidden sm:inline-flex items-center gap-1">
          <PauseIcon className="h-3 w-3" />
          {ui.hero?.reducedMotionLabel ?? "Autoplay deaktiviert"}
        </span>
      )}
    </div>
  );
}
