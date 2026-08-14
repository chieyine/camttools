# README file-by-file implementation audit

Reviewed: 2026-08-14

This is the file-level evidence map for the master README. “Implemented” means the repository contains the behavior and a check or fixture where practical. “Bounded” means the safe subset is implemented and the README’s broader behavior is intentionally gated. “External” means completion requires credentials, deployment state, or reviewed standards assets that are not present in the repository.

## Root and project configuration

| File | README coverage | Status |
| --- | --- | --- |
| `package.json` | Monorepo scripts, checks, benchmark, package manager | Implemented; `check` runs lint, typecheck, tests, build, boundaries, schemas, privacy, and launch gates |
| `pnpm-workspace.yaml` | Workspace topology | Implemented |
| `pnpm-lock.yaml` | Reproducible dependency installation | Implemented; lockfile is used by CI/release workflow |
| `tsconfig.base.json` | Strict TypeScript policy | Implemented |
| `turbo.json` | Optional task orchestration | Implemented |
| `.env.example` | Release, origin, and workspace configuration contract | Implemented |
| `CHANGELOG.md` | Material release history | Implemented; local redaction/repair and launch hardening recorded |
| `SECURITY.md` | Security reporting boundary | Implemented; synthetic reproductions only |
| `.github/workflows/ci.yml` | Pull-request/push verification | Implemented; frozen install and full check suite |
| `.github/workflows/release.yml` | Tagged release packaging and immutable artifacts | Implemented; schema identity remains phase-1 until schema assets are pinned |

## Public site

| File | README coverage | Status |
| --- | --- | --- |
| `apps/site/src/app/page.tsx` | Homepage, positioning, capability boundary, workspace callout | Implemented; closed XSD/generation/migration layers are disclosed |
| `apps/site/src/app/tools/page.tsx` | Tool directory and category navigation | Implemented; 27 task pages are indexable |
| `apps/site/src/app/[tool]/page.tsx` | Canonical tool/trust routes | Implemented with static params, metadata, and 404 handling |
| `apps/site/src/app/formats/[slug]/page.tsx` | Format references and dated structured data | Implemented |
| `apps/site/src/app/guides/page.tsx` | Guide library | Implemented; 11 guides |
| `apps/site/src/app/guides/[slug]/page.tsx` | Guide detail pages and tool linking | Implemented |
| `apps/site/src/app/samples/page.tsx` | Synthetic fixture library and support warning | Implemented |
| `apps/site/src/app/versions/page.tsx` | Exact V08/V14 version matrix | Implemented |
| `apps/site/src/app/security/page.tsx` | Security claims and reporting | Implemented |
| `apps/site/src/app/healthz/route.ts` | No-store health metadata | Implemented |
| `apps/site/src/app/robots.ts` | Robots and health exclusion | Implemented |
| `apps/site/src/app/sitemap.ts` | Canonical sitemap | Implemented from `indexablePaths` |
| `apps/site/src/app/layout.tsx` | Metadata, preview noindex, navigation, footer trust copy | Implemented |
| `apps/site/src/app/manifest.ts`, `icon.svg`, and `opengraph-image.tsx` | Install identity, icon, and share-card metadata | Implemented |
| `apps/site/src/app/error.tsx` and `global-error.tsx` | Recoverable route and root failure states | Implemented |
| `apps/site/src/app/not-found.tsx` | Custom 404 | Implemented |
| `apps/site/next.config.ts` | Security headers and canonical redirects | Implemented for documented redirect variants |
| `apps/site/src/lib/content.ts` | Tool, guide, format, trust, changelog, and route registry | Implemented; closed capabilities are not indexed |
| `apps/site/src/lib/release.ts` | Public release identity | Implemented |
| `apps/site/src/components/*.tsx` | Breadcrumbs, JSON-LD, tool template, workspace callouts, trust layout | Implemented |
| `apps/site/src/app/styles.css` | Public visual system and responsive layout | Implemented |
| `apps/site/tests/content.test.ts` | Content completeness, route uniqueness, closed-gate exclusion | Implemented |

