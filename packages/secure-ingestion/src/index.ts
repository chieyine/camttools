import { workspaceLimits } from "@camttools/runtime-config";
import { decodeXml } from "./encoding";
import { diagnostic, diagnosticCodes } from "./diagnostics";
import { identifyCamt } from "./identify";
import type { IngestionLimits, IngestionResult } from "./types";
import { scanXml } from "./xml-scanner";

export * from "./diagnostics";
export { decodeXml } from "./encoding";
export * from "./types";

export const defaultIngestionLimits: IngestionLimits = {
  maximumBytes: workspaceLimits.maximumBytes,
  maximumDepth: workspaceLimits.maximumDepth,
  maximumAttributesPerElement: workspaceLimits.maximumAttributesPerElement,
  maximumTextNodeBytes: workspaceLimits.maximumTextNodeBytes,
  maximumNodes: workspaceLimits.maximumNodes
};

export function inspectCamtBytes(bytes: Uint8Array, limits: IngestionLimits = defaultIngestionLimits): IngestionResult {
  if (bytes.byteLength === 0) return { ok: false, byteLength: 0, diagnostics: [diagnostic(diagnosticCodes.empty, "input", "fatal", "The selected file is empty.")], metrics: { elementCount: 0, maximumDepth: 0 } };
  if (bytes.byteLength > limits.maximumBytes) return { ok: false, byteLength: bytes.byteLength, diagnostics: [diagnostic(diagnosticCodes.tooLarge, "input", "fatal", `The file exceeds the ${limits.maximumBytes}-byte safety limit.`)], metrics: { elementCount: 0, maximumDepth: 0 } };

  const decoded = decodeXml(bytes);
  if (!decoded.result) return { ok: false, byteLength: bytes.byteLength, diagnostics: decoded.diagnostics, metrics: { elementCount: 0, maximumDepth: 0 } };
  const scan = scanXml(decoded.result.text, limits);
  if (scan.diagnostics.some(({ severity }) => severity === "fatal")) return { ok: false, byteLength: bytes.byteLength, encoding: { encoding: decoded.result.encoding, bom: decoded.result.bom, ...(decoded.result.declarationEncoding === undefined ? {} : { declarationEncoding: decoded.result.declarationEncoding }) }, diagnostics: [...decoded.diagnostics, ...scan.diagnostics], metrics: { elementCount: scan.elementCount, maximumDepth: scan.maximumDepth } };
  const identified = identifyCamt(scan);
  const diagnostics = [...decoded.diagnostics, ...scan.diagnostics, ...identified.diagnostics];
  return {
    ok: identified.identity?.supported === true && !diagnostics.some(({ severity }) => severity === "fatal"),
    byteLength: bytes.byteLength,
    encoding: { encoding: decoded.result.encoding, bom: decoded.result.bom, ...(decoded.result.declarationEncoding === undefined ? {} : { declarationEncoding: decoded.result.declarationEncoding }) },
    ...(identified.identity === undefined ? {} : { identity: identified.identity }),
    diagnostics,
    metrics: { elementCount: scan.elementCount, maximumDepth: scan.maximumDepth }
  };
}
