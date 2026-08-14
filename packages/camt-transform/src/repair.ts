import { buildCamtModel, type CamtDocument } from "@camttools/camt-model";
import type { ChangeItem, RepairOptions, TransformationPreview } from "./types";

const encoder = new TextEncoder();

export function repairDocument(document: CamtDocument, options: RepairOptions): TransformationPreview {
  const changes: ChangeItem[] = [];
  let output = document.xml.lexicalXml;
  if (options.actions.includes("normalize-line-endings")) {
    const normalized = output.replaceAll("\r\n", "\n").replaceAll("\r", "\n");
    if (normalized !== output) {
      output = normalized;
      changes.push({ code: "REPAIR_LINE_ENDINGS", action: "replace", privacyClass: "references", sourcePath: "/", element: "document", repeatKey: "line-endings" });
    }
  }
  if (options.actions.includes("ensure-final-newline") && !output.endsWith("\n")) {
    output += "\n";
    changes.push({ code: "REPAIR_FINAL_NEWLINE", action: "replace", privacyClass: "references", sourcePath: "/", element: "document", repeatKey: "final-newline" });
  }
  const outputBytes = encoder.encode(output);
  const reopened = buildCamtModel(outputBytes);
  if (!reopened.ok) throw new Error(`Repaired XML did not reopen through the secure model gate: ${reopened.diagnostics.map(({ code, message }) => `${code}: ${message}`).join("; ")}`);
  const report = {
    operation: "repair" as const,
    sourceMessageId: document.message.messageId,
    outputMessageId: reopened.document.message.messageId,
    synthetic: false,
    authenticBankDocument: false as const,
    originalBytesModified: false as const,
    xsdStatus: "unavailable" as const,
    reopened: true,
    signatureEffect: "removed-if-present" as const,
    seedStored: false,
    changes,
    unchangedClasses: [] as const,
    warnings: ["Only lexical-safe repairs were applied; financial values and hierarchy were not invented.", "XSD validation is unavailable; output is well-formed and reopens but is not claimed XSD-valid.", "A repair can invalidate a digital signature; the original bytes remain unchanged."]
  };
  return { report, preview: changes.map((item) => ({ element: item.element, privacyClass: "repair", sourcePath: item.sourcePath, replacementShape: item.code })), outputBytes };
}
