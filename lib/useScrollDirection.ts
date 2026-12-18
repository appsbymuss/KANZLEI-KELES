"use client";

import { useEffect, useState } from "react";

export function useScrollDirection(threshold = 8) {
  const [direction, setDirection] = useState<"up" | "down">("up");
  const [lastScrollY, setLastScrollY] = useState(0);
  const [ticking, setTicking] = useState(false);

  useEffect(() => {
    const update = () => {
      const scrollY = window.scrollY;
      const delta = scrollY - lastScrollY;

      if (Math.abs(delta) > threshold) {
        setDirection(delta > 0 ? "down" : "up");
        setLastScrollY(scrollY);
      }
      setTicking(false);
    };

    const onScroll = () => {
      if (!ticking) {
        setTicking(true);
        window.requestAnimationFrame(update);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [lastScrollY, threshold]);

  return direction;
}