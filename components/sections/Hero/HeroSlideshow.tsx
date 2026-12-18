"use client";

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import Image from "next/image";
import * as m from "motion/react-m";
import { useReducedMotion, useScroll, useTransform, useSpring, useMotionValue, useVelocity } from "motion/react";
import type { MotionValue } from "motion/react";
import { heroSlides, AUTOPLAY_INTERVAL, TRANSITION_DURATION, KEN_BURNS_MAX_SCALE, INCOMING_INITIAL_SCALE, OUTGOING_SCALE, PARALLAX_FACTOR } from "@/content/hero";
import { HeroControls } from "./HeroControls";
import { HeroProgress } from "./HeroProgress";
import { useAutoplay } from "./useAutoplay";
import { useDirection } from "@/lib/direction";
import { motionTokens } from "@/lib/motion";
import { cn } from "@/lib/cn";
import type { Locale } from "@/config/site";
import { content } from "@/content";
import { Container, Heading, Text, ButtonLink, AppIcon } from "@/components/ui";
import { ArrowUpRight, Phone } from "lucide-react";

interface HeroSlideshowProps {
  locale: Locale;
  reduceMotion: boolean;
  rtl: boolean;
  direction: "ltr" | "rtl";
  jsReady: boolean;
  shouldAnimate: boolean;
}

// Per-slide Ken Burns configuration for cinematic consistency
const KEN_BURNS_CONFIG = [
  { scale: 1.045, x: -1.2, y: -0.8, rotation: 0.08 },  // Slide 1: subtle pull back, slight pan up-left
  { scale: 1.038, x: 0.8, y: -1.0, rotation: -0.05 },  // Slide 2: pan up-right
  { scale: 1.052, x: -0.5, y: 1.2, rotation: 0.06 },   // Slide 3: pull back, pan down-left
  { scale: 1.042, x: 1.0, y: 0.5, rotation: -0.04 },   // Slide 4: pan right
  { scale: 1.048, x: -0.8, y: -0.5, rotation: 0.03 },  // Slide 5: pull back, pan up-left
] as const;

