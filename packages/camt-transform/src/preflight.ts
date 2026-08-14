import type { GenerationPreflight, Mt940Mapping } from "./types";
export function generationPreflight():GenerationPreflight{return{allowed:false,code:"GEN_XSD_GATE_CLOSED",missing:["reviewed exact camt.053.001.14 XSD package","local-only XSD validation result","successful generated-document reopen and validation report"],disclosure:"Generation is blocked. A future output would be user-generated, not bank-issued, authenticated, signed, ISO-approved, or guaranteed importer-compatible."};}
export const mt940MappingMatrix = [
  { tag:"20",status:"direct",target:"GrpHdr/MsgId or Stmt/Id",explanation:"Transaction reference maps only with an explicit message/statement identity policy." },
  { tag:"25",status:"direct",target:"Stmt/Acct/Id",explanation:"Account identifier maps to IBAN only when its syntax proves IBAN; otherwise use Other/Id." },
  { tag:"28",status:"direct",target:"Stmt/ElctrncSeqNb and pagination metadata",explanation:"Statement/page numbers remain distinct values." },
  { tag:"28C",status:"direct",target:"Stmt/ElctrncSeqNb and pagination metadata",explanation:"Statement/page numbers remain distinct values." },
  { tag:"60F",status:"direct",target:"Stmt/Bal[OPBD]",explanation:"Opening booked balance maps with date, currency, and debit/credit sign." },
  { tag:"60M",status:"direct",target:"Stmt/Bal[ITBD]",explanation:"Intermediate opening balance must not be relabelled OPBD." },
  { tag:"61",status:"direct",target:"Stmt/Ntry plus NtryDtls/TxDtls",explanation:"Value date, booking date, sign, amount, transaction type, customer reference, and bank reference require separate fields; subfield cardinality can be lossy." },
  { tag:"62F",status:"direct",target:"Stmt/Bal[CLBD]",explanation:"Closing booked balance maps with date, currency, and debit/credit sign." },
  { tag:"62M",status:"direct",target:"Stmt/Bal[ITBD]",explanation:"Intermediate closing balance must not be relabelled CLBD." },
  { tag:"64",status:"direct",target:"Stmt/Bal[CLAV]",explanation:"Closing available balance remains distinct from booked balance." },
  { tag:"65",status:"direct",target:"Stmt/Bal[FWAV]",explanation:"Forward available balance retains its availability date." },
  { tag:"86",status:"profile",target:"Ntry/AddtlNtryInf or NtryDtls/TxDtls/RmtInf",explanation:"Structured interpretation requires a named, dated bank profile; otherwise preserve the narrative without inventing subfields." },
  { tag:"90D",status:"not-representable",explanation:"Debit summary can be checked against generated entries but is not silently emitted as a CAMT entry." },
  { tag:"90C",status:"not-representable",explanation:"Credit summary can be checked against generated entries but is not silently emitted as a CAMT entry." }
] as const satisfies readonly Mt940Mapping[];
export function analyseMt940Tags(input:string):readonly Mt940Mapping[]{const tags=[...new Set([...input.matchAll(/^:(\d{2}[A-Z]?):/gm)].map((match)=>match[1]!))];return tags.map(tag=>mt940MappingMatrix.find(item=>item.tag===tag)??{tag,status:"not-representable" as const,explanation:"No reviewed mapping exists; the source tag would not be silently discarded."});}
