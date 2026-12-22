"use client";

import { useEffect, useState } from "react";

interface ControlledAutoplayOptions {
  interval: number;
  paused: boolean;
  onTick: () => void;
}

/** Schedule one autoplay tick at a time while the controlled slideshow is active. */
export function useAutoplay({
  interval,
  paused,
  onTick,
}: ControlledAutoplayOptions): { paused: boolean } {
  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(onTick, interval);
    return () => window.clearInterval(timer);
  }, [interval, onTick, paused]);

  return { paused };
}

/** Autoplay variant that owns its paused state. */
export function useAutoplayState({
  interval,
  initialPaused = false,
  onTick,
}: Omit<ControlledAutoplayOptions, "paused"> & { initialPaused?: boolean }) {
  const [paused, setPaused] = useState(initialPaused);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(onTick, interval);
    return () => window.clearInterval(timer);
  }, [interval, onTick, paused]);

  return { paused, setPaused };
}
