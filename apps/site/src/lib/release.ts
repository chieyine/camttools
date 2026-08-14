export interface ReleaseMetadata {
  readonly version: string;
  readonly commit: string;
  readonly schemaRegistry: string;
  readonly channel: "development" | "alpha" | "beta" | "stable";
}

function channel(value: string | undefined): ReleaseMetadata["channel"] {
  return value === "alpha" || value === "beta" || value === "stable" ? value : "development";
}

export const releaseMetadata: ReleaseMetadata = Object.freeze({
  version: process.env.NEXT_PUBLIC_RELEASE_VERSION ?? process.env.RELEASE_VERSION ?? "development",
  commit: process.env.NEXT_PUBLIC_BUILD_COMMIT ?? process.env.BUILD_COMMIT ?? "local",
  schemaRegistry: process.env.NEXT_PUBLIC_SCHEMA_REGISTRY_VERSION ?? process.env.VITE_SCHEMA_REGISTRY_VERSION ?? "phase-1",
  channel: channel(process.env.NEXT_PUBLIC_RELEASE_CHANNEL ?? process.env.RELEASE_CHANNEL)
});
