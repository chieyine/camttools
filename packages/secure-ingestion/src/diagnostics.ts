import type { DiagnosticLayer, DiagnosticSeverity, IngestionDiagnostic, SourceLocation } from "./types";

export const diagnosticCodes = {
  empty: "INPUT_EMPTY",
  tooLarge: "INPUT_TOO_LARGE",
  unsupportedEncoding: "ENCODING_UNSUPPORTED",
  encodingMismatch: "ENCODING_DECLARATION_MISMATCH",
  invalidEncoding: "ENCODING_INVALID_SEQUENCE",
  doctype: "XML_DTD_FORBIDDEN",
  entityDeclaration: "XML_ENTITY_DECLARATION_FORBIDDEN",
  xinclude: "XML_XINCLUDE_FORBIDDEN",
  malformed: "XML_MALFORMED",
  undeclaredPrefix: "XML_NAMESPACE_PREFIX_UNDECLARED",
  depth: "XML_DEPTH_LIMIT",
  attributes: "XML_ATTRIBUTE_LIMIT",
  text: "XML_TEXT_LIMIT",
  nodes: "XML_NODE_LIMIT",
  entries: "CAMT_ENTRY_LIMIT",
  missingDocument: "CAMT_DOCUMENT_MISSING",
  missingBusinessRoot: "CAMT_BUSINESS_ROOT_MISSING",
  unsupportedNamespace: "CAMT_NAMESPACE_UNSUPPORTED",
  rootMismatch: "CAMT_BUSINESS_ROOT_MISMATCH",
  appHeaderMismatch: "CAMT_APPHDR_MESSAGE_ID_MISMATCH",
  identified: "CAMT_IDENTIFIED",
  modelInvalidDecimal: "MODEL_DECIMAL_INVALID",
  modelMissingAccount: "MODEL_ACCOUNT_MISSING",
  modelBuilt: "MODEL_BUILT"
} as const;

export function diagnostic(
  code: string,
  layer: DiagnosticLayer,
  severity: DiagnosticSeverity,
  message: string,
  location?: SourceLocation
): IngestionDiagnostic {
  return location === undefined
    ? { code, layer, severity, message }
    : { code, layer, severity, message, location };
}
