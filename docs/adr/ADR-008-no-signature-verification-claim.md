# ADR-008: No XML signature-verification claim at launch

Status: accepted — 2026-08-12

## Context

Real signature verification requires canonicalisation, trust stores, certificate and revocation policy, and envelope-specific rules. Formatting or editing can invalidate a signature.

## Decision

At launch, detect signatures and show metadata only. Preserve original bytes, warn before modification, never fetch certificates or revocation data, never generate signatures, and never describe an edited document as still validly signed.

## Consequences

Cryptographic verification requires a future threat model and ADR. Signed fixtures must test that disclosure and modified-output behaviour cannot imply validity.

