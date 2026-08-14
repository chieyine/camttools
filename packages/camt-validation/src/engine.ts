import { addExact, type CamtDocument, type CamtEntry, type ExactDecimal, type PreservedXmlNode } from "@camttools/camt-model";
import type { RepairPreview, SafeFix, ValidationFinding, ValidationLayer, ValidationLayerResult, ValidationReport } from "./types";

const noFix = { available: false, automatic: false, signatureEffect: "none" } as const;
const editable = (description: string) => ({ available: true, automatic: false, description, signatureEffect: "may-invalidate" } as const);
function indexNodes(root: PreservedXmlNode) { const map = new Map<string, PreservedXmlNode>(); const visit = (node: PreservedXmlNode) => { map.set(node.sourcePath, node); node.children.forEach(visit); }; visit(root); return map; }
function finding(code: string, layer: ValidationLayer, severity: "info" | "warning" | "error", message: string, sourcePath?: string, context?: ValidationFinding["context"], evidence?: string[], fix: SafeFix = noFix): ValidationFinding {
  return { code, layer, severity, message, ...(sourcePath ? { sourcePath } : {}), ...(context ? { context } : {}), ...(evidence ? { evidence } : {}), safeFix: fix };
}
function exactEqual(left: ExactDecimal, right: ExactDecimal) { const scale = Math.max(left.scale, right.scale); return left.coefficient * 10n ** BigInt(scale - left.scale) === right.coefficient * 10n ** BigInt(scale - right.scale); }
function entryRefs(entry: CamtEntry): string[] { return [entry.entryReference?.value, entry.accountServicerReference?.value, ...entry.entryDetails.flatMap((group) => group.transactionDetails.flatMap((detail) => detail.references ? Object.values(detail.references).filter((value): value is { value: string; sourcePath: string } => typeof value === "object" && value !== null && "value" in value).map(({ value }) => value) : []))].filter((value): value is string => Boolean(value) && value !== "NOTPROVIDED"); }

