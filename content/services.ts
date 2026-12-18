import { content, getLocalizedPath } from "@/content";
import type { Locale } from "@/config/site";

/** Ordering and image paths stay in code; every visitor-facing string lives in messages. */
export const serviceCards = [
  {
    id: "auslaenderrecht",
    order: 1,
    src: "/images/services/auslaenderrecht.webp",
    placeholderSrc: "/images/services/svc-auslaenderrecht.svg",
  },
  {
    id: "verkehrsrecht",
    order: 2,
    src: "/images/services/verkehrsrecht.webp",
    placeholderSrc: "/images/services/svc-verkehrsrecht.svg",
  },
  {
    id: "arbeitsrecht",
    order: 3,
    src: "/images/services/arbeitsrecht.webp",
    placeholderSrc: "/images/services/svc-arbeitsrecht.svg",
  },
  {
    id: "familienrecht",
    order: 4,
    src: "/images/services/familienrecht.webp",
    placeholderSrc: "/images/services/svc-familienrecht.svg",
  },
  {
    id: "mietrecht",
    order: 5,
    src: "/images/services/mietrecht.webp",
    placeholderSrc: "/images/services/svc-mietrecht.svg",
  },
  {
    id: "strafrecht",
    order: 6,
    src: "/images/services/strafrecht.webp",
    placeholderSrc: "/images/services/svc-strafrecht.svg",
  },
] as const;

export type ServiceId = (typeof serviceCards)[number]["id"];

export interface ServiceImage {
  src: string;
  placeholderSrc: string;
  width: number;
  height: number;
  alt: string;
  available: boolean;
}

export interface ServiceSlide {
  id: ServiceId;
  index: number;
  numeral: string;
  title: string;
  description: string;
  cta: string;
  href: string;
  image: ServiceImage;
  topics: string[];
}

const ARABIC_INDIC = "٠١٢٣٤٥٦٧٨٩";

function formatNumeral(value: number, locale: Locale): string {
  const digits = String(value).padStart(2, "0");
  return locale === "ar"
    ? digits.replace(/\d/g, (digit) => ARABIC_INDIC[Number(digit)])
    : digits;
}

export function getServiceSlides(locale: Locale): ServiceSlide[] {
  const messages = content[locale].ui.Services.items;

  return [...serviceCards]
    .sort((first, second) => first.order - second.order)
    .map(({ id, src, placeholderSrc }, index) => {
      const copy = messages[id];
      const service = content[locale].services.find((item) => item.id === id);
      if (!copy || !service) {
        throw new Error(
          `Missing service-card content for "${id}" in "${locale}".`,
        );
      }

      return {
        id,
        index,
        numeral: formatNumeral(index + 1, locale),
        title: copy.title,
        description: copy.description,
        cta: copy.cta,
        href: getLocalizedPath(locale, id),
        topics: copy.topics,
        image: {
          src,
          placeholderSrc,
          width: 640,
          height: 853,
          alt: copy.title,
          // The current site includes editorial SVG stand-ins, but no service WebP photos yet.
          available: false,
        },
      };
    });
}
