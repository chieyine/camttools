import { readFile, readdir } from "node:fs/promises";
import { extname, join } from "node:path";

const roots = ["apps", "packages", "scripts"];
const allowed = new Set([".ts", ".tsx", ".js", ".mjs", ".json"]);
const failures = [];

async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (["node_modules", ".next", "dist", "coverage"].includes(entry.name)) continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await walk(path);
    else if (allowed.has(extname(path))) {
      const content = await readFile(path, "utf8");
      if (content.includes("\t")) failures.push(`${path}: tab character`);
      if (/(:|<|\bas\s+)\s*any\b/.test(content) && !content.includes("inline reason")) failures.push(`${path}: unreviewed any type`);
    }
  }
}

for (const root of roots) await walk(root);
if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("Baseline source checks passed");
