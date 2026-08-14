import { useMemo, useState } from "react";
import type { ViewerEntry, ViewerSummary } from "../viewer-contract";

type EntryRow = { readonly container: ViewerSummary["containers"][number]; readonly entry: ViewerEntry };
function decimalParts(value: string): { coefficient: bigint; scale: number } | undefined {
  const match = /^([+-]?)(\d+)(?:\.(\d+))?$/.exec(value.trim());
  if (!match) return undefined;
  const fraction = match[3] ?? "";
  const coefficient = BigInt(`${match[1] === "-" ? "-" : ""}${match[2]}${fraction}`);
  return { coefficient, scale: fraction.length };
}
function compareDecimal(left: string, right: string): number | undefined {
  const a = decimalParts(left); const b = decimalParts(right); if (!a || !b) return undefined;
  const scale = Math.max(a.scale, b.scale);
  const av = a.coefficient * 10n ** BigInt(scale - a.scale); const bv = b.coefficient * 10n ** BigInt(scale - b.scale);
  return av < bv ? -1 : av > bv ? 1 : 0;
}

function EntryDetails({ entry, onSource }: { readonly entry: ViewerEntry; readonly onSource: (path: string) => void }) {
  return <details className="entry-details"><summary>Transaction details ({entry.details.length})</summary>
    {entry.details.length === 0 ? <p className="empty">No child transaction details. This remains an entry-level row.</p> : entry.details.map((detail) => <article key={detail.sourcePath}>
      <div className="card-heading"><h4>{detail.id} <span className="row-level">Detail row</span></h4><button className="text-button" type="button" onClick={() => onSource(detail.sourcePath)}>View source</button></div>
      <dl className="facts"><div><dt>Amounts</dt><dd>{detail.amounts.map((amount) => `${amount.lexical} ${amount.currency}`).join(", ") || "—"}</dd></div><div><dt>References</dt><dd>{detail.references.join(", ") || "—"}</dd></div><div><dt>Parties</dt><dd>{detail.parties.join(", ") || "—"}</dd></div><div><dt>Agents</dt><dd>{detail.agents.join(", ") || "—"}</dd></div><div><dt>Remittance</dt><dd>{detail.remittance.join(" · ") || "—"}</dd></div><div><dt>Bank codes</dt><dd>{detail.codes.join(" · ") || "—"}</dd></div><div><dt>Purpose</dt><dd>{detail.purposes.join(" · ") || "—"}</dd></div><div><dt>Charges / interest</dt><dd>{[...detail.charges, ...detail.interest].join(" · ") || "—"}</dd></div><div><dt>Exchange</dt><dd>{detail.exchange.join(" · ") || "—"}</dd></div><div><dt>Related dates</dt><dd>{detail.relatedDates.join(" · ") || "—"}</dd></div></dl>
    </article>)}
  </details>;
}

