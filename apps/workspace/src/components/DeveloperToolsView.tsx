import type { CamtComparisonReport } from "@camttools/camt-transform";

interface DeveloperToolsViewProps {
  readonly primaryFileName: string;
  readonly comparison?: { readonly rightFileName: string; readonly report: CamtComparisonReport };
  readonly onCompare: (file: File) => void;
  readonly onDownloadComparison: () => void;
  readonly onFormat: (mode: "pretty" | "compact") => void;
}

export function DeveloperToolsView({ primaryFileName, comparison, onCompare, onDownloadComparison, onFormat }: DeveloperToolsViewProps) {
  return <div className="view-stack">
    <section className="card">
      <p className="eyebrow">Exact, evidence-linked differences</p>
      <h3>Compare with another CAMT file</h3>
      <p className="hint">The current file remains the left side. The second file is parsed locally, compared by explicit identifiers and stable fallbacks, then discarded.</p>
      <label className="file-action">Comparison file<input type="file" accept=".xml,.camt,text/xml,application/xml" onChange={(event) => { const file = event.currentTarget.files?.[0]; if (file) onCompare(file); event.currentTarget.value = ""; }} /></label>
      {comparison ? <div className="comparison-result" aria-live="polite">
        <div className="card-heading"><div><p className="eyebrow">{comparison.report.equal ? "No canonical differences" : "Differences found"}</p><h4>{primaryFileName} → {comparison.rightFileName}</h4></div><button type="button" onClick={onDownloadComparison}>Download JSON report</button></div>
        <dl className="facts"><div><dt>Added</dt><dd>{comparison.report.counts.added}</dd></div><div><dt>Removed</dt><dd>{comparison.report.counts.removed}</dd></div><div><dt>Changed</dt><dd>{comparison.report.counts.changed}</dd></div></dl>
        {comparison.report.items.length > 0 ? <div className="table-wrap"><table><caption>First {Math.min(100, comparison.report.items.length)} canonical differences</caption><thead><tr><th>Change</th><th>Scope</th><th>Key / field</th><th>Left</th><th>Right</th></tr></thead><tbody>{comparison.report.items.slice(0, 100).map((item, index) => <tr key={`${item.kind}-${item.scope}-${item.key}-${item.field ?? ""}-${index}`}><td>{item.kind}</td><td>{item.scope}</td><td>{item.key}{item.field ? ` · ${item.field}` : ""}</td><td>{item.left ?? item.leftSourcePath ?? "—"}</td><td>{item.right ?? item.rightSourcePath ?? "—"}</td></tr>)}</tbody></table></div> : <p>No canonical-field differences were found under the documented matching assumptions.</p>}
        {comparison.report.items.length > 100 ? <p className="hint">The table is capped at 100 rows for responsiveness. The downloaded report contains all {comparison.report.items.length} differences.</p> : null}
      </div> : null}
    </section>
    <section className="card">
      <p className="eyebrow">Conservative lexical formatting</p>
      <h3>Format the current XML</h3>
      <p className="hint">Formatting changes inter-element whitespace only, securely reopens the result, and refuses mixed content or CDATA instead of guessing.</p>
      <div className="document-actions"><button type="button" onClick={() => onFormat("pretty")}>Download pretty XML</button><button type="button" onClick={() => onFormat("compact")}>Download compact XML</button></div>
    </section>
  </div>;
}
