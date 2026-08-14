import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

function highlighted(value: string, query: string): ReactNode {
  if (!query) return value;
  const lower = value.toLocaleLowerCase();
  const needle = query.toLocaleLowerCase();
  const output: ReactNode[] = [];
  let start = 0;
  let match = lower.indexOf(needle);
  while (match >= 0) {
    output.push(value.slice(start, match), <mark key={`${match}-${output.length}`}>{value.slice(match, match + query.length)}</mark>);
    start = match + query.length;
    match = lower.indexOf(needle, start);
  }
  output.push(value.slice(start));
  return output;
}

export function SourceDialog({ title, xml, onClose }: { readonly title: string; readonly xml: string; readonly onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [wrap, setWrap] = useState(false);
  const lines = useMemo(() => xml.split(/\r\n?|\n/), [xml]);
  const matches = query ? lines.reduce((total, line) => total + (line.toLocaleLowerCase().includes(query.toLocaleLowerCase()) ? 1 : 0), 0) : 0;
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog ref={dialog} onClose={onClose} aria-labelledby="source-title"><div className="dialog-heading"><h2 id="source-title">{title}</h2><button type="button" onClick={() => dialog.current?.close()}>Close</button></div><div className="source-tools"><label htmlFor="source-search">Search XML</label><input id="source-search" type="search" value={query} onChange={(event) => setQuery(event.currentTarget.value)} /><span aria-live="polite">{query ? `${matches} matching lines` : `${lines.length} lines`}</span><label className="check"><input type="checkbox" checked={wrap} onChange={(event) => setWrap(event.currentTarget.checked)} /> Wrap lines</label></div><ol className={wrap ? "source-lines source-lines-wrap" : "source-lines"} tabIndex={0}>{lines.map((line, index) => <li key={index} data-match={query && line.toLocaleLowerCase().includes(query.toLocaleLowerCase()) ? "true" : undefined}><code>{highlighted(line, query)}</code></li>)}</ol></dialog>;
}