export function HeroSlideshow({
  locale,
  reduceMotion,
  rtl,
  direction,
  jsReady,
  shouldAnimate,
}: HeroSlideshowProps) {
  const { sign } = useDirection(locale);
  const ui = content[locale].ui;
  const nav = content[locale].nav;
  const home = content[locale].pages.home;
  const slides = heroSlides;
  const count = slides.length;

  // State
  const [activeIndex, setActiveIndex] = useState(0);
  const [mountedSlides, setMountedSlides] = useState<Set<number>>(new Set([0]));
  const [slideLoaded, setSlideLoaded] = useState<Set<number>>(new Set());
  const [slideFailed, setSlideFailed] = useState<Set<number>>(new Set());
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [userInteracted, setUserInteracted] = useState(false);
  const [autoplayPaused, setAutoplayPaused] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);

  // Refs
  const slideshowRef = useRef<HTMLDivElement>(null);
  const archRef = useRef<HTMLDivElement>(null);
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const kenBurnsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const performanceRef = useRef({ frames: 0, lastTime: performance.now(), lowPerf: false });
  const dragStartRef = useRef({ x: 0, time: 0, index: 0 });
  const velocityRef = useRef(0);

  // Motion values for premium transitions
  const dragProgress = useMotionValue(0);
  const dragVelocity = useVelocity(dragProgress);
  const transitionProgress = useMotionValue(0);
  const parallaxOffset = useMotionValue(0);

  // Scroll/parallax (window scroll)
  const { scrollY } = useScroll();
  const scrollParallaxY = useTransform(scrollY, [0, 3000], [0, -3000 * PARALLAX_FACTOR]);

  // Ken Burns motion values - using spring for organic motion
  const kenBurnsScale = useMotionValue(1);
  const kenBurnsX = useMotionValue(0);
  const kenBurnsY = useMotionValue(0);
  const kenBurnsRotation = useMotionValue(0);

  // Spring configurations for different interactions
  const springConfig = { stiffness: 280, damping: 28, mass: 0.9 };
  const dragSpringConfig = { stiffness: 400, damping: 35, mass: 1 };
  const transitionSpringConfig = { stiffness: 320, damping: 30, mass: 1 };

  // Spring-applied values for smooth rendering
  const springScale = useSpring(kenBurnsScale, springConfig);
  const springX = useSpring(kenBurnsX, springConfig);
  const springY = useSpring(kenBurnsY, springConfig);
  const springRotation = useSpring(kenBurnsRotation, springConfig);
  const springDragProgress = useSpring(dragProgress, dragSpringConfig);
  const springTransitionProgress = useSpring(transitionProgress, transitionSpringConfig);
  const springParallax = useSpring(parallaxOffset, { stiffness: 180, damping: 25, mass: 1 });

  // Direction-aware wipe with elliptical clip-path for organic feel
  const clipPathStart = rtl 
    ? "ellipse(50% 50% at 100% 50%)" 
    : "ellipse(50% 50% at 0% 50%)";
  const clipPathEnd = "ellipse(150% 150% at 50% 50%)";
  const clipPathTransition = useTransform(springDragProgress, [0, 1], [clipPathStart, clipPathEnd]);
  const clipPathTransitionReverse = useTransform(springDragProgress, [0, 1], [
    "ellipse(150% 150% at 50% 50%)", 
    rtl ? "ellipse(50% 50% at 0% 50%)" : "ellipse(50% 50% at 100% 50%)"
  ]);

  // Transition transforms with spring smoothing
  const outgoingOpacity = useTransform(springTransitionProgress, [0, 1], [1, 0]);
  const outgoingScale = useTransform(springTransitionProgress, [0, 1], [1, OUTGOING_SCALE]);
  const outgoingGrayscale = useTransform(springTransitionProgress, [0, 1], [0, 0.4]);
  const incomingScale = useTransform(springTransitionProgress, [0, 1], [INCOMING_INITIAL_SCALE, 1]);

  // Responsive layout detection
  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth >= 640 && viewportWidth < 1024;
  const isDesktop = viewportWidth >= 1024;
  const isLargeDesktop = viewportWidth >= 1536;

  // Arch dimensions based on viewport
  const archWidth = useMemo(() => {
    if (isMobile) return "100%";
    if (isTablet) return "85vw";
    if (isLargeDesktop) return "48vw";
    return "60vw";
  }, [isMobile, isTablet, isLargeDesktop]);

  const archHeight = useMemo(() => {
    if (isMobile) return "55vh";
    if (isTablet) return "65vh";
    return "100%";
  }, [isMobile, isTablet]);

  // IntersectionObserver for visibility
  useEffect(() => {
    if (!slideshowRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: "150px", threshold: 0.1 }
    );
    observer.observe(slideshowRef.current);
    return () => observer.disconnect();
  }, []);

  // Page Visibility API
  useEffect(() => {
    const handleVisibility = () => setAutoplayPaused(document.hidden);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  // Viewport dimensions
  useEffect(() => {
    const update = () => {
      setViewportWidth(window.innerWidth);
      setViewportHeight(window.innerHeight);
    };
    update();
    window.addEventListener("resize", update, { passive: true });
    window.addEventListener("orientationchange", update, { passive: true });
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
    };
  }, []);

  // Performance monitoring
  useEffect(() => {
    if (reduceMotion) return;
    let frameId: number;
    const tick = (now: number) => {
      const perf = performanceRef.current;
      perf.frames++;
      if (now - perf.lastTime >= 1000) {
        perf.lowPerf = perf.frames < 50;
        perf.frames = 0;
        perf.lastTime = now;
      }
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [reduceMotion]);

  // Preload strategy: active + next + previous
  const preloadSlide = useCallback((index: number) => {
    if (index < 0 || index >= count) return;
    setMountedSlides((prev) => {
      const next = new Set(prev);
      next.add(index);
      const toKeep = new Set([
        activeIndex,
        (activeIndex + 1) % count,
        (activeIndex - 1 + count) % count,
      ]);
      for (const key of next) {
        if (!toKeep.has(key)) next.delete(key);
      }
      return next;
    });
  }, [activeIndex, count]);

  useEffect(() => {
    preloadSlide((activeIndex + 1) % count);
    preloadSlide((activeIndex - 1 + count) % count);
  }, [activeIndex, preloadSlide, count]);

  // Ken Burns with per-slide cinematic choreography
  const startKenBurns = useCallback((index: number) => {
    if (reduceMotion || performanceRef.current.lowPerf) return;
    
    const config = KEN_BURNS_CONFIG[index % KEN_BURNS_CONFIG.length];
    const variance = 0.3; // Subtle variance for organic feel
    
    const targetScale = config.scale + (Math.random() - 0.5) * variance * 0.02;
    const targetX = config.x + (Math.random() - 0.5) * variance;
    const targetY = config.y + (Math.random() - 0.5) * variance;
    const targetRotation = config.rotation + (Math.random() - 0.5) * variance * 0.1;

    // Smooth spring to target
    kenBurnsScale.set(targetScale);
    kenBurnsX.set(targetX);
    kenBurnsY.set(targetY);
    kenBurnsRotation.set(targetRotation);
  }, [reduceMotion]);

  useEffect(() => {
    if (!isTransitioning) {
      startKenBurns(activeIndex);
    }
  }, [activeIndex, isTransitioning, startKenBurns]);

  // Parallax on scroll (desktop only)
  useEffect(() => {
    if (reduceMotion || !isDesktop) return;
    parallaxOffset.set(scrollParallaxY.get());
  }, [scrollParallaxY.get(), reduceMotion, isDesktop]);

  // Autoplay logic with proper cleanup
  const autoplayPausedRef = useRef(autoplayPaused || reduceMotion || !isVisible || isHovering || isDragging || focusWithin || userInteracted);
  autoplayPausedRef.current = autoplayPaused || reduceMotion || !isVisible || isHovering || isDragging || focusWithin || userInteracted;

  const tickAutoplay = useCallback(() => {
    if (autoplayPausedRef.current) return;
    goToNext();
  }, []);

  useEffect(() => {
    if (autoplayPausedRef.current || reduceMotion) return;
    const timer = setTimeout(tickAutoplay, AUTOPLAY_INTERVAL);
    return () => clearTimeout(timer);
  }, [activeIndex, reduceMotion, tickAutoplay]);

  // Premium transition with spring physics
  const goTo = useCallback((index: number, fromInteraction = true) => {
    if (index === activeIndex || isTransitioning || index < 0 || index >= count) return;
    if (fromInteraction) {
      setUserInteracted(true);
      setAutoplayPaused(true);
    }
    setIsTransitioning(true);
    setActiveIndex(index);

    // Animate transition progress
    transitionProgress.set(0);
    dragProgress.set(0);

    if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = setTimeout(() => {
      setIsTransitioning(false);
      startKenBurns(index);
    }, reduceMotion ? 200 : TRANSITION_DURATION);
  }, [activeIndex, count, isTransitioning, reduceMotion]);

  const goToNext = useCallback(() => goTo((activeIndex + 1) % count), [activeIndex, count, goTo]);
  const goToPrev = useCallback(() => goTo((activeIndex - 1 + count) % count), [activeIndex, count, goTo]);

  // Drag/Swipe with momentum
  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (reduceMotion) return;
    const target = e.currentTarget;
    if (e.pointerType === "mouse") {
      target.setPointerCapture(e.pointerId);
    }
    dragStartRef.current = { x: e.clientX, time: Date.now(), index: activeIndex };
    setIsDragging(true);
    setAutoplayPaused(true);
  }, [reduceMotion]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging) return;
    const delta = e.clientX - dragStartRef.current.x;
    const threshold = Math.min(120, viewportWidth * 0.18);
    const progress = Math.max(-1, Math.min(1, delta / threshold));
    dragProgress.set(progress * sign);
  }, [isDragging, sign, viewportWidth]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (!isDragging) return;
    const target = e.currentTarget;
    if (e.pointerType === "mouse") {
      target.releasePointerCapture(e.pointerId);
    }
    
    const delta = e.clientX - dragStartRef.current.x;
    const elapsed = Date.now() - dragStartRef.current.time;
    const velocity = delta / Math.max(elapsed, 16);
    velocityRef.current = velocity;
    
    const threshold = Math.min(80, viewportWidth * 0.12);
    const shouldSwipe = Math.abs(delta) > threshold || Math.abs(velocity) > 0.5;
    
    if (shouldSwipe) {
      const direction = (delta + velocity * 100) * sign;
      if (direction > 0) goToPrev();
      else goToNext();
    } else {
      // Spring back with velocity
      dragProgress.set(0);
    }
    setIsDragging(false);
    setAutoplayPaused(false);
  }, [isDragging, sign, viewportWidth, goToPrev, goToNext]);

  // Keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!focusWithin) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      rtl ? goToPrev() : goToNext();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      rtl ? goToNext() : goToPrev();
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      setAutoplayPaused((p) => !p);
    } else if (e.key === "Home") {
      e.preventDefault();
      goTo(0);
    } else if (e.key === "End") {
      e.preventDefault();
      goTo(count - 1);
    }
  }, [focusWithin, rtl, goToPrev, goToNext, count, goTo]);

  // Focus management for accessibility
  const handleFocus = useCallback(() => setFocusWithin(true), []);
  const handleBlur = useCallback(() => setFocusWithin(false), []);

  // Active slide data
  const activeSlide = slides[activeIndex];
  const nextSlide = slides[(activeIndex + 1) % count];
  const prevSlide = slides[(activeIndex - 1 + count) % count];

  // Computed styles
  const archStyles = useMemo(() => ({
    borderStartStartRadius: "50%",
    borderStartEndRadius: "50%",
    overflow: "hidden",
    width: archWidth,
    height: archHeight,
  }), [archWidth, archHeight]);

  const isTransitioningForward = !rtl; // For clip-path direction

  return (
    <>
      {/* Main slideshow area */}
      <div
        ref={slideshowRef}
        className={cn(
          "relative isolate",
          isMobile && "h-[55vh] min-h-[32rem] max-h-[48rem]",
          isTablet && "h-[65vh] min-h-[36rem] max-h-[55rem]",
          isDesktop && "h-full",
          "overflow-hidden",
        )}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="group"
        aria-roledescription="slide"
        aria-label={`${ui.hero?.slideLabel ?? "Folie"} ${activeIndex + 1} ${ui.hero?.ofLabel ?? "von"} ${count}`}
        aria-live={userInteracted ? "polite" : "off"}
      >
        {/* Ambient glow behind arch (desktop only) */}
        {!reduceMotion && isDesktop && (
          <m.div
            className="absolute inset-0 pointer-events-none -z-10"
            style={{
              x: rtl ? "10%" : "-10%",
              y: "-5%",
              scale: 1.15,
              opacity: 0.15,
              background: `radial-gradient(ellipse at ${rtl ? "0%" : "100%"} 50%, rgba(154,125,79,0.4) 0%, transparent 70%)`,
              filter: "blur(80px)",
            }}
            animate={{
              x: [rtl ? "10%" : "-10%", rtl ? "5%" : "-5%", rtl ? "10%" : "-10%"],
              opacity: [0.1, 0.18, 0.1],
            }}
            transition={{ duration: 12, ease: "easeInOut", repeat: Infinity, repeatType: "mirror" }}
            aria-hidden="true"
          />
        )}

        {/* Arch mask container */}
        <div
          ref={archRef}
          className={cn(
            "relative",
            isMobile ? "w-full h-full mx-auto" : "absolute inset-y-0",
            isMobile ? "" : rtl ? "start-0" : "end-0",
            "max-w-[92vw]",
          )}
          style={archStyles}
          aria-hidden="true"
        >
          {/* Gold offset outline - animated on transition */}
          <m.div
            className={cn(
              "absolute -inset-2",
              "border border-champagne-500/40",
              "pointer-events-none",
              "rounded-t-[50%]",
            )}
            style={{
              opacity: isTransitioning ? 0.5 : 1,
              scale: isTransitioning ? 1.015 : 1,
              boxShadow: isTransitioning 
                ? "0 0 40px rgba(154,125,79,0.3), inset 0 0 40px rgba(154,125,79,0.1)"
                : "0 0 20px rgba(154,125,79,0.15), inset 0 0 20px rgba(154,125,79,0.05)",
              transition: `all ${TRANSITION_DURATION}ms ${motionTokens.easing}`,
            }}
            aria-hidden="true"
          />

          {/* Inner arch glow */}
          <m.div
            className="absolute inset-0 pointer-events-none"
            style={{
              boxShadow: `inset 0 0 0 1px rgba(154,125,79,${isTransitioning ? 0.35 : 0.12})`,
              borderRadius: "inherit",
              background: `radial-gradient(ellipse at 50% 0%, rgba(154,125,79,${isTransitioning ? 0.08 : 0.02}) 0%, transparent 60%)`,
              transition: `all ${TRANSITION_DURATION}ms ${motionTokens.easing}`,
            }}
            aria-hidden="true"
          />

          {/* Outgoing image */}
          {isTransitioning && (
            <m.div
              className="absolute inset-0"
              style={{
                opacity: outgoingOpacity,
                transform: `scale(${outgoingScale.get()})`,
                filter: `grayscale(${outgoingGrayscale.get()}) brightness(${1 - outgoingGrayscale.get() * 0.15})`,
                clipPath: isTransitioningForward ? clipPathTransitionReverse : clipPathTransition,
              }}
              aria-hidden="true"
            >
              {mountedSlides.has(activeIndex) && !slideFailed.has(activeIndex) && (
                <SlideImage
                  slide={activeSlide}
                  locale={locale}
                  rtl={rtl}
                  priority={activeIndex === 0}
                  kenBurns={{ scale: springScale, x: springX, y: springY, rotation: springRotation }}
                  isActive={true}
                />
              )}
            </m.div>
          )}

          {/* Incoming/Active image */}
          <m.div
            className="absolute inset-0"
            style={{
              clipPath: isTransitioning ? (isTransitioningForward ? clipPathTransition : clipPathTransition) : clipPathEnd,
              opacity: 1,
              transform: isTransitioning 
                ? `scale(${incomingScale.get()})` 
                : `scale(${springScale.get()}) translate(${springX.get()}%, ${springY.get()}%) rotate(${springRotation.get()}deg)`,
            }}
            aria-hidden="true"
          >
            {mountedSlides.has(activeIndex) && !slideFailed.has(activeIndex) && (
              <SlideImage
                slide={activeSlide}
                locale={locale}
                rtl={rtl}
                priority={activeIndex === 0}
                kenBurns={{ scale: springScale, x: springX, y: springY, rotation: springRotation }}
                isActive={true}
              />
            )}
          </m.div>

          {/* Adjacent slides for swipe preview */}
          {!reduceMotion && isDesktop && !isTransitioning && (
            <>
              <div
                className={cn(
                  "absolute inset-0 opacity-0 pointer-events-none transition-opacity duration-500",
                  rtl ? "translate-x-full" : "-translate-x-full",
                )}
                style={{ clipPath: "inset(0 0 0 0)" }}
                aria-hidden="true"
              >
                {mountedSlides.has((activeIndex + 1) % count) && !slideFailed.has((activeIndex + 1) % count) && (
                  <SlideImage slide={nextSlide} locale={locale} rtl={rtl} priority={false} isActive={false} />
                )}
              </div>
              <div
                className={cn(
                  "absolute inset-0 opacity-0 pointer-events-none transition-opacity duration-500",
                  rtl ? "-translate-x-full" : "translate-x-full",
                )}
                style={{ clipPath: "inset(0 0 0 0)" }}
                aria-hidden="true"
              >
                {mountedSlides.has((activeIndex - 1 + count) % count) && !slideFailed.has((activeIndex - 1 + count) % count) && (
                  <SlideImage slide={prevSlide} locale={locale} rtl={rtl} priority={false} isActive={false} />
                )}
              </div>
            </>
          )}
        </div>

        {/* Progress UI */}
        <HeroProgress
          activeIndex={activeIndex}
          count={count}
          locale={locale}
          rtl={rtl}
          reduceMotion={reduceMotion}
          isTransitioning={isTransitioning}
          transitionDuration={TRANSITION_DURATION}
          className={cn(
            "absolute bottom-4 left-1/2 -translate-x-1/2 z-20",
            "w-full max-w-[92vw] px-4",
            isMobile ? "bottom-3" : "bottom-6",
          )}
        />

        {/* Controls */}
        <HeroControls
          prev={goToPrev}
          next={goToNext}
          disabledPrev={false}
          disabledNext={false}
          locale={locale}
          rtl={rtl}
          reduceMotion={reduceMotion}
          autoplayPaused={autoplayPaused || userInteracted || reduceMotion}
          onToggleAutoplay={() => setAutoplayPaused((p) => !p)}
          className={cn(
            "absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-4",
            isMobile ? "bottom-18" : "bottom-14",
          )}
        />
      </div>

      {/* Mobile/Tablet: Text content below arch */}
      {(isMobile || isTablet) && (
        <div className="relative z-20 px-5 py-8 sm:px-8 lg:px-12 bg-navy-950">
          <Container className="max-w-content">
            <div className={cn("space-y-6", rtl ? "text-end" : "text-start")}>
              <div className="relative inline-block">
                <p className="tracking-eyebrow !text-[#F2EBE3] text-xs font-semibold uppercase">
                  {ui.homeLocation}
                </p>
                <span
                  className="absolute bottom-[-6px] h-0.5 w-12 bg-gradient-to-r from-champagne-500 to-champagne-300"
                  style={{ [rtl ? "right" : "left"]: 0 }}
                  aria-hidden="true"
                />
              </div>
              <Heading level="h1" tone="inverse" className="max-w-heading leading-[1.02]">
                <span className="font-serif text-display font-light tracking-tight">
                  {home.heading.split(" ").map((word, i) => {
                    const isGoldWord = i === Math.floor(home.heading.split(" ").length / 2);
                    return (
                      <span
                        key={i}
                        className={cn(
                          isGoldWord && "italic relative",
                          isGoldWord && "bg-gradient-to-r from-champagne-300 via-champagne-200 to-champagne-400 bg-clip-text text-transparent",
                        )}
                      >
                        {word}
                        {isGoldWord && (
                          <span
                            className="absolute bottom-[-2px] left-0 right-0 h-0.5 bg-gradient-to-r from-champagne-400 to-champagne-200 opacity-60"
                            aria-hidden="true"
                          />
                        )}
                      </span>
                    );
                  })}
                </span>
              </Heading>
              <div className="space-y-5 max-w-3xl">
                <Text tone="inverse" className="text-lg leading-7 !text-[#F2EBE3]">
                  {ui.homeIntro}
                </Text>
                <Text tone="inverse" className="text-base leading-6 !text-[#F2EBE3]/80">
                  {ui.appointmentIntro}
                </Text>
                <div className="flex flex-col sm:flex-row gap-3">
                  <ButtonLink
                    href={content[locale].routes.contact}
                    variant="primary"
                    size="lg"
                    className={cn(
                      "w-full sm:w-auto min-h-12 relative overflow-hidden",
                      "before:content-[''] before:absolute before:inset-0 before:bg-gradient-to-r before:from-champagne-500 before:to-champagne-400 before:opacity-0 before:transition-opacity before:duration-300",
                      "hover:before:opacity-100",
                      "focus-visible:outline-2 focus-visible:outline-champagne-500 focus-visible:outline-offset-2",
                    )}
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      {nav.appointment}
                      <AppIcon
                        icon={ArrowUpRight}
                        size={16}
                        strokeWidth={1.75}
                        className="text-white transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                      />
                    </span>
                  </ButtonLink>
                  <a
                    className={cn(
                      "inline-flex min-h-12 items-center justify-center gap-3 font-medium",
                      "text-cream hover:text-cream",
                      "transition-colors duration-300 w-full sm:w-auto",
                    )}
                    href="tel:+4915254673186"
                  >
                    <span className="relative p-2.5 rounded-full bg-champagne-500/10 hover:bg-champagne-500/20 transition-colors duration-300">
                      <AppIcon icon={Phone} size={18} strokeWidth={1.75} className="!text-[#AE9772] hover:!text-[#C2B195] transition-colors" />
                    </span>
                    <span className="underline underline-offset-4 decoration-champagne-500/40 hover:decoration-champagne-300 transition-all duration-300">
                      {ui.call}
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </Container>
        </div>
      )}

      {/* Parallax layer for scroll effect (desktop only) */}
      {!reduceMotion && isDesktop && (
        <m.div
          className="absolute inset-0 -z-10 pointer-events-none"
          style={{
            y: springParallax,
            transformOrigin: "center top",
            willChange: "transform",
          }}
          aria-hidden="true"
        >
          <div 
            className="absolute inset-0" 
            style={{ 
              backgroundImage: `url(${activeSlide.src})`, 
              backgroundSize: "cover", 
              backgroundPosition: activeSlide.focalPoint,
              filter: "grayscale(0.3) contrast(1.1) brightness(0.7)",
            }} 
          />
        </m.div>
      )}

      {/* Entrance animation styles */}
      <style jsx>{`
        @keyframes headline-reveal {
          from { clip-path: inset(100% 0 0 0); opacity: 0; }
          to { clip-path: inset(0 0 0 0); opacity: 1; }
        }
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes arch-reveal {
          from { clip-path: ellipse(0% 0% at 50% 50%); opacity: 0; }
          to { clip-path: ellipse(150% 150% at 50% 50%); opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .headline-enter, .content-enter, .arch-enter {
            animation: none !important;
            opacity: 1 !important;
            clip-path: inset(0 0 0 0) !important;
            transform: none !important;
          }
        }
      `}</style>
    </>
  );
}

