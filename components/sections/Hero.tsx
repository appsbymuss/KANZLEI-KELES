'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useReducedMotion } from 'motion/react';
import {
  AnimatePresence,
  useMotionValue,
  useSpring,
  useMotionValueEvent,
} from 'motion/react';
import * as m from 'motion/react-m';
import type { Locale } from '@/config/site';
import { content } from '@/content';

const INTERVAL = 7000; // ms per slide
const EASE = [0.22, 1, 0.36, 1] as const;
const PHONE = '015254673186';
const PHONE_CLEAN = '015254673186';

const CLD = 'https://res.cloudinary.com/afpwabxm/image/upload';
const WIDTHS = [640, 1024, 1600, 1920, 2400];
const src = (file: string, w: number) =>
  `${CLD}/f_auto,q_auto,c_limit,w_${w}/v1797179622/${file}`;
const srcSet = (file: string) =>
  WIDTHS.map((w) => `${src(file, w)} ${w}w`).join(', ');

// Enhanced slide data with per-slide content for overlay text
const slides = [
  {
    id: 'kanzlei',
    file: 'Hero-slider1.jpg',
    position: '50% 40%',
    href: '/ueber-mich',
    // Text alignment: content on left (start) for LTR, right for RTL
    textAlign: 'start',
    overlay: {
      eyebrow: 'slides.kanzlei.eyebrow',
      title: 'slides.kanzlei.title',
      text: 'slides.kanzlei.text',
      cta: 'slides.kanzlei.cta',
    },
  },
  {
    id: 'ausland',
    file: 'Hero-slider2.jpg',
    position: '50% 40%',
    href: '/rechtsgebiete/auslaenderrecht',
    textAlign: 'start',
    overlay: {
      eyebrow: 'slides.ausland.eyebrow',
      title: 'slides.ausland.title',
      text: 'slides.ausland.text',
      cta: 'slides.ausland.cta',
    },
  },
  {
    id: 'arbeit',
    file: 'Hero-slider3.jpg',
    position: '50% 40%',
    href: '/rechtsgebiete/arbeitsrecht',
    textAlign: 'start',
    overlay: {
      eyebrow: 'slides.arbeit.eyebrow',
      title: 'slides.arbeit.title',
      text: 'slides.arbeit.text',
      cta: 'slides.arbeit.cta',
    },
  },
  {
    id: 'familie',
    file: 'Hero-slider4.jpg',
    position: '50% 40%',
    href: '/rechtsgebiete/familienrecht-scheidung',
    textAlign: 'start',
    overlay: {
      eyebrow: 'slides.familie.eyebrow',
      title: 'slides.familie.title',
      text: 'slides.familie.text',
      cta: 'slides.familie.cta',
    },
  },
  {
    id: 'kontakt',
    file: 'Hero-slider5.jpg',
    position: '50% 40%',
    href: '/kontakt',
    textAlign: 'start',
    overlay: {
      eyebrow: 'slides.kontakt.eyebrow',
      title: 'slides.kontakt.title',
      text: 'slides.kontakt.text',
      cta: 'slides.kontakt.cta',
    },
  },
] as const;

const pad = (n: number) => String(n).padStart(2, '0');

const ring =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-300';

