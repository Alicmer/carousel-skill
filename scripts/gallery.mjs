import fs from "node:fs";
import path from "node:path";
import { fromRoot } from "../src/paths.js";
import { renderCarousel, writeHero } from "../src/render.js";

const galleryDir = fromRoot("docs/gallery");
fs.mkdirSync(galleryDir, { recursive: true });

const rows = [
  {
    input: fromRoot("examples/zh-weekend-bread.md"),
    out: fromRoot("out/gallery/zh-weekend-bread"),
    kicker: "Citrus · tutorial",
    title: "周末只烤一条乡村面包",
    sheet: "contact-zh-weekend-bread.png",
  },
  {
    input: fromRoot("examples/en-pour-over.md"),
    out: fromRoot("out/gallery/en-pour-over"),
    kicker: "Studio · review",
    title: "A quieter pour-over at home",
    sheet: "contact-en-pour-over.png",
  },
  {
    input: fromRoot("examples/zh-desk-notes.md"),
    out: fromRoot("out/gallery/zh-desk-notes"),
    kicker: "Notebook · personal notes",
    title: "把书桌收成一张能开始的桌子",
    sheet: "contact-zh-desk-notes.png",
  },
];

const extraSheets = [
  {
    input: fromRoot("examples/en-week-list.md"),
    out: fromRoot("out/gallery/en-week-list"),
    sheet: "contact-en-week-list.png",
  },
  {
    input: fromRoot("examples/square-zh-commute.md"),
    out: fromRoot("out/gallery/square-zh-commute"),
    format: "square",
    sheet: "contact-square-zh-commute.png",
  },
];

const heroRows = [];
for (const row of rows) {
  const result = await renderCarousel({ input: row.input, out: row.out, contact: true, strict: true });
  fs.copyFileSync(result.contactSheet, path.join(galleryDir, row.sheet));
  heroRows.push({ kicker: row.kicker, title: row.title, images: result.files });
  console.log(`rendered ${row.title}`);
}

for (const row of extraSheets) {
  const result = await renderCarousel({
    input: row.input,
    out: row.out,
    format: row.format,
    contact: true,
    strict: true,
  });
  fs.copyFileSync(result.contactSheet, path.join(galleryDir, row.sheet));
  console.log(`contact ${row.sheet}`);
}

const heroPath = path.join(galleryDir, "hero.png");
await writeHero(heroRows, heroPath);
console.log(`hero ${heroPath}`);
