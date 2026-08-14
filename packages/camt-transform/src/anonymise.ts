import { buildCamtModel, descendants, type CamtDocument, type PreservedXmlNode } from "@camttools/camt-model";
import type { AnonymisationOptions, ChangeItem, PrivacyClass, RedactionOptions, TransformationPreview } from "./types";

const enc = new TextEncoder();
const classElements: Record<PrivacyClass, ReadonlySet<string>> = {
  "account-identifiers": new Set(["IBAN", "BIC", "BICFI", "MmbId", "LEI", "TaxId", "OthrId", "PrtryId"]),
  names: new Set(["Nm", "Dept", "SubDept", "StrtNm", "BldgNb", "PstCd", "TwnNm", "CtrySubDvsn", "Ctry", "AdrLine", "EmailAdr", "PhneNb", "MobNb", "FaxNb"]),
  references: new Set(["MsgId", "Id", "NtryRef", "AcctSvcrRef", "InstrId", "EndToEndId", "TxId", "MndtId", "UETR", "CdtrRef", "Ref", "PrvtId", "Othr"]),
  remittance: new Set(["Ustrd", "AddtlRmtInf"]), agents: new Set(["ClrSysMmbId"]), "supplementary-data": new Set(["SplmtryData"])
};
function hash(seed:string,value:string){let a=2166136261;for(const ch of `${seed}\0${value}`){a^=ch.codePointAt(0)!;a=Math.imul(a,16777619);}let x=a>>>0;let out="";for(let i=0;i<32;i++){x^=x<<13;x^=x>>>17;x^=x<<5;out+=(x>>>0).toString(36);}return out.toUpperCase();}
function shape(source:string,token:string){let index=0;return [...source].map((ch)=>{const next=token[index++%token.length]!;if(/[A-Z]/.test(ch))return /[A-Z]/.test(next)?next:String.fromCharCode(65+(next.charCodeAt(0)%26));if(/[a-z]/.test(ch))return next.toLowerCase();if(/\d/.test(ch))return String(next.charCodeAt(0)%10);return ch;}).join("");}
function classify(node:PreservedXmlNode,selected:ReadonlySet<PrivacyClass>):PrivacyClass|undefined{for(const item of selected)if(classElements[item].has(node.localName))return item;return undefined;}
function escapeText(value:string){return value.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");}
export function anonymiseDocument(document:CamtDocument,options:AnonymisationOptions):TransformationPreview{
  if(options.seed.length<8)throw new Error("An anonymisation seed must contain at least 8 characters.");
  const selected=new Set(options.classes);const nodes=[document.xml.root,...descendants(document.xml.root)];const replacements=new Map<string,string>();const changes:ChangeItem[]=[];const intervals:Array<{start:number;end:number;value:string}>=[];
  const opaqueNodes=nodes.filter((node)=>(options.removeSignatures&&["Signature","Sgntr"].includes(node.localName))||(selected.has("supplementary-data")&&node.localName==="SplmtryData"));
  for(const node of nodes){
    if(opaqueNodes.some((outer)=>outer!==node&&outer.sourceRange.start.offset<=node.sourceRange.start.offset&&outer.sourceRange.end.offset>=node.sourceRange.end.offset))continue;
    if(options.removeSignatures&&["Signature","Sgntr"].includes(node.localName)){intervals.push({start:node.sourceRange.start.offset,end:node.sourceRange.end.offset,value:""});changes.push({code:"PRIV_SIGNATURE_REMOVED",action:"remove",privacyClass:"signature",sourcePath:node.sourcePath,element:node.localName,repeatKey:"signature"});continue;}
    const privacyClass=classify(node,selected);if(!privacyClass)continue;
    if(privacyClass==="supplementary-data"){intervals.push({start:node.sourceRange.start.offset,end:node.sourceRange.end.offset,value:`<${node.qName}>[REDACTED SUPPLEMENTARY DATA]</${node.qName}>`});changes.push({code:"PRIV_SUPPLEMENTARY_REDACTED",action:"replace",privacyClass,sourcePath:node.sourcePath,element:node.localName,repeatKey:"supplementary"});continue;}
    if(node.children.length>0)continue;const source=node.textSegments.join("");if(!source.trim())continue;const key=`${privacyClass}:${source}`;const replacement=replacements.get(key)??shape(source,hash(options.seed,key));replacements.set(key,replacement);
    const openEnd=document.xml.lexicalXml.indexOf(">",node.sourceRange.start.offset)+1;const closeStart=document.xml.lexicalXml.lastIndexOf("</",node.sourceRange.end.offset-1);if(closeStart<openEnd)continue;intervals.push({start:openEnd,end:closeStart,value:escapeText(replacement)});changes.push({code:"PRIV_VALUE_PSEUDONYMISED",action:"replace",privacyClass,sourcePath:node.sourcePath,element:node.localName,repeatKey:hash(options.seed,key).slice(0,12)});
  }
  let output=document.xml.lexicalXml;for(const item of [...intervals].sort((a,b)=>b.start-a.start))output=output.slice(0,item.start)+item.value+output.slice(item.end);const outputBytes=enc.encode(output);const reopened=buildCamtModel(outputBytes);if(!reopened.ok)throw new Error(`Transformed XML did not reopen through the secure model gate: ${reopened.diagnostics.map(({code,message})=>`${code}: ${message}`).join("; ")}`);
  const report={operation:"anonymise" as const,sourceMessageId:document.message.messageId,outputMessageId:reopened.document.message.messageId,synthetic:true as const,authenticBankDocument:false as const,originalBytesModified:false as const,xsdStatus:"unavailable" as const,reopened:true,signatureEffect:"removed-if-present" as const,seedStored:false as const,changes,unchangedClasses:(Object.keys(classElements) as PrivacyClass[]).filter((item)=>!selected.has(item)),warnings:["Pseudonymised data may remain sensitive.","XSD validation is unavailable; output is well-formed and reopens but is not claimed XSD-valid.","Output is synthetic and must not be presented as bank-issued or authenticated."]};
  return{report,preview:changes.slice(0,100).map((item)=>({element:item.element,privacyClass:item.privacyClass,sourcePath:item.sourcePath,replacementShape:item.action==="remove"?"removed":"format-preserving replacement"})),outputBytes};
}

export function redactDocument(document: CamtDocument, options: RedactionOptions): TransformationPreview {
  const selected = new Set(options.classes);
  const nodes = [document.xml.root, ...descendants(document.xml.root)];
  const intervals: Array<{ start: number; end: number; value: string }> = [];
  const changes: ChangeItem[] = [];
  const opaqueNodes = nodes.filter((node) => (options.removeSignatures && ["Signature", "Sgntr"].includes(node.localName)) || (selected.has("supplementary-data") && node.localName === "SplmtryData"));
  const classifyRedaction = (node: PreservedXmlNode): PrivacyClass | undefined => {
    for (const item of selected) if (classElements[item].has(node.localName)) return item;
    return undefined;
  };
  for (const node of nodes) {
    if (opaqueNodes.some((outer) => outer !== node && outer.sourceRange.start.offset <= node.sourceRange.start.offset && outer.sourceRange.end.offset >= node.sourceRange.end.offset)) continue;
    if (options.removeSignatures && ["Signature", "Sgntr"].includes(node.localName)) {
      intervals.push({ start: node.sourceRange.start.offset, end: node.sourceRange.end.offset, value: "" });
      changes.push({ code: "PRIV_SIGNATURE_REMOVED", action: "remove", privacyClass: "signature", sourcePath: node.sourcePath, element: node.localName, repeatKey: "signature" });
      continue;
    }
    const privacyClass = classifyRedaction(node);
    if (!privacyClass) continue;
    if (privacyClass === "supplementary-data") {
      intervals.push({ start: node.sourceRange.start.offset, end: node.sourceRange.end.offset, value: `<${node.qName}>[REDACTED SUPPLEMENTARY DATA]</${node.qName}>` });
      changes.push({ code: "PRIV_SUPPLEMENTARY_REDACTED", action: "replace", privacyClass, sourcePath: node.sourcePath, element: node.localName, repeatKey: "supplementary" });
      continue;
    }
    if (node.children.length > 0) continue;
    const source = node.textSegments.join("");
    if (!source.trim()) continue;
    const openEnd = document.xml.lexicalXml.indexOf(">", node.sourceRange.start.offset) + 1;
    const closeStart = document.xml.lexicalXml.lastIndexOf("</", node.sourceRange.end.offset - 1);
    if (closeStart < openEnd) continue;
    intervals.push({ start: openEnd, end: closeStart, value: "[REDACTED]" });
    changes.push({ code: "PRIV_VALUE_REDACTED", action: "replace", privacyClass, sourcePath: node.sourcePath, element: node.localName, repeatKey: "redacted" });
  }
  let output = document.xml.lexicalXml;
  for (const item of [...intervals].sort((a, b) => b.start - a.start)) output = output.slice(0, item.start) + item.value + output.slice(item.end);
  const outputBytes = enc.encode(output);
  const reopened = buildCamtModel(outputBytes);
  if (!reopened.ok) throw new Error(`Redacted XML did not reopen through the secure model gate: ${reopened.diagnostics.map(({ code, message }) => `${code}: ${message}`).join("; ")}`);
  const report = {
    operation: "redact" as const,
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
    unchangedClasses: (Object.keys(classElements) as PrivacyClass[]).filter((item) => !selected.has(item)),
    warnings: ["Redaction is irreversible in the downloaded copy; the original remains available in the session.", "XSD validation is unavailable; output is well-formed and reopens but is not claimed XSD-valid.", "Output is transformed and must not be presented as bank-issued or authenticated."]
  };
  return { report, preview: changes.slice(0, 100).map((item) => ({ element: item.element, privacyClass: item.privacyClass, sourcePath: item.sourcePath, replacementShape: item.action === "remove" ? "removed" : "literal [REDACTED]" })), outputBytes };
}
