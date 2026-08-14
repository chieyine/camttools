import { buildCamtModel, type CamtDocument, type ExactDecimal, type PreservedXmlNode } from "@camttools/camt-model";
import { reconcile, validateCamtDocument } from "@camttools/camt-validation";
import { exportDocument } from "@camttools/camt-export";
import { anonymiseDocument, compareCamtDocuments, formatCamtXml, redactDocument, repairDocument, type TransformationPreview } from "@camttools/camt-transform";
import { workspaceLimits } from "@camttools/runtime-config";
import { diagnostic, diagnosticCodes, inspectCamtBytes } from "@camttools/secure-ingestion";
import { samples } from "./samples";
import type { SearchHit, ViewerContainer, ViewerDetail, ViewerEntry, ViewerMoney, ViewerSummary, ViewerWorkerCommand, ViewerWorkerEvent } from "./viewer-contract";

interface HeldDocument { readonly fileName: string; readonly document: CamtDocument; readonly search: readonly SearchHit[]; readonly nodes: ReadonlyMap<string, string>; }
let held: HeldDocument | undefined;
let pendingPrivacy: TransformationPreview | undefined;
const encoder = new TextEncoder();

function lexicalSigned(decimal: ExactDecimal, signed: bigint | undefined): string | undefined {
  if (signed === undefined) return undefined;
  const negative = signed < 0n;
  const digits = (negative ? -signed : signed).toString().padStart(decimal.scale + 1, "0");
  return decimal.scale === 0 ? `${negative ? "-" : ""}${digits}` : `${negative ? "-" : ""}${digits.slice(0, -decimal.scale)}.${digits.slice(-decimal.scale)}`;
}

function money(value: { readonly currency: string; readonly decimal: ExactDecimal }, signed?: bigint): ViewerMoney {
  const signedLexical = lexicalSigned(value.decimal, signed);
  return { currency: value.currency, lexical: value.decimal.lexical, ...(signedLexical ? { signedLexical } : {}) };
}

function detail(value: CamtDocument["message"]["containers"][number]["entries"][number]["entryDetails"][number]["transactionDetails"][number]): ViewerDetail {
  const references = value.references ? Object.values(value.references).filter((item): item is { value: string; sourcePath: string } => typeof item === "object" && item !== null && "value" in item).map(({ value }) => value) : [];
  return { id: value.localId, references, parties: value.relatedParties.map(({ value: item }) => item), agents: value.relatedAgents.map(({ value: item }) => item), remittance: value.remittance.map(({ value: item }) => item), codes: value.codes.map(({ value: item }) => item), purposes: value.purposes.map(({ value: item }) => item), charges: value.charges.map(({ value: item }) => item), interest: value.interest.map(({ value: item }) => item), exchange: value.exchange.map(({ value: item }) => item), relatedDates: value.relatedDates.map(({ value: item }) => item), amounts: value.amounts.map((item) => money(item)), sourcePath: value.sourcePath };
}

function entry(value: CamtDocument["message"]["containers"][number]["entries"][number]): ViewerEntry {
  return { id: value.localId, ...(value.entryReference ? { reference: value.entryReference.value } : {}), ...(value.accountServicerReference ? { accountServicerReference: value.accountServicerReference.value } : {}), bankTransactionCodes: value.bankTransactionCodes.map(({ value: item }) => item), ...(value.additionalInformation ? { additionalInformation: value.additionalInformation.value } : {}), charges: value.charges.map(({ value: item }) => item), interest: value.interest.map(({ value: item }) => item), ...(value.amount ? { amount: money(value.amount, value.signedCoefficient) } : {}), ...(value.creditDebitIndicator ? { indicator: value.creditDebitIndicator.value } : {}), reversal: value.reversalIndicator ?? false, ...(value.status ? { status: value.status.value } : {}), ...(value.bookingDate ? { bookingDate: value.bookingDate.lexical } : {}), ...(value.valueDate ? { valueDate: value.valueDate.lexical } : {}), details: value.entryDetails.flatMap(({ transactionDetails }) => transactionDetails.map(detail)), sourcePath: value.sourcePath };
}

