import type { SchemaRegistryRecord } from "@camttools/schema-registry";

export type DiagnosticSeverity = "info" | "warning" | "error" | "fatal";
export type DiagnosticLayer = "input" | "encoding" | "xml-safety" | "xml" | "identification" | "model";

export interface SourceLocation {
  readonly offset: number;
  readonly line: number;
  readonly column: number;
}

export interface IngestionDiagnostic {
  readonly code: string;
  readonly layer: DiagnosticLayer;
  readonly severity: DiagnosticSeverity;
  readonly message: string;
  readonly location?: SourceLocation;
}

export type DetectedEncoding = "utf-8" | "utf-16le" | "utf-16be";

export interface EncodingResult {
  readonly encoding: DetectedEncoding;
  readonly bom: boolean;
  readonly declarationEncoding?: string;
  readonly text: string;
}

export interface CamtIdentity {
  readonly namespace: string;
  readonly businessRoot: string;
  readonly documentRoot: string;
  readonly messageId?: string;
  readonly appHeaderMessageId?: string;
  readonly wrapperRoot?: string;
  readonly registry?: SchemaRegistryRecord;
  readonly supported: boolean;
}

export interface IngestionResult {
  readonly ok: boolean;
  readonly byteLength: number;
  readonly encoding?: Omit<EncodingResult, "text">;
  readonly identity?: CamtIdentity;
  readonly diagnostics: readonly IngestionDiagnostic[];
  readonly metrics: {
    readonly elementCount: number;
    readonly maximumDepth: number;
  };
}

export interface IngestionLimits {
  readonly maximumBytes: number;
  readonly maximumDepth: number;
  readonly maximumAttributesPerElement: number;
  readonly maximumTextNodeBytes: number;
  readonly maximumNodes: number;
}
