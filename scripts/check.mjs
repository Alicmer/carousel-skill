import fs from "node:fs";
import path from "node:path";
import { fromRoot } from "../src/paths.js";
import { parseInput } from "../src/parse.js";
import { planCarousel } from "../src/plan.js";
import { renderCarousel } from "../src/render.js";

const examples = [
  { file: "examples/zh-weekend-bread.md", slides: 7, format: "portrait" },
  { file: "examples/zh-desk-notes.md", slides: 7, format: "portrait" },
  { file: "examples/en-pour-over.md", slides: 7, format: "portrait" },
  { file: "examples/en-week-list.md", slides: 7, format: "portrait" },
  { file: "examples/square-zh-commute.md", slides: 6, format: "square" },
];

const sizes = {
  portrait: { width: 1242, height: 1660 },
  square: { width: 1080, height: 1080 },
};

let failed = 0;

for (const example of examples) {
  const input = fromRoot(example.file);
  const plan = planCarousel(parseInput(fs.readFileSync(input, "utf8")));
  if (plan.slides.length !== example.slides) {
    console.error(`${example.file}: planned ${plan.slides.length} slides, expected ${example.slides}`);
    failed++;
    continue;
  }
  const out = fromRoot("out/check", path.basename(example.file, ".md"));
  try {
    const result = await renderCarousel({
      input,
      out,
      format: example.format,
      contact: true,
      strict: true,
    });
    if (result.files.length !== example.slides) {
      throw new Error(`rendered ${result.files.length} slides`);
    }
    for (const file of result.files) {
      const size = pngSize(file);
      const expected = sizes[example.format];
      if (size.width !== expected.width || size.height !== expected.height) {
        throw new Error(`${path.basename(file)} is ${size.width}x${size.height}`);
      }
    }
    if (!result.contactSheet || !fs.existsSync(result.contactSheet)) {
      throw new Error("missing contact sheet");
    }
    console.log(`ok  ${example.file}  ${result.files.length} slides`);
  } catch (error) {
    failed++;
    console.error(`fail  ${example.file}  ${error.message}`);
  }
}

if (failed) {
  console.error(`${failed} example(s) failed`);
  process.exit(1);
}

console.log("all examples rendered");

function pngSize(file) {
  const buffer = fs.readFileSync(file);
  if (buffer.toString("ascii", 1, 4) !== "PNG") throw new Error(`${file} is not a PNG`);
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}
