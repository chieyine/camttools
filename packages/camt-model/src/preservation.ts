import type { PreservedXmlAttribute, PreservedXmlDocument, PreservedXmlNode, SourceRange } from "./types";

const xmlNamespace = "http://www.w3.org/XML/1998/namespace";
const xmlnsNamespace = "http://www.w3.org/2000/xmlns/";

interface MutableNode {
  qName: string;
  localName: string;
  namespace: string;
  sourcePath: string;
  sourceRange: SourceRange;
  attributes: PreservedXmlAttribute[];
  children: MutableNode[];
  textSegments: string[];
  rawXml: string;
  startOffset: number;
  namespaces: Map<string, string>;
  childCounts: Map<string, number>;
}

function createLocator(text: string) {
  const lineStarts = [0];
  for (let index = 0; index < text.length; index += 1) if (text.charCodeAt(index) === 10) lineStarts.push(index + 1);
  return (offset: number) => {
    let low = 0; let high = lineStarts.length - 1;
    while (low <= high) { const middle = (low + high) >>> 1; if (lineStarts[middle]! <= offset) low = middle + 1; else high = middle - 1; }
    const lineIndex = Math.max(0, high);
    return { offset, line: lineIndex + 1, column: offset - lineStarts[lineIndex]! + 1 };
  };
}

function tagEnd(text: string, start: number): number {
  let quote = "";
  for (let index = start; index < text.length; index += 1) {
    const character = text[index] ?? "";
    if (quote !== "") { if (character === quote) quote = ""; }
    else if (character === "\"" || character === "'") quote = character;
    else if (character === ">") return index;
  }
  throw new Error("Unclosed XML tag after safety inspection.");
}

function parseStart(body: string): { qName: string; attributes: Array<[string, string]> } {
  const match = /^\s*([^\s]+)([\s\S]*)$/.exec(body);
  if (!match) throw new Error("Malformed start tag after safety inspection.");
  const attributes: Array<[string, string]> = [];
  const rest = match[2] ?? "";
  const pattern = /([^\s=]+)\s*=\s*(["'])([\s\S]*?)\2/g;
  for (const attribute of rest.matchAll(pattern)) attributes.push([attribute[1]!, attribute[3]!]);
  return { qName: match[1]!, attributes };
}

function expanded(qName: string, namespaces: ReadonlyMap<string, string>, attribute = false) {
  const separator = qName.indexOf(":");
  const prefix = separator === -1 ? "" : qName.slice(0, separator);
  const localName = separator === -1 ? qName : qName.slice(separator + 1);
  return { localName, namespace: attribute && prefix === "" ? "" : namespaces.get(prefix) ?? "" };
}

function decodeEntities(text: string): string {
  return text.replace(/&(amp|lt|gt|apos|quot|#\d+|#x[0-9A-Fa-f]+);/g, (entity, name: string) => {
    if (name === "amp") return "&";
    if (name === "lt") return "<";
    if (name === "gt") return ">";
    if (name === "apos") return "'";
    if (name === "quot") return "\"";
    return String.fromCodePoint(Number.parseInt(name.startsWith("#x") ? name.slice(2) : name.slice(1), name.startsWith("#x") ? 16 : 10));
  });
}

function immutable(node: MutableNode): PreservedXmlNode {
  return {
    kind: "element",
    qName: node.qName,
    localName: node.localName,
    namespace: node.namespace,
    sourcePath: node.sourcePath,
    sourceRange: node.sourceRange,
    attributes: node.attributes,
    children: node.children.map(immutable),
    textSegments: node.textSegments,
    rawXml: node.rawXml
  };
}

export function buildPreservationDocument(xml: string, originalBytes: Uint8Array): PreservedXmlDocument {
  const location = createLocator(xml);
  const stack: MutableNode[] = [];
  let root: MutableNode | undefined;
  let cursor = 0;
  while (cursor < xml.length) {
    const open = xml.indexOf("<", cursor);
    if (open === -1) break;
    const plainText = xml.slice(cursor, open);
    if (stack.length > 0 && plainText !== "") stack.at(-1)!.textSegments.push(decodeEntities(plainText));
    if (xml.startsWith("<!--", open)) { cursor = xml.indexOf("-->", open + 4) + 3; continue; }
    if (xml.startsWith("<![CDATA[", open)) {
      const end = xml.indexOf("]]>", open + 9);
      stack.at(-1)?.textSegments.push(xml.slice(open + 9, end));
      cursor = end + 3; continue;
    }
    if (xml.startsWith("<?", open)) { cursor = xml.indexOf("?>", open + 2) + 2; continue; }
    if (xml.startsWith("</", open)) {
      const end = xml.indexOf(">", open + 2);
      const node = stack.pop()!;
      node.sourceRange = { start: node.sourceRange.start, end: location(end + 1) };
      node.rawXml = xml.slice(node.startOffset, end + 1);
      cursor = end + 1; continue;
    }
    const end = tagEnd(xml, open + 1);
    let body = xml.slice(open + 1, end);
    const selfClosing = /\/\s*$/.test(body);
    if (selfClosing) body = body.replace(/\/\s*$/, "");
    const parsed = parseStart(body);
    const parent = stack.at(-1);
    const namespaces = new Map(parent?.namespaces ?? [["", ""], ["xml", xmlNamespace], ["xmlns", xmlnsNamespace]]);
    for (const [name, value] of parsed.attributes) {
      if (name === "xmlns") namespaces.set("", decodeEntities(value));
      else if (name.startsWith("xmlns:")) namespaces.set(name.slice(6), decodeEntities(value));
    }
    const name = expanded(parsed.qName, namespaces);
    const siblingKey = `${name.namespace}|${name.localName}`;
    const sibling = (parent?.childCounts.get(siblingKey) ?? 0) + 1;
    parent?.childCounts.set(siblingKey, sibling);
    const sourcePath = `${parent?.sourcePath ?? ""}/${parsed.qName}[${sibling}]`;
    const node: MutableNode = {
      qName: parsed.qName,
      ...name,
      sourcePath,
      sourceRange: { start: location(open), end: location(end + 1) },
      attributes: parsed.attributes.map(([qName, value]) => ({ qName, ...expanded(qName, namespaces, true), lexicalValue: decodeEntities(value) })),
      children: [], textSegments: [], rawXml: xml.slice(open, end + 1), startOffset: open, namespaces, childCounts: new Map()
    };
    if (parent) parent.children.push(node); else root = node;
    if (!selfClosing) stack.push(node);
    cursor = end + 1;
  }
  if (!root) throw new Error("No preservation root was produced.");
  return { root: immutable(root), lexicalXml: xml, originalBytes: originalBytes.slice() };
}

export function direct(node: PreservedXmlNode, localName: string): PreservedXmlNode | undefined {
  return node.children.find((child) => child.localName === localName && child.namespace === node.namespace);
}

export function directs(node: PreservedXmlNode, localName: string): PreservedXmlNode[] {
  return node.children.filter((child) => child.localName === localName && child.namespace === node.namespace);
}

export function descendants(node: PreservedXmlNode, localName?: string): PreservedXmlNode[] {
  return node.children.flatMap((child) => [child, ...descendants(child, localName)]).filter((child) => localName === undefined || child.localName === localName);
}

export function text(node: PreservedXmlNode | undefined): string | undefined {
  if (!node) return undefined;
  const value = node.textSegments.join("").trim();
  return value === "" ? undefined : value;
}

export function attribute(node: PreservedXmlNode, localName: string): string | undefined {
  return node.attributes.find((item) => item.localName === localName && item.namespace === "")?.lexicalValue;
}
