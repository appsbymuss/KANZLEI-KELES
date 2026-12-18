import type { Metadata } from "next";
import { locales, site, type Locale } from "@/config/site";
import { content, getLocalizedPath } from "@/content";
import { PracticeMarquee } from "@/components/motion/PracticeMarquee";
import { Hero } from "@/components/sections/Hero";
import { HomePageClient } from "./HomePageClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const page = content[locale].pages.home;
  const languages = Object.fromEntries(
    locales.map((lang) => [
      lang,
      `${site.origin}${getLocalizedPath(lang, "home")}`,
    ]),
  );
  return {
    title: page.title,
    description: page.description,
    alternates: {
      canonical: `${site.origin}${getLocalizedPath(locale, "home")}`,
      languages: { ...languages, "x-default": languages.de },
    },
    openGraph: {
      title: page.title,
      description: page.description,
      url: `${site.origin}${getLocalizedPath(locale, "home")}`,
      type: "website",
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
        },
      ],
    },
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const data = content[locale];
  return (
    <main id="main-content" tabIndex={-1}>
      <Hero locale={locale} />
      <PracticeMarquee locale={locale} />
      <HomePageClient locale={locale} data={data} />
    </main>
  );
}
