export interface WorkspaceLimits {
  readonly normalPathBytes: number;
  readonly warningBytes: number;
  readonly maximumBytes: number;
  readonly mobileMaximumBytes: number;
  readonly maximumDepth: number;
  readonly maximumAttributesPerElement: number;
  readonly maximumTextNodeBytes: number;
  readonly maximumNodes: number;
  readonly maximumEntries: number;
}

export const workspaceLimits = {
  normalPathBytes: 10 * 1024 * 1024,
  warningBytes: 25 * 1024 * 1024,
  maximumBytes: 50 * 1024 * 1024,
  mobileMaximumBytes: 20 * 1024 * 1024,
  maximumDepth: 128,
  maximumAttributesPerElement: 128,
  maximumTextNodeBytes: 2 * 1024 * 1024,
  maximumNodes: 2_000_000,
  maximumEntries: 50_000
} as const satisfies WorkspaceLimits;

export const featureFlags = {
  parsing: true,
  canonicalModel: true,
  semanticValidation: true,
  reconciliation: true,
  readOnlyExports: true,
  xlsxExport: true,
  xsdValidation: false,
  generation: false,
  mt940MappingAnalysis: true,
  mt940Migration: false,
  mt940LegacyExport: true,
  camtComparison: true,
  xmlFormatting: true,
  batchFolderConversion: true,
  anonymisation: true,
  redaction: true
} as const;
