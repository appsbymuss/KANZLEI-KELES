import Link from "next/link";
import type { Locale } from "@/config/site";
import { content, getLocalizedPath } from "@/content";
import { site } from "@/config/site";
import { ButtonLink, Container } from "@/components/ui";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Logo } from "@/components/Logo";
import { GrainOverlay } from "@/components/ui/GrainOverlay";

export function Footer({ locale }: { locale: Locale }) {
  const data = content[locale];
  return (
    <footer className="relative isolate overflow-hidden bg-linear-to-br from-navy-900 to-navy-950 px-5 pt-12 pb-28 text-neutral-100 sm:px-8 md:pb-12 lg:px-12">
      <GrainOverlay />
      <Container className="relative z-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo variant="light" size="md" />
          <p className="text-sm text-neutral-100">{data.ui.lawyerLabel}</p>
          <p className="max-w-60 text-sm leading-6 text-neutral-100">
            {site.address.street}
            <br />
            {site.address.postalCode} {site.address.city}
          </p>
          <p className="space-y-1 text-sm leading-6 text-neutral-100">
            <a
              className="hover:text-champagne-200 block underline-offset-4"
              href={`tel:${site.phone.replaceAll(" ", "")}`}
            >
              {site.phone}
            </a>
            <br />
            <a
              className="hover:text-champagne-200 block underline-offset-4"
              href={`mailto:${site.email}`}
            >
              {site.email}
            </a>
          </p>
        </div>
        <nav aria-label={data.nav.services} className="space-y-3">
          <p className="text-champagne-200 text-sm font-semibold">
            {data.nav.services}
          </p>
          <ul className="space-y-2 text-sm">
            {data.services.map((service) => (
              <li key={service.id}>
                <Link
                  className="hover:text-champagne-200 underline-offset-4"
                  href={getLocalizedPath(locale, service.id)}
                >
                  {service.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={data.ui.legalLinks} className="space-y-3">
          <p className="text-champagne-200 text-sm font-semibold">
            {data.ui.legalLinks}
          </p>
          <ul className="space-y-2 text-sm">
            <li>
              <Link
                className="hover:text-champagne-200 underline-offset-4"
                href={getLocalizedPath(locale, "imprint")}
              >
                {data.nav.imprint}
              </Link>
            </li>
            <li>
              <Link
                className="hover:text-champagne-200 underline-offset-4"
                href={getLocalizedPath(locale, "privacy")}
              >
                {data.nav.privacy}
              </Link>
            </li>
            <li>
              <Link
                className="hover:text-champagne-200 underline-offset-4"
                href={getLocalizedPath(locale, "cookies")}
              >
                {data.nav.cookies}
              </Link>
            </li>
          </ul>
        </nav>
        <div className="flex flex-col items-start gap-5">
          <LanguageSwitcher locale={locale} variant="footer" />
          <ButtonLink
            href={site.calendlyUrl}
            target="_blank"
            rel="noreferrer"
            variant="primary"
            size="sm"
          >
            {data.nav.appointment}
          </ButtonLink>
        </div>
        <p className="m-0 text-xs text-neutral-300">
          © {new Date().getFullYear()} {site.firm}
        </p>
      </Container>
    </footer>
  );
}
