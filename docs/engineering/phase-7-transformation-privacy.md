# Phase 7: generation, migration, and privacy controls

Status: anonymisation, literal redaction, and lexical-safe repair implemented on 2026-08-14. MT940 mapping analysis and generation preflight are implemented, while actual MT940 conversion and generated CAMT downloads remain disabled by the exact-XSD release gate.

## Delivered

- Deterministic, session-local consistent pseudonymisation for selected account identifiers, bank identifiers, party/address names, message and transaction references, agents, remittance, and supplementary data.
- Format-shaped replacement preserves character classes, punctuation, whitespace, and length where practical without presenting generated values as real identifiers.
- Repeated source values within a privacy class receive the same replacement for a given local seed.
- User-selectable privacy classes and a locally generated/editable seed. The seed and source/replacement map are never transmitted or persisted.
- Signatures are removed when present; the output is never described as retaining signature validity.
- Exact amounts and dates remain unchanged in the current anonymisation profile.
- Preview-before-download lists source paths, privacy classes, element names, and replacement shapes without copying sensitive original values into React state.
- Synthetic XML is reparsed through the secure ingestion and canonical-model gates before download.
- A machine-readable transformation report accompanies the XML, stating synthetic status, original non-mutation, XSD unavailability, changes, unchanged privacy classes, and warnings.
- Literal redaction replaces selected leaf values with `[REDACTED]` and can be downloaded with the same report contract; the original bytes remain unchanged.
- Lexical-safe repair can normalize line endings and add a final newline. It never invents financial or structural values and is exposed in a separate Repair tab.
- The original bytes remain available for download/reset throughout the session.
- MT940 tag analysis assigns `direct`, `profile`, or `not-representable` status without interpreting `:86:` absent an explicit bank profile.
- CAMT generation preflight returns `GEN_XSD_GATE_CLOSED` with the exact missing proofs and user-generated disclosure.

## Safety boundaries

Pseudonymised data may remain personal or commercially sensitive. Structure-preserving replacement is not claimed to prevent re-identification. Output is labelled synthetic and must not be represented as issued, authenticated, signed, ISO-approved, or importer-compatible.

The anonymiser currently transforms text content only. Attribute-level identifiers and every proprietary extension are not silently assumed to be covered; supplementary data can be replaced as an opaque block. Literal-marker redaction is now available as an explicit transformation mode; it preserves XML well-formedness and reopens through the secure model gate, but remains clearly labelled XSD-unavailable because exact schemas are not bundled.

## Why generation and MT940 output remain disabled

ADR-014 requires generated CAMT to pass the exact target XSD and reopen before download. Reopen is available, but exact XSD proof is not. The product therefore exposes only mapping/preflight analysis and does not create downloadable CAMT from CSV, Excel, or MT940.

## Verification

- Repeat-consistency and deterministic-seed tests.
- Selected source-value leak tests covering IBAN, name, references, remittance, agent ID, and supplementary data.
- Exact lexical amount preservation and original-byte immutability.
- Secure reopen of transformed XML.
- MT940 profile/not-representable status tests.
- Generation kill-switch disclosure test.
- Full lint, type, unit, production build, schema-ledger, monorepo-boundary, and workspace-privacy checks.
