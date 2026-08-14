import { addExact, type CamtDocument, type ExactDecimal } from "@camttools/camt-model";
import type { ReconciliationRequest, ReconciliationResult, ValidationFinding } from "./types";

const zero: ExactDecimal = { coefficient: 0n, scale: 0, lexical: "0" };
function negate(value: ExactDecimal): ExactDecimal { return { coefficient: -value.coefficient, scale: value.scale, lexical: value.lexical.startsWith("-") ? value.lexical.slice(1) : `-${value.lexical}` }; }
function signed(value: ExactDecimal, coefficient: bigint): ExactDecimal { const absolute=(coefficient<0n?-coefficient:coefficient).toString().padStart(value.scale+1,"0");const lexical=value.scale===0?`${coefficient}`:`${coefficient<0n?"-":""}${absolute.slice(0,-value.scale)}.${absolute.slice(-value.scale)}`;return{coefficient,scale:value.scale,lexical}; }
function invalid(message: string, request: ReconciliationRequest): ReconciliationResult {
  const finding: ValidationFinding = { code: "BAL006_INVALID_SELECTION", layer: "reconciliation", severity: "error", message, sourcePath: request.containerPath, safeFix: { available: false, automatic: false, signatureEffect: "none" } };
  return { status: "invalid-selection", currency: request.currency, includedEntryPaths: [], excludedEntries: [], finding };
}
export function reconcile(document: CamtDocument, request: ReconciliationRequest): ReconciliationResult {
  const container = document.message.containers.find(({ sourcePath }) => sourcePath === request.containerPath);
  if (!container) return invalid("The selected container does not exist.", request);
  const opening = container.balances.find(({ sourcePath }) => sourcePath === request.openingBalancePath);
  const closing = container.balances.find(({ sourcePath }) => sourcePath === request.closingBalancePath);
  if (!opening?.amount || opening.signedCoefficient === undefined || !closing?.amount || closing.signedCoefficient === undefined) return invalid("Opening and closing balances must both have signed exact amounts.", request);
  if (opening.amount.currency !== request.currency || closing.amount.currency !== request.currency) return invalid("Selected balances do not match the requested currency.", request);
  const included = container.entries.filter((entry) => entry.amount?.currency === request.currency && entry.signedCoefficient !== undefined && request.includedStatuses.includes(entry.status?.value ?? ""));
  const excludedEntries = container.entries.filter((entry) => !included.includes(entry)).map((entry) => ({ sourcePath: entry.sourcePath, reason: entry.amount?.currency !== request.currency ? "different currency" : entry.signedCoefficient === undefined ? "no supported CRDT/DBIT sign" : "status excluded" }));
  const entryNet = included.reduce((sum, entry) => addExact(sum, signed(entry.amount!.decimal, entry.signedCoefficient!)), zero);
  const debitTotal = included.filter(({ signedCoefficient }) => signedCoefficient! < 0n).reduce((sum, entry) => addExact(sum, { ...entry.amount!.decimal, coefficient: entry.signedCoefficient! < 0n ? -entry.signedCoefficient! : entry.signedCoefficient! }), zero);
  const creditTotal = included.filter(({ signedCoefficient }) => signedCoefficient! >= 0n).reduce((sum, entry) => addExact(sum, { ...entry.amount!.decimal, coefficient: entry.signedCoefficient! }), zero);
  const openingSigned = signed(opening.amount.decimal, opening.signedCoefficient);
  const closingSigned = signed(closing.amount.decimal, closing.signedCoefficient);
  const calculated = addExact(openingSigned, entryNet);
  const difference = addExact(calculated, negate(closingSigned));
  const matches = difference.coefficient === 0n;
  const finding: ValidationFinding | undefined = matches ? undefined : { code: "BAL003_MISMATCH", layer: "reconciliation", severity: "warning", message: "Opening balance plus included entries does not equal the selected closing balance.", sourcePath: container.sourcePath, evidence: [openingSigned.lexical, entryNet.lexical, closingSigned.lexical, difference.lexical], safeFix: { available: false, automatic: false, signatureEffect: "none" } };
  return { status: matches ? "reconciled" : "mismatch", currency: request.currency, opening: openingSigned, closing: closingSigned, entryNet, debitTotal, creditTotal, difference, includedEntryPaths: included.map(({ sourcePath }) => sourcePath), excludedEntries, ...(finding ? { finding } : {}) };
}
