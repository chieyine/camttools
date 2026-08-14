# Phase 4: workspace viewer and explorer

Status: implemented on 2026-08-12 as a read-only, local-first viewer for the Phase 3 preservation and canonical models.

## Delivered

- File picker, drag-and-drop target, and built-in synthetic `.052`, `.053`, and `.054` samples.
- Exact message detection summary with filename, family, version, namespace, wrapper, AppHdr state, and consistency result.
- Overview cards for containers/accounts and balance-level tables.
- Entry explorer that keeps booked entry rows distinct from child transaction-detail rows.
- Detail views for amounts, references, related parties, agents, and remittance values.
- Diagnostics view with stable code, layer, severity, message, and source location.
- Raw XML and focused source-node dialogs.
- Search across accounts, balances, entries, references, parties, agents, and remittance.
- Original-file download plus purge/reset controls.
- Real cancellation: the active worker is terminated and replaced, so a cancelled parse cannot later publish stale state.
- Responsive layouts, keyboard-operable controls, visible focus, semantic tables, labelled navigation/search, live regions, and reduced-motion handling.

## Privacy and memory boundary

The complete `CamtDocument`, preservation tree, original bytes, raw XML, source-node map, and search index remain in the dedicated worker. The main React thread receives a bounded read-only summary and individual raw fragments only after an explicit request. Purge terminates the held document state; component teardown terminates the worker.

No upload, account, analytics, advertising, remote font, or processing API was added. XSD validation and all editing/generation capabilities remain disabled.

## Hierarchy rule

Every table or card identifies its row level. Entry amounts and transaction-detail amounts are presented separately and are never aggregated together. Signed entry and balance display derives from `CdtDbtInd`; reversal is displayed independently.

## Verification

- React review: components are module-level, worker initialization is effect-scoped with cleanup, derived view data is computed during render, heavy document state stays off the React tree, and no third-party client dependency was introduced.
- Workspace type checks and unit tests: passed.
- Vite and Next.js production builds: passed.
- Monorepo dependency, schema provenance, and workspace privacy boundaries: passed.

## Deferred

Very-large-file row virtualisation and full assistive-technology/browser matrix testing remain part of hardening. Phase 4 does not claim XSD, semantic, reconciliation, profile, or importer validity.
