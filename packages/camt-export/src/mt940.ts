import type { CamtBalance, CamtContainer, CamtDocument, CamtEntry } from "@camttools/camt-model";
import type { ExportArtifact, ExportLossItem, ExportOptions, ExportReport } from "./types";

const encoder = new TextEncoder();
function fail(code: string, path: string): never { throw new Error(`${code}: required MT940 source field is unavailable at ${path}.`); }
function clean(value: string, maximum: number): string { return value.replace(/[\r\n:]/g, " ").replace(/[^\x20-\x7e]/g, "?").trim().slice(0, maximum); }
function date(value: string | undefined, path: string): string { if (!value || !/^\d{4}-\d{2}-\d{2}/.test(value)) return fail("MT940_DATE_REQUIRED", path); return `${value.slice(2, 4)}${value.slice(5, 7)}${value.slice(8, 10)}`; }
function amount(value: string | undefined, path: string): string { if (!value || !/^\d+(?:\.\d+)?$/.test(value)) return fail("MT940_AMOUNT_REQUIRED", path); const normalized = value.replace(/^0+(?=\d)/, "").replace(".", ","); if (normalized.replace(",", "").length > 15) return fail("MT940_AMOUNT_TOO_LONG", path); return normalized; }
function mark(value: string | undefined, path: string): "C" | "D" { if (value === "CRDT") return "C"; if (value === "DBIT") return "D"; return fail("MT940_DIRECTION_REQUIRED", path); }
function chooseBalance(container: CamtContainer, codes: readonly string[], label: string): CamtBalance { const matches = container.balances.filter(item => item.type?.value && codes.includes(item.type.value)); if (matches.length !== 1) return fail(`MT940_${label}_BALANCE_${matches.length ? "AMBIGUOUS" : "REQUIRED"}`, container.sourcePath); return matches[0]!; }
function reference(entry: CamtEntry): string { return clean(entry.accountServicerReference?.value ?? entry.entryReference?.value ?? "NONREF", 16) || "NONREF"; }
function narrativeSource(entry: CamtEntry): string { const values = entry.entryDetails.flatMap(group => group.transactionDetails.flatMap(detail => [...detail.remittance.map(item => item.value), ...Object.values(detail.references ?? {}).flatMap(item => typeof item === "object" && item && "value" in item ? [(item as { value: string }).value] : [])])); return values.join(" | ") || entry.additionalInformation?.value || entry.entryReference?.value || ""; }
function narrativeLines(value: string): string[] { const cleaned = clean(value, 390); const chunks = cleaned.match(/.{1,65}/g) ?? []; return chunks.map((chunk, index) => index === 0 ? `:86:${chunk}` : chunk); }
function transformed(value: string, maximum: number): boolean { return value.length > maximum || /[\r\n:]|[^\x20-\x7e]/.test(value); }
function unknownCount(container: CamtContainer): number { return container.unknownNodes.length + container.account.unknownNodes.length + container.balances.reduce((sum, balance) => sum + balance.unknownNodes.length, 0) + container.entries.reduce((sum, entry) => sum + entry.unknownNodes.length + entry.entryDetails.reduce((groupSum, group) => groupSum + group.unknownNodes.length + group.transactionDetails.reduce((detailSum, detail) => detailSum + detail.unknownNodes.length, 0), 0), 0); }

