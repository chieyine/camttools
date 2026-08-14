# ADR-005: Preservation tree plus canonical financial model

Status: accepted — 2026-08-12

## Context

A convenient business model cannot represent every unknown, signed, wrapped, or supplementary XML construct without loss.

## Decision

Retain both a namespace-aware preservation tree tied to source locations and a canonical CAMT financial model. Normalisation never destroys the preservation representation. Unknown or unmapped content is preserved or explicitly included in a loss report.

## Consequences

Memory use is managed with workers and local handles rather than copying the complete model into UI state. Serialisation can distinguish preserve, normalise, repair, generate, and version-conversion modes.

