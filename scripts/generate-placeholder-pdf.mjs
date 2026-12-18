import { mkdir, writeFile } from "node:fs/promises";

const output =
  "public/downloads/vollmacht-fachkraefteverfahren-placeholder.pdf";
const text = [
  "Kanzlei Keles",
  "PDF-PLATZHALTER - KEINE VOLLMACHT",
  "Dieses Dokument ist ein deutlich gekennzeichneter Platzhalter.",
  "Es ist nicht zur Unterzeichnung oder Verwendung in einem Verfahren bestimmt.",
  "Bitte fordern Sie bei der Kanzlei das aktuelle Formular an.",
  "Landwehrstrasse 26, 86165 Augsburg | +49 1525 4673186",
];
const escapePdf = (value) =>
  value.replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)");
const commands = ["BT", "/F1 14 Tf", "72 760 Td"];
text.forEach((line, index) => {
  if (index > 0) commands.push("0 -26 Td");
  commands.push(`(${escapePdf(line)}) Tj`);
});
commands.push("ET");
const stream = commands.join("\n");
const objects = [
  "<< /Type /Catalog /Pages 2 0 R >>",
  "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
  "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
  "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`,
];
let pdf = "%PDF-1.4\n";
const offsets = [0];
for (let index = 0; index < objects.length; index += 1) {
  offsets.push(Buffer.byteLength(pdf));
  pdf += `${index + 1} 0 obj\n${objects[index]}\nendobj\n`;
}
const xrefOffset = Buffer.byteLength(pdf);
pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
for (const offset of offsets.slice(1))
  pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
await mkdir("public/downloads", { recursive: true });
await writeFile(output, pdf, "ascii");
console.log(`Created ${output}`);
