import type { CamtBalance, CamtContainer, CamtDocument, CamtEntry } from "@camttools/camt-model";
import type { CamtComparisonItem, CamtComparisonReport } from "./types";

const text = (value: string | bigint | boolean | undefined) => value === undefined ? undefined : String(value);
const balanceKey = (balance: CamtBalance, index: number) => `${balance.type?.value ?? "unknown"}|${balance.date?.lexical ?? "undated"}|${balance.amount?.currency ?? ""}|${index + 1}`;
const entryKey = (entry: CamtEntry, index: number) => entry.entryReference?.value ? `entry-reference:${entry.entryReference.value}` : entry.accountServicerReference?.value ? `servicer-reference:${entry.accountServicerReference.value}` : `source-order:${index + 1}`;
const containerKey = (container: CamtContainer, index: number) => container.id?.value ? `id:${container.id.value}` : container.account.id?.value ? `account:${container.account.id.value}:${index + 1}` : `source-order:${index + 1}`;
interface ReferenceRow { readonly key: string; readonly sourcePath: string; }
function references(entry: CamtEntry): ReferenceRow[] { return entry.entryDetails.flatMap(group => group.transactionDetails.flatMap(detail => detail.references ? Object.entries(detail.references).flatMap(([name, item]) => typeof item === "object" && item && "value" in item ? [{ key: `${name}:${(item as { value: string }).value}`, sourcePath: (item as { sourcePath: string }).sourcePath }] : []) : [])); }

function fields(scope: CamtComparisonItem["scope"], key: string, leftPath: string | undefined, rightPath: string | undefined, left: Record<string, unknown>, right: Record<string, unknown>, items: CamtComparisonItem[]) {
  for (const field of [...new Set([...Object.keys(left), ...Object.keys(right)])].sort()) {
    const a = text(left[field] as string | bigint | boolean | undefined); const b = text(right[field] as string | bigint | boolean | undefined);
    if (a !== b) items.push({ kind: "changed", scope, key, field, ...(a !== undefined ? { left: a } : {}), ...(b !== undefined ? { right: b } : {}), ...(leftPath ? { leftSourcePath: leftPath } : {}), ...(rightPath ? { rightSourcePath: rightPath } : {}) });
  }
}

function pair<T>(scope: CamtComparisonItem["scope"], left: readonly T[], right: readonly T[], keyOf: (value: T, index: number) => string, source: (value: T) => string, items: CamtComparisonItem[], compare: (key: string, a: T, b: T) => void) {
  const group = (values: readonly T[]) => { const map = new Map<string, T[]>(); values.forEach((value, index) => { const key = keyOf(value, index); map.set(key, [...(map.get(key) ?? []), value]); }); return map; };
  const a = group(left); const b = group(right);
  for (const key of [...new Set([...a.keys(), ...b.keys()])].sort()) {
    const av = a.get(key) ?? []; const bv = b.get(key) ?? []; const common = Math.min(av.length, bv.length);
    for (let index = 0; index < common; index++) compare(`${key}${Math.max(av.length, bv.length) > 1 ? `#${index + 1}` : ""}`, av[index]!, bv[index]!);
    for (const value of av.slice(common)) items.push({ kind: "removed", scope, key, leftSourcePath: source(value) });
    for (const value of bv.slice(common)) items.push({ kind: "added", scope, key, rightSourcePath: source(value) });
  }
}

export function compareCamtDocuments(left: CamtDocument, right: CamtDocument): CamtComparisonReport {
  const items: CamtComparisonItem[] = [];
  fields("message", "message", left.xml.root.sourcePath, right.xml.root.sourcePath, { family: left.message.family, version: left.message.version, namespace: left.message.namespaceUri, messageId: left.message.messageId, groupMessageId: left.message.groupMessageId?.value }, { family: right.message.family, version: right.message.version, namespace: right.message.namespaceUri, messageId: right.message.messageId, groupMessageId: right.message.groupMessageId?.value }, items);
  pair("container", left.message.containers, right.message.containers, containerKey, value => value.sourcePath, items, (key, a, b) => {
    fields("container", key, a.sourcePath, b.sourcePath, { kind: a.kind, id: a.id?.value, accountId: a.account.id?.value, currency: a.account.currency?.value, sequence: a.electronicSequenceNumber?.value, from: a.periodFrom?.lexical, to: a.periodTo?.lexical }, { kind: b.kind, id: b.id?.value, accountId: b.account.id?.value, currency: b.account.currency?.value, sequence: b.electronicSequenceNumber?.value, from: b.periodFrom?.lexical, to: b.periodTo?.lexical }, items);
    pair("balance", a.balances, b.balances, balanceKey, value => value.sourcePath, items, (balanceId, x, y) => fields("balance", `${key}/${balanceId}`, x.sourcePath, y.sourcePath, { type: x.type?.value, amount: x.amount?.decimal.lexical, currency: x.amount?.currency, direction: x.creditDebitIndicator?.value, date: x.date?.lexical }, { type: y.type?.value, amount: y.amount?.decimal.lexical, currency: y.amount?.currency, direction: y.creditDebitIndicator?.value, date: y.date?.lexical }, items));
    pair("entry", a.entries, b.entries, entryKey, value => value.sourcePath, items, (entryId, x, y) => { fields("entry", `${key}/${entryId}`, x.sourcePath, y.sourcePath, { reference: x.entryReference?.value, servicerReference: x.accountServicerReference?.value, amount: x.amount?.decimal.lexical, currency: x.amount?.currency, direction: x.creditDebitIndicator?.value, reversal: x.reversalIndicator, status: x.status?.value, bookingDate: x.bookingDate?.lexical, valueDate: x.valueDate?.lexical, details: x.entryDetails.reduce((sum, group) => sum + group.transactionDetails.length, 0) }, { reference: y.entryReference?.value, servicerReference: y.accountServicerReference?.value, amount: y.amount?.decimal.lexical, currency: y.amount?.currency, direction: y.creditDebitIndicator?.value, reversal: y.reversalIndicator, status: y.status?.value, bookingDate: y.bookingDate?.lexical, valueDate: y.valueDate?.lexical, details: y.entryDetails.reduce((sum, group) => sum + group.transactionDetails.length, 0) }, items); pair("reference", references(x), references(y), value => value.key, value => value.sourcePath, items, () => undefined); });
  });
  const count = (kind: CamtComparisonItem["kind"]) => items.filter(item => item.kind === kind).length;
  return { format: "camttools-comparison", formatVersion: 1, leftMessageId: left.message.messageId, rightMessageId: right.message.messageId, leftNamespace: left.message.namespaceUri, rightNamespace: right.message.namespaceUri, equal: items.length === 0, assumptions: ["Containers use explicit IDs when available; entries use entry reference, then account-servicer reference, then stable source order.", "Duplicate keys are paired in source order and retain numbered keys.", "Amounts are compared as exact lexical strings; no floating-point coercion or semantic equivalence is inferred.", "Unknown preserved XML is outside the canonical field comparison and remains available in preservation JSON."], items, counts: { added: count("added"), removed: count("removed"), changed: count("changed") } };
}
