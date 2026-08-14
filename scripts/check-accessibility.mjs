import { readFile, readdir } from "node:fs/promises";
import { extname, join } from "node:path";

const roots = ["apps/site/src", "apps/workspace/src"];
const files = [];
async function walk(directory) { for (const entry of await readdir(directory, { withFileTypes: true })) { const path = join(directory, entry.name); if (entry.isDirectory()) await walk(path); else if ([".tsx", ".css"].includes(extname(path))) files.push(path); } }
for (const root of roots) await walk(root);
const contents = new Map(await Promise.all(files.map(async path => [path, await readFile(path, "utf8")])));
const failures = [];
const requireMatch = (file, pattern, message) => { if (!pattern.test(contents.get(file) ?? "")) failures.push(`${file}: ${message}`); };
requireMatch("apps/site/src/app/layout.tsx", /className="skip-link"[^>]+href="#main"/, "missing keyboard skip link");
requireMatch("apps/site/src/app/layout.tsx", /<main id="main">/, "skip-link target is missing");
requireMatch("apps/site/src/app/styles.css", /:focus-visible\s*\{[^}]*outline:/s, "missing visible focus style");
requireMatch("apps/workspace/src/styles.css", /:focus-visible\s*\{[^}]*outline:/s, "missing visible focus style");
requireMatch("apps/workspace/src/App.tsx", /type="file"/, "missing native file-input alternative");
requireMatch("apps/workspace/src/App.tsx", /aria-live="polite"/, "missing status live region");
requireMatch("apps/workspace/src/components\/SourceDialog.tsx", /<dialog[^>]+aria-labelledby=/, "dialog lacks an accessible label");
requireMatch("apps/site/src/app/versions/page.tsx", /<caption>/, "data table lacks a caption");
for (const [file, source] of contents) {
  if (extname(file) !== ".tsx") continue;
  if (/<img\b(?![^>]*\balt=)/s.test(source)) failures.push(`${file}: image without alt text`);
  if (/<button\b(?![^>]*\btype=)/s.test(source)) failures.push(`${file}: button without explicit type`);
  if (/onClick=/.test(source) && /<(?:div|span|article|section)[^>]*onClick=/.test(source)) failures.push(`${file}: non-interactive click target`);
}
if (failures.length) { console.error(failures.join("\n")); process.exit(1); }
console.log(`Accessibility source gate passed (${files.length} files)`);
