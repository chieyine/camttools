# README implementation coverage

Reviewed: 2026-08-14

The repository README is a product blueprint. It contains launch requirements, explicit non-goals, future roadmap phases, operational procedures, and research/content plans. This matrix prevents those categories from being conflated.

## Current implementation

| README area | Status | Evidence |
| --- | --- | --- |
| Monorepo, strict TypeScript, separate Next/Vite origins | Implemented | `package.json`, `apps/site`, `apps/workspace`, `.github/workflows/ci.yml` |
| Secure local XML ingestion and exact V08/V14 identification | Implemented with bounded scope | `packages/secure-ingestion`, `packages/schema-registry`, adversarial fixtures/tests |
| Preserving model, lexical values, BigInt/scale money, source paths | Implemented | `packages/camt-model` and model tests |
| Viewer, summaries, entries/details, raw XML, search, reset/purge, cancellation | Implemented in current UI scope | `apps/workspace/src/App.tsx` and workspace components |
| Paste XML, `.camt` input, supported-family guidance, and detection evidence | Implemented | `apps/workspace/src/App.tsx`, `viewer-contract.ts`, `SummaryView.tsx` |
| Entry filtering by text/account/currency/status/direction/date/amount/reversal/detail count | Implemented as local bounded filters | `apps/workspace/src/components/EntriesView.tsx` |
| Layered semantic validation and exact reconciliation | Implemented; XSD layer unavailable | `packages/camt-validation`; `featureFlags.xsdValidation` remains false |
| CSV/XLSX/JSON/normalized ZIP and camt.053 → MT940 read-only exports | Implemented | `packages/camt-export`, workspace export UI, and export tests; MT940 fails closed on missing required fields, wraps physical records, and includes a loss report |
| CAMT comparison and conservative XML formatting | Implemented | `packages/camt-transform/src/compare.ts`, `format.ts`, workspace Compare & format tab, CLI commands, and transform tests |
| Deterministic anonymisation with preview/report/reopen | Implemented with documented residual coverage | `packages/camt-transform`, `PrivacyView`, transform tests |
| Literal redaction with preview/report/reopen | Implemented as a deliberately explicit beta transformation; exact XSD validation remains unavailable | `packages/camt-transform`, `PrivacyView`, worker contract, transform tests |
| Lexical-safe repair with preview/report/reopen | Implemented for line endings and final newline only; financial and structural repair remain out of scope | `packages/camt-transform`, `RepairView`, worker contract, transform tests |
| Public site, version matrix, samples, references, guides, trust pages | Implemented for released capabilities | `apps/site/src/lib/content.ts`, static route build |
| Public task pages for family viewers/exports, transaction explorer, privacy, repair, and noindex search | Implemented for current workspace capabilities | `apps/site/src/lib/content.ts`, `apps/site/src/app/search/page.tsx`, `packages/tool-registry` |
| Reference, party, identifier, code, remittance, charges/interest/FX, metadata, and duplicate explorers | Implemented | canonical model fields, `IndexesView`, `DuplicatesView`, and public tool pages |
| Versioned accounting/mapping profile packs with opt-in local storage | Implemented without target compatibility claims | `packages/camt-profiles`, `ProfilesView`, IndexedDB store |
| CLI/CI inspection, validation, comparison, formatting, read-only conversion, and recursive batch folders | Implemented | `apps/cli` and CLI tests; batch is bounded to 1,000 discovered files with per-file isolation and a manifest |
| Launch hardening, release metadata, health endpoint, security.txt, tagged artifact workflow | Implemented | `apps/site/src/app/healthz`, `apps/site/public/.well-known/security.txt`, `.github/workflows/release.yml` |

## Launch-scope gaps still present

These are listed as launch capabilities or P0 acceptance criteria in the README/P0 backlog but are not implemented in the current repository:

| Gap | Current evidence | Required completion |
| --- | --- | --- |
| Exact local XSD validation | No bundled XSD package; `xsdValidation` is false; validator page reports unavailable | Acquire reviewed V08/V14 schemas, record provenance/checksums/import graph, add local WASM validator, valid/invalid fixtures, and zero-network tests |
| CSV/Excel → user-generated `camt.053` | No generation/serializer package or worker command | Add explicit mapping UI, exact-version serializer, generated-file disclosure, validation, loss/provenance report, and fixtures |
| MT940 → CAMT generation | Tag classification exists, but target CAMT generation remains closed because exact target XSD proof is unavailable | Add a separately profiled MT940 parser/mapping package, exact-version serializer, reviewed schemas, target validation, and migration fixtures |
| Safe repair beyond lexical cleanup | Only line-ending and final-newline repairs are intentionally enabled; semantic/financial repair is not safe to infer | Add separately reviewed, path-based repair actions only when exact schema/profile evidence exists; retain preview, report, and signature invalidation warning |
| Full launch tool catalogue | The public registry includes working browser and explicitly labelled CLI task pages; generation, XSD, and evidence-dependent tools remain closed | Keep closed capabilities out of the sitemap; add further pages only when they have distinct implemented behavior and evidence |
| Full workspace UX | Paste input, broad filters, bounded rows, message tree, indexes, diagnostic/reconciliation downloads, raw line/search view, keyboard tabs, compare/format, and browser MT940 export are implemented; a transformation undo/redo stack remains intentionally absent | Add undo/redo only with explicit byte-snapshot and memory-bound semantics; execute the checked-in browser harness where local ports and Chrome are permitted |
| Exact schema/profile evidence | `schemas/checksums.json` is a zero-entry ledger and no XSD files are bundled | Complete the controlled schema acquisition workflow and profile evidence records |
| Release proof | Automated source gates, all 13 workspace test suites, both production builds, and a Chrome CDP smoke harness are present; the managed sandbox denied local ports and timed out Chrome approval | Run `npm run test:browser` in CI/preview, then complete axe/screen-reader/offline runtime, rollback drills, and live deployment smoke tests |

## Explicitly not repository implementation targets yet

The README itself places these outside launch or after-evidence phases: bank connectivity, accounts, cloud statement storage, payment initiation, signature creation, every CAMT family/version, desktop packaging, `camt.060`, `camt.086`, enterprise support, monetisation, and productisation. CLI and batch-folder processing are now implemented; the external/product-dependent items must not be represented as completed features.

## External operator work

DNS/registrar controls, production hosting, mailbox/DKIM/DMARC, Search Console, Bing Webmaster Tools, IndexNow submission, monitoring providers, backups, access reviews, and launch-day rollback selection require credentials or account state outside this repository. The Phase 10 workflow prepares and verifies artifacts but does not claim those external actions occurred.

## Release decision

The current repository implements the safe local viewer, validation, reconciliation, read-only export, browser and CLI camt.053-to-MT940, browser and CLI comparison/formatting, batch, privacy, and lexical-repair surfaces. The README’s full launch gate remains closed until exact XSD, CAMT generation, semantic-repair, executed browser/deployment QA, and target-profile evidence gaps above are resolved.
