"use client";

import * as m from "motion/react-m";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { motionTokens } from "@/lib/motion";

interface MobileMenuButtonProps {
  isOpen: boolean;
  onClick: () => void;
  ariaLabel: string;
  ariaControls: string;
}

export function MobileMenuButton({
  isOpen,
  onClick,
  ariaLabel,
  ariaControls,
}: MobileMenuButtonProps) {
  const reduceMotion = useReducedMotion();

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-controls={ariaControls}
      aria-expanded={isOpen}
      onClick={onClick}
      className={cn(
        "relative inline-flex h-11 w-11 items-center justify-center rounded-control",
        "bg-champagne-50 text-navy-900 border border-champagne-200",
        "hover:bg-champagne-100 focus-visible:outline-2 focus-visible:outline-champagne-700",
        "transition-colors duration-200"
      )}
    >
      <span className="sr-only">{ariaLabel}</span>

      <AnimatePresence mode="wait">
        {!isOpen && (
          <m.div
            key="hamburger"
            initial={reduceMotion ? false : { opacity: 0, rotate: -90 }}
            animate={{ opacity: 1, rotate: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, rotate: 90 }}
            transition={{
              duration: reduceMotion ? 0.01 : motionTokens.duration.standard,
              ease: motionTokens.easing,
            }}
            className="relative h-5 w-6 flex flex-col items-center justify-between"
            aria-hidden="true"
          >
            <m.span
              className="absolute w-full h-0.5 bg-current origin-center rounded-full"
              style={{ top: 0 }}
              initial={reduceMotion ? false : { scaleX: 0, x: "50%" }}
              animate={{ scaleX: 1, x: 0 }}
              exit={reduceMotion ? { scaleX: 0 } : { scaleX: 0, x: "-50%" }}
              transition={{
                duration: reduceMotion ? 0.01 : motionTokens.duration.standard,
                ease: motionTokens.easing,
              }}
            />
            <m.span
              className="absolute w-full h-0.5 bg-current origin-center rounded-full"
              style={{ top: "50%", transform: "translateY(-50%)" }}
              initial={reduceMotion ? false : { scaleX: 0, x: "50%" }}
              animate={{ scaleX: 1, x: 0 }}
              exit={reduceMotion ? { scaleX: 0 } : { scaleX: 0, x: "-50%" }}
              transition={{
                duration: reduceMotion ? 0.01 : motionTokens.duration.standard,
                ease: motionTokens.easing,
                delay: reduceMotion ? 0 : motionTokens.stagger.short,
              }}
            />
            <m.span
              className="absolute w-full h-0.5 bg-current origin-center rounded-full"
              style={{ bottom: 0 }}
              initial={reduceMotion ? false : { scaleX: 0, x: "50%" }}
              animate={{ scaleX: 1, x: 0 }}
              exit={reduceMotion ? { scaleX: 0 } : { scaleX: 0, x: "-50%" }}
              transition={{
                duration: reduceMotion ? 0.01 : motionTokens.duration.standard,
                ease: motionTokens.easing,
                delay: reduceMotion ? 0 : motionTokens.stagger.short * 2,
              }}
            />
          </m.div>
        )}
        {isOpen && (
          <m.div
            key="close"
            initial={reduceMotion ? false : { opacity: 0, rotate: 90 }}
            animate={{ opacity: 1, rotate: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, rotate: -90 }}
            transition={{
              duration: reduceMotion ? 0.01 : motionTokens.duration.standard,
              ease: motionTokens.easing,
            }}
            className="relative h-5 w-5"
            aria-hidden="true"
          >
            <m.span
              className="absolute w-full h-0.5 bg-current origin-center rounded-full"
              style={{ top: "50%", transform: "translateY(-50%) rotate(45deg)" }}
              initial={reduceMotion ? false : { scaleX: 0, rotate: 45 }}
              animate={{ scaleX: 1, rotate: 45 }}
              exit={reduceMotion ? { scaleX: 0 } : { scaleX: 0, rotate: 0 }}
              transition={{
                duration: reduceMotion ? 0.01 : motionTokens.duration.standard,
                ease: motionTokens.easing,
              }}
            />
            <m.span
              className="absolute w-full h-0.5 bg-current origin-center rounded-full"
              style={{ top: "50%", transform: "translateY(-50%) rotate(-45deg)" }}
              initial={reduceMotion ? false : { scaleX: 0, rotate: -45 }}
              animate={{ scaleX: 1, rotate: -45 }}
              exit={reduceMotion ? { scaleX: 0 } : { scaleX: 0, rotate: 0 }}
              transition={{
                duration: reduceMotion ? 0.01 : motionTokens.duration.standard,
                ease: motionTokens.easing,
                delay: reduceMotion ? 0 : motionTokens.stagger.short,
              }}
            />
          </m.div>
        )}
      </AnimatePresence>
    </button>
  );
}