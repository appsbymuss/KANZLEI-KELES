import { access, mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const sourceDirectory = path.resolve("assets/images");
const outputDirectory = path.resolve("public/images");
try {
  await access(sourceDirectory);
} catch {
  console.log(
    "No assets/images directory; there are no source images to optimize.",
  );
  process.exit(0);
}

await mkdir(outputDirectory, { recursive: true });
const files = await readdir(sourceDirectory, { withFileTypes: true });
const sourceFiles = files.filter(
  (file) => file.isFile() && /\.(avif|jpe?g|png|webp)$/i.test(file.name),
);
for (const file of sourceFiles) {
  const source = path.join(sourceDirectory, file.name);
  const basename = path.parse(file.name).name;
  for (const width of [480, 960, 1600]) {
    const resize = sharp(source).resize({ width, withoutEnlargement: true });
    await Promise.all([
      resize
        .clone()
        .avif({ quality: 55 })
        .toFile(path.join(outputDirectory, `${basename}-${width}.avif`)),
      resize
        .clone()
        .webp({ quality: 78 })
        .toFile(path.join(outputDirectory, `${basename}-${width}.webp`)),
    ]);
  }
}
console.log(
  `Optimized ${sourceFiles.length} source image(s) into ${outputDirectory}`,
);
