export const STYLES = [
  {
    id: "ink",
    name: "Ink",
    suits: ["tutorial", "essay"],
    summary: "Cream paper, black ink, and a vermilion rule. Quiet tutorials and essays.",
  },
  {
    id: "citrus",
    name: "Citrus",
    suits: ["list", "howto"],
    summary: "Warm paper and tangerine blocks. Lists, roundups, and punchy how-tos.",
  },
  {
    id: "studio",
    name: "Studio",
    suits: ["review"],
    summary: "Charcoal type on warm gray, with verdict chips. Reviews and comparisons.",
  },
  {
    id: "notebook",
    name: "Notebook",
    suits: ["notes", "personal"],
    summary: "Journal paper, a margin rule, and kai titles. Personal notes.",
  },
  {
    id: "midnight",
    name: "Midnight",
    suits: ["tutorial", "list"],
    summary: "Deep navy with amber index numbers. Night-shift tutorials and lists.",
  },
  {
    id: "moss",
    name: "Moss",
    suits: ["howto", "notes"],
    summary: "Sage paper and forest type. Calm routines and gentle explainers.",
  },
  {
    id: "blueprint",
    name: "Blueprint",
    suits: ["tutorial", "steps"],
    summary: "Pale drafting grid and technical labels. Step-by-step tutorials.",
  },
  {
    id: "rose",
    name: "Rose",
    suits: ["review", "personal"],
    summary: "Blush paper and wine type. Lifestyle reviews and personal picks.",
  },
  {
    id: "newsprint",
    name: "Newsprint",
    suits: ["list", "explainer"],
    summary: "Masthead rules and brief columns. Explainers and numbered lists.",
  },
  {
    id: "clay",
    name: "Clay",
    suits: ["notes", "essay"],
    summary: "Terracotta and sand. Personal essays and reflective notes.",
  },
];

export const STYLE_IDS = STYLES.map((style) => style.id);

export function resolveStyle(name) {
  const id = String(name || "ink").trim().toLowerCase();
  if (!STYLE_IDS.includes(id)) {
    throw new Error(`Unknown style "${name}". Choose one of: ${STYLE_IDS.join(", ")}`);
  }
  return id;
}
