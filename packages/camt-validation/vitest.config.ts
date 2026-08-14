import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";
export default defineConfig({ test: { root: fileURLToPath(new URL(".", import.meta.url)) }, resolve: { alias: {
  "@camttools/camt-model": fileURLToPath(new URL("../camt-model/src/index.ts", import.meta.url)),
  "@camttools/secure-ingestion": fileURLToPath(new URL("../secure-ingestion/src/index.ts", import.meta.url)),
  "@camttools/runtime-config": fileURLToPath(new URL("../runtime-config/src/index.ts", import.meta.url)),
  "@camttools/schema-registry": fileURLToPath(new URL("../schema-registry/src/index.ts", import.meta.url))
} } });