## Workspace application

| File | README coverage | Status |
| --- | --- | --- |
| `apps/workspace/src/App.tsx` | Local workflow, file input, drag/drop, paste XML, samples, purge, cancel, accessible keyboard tabs, downloads, and recoverable worker errors | Implemented; `.xml`, `.camt`, and pasted XML are supported |
| `apps/workspace/src/ingestion.worker.ts` | Worker-held bytes/model/search, validation, reconciliation, exports, comparison, formatting, and transformations | Implemented; all processing stays in the worker |
| `apps/workspace/src/viewer-contract.ts` | Typed worker protocol and detection summary | Implemented |
| `apps/workspace/src/components/WorkspaceTabPanel.tsx` | Readable typed tab routing and tabpanel semantics | Implemented |
| `apps/workspace/src/components/DeveloperToolsView.tsx` | Second-file comparison, on-screen diffs, JSON report, and pretty/compact XML downloads | Implemented |
| `apps/workspace/src/components/SummaryView.tsx` | Counts, detection, version/catalogue status, XSD/signature disclosure, balances | Implemented |
| `apps/workspace/src/components/EntriesView.tsx` | Entry/detail separation, local filters, exact amount/date/direction/reversal filtering | Implemented; rendered rows are bounded rather than virtualized |
| `apps/workspace/src/components/MessageTreeView.tsx` | Source-aware message/account/entry/detail hierarchy | Implemented with bounded large branches |
| `apps/workspace/src/components/IndexesView.tsx` | Reference, party, identifier, code, remittance, charges/interest/FX, and metadata extraction | Implemented with local filter, source paths, and safe CSV |
| `apps/workspace/src/components/DuplicatesView.tsx` | Evidence-based duplicate review without deletion | Implemented |
| `apps/workspace/src/components/ProfilesView.tsx` and `profile-store.ts` | Opt-in local profile packs and mapping templates | Implemented with IndexedDB, validated JSON, import/export, and clear-all |
| `apps/workspace/src/components/ValidationView.tsx` | Independent validation layers and semantic repair suggestions | Implemented; XSD unavailable is explicit |
| `apps/workspace/src/components/ReconciliationView.tsx` | Explicit balance selection and exact equation | Implemented |
| `apps/workspace/src/components/ExportsView.tsx` | CSV/XLSX/JSON/ZIP profiles and family-aware MT940 export/loss report | Implemented |
| `apps/workspace/src/components/PrivacyView.tsx` | Anonymisation/redaction class selection and preview | Implemented |
| `apps/workspace/src/components/RepairView.tsx` | Lexical-safe repair preview/download | Implemented; semantic repair remains gated |
| `apps/workspace/src/components/SourceDialog.tsx` | Safe raw/source XML view | Implemented as text-only dialog |
| `apps/workspace/src/components/*.css` and `styles.css` | Local visual, responsive, focus, privacy, export, and filter styling | Implemented |
| `apps/workspace/src/samples.ts` | Synthetic V08/V14 samples with an exportable camt.053 tour | Implemented |
| `apps/workspace/src/release.ts` | Workspace release identity | Implemented |
| `apps/workspace/public/_headers` | CSP, noindex, frame, permissions, and referrer policy | Implemented |
| `apps/workspace/public/robots.txt` | Workspace exclusion from crawlers | Implemented |
| `apps/workspace/tests/foundation.test.ts` | Workspace feature-boundary assertions | Implemented |

## Core packages