function block(container: CamtContainer, losses: ExportLossItem[]): string {
  if (container.kind !== "statement") return fail("MT940_STATEMENT_REQUIRED", container.sourcePath);
  const account = clean(container.account.id?.value ?? "", 35); if (!account) return fail("MT940_ACCOUNT_REQUIRED", container.account.sourcePath);
  const currency = container.account.currency?.value; if (!currency || !/^[A-Z]{3}$/.test(currency)) return fail("MT940_CURRENCY_REQUIRED", container.account.sourcePath);
  const opening = chooseBalance(container, ["OPBD", "PRCD"], "OPENING"); const closing = chooseBalance(container, ["CLBD", "CLAV"], "CLOSING");
  if (opening.amount?.currency !== currency || closing.amount?.currency !== currency) return fail("MT940_BALANCE_CURRENCY_MISMATCH", container.sourcePath);
  const statementReference = container.id?.value ?? "CAMTTOOLS"; if (transformed(statementReference, 16)) losses.push({ code: "MT940_FIELD_NORMALISED", status: "transformed", source: container.id?.sourcePath ?? container.sourcePath, target: ":20:", explanation: "The statement reference was truncated or transliterated to the conservative ASCII field limit." });
  if (transformed(container.account.id?.value ?? "", 35)) losses.push({ code: "MT940_FIELD_NORMALISED", status: "transformed", source: container.account.id?.sourcePath ?? container.account.sourcePath, target: ":25:", explanation: "The account identifier was truncated or transliterated to the conservative ASCII field limit." });
  const lines = [`:20:${clean(statementReference, 16) || "CAMTTOOLS"}`, `:25:${account}`, `:28C:${clean(container.electronicSequenceNumber?.value ?? container.legalSequenceNumber?.value ?? "1", 5) || "1"}/1`, `:60F:${mark(opening.creditDebitIndicator?.value, opening.sourcePath)}${date(opening.date?.lexical, opening.sourcePath)}${currency}${amount(opening.amount?.decimal.lexical, opening.sourcePath)}`];
  for (const entry of container.entries) {
    if (entry.amount?.currency !== currency) return fail("MT940_ENTRY_CURRENCY_MISMATCH", entry.sourcePath);
    const reversal = entry.reversalIndicator ? "R" : ""; const transactionCode = entry.bankTransactionCodes.some(item => item.value.includes("PMNT")) ? "NTRF" : "NMSC";
    const referenceSource = entry.accountServicerReference?.value ?? entry.entryReference?.value ?? "NONREF"; if (transformed(referenceSource, 16)) losses.push({ code: "MT940_FIELD_NORMALISED", status: "transformed", source: entry.accountServicerReference?.sourcePath ?? entry.entryReference?.sourcePath ?? entry.sourcePath, target: ":61:", explanation: "The transaction reference was truncated or transliterated to the conservative ASCII field limit." });
    lines.push(`:61:${date(entry.bookingDate?.lexical, entry.sourcePath)}${reversal}${mark(entry.creditDebitIndicator?.value, entry.sourcePath)}${amount(entry.amount?.decimal.lexical, entry.sourcePath)}${transactionCode}${reference(entry)}`);
    const narrative = narrativeSource(entry); if (transformed(narrative, 390)) losses.push({ code: "MT940_NARRATIVE_NORMALISED", status: "transformed", source: entry.sourcePath, target: ":86:", explanation: "Narrative content was truncated to 390 ASCII characters or transliterated; physical continuation lines are limited to 65 characters." });
    if (narrative) lines.push(...narrativeLines(narrative));
  }
  lines.push(`:62F:${mark(closing.creditDebitIndicator?.value, closing.sourcePath)}${date(closing.date?.lexical, closing.sourcePath)}${currency}${amount(closing.amount?.decimal.lexical, closing.sourcePath)}`);
  losses.push({ code: "MT940_STRUCTURE_REDUCED", status: "transformed", source: container.sourcePath, target: ":61:/:86:", explanation: "Nested CAMT entry and transaction-detail structures are flattened into MT940 statement lines." });
  const unknown = unknownCount(container); if (unknown > 0) losses.push({ code: "MT940_UNKNOWN_XML_OMITTED", status: "omitted", source: container.sourcePath, explanation: `${unknown} unknown or proprietary CAMT nodes cannot be represented by this generic MT940 profile.` });
  return lines.join("\r\n");
}

export function exportMt940(document: CamtDocument, options: ExportOptions = {}): ExportArtifact {
  if (document.message.family !== "camt.053") throw new Error("MT940_CAMT053_REQUIRED: only camt.053 statements are accepted.");
  const losses: ExportLossItem[] = [{ code: "MT940_GENERIC_PROFILE", status: "transformed", source: document.message.namespaceUri, target: "MT940", explanation: "A conservative generic MT940 profile is used; no bank-specific :86: compatibility is claimed." }];
  if (document.message.supplementaryData.length > 0) losses.push({ code: "MT940_SUPPLEMENTARY_DATA_OMITTED", status: "omitted", source: "SplmtryData", explanation: `${document.message.supplementaryData.length} supplementary-data sections cannot be represented in MT940.` });
  const body = `${document.message.containers.map(container => block(container, losses)).join("\r\n-\r\n")}\r\n-\r\n`;
  const report: ExportReport = { sourceMessageId: document.message.messageId, target: "mt940", rowLevel: "entry", formulaPolicy: "not-applicable", exactAmounts: true, hierarchy: "flattened-with-parent-context", signatureEffect: "none-original-unchanged", assumptions: ["Exactly one opening balance (OPBD or PRCD) and closing balance (CLBD or CLAV) is required per statement.", "All balances and entries must use the statement account currency.", "MT940 :86: content is generic ASCII and bank-specific interpretation is not claimed.", "The original CAMT document is unchanged."], losses, xsdStatus: "not-applicable" };
  return { fileName: `${options.fileStem ?? document.message.messageId}.sta`, mediaType: "text/plain;charset=us-ascii", bytes: encoder.encode(body), report };
}
