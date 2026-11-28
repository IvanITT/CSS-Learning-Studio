/**
 * Static offline audit. It does not replace the manual offline test, but it
 * catches accidental remote assets, imports, fonts, and fetches.
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const SCAN_DIRS = ["app", "content", "assets"];
const EXTENSIONS = new Set([".js", ".mjs", ".css", ".json", ".html", ".svg"]);
const ALLOWED = [
  "http://www.w3.org/2000/svg",
  "http://www.w3.org/1999/xlink",
  "https://www.w3.org/2000/svg",
];

const findings = [];
let scanned = 0;

for (const dir of SCAN_DIRS) {
  await scan(path.join(ROOT, dir));
}
await scanFile(path.join(ROOT, "index.html"));

if (findings.length) {
  console.error(`Offline audit found ${findings.length} potential external reference(s):`);
  for (const finding of findings) {
    console.error(`  ${path.relative(ROOT, finding.file)}:${finding.line}  ${finding.match}`);
  }
  process.exitCode = 1;
} else {
  console.log(`Offline audit passed: ${scanned} files scanned, no external runtime references found.`);
}

async function scan(directory) {
  let entries;
  try {
    entries = await fs.readdir(directory, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await scan(full);
    } else if (EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      await scanFile(full);
    }
  }
}

async function scanFile(file) {
  const text = await fs.readFile(file, "utf8");
  scanned += 1;
  const lines = text.split(/\r?\n/);

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const matches = [];
    for (const match of line.matchAll(/https?:\/\/[^\s"'`)<>\]]+/gi)) {
      matches.push(match[0]);
    }
    for (const match of line.matchAll(/(["'`(]\s*)\/\/(?:[a-z0-9-]+\.)+[a-z]{2,}[^\s"'`)<>\]]*/gi)) {
      matches.push(match[0].replace(/^["'`(\s]+/, ""));
    }
    if (!matches.length) continue;

    for (const match of matches) {
      if (ALLOWED.some((allowed) => match.startsWith(allowed))) continue;
      findings.push({ file, line: index + 1, match });
    }
  }

  if (/<script[^>]+src\s*=\s*["'](?:https?:)?\/\//i.test(text)) {
    findings.push({ file, line: 1, match: "external script tag" });
  }
  if (/@import\s+(?:url\()?\s*["']?(?:https?:)?\/\//i.test(text)) {
    findings.push({ file, line: 1, match: "external @import" });
  }
  if (/\bfetch\s*\(\s*["'`](?:https?:)?\/\//i.test(text)) {
    findings.push({ file, line: 1, match: "remote fetch()" });
  }
}