function container(value: CamtDocument["message"]["containers"][number]): ViewerContainer {
  return { id: value.id?.value ?? value.localId, kind: value.kind, ...(value.electronicSequenceNumber ? { electronicSequenceNumber: value.electronicSequenceNumber.value } : {}), ...(value.legalSequenceNumber ? { legalSequenceNumber: value.legalSequenceNumber.value } : {}), ...(value.creationDateTime ? { creationDateTime: value.creationDateTime.lexical } : {}), ...(value.periodFrom ? { periodFrom: value.periodFrom.lexical } : {}), ...(value.periodTo ? { periodTo: value.periodTo.lexical } : {}), ...(value.account.id ? { accountId: value.account.id.value } : {}), ...(value.account.idType ? { accountIdType: value.account.idType } : {}), ...(value.account.currency ? { accountCurrency: value.account.currency.value } : {}), ...(value.account.name ? { accountName: value.account.name.value } : {}), accountOwners: value.account.owners.map(({ value: item }) => item), ...(value.account.servicerBic ? { servicerBic: value.account.servicerBic.value } : {}), balances: value.balances.map((balance) => ({ ...(balance.type ? { type: balance.type.value } : {}), ...(balance.amount ? { amount: money(balance.amount, balance.signedCoefficient) } : {}), ...(balance.creditDebitIndicator ? { indicator: balance.creditDebitIndicator.value } : {}), ...(balance.date ? { date: balance.date.lexical } : {}), sourcePath: balance.sourcePath })), entries: value.entries.map(entry), statuses: [...new Set(value.entries.flatMap((item) => item.status?.value ? [item.status.value] : []))], sourcePath: value.sourcePath };
}

function jsonBytes(value: unknown): ArrayBuffer {
  return encoder.encode(JSON.stringify(value, (_key, item) => typeof item === "bigint" ? item.toString() : item, 2) + "\n").buffer;
}

function reportFileName(suffix: string): string {
  return `${held?.fileName.replace(/\.(?:xml|camt)$/i, "") ?? "camt"}.${suffix}.json`;
}

function indexNodes(root: PreservedXmlNode): ReadonlyMap<string, string> {
  const nodes = new Map<string, string>();
  const visit = (node: PreservedXmlNode) => { nodes.set(node.sourcePath, node.rawXml); node.children.forEach(visit); };
  visit(root); return nodes;
}

function createSearch(containers: readonly ViewerContainer[]): SearchHit[] {
  const hits: SearchHit[] = [];
  for (const item of containers) {
    if (item.accountId) hits.push({ kind: "account", label: item.accountId, context: item.id, sourcePath: item.sourcePath });
    for (const balance of item.balances) hits.push({ kind: "balance", label: `${balance.type ?? "Balance"} ${balance.amount?.signedLexical ?? balance.amount?.lexical ?? ""}`.trim(), context: item.id, sourcePath: balance.sourcePath });
    for (const row of item.entries) {
      hits.push({ kind: "entry", label: row.reference ?? row.id, context: `${item.id} · ${row.amount?.signedLexical ?? row.amount?.lexical ?? ""}`, sourcePath: row.sourcePath });
      for (const tx of row.details) {
        hits.push({ kind: "detail", label: tx.id, context: row.reference ?? row.id, sourcePath: tx.sourcePath });
        for (const value of tx.references) hits.push({ kind: "reference", label: value, context: tx.id, sourcePath: tx.sourcePath });
        for (const value of tx.parties) hits.push({ kind: "party", label: value, context: tx.id, sourcePath: tx.sourcePath });
        for (const value of tx.agents) hits.push({ kind: "agent", label: value, context: tx.id, sourcePath: tx.sourcePath });
        for (const value of tx.remittance) hits.push({ kind: "remittance", label: value, context: tx.id, sourcePath: tx.sourcePath });
      }
    }
  }
  return hits;
}

