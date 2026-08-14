# CAMTTools.com

> **Master product, engineering, standards, content, SEO, privacy, security, monetisation, and launch specification**
>
> Domain: `camttools.com`  
> Working brand: **CAMT Tools**  
> Private application: `app.camttools.com`  
> Initial scope: browser-based tools for ISO 20022 `camt.052`, `camt.053`, and `camt.054` account-reporting files  
> Business model: free utility site, organic search acquisition, local-first financial-file processing, carefully placed advertising after quality and policy readiness  
> Document status: master blueprint and repository source of truth  
> Last researched: 12 August 2026

---

## Table of contents

1. Purpose of this document
2. Executive summary
3. Product thesis and market timing
4. CAMT message family and product boundary
5. Brand and positioning
6. Users and jobs to be done
7. Product principles
8. Scope and non-goals
9. Competitive landscape and differentiation
10. Information architecture and URL plan
11. Complete product catalogue
12. Launch scope and release priorities
13. Flagship CAMT Workspace specification
14. Detailed core-tool requirements
15. CAMT standards and interoperability requirements
16. Canonical data model and exact decimal arithmetic
17. Secure parser, XSD, and serializer architecture
18. Validation, balance checking, and reconciliation
19. Conversion architecture
20. Compatibility-profile framework
21. User-experience specification
22. Accessibility
23. Privacy architecture
24. Security and threat model
25. Performance and large-file strategy
26. Recommended technology stack
27. Monorepo and folder structure
28. Worker and application architecture
29. Technical SEO
30. Content strategy
31. Prioritised editorial calendar
32. Full content backlog
33. Original research and defensible assets
34. Internal linking, distribution, and link earning
35. Analytics and measurement
36. Monetisation
37. Legal, trust, and transparency
38. Testing strategy
39. CI/CD and release management
40. Environment variables
41. Deployment and infrastructure
42. Roadmap
43. Prioritisation framework
44. Portfolio integration
45. Risk register
46. Things the site must never do
47. Definition of done
48. Launch-day checklist
49. First 90 days after launch
50. Success criteria
51. Official research foundation
52. Final product decision
53. Appendix A: CAMT XML and message quick reference
54. Appendix B: proposed CSV and workbook schemas
55. Appendix C: diagnostic-code catalogue
56. Appendix D: synthetic fixture library
57. Appendix E: version and schema registry

---

## 1. Purpose of this document

This README is the single source of truth for designing, building, launching, and operating **CAMTTools.com**. It is intentionally much broader than a normal repository README. It combines:

- product requirements;
- the initial and long-term tool catalogue;
- the product boundary for `camt.052`, `camt.053`, and `camt.054`;
- exact-version namespace and XSD handling;
- parsing, validation, serialization, and repair rules;
- exact financial arithmetic and balance reconciliation;
- conversion behaviour for CSV, Excel, JSON, and MT940;
- privacy and security controls for sensitive bank files;
- user-experience and accessibility requirements;
- technical architecture;
- search-engine optimisation;
- editorial and content strategy;
- analytics and product measurement;
- advertising and monetisation rules;
- testing, deployment, release, and incident procedures;
- integration with MT940Tools.com, HappyCSV, QIFConverter.com, and OFXQFXQBO.com.

A developer, designer, writer, SEO specialist, security reviewer, coding agent, or future operator should be able to use this document to understand what the site is meant to become, what is required for launch, and what must never be compromised.

This is not a command to build every listed idea immediately. The document distinguishes P0 launch requirements from later opportunities. The first release should be narrow enough to be dependable and broad enough to be a real product. Accuracy, preservation, privacy, version awareness, and transparent diagnostics take priority over raw tool count.

Implementation decisions derived from this blueprint are maintained under [`docs/`](docs/). The current starting point is the [Phase 0 exit review](docs/product/phase-0-exit-review.md), supported by the [initial version decision](docs/standards/initial-version-support.md), [P0 delivery backlog](docs/product/p0-delivery-backlog.md), [dependency decisions](docs/engineering/dependency-decisions.md), [risk ownership register](docs/security/risk-ownership.md), and [architecture decision records](docs/adr/README.md). These records may narrow delivery order or dependency choices, but they may not weaken a MUST requirement without an explicit superseding decision and updated tests.

Current repository coverage is tracked in [README implementation coverage](docs/engineering/readme-implementation-coverage.md), with a [file-by-file audit](docs/engineering/readme-file-audit.md) and [machine-checked P0–P3 capability ledger](docs/engineering/readme-capability-status.json). Those records distinguish implemented launch capabilities from unavailable gates, explicit non-goals, future roadmap work, and external operator tasks.

The requirement words **MUST**, **MUST NOT**, **SHOULD**, **SHOULD NOT**, and **MAY** have deliberate meanings:

- **MUST / MUST NOT:** release-blocking requirement.
- **SHOULD / SHOULD NOT:** expected default; any deviation must be documented.
- **MAY:** optional or later enhancement.

---

## 2. Executive summary

CAMTTools.com should become the most dependable independent browser workspace for opening, understanding, validating, repairing, converting, anonymising, and reconciling ISO 20022 bank-to-customer account-reporting messages.

The initial product focuses on three related message definitions:

- `camt.052` — Bank-to-Customer Account Report;
- `camt.053` — Bank-to-Customer Statement;
- `camt.054` — Bank-to-Customer Debit/Credit Notification.

The current ISO 20022 catalogue listed `camt.052.001.14`, `camt.053.001.14`, and `camt.054.001.14` as the current definitions when this blueprint was researched. Older versions remain in active workflows and in the official ISO archive. The product must therefore be version-aware. It must never treat “CAMT XML” as one permanent schema or silently run an unknown namespace through whichever adapter appears closest.

The flagship product is the **CAMT Workspace**. A user opens a local XML file and receives:

- safe XML and encoding diagnostics;
- the exact detected message identifier and namespace;
- Business Application Header and wrapper information, if present;
- message and pagination summary;
- statements, reports, or notifications;
- accounts, owners, servicers, identifiers, and currencies;
- balances with type codes, dates, amounts, and credit/debit indicators;
- a searchable entry table;
- a separate searchable transaction-detail table;
- booking and value dates;
- bank transaction codes;
- references such as account-servicer reference, EndToEndId, TxId, UETR, mandate ID, and payment information ID where present;
- debtor, creditor, ultimate parties, related agents, and related accounts where present;
- structured and unstructured remittance information;
- XML, namespace, XSD, semantic, compatibility, and reconciliation diagnostics;
- local CSV, Excel, JSON, repair, redaction, and anonymisation outputs;
- the original file and a detailed change or loss report.

The private workspace must process the financial file locally in the browser. It must not upload account identifiers, balances, entries, references, parties, addresses, remittance information, or XML content to the application server. Public pages may later use reviewed analytics and advertising, but the isolated processing surface must contain no advertising, session replay, chat widget, remote font, or third-party analytics script.

The product must separate six different questions:

1. **XML well-formedness:** can the XML be parsed safely?
2. **Message identification:** do the namespace and business root identify a known CAMT definition?
3. **XSD validity:** does the document satisfy the exact official schema?
4. **Profile validity:** does it satisfy a bank, market, or target-system usage profile?
5. **Semantic and reconciliation quality:** are dates, currencies, balances, hierarchy, references, and totals internally plausible?
6. **Target compatibility:** has the result actually been tested against a named importer and version?

A single generic “Valid” badge is not acceptable.

Around the workspace, the site should provide focused pages for real jobs such as:

- CAMT viewer;
- `camt.053` to CSV;
- `camt.053` to Excel;
- CSV or Excel to a clearly labelled user-generated `camt.053`;
- CAMT XML/XSD validator;
- repair broken CAMT XML;
- balance reconciliation;
- entry versus transaction-detail analysis;
- reference and party extraction;
- bank transaction code exploration;
- `camt.052` and `camt.054` viewers;
- MT940 to `camt.053` migration with a visible loss report;
- `camt.053` to MT940 with explicit hierarchy loss;
- anonymisation and redaction before sharing.

The desired long-term position is:

> **CAMT Tools: view, validate, convert, reconcile, and anonymise CAMT bank-reporting files privately in your browser.**

---

## 3. Product thesis and market timing

### 3.1 The problem

CAMT files are XML, but real-world processing is difficult because:

- several messages are casually called “CAMT files”;
- every message definition is versioned;
- banks and market infrastructures can use older versions or implementation profiles;
- one document can contain several accounts, reports, statements, or notifications;
- one account-booking entry can contain zero, one, or many transaction details;
- entry-level and transaction-level amounts are not interchangeable;
- bank transaction codes may use ISO domain/family/subfamily values, proprietary values, or both;
- reference values can occur at several hierarchy levels;
- balance types have different meanings and dates;
- pending and booked entries can coexist in `camt.052`;
- currencies can differ between account, entry, instructed, counter-value, and exchange details;
- XML prefixes vary even when the namespace URI is identical;
- a Business Application Header can disagree with the business Document;
- a file may be wrapped, signed, or contain supplementary data;
- XSD validity does not prove that balances reconcile;
- a CSV converter can destroy hierarchy silently;
- an MT940 conversion cannot preserve all CAMT richness;
- a bank or ERP may enforce rules beyond the base ISO schema.

### 3.2 Why a specialist site can work

A specialist CAMT property has the same useful characteristics that made HappyCSV worth pursuing:

- a boring but important problem;
- specific, high-intent searches;
- global business users;
- privacy-sensitive files;
- many legitimate adjacent tools;
- browser-side processing that keeps hosting costs low;
- a path from free search tools to a real product;
- less direct competition than generic PDF, JSON, image, or spreadsheet utilities.

The audience includes accountants, treasury teams, ERP consultants, finance-system developers, bank-integration staff, auditors, reconciliation analysts, and businesses moving from legacy statement formats.

### 3.3 Timing

Swift continues to describe `camt.052`, `camt.053`, and `camt.054` as cash-reporting messages, while Category 9 FIN reporting and ISO 20022 reporting coexist in many workflows. The ISO 20022 organisation continues to maintain current message definitions and an archive of previous versions. This creates an extended period in which organisations need:

- tools for current CAMT messages;
- tools for archived CAMT versions still emitted by banks;
- diagnostic help for profile and import failures;
- migration between MT940 and `camt.053`;
- spreadsheet exports for teams that do not work directly with XML;
- secure synthetic/anonymised fixtures.

The site should not claim that one version is universally deployed or that MT940 has disappeared. Its value comes from handling coexistence and version diversity honestly.

### 3.4 Commercial thesis

Free high-intent pages can attract queries such as:

- `camt.053 to csv`;
- `camt.053 viewer`;
- `camt xml validator`;
- `camt.053 xsd`;
- `camt.052 vs camt.053`;
- `camt.054 meaning`;
- `mt940 to camt.053`;
- `camt.053 balance codes`;
- `camt.053 to excel`;
- `camt.053 entry vs transaction details`.

A deeper local-first product can later charge for:

- folder-scale processing;
- reusable mapping profiles;
- local desktop application;
- CLI and CI validation;
- bank/ERP profile packs;
- advanced reconciliation;
- deterministic migration reports;
- team-managed schema registries;
- enterprise support.

### 3.5 Product moat

The moat is not the exact-match domain. It is:

- a safe multi-version parser;
- a curated local schema registry;
- exact decimal arithmetic;
- hierarchy-aware exports;
- balance and transaction-summary checks;
- preservation of unknown and supplementary XML;
- a rich fixture library;
- profile evidence records;
- transparent loss reports;
- high-quality standards content;
- direct utility that earns repeat use and links.

---

## 4. CAMT message family and product boundary

### 4.1 Initial scope

CAMT is the ISO 20022 cash-management business area, not a synonym for bank statements. CAMTTools.com must state that its initial product scope is **bank-to-customer account reporting**, centred on:

| Message | ISO name | Standard role | Site role |
|---|---|---|---|
| `camt.052` | BankToCustomerAccountReport | Reports account entries and/or balances, including pending and booked information depending on use | Account/intraday report viewer and exporter |
| `camt.053` | BankToCustomerStatement | Reports booked entries and account balances | Primary workspace and conversion target |
| `camt.054` | BankToCustomerDebitCreditNotification | Notifies one or more debit and/or credit entries | Notification, reference, and remittance explorer |

The exact frequency, status use, and data population depend on the agreement and profile between the account servicer and recipient.

### 4.2 Current and archived versions

At the research date, the current ISO catalogue displayed version 14 for all three core definitions. Real files may use earlier namespaces such as version 2, 4, 8, or other archived versions.

The workspace must display:

- exact namespace URI;
- exact message identifier;
- business root;
- version number;
- current/archive status from a dated local registry;
- support level;
- XSD availability;
- semantic adapter used;
- profile assumptions;
- AppHdr consistency.

It must not automatically “upgrade” a source file.

### 4.3 Adjacent messages

Possible later additions:

- `camt.060` AccountReportingRequest;
- `camt.086` BankServicesBillingStatement;
- selected other CAMT messages only after distinct user and search evidence.

A new CAMT message family requires:

- an official-source review;
- exact schemas;
- dedicated fixtures;
- a canonical-model extension;
- specific tools/content;
- a clear privacy/security review;
- no dilution of the account-reporting proposition.

### 4.4 What remains outside scope

- payment initiation;
- clearing and settlement;
- bank credential handling;
- Swift connectivity;
- account aggregation;
- transaction execution;
- sanctions screening;
- PDF bank-statement OCR;
- generic XML tools unrelated to CAMT;
- all-categories ISO 20022 platform;
- document forgery or bank impersonation.

---


## 5. Brand and positioning

### 5.1 Canonical identity

- Domain: `camttools.com`
- Display name: **CAMT Tools**
- Flagship product: **CAMT Workspace**
- Public origin: `https://camttools.com`
- Private processing origin: `https://app.camttools.com`
- Preferred written forms: `CAMT`, `camt.052`, `camt.053`, `camt.054`, `ISO 20022 account reporting`

### 5.2 Suggested homepage copy

**H1**

> View, validate, and convert CAMT bank-reporting files

**Subheading**

> Open `camt.052`, `camt.053`, and `camt.054` XML files, inspect balances and transactions, run version-aware validation and reconciliation checks, and export locally. Your financial-file contents stay on your device.

**Primary CTA**

> Open a CAMT file

**Secondary CTA**

> Try a synthetic sample

**Trust strip**

> Local processing · Version-aware validation · No account required

### 5.3 Positioning statement

For finance, treasury, accounting, and integration professionals who need to work with ISO 20022 account-reporting files, CAMT Tools is a private browser workspace that opens, validates, explains, converts, reconciles, and anonymises `camt.052`, `camt.053`, and `camt.054` messages. Unlike a generic XML viewer or opaque upload service, it understands statement hierarchy, uses exact decimal arithmetic, preserves the original file, explains data loss, and separates XSD validity from semantic, reconciliation, profile, and importer checks.

### 5.4 Voice

Use precise, practical language. Explain technical terms without pretending they are simpler than they are.

Use:

- “detected namespace”;
- “XSD-valid for `camt.053.001.08`”;
- “entry-level export”;
- “transaction-detail-level export”;
- “balance reconciliation warning”;
- “tested with Product X version Y on date Z”;
- “user-generated CAMT file.”

Avoid:

- “bank-certified”;
- “Swift-approved” without written approval;
- “works with every bank”;
- “100% accurate”;
- “guaranteed import”;
- “official statement generator”;
- “unlimited” without tested limits;
- “valid” without identifying the validation layer;
- unsupported claims that CAMT has completely replaced MT940.

### 5.5 Privacy wording

Approved concise wording:

> Your CAMT file is processed in this browser workspace. Its contents are not uploaded to CAMTTools.com.

Longer wording:

> The private workspace processes accounts, balances, entries, references, parties, agents, and remittance information locally in your browser. It does not send the financial-file contents to the CAMT Tools application server. The public website still makes ordinary requests to load pages and may process limited technical request data as explained in the Privacy Policy.

Avoid the absolute phrase “nothing leaves your device,” because loading any website creates network requests.

### 5.6 Visual direction

- calm, technical, trustworthy;
- system or self-hosted fonts;
- no stock-photo hero;
- no animated financial charts that imply analysis not performed;
- clear distinction between public content and private workspace;
- data table and message tree as the visual centre;
- strong focus states;
- debit and credit not distinguished by colour alone;
- raw XML in readable monospace;
- no bank logos except in factual compatibility references with trademark-safe use;
- no interface resembling a bank's online statement.

### 5.7 Domain and email operations

Immediately:

- registrar MFA/passkey;
- domain lock;
- auto-renew;
- backup payment method;
- WHOIS privacy where available;
- recovery codes stored offline;
- DNSSEC after stable setup;
- renewal alerts at 60, 30, 14, and 7 days;
- `hello@`, `support@`, `privacy@`, `security@`, and `legal@`;
- SPF, DKIM, and DMARC;
- no catch-all mailbox;
- no support form attachment field for bank files.

---

## 6. Users and jobs to be done

| User | Situation | Job to be done | Main entry |
|---|---|---|---|
| Accountant | Bank provides CAMT XML | Convert to Excel without losing dates, amounts, and references | `/camt053-to-excel` |
| Treasury analyst | Multi-account daily statements | Inspect balances, entries, counterparties, and codes | `/` |
| ERP consultant | Importer rejects a file | Identify namespace, XSD, semantic, or profile error | `/camt-validator` |
| Developer | Needs to understand hierarchy | Explore Group Header, statement, entry, and transaction detail | `/viewer` |
| Integration team | Migrating from MT940 | Map fields and see conversion losses | `/mt940-to-camt053` |
| Small business | Needs spreadsheet rows | Produce safe CSV locally | `/camt053-to-csv` |
| Reconciliation analyst | Balances do not align | Select the right balance types and calculate the difference | `/balance-checker` |
| Operations analyst | Needs payment identifiers | Extract EndToEndId, TxId, UETR, mandate, and service references | `/reference-extractor` |
| Support engineer | Needs to share an example | Anonymise a structurally realistic file | `/camt-anonymizer` |
| Auditor/tester | Needs valid and invalid fixtures | Download synthetic examples by version | `/samples` |

### Core jobs

- “Tell me whether this is `camt.052`, `.053`, or `.054`.”
- “Tell me exactly which schema version it uses.”
- “Show me the entries without forcing me to read raw XML.”
- “Do not count a parent entry and its child details twice.”
- “Tell me why the file fails validation.”
- “Check whether the opening balance, booked entries, and closing balance reconcile.”
- “Export every important reference and counterparty.”
- “Convert MT940 into a CAMT-shaped file without fabricating data.”
- “Explain what will be lost if I convert CAMT back to MT940.”
- “Create a test CAMT file from a spreadsheet, but clearly mark it as user-generated.”
- “Remove sensitive identifiers before I share a troubleshooting sample.”

### User anxieties

The interface must answer:

- Is the file uploaded?
- Which version is this?
- Is the file invalid or only incompatible with one system?
- Which balance codes did the checker choose?
- Are debit and credit signs correct?
- Are transaction details being double-counted?
- Are multiple currencies kept separate?
- Will conversion lose parties or references?
- Will editing invalidate a digital signature?
- Is a generated file being mistaken for a bank-issued statement?
- Will any account, amount, or reference enter analytics?

---

## 7. Product principles

1. **Local first.** Financial-file contents remain in the isolated workspace.
2. **Preserve the original.** Original bytes remain downloadable.
3. **Exact version, exact schema.** No nearest-version validation.
4. **Hierarchy aware.** Entry and transaction-detail levels remain distinct.
5. **Exact arithmetic.** Never use floating-point `Number` for financial totals.
6. **No false certainty.** Separate XML, XSD, semantic, profile, reconciliation, and compatibility results.
7. **No silent loss.** Repair and conversion generate change/loss reports.
8. **No fake bank documents.** Generated CAMT is explicitly user-created and carries no bank branding or signature.
9. **Review before mutation.** Repairs, redactions, and mappings are previewed.
10. **No external XML resolution.** DTDs, entities, XInclude, and remote schemas are rejected or ignored safely.
11. **No automatic duplicate deletion.** Duplicate evidence is shown.
12. **No double counting.** Parent and child amounts are never summed together as one total.
13. **Profiles require evidence.** Bank and ERP claims have dated sources/tests.
14. **Useful before monetised.** Ads never enter the workspace.
15. **One page per task.** Punctuation and wording variants do not create duplicate pages.
16. **Accessible without drag-and-drop.**
17. **Cancellation for long work.**
18. **No remote enrichment.** Do not send IBANs, BICs, parties, or references to third parties.
19. **Current claims are dated.** The catalogue and profiles can change.
20. **Search traffic never justifies unsafe generation or misleading validation.**

---

## 8. Scope and non-goals

### 8.1 Launch scope

- identify and view `camt.052`, `camt.053`, and `camt.054`;
- support selected current and archived namespaces;
- local exact-version XSD validation;
- semantic diagnostics;
- balance and transaction-summary checks;
- `camt.053` to CSV, Excel, and JSON;
- CSV/Excel to clearly labelled user-generated `camt.053`;
- MT940 to `camt.053` with assumptions and loss report;
- `camt.052` and `.054` viewing;
- safe repair of structural issues;
- anonymisation/redaction;
- original XML and raw view;
- public tool, format, and guide pages.

### 8.2 Non-goals at launch

- bank connectivity;
- Swift network access;
- payment initiation;
- account aggregation;
- transaction execution;
- bank credential storage;
- cloud statement storage;
- user accounts;
- tax, accounting, or financial advice;
- PDF/OCR statement extraction;
- support for every CAMT message;
- automatic bank/ERP submission;
- remote schema loading;
- signature creation;
- bank impersonation;
- guarantee of importer compatibility;
- remote account or party enrichment;
- hosted financial-file API.

### 8.3 Future scope after evidence

- `camt.060`;
- `camt.086`;
- folder processing;
- desktop app;
- CLI/CI validation;
- reusable profile packs;
- signature verification with an explicit trust store;
- enterprise support;
- broader ISO 20022 product only if it deserves a separate domain.

---

## 9. Competitive landscape and differentiation

### 9.1 Common weaknesses in generic converters

- one row per `Ntry` even when several `TxDtls` exist;
- no explanation of hierarchy;
- floating-point amount handling;
- no exact namespace/version display;
- “valid XML” presented as “valid CAMT”;
- remote uploads of sensitive data;
- no original-file preservation;
- no AppHdr consistency check;
- no balance selection logic;
- no pending/booked distinction;
- no conversion loss report;
- no unknown/supplementary data preservation;
- generic “ERP compatible” marketing without evidence;
- no safeguards around signed XML.

### 9.2 CAMT Tools differentiation

- isolated no-upload workspace;
- current/archive version registry;
- exact XSD validation;
- semantic and reconciliation layers;
- entry and transaction-detail export modes;
- exact decimal arithmetic;
- balance-type-aware checks;
- reference, party, remittance, and bank-code explorers;
- AppHdr/wrapper/signature detection;
- transparent MT940 mapping;
- original XML and change report;
- fixture library;
- public compatibility evidence;
- standards-backed content;
- accessible, fast, no-account flow.

### 9.3 Defensible assets

- multi-version adapters;
- local schema catalogue;
- exact financial model;
- reconciliation engine;
- schema diff reports;
- open synthetic fixture library;
- CAMT/MT940 mapping matrix;
- bank transaction code explorer;
- compatibility lab;
- no-network privacy proof;
- strong topical authority.

---



## 10. Information architecture and URL plan

### 10.1 URL rules

- canonical apex: `https://camttools.com`;
- `www` redirects permanently to apex;
- HTTP redirects to HTTPS;
- lowercase, hyphenated paths without trailing slash;
- undotted identifiers in slugs, dotted identifiers in titles/copy;
- no separate pages for `camt053`, `camt-053`, and `camt.053` variants;
- no account IDs, filenames, message IDs, filters, or mappings in URLs;
- every indexable page provides static/server-rendered useful content;
- preview deployments return noindex headers;
- the workspace never enters the sitemap.

