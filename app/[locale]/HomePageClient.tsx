"use client";

import Link from "next/link";
import { Reveal } from "@/components/motion/MotionElements";
import {
  AppIcon,
  Badge,
  ButtonLink,
  Container,
  Heading,
  Text,
  ServicesSlider,
} from "@/components/ui";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { locales, site, type Locale } from "@/config/site";
import { content, getLocalizedPath } from "@/content";

interface HomePageClientProps {
  locale: Locale;
  data: typeof content.de;
}

export function HomePageClient({ locale, data }: HomePageClientProps) {
  return (
    <>
      <ServicesSlider locale={locale} />
      <section className="bg-navy-900 px-5 py-16 text-white sm:px-8 lg:px-12 lg:py-24">
        <Container className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <Reveal className="max-w-3xl">
            <p className="tracking-eyebrow text-champagne-200 mb-3 text-xs font-semibold uppercase">
              {data.nav.about}
            </p>
            <Heading tone="inverse">{data.pages.home.items[0]?.title}</Heading>
            <Text tone="inverse" className="max-w-3xl">
              {data.ui.aboutTeaser}
            </Text>
          </Reveal>
          <Link
            className="decoration-champagne-300 hover:text-champagne-200 inline-flex min-h-11 shrink-0 items-center gap-2 font-semibold text-white underline underline-offset-4"
            href={getLocalizedPath(locale, "about")}
          >
            {data.nav.about}{" "}
            <AppIcon
              icon={ArrowRight}
              size={18}
              strokeWidth={1.75}
              className="rtl:rotate-180"
            />
          </Link>
        </Container>
      </section>
      <section className="bg-neutral-100 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <Container>
          <Reveal className="max-w-4xl">
            <p className="tracking-eyebrow text-champagne-800 mb-3 text-xs font-semibold uppercase">
              {data.ui.language}
            </p>
            <Heading>{site.address.city}</Heading>
            <Text tone="caption" className="max-w-3xl">
              {data.ui.appointmentIntro}
            </Text>
            <Text tone="caption" className="max-w-3xl">
              {data.ui.homeIntro}
            </Text>
            <div className="mt-6 flex flex-wrap gap-2">
              {locales.map((lang) => (
                <Badge key={lang}>{content[lang].languageName}</Badge>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>
      <section className="bg-champagne-100 px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
        <Container className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-3xl">
            <p className="tracking-eyebrow text-champagne-700 mb-3 text-xs font-semibold uppercase">
              {data.nav.fees}
            </p>
            <Text className="text-navy-900">{data.pages.fees.intro}</Text>
          </div>
          <ButtonLink
            variant="secondary"
            href={getLocalizedPath(locale, "fees")}
          >
            {data.nav.fees}
          </ButtonLink>
        </Container>
      </section>
      <section className="bg-navy-950 px-5 py-16 text-white sm:px-8 lg:px-12 lg:py-24">
        <Container className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <Reveal className="max-w-3xl">
            <p className="tracking-eyebrow text-champagne-200 mb-3 text-xs font-semibold uppercase">
              {data.nav.contact}
            </p>
            <Heading tone="inverse">{data.ui.contactCta}</Heading>
            <Text tone="inverse">{data.ui.appointmentIntro}</Text>
          </Reveal>
          <ButtonLink
            variant="secondary"
            href={site.calendlyUrl}
            target="_blank"
            rel="noreferrer"
          >
            {data.nav.appointment}{" "}
            <AppIcon
              icon={ArrowUpRight}
              size={16}
              strokeWidth={1.75}
              className="rtl:-scale-x-100"
            />
          </ButtonLink>
        </Container>
      </section>
    </>
  );
}