function load(bytes: Uint8Array, fileName: string, operationId: string) {
  const inspected = inspectCamtBytes(bytes);
  const result = buildCamtModel(bytes);
  if (!result.ok) { postMessage({ type: "REJECTED", operationId, diagnostics: result.diagnostics } satisfies ViewerWorkerEvent); return; }
  const containers = result.document.message.containers.map(container);
  const entries = containers.reduce((total, item) => total + item.entries.length, 0);
  if (entries > workspaceLimits.maximumEntries) { postMessage({ type: "REJECTED", operationId, diagnostics: [diagnostic(diagnosticCodes.entries, "input", "fatal", `The document exceeds the ${workspaceLimits.maximumEntries}-entry safety limit.`)] } satisfies ViewerWorkerEvent); return; }
  const details = containers.reduce((total, item) => total + item.entries.reduce((sum, row) => sum + row.details.length, 0), 0);
  const unknownNodes = result.document.message.containers.reduce((total, item) => total + item.unknownNodes.length + item.account.unknownNodes.length + item.balances.reduce((sum, balance) => sum + balance.unknownNodes.length, 0) + item.entries.reduce((sum, row) => sum + row.unknownNodes.length + row.entryDetails.reduce((detailSum, group) => detailSum + group.unknownNodes.length + group.transactionDetails.reduce((txSum, tx) => txSum + tx.unknownNodes.length, 0), 0), 0), result.document.message.supplementaryData.length);
  const registry = result.document.identity.registry;
  const signaturePresent = result.document.xml.lexicalXml.includes("<Signature") || result.document.xml.lexicalXml.includes(":Signature") || result.document.xml.lexicalXml.includes("<Sgntr") || result.document.xml.lexicalXml.includes(":Sgntr");
  const summary: ViewerSummary = { fileName, byteLength: bytes.byteLength, messageId: result.document.message.messageId, family: result.document.message.family, version: result.document.message.version, namespace: result.document.message.namespaceUri, ...(result.document.identity.wrapperRoot ? { wrapper: result.document.identity.wrapperRoot } : {}), ...(result.document.identity.appHeaderMessageId ? { appHeaderMessageId: result.document.identity.appHeaderMessageId } : {}), ...(result.document.message.groupMessageId ? { groupMessageId: result.document.message.groupMessageId.value } : {}), ...(inspected.encoding?.encoding ? { encoding: inspected.encoding.encoding } : {}), schemaStatus: registry?.catalogueState ?? "unknown", schemaSupport: registry?.support ?? "unknown", xsdAvailable: Boolean(registry?.xsdLocalPath && registry.xsdSha256), signaturePresent, scan: inspected.metrics, containers, diagnostics: result.document.diagnostics, validation: validateCamtDocument(result.document), counts: { accounts: containers.length, balances: containers.reduce((total, item) => total + item.balances.length, 0), entries, details, unknownNodes } };
  held = { fileName, document: result.document, search: createSearch(containers), nodes: indexNodes(result.document.xml.root) };
  pendingPrivacy = undefined;
  postMessage({ type: "LOADED", operationId, summary } satisfies ViewerWorkerEvent);
}

