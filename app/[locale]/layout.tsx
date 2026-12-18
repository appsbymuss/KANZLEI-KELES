import type { Metadata } from "next";
import { notFound } from "next/navigation";
import localFont from "next/font/local";
import { ConsentProvider } from "@/components/ConsentProvider";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/layout/Header";
import { JsonLd } from "@/components/JsonLd";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { content } from "@/content";
import { locales, site, type Locale } from "@/config/site";

export const dynamicParams = false;
// Cormorant Garamond and Noto Naskh Arabic are self-hosted from OFL packages.
// Inter is preferred in the CSS stack and falls back to the system sans font.
const arabic = localFont({
  src: "../../node_modules/@fontsource-variable/noto-naskh-arabic/files/noto-naskh-arabic-arabic-wght-normal.woff2",
  display: "swap",
  weight: "100 900",
  variable: "--font-noto-arabic",
});
const cormorant = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2",
      weight: "300 700",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-italic.woff2",
      weight: "300 700",
      style: "italic",
    },
  ],
  display: "swap",
  variable: "--font-cormorant",
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) return {};
  const selected = locale as Locale;
  const home = content[selected].pages.home;
  return {
    metadataBase: new URL(site.origin),
    title: { default: home.title, template: `%s | ${site.firm}` },
    description: home.description,
    openGraph: {
      type: "website",
      locale: { de: "de_DE", en: "en_US", tr: "tr_TR", ar: "ar_AR" }[selected],
      siteName: site.firm,
      title: home.title,
      description: home.description,
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale: value } = await params;
  if (!locales.includes(value as Locale)) notFound();
  const locale = value as Locale;
  const lawyerName = content.de.ui.lawyerLabel.replace(
    `${content.de.ui.professionalTitle} `,
    "",
  );
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": ["LegalService", "Attorney", "LocalBusiness"],
      name: site.firm,
      url: site.origin,
      telephone: site.phone,
      email: site.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: site.address.street,
        postalCode: site.address.postalCode,
        addressLocality: site.address.city,
        addressCountry: "DE",
      },
      areaServed: { "@type": "Country", name: content[locale].ui.countryName },
      openingHours: content[locale].ui.openingHoursTodo,
      knowsLanguage: locales.map((language) => content[language].languageName),
      founder: {
        "@type": "Person",
        name: lawyerName,
        jobTitle: content[locale].ui.professionalTitle,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Person",
      name: lawyerName,
      jobTitle: content[locale].ui.professionalTitle,
      worksFor: { "@type": "LegalService", name: site.firm },
    },
  ] as Record<string, unknown>[];
  return (
    <div
      className={`${arabic.variable} ${cormorant.variable}${locale === "ar" ? "font-arabic" : ""}`}
      data-locale-root={locale}
    >
      <MotionProvider>
        <ConsentProvider locale={locale}>
          <JsonLd data={structuredData} />
          <Header locale={locale} />
          <main id="main-content" tabIndex={-1}>
            {children}
          </main>
          <Footer locale={locale} />
        </ConsentProvider>
      </MotionProvider>
    </div>
  );
}
