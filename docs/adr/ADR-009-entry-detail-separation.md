# ADR-009: Separate entry and transaction-detail counting

Status: accepted — 2026-08-12

## Context

One booked `Ntry` can contain zero, one, or many `TxDtls`. Adding parent and child amounts together creates double counting.

## Decision

Model, query, UI, reconciliation, and export APIs keep Entry and Transaction Detail levels distinct. Every table, total, and export states its row level and retains parent identifiers. Entry-level summaries are compared to entries unless an explicit profile says otherwise.

## Consequences

There is no generic “transactions total” without a declared accounting level. Multi-detail and no-detail fixtures are mandatory.

