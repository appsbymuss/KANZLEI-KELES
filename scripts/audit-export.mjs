import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

const output = path.resolve("out");
const locales = ["de", "en", "tr", "ar"];
const errors = [];
const htmlFiles = [];
const canonicals = new Set();

async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(file);
    else if (entry.isFile() && file.endsWith(".html")) htmlFiles.push(file);
  }
}

function attribute(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}=(["'])(.*?)\\1`, "i"));
  return match?.[2] ?? "";
}

function normalizeUrl(url) {
  const parsed = new URL(url);
  return `${parsed.origin}${decodeURI(parsed.pathname)}${parsed.search}${parsed.hash}`;
}

async function resolveInternalPath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const relative = decoded.replace(/^\/+/, "");
  const base = path.join(output, relative);
  const candidates = relative
    ? decoded.endsWith("/")
      ? [path.join(base, "index.html")]
      : [base, `${base}.html`, path.join(base, "index.html")]
    : [path.join(output, "index.html")];
  for (const candidate of candidates) {
    try {
      if ((await stat(candidate)).isFile()) return candidate;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }
  return undefined;
}

await walk(output);
const sitemap = await readFile(path.join(output, "sitemap.xml"), "utf8");
const sitemapUrls = new Set(
  [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]),
);
const localeResults = {};

