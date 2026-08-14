import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { diagnosticCodes, inspectCamtBytes, type IngestionLimits } from "../src/index";

const encoder = new TextEncoder();
const namespace = "urn:iso:std:iso:20022:tech:xsd:camt.053.001.14";
const valid = `<?xml version="1.0" encoding="UTF-8"?><Document xmlns="${namespace}"><BkToCstmrStmt><GrpHdr><MsgId>sample</MsgId></GrpHdr></BkToCstmrStmt></Document>`;

function inspect(xml: string) {
  return inspectCamtBytes(encoder.encode(xml));
}

function codes(xml: string) {
  return inspect(xml).diagnostics.map(({ code }) => code);
}

describe("secure ingestion", () => {
  it("exercises the checked-in valid and adversarial corpus", () => {
    const fixture = (group: string, name: string) => readFileSync(new URL(`../../../fixtures/${group}/${name}`, import.meta.url));
    expect(inspectCamtBytes(fixture("valid", "minimal-camt053-v14.xml")).ok).toBe(true);
    expect(inspectCamtBytes(fixture("adversarial", "xxe.xml")).diagnostics).toContainEqual(expect.objectContaining({ code: diagnosticCodes.doctype }));
    expect(inspectCamtBytes(fixture("adversarial", "xinclude.xml")).diagnostics).toContainEqual(expect.objectContaining({ code: diagnosticCodes.xinclude }));
    expect(inspectCamtBytes(fixture("adversarial", "namespace-spoof.xml")).ok).toBe(false);
  });

  it("identifies an exact registered namespace and root", () => {
    const result = inspect(valid);
    expect(result.ok).toBe(true);
    expect(result.identity?.messageId).toBe("camt.053.001.14");
    expect(result.identity?.businessRoot).toBe("BkToCstmrStmt");
    expect(result.encoding?.encoding).toBe("utf-8");
  });

  it("resolves namespace prefixes by URI rather than prefix text", () => {
    const result = inspect(`<iso:Document xmlns:iso="${namespace}"><iso:BkToCstmrStmt/></iso:Document>`);
    expect(result.ok).toBe(true);
    expect(result.identity?.namespace).toBe(namespace);
  });

  it("fails closed for a nearby but unregistered version", () => {
    const result = inspect(`<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.13"><BkToCstmrStmt/></Document>`);
    expect(result.ok).toBe(false);
    expect(result.identity?.messageId).toBe("camt.053.001.13");
    expect(result.diagnostics).toContainEqual(expect.objectContaining({ code: diagnosticCodes.unsupportedNamespace }));
  });

  it("rejects DTDs, entity declarations, and XInclude", () => {
    expect(codes(`<!DOCTYPE Document [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><Document xmlns="${namespace}"><BkToCstmrStmt/></Document>`)).toContain(diagnosticCodes.doctype);
    expect(codes(`<!ENTITY x "value"><Document xmlns="${namespace}"><BkToCstmrStmt/></Document>`)).toContain(diagnosticCodes.entityDeclaration);
    expect(codes(`<Document xmlns="${namespace}" xmlns:xi="http://www.w3.org/2001/XInclude"><BkToCstmrStmt/><xi:include href="https://example.invalid/file"/></Document>`)).toContain(diagnosticCodes.xinclude);
  });

  it("rejects malformed XML and undeclared prefixes", () => {
    expect(codes(`<Document xmlns="${namespace}"><BkToCstmrStmt></Document>`)).toContain(diagnosticCodes.malformed);
    expect(codes(`<x:Document><x:BkToCstmrStmt/></x:Document>`)).toContain(diagnosticCodes.undeclaredPrefix);
    expect(codes(`<Document xmlns="${namespace}" x:flag="1"><BkToCstmrStmt/></Document>`)).toContain(diagnosticCodes.undeclaredPrefix);
    expect(codes(`<a/><Document xmlns="${namespace}"><BkToCstmrStmt/></Document>`)).toContain(diagnosticCodes.malformed);
  });

  it("requires the business root to share Document's exact namespace", () => {
    const result = inspect(`<Document xmlns="${namespace}"><x:BkToCstmrStmt xmlns:x="urn:attacker"/></Document>`);
    expect(result.ok).toBe(false);
    expect(result.diagnostics).toContainEqual(expect.objectContaining({ code: diagnosticCodes.rootMismatch }));
  });

  it("enforces byte, depth, attribute, text, and node limits", () => {
    const base: IngestionLimits = { maximumBytes: 10_000, maximumDepth: 2, maximumAttributesPerElement: 1, maximumTextNodeBytes: 3, maximumNodes: 2 };
    expect(inspectCamtBytes(encoder.encode(valid), { ...base, maximumBytes: 10 }).diagnostics[0]?.code).toBe(diagnosticCodes.tooLarge);
    expect(inspectCamtBytes(encoder.encode(`<a><b><c/></b></a>`), { ...base, maximumNodes: 10 }).diagnostics.some(({ code }) => code === diagnosticCodes.depth)).toBe(true);
    expect(inspectCamtBytes(encoder.encode(`<a x="1" y="2"/>`), base).diagnostics.some(({ code }) => code === diagnosticCodes.attributes)).toBe(true);
    expect(inspectCamtBytes(encoder.encode(`<a>long</a>`), base).diagnostics.some(({ code }) => code === diagnosticCodes.text)).toBe(true);
    expect(inspectCamtBytes(encoder.encode(`<a><b/><c/></a>`), { ...base, maximumDepth: 4 }).diagnostics.some(({ code }) => code === diagnosticCodes.nodes)).toBe(true);
  });

  it("reports AppHdr and Document disagreement independently", () => {
    const result = inspect(`<Envelope xmlns:h="urn:iso:std:iso:20022:tech:xsd:head.001.001.03"><h:AppHdr><h:MsgDefIdr>camt.052.001.14</h:MsgDefIdr></h:AppHdr><Document xmlns="${namespace}"><BkToCstmrStmt/></Document></Envelope>`);
    expect(result.ok).toBe(true);
    expect(result.diagnostics).toContainEqual(expect.objectContaining({ code: diagnosticCodes.appHeaderMismatch, severity: "error" }));
  });

  it("rejects a business root outside Document", () => {
    const result = inspect(`<Envelope><Document xmlns="${namespace}"><Other/></Document><BkToCstmrStmt xmlns="${namespace}"/></Envelope>`);
    expect(result.ok).toBe(false);
    expect(result.diagnostics).toContainEqual(expect.objectContaining({ code: diagnosticCodes.missingBusinessRoot }));
  });

  it("rejects forbidden XML characters and literal markup in attributes", () => {
    expect(codes(`<Document xmlns="${namespace}"><BkToCstmrStmt><GrpHdr><MsgId>&#0;</MsgId></GrpHdr></BkToCstmrStmt></Document>`)).toContain(diagnosticCodes.malformed);
    expect(codes(`<Document xmlns="${namespace}" bad="a<b"><BkToCstmrStmt/></Document>`)).toContain(diagnosticCodes.malformed);
    expect(codes(`<xml:Document xmlns:xml="urn:attacker"><xml:BkToCstmrStmt/></xml:Document>`)).toContain(diagnosticCodes.malformed);
  });
});
