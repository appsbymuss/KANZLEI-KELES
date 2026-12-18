"use client";

import type { Locale } from "@/config/site";
import { site } from "@/config/site";
import { content } from "@/content";
import { useConsent } from "@/components/ConsentProvider";
import { Button } from "@/components/ui";

export function CookieSettingsButton({ locale }: { locale: Locale }) {
  const { openSettings } = useConsent();
  if (!site.analytics.enabled) {
    return <p>{content[locale].ui.analyticsDisabled}</p>;
  }
  return (
    <Button variant="secondary" type="button" onClick={openSettings}>
      {content[locale].nav.cookies}
    </Button>
  );
}
