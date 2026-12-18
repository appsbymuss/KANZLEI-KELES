"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale } from "@/config/site";
import { content, getLocalizedPath } from "@/content";

export function LanguageSwitcher({
  locale,
  variant = "default",
}: {
  locale: Locale;
  variant?: "default" | "footer";
}) {
  const pathname = usePathname() ?? `/${locale}/`;
  const [, routeLocale, ...segments] = pathname.split("/");
  const current = locales.includes(routeLocale as Locale)
    ? (routeLocale as Locale)
    : locale;
  const slug = segments.filter(Boolean).map(decodeURIComponent).join("/");
  const pageKey =
    Object.entries(content[current].routes).find(
      ([, value]) => value === slug,
    )?.[0] ?? "home";

  return (
    <>
      <nav
        aria-label={content[current].ui.languageSwitcher}
        className="header-language-switcher hidden shrink-0 sm:block"
      >
        <ul className="flex items-center gap-1">
          {locales.map((target) => (
            <li key={target}>
              <LocalizedLink
                target={target}
                current={current}
                pageKey={pageKey}
                variant={variant}
              />
            </li>
          ))}
        </ul>
      </nav>
      <details className="header-language-switcher group relative shrink-0 sm:hidden">
        <summary
          className={`rounded-control focus-visible:outline-champagne-700 inline-flex min-h-10 min-w-11 cursor-pointer list-none items-center justify-center border px-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 ${variant === "footer" ? "border-champagne-400/60 text-neutral-100 hover:bg-white/10" : "border-line text-navy-900"}`}
          aria-label={content[current].ui.languageSwitcher}
        >
          {current.toUpperCase()}
        </summary>
        <ul className={`rounded-card shadow-menu absolute start-0 top-full z-50 mt-2 hidden min-w-36 gap-1 border p-2 group-open:grid ${variant === "footer" ? "border-champagne-500/30 bg-navy-900" : "border-line bg-surface"}`}>
          {locales.map((target) => (
            <li key={target}>
              <LocalizedLink
                target={target}
                current={current}
                pageKey={pageKey}
                fullName
                variant={variant}
              />
            </li>
          ))}
        </ul>
      </details>
    </>
  );
}

function LocalizedLink({
  target,
  current,
  pageKey,
  fullName = false,
  variant = "default",
}: {
  target: Locale;
  current: Locale;
  pageKey: string;
  fullName?: boolean;
  variant?: "default" | "footer";
}) {
  return (
    <Link
      className={`rounded-control focus-visible:outline-champagne-700 inline-flex min-h-10 min-w-9 items-center justify-center px-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 ${variant === "footer" ? "text-neutral-100 hover:bg-white/10 hover:text-champagne-200" : "text-neutral-700 hover:bg-neutral-100 hover:text-navy-900"} ${target === current ? "bg-champagne-100 text-navy-900 decoration-champagne-700 underline underline-offset-4" : ""}`}
      href={getLocalizedPath(
        target,
        pageKey in content[target].routes ? pageKey : "home",
      )}
      hrefLang={target}
      lang={target}
      aria-current={target === current ? "page" : undefined}
      aria-label={content[target].languageName}
    >
      {fullName ? content[target].languageName : target.toUpperCase()}
    </Link>
  );
}
