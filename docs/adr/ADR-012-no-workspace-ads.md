# ADR-012: No advertising or third-party analytics in the workspace

Status: accepted — 2026-08-12

## Context

Advertising, session replay, analytics, chat, and social scripts create network and DOM access risks around sensitive financial values.

## Decision

The workspace contains no ads, third-party analytics, session replay, heat maps, chat widgets, social widgets, or remote fonts. Future public-site monetisation cannot cross this origin boundary.

## Consequences

Workspace telemetry is limited to deliberately designed non-sensitive mechanisms, initially none. CSP and network-origin tests enforce the decision.

