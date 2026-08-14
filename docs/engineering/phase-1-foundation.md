# Phase 1 foundation

Status: implemented  
Implemented: 2026-08-12

## Delivered

- pnpm workspace and Turborepo task graph.
- Strict shared TypeScript policy.
- Public Next.js App Router application.
- Separate Vite/React private workspace.
- Workspace noindex metadata, restrictive CSP, permissions policy, and robots exclusion.
- Shared tool registry, target schema registry, runtime configuration, and public-only analytics contract.
- Capability flags defaulting all file processing to disabled.
- Automated application/package dependency and workspace privacy checks.
- Baseline unit tests, type checking, builds, and immutable dependency versions.

## Deliberate limitations

- No file is read or processed in this phase.
- No ISO schema is bundled before the controlled schema acquisition workflow.
- No analytics provider is installed.
- The `_headers` file documents static-host headers; deployment configuration must reproduce and verify them on the chosen host.
- The CSP permits local WebAssembly execution in preparation for parser/XSD workers, but permits no remote script or connection origin.

## Verification command

```text
pnpm check
```

This runs baseline source checks, strict type checks, unit tests, both application builds, monorepo boundary checks, and workspace source/bundle privacy checks. Turborepo remains the declared development/build graph; the verification wrapper invokes pinned local binaries directly so offline verification does not trigger package-manager version acquisition.
