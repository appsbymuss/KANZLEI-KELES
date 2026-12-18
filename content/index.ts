import deJson from "@/messages/de.json";
import enJson from "@/messages/en.json";
import trJson from "@/messages/tr.json";
import arJson from "@/messages/ar.json";
import { contentSchema, type SiteContent } from "@/content/schema";
import { locales, type Locale } from "@/config/site";

const source: Record<Locale, unknown> = {
  de: deJson,
  en: enJson,
  tr: trJson,
  ar: arJson,
};

export const content = Object.fromEntries(
  locales.map((locale) => {
    const parsed = contentSchema.safeParse(source[locale]);
    if (!parsed.success) {
      throw new Error(
        `Invalid ${locale} content: ${parsed.error.issues
          .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
          .join("; ")}`,
      );
    }
    return [locale, parsed.data];
  }),
) as Record<Locale, SiteContent>;

const pageKeys = Object.keys(content.de.pages).sort().join(",");
const routeKeys = Object.keys(content.de.routes).sort().join(",");
const serviceIdsById = new Map(
  content.de.services.map((service) => [service.id, service]),
);
for (const locale of locales) {
  if (Object.keys(content[locale].pages).sort().join(",") !== pageKeys) {
    throw new Error(`Missing translated page(s) in messages/${locale}.json.`);
  }
  if (Object.keys(content[locale].routes).sort().join(",") !== routeKeys) {
    throw new Error(`Missing translated route(s) in messages/${locale}.json.`);
  }
  const serviceIds = content[locale].services
    .map((service) => service.id)
    .sort()
    .join(",");
  const germanServiceIds = content.de.services
    .map((service) => service.id)
    .sort()
    .join(",");
  if (serviceIds !== germanServiceIds) {
    throw new Error(
      `Missing translated service(s) in messages/${locale}.json.`,
    );
  }
  const untranslatedContent = JSON.stringify({
    pages: content[locale].pages,
    services: content[locale].services,
    serviceCards: content[locale].ui.Services.items,
  });
  if (untranslatedContent.includes("[TRANSLATE]")) {
    throw new Error(
      `Untranslated [TRANSLATE] marker in messages/${locale}.json.`,
    );
  }
  for (const service of content[locale].services) {
    const germanService = serviceIdsById.get(service.id);
    if (!germanService) continue;
    if (content[locale].routes[service.id] !== service.slug) {
      throw new Error(
        `Service "${service.id}" has a route/slug mismatch in messages/${locale}.json.`,
      );
    }
    if (service.subservices.length !== germanService.subservices.length) {
      throw new Error(
        `Service "${service.id}" has missing translated sub-services in messages/${locale}.json.`,
      );
    }
    const anchors = service.subservices.map((item) => item.anchor);
    if (new Set(anchors).size !== anchors.length) {
      throw new Error(
        `Service "${service.id}" has duplicate sub-service anchors in messages/${locale}.json.`,
      );
    }
    if (service.faqs.length !== germanService.faqs.length) {
      throw new Error(
        `Service "${service.id}" has a different FAQ count in messages/${locale}.json.`,
      );
    }
  }
  const cardIds = Object.keys(content[locale].ui.Services.items)
    .sort()
    .join(",");
  if (cardIds !== serviceIds) {
    throw new Error(
      `Missing localized service-card content in messages/${locale}.json.`,
    );
  }
}

export function getPageKey(locale: Locale, slug?: string): string | undefined {
  return Object.entries(content[locale].routes).find(
    ([, value]) => value === (slug ?? ""),
  )?.[0];
}

export function getLocalizedPath(locale: Locale, key: string): string {
  const slug = content[locale].routes[key];
  if (slug === undefined)
    throw new Error(`No route "${key}" in locale "${locale}".`);
  return `/${locale}/${slug ? `${slug}/` : ""}`;
}

export function getServiceByPage(locale: Locale, slug: string) {
  return content[locale].services.find((service) => service.slug === slug);
}
