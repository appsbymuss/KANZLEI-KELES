"use client";

import { useScroll, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { useReducedMotion } from "motion/react";
import { useDirection } from "@/lib/direction";
import type { Locale } from "@/config/site";

export function ScrollProgress({ locale }: { locale: Locale }) {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const { rtl } = useDirection(locale);
  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <m.div
      aria-hidden="true"
      className="absolute bottom-0 start-0 h-0.5 w-full origin-start bg-champagne-500 rtl:origin-end"
      style={{
        scaleX: reduceMotion ? 1 : scaleX,
        transformOrigin: rtl ? "right" : "left",
      }}
    />
  );
}