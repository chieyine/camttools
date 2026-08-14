import { useState } from "react";
import type { ExportKind, ExportReport } from "@camttools/camt-export";

const choices: ReadonlyArray<{ readonly kind: ExportKind; readonly title: string; readonly level: string; readonly note: string; readonly family?: "camt.053" }> = [
  { kind: "entry-csv", title: "Entry CSV", level: "One row per Entry", note: "Best for booked-entry analysis." },
  { kind: "transaction-csv", title: "Transaction CSV", level: "One row per TxDtls", note: "Includes parent Entry context." },
  { kind: "wide-csv", title: "Bounded wide CSV", level: "One row per Entry", note: "Indexed detail columns with explicit cardinality loss." },
  { kind: "xlsx", title: "Excel workbook", level: "Linked sheets", note: "Accounts, balances, entries and details stay separate." },
  { kind: "normalized-zip", title: "Normalized ZIP", level: "Relational CSV tables", note: "Includes preservation JSON and metadata." },
  { kind: "canonical-json", title: "Canonical JSON", level: "One document", note: "Financial model and validation report." },
  { kind: "preservation-json", title: "Preservation JSON", level: "One document", note: "Includes raw XML tree and unknown nodes." },
  { kind: "mt940", title: "MT940 legacy export", level: "One :61: per entry", note: "Fail-closed generic profile with a detailed loss report.", family: "camt.053" }
];

export function ExportsView({ family, report, onExport }: { readonly family: string; readonly report?: ExportReport; readonly onExport: (kind: ExportKind, maximum?: number) => void }) {
  const [wide, setWide] = useState(3);
  const available = choices.filter(choice => choice.family === undefined || choice.family === family);
  return <div className="view-stack">
    <section className="card">
      <p className="eyebrow">Read-only downloads</p><h3>Export with hierarchy and loss context</h3>
      <p className="hint">All spreadsheet values are literal text, exact amount strings are retained, and the original file is unchanged.</p>
      <div className="export-grid">{available.map(choice => <article key={choice.kind}><h4>{choice.title}</h4><span className="row-level">{choice.level}</span><p>{choice.note}</p>{choice.kind === "wide-csv" ? <label>Maximum details<input type="number" min="1" max="20" value={wide} onChange={event => setWide(Math.max(1, Math.min(20, Number(event.currentTarget.value))))} /></label> : null}<button type="button" onClick={() => onExport(choice.kind, choice.kind === "wide-csv" ? wide : undefined)}>Download</button></article>)}</div>
    </section>
    {report ? <section className="card"><p className="eyebrow">Last export</p><h3>{report.target}</h3><dl className="facts"><div><dt>Row level</dt><dd>{report.rowLevel}</dd></div><div><dt>Hierarchy</dt><dd>{report.hierarchy}</dd></div><div><dt>Formula policy</dt><dd>{report.formulaPolicy}</dd></div><div><dt>XSD status</dt><dd>{report.xsdStatus}</dd></div></dl><h4>Loss report</h4>{report.losses.length > 0 ? <ul>{report.losses.map((loss, index) => <li key={`${loss.code}-${index}`}><strong>{loss.code}</strong> — {loss.explanation}</li>)}</ul> : <p>No known canonical-field loss for this export profile.</p>}</section> : null}
  </div>;
}
