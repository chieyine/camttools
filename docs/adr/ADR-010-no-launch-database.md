# ADR-010: No accounts or server database at launch

Status: accepted — 2026-08-12

## Context

Launch workflows do not require accounts or cloud statement storage, and adding them would enlarge the privacy and operational surface.

## Decision

Use repository content and static registries. Optional profiles or recovery use opt-in local IndexedDB only, with visible purge controls. There are no user accounts, server statement database, cloud history, or processing API at launch.

## Consequences

Saved-team workflows, sync, and hosted APIs are deferred. Public support infrastructure must not accept real statement attachments.

