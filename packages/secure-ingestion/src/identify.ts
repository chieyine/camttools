import { findSchema } from "@camttools/schema-registry";
import { diagnostic, diagnosticCodes } from "./diagnostics";
import type { CamtIdentity, IngestionDiagnostic } from "./types";
import type { XmlScanResult } from "./xml-scanner";

const businessRoots = new Set(["BkToCstmrAcctRpt", "BkToCstmrStmt", "BkToCstmrDbtCdtNtfctn"]);
const documentLocalName = "Document";

export function identifyCamt(scan: XmlScanResult): { identity?: CamtIdentity; diagnostics: IngestionDiagnostic[] } {
  const diagnostics: IngestionDiagnostic[] = [];
  const documentIndex = scan.elements.findIndex(({ localName }) => localName === documentLocalName);
  if (documentIndex === -1) {
    diagnostics.push(diagnostic(diagnosticCodes.missingDocument, "identification", "fatal", "No ISO 20022 Document element was found."));
    return { diagnostics };
  }
  const document = scan.elements[documentIndex]!;
  const business = scan.elements
    .slice(documentIndex + 1)
    .find(({ localName, parentIndex }) => parentIndex === documentIndex && businessRoots.has(localName));
  if (!business) {
    diagnostics.push(diagnostic(diagnosticCodes.missingBusinessRoot, "identification", "fatal", "No supported bank-to-customer business root was found beneath Document.", document.location));
    return { diagnostics };
  }
  const registry = findSchema(document.namespace);
  const messageId = /^urn:iso:std:iso:20022:tech:xsd:(camt\.\d{3}\.\d{3}\.\d{2})$/.exec(document.namespace)?.[1];
  const appHeaderMessageId = [...scan.textByExpandedName.entries()]
    .find(([expandedName]) => /^urn:iso:std:iso:20022:tech:xsd:head\.\d{3}\.\d{3}\.\d{2}\|MsgDefIdr$/.test(expandedName))?.[1];
  const wrapperRoot = documentIndex === 0 ? undefined : scan.elements[0]?.qName;
  const identity: CamtIdentity = {
    namespace: document.namespace,
    businessRoot: business.localName,
    documentRoot: document.qName,
    ...(messageId === undefined ? {} : { messageId }),
    ...(appHeaderMessageId === undefined ? {} : { appHeaderMessageId }),
    ...(wrapperRoot === undefined ? {} : { wrapperRoot }),
    ...(registry === undefined ? {} : { registry }),
    supported: registry !== undefined && registry.businessRoot === business.localName && business.namespace === document.namespace
  };

  if (registry === undefined) diagnostics.push(diagnostic(diagnosticCodes.unsupportedNamespace, "identification", "error", `The namespace ${document.namespace} is not registered for interpretation.`, document.location));
  else if (registry.businessRoot !== business.localName || business.namespace !== document.namespace) diagnostics.push(diagnostic(diagnosticCodes.rootMismatch, "identification", "fatal", `The namespace identifies ${registry.businessRoot}, but the document contains ${business.localName} in ${business.namespace || "no namespace"}.`, business.location));
  if (appHeaderMessageId !== undefined && messageId !== undefined && appHeaderMessageId !== messageId) diagnostics.push(diagnostic(diagnosticCodes.appHeaderMismatch, "identification", "error", `AppHdr identifies ${appHeaderMessageId}, while Document uses ${messageId}.`));
  if (identity.supported) diagnostics.push(diagnostic(diagnosticCodes.identified, "identification", "info", `Identified ${registry?.messageId} by exact namespace and business root.`, business.location));
  return { identity, diagnostics };
}
