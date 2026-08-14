import { readFile, readdir, stat } from "node:fs/promises";
import { extname, join, relative } from "node:path";

const workspaceRoot = "apps/workspace";
const forbiddenSourcePatterns = [
  [/https?:\/\/(?!camttools\.com)/i, "unapproved remote URL"],
  [/googletagmanager|google-analytics|adsense|doubleclick|segment|mixpanel|hotjar|fullstory/i, "analytics, advertising, or replay dependency"],
  [/fonts\.(googleapis|gstatic)\.com/i, "remote font"],
  [/\b(XMLHttpRequest|sendBeacon|WebSocket|EventSource)\b/, "network-capable browser API"]
];
const forbiddenBuiltPatterns = [
  /googletagmanager/i,
  /google-analytics/i,
  /adsense/i,
  /doubleclick\.(net|com)/i,
  /hotjar/i,
  /fullstory/i
];
const scanExtensions = new Set([".ts", ".tsx", ".js", ".mjs", ".html", ".css", ".txt"]);
const failures = [];

async function walk(directory) {
  const found = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (["node_modules", "dist"].includes(entry.name)) continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) found.push(...await walk(path));
    else if (scanExtensions.has(extname(path))) found.push(path);
  }
  return found;
}

for (const path of await walk(workspaceRoot)) {
  const content = await readFile(path, "utf8");
  for (const [pattern, reason] of forbiddenSourcePatterns) {
    if (pattern.test(content)) failures.push(`${relative(".", path)}: ${reason}`);
  }
}

const index = await readFile(join(workspaceRoot, "index.html"), "utf8");
for (const required of ["noindex,nofollow,noarchive", "default-src 'self'", "object-src 'none'", "form-action 'none'"]) {
  if (!index.includes(required)) failures.push(`apps/workspace/index.html: missing ${required}`);
}

try {
  if ((await stat(join(workspaceRoot, "dist"))).isDirectory()) {
    for (const path of await walk(join(workspaceRoot, "dist"))) {
      const content = await readFile(path, "utf8");
      if (forbiddenBuiltPatterns.some((pattern) => pattern.test(content))) {
        failures.push(`${relative(".", path)}: forbidden built dependency`);
      }
    }
  }
} catch {
  // A source-only verification is valid before the first build.
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("Workspace privacy boundary passed");
