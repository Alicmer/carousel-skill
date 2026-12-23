import fs from "node:fs";
import { fileUrl, fromRoot } from "./paths.js";

const FONT_CSS = `
@font-face { font-family: "Noto Sans SC"; src: url("${fileUrl(fromRoot("fonts/NotoSansSC-Regular.woff2"))}") format("woff2"); font-weight: 400; font-style: normal; font-display: block; }
@font-face { font-family: "Noto Sans SC"; src: url("${fileUrl(fromRoot("fonts/NotoSansSC-Bold.woff2"))}") format("woff2"); font-weight: 700; font-style: normal; font-display: block; }
@font-face { font-family: "Noto Serif SC"; src: url("${fileUrl(fromRoot("fonts/NotoSerifSC-Regular.woff2"))}") format("woff2"); font-weight: 400; font-style: normal; font-display: block; }
@font-face { font-family: "Noto Serif SC"; src: url("${fileUrl(fromRoot("fonts/NotoSerifSC-Bold.woff2"))}") format("woff2"); font-weight: 700; font-style: normal; font-display: block; }
@font-face { font-family: "LXGW WenKai"; src: url("${fileUrl(fromRoot("fonts/LXGWWenKai-Regular.woff2"))}") format("woff2"); font-weight: 400; font-style: normal; font-display: block; }
@font-face { font-family: "Fraunces"; src: url("${fileUrl(fromRoot("fonts/Fraunces.woff2"))}") format("woff2"); font-weight: 100 900; font-style: normal; font-display: block; }
@font-face { font-family: "Outfit"; src: url("${fileUrl(fromRoot("fonts/Outfit.woff2"))}") format("woff2"); font-weight: 100 900; font-style: normal; font-display: block; }
@font-face { font-family: "Newsreader"; src: url("${fileUrl(fromRoot("fonts/Newsreader.woff2"))}") format("woff2"); font-weight: 200 800; font-style: normal; font-display: block; }
`;

const STYLE_CSS = fs.readFileSync(fromRoot("src/styles.css"), "utf8");

export function renderSlideHtml({ plan, slide, index, total, style, format }) {
  const page = String(index + 1).padStart(2, "0");
  const pages = String(total).padStart(2, "0");
  const lang = plan.lang === "zh" ? "zh-CN" : "en";
  const body = slide.role === "cover" ? renderCover(plan, slide) : renderContent(plan, slide);
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(slide.title)}</title>
  <style>${FONT_CSS}\n${STYLE_CSS}</style>
</head>
<body>
  <article class="slide style-${style} format-${format} role-${slide.role} kind-${slide.kind}" data-slide="${index + 1}">
    <header class="top">
      <div class="brand">
        <span class="mark" aria-hidden="true"></span>
        <span class="series">${escapeHtml(plan.series)}</span>
      </div>
      <div class="top-meta">${escapeHtml(slide.role === "cover" ? slide.kicker : slide.label)}</div>
    </header>
    <div class="body">
      <div class="stack">
        ${body}
      </div>
    </div>
    <footer class="bottom">
      <div class="progress" aria-hidden="true"><span style="width:${((index + 1) / total) * 100}%"></span></div>
      <div class="page"><span>${page}</span><span class="slash">/</span><span>${pages}</span></div>
    </footer>
  </article>
  <script>${FIT_SCRIPT}</script>
