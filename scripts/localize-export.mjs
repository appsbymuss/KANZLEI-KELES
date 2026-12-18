import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const outputDirectory = path.resolve("out");
const locales = new Map([
  ["de", "ltr"],
  ["en", "ltr"],
  ["tr", "ltr"],
  ["ar", "rtl"],
]);

async function updateHtml(directory, locale, direction) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await updateHtml(entryPath, locale, direction);
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      const source = await readFile(entryPath, "utf8");
      const localized = source.replace(
        /<html\b([^>]*)>/i,
        (_match, attributes) => {
          const cleaned = attributes.replace(/\s(?:lang|dir)="[^"]*"/gi, "");
          return `<html${cleaned} lang="${locale}" dir="${direction}">`;
        },
      );
      await writeFile(entryPath, localized);
    }
  }
}

for (const [locale, direction] of locales) {
  await updateHtml(path.join(outputDirectory, locale), locale, direction);
}