for (const locale of locales) {
  const localeRoot = path.join(output, locale) + path.sep;
  const localePages = htmlFiles.filter((file) => file.startsWith(localeRoot));
  const titles = new Map();
  const descriptions = new Map();

  for (const file of localePages) {
    const html = await readFile(file, "utf8");
    const relative = `/${path.relative(output, file).replaceAll(path.sep, "/")}`;
    const htmlTag = html.match(/<html\b[^>]*>/i)?.[0] ?? "";
    const expectedDirection = locale === "ar" ? "rtl" : "ltr";
    if (attribute(htmlTag, "lang") !== locale) {
      errors.push(`${relative}: html lang must be ${locale}`);
    }
    if (attribute(htmlTag, "dir") !== expectedDirection) {
      errors.push(`${relative}: html dir must be ${expectedDirection}`);
    }
    const headings = [...html.matchAll(/<h1\b[^>]*>/gi)].length;
    if (headings !== 1)
      errors.push(`${relative}: expected one H1, found ${headings}`);

    const title = html.match(/<title>(.*?)<\/title>/is)?.[1]?.trim() ?? "";
    const descriptionTag =
      html.match(/<meta\b(?=[^>]*\bname=["']description["'])[^>]*>/i)?.[0] ??
      "";
    const description = attribute(descriptionTag, "content").trim();
    if (!title) errors.push(`${relative}: missing title`);
    if (!description) errors.push(`${relative}: missing meta description`);
    if (titles.has(title))
      errors.push(`${relative}: duplicate title also in ${titles.get(title)}`);
    else titles.set(title, relative);
    if (descriptions.has(description)) {
      errors.push(
        `${relative}: duplicate description also in ${descriptions.get(description)}`,
      );
    } else descriptions.set(description, relative);

    const canonicalTags = [
      ...html.matchAll(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi),
    ].map((match) => match[0]);
    if (canonicalTags.length !== 1) {
      errors.push(
        `${relative}: expected one canonical, found ${canonicalTags.length}`,
      );
    }
    const canonical = attribute(canonicalTags[0] ?? "", "href");
    if (canonical) canonicals.add(canonical);

    const alternates = [
      ...html.matchAll(/<link\b[^>]*\brel=["']alternate["'][^>]*>/gi),
    ].map((match) => match[0]);
    const languages = new Set(
      alternates.map((tag) => attribute(tag, "hreflang")),
    );
    for (const language of [...locales, "x-default"]) {
      if (!languages.has(language))
        errors.push(`${relative}: missing hreflang ${language}`);
    }
    if (alternates.length !== 5) {
      errors.push(
        `${relative}: expected five hreflang links, found ${alternates.length}`,
      );
    }

    for (const match of html.matchAll(
      /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
    )) {
      try {
        JSON.parse(match[1]);
      } catch (error) {
        errors.push(`${relative}: invalid JSON-LD (${error.message})`);
      }
    }

    for (const match of html.matchAll(
      /<a\b[^>]*\bhref=(["'])(.*?)\1[^>]*>/gi,
    )) {
      const href = match[2].replaceAll("&amp;", "&");
      if (/^(mailto:|tel:|javascript:|data:)/i.test(href)) continue;
      let url;
      try {
        url = new URL(href, `https://audit.invalid${relative}`);
      } catch {
        errors.push(`${relative}: malformed link ${href}`);
        continue;
      }
      if (url.hostname !== "audit.invalid") continue;
      const target = await resolveInternalPath(url.pathname);
      if (!target) {
        errors.push(`${relative}: broken internal link ${href}`);
        continue;
      }
      if (url.hash && target.endsWith(".html")) {
        const targetHtml = await readFile(target, "utf8");
        const id = decodeURIComponent(url.hash.slice(1));
        const ids = new Set(
          [...targetHtml.matchAll(/\bid=(["'])(.*?)\1/g)].map(
            (item) => item[2],
          ),
        );
        if (!ids.has(id)) errors.push(`${relative}: missing anchor ${href}`);
      }
    }

    const resources = [
      ...[
        ...html.matchAll(
          /<(?:script|img|iframe|source)\b[^>]*\bsrc=(["'])(.*?)\1[^>]*>/gi,
        ),
      ].map((match) => match[2]),
      ...[
        ...html.matchAll(
          /<link\b(?=[^>]*\brel=["'](?:preconnect|dns-prefetch|stylesheet|preload|icon)["'])[^>]*\bhref=(["'])(.*?)\1[^>]*>/gi,
        ),
      ].map((match) => match[2]),
    ];
    for (const resource of resources) {
      const url = new URL(resource, "https://audit.invalid/");
      if (url.hostname !== "audit.invalid") {
        errors.push(
          `${relative}: external resource in initial HTML: ${resource}`,
        );
      }
    }
    if (/<script\b[^>]*src=["']https?:\/\/[^"']*google/i.test(html)) {
      errors.push(`${relative}: Google script requested before consent`);
    }
  }
  localeResults[locale] = {
    htmlPages: localePages.length,
    uniqueTitles: titles.size,
    uniqueDescriptions: descriptions.size,
  };
}

const normalizedCanonicals = new Set([...canonicals].map(normalizeUrl));
const normalizedSitemapUrls = new Set([...sitemapUrls].map(normalizeUrl));
for (const url of normalizedCanonicals) {
  if (!normalizedSitemapUrls.has(url))
    errors.push(`Sitemap omits canonical URL ${url}`);
}
for (const url of normalizedSitemapUrls) {
  if (!normalizedCanonicals.has(url))
    errors.push(`Sitemap URL has no exported page: ${url}`);
}

const rootHtml = await readFile(path.join(output, "index.html"), "utf8");
const refreshFiles = [];
for (const file of htmlFiles) {
  const html = await readFile(file, "utf8");
  if (/<meta\b[^>]*http-equiv=["']refresh["']/i.test(html)) {
    refreshFiles.push(path.relative(output, file));
  }
}
if (refreshFiles.length !== 1 || refreshFiles[0] !== "index.html") {
  errors.push(
    `Meta refresh must exist only in out/index.html; found ${refreshFiles.join(", ")}`,
  );
}
if (!/content=["']0;url=\/de\/["']/i.test(rootHtml)) {
  errors.push("Root index is missing the /de/ meta refresh.");
}

console.log(
  JSON.stringify(
    {
      localeResults,
      canonicalCount: canonicals.size,
      sitemapUrlCount: sitemapUrls.size,
      refreshFiles,
      errors,
    },
    null,
    2,
  ),
);
if (errors.length) process.exitCode = 1;
