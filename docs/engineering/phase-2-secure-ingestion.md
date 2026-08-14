# Phase 2: secure ingestion and exact identification

Status: implemented on 2026-08-12, with XSD validation deliberately unavailable pending controlled schema acquisition.

## Delivered

- A byte-first ingestion package with strict UTF-8, UTF-16LE, and UTF-16BE decoding and BOM/declaration consistency checks.
- Bounded XML scanning with byte, depth, node, attribute, and text-node limits.
- Fail-closed rejection of DTDs, entity declarations, undeclared entities and prefixes, XInclude, malformed nesting, multiple roots, and non-whitespace data outside the root.
- Namespace-aware identification using the exact `Document` namespace and its direct business child. Filenames, MIME types, `schemaLocation`, and nearby versions are not trusted.
- Independent AppHdr `MsgDefIdr` disagreement diagnostics.
- A dedicated browser worker and a minimal local-file inspection surface in the private workspace.
- Stable diagnostic codes, location data, metrics, valid/invalid/adversarial fixtures, and unit tests.
- An immutable schema provenance ledger check that rejects untracked XSDs, path traversal, and checksum mismatches.

## Security boundary

The scanner establishes safe structural inspection and exact message identification. It does not claim full XML 1.0 or XSD conformance. No user-provided URI is fetched, and the workspace remains subject to the Phase 1 `connect-src 'none'` boundary.

XSD validation remains feature-flagged off. The registry records six exact namespace targets (V14 and V08 for `camt.052`, `camt.053`, and `camt.054`), but none is marked with a local XSD path or checksum until the official bytes can be acquired, reviewed, and pinned. A failed or incomplete download is never admitted as a schema.

## Verification

- Secure-ingestion unit suite: 10 tests.
- Full monorepo lint and type checks: passed across seven executable workspaces.
- Production builds: Vite private workspace and Next.js public site passed.
- Monorepo dependency boundary, workspace privacy boundary, and empty schema provenance ledger: passed.

## Deferred gate

Before enabling `xsdValidation`, the XSD engine must prove exact local-only include/import resolution for every advertised namespace, deny all external loaders, enforce execution limits, report useful locations, and pass the official-schema fixture matrix. This is intentionally left for the validation phase rather than represented as completed work.
