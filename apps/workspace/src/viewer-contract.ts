import type { IngestionDiagnostic } from "@camttools/secure-ingestion";
import type { ReconciliationRequest, ReconciliationResult, ValidationReport } from "@camttools/camt-validation";
import type { ExportKind, ExportReport } from "@camttools/camt-export";
import type { AnonymisationOptions, CamtComparisonReport, RedactionOptions, RepairOptions, TransformationPreview, TransformationReport } from "@camttools/camt-transform";

export type ViewerTab = "overview" | "tree" | "entries" | "indexes" | "duplicates" | "validation" | "diagnostics" | "reconciliation" | "exports" | "tools" | "profiles" | "privacy" | "repair" | "raw";
export interface ViewerMoney { readonly currency: string; readonly lexical: string; readonly signedLexical?: string; }
export interface ViewerDetail { readonly id: string; readonly references: readonly string[]; readonly parties: readonly string[]; readonly agents: readonly string[]; readonly remittance: readonly string[]; readonly codes: readonly string[]; readonly purposes: readonly string[]; readonly charges: readonly string[]; readonly interest: readonly string[]; readonly exchange: readonly string[]; readonly relatedDates: readonly string[]; readonly amounts: readonly ViewerMoney[]; readonly sourcePath: string; }
export interface ViewerEntry { readonly id: string; readonly reference?: string; readonly accountServicerReference?: string; readonly bankTransactionCodes: readonly string[]; readonly additionalInformation?: string; readonly charges: readonly string[]; readonly interest: readonly string[]; readonly amount?: ViewerMoney; readonly indicator?: string; readonly reversal: boolean; readonly status?: string; readonly bookingDate?: string; readonly valueDate?: string; readonly details: readonly ViewerDetail[]; readonly sourcePath: string; }
export interface ViewerContainer { readonly id: string; readonly kind: string; readonly electronicSequenceNumber?: string; readonly legalSequenceNumber?: string; readonly creationDateTime?: string; readonly periodFrom?: string; readonly periodTo?: string; readonly accountId?: string; readonly accountIdType?: string; readonly accountCurrency?: string; readonly accountName?: string; readonly accountOwners: readonly string[]; readonly servicerBic?: string; readonly balances: readonly { readonly type?: string; readonly amount?: ViewerMoney; readonly indicator?: string; readonly date?: string; readonly sourcePath: string }[]; readonly entries: readonly ViewerEntry[]; readonly statuses: readonly string[]; readonly sourcePath: string; }
export interface ViewerSummary {
  readonly fileName: string; readonly byteLength: number; readonly messageId: string; readonly family: string; readonly version: number; readonly namespace: string; readonly wrapper?: string; readonly appHeaderMessageId?: string; readonly groupMessageId?: string;
  readonly encoding?: string; readonly schemaStatus: "current" | "archived" | "unknown"; readonly schemaSupport: "target" | "identify-only" | "disabled" | "unknown"; readonly xsdAvailable: boolean; readonly signaturePresent: boolean;
  readonly scan: { readonly elementCount: number; readonly maximumDepth: number };
  readonly containers: readonly ViewerContainer[]; readonly diagnostics: readonly IngestionDiagnostic[]; readonly validation: ValidationReport;
  readonly counts: { readonly accounts: number; readonly balances: number; readonly entries: number; readonly details: number; readonly unknownNodes: number };
}
export interface SearchHit { readonly kind: "account" | "balance" | "entry" | "detail" | "reference" | "party" | "agent" | "remittance"; readonly label: string; readonly context: string; readonly sourcePath: string; }
export type ViewerWorkerCommand =
  | { readonly type: "LOAD"; readonly operationId: string; readonly fileName: string; readonly bytes: ArrayBuffer }
  | { readonly type: "LOAD_SAMPLE"; readonly operationId: string; readonly sample: "052" | "053" | "054" }
  | { readonly type: "SEARCH"; readonly operationId: string; readonly query: string }
  | { readonly type: "GET_RAW"; readonly operationId: string }
  | { readonly type: "GET_SOURCE"; readonly operationId: string; readonly sourcePath: string }
  | { readonly type: "DOWNLOAD_ORIGINAL"; readonly operationId: string }
  | { readonly type: "RECONCILE"; readonly operationId: string; readonly request: ReconciliationRequest }
  | { readonly type: "DOWNLOAD_DIAGNOSTICS"; readonly operationId: string }
  | { readonly type: "DOWNLOAD_RECONCILIATION"; readonly operationId: string; readonly result: ReconciliationResult }
  | { readonly type: "HASH_ORIGINAL"; readonly operationId: string }
  | { readonly type: "EXPORT"; readonly operationId: string; readonly kind: ExportKind; readonly maximumWideDetails?: number }
  | { readonly type: "ANON_PREVIEW"; readonly operationId: string; readonly options: AnonymisationOptions | RedactionOptions }
  | { readonly type: "ANON_INVALIDATE"; readonly operationId: string }
  | { readonly type: "ANON_DOWNLOAD"; readonly operationId: string }
  | { readonly type: "REPAIR_PREVIEW"; readonly operationId: string; readonly options: RepairOptions }
  | { readonly type: "REPAIR_DOWNLOAD"; readonly operationId: string }
  | { readonly type: "COMPARE"; readonly operationId: string; readonly fileName: string; readonly bytes: ArrayBuffer }
  | { readonly type: "FORMAT"; readonly operationId: string; readonly mode: "pretty" | "compact" }
  | { readonly type: "PURGE"; readonly operationId: string };
