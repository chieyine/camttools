import { buildCamtModel, type CamtDocument, type PreservedXmlNode } from "@camttools/camt-model";
import type { XmlFormatResult } from "./types";

function assertElementOnly(node: PreservedXmlNode): void {
  if (node.children.length && node.textSegments.some(segment => segment.trim().length > 0)) throw new Error(`FORMAT_MIXED_CONTENT: ${node.sourcePath} contains mixed text and child elements.`);
  node.children.forEach(assertElementOnly);
}

function tokens(xml: string): string[] {
  const result: string[] = []; let index = 0;
  while (index < xml.length) {
    if (xml[index] !== "<") { const next = xml.indexOf("<", index); result.push(xml.slice(index, next < 0 ? xml.length : next)); index = next < 0 ? xml.length : next; continue; }
    const special = xml.startsWith("<!--", index) ? "-->" : xml.startsWith("<![CDATA[", index) ? "]]>": undefined;
    if (special) { const end = xml.indexOf(special, index + 4); if (end < 0) throw new Error("FORMAT_LEXICAL: unterminated XML special section."); result.push(xml.slice(index, end + special.length)); index = end + special.length; continue; }
    let quote = ""; let end = index + 1;
    for (; end < xml.length; end++) { const char = xml[end]!; if (quote) { if (char === quote) quote = ""; } else if (char === "\"" || char === "'") quote = char; else if (char === ">") break; }
    if (end >= xml.length) throw new Error("FORMAT_LEXICAL: unterminated XML tag."); result.push(xml.slice(index, end + 1)); index = end + 1;
  }
  return result;
}

export function formatCamtXml(document: CamtDocument, mode: "pretty" | "compact" = "pretty"): XmlFormatResult {
  assertElementOnly(document.xml.root);
  if (document.xml.lexicalXml.includes("<![CDATA[")) throw new Error("FORMAT_CDATA: formatting CDATA documents is intentionally refused to preserve lexical content.");
  const stream = tokens(document.xml.lexicalXml).filter(token => token.startsWith("<") || token.trim().length > 0);
  let depth = 0; let output = ""; let previousWasTag = false;
  for (const token of stream) {
    const tag = token.startsWith("<"); const closing = tag && /^<\//.test(token); const declaration = tag && (/^<\?/.test(token) || /^<!/.test(token)); const selfClosing = tag && /\/\s*>$/.test(token);
    if (closing) depth = Math.max(0, depth - 1);
    if (mode === "pretty" && tag && previousWasTag && output) output += `\n${"  ".repeat(depth)}`;
    output += tag ? token.trim() : token;
    if (tag && !closing && !declaration && !selfClosing) depth++;
    previousWasTag = tag;
  }
  output += "\n"; const bytes = new TextEncoder().encode(output); const reopened = buildCamtModel(bytes);
  if (!reopened.ok) throw new Error(`FORMAT_REOPEN_FAILED: ${reopened.diagnostics.map(item => item.code).join(", ")}`);
  return { bytes, changed: output !== document.xml.lexicalXml, mode, reopened: true, warnings: ["Formatting changes only inter-element whitespace and never changes the original file.", "Documents with mixed content or CDATA are refused rather than guessed.", "Exact XSD validation is not available."] };
}