function Arrow({ flip = false, className = '' }: { flip?: boolean; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`h-5 w-5 rtl:rotate-180 ${flip ? 'rotate-180 rtl:rotate-0' : ''} ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M4 12h16m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Hero({ locale }: { locale: Locale }) {
  const t = content[locale].ui.hero;
  const rtl = locale === 'ar';
  const reduce = useReducedMotion();

  const [index, setIndex] = useState(0);
  const [visited, setVisited] = useState<number[]>([0]);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(true);
  const [mounted, setMounted] = useState(false);

  const rootRef = useRef<HTMLElement>(null);
  const touchX = useRef<number | null>(null);

  // Spring animations for smooth premium feel
  const slideY = useSpring(useMotionValue(0), { stiffness: 300, damping: 30 });
  const slideScale = useSpring(useMotionValue(1), { stiffness: 300, damping: 30 });
  const contentOpacity = useSpring(useMotionValue(0), { stiffness: 300, damping: 30 });
  const contentY = useSpring(useMotionValue(20), { stiffness: 300, damping: 30 });
  const overlayOpacity = useSpring(useMotionValue(1), { stiffness: 300, damping: 30 });

  const progress = useMotionValue(0);
  const springProgress = useSpring(progress, { stiffness: 500, damping: 30 });

  const total = slides.length;
  const reduceMotion = reduce || (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const playing = !reduceMotion && !userPaused && !hovered && !focused && inView;
  const slide = slides[index];
  const slideData = t.slides[slide.id];

  const goTo = useCallback(
    (i: number) => {
      const nextIndex = ((i % total) + total) % total;
      if (nextIndex === index) return;

      // Trigger exit animation
      contentOpacity.set(0);
      contentY.set(20);
      slideY.set(30);
      slideScale.set(1.02);

      // After exit, switch slide and animate in
      setTimeout(() => {
        progress.set(0);
        setIndex(((i % total) + total) % total);
      }, reduceMotion ? 150 : 300);
    }, [progress, total, reduceMotion]);

  // Single autoplay loop with requestAnimationFrame
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      const next = progress.get() + dt / INTERVAL;
      if (next >= 1) {
        progress.set(0);
        setIndex((i) => (i + 1) % total);
      } else {
        progress.set(next);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, progress, total]);

  // Mount images progressively
  useEffect(() => {
    setVisited((v) => {
      const s = new Set([...v, index, (index + 1) % total]);
      return s.size === v.length ? v : Array.from(s);
    });
  }, [index, total]);

  // Pause when scrolled out of view
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      threshold: 0.25,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Content animation orchestration on progress change
  useMotionValueEvent(progress, 'change', (latest) => {
    if (latest === 0 && mounted) {
      // New slide - animate in
      slideY.set(0);
      contentOpacity.set(1);
      contentY.set(0);
      overlayOpacity.set(1);
    }
  });

  // Initial mount
  useEffect(() => {
    setMounted(true);
    // Initial content animation
    contentOpacity.set(1);
    contentY.set(0);
    overlayOpacity.set(1);
  }, []);

  // Initial visited
  useEffect(() => {
    setVisited((v) => {
      const s = new Set([...v, index, (index + 1) % total]);
      return s.size === v.length ? v : Array.from(s);
    });
  }, [index, total]);

  // Intersection observer
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      threshold: 0.25,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const step = (d: 1 | -1) => goTo(index + d);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') step(rtl ? -1 : 1);
    if (e.key === 'ArrowLeft') step(rtl ? 1 : -1);
  };
  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 60) return;
    const forward = rtl ? dx > 0 : dx < 0;
    step(forward ? 1 : -1);
  };

  // Text container alignment based on slide and RTL
  const textAlignClass = rtl ? 'text-end' : 'text-start';
  const textContainerClass = `max-w-3xl ${textAlignClass} ${rtl ? 'mr-auto' : 'ml-auto'}`;

  return (
    <section
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={t.carouselLabel}
      onKeyDown={onKeyDown}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false);
      }}
      className="relative isolate min-h-[max(600px,calc(100dvh_-_var(--header-h,5rem)))] overflow-hidden bg-navy text-cream"
    >
      {/* Background Images Layer */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        {slides.map((s, i) => {
          if (!visited.includes(i)) return null;
          const active = i === index;
          return (
            <m.div
              key={s.id}
              className="absolute inset-0"
              initial={
                i === 0 ? { opacity: 1, scale: 1 } : false
              }
              animate={{
                opacity: active ? 1 : 0,
                scale: active ? 1 : 1.04,
              }}
              transition={{
                opacity: { duration: 1.4, ease: EASE },
                scale: { duration: 20, ease: 'linear' },
              }}
              style={{
                willChange: 'transform',
              }}
            >
              <img
                src={src(s.file, 1920)}
                srcSet={srcSet(s.file)}
                sizes="100vw"
                alt=""
                decoding="async"
                loading={i === 0 ? 'eager' : 'lazy'}
                fetchPriority={i === 0 ? 'high' : 'auto'}
                className="h-full w-full object-cover"
                style={{
                  objectPosition: s.position,
                  transformOrigin: 'center center',
                }}
              />

              {/* Per-image subtle color grade */}
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(ellipse at ${s.position}, rgba(154,125,79,0.08) 0%, transparent 60%)`,
                  opacity: active ? 1 : 0,
                  transition: 'opacity 1.4s cubic-bezier(0.22,1,0.36,1)',
                }}
              />
            </m.div>
          );
        })}
      </div>

      {/* Global Overlay - ensures text readability */}
      <m.div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          opacity: overlayOpacity,
        }}
      >
        {/* Base navy overlay - directional for text legibility */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(90deg, rgba(15,32,55,0.2) 0%, rgba(15,32,55,0.72) 12%, rgba(15,32,55,0.78) 50%, rgba(15,32,55,0.72) 88%, rgba(15,32,55,0.2) 100%)',
          }}
        />

        {/* Subtle vignette */}
        <div
          className="absolute inset-0"
          style={{
            boxShadow: 'inset 0 0 240px rgba(0,0,0,0.45)',
          }}
        />

        {/* Premium film grain */}
        <div
          className="absolute inset-0 opacity-[0.012]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 1024 1024' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='grain'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.7' numOctaves='5' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23grain)'/%3E%3C/svg%3E")`,
            backgroundSize: '1024px',
          }}
        />

        {/* Subtle gold radial glow - positioned for text side */}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse at ${rtl ? '12%' : '88%'} 50%, rgba(154,125,79,0.05) 0%, transparent 50%)`,
          }}
        />
      </m.div>

      {/* Arch from the letterhead - premium gold line */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 640"
        fill="none"
        className="pointer-events-none absolute bottom-0 end-[5%] hidden h-[85%] w-auto lg:block opacity-70"
        style={{ filter: 'drop-shadow(0 0 20px rgba(154,125,79,0.4))' }}
      >
        <path
          d="M2 640V200C2 90 91 2 200 2s198 88 198 198v440"
          stroke="#9A7D4F"
          strokeOpacity=".8"
          strokeWidth="1.5"
        />
        <path
          d="M2 640V200C2 90 91 2 200 2s198 88 198 198v440"
          stroke="#AE9772"
          strokeOpacity=".4"
          strokeWidth="0.5"
        />
      </svg>

      {/* Content Layer - Text overlays on images - CENTERED */}
      <m.div
        className="relative z-10 flex min-h-[inherit] max-w-7xl w-full flex-col justify-center items-center px-6 pb-40 pt-20 sm:px-10 lg:px-16"
        style={{
          opacity: contentOpacity,
          y: contentY,
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={slide.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.8, ease: EASE }}
            className="max-w-3xl w-full text-center"
            style={{
              y: slideY,
              scale: slideScale,
            }}
          >
            {/* Eyebrow with gold accent line - premium styling */}
            <p className="mb-6 flex items-center justify-center gap-4 text-[11px] font-medium uppercase tracking-[0.24em] !text-paper rtl:tracking-normal">
              <span
                className="h-px w-16 bg-gradient-to-r from-gold-500 via-gold-300 to-gold-500"
                aria-hidden="true"
              />
              {slideData.eyebrow}
            </p>

            {/* Headline - premium serif with gold gradient accent word */}
            <h1
              className="font-serif text-[clamp(2.8rem,8vw,7rem)] font-light leading-[1.02] tracking-tight [text-wrap:balance] rtl:font-arabic rtl:tracking-normal mb-8"
              dangerouslySetInnerHTML={{ __html: slideData.title }}
              style={{
                // Gold gradient for <em> words
                background: 'linear-gradient(135deg, #F2EBE3 0%, #AE9772 50%, #F2EBE3 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                // Premium text shadow for depth
                textShadow: '0 2px 40px rgba(0,0,0,0.4), 0 0 80px rgba(154,125,79,0.1)',
              }}
            />

            {/* Body text - premium readability - no navy, pure cream/gold */}
            <p className="max-w-xl text-base leading-relaxed !text-paper sm:text-lg mb-10" style={{
              textShadow: '0 1px 20px rgba(0,0,0,0.3)',
              fontWeight: 300,
              letterSpacing: '0.01em',
            }}>
              {slideData.text}
            </p>

            {/* CTA Group - CENTERED */}
            <div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-4">
              {/* Primary CTA - Premium button with shine effect */}
              <Link
                href={`/${locale}${slide.href}`}
                className={`group relative inline-flex items-center gap-3 bg-gradient-to-r from-gold-600 to-gold-500 px-10 py-4.5 text-xs font-medium uppercase tracking-[0.18em] text-white overflow-hidden transition-all duration-500 hover:from-gold-500 hover:to-gold-400 hover:shadow-[0_0_40px_rgba(154,125,79,0.4)] rtl:tracking-normal ${ring}`}
              >
                <span className="relative z-10 flex items-center gap-3">
                  {slideData.cta}
                  <span className="transition-transform duration-500 group-hover:translate-x-1.5 rtl:group-hover:-translate-x-1.5">
                  <Arrow className="text-white group-hover:text-white" />
                  </span>
                </span>
                {/* Shine sweep effect */}
                <span
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out"
                  aria-hidden="true"
                />
              </Link>

              {/* Call Button - Icon only, premium gold style */}
              <a
                href={`tel:${PHONE_CLEAN}`}
                className={`group relative inline-flex items-center justify-center gap-3 min-w-[56px] h-14 rounded-full border-2 border-gold-400/50 bg-gradient-to-br from-gold-600/20 to-gold-500/10 backdrop-blur-sm text-gold-300 transition-all duration-500 hover:border-gold-300 hover:bg-gradient-to-br hover:from-gold-600/30 hover:to-gold-500/20 hover:shadow-[0_0_30px_rgba(154,125,79,0.4)] hover:scale-105 ${ring}`}
                aria-label={t.call}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5 !text-champagne-400 group-hover:!text-champagne-300 transition-colors"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span className="sr-only">{t.call}: {PHONE}</span>
                {/* Subtle pulse ring on hover */}
                <span
                  className="absolute inset-0 rounded-full border-2 border-gold-400/50 opacity-0 group-hover:opacity-100 group-hover:animate-ping transition-all duration-500"
                  aria-hidden="true"
                />
              </a>
            </div>
          </m.div>
        </AnimatePresence>
      </m.div>

      {/* Premium Controls */}
      <div className="absolute inset-x-0 bottom-0 z-20">
        <div className="mx-auto flex max-w-7xl items-center gap-5 px-6 pb-8 sm:px-10 lg:px-16">
          {/* Progress Segments */}
          <div className="flex max-w-md flex-1 gap-1.5">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={t.goTo.replace('{n}', String(i + 1))}
                aria-current={i === index ? 'true' : undefined}
                className={`relative flex-1 h-[3px] rounded-full overflow-hidden bg-cream/15 transition-all duration-500 ${ring}`}
              >
                <m.span
                  className="block h-full origin-left bg-gradient-to-r from-gold-500 via-gold-300 to-gold-500 rtl:origin-right"
                  style={{
                    scaleX:
                      i === index
                        ? reduceMotion
                          ? 1
                          : springProgress
                        : i < index
                        ? 1
                        : 0,
                  }}
                />
                {/* Segment number tooltip */}
                <span
                  className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] font-mono tabular-nums text-gold-400/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap"
                  aria-hidden="true"
                >
                  {pad(i + 1)}
                </span>
              </button>
            ))}
          </div>

          {/* Counter */}
          <span className="hidden text-sm tabular-nums tracking-[0.2em] text-cream/60 sm:block min-w-[48px] text-center">
            <m.span
              className="inline-block"
              animate={{ y: 0 }}
              style={{ lineHeight: 1 }}
            >
              {pad(index + 1)}
            </m.span>
            <span className="text-cream/30 mx-1">/</span>
            <span className="text-cream/40">{pad(total)}</span>
          </span>

          {/* Navigation Controls */}
          <div className="ms-auto flex items-center gap-2">
            {/* Play/Pause */}
            {!reduceMotion && (
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? t.play : t.pause}
                aria-pressed={!userPaused}
                className={`group relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-gold-400/50 bg-gradient-to-br from-gold-600/20 to-gold-500/10 backdrop-blur-sm text-gold-300 transition-all duration-500 hover:border-gold-300 hover:bg-gradient-to-br hover:from-gold-600/30 hover:to-gold-500/20 hover:shadow-[0_0_30px_rgba(154,125,79,0.4)] hover:scale-105 ${ring}`}
              >
                {userPaused ? (
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 text-champagne-400 group-hover:text-champagne-300 group-hover:scale-110 transition-transform duration-300" fill="currentColor">
                    <path d="M7 5v14l12-7z" />
                  </svg>
                ) : (
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 text-champagne-400 group-hover:text-champagne-300" fill="currentColor">
                    <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
                  </svg>
                )}
                {/* Pulse when playing */}
                {!userPaused && (
                  <span
                    className="absolute inset-0 rounded-full border-2 border-gold-400/50 opacity-0 animate-ping"
                    aria-hidden="true"
                  />
                )}
              </button>
            )}

            {/* Previous */}
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label={t.prev}
              className={`group relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-gold-400/50 bg-gradient-to-br from-gold-600/20 to-gold-500/10 backdrop-blur-sm text-gold-300 transition-all duration-500 hover:border-gold-300 hover:bg-gradient-to-br hover:from-gold-600/30 hover:to-gold-500/20 hover:shadow-[0_0_30px_rgba(154,125,79,0.4)] hover:scale-105 ${ring}`}
            >
              <Arrow flip={true} className="h-5 w-5 text-champagne-400 group-hover:text-champagne-300 group-hover:translate-x-[-2px] rtl:group-hover:translate-x-[2px] transition-transform duration-300" />
            </button>

            {/* Next */}
            <button
              type="button"
              onClick={() => step(1)}
              aria-label={t.next}
              className={`group relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-gold-400/50 bg-gradient-to-br from-gold-600/20 to-gold-500/10 backdrop-blur-sm text-gold-300 transition-all duration-500 hover:border-gold-300 hover:bg-gradient-to-br hover:from-gold-600/30 hover:to-gold-500/20 hover:shadow-[0_0_30px_rgba(154,125,79,0.4)] hover:scale-105 ${ring}`}
            >
              <Arrow className="h-5 w-5 text-champagne-400 group-hover:text-champagne-300 group-hover:translate-x-[2px] rtl:group-hover:translate-x-[-2px] transition-transform duration-300" />
            </button>
          </div>
        </div>
      </div>

      {/* Screen reader status */}
      <p className="sr-only" aria-live={playing ? 'off' : 'polite'}>
        {t.status.replace('{current}', String(index + 1)).replace('{total}', String(total))}
      </p>
    </section>
  );
}
