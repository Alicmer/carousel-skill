import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import puppeteer from "puppeteer-core";
import { findChrome } from "./chrome.js";
import { renderContactHtml, renderHeroHtml, renderSlideHtml } from "./html.js";
import { parseInput } from "./parse.js";
import { planCarousel } from "./plan.js";
import { resolveStyle } from "./styles.js";

const SIZES = {
  portrait: { width: 1242, height: 1660 },
  square: { width: 1080, height: 1080 },
};

export function resolveFormat(name) {
  const format = String(name || "portrait").trim().toLowerCase();
  if (format === "square" || format === "1080" || format === "1:1") return "square";
  if (format === "portrait" || format === "3:4" || format === "1242") return "portrait";
  throw new Error(`Unknown format "${name}". Use portrait or square.`);
}

export async function renderCarousel(options) {
  const inputPath = options.input;
  const raw = options.text ?? fs.readFileSync(inputPath, "utf8");
  const doc = parseInput(raw);
  const plan = planCarousel(doc);
  const style = resolveStyle(options.style || doc.meta.style || "ink");
  const format = resolveFormat(options.format || doc.meta.format || "portrait");
  const size = SIZES[format];
  const outDir = path.resolve(options.out || path.join("out", slug(plan.title)));
  fs.mkdirSync(outDir, { recursive: true });

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "carousel-"));
  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu", "--hide-scrollbars", "--font-render-hinting=none"],
  });

  const files = [];
  const warnings = [];
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: size.width, height: size.height, deviceScaleFactor: 1 });
    for (let i = 0; i < plan.slides.length; i++) {
      const slide = plan.slides[i];
      const html = renderSlideHtml({
        plan,
        slide,
        index: i,
        total: plan.slides.length,
        style,
        format,
      });
      const htmlPath = path.join(tmp, `${String(i + 1).padStart(2, "0")}.html`);
      fs.writeFileSync(htmlPath, html);
      await page.goto(pathToFileUrl(htmlPath), { waitUntil: "load" });
      await page.waitForFunction(() => document.documentElement.dataset.ready === "1", { timeout: 15000 });
      const state = await page.evaluate(() => ({
        overflow: document.documentElement.dataset.overflow,
        fit: document.documentElement.dataset.fit,
      }));
      if (state.overflow === "1") {
        warnings.push(`Slide ${i + 1} still overflows after fitting.`);
      }
      const filename = slide.role === "cover" ? "01-cover.png" : `${String(i + 1).padStart(2, "0")}.png`;
      const pngPath = path.join(outDir, filename);
      await page.screenshot({ path: pngPath, type: "png", clip: { x: 0, y: 0, width: size.width, height: size.height } });
      files.push(pngPath);
    }

    let contactSheet = null;
    if (options.contact !== false) {
      contactSheet = path.join(outDir, "contact-sheet.png");
      await writeContactSheet(page, {
        title: `${plan.title} · ${style} · ${format}`,
        images: files,
        format,
        outPath: contactSheet,
      });
    }

    const manifest = {
      title: plan.title,
      style,
      format,
      lang: plan.lang,
      width: size.width,
      height: size.height,
      slides: plan.slides.map((slide, index) => ({
        index: index + 1,
        role: slide.role,
        kind: slide.kind,
        title: slide.title,
        file: path.basename(files[index]),
      })),
      warnings,
    };
    fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2));
    if (warnings.length && options.strict) {
      throw new Error(warnings.join(" "));
    }
    return { outDir, files, contactSheet, manifest, plan };
  } finally {
    await browser.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

export async function writeContactSheet(page, { title, images, format, outPath }) {
  const html = renderContactHtml({ title, images, format });
  const htmlPath = path.join(path.dirname(outPath), ".contact.html");
  fs.writeFileSync(htmlPath, html);
  const width = 80 + images.length * ((format === "square" ? 220 : 186) + 16);
  const height = 160 + (format === "square" ? 220 : 248);
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.goto(pathToFileUrl(htmlPath), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: outPath, type: "png", clip: { x: 0, y: 0, width, height } });
  fs.rmSync(htmlPath, { force: true });
}

export async function writeHero(rows, outPath) {
  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu", "--hide-scrollbars", "--font-render-hinting=none"],
  });
  try {
    const page = await browser.newPage();
    const html = renderHeroHtml(rows);
    const htmlPath = path.join(path.dirname(outPath), ".hero.html");
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(htmlPath, html);
    await page.setViewport({ width: 1920, height: 1600, deviceScaleFactor: 1 });
    await page.goto(pathToFileUrl(htmlPath), { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    const height = await page.evaluate(() => Math.ceil(document.querySelector(".hero").getBoundingClientRect().height));
    await page.setViewport({ width: 1920, height, deviceScaleFactor: 1 });
    await page.screenshot({ path: outPath, type: "png", clip: { x: 0, y: 0, width: 1920, height } });
    fs.rmSync(htmlPath, { force: true });
  } finally {
    await browser.close();
  }
}

function slug(title) {
  return String(title)
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "carousel";
}

function pathToFileUrl(absPath) {
  const resolved = path.resolve(absPath).replace(/\\/g, "/");
  return encodeURI(`file://${resolved.startsWith("/") ? "" : "/"}${resolved}`);
}
