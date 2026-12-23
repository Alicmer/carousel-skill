![Carousel gallery showing three complete slide sets](docs/gallery/hero.png)

Turn one outline, Markdown notes, or a short article into a Xiaohongshu-style multi-image carousel: a cover plus 4 to 8 content slides, exported as local PNGs.

## Install

Install the agent skill:

```bash
npx skills add Alicmer/carousel-skill
```

Clone the renderer and install its local dependency:

```bash
git clone https://github.com/Alicmer/carousel-skill.git
cd carousel-skill
npm install
```

Rendering needs Node.js 18+ and a local Chrome or Chromium. If the browser is not on the default path, set `CHROME_PATH`.

## Usage

Generate the demo carousels:

```bash
npm run demo
```

That command writes a Chinese portrait set, an English portrait set, and a square Chinese set under `out/demo/`.

Render one input:

```bash
node bin/carousel.js render examples/zh-weekend-bread.md --out out/zh-weekend-bread
node bin/carousel.js render examples/en-pour-over.md --out out/en-pour-over --style studio
node bin/carousel.js render examples/square-zh-commute.md --out out/square --format square
```

Default slides are 1242×1660. Square slides are 1080×1080. Each output folder contains the PNGs, `manifest.json`, and `contact-sheet.png`.

Check that the example inputs render:

```bash
npm run check
```

Rebuild the README gallery:

```bash
npm run gallery
```

## What you get

Each carousel is one designed series: shared margins, a recurring header, page numbers, and a reading order of hook cover, points, example or steps, and a closing slide.

Ten styles are included: `ink`, `citrus`, `studio`, `notebook`, `midnight`, `moss`, `blueprint`, `rose`, `newsprint`, and `clay`. They cover tutorials, lists, reviews, and personal notes.

Chinese and English both render with bundled OFL fonts. The Chinese files are web-font subsets covering common characters, with system CJK fonts as fallback. License texts are in `fonts/licenses/`.

The renderer uses HTML, CSS, and a headless browser screenshot. It does not call a paid API, and it does not use the network at render time.

## Input

Write frontmatter plus `##` slides. See [references/input-format.md](references/input-format.md).

```markdown
---
title: A quieter pour-over at home
subtitle: One kettle, one dripper, and a cup that tastes like the coffee.
style: studio
format: portrait
lang: en
---

## What this setup is for
- Best for one or two cups
- Works with a basic kettle

## Closing
Weigh, rinse, bloom, pour, stop.
```

## Agent skill

`SKILL.md` tells Claude Code, Codex, Cursor, and other Agent Skills clients when to use the skill and how to render a set.

## Related projects

- [cover-skill](https://github.com/Alicmer/cover-skill) — single Chinese-typography covers for Xiaohongshu, Douyin, Bilibili, and WeChat.
- [recap-skill](https://github.com/Alicmer/recap-skill) — notes, Markdown, or CSV turned into a scroll-driven recap page, a long share image, and social cards.
- [repo-launch-kit](https://github.com/Alicmer/repo-launch-kit) — README banners, social preview cards, a terminal demo GIF, and bilingual launch drafts.
- [deck-skill](https://github.com/Alicmer/deck-skill) — a Markdown outline turned into a designed 16:9 slide deck, with PNG slides and a PDF.

## License

Code is MIT. Fonts stay under the SIL Open Font License 1.1.

---

![三组完整图文轮播](docs/gallery/hero.png)

把一份提纲、Markdown 笔记或短文，生成一套小红书风格的图文笔记：一张封面，加上 4 到 8 张内容页，并在本地导出 PNG。

## 安装

安装 Agent Skill：

```bash
npx skills add Alicmer/carousel-skill
```

克隆渲染器并安装本地依赖：

```bash
git clone https://github.com/Alicmer/carousel-skill.git
cd carousel-skill
npm install
```

渲染需要 Node.js 18+，以及本机的 Chrome 或 Chromium。如果浏览器不在默认路径，请设置 `CHROME_PATH`。

## 用法

生成演示图文：

```bash
npm run demo
```

这条命令会在 `out/demo/` 写出一套中文竖图、一套英文竖图，以及一套中文方图。

渲染单个输入：

```bash
node bin/carousel.js render examples/zh-weekend-bread.md --out out/zh-weekend-bread
node bin/carousel.js render examples/en-pour-over.md --out out/en-pour-over --style studio
node bin/carousel.js render examples/square-zh-commute.md --out out/square --format square
```

默认尺寸是 1242×1660。方图是 1080×1080。每个输出目录包含 PNG、`manifest.json` 和 `contact-sheet.png`。

检查示例能否完整渲染：

```bash
npm run check
```

重新生成 README 画廊：

```bash
npm run gallery
```

## 你会得到什么

每套图是同一系列：统一边距、重复页眉、页码，以及固定阅读顺序：钩子封面、要点、例子或步骤、收束页。

内置十种风格：`ink`、`citrus`、`studio`、`notebook`、`midnight`、`moss`、`blueprint`、`rose`、`newsprint`、`clay`。它们分别适合教程、清单、测评和个人笔记。

中文和英文都使用可再分发的 OFL 字体。中文字体是覆盖常用字的网页子集，缺字时回退到系统中文字体。许可证在 `fonts/licenses/`。

渲染使用 HTML、CSS 和无头浏览器截图。不调用付费 API，渲染时也不访问网络。

## 输入

使用 frontmatter 和 `##` 分页。详见 [references/input-format.md](references/input-format.md)。

## Agent Skill

`SKILL.md` 告诉 Claude Code、Codex、Cursor 以及其他 Agent Skills 客户端何时使用这个技能，以及如何渲染整套图文。

## 相关项目

- [cover-skill](https://github.com/Alicmer/cover-skill) — 为小红书、抖音、B站和微信制作单张中文排版封面。
- [recap-skill](https://github.com/Alicmer/recap-skill) — 把笔记、Markdown 或 CSV 转成滚动驱动的回顾页、长分享图和社交卡片。
- [repo-launch-kit](https://github.com/Alicmer/repo-launch-kit) — README 横幅、社交预览卡片、终端演示 GIF，以及中英双语发布草稿。
- [deck-skill](https://github.com/Alicmer/deck-skill) — 把一份 Markdown 提纲做成 16:9 演示幻灯片，导出每页 PNG 和整套 PDF。

## 许可证

代码使用 MIT。字体仍遵循 SIL Open Font License 1.1。
