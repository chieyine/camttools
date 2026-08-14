# Phase 6: read-only exports

Status: implemented on 2026-08-12 for CSV, XLSX, JSON, and normalized ZIP exports.

## Delivered

- Entry CSV with one explicit Entry-level row per booked/source entry.
- Transaction CSV with one explicit transaction-detail row and its parent Entry/account/container context.
- Bounded wide CSV with configurable detail cardinality and a deterministic `MAP003_CARDINALITY_LOSS` item when rows exceed it.
- A normalized ZIP of linked containers, balances, entries, transactions, references, parties/agents/remittance, metadata, and preservation JSON.
- Canonical JSON containing the financial model, exact message/version metadata, layered validation report, and export report.
- Preservation JSON containing the canonical model plus namespace-aware raw preservation tree, original XML, unknown nodes, and original byte count.
- A deterministic 10-sheet XLSX workbook: Overview, Accounts, Balances, Entries, Transactions, References, Parties, Agents, Remittance, and Metadata.
- Every export includes row level, hierarchy treatment, formula policy, exact-amount policy, assumptions, loss items, signature effect, and non-claiming XSD status.
- Spreadsheet-safe text handling neutralises `=`, `+`, `-`, and `@` formula prefixes after leading whitespace/control characters.
- Identifiers, dates, and exact amount lexical values remain text; no JavaScript floating-point conversion is used.
- Original source bytes remain unchanged and downloadable separately.

## Hierarchy and loss rules

Entry and transaction-detail rows are never mixed. The CSV profiles flatten hierarchy only with explicit parent relationship columns. Normalized ZIP and XLSX use linked tables/sheets. Unknown XML is either retained in preservation output or reported as omitted from flattened profiles.

The XLSX workbook stores uploaded values as literal inline strings and contains no source-derived formulas or macros. Header rows are styled, panes are frozen, filters are enabled, gridlines are hidden, and column widths are content-aware but bounded.

## Verification

- Deterministic byte equality for CSV and ZIP outputs.
- Exact lexical and signed amount retention.
- Spreadsheet formula neutralisation.
- Bounded-wide cardinality-loss reporting.
- BigInt-safe canonical and preservation JSON.
- Independent XLSX import verified all 10 sheets and representative Entry values.
- Independent workbook scan found no formula errors.
- Independent visual render checked all sheets; the Overview sheet received a content-width correction after the first pass.
- Full lint, type, unit, production build, schema-ledger, monorepo-boundary, and workspace-privacy checks.

## Claims boundary

These are CAMT Tools export profiles, not an ISO-defined JSON, CSV, or Excel standard. Export success does not prove XSD validity or compatibility with a bank, ERP, or importer.
