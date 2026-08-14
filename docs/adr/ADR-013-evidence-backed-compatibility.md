# ADR-013: Compatibility claims require dated evidence

Status: accepted — 2026-08-12

## Context

XSD validity does not prove acceptance by a bank, ERP, market profile, or importer version.

## Decision

Compatibility claims require a versioned evidence record containing the target product/profile and version, test date, official sources, fixtures, results, limitations, reviewer, and retest date. Base-schema, profile, and importer results remain separate.

## Consequences

The product may say “validated against XSD” or “tested with Product X version Y on date Z,” but never “works with all banks,” “ISO approved,” or equivalent unsupported claims.

