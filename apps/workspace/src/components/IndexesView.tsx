import { useMemo, useState } from "react";
import type { ViewerSummary } from "../viewer-contract";

type IndexKind = "reference" | "party" | "identifier" | "bank-code" | "remittance" | "charges-interest" | "metadata";
interface IndexRow { readonly kind: IndexKind; readonly value: string; readonly context: string; readonly sourcePath: string; }

function rowsFor(summary: ViewerSummary): IndexRow[] {
  const rows: IndexRow[] = [
    { kind: "metadata", value: summary.messageId, context: "Business message", sourcePath: "/Document[1]" },
    ...(summary.groupMessageId ? [{ kind: "reference" as const, value: summary.groupMessageId, context: "Group message ID", sourcePath: "/Document[1]" }] : []),
    ...(summary.appHeaderMessageId ? [{ kind: "reference" as const, value: summary.appHeaderMessageId, context: "AppHdr message ID", sourcePath: "/" }] : [])
  ];
  for (const container of summary.containers) {
    rows.push({ kind: "reference", value: container.id, context: `${container.kind} ID`, sourcePath: container.sourcePath });
    if (container.electronicSequenceNumber) rows.push({ kind: "reference", value: container.electronicSequenceNumber, context: `${container.id} electronic sequence`, sourcePath: container.sourcePath });
    if (container.legalSequenceNumber) rows.push({ kind: "reference", value: container.legalSequenceNumber, context: `${container.id} legal sequence`, sourcePath: container.sourcePath });
    if (container.creationDateTime) rows.push({ kind: "metadata", value: container.creationDateTime, context: `${container.id} creation time`, sourcePath: container.sourcePath });
    if (container.accountId) rows.push({ kind: "identifier", value: container.accountId, context: `${container.accountIdType ?? "Account"} · ${container.id}`, sourcePath: container.sourcePath });
    if (container.servicerBic) rows.push({ kind: "identifier", value: container.servicerBic, context: `Servicer BIC · ${container.id}`, sourcePath: container.sourcePath });
    for (const owner of container.accountOwners) rows.push({ kind: "party", value: owner, context: `Account owner · ${container.id}`, sourcePath: container.sourcePath });
    for (const entry of container.entries) {
      if (entry.reference) rows.push({ kind: "reference", value: entry.reference, context: `${container.id} · ${entry.id}`, sourcePath: entry.sourcePath });
      if (entry.accountServicerReference) rows.push({ kind: "reference", value: entry.accountServicerReference, context: `Account servicer · ${entry.id}`, sourcePath: entry.sourcePath });
      for (const code of entry.bankTransactionCodes) rows.push({ kind: "bank-code", value: code, context: entry.reference ?? entry.id, sourcePath: entry.sourcePath });
      for (const value of [...entry.charges, ...entry.interest]) rows.push({ kind: "charges-interest", value, context: entry.reference ?? entry.id, sourcePath: entry.sourcePath });
      for (const detail of entry.details) {
        for (const value of detail.references) rows.push({ kind: "reference", value, context: `${entry.reference ?? entry.id} · ${detail.id}`, sourcePath: detail.sourcePath });
        for (const value of detail.parties) rows.push({ kind: "party", value, context: `${entry.reference ?? entry.id} · ${detail.id}`, sourcePath: detail.sourcePath });
        for (const value of detail.agents) rows.push({ kind: "identifier", value, context: `Related agent · ${detail.id}`, sourcePath: detail.sourcePath });
        for (const value of detail.codes) rows.push({ kind: "bank-code", value, context: `${entry.reference ?? entry.id} · ${detail.id}`, sourcePath: detail.sourcePath });
        for (const value of detail.remittance) rows.push({ kind: "remittance", value, context: `${entry.reference ?? entry.id} · ${detail.id}`, sourcePath: detail.sourcePath });
        for (const value of [...detail.charges, ...detail.interest, ...detail.exchange, ...detail.purposes, ...detail.relatedDates]) rows.push({ kind: "charges-interest", value, context: `${entry.reference ?? entry.id} · ${detail.id}`, sourcePath: detail.sourcePath });
      }
    }
  }
  return rows;
}

function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

function downloadCsv(rows: readonly IndexRow[], kind: string) {
  const body = [["kind", "value", "context", "source_path"], ...rows.map((row) => [row.kind, row.value, row.context, row.sourcePath])].map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
  const url = URL.createObjectURL(new Blob([body], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `camt-${kind}-index.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

const kinds: readonly { readonly id: "all" | IndexKind; readonly label: string }[] = [
  { id: "all", label: "All indexed values" }, { id: "reference", label: "References" }, { id: "party", label: "Parties" }, { id: "identifier", label: "IBANs, BICs & agents" }, { id: "bank-code", label: "Bank transaction codes" }, { id: "remittance", label: "Remittance" }, { id: "charges-interest", label: "Charges, interest, FX & purpose" }, { id: "metadata", label: "Metadata" }
];

export function IndexesView({ summary, onSource }: { readonly summary: ViewerSummary; readonly onSource: (path: string) => void }) {
  const allRows = useMemo(() => rowsFor(summary), [summary]);
  const [kind, setKind] = useState<"all" | IndexKind>("all");
  const [query, setQuery] = useState("");
  const rows = allRows.filter((row) => (kind === "all" || row.kind === kind) && (!query.trim() || `${row.value} ${row.context}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())));
  return <section className="card"><div className="card-heading"><div><p className="eyebrow">Local extractors</p><h3>References, parties, identifiers, codes, and remittance</h3></div><button type="button" onClick={() => downloadCsv(rows, kind)}>Download visible CSV</button></div><p className="hint">Values remain attached to their source path and context. Repeated party text is not treated as a verified real-world identity. Unknown proprietary codes are shown without invented descriptions.</p>
    <div className="index-controls"><label>Index<select value={kind} onChange={(event) => setKind(event.currentTarget.value as "all" | IndexKind)}>{kinds.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label><label>Contains<input type="search" value={query} onChange={(event) => setQuery(event.currentTarget.value)} placeholder="Filter local values" /></label></div>
    <p aria-live="polite">{rows.length} matching indexed values at mixed, explicitly labelled levels.</p>
    <div className="table-wrap"><table><thead><tr><th>Kind</th><th>Value</th><th>Context</th><th>Source</th></tr></thead><tbody>{rows.slice(0, 500).map((row, index) => <tr key={`${row.sourcePath}-${row.kind}-${index}`}><td>{row.kind}</td><td>{row.value}</td><td>{row.context}</td><td><button className="source-link" type="button" onClick={() => onSource(row.sourcePath)}>XML</button></td></tr>)}</tbody></table></div>{rows.length > 500 ? <p className="hint">The table shows the first 500 matches; the CSV contains all {rows.length} matches.</p> : null}
  </section>;
}
