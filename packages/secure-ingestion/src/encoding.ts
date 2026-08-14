import { diagnostic, diagnosticCodes } from "./diagnostics";
import type { DetectedEncoding, EncodingResult, IngestionDiagnostic } from "./types";

const declarationPattern = /^\s*<\?xml\s+[^>]*encoding\s*=\s*["']([^"']+)["'][^>]*\?>/i;

function sniffEncoding(bytes: Uint8Array): { encoding: DetectedEncoding; bomLength: number } {
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) return { encoding: "utf-8", bomLength: 3 };
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return { encoding: "utf-16le", bomLength: 2 };
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return { encoding: "utf-16be", bomLength: 2 };
  if (bytes[0] === 0x3c && bytes[1] === 0x00 && bytes[2] === 0x3f && bytes[3] === 0x00) return { encoding: "utf-16le", bomLength: 0 };
  if (bytes[0] === 0x00 && bytes[1] === 0x3c && bytes[2] === 0x00 && bytes[3] === 0x3f) return { encoding: "utf-16be", bomLength: 0 };
  return { encoding: "utf-8", bomLength: 0 };
}

function normaliseDeclaredEncoding(value: string): DetectedEncoding | undefined {
  const compact = value.toLowerCase().replaceAll("_", "-");
  if (compact === "utf-8" || compact === "utf8") return "utf-8";
  if (compact === "utf-16" || compact === "utf-16le") return "utf-16le";
  if (compact === "utf-16be") return "utf-16be";
  return undefined;
}

export function decodeXml(bytes: Uint8Array): { result?: EncodingResult; diagnostics: IngestionDiagnostic[] } {
  const diagnostics: IngestionDiagnostic[] = [];
  const { encoding, bomLength } = sniffEncoding(bytes);
  let text: string;
  try {
    text = new TextDecoder(encoding, { fatal: true }).decode(bytes.subarray(bomLength));
  } catch {
    diagnostics.push(diagnostic(diagnosticCodes.invalidEncoding, "encoding", "fatal", `The input is not valid ${encoding.toUpperCase()} text.`));
    return { diagnostics };
  }

  const declarationEncoding = declarationPattern.exec(text)?.[1];
  if (declarationEncoding !== undefined) {
    const declared = normaliseDeclaredEncoding(declarationEncoding);
    if (declared === undefined) {
      diagnostics.push(diagnostic(diagnosticCodes.unsupportedEncoding, "encoding", "fatal", `The declared encoding ${declarationEncoding} is not supported safely.`));
      return { diagnostics };
    }
    const compatible = declared === encoding || (declarationEncoding.toLowerCase() === "utf-16" && encoding.startsWith("utf-16"));
    if (!compatible) {
      diagnostics.push(diagnostic(diagnosticCodes.encodingMismatch, "encoding", "fatal", `The XML declaration says ${declarationEncoding}, but the byte pattern indicates ${encoding}.`));
      return { diagnostics };
    }
  }

  return { result: { encoding, bom: bomLength > 0, ...(declarationEncoding === undefined ? {} : { declarationEncoding }), text }, diagnostics };
}
