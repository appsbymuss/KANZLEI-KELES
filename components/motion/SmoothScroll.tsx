"use client";

import { useReducedMotion } from "motion/react";
import { useEffect } from "react";

declare global {
  interface Window {
    __lenis?: {
      stop: () => void;
      start: () => void;
      destroy: () => void;
      raf: (time: number) => void;
    };
  }
}

export function SmoothScroll() {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion || document.documentElement.dir === "rtl") return;

    let frame = 0;
    let disposed = false;

    void import("lenis").then(({ default: Lenis }) => {
      if (disposed) return;
      const instance = new Lenis({ duration: 1.2, smoothWheel: true });
      window.__lenis = instance;

      const tick = (time: number) => {
        instance.raf(time);
        frame = window.requestAnimationFrame(tick);
      };

      frame = window.requestAnimationFrame(tick);
    });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      window.__lenis?.destroy();
      window.__lenis = undefined;
    };
  }, [reduceMotion]);

  return null;
}
