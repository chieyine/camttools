import { readFileSync } from "node:fs";

const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
const ledger = JSON.parse(readFileSync(new URL("../docs/engineering/readme-capability-status.json", import.meta.url), "utf8"));
const catalogue = readme.slice(readme.indexOf("## 11. Complete product catalogue"), readme.indexOf("## 12. Launch scope"));
const capabilities = [...catalogue.matchAll(/^\|\s*[^|]+\|\s*([^|]+?)\s*\|\s*(P(?:0(?:\/P1)?|1|2|3))\s*\|/gm)].map((match) => match[1].trim().replaceAll("`", ""));
const entries = new Map(ledger.capabilities.map((entry) => [entry.capability, entry]));
const missing = capabilities.filter((capability) => !entries.has(capability));
const extra = [...entries.keys()].filter((capability) => !capabilities.includes(capability));
const allowed = new Set(["implemented", "bounded", "blocked-external", "planned"]);
const invalid = ledger.capabilities.filter((entry) => !allowed.has(entry.status) || typeof entry.evidence !== "string" || entry.evidence.length < 3);
const futureSection = readme.slice(readme.indexOf("### 8.3 Future scope after evidence"), readme.indexOf("## 9. Competitive landscape"));
const futureCapabilities = [...futureSection.matchAll(/^-\s+(.+?)$/gm)].map((match) => match[1].replace(/[.;]$/, "").replaceAll("`", ""));
const futureEntries = new Map(ledger.futureScope.map((entry) => [entry.capability, entry]));
const futureMissing = futureCapabilities.filter((capability) => !futureEntries.has(capability));
const futureExtra = [...futureEntries.keys()].filter((capability) => !futureCapabilities.includes(capability));
const futureInvalid = ledger.futureScope.filter((entry) => !allowed.has(entry.status) || typeof entry.evidence !== "string" || entry.evidence.length < 3);

if (new Set(capabilities).size !== capabilities.length) throw new Error("README product catalogue contains duplicate capability names.");
if (missing.length || extra.length || invalid.length || futureMissing.length || futureExtra.length || futureInvalid.length) {
  throw new Error(`README capability ledger mismatch. Catalogue missing: ${missing.join(", ") || "none"}. Catalogue extra: ${extra.join(", ") || "none"}. Future missing: ${futureMissing.join(", ") || "none"}. Future extra: ${futureExtra.join(", ") || "none"}. Invalid records: ${[...invalid, ...futureInvalid].map(({ capability }) => capability).join(", ") || "none"}.`);
}

const counts = Object.groupBy(ledger.capabilities, ({ status }) => status);
console.log(`README capability ledger covers ${capabilities.length} catalogue features and ${futureCapabilities.length} explicit future-scope items: ${Object.entries(counts).map(([status, values]) => `${status}=${values.length}`).join(", ")}.`);
