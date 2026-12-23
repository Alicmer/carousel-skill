import fs from "node:fs";
import { renderCarousel, resolveFormat } from "./render.js";
import { STYLES, resolveStyle } from "./styles.js";

export async function main(argv) {
  const { command, args, flags } = parseArgs(argv);
  if (!command || command === "help" || flags.help) {
    printHelp();
    return;
  }
  if (command === "styles") {
    for (const style of STYLES) {
      console.log(`${style.id.padEnd(12)} ${style.summary}`);
    }
    return;
  }
  if (command !== "render") {
    throw new Error(`Unknown command "${command}". Run carousel-skill help.`);
  }
  const input = args[0];
  if (!input) throw new Error("Pass an input file: carousel-skill render notes.md");
  if (!fs.existsSync(input)) throw new Error(`Input not found: ${input}`);
  if (flags.style) resolveStyle(flags.style);
  if (flags.format) resolveFormat(flags.format);
  const result = await renderCarousel({
    input,
    out: flags.out,
    style: flags.style,
    format: flags.format,
    contact: flags.contact !== "false",
    strict: Boolean(flags.strict),
  });
  console.log(`Wrote ${result.files.length} slides to ${result.outDir}`);
  if (result.contactSheet) console.log(`Contact sheet: ${result.contactSheet}`);
  for (const warning of result.manifest.warnings) console.warn(`Warning: ${warning}`);
}

function parseArgs(argv) {
  const flags = {};
  const args = [];
  let command = "";
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!command && !token.startsWith("-")) {
      command = token;
      continue;
    }
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("-")) flags[key] = true;
      else {
        flags[key] = next;
        i++;
      }
      continue;
    }
    args.push(token);
  }
  return { command, args, flags };
}

function printHelp() {
  console.log(`carousel-skill — local multi-image carousel renderer

Usage:
  node bin/carousel.js render <input.md> [--out dir] [--style ink] [--format portrait|square]
  node bin/carousel.js styles

Styles: ${STYLES.map((style) => style.id).join(", ")}
`);
}
