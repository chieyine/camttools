# ADR-006: Exact decimal arithmetic

Status: accepted — 2026-08-12

## Context

Binary floating-point arithmetic can silently change balances and totals.

## Decision

Represent decimal values as an unscaled `BigInt`, scale, and retained lexical text. Align scales explicitly, partition arithmetic by currency, and require an explicit rounding policy for multiplication or division. `CRDT` and `DBIT` determine canonical posting sign; `RvslInd` does not invert the amount again.

## Consequences

JavaScript `Number` is prohibited for financial arithmetic. Display formatting remains separate from stored precision, and exact/property tests are release-blocking.