| File or directory | README coverage | Status |
| --- | --- | --- |
| `packages/secure-ingestion/src/encoding.ts` | UTF-8/UTF-16 decoding and declaration checks | Implemented |
| `packages/secure-ingestion/src/xml-scanner.ts` | XML safety, DTD/ENTITY/XInclude, limits, namespace checks | Implemented |
| `packages/secure-ingestion/src/identify.ts` | Exact namespace/root/AppHdr identification | Implemented |
| `packages/secure-ingestion/src/diagnostics.ts` and `types.ts` | Stable privacy-safe diagnostic contract | Implemented |
| `packages/secure-ingestion/tests/ingestion.test.ts` | Adversarial XML and limit fixtures | Implemented |
| `packages/schema-registry/src/index.ts` | Six exact V08/V14 launch records and catalogue dates | Implemented for identification; XSD assets are absent |
| `packages/schema-registry/tests/registry.test.ts` | Registry invariants | Implemented |
| `packages/camt-model/src/decimal.ts` | BigInt/scale exact money | Implemented |
| `packages/camt-model/src/preservation.ts` | Preserving XML tree, raw bytes, source paths | Implemented |
| `packages/camt-model/src/mapper.ts` | CAMT 052/053/054 canonical model | Implemented for the registered scope |
| `packages/camt-profiles` | Versioned mapping/profile format and validation | Implemented; generic accounting profile makes no target claim |
| `packages/camt-model/tests/*.test.ts` | Model, arithmetic, and large-file benchmark | Implemented |
| `packages/camt-validation/src/engine.ts` | Layered semantic/duplicate/reconciliation diagnostics | Implemented; XSD/profile/compatibility layers report unavailable/not assessed |
| `packages/camt-validation/src/reconcile.ts` | Explicit exact reconciliation | Implemented |
| `packages/camt-validation/tests/validation.test.ts` | Validation and reconciliation cases | Implemented |
| `packages/camt-export/src/*.ts` | CSV, XLSX, JSON, normalized ZIP, and conservative camt.053-to-MT940 exports with loss reporting | Implemented; MT940 required fields fail closed |
| `packages/camt-export/tests/export.test.ts` | Export safety and deterministic ZIP checks | Implemented |
| `packages/camt-transform/src/anonymise.ts` | Deterministic pseudonymisation and literal redaction | Implemented; transformed output is XSD-unavailable |
| `packages/camt-transform/src/repair.ts` | Lexical-safe repair | Implemented for line endings/final newline only |
| `packages/camt-transform/src/preflight.ts` | MT940 input mapping analysis and CAMT generation kill-switch | Implemented; MT940-to-CAMT output remains disabled |
| `packages/camt-transform/src/compare.ts` | Message/container/balance/entry/reference comparison | Implemented with explicit keys, duplicate ordering, lexical amounts, and source paths |
| `packages/camt-transform/src/format.ts` | Safe pretty/compact XML formatting | Implemented; mixed content and CDATA are refused and output is securely reopened |
| `packages/camt-transform/tests/transform.test.ts` | Privacy, repair, comparison, formatting, MT940 analysis, generation gate | Implemented |
| `packages/tool-registry/src/index.ts` | Tool/capability catalogue | Implemented for browser and explicitly labelled CLI task pages plus disabled MT940-to-CAMT entry |
| `packages/tool-registry/tests/registry.test.ts` | Registry uniqueness/indexability | Implemented |
| `packages/runtime-config/src/index.ts` | Limits and feature flags | Implemented; comparison, formatting, batch, and camt.053-to-MT940 export are enabled while XSD/CAMT generation/MT940-to-CAMT remain false |
| `packages/runtime-config/tests/config.test.ts` | Feature-boundary checks | Implemented |
| `packages/analytics-contract/src/index.ts` | Privacy-safe future event contract | Implemented as a contract only; workspace emits no analytics |
| `apps/cli` | Local CLI/CI inspection, layered validation, comparison, formatting, read-only conversion, and recursive folder batches | Implemented with machine-readable output, per-file isolation, reports, collision-safe paths, manifests, and exit codes |

## Fixtures, schemas, scripts, and evidence

