const CLOSING = /^(收束|结语|小结|带走|最后|总结|closing|takeaway|wrap[- ]?up|the close|keep this)\b/i;
const STEPS = /(步骤|做法|流程|怎么做|如何|steps?|how to|method|process)/i;
const EXAMPLE = /(例子|比如|案例|实测|example|case|in practice)/i;

export function planCarousel(doc) {
  const lang = detectLang(doc);
  let sections = normalizeSections(doc);

  if (sections.length === 0) {
    sections = sectionsFromDeck(doc, lang);
  }

  sections = sections.map((section, index) => ({
    title: section.title || fallbackTitle(section, index, lang),
    blocks: section.blocks.length ? section.blocks : [{ type: "p", text: section.title }],
  }));

  sections = ensureContentCount(sections, lang);
  sections = sections.map((section, index) => classify(section, index, sections.length, lang));

  const chips = sections
    .filter((section) => section.role !== "closing")
    .slice(0, 3)
    .map((section) => section.title);

  const slides = [
    {
      role: "cover",
      kind: "cover",
      title: doc.title,
      subtitle: doc.subtitle,
      kicker: doc.meta.kicker || (lang === "zh" ? "图文笔记" : "Notes"),
      chips,
      blocks: [],
    },
    ...sections,
  ];

  return {
    lang,
    title: doc.title,
    subtitle: doc.subtitle,
    series: doc.meta.series || doc.meta.kicker || doc.title,
    author: doc.meta.author || "",
    slides,
  };
}

function normalizeSections(doc) {
  return (doc.sections || [])
    .map((section) => ({
      title: (section.title || "").trim(),
      blocks: section.blocks || [],
    }))
    .filter((section) => section.title || section.blocks.length);
}

function sectionsFromDeck(doc, lang) {
  const blocks = [...(doc.deck || [])];
  if (!blocks.length && doc.subtitle) blocks.push({ type: "p", text: doc.subtitle });
  const units = [];
  for (const block of blocks) {
    if (block.type === "ul" || block.type === "ol") {
      for (const item of block.items) units.push({ type: "p", text: item, list: block.type });
    } else if (block.text) {
      units.push(block);
    }
  }
  if (!units.length) {
    units.push({ type: "p", text: doc.subtitle || doc.title });
  }

  const target = Math.min(6, Math.max(4, Math.ceil(units.length / 2)));
  const groups = splitEvenly(units, target);
  return groups.map((group, index) => ({
    title: titleFromBlocks(group, index, lang),
    blocks: collapseUnits(group),
  }));
}

function collapseUnits(units) {
  const blocks = [];
  let list = null;
  for (const unit of units) {
    if (unit.list) {
      if (!list || list.type !== unit.list) {
        list = { type: unit.list, items: [] };
        blocks.push(list);
      }
      list.items.push(unit.text);
    } else {
      list = null;
      blocks.push({ type: unit.type, text: unit.text });
    }
  }
  return blocks;
}

function splitEvenly(items, count) {
  const groups = Array.from({ length: count }, () => []);
  items.forEach((item, index) => {
    groups[Math.min(count - 1, Math.floor((index * count) / items.length))].push(item);
  });
  return groups.filter((group) => group.length);
}

function ensureContentCount(sections, lang) {
  let next = sections.slice();
  while (next.length > 8) next = mergeShortest(next);
  while (next.length < 4) {
    const grown = splitLargest(next, lang);
    if (grown.length === next.length) {
      next = padSections(next, lang);
      break;
    }
    next = grown;
  }
  if (next.length < 4) next = padSections(next, lang);
  return next.slice(0, 8);
}

function mergeShortest(sections) {
  let best = 0;
  let bestSize = Infinity;
  for (let i = 0; i < sections.length - 1; i++) {
    const size = weight(sections[i]) + weight(sections[i + 1]);
    if (size < bestSize) {
      best = i;
      bestSize = size;
    }
  }
  const left = sections[best];
  const right = sections[best + 1];
  const merged = {
    title: left.title,
    blocks: [...left.blocks, { type: "p", text: right.title }, ...right.blocks],
  };
  return [...sections.slice(0, best), merged, ...sections.slice(best + 2)];
}

