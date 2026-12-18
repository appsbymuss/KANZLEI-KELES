"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import * as m from "motion/react-m";
import {
  animate,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { content, getLocalizedPath } from "@/content";
import { getServiceSlides } from "@/content/services";
import type { Locale } from "@/config/site";
import { cn } from "@/lib/cn";
import { ServiceCard } from "./ServiceCard";
import { SliderControls } from "./SliderControls";
import { useItemsPerView } from "./useItemsPerView";

const CARD_GAP = 24;
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;
const subscribeToHydration = () => () => {};
const getClientHydration = () => true;
const getServerHydration = () => false;

function getPageStart(page: number, perView: number, itemCount: number) {
  return Math.min(page * perView, Math.max(0, itemCount - perView));
}

function renderHeading(title: string) {
  const match = /^(.*?)<em>(.*?)<\/em>([\s\S]*)$/.exec(title);
  if (!match) return title;
  return (
    <>
      {match[1]}
      <em className="text-gold-700 font-normal italic">{match[2]}</em>
      {match[3]}
    </>
  );
}

function formatPageText(
  template: string,
  page: number,
  total: number,
  locale: Locale,
) {
  const numbers = new Intl.NumberFormat(locale);
  return template
    .replace("{n}", numbers.format(page + 1))
    .replace("{total}", numbers.format(total));
}

interface DragState {
  pointerId: number;
  originX: number;
  originY: number;
  lastX: number;
  lastTime: number;
  velocityX: number;
  startPosition: number;
  axis: "x" | "y" | null;
  dragging: boolean;
  suppressClick: boolean;
}

const EMPTY_DRAG: DragState = {
  pointerId: -1,
  originX: 0,
  originY: 0,
  lastX: 0,
  lastTime: 0,
  velocityX: 0,
  startPosition: 0,
  axis: null,
  dragging: false,
  suppressClick: false,
};

export function ServicesSlider({ locale }: { locale: Locale }) {
  const copy = content[locale].ui.Services;
  const slides = getServiceSlides(locale);
  const {
    ref: viewportRef,
    width,
    itemsPerView,
    ready,
  } = useItemsPerView<HTMLDivElement>();
  const headingId = useId();
  const reduceMotion = useReducedMotion();
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    getClientHydration,
    getServerHydration,
  );
  const [activePage, setActivePage] = useState(0);
  const [entered, setEntered] = useState(false);
  const pageRef = useRef(0);
  const previousPerView = useRef(itemsPerView);
  const sectionRef = useRef<HTMLElement>(null);
  const dragRef = useRef<DragState>({ ...EMPTY_DRAG });
  const pagePosition = useMotionValue(0);
  const trackOpacity = useMotionValue(1);
  const directionSign = locale === "ar" ? -1 : 1;
  const pageCount = Math.max(1, Math.ceil(slides.length / itemsPerView));
  const maxStart = Math.max(0, slides.length - itemsPerView);
  const visibleStart = getPageStart(activePage, itemsPerView, slides.length);

  const trackX = useTransform(pagePosition, (position) => {
    const start = Math.min(Math.max(0, position), maxStart);
    const percent = (-directionSign * start * 100) / itemsPerView;
    const gap = (-directionSign * start * CARD_GAP) / itemsPerView;
    return `calc(${percent}% + ${gap}px)`;
  });

  const pageText = formatPageText(copy.page, activePage, pageCount, locale);
  const allServicesHref = getLocalizedPath(locale, "services");

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setEntered(true);
        observer.disconnect();
      },
      { threshold: 0.12 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useIsomorphicLayoutEffect(() => {
    const oldPerView = previousPerView.current;
    if (oldPerView === itemsPerView) return;

    const previousStart = getPageStart(
      pageRef.current,
      oldPerView,
      slides.length,
    );
    const nextPage = Math.min(
      pageCount - 1,
      Math.floor(previousStart / itemsPerView),
    );
    const nextStart = getPageStart(nextPage, itemsPerView, slides.length);
    previousPerView.current = itemsPerView;
    pageRef.current = nextPage;
    setActivePage(nextPage);
    pagePosition.jump(nextStart);
  }, [itemsPerView, pageCount, pagePosition, slides.length]);

  function moveToPage(page: number) {
    const nextPage = (page + pageCount) % pageCount;
    const target = getPageStart(nextPage, itemsPerView, slides.length);
    pageRef.current = nextPage;
    setActivePage(nextPage);

    if (reduceMotion) {
      trackOpacity.set(0);
      pagePosition.jump(target);
      void animate(trackOpacity, 1, { duration: 0.2, ease: "easeOut" });
      return;
    }

    void animate(pagePosition, target, {
      type: "spring",
      stiffness: 140,
      damping: 26,
      bounce: 0,
    });
  }

  function nearestPage(position: number) {
    let closest = 0;
    let distance = Number.POSITIVE_INFINITY;
    for (let page = 0; page < pageCount; page += 1) {
      const candidate = getPageStart(page, itemsPerView, slides.length);
      const candidateDistance = Math.abs(candidate - position);
      if (candidateDistance < distance) {
        closest = page;
        distance = candidateDistance;
      }
    }
    return closest;
  }

  function startDrag(event: React.PointerEvent<HTMLDivElement>) {
    if (
      !event.isPrimary ||
      (event.pointerType === "mouse" && event.button !== 0)
    ) {
      return;
    }
    dragRef.current = {
      ...EMPTY_DRAG,
      pointerId: event.pointerId,
      originX: event.clientX,
      originY: event.clientY,
      lastX: event.clientX,
      lastTime: performance.now(),
      startPosition: pagePosition.get(),
    };
  }

  function updateDrag(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (event.pointerId !== drag.pointerId || drag.pointerId === -1) return;

    const deltaX = event.clientX - drag.originX;
    const deltaY = event.clientY - drag.originY;
    if (!drag.axis) {
      if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 8) return;
      if (Math.abs(deltaY) > Math.abs(deltaX)) {
        drag.axis = "y";
        return;
      }
      drag.axis = "x";
      drag.dragging = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (drag.axis !== "x") return;

    const now = performance.now();
    const elapsed = Math.max(1, now - drag.lastTime);
    drag.velocityX = (event.clientX - drag.lastX) / elapsed;
    drag.lastX = event.clientX;
    drag.lastTime = now;

    const cardStep = (width + CARD_GAP) / itemsPerView;
    let nextPosition = drag.startPosition - (directionSign * deltaX) / cardStep;
    if (nextPosition < 0) nextPosition *= 0.28;
    else if (nextPosition > maxStart) {
      nextPosition = maxStart + (nextPosition - maxStart) * 0.28;
    }
    pagePosition.set(nextPosition);
  }

  function finishDrag(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (event.pointerId !== drag.pointerId || drag.pointerId === -1) return;

    if (drag.dragging) {
      const deltaX = event.clientX - drag.originX;
      const intent = -directionSign * deltaX;
      const widthThreshold = Math.max(48, width * 0.16);
      const flick = Math.abs(drag.velocityX) > 0.55;
      let nextPage = nearestPage(pagePosition.get());

      if (Math.abs(deltaX) >= widthThreshold || flick) {
        const pageDirection =
          intent > 0 || (flick && -directionSign * drag.velocityX > 0) ? 1 : -1;
        const pageDistance = Math.max(
          1,
          Math.round(Math.abs(deltaX) / Math.max(width, 1)),
        );
        const originPage = nearestPage(drag.startPosition);
        nextPage = Math.max(
          0,
          Math.min(pageCount - 1, originPage + pageDirection * pageDistance),
        );
      }
      drag.suppressClick = true;
      moveToPage(nextPage);
    } else if (drag.axis === "x") {
      void animate(
        pagePosition,
        getPageStart(activePage, itemsPerView, slides.length),
        {
          type: "spring",
          stiffness: 140,
          damping: 26,
          bounce: 0,
        },
      );
    }

    drag.pointerId = -1;
    drag.dragging = false;
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveToPage(activePage + (locale === "ar" ? -1 : 1));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveToPage(activePage + (locale === "ar" ? 1 : -1));
    } else if (event.key === "Home") {
      event.preventDefault();
      moveToPage(0);
    } else if (event.key === "End") {
      event.preventDefault();
      moveToPage(pageCount - 1);
    }
  }

  return (
    <section
      ref={sectionRef}
      className={cn(
        "service-slider-section bg-cream-100 relative isolate w-screen max-w-full overflow-hidden py-[clamp(6rem,12vw,11.25rem)]",
        entered && "is-entered",
      )}
      dir={locale === "ar" ? "rtl" : "ltr"}
      role="region"
      aria-labelledby={headingId}
      aria-roledescription={copy.carousel}
      data-locale={locale}
    >
      <span
        className="service-slider__watermark pointer-events-none absolute end-[5%] top-[4%] font-serif text-[clamp(16rem,35vw,42rem)] leading-none select-none"
        aria-hidden="true"
      >
        KK
      </span>

      <div className="max-w-content relative z-10 mx-auto w-full px-5 sm:px-8 lg:px-12">
        <header
          className="service-slider__reveal mb-9 max-w-4xl"
          style={{ "--enter-delay": "0ms" } as React.CSSProperties}
        >
          <p className="text-gold-700 mb-5 text-[0.6875rem] font-semibold tracking-[0.24em] uppercase rtl:tracking-normal">
            {copy.eyebrow}
          </p>
          <h2
            id={headingId}
            className="text-navy-900 max-w-[14ch] font-serif text-[clamp(1.8rem,7vw,5.4rem)] leading-[0.98] font-normal tracking-[-0.035em] text-balance break-words rtl:tracking-normal"
          >
            {renderHeading(copy.title)}
          </h2>
          <span
            className="service-slider__hairline mt-6 block h-px w-36"
            aria-hidden="true"
          />
          <p className="text-navy-600 mt-6 max-w-[56ch] text-base leading-7 sm:text-[1.0625rem] sm:leading-8">
            {copy.intro}
          </p>
        </header>

        <div className="mb-5 flex items-center gap-5 sm:mb-6">
          <SliderControls
            locale={locale}
            pageCount={pageCount}
            activePage={activePage}
            ready={ready && hydrated}
            copy={{ prev: copy.prev, next: copy.next, goTo: copy.goTo }}
            onSelectPage={moveToPage}
            onPrevious={() => moveToPage(activePage - 1)}
            onNext={() => moveToPage(activePage + 1)}
          />
        </div>

        <div
          ref={viewportRef}
          className="service-slider__viewport focus-visible:outline-gold-700 relative w-full min-w-0 focus-visible:outline-2 focus-visible:outline-offset-4"
          role="group"
          aria-label={pageText}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onPointerDown={startDrag}
          onPointerMove={updateDrag}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onClickCapture={(event) => {
            if (!dragRef.current.suppressClick) return;
            event.preventDefault();
            event.stopPropagation();
            dragRef.current.suppressClick = false;
          }}
          style={{ touchAction: "pan-y" }}
        >
          <m.div
            className="service-slider__track flex w-full min-w-0 items-stretch gap-6"
            style={{ x: trackX, opacity: trackOpacity }}
            role="list"
            aria-live="off"
          >
            {slides.map((slide, index) => {
              const isVisible =
                index >= visibleStart && index < visibleStart + itemsPerView;
              return (
                <div
                  key={slide.id}
                  className="service-slider__reveal service-slider__card min-w-0 shrink-0"
                  aria-hidden={hydrated && !isVisible ? true : undefined}
                  inert={hydrated && !isVisible ? true : undefined}
                  style={
                    {
                      "--enter-delay": `${(index % itemsPerView) * 80}ms`,
                    } as React.CSSProperties
                  }
                >
                  <ServiceCard slide={slide} locale={locale} />
                </div>
              );
            })}
          </m.div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <p
            className="service-slider__status text-navy-600 text-sm font-medium"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {pageText}
          </p>
          <Link
            href={allServicesHref}
            className="border-gold-600/50 text-gold-700 hover:border-gold-700 hover:text-gold-800 focus-visible:outline-gold-700 inline-flex min-h-11 items-center gap-3 border-b pb-1 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            <span>{copy.all}</span>
            <svg
              className="size-4 rtl:rotate-180"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M4 12h15m-6-6 6 6-6 6" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
