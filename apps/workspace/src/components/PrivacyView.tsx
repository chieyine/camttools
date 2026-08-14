import { useState } from "react";
import type { PrivacyClass, TransformationPreview } from "@camttools/camt-transform";

const classes: Array<{ id: PrivacyClass; label: string; note: string }> = [
  { id: "account-identifiers", label: "Account and bank identifiers", note: "IBAN, BIC, clearing membership IDs" },
  { id: "names", label: "Names and addresses", note: "Party names and postal address text" },
  { id: "references", label: "Messages and references", note: "Message, statement, entry and transaction IDs" },
  { id: "remittance", label: "Remittance", note: "Unstructured and additional remittance text" },
  { id: "agents", label: "Agents", note: "Agent clearing identifiers" },
  { id: "supplementary-data", label: "Supplementary data", note: "Replaced as an opaque block" }
];

export function PrivacyView({ preview, onPreview, onDownload, onOptionsChange }: {
  readonly preview?: Omit<TransformationPreview, "outputBytes">;
  readonly onPreview: (seed: string, classes: PrivacyClass[], mode: "anonymise" | "redact") => void;
  readonly onDownload: () => void;
  readonly onOptionsChange: () => void;
}) {
  const [seed, setSeed] = useState<string>(crypto.randomUUID());
  const [selected, setSelected] = useState<PrivacyClass[]>(classes.map(({ id }) => id));
  const [mode, setMode] = useState<"anonymise" | "redact">("anonymise");
  return <div className="view-stack">
    <section className="card"><p className="eyebrow">Local privacy copy</p><h3>{mode === "redact" ? "Redact this CAMT document" : "Anonymise this CAMT document"}</h3><p className="hint">{mode === "redact" ? "Selected values are replaced with the literal [REDACTED] marker." : "Repeated values receive repeated format-shaped replacements."} The seed stays in this session, signatures are removed, and the original bytes remain unchanged.</p>
      <label className="seed-field">Local seed <span className="row-level">(anonymisation only)</span><input value={seed} minLength={8} disabled={mode === "redact"} onChange={(event) => { setSeed(event.currentTarget.value); onOptionsChange(); }} /></label>
      <fieldset><legend>Output mode</legend><label className="privacy-choice"><input type="radio" name="privacy-mode" checked={mode === "anonymise"} onChange={() => { setMode("anonymise"); onOptionsChange(); }} /><span><strong>Format-preserving anonymisation</strong><small>Keep repeated values consistent without retaining a mapping.</small></span></label><label className="privacy-choice"><input type="radio" name="privacy-mode" checked={mode === "redact"} onChange={() => { setMode("redact"); onOptionsChange(); }} /><span><strong>Literal redaction</strong><small>Replace selected leaf values with [REDACTED].</small></span></label></fieldset>
      <fieldset><legend>Privacy classes</legend>{classes.map((item) => <label className="privacy-choice" key={item.id}><input type="checkbox" checked={selected.includes(item.id)} onChange={(event) => { setSelected((current) => event.currentTarget.checked ? [...current, item.id] : current.filter((value) => value !== item.id)); onOptionsChange(); }} /><span><strong>{item.label}</strong><small>{item.note}</small></span></label>)}</fieldset>
      <button type="button" disabled={selected.length === 0 || (mode === "anonymise" && seed.length < 8)} onClick={() => onPreview(seed, selected, mode)}>Build change preview</button>
      <p className="warning-copy">Transformed output may remain sensitive. It is not bank-issued or authenticated, and cannot be claimed XSD-valid while the schema gate is closed.</p>
    </section>
    {preview ? <section className="card"><p className="eyebrow">Review before download</p><h3>{preview.report.changes.length} proposed changes</h3><ul className="change-preview">{preview.preview.map((item, index) => <li key={`${item.sourcePath}-${index}`}><strong>{item.privacyClass}</strong><span>{item.element} · {item.replacementShape}</span><small>{item.sourcePath}</small></li>)}</ul><h4>Warnings</h4><ul>{preview.report.warnings.map((item) => <li key={item}>{item}</li>)}</ul><button type="button" onClick={onDownload}>Download {preview.report.operation === "redact" ? "redacted" : "synthetic"} XML + report</button></section> : null}
  </div>;
}