| File or directory | README coverage | Status |
| --- | --- | --- |
| `fixtures/valid/*` | Synthetic CAMT 052/053/054 fixtures | Implemented |
| `fixtures/invalid/*` | Invalid AppHdr/identity fixture | Implemented |
| `fixtures/adversarial/*` | XXE, XInclude, and namespace-spoof fixtures | Implemented |
| `fixtures/manifest.json` | Machine-readable synthetic fixture catalogue, expectations, coverage, and XSD disclosure | Implemented |
| `schemas/SOURCES.md` | Schema provenance workflow | Implemented as a workflow; no reviewed XSD package is pinned |
| `schemas/checksums.json` | Immutable schema ledger | Implemented as an empty fail-closed ledger |
| `scripts/check-boundaries.mjs` | Monorepo boundary gate | Implemented |
| `scripts/check-accessibility.mjs` | Static accessibility source gate | Implemented; browser axe/screen-reader evidence still external |
| `scripts/check-launch.mjs` | Release metadata/health/security gate | Implemented |
| `scripts/check-public-content.mjs` | Link/canonical content gate | Implemented |
| `scripts/check-release-policy.mjs` | No-network/security header source gate | Implemented |
| `scripts/verify-workspace-boundary.mjs` | Privacy/no-upload source gate | Implemented |
| `scripts/validate-schema-checksums.mjs` | Schema provenance validation | Implemented; zero pinned schemas by design |
| `scripts/run-workspaces.mjs` | Full workspace verification orchestration | Implemented |
| `scripts/check-readme-capabilities.mjs` | Exact P0–P3 and future-scope catalogue traceability | Implemented; fails on missing or stale ledger records |
| `scripts/browser-smoke.mjs` | Production Chrome journey for public render/mobile layout and workspace compare/format/MT940/privacy/download flows | Implemented; execution requires permission to bind loopback ports and launch Chrome |

## Documentation and decision records

All files under `docs/adr/`, `docs/engineering/`, `docs/product/`, `docs/security/`, and `docs/standards/` are the implementation evidence and safety-boundary record. In particular:

- `docs/engineering/readme-implementation-coverage.md` is the high-level README matrix.
- `docs/engineering/phase-9-qa-compatibility.md` and `phase-10-launch.md` record automated release evidence and deployment handoff.
- `docs/engineering/phase-7-transformation-privacy.md` records anonymisation, redaction, repair, and generation gates.
- `docs/adr/ADR-004-local-xsd-validation.md`, `ADR-014-generated-camt-disclosure.md`, and `ADR-015-schema-provenance.md` explain why unavailable schema/generation layers fail closed.
- `docs/engineering/readme-file-audit.md` (this file) is the file-by-file traceability index.

## Requirements that cannot be truthfully completed from repository files alone

These remain explicitly bounded or external rather than silently marked complete:

1. Exact local XSD validation requires reviewed official XSD packages, import graphs, checksums, and valid/invalid schema fixtures.
2. CSV/Excel/MT940-generated CAMT requires target serializers, profile assumptions, generated-document XSD validation, and migration fixtures. The reverse camt.053-to-MT940 path is implemented as a deliberately lossy, fail-closed export.
3. Semantic repair beyond lexical cleanup requires exact schema/profile evidence and reversible path-based mutation rules.
4. The repository includes a no-dependency Chrome CDP smoke harness for render, mobile overflow, accessibility-tree tabs, comparison, formatting, MT940 downloads, runtime errors, and unexpected workspace requests. Executing it, plus axe, screen-reader, offline runtime, rollback, and live deployment checks, requires a browser/preview/deployment environment with local-port permission.
5. DNS, registrar, DNSSEC, mailbox, Search Console, Bing, IndexNow, monitoring, backups, and launch ownership require external accounts and operator action.
6. Desktop signing/update identities, enterprise support commitments, monetisation, stable traffic, AdSense/CMP, vendor disclosures, and genuine post-launch metrics are external product state, not source-code features.

The repository now implements every safe repository-scoped requirement identified in the README audit and labels the remaining gates with concrete evidence requirements.
