import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@camttools/runtime-config": fileURLToPath(new URL("../runtime-config/src/index.ts", import.meta.url)),
      "@camttools/schema-registry": fileURLToPath(new URL("../schema-registry/src/index.ts", import.meta.url))
    }
  }
});
