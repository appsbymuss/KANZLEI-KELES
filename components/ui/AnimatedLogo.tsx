"use client";

/* eslint-disable react-hooks/set-state-in-effect */

import * as m from "motion/react-m";
import { useEffect, useState, useCallback } from "react";
import { cn } from "@/lib/cn";
import { motionTokens } from "@/lib/motion";

const STORAGE_KEY = "kanzlei-keles-logo-drawn";

export function AnimatedLogo({
  variant = "default",
  className,
  ariaLabel,
}: {
  variant?: "default" | "light";
  className?: string;
  ariaLabel?: string;
}) {
  const [hasDrawn, setHasDrawn] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [mounted, setMounted] = useState(false);

  const handleReduceMotionChange = useCallback((e: MediaQueryListEvent) => {
    setReduceMotion(e.matches);
  }, []);

  useEffect(() => {
    setMounted(true);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(media.matches);
    try {
      const drawn = window.localStorage.getItem(STORAGE_KEY);
      setHasDrawn(drawn === "true");
    } catch {
      setHasDrawn(false);
    }
    media.addEventListener("change", handleReduceMotionChange);
    return () => media.removeEventListener("change", handleReduceMotionChange);
  }, [handleReduceMotionChange]);

  useEffect(() => {
    if (!mounted) return;
    if (reduceMotion) {
      setHasDrawn(true);
      return;
    }
    if (hasDrawn) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, "true");
      } catch {
        // Ignore storage errors
      }
      setHasDrawn(true);
    }, motionTokens.duration.cinematic * 1000);
    return () => window.clearTimeout(timer);
  }, [mounted, reduceMotion, hasDrawn]);

  const isLight = variant === "light";
  const strokeColor = isLight ? "#C2B195" : "#9A7D4F";
  const fillColor = isLight ? "#F2EBE3" : "#0F2037";

  // Server-side render: static SVG with fully drawn logo (no animation)
  // This avoids hydration mismatch because server and client initial render match
  if (!mounted) {
    return (
      <svg
        role="img"
        aria-label={ariaLabel ?? "Kanzlei Keles"}
        viewBox="0 0 360 92"
        className={cn("h-10 w-auto max-w-40 sm:h-12 sm:max-w-none", className)}
        fill="none"
      >
        <title>Kanzlei Keles</title>
        <g stroke={strokeColor} strokeWidth="2" fill="none">
          <path d="M4 8h76v76h-76v-76" />
        </g>
        <text x="15" y="58" fill={fillColor} fontFamily="Georgia, serif" fontSize="42" fontWeight="500" letterSpacing="-3">KK</text>
        <text x="98" y="43" fill={fillColor} fontFamily="Georgia, serif" fontSize="22" letterSpacing="3">KANZLEI</text>
        <text x="98" y="70" fill={fillColor} fontFamily="Georgia, serif" fontSize="22" letterSpacing="3">KELES</text>
      </svg>
    );
  }

  // Client-side: animated version
  return (
    <svg
      role="img"
      aria-label={ariaLabel ?? "Kanzlei Keles"}
      viewBox="0 0 360 92"
      className={cn("h-10 w-auto max-w-40 sm:h-12 sm:max-w-none", className)}
      fill="none"
    >
      <title>Kanzlei Keles</title>
      <defs>
        <path
          id="kk-monogram-path"
          d="M15 58 Q15 40 30 40 Q45 40 45 58 M45 58 Q45 76 30 76 Q15 76 15 58"
          stroke={strokeColor}
          strokeWidth="2"
          fill="none"
        />
        <path
          id="kk-frame-path"
          d="M4 8h76v76h-76v-76"
          stroke={strokeColor}
          strokeWidth="2"
          fill="none"
        />
      </defs>

      <g stroke={strokeColor} strokeWidth="2" fill="none">
        <m.path
          d="M4 8h76v76h-76v-76"
          initial={hasDrawn || reduceMotion ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: reduceMotion ? 0.01 : motionTokens.duration.cinematic,
            ease: motionTokens.easing,
          }}
        />
      </g>

      <m.text
        x={15}
        y={58}
        fill={fillColor}
        fontFamily="Georgia, serif"
        fontSize={42}
        fontWeight={500}
        letterSpacing="-3"
        initial={hasDrawn || reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: reduceMotion ? 0 : motionTokens.duration.cinematic * 0.6,
          duration: motionTokens.duration.standard,
          ease: motionTokens.easing,
        }}
      >
        KK
      </m.text>

      <m.text
        x={98}
        y={43}
        fill={fillColor}
        fontFamily="Georgia, serif"
        fontSize={22}
        letterSpacing="3"
        initial={hasDrawn || reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: reduceMotion ? 0 : motionTokens.duration.cinematic * 0.7,
          duration: motionTokens.duration.standard,
          ease: motionTokens.easing,
        }}
      >
        KANZLEI
      </m.text>

      <m.text
        x={98}
        y={70}
        fill={fillColor}
        fontFamily="Georgia, serif"
        fontSize={22}
        letterSpacing="3"
        initial={hasDrawn || reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: reduceMotion ? 0 : motionTokens.duration.cinematic * 0.8,
          duration: motionTokens.duration.standard,
          ease: motionTokens.easing,
        }}
      >
        KELES
      </m.text>
    </svg>
  );
}