# Phase 3: preservation tree and canonical financial model

Status: implemented on 2026-08-12 for the shared launch-family structures of exact registered V08 and V14 messages.

## Delivered

- A namespace-aware, immutable preservation tree containing element and attribute expanded names, ordered children and text segments, source ranges, indexed source paths, raw element XML, decoded source XML, and a defensive copy of the original bytes.
- A separate canonical financial projection for `.052` reports, `.053` statements, and `.054` notifications.
- Canonical accounts, balances, entries, entry details, transaction details, references, related-party and agent leaf values, remittance values, transaction codes, and supplementary data.
- Every canonical value retains its preservation-tree source path.
- Exact decimal parsing and addition use `BigInt` plus scale and retain the original lexical amount.
- Currency-aware totals reject mixed currencies.
- `CRDT` and `DBIT` determine signed coefficients; reversal remains an independent flag and never causes a second sign inversion.
- Date and date-time choices retain lexical values and explicit offsets. Date-only values are never promoted to UTC instants.
- Parent entries, entry-details groups, and child transactions are represented by distinct types and collections, preventing implicit parent-plus-child aggregation.
- Unknown container, balance, entry, and transaction children remain present in both the preservation tree and explicit `unknownNodes` collections. Supplementary data remains raw and unexecuted.

## Intentional boundary

The preservation representation is authoritative. The canonical model maps only reviewed, shared high-level structures and does not claim that an unknown extension, proprietary code, or every version-specific choice has been interpreted. Unsupported namespaces still fail before model construction; there is no nearest-version adapter.

The model is read-only. Preserve/normalise/repair/generate serializers and their change/loss reports remain later-phase work.

## Golden coverage

- `.053.001.14`: account, balance, debit entry, reversal, two transaction details, references, parties, agents, remittance, codes, extension nodes, supplementary data, leading-zero decimal lexical form, date-only, and offset date-time.
- `.052.001.08`: report and non-IBAN account identifier.
- `.054.001.14`: notification and IBAN account identifier.
- Exact-decimal scale alignment, sign handling, unknown indicators, and mixed-currency rejection.

## Exit criteria

- Preservation and canonical representations coexist: passed.
- Original bytes and unknown nodes retained: passed.
- Exact money and sign rules: passed.
- Entry/detail hierarchy remains explicit: passed.
- All model values carry source paths: passed.
- Full lint, type, unit, production build, schema-ledger, monorepo-boundary, and workspace-privacy checks: passed.
