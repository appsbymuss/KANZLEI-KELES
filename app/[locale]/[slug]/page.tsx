import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { locales, site, type Locale } from "@/config/site";
import {
  content,
  getLocalizedPath,
  getPageKey,
  getServiceByPage,
} from "@/content";
import { Accordion } from "@/components/Accordion";
import { ContactForm } from "@/components/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import { CookieSettingsButton } from "@/components/CookieSettingsButton";
import {
  AppIcon,
  Badge,
  ButtonLink,
  Card,
  Container,
  Heading,
  IconWrapper,
  Prose,
  SectionHeading,
  Text,
  ServicesSlider,
} from "@/components/ui";
import {
  MotionRule,
  Magnetic,
  Reveal,
  Stagger,
  StaggerItem,
} from "@/components/motion/MotionElements";
import { Logo } from "@/components/Logo";
import {
  ArrowUpRight,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Scale,
} from "lucide-react";
import { motionTokens } from "@/lib/motion";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;

function decodeRouteSlug(slug: string): string {
  return decodeURIComponent(slug);
}

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    Object.entries(content[locale].routes)
      .filter(([, slug]) => slug.length > 0)
      .map(([, slug]) => ({ locale, slug })),
  );
}

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  if (!locales.includes(rawLocale as Locale)) return {};
  const locale = rawLocale as Locale;
  const decodedSlug = decodeRouteSlug(slug);
  const key = getPageKey(locale, decodedSlug);
  if (!key) return {};
  const service = getServiceByPage(locale, decodedSlug);
  const page = service
    ? { title: service.title, description: service.summary }
    : content[locale].pages[key];
  if (!page) return {};
  const languages = Object.fromEntries(
    locales.map((lang) => [
      lang,
      `${site.origin}${getLocalizedPath(lang, key)}`,
    ]),
  );
  const canonical = `${site.origin}${getLocalizedPath(locale, key)}`;
  return {
    title: page.title,
    description: page.description,
    alternates: {
      canonical,
      languages: { ...languages, "x-default": languages.de },
    },
    openGraph: {
      ...(parent as Metadata).openGraph,
      title: page.title,
      description: page.description,
      url: canonical,
      type: "website",
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
        },
      ],
    },
    ...(key === "designSystem" || key === "motionLab"
      ? { robots: { index: false, follow: false } }
      : {}),
  };
}

