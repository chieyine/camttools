# Phase 5: layered validation and reconciliation

Status: implemented on 2026-08-12 for semantic analysis, evidence-only duplicate detection, explicit exact-decimal reconciliation, and repair previews. Exact XSD validation remains unavailable until reviewed official schemas are pinned.

## Delivered

- Independent result layers for XML, identification, XSD, semantic rules, reconciliation readiness, duplicates, selected profiles, and importer compatibility.
- Stable findings with code, layer, severity, message, source path/range, container/entry/detail context, evidence, and safe-fix metadata.
- Semantic rules for missing account context, unsupported credit/debit indicators, date order, account/amount currency context, and entry/detail consistency observations.
- Exact-reference duplicate evidence across entries. Placeholder references are ignored, and the engine never deletes or mutates a record.
- Opening and closing balance candidate diagnostics without silently choosing among multiple candidates.
- Reconciliation that requires an explicit container, currency, opening balance, closing balance, and included status set.
- Exact `BigInt`/scale equation: signed opening balance plus signed included entry amounts equals signed closing balance.
- Separate credit, debit, net, difference, included-entry, and excluded-entry results.
- Pending `.052` entries remain excluded by default whenever `BOOK` is available; users must opt into another status explicitly.
- Repair previews linked to source diagnostics. No edit is applied, every preview is marked reversible, and signature invalidation risk is stated.
- Validation and reconciliation workspace tabs backed by worker-held financial state.

## Claims boundary

XML safety and exact namespace identification can pass while XSD remains unavailable. The UI reports `XSD001_SCHEMA_UNAVAILABLE` and does not substitute semantic checks for schema validity. No bank/application profile or importer compatibility is claimed without a selected, current evidence record.

Entry-detail variance is an observation rather than an automatic schema or accounting error because charges, aggregation, FX, and amount-type choices can legitimately differ. Reconciliation uses entry-level amounts only and never double-counts child details.

## Tests

- Layer independence and unavailable-XSD status.
- Semantic path/context/evidence/fix metadata.
- Parent/detail consistency observation.
- Exact-reference duplicate grouping without deletion.
- Exact reconciliation with credit, debit, net, and pending exclusion.
- Invalid same-currency balance selection.
- Full lint, type, unit, production build, schema-ledger, monorepo-boundary, and workspace-privacy checks.

## Deferred

- Actual XSD execution awaits immutable official schema acquisition and the local-only WASM gate.
- Profile and importer rules await versioned evidence records.
- Transaction-summary comparison and probable duplicate scoring require additional canonical fields.
- Semantic repair, undo, and revalidation remain later mutation work. The workspace now exposes a separate lexical-safe repair flow for line endings and a final newline; it reports signature impact and does not claim XSD validity.