</body>
</html>`;
}

function renderCover(plan, slide) {
  const chips = (slide.chips || [])
    .map((chip, i) => `<li><span>${String(i + 1).padStart(2, "0")}</span>${escapeHtml(chip)}</li>`)
    .join("");
  const subtitle = slide.subtitle ? `<p class="subtitle">${inline(slide.subtitle)}</p>` : "";
  const author = plan.author ? `<p class="author">${escapeHtml(plan.author)}</p>` : "";
  const inside = plan.lang === "zh" ? "这一组会讲" : "Inside this set";
  return `
    <div class="cover-copy">
      <p class="kicker">${escapeHtml(slide.kicker)}</p>
      <h1>${escapeHtml(slide.title)}</h1>
      ${subtitle}
      ${author}
    </div>
    <div class="cover-index">
      <p class="inside">${escapeHtml(inside)}</p>
      <ol class="chips">${chips}</ol>
    </div>
  `;
}

function renderContent(plan, slide) {
  const blocks = (slide.blocks || []).map((block) => renderBlock(block, slide.kind)).join("");
  return `
    <p class="eyebrow">${escapeHtml(slide.label)}</p>
    <h2>${escapeHtml(slide.title)}</h2>
    <div class="blocks">${blocks}</div>
  `;
}

function renderBlock(block, kind) {
  if (block.type === "ul" || block.type === "ol") {
    const tag = kind === "steps" || block.type === "ol" ? "ol" : "ul";
    const items = block.items
      .map((item, i) => `<li><span class="idx">${String(i + 1).padStart(2, "0")}</span><span class="txt">${renderItem(item)}</span></li>`)
      .join("");
    return `<${tag} class="list ${tag}">${items}</${tag}>`;
  }
  if (block.type === "quote") return `<blockquote>${inline(block.text)}</blockquote>`;
  if (block.type === "note") return `<aside class="note">${inline(block.text)}</aside>`;
  return `<p>${inline(block.text)}</p>`;
}

function renderItem(item) {
  const parts = splitItem(item);
  if (!parts.detail) return inline(parts.title);
  return `<span class="item-title">${inline(parts.title)}</span><span class="item-detail">${inline(parts.detail)}</span>`;
}

function splitItem(item) {
  const text = String(item || "").trim();
  const match = /^(.+?)\s+(?:——|—|–|\||｜)\s+(.+)$/.exec(text);
  if (!match) return { title: text, detail: "" };
  return { title: match[1].trim(), detail: match[2].trim() };
}

export function inline(text) {
  let html = escapeHtml(text);
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return html;
}

export function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const FIT_SCRIPT = `
(async () => {
  await document.fonts.ready;
  const slide = document.querySelector('.slide');
  const body = document.querySelector('.body');
  const stack = document.querySelector('.stack');
  const apply = (value) => slide.style.setProperty('--fit', String(value));
  let fit = 1;
  apply(fit);
  slide.classList.add('measure');
  const overflows = () => stack.scrollHeight - body.clientHeight > 3 || slide.scrollHeight - slide.clientHeight > 3;
  for (let i = 0; i < 14 && overflows(); i++) {
    fit = Math.max(0.74, Number((fit - 0.03).toFixed(2)));
    apply(fit);
  }
  const spare = body.clientHeight - stack.scrollHeight;
  slide.classList.remove('measure');
  if (spare > body.clientHeight * 0.1) slide.classList.add('fill');
  if (spare > body.clientHeight * 0.18 && !slide.classList.contains('role-cover')) {
    slide.classList.add('spacious');
    for (let i = 0; i < 6; i++) {
      const next = Math.min(1.14, Number((fit + 0.03).toFixed(2)));
      if (next === fit) break;
      apply(next);
      if (overflows()) {
        apply(fit);
        break;
      }
      fit = next;
    }
  }
  if (overflows()) {
    slide.classList.remove('spacious');
    for (let i = 0; i < 8 && overflows(); i++) {
      fit = Math.max(0.72, Number((fit - 0.03).toFixed(2)));
      apply(fit);
    }
  }
  document.documentElement.dataset.overflow = overflows() ? '1' : '0';
  document.documentElement.dataset.fit = String(fit);
  document.documentElement.dataset.ready = '1';
})();
`;

export function renderContactHtml({ title, images, format }) {
  const cards = images
    .map(
      (image, index) => `
      <figure>
        <img src="${fileUrl(image)}" alt="">
        <figcaption>${String(index + 1).padStart(2, "0")}</figcaption>
      </figure>`
    )
    .join("");
  const thumbW = format === "square" ? 220 : 186;
  const thumbH = format === "square" ? 220 : 248;
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    ${FONT_CSS}
    html, body { margin: 0; background: #1b1a18; color: #f4efe6; font-family: "Outfit", "Noto Sans SC", sans-serif; }
    .sheet { padding: 36px 40px 32px; }
    h1 { margin: 0 0 22px; font-size: 28px; font-weight: 560; letter-spacing: 0.01em; }
    .row { display: flex; gap: 16px; align-items: flex-start; }
    figure { margin: 0; width: ${thumbW}px; }
    img { display: block; width: ${thumbW}px; height: ${thumbH}px; object-fit: cover; background: #fff; }
    figcaption { margin-top: 8px; font-size: 13px; letter-spacing: 0.12em; color: #c8c0b4; }
  </style>
</head>
<body>
  <div class="sheet">
    <h1>${escapeHtml(title)}</h1>
    <div class="row">${cards}</div>
  </div>
</body>
</html>`;
}

export function renderHeroHtml(rows) {
  const rowHtml = rows
    .map((row) => {
      const cards = row.images
        .map((image) => `<img src="${fileUrl(image)}" alt="">`)
        .join("");
      return `<section>
        <header>
          <p>${escapeHtml(row.kicker)}</p>
          <h2>${escapeHtml(row.title)}</h2>
        </header>
        <div class="row">${cards}</div>
      </section>`;
    })
    .join("");
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    ${FONT_CSS}
    html, body { margin: 0; background: #161411; color: #f6f0e6; font-family: "Outfit", "Noto Sans SC", sans-serif; }
    .hero { width: 1920px; padding: 52px 48px 44px; box-sizing: border-box; }
    .mast { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 36px; }
    .mast h1 { margin: 0; font-family: "Fraunces", "Noto Serif SC", serif; font-size: 54px; font-weight: 560; letter-spacing: -0.03em; }
    .mast p { margin: 0; max-width: 720px; font-size: 22px; line-height: 1.45; color: #d9d0c3; }
    section { margin: 0 0 28px; }
    section header { display: flex; gap: 16px; align-items: baseline; margin: 0 0 12px; }
    section header p { margin: 0; font-size: 14px; letter-spacing: 0.16em; text-transform: uppercase; color: #e2b15a; }
    section header h2 { margin: 0; font-size: 22px; font-weight: 520; }
    .row { display: flex; gap: 12px; }
    img { display: block; width: 248px; height: 331px; object-fit: cover; background: #fff; }
    .mast h1 { font-size: 48px; }
  </style>
</head>
<body>
  <div class="hero">
    <div class="mast">
      <h1>carousel-skill</h1>
      <p>One outline becomes a full swipeable set: a hook cover, the points, a worked example, and a closing slide.</p>
    </div>
    ${rowHtml}
  </div>
</body>
</html>`;
}
