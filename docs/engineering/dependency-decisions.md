# Core dependency decisions

Status: accepted for implementation spikes; production approval remains subject to the gates below  
Reviewed: 2026-08-12  
Owners: Core Engine Owner and Security Owner

## Selection rules

All production dependencies are pinned exactly in the lockfile, checked for provenance and licence, isolated behind first-party interfaces, and scanned for unexpected network behaviour. Runtime CDN dependencies are prohibited in the private workspace.

No dependency is allowed to define the canonical CAMT model or weaken the XML security policy.

## Decisions

| Capability | Selection | Licence | Decision |
| --- | --- | --- | --- |
| Streaming XML | `sax-wasm` behind `camt-parser` | MIT | Selected for Phase 1 proof |
| XSD 1.0 | libxml2 WebAssembly behind `camt-validator`; evaluate `libxml2-wasm` first | libxml2 MIT; wrapper MIT at review | Conditionally selected |
| XLSX | SheetJS Community Edition, vendored and checksummed | Apache-2.0 | Selected with restricted wrapper |
| Exact money | First-party `BigInt` plus scale package | Project licence | Selected |

Versions are not expressed as `latest`. Phase 1 records the exact artifact version and SHA-256 when it creates the lockfile or vendors an artifact.

## Streaming XML: `sax-wasm`

Reasons:

- accepts streamed byte input in modern browsers;
- bounded-memory design and worker compatibility;
- exposes source locations and byte offsets;
- actively maintained at the review date;
- MIT licence.

Known constraints:

- it is non-validating;
- namespace bindings are reported through attributes rather than dedicated namespace events;
- event-backed WASM memory is temporary;
- security policy must not depend on parser defaults.

Required proof before production approval:

- reconstruct namespace scopes correctly;
- reject undeclared prefixes and malformed XML;
- reject DTD, ENTITY, and XInclude in the pre-parser safety scan;
- handle UTF-8 and UTF-16 boundaries without corruption;
- preserve usable source positions;
- enforce depth, attribute, text, node, and byte limits;
- cancel promptly and release buffers;
- never fetch a resource.

Rejected initial alternative: `saxes`. It is capable and namespace-aware, but its upstream repository was archived on 2025-12-31. It may be retained only as a development oracle, not the production parser.

Primary project: <https://github.com/justinwilaby/sax-wasm>

## XSD engine: libxml2 WASM

Reasons:

- libxml2 provides established XML Schema validation APIs;
- the upstream library is MIT-licensed;
- WebAssembly permits browser-local execution and worker isolation;
- a first-party adapter can control resource loading and diagnostics.

The first integration candidate is `libxml2-wasm` 0.7.1 as observed on the review date. Its XSD include/import support is described as experimental, so package adoption is **not** automatic.

Required proof before production approval:

- complete ISO schema packages load through a local in-memory catalogue;
- imports/includes cannot resolve HTTP, HTTPS, file, or arbitrary URIs;
- DTD, entities, XInclude, and schemaLocation fetching remain disabled;
- structured error information can be converted to stable diagnostics;
- worker time and memory limits are enforceable;
- repeated validation releases all WASM allocations;
- valid/invalid results agree with a controlled native libxml2 oracle suite;
- the exact libxml2 version and build flags are recorded.

If the wrapper fails any gate, build and vendor a minimal pinned libxml2 WASM artifact from official source. Do not switch to remote validation.

Primary sources:

- <https://gnome.pages.gitlab.gnome.org/libxml2>
- <https://gnome.pages.gitlab.gnome.org/libxml2/html/xmlschemas_8h.html>
- <https://www.npmjs.com/package/libxml2-wasm>

## XLSX: SheetJS Community Edition

Use a vendored, immutable build. Do not use the stale npm `xlsx` package and do not fetch code from the SheetJS CDN at runtime.

Controls:

- record download URL, version, SHA-256, and Apache-2.0 attribution;
- expose only a small `spreadsheet-io` wrapper;
- reject encrypted, malformed, oversized, path-traversal, and unsupported workbooks;
- do not evaluate formulas or macros;
- never render library-produced HTML;
- treat formula cells as untrusted source text/value pairs;
- produce macro-free `.xlsx` only;
- fuzz ZIP/package boundaries and cap decompressed size and file count;
- review the vendor security advisory page before every upgrade.

Primary sources:

- <https://cdn.sheetjs.com/>
- <https://docs.sheetjs.com/docs/miscellany/license/>

## Exact money: first-party implementation

Representation:

```ts
interface ExactDecimal {
  unscaled: bigint;
  scale: number;
}
```

The implementation retains original lexical text, aligns scales for addition/subtraction, refuses cross-currency arithmetic, and separates canonical sign from reversal semantics. Multiplication/division require an explicit rounding policy. A generic decimal package may be used as a test oracle but not as the source-of-truth representation without a new decision.

## Upgrade policy

An upgrade requires:

1. provenance and licence review;
2. changelog/security review;
3. exact artifact checksum;
4. fixture, adversarial, no-network, and benchmark tests;
5. rollback artifact retention;
6. a decision note for behavioural or licence changes.