/** SlideImage component with premium treatment */
interface SlideImageProps {
  slide: (typeof heroSlides)[0];
  locale: Locale;
  rtl: boolean;
  priority: boolean;
  kenBurns?: { scale: MotionValue<number>; x: MotionValue<number>; y: MotionValue<number>; rotation: MotionValue<number> };
  isActive: boolean;
}

function SlideImage({ slide, locale, rtl, priority, kenBurns, isActive }: SlideImageProps) {
  const ui = content[locale].ui;
  const reduceMotion = useReducedMotion();
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  // High-quality blur placeholder (navy/gold gradient)
  const blurDataUrl = `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==`;

  const kenBurnsStyle = kenBurns && !reduceMotion ? {
    transform: `scale(${kenBurns.scale.get()}) translate(${kenBurns.x.get()}%, ${kenBurns.y.get()}%) rotate(${kenBurns.rotation.get()}deg)`,
    transition: `transform ${AUTOPLAY_INTERVAL * 1.5}ms cubic-bezier(0.22, 1, 0.36, 1)`,
    willChange: "transform",
    transformOrigin: "center center",
  } : {};

  if (failed) {
    return (
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          background: "linear-gradient(135deg, #0F2037 0%, #091321 100%)",
          ...kenBurnsStyle,
        }}
        aria-hidden="true"
      >
        <svg className="w-1/3 h-1/3 opacity-20 text-champagne-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="12" cy="12" r="3" />
          <path d="M12 16v.01" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className="absolute inset-0"
      style={{
        ...kenBurnsStyle,
        filter: "grayscale(0.1) contrast(1.1) saturate(0.95)",
        overflow: "hidden",
      }}
      aria-hidden="true"
    >
      <Image
        src={slide.src}
        alt={(ui.hero as unknown as Record<string, string>)[slide.altKey] ?? `Hero image ${slide.id}`}
        fill
        priority={priority}
        sizes={isActive ? "100vw" : isActive === false ? "50vw" : "100vw"}
        quality={90}
        placeholder="blur"
        blurDataURL={blurDataUrl}
        loading={priority ? "eager" : "lazy"}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={cn(
          "object-cover transition-opacity duration-1200 ease-[cubic-bezier(0.22,1,0.36,1)]",
          loaded ? "opacity-100" : "opacity-0",
        )}
        style={{
          objectPosition: slide.focalPoint,
        }}
      />
      
      {/* Directional navy overlay - refined for text legibility */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: rtl
            ? "linear-gradient(90deg, rgba(15,32,55,0.08) 0%, rgba(15,32,55,0.35) 35%, rgba(15,32,55,0.65) 65%, rgba(15,32,55,0.85) 100%)"
            : "linear-gradient(90deg, rgba(15,32,55,0.85) 0%, rgba(15,32,55,0.65) 35%, rgba(15,32,55,0.35) 65%, rgba(15,32,55,0.08) 100%)",
          zIndex: 1,
        }}
        aria-hidden="true"
      />
      
      {/* Subtle vignette for depth */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          boxShadow: "inset 0 0 100px rgba(0,0,0,0.25)",
          zIndex: 2,
        }}
        aria-hidden="true"
      />
      
      {/* Premium film grain */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.02]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 1024 1024' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='grain'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='6' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23grain)'/%3E%3C/svg%3E")`,
          backgroundSize: "1024px",
          zIndex: 3,
        }}
        aria-hidden="true"
      />
      
      {/* Subtle color grade overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at 50% 50%, rgba(154,125,79,0.02) 0%, transparent 70%)",
          zIndex: 4,
        }}
        aria-hidden="true"
      />
    </div>
  );
}