function splitLargest(sections, lang) {
  let best = -1;
  let bestSize = 0;
  sections.forEach((section, index) => {
    const size = weight(section);
    if (size > bestSize) {
      best = index;
      bestSize = size;
    }
  });
  if (best < 0) return sections;
  const section = sections[best];
  const items = flattenItems(section);
  if (items.length < 2) return sections;
  const mid = Math.ceil(items.length / 2);
  const leftItems = items.slice(0, mid);
  const rightItems = items.slice(mid);
  const left = { title: section.title, blocks: collapseUnits(leftItems) };
  const right = {
    title: lang === "zh" ? `${section.title}（续）` : `${section.title}, continued`,
    blocks: collapseUnits(rightItems),
  };
  return [...sections.slice(0, best), left, right, ...sections.slice(best + 1)];
}

function padSections(sections, lang) {
  const next = sections.slice();
  const extras = lang === "zh"
    ? [
        { title: "先记住这一句", blocks: [{ type: "p", text: "把最重要的判断留在眼前，其余细节可以下次再补。" }] },
        { title: "一个具体用法", blocks: [{ type: "p", text: "选一个最小场景先做完，再决定要不要展开。" }] },
        { title: "收束", blocks: [{ type: "p", text: "今天只带走一个动作，做完再翻回来看这组图。" }] },
      ]
    : [
        { title: "Keep this line", blocks: [{ type: "p", text: "Hold the main judgment in view. The rest can wait." }] },
        { title: "Try it once", blocks: [{ type: "p", text: "Finish the smallest version first, then decide what to expand." }] },
        { title: "Closing", blocks: [{ type: "p", text: "Leave with one action. Come back to the set after you do it." }] },
      ];
  for (const extra of extras) {
    if (next.length >= 4) break;
    next.push(extra);
  }
  return next;
}

function flattenItems(section) {
  const items = [];
  for (const block of section.blocks) {
    if (block.type === "ul" || block.type === "ol") {
      for (const item of block.items) items.push({ type: "p", text: item, list: block.type });
    } else {
      items.push(block);
    }
  }
  return items;
}

function classify(section, index, total, lang) {
  const last = index === total - 1;
  const closing = last || CLOSING.test(section.title);
  let kind = "points";
  if (closing) kind = "closing";
  else if (STEPS.test(section.title) || section.blocks.some((block) => block.type === "ol")) kind = "steps";
  else if (EXAMPLE.test(section.title) || section.blocks.some((block) => block.type === "quote")) kind = "example";
  return {
    role: closing ? "closing" : "content",
    kind,
    title: section.title,
    blocks: section.blocks,
    label: slideLabel(kind, index + 2, lang),
  };
}

function slideLabel(kind, index, lang) {
  const n = String(index).padStart(2, "0");
  if (lang === "zh") {
    if (kind === "closing") return `收束 ${n}`;
    if (kind === "steps") return `步骤 ${n}`;
    if (kind === "example") return `例子 ${n}`;
    return `要点 ${n}`;
  }
  if (kind === "closing") return `Close ${n}`;
  if (kind === "steps") return `Steps ${n}`;
  if (kind === "example") return `Example ${n}`;
  return `Point ${n}`;
}

function fallbackTitle(section, index, lang) {
  const text = firstText(section);
  if (text) return clip(text, lang === "zh" ? 16 : 42);
  return lang === "zh" ? `要点 ${index + 1}` : `Point ${index + 1}`;
}

function titleFromBlocks(blocks, index, lang) {
  const text = blocks.map((block) => block.text).find(Boolean) || "";
  if (!text) return lang === "zh" ? `要点 ${index + 1}` : `Point ${index + 1}`;
  return clip(text, lang === "zh" ? 16 : 42);
}

function firstText(section) {
  if (section.title) return section.title;
  for (const block of section.blocks) {
    if (block.text) return block.text;
    if (block.items && block.items[0]) return block.items[0];
  }
  return "";
}

function weight(section) {
  return flattenItems(section).reduce((sum, item) => sum + String(item.text || "").length, 8);
}

function detectLang(doc) {
  if (doc.meta.lang) return doc.meta.lang.toLowerCase().startsWith("zh") ? "zh" : "en";
  const sample = `${doc.title} ${doc.subtitle} ${(doc.sections || []).map((section) => section.title).join(" ")}`;
  return /[\u3400-\u9fff]/.test(sample) ? "zh" : "en";
}

function clip(text, max) {
  const value = String(text).replace(/\s+/g, " ").trim();
  return value.length <= max ? value : `${value.slice(0, max - 1)}…`;
}
