# ADR-015: Immutable schema provenance and checksums

Status: accepted — 2026-08-12

## Context

Incorrect, silently replaced, remotely resolved, or insufficiently licensed schemas undermine exact-version validation.

## Decision

Every schema package records its exact namespace, official source, retrieval date, local entry point and dependencies, SHA-256 checksums, catalogue state, licence/provenance note, support level, and fixture IDs. A schema file is immutable under a released version record.

## Consequences

Schema updates use a controlled workflow and produce a new registry revision and changelog entry. CI verifies checksums and proves that the entire import graph resolves locally with no network access.

