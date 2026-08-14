import { performance } from "node:perf_hooks";
import { describe, expect, it } from "vitest";
import { buildCamtModel } from "../src/index";

describe("large synthetic ingestion benchmark", () => {
  it("maps 10,000 entries within the release reference budget", { timeout: 20_000 }, () => {
    const count = 10_000;
    const entry = (index: number) => `<Ntry><NtryRef>SYN-${index}</NtryRef><Amt Ccy="EUR">1.00</Amt><CdtDbtInd>${index % 2 ? "DBIT" : "CRDT"}</CdtDbtInd><Sts>BOOK</Sts><BookgDt><Dt>2026-08-12</Dt></BookgDt></Ntry>`;
    const xml = `<?xml version="1.0" encoding="UTF-8"?><Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.14"><BkToCstmrStmt><GrpHdr><MsgId>BENCH-${count}</MsgId></GrpHdr><Stmt><Id>SYNTHETIC-BENCH</Id><Acct><Id><IBAN>DE00000000000000000000</IBAN></Id><Ccy>EUR</Ccy></Acct>${Array.from({ length: count }, (_, index) => entry(index)).join("")}</Stmt></BkToCstmrStmt></Document>`;
    const bytes = new TextEncoder().encode(xml);
    const before = process.memoryUsage().heapUsed;
    const started = performance.now();
    const result = buildCamtModel(bytes);
    const durationMs = Math.round(performance.now() - started);
    const heapDeltaMiB = Math.round((process.memoryUsage().heapUsed - before) / 1024 / 1024);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.document.message.containers[0]?.entries).toHaveLength(count);
    expect(durationMs).toBeLessThan(15_000);
    console.info(JSON.stringify({ synthetic: true, entryCount: count, byteLength: bytes.byteLength, durationMs, heapDeltaMiB, node: process.version, platform: process.platform, arch: process.arch, budgetMs: 15_000 }));
  });
});
