import Link from "next/link";
import type { Locale } from "@/config/site";
import { content, getLocalizedPath } from "@/content";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { MotionHeader } from "@/components/motion/MotionElements";
import { MobileMenu } from "@/components/motion/MobileMenu";
import { ButtonLink, Container } from "@/components/ui";
import { Logo } from "@/components/Logo";
import { site } from "@/config/site";

export function Header({ locale }: { locale: Locale }) {
  const data = content[locale];
  const ui = data.ui;
  return (
    <MotionHeader homePath={getLocalizedPath(locale, "home")}>
      <a
        className="rounded-control bg-navy-900 focus-visible:outline-champagne-700 absolute start-2 top-2 z-50 -translate-y-full px-4 py-3 text-white focus:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2"
        href="#main"
      >
        {ui.skipLink}
      </a>
      <Container className="flex min-h-16 items-center justify-between gap-3 sm:min-h-20">
        <Link
          className="header-brand text-navy-900 grid shrink-0 gap-1 font-serif no-underline"
          href={getLocalizedPath(locale, "home")}
          aria-label={`${data.nav.home} – ${site.firm}`}
        >
          <Logo className="header-logo" size="md" />
          <span className="header-lawyer hidden font-sans text-xs font-normal tracking-wide text-neutral-700 xl:block">
            {ui.lawyerLabel}
          </span>
        </Link>
        <MobileMenu label={ui.menuLabel} navLabel={ui.mainNavigation}>
          <a
            className="rounded-control text-navy-900 px-3 py-2 hover:bg-neutral-100"
            href={getLocalizedPath(locale, "home")}
          >
            {data.nav.home}
          </a>
          <a
            className="rounded-control text-navy-900 px-3 py-2 hover:bg-neutral-100"
            href={getLocalizedPath(locale, "services")}
          >
            {data.nav.services}
          </a>
          <a
            className="rounded-control text-navy-900 px-3 py-2 hover:bg-neutral-100"
            href={getLocalizedPath(locale, "languages")}
          >
            {data.nav.languages}
          </a>
          <a
            className="rounded-control text-navy-900 px-3 py-2 hover:bg-neutral-100"
            href={getLocalizedPath(locale, "about")}
          >
            {data.nav.about}
          </a>
          <a
            className="rounded-control text-navy-900 px-3 py-2 hover:bg-neutral-100"
            href={getLocalizedPath(locale, "contact")}
          >
            {data.nav.contact}
          </a>
          {data.services.map((service) => (
            <a
              className="rounded-control text-navy-900 px-3 py-2 hover:bg-neutral-100"
              key={service.id}
              href={getLocalizedPath(locale, service.id)}
            >
              {service.title}
            </a>
          ))}
        </MobileMenu>
        <nav
          className="header-main-nav hidden items-center gap-5 text-sm xl:flex"
          aria-label={ui.mainNavigation}
        >
          <NavLink href={getLocalizedPath(locale, "services")}>
            {data.nav.services}
          </NavLink>
          <NavLink href={getLocalizedPath(locale, "languages")}>
            {data.nav.languages}
          </NavLink>
          <NavLink href={getLocalizedPath(locale, "about")}>
            {data.nav.about}
          </NavLink>
          <NavLink href={getLocalizedPath(locale, "fees")}>
            {data.nav.fees}
          </NavLink>
          <NavLink href={getLocalizedPath(locale, "downloads")}>
            {data.nav.downloads}
          </NavLink>
          <ButtonLink size="sm" href={getLocalizedPath(locale, "contact")}>
            {data.nav.appointment}
          </ButtonLink>
        </nav>
        <LanguageSwitcher locale={locale} />
      </Container>
    </MotionHeader>
  );
}

function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      className="header-nav-link group hover:text-navy-900 relative py-2 whitespace-nowrap text-neutral-700"
      href={href}
    >
      {children}
      <span
        aria-hidden="true"
        className="header-nav-underline bg-champagne-500 absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100 rtl:origin-right"
      />
    </Link>
  );
}
