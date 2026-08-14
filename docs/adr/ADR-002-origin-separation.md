# ADR-002: Separate public and workspace origins

Status: accepted — 2026-08-12

## Context

The public site needs indexable content and may later use reviewed analytics or advertising. The private workspace must exclude those dependencies.

## Decision

Deploy `camttools.com` as the public Next.js site and `app.camttools.com` as an isolated Vite application. The public origin never receives file bodies or internal worker messages. Cross-origin communication, if used, is a minimal versioned allowlisted contract with origin and source validation.

## Consequences

Deployments, CSPs, analytics, caches, and noindex rules are independently testable. Shared code must not erase the security boundary.

