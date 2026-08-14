import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildCamtModel } from "@camttools/camt-model";
import { reconcile, validateCamtDocument } from "../src/index";

const bytes = (xml: string) => new TextEncoder().encode(xml);
const golden = new Uint8Array(readFileSync(new URL("../../../fixtures/valid/golden-camt053-v14.xml", import.meta.url)));
function model(input: Uint8Array) { const result = buildCamtModel(input); if (!result.ok) throw new Error(result.diagnostics.map(({ code }) => code).join(",")); return result.document; }
const ns = "urn:iso:std:iso:20022:tech:xsd:camt.053.001.14";

describe("layered validation", () => {
  it("keeps XSD, profiles, and compatibility explicitly unavailable", () => {
    const report = validateCamtDocument(model(golden));
    expect(report.layers.find(({ layer }) => layer === "xml")?.status).toBe("passed");
    expect(report.layers.find(({ layer }) => layer === "xsd")?.status).toBe("unavailable");
    expect(report.findings).toContainEqual(expect.objectContaining({ code: "XSD001_SCHEMA_UNAVAILABLE" }));
    expect(report.findings).toContainEqual(expect.objectContaining({ code: "PROFILE001_UNTESTED" }));
  });

  it("detects semantic issues with paths, contexts, evidence, and safe-fix metadata", () => {
    const xml = `<Document xmlns="${ns}"><BkToCstmrStmt><GrpHdr><MsgId>X</MsgId></GrpHdr><Stmt><Id>S</Id><Acct><Ccy>EUR</Ccy></Acct><Ntry><NtryRef>E</NtryRef><Amt Ccy="USD">10.00</Amt><CdtDbtInd>OTHER</CdtDbtInd><BookgDt><Dt>2026-08-13</Dt></BookgDt><ValDt><Dt>2026-08-12</Dt></ValDt></Ntry></Stmt></BkToCstmrStmt></Document>`;
    const report = validateCamtDocument(model(bytes(xml)));
    expect(report.findings).toContainEqual(expect.objectContaining({ code: "SEM001_MISSING_ACCOUNT_CONTEXT", sourcePath: expect.any(String), safeFix: expect.objectContaining({ available: true, automatic: false }) }));
    expect(report.findings).toContainEqual(expect.objectContaining({ code: "SEM002_UNKNOWN_CDTDBT", context: { containerId: "S", entryId: "E" } }));
    expect(report.findings).toContainEqual(expect.objectContaining({ code: "SEM004_DATE_ORDER" }));
    expect(report.findings).toContainEqual(expect.objectContaining({ code: "SEM005_CURRENCY_CONTEXT", evidence: ["EUR", "USD"] }));
  });

  it("reports parent/detail variance as an observation and exact-reference duplicates without deleting", () => {
    const xml = `<Document xmlns="${ns}"><BkToCstmrStmt><GrpHdr><MsgId>X</MsgId></GrpHdr><Stmt><Id>S</Id><Acct><Id><IBAN>DE1</IBAN></Id><Ccy>EUR</Ccy></Acct><Ntry><NtryRef>DUP</NtryRef><Amt Ccy="EUR">10.00</Amt><CdtDbtInd>CRDT</CdtDbtInd><Sts>BOOK</Sts><NtryDtls><TxDtls><Amt Ccy="EUR">4.00</Amt></TxDtls></NtryDtls></Ntry><Ntry><NtryRef>DUP</NtryRef><Amt Ccy="EUR">3.00</Amt><CdtDbtInd>CRDT</CdtDbtInd><Sts>BOOK</Sts></Ntry></Stmt></BkToCstmrStmt></Document>`;
    const report = validateCamtDocument(model(bytes(xml)));
    expect(report.findings).toContainEqual(expect.objectContaining({ code: "SEM006_ENTRY_DETAIL_TOTAL", severity: "warning" }));
    expect(report.findings).toContainEqual(expect.objectContaining({ code: "DUP001_EXACT_REFERENCE", message: expect.stringContaining("no deletion") }));
  });
});

