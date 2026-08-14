export const releaseMetadata = Object.freeze({
  version: import.meta.env.VITE_RELEASE_VERSION ?? "development",
  commit: import.meta.env.VITE_BUILD_COMMIT ?? "local",
  schemaRegistry: import.meta.env.VITE_SCHEMA_REGISTRY_VERSION ?? "phase-1",
  channel: import.meta.env.VITE_RELEASE_CHANNEL ?? "development"
});
