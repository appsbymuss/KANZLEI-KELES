"use client";

import { useMotionValue, useReducedMotion, useSpring } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useState } from "react";

export function Cursor() {
  const reduceMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 180, damping: 24, mass: 0.8 });
  const ringY = useSpring(y, { stiffness: 180, damping: 24, mass: 0.8 });

  useEffect(() => {
    const media = window.matchMedia("(pointer: fine)");
    const update = () => setEnabled(media.matches && !reduceMotion);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [reduceMotion]);

  useEffect(() => {
    if (!enabled) return;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x.set(event.clientX);
      y.set(event.clientY);
      const target = event.target instanceof Element ? event.target : null;
      setActive(Boolean(target?.closest("a,button,[data-cursor-label]")));
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [enabled, x, y]);

  if (!enabled) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] hidden lg:block">
      <m.span
        className="absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-champagne-500"
        style={{ x, y }}
      />
      <m.span
        className="absolute size-8 -translate-x-1/2 -translate-y-1/2 rounded-full border border-champagne-500/70"
        animate={{ scale: active ? 1.45 : 1 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        style={{ x: ringX, y: ringY }}
      />
    </div>
  );
}
