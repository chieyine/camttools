# ADR-003: Exact namespace and version registry

Status: accepted — 2026-08-12

## Context

CAMT message definitions are versioned and older namespaces remain in use. Nearest-version fallback can create false validation and data loss.

## Decision

Identify a message from its namespace URI, business root, and optional `AppHdr` consistency. Every operation consults a registry record that explicitly grants support. Unknown or unsupported versions are identified literally and fail closed; filenames and XML prefixes are not authoritative.

## Consequences

Adapters, schemas, serializers, fixtures, and claims are version-specific. Initial support is defined in [the version decision](../standards/initial-version-support.md).