export function EntriesView({ summary, onSource }: { readonly summary: ViewerSummary; readonly onSource: (path: string) => void }) {
  const entries = summary.containers.flatMap((container) => container.entries.map((entry) => ({ container, entry })));
  const [query, setQuery] = useState(""); const [account, setAccount] = useState(""); const [currency, setCurrency] = useState(""); const [status, setStatus] = useState(""); const [direction, setDirection] = useState(""); const [from, setFrom] = useState(""); const [to, setTo] = useState(""); const [minAmount, setMinAmount] = useState(""); const [maxAmount, setMaxAmount] = useState(""); const [reversals, setReversals] = useState(false); const [multipleDetails, setMultipleDetails] = useState(false);
  const [page, setPage] = useState(0);
  const accounts = useMemo(() => [...new Set(entries.map(({ container }) => container.accountId).filter((value): value is string => Boolean(value)))], [entries]);
  const currencies = useMemo(() => [...new Set(entries.map(({ entry }) => entry.amount?.currency).filter((value): value is string => Boolean(value)))], [entries]);
  const statuses = useMemo(() => [...new Set(entries.map(({ entry }) => entry.status).filter((value): value is string => Boolean(value)))], [entries]);
  const filtered = entries.filter(({ container, entry }) => {
    const haystack = [container.id, container.accountId, entry.id, entry.reference, entry.accountServicerReference, entry.bankTransactionCodes, entry.additionalInformation, entry.charges, entry.interest, entry.amount?.lexical, entry.amount?.signedLexical, entry.indicator, entry.status, entry.bookingDate, entry.valueDate, ...entry.details.flatMap((detail) => [...detail.references, ...detail.parties, ...detail.remittance, ...detail.codes, ...detail.purposes, ...detail.charges, ...detail.interest, ...detail.exchange, ...detail.relatedDates])].flat().filter(Boolean).join(" ").toLocaleLowerCase();
    if (query.trim() && !haystack.includes(query.trim().toLocaleLowerCase())) return false;
    if (account && container.accountId !== account) return false;
    if (currency && entry.amount?.currency !== currency) return false;
    if (status && entry.status !== status) return false;
    if (direction && entry.indicator !== direction) return false;
    if (reversals && !entry.reversal) return false;
    if (multipleDetails && entry.details.length < 2) return false;
    if (from && (entry.bookingDate ?? entry.valueDate ?? "") < from) return false;
    if (to && (entry.bookingDate ?? entry.valueDate ?? "") > to) return false;
    const amount = entry.amount?.signedLexical ?? entry.amount?.lexical;
    if (minAmount && (!amount || (compareDecimal(amount, minAmount) ?? -1) < 0)) return false;
    if (maxAmount && (!amount || (compareDecimal(amount, maxAmount) ?? 1) > 0)) return false;
    return true;
  });
  const pageSize = 50;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const visible = filtered.slice(safePage * pageSize, (safePage + 1) * pageSize);
  return <section className="card"><div className="card-heading"><div><p className="eyebrow">Hierarchy-safe explorer</p><h3>Entries <span className="row-level">Entry rows</span></h3></div><span>{entries.length} rows</span></div>
    <p className="hint">Parent entry amounts and child transaction details are shown at separate levels and are never totalled together.</p>
    <div className="entry-filters" aria-label="Entry filters"><label>Search<input type="search" value={query} onChange={(event) => setQuery(event.currentTarget.value)} placeholder="Reference, account, amount…" /></label><label>Account<select value={account} onChange={(event) => setAccount(event.currentTarget.value)}><option value="">All accounts</option>{accounts.map((value) => <option key={value}>{value}</option>)}</select></label><label>Currency<select value={currency} onChange={(event) => setCurrency(event.currentTarget.value)}><option value="">All currencies</option>{currencies.map((value) => <option key={value}>{value}</option>)}</select></label><label>Status<select value={status} onChange={(event) => setStatus(event.currentTarget.value)}><option value="">All statuses</option>{statuses.map((value) => <option key={value}>{value}</option>)}</select></label><label>Direction<select value={direction} onChange={(event) => setDirection(event.currentTarget.value)}><option value="">CRDT or DBIT</option><option value="CRDT">CRDT</option><option value="DBIT">DBIT</option></select></label><label>From date<input type="date" value={from} onChange={(event) => setFrom(event.currentTarget.value)} /></label><label>To date<input type="date" value={to} onChange={(event) => setTo(event.currentTarget.value)} /></label><label>Minimum amount<input inputMode="decimal" value={minAmount} onChange={(event) => setMinAmount(event.currentTarget.value)} placeholder="0.00" /></label><label>Maximum amount<input inputMode="decimal" value={maxAmount} onChange={(event) => setMaxAmount(event.currentTarget.value)} placeholder="0.00" /></label><label className="check"><input type="checkbox" checked={reversals} onChange={(event) => setReversals(event.currentTarget.checked)} /> Reversals only</label><label className="check"><input type="checkbox" checked={multipleDetails} onChange={(event) => setMultipleDetails(event.currentTarget.checked)} /> Multiple details</label></div>
    {filtered.length > pageSize ? <nav className="pagination" aria-label="Entry pages"><button type="button" disabled={safePage === 0} onClick={() => setPage((value) => Math.max(0, value - 1))}>Previous</button><span>Page {safePage + 1} of {pageCount} · {filtered.length} matching rows</span><button type="button" disabled={safePage + 1 >= pageCount} onClick={() => setPage((value) => value + 1)}>Next</button></nav> : null}
    {entries.length === 0 ? <p className="empty">No entries mapped in this message.</p> : filtered.length === 0 ? <p className="empty">No entries match the selected filters.</p> : visible.map(({ container, entry }) => <article className="entry-card" key={entry.sourcePath}>
      <div className="card-heading"><div><h4>{entry.reference ?? entry.id}</h4><p>{container.id} · {entry.status ?? "Status not stated"}</p></div><div className="entry-amount">{entry.amount?.signedLexical ?? entry.amount?.lexical ?? "—"} <small>{entry.amount?.currency}</small></div></div>
      <dl className="facts"><div><dt>Direction</dt><dd>{entry.indicator ?? "—"}</dd></div><div><dt>Reversal</dt><dd>{entry.reversal ? "Yes — sign not inverted again" : "No"}</dd></div><div><dt>Booking date</dt><dd>{entry.bookingDate ?? "—"}</dd></div><div><dt>Value date</dt><dd>{entry.valueDate ?? "—"}</dd></div><div><dt>Servicer reference</dt><dd>{entry.accountServicerReference ?? "—"}</dd></div><div><dt>Bank code</dt><dd>{entry.bankTransactionCodes.join(" · ") || "—"}</dd></div><div><dt>Charges / interest</dt><dd>{[...entry.charges, ...entry.interest].join(" · ") || "—"}</dd></div><div><dt>Additional information</dt><dd>{entry.additionalInformation ?? "—"}</dd></div><div><dt>Detail count</dt><dd>{entry.details.length}</dd></div></dl>
      <button className="text-button" type="button" onClick={() => onSource(entry.sourcePath)}>View entry source</button><EntryDetails entry={entry} onSource={onSource} />
    </article>)}
  </section>;
}
