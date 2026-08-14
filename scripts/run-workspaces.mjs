import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const task = process.argv[2];
if (!task) throw new Error("A workspace task is required");

const root = process.cwd();
const commands = {
  build: [
    ["apps/cli", "tsc", ["--noEmit"]],
    ["packages/analytics-contract", "tsc", ["--noEmit"]],
    ["packages/camt-model", "tsc", ["--noEmit"]],
    ["packages/camt-profiles", "tsc", ["--noEmit"]],
    ["packages/camt-validation", "tsc", ["--noEmit"]],
    ["packages/camt-export", "tsc", ["--noEmit"]],
    ["packages/camt-transform", "tsc", ["--noEmit"]],
    ["packages/runtime-config", "tsc", ["--noEmit"]],
    ["packages/schema-registry", "tsc", ["--noEmit"]],
    ["packages/secure-ingestion", "tsc", ["--noEmit"]],
    ["packages/tool-registry", "tsc", ["--noEmit"]],
    ["apps/workspace", "node", ["node_modules/vite/bin/vite.js", "build"]],
    ["apps/site", "node", ["node_modules/next/dist/bin/next", "build"]]
  ],
  lint: [
    ["apps/cli", "tsc", ["--noEmit"]],
    ["packages/analytics-contract", "tsc", ["--noEmit"]],
    ["packages/camt-model", "tsc", ["--noEmit"]],
    ["packages/camt-profiles", "tsc", ["--noEmit"]],
    ["packages/camt-validation", "tsc", ["--noEmit"]],
    ["packages/camt-export", "tsc", ["--noEmit"]],
    ["packages/camt-transform", "tsc", ["--noEmit"]],
    ["packages/runtime-config", "tsc", ["--noEmit"]],
    ["packages/schema-registry", "tsc", ["--noEmit"]],
    ["packages/secure-ingestion", "tsc", ["--noEmit"]],
    ["packages/tool-registry", "tsc", ["--noEmit"]],
    ["apps/workspace", "tsc", ["--noEmit"]],
    ["apps/site", "tsc", ["--noEmit"]]
  ],
  typecheck: [
    ["apps/cli", "tsc", ["--noEmit"]],
    ["packages/analytics-contract", "tsc", ["--noEmit"]],
    ["packages/camt-model", "tsc", ["--noEmit"]],
    ["packages/camt-profiles", "tsc", ["--noEmit"]],
    ["packages/camt-validation", "tsc", ["--noEmit"]],
    ["packages/camt-export", "tsc", ["--noEmit"]],
    ["packages/camt-transform", "tsc", ["--noEmit"]],
    ["packages/runtime-config", "tsc", ["--noEmit"]],
    ["packages/schema-registry", "tsc", ["--noEmit"]],
    ["packages/secure-ingestion", "tsc", ["--noEmit"]],
    ["packages/tool-registry", "tsc", ["--noEmit"]],
    ["apps/workspace", "tsc", ["--noEmit"]],
    ["apps/site", "tsc", ["--noEmit"]]
  ],
  test: [
    ["apps/cli", "vitest", ["run"]],
    ["packages/analytics-contract", "vitest", ["run", "--passWithNoTests"]],
    ["packages/camt-model", "vitest", ["run"]],
    ["packages/camt-profiles", "vitest", ["run"]],
    ["packages/camt-validation", "vitest", ["run"]],
    ["packages/camt-export", "vitest", ["run"]],
    ["packages/camt-transform", "vitest", ["run"]],
    ["packages/runtime-config", "vitest", ["run"]],
    ["packages/schema-registry", "vitest", ["run"]],
    ["packages/secure-ingestion", "vitest", ["run"]],
    ["packages/tool-registry", "vitest", ["run"]],
    ["apps/workspace", "vitest", ["run"]],
    ["apps/site", "vitest", ["run", "--passWithNoTests"]]
  ]
};

const selected = commands[task];
if (!selected) throw new Error(`Unknown workspace task: ${task}`);

for (const [directory, binary, args] of selected) {
  const command = binary === "node" ? process.execPath : resolve(root, "node_modules", ".bin", binary);
  const result = spawnSync(command, args, {
    cwd: resolve(root, directory),
    encoding: "utf8",
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" }
  });
  process.stdout.write(result.stdout ?? "");
  process.stderr.write(result.stderr ?? "");
  if (result.status !== 0) process.exit(result.status ?? 1);
}

console.log(`${task} completed across ${selected.length} workspaces`);