export type ViewerWorkerEvent =
  | { readonly type: "LOADED"; readonly operationId: string; readonly summary: ViewerSummary }
  | { readonly type: "REJECTED"; readonly operationId: string; readonly diagnostics: readonly IngestionDiagnostic[] }
  | { readonly type: "SEARCH_RESULTS"; readonly operationId: string; readonly hits: readonly SearchHit[] }
  | { readonly type: "RAW"; readonly operationId: string; readonly xml: string }
  | { readonly type: "SOURCE"; readonly operationId: string; readonly sourcePath: string; readonly xml: string }
  | { readonly type: "ORIGINAL"; readonly operationId: string; readonly fileName: string; readonly bytes: ArrayBuffer }
  | { readonly type: "RECONCILIATION"; readonly operationId: string; readonly result: ReconciliationResult }
  | { readonly type: "REPORT"; readonly operationId: string; readonly fileName: string; readonly bytes: ArrayBuffer }
  | { readonly type: "HASH"; readonly operationId: string; readonly algorithm: "SHA-256"; readonly value: string }
  | { readonly type: "EXPORTED"; readonly operationId: string; readonly fileName: string; readonly mediaType: string; readonly bytes: ArrayBuffer; readonly report: ExportReport; readonly reportJson: ArrayBuffer }
  | { readonly type: "ANON_PREVIEWED"; readonly operationId: string; readonly preview: Omit<TransformationPreview, "outputBytes"> }
  | { readonly type: "ANON_OUTPUT"; readonly operationId: string; readonly fileName: string; readonly xml: ArrayBuffer; readonly report: TransformationReport; readonly reportJson: ArrayBuffer }
  | { readonly type: "COMPARED"; readonly operationId: string; readonly rightFileName: string; readonly report: CamtComparisonReport }
  | { readonly type: "FORMATTED"; readonly operationId: string; readonly fileName: string; readonly bytes: ArrayBuffer; readonly mode: "pretty" | "compact"; readonly warnings: readonly string[] }
  | { readonly type: "PURGED"; readonly operationId: string }
  | { readonly type: "FAILED"; readonly operationId: string; readonly code: "WORKER_INVALID_COMMAND" | "WORKER_INTERNAL" | "COMPARE_INPUT_INVALID"; readonly message: string };
