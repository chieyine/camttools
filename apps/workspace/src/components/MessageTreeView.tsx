import type { ViewerSummary } from "../viewer-contract";

const maximumVisibleEntries = 200;

export function MessageTreeView({ summary, onSource }: { readonly summary: ViewerSummary; readonly onSource: (path: string) => void }) {
  return <section className="card"><p className="eyebrow">Preserved hierarchy</p><h3>Message tree</h3><p className="hint">Document → account report/statement/notification → balances and entries → transaction details. Large branches are bounded to keep the browser responsive.</p>
    <ul className="message-tree"><li><strong>{summary.messageId}</strong><span>{summary.family} · {summary.namespace}</span>
      <ul>{summary.containers.map((container) => <li key={container.sourcePath}><button type="button" onClick={() => onSource(container.sourcePath)}>{container.kind}: {container.id}</button><span>{container.accountId ?? "Account not mapped"}</span>
        <ul><li><span>Balances ({container.balances.length})</span><ul>{container.balances.map((balance) => <li key={balance.sourcePath}><button type="button" onClick={() => onSource(balance.sourcePath)}>{balance.type ?? "Balance"} · {balance.amount?.signedLexical ?? balance.amount?.lexical ?? "amount not mapped"} {balance.amount?.currency}</button></li>)}</ul></li>
          <li><span>Entries ({container.entries.length})</span><ul>{container.entries.slice(0, maximumVisibleEntries).map((entry) => <li key={entry.sourcePath}><button type="button" onClick={() => onSource(entry.sourcePath)}>{entry.reference ?? entry.id} · {entry.amount?.signedLexical ?? entry.amount?.lexical ?? "amount not mapped"} {entry.amount?.currency}</button>{entry.details.length ? <ul>{entry.details.map((detail) => <li key={detail.sourcePath}><button type="button" onClick={() => onSource(detail.sourcePath)}>{detail.id}</button><span>Transaction detail</span></li>)}</ul> : null}</li>)}</ul>{container.entries.length > maximumVisibleEntries ? <p className="hint">Showing the first {maximumVisibleEntries} entries. Use Entries &amp; details for the full windowed list.</p> : null}</li>
        </ul>
      </li>)}</ul>
    </li></ul>
  </section>;
}
