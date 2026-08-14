# ADR-011: Static or server-rendered public pages

Status: accepted — 2026-08-12

## Context

Public pages must be useful and indexable before client-side workspace code loads.

## Decision

Render public tool explanations, formats, versions, guides, trust pages, and navigation statically or on the server with Next.js. Workspace capability code is isolated and loaded only when the user enters the private workflow.

## Consequences

Every indexable tool page needs unique reviewed content and a real released capability. Preview deployments and the workspace remain noindex.

