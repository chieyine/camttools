import { readFile } from "node:fs/promises";

const failures = [];
const mustContain = async (file, values) => {
  const source = await readFile(file, "utf8");
  for (const [value, label] of values) if (!source.includes(value)) failures.push(`${file}: missing ${label}`);
};

await mustContain("apps/site/src/app/healthz/route.ts", [["X-Robots-Tag", "health noindex policy"], ["Cache-Control", "health cache policy"]]);
await mustContain("apps/site/public/.well-known/security.txt", [["mailto:security@camttools.com", "security contact"], ["https://camttools.com/security", "security policy"]]);
await mustContain("apps/site/src/lib/release.ts", [["NEXT_PUBLIC_RELEASE_VERSION", "public release version"], ["NEXT_PUBLIC_BUILD_COMMIT", "public build commit"], ["schemaRegistry", "schema registry identity"]]);
await mustContain("apps/workspace/src/release.ts", [["VITE_RELEASE_VERSION", "workspace release version"], ["VITE_BUILD_COMMIT", "workspace build commit"], ["VITE_SCHEMA_REGISTRY_VERSION", "workspace schema registry identity"]]);
await mustContain("apps/site/src/app/robots.ts", [["/healthz", "health route exclusion"]]);
await mustContain(".env.example", [["NEXT_PUBLIC_RELEASE_VERSION", "public release variable"], ["VITE_RELEASE_CHANNEL", "workspace release channel"]]);

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("Launch metadata, health, security.txt, and release-boundary checks passed");
