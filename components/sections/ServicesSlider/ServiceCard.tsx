"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import type { ServiceSlide } from "@/content/services";
import type { Locale } from "@/config/site";

export function ServiceCard({
  slide,
  locale,
}: {
  slide: ServiceSlide;
  locale: Locale;
}) {
  const [imageSrc, setImageSrc] = useState(
    slide.image.available ? slide.image.src : slide.image.placeholderSrc,
  );
  const [showPlaceholder, setShowPlaceholder] = useState(false);

  return (
    <Link
      href={slide.href}
      className={cn(
        "service-card group/card border-gold-600/30 relative flex h-full min-w-0 flex-col border bg-white text-start",
        "focus-visible:outline-gold-700 focus-visible:outline-2 focus-visible:outline-offset-4",
        "motion-reduce:transform-none motion-reduce:transition-none",
      )}
      aria-label={`${slide.title}. ${slide.description} ${slide.cta}`}
      data-service-card={slide.id}
      data-locale={locale}
    >
      <div className="relative px-5 pt-5 sm:px-6 sm:pt-6">
        <div className="service-card__arch bg-navy-900 relative aspect-[4/5] overflow-hidden rounded-t-[50%] lg:aspect-[3/4]">
          {showPlaceholder ? (
            <div
              className="service-card__placeholder absolute inset-0 grid place-items-center"
              aria-hidden="true"
            >
              <span className="text-gold-300/75 font-serif text-[clamp(5rem,10vw,8rem)] leading-none">
                {slide.numeral}
              </span>
              <span className="service-card__placeholder-mark border-gold-300/35 absolute inset-[12%] border" />
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- Static export uses prepared, pre-sized local assets.
            <img
              className="service-card__photo absolute inset-0 h-full w-full object-cover"
              src={imageSrc}
              alt=""
              width={slide.image.width}
              height={slide.image.height}
              loading="lazy"
              decoding="async"
              sizes="(max-width: 639px) 88vw, (max-width: 1023px) 44vw, 29vw"
              onError={() => {
                if (imageSrc !== slide.image.placeholderSrc) {
                  setImageSrc(slide.image.placeholderSrc);
                } else {
                  setShowPlaceholder(true);
                }
              }}
            />
          )}
          <span
            className="service-card__image-wash pointer-events-none absolute inset-0"
            aria-hidden="true"
          />
          <span
            className="service-card__grain pointer-events-none absolute inset-0"
            aria-hidden="true"
          />
        </div>

        <span
          className="service-card__number absolute start-7 -bottom-4 z-10"
          aria-hidden="true"
        >
          <span
            dir="ltr"
            className="block font-serif text-[clamp(3.75rem,7vw,6rem)] leading-[0.9] tracking-tight"
          >
            {slide.numeral}
          </span>
        </span>
      </div>

      <div className="flex flex-1 flex-col px-5 pt-9 pb-5 sm:px-6 sm:pb-6">
        <h3 className="service-card__title text-navy-900 mb-3 font-serif text-[clamp(1.55rem,2.1vw,1.9rem)] leading-[1.08]">
          {slide.title}
        </h3>
        <p className="text-navy-600 mb-5 max-w-[38ch] text-[0.9375rem] leading-7">
          {slide.description}
        </p>

        <ul className="mb-6 flex flex-wrap gap-2" aria-label={slide.title}>
          {slide.topics.map((topic) => (
            <li
              key={topic}
              className="border-gold-600/35 text-navy-700 border px-2 py-1 text-[0.675rem] leading-4 font-semibold tracking-[0.08em] uppercase rtl:tracking-normal"
            >
              {topic}
            </li>
          ))}
        </ul>

        <span className="service-card__action border-gold-600/30 text-gold-700 mt-auto flex items-center justify-between gap-4 border-t pt-4 text-sm font-semibold">
          <span>{slide.cta}</span>
          <svg
            className="service-card__arrow size-5 shrink-0 rtl:rotate-180"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <path d="M4 12h15m-6-6 6 6-6 6" />
          </svg>
        </span>
      </div>
    </Link>
  );
}
