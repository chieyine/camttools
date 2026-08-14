# ADR-004: Secure local XSD validation

Status: accepted — 2026-08-12

## Context

Well-formed XML is not necessarily valid CAMT. Remote validation would violate privacy and remote schema resolution would expand the attack surface.

## Decision

Validate exact XSD 1.0 schemas locally in a worker using libxml2 compiled to WebAssembly behind a first-party interface. Schemas and their import graph are immutable local assets. All external resource loaders, DTDs, entities, XInclude, and instance `schemaLocation` fetching are disabled.

## Consequences

The candidate wrapper must pass the proof gate in [dependency decisions](../engineering/dependency-decisions.md). Failure requires a different local engine, not a server fallback.

