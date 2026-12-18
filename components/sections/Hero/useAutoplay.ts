"use client";

import { useEffect, useRef, useCallback, useState } from "react";

interface UseAutoplayOptions {
  interval: number;
  paused: boolean;
  onTick: () => void;
}

interface UseAutoplayReturn {
  paused: boolean;
  setPaused: (paused: boolean) => void;
}

/**
 * Autoplay hook with proper cleanup and no double timers.
 * Uses a single timer that reschedules itself on each tick.
 * Respects paused state changes immediately.
 */
export function useAutoplay({
  interval,
  paused,
  onTick,
}: UseAutoplayOptions): UseAutoplayReturn {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pausedRef = useRef(paused);
  const onTickRef = useRef(onTick);
  const intervalRef = useRef(interval);

  // Keep refs current
  pausedRef.current = paused;
  onTickRef.current = onTick;
  intervalRef.current = interval;

  const clear = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const schedule = useCallback(() => {
    clear();
    if (pausedRef.current) return;
    timerRef.current = setTimeout(() => {
      if (!pausedRef.current) {
        onTickRef.current();
        schedule(); // Reschedule for next interval
      }
    }, intervalRef.current);
  }, [clear]);

  // Start/stop on paused change
  useEffect(() => {
    if (paused) {
      clear();
    } else {
      schedule();
    }
    return clear;
  }, [paused, schedule, clear]);

  // Cleanup on unmount
  useEffect(() => {
    return () => clear();
  }, [clear]);

  return {
    paused,
    setPaused: (newPaused: boolean) => {
      // This is a no-op in this implementation since paused comes from props
      // The parent component controls the paused state
    },
  };
}

/**
 * Simpler version for cases where the hook owns the paused state
 */
export function useAutoplayState({
  interval,
  initialPaused = false,
  onTick,
}: Omit<UseAutoplayOptions, "paused"> & { initialPaused?: boolean }) {
  const [paused, setPaused] = useState(initialPaused);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onTickRef = useRef(onTick);
  const intervalRef = useRef(interval);

  onTickRef.current = onTick;
  intervalRef.current = interval;

  const clear = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const schedule = useCallback(() => {
    clear();
    if (paused) return;
    timerRef.current = setTimeout(() => {
      if (!paused) {
        onTickRef.current();
        schedule();
      }
    }, intervalRef.current);
  }, [paused, clear]);

  useEffect(() => {
    if (paused) {
      clear();
    } else {
      schedule();
    }
    return clear;
  }, [paused, schedule, clear]);

  useEffect(() => clear, [clear]);

  return { paused, setPaused };
}