"use client";

import Script from "next/script";
import { useReducedMotion } from "motion/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { site, type Locale } from "@/config/site";
import { content } from "@/content";
import * as m from "motion/react-m";
import { Button } from "@/components/ui";

type Consent = { analytics: boolean; updatedAt: string };
type ConsentContextValue = {
  consent: Consent | null;
  choose: (analytics: boolean) => void;
  openSettings: () => void;
};
const ConsentContext = createContext<ConsentContextValue | null>(null);
const STORAGE_KEY = "kanzlei-keles-consent-v1";

function subscribeConsent(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("kanzlei-consent-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("kanzlei-consent-change", callback);
  };
}

function getStoredConsent() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    console.error("Could not read the stored privacy choice.", error);
    return null;
  }
}

function parseConsent(raw: string | null): Consent | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (
      typeof value === "object" &&
      value !== null &&
      "analytics" in value &&
      typeof value.analytics === "boolean" &&
      "updatedAt" in value &&
      typeof value.updatedAt === "string"
    ) {
      return { analytics: value.analytics, updatedAt: value.updatedAt };
    }
  } catch (error) {
    console.error("Could not parse the stored privacy choice.", error);
  }
  return null;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function useConsent() {
  const context = useContext(ConsentContext);
  if (!context)
    throw new Error("useConsent must be used within ConsentProvider.");
  return context;
}

export function ConsentProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);
  const rawConsent = useSyncExternalStore(
    subscribeConsent,
    getStoredConsent,
    () => null,
  );
  const [volatileConsent, setVolatileConsent] = useState<Consent | null>(null);
  const consent = parseConsent(rawConsent) ?? volatileConsent;
  const [open, setOpen] = useState(false);
  const choose = useCallback((analytics: boolean) => {
    const next = { analytics, updatedAt: new Date().toISOString() };
    setVolatileConsent(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (error) {
      console.error("Could not persist the privacy choice.", error);
    }
    window.dispatchEvent(new Event("kanzlei-consent-change"));
    setOpen(false);
    if (!analytics) {
      window.gtag?.("consent", "update", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
    }
  }, []);
  const value = useMemo(
    () => ({ consent, choose, openSettings: () => setOpen(true) }),
    [consent, choose],
  );
  return (
    <ConsentContext.Provider value={value}>
      {children}
      {site.analytics.enabled && (
        <ConsentControls locale={locale} open={open} setOpen={setOpen} />
      )}
      {site.analytics.enabled && site.analytics.measurementId && (
        <>
          <Script id="ga-consent-default" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};gtag('consent','default',{'analytics_storage':'denied','ad_storage':'denied','ad_user_data':'denied','ad_personalization':'denied'});`}
          </Script>
          {consent?.analytics && (
            <>
              <Script
                src={`https://www.googletagmanager.com/gtag/js?id=${site.analytics.measurementId}`}
                strategy="afterInteractive"
              />
              <Script id="ga-config" strategy="afterInteractive">
                {`gtag('consent','update',{'analytics_storage':'granted'});gtag('js',new Date());gtag('config','${site.analytics.measurementId}',{anonymize_ip:true});`}
              </Script>
            </>
          )}
        </>
      )}
    </ConsentContext.Provider>
  );
}

function ConsentControls({
  locale,
  open,
  setOpen,
}: {
  locale: Locale;
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const { consent, choose } = useConsent();
  const ui = content[locale].ui;
  const analyticsInput = useRef<HTMLInputElement>(null);
  const reduceMotion = useReducedMotion();
  if (consent && !open) return null;
  const analyticsLabel = ui.analyticsLabel;
  return (
    <m.aside
      className="rounded-card border-champagne-500 bg-surface text-ink shadow-menu fixed inset-x-4 bottom-20 z-50 grid gap-4 border p-4 md:inset-x-6 md:bottom-4 md:flex md:items-center md:justify-between md:p-5"
      aria-label={ui.consentTitle}
      aria-live="polite"
      initial={reduceMotion ? false : { y: 10 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div>
        <h2 className="text-navy-900 mb-1 font-primary text-xl font-normal">
          {ui.consentTitle}
        </h2>
        <p className="text-ink-muted max-w-3xl text-sm leading-6">
          {ui.consentText}
        </p>
      </div>
      {open && (
        <label className="text-ink flex min-h-11 items-center gap-3 text-sm">
          <input
            className="accent-navy-900 size-5"
            type="checkbox"
            defaultChecked={consent?.analytics ?? false}
            ref={analyticsInput}
          />
          <span>{analyticsLabel}</span>
        </label>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          type="button"
          onClick={() => choose(false)}
        >
          {ui.reject}
        </Button>
        {!open && (
          <Button
            variant="secondary"
            size="sm"
            type="button"
            onClick={() => setOpen(true)}
          >
            {ui.settings}
          </Button>
        )}
        {open && (
          <Button
            variant="secondary"
            size="sm"
            type="button"
            onClick={() => choose(analyticsInput.current?.checked ?? false)}
          >
            {ui.save}
          </Button>
        )}
        <Button
          variant="secondary"
          size="sm"
          type="button"
          onClick={() => choose(true)}
        >
          {ui.accept}
        </Button>
      </div>
    </m.aside>
  );
}
