import type { MetadataRoute } from "next";
import { locales, site } from "@/config/site";
import { content, getLocalizedPath } from "@/content";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const keys = Object.keys(content.de.routes);
  return locales.flatMap((locale) =>
    keys.map((key) => ({
      url: `${site.origin}${getLocalizedPath(locale, key)}`,
      alternates: {
        languages: Object.fromEntries(
          locales.map((target) => [
            target,
            `${site.origin}${getLocalizedPath(target, key)}`,
          ]),
        ),
      },
    })),
  );
}
