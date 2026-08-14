# ADR-007: No automatic probable-duplicate deletion

Status: accepted — 2026-08-12

## Context

Legitimate payments can share dates, amounts, parties, or references. A false positive could remove real financial evidence.

## Decision

Duplicate functionality may group candidates and explain matching evidence, but it may not automatically delete or silently exclude probable duplicates. Any future explicit removal is user-reviewed, reversible, and reported.

## Consequences

The initial product is diagnostic rather than destructive. Duplicate scores cannot be treated as authenticity or accounting conclusions.

