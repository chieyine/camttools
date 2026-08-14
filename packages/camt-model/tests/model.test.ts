import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { addExact, buildCamtModel, parseExactDecimal, signedCoefficient, sumMoney } from "../src/index";

const fixture = (name: string) => new Uint8Array(readFileSync(new URL(`../../../fixtures/valid/${name}`, import.meta.url)));

describe("exact decimal arithmetic", () => {
  it("preserves lexical precision and aligns scales without Number", () => {
    expect(parseExactDecimal("00100.2300")).toEqual({ coefficient: 1002300n, scale: 4, lexical: "00100.2300" });
    expect(addExact(parseExactDecimal("0.10"), parseExactDecimal("0.0200"))).toEqual({ coefficient: 1200n, scale: 4, lexical: "0.1200" });
    expect(() => parseExactDecimal("1e3")).toThrow();
  });

  it("applies CRDT/DBIT sign independently from reversal and rejects mixed currency totals", () => {
    const eur = { currency: "EUR", decimal: parseExactDecimal("12.3400"), sourcePath: "/Amt[1]" };
    expect(signedCoefficient(eur, "DBIT")).toBe(-123400n);
    expect(signedCoefficient(eur, "CRDT")).toBe(123400n);
    expect(signedCoefficient(eur, "OTHER")).toBeUndefined();
    expect(() => sumMoney([eur, { ...eur, currency: "USD" }])).toThrow("different currencies");
  });
});

describe("preserving CAMT model", () => {
  it("maps statement hierarchy without merging parent entries and child details", () => {
    const result = buildCamtModel(fixture("golden-camt053-v14.xml"));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const document = result.document;
    const statement = document.message.containers[0]!;
    const entry = statement.entries[0]!;
    expect(document.message).toMatchObject({ family: "camt.053", version: 14, groupMessageId: { value: "GOLDEN-053" } });
    expect(statement).toMatchObject({ kind: "statement", id: { value: "STATEMENT-1" }, electronicSequenceNumber: { value: "0007" } });
    expect(statement.account).toMatchObject({ id: { value: "DE02120300000000202051" }, idType: "IBAN", currency: { value: "EUR" } });
    expect(statement.account.servicerBic?.value).toBe("BYLADEM1001");
    expect(statement.account.owners).toEqual([]);
    expect(statement.balances[0]?.amount?.decimal.lexical).toBe("00100.2300");
    expect(entry.amount?.decimal).toEqual({ coefficient: 123400n, scale: 4, lexical: "12.3400" });
    expect(entry.signedCoefficient).toBe(-123400n);
    expect(entry.reversalIndicator).toBe(true);
    expect(entry.accountServicerReference?.value).toBe("0000123");
    expect(entry.bankTransactionCodes.map(({ value }) => value)).toEqual(["PMNT", "ICDT", "ESCT"]);
    expect(entry.entryDetails).toHaveLength(1);
    expect(entry.entryDetails[0]?.transactionDetails).toHaveLength(2);
    expect(entry.entryDetails[0]?.transactionDetails[0]?.amounts).toHaveLength(1);
    expect(entry.entryDetails[0]?.transactionDetails[0]?.amounts[0]?.decimal.lexical).toBe("5.0000");
  });

  it("preserves paths, temporal choices, offsets, unknown nodes, supplementary data, and original bytes", () => {
    const bytes = fixture("golden-camt053-v14.xml");
    const firstByte = bytes[0];
    const result = buildCamtModel(bytes);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    bytes[0] = 0;
    const statement = result.document.message.containers[0]!;
    const entry = statement.entries[0]!;
    expect(result.document.xml.originalBytes[0]).toBe(firstByte);
    expect(entry.sourcePath).toContain("/Document[1]/BkToCstmrStmt[1]/Stmt[1]/Ntry[1]");
    expect(entry.bookingDate).toMatchObject({ kind: "date", lexical: "2026-08-12" });
    expect(entry.valueDate).toMatchObject({ kind: "date-time", lexical: "2026-08-12T09:45:00-04:00", offset: "-04:00" });
    expect(entry.unknownNodes.some(({ localName }) => localName === "SyntheticEntryExtension")).toBe(true);
    expect(entry.entryDetails[0]?.transactionDetails[0]?.unknownNodes.some(({ localName }) => localName === "SyntheticTxExtension")).toBe(true);
    expect(result.document.message.supplementaryData[0]?.rawXml).toContain("supplementary value");
    expect(Object.isFrozen(result.document)).toBe(true);
  });

  it.each([
    ["minimal-camt052-v08.xml", "camt.052", 8, "report", "0000456"],
    ["minimal-camt054-v14.xml", "camt.054", 14, "notification", "GB29NWBK60161331926819"]
  ])("maps %s with exact family semantics", (name, family, version, kind, accountId) => {
    const result = buildCamtModel(fixture(name));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.document.message).toMatchObject({ family, version });
    expect(result.document.message.containers[0]).toMatchObject({ kind, account: { id: { value: accountId } } });
  });
});
