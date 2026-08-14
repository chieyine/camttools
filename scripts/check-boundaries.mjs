import { readFile, readdir } from "node:fs/promises";
import { extname, join, relative } from "node:path";

const sourceExtensions = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs"]);
const failures = [];

async function files(directory) {
  const found = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (["node_modules", ".next", "dist"].includes(entry.name)) continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) found.push(...await files(path));
    else if (sourceExtensions.has(extname(path))) found.push(path);
  }
  return found;
}

for (const path of await files("packages")) {
  const content = await readFile(path, "utf8");
  if (/from\s+["']@camttools\/(site|workspace)["']/.test(content) || /from\s+["'][^"']*apps\//.test(content)) {
    failures.push(`${relative(".", path)} imports an application`);
  }
}

for (const path of await files("apps/workspace")) {
  const content = await readFile(path, "utf8");
  if (/from\s+["']@camttools\/analytics-contract["']/.test(content)) {
    failures.push(`${relative(".", path)} imports the public analytics contract`);
  }
}

const allowedWorkspacePackages = new Set(["@camttools/camt-model", "@camttools/camt-profiles", "@camttools/camt-validation", "@camttools/camt-export", "@camttools/camt-transform", "@camttools/runtime-config", "@camttools/secure-ingestion", "react", "react-dom"]);
const workspaceManifest = JSON.parse(await readFile("apps/workspace/package.json", "utf8"));
for (const dependency of Object.keys(workspaceManifest.dependencies ?? {})) {
  if (!allowedWorkspacePackages.has(dependency)) failures.push(`apps/workspace/package.json has unapproved runtime dependency ${dependency}`);
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("Monorepo boundaries passed");
