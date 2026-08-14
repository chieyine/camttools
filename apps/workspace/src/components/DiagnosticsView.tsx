import type { ViewerSummary } from "../viewer-contract";

export function DiagnosticsView({ summary, onDownload }: { readonly summary: ViewerSummary; readonly onDownload: () => void }) {
  return <section className="card"><div className="card-heading"><div><p className="eyebrow">Independent findings</p><h3>Diagnostics</h3></div><button type="button" onClick={onDownload}>Download JSON report</button></div><p className="hint">The report contains local parser, identification, model, and validation evidence. It does not contain telemetry and is not uploaded.</p><ul className="diagnostics">{summary.diagnostics.map((item, index) => <li data-severity={item.severity} key={`${item.code}-${index}`}><div><strong>{item.code}</strong><span>{item.layer} · {item.severity}</span></div><p>{item.message}</p>{item.location ? <small>Line {item.location.line}, column {item.location.column}</small> : null}</li>)}</ul></section>;
}
