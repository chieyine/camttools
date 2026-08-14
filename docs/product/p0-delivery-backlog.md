# P0 delivery backlog

Status: accepted  
Owner: Product Owner  
Technical owners: Core Engine, Workspace, Public Site, Security, Standards, and Quality owners

## Dependency order

`Foundation → secure ingestion/registry → preserving model → viewer → validation/reconciliation → read-only exports → generation/migration/privacy → public acquisition → hardening/launch`

Generation and migration may not bypass the read-only viewing and validation milestones.

## Epic P0-01 — Foundation and isolation

Outcome: reproducible monorepo builds and separate public/workspace deployments.

Acceptance criteria:

- `pnpm` workspace and Turborepo are configured with exact dependency versions.
- Public Next.js and private Vite applications build independently.
- Strict TypeScript and baseline lint, unit, build, and licence checks run in CI.
- Workspace is noindex and contains no ads, analytics, session replay, remote fonts, or processing API.
- CSP and a network test permit only reviewed static application assets.
- Release metadata and feature flags can disable an unsafe capability.

## Epic P0-02 — Secure ingestion and exact identification

Outcome: hostile or unsupported XML fails safely before financial interpretation.

Acceptance criteria:

- Byte, depth, attribute, text, node, and time limits are configurable and tested.
- BOM/declaration encoding is diagnosed and original bytes are retained.
- DTD, ENTITY, XInclude, and external-resource constructs are rejected.
- Namespace URI, business root, wrapper, and `AppHdr` are detected without filename inference.
- V14 and V08 registry records include provenance and checksums.
- Unknown versions never fall back to a nearby adapter or XSD.
- Every failure uses a stable, privacy-safe diagnostic code.

## Epic P0-03 — Preserving CAMT model

Outcome: `.052`, `.053`, and `.054` are represented without silent hierarchy or precision loss.

Acceptance criteria:

- A namespace-aware preservation tree and canonical financial model coexist.
- Accounts, balances, entries, details, references, parties, agents, remittance, codes, and supplementary data retain source paths.
- Money uses `BigInt` plus scale and preserves lexical text.
- `CRDT`/`DBIT`, reversals, currencies, date/date-time choices, and offsets pass golden tests.
- Parent entries and child transaction details cannot be summed together accidentally.
- Unknown nodes are preserved or included in an explicit loss report.

## Epic P0-04 — Workspace viewer and explorer

Outcome: users can understand all launch families without reading raw XML.

Acceptance criteria:

- File picker, drag alternative, and synthetic samples work without an account.
- Detection summary shows exact family, namespace, version, support, wrapper, and header consistency.
- Overview, account, balance, entry, transaction-detail, reference/party, diagnostics, and raw XML views work.
- Row level is explicit in all tables and totals.
- Search/filter and source navigation operate on worker-held indexes.
- Original download, reset, cancellation, and purge controls work.
- Keyboard, screen-reader, zoom, reflow, and mobile core flows pass.

## Epic P0-05 — Validation, reconciliation, and repair

Outcome: users receive separate, evidence-backed results rather than one “valid” badge.

Acceptance criteria:

- XML, identification, exact XSD, semantic, reconciliation, profile, and compatibility layers are independent.
- Exact local XSD validation works for every advertised namespace with zero remote resolution.
- Diagnostics include stable code, layer, severity, location/path, context, evidence, and safe-fix status.
- Reconciliation requires a currency and explicit opening/closing balance selection.
- Pending `.052` entries are excluded from booked reconciliation by default.
- Duplicate analysis is evidence-only and never deletes automatically.
- Repair is previewed, reversible, signature-aware, and emits a change report.

## Epic P0-06 — Read-only exports

Outcome: `.053` can be exported without losing amount precision or obscuring hierarchy.

Acceptance criteria:

- Entry CSV, transaction CSV, bounded wide CSV, normalised ZIP, multi-sheet XLSX, and two documented JSON profiles work.
- Identifiers remain text, dates remain ISO/lexical as appropriate, and exact amount strings are preserved.
- Safe spreadsheet mode neutralises formula-sensitive content.
- Every export states row level, source/target, preserved/transformed/omitted fields, assumptions, and signature effect.
- Downloads are deterministic and reopen/reparse in regression tests where applicable.

## Epic P0-07 — Generation, migration, and privacy

Outcome: higher-risk transformations are explicit, validated, reversible where possible, and disableable.

Acceptance criteria:

- CSV/XLSX mapping requires explicit user choices and never invents bank authentication, official references, balances, codes, or signatures.
- Generated `camt.053.001.14` passes its exact XSD, reopens in the workspace, and is labelled user-generated.
- MT940 mappings record direct, profile, user-supplied, proprietary, omitted, and unrepresentable fields.
- Every transformation emits a deterministic change/loss/provenance report.
- At least one launch privacy tool—anonymiser or redactor—passes repeat-consistency and source-value leak tests.
- Each capability can be disabled independently without disabling safe viewing.

## Epic P0-08 — Public site and trust content

Outcome: only real, useful capabilities receive indexable pages.

Acceptance criteria:

- Homepage, tool directory, format pages, version matrix, samples, and 10–15 reviewed guides are static/server rendered.
- Privacy, security, terms, editorial, compatibility, browser-support, contact, and changelog pages are live.
- Canonicals, redirects, robots, sitemaps, structured data, previews, and workspace noindex rules pass automated checks.
- Every tool page states inputs, outputs, versions, hierarchy level, amount/sign behaviour, limits, privacy, and loss behaviour.
- No placeholder, duplicate-intent, or unsupported compatibility page is indexable.

## Epic P0-09 — Release hardening

Outcome: launch gates are demonstrated, not self-declared.

Acceptance criteria:

- Unit, property, golden, schema, E2E, adversarial, accessibility, and performance suites pass.
- Zero known critical/high security issue and zero known silent financial-correctness defect remain.
- Workspace produces zero unexpected network request with fixtures loaded.
- Rollback and single-capability disable drills pass.
- Incident, schema-update, correctness-stop, support-safety, and access-review procedures have owners.
- Browser/file limits are benchmarked and accurately published.

## Explicit P0 exclusions

- Accounts, cloud statement history, processing API, bank connectivity, and credentials.
- Payment initiation or statement authenticity/signature creation.
- Every historical CAMT version or every CAMT family.
- Automatic version conversion.
- Automatic duplicate deletion.
- Ads or third-party analytics inside the workspace.
- Bank/ERP compatibility claims without dated evidence.
- Desktop, CLI, batch-folder, and paid profile-pack products.

