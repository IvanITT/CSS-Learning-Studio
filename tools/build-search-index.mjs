import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateContent } from "./validate-content.mjs";
import { buildSearchIndex } from "../app/search/search.js";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const OUTPUT = path.join(ROOT, "content", "generated", "search-index.json");

const validation = await validateContent(ROOT);
if (validation.errors.length) {
  console.error(validation.errors.join("\n"));
  process.exit(1);
}

const entries = buildSearchIndex({
  modules: validation.modules,
  lessons: validation.lessons,
  exercises: validation.exercises,
  challenges: validation.challenges,
  reference: validation.reference,
});

const counts = entries.reduce((result, entry) => {
  result[entry.type] = (result[entry.type] ?? 0) + 1;
  return result;
}, {});

await fs.mkdir(path.dirname(OUTPUT), { recursive: true });
await fs.writeFile(
  OUTPUT,
  `${JSON.stringify({ schemaVersion: 1, generatedAt: new Date().toISOString(), counts, entries }, null, 2)}\n`,
  "utf8"
);

console.log(`Search index generated: ${entries.length} entries.`);
console.log(`  ${Object.entries(counts).map(([type, count]) => `${type}: ${count}`).join(", ")}`);
