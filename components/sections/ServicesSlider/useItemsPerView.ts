"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

interface ItemsPerViewState {
  width: number;
  itemsPerView: 1 | 2 | 3;
  ready: boolean;
}

export function useItemsPerView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [state, setState] = useState<ItemsPerViewState>({
    width: 0,
    itemsPerView: 1,
    ready: false,
  });

  useIsomorphicLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const update = (width: number) => {
      const itemsPerView: ItemsPerViewState["itemsPerView"] =
        width >= 900 ? 3 : width >= 600 ? 2 : 1;
      setState((previous) => {
        if (
          previous.width === width &&
          previous.itemsPerView === itemsPerView &&
          previous.ready
        ) {
          return previous;
        }
        return { width, itemsPerView, ready: true };
      });
    };

    if (typeof ResizeObserver === "undefined") {
      update(element.getBoundingClientRect().width);
      return;
    }

    const observer = new ResizeObserver(([entry]) => {
      if (entry) update(entry.contentRect.width);
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return { ref, ...state };
}
