import type { Locale } from "@/config/site";

/**
 * Hero slideshow configuration.
 * All text content comes from /messages/{locale}.json via the altKey and captionKey.
 * Images are expected at /public/images/hero/hero-{1..5}.jpg
 * If images are missing, elegant navy/gold duotone placeholders will be shown (see TODO list).
 */

export interface HeroSlide {
  id: number;
  /** Image source path (relative to /public) */
  src: string;
  /** Localized alt text key in messages/{locale}.ui.hero.alt[N] */
  altKey: string;
  /** Focal point for object-position (e.g., "center 30%") — portrait-friendly crop on mobile */
  focalPoint: string;
  /** Optional localized caption key in messages/{locale}.ui.hero.caption[N] */
  captionKey?: string;
}

export const heroSlides: HeroSlide[] = [
  {
    id: 1,
    src: "https://res.cloudinary.com/afpwabxm/image/upload/v1797179622/Hero-slider1.jpg",
    altKey: "hero.alt1",
    focalPoint: "center 35%",
    captionKey: "hero.caption1",
  },
  {
    id: 2,
    src: "https://res.cloudinary.com/afpwabxm/image/upload/v1797179622/Hero-slider2.jpg",
    altKey: "hero.alt2",
    focalPoint: "center 40%",
    captionKey: "hero.caption2",
  },
  {
    id: 3,
    src: "https://res.cloudinary.com/afpwabxm/image/upload/v1797179622/Hero-slider3.jpg",
    altKey: "hero.alt3",
    focalPoint: "center 30%",
    captionKey: "hero.caption3",
  },
  {
    id: 4,
    src: "https://res.cloudinary.com/afpwabxm/image/upload/v1797179622/Hero-slider4.jpg",
    altKey: "hero.alt4",
    focalPoint: "center 45%",
    captionKey: "hero.caption4",
  },
  {
    id: 5,
    src: "https://res.cloudinary.com/afpwabxm/image/upload/v1797179622/Hero-slider5.jpg",
    altKey: "hero.alt5",
    focalPoint: "center 35%",
    captionKey: "hero.caption5",
  },
] as const;

/** Default autoplay interval in milliseconds */
export const AUTOPLAY_INTERVAL = 6000;

/** Transition duration in milliseconds */
export const TRANSITION_DURATION = 1200;

/** Ken Burns drift max scale delta (1.06 = 6%) */
export const KEN_BURNS_MAX_SCALE = 1.06;

/** Initial scale for incoming image (1.12 = 12% zoom) */
export const INCOMING_INITIAL_SCALE = 1.12;

/** Outgoing image scale (1.04 = 4% zoom) */
export const OUTGOING_SCALE = 1.04;

/** Parallax factor (0.08 = 8%) */
export const PARALLAX_FACTOR = 0.08;

/**
 * Get localized alt text for a slide
 */
export function getSlideAlt(locale: Locale, slide: HeroSlide): string {
  const messages = (globalThis as unknown as { __MESSAGES__?: Record<string, unknown> }).__MESSAGES__;
  // This will be replaced by actual message lookup in the component
  return `hero.${slide.altKey}`;
}

/**
 * Get localized caption for a slide (if available)
 */
export function getSlideCaption(locale: Locale, slide: HeroSlide): string | undefined {
  if (!slide.captionKey) return undefined;
  return `hero.${slide.captionKey}`;
}