# Input format

The renderer accepts Markdown. Frontmatter is optional.

```markdown
---
title: 周末只烤一条乡村面包
subtitle: 不用揉面机。一只铸铁锅就够。
kicker: 厨房笔记
series: 周末厨房
style: citrus
format: portrait
lang: zh
author: 可选署名
---

# 周末只烤一条乡村面包

## 先决定这炉要什么
一句导语。

- 第一条 —— 一句补充说明
- 第二条 —— 一句补充说明
- 第三条 —— 一句补充说明

> ! 一句提醒

## 步骤：从搅拌到进锅
1. 第一步
2. 第二步

## 例子：为什么外壳总是软
一段具体经过。

> 一句可以单独成立的判断

## 今晚只记住这个顺序
收束句。

- 今晚要做的一件事
```

## How slides are built

- The first `#` heading, or `title`, becomes the cover.
- Each `##` heading becomes one content slide.
- The last content slide is treated as the closing slide.
- A set must end with a cover plus 4 to 8 content slides. If there are fewer than 4 content slides, the planner splits long slides. If there are more than 8, it merges neighboring slides.
- If the file has no `##` headings, paragraphs and bullets are grouped into slides automatically.

## Inline marks

- `**bold**`
- `*italic*`
- `` `code` ``
- `-` or `*` for bullets
- `1.` for steps
- `标题 —— 说明` inside a bullet, to show a short claim and one supporting line
- `>` for a quote
- `> !` for a note

## Frontmatter

| Key | Meaning |
| --- | --- |
| `title` | Cover title |
| `subtitle` | Cover deck |
| `kicker` | Small label above the title |
| `series` | Recurring header |
| `style` | One of the style ids |
| `format` | `portrait` or `square` |
| `lang` | `zh` or `en` |
| `author` | Optional cover line |
