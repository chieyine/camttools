import type { ExactDecimal, SourceRange } from "@camttools/camt-model";

export type ValidationLayer = "xml" | "identification" | "xsd" | "semantic" | "reconciliation" | "duplicates" | "profile" | "compatibility";
export type FindingSeverity = "info" | "warning" | "error";
export interface SafeFix { readonly available: boolean; readonly automatic: false; readonly description?: string; readonly signatureEffect: "none" | "may-invalidate"; }
export interface ValidationFinding {
  readonly code: string; readonly layer: ValidationLayer; readonly severity: FindingSeverity; readonly message: string;
  readonly sourcePath?: string; readonly sourceRange?: SourceRange; readonly context?: { readonly containerId?: string; readonly entryId?: string; readonly detailId?: string };
  readonly evidence?: readonly string[]; readonly safeFix: SafeFix;
}
export interface ValidationLayerResult { readonly layer: ValidationLayer; readonly status: "passed" | "warning" | "failed" | "unavailable" | "not-run"; readonly findings: readonly ValidationFinding[]; }
export interface ValidationReport { readonly layers: readonly ValidationLayerResult[]; readonly findings: readonly ValidationFinding[]; readonly repairPreviews: readonly RepairPreview[]; }
export interface RepairPreview { readonly diagnosticCode: string; readonly sourcePath: string; readonly description: string; readonly reversible: true; readonly applied: false; readonly signatureEffect: "may-invalidate"; }
export interface ReconciliationRequest { readonly containerPath: string; readonly currency: string; readonly openingBalancePath: string; readonly closingBalancePath: string; readonly includedStatuses: readonly string[]; }
export interface ReconciliationResult {
  readonly status: "reconciled" | "mismatch" | "invalid-selection"; readonly currency: string;
  readonly opening?: ExactDecimal; readonly closing?: ExactDecimal; readonly entryNet?: ExactDecimal; readonly debitTotal?: ExactDecimal; readonly creditTotal?: ExactDecimal; readonly difference?: ExactDecimal;
  readonly includedEntryPaths: readonly string[]; readonly excludedEntries: readonly { readonly sourcePath: string; readonly reason: string }[]; readonly finding?: ValidationFinding;
}