### 10.2 Planned routes

| Route | Purpose | Index | Notes |
| --- | --- | --- | --- |
| / | CAMT Workspace and homepage | Index | General CAMT viewer/workspace intent |
| /tools | All tools | Index | Directory and categories |
| /viewer | Auto-detect CAMT viewer | Index | General viewer |
| /camt053-viewer | camt.053 statement viewer | Index | Statement-specific |
| /camt052-viewer | camt.052 report viewer | Index | Report-specific |
| /camt054-viewer | camt.054 notification viewer | Index | Notification-specific |
| /camt-analyzer | Message/data analyzer | Index | Summary and quality |
| /camt-validator | Combined validator | Index | XML/XSD/semantic layers |
| /camt-xsd-validator | Exact-schema validator | Index | XSD intent |
| /repair-camt | CAMT repair | Index | Safe structural fixes |
| /camt053-to-csv | camt.053 to CSV | Index | Primary conversion |
| /camt053-to-excel | camt.053 to XLSX | Index | Workbook |
| /camt053-to-json | camt.053 to JSON | Index | Developer/data |
| /csv-to-camt053 | CSV to user-generated camt.053 | Index | Mapped generation |
| /excel-to-camt053 | Excel to user-generated camt.053 | Index | Mapped generation |
| /mt940-to-camt053 | MT940 to camt.053 | Index | Migration |
| /camt053-to-mt940 | camt.053 to MT940 | Index | Lossy legacy export |
| /camt052-to-csv | camt.052 to CSV | Index | Report export |
| /camt054-to-csv | camt.054 to CSV | Index | Notification export |
| /balance-checker | Balance reconciliation | Index | Financial validation |
| /transaction-explorer | Entry/detail explorer | Index | Search/filter |
| /reference-extractor | Payment reference extraction | Index | References |
| /party-extractor | Party/counterparty extraction | Index | Parties |
| /iban-bic-extractor | Identifier extraction | Index | Accounts/agents |
| /bank-transaction-codes | Code explorer | Index | ISO/proprietary codes |
| /remittance-explorer | Remittance explorer | Index | Structured/unstructured |
| /compare-camt | Compare CAMT files | Index | Differences |
| /split-camt | Split CAMT | Index | Account/statement/entry |
| /camt-anonymizer | Anonymiser | Index | Privacy/testing |
| /camt-redactor | Redactor | Index | Safe sharing |
| /formats/camt052 | camt.052 reference | Index | Format hub |
| /formats/camt053 | camt.053 reference | Index | Format hub |
| /formats/camt054 | camt.054 reference | Index | Format hub |
| /formats/iso20022-camt | CAMT family reference | Index | Scope |
| /versions | Version matrix | Index | Namespace support |
| /compatibility | Compatibility lab | Index | Evidence |
| /samples | Synthetic fixtures | Index | Trust/testing |
| /guides | Guide library | Index | Content hub |
| /how-it-works | Local-processing explanation | Index | Trust |
| /privacy | Privacy | Index | Legal/trust |
| /security | Security | Index | Architecture/disclosure |
| /editorial-policy | Editorial/testing policy | Index | Quality |
| /changelog | Product changes | Index | Accountability |
| /search | Internal search | Noindex | User utility only |
| app.camttools.com/* | Private workspace | Noindex | Application shell |

### 10.3 Canonical redirects

| Variant | Canonical action |
|---|---|
| `/camt-053-to-csv` | Redirect to `/camt053-to-csv` |
| `/camt.053-to-csv` | Redirect to `/camt053-to-csv` |
| `/camt-xml-viewer` | Redirect to `/viewer` |
| `/camt053-validator` | Use `/camt-validator` unless workflow is materially different |
| Uppercase paths | Redirect to lowercase |
| Query parameters | Self-canonical to clean route; excluded from sitemap |
| `www`/HTTP | Redirect to apex HTTPS |

### 10.4 Navigation

Primary:

- Workspace
- Convert
- Validate
- Analyze
- Privacy
- Formats
- Guides

Utility:

- All tools
- Versions
- Samples
- Compatibility
- How it works
- Security

Do not put 50 keyword links in the footer.

---



## 11. Complete product catalogue

### Priorities

- **P0:** credible launch requirement.
- **P0/P1:** launch if it does not delay correctness.
- **P1:** high-value expansion.
- **P2:** differentiated/profile/research work.
- **P3:** business, desktop, CLI, or broader-message direction.

| Category | Capability | Priority | Scope |
| --- | --- | --- | --- |
| Workspace | CAMT Workspace | P0 | Open, inspect, validate, reconcile, transform, and export |
| View | CAMT Viewer | P0 | Auto-detect .052/.053/.054 and version |
| Analyze | CAMT Analyzer | P0 | Accounts, balances, entries, references, parties, codes |
| Validate | CAMT Validator | P0 | XML, identification, XSD, semantic, reconciliation |
| Validate | CAMT XSD Validator | P0 | Exact local schema validation |
| Repair | Repair CAMT XML | P0 | Safe repairs and change report |
| Convert | camt.053 to CSV | P0 | Entry/detail/wide/normalised exports |
| Convert | camt.053 to Excel | P0 | Multi-sheet workbook |
| Convert | camt.053 to JSON | P0 | Normalised and preservation-aware JSON |
| Convert | CSV to camt.053 | P0 | Mapped user-generated statement |
| Convert | Excel to camt.053 | P0 | Mapped user-generated statement |
| Migration | MT940 to camt.053 | P0 | Mapping and loss report |
| Analyze | Balance Checker | P0 | Balance-type-aware reconciliation |
| Analyze | Transaction Explorer | P0 | Entry and transaction-detail tables |
| View | camt.052 Viewer | P0 | Pending/booked account report |
| View | camt.054 Viewer | P0 | Debit/credit notification |
| Privacy | CAMT Anonymizer | P0/P1 | Structure-preserving synthetic replacement |
| Extract | Reference Extractor | P1 | EndToEndId, TxId, UETR, mandate, service refs |
| Extract | Party Extractor | P1 | Debtor, creditor, ultimate parties, owners |
| Extract | IBAN/BIC Extractor | P1 | Account/agent identifiers |
| Analyze | Bank Transaction Code Explorer | P1 | Domain/family/subfamily/proprietary |
| Analyze | Remittance Explorer | P1 | Structured/unstructured remittance |
| Analyze | Charges and Interest Explorer | P1 | Charges, tax, interest, FX |
| Convert | camt.052 to CSV | P1 | Account-report export |
| Convert | camt.054 to CSV | P1 | Notification export |
| Convert | CAMT to Excel | P1 | Auto-detect family |
| Convert | camt.053 to MT940 | P1 | Lossy legacy export |
| Organize | Split CAMT | P1 | By account, statement/report, date, entry |
| Compare | Compare CAMT Files | P1 | Message, balance, entry, reference diffs |
| Clean | Duplicate Transaction Finder | P1 | Evidence-based possible duplicates |
| Clean | CAMT Cleaner | P1 | Empty optional nodes and quality diagnostics |
| Privacy | CAMT Redactor | P1 | Remove selected sensitive classes |
| Privacy | Metadata Inspector | P1 | IDs, timestamps, software, signatures |
| Developer | CAMT XML Formatter | P1 | Safe pretty/minify |
| Developer | Namespace Detector | P1 | Family/version detection |
| Developer | Fixture Library | P1 | Synthetic valid/invalid examples |
| Developer | Schema Diff | P2 | Compare official versions |
| Migration | MT940 vs camt.053 Mapper | P1 | Field mapping and losses |
| Migration | CAMT Version Converter | P2 | Explicit supported pairs only |
| Platform | ERP Import Profiles | P2 | Evidence-backed target rules |
| Platform | Accounting CSV Profiles | P2 | Documented layouts |
| Business | Saved Mapping Templates | P2 | Local-only first |
| Business | Batch Folder Converter | P3 | Desktop/File System Access |
| Business | CLI Validator/Converter | P3 | CI and treasury workflows |
| Business | Profile Pack Manager | P3 | Versioned bank/ERP rules |
| Standards | camt.060 Viewer | P3 | Account reporting request |
| Standards | camt.086 Viewer | P3 | Bank services billing |

A new indexable tool page requires a distinct job, working tool state, unique content, explicit input/output, hierarchy/loss explanation, sample, sources, and useful internal links.

---

## 12. Launch scope and release priorities

### Minimum public launch

1. CAMT Workspace
2. CAMT Viewer
3. CAMT Analyzer
4. CAMT Validator
5. CAMT XSD Validator
6. CAMT Repair
7. `camt.053` to CSV
8. `camt.053` to Excel
9. `camt.053` to JSON
10. CSV to user-generated `camt.053`
11. Excel to user-generated `camt.053`
12. MT940 to `camt.053`
13. Balance Checker
14. Transaction Explorer
15. `camt.052` Viewer
16. `camt.054` Viewer
17. CAMT Anonymizer or Redactor
18. public version matrix
19. synthetic fixture library
20. ten tested guides
21. privacy, security, editorial, legal, and compatibility pages

### Build sequence

**Foundation:** byte safety, encoding, streaming XML, namespace registry, schemas, preservation tree.

**Financial model:** accounts, balances, entries, transaction details, references, parties, codes, exact decimals.

**Validation:** XSD, semantic rules, AppHdr consistency, balance reconciliation, pagination, duplicates.

**Conversion:** CSV, XLSX, JSON, generation, MT940 migration.

**Acquisition:** tool pages, references, guides, sitemaps, Search Console, Bing, IndexNow.

### Launch gate

Do not launch until:

- no known silent sign or precision error;
- no known entry/detail double counting;
- exact-version validation works;
- original file is recoverable;
- conversion losses are reported;
- no-network processing test passes;
- security and accessibility reviews pass;
- current official sources are incorporated.

---


## 13. Flagship CAMT Workspace specification

### 13.1 Empty state

The workspace offers:

- **Open CAMT XML file**;
- standard file input;
- drag-and-drop;
- paste XML for synthetic/redacted data;
- synthetic sample picker;
- privacy explanation;
- supported families and versions;
- browser/file-size guidance;
- links to format references.

### 13.2 Input handling

P0 inputs:

- `.xml`;
- `.camt` where used;
- extensionless XML after content inspection;
- UTF-8 and UTF-16 with valid BOM/declaration;
- selected legacy encodings only after user confirmation;
- bare ISO 20022 `<Document>`;
- AppHdr plus Document in an envelope;
- common wrappers containing one or more Documents;
- multiple statements/reports/notifications in one business message.

Do not trust extension, MIME type, filename, schemaLocation, or XML declaration without checking bytes and structure.

### 13.3 Detection summary

Show:

- XML safety/well-formedness;
- decoded encoding;
- wrapper and Document path;
- namespace URI;
- exact message identifier;
- family and version;
- current/archive/unknown status;
- local XSD availability;
- AppHdr presence and consistency;
- digital-signature presence;
- statement/report/notification count;
- account and currency count;
- entry and transaction-detail counts;
- file size;
- diagnostic summary.

### 13.4 Views

#### Overview

- message ID and creation timestamp;
- sender and receiver from AppHdr where present;
- pagination;
- container IDs and reporting periods;
- account identifiers, names, owners, and servicers;
- balances by type and date;
- credit/debit totals at the entry level;
- status distribution;
- code distribution;
- reference completeness;
- validation levels;
- reconciliation results.

#### Message tree

```text
Envelope
├── AppHdr
└── Document
    └── BkToCstmrStmt / BkToCstmrAcctRpt / BkToCstmrDbtCdtNtfctn
        ├── GrpHdr
        ├── Statement / Report / Notification 1
        │   ├── Account
        │   ├── Balances
        │   ├── Entries
        │   │   ├── Entry 1
        │   │   │   └── Entry Details
        │   │   │       └── Transaction Details 1..n
        │   │   └── Entry 2
        │   └── Supplementary Data
        └── Statement / Report / Notification 2
```

#### Entry table

Configurable columns:

- container ID;
- account;
- currency;
- entry sequence;
- entry reference;
- account-servicer reference;
- amount;
- credit/debit indicator;
- signed amount;
- reversal indicator;
- status;
- booking date;
- value date;
- bank transaction code;
- number of transaction details;
- primary counterparty;
- primary remittance;
- warning count.

Use virtualised rows.

#### Transaction-detail table

Columns:

- parent entry local ID;
- transaction-detail sequence;
- detail amount/currency;
- instructed/counter-value/equivalent amounts;
- references;
- debtor/creditor;
- related accounts and agents;
- remittance;
- purpose;
- mandate;
- charges;
- FX information;
- warnings.

The UI must visually and semantically show that these rows are children of account entries.

#### Balance view

- balance type code or proprietary type;
- amount and currency;
- credit/debit indicator;
- signed amount;
- date/date-time;
- availability/credit line;
- code definition and snapshot date;
- whether selected for a reconciliation equation;
- warnings.

#### Raw XML

- safe text rendering;
- syntax highlighting without HTML execution;
- line numbers;
- search;
- jump from diagnostic;
- collapsed large text values;
- preservation of original bytes;
- raw editing disabled at launch or behind an advanced warning;
- no automatic prettification for signed files.

#### Diagnostics

Separate:

- XML safety/well-formedness;
- identification/namespace;
- XSD;
- semantic;
- reconciliation;
- profile/compatibility;
- privacy;
- conversion loss.

### 13.5 Local search and filters

- text search;
- account;
- currency;
- amount range;
- date range;
- booking/value date;
- credit/debit;
- reversal;
- status;
- balance type;
- code domain/family/subfamily;
- reference presence;
- party/account;
- remittance;
- warnings only;
- aggregate entries;
- multiple transaction details.

Never place search terms or financial values in URL state.

### 13.6 Changes and undo

- original file always downloadable;
- command-based undo/redo;
- compare original/current;
- local path-based change report;
- reset confirmation;
- signature invalidation warning;
- deterministic output;
- no tracking property inserted;
- no mutation in viewer-only mode.

### 13.7 Export panel

Outputs:

- original XML;
- repaired/normalised XML;
- entry CSV;
- transaction-detail CSV;
- wide CSV;
- normalised CSV ZIP;
- Excel workbook;
- normalised JSON;
- diagnostics report;
- reconciliation report;
- redacted/anonymised XML.

Options:

- selected accounts/containers/entries;
- include raw fragments;
- include diagnostics;
- spreadsheet-safe strings;
- output filename;
- pretty-print policy;
- local SHA-256 report;
- sensitive-field exclusions.

Before download show:

- output hierarchy;
- row/record counts;
- omitted fields;
- unresolved warnings;
- signature impact;
- generated/transformed provenance;
- estimated size.

---

## 14. Detailed core-tool requirements

### 14.1 CAMT Viewer

**Purpose:** open a file without modifying it.

**Must:**

- detect `camt.052`, `.053`, and `.054`;
- detect namespace version;
- display wrapper/AppHdr;
- show raw and financial views;
- open recoverable malformed XML with warnings;
- never resolve external resources;
- never infer a bank profile silently;
- preserve unknown and supplementary nodes;
- allow original download;
- work offline after asset load.

### 14.2 CAMT Analyzer

Report:

- exact message/version;
- XML declaration and encoding;
- schemaLocation values without fetching;
- accounts/currencies;
- balances by type;
- entries by status and sign;
- transaction-detail count;
- aggregate-entry count;
- reference coverage;
- party/agent coverage;
- remittance modes;
- code distribution;
- unknown/supplementary data;
- signatures;
- diagnostics.

Do not use the phrase “total transactions” without specifying Entry or Transaction Detail level.

### 14.3 CAMT Validator

The result must show independent statuses for:

| Layer | Meaning |
|---|---|
| XML | Safe, well-formed XML |
| Identification | Known message family/version/root |
| XSD | Exact schema validation |
| Semantic | Cross-field and data-quality rules |
| Reconciliation | Balance and summary checks |
| Profile | Selected bank/market/ERP usage rules |
| Compatibility | Dated test with named importer |

Every diagnostic needs a stable code, severity, source line/path, context, source reference, safe-fix status, and privacy-safe copy form.

### 14.4 CAMT XSD Validator

- choose schema from namespace/root, not filename;
- compare AppHdr `MsgDefIdr`;
- use local immutable schema pack;
- no remote imports/includes;
- no DTD/entities;
- worker-based WASM validator;
- time/memory limits;
- source locations where possible;
- exact schema checksum/version in report.

### 14.5 CAMT Repair

Safe candidates after preview:

- line-ending normalisation;
- encoding declaration correction after confirmed decoding;
- harmless whitespace outside root;
- missing final newline;
- unambiguous namespace-prefix declaration repair without changing URI;
- empty optional nodes only where semantically safe;
- deterministic same-version formatting;
- AppHdr/Document mismatch correction only with explicit evidence and consent.

Risky actions are off:

- change message version;
- change amount/sign/date;
- invent balances;
- invent account/agent data;
- map proprietary codes;
- collapse hierarchy;
- delete signatures;
- create mandatory values from guesses.

Every output includes a change report and original backup.

### 14.6 `camt.053` to CSV

Offer:

1. one row per Entry;
2. one row per Transaction Detail with parent context;
3. wide Entry rows with indexed child fields;
4. normalised related CSV tables.

Must preserve:

- exact amount strings;
- currency;
- credit/debit;
- booking/value dates;
- references;
- code hierarchy;
- party and agent hierarchy;
- remittance;
- child-parent IDs;
- warnings;
- explicit omitted-field report.

Must prevent CSV formula injection in spreadsheet-safe mode.

### 14.7 `camt.053` to Excel

Default sheets:

- Overview;
- Statements;
- Accounts;
- Balances;
- Entries;
- Transactions;
- References;
- Parties;
- Agents;
- Remittance;
- Charges;
- Codes;
- Diagnostics;
- Metadata.

Identifiers are text. No macros. Exact amount text remains available even if a numeric cell is also produced.

### 14.8 `camt.053` to JSON

Two modes:

- **normalised financial JSON** for ordinary users/developers;
- **preservation-aware JSON** containing namespace, raw paths, unknown nodes, and lexical values.

The selected model must be named and versioned. Do not imply the normalised JSON is an ISO standard representation.

### 14.9 CSV to `camt.053`

This generates a **user-created test/migration message**, not a bank-issued statement.

Require or confirm:

- target message version;
- message and statement IDs;
- creation time;
- account ID/type/currency;
- opening/closing balance or derivation rule;
- booking/value dates;
- amount and currency;
- debit/credit interpretation;
- status;
- transaction-code strategy;
- references;
- remittance;
- row grouping into Entries and Transaction Details.

Do not invent bank references, BICs, authentic signatures, legal sequence numbers, or official balances.

### 14.10 Excel to `camt.053`

Additional requirements:

- select worksheet/header row;
- never execute formulas or macros;
- use displayed/raw cell policy explicitly;
- preserve IDs and phone-like numeric strings as text;
- map date cells with timezone/date-only preview;
- combine sheets only after user selection;
- validate generated XML.

### 14.11 Balance Checker

- list balance candidates by code/date/currency;
- suggest, never silently force, opening/closing pair;
- select entry statuses;
- keep currencies separate;
- exact equation;
- included/excluded entries;
- debit/credit subtotals;
- exact difference;
- profile/tolerance;
- export reconciliation report.

### 14.12 Transaction Explorer

- separate Entry and TxDtls tabs;
- parent-child navigation;
- local search/filter;
- reference and party drill-down;
- aggregate-entry warning;
- no double-count total;
- CSV export at selected level;
- virtualisation and cancellation.

### 14.13 `camt.052` Viewer

- pending/booked distinction;
- reporting period;
- sequence/pagination;
- balance timeline;
- status filters;
- projected versus booked analysis only when explicit;
- account report CSV/Excel later.

### 14.14 `camt.054` Viewer

- notification context;
- debit/credit entries;
- references/remittance;
- notification timing;
- related message IDs;
- local comparison to a later `camt.053` only as evidence-based matching.

### 14.15 MT940 to `camt.053`

- parse source using a documented MT940 profile;
- map fields visibly;
- require user-supplied data where CAMT requires more information;
- never fabricate party/agent details;
- exact balance mapping;
- preserve `:86:` as structured remittance only when profile supports it;
- XSD validate output;
- provenance/loss report;
- link to MT940Tools.com for deep MT940 analysis.

### 14.16 `camt.053` to MT940

- explicit target profile;
- warn that CAMT is richer;
- never silently collapse multiple TxDtls;
- sidecar loss report;
- character-set constraints;
- separately validate MT940 output;
- no claim that result came from a bank.

### 14.17 CAMT Anonymizer

Structure-preserving replacement:

- account IDs/IBANs;
- BICs and clearing IDs;
- names;
- addresses;
- message/statement/reference IDs;
- remittance;
- amounts optionally transformed consistently;
- dates optionally shifted consistently;
- preserve formats, lengths, check-digit validity only where safely generated;
- deterministic local seed option;
- no original/replacement map transmitted;
- output remains clearly synthetic.

### 14.18 CAMT Redactor

Let the user remove/replace by privacy class:

- account identifiers;
- parties;
- addresses;
- agents;
- unique references;
- amounts;
- remittance;
- metadata;
- supplementary data.

Preview all removed paths. Revalidate output. Explain when removal makes the message XSD-invalid.

---

## 15. CAMT standards and interoperability requirements

### 15.1 Primary sources

Implement from official ISO 20022 message definitions, XSDs, Message Definition Reports, usage guidelines, and external code sets. Vendor pages may support compatibility research but do not override the standard.

### 15.2 Current catalogue

At 12 August 2026, the current catalogue showed:

- `camt.052.001.14` — BankToCustomerAccountReportV14;
- `camt.053.001.14` — BankToCustomerStatementV14;
- `camt.054.001.14` — BankToCustomerDebitCreditNotificationV14.

This is a dated fact. Recheck before implementation and every major release.

### 15.3 Core business roots

- `Document/BkToCstmrAcctRpt`;
- `Document/BkToCstmrStmt`;
- `Document/BkToCstmrDbtCdtNtfctn`.

Namespace URI, not prefix, is authoritative.

### 15.4 Typical high-level blocks

- `GrpHdr`;
- one or more `Rpt`, `Stmt`, or `Ntfctn`;
- optional `SplmtryData`;
- optional outer envelope;
- optional Business Application Header;
- possible signature.

### 15.5 Version adapters

Element names, choices, types, multiplicities, and code references can change. Therefore:

- a generic XML layer preserves the source;
- exact-version adapters map to the canonical model;
- exact-version serializers generate XML;
- XSDs remain immutable;
- unknown versions do not use nearest adapter silently;
- public examples state their version.

### 15.6 AppHdr

Where present, extract:

- sender;
- receiver;
- business message ID;
- message definition ID;
- business service;
- creation date;
- copy/duplicate indicators;
- signature metadata.

A mismatch between `MsgDefIdr` and the Document namespace is high severity.

### 15.7 XML signatures

At launch:

- detect;
- show metadata;
- do not claim verification;
- do not fetch certificates/revocation;
- preserve original bytes;
- warn that formatting/editing invalidates signature;
- never leave a modified output looking cryptographically valid;
- do not create signatures.

### 15.8 Supplementary data

- preserve raw;
- do not execute external schemas;
- report namespace/path/size;
- allow profile parsing only after review;
- never fetch schemaLocation;
- include loss status.

### 15.9 External code sets

Maintain dated local snapshots for:

- bank transaction codes;
- balance types;
- currencies and other referenced code sets;
- profile-specific codes where permitted.

Always show raw code if description is unknown.

### 15.10 MT940 interoperability

Potential mappings include:

| MT940 | CAMT |
|---|---|
| `:20:` | message/statement reference by profile |
| `:25:` | account ID |
| `:28C:` | statement/sequence context |
| `:60F:`/`:60M:` | opening balance type |
| `:61:` | Entry |
| `:86:` | remittance/additional info by profile |
| `:62F:`/`:62M:` | closing balance |
| `:64:` | available balance |
| `:65:` | forward available balance |

Every mapping records whether it is direct, profile-based, user-supplied, proprietary, or omitted.

---

## 16. Canonical data model and exact decimal arithmetic

### 16.1 Two representations

Maintain:

1. namespace-aware preservation tree;
2. canonical financial model.

Never discard the preservation tree after normalisation.

### 16.2 Suggested model

```ts
type CamtFamily = "camt.052" | "camt.053" | "camt.054" | "unknown";

interface CamtDocument {
  source: SourceFileMetadata;
  xml: PreservedXmlDocument;
  envelope?: CamtEnvelope;
  appHeader?: BusinessApplicationHeader;
  message: CamtBusinessMessage;
  diagnostics: Diagnostic[];
  dirty: boolean;
}

interface CamtBusinessMessage {
  messageId: string;
  family: CamtFamily;
  version: number | null;
  namespaceUri: string;
  groupHeader?: CamtGroupHeader;
  containers: CamtContainer[];
  supplementaryData: PreservedXmlNode[];
}

interface CamtContainer {
  localId: string;
  kind: "report" | "statement" | "notification";
  id: string;
  pagination?: Pagination;
  electronicSequenceNumber?: string;
  legalSequenceNumber?: string;
  creationDateTime?: IsoTemporal;
  period?: DateTimePeriod;
  account: CashAccount;
  balances: CamtBalance[];
  entries: CamtEntry[];
  transactionSummary?: TransactionSummary;
  unknownNodes: PreservedXmlNode[];
}

interface CamtEntry {
  localId: string;
  entryReference?: string;
  amount: Money;
  creditDebitIndicator: "CRDT" | "DBIT" | string;
  reversalIndicator?: boolean;
  status: CodeOrProprietary;
  bookingDate?: IsoTemporal;
  valueDate?: IsoTemporal;
  accountServicerReference?: string;
  bankTransactionCode?: BankTransactionCode;
  entryDetails: CamtEntryDetails[];
  sourcePath: string;
}

interface CamtTransactionDetails {
  localId: string;
  references: TransactionReferences;
  amountDetails?: AmountDetails;
  relatedParties?: RelatedParties;
  relatedAgents?: RelatedAgents;
  remittance?: RemittanceInformation;
  bankTransactionCode?: BankTransactionCode;
  sourcePath: string;
  unknownNodes: PreservedXmlNode[];
}

interface Money {
  currency: string;
  decimal: ExactDecimal;
  originalText: string;
}

interface ExactDecimal {
  unscaled: bigint;
  scale: number;
}
```

### 16.3 Exact arithmetic

Never use JavaScript `Number` for balance math.

- parse lexical amount into unscaled `BigInt` + scale;
- retain original text;
- align scales before addition;
- require matching currency;
- use explicit rounding only for multiplication/division;
- separate display formatting from stored precision;
- preserve exact amount text in CSV/XLSX.

### 16.4 Sign handling

- `CRDT` -> positive canonical amount;
- `DBIT` -> negative canonical amount;
- unknown/proprietary -> unsigned until mapped.

`RvslInd` means the entry is the result of a reversal. Do **not** invert the amount a second time merely because the flag is true. Use `CdtDbtInd` for posting direction and treat reversal as semantic information unless a tested profile says otherwise.

### 16.5 Currency

- no arithmetic across currencies;
- no live FX lookup;
- separate totals by currency;
- preserve account, entry, instructed, and counter-value currencies;
- unknown/historic currency remains visible;
- currency validation never changes the source silently.

### 16.6 Hierarchy

An Entry can be an aggregate containing several Transaction Details. The model and exports must never:

- make each TxDtls look like a separate booked entry without context;
- sum parent and children together;
- assume detail sums equal the entry;
- discard batch/group information;
- omit the parent relation.

### 16.7 Temporal values

Preserve:

- date versus date-time choice;
- lexical value;
- timezone offset;
- local date where no timezone exists;
- parsed instant only where unambiguous.

Do not turn date-only values into midnight UTC.

---

## 17. Secure parser, XSD, and serializer architecture

### 17.1 Pipeline

```text
bytes
 -> size/safety gate
 -> BOM and XML declaration
 -> strict decoding
 -> forbidden XML construct scan
 -> streaming namespace-aware parse
 -> wrapper/AppHdr/Document detection
 -> namespace registry lookup
 -> preservation tree
 -> version adapter
 -> canonical financial model
 -> XSD validation
 -> semantic validation
 -> reconciliation
 -> views and exports
```

### 17.2 Parser requirements

- streaming/SAX-style;
- namespace-aware;
- Web Worker;
- no external entity resolution;
- reject DTD and ENTITY declarations;
- disable XInclude;
- bounded depth;
- bounded attributes per element;
- bounded text-node length;
- bounded total nodes;
- cancellation;
- source line/column where possible;
- no HTML fallback;
- no regex-only XML parsing;
- no network request.

### 17.3 Encoding

1. inspect BOM;
2. inspect XML declaration;
3. attempt strict decode;
4. report mismatch;
5. offer candidate legacy decoding locally if necessary;
6. retain original bytes;
7. generate UTF-8 by default.

### 17.4 Namespace/version registry

```ts
interface CamtSchemaRecord {
  messageId: string;
  family: CamtFamily | string;
  version: number;
  namespaceUri: string;
  businessRoot: string;
  status: "current" | "archived" | "unknown";
  officialSourceUrl: string;
  xsdLocalPath?: string;
  xsdSha256?: string;
  adapterId?: string;
  support: "full" | "view" | "validate-only" | "unsupported";
}
```

Detection uses namespace URI, business root, and AppHdr consistency. It does not use filename.

### 17.5 XSD engine

Use an audited WASM XSD validator with:

- local immutable schemas;
- local XML catalogue;
- no remote include/import;
- no DTD/entities;
- worker isolation;
- time/memory limits;
- schema checksums;
- licence review;
- exact schema ID in report.

### 17.6 Semantic rules

Examples:

- amount/currency required;
- account ID choice populated;
- date ranges ordered;
- balance type choice populated;
- `CdtDbtInd` present where required;
- message/statement IDs unique where expected;
- AppHdr and Document agree;
- pagination coherent;
- proprietary code has value/issuer where required;
- placeholder references identified;
- currency relationships flagged;
- unsupported supplementary data preserved;
- aggregate detail consistency reported.

### 17.7 Serializer modes

- **Preserve:** reuse untouched source representation where safe.
- **Normalise same version:** deterministic same-version XML.
- **Repair:** selected safe changes.
- **Generate:** user-created message from mapped data.
- **Version conversion:** explicit supported pair with loss report.

### 17.8 Serializer rules

- exact namespace;
- exact version element order/choices;
- XML escaping;
- UTF-8;
- exact amounts;
- deterministic prefix policy for generated XML;
- no DTD;
- no signature generation;
- preserve unknown data where permitted;
- validate final generated output;
- pretty-print only when safe;
- never imply modified signature validity.

---

## 18. Validation, balance checking, and reconciliation

### 18.1 Validation levels

The interface displays independent outcomes:

- XML safety/well-formedness;
- message identification;
- exact XSD;
- semantic;
- reconciliation;
- selected profile;
- tested target compatibility.

### 18.2 Diagnostic model

Each finding includes:

- stable code;
- layer;
- severity;
- message;
- source line/column;
- local path;
- message/container/entry context;
- standards/profile source;
- safe-fix status;
- privacy-safe copied form.

### 18.3 Balance model

Store:

- type code/proprietary value;
- subtype where supported;
- amount/currency;
- credit/debit indicator;
- signed value;
- date/date-time;
- availability;
- credit-line details;
- source path;
- code definition snapshot.

### 18.4 Reconciliation equation

For a chosen account, currency, date range, balance types, and booked-status set:

```text
opening signed balance
+ sum(signed included entry amounts)
= closing signed balance
```

Show:

- opening candidate;
- closing candidate;
- included entries;
- excluded entries/reasons;
- debit total;
- credit total;
- exact difference;
- tolerance/profile;
- warning/confidence.

### 18.5 Multiple candidates

Never silently choose among several plausible balances. Suggest and let the user confirm.

### 18.6 Pending entries

For `camt.052`, pending entries are excluded from booked reconciliation by default. A projected analysis is a separate, explicit mode.

### 18.7 Transaction summaries

Where present, compare reported:

- number of entries;
- debit count/amount;
- credit count/amount;

against the correct Entry-level computed totals. Do not compare a parent-entry summary to child TxDtls totals without an explicit rule.

### 18.8 Detail consistency

A child-detail amount sum can differ from parent Entry amount because of aggregation, charges, FX, and amount-type differences. Report it as a consistency observation, not automatically a schema error.

### 18.9 Duplicates

Evidence may include:

- account-servicer reference;
- entry reference;
- TxId;
- EndToEndId;
- UETR;
- amount/date/account;
- parties/remittance.

No automatic deletion. Explain why records are grouped.

---

## 19. Conversion architecture

### 19.1 CSV output modes

**Entry CSV:** one row per account Entry.

**Transaction CSV:** one row per TxDtls with parent Entry context.

**Wide CSV:** one row per Entry with indexed child fields, subject to limits.

**Normalised ZIP:** related tables:

- messages;
- containers;
- accounts;
- balances;
- entries;
- transaction details;
- references;
- parties;
- agents;
- remittance;
- charges;
- amount details;
- codes;
- supplementary data;
- diagnostics.

### 19.2 Spreadsheet safety

- UTF-8;
- optional BOM;
- identifiers as text;
- preserve leading zeros;
- ISO dates;
- exact amount text;
- formula-sensitive neutralisation in safe mode;
- separate importer-preserving mode with warning;
- proper multiline quoting;
- no macros;
- no formula execution from uploaded workbooks.

### 19.3 Excel workbook

Sheets:

- Overview;
- Statements/Reports/Notifications;
- Accounts;
- Balances;
- Entries;
- Transactions;
- References;
- Parties;
- Agents;
- Remittance;
- Charges;
- Codes;
- Diagnostics;
- Metadata.

Use stable local relationship IDs. Make hierarchy explicit.

### 19.4 JSON

- normalised financial model;
- preservation-aware model;
- named schema/version;
- unknown data/loss status;
- exact decimal as strings plus structured representation;
- no invented ISO JSON standard.

### 19.5 CSV/Excel to CAMT

Requires explicit mapping and assumptions. Generated file is user-created.

Do not invent:

- bank authentication;
- BICs;
- official references;
- legal sequence;
- closing balance;
- transaction codes;
- signatures;
- missing parties/agents.

Generated output must pass selected XSD, reopen in workspace, and include a provenance report.

### 19.6 MT940 migration

Maintain a machine-readable mapping table with statuses:

- direct;
- bank-profile;
- user-supplied;
- proprietary fallback;
- omitted;
- not representable.

### 19.7 Loss report

Every transformation reports:

- source and target model/version;
- fields preserved;
- fields transformed;
- fields omitted;
- hierarchy changes;
- generated IDs;
- assumptions;
- profile rules;
- validation status;
- signature effect;
- local original/output SHA-256 where selected.

---

## 20. Compatibility-profile framework

### 20.1 Profile types

- ISO base schema;
- market usage guideline;
- bank export profile;
- ERP importer profile;
- accounting CSV profile;
- internal mapping profile.

### 20.2 Evidence record

```yaml
profile_id: example-target-camt053-v1
profile_type: erp-import
message_id: camt.053.001.08
tested_at: YYYY-MM-DD
target_product: Product
target_version: Version/build
source_documents:
  - official URL
fixtures:
  - basic-statement
  - multiple-details
  - unicode-parties
  - charges-remittance
results:
  import_success: true
  balances_preserved: true
  multiple_details_preserved: partial
known_issues:
  - exact limitation
reviewer: name
```

### 20.3 Claim rules

Allowed:

- “Validated against `camt.053.001.08` XSD.”
- “Tested with Product X version Y on date Z.”
- “This profile requires proprietary code P.”

Not allowed:

- “works with all banks”;
- “compatible with every SAP version”;
- “Swift certified”;
- “ISO approved converter.”

### 20.4 Local profile storage

- local IndexedDB only after opt-in;
- export/import as validated JSON;
- versioned;
- no embedded real statement values by default;
- visible clear-all;
- no server sync at launch.

---


## 21. User-experience specification

### 21.1 Experience goal

CAMT files are difficult because the user sees dense XML while the business meaning is spread across nested statements, entries, transaction details, references, parties, balances, agents, charges, and codes. The interface must translate that structure without pretending the file is simpler than it is.

A first-time user should be able to answer these questions within one minute:

- What CAMT message type and version is this?
- How many reports, statements, notifications, accounts, entries, and transaction details are present?
- What period does the file cover?
- What are the opening and closing balances, where supplied?
- Which currencies and accounts appear?
- Are there validation, balance, duplication, or compatibility concerns?
- Can the user safely export the data to CSV or Excel?
- Did any information fail to map to the selected output?

The UI must keep the original XML available at all times. It must never force users to trust a simplified table without a path back to the exact source element.

### 21.2 Core workflow

1. The user lands on a task-specific page or the general workspace.
2. The page explains input, output, privacy, and known limitations.
3. The user selects a local file, pastes XML, or opens a synthetic example.
4. The workspace performs safety checks and detects:
   - encoding;
   - XML well-formedness;
   - envelope and Business Application Header;
   - CAMT family;
   - namespace/version;
   - number of logical messages.
5. The parser builds a preserving document model.
6. Validation runs in layers rather than presenting one undifferentiated error list.
7. The user views the summary and drills into accounts, entries, or transactions.
8. The user chooses a conversion, repair, comparison, or privacy operation.
9. The product shows options, assumptions, and a representative preview.
10. The user reviews a loss/change report.
11. The browser creates the output locally.
12. The user downloads the result or starts another related operation.

### 21.3 Empty state

The empty workspace must contain:

- a visible **Open CAMT file** button;
- a standard file input;
- keyboard-accessible drag-and-drop;
- **Paste XML**;
- **Try a camt.053 sample**;
- secondary samples for camt.052 and camt.054;
- a clear statement that the file is processed locally;
- supported-family and version guidance;
- a link to browser limits;
- no advertisement inside the workspace;
- no request for an account.

The product should accept common extensions such as `.xml`, `.camt`, and files with no reliable extension. Detection must be content-based. The filename and MIME type are only hints.

### 21.4 Detection result

After opening a file, show a compact identity panel:

```text
Message family       camt.053
Message version      camt.053.001.08
Business message     BankToCustomerStatement
Namespace            urn:iso:std:iso:20022:tech:xsd:camt.053.001.08
Envelope             None / AppHdr + Document / proprietary wrapper
Statements           2
Accounts             2
Entries              1,844
Transaction details  1,907
Currencies           EUR, GBP
Period                2026-07-01 to 2026-07-31
Validation            0 XML errors · 2 schema errors · 11 profile warnings
```

The panel must distinguish:

- detected facts;
- inferred facts;
- user-selected assumptions;
- unavailable information.

### 21.5 Workspace views

#### Summary view

Show:

- message family and version;
- group-header identifiers and creation date/time;
- message pagination where present;
- reporting period;
- statement/report/notification count;
- account count;
- entry and transaction-detail count;
- currency distribution;
- credit/debit totals;
- balances by account and balance type;
- pending versus booked entries where represented;
- duplicate candidates;
- validation results;
- available export profiles.

Totals must state their counting level. For example:

> Entry totals are calculated from `Ntry/Amt`. Transaction-detail amounts are not added again.

#### Accounts view

One row per account context:

- account identification type;
- masked display value by default;
- currency;
- account name;
- owner where supplied;
- account servicer and BIC where supplied;
- statement/report identifiers;
- period;
- entry count;
- available balance types;
- warning count.

A privacy toggle can reveal complete identifiers locally. Copy controls must be explicit.

#### Entries view

Virtualised table with configurable columns:

- booking date;
- value date;
- amount;
- currency;
- credit/debit indicator;
- reversal indicator;
- status;
- account-servicer reference;
- bank transaction code;
- additional entry information;
- transaction-detail count;
- counterparty summary;
- remittance summary;
- warning count.

The default amount display may use a signed presentation, but the UI must retain and expose the original `CdtDbtInd` and lexical amount.

#### Transaction-details view

One row per `TxDtls`, linked to its parent entry:

- parent entry local ID;
- transaction amount and currency where supplied;
- instructed amount;
- currency exchange information;
- end-to-end ID;
- transaction ID;
- UETR;
- instruction ID;
- mandate ID;
- debtor and creditor;
- debtor and creditor accounts;
- debtor and creditor agents;
- remittance information;
- purpose;
- charges;
- related dates;
- proprietary references.

The interface must clearly warn that one entry can contain zero, one, or several transaction details, and that adding both entry and transaction amounts can double-count.

#### Balances view

Group by account and statement/report. Show:

- balance type code and proprietary description;
- amount and currency;
- credit/debit indicator;
- date/date-time;
- original source path;
- whether it was used in a reconciliation rule;
- reconciliation outcome.

Do not label every balance as “opening” or “closing.” Use official or profile-derived semantics for the specific code and make proprietary codes visible.

#### Parties view

Show debtors, creditors, ultimate parties, owners, and related agents as represented. The user can export a local party table, but the UI must explain that repeated party names do not prove a unique real-world identity.

#### References view

Index and search:

- message IDs;
- statement/report/notification IDs;
- electronic sequence numbers;
- legal sequence numbers;
- account-servicer references;
- end-to-end IDs;
- transaction IDs;
- instruction IDs;
- UETRs;
- mandate IDs;
- payment-information IDs;
- creditor references;
- proprietary references.

#### Bank transaction codes view

Display:

- domain;
- family;
- subfamily;
- proprietary code;
- issuer;
- source XML path;
- plain-language explanation only where an authoritative code list or selected profile supports it.

Do not invent a description for an unknown proprietary code.

#### Raw XML view

Requirements:

- syntax-highlighted plain text;
- line numbers;
- safe text rendering;
- search;
- collapse/expand;
- link from a table field to its XML source;
- link from a validation diagnostic to the relevant line/path;
- no HTML execution;
- optional pretty view that does not replace the original bytes;
- original download;
- advanced editing only in a clearly labelled expert mode.

### 21.6 Search and filtering

Search should cover only local parsed data and must not send terms anywhere. Support:

- exact and contains matching;
- amount range;
- date range;
- credit/debit;
- currency;
- account;
- status;
- bank transaction code;
- counterparty;
- reference type;
- validation status;
- duplicate-candidate state.

Search results should state whether they are entry-level or transaction-detail-level.

### 21.7 Mapping interface for CSV or Excel input

The generation workflow requires:

1. input encoding/delimiter or worksheet selection;
2. header-row confirmation;
3. automatic mapping suggestions;
4. manual mapping;
5. global statement metadata;
6. account metadata;
7. date and amount interpretation;
8. grouping rows into entries and transaction details;
9. output version and profile;
10. validation;
11. preview;
12. download.

Each automatic mapping must show confidence and remain editable.

Required mapping concepts include:

- statement ID;
- account identifier and identifier scheme;
- account currency;
- booking date;
- value date;
- amount;
- currency;
- credit/debit indicator or signed-amount rule;
- entry status;
- account-servicer reference;
- counterparty;
- remittance;
- bank transaction code;
- transaction references.

The user must explicitly choose how a signed amount maps:

```text
positive -> CRDT, negative -> DBIT
```

or a custom rule. Do not infer a convention from the first few rows and apply it silently.

### 21.8 Preview and change report

Before output, show:

- output family and exact namespace;
- number of messages, statements, entries, and transaction details;
- account identifiers masked by default;
- currencies;
- validation summary;
- assumptions;
- fields mapped;
- fields omitted;
- defaults inserted;
- values transformed;
- warnings still unresolved;
- whether a source signature or envelope was removed;
- whether output is user-generated rather than bank-issued.

Every destructive or lossy operation must provide a machine-readable report in JSON and a human-readable summary.

### 21.9 Undo, reset, and original preservation

- Keep original bytes until the session is cleared.
- Provide **Download original**.
- All editable transformations use an undo/redo command stack.
- A reset restores the exact original local bytes and options.
- Repairs are not applied automatically after validation.
- “Fix all” may select only fixes classified as unambiguous and safe.
- The user can compare original and current XML.
- Closing or reloading clears the session unless local recovery was explicitly enabled.

### 21.10 Error language

Avoid:

> Invalid file.

Prefer:

> The XML is well formed, but its root namespace identifies `camt.053.001.04`, which is not yet in the local schema catalogue. You can still inspect the file in compatibility mode, but XSD validation is unavailable for this version.

Every error should include:

- stable diagnostic code;
- severity;
- layer: file, XML, identification, XSD, semantic, reconciliation, profile, or export;
- source line and XPath-like path where possible;
- explanation;
- safe next action;
- whether data has changed.

### 21.11 Mobile experience

The primary audience is likely desktop-heavy, but mobile must remain functional.

- Use a single-column summary.
- Replace the wide table with labelled entry cards.
- Keep file input and download accessible.
- Warn before processing files likely to exceed mobile memory.
- Preserve all validation and conversion functionality.
- Do not hide critical loss warnings behind hover.
- Allow raw XML horizontal scrolling without breaking the page.
- Keep actions in a reachable bottom bar.
- Make reveal/copy controls deliberate for sensitive fields.

### 21.12 Localised data without locale corruption

- Preserve source decimal lexical values.
- Display localised numbers only as a presentation layer.
- Never parse a CAMT decimal using browser locale.
- Preserve ISO date/date-time strings and offsets.
- Let the user choose display timezone; do not silently rewrite output.
- Do not infer currency from country.
- Do not infer country from IP address.
- Support Unicode party names and remittance information.
- Test right-to-left scripts.

---

## 22. Accessibility

Target WCAG 2.2 AA for the public site and core workspace.

### 22.1 Keyboard requirements

- Every operation works without a pointer.
- Drag-and-drop has a standard file-input alternative.
- Column mapping has select controls and move buttons.
- File and statement ordering has keyboard controls.
- The virtualised data grid preserves logical focus when rows recycle.
- Focus is not trapped except inside a correctly implemented modal.
- `Escape` closes non-destructive overlays.
- Keyboard shortcuts are discoverable and do not override browser conventions without reason.

Suggested shortcuts:

- `Ctrl/Cmd + O`: open a file;
- `Ctrl/Cmd + F`: search local data;
- `Ctrl/Cmd + S`: open export;
- `Ctrl/Cmd + Z`: undo;
- `Ctrl/Cmd + Shift + Z`: redo;
- `Alt + 1–7`: switch workspace view where not conflicting;
- `?`: shortcut help.

### 22.2 Screen-reader requirements

- The file input has a visible label and description.
- Processing phases use a restrained live region.
- Validation counts are announced after completion.
- Tables expose headers and row context.
- Expandable XML nodes expose state.
- Diagnostic severity is text, not colour alone.
- Copy buttons name the field they copy.
- Masked identifiers say that they are masked.
- Charts have an equivalent data table.
- Balance reconciliation results have descriptive text.
- Modal title and description relationships are correct.

### 22.3 Visual requirements

- Text and controls meet contrast requirements.
- Focus is clearly visible.
- Status does not rely on colour alone.
- 200% and 400% zoom remain usable.
- Public content reflows without horizontal scrolling.
- Data grids may scroll horizontally, but core actions remain visible.
- Respect `prefers-reduced-motion`.
- Avoid flashing and decorative motion.
- Icon-only controls have labels and sufficiently large targets.
- Important targets should be at least 44 by 44 CSS pixels where practical; no required target should fall below WCAG's minimum without an applicable exception.

### 22.4 Dragging alternatives

Every dragging interaction needs another mechanism:

- upload: file picker;
- reorder: move up/down;
- map columns: select target;
- resize columns: preset sizes and reset;
- split grouping: numeric input and list controls.

### 22.5 Accessible validation

A validation issue must be reachable from:

- a summary list;
- the affected table row;
- the raw XML source.

Selecting an issue should move focus to the affected context without unexpectedly changing data.

### 22.6 Testing

Release-blocking checks:

- automated axe scans;
- full keyboard flow for P0 tools;
- VoiceOver smoke test on Safari;
- NVDA or equivalent smoke test on a Chromium browser;
- high-contrast mode;
- browser zoom;
- mobile screen-reader file-open and download path;
- touch target review;
- drag-alternative review.

---

## 23. Privacy architecture

Bank-statement files can reveal balances, counterparties, account identifiers, references, payroll, health-related payments, donations, political activity, travel, subscriptions, and business relationships. Privacy is a core product requirement.

### 23.1 Two-origin architecture

Use:

- `https://camttools.com` for public, indexable pages;
- `https://app.camttools.com` for the private processing workspace.

The workspace should be a separate deployment and origin, not just a route hidden under the public application.

### 23.2 Public site responsibilities

The public site may contain:

- indexable content;
- tool explanations;
- guides;
- format references;
- category pages;
- public analytics after review;
- consent management;
- advertising after approval;
- a cross-origin workspace frame or launch button.

It must never receive the file body from the workspace.

### 23.3 Workspace requirements

The private workspace must:

- have no advertisement;
- have no session replay or heat map;
- have no third-party analytics script;
- have no remote font;
- have no social widget;
- have no statement-upload API;
- contain no cloud-storage integration at launch;
- make no request containing a filename, identifier, amount, party, remittance, reference, XML, output, or hash;
- work after the network is disabled once static application assets are loaded;
- be `noindex`, `nofollow`, and `noarchive`;
- expose a visible local-data purge control if opt-in persistence exists.

### 23.4 Precise privacy claim

Approved short wording:

> Your CAMT file is processed inside this browser workspace. Its contents are not uploaded to CAMTTools.com.

Approved long wording:

> The private workspace parses and converts the selected file locally in your browser. It does not send account identifiers, balances, transactions, counterparties, remittance information, references, or XML contents to CAMTTools.com. Loading the public website and application still creates ordinary web requests that may expose technical information such as an IP address and browser details to hosting providers, as described in the Privacy Policy.

Avoid:

- “nothing leaves your device”;
- “100% secure”;
- “anonymous”;
- “zero data collection” when public hosting logs or consent technologies exist.

### 23.5 Iframe message contract

If the workspace is embedded, the parent may send only:

- tool ID;
- locale;
- theme;
- safe configuration;
- random session nonce.

The workspace may return only allowlisted events:

- ready;
- tool started;
- tool completed;
- tool failed with stable non-sensitive family;
- frame height;
- user requested public help page.

It must not send:

- filename;
- exact file size;
- account/entry count tied to a session identifier;
- message ID;
- account identifier;
- amount;
- currency combination;
- party;
- reference;
- diagnostic text containing source values;
- file hash.

Validate origin, nonce, and schema for every message.

### 23.6 Storage

Default:

- original bytes, parsed model, indexes, and outputs exist in memory;
- closing the workspace clears them;
- undo history is memory-only.

Optional local recovery, later:

- off by default;
- explicit opt-in;
- stored in IndexedDB on the workspace origin;
- clearly labelled as local data on this device;
- encrypted only if a sound browser-local key design is implemented; do not make superficial encryption claims;
- automatic expiry;
- item list and size;
- individual and clear-all deletion;
- no synchronisation.

Never put bank-statement content in:

- localStorage;
- URLs;
- browser history;
- analytics properties;
- error-reporting payloads;
- service-worker caches;
- clipboard without an explicit action.

### 23.7 Support safety

Support pages must say:

> Do not upload, email, or paste a real bank statement. Use the local diagnostic export or a synthetic example.

The diagnostic export may include:

- application version;
- browser family;
- tool ID;
- detected message family/version;
- diagnostic codes and counts;
- selected non-sensitive options;
- processing phase.

It must exclude:

- filenames;
- account identifiers;
- amounts;
- dates where they could identify activity;
- parties;
- references;
- raw XML;
- free-text diagnostic fragments copied from the file.

### 23.8 Local anonymisation

The anonymizer is a workspace feature, not an excuse to collect files.

Modes:

1. **Redaction:** remove selected elements or replace values with fixed placeholders.
2. **Consistent pseudonymisation:** use a session-local mapping so repeated source values become repeated synthetic values.
3. **Structure-preserving test data:** preserve lengths, code patterns, date relationships, amount signs, and message structure where selected.
4. **Full synthetic regeneration:** create a new document with no original business values.

Requirements:

- default seed generated locally;
- user may save a seed locally;
- explain that pseudonymised data can remain sensitive;
- do not claim that structure-preserving output is impossible to re-identify;
- mask or replace supplementary data;
- remove signatures;
- show which elements remain unchanged;
- validate resulting XML;
- never generate identifiers presented as real bank-issued data.

### 23.9 Data-protection design review

Before every new integration, answer:

- Does it need access to the raw document?
- Can it run in the worker?
- Does it introduce a network request?
- Does it persist data?
- Does it change the privacy claim?
- Does it require a processor/vendor disclosure?
- Can the user achieve the same result locally?

A feature that changes the local-only model requires a separate product decision and privacy architecture.

---

## 24. Security and threat model

### 24.1 Security objectives

- Untrusted XML cannot execute code or trigger network retrieval.
- Entity expansion cannot consume unbounded memory.
- Schema validation uses local trusted resources only.
- Malformed or huge files cannot indefinitely block the main thread.
- User values cannot become HTML, formulas, paths, or unsafe links.
- Public advertising and analytics cannot access the private workspace.
- Supply-chain changes cannot silently add network access.
- Generated outputs accurately disclose transformations and signature invalidation.
- No feature implies verification of authenticity that has not occurred.

### 24.2 Threat register

| Threat | Example | Required controls |
| --- | --- | --- |
| XXE | `DOCTYPE` defines an external file or URL entity | Reject DTD and entity declarations; disable external entity loading in every parser |
| Billion laughs/entity expansion | Nested entities exhaust memory | Reject `DOCTYPE`; parser limits; fuzz tests |
| XInclude/network schema | XML attempts to include a remote resource | Disable XInclude; local schema catalogue; workspace `connect-src 'none'` |
| Deep nesting | Pathological XML exhausts stack or CPU | Iterative/streaming parser, depth limit, cancellation |
| Huge text/attribute | One node contains extreme data | Per-node and total limits |
| Namespace confusion | Familiar local names under an untrusted namespace | Match expanded names and exact supported namespaces |
| XML signature misunderstanding | Edited signed document is presented as valid | Detect signatures; view-only warning; no verification claim; strip only with explicit consent |
| XSS | Party/remittance contains markup | Text rendering only; no unsafe HTML |
| Dangerous URI | A field contains `javascript:` or tracking URL | Do not auto-link; scheme allowlist; no automatic fetch |
| CSV formula injection | Remittance starts with `=`, `+`, `-`, `@`, tab, or CR | Spreadsheet-safe export option; string cells in XLSX; tests |
| XLSX active content | Uploaded workbook has formulas, links, macros | Never execute macros/formulas; parse values deliberately; reject unsupported active content |
| ZIP traversal | Split/export archive contains hostile path | Sanitise entries; never use input path components |
| ZIP bomb | Future ZIP input expands enormously | Compressed/uncompressed limits and entry count limits |
| Resource exhaustion | Very large file freezes UI | Worker, streaming, size gates, progress and cancel |
| Duplicate ambiguity | Same transaction incorrectly removed | Review-first evidence; never auto-delete probable duplicates |
| Supply chain | Dependency sends data or becomes compromised | Minimal dependencies, lockfile, review, CSP, no-network CI |
| Cross-frame attack | Forged `postMessage` command or event | Exact origin, nonce, and schema validation |
| Clickjacking | Malicious site frames workspace | `frame-ancestors https://camttools.com` |
| Local persistence exposure | Shared computer retains statement | Memory-only default, opt-in storage, expiry and purge |
| Error telemetry leak | Exception includes XML snippet | Local sanitisation and allowlisted diagnostic codes |
| Ad confusion | Ad resembles a download/export button | No workspace ads; manual public placement away from actions |
| Identifier copying | Full IBAN exposed unintentionally | Mask by default; explicit reveal/copy |
| Browser extension access | Extension reads page data | Explain browser trust boundary; minimise DOM exposure; cannot guarantee against hostile extensions |

### 24.3 XML parser policy

The parser must:

- reject `DOCTYPE`;
- reject external entity declarations;
- disable general and parameter entity expansion;
- disable XInclude;
- never resolve remote schema or namespace URLs;
- use a local, versioned XSD catalogue;
- enforce maximum depth;
- enforce maximum attributes per element;
- enforce maximum text and attribute length;
- enforce total node/byte limits;
- support cancellation;
- run off the main thread;
- report a stable diagnostic instead of crashing.

A browser `DOMParser` may be used only as a limited convenience after threat review. It is not, by itself, the XSD-validation architecture. The preferred validation layer is an audited XML library compiled to WebAssembly with secure parser flags and local schemas.

### 24.4 Signature and envelope policy

CAMT payloads may appear with a Business Application Header, proprietary wrapper, transport envelope, or XML signature.

The product must:

- detect known header and signature elements;
- identify the signed subtree where possible;
- avoid rewriting a signed source as though the signature remains valid;
- explain that any edit can invalidate a signature;
- preserve the untouched original;
- make signature removal explicit;
- not claim cryptographic verification at launch;
- not claim message authenticity, bank origin, or non-repudiation;
- not upload certificates or signature material.

### 24.5 Workspace Content Security Policy

Target policy:

```http
Content-Security-Policy:
  default-src 'none';
  script-src 'self';
  style-src 'self';
  img-src 'self' blob: data:;
  font-src 'self';
  worker-src 'self' blob:;
  connect-src 'none';
  media-src 'none';
  object-src 'none';
  base-uri 'none';
  form-action 'none';
  frame-ancestors https://camttools.com;
  manifest-src 'self';
  upgrade-insecure-requests
```

Remove `'unsafe-inline'` from style handling if the implementation permits. No wildcard third-party source is acceptable on the workspace origin.

### 24.6 Security headers

Workspace:

```http
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Cross-Origin-Resource-Policy: same-origin
X-Robots-Tag: noindex, nofollow, noarchive
```

Use HSTS only after all intended subdomains support HTTPS. Consider COOP/COEP only after testing iframe and WASM requirements.

### 24.7 Spreadsheet export safety

Offer distinct profiles:

- **Analysis-safe CSV:** neutralises formula-sensitive leading characters.
- **Raw-value CSV:** preserves lexical values for controlled pipelines and displays a warning.
- **Excel workbook:** writes identifiers, references, account numbers, and remittance as text cells; never creates macros.

Do not prepend an apostrophe silently without documenting its effect. The export report must state the selected policy and number of affected cells.

### 24.8 Dependency controls

- exact lockfile;
- automated update pull requests;
- human review of parser, XML, ZIP, XLSX, and worker dependencies;
- dependency vulnerability scanning;
- software bill of materials for releases;
- third-party notices;
- no runtime CDN;
- no workspace analytics package;
- bundle inspection for unexpected origins;
- reproducible or provenance-attested builds where practical;
- critical dependencies mirrored or replaceable if abandoned.

### 24.9 Security reporting

Publish:

- `/.well-known/security.txt`;
- `/security`;
- `security@camttools.com`;
- supported release policy;
- responsible-disclosure guidance;
- a warning not to submit real statements;
- expected acknowledgement window;
- safe-harbour language after legal review.

### 24.10 No-network release test

CI must prove:

1. workspace assets load;
2. browser context switches offline;
3. a fixture opens;
4. XSD validation runs from bundled schemas;
5. a conversion completes;
6. an output downloads;
7. no required external request occurs.

Bundle scanning must fail if code in the workspace references an unapproved remote origin.

---

## 25. Performance and large-file strategy

### 25.1 Performance principle

CAMT files can contain thousands or hundreds of thousands of entries and nested transaction details. Performance must be designed into the parser and data model rather than added after a DOM-based prototype fails.

### 25.2 Processing architecture

- Read bytes with the File API.
- Decode incrementally where practical.
- Perform XML scanning and model construction in a dedicated worker.
- Prefer event/stream-based parsing for large files.
- Avoid constructing multiple complete string copies.
- Build indexes incrementally.
- Transfer `ArrayBuffer` ownership to workers.
- Use compact internal identifiers.
- Virtualise tables.
- Lazy-build expensive views.
- Generate CSV and ZIP output as streams or chunks.
- Make every long stage cancellable.

### 25.3 Initial guardrails

These are engineering defaults to benchmark, not permanent marketing claims:

| Input condition | Initial behaviour |
| --- | --- |
| Under 10 MB | Normal path |
| 10–50 MB | Worker path with progress |
| 50–100 MB desktop | Confirmation and memory warning |
| 100–250 MB desktop | Experimental streaming path after benchmark |
| Above 250 MB | Reject in initial web release; explain local alternatives |
| Mobile above 10 MB | Warn |
| Mobile above 50 MB | Reject initially |
| XML depth above configured maximum | Reject |
| Single text/attribute above configured maximum | Reject or isolate |
| Entry count above 250,000 | Experimental/reject until validated |
| Output estimated above safe Blob limit | Stream/file-system path or explain limitation |

Keep limits configurable and publish only measured support statements.

### 25.4 Reference performance targets

On a defined mid-range desktop reference device:

- identify a 10 MB file in under 500 ms;
- parse 10,000 ordinary entries in under 2 seconds;
- parse 100,000 ordinary entries in under 15 seconds on the streaming path;
- filter a loaded 100,000-entry index in under 300 ms;
- keep table scrolling responsive;
- keep the main thread below long-task thresholds during parsing;
- cancel within 250 ms of the worker receiving cancellation;
- avoid memory above approximately four times the input for ordinary files.

These are internal targets until benchmark evidence supports public claims.

### 25.5 Progress phases

Use real phases:

- reading;
- safety scan;
- decoding;
- envelope detection;
- XML parsing;
- message identification;
- indexing;
- validation;
- reconciliation;
- preparing view;
- converting;
- writing output.

A percentage is allowed only when the denominator is measurable. Otherwise use an indeterminate phase indicator and processed byte/entry count.

### 25.6 Public-page budgets

At the 75th percentile:

- LCP at or below 2.5 seconds;
- INP at or below 200 milliseconds;
- CLS at or below 0.1.

Internal budgets:

- static guide pages use minimal JavaScript;
- tool pages render explanatory content before workspace code;
- workspace modules are lazy-loaded by capability;
- XSD/WASM packages load only when needed or after the user starts the tool;
- remote fonts are prohibited;
- images are sized and lazy-loaded;
- future ad slots reserve dimensions.

### 25.7 Browser support

Support current stable and previous stable releases of:

- Chrome;
- Edge;
- Firefox;
- Safari;

plus current iOS Safari and Android Chrome for moderate files.

Progressive enhancement:

- File System Access API for direct save/batch workflows where available;
- normal file input and Blob download elsewhere;
- Web Streams where supported;
- memory-only fallback if IndexedDB is unavailable;
- no core conversion depends solely on Chromium.

### 25.8 Benchmark suite

Generate synthetic fixtures with:

- 1,000, 10,000, 50,000, 100,000, and 250,000 entries;
- one `TxDtls` per entry;
- many `TxDtls` per entry;
- long remittance;
- many parties and references;
- multiple accounts/statements;
- mixed currencies;
- extension-heavy supplementary data;
- deeply nested but valid structures;
- malformed adversarial structures.

Store trend data with each release.

---

## 26. Recommended technology stack

| Layer | Recommendation | Reason |
| --- | --- | --- |
| Package manager | `pnpm` | Deterministic monorepo installs |
| Monorepo orchestration | Turborepo | Shared packages and independent deployments |
| Public site | Next.js App Router + TypeScript | Static/server-rendered search pages |
| Private workspace | Vite + React + TypeScript | Small isolated static application |
| Styling | Tailwind CSS with semantic tokens | Consistent accessible UI |
| Components | Radix UI or equivalent audited primitives | Accessible foundations |
| Table | TanStack Table + TanStack Virtual | Large local data views |
| State | Zustand plus command-based undo | Local state and reversible edits |
| Runtime validation | Zod | Message contracts, options, content metadata |
| XML scanning | Audited streaming/SAX implementation | Large-file processing |
| XSD validation | Secure local WebAssembly XML validator | Actual XSD validation without upload |
| Exact decimal | Custom BigInt+scale core or audited decimal library | No binary floating-point money errors |
| CSV | Audited streaming parser/writer | Large local conversions |
| XLSX | SheetJS Community Edition, pinned and reviewed | Local workbook import/export |
| ZIP | `fflate` or equivalent | Local split/package output |
| Date handling | Temporal polyfill only where needed; preserve lexical source | Offset-safe presentation |
| Workers | Web Workers; Comlink optional | Main-thread responsiveness |
| Persistence | IndexedDB via Dexie, opt-in only | Local recovery and profiles |
| Testing | Vitest, fast-check, Playwright, axe-core | Unit, property, E2E, accessibility |
| Hosting | Separate Vercel/static projects | Public/app isolation |
| DNS | Cloudflare DNS recommended | DNSSEC and edge controls |
| Content | MDX with validated frontmatter | Version-controlled expert content |
| Search monitoring | Google Search Console, Bing Webmaster Tools, IndexNow | Organic acquisition |
| Public analytics | Privacy-reviewed public-page analytics | No workspace third-party tracking |

Use stable releases at implementation time and commit exact versions through the lockfile. Do not write `latest` into production dependencies.

### 26.1 Parser ownership

CAMT parsing, validation orchestration, normalisation, reconciliation, and conversion are the central product. Create a first-party package rather than allowing page components to depend directly on a generic XML-to-JavaScript conversion.

A generic XML-object library may assist in tests, but it must not define the canonical model.

### 26.2 No database at launch

No server database is needed for statement content.

Use:

- repository MDX for content;
- static tool registry;
- local IndexedDB for opt-in profiles or recovery;
- optional minimal support form;
- no accounts;
- no cloud file history;
- no processing API.

### 26.3 Charts

Use charts sparingly:

- balance timeline;
- credits/debits by period;
- currency distribution;
- transaction-code distribution.

Every chart requires a data table and explanation. Do not make a chart the only way to inspect a balance or amount.

---

## 27. Monorepo and folder structure

```text
camttools/
├── apps/
│   ├── site/                              # Public Next.js site
│   │   ├── app/
│   │   ├── content/
│   │   │   ├── guides/
│   │   │   ├── formats/
│   │   │   ├── versions/
│   │   │   ├── codes/
│   │   │   └── compatibility/
│   │   ├── public/
│   │   └── tests/
│   └── workspace/                         # Private Vite application
│       ├── src/
│       │   ├── app/
│       │   ├── features/
│       │   ├── views/
│       │   ├── workers/
│       │   ├── security/
│       │   └── styles/
│       └── tests/
├── packages/
│   ├── camt-core/                         # Preserving model and common types
│   ├── camt-identify/                     # Envelope, family and namespace detection
│   ├── camt-parser/                       # Secure streaming parser
│   ├── camt-serializer/                   # Exact-version XML writer
│   ├── camt-schema-registry/              # Local XSD catalogue and metadata
│   ├── camt-validator/                    # Layered diagnostics
│   ├── camt-reconcile/                    # Balance and total rules
│   ├── camt-convert/                      # CSV/XLSX/JSON/MT940 mappings
│   ├── camt-privacy/                      # Redaction and pseudonymisation
│   ├── camt-profiles/                     # Evidence-backed bank/application profiles
│   ├── exact-money/                       # Decimal and signed display helpers
│   ├── xml-security/                      # Limits, safe scanner and sanitisation
│   ├── browser-file-core/                 # File, stream, download and worker helpers
│   ├── tool-registry/
│   ├── analytics-contract/
│   ├── test-fixtures/
│   ├── ui/
│   ├── config-eslint/
│   ├── config-typescript/
│   └── config-tailwind/
├── schemas/
│   ├── official/                          # Versioned, provenance-recorded XSD packages
│   ├── profiles/                          # Local profile constraints
│   ├── checksums.json
│   └── SOURCES.md
├── docs/
│   ├── adr/
│   ├── product/
│   ├── standards/
│   ├── mappings/
│   ├── compatibility/
│   ├── security/
│   ├── benchmarks/
│   └── content-briefs/
├── fixtures/
│   ├── valid/
│   ├── invalid/
│   ├── adversarial/
│   ├── generated/
│   └── expected/
├── scripts/
│   ├── sync-schema-metadata.ts
│   ├── validate-schema-checksums.ts
│   ├── build-version-registry.ts
│   ├── validate-content.ts
│   ├── validate-seo.ts
│   ├── verify-workspace-network.ts
│   ├── submit-indexnow.ts
│   ├── benchmark.ts
│   └── build-fixtures.ts
├── .github/
│   ├── workflows/
│   ├── ISSUE_TEMPLATE/
│   └── pull_request_template.md
├── README.md
├── SECURITY.md
├── CONTRIBUTING.md
├── CHANGELOG.md
├── THIRD_PARTY_NOTICES.md
├── pnpm-workspace.yaml
├── turbo.json
└── package.json
```

### 27.1 Tool registry

```ts
interface ToolDefinition {
  id: string;
  slug: string;
  title: string;
  h1: string;
  description: string;
  category:
    | "view"
    | "validate"
    | "convert"
    | "analyse"
    | "repair"
    | "privacy"
    | "developer";
  supportedFamilies: Array<"camt.052" | "camt.053" | "camt.054">;
  supportedVersionPolicy: "registry" | "profile-specific";
  capabilityId: string;
  inputFormats: string[];
  outputFormats: string[];
  relatedToolIds: string[];
  relatedGuideSlugs: string[];
  sampleFixtureIds: string[];
  indexable: boolean;
  status: "draft" | "beta" | "stable";
  reviewedAt: string;
}
```

Use it to generate navigation, metadata, related links, workspace configuration, sitemap entries, and completeness tests.

### 27.2 Schema registry record

```ts
interface CamtSchemaRecord {
  namespace: string;
  family: "camt.052" | "camt.053" | "camt.054";
  variant: string;
  version: number;
  messageName: string;
  xsdEntryPoint: string;
  requiredLocalFiles: string[];
  sourceUrl: string;
  retrievedAt: string;
  sha256: string;
  status: "current" | "archived" | "experimental";
  parserSupport: "full" | "compatibility" | "identify-only";
  validatorSupport: boolean;
  serializerSupport: boolean;
  testedFixtureIds: string[];
}
```

### 27.3 Architectural decision records

Create at least:

- ADR-001: local-only processing;
- ADR-002: public/workspace origin separation;
- ADR-003: exact namespace/version registry;
- ADR-004: secure local XSD validation;
- ADR-005: preserving XML and canonical business model;
- ADR-006: exact decimal arithmetic;
- ADR-007: no automatic probable duplicate deletion;
- ADR-008: no signature-verification claim;
- ADR-009: entry and transaction-detail counting separation;
- ADR-010: no accounts/database at launch;
- ADR-011: public pages static/server rendered;
- ADR-012: no ads inside the workspace;
- ADR-013: compatibility claims require evidence;
- ADR-014: CSV/Excel-generated CAMT is labelled user-generated;
- ADR-015: schema provenance and checksums.

### 27.4 TypeScript policy

Enable:

- `strict`;
- `noUncheckedIndexedAccess`;
- `exactOptionalPropertyTypes`;
- `noImplicitOverride`;
- `useUnknownInCatchVariables`;
- exhaustive discriminated unions;
- no `any` without an inline reason.

Core packages must be DOM-independent.

### 27.5 Code rules

- Pure transformations where practical.
- No binary floating-point amount arithmetic.
- No parser network access.
- No raw HTML rendering.
- No unbounded recursion.
- No regex-only XML parser.
- No silent fallback from unknown version to “closest” version.
- No silent omission of unrecognised XML.
- Stable diagnostic codes.
- Deterministic output for the same input and options.
- Every fixed defect gains a regression fixture.
- Every profile claim links to evidence.
- Every lossy path writes a report entry.

---

## 28. Worker and application architecture

### 28.1 High-level architecture

```mermaid
flowchart LR
    U[User] --> P[camttools.com public page]
    P --> W[app.camttools.com private workspace]
    W --> O[Orchestrator worker]
    O --> S[Safety scanner]
    O --> I[Envelope and version identifier]
    O --> X[Streaming XML parser]
    X --> M[Preserving CAMT model]
    M --> V[Validation and XSD worker]
    M --> R[Reconciliation worker]
    M --> C[Conversion worker]
    M --> Q[Local query indexes]
    C --> D[Blob / stream / local download]
```

### 28.2 Worker responsibilities

#### Orchestrator

- session lifecycle;
- cancellation;
- progress;
- limits;
- capability dispatch;
- sanitised status events.

#### Safety scanner

- byte count;
- BOM/encoding;
- prohibited DTD/entity/XInclude;
- rough depth and token limits;
- root/envelope identification;
- fail-fast diagnostics.

#### Parser

- namespace-aware streaming;
- source locations;
- preserving element/attribute model where needed;
- canonical business projection;
- supplementary-data isolation;
- incremental indexes.

#### XSD validator

- local schema load;
- secure WASM instance;
- exact version;
- line/path diagnostics;
- no remote resource resolution.

#### Reconciliation

- exact-decimal totals;
- balance rules;
- currency partitioning;
- entry-versus-transaction checks;
- profile checks.

#### Conversion

- row models;
- loss report;
- CSV/XLSX/JSON output;
- MT940 mapping;
- generated CAMT serialisation;
- local archive output.

### 28.3 Message protocol

All worker messages use validated discriminated unions.

```ts
type WorkspaceCommand =
  | { type: "OPEN_BYTES"; sessionId: string; bytes: ArrayBuffer }
  | { type: "VALIDATE"; sessionId: string; layers: ValidationLayer[] }
  | { type: "CONVERT"; sessionId: string; capability: string; options: unknown }
  | { type: "CANCEL"; sessionId: string; operationId: string }
  | { type: "CLEAR"; sessionId: string };

type WorkspaceEvent =
  | { type: "PROGRESS"; operationId: string; phase: string; completed?: number; total?: number }
  | { type: "IDENTIFIED"; summary: SafeLocalSummary }
  | { type: "RESULT"; operationId: string; localHandle: string }
  | { type: "DIAGNOSTICS"; localHandle: string; counts: Record<string, number> }
  | { type: "FAILED"; operationId: string; code: string };
```

The parent public origin never receives these internal payloads.

### 28.4 Local handles

Large models should stay in workers. The UI requests:

- paged rows;
- selected details;
- aggregates;
- search results;
- export initiation.

Do not clone the complete parsed model into React state.

### 28.5 Cancellation

Every long operation has an operation ID and cancellation checkpoints:

- after chunks;
- before schema validation;
- during index creation;
- during conversion;
- during ZIP output.

Cancellation must release worker-held buffers and Blob URLs.

### 28.6 Failure isolation

- A schema validator crash should not destroy the parsed viewer session.
- A conversion error should leave the source and view intact.
- A malformed supplementary-data element should be isolated where safe.
- The UI must distinguish “viewer available” from “strict validation available.”
- A failed output cannot be offered for download.

### 28.7 Service worker

Do not add a service worker in the first release unless needed. When introduced:

- cache app shell and verified schemas only;
- never cache selected files or outputs;
- version schema packages;
- prevent mixed old/new parser components;
- show a reload notice;
- make cache clearing visible;
- keep background sync disabled.

---

## 29. Technical SEO

### 29.1 SEO principle

Every indexable page must answer a real task and expose a working capability. The exact-match domain creates clarity, not entitlement to rank.

### 29.2 Rendering

- Statically render or server-render indexable content.
- Do not require JavaScript for the H1, explanation, instructions, compatibility notes, limitations, or internal links.
- Load the workspace after the public shell.
- Keep canonical tags in initial HTML.
- Provide a useful `noscript` explanation.
- Keep direct workspace URLs noindexed.

### 29.3 Canonical rules

- Canonical origin: `https://camttools.com`.
- Redirect `www` to apex.
- Redirect HTTP to HTTPS.
- Use lowercase paths.
- Recommended no trailing slash.
- Self-canonical on every indexable page.
- Use one page for punctuation variants:
  - `camt.053 to CSV`;
  - `camt053 to CSV`;
  - `CAMT 053 to CSV`.
- Do not create three pages for those variants.
- Query/filter/workspace state is not indexable.
- Preview deployments return `X-Robots-Tag: noindex, nofollow`.

### 29.4 Main intent ownership

| Intent | Canonical owner |
| --- | --- |
| CAMT tools, CAMT viewer/workspace | `/` or `/viewer`, with deliberate separation |
| camt.053 viewer | `/camt053-viewer` |
| camt.052 viewer | `/camt052-viewer` |
| camt.054 viewer | `/camt054-viewer` |
| camt.053 to CSV | `/camt053-to-csv` |
| camt.053 to Excel | `/camt053-to-excel` |
| CSV to camt.053 | `/csv-to-camt053` |
| MT940 to camt.053 | `/mt940-to-camt053` |
| CAMT validator | `/camt-validator` |
| CAMT XSD validation | `/camt-xsd-validator`, only if distinct enough |
| CAMT repair | `/repair-camt` |
| camt.052 vs .053 vs .054 | one comparison guide |
| camt.053 versions | version hub, not one thin page per namespace |

### 29.5 Redirect examples

- `/camt-053-to-csv` → `/camt053-to-csv`
- `/camt.053-to-csv` → `/camt053-to-csv`
- `/camt-to-csv` → only redirect if historically used; otherwise serve an auto-detect page if it has distinct value
- `/camt053converter` → relevant canonical
- uppercase paths → lowercase

Do not create speculative redirects for every conceivable phrase.

### 29.6 Sitemaps

Use:

- `sitemap-tools.xml`
- `sitemap-guides.xml`
- `sitemap-formats.xml`
- `sitemap-pages.xml`

Include only:

- canonical HTTPS URLs;
- 200 responses;
- indexable pages;
- material `lastmod` dates.

Exclude:

- app origin;
- search results;
- filter parameters;
- editor states;
- preview URLs;
- thin placeholders.

Submit to Google Search Console and Bing Webmaster Tools.

### 29.7 IndexNow

Use IndexNow for production content/tool publishes, significant updates, redirects, and removals. Do not submit unchanged pages repeatedly.

### 29.8 Structured data

Homepage:

- `WebSite`;
- truthful `Organization` or owner entity;
- `SoftwareApplication` only if visible product details support it.

Tool pages:

- `SoftwareApplication`;
- `BreadcrumbList`.

Guides:

- `Article`;
- `BreadcrumbList`.

Rules:

- no fake ratings;
- no invented review count;
- no hidden schema-only claims;
- no claim of ISO, Swift, or bank certification;
- visible content and JSON-LD must agree.

### 29.9 Title patterns

Examples:

- `CAMT.053 Viewer Online – Open ISO 20022 Statements Privately | CAMT Tools`
- `CAMT.053 to CSV Converter – Private Browser Tool | CAMT Tools`
- `MT940 to CAMT.053 Converter – Mapping and Loss Report | CAMT Tools`
- `CAMT XML Validator – XSD and Semantic Checks | CAMT Tools`

Do not force “free,” “online,” “private,” or the current year into every title. Use only what accurately improves clarity.

### 29.10 Tool page template

Each tool page contains:

1. breadcrumbs;
2. exact H1;
3. direct value statement;
4. local-processing trust strip;
5. workspace;
6. supported inputs and outputs;
7. steps;
8. exact mapping behaviour;
9. version support;
10. what is preserved;
11. what may be lost or changed;
12. validation layers;
13. representative synthetic example;
14. size/browser notes;
15. platform/profile notes;
16. FAQ;
17. related guides;
18. related tools;
19. reviewed/tested date;
20. changelog link.

### 29.11 Programmatic SEO guardrails

Do not mass-create pages for every combination of:

- version;
- bank;
- country;
- ERP;
- output;
- “free”;
- “online”;
- year.

A version-specific or bank-specific page exists only when it contains:

- distinct behavior;
- tested evidence;
- a dedicated preset or validator;
- unique limitations;
- meaningful guidance.

### 29.12 Search setup at launch

- DNS-verify Google Search Console.
- Verify Bing Webmaster Tools.
- Submit sitemap index.
- Configure IndexNow.
- Inspect the homepage and P0 conversion pages.
- Monitor selected canonicals.
- Review crawl/index errors.
- Export query/page data monthly.
- Annotate major releases.
- Use search clicks, not raw hosting visitor counts, as the strongest organic-human signal.

---

## 30. Content strategy

### 30.1 Content mission

CAMT content should help users understand, inspect, validate, convert, and migrate ISO 20022 cash-management messages. It must be based on official message definitions, exact schemas, bank/application documentation, and reproducible synthetic tests.

### 30.2 Content pillars

1. **Message-family education**
   - camt.052, camt.053, camt.054;
   - current and archived versions;
   - structure and namespaces.

2. **Conversion workflows**
   - CSV/Excel/JSON;
   - MT940 migration;
   - loss and mapping behavior.

3. **Validation and troubleshooting**
   - XML;
   - XSD;
   - namespace;
   - required elements;
   - balance and semantic issues.

4. **Business interpretation**
   - entries versus transaction details;
   - balances;
   - references;
   - bank transaction codes;
   - remittance;
   - parties and agents.

5. **Privacy and security**
   - safe statement handling;
   - anonymisation;
   - XML threats;
   - spreadsheet-safe exports.

6. **Implementation reference**
   - exact decimals;
   - schemas;
   - parsing;
   - namespaces;
   - sample files.

7. **Compatibility lab**
   - evidence-backed bank, ERP, accounting, and platform profiles.

### 30.3 Editorial requirements

Every guide must have:

- one defined reader and task;
- a direct answer near the beginning;
- current official or primary sources for standards claims;
- an exact message version where relevant;
- a synthetic tested example;
- a relevant working tool;
- explicit limitations;
- reviewed date;
- no fake experience or certification;
- no invented bank-specific rule;
- no copied competitor wording;
- no filler conclusion.

### 30.4 Platform and bank claims

A bank-specific page requires:

- current public bank documentation or a lawfully obtained specification;
- version/date;
- synthetic or authorised test file;
- documented profile;
- field and code behavior;
- clear statement that CAMT Tools is independent;
- review schedule.

Do not use a bank's name in a URL merely for traffic if no tested functionality exists.

### 30.5 AI-assisted content

AI may help with:

- outlines;
- consistency;
- identifying unanswered questions;
- creating synthetic fixture variants;
- editing grammar.

AI must not:

- auto-publish;
- invent XML paths;
- invent bank profiles;
- claim a test occurred;
- generate hundreds of version pages;
- create fake citations;
- reproduce paid schema guidance;
- write a product review without use.

Human review is required.

### 30.6 Article brief

```yaml
working_title:
canonical_slug:
reader:
job_to_be_done:
primary_query:
secondary_queries:
message_family:
versions:
direct_answer:
primary_tool:
official_sources:
profile_sources:
synthetic_fixture:
validation_steps:
screenshots:
known_limitations:
internal_links_in:
internal_links_out:
author:
technical_reviewer:
reviewed_at:
review_due:
```

### 30.7 Publishing cadence

Launch with:

- all P0 tool pages;
- core format references;
- 10–15 tested guides;
- privacy/security/editorial pages.

Then:

- publish no more than two thoroughly tested guides weekly;
- update pages that gain impressions;
- prioritise observed queries;
- pause new publishing if product or testing quality falls behind;
- consolidate overlap early.

---


## 31. Prioritised editorial calendar

The order below is a starting plan. Search impressions, tool usage, and support evidence can change it.

| Order | Working title | Slug | Primary product | Target stage |
| --- | --- | --- | --- | --- |
| 1 | What Is CAMT in ISO 20022? | /guides/what-is-camt | CAMT family reference | Foundation |
| 2 | camt.052 vs camt.053 vs camt.054 | /guides/camt052-vs-camt053-vs-camt054 | Format comparison | Foundation |
| 3 | How to Open a camt.053 File | /guides/open-camt053-file | camt.053 Viewer | Launch |
| 4 | How to Convert camt.053 to CSV | /guides/convert-camt053-to-csv | camt.053 to CSV | Launch |
| 5 | How to Convert camt.053 to Excel | /guides/convert-camt053-to-excel | camt.053 to Excel | Launch |
| 6 | How to Validate a CAMT XML File | /guides/validate-camt-xml | CAMT Validator | Launch |
| 7 | Why a CAMT File Fails XSD Validation | /guides/camt-xsd-validation-errors | CAMT XSD Validator | Launch |
| 8 | How to Identify a CAMT Version from Its Namespace | /guides/identify-camt-version | Namespace Detector | Launch |
| 9 | How to Convert MT940 to camt.053 | /guides/convert-mt940-to-camt053 | MT940 to camt.053 | Launch |
| 10 | MT940 vs camt.053: Field-by-Field Differences | /guides/mt940-vs-camt053 | Migration comparison | Launch |
| 11 | Entries vs Transaction Details in camt.053 | /guides/camt053-entry-vs-transaction-details | Transaction Explorer | Launch |
| 12 | How to Read CAMT Opening and Closing Balances | /guides/camt-balance-types | Balance Checker | Launch |
| 13 | How to Convert CSV to camt.053 Safely | /guides/convert-csv-to-camt053 | CSV to camt.053 | Launch |
| 14 | How Credit and Debit Indicators Work in CAMT | /guides/camt-credit-debit-indicator | Analyzer | Launch |
| 15 | How Booking Date and Value Date Differ in CAMT | /guides/camt-booking-date-vs-value-date | Transaction Explorer | Launch |
| 16 | How to Read CAMT Bank Transaction Codes | /guides/camt-bank-transaction-codes | Code Explorer | Month 2 |
| 17 | How EndToEndId, TxId, InstrId and UETR Differ | /guides/camt-transaction-references | Reference Extractor | Month 2 |
| 18 | How to Read Structured and Unstructured Remittance in CAMT | /guides/camt-remittance-information | Remittance Explorer | Month 2 |
| 19 | How to Open a camt.052 Account Report | /guides/open-camt052-file | camt.052 Viewer | Month 2 |
| 20 | How to Open a camt.054 Debit/Credit Notification | /guides/open-camt054-file | camt.054 Viewer | Month 2 |
| 21 | Why CAMT Totals Do Not Match Your CSV Export | /guides/camt-csv-total-mismatch | Balance Checker | Month 2 |
| 22 | How to Find Duplicate Transactions in CAMT | /guides/find-duplicate-camt-transactions | Duplicate Finder | Month 2 |
| 23 | How to Anonymize a CAMT File Before Sharing It | /guides/anonymize-camt-file | CAMT Anonymizer | Month 2 |
| 24 | How to Remove Account and Party Data from CAMT XML | /guides/redact-camt-xml | CAMT Redactor | Month 2 |
| 25 | How to Convert camt.053 to JSON Without Losing Structure | /guides/convert-camt053-to-json | camt.053 to JSON | Month 3 |
| 26 | How Currency Exchange Information Appears in CAMT | /guides/camt-currency-exchange | Transaction Explorer | Month 3 |
| 27 | How Charges and Fees Appear in CAMT Statements | /guides/camt-charges | Charges Explorer | Month 3 |
| 28 | How to Compare Two CAMT Files | /guides/compare-camt-files | Compare CAMT | Month 3 |
| 29 | How to Split a CAMT File by Account or Statement | /guides/split-camt-file | Split CAMT | Month 3 |
| 30 | How to Merge CAMT Files Without Double-Counting Entries | /guides/merge-camt-files | Merge CAMT | Month 3 |
| 31 | CAMT XML Security: DTD, XXE and External Entity Risks | /guides/camt-xml-security | Security reference | Month 3 |
| 32 | Why Editing a Signed CAMT File Invalidates Its Signature | /guides/camt-xml-signature | Viewer/Validator | Month 3 |
| 33 | How to Parse CAMT Amounts Without Floating-Point Errors | /guides/camt-exact-decimal-amounts | Developer reference | Month 3 |
| 34 | How to Build a CAMT Test Fixture | /guides/create-camt-test-file | Fixture Library | Month 3 |
| 35 | How to Detect the Same Entry Across Multiple CAMT Files | /guides/camt-cross-file-duplicates | Duplicate Finder | Month 4 |
| 36 | How to Preserve Unknown CAMT Elements During Conversion | /guides/preserve-camt-extensions | Developer reference | Month 4 |

### 31.1 Release pairing

Do not publish a guide whose primary tool is still a non-functional placeholder.

Recommended pairings:

- Viewer + “open file” guides.
- Namespace detector + version guide.
- XSD validator + validation-error guide.
- CSV/Excel converters + exact output-schema documentation.
- MT940 converter + field-by-field migration guide.
- Balance checker + balance-code and mismatch guides.
- Anonymizer + privacy guide and threat caveats.
- Code explorer + authoritative code-list reference.
- Bank/application profile + current compatibility evidence.

### 31.2 Refresh policy

Review:

- platform/profile pages every six months or after a known change;
- current-version pages after each ISO catalogue update;
- security pages quarterly;
- high-traffic tool pages after query changes;
- conversion pages after mapping changes;
- all pages at least annually.

A changed date must correspond to a material review, not an automated timestamp update.

---


## 32. Full content backlog

This backlog is a research inventory, not an instruction to publish every title. Merge overlapping ideas whenever one comprehensive page satisfies the same search intent.

| Cluster | Working title | Primary product/reference |
| --- | --- | --- |
| Foundations | What Is CAMT in ISO 20022? | Family reference |
| Foundations | camt.052 vs camt.053 vs camt.054 | Comparison |
| Foundations | What Is a Bank-to-Customer Account Report? | camt.052 |
| Foundations | What Is a Bank-to-Customer Statement? | camt.053 |
| Foundations | What Is a Bank-to-Customer Debit/Credit Notification? | camt.054 |
| Foundations | How to Open a CAMT XML File | Viewer |
| Foundations | How to Identify a CAMT Message Type | Detector |
| Foundations | How to Identify a CAMT Version from the Namespace | Detector |
| Foundations | How ISO 20022 CAMT XML Is Structured | Reference |
| Foundations | What Is the ISO 20022 Business Application Header? | Viewer |
| Foundations | CAMT File Extension vs XML Content: What Matters? | Detector |
| Foundations | Can One XML File Contain Multiple CAMT Messages? | Viewer |
| Foundations | How to Read the CAMT Group Header | Viewer |
| Foundations | How Statement, Report and Notification IDs Work | Reference |
| Foundations | How CAMT Pagination and Sequence Fields Work | Reference |
| Viewing | How to Open a camt.052 File | 052 Viewer |
| Viewing | How to Open a camt.053 File | 053 Viewer |
| Viewing | How to Open a camt.054 File | 054 Viewer |
| Viewing | How to Search Transactions in a CAMT File | Explorer |
| Viewing | How to Find a Transaction by EndToEndId | Reference Extractor |
| Viewing | How to Find a Transaction by UETR | Reference Extractor |
| Viewing | How to Find a Transaction by Account Servicer Reference | Reference Extractor |
| Viewing | How to Extract Accounts from CAMT XML | IBAN/BIC Extractor |
| Viewing | How to Extract Counterparties from CAMT XML | Party Extractor |
| Viewing | How to Extract Remittance Text from CAMT XML | Remittance Explorer |
| Viewing | How to View CAMT XML Without Uploading It | Viewer |
| Viewing | How to Read a Multi-Account camt.053 File | Workspace |
| Conversion | How to Convert camt.053 to CSV | 053 to CSV |
| Conversion | How to Convert camt.053 to Excel | 053 to Excel |
| Conversion | How to Convert camt.053 to JSON | 053 to JSON |
| Conversion | How to Convert camt.052 to CSV | 052 to CSV |
| Conversion | How to Convert camt.054 to CSV | 054 to CSV |
| Conversion | How to Convert CSV to camt.053 | CSV to 053 |
| Conversion | How to Convert Excel to camt.053 | Excel to 053 |
| Conversion | How to Convert MT940 to camt.053 | MT940 to 053 |
| Conversion | How to Convert camt.053 to MT940 | 053 to MT940 |
| Conversion | How to Export One CSV Row per Entry | CSV profiles |
| Conversion | How to Export One CSV Row per Transaction Detail | CSV profiles |
| Conversion | How to Export Normalized CAMT Tables | Normalized export |
| Conversion | Wide CSV vs Normalized CAMT Export | CSV profiles |
| Conversion | How to Preserve Multiple Transaction Details in Excel | Excel export |
| Conversion | How to Keep IBANs and References as Text in Excel | Excel export |
| Conversion | How to Prevent Formula Injection in CAMT CSV Exports | Safe CSV |
| Conversion | How to Convert CAMT Dates Without Losing Timezone Offsets | Date handling |
| Conversion | How to Convert CAMT Amounts Without Rounding Errors | Exact money |
| Conversion | Why a Generated camt.053 File Is Not a Bank Statement | CSV to 053 |
| MT940 migration | MT940 vs camt.053: Main Differences | Migration |
| MT940 migration | How MT940 Tags Map to camt.053 Elements | Migration |
| MT940 migration | How `:61:` Maps to CAMT Entries | Migration |
| MT940 migration | How `:86:` Maps to CAMT Remittance and Details | Migration |
| MT940 migration | How MT940 Balances Map to CAMT Balance Types | Migration |
| MT940 migration | What CAMT Data Cannot Fit into MT940 | 053 to MT940 |
| MT940 migration | How to Validate an MT940-to-CAMT Conversion | Migration |
| MT940 migration | Why MT940 and camt.053 Transaction Counts Can Differ | Migration |
| MT940 migration | How to Move from MT940 Reporting to ISO 20022 CAMT | Migration |
| MT940 migration | How Proprietary MT940 Codes Affect CAMT Mapping | Migration |
| Validation | How to Validate CAMT XML | Validator |
| Validation | XML Well-Formedness vs XSD Validation | Validator |
| Validation | Why a CAMT File Fails XSD Validation | XSD Validator |
| Validation | How to Validate CAMT Offline | Validator |
| Validation | How to Select the Correct CAMT XSD | Schema registry |
| Validation | What an Unsupported CAMT Namespace Means | Detector |
| Validation | How to Fix a Missing CAMT Namespace | Repair |
| Validation | How to Fix an Incorrect Root Element | Repair |
| Validation | How to Fix Invalid CAMT Decimal Values | Repair |
| Validation | How to Fix Invalid ISO Dates in CAMT | Repair |
| Validation | How to Read XSD Error Paths and Line Numbers | Validator |
| Validation | Schema-Valid but Business-Inconsistent CAMT Files | Semantic validator |
| Validation | How Proprietary Extensions Affect CAMT Validation | Validator |
| Validation | How to Validate Supplementary Data Safely | Validator |
| Balances | How CAMT Credit and Debit Indicators Work | Analyzer |
| Balances | How CAMT Reversal Indicators Work | Analyzer |
| Balances | Why Reversal Does Not Mean Invert the Amount Twice | Analyzer |
| Balances | How to Read CAMT Balance Type Codes | Balance Checker |
| Balances | Opening, Closing, Available and Interim Balances | Balance Checker |
| Balances | How to Reconcile CAMT Opening and Closing Balances | Balance Checker |
| Balances | Why CAMT Balances May Not Reconcile Exactly | Balance Checker |
| Balances | How to Reconcile Multiple Currencies in CAMT | Balance Checker |
| Balances | How Pending Entries Affect Balance Analysis | Balance Checker |
| Balances | How to Calculate Credit and Debit Totals from CAMT | Analyzer |
| Balances | Entry Amount vs Transaction Amount in camt.053 | Explorer |
| Balances | How to Avoid Double-Counting `Ntry` and `TxDtls` | Explorer |
| Balances | How Exchange Rates Appear in CAMT | Explorer |
| Balances | How Charges Affect Transaction Interpretation | Charges Explorer |
| Dates/statuses | Booking Date vs Value Date in CAMT | Explorer |
| Dates/statuses | Date vs DateTime in CAMT XML | Reference |
| Dates/statuses | How Timezone Offsets Affect CAMT Reports | Reference |
| Dates/statuses | How CAMT Entry Status Values Work | Explorer |
| Dates/statuses | How Intraday camt.052 Reports Differ from End-of-Day Statements | Comparison |
| Dates/statuses | How to Filter CAMT Entries by Date Safely | Explorer |
| References/codes | EndToEndId vs TxId vs InstrId vs UETR | Reference Explorer |
| References/codes | How AcctSvcrRef Works in CAMT | Reference Explorer |
| References/codes | How Mandate IDs Appear in CAMT | Reference Explorer |
| References/codes | How Creditor References Appear in CAMT | Remittance Explorer |
| References/codes | How Structured Remittance Information Works | Remittance Explorer |
| References/codes | How Unstructured Remittance Information Works | Remittance Explorer |
| References/codes | How Bank Transaction Codes Work in CAMT | Code Explorer |
| References/codes | Domain, Family and Subfamily Codes Explained | Code Explorer |
| References/codes | Proprietary Bank Transaction Codes Explained | Code Explorer |
| References/codes | How Purpose Codes Differ from Bank Transaction Codes | Code Explorer |
| References/codes | How to Export CAMT References to CSV | Reference Extractor |
| Parties/accounts | How Debtor and Creditor Data Appear in CAMT | Party Explorer |
| Parties/accounts | Ultimate Debtor and Ultimate Creditor Explained | Party Explorer |
| Parties/accounts | How Debtor and Creditor Agents Appear in CAMT | Party Explorer |
| Parties/accounts | How IBAN and Other Account IDs Appear in CAMT | IBAN/BIC Extractor |
| Parties/accounts | How BIC and Clearing-System IDs Appear in CAMT | IBAN/BIC Extractor |
| Parties/accounts | How Account Owners and Servicers Appear in CAMT | Account view |
| Parties/accounts | Why One Counterparty Can Appear in Several XML Paths | Party Explorer |
| Cleaning | How to Find Duplicate CAMT Transactions | Duplicate Finder |
| Cleaning | How to Compare Duplicate Evidence Across References | Duplicate Finder |
| Cleaning | Why Same Amount and Date Do Not Prove a Duplicate | Duplicate Finder |
| Cleaning | How to Merge CAMT Files Without Duplicating Entries | Merge |
| Cleaning | How to Split a CAMT File by Account | Split |
| Cleaning | How to Split a CAMT File by Statement | Split |
| Cleaning | How to Split a CAMT File by Date | Split |
| Cleaning | How to Compare Two CAMT Files | Compare |
| Cleaning | How to Remove Empty Optional Elements from CAMT | Cleaner |
| Cleaning | When Not to Rewrite a Bank-Generated CAMT File | Cleaner |
| Privacy/security | How to Anonymize a CAMT File | Anonymizer |
| Privacy/security | How to Redact IBANs and Party Names from CAMT | Redactor |
| Privacy/security | Pseudonymisation vs Anonymisation for Bank Statements | Anonymizer |
| Privacy/security | How to Create Structure-Preserving CAMT Test Data | Anonymizer |
| Privacy/security | Why Online Bank-Statement Uploads Need Care | Privacy |
| Privacy/security | CAMT XML and XXE Risks | Security |
| Privacy/security | How DTD and External Entities Affect XML Safety | Security |
| Privacy/security | Why Remote XSD Resolution Is Unsafe in a Private Converter | Security |
| Privacy/security | How to Share CAMT Diagnostics Without Sharing Transactions | Diagnostics |
| Privacy/security | Why Editing Signed CAMT XML Invalidates the Signature | Signature |
| Privacy/security | How Spreadsheet Formula Injection Affects CAMT Exports | Safe CSV |
| Developer | How to Parse CAMT XML in JavaScript | Developer |
| Developer | How to Parse Large CAMT Files with a Streaming XML Parser | Developer |
| Developer | How to Preserve Unknown CAMT Elements | Developer |
| Developer | How to Match XML Expanded Names Safely | Developer |
| Developer | How to Validate CAMT XSD in the Browser | Developer |
| Developer | How to Store CAMT Money with BigInt and Scale | Developer |
| Developer | How to Build a CAMT Namespace Registry | Developer |
| Developer | How to Generate CAMT XML with Deterministic Output | Developer |
| Developer | How to Test CAMT Parse-Serialize Round Trips | Developer |
| Developer | How to Fuzz a Financial XML Parser | Developer |
| Developer | How to Build Synthetic camt.053 Fixtures | Fixture library |
| Developer | How to Map CAMT to a Canonical Transaction Model | Developer |
| Developer | How to Keep `Ntry` and `TxDtls` Separate | Developer |
| Developer | How to Detect AppHdr and Document Payloads | Developer |
| Developer | How to Handle Supplementary Data in CAMT | Developer |
| Versions | How CAMT Version Numbers Work | Version hub |
| Versions | Current and Archived camt.052 Versions | Version hub |
| Versions | Current and Archived camt.053 Versions | Version hub |
| Versions | Current and Archived camt.054 Versions | Version hub |
| Versions | Why a Bank May Use an Older CAMT Version | Version hub |
| Versions | Can You Convert Between CAMT Versions? | Version converter |
| Versions | How Schema Changes Affect Conversion | Schema diff |
| Versions | How to Document a Bank-Specific CAMT Profile | Profiles |
| Versions | How to Test an ERP CAMT Import Profile | Compatibility |
| Versions | Why XSD Validation Does Not Guarantee ERP Acceptance | Compatibility |

### 32.1 Consolidation rules

- One authoritative page should cover punctuation variants such as `camt.053`, `CAMT053`, and `CAMT 053`.
- Do not publish one generic converter article per archived version.
- Bank-specific pages require a real tested profile.
- Separate entry-level and transaction-level export guides only because the data model and counting consequences differ.
- “Free,” “private,” and “online” are page attributes, not independent article concepts.
- Developer pages must include tested code or reproducible logic, not generic prose.
- Version pages should be generated from a reviewed registry but contain human explanation and meaningful schema differences.

---

## 33. Original research and defensible assets

Search traffic can be copied. Evidence, fixtures, standards tooling, and compatibility research are harder to copy.

### 33.1 CAMT Compatibility Lab

Publish a transparent matrix containing:

- bank/application name;
- tested product/version/date;
- accepted CAMT family/version;
- required wrapper or Business Application Header;
- balance expectations;
- bank transaction code behavior;
- proprietary elements;
- import/export result;
- known losses;
- evidence and retest date.

The lab must distinguish:

- official public documentation;
- direct synthetic test;
- partner-provided authorised evidence;
- unverified community report.

### 33.2 Version and namespace explorer

Build an index of supported and archived namespaces:

- exact namespace;
- message name;
- official status;
- XSD provenance;
- checksum;
- supported operations;
- element-level differences where documented;
- sample fixture;
- validation availability.

This can earn references from implementers and helps prevent false “all CAMT supported” claims.

### 33.3 Open synthetic fixture library

Provide downloadable fixtures with no real financial data:

- minimal valid .052/.053/.054;
- multi-account;
- multi-currency;
- multiple statements;
- multi-`TxDtls`;
- reversal;
- charges;
- exchange rate;
- structured remittance;
- proprietary transaction code;
- supplementary data;
- AppHdr;
- malformed namespace;
- schema violation;
- semantic inconsistency;
- balance mismatch;
- duplicate candidates;
- Unicode;
- large generated files.

Each fixture includes:

- purpose;
- family/version;
- expected diagnostics;
- expected row counts;
- expected exact totals;
- licence;
- generation script or reproducibility note.

### 33.4 Field-path explorer

A searchable reference connecting business concepts to common XML paths:

```text
Booking date
  camt.053: Stmt/Ntry/BookgDt/Dt or DtTm

End-to-end identifier
  Stmt/Ntry/NtryDtls/TxDtls/Refs/EndToEndId
```

Paths must be version-aware and namespace-aware.

### 33.5 MT940-to-CAMT mapping report

Create a rigorous mapping matrix covering:

- source MT940 tag/subfield;
- target CAMT path;
- direct/derived/defaulted/unmapped status;
- cardinality differences;
- code/profile dependency;
- loss risk;
- sample;
- validation rule.

Cross-link naturally with MT940Tools.com.

### 33.6 CAMT balance-reconciliation test suite

Publish the rule methodology and synthetic cases, including:

- simple opening + credits − debits = closing;
- reversals;
- pending entries;
- multiple balance types;
- multiple currencies;
- missing opening or closing balances;
- entry totals versus transaction details;
- proprietary balance codes.

Do not claim universal accounting correctness. Rules are contextual and profile-aware.

### 33.7 Privacy-preserving test-data generator

A high-value asset:

- deterministic session-local replacements;
- preserved structure/cardinality;
- exact schema validation;
- selectable date and amount perturbation;
- consistent cross-reference mapping;
- removal of signatures;
- disclosure of residual re-identification risk.

### 33.8 Public benchmark laboratory

Publish honest local-browser benchmarks:

- device/browser;
- file size;
- entry count;
- transaction-detail count;
- XML version;
- parse time;
- validation time;
- memory;
- export time.

Do not use only high-end hardware.

### 33.9 Diagnostic catalogue

Every stable code has a public page or searchable reference:

- meaning;
- layer;
- affected versions;
- example using synthetic XML;
- safe fix;
- when manual review is necessary.

### 33.10 Open-source strategy

Consider open-sourcing:

- schema registry metadata;
- synthetic fixtures;
- diagnostic code catalogue;
- exact-money primitives;
- a limited parser core after security maturity.

Do not open-source recklessly before the security model and maintenance commitment are clear.

---

## 34. Internal linking, distribution, and link earning

### 34.1 Internal linking

Every tool page links to:

- one category/hub;
- two or three next-step tools;
- one format/version reference;
- one or two tested guides;
- privacy/security documentation where relevant.

Every guide links to:

- primary tool near the first actionable step;
- official source where appropriate;
- one prerequisite;
- one troubleshooting page;
- one next step.

### 34.2 Topic clusters

#### camt.053 conversion cluster

- camt.053 viewer;
- camt.053 to CSV;
- camt.053 to Excel;
- camt.053 to JSON;
- entry-versus-transaction guide;
- safe spreadsheet export;
- balance reconciliation;
- output schemas.

#### MT940 migration cluster

- MT940 to camt.053;
- camt.053 to MT940;
- mapping reference;
- balance mapping;
- `:61:` and `:86:` guides;
- MT940Tools.com contextual links.

#### validation cluster

- namespace detector;
- XML validator;
- XSD validator;
- semantic validator;
- repair tool;
- diagnostic catalogue;
- version registry.

#### privacy cluster

- anonymizer;
- redactor;
- safe diagnostic export;
- XML security;
- signature behavior;
- data-handling policy.

### 34.3 Link-worthy assets

Prioritise:

- version/namespace registry;
- open fixture library;
- CAMT field-path explorer;
- current compatibility lab;
- MT940 mapping matrix;
- diagnostic catalogue;
- exact-decimal implementation guide;
- benchmark reports;
- security design page.

### 34.4 Ethical distribution

Allowed:

- answer genuine technical questions with disclosure;
- announce open fixtures or tools where community rules allow;
- contact maintainers of outdated resources with a useful correction;
- contribute standards-aware examples to open-source ecosystems;
- submit tools to relevant directories;
- cross-link portfolio sites only when the next task is natural.

Avoid:

- paid links;
- private blog networks;
- mass guest-post outreach;
- fake reviews;
- forum automation;
- keyword-rich sitewide portfolio footers;
- bank-name pages with no tested profile;
- copying community questions into thin content;
- claiming official ISO/Swift status.

### 34.5 Share behavior

Share buttons share only the canonical public page. They must never include workspace state, filenames, references, account information, or query parameters derived from the file.

---

## 35. Analytics and measurement

### 35.1 Measurement boundary

Public pages may be measured. The private workspace may expose only a strict, non-sensitive completion contract to the parent. No financial value belongs in analytics.

### 35.2 Allowed events

| Event | Allowed properties | Prohibited examples |
| --- | --- | --- |
| `page_view` | canonical path, referrer class | full query containing user data |
| `workspace_open` | tool ID | filename |
| `sample_selected` | synthetic fixture ID | user file metadata |
| `tool_started` | tool ID | account or message ID |
| `tool_completed` | tool ID, output format, broad duration bucket | amount, currency set, exact entry count |
| `tool_failed` | tool ID, stable error family | raw diagnostic or XML |
| `download_clicked` | tool ID, output format | output filename |
| `guide_tool_clicked` | guide slug, tool ID | local state |
| `related_tool_clicked` | source and target IDs | file-derived values |

### 35.3 North-star metric

**Successful local transformations or analyses per 1,000 relevant organic landing sessions.**

A successful operation means:

- a real or sample input was opened;
- the operation reached a valid result;
- the user viewed, exported, or intentionally completed the result.

Do not identify a user across sensitive workspace sessions merely to improve this metric.

### 35.4 Product metrics

- start rate;
- parse success;
- strict-validation availability;
- completion rate;
- download rate;
- cancellation;
- broad failure family;
- time-to-first-summary;
- guide-to-tool rate;
- next-tool continuation;
- repeat public visits where measured lawfully.

### 35.5 Search metrics

- clicks and impressions;
- non-brand share;
- rankings by cluster;
- indexed canonical pages;
- CTR;
- engine split;
- countries and devices;
- content age cohort;
- tool-page versus guide performance;
- cannibalisation;
- backlinks to research assets.

### 35.6 Quality metrics

- known silent-loss defects: zero;
- workspace unexpected network requests: zero;
- critical/high security findings: zero before release;
- platform claims with current evidence;
- Core Web Vitals pass rate;
- accessibility conformance;
- regression-fixture growth;
- parse/serialize semantic stability.

### 35.7 Cadence

Weekly:

- top queries/pages;
- failures;
- indexing alerts;
- security reports;
- tool completion;
- unusual traffic.

Monthly:

- search export;
- content update priorities;
- engine/device/country mix;
- benchmarks;
- compatibility changes;
- revenue after monetisation.

Quarterly:

- threat model;
- schema/version registry;
- profile retests;
- dependency review;
- content consolidation;
- portfolio comparison.

### 35.8 Decision rules

- Rising impressions at positions 8–30: invest in tool quality and intent coverage.
- High impressions, weak CTR: inspect title and query match.
- High traffic, weak completion: repair product flow before publishing more content.
- Two pages ranking for the same task: consolidate.
- No impressions after technical review and sufficient time: stop investing or merge.
- Strong repeat use for mappings/batches: investigate paid local-first features.

### 35.9 Traffic quality

Do not equate CDN visitors with human search users. Use:

- Search Console/Bing clicks;
- completion events;
- source plausibility;
- bot filtering;
- server-log review;
- sudden geography/source anomalies.

---

## 36. Monetisation

### 36.1 Initial model

- free tools;
- organic acquisition;
- display advertising on eligible public pages after quality readiness;
- no advertisement inside the private workspace.

### 36.2 Ad placements

Allowed:

- long guide paragraphs at natural breaks;
- guide sidebar on desktop;
- beneath completed explanatory sections;
- category/reference pages with substantial original content;
- clearly separated lower-page unit on a tool landing page after usability tests.

Prohibited:

- workspace;
- iframe;
- upload area;
- validation summary;
- mapping interface;
- export preview;
- beside process/download buttons;
- modal;
- error state;
- privacy/security page where placement undermines trust;
- any design that resembles an action.

Use manual placements initially. Reserve slot dimensions to avoid layout shift.

### 36.3 AdSense readiness gate

Internal gate:

- complete legal/trust pages;
- substantial original content;
- at least 20–30 useful indexable pages;
- all advertised tools functional;
- genuine navigation;
- stable organic traffic;
- no thin placeholders;
- no copied content;
- policy-compliant consent;
- `ads.txt`;
- no invalid-traffic concern;
- no action-confusing layout.

This is a quality gate, not a claim that Google requires a specific page count.

### 36.4 Consent and ads.txt

- Use a Google-certified CMP where required.
- Support consent management and withdrawal.
- Keep consent/ad scripts off `app.camttools.com`.
- Document vendors.
- Publish the exact authorised AdSense line in `/ads.txt`.
- Ensure `ads.txt` is plain text, crawlable, and HTTP 200.

### 36.5 Revenue planning

Use observed revenue:

```text
monthly revenue = pageviews / 1,000 × observed page RPM
```

Segment by:

- country;
- device;
- page type;
- engine/source;
- placement;
- season.

Do not plan around an assumed $30–$50 RPM without evidence.

### 36.6 Paid opportunities

Potential later products:

- saved local mapping templates;
- batch folder conversion;
- desktop application for large/sensitive files;
- CLI;
- offline enterprise validation package;
- locally stored bank/application profiles;
- advanced compare/reconciliation reports;
- organisation licence;
- private deployment;
- schema/profile update subscription;
- integration consulting, clearly separated from the free site.

### 36.7 API boundary

A cloud API receiving statements changes the product fundamentally. It requires:

- explicit separate service;
- authentication;
- encryption and key management;
- retention/deletion controls;
- processor agreements;
- audit logging;
- incident obligations;
- regional hosting analysis;
- revised privacy policy;
- security review.

Do not add an upload API casually to monetise the browser product.

### 36.8 Affiliates and sponsorship

Possible on relevant public guides, with:

- clear disclosure;
- no influence on validator/converter results;
- no workspace integration;
- no recommendation without genuine evaluation;
- appropriate link attributes;
- no implication of bank or standards endorsement.

---


## 37. Legal, trust, and transparency

The final legal documents require advice appropriate to the owner's jurisdiction and international users. Product architecture should reduce risk rather than trying to disclaim unsafe behavior.

### 37.1 Required pages

| Route | Required purpose |
| --- | --- |
| /about | Truthful owner/project identity, mission, independence, portfolio disclosure where appropriate |
| /privacy | Local-processing architecture, public logs/vendors, local storage, user rights |
| /terms | Authorised use, backups, no universal compatibility, prohibited abuse, liability framework |
| /cookies | Public analytics/advertising/consent; state that workspace avoids these technologies |
| /security | Threat model summary, no-network design, supported versions, reporting channel |
| /how-it-works | Plain-language explanation of browser-local processing |
| /editorial-policy | Standards research, testing, authorship, AI use, corrections and review dates |
| /compatibility | Evidence levels, tested profiles, versions, dates and limitations |
| /versions | Supported namespaces, operations and schema provenance |
| /browser-support | Supported browsers, file limits and progressive features |
| /changelog | User-visible product, mapping, parser, schema and security changes |
| /contact | Support without accepting real financial files |

### 37.2 Privacy policy

It must accurately disclose:

- local processing of selected statement content;
- absence of a statement-upload endpoint;
- normal public-site and application asset requests;
- hosting/CDN technical logs;
- public analytics and advertising vendors when enabled;
- consent behavior;
- optional local IndexedDB storage;
- local-data deletion;
- support-message retention;
- user rights and contact;
- effective date and change history;
- limitation involving browser extensions, device malware, and shared computers.

### 37.3 Terms of use

Cover:

- user must be authorised to process the statement;
- user must keep backups;
- the service is not a bank, accounting adviser, auditor, clearing system, or official standards body;
- validation does not prove authenticity, completeness, settlement, or fraud absence;
- conversion can be lossy when formats differ;
- generated CAMT is user-generated and not bank-issued;
- prohibited scraping, attack, unlawful surveillance, fraud, laundering facilitation, or unauthorised access;
- no guaranteed acceptance by a bank, ERP, or accounting platform;
- service availability and liability framework;
- governing law/disputes after legal review.

### 37.4 Independence statement

Suggested visible wording:

> CAMT Tools is an independent utility. It is not affiliated with, certified by, or endorsed by ISO, Swift, a bank, an ERP vendor, or an accounting-software provider. Names and trademarks belong to their respective owners.

Do not use official logos without permission.

### 37.5 Validation disclaimer

> A successful XML or XSD validation result means the tested document satisfied the selected technical checks. It does not establish that the message is authentic, was issued by a bank, contains correct transactions, or will be accepted by a particular system.

### 37.6 Generated CAMT disclosure

Every CSV/Excel-to-CAMT page and result must state:

> This output is constructed from user-provided data. It is not a bank-issued account report or statement, has not been digitally signed by a bank, and may not meet a recipient's business or proprietary profile.

### 37.7 Corrections

- Publish a corrections contact.
- Update incorrect standards or profile claims quickly.
- Add a changelog entry for material corrections.
- Retain the real reviewed date.
- Never quietly remove a known data-loss limitation.
- If a public mapping table was wrong, mark affected versions and outputs.

### 37.8 Schema and code-list provenance

For each bundled official artefact, record:

- title;
- publisher;
- source URL;
- retrieved date;
- version;
- checksum;
- licence/usage basis;
- modification status.

Do not imply that hosting a copy changes ownership or creates certification.

---

## 38. Testing strategy

### 38.1 Test layers

#### Unit tests

- namespace and message detection;
- encoding;
- secure XML scanning;
- exact decimal parsing and formatting;
- credit/debit signed presentation;
- reversal handling;
- date/date-time lexical preservation;
- path extraction;
- field mapping;
- diagnostics;
- CSV/XLSX safety;
- filenames;
- anonymisation consistency.

#### Schema tests

For every supported namespace:

- schema package loads entirely from the local catalogue;
- known valid fixture passes;
- targeted invalid fixtures fail;
- included/imported XSD resolution remains local;
- no network is requested;
- diagnostic line/path is usable.

#### Property-based tests

- arbitrary Unicode party/remittance text;
- decimal lexical values;
- nested optional structures within limits;
- parse/serialise semantic round trip;
- deterministic serialisation;
- redaction never emits a selected source value;
- worker commands reject invalid payloads;
- malformed bounded XML never causes an uncaught crash.

#### Golden fixtures

Each fixture has:

- original bytes;
- family/version;
- expected identity summary;
- expected entry and transaction-detail counts;
- expected exact totals;
- expected balances;
- expected diagnostics;
- expected CSV/XLSX/JSON representation where relevant;
- expected conversion-loss report.

#### End-to-end tests

- open each family;
- search and filter;
- jump from diagnostic to XML;
- validate exact XSD;
- convert .053 to CSV/Excel/JSON;
- map CSV to .053;
- convert MT940 to .053;
- compare original/output;
- anonymise;
- cancel large operation;
- use keyboard only;
- use mobile viewport;
- switch network offline;
- download and reparse result.

#### Security tests

- DTD;
- external entity;
- parameter entity;
- XInclude;
- deeply nested XML;
- huge attributes/text;
- namespace spoofing;
- markup in party/remittance;
- dangerous URI schemes;
- spreadsheet formulas;
- ZIP path traversal;
- malformed XLSX;
- cross-frame spoofing;
- unexpected network origin;
- signed-document edit;
- error-payload sanitisation.

### 38.2 Required fixture matrix

| Group | Examples | Expected proof |
| --- | --- | --- |
| Minimal valid | .052/.053/.054 exact namespaces | Identification and XSD |
| Multi-statement | Several statements and accounts | Correct hierarchy |
| Multi-transaction entry | One `Ntry`, many `TxDtls` | No double counting |
| Entry without details | Summary-only entry | Graceful representation |
| Exact money | Large, negative display, varied scale | No float error |
| Credit/debit | CRDT, DBIT | Correct signed presentation |
| Reversal | CRDT/DBIT with `RvslInd` | No double inversion |
| Balances | Opening/closing/available/interim | Code-aware reconciliation |
| Mixed currencies | Several currencies | No cross-currency sum |
| Dates | Date, date-time, offsets | Lexical preservation |
| References | EndToEndId, TxId, UETR, etc. | Extraction |
| Remittance | Structured/unstructured | Preservation |
| Codes | Domain/family/subfamily/proprietary | Explorer |
| Parties | debtor/creditor/ultimate/agents | Correct roles |
| Charges/exchange | nested values | Conversion coverage |
| AppHdr | header plus document | Detection |
| Wrapper | proprietary envelope | Payload isolation |
| Signature | signed subtree | Warning/no false validity |
| Supplementary data | known and unknown content | Preservation/isolation |
| Unicode | Arabic, Chinese, Cyrillic, accents | No corruption |
| Malformed | targeted XML/XSD/business defects | Stable diagnostics |
| Adversarial | XXE/depth/length attacks | Safe rejection |
| Large | 10k–250k entries | Performance/cancel |
| Spreadsheet attack | formula-sensitive values | Safe exports |
| Anonymised | repeated source values | Consistent replacement |

### 38.3 Exact arithmetic tests

Test amounts:

- `0`;
- `0.00`;
- `0.001`;
- `999999999999999999.99`;
- currencies with typical 0, 2, and 3 minor units;
- lexical trailing zeros;
- credit and debit;
- reversals;
- mixed scales;
- aggregate with cancellation;
- values beyond JavaScript safe integer.

Do not round merely to a currency's typical minor units during parsing. Preserve source precision.

### 38.4 Entry/transaction-detail tests

Explicitly test:

- entry amount equals one transaction amount;
- entry amount equals sum of several transaction details;
- transaction details omit amounts;
- transaction amounts use different currencies;
- entry includes charges;
- transaction details are informational breakdown;
- entry has zero details.

The UI and exports must state the selected row level.

### 38.5 Conversion round trips

A conversion round trip is not automatically proof of correctness. Test:

- CAMT → canonical model → same-version CAMT;
- CAMT → CSV → CAMT, with expected losses;
- CAMT → Excel → CAMT, with expected losses;
- MT940 → CAMT and target validation;
- CAMT → MT940 with explicit unmapped fields.

Compare semantic fields and the loss report, not only text equality.

### 38.6 Profile tests

A profile cannot be stable until:

- source documentation is recorded;
- synthetic fixture is accepted by the target or validated by authorised evidence;
- required/forbidden fields are known;
- proprietary codes are documented;
- version/date is stored;
- failure cases are tested.

### 38.7 Accessibility tests

- axe;
- keyboard;
- screen reader;
- zoom/reflow;
- high contrast;
- mobile;
- error announcements;
- virtual table navigation;
- chart alternatives;
- drag alternatives.

### 38.8 Regression rule

A defect is not fixed until:

- root cause is understood;
- fixture/test added;
- affected versions identified;
- security/privacy impact reviewed;
- mapping/content updated;
- changelog entry made where user-visible.

---

## 39. CI/CD and release management

### 39.1 Pull-request pipeline

1. lockfile install;
2. lint;
3. strict typecheck;
4. unit tests;
5. property tests;
6. fixture/golden tests;
7. schema checksum and provenance validation;
8. XSD package tests;
9. content validation;
10. SEO validation;
11. build public site;
12. build workspace;
13. bundle-origin scan;
14. preview deployment;
15. Playwright smoke tests;
16. accessibility checks;
17. security-header/CSP checks;
18. no-network workspace test;
19. benchmark smoke threshold.

### 39.2 Production release

1. required review complete;
2. release version and commit embedded;
3. schema registry version recorded;
4. immutable builds created;
5. deploy workspace and public site compatibly;
6. smoke-test canonical routes;
7. validate offline processing;
8. validate robots, sitemap, and noindex boundaries;
9. verify key conversions with fixtures;
10. submit changed URLs through IndexNow;
11. publish changelog;
12. monitor errors, performance, and indexing.

### 39.3 Access controls

- protect `main`;
- require pull requests;
- require passing checks;
- require security/standards review for parser, schema, and conversion changes;
- use least-privilege deployment tokens;
- require MFA/passkeys for GitHub, host, DNS, and registrar;
- remove contractor access promptly;
- separate production and preview secrets;
- rotate exposed credentials.

### 39.4 Schema update workflow

1. discover official catalogue change;
2. verify source;
3. download to controlled environment;
4. record provenance and checksum;
5. inspect package/import graph;
6. run secure schema tests;
7. add registry entry;
8. generate/update fixtures;
9. compare structure and mappings;
10. decide support level;
11. publish version page;
12. release with changelog.

Do not silently replace a schema file under an existing version.

### 39.5 Release channels

- `alpha`: internal fixtures only;
- `beta`: public capability with explicit limitations;
- `stable`: supported versions and tests complete;
- `deprecated`: visible migration path and date;
- `disabled`: known unsafe or corrupting behavior blocked.

### 39.6 Rollback

- one-click prior deployment;
- prior schema package retained;
- ability to disable one capability via registry;
- if conversion corruption is found, disable download while keeping safe viewing available;
- public incident notice when users may have received wrong output;
- never leave a known silent-loss path live for convenience.

### 39.7 Preview indexing

Every preview response must have:

```http
X-Robots-Tag: noindex, nofollow, noarchive
```

No preview sitemap, IndexNow submission, AdSense, or production analytics pollution.

---

## 40. Environment variables and configuration

Public site:

```text
NEXT_PUBLIC_SITE_URL=https://camttools.com
NEXT_PUBLIC_WORKSPACE_URL=https://app.camttools.com
NEXT_PUBLIC_ANALYTICS_MODE=production
NEXT_PUBLIC_ADSENSE_CLIENT=
INDEXNOW_KEY=
CONTACT_FORM_ENDPOINT=
RELEASE_VERSION=
BUILD_COMMIT=
```

Workspace:

```text
VITE_PUBLIC_SITE_ORIGIN=https://camttools.com
VITE_RELEASE_VERSION=
VITE_BUILD_COMMIT=
VITE_SCHEMA_REGISTRY_VERSION=
VITE_WORKSPACE_MODE=production
```

No statement-processing key or endpoint should exist because there is no processing API.

### 40.1 Runtime configuration

Use validated static configuration for:

- file limits;
- parser depth;
- text/attribute limits;
- supported schema registry;
- enabled capabilities;
- release status;
- compatibility profiles;
- browser warnings.

A configuration change affecting correctness requires tests and release notes.

### 40.2 Feature flags

Flags may disable:

- generation;
- version conversion;
- signature-related operations;
- a broken schema;
- a bank profile;
- large-file experimental path.

Flags must not make incomplete pages appear functional to search engines.

---

## 41. Deployment and domain operations

### 41.1 Topology

- `camttools.com`: public Next.js deployment;
- `www.camttools.com`: permanent redirect;
- `app.camttools.com`: isolated Vite workspace;
- optional `status.camttools.com`: external status page;
- previews: noindex.

### 41.2 Domain security

- registrar MFA/passkey;
- domain lock;
- auto-renew;
- backup payment method;
- WHOIS privacy where available;
- recovery codes offline;
- DNSSEC;
- renewal alerts;
- limited registrar access;
- documented ownership and recovery.

### 41.3 DNS and email

Configure:

- apex/app records;
- Search Console DNS verification;
- Bing verification;
- SPF;
- DKIM;
- DMARC;
- CAA if appropriate;
- no dangling records.

Addresses:

- `hello@camttools.com`;
- `support@camttools.com`;
- `privacy@camttools.com`;
- `security@camttools.com`;
- `legal@camttools.com`.

No catch-all mailbox.

### 41.4 Caching

Public:

- immutable hashed assets;
- controlled HTML revalidation;
- current legal/security/version pages.

Workspace:

- immutable code and schema assets;
- no user file/output cache;
- clear version compatibility;
- update notification;
- service-worker cache only after deliberate implementation.

### 41.5 Backups

Back up:

- repository;
- content;
- schema provenance/checksums;
- fixtures;
- compatibility evidence;
- DNS records;
- registrar recovery;
- release artefacts;
- analytics exports;
- legal text versions.

There is no server-side user-statement backup.

---

## 42. Development roadmap

| Phase | Indicative window | Deliverables |
| --- | --- | --- |
| 0. Foundation | Days 1–7 | Domain security, monorepo, deployments, ADRs, CSP/no-network prototype |
| 1. Schema and security core | Days 8–24 | Registry, secure XML scanner, local schemas, exact-version identification |
| 2. Parser and canonical model | Days 25–44 | .052/.053/.054 parsing, source paths, exact money, preserving model |
| 3. Viewer and explorer | Days 45–61 | Summary, accounts, entries, details, balances, raw XML, search |
| 4. Validation/reconciliation | Days 62–77 | XML/XSD/semantic checks, balance rules, diagnostic catalogue |
| 5. Exports | Days 78–92 | CSV, Excel, JSON, safe spreadsheet profiles and loss reports |
| 6. Generation/migration | Days 93–113 | CSV/Excel to .053, MT940 to .053, strict disclosure |
| 7. Privacy/tools | Days 114–126 | Anonymizer, redactor, duplicate analysis, compare/split |
| 8. Public site/content | Days 127–141 | P0 pages, references, 10–15 guides, trust/legal pages |
| 9. QA/compatibility | Days 142–154 | Accessibility, security, large files, profile evidence |
| 10. Launch | Days 155–160 | Production, Search Console, Bing, IndexNow, monitoring |
| 11. Expansion | Months 6–9 | P1 tools, query-led content, fixture lab, profile research |
| 12. Monetisation review | After quality/traffic gate | CMP, AdSense, manual placements |
| 13. Productisation | After repeated use | Desktop/CLI/local mappings/private deployment research |

The roadmap is deliberately longer than a simple XML-to-CSV page because the differentiator is correctness, privacy, exact-version validation, and trustworthy interpretation.

### 42.1 Alpha exit

- safe scanner;
- exact namespace identification;
- local XSD validation for initial versions;
- .053 viewer;
- exact money;
- no-network processing;
- adversarial XML tests.

### 42.2 Beta exit

- P0 viewer, validator, CSV/Excel/JSON exports;
- balance checks;
- loss reports;
- undo/original preservation where editing exists;
- accessibility core flow;
- documented version support;
- no critical/high findings;
- no known silent-loss defect.

### 42.3 Public launch exit

- all advertised tools work;
- canonical pages static/server rendered;
- sitemap/robots correct;
- public trust/legal pages;
- Search Console/Bing/IndexNow;
- 10–15 tested guides;
- support/security channels;
- rollback and incident plan;
- benchmarked limits.

---

## 43. Product prioritisation framework

Score each proposed feature from 1–5:

| Factor | Question |
| --- | --- |
| User pain | Does the task block a real finance/IT workflow? |
| Search intent | Is there a distinct, relevant query? |
| Topical fit | Does it deepen .052/.053/.054 expertise? |
| Correctness feasibility | Can the result be tested and explained? |
| Local feasibility | Can it remain browser-local? |
| Differentiation | Is it better than generic XML conversion? |
| Reuse | Does it improve several tools? |
| Commercial value | Could it drive valuable traffic or paid workflow? |
| Maintenance | Can versions/profiles be maintained? |
| Risk | Could an error cause financial or privacy harm? |

High risk reduces priority unless the controls and evidence are strong.

### 43.1 Preferred order

1. correct viewing;
2. secure validation;
3. exact exports;
4. balance/reference understanding;
5. MT940 migration;
6. user-generated CAMT;
7. privacy and comparison;
8. profiles;
9. paid batch tooling.

### 43.2 Kill/expand rules

Expand when:

- relevant impressions grow;
- pages rank 8–30;
- completion is strong;
- users repeat a workflow;
- profile demand appears;
- a research asset earns references.

Pause or retire when:

- no relevant impressions after technical checks and time;
- maintenance exceeds value;
- profile evidence cannot be obtained;
- a feature cannot be made safe;
- output correctness cannot be explained;
- a page duplicates another intent.

---

## 44. Portfolio integration

### 44.1 MT940Tools.com

Natural cross-links:

- MT940 to camt.053;
- camt.053 to MT940;
- mapping guide;
- migration checklist;
- balance-code differences.

Choose one canonical owner per informational query. Do not publish the same article twice.

Recommended ownership:

- CAMTTools owns `MT940 to camt.053` conversion semantics and CAMT target validation.
- MT940Tools owns MT940 parsing, tag interpretation, and source repair.
- Each links at the handoff.

Files remain local. Cross-domain links never carry file content or state.

### 44.2 HappyCSV

Natural links:

- after CAMT to CSV: “Clean or reshape the CSV in HappyCSV”;
- after CSV preparation: “Generate or validate camt.053 in CAMT Tools.”

Do not transfer the file automatically across origins. The user downloads and explicitly opens it.

### 44.3 QIFConverter.com and OFXQFXQBO.com

Potential later workflow links:

- convert an accounting exchange file into structured rows;
- prepare a CAMT-like import only where the use case is valid;
- compare supported fields;
- avoid claiming direct equivalence between fundamentally different formats.

### 44.4 Shared infrastructure

Share:

- file/worker primitives;
- safe CSV/XLSX output;
- privacy isolation;
- analytics contract;
- SEO validation;
- content tooling;
- security headers;
- design tokens;
- consent/ad-safe public components.

Do not share:

- near-identical copy;
- canonical definitions;
- generic “converter” pages;
- untested mappings;
- the same visual brand everywhere;
- sitewide keyword links.

### 44.5 Portfolio dashboard

Track per site:

- organic clicks;
- impressions;
- indexed pages;
- completion;
- maintenance hours;
- security incidents;
- content age;
- revenue;
- repeat use;
- domain/hosting cost.

Sites 11–20 should follow the observed characteristics of winners, not a fixed speculative list.

---

## 45. Risk register

| Risk | Failure mode | Severity | Primary mitigation |
| --- | --- | --- | --- |
| Silent conversion loss | Nested references, parties, remittance, charges, extensions or signatures disappear | Critical | Preserving model, loss report, round-trip tests, disable affected converter |
| Incorrect amount arithmetic | Binary floating point or sign handling produces wrong totals | Critical | BigInt+scale, lexical preservation, signed display tests, currency partitioning |
| Double counting | Both entry and transaction-detail amounts are aggregated | Critical | Separate levels in model/UI/exports; explicit total methodology |
| Reversal mishandling | `RvslInd` causes an extra sign inversion | Critical | Keep reversal as semantic flag; version/profile tests |
| Wrong schema | File validated against closest rather than exact namespace | High | Exact namespace registry; no silent fallback |
| XXE/entity attack | Parser resolves external entity or expands DTD | Critical | Reject DTD/entities/XInclude; local schemas; secure WASM |
| Signature misrepresentation | Edited file appears to retain valid signature | Critical | Detect, warn, preserve original, never claim verification |
| Sensitive data exfiltration | Analytics/ad/dependency reads file | Critical | Separate origin, no workspace third party, CSP, offline/network CI |
| Huge-file failure | Browser freezes or runs out of memory | High | Streaming, workers, limits, cancellation, benchmarked support |
| Profile overclaim | Output advertised as compatible with untested bank/ERP | High | Evidence-backed profiles and dated tests |
| Generated-file confusion | CSV-generated CAMT mistaken for bank-issued statement | High | Prominent disclosure and metadata/report; no authenticity claim |
| Duplicate false positive | Legitimate repeated payment is removed | High | Review-first evidence; no automatic probable deletion |
| Spreadsheet injection | Exported remittance executes as formula | High | Safe CSV profile and text XLSX cells |
| Version drift | Current ISO catalogue changes and site becomes stale | Medium | Registry review, current/archive status, update workflow |
| Thin SEO pages | Many version/bank pages add little value | High | Distinct functionality/evidence requirement; consolidate |
| Portfolio cannibalisation | CAMT and MT940 sites duplicate migration pages | Medium | One canonical owner per intent and contextual cross-linking |
| Ad policy/trust failure | Ads interfere with financial tool actions | High | No workspace ads; manual placements and spacing |
| Low search volume | Niche traffic cannot justify maintenance | Medium | Stage investment, track impressions, expand only winners |
| Trademark/affiliation confusion | Users believe site is ISO/Swift/bank-operated | High | Independent disclaimer; no logos/certification claims |
| Schema licence/provenance issue | Bundled schemas lack documented source or terms | High | Source registry, legal review, checksums, notices |
| Support-data leak | User sends real statement in a ticket | High | No file upload, repeated warning, local sanitized diagnostics |
| Browser extension exposure | Hostile extension reads rendered data | Medium | Minimise DOM data, explain boundary, masked display |

### 45.1 Risk ownership

Every high/critical risk needs:

- named owner;
- preventive control;
- detection method;
- response plan;
- review date.

### 45.2 Financial-correctness stop rule

Immediately disable affected output when there is credible evidence of:

- wrong sign;
- wrong amount;
- double counting;
- cross-currency aggregation;
- incorrect date interpretation;
- dropped references/parties without disclosure;
- invalid target XML presented as valid;
- invalid signature presented as valid.

A warning banner is not enough for a known corrupting converter.

---


## 46. Things the product must never do

1. Never upload a statement while claiming it stays local.
2. Never place advertising or session replay inside the workspace.
3. Never use JavaScript `Number` for financial totals.
4. Never silently validate an unknown namespace against the “closest” schema.
5. Never add `Ntry` and `TxDtls` amounts together without an explicit accounting model.
6. Never invert an amount again merely because `RvslInd` is true.
7. Never claim that XSD validity proves business correctness or authenticity.
8. Never claim that a signature was verified unless real cryptographic verification occurred.
9. Never present edited signed XML as still validly signed.
10. Never fetch a namespace URL, XSD, DTD, entity, XInclude, image, or external resource from user XML.
11. Never render party or remittance values as HTML.
12. Never turn an arbitrary source URI into a clickable link without scheme review.
13. Never execute formulas or macros from an input spreadsheet.
14. Never hide a lossy mapping.
15. Never describe CSV/Excel-generated CAMT as bank-issued.
16. Never create a bank-specific page without documentation or test evidence.
17. Never auto-delete probable duplicate transactions.
18. Never combine currencies into one financial total.
19. Never infer a currency, country, or timezone from the user's IP address.
20. Never store statement data in a URL, analytics event, error report, or service-worker cache.
21. Never accept real statement attachments through support.
22. Never copy the same migration article across CAMTTools.com and MT940Tools.com.
23. Never publish hundreds of thin version/bank/ERP pages.
24. Never add a dependency to the workspace without inspecting its network and security behavior.
25. Never keep a known corrupting converter enabled.
26. Never market the product as ISO-certified, Swift-certified, bank-approved, or universally compatible.
27. Never use real customer or personal bank data in screenshots, fixtures, tests, or demos.
28. Never use decorative complexity that hides the original XML or source path.
29. Never promise “unlimited” processing without benchmarked browser limits.
30. Never let revenue targets override privacy, correctness, or a clear download workflow.

---

## 47. Definition of done

### 47.1 Tool definition of done

| Area | Requirement |
| --- | --- |
| Product | Input, processing, preview, reset, and output work |
| Identification | Exact family/namespace behavior is documented |
| Correctness | Golden fixtures and exact totals pass |
| Preservation | Unknown/unmapped content is preserved or reported |
| Validation | Relevant XML/XSD/semantic checks run |
| Loss reporting | Defaults, omissions, transformations, and signature effects are shown |
| Privacy | No statement content leaves the workspace |
| Security | Threat-specific tests and CSP/no-network checks pass |
| Performance | Reference benchmark and cancellation pass |
| Accessibility | Keyboard, screen-reader, zoom, and error flow pass |
| SEO | Unique canonical static page with useful content |
| Content | Steps, versions, assumptions, and limitations reviewed |
| Analytics | Only allowlisted non-sensitive events |
| Support | Stable diagnostic codes and local diagnostic export |
| Release | Changelog, review, rollback, and status complete |

### 47.2 Page definition of done

- [ ] Canonical route selected.
- [ ] Synonyms and redirects defined.
- [ ] Unique title, description, and H1.
- [ ] Meaningful static/server-rendered copy.
- [ ] Real workspace capability.
- [ ] Synthetic sample.
- [ ] Input and output stated.
- [ ] Exact version policy stated.
- [ ] Local-processing wording accurate.
- [ ] Steps tested.
- [ ] Entry/transaction row level stated.
- [ ] Amount/sign behavior stated.
- [ ] Preservation and loss behavior documented.
- [ ] File/browser limits documented.
- [ ] Related tools and guides.
- [ ] Structured data valid.
- [ ] Accessibility reviewed.
- [ ] No-network test.
- [ ] Technical/standards review date.
- [ ] Changelog entry.

### 47.3 Profile definition of done

- [ ] Source documentation stored.
- [ ] Product/bank/version/date recorded.
- [ ] Required message version known.
- [ ] Required/prohibited fields known.
- [ ] Code behavior documented.
- [ ] Synthetic fixture tested or authorised evidence obtained.
- [ ] Failure cases tested.
- [ ] Known limitations published.
- [ ] Evidence level displayed.
- [ ] Retest date scheduled.

### 47.4 Mapping definition of done

- [ ] Source and target paths documented.
- [ ] Direct/derived/defaulted/unmapped status.
- [ ] Cardinality behavior.
- [ ] Amount/date/code transformation.
- [ ] Version/profile applicability.
- [ ] Loss report entry.
- [ ] Golden fixture.
- [ ] Reverse mapping expectations, if any.
- [ ] Public documentation updated.

---

## 48. Launch checklist

### Domain and accounts

- [ ] `camttools.com` registered and locked.
- [ ] MFA/passkeys enabled.
- [ ] Auto-renew and backup payment configured.
- [ ] DNSSEC enabled.
- [ ] Registrar/DNS/host ownership documented.
- [ ] Recovery codes stored offline.
- [ ] Trademark and affiliation review completed.

### Public site

- [ ] Homepage and workspace entry are real.
- [ ] Tool directory complete.
- [ ] Core format/version references live.
- [ ] At least 12–15 strong working tools.
- [ ] At least 10–15 tested guides.
- [ ] About, Contact, Privacy, Terms, Cookies, Security, Editorial Policy, Versions, Browser Support, and Changelog live.
- [ ] No placeholder tools.
- [ ] No broken links.
- [ ] Custom 404.
- [ ] Open Graph images use synthetic data only.
- [ ] Independence disclaimer visible.

### Workspace

- [ ] Separate `app` origin.
- [ ] No ads, analytics, remote fonts, or social scripts.
- [ ] Restrictive CSP.
- [ ] Noindex headers/meta.
- [ ] Offline processing passes.
- [ ] Original download/reset.
- [ ] Cancel long work.
- [ ] Exact money.
- [ ] Entry/detail separation.
- [ ] Safe spreadsheet profiles.
- [ ] Signature detection/warning.
- [ ] Local data purge if persistence exists.
- [ ] No unexpected network origin.

### Standards and schemas

- [ ] Exact namespace registry.
- [ ] Official source and checksum records.
- [ ] Initial .052/.053/.054 versions selected and documented.
- [ ] Local XSD imports resolve.
- [ ] Valid fixtures pass.
- [ ] Invalid fixtures fail.
- [ ] Unsupported namespaces do not silently fall back.
- [ ] Current catalogue checked.
- [ ] Archive/update procedure documented.

### Security

- [ ] DTD/XXE/XInclude tests.
- [ ] Depth/node/text limits.
- [ ] Namespace spoof tests.
- [ ] XSS/URI tests.
- [ ] Formula-injection tests.
- [ ] ZIP/path tests.
- [ ] Cross-frame tests.
- [ ] Dependency review.
- [ ] SBOM/provenance.
- [ ] `security.txt`.
- [ ] Reporting mailbox.
- [ ] Rollback tested.

### Financial correctness

- [ ] BigInt/scale tests.
- [ ] Credit/debit tests.
- [ ] Reversal tests.
- [ ] Multi-currency partition.
- [ ] Balance-code handling.
- [ ] Entry/detail no-double-count tests.
- [ ] Charges/exchange tests.
- [ ] Conversion-loss report.
- [ ] CSV/XLSX output rechecked manually.
- [ ] Generated CAMT validates and is labelled user-generated.
- [ ] MT940 mapping fixtures.

### Accessibility

- [ ] Keyboard path.
- [ ] File input alternative.
- [ ] Mapping/reordering alternatives.
- [ ] Visible focus.
- [ ] Live-region behavior.
- [ ] Virtual-grid review.
- [ ] Axe serious/critical resolved.
- [ ] Zoom/reflow.
- [ ] Screen-reader smoke tests.
- [ ] Chart data alternatives.
- [ ] Mobile actions.

### SEO

- [ ] HTTPS apex canonical.
- [ ] `www` redirect.
- [ ] Lowercase/trailing-slash policy.
- [ ] Static titles/H1/content.
- [ ] Self-canonicals.
- [ ] Robots valid.
- [ ] Sitemap index valid.
- [ ] Workspace excluded.
- [ ] Previews noindexed.
- [ ] Structured data validated.
- [ ] Unique titles/descriptions.
- [ ] Search Console verified.
- [ ] Bing verified.
- [ ] IndexNow configured.
- [ ] Key URLs inspected.
- [ ] Core Web Vitals baseline.

### Operations

- [ ] Monitoring.
- [ ] Backups.
- [ ] Incident process.
- [ ] Data-loss process.
- [ ] Schema update process.
- [ ] Access review.
- [ ] Dependency updates.
- [ ] Support warning against real statements.
- [ ] Domain renewal alerts.
- [ ] Launch-day owner assigned.

### Monetisation, later

- [ ] Genuine stable traffic.
- [ ] Substantial useful content.
- [ ] AdSense policy review.
- [ ] CMP where required.
- [ ] Vendor disclosures.
- [ ] Correct `ads.txt`.
- [ ] Manual placements.
- [ ] No workspace ads.
- [ ] No placement near upload/export.
- [ ] CLS and completion tested.

---

## 49. First 90 days after public launch

### Days 1–7

- Monitor parse, validation, conversion, and download failures.
- Verify Search Console and Bing discovery.
- Inspect canonical selection.
- Check IndexNow responses.
- Review CSP and workspace network logs.
- Respond to correctness/security issues before content expansion.
- Confirm public documentation matches released behavior.
- Avoid advertising.

### Days 8–30

- Export query/page data weekly.
- Improve pages receiving early relevant impressions.
- Publish the highest-priority tested guides.
- Add regression fixtures from legitimate bug reports.
- Validate performance across real browser/device classes using synthetic files.
- Review users' broad error families without collecting values.
- Tighten file limits based on evidence.
- Begin fixture-library publication.
- Document one initial compatibility profile only if evidence is strong.

### Days 31–60

- Expand reference and balance/code content.
- Release a carefully tested MT940 migration improvement.
- Publish version/namespace explorer.
- Improve tool-to-tool paths.
- Review low-completion tools.
- Consolidate overlapping pages.
- Begin anonymizer/redactor beta if security tests pass.
- Seek citations through genuinely useful fixture and mapping assets.
- Still avoid ads if trust, content, or traffic is immature.

### Days 61–90

- Compare Google and Bing performance.
- Identify top three query clusters.
- Deepen the strongest tools rather than adding random converters.
- Publish compatibility-lab methodology.
- Retest current catalogue/version state.
- Conduct quarterly threat/dependency review.
- Evaluate whether content and traffic meet an AdSense-readiness gate.
- Decide the next P1 capabilities from evidence.
- Compare CAMTTools performance with HappyCSV, vCardEditor, and MT940Tools.
- Set the next six-month plan.

### 49.1 Launch metrics dashboard

Show:

- organic clicks;
- impressions;
- indexed canonical pages;
- top queries;
- P0 tool completion;
- parse/validation failure family;
- download rate;
- Core Web Vitals;
- browser/device split;
- content review status;
- open critical/high defects;
- schema/profile currency.

No dashboard panel may expose real financial values.

---

## 50. Success criteria

### 50.1 Product success

- Users can open, understand, validate, and export real-world CAMT files locally.
- Exact-version behavior is transparent.
- Entry and transaction-detail structure remains clear.
- Amounts and signs are correct.
- No silent data loss is known.
- The original is recoverable.
- Large files are handled honestly.
- Security claims match architecture.

### 50.2 Search success

Milestones:

1. initial indexing and relevant impressions;
2. 1,000 genuine organic visits/month;
3. 3,000/month;
4. 10,000/month;
5. repeat/direct usage and cited research assets.

Traffic alone is insufficient. A page that ranks but fails conversions is not successful.

### 50.3 Business success

- Operating costs remain low through local processing.
- Advertising does not reduce trust or completion.
- The site contributes to portfolio traffic and revenue.
- Repeated professional workflows reveal credible paid features.
- Maintenance burden remains proportional to value.
- No severe privacy or correctness incident undermines the brand.

### 50.4 Quality thresholds

- zero known critical security issue;
- zero known silent amount/sign/double-count defect;
- zero unexpected workspace network request;
- 100% of stable profiles have current evidence records;
- P0 accessibility flows pass;
- production schema registry provenance complete;
- public current-version claims reviewed when the catalogue changes.

---

## 51. Official research foundation

The product team must prefer primary standards and official documentation.

### 51.1 ISO 20022

- [ISO 20022 Message Definitions Catalogue](https://www.iso20022.org/iso-20022-message-definitions)
- [ISO 20022 Message Archive](https://www.iso20022.org/iso-20022-message-archive)
- Message Definition Reports, schemas, examples, and Business Application Header materials downloaded through the official catalogue.

As researched on 12 August 2026, the current Bank-to-Customer Cash Management catalogue lists:

- `camt.052.001.14` — `BankToCustomerAccountReportV14`;
- `camt.053.001.14` — `BankToCustomerStatementV14`;
- `camt.054.001.14` — `BankToCustomerDebitCreditNotificationV14`.

Previous versions remain important and are available through the message archive. Treat “current standard version” and “version commonly used by a bank/application” as separate facts.

### 51.2 Swift and migration context

Use current official Swift materials for:

- ISO 20022 adoption;
- corporate cash reporting;
- relationship between legacy category 9/MT reporting and CAMT;
- Business Application Header;
- market practice.

Do not treat a Swift article as a substitute for the exact ISO schema.

### 51.3 Security

- [OWASP XML External Entity Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html)
- [OWASP XML Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/XML_Security_Cheat_Sheet.html)
- [OWASP Content Security Policy Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html)
- [OWASP CSV Injection](https://owasp.org/www-community/attacks/CSV_Injection)
- [OWASP File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)

OWASP's general XXE guidance recommends disabling DTDs and external entities. CAMT Tools goes further by keeping schema resources local and giving the workspace no network connection.

### 51.4 Accessibility and web platform

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [MDN Web Workers API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)
- [MDN IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)
- [MDN File System API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API)

### 51.5 Search and advertising

- [Google Search Essentials](https://developers.google.com/search/docs/essentials)
- [Google spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- [Google canonical guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview)
- [Google structured-data guidance](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data)
- [Web Vitals](https://web.dev/articles/vitals)
- [IndexNow](https://www.indexnow.org/documentation)
- [Google AdSense placement policies](https://support.google.com/adsense/answer/1346295)

### 51.6 Evidence hierarchy

Use this order:

1. exact ISO schema/MDR;
2. official ISO/Swift catalogue documentation;
3. official bank/application profile;
4. reproducible synthetic test;
5. credible primary implementation documentation;
6. community report, clearly labelled unverified.

A community forum is evidence of user pain, not proof of a field rule.

---

## 52. Final product decision

CAMTTools.com should not be another generic XML converter.

It should be:

> **A private, version-aware workspace for viewing, validating, understanding, converting, reconciling, and safely sharing camt.052, camt.053, and camt.054 cash-reporting files.**

Its strongest defensible qualities are:

- exact namespace and schema handling;
- secure local XML processing;
- exact monetary arithmetic;
- visible distinction between entries and transaction details;
- transparent balance and conversion logic;
- loss reports;
- MT940 migration;
- current version/profile evidence;
- synthetic fixtures and compatibility research.

Whenever a proposed page or feature is reviewed, ask:

> Does this help a user handle a CAMT file more accurately, privately, and transparently?

If not, it does not belong on CAMTTools.com.

---


## 53. Appendix A — Quick CAMT XML reference

### 53.1 Typical namespace

```xml
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.14">
  <BkToCstmrStmt>
    ...
  </BkToCstmrStmt>
</Document>
```

The exact namespace determines the message version. Never strip namespaces before identification or validation.

### 53.2 Typical high-level paths

| Concept | camt.052 | camt.053 | camt.054 |
| --- | --- | --- | --- |
| Message body | `BkToCstmrAcctRpt` | `BkToCstmrStmt` | `BkToCstmrDbtCdtNtfctn` |
| Group header | `GrpHdr` | `GrpHdr` | `GrpHdr` |
| Main container | `Rpt` | `Stmt` | `Ntfctn` |
| Account | `Rpt/Acct` | `Stmt/Acct` | `Ntfctn/Acct` |
| Balance | `Rpt/Bal` | `Stmt/Bal` | Version/profile dependent; do not assume |
| Entry | `Rpt/Ntry` | `Stmt/Ntry` | `Ntfctn/Ntry` |
| Entry details | `Ntry/NtryDtls` | `Ntry/NtryDtls` | `Ntry/NtryDtls` |
| Transaction detail | `NtryDtls/TxDtls` | `NtryDtls/TxDtls` | `NtryDtls/TxDtls` |

Verify exact structure against the selected XSD. This table is orientation, not a substitute for schema validation.

### 53.3 Common entry concepts

```text
Ntry/Amt
Ntry/CdtDbtInd
Ntry/RvslInd
Ntry/Sts
Ntry/BookgDt
Ntry/ValDt
Ntry/AcctSvcrRef
Ntry/BkTxCd
Ntry/AddtlNtryInf
Ntry/NtryDtls/TxDtls
```

### 53.4 Common transaction-detail concepts

```text
TxDtls/Refs/InstrId
TxDtls/Refs/EndToEndId
TxDtls/Refs/TxId
TxDtls/Refs/UETR
TxDtls/Amt
TxDtls/AmtDtls
TxDtls/RltdPties
TxDtls/RltdAgts
TxDtls/RmtInf
TxDtls/Chrgs
TxDtls/Purp
TxDtls/AddtlTxInf
```

Element availability and exact nesting differ by version.

### 53.5 Exact money model

```ts
interface ExactDecimal {
  coefficient: bigint;
  scale: number;
  lexical: string;
}

interface CamtAmount {
  currency: string;
  decimal: ExactDecimal;
}

interface SignedAmountView {
  source: CamtAmount;
  creditDebit: "CRDT" | "DBIT";
  reversal?: boolean;
  signedCoefficient: bigint;
  displayScale: number;
}
```

Rules:

- parse decimal string exactly;
- preserve lexical form;
- CRDT is positive display;
- DBIT is negative display;
- reversal remains a separate semantic flag;
- do not aggregate different currencies.

---

## 54. Appendix B — Export and import schemas

### 54.1 Entry-level CSV

Suggested columns:

```text
source_file_index
message_family
message_namespace
message_id
container_type
container_id
account_id_type
account_id
account_currency
account_servicer_bic
entry_local_id
entry_reference
booking_date
booking_datetime
value_date
value_datetime
amount
amount_currency
credit_debit_indicator
signed_amount
reversal_indicator
status
bank_tx_domain
bank_tx_family
bank_tx_subfamily
bank_tx_proprietary_code
bank_tx_proprietary_issuer
account_servicer_reference
additional_entry_information
transaction_detail_count
counterparty_summary
remittance_summary
warning_count
```

### 54.2 Transaction-level CSV

```text
parent_entry_local_id
transaction_local_id
message_id
container_id
account_id
booking_date
value_date
parent_entry_amount
parent_entry_currency
parent_credit_debit_indicator
transaction_amount
transaction_currency
instructed_amount
instructed_currency
exchange_rate
instruction_id
end_to_end_id
transaction_id
uetr
mandate_id
account_servicer_reference
debtor_name
debtor_account_id
debtor_agent_bic
ultimate_debtor_name
creditor_name
creditor_account_id
creditor_agent_bic
ultimate_creditor_name
remittance_unstructured
creditor_reference
purpose_code
charges_amount
charges_currency
additional_transaction_information
warning_count
```

### 54.3 Normalized Excel workbook

Recommended sheets:

- `Messages`
- `Containers`
- `Accounts`
- `Balances`
- `Entries`
- `Transactions`
- `References`
- `Parties`
- `Agents`
- `Remittance`
- `Charges`
- `ExchangeRates`
- `Codes`
- `SupplementaryData`
- `Diagnostics`
- `ConversionReport`

Use stable local IDs to relate rows. Write identifiers and reference values as text.

### 54.4 JSON profiles

#### Readable normalized JSON

Designed for analysis and API-like consumption:

```json
{
  "source": {
    "family": "camt.053",
    "namespace": "urn:iso:std:iso:20022:tech:xsd:camt.053.001.14"
  },
  "statements": [
    {
      "id": "SYNTHETIC-STATEMENT-1",
      "account": {},
      "balances": [],
      "entries": []
    }
  ],
  "diagnostics": []
}
```

#### Preserving JSON

Contains:

- expanded XML names;
- attributes;
- source order;
- lexical values;
- source locations;
- unknown elements;
- canonical projections.

Clearly label which JSON model is selected.

### 54.5 CSV-to-camt.053 minimum mapping

The generator requires or derives, with explicit consent:

- target namespace/version;
- group/message ID;
- creation date/time;
- statement ID;
- account identification;
- account currency where required/profiled;
- entry amount;
- amount currency;
- credit/debit indicator or signed rule;
- booking/value date policy;
- status;
- references/remittance where provided;
- balance strategy if balances are generated.

Do not invent bank identity, proprietary code, signature, or authenticity.

---

## 55. Appendix C — Diagnostic code catalogue


| Code | Default severity | Layer | Meaning |
| --- | --- | --- | --- |
| FILE001_EMPTY | error | File layer | Input has no usable bytes |
| FILE002_LIMIT | error | File layer | Configured local safety limit exceeded |
| ENC001_INVALID_UTF8 | error/warning | Encoding | Invalid UTF-8 or undecodable sequence |
| XML001_NOT_WELL_FORMED | error | XML | Parser reports malformed XML |
| XML002_DOCTYPE_FORBIDDEN | error | Security | DOCTYPE detected |
| XML003_ENTITY_FORBIDDEN | error | Security | Entity declaration/reference policy violation |
| XML004_XINCLUDE_FORBIDDEN | error | Security | XInclude detected |
| XML005_DEPTH_LIMIT | error | Security | Maximum nesting depth exceeded |
| XML006_NODE_LIMIT | error | Security | Node/text/attribute limit exceeded |
| ID001_UNKNOWN_ROOT | error | Identification | Supported CAMT payload not found |
| ID002_UNKNOWN_NAMESPACE | warning/error | Identification | CAMT-like root uses unsupported namespace |
| ID003_FAMILY_ROOT_MISMATCH | error | Identification | Namespace family and message root conflict |
| ID004_MULTIPLE_PAYLOADS | warning | Identification | More than one logical document detected |
| ENV001_APPHDR_DETECTED | info | Envelope | Business Application Header detected |
| SIG001_SIGNATURE_DETECTED | warning | Signature | Signature present; edits may invalidate it |
| SIG002_NOT_VERIFIED | info | Signature | Product has not verified authenticity |
| XSD001_SCHEMA_UNAVAILABLE | warning | XSD | No local schema for exact namespace |
| XSD002_INVALID | error | XSD | Document violates selected schema |
| XSD003_LOCAL_IMPORT_MISSING | error | XSD | Schema catalogue is incomplete |
| SEM001_MISSING_ACCOUNT_CONTEXT | warning | Semantic | Statement/report lacks usable account context |
| SEM002_UNKNOWN_CDTDBT | error | Semantic | Credit/debit value unsupported |
| SEM003_INVALID_AMOUNT | error | Semantic | Amount cannot be represented exactly |
| SEM004_DATE_ORDER | warning | Semantic | Date relationship appears inconsistent |
| SEM005_CURRENCY_CONTEXT | warning | Semantic | Amount currency conflicts with context/profile |
| SEM006_ENTRY_DETAIL_TOTAL | warning | Semantic | Transaction details do not reconcile with parent entry under selected rule |
| BAL001_MISSING_OPENING | info/warning | Reconciliation | No usable opening balance |
| BAL002_MISSING_CLOSING | info/warning | Reconciliation | No usable closing balance |
| BAL003_MISMATCH | warning/error | Reconciliation | Balance equation does not reconcile |
| BAL004_MULTI_CURRENCY | info | Reconciliation | Totals partitioned by currency |
| DUP001_EXACT_REFERENCE | warning | Duplicates | Strong duplicate evidence from exact references |
| DUP002_PROBABLE | info/warning | Duplicates | Possible duplicate requires review |
| MAP001_UNMAPPED_SOURCE | warning | Conversion | Source element not represented in output |
| MAP002_DEFAULT_INSERTED | info | Conversion | User/profile default inserted |
| MAP003_CARDINALITY_LOSS | warning | Conversion | Multiple values collapsed |
| MAP004_PRECISION_CHANGE | warning | Conversion | Target cannot preserve lexical precision |
| MAP005_SIGNATURE_REMOVED | warning | Conversion | Source signature not carried to output |
| CSV001_FORMULA_SENSITIVE | warning | Spreadsheet | Value neutralised or requires policy choice |
| GEN001_REQUIRED_METADATA | error | Generation | Required output metadata missing |
| GEN002_USER_GENERATED | info | Generation | Output is user-generated, not bank-issued |
| PROFILE001_UNTESTED | warning | Compatibility | Selected target has no current evidence |
| PROFILE002_PROPRIETARY_CODE | warning | Compatibility | Unknown target-specific code |
| PERF001_CANCELLED | info | Performance | User cancelled operation |
| PERF002_MEMORY_RISK | warning/error | Performance | Operation exceeds safe browser budget |

### 55.1 Diagnostic stability

- A stable code's meaning must not change incompatibly.
- Add version applicability in documentation.
- User values must not appear in telemetry.
- Full local UI messages may display source values when needed, but the sanitised support export does not.
- Every safe repair references its source diagnostic.
- A profile may raise or lower severity, but the base rule remains visible.

---

## 56. Appendix D — Synthetic fixture catalogue

### 56.1 Core valid fixtures

```text
camt052-v14-minimal.xml
camt053-v14-minimal.xml
camt054-v14-minimal.xml
camt053-v14-multi-account.xml
camt053-v14-multi-statement.xml
camt053-v14-multi-txdtls.xml
camt053-v14-entry-without-details.xml
camt053-v14-multi-currency.xml
camt053-v14-reversal.xml
camt053-v14-charges-exchange.xml
camt053-v14-structured-remittance.xml
camt053-v14-proprietary-codes.xml
camt053-v14-supplementary-data.xml
camt053-v14-apphdr.xml
camt053-v14-unicode.xml
```

### 56.2 Invalid fixtures

```text
xml-malformed-unclosed.xml
xml-doctype-external-entity.xml
xml-entity-expansion.xml
xml-xinclude.xml
camt-unknown-namespace.xml
camt-root-family-mismatch.xml
camt053-missing-required-element.xml
camt053-invalid-decimal.xml
camt053-invalid-date.xml
camt053-invalid-credit-debit.xml
camt053-balance-mismatch.xml
camt053-entry-detail-total-mismatch.xml
camt053-signature-detected.xml
```

### 56.3 Conversion fixtures

```text
camt053-to-entry-csv.expected.csv
camt053-to-transaction-csv.expected.csv
camt053-to-normalized-workbook.expected.json
camt053-to-json.expected.json
csv-to-camt053.input.csv
csv-to-camt053.expected.xml
mt940-to-camt053.input.sta
mt940-to-camt053.expected.xml
mt940-to-camt053.expected-loss.json
camt053-to-mt940.expected.sta
camt053-to-mt940.expected-loss.json
```

### 56.4 Privacy fixtures

```text
camt053-sensitive-synthetic.xml
camt053-redacted.expected.xml
camt053-pseudonymized.expected.xml
camt053-anonymization-report.expected.json
```

All “sensitive” values are synthetic.

### 56.5 Large fixtures

Generate rather than commit huge files:

```bash
pnpm fixture:large --family camt.053 --version 14 --entries 10000
pnpm fixture:large --family camt.053 --version 14 --entries 100000 --tx-per-entry 3
pnpm fixture:large --family camt.052 --version 14 --entries 250000
```

Generation must be deterministic from a seed and must never use production data.

---

## 57. Appendix E — Version and schema registry policy

### 57.1 Support levels

| Level | Meaning |
| --- | --- |
| Identify only | Namespace/message recognised; no structural interpretation guarantee |
| View compatibility | Common fields parsed; unknown content preserved; no full XSD guarantee |
| Validate | Exact local XSD and validator tests available |
| Convert from | Source mapping and loss report tested |
| Generate | Exact-version serializer and valid fixtures tested |
| Stable | Full documented operation set and regression coverage |

### 57.2 Initial version strategy

Do not claim support for every historical namespace at launch.

Recommended approach:

1. support the current catalogue version for identification, viewing, XSD validation, and selected exports;
2. add a small set of older versions selected from actual use evidence;
3. keep the generic preserving viewer able to identify unsupported versions safely;
4. add serializer/generation only after exact tests;
5. document per-operation support.

The exact initial older-version list must be decided after reviewing search demand, bank/application profiles, available official schemas, and test fixtures.

### 57.3 Registry page format

For every namespace:

```text
Namespace
Message name
Catalogue status
Official source
Schema checksum
Identification: yes/no
Viewer: full/compatibility/no
XSD validation: yes/no
CSV export: yes/no
Excel export: yes/no
JSON export: yes/no
Generation: yes/no
MT940 conversion: yes/no
Known limitations
Fixtures
Last reviewed
```

### 57.4 Update rule

A new current ISO version does not make older files invalid. Update:

- current-version badge;
- schemas and provenance;
- differences;
- parser/tests;
- generation options;
- content;
- compatibility profiles.

Do not remove an older supported version solely because a newer version is published.

---

# End of master blueprint

This README is the primary product and engineering source of truth. Major deviations require an architectural decision record, updated tests, and a documented reason.
# camttools
