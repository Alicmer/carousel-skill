const FRONTMATTER = /^---\n([\s\S]*?)\n---\n?/;

export function parseInput(raw) {
  const text = String(raw || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const { meta, body } = splitFrontmatter(text);
  const lines = body.split("\n");
  const sections = [];
  let current = { title: "", blocks: [], level: 1 };
  let paragraph = [];
  let list = null;

  const flushParagraph = () => {
    const joined = paragraph.join(" ").trim();
    paragraph = [];
    if (joined) current.blocks.push({ type: "p", text: joined });
  };

  const flushList = () => {
    if (list && list.items.length) current.blocks.push(list);
    list = null;
  };

  const flushSection = () => {
    flushParagraph();
    flushList();
    if (current.title || current.blocks.length) sections.push(current);
  };

  for (const line of lines) {
    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    if (heading) {
      flushSection();
      current = { title: heading[2].trim(), blocks: [], level: heading[1].length };
      continue;
    }

    if (/^\s*$/.test(line)) {
      flushParagraph();
      flushList();
      continue;
    }

    const quote = /^>\s?(.*)$/.exec(line);
    if (quote) {
      flushParagraph();
      flushList();
      const value = quote[1].trim();
      if (value.startsWith("!")) current.blocks.push({ type: "note", text: value.slice(1).trim() });
      else current.blocks.push({ type: "quote", text: value });
      continue;
    }

    const unordered = /^\s*[-*+]\s+(.+)$/.exec(line);
    if (unordered) {
      flushParagraph();
      if (!list || list.type !== "ul") {
        flushList();
        list = { type: "ul", items: [] };
      }
      list.items.push(unordered[1].trim());
      continue;
    }

    const ordered = /^\s*\d+[.)]\s+(.+)$/.exec(line);
    if (ordered) {
      flushParagraph();
      if (!list || list.type !== "ol") {
        flushList();
        list = { type: "ol", items: [] };
      }
      list.items.push(ordered[1].trim());
      continue;
    }

    flushList();
    paragraph.push(line.trim());
  }

  flushSection();

  let title = meta.title || "";
  let deck = [];
  let contentSections = sections;

  if (sections[0] && sections[0].level === 1) {
    title = title || sections[0].title;
    deck = sections[0].blocks;
    contentSections = sections.slice(1);
  } else if (!title && sections[0]) {
    title = sections[0].title;
  }

  if (!title) {
    const firstText = firstPlainText(sections);
    title = firstText ? clip(firstText, 28) : "Untitled carousel";
  }

  return {
    meta,
    title,
    subtitle: meta.subtitle || firstParagraph(deck) || "",
    deck,
    sections: contentSections.filter((section) => section.level >= 2 || section.blocks.length || section.title),
  };
}

function splitFrontmatter(text) {
  const match = FRONTMATTER.exec(text);
  if (!match) return { meta: {}, body: text };
  const meta = {};
  for (const line of match[1].split("\n")) {
    const pair = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line);
    if (!pair) continue;
    meta[pair[1].trim()] = stripQuotes(pair[2].trim());
  }
  return { meta, body: text.slice(match[0].length) };
}

function stripQuotes(value) {
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    return value.slice(1, -1);
  }
  return value;
}

function firstParagraph(blocks) {
  const block = (blocks || []).find((item) => item.type === "p");
  return block ? block.text : "";
}

function firstPlainText(sections) {
  for (const section of sections) {
    if (section.title) return section.title;
    const paragraph = firstParagraph(section.blocks);
    if (paragraph) return paragraph;
  }
  return "";
}

function clip(text, max) {
  const value = text.replace(/\s+/g, " ").trim();
  return value.length <= max ? value : `${value.slice(0, max - 1)}…`;
}