self.addEventListener("message", async (event: MessageEvent<ViewerWorkerCommand>) => {
  const command = event.data;
  try {
    if (command.type === "LOAD" && command.bytes instanceof ArrayBuffer) load(new Uint8Array(command.bytes), command.fileName, command.operationId);
    else if (command.type === "LOAD_SAMPLE" && command.sample in samples) load(encoder.encode(samples[command.sample]), `synthetic-camt${command.sample}.xml`, command.operationId);
    else if (command.type === "SEARCH") { const query = command.query.trim().toLocaleLowerCase(); const hits = query === "" ? [] : (held?.search.filter((hit) => `${hit.label} ${hit.context} ${hit.kind}`.toLocaleLowerCase().includes(query)).slice(0, 100) ?? []); postMessage({ type: "SEARCH_RESULTS", operationId: command.operationId, hits } satisfies ViewerWorkerEvent); }
    else if (command.type === "GET_RAW" && held) postMessage({ type: "RAW", operationId: command.operationId, xml: held.document.xml.lexicalXml } satisfies ViewerWorkerEvent);
    else if (command.type === "GET_SOURCE" && held) postMessage({ type: "SOURCE", operationId: command.operationId, sourcePath: command.sourcePath, xml: held.nodes.get(command.sourcePath) ?? "Source node unavailable." } satisfies ViewerWorkerEvent);
    else if (command.type === "DOWNLOAD_ORIGINAL" && held) { const bytes = held.document.xml.originalBytes.slice().buffer; self.postMessage({ type: "ORIGINAL", operationId: command.operationId, fileName: held.fileName, bytes } satisfies ViewerWorkerEvent, { transfer: [bytes] }); }
    else if (command.type === "RECONCILE" && held) postMessage({ type: "RECONCILIATION", operationId: command.operationId, result: reconcile(held.document, command.request) } satisfies ViewerWorkerEvent);
    else if (command.type === "DOWNLOAD_DIAGNOSTICS" && held) { const bytes = jsonBytes({ generatedAt: new Date().toISOString(), fileName: held.fileName, identity: held.document.identity, diagnostics: held.document.diagnostics, validation: validateCamtDocument(held.document) }); self.postMessage({ type: "REPORT", operationId: command.operationId, fileName: reportFileName("diagnostics"), bytes } satisfies ViewerWorkerEvent, { transfer: [bytes] }); }
    else if (command.type === "DOWNLOAD_RECONCILIATION" && held) { const bytes = jsonBytes(command.result); self.postMessage({ type: "REPORT", operationId: command.operationId, fileName: reportFileName("reconciliation"), bytes } satisfies ViewerWorkerEvent, { transfer: [bytes] }); }
    else if (command.type === "HASH_ORIGINAL" && held) { const digest = await crypto.subtle.digest("SHA-256", held.document.xml.originalBytes.slice().buffer); const value = [...new Uint8Array(digest)].map((item) => item.toString(16).padStart(2, "0")).join(""); postMessage({ type: "HASH", operationId: command.operationId, algorithm: "SHA-256", value } satisfies ViewerWorkerEvent); }
    else if (command.type === "EXPORT" && held) { const output = exportDocument(held.document, command.kind, { fileStem: held.fileName.replace(/\.xml$/i, ""), ...(command.maximumWideDetails ? { maximumWideDetails: command.maximumWideDetails } : {}) }); const bytes = output.bytes.slice().buffer; const reportJson = new TextEncoder().encode(JSON.stringify(output.report, null, 2) + "\n").buffer; self.postMessage({ type: "EXPORTED", operationId: command.operationId, fileName: output.fileName, mediaType: output.mediaType, bytes, report: output.report, reportJson } satisfies ViewerWorkerEvent, { transfer: [bytes, reportJson] }); }
    else if (command.type === "ANON_PREVIEW" && held) { pendingPrivacy = command.options.operation === "redact" ? redactDocument(held.document, command.options) : anonymiseDocument(held.document, command.options); postMessage({ type: "ANON_PREVIEWED", operationId: command.operationId, preview: { report: pendingPrivacy.report, preview: pendingPrivacy.preview } } satisfies ViewerWorkerEvent); }
    else if (command.type === "REPAIR_PREVIEW" && held) { pendingPrivacy = repairDocument(held.document, command.options); postMessage({ type: "ANON_PREVIEWED", operationId: command.operationId, preview: { report: pendingPrivacy.report, preview: pendingPrivacy.preview } } satisfies ViewerWorkerEvent); }
    else if(command.type==="ANON_INVALIDATE"){pendingPrivacy=undefined;}
    else if (command.type === "ANON_DOWNLOAD" && held && pendingPrivacy) { const xml = pendingPrivacy.outputBytes.slice().buffer; const reportJson = new TextEncoder().encode(JSON.stringify(pendingPrivacy.report, null, 2) + "\n").buffer; const base = held.fileName.replace(/\.xml$/i, ""); self.postMessage({ type: "ANON_OUTPUT", operationId: command.operationId, fileName: `${base}.${pendingPrivacy.report.operation === "redact" ? "redacted" : "synthetic"}.xml`, xml, report: pendingPrivacy.report, reportJson } satisfies ViewerWorkerEvent, { transfer: [xml, reportJson] }); pendingPrivacy = undefined; }
    else if (command.type === "REPAIR_DOWNLOAD" && held && pendingPrivacy?.report.operation === "repair") { const xml = pendingPrivacy.outputBytes.slice().buffer; const reportJson = new TextEncoder().encode(JSON.stringify(pendingPrivacy.report, null, 2) + "\n").buffer; const base = held.fileName.replace(/\.xml$/i, ""); self.postMessage({ type: "ANON_OUTPUT", operationId: command.operationId, fileName: `${base}.repaired.xml`, xml, report: pendingPrivacy.report, reportJson } satisfies ViewerWorkerEvent, { transfer: [xml, reportJson] }); pendingPrivacy = undefined; }
    else if (command.type === "COMPARE" && held && command.bytes instanceof ArrayBuffer) { const compared = buildCamtModel(new Uint8Array(command.bytes)); if (!compared.ok) { postMessage({ type: "FAILED", operationId: command.operationId, code: "COMPARE_INPUT_INVALID", message: `The comparison file was rejected: ${compared.diagnostics.map(item => item.code).join(", ")}.` } satisfies ViewerWorkerEvent); } else { postMessage({ type: "COMPARED", operationId: command.operationId, rightFileName: command.fileName, report: compareCamtDocuments(held.document, compared.document) } satisfies ViewerWorkerEvent); } }
    else if (command.type === "FORMAT" && held) { const output = formatCamtXml(held.document, command.mode); const bytes = output.bytes.slice().buffer; const base = held.fileName.replace(/\.(?:xml|camt)$/i, ""); self.postMessage({ type: "FORMATTED", operationId: command.operationId, fileName: `${base}.${command.mode}.xml`, bytes, mode: command.mode, warnings: output.warnings } satisfies ViewerWorkerEvent, { transfer: [bytes] }); }
    else if (command.type === "PURGE") { held = undefined; pendingPrivacy = undefined; postMessage({ type: "PURGED", operationId: command.operationId } satisfies ViewerWorkerEvent); }
    else postMessage({ type: "FAILED", operationId: command.operationId, code: "WORKER_INVALID_COMMAND", message: "The requested operation is unavailable in the current document state." } satisfies ViewerWorkerEvent);
  } catch (error) { postMessage({ type: "FAILED", operationId: command.operationId, code: "WORKER_INTERNAL", message: error instanceof Error ? error.message : "The local worker could not complete the operation." } satisfies ViewerWorkerEvent); }
});
