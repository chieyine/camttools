# Schema sources

No ISO 20022 schema is bundled yet. Controlled downloads from the six official catalogue endpoints were attempted on 2026-08-12, but the origin returned no body before the transfer timeout. Empty or partial files were not admitted. Until an acquisition completes and passes checksum/provenance review, registry records remain targets and XSD validation remains disabled.

Every added artifact requires an official source URL, retrieval date, licence/provenance note, immutable SHA-256, reviewed import graph, fixtures, and a no-network resolution test.

Recorded official endpoints:

| Message | ISO download endpoint |
| --- | --- |
| `camt.052.001.14` | `https://www.iso20022.org/message/23479/download` |
| `camt.053.001.14` | `https://www.iso20022.org/message/23480/download` |
| `camt.054.001.14` | `https://www.iso20022.org/message/23481/download` |
| `camt.052.001.08` | `https://www.iso20022.org/message/12696/download` |
| `camt.053.001.08` | `https://www.iso20022.org/message/12736/download` |
| `camt.054.001.08` | `https://www.iso20022.org/message/12776/download` |
