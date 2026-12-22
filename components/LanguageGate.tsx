"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { LanguageFlag } from "@/components/LanguageFlag";
import { locales, type Locale } from "@/config/site";
import { content, getLocalizedPath } from "@/content";

const STORAGE_KEY = "kanzlei-keles-language-selected-v2";

const copy: Record<
  Locale,
  { eyebrow: string; title: string; description: string }
> = {
  de: {
    eyebrow: "KANZLEI KELES · AUGSBURG",
    title: "Willkommen",
    description: "Bitte wählen Sie Ihre bevorzugte Sprache, um fortzufahren.",
  },
  en: {
    eyebrow: "KANZLEI KELES · AUGSBURG",
    title: "Welcome",
    description: "Please choose your preferred language to continue.",
  },
  tr: {
    eyebrow: "KANZLEI KELES · AUGSBURG",
    title: "Hoş geldiniz",
    description: "Devam etmek için lütfen tercih ettiğiniz dili seçin.",
  },
  ar: {
    eyebrow: "KANZLEI KELES · AUGSBURG",
    title: "مرحبًا بكم",
    description: "يرجى اختيار اللغة المفضلة للمتابعة.",
  },
};

export function LanguageGate() {
  const pathname = usePathname() ?? "/de/";
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  const { currentLocale, targetPageKey, isSliderLab } = useMemo(() => {
    const [, rawLocale, ...segments] = pathname.split("/");
    const locale = locales.includes(rawLocale as Locale)
      ? (rawLocale as Locale)
      : "de";
    const slug = segments.filter(Boolean).map(decodeURIComponent).join("/");
    const pageKey = Object.entries(content[locale].routes).find(
      ([, value]) => value === slug,
    )?.[0];

    return {
      currentLocale: locale,
      targetPageKey: pageKey ?? "home",
      isSliderLab: slug === "slider-lab",
    };
  }, [pathname]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      let savedLocale: string | null = null;
      try {
        savedLocale = window.localStorage.getItem(STORAGE_KEY);
      } catch {
        // Fall back to the tab's session storage on browsers that block local storage.
      }
      if (!savedLocale) {
        try {
          savedLocale = window.sessionStorage.getItem(STORAGE_KEY);
        } catch {
          // The visitor can still choose a language for this page view.
        }
      }
      setOpen(pathname === "/" || !locales.includes(savedLocale as Locale));
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (!ready || !open) return null;

  const languageCopy = copy[currentLocale];

  function languageHref(locale: Locale) {
    return isSliderLab
      ? `/${locale}/slider-lab/`
      : getLocalizedPath(
          locale,
          targetPageKey in content[locale].routes ? targetPageKey : "home",
        );
  }

  function chooseLanguage(locale: Locale) {
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      try {
        window.sessionStorage.setItem(STORAGE_KEY, locale);
      } catch {
        // Native navigation still works if storage is unavailable.
      }
    }
  }

  return (
    <div className="language-gate" lang={currentLocale}>
      <section
        className="language-gate__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="language-gate-title"
        aria-describedby="language-gate-description"
        dir={currentLocale === "ar" ? "rtl" : "ltr"}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const options =
            event.currentTarget.querySelectorAll<HTMLAnchorElement>("a[href]");
          const first = options.item(0);
          const last = options.item(options.length - 1);
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }}
      >
        <div className="language-gate__brand">
          <Logo
            variant="dark"
            size="sm"
            className="language-gate__logo"
            ariaLabel="Kanzlei Keles"
          />
        </div>
        <span className="language-gate__eyebrow">{languageCopy.eyebrow}</span>
        <span className="language-gate__rule" aria-hidden="true" />
        <h1 id="language-gate-title">{languageCopy.title}</h1>
        <p id="language-gate-description">{languageCopy.description}</p>
        <div
          className="language-gate__options"
          aria-label={content[currentLocale].ui.languageSwitcher}
        >
          {locales.map((locale) => (
            <a
              key={locale}
              href={languageHref(locale)}
              className="language-gate__option"
              lang={locale}
              dir={locale === "ar" ? "rtl" : "ltr"}
              onClick={() => chooseLanguage(locale)}
              autoFocus={ready && locale === currentLocale}
            >
              <LanguageFlag locale={locale} className="language-gate__flag" />
              <span className="language-gate__name">
                {content[locale].languageName}
              </span>
              <span className="language-gate__code" aria-hidden="true">
                {locale.toUpperCase()}
              </span>
            </a>
          ))}
        </div>
        <span className="language-gate__footnote">
          {currentLocale === "ar"
            ? "يمكنك تغيير اللغة في أي وقت."
            : currentLocale === "tr"
              ? "Dili istediğiniz zaman değiştirebilirsiniz."
              : currentLocale === "en"
                ? "You can change your language at any time."
                : "Sie können die Sprache jederzeit ändern."}
        </span>
      </section>
    </div>
  );
}
