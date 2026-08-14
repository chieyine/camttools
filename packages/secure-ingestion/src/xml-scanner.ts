import { diagnostic, diagnosticCodes } from "./diagnostics";
import type { IngestionDiagnostic, IngestionLimits, SourceLocation } from "./types";

const xmlNamespace = "http://www.w3.org/XML/1998/namespace";
const xmlnsNamespace = "http://www.w3.org/2000/xmlns/";
const xincludeNamespace = "http://www.w3.org/2001/XInclude";
const namePattern = /^[A-Za-z_][A-Za-z0-9_.:-]*$/;
const entityPattern = /&(?!(?:amp|lt|gt|apos|quot|#\d+|#x[0-9A-Fa-f]+);)/;
const invalidEntityPattern = /&#(?:0|1|2|3|4|5|6|7|8|11|12|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31|127|128|129|130|131|132|133|134|135|136|137|138|139|140|141|142|143|144|145|146|147|148|149|150|151|152|153|154|155|156|157|158|159|160|#x0|#x[0-9A-Fa-f]{1,2});/i;

interface ExpandedElement {
  readonly qName: string;
  readonly localName: string;
  readonly namespace: string;
  readonly location: SourceLocation;
  readonly depth: number;
  readonly parentIndex?: number;
}

export interface XmlScanResult {
  readonly diagnostics: readonly IngestionDiagnostic[];
  readonly elements: readonly ExpandedElement[];
  readonly elementCount: number;
  readonly maximumDepth: number;
  readonly textByExpandedName: ReadonlyMap<string, string>;
}

function createLocator(text: string): (offset: number) => SourceLocation {
  const lineStarts = [0];
  for (let index = 0; index < text.length; index += 1) if (text.charCodeAt(index) === 10) lineStarts.push(index + 1);
  return (offset) => {
    let low = 0; let high = lineStarts.length - 1;
    while (low <= high) { const middle = (low + high) >>> 1; if (lineStarts[middle]! <= offset) low = middle + 1; else high = middle - 1; }
    const lineIndex = Math.max(0, high);
    return { offset, line: lineIndex + 1, column: offset - lineStarts[lineIndex]! + 1 };
  };
}

function fatal(diagnostics: IngestionDiagnostic[]): boolean {
  return diagnostics.some(({ severity }) => severity === "fatal");
}

function validXmlText(value: string): boolean {
  for (const character of value) { const code = character.codePointAt(0)!; if (code !== 0x9 && code !== 0xa && code !== 0xd && (code < 0x20 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff))) return false; }
  return true;
}

function findTagEnd(text: string, start: number): number {
  let quote = "";
  for (let index = start; index < text.length; index += 1) {
    const character = text[index] ?? "";
    if (quote !== "") { if (character === quote) quote = ""; continue; }
    if (character === "\"" || character === "'") quote = character;
    else if (character === ">") return index;
  }
  return -1;
}

function parseTagBody(body: string): { qName: string; attributes: Array<[string, string]> } | undefined {
  let index = 0;
  while (/\s/.test(body[index] ?? "")) index += 1;
  const nameStart = index;
  while (index < body.length && !/\s/.test(body[index] ?? "")) index += 1;
  const qName = body.slice(nameStart, index);
  if (!namePattern.test(qName)) return undefined;
  const attributes: Array<[string, string]> = [];
  while (index < body.length) {
    while (/\s/.test(body[index] ?? "")) index += 1;
    if (index >= body.length) break;
    const attributeStart = index;
    while (index < body.length && !/[\s=]/.test(body[index] ?? "")) index += 1;
    const name = body.slice(attributeStart, index);
    if (!namePattern.test(name)) return undefined;
    while (/\s/.test(body[index] ?? "")) index += 1;
    if (body[index] !== "=") return undefined;
    index += 1;
    while (/\s/.test(body[index] ?? "")) index += 1;
    const quote = body[index];
    if (quote !== "\"" && quote !== "'") return undefined;
    index += 1;
    const valueStart = index;
    while (index < body.length && body[index] !== quote) index += 1;
    if (index >= body.length) return undefined;
    attributes.push([name, body.slice(valueStart, index)]);
    index += 1;
  }
  return { qName, attributes };
}

export function scanXml(text: string, limits: IngestionLimits): XmlScanResult {
  const locate = createLocator(text);
  const diagnostics: IngestionDiagnostic[] = [];
  const elements: ExpandedElement[] = [];
  const textByExpandedName = new Map<string, string>();
  const stack: Array<{ qName: string; namespaces: Map<string, string>; localName: string; namespace: string; text: string; elementIndex: number }> = [];
  let maximumDepth = 0;
  let cursor = 0;
  let rootSeen = false;

  while (cursor < text.length && !fatal(diagnostics)) {
    const open = text.indexOf("<", cursor);
    const textEnd = open === -1 ? text.length : open;
    const content = text.slice(cursor, textEnd);
    if (new TextEncoder().encode(content).byteLength > limits.maximumTextNodeBytes) diagnostics.push(diagnostic(diagnosticCodes.text, "xml-safety", "fatal", "A text node exceeds the configured safety limit.", locate(cursor)));
    if (!validXmlText(content) || invalidEntityPattern.test(content)) diagnostics.push(diagnostic(diagnosticCodes.malformed, "xml", "fatal", "The document contains characters that are not permitted by XML 1.0.", locate(cursor)));
    else if (entityPattern.test(content)) diagnostics.push(diagnostic(diagnosticCodes.malformed, "xml", "fatal", "An undeclared or incomplete entity reference was found.", locate(cursor)));
    if (stack.length === 0 && content.trim() !== "") diagnostics.push(diagnostic(diagnosticCodes.malformed, "xml", "fatal", "Character data is not allowed outside the document element.", locate(cursor)));
    if (stack.length > 0) stack[stack.length - 1]!.text += content;
    if (open === -1 || fatal(diagnostics)) break;

    if (text.startsWith("<!--", open)) {
      const end = text.indexOf("-->", open + 4);
      if (end === -1 || text.slice(open + 4, end).includes("--")) diagnostics.push(diagnostic(diagnosticCodes.malformed, "xml", "fatal", "Malformed XML comment.", locate(open)));
      cursor = end === -1 ? text.length : end + 3; continue;
    }
    if (text.startsWith("<![CDATA[", open)) {
      const end = text.indexOf("]]>", open + 9);
      if (end === -1) diagnostics.push(diagnostic(diagnosticCodes.malformed, "xml", "fatal", "Unclosed CDATA section.", locate(open)));
      else if (stack.length > 0) stack[stack.length - 1]!.text += text.slice(open + 9, end);
      cursor = end === -1 ? text.length : end + 3; continue;
    }
    if (/^<!DOCTYPE\b/i.test(text.slice(open, open + 12))) { diagnostics.push(diagnostic(diagnosticCodes.doctype, "xml-safety", "fatal", "DOCTYPE declarations are forbidden.", locate(open))); break; }
    if (/^<!ENTITY\b/i.test(text.slice(open, open + 11))) { diagnostics.push(diagnostic(diagnosticCodes.entityDeclaration, "xml-safety", "fatal", "ENTITY declarations are forbidden.", locate(open))); break; }
    if (text.startsWith("<?", open)) {
      const end = text.indexOf("?>", open + 2);
      if (end === -1) diagnostics.push(diagnostic(diagnosticCodes.malformed, "xml", "fatal", "Unclosed processing instruction.", locate(open)));
      cursor = end === -1 ? text.length : end + 2; continue;
    }
    if (text.startsWith("</", open)) {
      const end = text.indexOf(">", open + 2);
      const qName = end === -1 ? "" : text.slice(open + 2, end).trim();
      const current = stack.pop();
      if (end === -1 || !namePattern.test(qName) || current?.qName !== qName) diagnostics.push(diagnostic(diagnosticCodes.malformed, "xml", "fatal", "Element tags are not properly nested.", locate(open)));
      else if (current.text.trim() !== "") {
        const expandedName = `${current.namespace}|${current.localName}`;
        if (!textByExpandedName.has(expandedName)) textByExpandedName.set(expandedName, current.text.trim());
      }
      cursor = end === -1 ? text.length : end + 1; continue;
    }
    if (text.startsWith("<!", open)) { diagnostics.push(diagnostic(diagnosticCodes.malformed, "xml", "fatal", "Unsupported XML declaration.", locate(open))); break; }

    const end = findTagEnd(text, open + 1);
    if (end === -1) { diagnostics.push(diagnostic(diagnosticCodes.malformed, "xml", "fatal", "Unclosed start tag.", locate(open))); break; }
    let body = text.slice(open + 1, end);
    const selfClosing = /\/\s*$/.test(body);
    if (selfClosing) body = body.replace(/\/\s*$/, "");
    const parsed = parseTagBody(body);
    if (!parsed) { diagnostics.push(diagnostic(diagnosticCodes.malformed, "xml", "fatal", "Malformed start tag or attribute.", locate(open))); break; }
    if (parsed.attributes.length > limits.maximumAttributesPerElement) { diagnostics.push(diagnostic(diagnosticCodes.attributes, "xml-safety", "fatal", "An element exceeds the configured attribute limit.", locate(open))); break; }
    const duplicateNames = new Set<string>();
    for (const [name, value] of parsed.attributes) {
      if (duplicateNames.has(name) || entityPattern.test(value) || value.includes("<") || !validXmlText(value)) { diagnostics.push(diagnostic(diagnosticCodes.malformed, "xml", "fatal", "Duplicate attribute or unsafe XML attribute value.", locate(open))); break; }
      duplicateNames.add(name);
    }
    if (fatal(diagnostics)) break;
    if (stack.length === 0 && rootSeen) { diagnostics.push(diagnostic(diagnosticCodes.malformed, "xml", "fatal", "XML must contain exactly one document element.", locate(open))); break; }

    const namespaces = new Map(stack.at(-1)?.namespaces ?? [["", ""], ["xml", xmlNamespace], ["xmlns", xmlnsNamespace]]);
    for (const [name, value] of parsed.attributes) {
      if (name === "xmlns") namespaces.set("", value);
      else if (name.startsWith("xmlns:")) namespaces.set(name.slice(6), value);
    }
    const separator = parsed.qName.indexOf(":");
    const prefix = separator === -1 ? "" : parsed.qName.slice(0, separator);
    const localName = separator === -1 ? parsed.qName : parsed.qName.slice(separator + 1);
    const namespace = namespaces.get(prefix);
    if (namespace === undefined) { diagnostics.push(diagnostic(diagnosticCodes.undeclaredPrefix, "xml", "fatal", `The namespace prefix ${prefix} is not declared.`, locate(open))); break; }
    for (const [name] of parsed.attributes) {
      const attributeSeparator = name.indexOf(":");
      const attributePrefix = attributeSeparator === -1 ? "" : name.slice(0, attributeSeparator);
      if (attributePrefix !== "" && attributePrefix !== "xmlns" && !namespaces.has(attributePrefix)) {
        diagnostics.push(diagnostic(diagnosticCodes.undeclaredPrefix, "xml", "fatal", `The attribute namespace prefix ${attributePrefix} is not declared.`, locate(open)));
        break;
      }
    }
    if (prefix === "xml" && namespace !== xmlNamespace || prefix === "xmlns" || localName.includes(":")) { diagnostics.push(diagnostic(diagnosticCodes.malformed, "xml", "fatal", "Reserved or malformed XML namespace binding.", locate(open))); break; }
    if (parsed.attributes.some(([name, value]) => (name === "xmlns" || name.startsWith("xmlns:")) && (value === xmlNamespace && name !== "xmlns:xml" || value === xmlnsNamespace))) { diagnostics.push(diagnostic(diagnosticCodes.malformed, "xml", "fatal", "Reserved XML namespace declarations are invalid.", locate(open))); break; }
    if (fatal(diagnostics)) break;
    if (namespace === xincludeNamespace && localName.toLowerCase() === "include") { diagnostics.push(diagnostic(diagnosticCodes.xinclude, "xml-safety", "fatal", "XInclude is forbidden.", locate(open))); break; }
    const elementDepth = stack.length + 1;
    const parentIndex = stack.at(-1)?.elementIndex;
    const elementIndex = elements.length;
    elements.push({ qName: parsed.qName, localName, namespace, location: locate(open), depth: elementDepth, ...(parentIndex === undefined ? {} : { parentIndex }) });
    if (stack.length === 0) rootSeen = true;
    if (elements.length > limits.maximumNodes) { diagnostics.push(diagnostic(diagnosticCodes.nodes, "xml-safety", "fatal", "The document exceeds the configured node limit.", locate(open))); break; }
    maximumDepth = Math.max(maximumDepth, elementDepth);
    if (elementDepth > limits.maximumDepth) { diagnostics.push(diagnostic(diagnosticCodes.depth, "xml-safety", "fatal", "The document exceeds the configured depth limit.", locate(open))); break; }
    if (!selfClosing) {
      stack.push({ qName: parsed.qName, namespaces, localName, namespace, text: "", elementIndex });
    }
    cursor = end + 1;
  }
  if (!fatal(diagnostics) && stack.length > 0) diagnostics.push(diagnostic(diagnosticCodes.malformed, "xml", "fatal", "One or more elements are not closed."));
  if (!fatal(diagnostics) && !rootSeen) diagnostics.push(diagnostic(diagnosticCodes.malformed, "xml", "fatal", "XML must contain a document element."));
  return { diagnostics, elements, elementCount: elements.length, maximumDepth, textByExpandedName };
}
