# Phase 9 — QA, security, accessibility, and compatibility

Status: implementation complete for the automated release gates (2026-08-14).

Phase 9 hardens the local CAMT workspace and public site for hostile input, exact financial handling, accessible source structure, bounded browser workloads, and static-site delivery.

## Completed gates

- Accessibility source gate: passed for 30 authored files. The gate checks landmarks, labelled controls, keyboard-focusable interactive elements, image alternatives, and heading structure.
- Release security policy gate: passed. Authored runtime and site source contain the required security-header policy and no unexpected network/API calls.
- Public content/link gate: passed for 36 canonical URLs.
- Boundary, schema provenance, and workspace privacy checks: passed.
- Typecheck: passed across all 11 workspaces.
- Tests: passed across all 11 workspaces.
- Production builds: passed for the Vite workspace and the static Next.js site (40 generated pages).
- Hostile XML regression coverage: passed for invalid entities, unsafe attribute text, and reserved namespace forms.
- Financial exactness regression coverage: passed for signed decimal lexical/coefficient consistency and reconciliation invalidation.
- Large-file benchmark: a synthetic 10,000-entry document (1,449,186 bytes) mapped in 10,090 ms with a 15,000 ms budget on Node 24.11.0, macOS x64. The measured heap delta was 132 MiB; this is recorded as a preservation-amplification limitation, not hidden as a throughput-only result.

## Runtime safety envelope

The workspace now applies the following conservative limits before and during ingestion:

- Desktop input: 50 MiB maximum; warning threshold: 25 MiB.
- Mobile guidance: 20 MiB maximum.
- Entries: 50,000 maximum.
- XML depth: 128 levels.
- XML nodes: 2,000,000 maximum.
- Attributes per element: 128 maximum.
- Text node size: 2 MiB maximum.

Files are size-checked before their bytes are read into memory, and the worker rejects documents above the entry limit after model construction.

## Security disposition

The targeted source review found no critical or high-severity launch blocker. Two medium follow-ups remain explicitly documented:

1. Privacy transformation is not exhaustive for arbitrary XML attributes and bank-specific proprietary extension paths. Common account, party, address, communication, and reference classes are covered; an explicit retain/pseudonymise/reject policy is still needed for arbitrary extensions.
2. Preservation retains original bytes, lexical XML, unknown nodes, indexes, and canonical projections. The input, depth, node, text, and entry limits bound workload, but a large accepted document can still amplify browser memory use.

The formal Codex Security workbench scan reached attack-path analysis and identified these same two bounded follow-ups. Its artifact directory was removed by the host before the semantic draft could be persisted, so the scan could not be sealed. This is an infrastructure limitation, not a claim that the scan completed.

## Compatibility and manual follow-up

The exact external CAMT XSD/profile fixtures are not present, so authoritative profile-conformance evidence remains deferred. Browser automation and real-device checks were also unavailable in this environment. Before launch, run the public site and workspace manually at desktop and mobile widths with keyboard-only navigation, offline mode, reduced motion, a screen reader, and representative low-memory devices. Record the supported browser/device matrix and any profile-specific XML fixtures alongside the release evidence.

