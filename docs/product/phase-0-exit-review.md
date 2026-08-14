# Phase 0 exit review

Status: complete with two Phase 1 proof gates  
Decision date: 2026-08-12  
Decision owner: Founder / Product Owner

This document records the implementable decisions required to leave Phase 0. It does not claim that any parser, schema, converter, or public tool has been built.

## Decisions

| Area | Decision | Record |
| --- | --- | --- |
| Product boundary | Launch remains limited to bank-to-customer `camt.052`, `camt.053`, and `camt.054` reporting | [P0 delivery backlog](p0-delivery-backlog.md) |
| Version scope | V14 is the current-version target; V08 is the first archived-version target; every other namespace fails closed outside the operations explicitly recorded for it | [Initial version support](../standards/initial-version-support.md) |
| Processing boundary | Financial-file contents are processed only on the isolated workspace origin | [ADR-001](../adr/ADR-001-local-only-processing.md), [ADR-002](../adr/ADR-002-origin-separation.md) |
| XML parser | Use `sax-wasm` behind a first-party adapter, subject to the strictness and namespace proof gate | [Dependency decisions](../engineering/dependency-decisions.md) |
| XSD engine | Use libxml2 compiled to WebAssembly behind a first-party adapter; evaluate `libxml2-wasm` first, but do not approve it for production until local multi-file catalogue resolution is proven | [Dependency decisions](../engineering/dependency-decisions.md), [ADR-004](../adr/ADR-004-local-xsd-validation.md) |
| Spreadsheet engine | Vendor and checksum SheetJS CE; never load it from a runtime CDN | [Dependency decisions](../engineering/dependency-decisions.md) |
| Money | Implement a first-party `BigInt` plus scale value type; retain lexical amount text | [ADR-006](../adr/ADR-006-exact-decimal-arithmetic.md) |
| Delivery | P0 is organised into nine release epics with acceptance criteria and dependency order | [P0 delivery backlog](p0-delivery-backlog.md) |
| Risk | Every high or critical launch risk has an accountable role, control, detection method, response, and review point | [Risk ownership](../security/risk-ownership.md) |

## Phase 1 proof gates

These gates are intentionally carried into Phase 1 because they require executable prototypes rather than paper analysis.

1. **Parser gate:** prove well-formedness behaviour, namespace reconstruction, positions, chunk boundaries, cancellation, Unicode, and fail-closed DTD handling with `sax-wasm`.
2. **XSD gate:** prove that the chosen libxml2 WASM build resolves the complete V14 and V08 schema import/include graph only from an in-memory local catalogue, makes no network request, produces useful locations, and respects time and memory limits.

Failure of either gate requires replacing the candidate behind the adapter. It does not permit weakening the product requirements.

## Exit checklist

- [x] Initial family and version scope is explicit.
- [x] Unsupported-version behaviour is explicit.
- [x] Core dependency candidates and licences are recorded.
- [x] Security and capability proof gates are recorded.
- [x] Required architectural decisions are accepted.
- [x] P0 epics and acceptance criteria exist.
- [x] High and critical risks have accountable roles.
- [x] Launch exclusions are stated.
- [ ] Human names are mapped to accountable roles before the first production deployment.
- [ ] Official schema files and their checksums are acquired during the controlled Phase 1 schema workflow.

The two unchecked items do not block engineering bootstrap. They block production release and cannot be silently waived.

