---
name: carousel-skill
description: Turn one outline, Markdown notes, or a short article into a Xiaohongshu-style multi-image carousel. Use when the user wants a swipeable 图文笔记, a cover plus 4 to 8 content slides, or PNG slides at 1242×1660 or 1080×1080. Renders locally with no paid API.
license: MIT
compatibility: Requires Node.js 18+, a local Chrome or Chromium, and no network at render time.
metadata:
  author: Alicmer
  version: "1.0"
---

# Carousel Skill

Build one swipeable carousel from a single input. The output is a cover plus 4 to 8 content slides, exported as PNGs. This is a full set, not a single cover.

The skill root is the directory that contains this `SKILL.md`.

## When to use

Use this skill when the user asks for:

- a Xiaohongshu / 小红书 style 图文笔记 or multi-image post
- a carousel, swipeable slides, or a set of note images
- turning an outline, notes, or a short article into designed slides

## Steps

1. Read the user's outline, notes, or article. Keep the original language.
2. Rewrite it into carousel Markdown. Follow [references/input-format.md](references/input-format.md).
   - Cover hook: a short title and one subtitle.
   - Then 4 to 8 content slides in reading order: points, an example or steps, and a closing slide.
   - Keep each slide short enough to read on a phone. Prefer 3 or 4 bullets. Write each bullet as `claim —— detail`, so the slide has a short point and one supporting line.
   - Example slides need a short story and a quote. A two-item follow-up list helps the slide fill the page. Closing slides need one sentence the reader can keep, plus three short actions when the page would otherwise be empty.
3. Choose a style from [references/styles.md](references/styles.md). Match the job: tutorial, list, review, or personal notes.
4. Choose the format. Default is `portrait` (1242×1660). Use `square` (1080×1080) only when the user asks for a square set.
5. Write the Markdown to a file, then render from the skill root:

```bash
npm install
node bin/carousel.js render path/to/carousel.md --out out/carousel --style citrus --format portrait
```

`npm install` is only needed once. Rendering itself stays local and does not call a network API.

6. Open every PNG. Fix the Markdown and render again if a slide is sparse, clipped, overflowing, or missing a glyph.
7. Return the slide PNGs, the contact sheet, and the style and format you used.

## Style guide

- `ink`: quiet tutorials and essays
- `citrus`: lists and punchy how-tos
- `studio`: reviews and comparisons
- `notebook`: personal notes
- `midnight`: dark tutorials and lists
- `moss`: calm routines
- `blueprint`: step-by-step tutorials
- `rose`: lifestyle reviews
- `newsprint`: explainers and numbered lists
- `clay`: personal essays

## Rules

- Do not invent a paid image API or download remote images.
- Do not use logos, trademarks, or copyrighted artwork.
- Keep sample or generated copy original.
- If Chrome is missing, ask the user to install Chrome or Chromium, or to set `CHROME_PATH`.
- Chinese and English are both supported. Prefer the bundled fonts; rare characters fall back to installed CJK fonts.

## Demo

```bash
npm run demo
```

This renders a Chinese portrait carousel, an English portrait carousel, and a square Chinese carousel.
