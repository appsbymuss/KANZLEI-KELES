"use client";

import { useAnimationControls, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useState } from "react";
import type { Locale } from "@/config/site";
import { content } from "@/content";

export function PracticeMarquee({ locale }: { locale: Locale }) {
  const reduceMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const controls = useAnimationControls();
  const services = content[locale].services;
  const rtl = locale === "ar";

  useEffect(() => {
    if (reduceMotion) {
      controls.set({ x: 0 });
      return;
    }
    if (paused) {
      controls.stop();
      return;
    }
    void controls.start({
      x: rtl ? ["0%", "50%"] : ["0%", "-50%"],
      transition: { duration: 72, ease: "linear", repeat: Infinity, repeatType: "loop" },
    });
    return () => controls.stop();
  }, [controls, paused, reduceMotion, rtl]);

  return (
    <div
      className="overflow-hidden border-y border-champagne-500/40 bg-navy-950 py-5 text-cream"
      role="region"
      aria-label={content[locale].nav.services}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
      }}
    >
      <m.div
        className="flex w-max items-center"
        initial={false}
        animate={controls}
        style={{ direction: rtl ? "rtl" : "ltr" }}
      >
        {[0, 1].map((_, copyIndex) => (
          <div className="flex shrink-0 items-center" aria-hidden={copyIndex === 1} key={copyIndex}>
            {services.map((service) => (
              <span className="inline-flex items-center gap-8 px-8 text-xs font-medium uppercase tracking-[0.18em] text-champagne-200" key={service.id}>
                <span>{service.title}</span>
                <span aria-hidden="true" className="size-1 rounded-full bg-champagne-400" />
              </span>
            ))}
          </div>
        ))}
      </m.div>
    </div>
  );
}