describe("explicit reconciliation", () => {
  const document = model(bytes(`<Document xmlns="${ns}"><BkToCstmrStmt><GrpHdr><MsgId>X</MsgId></GrpHdr><Stmt><Id>S</Id><Acct><Id><IBAN>DE1</IBAN></Id><Ccy>EUR</Ccy></Acct><Bal><Tp><CdOrPrtry><Cd>OPBD</Cd></CdOrPrtry></Tp><Amt Ccy="EUR">100.00</Amt><CdtDbtInd>CRDT</CdtDbtInd></Bal><Bal><Tp><CdOrPrtry><Cd>CLBD</Cd></CdOrPrtry></Tp><Amt Ccy="EUR">105.00</Amt><CdtDbtInd>CRDT</CdtDbtInd></Bal><Ntry><NtryRef>C</NtryRef><Amt Ccy="EUR">10.00</Amt><CdtDbtInd>CRDT</CdtDbtInd><Sts>BOOK</Sts></Ntry><Ntry><NtryRef>D</NtryRef><Amt Ccy="EUR">5.00</Amt><CdtDbtInd>DBIT</CdtDbtInd><Sts>BOOK</Sts></Ntry><Ntry><NtryRef>P</NtryRef><Amt Ccy="EUR">99.00</Amt><CdtDbtInd>CRDT</CdtDbtInd><Sts>PDNG</Sts></Ntry></Stmt></BkToCstmrStmt></Document>`));
  const container = document.message.containers[0]!;
  const request = { containerPath: container.sourcePath, currency: "EUR", openingBalancePath: container.balances[0]!.sourcePath, closingBalancePath: container.balances[1]!.sourcePath, includedStatuses: ["BOOK"] };
  it("reconciles exact balances and excludes pending entries by explicit status", () => {
    const result = reconcile(document, request);
    expect(result.status).toBe("reconciled");
    expect(result.entryNet).toMatchObject({ coefficient: 500n, scale: 2 });
    expect(result.debitTotal).toMatchObject({ coefficient: 500n });
    expect(result.creditTotal).toMatchObject({ coefficient: 1000n });
    expect(result.excludedEntries).toContainEqual(expect.objectContaining({ reason: "status excluded" }));
  });
  it("requires explicit same-currency opening and closing selections", () => {
    expect(reconcile(document, { ...request, currency: "USD" }).status).toBe("invalid-selection");
  });
  it("keeps displayed signed lexical values consistent with coefficients", () => {
    const negative = model(bytes(`<Document xmlns="${ns}"><BkToCstmrStmt><GrpHdr><MsgId>X</MsgId></GrpHdr><Stmt><Id>S</Id><Acct><Id><IBAN>DE1</IBAN></Id><Ccy>EUR</Ccy></Acct><Bal><Tp><CdOrPrtry><Cd>OPBD</Cd></CdOrPrtry></Tp><Amt Ccy="EUR">-100.00</Amt><CdtDbtInd>DBIT</CdtDbtInd></Bal><Bal><Tp><CdOrPrtry><Cd>CLBD</Cd></CdOrPrtry></Tp><Amt Ccy="EUR">-100.00</Amt><CdtDbtInd>DBIT</CdtDbtInd></Bal></Stmt></BkToCstmrStmt></Document>`));
    const container = negative.message.containers[0]!;
    const result = reconcile(negative, { containerPath: container.sourcePath, currency: "EUR", openingBalancePath: container.balances[0]!.sourcePath, closingBalancePath: container.balances[1]!.sourcePath, includedStatuses: [] });
    expect(result.opening).toMatchObject({ coefficient: -10000n, lexical: "-100.00" });
    expect(result.closing).toMatchObject({ coefficient: -10000n, lexical: "-100.00" });
  });
});
