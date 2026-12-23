import path from "node:path";
import { fromRoot } from "../src/paths.js";
import { renderCarousel } from "../src/render.js";

const jobs = [
  {
    input: fromRoot("examples/zh-weekend-bread.md"),
    out: fromRoot("out/demo/zh-weekend-bread"),
  },
  {
    input: fromRoot("examples/en-pour-over.md"),
    out: fromRoot("out/demo/en-pour-over"),
  },
  {
    input: fromRoot("examples/square-zh-commute.md"),
    out: fromRoot("out/demo/square-zh-commute"),
    format: "square",
  },
];

for (const job of jobs) {
  const result = await renderCarousel({ ...job, contact: true, strict: true });
  console.log(`${path.basename(job.out)}: ${result.files.length} slides -> ${result.outDir}`);
}
