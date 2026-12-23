import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function fromRoot(...parts) {
  return path.join(ROOT, ...parts);
}

export function fileUrl(absPath) {
  return pathToFileURL(absPath).href;
}
