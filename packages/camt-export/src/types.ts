export type ExportKind = "entry-csv" | "transaction-csv" | "wide-csv" | "normalized-zip" | "canonical-json" | "preservation-json" | "xlsx" | "mt940";
export interface ExportLossItem { readonly code: string; readonly status: "preserved" | "transformed" | "omitted" | "not-representable"; readonly source: string; readonly target?: string; readonly explanation: string; }
export interface ExportReport {
  readonly sourceMessageId: string; readonly target: ExportKind; readonly rowLevel: "entry" | "transaction-detail" | "entry-wide" | "relational" | "document";
  readonly formulaPolicy: "neutralised" | "not-applicable"; readonly exactAmounts: true; readonly hierarchy: "preserved" | "flattened-with-parent-context"; readonly signatureEffect: "none-original-unchanged";
  readonly assumptions: readonly string[]; readonly losses: readonly ExportLossItem[]; readonly xsdStatus: "not-applicable";
}
export interface ExportArtifact { readonly fileName: string; readonly mediaType: string; readonly bytes: Uint8Array; readonly report: ExportReport; }
export interface ExportOptions { readonly fileStem?: string; readonly maximumWideDetails?: number; readonly includeBom?: boolean; }
