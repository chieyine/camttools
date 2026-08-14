import { useState } from "react";
import type { RepairAction, TransformationPreview } from "@camttools/camt-transform";

const actions: readonly { id: RepairAction; label: string; note: string }[] = [
  { id: "normalize-line-endings", label: "Normalise line endings", note: "Convert CRLF/CR to LF without changing XML values." },
  { id: "ensure-final-newline", label: "Ensure final newline", note: "Add one final newline when the document lacks one." }
];

export function RepairView({ preview, onPreview, onDownload, onOptionsChange }: {
  readonly preview?: Omit<TransformationPreview, "outputBytes">;
  readonly onPreview: (options: { readonly actions: readonly RepairAction[] }) => void;
  readonly onDownload: () => void;
  readonly onOptionsChange: () => void;
}) {
  const [selected, setSelected] = useState<RepairAction[]>(["normalize-line-endings", "ensure-final-newline"]);
  return <div className="view-stack">
    <section className="card"><p className="eyebrow">Lexical-safe repair</p><h3>Preview harmless structural cleanup</h3><p className="hint">Only line-ending and final-newline changes are available. Financial values, hierarchy, namespaces, and required fields are never invented.</p>
      <fieldset><legend>Repair actions</legend>{actions.map((item) => <label className="privacy-choice" key={item.id}><input type="checkbox" checked={selected.includes(item.id)} onChange={(event) => { setSelected((current) => event.currentTarget.checked ? [...current, item.id] : current.filter((value) => value !== item.id)); onOptionsChange(); }} /><span><strong>{item.label}</strong><small>{item.note}</small></span></label>)}</fieldset>
      <button type="button" disabled={selected.length === 0} onClick={() => onPreview({ actions: selected })}>Build repair preview</button>
      <p className="warning-copy">The original bytes remain available. A repaired copy may invalidate a digital signature and is not claimed XSD-valid while the schema gate is closed.</p>
    </section>
    {preview ? <section className="card"><p className="eyebrow">Review before download</p><h3>{preview.report.changes.length} proposed changes</h3><ul className="change-preview">{preview.preview.map((item, index) => <li key={`${item.sourcePath}-${index}`}><strong>{item.replacementShape}</strong><span>{item.element}</span><small>{item.sourcePath}</small></li>)}</ul><ul>{preview.report.warnings.map((item) => <li key={item}>{item}</li>)}</ul><button type="button" onClick={onDownload}>Download repaired XML + report</button></section> : null}
  </div>;
}
