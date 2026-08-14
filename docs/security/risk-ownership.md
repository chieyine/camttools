# High and critical risk ownership

Status: accepted for Phase 0  
Reviewed: 2026-08-12  
Accountable executive role: Founder / Product Owner

Role names are the initial accountable owners because the repository does not identify individual team members. The Founder / Product Owner must map every role to one human before the first production deployment. One human may hold several roles, but no risk may be ownerless.

| Risk | Severity | Accountable role | Preventive control | Detection | Required response | Review point |
| --- | --- | --- | --- | --- | --- | --- |
| Silent conversion loss | Critical | Conversion Owner | Preservation model, mapping registry, mandatory loss report | Golden/round-trip fixtures | Disable affected download; retain viewing; publish incident if outputs escaped | Every mapping/release |
| Wrong amount or sign | Critical | Financial Correctness Owner | `BigInt`+scale, explicit signs, no reversal inversion | Property/golden/manual totals | Disable affected output immediately | Every core change |
| Entry/detail double counting | Critical | Financial Correctness Owner | Separate model types and aggregation APIs | Multi-detail fixtures and UI assertions | Disable totals/exports that use the bad path | Every aggregation change |
| Cross-currency aggregation | Critical | Financial Correctness Owner | Currency-keyed totals and mismatch errors | Mixed-currency property tests | Disable affected total/export | Every aggregation change |
| Wrong exact schema | High | Standards Owner | Immutable namespace registry, no fallback | Registry/schema fixture tests | Disable validation for that record | Every schema update |
| XXE/entity/XInclude | Critical | Security Owner | Pre-scan rejection, local catalogue, loader denial | Adversarial and no-network tests | Disable parsing/validation entry point; security response | Every parser/XSD update |
| Signature misrepresentation | Critical | Security Owner | Detect-only policy, original preservation, edit warnings | Signed fixtures and UI tests | Disable modified download/claim; correct user notice | Every serializer/repair change |
| Statement data exfiltration | Critical | Privacy Owner | Separate origin, no third parties, CSP, no payload telemetry | Browser request interception and bundle review | Take workspace offline; investigate and notify as required | Every dependency/release |
| Huge-file freeze or exhaustion | High | Performance Owner | Streaming workers, configurable caps, cancellation | Benchmark and stress fixtures | Tighten limit or disable experimental path | Every performance release |
| Profile/compatibility overclaim | High | Standards Owner | Evidence record and dated claim template | Content/profile review | Unpublish claim and affected page | Every profile release |
| Generated file confused with bank output | High | Product Owner | User-generated label and provenance report | E2E/content review | Disable generation until disclosure restored | Every generation release |
| Duplicate false positive/deletion | High | Financial Correctness Owner | Evidence-only grouping; no auto-delete API | Duplicate fixtures and code review | Disable destructive action permanently | Every duplicate feature change |
| Spreadsheet injection or active content | High | Conversion Owner | Safe cells, no formula/macro execution, restricted XLSX wrapper | Formula/malformed ZIP fixtures | Disable spreadsheet input/output path | Every spreadsheet update |
| Thin or misleading SEO pages | High | Editorial Owner | Tool/page definition of done and intent ownership | Automated content checks plus review | Noindex, consolidate, or remove | Every content release |
| Ads interfere with private flow | High | Product Owner | No workspace ads; placement allowlist | CSP/network and visual tests | Remove placement/vendor | Before monetisation and each change |
| Schema licence/provenance gap | High | Standards Owner | Controlled acquisition, source and checksum ledger | CI provenance validation | Disable affected schema distribution/validation | Every schema update |
| Support-data leak | High | Privacy Owner | No attachment field; warnings; sanitised diagnostics | Support process audit | Delete safely, restrict access, incident assessment | Monthly after launch |
| Unsafe dependency behaviour | Critical | Security Owner | Pinning, vendoring, wrapper isolation, SBOM, no-network test | Advisory/bundle/runtime scans | Roll back or disable dependent capability | Every dependency update |
| Wrong date/time interpretation | Critical | Financial Correctness Owner | Preserve lexical type/offset; no date-only UTC coercion | Temporal golden/property tests | Disable affected output or calculation | Every temporal change |

## Financial-correctness stop rule

Credible evidence of a wrong amount, sign, currency total, date interpretation, hierarchy total, dropped undisclosed field, invalid generated XML, or false signature-validity claim requires immediate disabling of the affected output. A warning banner is not a sufficient mitigation for known corruption.

## Role responsibilities

- **Product Owner:** scope, disclosures, launch decision, staffing, and monetisation boundary.
- **Core Engine Owner:** parser/model architecture and technical replacement decisions.
- **Financial Correctness Owner:** arithmetic, signs, dates, hierarchy, reconciliation, and stop-rule authority.
- **Security Owner:** XML threats, dependency security, CSP, isolation, incident coordination, and rollback authority.
- **Privacy Owner:** telemetry boundary, support safety, retention, and data-incident assessment.
- **Standards Owner:** catalogue state, schema provenance, versions, profiles, and claims.
- **Conversion Owner:** CSV/XLSX/JSON/MT940 mappings, spreadsheet safety, and loss reports.
- **Performance Owner:** resource limits, benchmarks, worker responsiveness, and supported-browser claims.
- **Editorial Owner:** source quality, intent ownership, legal/trust copy, and page review dates.
- **Quality Owner:** cross-layer release evidence and regression completeness.

