import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { resolve, relative, sep } from "node:path";

const root = process.cwd();
const schemaRoot = resolve(root, "schemas");
const ledger = JSON.parse(await readFile(resolve(schemaRoot, "checksums.json"), "utf8"));
if (!Array.isArray(ledger.records) || typeof ledger.registryVersion !== "string") throw new Error("Invalid schema checksum ledger.");

const recorded = new Set();
for (const record of ledger.records) {
  if (typeof record.path !== "string" || !/^[a-f0-9]{64}$/.test(record.sha256 ?? "")) throw new Error("Every schema record needs a relative path and lowercase SHA-256.");
  const absolute = resolve(schemaRoot, record.path);
  const local = relative(schemaRoot, absolute);
  if (local.startsWith(`..${sep}`) || local === "..") throw new Error(`Schema path escapes the local catalogue: ${record.path}`);
  const actual = createHash("sha256").update(await readFile(absolute)).digest("hex");
  if (actual !== record.sha256) throw new Error(`Schema checksum mismatch: ${record.path}`);
  recorded.add(local.split(sep).join("/"));
}

async function collect(directory) {
  const entries = await readdir(directory, { withFileTypes: true }).catch((error) => error?.code === "ENOENT" ? [] : Promise.reject(error));
  const files = [];
  for (const entry of entries) {
    const absolute = resolve(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collect(absolute));
    else if (entry.name.toLowerCase().endsWith(".xsd")) files.push(relative(schemaRoot, absolute).split(sep).join("/"));
  }
  return files;
}

for (const path of await collect(resolve(schemaRoot, "official"))) {
  if (!recorded.has(path)) throw new Error(`Untracked schema file: ${path}`);
}

console.log(`Schema provenance ledger passed (${recorded.size} pinned files)`);
