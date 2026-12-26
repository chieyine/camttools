import { type KeyboardEvent as ReactKeyboardEvent, useCallback, useDeferredValue, useEffect, useRef, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { SourceDialog } from "./components/SourceDialog";
import { WorkspaceTabPanel } from "./components/WorkspaceTabPanel";
import type { ReconciliationResult } from "@camttools/camt-validation";
import type { ExportReport } from "@camttools/camt-export";
import type { CamtComparisonReport, TransformationPreview } from "@camttools/camt-transform";
import { workspaceLimits } from "@camttools/runtime-config";
import type { SearchHit, ViewerSummary, ViewerTab, ViewerWorkerCommand, ViewerWorkerEvent } from "./viewer-contract";
import { releaseMetadata } from "./release";

const publicSiteOrigin = import.meta.env.VITE_PUBLIC_SITE_ORIGIN ?? "https://camttools.com";
const tabs: ReadonlyArray<{ readonly id: ViewerTab; readonly label: string }> = [{ id: "overview", label: "Overview" }, { id: "tree", label: "Message tree" }, { id: "entries", label: "Entries & details" }, { id: "indexes", label: "Indexes & extractors" }, { id: "duplicates", label: "Duplicates" }, { id: "validation", label: "Validation" }, { id: "diagnostics", label: "Diagnostics" }, { id: "reconciliation", label: "Reconciliation" }, { id: "exports", label: "Exports" }, { id: "tools", label: "Compare & format" }, { id: "profiles", label: "Profiles" }, { id: "privacy", label: "Privacy" }, { id: "repair", label: "Repair" }, { id: "raw", label: "Raw XML" }];

function download(bytes: ArrayBuffer, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([bytes], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.hidden = true;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

export function App() {
  const input = useRef<HTMLInputElement>(null);
  const paste = useRef<HTMLTextAreaElement>(null);
  const workspaceSearch = useRef<HTMLInputElement>(null);
  const worker = useRef<Worker | null>(null);
  const operation = useRef<string | null>(null);
  const receive = useRef<(message: ViewerWorkerEvent) => void>(() => undefined);
  const [summary, setSummary] = useState<ViewerSummary>();
  const [rejection, setRejection] = useState<ViewerWorkerEvent & { type: "REJECTED" }>();
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<ViewerTab>("overview");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [hits, setHits] = useState<readonly SearchHit[]>([]);
  const [source, setSource] = useState<{ title: string; xml: string }>();
  const [reconciliation, setReconciliation] = useState<ReconciliationResult>();
  const [exportReport, setExportReport] = useState<ExportReport>();
  const [privacyPreview, setPrivacyPreview] = useState<Omit<TransformationPreview, "outputBytes">>();
  const [sha256, setSha256] = useState<string>();
  const [comparison, setComparison] = useState<{ readonly rightFileName: string; readonly report: CamtComparisonReport }>();
  const [notice, setNotice] = useState<{ readonly tone: "success" | "error"; readonly message: string }>();

  const createWorker = useCallback(() => {
    const instance = new Worker(new URL("./ingestion.worker.ts", import.meta.url), { type: "module" });
    instance.addEventListener("message", (event: MessageEvent<ViewerWorkerEvent>) => receive.current(event.data));
    instance.addEventListener("error", () => { setBusy(false); setNotice({ tone: "error", message: "The local processing worker stopped unexpectedly. Cancel or reload before trying again." }); });
    instance.addEventListener("messageerror", () => { setBusy(false); setNotice({ tone: "error", message: "The browser could not decode a local worker response." }); });
    return instance;
  }, []);
  const send = useCallback((command: ViewerWorkerCommand, transfer?: Transferable[]) => { if (!worker.current) { setNotice({ tone: "error", message: "The local processing worker is unavailable. Reload the page and try again." }); return; } worker.current.postMessage(command, transfer ?? []); }, []);
  const id = useCallback(() => { const value = crypto.randomUUID(); operation.current = value; return value; }, []);

  receive.current = (message) => {
      if (message.type === "LOADED") { setSummary(message.summary); setRejection(undefined); setBusy(false); setTab("overview"); setSha256(undefined); setComparison(undefined); setNotice(undefined); }
      else if (message.type === "REJECTED") { setRejection(message); setSummary(undefined); setBusy(false); }
      else if (message.type === "SEARCH_RESULTS") setHits(message.hits);
      else if (message.type === "RAW") setSource({ title: "Original XML", xml: message.xml });
      else if (message.type === "SOURCE") setSource({ title: message.sourcePath, xml: message.xml });
      else if (message.type === "ORIGINAL") download(message.bytes, message.fileName, "application/xml");
      else if (message.type === "RECONCILIATION") setReconciliation(message.result);
      else if (message.type === "REPORT") download(message.bytes, message.fileName, "application/json");
      else if (message.type === "HASH") setSha256(message.value);
      else if (message.type === "EXPORTED") { download(message.bytes, message.fileName, message.mediaType); download(message.reportJson, `${message.fileName}.report.json`, "application/json"); setExportReport(message.report); setNotice({ tone: "success", message: `${message.fileName} and its loss report were downloaded.` }); }
      else if (message.type === "ANON_PREVIEWED") setPrivacyPreview(message.preview);
      else if (message.type === "ANON_OUTPUT") { download(message.xml, message.fileName, "application/xml"); download(message.reportJson, `${message.fileName}.report.json`, "application/json"); setPrivacyPreview(undefined); setNotice({ tone: "success", message: `${message.fileName} and its transformation report were downloaded.` }); }
      else if (message.type === "COMPARED") { setComparison({ rightFileName: message.rightFileName, report: message.report }); setNotice({ tone: "success", message: message.report.equal ? "The canonical comparison found no differences." : `Comparison complete: ${message.report.items.length} differences found.` }); }
      else if (message.type === "FORMATTED") { download(message.bytes, message.fileName, "application/xml"); setNotice({ tone: "success", message: `${message.fileName} was formatted, securely reopened, and downloaded.` }); }
      else if (message.type === "PURGED") { setSummary(undefined); setRejection(undefined); setHits([]); setQuery(""); setSource(undefined); setReconciliation(undefined); setPrivacyPreview(undefined); setSha256(undefined); setComparison(undefined); setNotice(undefined); setBusy(false); if (input.current) input.current.value = ""; }
      else if (message.type === "FAILED") { setBusy(false); setNotice({ tone: "error", message: `${message.code}: ${message.message}` }); }
  };

  useEffect(() => {
    const instance = createWorker();
    worker.current = instance;
    return () => instance.terminate();
  }, [createWorker]);

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (event.defaultPrevented) return;
      const modifier = event.ctrlKey || event.metaKey;
      if (modifier && event.key.toLocaleLowerCase() === "o") { event.preventDefault(); input.current?.click(); return; }
      if (summary && modifier && event.key.toLocaleLowerCase() === "f") { event.preventDefault(); workspaceSearch.current?.focus(); return; }
      if (summary && modifier && event.key.toLocaleLowerCase() === "s") { event.preventDefault(); setTab("exports"); return; }
      if (summary && event.altKey && /^[1-9]$/.test(event.key)) { const selected = tabs[Number(event.key) - 1]; if (selected) { event.preventDefault(); setTab(selected.id); } }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [summary]);

  useEffect(() => {
    if (!summary) return;
    send({ type: "SEARCH", operationId: id(), query: deferredQuery });
  }, [deferredQuery, id, send, summary]);

  async function loadFile(file: File) { if(file.size>workspaceLimits.maximumBytes){setRejection({type:"REJECTED",operationId:id(),diagnostics:[{code:"INPUT_TOO_LARGE",layer:"input",severity:"fatal",message:`The file exceeds the ${workspaceLimits.maximumBytes}-byte safety limit.`}]});return;} setBusy(true); setRejection(undefined); setNotice(undefined); try { const bytes = await file.arrayBuffer(); send({ type: "LOAD", operationId: id(), fileName: file.name, bytes }, [bytes]); } catch { setBusy(false); setNotice({ tone: "error", message: "The browser could not read that local file." }); } }
  function loadPastedXml() { const value = paste.current?.value ?? ""; const bytes = new TextEncoder().encode(value); if (bytes.byteLength === 0) { setRejection({ type: "REJECTED", operationId: id(), diagnostics: [{ code: "INPUT_EMPTY", layer: "input", severity: "fatal", message: "Paste an XML document before opening it." }] }); return; } if (bytes.byteLength > workspaceLimits.maximumBytes) { setRejection({ type: "REJECTED", operationId: id(), diagnostics: [{ code: "INPUT_TOO_LARGE", layer: "input", severity: "fatal", message: `The pasted XML exceeds the ${workspaceLimits.maximumBytes}-byte safety limit.` }] }); return; } setBusy(true); setRejection(undefined); const buffer = bytes.buffer; send({ type: "LOAD", operationId: id(), fileName: "pasted-camt.xml", bytes: buffer }, [buffer]); if (paste.current) paste.current.value = ""; }
  function loadSample(sample: "052" | "053" | "054") { setBusy(true); send({ type: "LOAD_SAMPLE", operationId: id(), sample }); }
  function showSource(sourcePath: string) { send({ type: "GET_SOURCE", operationId: id(), sourcePath }); }
  function reset() { setBusy(true); send({ type: "PURGE", operationId: id() }); }
  function cancel() { worker.current?.terminate(); worker.current = createWorker(); operation.current = null; setBusy(false); }
  async function compareFile(file: File) { if (file.size > workspaceLimits.maximumBytes) { setNotice({ tone: "error", message: `The comparison file exceeds the ${Math.round(workspaceLimits.maximumBytes / 1024 / 1024)} MiB safety limit.` }); return; } setNotice(undefined); try { const bytes = await file.arrayBuffer(); send({ type: "COMPARE", operationId: id(), fileName: file.name, bytes }, [bytes]); } catch { setNotice({ tone: "error", message: "The browser could not read the comparison file." }); } }
  function downloadComparison() { if (!comparison) return; const bytes = new TextEncoder().encode(JSON.stringify(comparison.report, null, 2) + "\n").buffer; download(bytes, `${summary?.fileName ?? "left"}-vs-${comparison.rightFileName}.comparison.json`, "application/json"); }
  function selectTab(next: ViewerTab) { setTab(next); if (next === "raw") send({ type: "GET_RAW", operationId: id() }); }
  function navigateTabs(event: ReactKeyboardEvent<HTMLButtonElement>, index: number) { const key = event.key; if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return; event.preventDefault(); const nextIndex = key === "Home" ? 0 : key === "End" ? tabs.length - 1 : key === "ArrowRight" ? (index + 1) % tabs.length : (index - 1 + tabs.length) % tabs.length; const next = tabs[nextIndex]!; selectTab(next.id); document.getElementById(`tab-${next.id}`)?.focus(); }

  return <main>
    <header className="workspace-header"><a href={publicSiteOrigin} aria-label="Return to CAMT Tools">CAMT Tools</a><span className="local-badge"><span aria-hidden="true">●</span> Private workspace</span></header>
    <section className="workspace-shell" aria-labelledby="workspace-title">
      <p className="eyebrow">Local CAMT explorer</p><h1 id="workspace-title">See the statement behind the XML.</h1><p className="lede">Open a CAMT file locally, follow its account → entry → transaction hierarchy, and jump back to the exact source. Nothing is uploaded.</p>
      {!summary ? <section className="dropzone" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const file = event.dataTransfer.files[0]; if (file && !busy) void loadFile(file); }} aria-describedby="file-status">
        <div className="file-icon" aria-hidden="true">XML</div><h2>Open a CAMT file</h2><p id="file-status">{busy ? "Building the local preserving model…" : "Choose a file, drag it here, or explore a synthetic sample."}</p>
        <input className="visually-hidden" ref={input} type="file" accept=".xml,.camt,text/xml,application/xml" onChange={(event) => { const file = event.currentTarget.files?.[0]; if (file) void loadFile(file); }} />
        {busy ? <button type="button" onClick={cancel}>Cancel opening</button> : <button type="button" onClick={() => input.current?.click()}>Choose a CAMT file</button>}
        <div className="samples" aria-label="Synthetic samples"><span>Or try:</span>{(["052", "053", "054"] as const).map((sample) => <button className="sample-button" type="button" disabled={busy} key={sample} onClick={() => loadSample(sample)}>camt.{sample}</button>)}</div>
        <details className="paste-panel"><summary>Paste XML</summary><label htmlFor="paste-xml">Paste a synthetic or redacted CAMT document</label><textarea id="paste-xml" ref={paste} rows={8} spellCheck={false} placeholder="&lt;Document …&gt;" /><button type="button" disabled={busy} onClick={loadPastedXml}>Open pasted XML</button></details>
        <p className="input-guidance">Supports <a href={`${publicSiteOrigin}/formats/camt052`}>camt.052</a>, <a href={`${publicSiteOrigin}/formats/camt053`}>camt.053</a>, and <a href={`${publicSiteOrigin}/formats/camt054`}>camt.054</a> registered V08/V14 namespaces. Desktop limit: {Math.round(workspaceLimits.maximumBytes / 1024 / 1024)} MiB; mobile guidance is lower. <a href={`${publicSiteOrigin}/versions`}>View version policy</a>.</p>
      </section> : null}
      {rejection ? <section className="result-panel" aria-live="polite"><p className="eyebrow">File not accepted</p><h2>The safety or identification gate stopped this file.</h2><ul>{rejection.diagnostics.map((item, index) => <li key={`${item.code}-${index}`}><strong>{item.code}</strong> — {item.message}</li>)}</ul><button type="button" onClick={reset}>Clear file</button></section> : null}
      {notice ? <div className="operation-notice" data-tone={notice.tone} role={notice.tone === "error" ? "alert" : "status"}><span>{notice.message}</span><button type="button" aria-label="Dismiss notification" onClick={() => setNotice(undefined)}>Dismiss</button></div> : null}
      {summary ? <>
        <section className="document-bar" aria-label="Open document"><div><p className="eyebrow">{summary.messageId} · {summary.fileName}</p><h2>{summary.family} version {summary.version}</h2><p>{summary.namespace}</p><p className="detection-meta">Wrapper: {summary.wrapper ?? "none"} · AppHdr: {summary.appHeaderMessageId ?? "not present"} · {summary.appHeaderMessageId && summary.appHeaderMessageId !== summary.messageId ? "mismatch detected" : "identity consistent"}</p>{sha256 ? <p className="file-hash"><strong>SHA-256</strong> {sha256}</p> : null}</div><div className="document-actions"><button type="button" onClick={() => send({ type: "DOWNLOAD_ORIGINAL", operationId: id() })}>Download original</button><button type="button" onClick={() => send({ type: "HASH_ORIGINAL", operationId: id() })}>Calculate SHA-256</button><button className="danger-button" type="button" onClick={reset}>Purge & reset</button></div></section>
        <section className="search-panel"><label htmlFor="workspace-search">Search accounts, entries, references, parties, codes and remittance</label><input ref={workspaceSearch} id="workspace-search" type="search" value={query} onChange={(event) => setQuery(event.currentTarget.value)} placeholder="Try ENTRY-1 or Invoice" aria-describedby="search-state" /><span id="search-state" className="visually-hidden">{query !== deferredQuery ? "Updating results" : `${hits.length} results`}</span>{query ? <ul className="search-results" aria-live="polite" aria-busy={query !== deferredQuery}>{hits.length > 0 ? hits.map((hit, index) => <li key={`${hit.sourcePath}-${hit.kind}-${index}`}><button type="button" onClick={() => showSource(hit.sourcePath)}><span>{hit.kind}</span><strong>{hit.label}</strong><small>{hit.context}</small></button></li>) : <li className="empty">No local matches.</li>}</ul> : null}</section>
        <div className="tabs" role="tablist" aria-label="Document views">{tabs.map((item, index) => <button type="button" role="tab" id={`tab-${item.id}`} aria-selected={tab === item.id} aria-controls={`panel-${item.id}`} tabIndex={tab === item.id ? 0 : -1} key={item.id} onKeyDown={event => navigateTabs(event, index)} onClick={() => selectTab(item.id)}>{item.label}</button>)}</div>
        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} tabIndex={0}><WorkspaceTabPanel tab={tab} summary={summary} {...(reconciliation ? { reconciliation } : {})} {...(exportReport ? { exportReport } : {})} {...(privacyPreview ? { privacyPreview } : {})} {...(comparison ? { comparison } : {})} onSource={showSource} actions={{ diagnostics: () => send({ type: "DOWNLOAD_DIAGNOSTICS", operationId: id() }), reconcile: request => send({ type: "RECONCILE", operationId: id(), request }), reconciliationReport: result => send({ type: "DOWNLOAD_RECONCILIATION", operationId: id(), result }), clearReconciliation: () => setReconciliation(undefined), export: (kind, maximumWideDetails) => send({ type: "EXPORT", operationId: id(), kind, ...(maximumWideDetails ? { maximumWideDetails } : {}) }), clearPrivacy: () => { setPrivacyPreview(undefined); send({ type: "ANON_INVALIDATE", operationId: id() }); }, privacyPreview: (seed, classes, mode) => send({ type: "ANON_PREVIEW", operationId: id(), options: mode === "redact" ? { operation: "redact", classes, removeSignatures: true } : { operation: "anonymise", seed, classes, removeSignatures: true } }), privacyDownload: () => send({ type: "ANON_DOWNLOAD", operationId: id() }), repairPreview: actions => send({ type: "REPAIR_PREVIEW", operationId: id(), options: { actions } }), repairDownload: () => send({ type: "REPAIR_DOWNLOAD", operationId: id() }), raw: () => send({ type: "GET_RAW", operationId: id() }), compare: file => void compareFile(file), downloadComparison, format: mode => send({ type: "FORMAT", operationId: id(), mode }) }} /></div>
      </> : null}
      <aside className="privacy-note"><h2>Local by design</h2><p>The complete preservation tree, raw XML, original bytes, and search index remain inside the dedicated worker. The interface receives only the view rows it needs.</p></aside>
    </section>
    {source ? <SourceDialog title={source.title} xml={source.xml} onClose={() => setSource(undefined)} /> : null}
    <footer><span>Read-only viewer enabled · Editing and XSD validation disabled · Release {releaseMetadata.version} ({releaseMetadata.channel})</span><span>Shortcuts: Ctrl/Cmd+O open · Ctrl/Cmd+F search · Ctrl/Cmd+S exports · Alt+1–9 views</span></footer>
    <Analytics />
  </main>;
}