export function validateCamtDocument(document: CamtDocument): ValidationReport {
  const nodes = indexNodes(document.xml.root);
  const findings: ValidationFinding[] = [
    finding("XSD001_SCHEMA_UNAVAILABLE", "xsd", "warning", "No reviewed local XSD is pinned for this exact namespace; XSD validation was not run."),
    finding("PROFILE001_UNTESTED", "profile", "warning", "No bank or application profile was selected or tested."),
    finding("COMPAT001_NOT_ASSESSED", "compatibility", "info", "Importer compatibility was not assessed; base CAMT interpretation does not prove acceptance.")
  ];
  for (const container of document.message.containers) {
    const containerId = container.id?.value ?? container.localId;
    const context = { containerId };
    if (!container.account.id) findings.push(finding("SEM001_MISSING_ACCOUNT_CONTEXT", "semantic", "warning", "The container lacks a usable canonical account identifier.", container.account.sourcePath, context, undefined, editable("Add or map an account identifier after reviewing the source.")));
    const accountCurrency = container.account.currency?.value;
    for (const balance of container.balances) {
      if (balance.creditDebitIndicator && !["CRDT", "DBIT"].includes(balance.creditDebitIndicator.value)) findings.push(finding("SEM002_UNKNOWN_CDTDBT", "semantic", "error", `Unsupported credit/debit indicator ${balance.creditDebitIndicator.value}.`, balance.creditDebitIndicator.sourcePath, context));
      if (accountCurrency && balance.amount?.currency && balance.amount.currency !== accountCurrency) findings.push(finding("SEM005_CURRENCY_CONTEXT", "semantic", "warning", "Balance currency differs from account currency.", balance.amount.sourcePath, context, [accountCurrency, balance.amount.currency]));
    }
    const seen = new Map<string, CamtEntry>();
    for (const entry of container.entries) {
      const entryContext = { containerId, entryId: entry.entryReference?.value ?? entry.localId };
      if (entry.creditDebitIndicator && !["CRDT", "DBIT"].includes(entry.creditDebitIndicator.value)) findings.push(finding("SEM002_UNKNOWN_CDTDBT", "semantic", "error", `Unsupported credit/debit indicator ${entry.creditDebitIndicator.value}.`, entry.creditDebitIndicator.sourcePath, entryContext));
      if (accountCurrency && entry.amount?.currency && entry.amount.currency !== accountCurrency) findings.push(finding("SEM005_CURRENCY_CONTEXT", "semantic", "warning", "Entry currency differs from account currency.", entry.amount.sourcePath, entryContext, [accountCurrency, entry.amount.currency]));
      if (entry.bookingDate && entry.valueDate && entry.bookingDate.lexical > entry.valueDate.lexical) findings.push(finding("SEM004_DATE_ORDER", "semantic", "warning", "Booking date is later than value date in lexical calendar order.", entry.valueDate.sourcePath, entryContext));
      const details = entry.entryDetails.flatMap(({ transactionDetails }) => transactionDetails);
      const detailAmounts = details.flatMap((detail) => detail.amounts[0] ? [detail.amounts[0]] : []);
      const sameCurrency = entry.amount && detailAmounts.length > 0 && detailAmounts.every((amount) => amount.currency === entry.amount!.currency);
      if (sameCurrency) {
        const total = detailAmounts.slice(1).reduce((sum, amount) => addExact(sum, amount.decimal), detailAmounts[0]!.decimal);
        if (!exactEqual(total, entry.amount!.decimal)) findings.push(finding("SEM006_ENTRY_DETAIL_TOTAL", "semantic", "warning", "Child transaction amounts do not equal the parent entry amount. This is a consistency observation, not an XSD error.", entry.sourcePath, entryContext, [entry.amount!.decimal.lexical, total.lexical]));
      }
      for (const reference of new Set(entryRefs(entry))) {
        const prior = seen.get(reference);
        if (prior) findings.push(finding("DUP001_EXACT_REFERENCE", "duplicates", "warning", "Two entries share an exact non-placeholder reference. Review both; no deletion was performed.", entry.sourcePath, entryContext, [prior.sourcePath, entry.sourcePath, reference]));
        else seen.set(reference, entry);
      }
    }
    const opening = container.balances.filter((balance) => ["OPBD", "PRCD"].includes(balance.type?.value ?? ""));
    const closing = container.balances.filter((balance) => ["CLBD", "CLAV", "ITBD"].includes(balance.type?.value ?? ""));
    if (opening.length === 0) findings.push(finding("BAL001_MISSING_OPENING", "reconciliation", "info", "No recognised opening-balance candidate is available.", container.sourcePath, context));
    if (closing.length === 0) findings.push(finding("BAL002_MISSING_CLOSING", "reconciliation", "info", "No recognised closing-balance candidate is available.", container.sourcePath, context));
    if (opening.length > 1 || closing.length > 1) findings.push(finding("BAL005_SELECTION_REQUIRED", "reconciliation", "info", "Multiple balance candidates exist. Choose opening and closing balances explicitly.", container.sourcePath, context));
  }
  for (const item of findings) if (item.sourcePath) { const node = nodes.get(item.sourcePath); if (node) Object.assign(item, { sourceRange: node.sourceRange }); }
  const layerNames: ValidationLayer[] = ["xml", "identification", "xsd", "semantic", "reconciliation", "duplicates", "profile", "compatibility"];
  const layers: ValidationLayerResult[] = layerNames.map((layer) => {
    if (layer === "xml" || layer === "identification") return { layer, status: "passed", findings: [] };
    const scoped = findings.filter((item) => item.layer === layer);
    const status = layer === "xsd" ? "unavailable" : scoped.some((item) => item.severity === "error") ? "failed" : scoped.some((item) => item.severity === "warning") ? "warning" : scoped.length ? "not-run" : "passed";
    return { layer, status, findings: scoped };
  });
  const repairPreviews: RepairPreview[] = findings.filter((item) => item.safeFix.available && item.sourcePath).map((item) => ({ diagnosticCode: item.code, sourcePath: item.sourcePath!, description: item.safeFix.description ?? "Review and edit this value.", reversible: true, applied: false, signatureEffect: "may-invalidate" }));
  return { layers, findings, repairPreviews };
}
