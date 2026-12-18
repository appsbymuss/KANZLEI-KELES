import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { locales, type Locale } from "../config/site";

const [id, ...slugs] = process.argv.slice(2);
if (!id || !/^[a-z][a-z0-9-]*$/.test(id) || slugs.length !== locales.length) {
  console.error(
    "Usage: npm run new:service -- <service-id> <de-slug> <en-slug> <tr-slug> <ar-slug>",
  );
  process.exit(1);
}

const slugsByLocale = Object.fromEntries(
  locales.map((locale, index) => [locale, slugs[index]]),
) as Record<Locale, string>;

for (const locale of locales) {
  const file = path.resolve(`messages/${locale}.json`);
  const source = JSON.parse(await readFile(file, "utf8")) as {
    routes: Record<string, string>;
    services: Array<Record<string, unknown> & { id: string }>;
  };
  if (
    source.routes[id] ||
    source.services.some((service) => service.id === id)
  ) {
    throw new Error(`Service "${id}" already exists in ${file}.`);
  }
  source.routes[id] = slugsByLocale[locale];
  source.services.push({
    id,
    title: `[TRANSLATE] ${id}`,
    summary: "[TRANSLATE] Add a concise service summary.",
    slug: slugsByLocale[locale],
    intro: "[TRANSLATE] Add the service introduction.",
    subservices: [
      {
        title: "[TRANSLATE] Sub-service",
        text: "[TRANSLATE] Add its description.",
        anchor: "sub-service",
      },
    ],
    faqs: [
      { question: "[TRANSLATE] Question 1", answer: "[TRANSLATE] Answer 1." },
      { question: "[TRANSLATE] Question 2", answer: "[TRANSLATE] Answer 2." },
      { question: "[TRANSLATE] Question 3", answer: "[TRANSLATE] Answer 3." },
    ],
  });
  await writeFile(file, `${JSON.stringify(source, null, 2)}\n`);
}

console.log(
  `Scaffolded service "${id}" in all locales. Replace every [TRANSLATE] marker before building.`,
);