export default async function ContentPage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  if (!locales.includes(rawLocale as Locale)) notFound();
  const locale = rawLocale as Locale;
  const decodedSlug = decodeRouteSlug(slug);
  const key = getPageKey(locale, decodedSlug);
  if (!key) notFound();
  const data = content[locale];
  const service = getServiceByPage(locale, decodedSlug);
  const page = service ? null : data.pages[key];
  const legalPage = key === "imprint" || key === "privacy";
  if (!service && !page) notFound();
  const canonicalUrl = `${site.origin}${getLocalizedPath(locale, key)}`;
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: data.nav.home,
        item: `${site.origin}${getLocalizedPath(locale, "home")}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: service?.title ?? page?.heading,
        item: canonicalUrl,
      },
    ],
  };

  const faqSchema = service
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: service.faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      }
    : null;

  return (
    <main id="main-content" tabIndex={-1}>
      <JsonLd data={faqSchema ? [breadcrumbs, faqSchema] : breadcrumbs} />
      <section className="bg-neutral-100 px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
        <Container>
          <nav
            className="mb-5 text-sm text-neutral-700"
            aria-label={data.ui.mainNavigation}
          >
            <ol className="flex flex-wrap items-center gap-2" role="list">
              <li>
                <Link
                  className="hover:text-navy-900 underline-offset-4"
                  href={getLocalizedPath(locale, "home")}
                >
                  {data.nav.home}
                </Link>
              </li>
              {service && <li aria-hidden="true">/</li>}
              {service && (
                <li>
                  <Link
                    className="hover:text-navy-900 underline-offset-4"
                    href={getLocalizedPath(locale, "services")}
                  >
                    {data.nav.services}
                  </Link>
                </li>
              )}
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-navy-900 font-medium">
                {service?.title ?? page?.heading}
              </li>
            </ol>
          </nav>
          <p className="tracking-eyebrow text-champagne-800 mb-3 text-xs font-semibold uppercase">
            {site.firm}
          </p>
          <Heading level="h1" className="max-w-heading">
            {service?.title ?? page?.heading}
          </Heading>
          <Text tone="lead" className="max-w-3xl">
            {service?.intro ?? page?.intro}
          </Text>
        </Container>
      </section>
      {!service && key === "services" && page && (
        <ServicesSlider locale={locale} />
      )}
      {!service && key === "about" && page && (
        <section className="bg-surface px-5 py-12 sm:px-8 lg:px-12 lg:py-24">
          <Container className="lg:max-w-7xl">
            <div className="lg:grid lg:grid-cols-2 lg:items-center lg:gap-16">
              <div className="relative order-2 lg:order-1">
                <div
                  className="border-navy-200/50 relative overflow-hidden rounded-2xl border shadow-[0_20px_40px_-12px_rgba(15,32,55,0.35)]"
                  style={{ aspectRatio: "4 / 5" }}
                >
                  <Image
                    src="/lawyer-portrait.png"
                    alt={data.ui.lawyerLabel}
                    className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 hover:scale-105"
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px"
                  />
                  <div className="from-navy-900/60 absolute inset-0 bg-gradient-to-t via-transparent to-transparent" />
                  <div className="absolute inset-0 bg-[url('/lawyer-portrait.png')] bg-cover bg-center opacity-10" />
                </div>
                <div className="mt-8 flex flex-col items-center text-center sm:text-left">
                  <div className="bg-champagne-500/10 text-champagne-700 border-champagne-200 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium">
                    <span className="bg-champagne-600 h-2 w-2 rounded-full" />
                    {data.nav.services}
                  </div>
                  <p className="text-navy-900 mt-4 text-lg font-medium">
                    {data.ui.lawyerLabel}
                  </p>
                  <p className="mt-1 text-neutral-600">
                    {data.ui.professionalTitle}
                  </p>
                </div>
              </div>
              <div className="order-1 mt-12 lg:order-2 lg:mt-0">
                <p className="tracking-eyebrow text-champagne-800 mb-4 text-xs font-semibold uppercase">
                  {data.ui.aboutTeaser.split(".")[0]}
                </p>
                <h2 className="text-navy-900 mb-6 text-3xl leading-tight font-medium">
                  {page.heading}
                </h2>
                <Text tone="lead" className="mb-8 max-w-xl leading-relaxed">
                  {page.intro}
                </Text>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <AppIcon
                      icon={MapPin}
                      size={18}
                      strokeWidth={1.75}
                      className="text-champagne-600 mt-0.5 shrink-0"
                    />
                    <div>
                      <p className="text-navy-900 text-sm font-medium">
                        {site.address.city}
                      </p>
                      <p className="text-sm text-neutral-600">
                        {site.address.street}
                        <br />
                        {site.address.postalCode} {site.address.city}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <AppIcon
                      icon={Phone}
                      size={18}
                      strokeWidth={1.75}
                      className="text-champagne-600 mt-0.5 shrink-0"
                    />
                    <div>
                      <p className="text-navy-900 text-sm font-medium">
                        {data.nav.contact}
                      </p>
                      <a
                        className="text-champagne-700 hover:text-champagne-900 text-sm underline underline-offset-4"
                        href={`tel:${site.phone.replaceAll(" ", "")}`}
                      >
                        {site.phone}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <AppIcon
                      icon={Mail}
                      size={18}
                      strokeWidth={1.75}
                      className="text-champagne-600 mt-0.5 shrink-0"
                    />
                    <div>
                      <p className="text-navy-900 text-sm font-medium">Email</p>
                      <a
                        className="text-champagne-700 hover:text-champagne-900 text-sm underline underline-offset-4"
                        href={`mailto:${site.email}`}
                      >
                        {site.email}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Container>
        </section>
      )}

      {service && (
        <>
          {service.subservices.length >= 5 && (
            <div className="border-line bg-paper/95 sticky top-20 z-20 hidden border-y px-5 py-3 backdrop-blur lg:block">
              <nav
                className="max-w-content mx-auto flex gap-5 overflow-x-auto text-sm"
                aria-label={service.title}
              >
                {service.subservices.map((item) => (
                  <a
                    className="decoration-champagne-500 hover:text-navy-900 shrink-0 text-neutral-700 underline underline-offset-4"
                    key={item.anchor}
                    href={`#${item.anchor}`}
                  >
                    {item.title}
                  </a>
                ))}
              </nav>
            </div>
          )}
          <section className="bg-surface px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
            <Container>
              <Reveal className="mb-8 max-w-3xl">
                <p className="tracking-eyebrow text-champagne-800 mb-3 text-xs font-semibold uppercase">
                  {data.nav.services}
                </p>
                <Heading>{service.title}</Heading>
                <MotionRule />
              </Reveal>
              <Stagger className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {service.subservices.map((item) => (
                  <StaggerItem className="min-w-0" key={item.anchor}>
                    <Card id={item.anchor} className="h-full scroll-mt-32">
                      <IconWrapper className="mb-3">
                        <AppIcon icon={Scale} size={20} strokeWidth={1.75} />
                      </IconWrapper>
                      <Heading level="h3" className="mb-3">
                        {item.title}
                      </Heading>
                      <Text>{item.text}</Text>
                    </Card>
                  </StaggerItem>
                ))}
              </Stagger>
            </Container>
          </section>
          {service.id === "auslaenderrecht" && <StudySteps locale={locale} />}
          <section className="bg-neutral-100 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
            <Container>
              <Reveal className="mb-8 max-w-3xl">
                <Heading>{data.ui.faqHeading}</Heading>
                <MotionRule />
              </Reveal>
              <Accordion items={service.faqs} />
              <p className="rounded-card border-champagne-500 bg-champagne-50 mt-6 max-w-3xl border-s-2 p-4 text-sm leading-6 text-neutral-800">
                {data.ui.faqDraft}
              </p>
            </Container>
          </section>
          <section className="bg-surface px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
            <Container>
              <Reveal className="mb-8">
                <Heading>{data.ui.allServices}</Heading>
                <MotionRule />
              </Reveal>
              {/* Stagger grid for related services - populated dynamically if needed */}
            </Container>
          </section>
          <section className="bg-navy-950 px-5 py-16 text-white sm:px-8 lg:px-12 lg:py-24">
            <Container className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
              <Reveal className="max-w-3xl">
                <Heading tone="inverse">{data.ui.contactCta}</Heading>
                <Text tone="inverse">{data.ui.appointmentIntro}</Text>
              </Reveal>
              <ButtonLink
                variant="primary"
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
      )}
      {!service && page && key === "designSystem" && (
        <div className="bg-paper">
          <section className="px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
            <Container>
              <SectionHeading
                eyebrow={data.nav.services}
                title={data.ui.allServices}
                description={data.ui.appointmentIntro}
              />
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {locales.map((exampleLocale) => {
                  const sample = content[exampleLocale];
                  return (
                    <section
                      className="rounded-card border-champagne-200 bg-surface shadow-card space-y-5 border p-5"
                      key={exampleLocale}
                      lang={exampleLocale}
                      dir={exampleLocale === "ar" ? "rtl" : "ltr"}
                    >
                      <Badge>{sample.languageName}</Badge>
                      <Heading level="h3">{sample.pages.home.heading}</Heading>
                      <Text tone="caption">{sample.ui.appointmentIntro}</Text>
                      <div className="flex flex-wrap gap-2">
                        <ButtonLink
                          size="sm"
                          href={site.calendlyUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {sample.nav.appointment}
                        </ButtonLink>
                        <ButtonLink
                          size="sm"
                          variant="secondary"
                          href={getLocalizedPath(exampleLocale, "fees")}
                        >
                          {sample.nav.fees}
                        </ButtonLink>
                        <ButtonLink
                          size="sm"
                          variant="ghost"
                          href={getLocalizedPath(exampleLocale, "about")}
                        >
                          {sample.nav.about}
                        </ButtonLink>
                      </div>
                      <Card>
                        <Text>{sample.ui.aboutTeaser}</Text>
                      </Card>
                    </section>
                  );
                })}
              </div>
              <section className="mt-16 space-y-6">
                <SectionHeading
                  eyebrow={data.nav.languages}
                  title={data.ui.language}
                  description={data.ui.appointmentIntro}
                />
                <div className="flex flex-wrap items-center gap-5">
                  <Logo />
                  <Logo variant="light" />
                  <IconWrapper>
                    <AppIcon icon={Scale} size={20} strokeWidth={1.75} />
                  </IconWrapper>
                  <Magnetic>
                    <ButtonLink
                      href={site.calendlyUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {data.nav.appointment}
                    </ButtonLink>
                  </Magnetic>
                </div>
              </section>
            </Container>
          </section>
        </div>
      )}
      {!service && page && key === "motionLab" && (
        <div className="bg-paper">
          <section className="px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
            <Container>
              <Reveal>
                <SectionHeading
                  eyebrow={data.ui.allServices}
                  title={data.ui.stepperTitle}
                  description={data.ui.appointmentIntro}
                />
              </Reveal>
              <div className="grid gap-5 md:grid-cols-3"></div>
              <div className="mt-16 grid gap-6 md:grid-cols-2">
                <Reveal>
                  <Card>
                    <Heading level="h3">{data.nav.about}</Heading>
                    <Text>{data.ui.aboutTeaser}</Text>
                  </Card>
                </Reveal>
                <Reveal delay={motionTokens.stagger.standard}>
                  <Card>
                    <Heading level="h3">{data.nav.contact}</Heading>
                    <Text>{data.ui.appointmentIntro}</Text>
                  </Card>
                </Reveal>
              </div>
            </Container>
          </section>
        </div>
      )}
      {!service && page?.items.length ? (
        <section className="bg-paper px-5 py-12 sm:px-8 lg:px-12 lg:py-16 print:bg-white print:px-0">
          <Container
            className={legalPage ? "grid gap-8 lg:grid-cols-4" : "space-y-5"}
          >
            {legalPage && (
              <nav
                aria-label={page.heading}
                className="legal-toc h-fit lg:sticky lg:top-24 lg:col-span-1 print:hidden"
              >
                <p className="text-navy-900 mb-3 text-sm font-semibold">
                  {page.heading}
                </p>
                <ul className="flex flex-wrap gap-x-4 gap-y-2 lg:flex-col">
                  {page.items.map((item, index) => (
                    <li key={item.title}>
                      <a
                        className="decoration-champagne-500 hover:text-navy-900 text-sm text-neutral-700 underline underline-offset-4"
                        href={`#legal-section-${index + 1}`}
                      >
                        {item.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            <div
              className={legalPage ? "space-y-5 lg:col-span-3" : "space-y-5"}
            >
              {(key === "imprint" || key === "privacy") && locale !== "de" && (
                <p className="rounded-card border-champagne-500 bg-champagne-50 border-s-2 p-4 text-sm leading-6 text-neutral-800 print:border-0">
                  {data.nav.convenience}
                </p>
              )}
              {page.items.map((item, index) => (
                <article
                  id={legalPage ? `legal-section-${index + 1}` : undefined}
                  className="rounded-card border-line bg-surface scroll-mt-28 border p-5 sm:p-7 print:break-inside-avoid print:border-0 print:p-0"
                  key={item.title}
                >
                  <Heading level="h2" className="mb-4 text-xl">
                    {item.title}
                  </Heading>
                  <Prose>
                    <p className="whitespace-pre-line">{item.text}</p>
                  </Prose>
                  {key === "downloads" && index === 0 && (
                    <a
                      className="text-navy-900 decoration-champagne-600 hover:text-navy-700 mt-4 inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
                      href="/downloads/vollmacht-fachkraefteverfahren-placeholder.pdf"
                      download
                    >
                      {data.ui.downloadPdf}
                    </a>
                  )}
                  {key === "downloads" && index === 1 && (
                    <a
                      className="text-navy-900 decoration-champagne-600 hover:text-navy-700 mt-4 inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
                      href="/kanzlei-keles.vcf"
                      download
                    >
                      {data.ui.downloadVcard}
                    </a>
                  )}
                </article>
              ))}
            </div>
          </Container>
        </section>
      ) : null}
      {!service && key === "vcard" && (
        <section className="bg-paper px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
          <Container>
            <ButtonLink href="/kanzlei-keles.vcf" download>
              {data.ui.downloadVcard}
            </ButtonLink>
          </Container>
        </section>
      )}
      {!service && key === "contact" && (
        <section className="bg-paper px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
          <Container className="grid gap-8 lg:grid-cols-12">
            <div className="rounded-card border-line bg-surface shadow-card border p-5 sm:p-8 lg:col-span-7">
              <ContactForm
                locale={locale}
                privacyUrl={getLocalizedPath(locale, "privacy")}
              />
            </div>
            <aside className="rounded-card grid content-start gap-6 bg-neutral-100 p-6 lg:col-span-5">
              <Heading level="h2" className="text-2xl">
                {data.nav.contact}
              </Heading>
              <p className="text-ink-muted flex items-start gap-3 text-base leading-7">
                <AppIcon
                  icon={MapPin}
                  size={18}
                  strokeWidth={1.75}
                  className="text-champagne-700 mt-1"
                />
                <span>
                  {site.address.street}
                  <br />
                  {site.address.postalCode} {site.address.city}
                </span>
              </p>
              <div className="text-navy-900 grid gap-3 text-sm font-medium">
                <a
                  className="hover:text-champagne-700 inline-flex min-h-11 items-center gap-3 underline-offset-4"
                  href={`tel:${site.phone.replaceAll(" ", "")}`}
                >
                  <AppIcon
                    icon={Phone}
                    size={18}
                    strokeWidth={1.75}
                    className="text-champagne-700"
                  />
                  {site.phone}
                </a>
                <a
                  className="hover:text-champagne-700 inline-flex min-h-11 items-center gap-3 underline-offset-4"
                  href={`mailto:${site.email}`}
                >
                  <AppIcon
                    icon={Mail}
                    size={18}
                    strokeWidth={1.75}
                    className="text-champagne-700"
                  />
                  {site.email}
                </a>
              </div>
              <ButtonLink
                variant="secondary"
                href={`https://wa.me/${site.whatsapp}`}
                target="_blank"
                rel="noreferrer"
              >
                <AppIcon icon={MessageCircle} size={18} strokeWidth={1.75} />
                WhatsApp
              </ButtonLink>
            </aside>
          </Container>
        </section>
      )}
      {!service && key === "cookies" && (
        <section className="bg-paper px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
          <Container className="grid max-w-3xl gap-6">
            <Text>
              {site.analytics.enabled
                ? data.ui.consentText
                : data.ui.analyticsDisabled}
            </Text>
            {site.analytics.enabled && <CookieSettingsButton locale={locale} />}
          </Container>
        </section>
      )}
      {!service && page && (page.faqs.length || page.faqSections.length) ? (
        <section className="bg-neutral-100 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
          <Container>
            <Reveal className="mb-8 max-w-3xl">
              <Heading>{data.ui.faqHeading}</Heading>
              <MotionRule />
              {page.faqVerifiedLabel && (
                <Badge className="mt-5">{page.faqVerifiedLabel}</Badge>
              )}
            </Reveal>
            {page.faqSections.map((section) => (
              <div
                className="rounded-card border-line bg-paper mb-6 border p-5 shadow-sm sm:p-8"
                key={section.heading}
              >
                <Heading level="h3" className="mb-5">
                  {section.heading}
                </Heading>
                <Accordion items={section.faqs} />
              </div>
            ))}
            {page.faqs.length > 0 && <Accordion items={page.faqs} />}
          </Container>
        </section>
      ) : null}
      {!service && key === "designSystem" && page && (
        <div className="bg-paper">
          <section className="border-champagne-500/40 bg-navy-900 text-paper border-b px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
            <Container>
              <p className="tracking-eyebrow text-champagne-300 mb-3 text-xs font-medium uppercase">
                {site.firm}
              </p>
              <Heading level="h2" tone="inverse">
                {page.heading}
              </Heading>
              <Text tone="inverse" className="max-w-3xl">
                {page.intro}
              </Text>
            </Container>
          </section>
          <section className="px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
            <Container>
              <Reveal className="mb-10">
                <Heading>{data.ui.allServices}</Heading>
                <MotionRule />
              </Reveal>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                {locales.map((exampleLocale) => {
                  const example = content[exampleLocale];
                  return (
                    <section
                      className="rounded-card border-champagne-200 bg-surface shadow-card space-y-5 border p-5"
                      key={exampleLocale}
                      lang={exampleLocale}
                      dir={exampleLocale === "ar" ? "rtl" : "ltr"}
                    >
                      <Badge>{example.languageName}</Badge>
                      <Heading level="h3">{example.pages.home.heading}</Heading>
                      <Text tone="caption">{example.ui.appointmentIntro}</Text>
                      <div className="flex flex-wrap gap-2">
                        <ButtonLink
                          size="sm"
                          href={site.calendlyUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {example.nav.appointment}
                        </ButtonLink>
                        <ButtonLink
                          size="sm"
                          variant="secondary"
                          href={getLocalizedPath(exampleLocale, "fees")}
                        >
                          {example.nav.fees}
                        </ButtonLink>
                      </div>
                      <Card>
                        <Text>{example.ui.aboutTeaser}</Text>
                      </Card>
                    </section>
                  );
                })}
              </div>
              <section className="mt-14 space-y-6">
                <SectionHeading
                  eyebrow={data.nav.services}
                  title={data.ui.allServices}
                  description={data.ui.appointmentIntro}
                />
                <div className="flex flex-wrap items-center gap-4">
                  <ButtonLink
                    href={site.calendlyUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {data.nav.appointment}
                  </ButtonLink>
                  <Magnetic>
                    <ButtonLink
                      variant="secondary"
                      href={getLocalizedPath(locale, "about")}
                    >
                      {data.nav.about}
                    </ButtonLink>
                  </Magnetic>
                  <IconWrapper>
                    <AppIcon icon={Scale} size={20} strokeWidth={1.75} />
                  </IconWrapper>
                </div>
              </section>
            </Container>
          </section>
        </div>
      )}
      {!service && key === "motionLab" && page && (
        <div className="bg-paper">
          <section className="bg-navy-900 text-paper px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
            <Container>
              <p className="tracking-eyebrow text-champagne-300 mb-3 text-xs font-medium uppercase">
                {site.firm}
              </p>
              <Heading level="h2" tone="inverse">
                {page.heading}
              </Heading>
              <Text tone="inverse">{page.intro}</Text>
            </Container>
          </section>
          <section className="px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
            <Container>
              <Reveal>
                <SectionHeading
                  eyebrow={data.ui.allServices}
                  title={data.ui.stepperTitle}
                  description={data.ui.appointmentIntro}
                />
              </Reveal>
              <Stagger className="grid gap-5 md:grid-cols-3">
                {data.services.slice(0, 3).map((item) => (
                  <StaggerItem key={item.id}>
                    <p className="py-4 text-center text-neutral-600">
                      {item.title}
                    </p>
                  </StaggerItem>
                ))}
              </Stagger>
              <div className="mt-16 grid gap-6 md:grid-cols-2">
                <Reveal>
                  <Card>
                    <Heading level="h3">{data.nav.about}</Heading>
                    <Text>{data.ui.aboutTeaser}</Text>
                  </Card>
                </Reveal>
                <Reveal delay={motionTokens.stagger.standard}>
                  <Card>
                    <Heading level="h3">{data.nav.contact}</Heading>
                    <Text>{data.ui.appointmentIntro}</Text>
                  </Card>
                </Reveal>
              </div>
            </Container>
          </section>
        </div>
      )}
      {!service && (key === "about" || key === "fees") && (
        <section className="bg-navy-950 px-5 py-16 text-white sm:px-8 lg:px-12 lg:py-24">
          <Container className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-3xl">
              <Heading tone="inverse">{data.ui.contactCta}</Heading>
              <Text tone="inverse">{data.ui.appointmentIntro}</Text>
            </div>
            <ButtonLink
              variant="primary"
              href={site.calendlyUrl}
              target="_blank"
              rel="noreferrer"
            >
              {data.nav.appointment}
            </ButtonLink>
          </Container>
        </section>
      )}
    </main>
  );
}

function StudySteps({ locale }: { locale: Locale }) {
  const data = content[locale];
  return (
    <section className="bg-neutral-100 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
      <Container>
        <Reveal className="mb-8 max-w-3xl">
          <p className="tracking-eyebrow text-champagne-800 mb-3 text-xs font-semibold uppercase">
            {data.services[0].subservices[4].title}
          </p>
          <Heading>{data.ui.stepperTitle}</Heading>
        </Reveal>
        <div className="relative max-w-3xl">
          <MotionRule vertical className="absolute inset-y-4 start-0" />
          <ol className="relative space-y-0 ps-7">
            {data.studySteps.map(({ heading, text }, index) => (
              <li
                className="grid-cols-stepper border-line grid gap-4 border-b py-6 last:border-b-0"
                key={heading}
              >
                <span className="text-champagne-800 font-secondary text-2xl font-normal">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Reveal>
                  <h3 className="text-navy-900 font-primary mb-2 text-xl leading-tight font-normal">
                    {heading}
                  </h3>
                  <Text>{text}</Text>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
