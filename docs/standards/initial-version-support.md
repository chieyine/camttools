# Initial CAMT version support decision

Status: accepted  
Reviewed: 2026-08-12  
Owner: Standards Owner

## Decision

The initial implementation targets two exact version sets for each launch family:

| Message | Namespace | Catalogue state | Initial target operations |
| --- | --- | --- | --- |
| `camt.052` | `urn:iso:std:iso:20022:tech:xsd:camt.052.001.14` | Current at review date | Identify, view, exact XSD validation, semantic validation, selected exports |
| `camt.053` | `urn:iso:std:iso:20022:tech:xsd:camt.053.001.14` | Current at review date | Identify, view, exact XSD validation, semantic validation, CSV/XLSX/JSON export; generation only after serializer gates pass |
| `camt.054` | `urn:iso:std:iso:20022:tech:xsd:camt.054.001.14` | Current at review date | Identify, view, exact XSD validation, semantic validation, selected exports |
| `camt.052` | `urn:iso:std:iso:20022:tech:xsd:camt.052.001.08` | Archived | Identify, view, exact XSD validation, selected exports |
| `camt.053` | `urn:iso:std:iso:20022:tech:xsd:camt.053.001.08` | Archived | Identify, view, exact XSD validation, CSV/XLSX/JSON export |
| `camt.054` | `urn:iso:std:iso:20022:tech:xsd:camt.054.001.08` | Archived | Identify, view, exact XSD validation, selected exports |

“Target” means scheduled and acceptance-tested before it is advertised. It does not mean already implemented.

## Why V14 and V08

- The ISO 20022 catalogue identifies V14 as the current Bank-to-Customer Cash Management message set on the review date.
- The official archive provides V08 schemas and Message Definition Report material for all three launch families.
- V08 creates a meaningful archived-version adapter test without pretending that every historical version can be supported at launch.
- Adding only one archived set keeps the initial schema, fixture, semantic-rule, and regression burden bounded.

This decision does **not** claim that V08 is the most deployed historical version. Further versions require actual demand or compatibility-profile evidence.

## Unsupported and unregistered versions

For a namespace outside the operation matrix, the workspace may report the literal namespace, business root, and apparent message identifier. It must then label the operation unsupported.

It must not:

- run the file through the V14 or V08 adapter;
- validate it with a nearby XSD;
- advertise conversion or generation support;
- discard unknown XML;
- infer support from the filename or prefix.

Generic identification is not semantic support.

## Serializer scope

- Generation begins with `camt.053.001.14` only.
- V08 generation is excluded from P0 unless a separate decision adds it after exact serializer, fixture, and profile tests.
- No automatic version upgrade or downgrade is permitted.
- Every generated file is labelled user-generated and carries a provenance/loss report.

## Schema acquisition gate

Before a namespace changes from “target” to “implemented,” the repository must contain:

1. the official XSD package acquired through a controlled process;
2. source URL and retrieval date;
3. immutable SHA-256 checksums;
4. a reviewed local import/include graph;
5. licence/provenance notes;
6. at least one valid and targeted invalid synthetic fixture;
7. a test proving zero remote resolution.

## Sources

- ISO 20022 Catalogue of Messages: <https://www.iso20022.org/catalogue-messages>
- ISO 20022 Messages Archive: <https://www.iso20022.org/catalogue-messages/iso-20022-messages-archive>
- Repository blueprint: [README sections 15 and 57](../../README.md)

The catalogue state must be rechecked before each major release. A newer current version does not invalidate supported archived files.

