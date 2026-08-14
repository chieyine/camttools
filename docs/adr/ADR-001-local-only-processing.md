# ADR-001: Local-only financial-file processing

Status: accepted — 2026-08-12

## Context

CAMT files contain highly sensitive financial and personal data. The product promise depends on file contents not reaching CAMT Tools servers.

## Decision

Parsing, validation, reconciliation, editing, anonymisation, and conversion run in the browser workspace. There is no statement-processing API, server file history, or payload telemetry. Static assets may load before processing; file contents, derived values, filenames, hashes, and outputs may not leave the workspace.

## Consequences

Large-file work must use browser workers, streaming, and honest limits. Features requiring cloud processing are outside launch scope. A no-network test is release-blocking.

