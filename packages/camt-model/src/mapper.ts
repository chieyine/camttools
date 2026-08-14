import { decodeXml, diagnostic, diagnosticCodes, inspectCamtBytes } from "@camttools/secure-ingestion";
import { parseExactDecimal, signedCoefficient } from "./decimal";
import { attribute, buildPreservationDocument, descendants, direct, directs, text } from "./preservation";
import type {
  CamtBalance, CamtBusinessMessage, CamtContainer, CamtDocument, CamtEntry, CamtEntryDetails,
  CamtTransactionDetails, CashAccount, IsoTemporal, ModelResult, Money, PreservedXmlNode,
  SourcedValue, TransactionReferences
} from "./types";

const containerKinds = { Rpt: "report", Stmt: "statement", Ntfctn: "notification" } as const;

function sourced(node: PreservedXmlNode | undefined): SourcedValue | undefined {
  const value = text(node);
  return node && value !== undefined ? { value, sourcePath: node.sourcePath } : undefined;
}

function temporal(node: PreservedXmlNode | undefined): IsoTemporal | undefined {
  if (!node) return undefined;
  const date = direct(node, "Dt");
  const dateTime = direct(node, "DtTm");
  const selected = date ?? dateTime ?? node;
  const lexical = text(selected);
  if (!lexical) return undefined;
  const offset = /(?:Z|[+-]\d{2}:\d{2})$/.exec(lexical)?.[0];
  return { kind: dateTime || selected.localName.endsWith("Tm") || lexical.includes("T") ? "date-time" : "date", lexical, ...(offset ? { offset } : {}), sourcePath: selected.sourcePath };
}

function money(node: PreservedXmlNode | undefined): Money | undefined {
  if (!node) return undefined;
  const lexical = text(node);
  if (!lexical) return undefined;
  return { currency: attribute(node, "Ccy") ?? "", decimal: parseExactDecimal(lexical), sourcePath: node.sourcePath };
}

function unknown(node: PreservedXmlNode, known: ReadonlySet<string>): PreservedXmlNode[] {
  return node.children.filter((child) => !known.has(child.localName));
}

function leafValues(node: PreservedXmlNode | undefined): SourcedValue[] {
  if (!node) return [];
  return [node, ...descendants(node)].filter(({ children }) => children.length === 0).flatMap((leaf) => {
    const value = text(leaf);
    return value === undefined ? [] : [{ value, sourcePath: leaf.sourcePath }];
  });
}

function account(node: PreservedXmlNode | undefined, fallbackPath: string): CashAccount {
  if (!node) return { sourcePath: fallbackPath, owners: [], unknownNodes: [] };
  const idNode = direct(node, "Id");
  const iban = direct(idNode ?? node, "IBAN");
  const other = direct(idNode ?? node, "Othr");
  const otherId = direct(other ?? node, "Id");
  const servicer = direct(node, "Svcr");
  const financialId = direct(servicer ?? node, "FinInstnId");
  const id = sourced(iban ?? otherId);
  const currency = sourced(direct(node, "Ccy"));
  const name = sourced(direct(node, "Nm"));
  const owners = leafValues(direct(node, "Ownr"));
  const servicerBic = sourced(direct(financialId ?? node, "BICFI") ?? direct(financialId ?? node, "BIC"));
  return {
    ...(id ? { id } : {}),
    ...((iban ?? otherId) ? { idType: iban ? "IBAN" as const : "OTHER" as const } : {}),
    ...(currency ? { currency } : {}),
    ...(name ? { name } : {}),
    owners,
    ...(servicerBic ? { servicerBic } : {}),
    sourcePath: node.sourcePath,
    unknownNodes: unknown(node, new Set(["Id", "Ccy", "Nm", "Svcr", "Tp", "Ownr", "Prxy"]))
  };
}

function balance(node: PreservedXmlNode): CamtBalance {
  const amount = money(direct(node, "Amt"));
  const indicator = sourced(direct(node, "CdtDbtInd"));
  const type = direct(node, "Tp");
  const code = direct(direct(type ?? node, "CdOrPrtry") ?? type ?? node, "Cd") ?? direct(direct(type ?? node, "CdOrPrtry") ?? type ?? node, "Prtry");
  const balanceType = sourced(code);
  const date = temporal(direct(node, "Dt"));
  return {
    ...(balanceType ? { type: balanceType } : {}), ...(amount ? { amount } : {}),
    ...(indicator ? { creditDebitIndicator: indicator } : {}),
    ...(amount && signedCoefficient(amount, indicator?.value) !== undefined ? { signedCoefficient: signedCoefficient(amount, indicator?.value)! } : {}),
    ...(date ? { date } : {}),
    sourcePath: node.sourcePath,
    unknownNodes: unknown(node, new Set(["Tp", "Amt", "CdtDbtInd", "Dt", "Avlbty", "CdtLine", "Sts"]))
  };
}

function references(node: PreservedXmlNode | undefined): TransactionReferences | undefined {
  if (!node) return undefined;
  const value = (name: string) => sourced(direct(node, name));
  const accountServicerReference = value("AcctSvcrRef");
  const paymentInformationId = value("PmtInfId");
  const instructionId = value("InstrId");
  const endToEndId = value("EndToEndId");
  const transactionId = value("TxId");
  const mandateId = value("MndtId");
  const uetr = value("UETR");
  return {
    ...(accountServicerReference ? { accountServicerReference } : {}),
    ...(paymentInformationId ? { paymentInformationId } : {}),
    ...(instructionId ? { instructionId } : {}),
    ...(endToEndId ? { endToEndId } : {}),
    ...(transactionId ? { transactionId } : {}),
    ...(mandateId ? { mandateId } : {}),
    ...(uetr ? { uetr } : {}), sourcePath: node.sourcePath
  };
}

function transaction(node: PreservedXmlNode, index: number): CamtTransactionDetails {
  const amountDetails = direct(node, "AmtDtls");
  const amountNodes = [direct(node, "Amt"), ...(amountDetails ? descendants(amountDetails, "Amt") : [])].filter((item): item is PreservedXmlNode => item !== undefined);
  const transactionReferences = references(direct(node, "Refs"));
  const exchangeNodes = amountDetails ? descendants(amountDetails, "CcyXchg") : [];
  return {
    localId: `transaction-${index + 1}`,
    ...(transactionReferences ? { references: transactionReferences } : {}),
    amounts: amountNodes.map(money).filter((item): item is Money => item !== undefined),
    relatedParties: leafValues(direct(node, "RltdPties")), relatedAgents: leafValues(direct(node, "RltdAgts")),
    remittance: leafValues(direct(node, "RmtInf")), codes: leafValues(direct(node, "BkTxCd")),
    purposes: leafValues(direct(node, "Purp")), charges: leafValues(direct(node, "Chrgs")), interest: leafValues(direct(node, "Intrst")),
    exchange: exchangeNodes.flatMap(leafValues), relatedDates: leafValues(direct(node, "RltdDts")), sourcePath: node.sourcePath,
    unknownNodes: unknown(node, new Set(["Refs", "Amt", "CdtDbtInd", "AmtDtls", "Avlbty", "RltdPties", "RltdAgts", "Purp", "RmtInf", "RltdDts", "RltdPric", "RltdQties", "FinInstrmId", "Tax", "RtrInf", "CorpActn", "SfkpgAcct", "CshDpst", "CardTx", "AddtlTxInf", "Chrgs", "Intrst", "BkTxCd"]))
  };
}

function details(node: PreservedXmlNode, index: number): CamtEntryDetails {
  return { localId: `entry-details-${index + 1}`, transactionDetails: directs(node, "TxDtls").map(transaction), sourcePath: node.sourcePath, unknownNodes: unknown(node, new Set(["Btch", "TxDtls"])) };
}

function entry(node: PreservedXmlNode, index: number): CamtEntry {
  const children = new Map<string, PreservedXmlNode>();
  for (const child of node.children) if (!children.has(child.localName)) children.set(child.localName, child);
  const child = (name: string) => children.get(name);
  const amount = money(child("Amt"));
  const indicator = sourced(child("CdtDbtInd"));
  const entryReference = sourced(child("NtryRef"));
  const status = sourced(child("Sts"));
  const bookingDate = temporal(child("BookgDt"));
  const valueDate = temporal(child("ValDt"));
  const accountServicerReference = sourced(child("AcctSvcrRef"));
  const additionalInformation = sourced(child("AddtlNtryInf"));
  return {
    localId: `entry-${index + 1}`, ...(entryReference ? { entryReference } : {}),
    ...(amount ? { amount } : {}), ...(indicator ? { creditDebitIndicator: indicator } : {}),
    ...(amount && signedCoefficient(amount, indicator?.value) !== undefined ? { signedCoefficient: signedCoefficient(amount, indicator?.value)! } : {}),
    ...(text(child("RvslInd")) !== undefined ? { reversalIndicator: text(child("RvslInd")) === "true" } : {}),
    ...(status ? { status } : {}),
    ...(bookingDate ? { bookingDate } : {}),
    ...(valueDate ? { valueDate } : {}),
    ...(accountServicerReference ? { accountServicerReference } : {}),
    ...(additionalInformation ? { additionalInformation } : {}),
    charges: leafValues(child("Chrgs")),
    interest: leafValues(child("Intrst")),
    bankTransactionCodes: leafValues(child("BkTxCd")), entryDetails: directs(node, "NtryDtls").map(details), sourcePath: node.sourcePath,
    unknownNodes: unknown(node, new Set(["NtryRef", "Amt", "CdtDbtInd", "RvslInd", "Sts", "BookgDt", "ValDt", "AcctSvcrRef", "Avlbty", "BkTxCd", "ComssnWvrInd", "AddtlInfInd", "AmtDtls", "Chrgs", "TechInptChanl", "Intrst", "CardTx", "NtryDtls", "AddtlNtryInf"]))
  };
}

function container(node: PreservedXmlNode, index: number): CamtContainer {
  const kind = containerKinds[node.localName as keyof typeof containerKinds];
  const accountNode = direct(node, "Acct");
  const id = sourced(direct(node, "Id"));
  const electronicSequenceNumber = sourced(direct(node, "ElctrncSeqNb"));
  const legalSequenceNumber = sourced(direct(node, "LglSeqNb"));
  const creationDateTime = temporal(direct(node, "CreDtTm"));
  const period = direct(node, "FrToDt");
  const periodFrom = temporal(direct(period ?? node, "FrDtTm") ?? direct(period ?? node, "FrDt"));
  const periodTo = temporal(direct(period ?? node, "ToDtTm") ?? direct(period ?? node, "ToDt"));
  return {
    localId: `${kind}-${index + 1}`, kind, ...(id ? { id } : {}),
    ...(electronicSequenceNumber ? { electronicSequenceNumber } : {}),
    ...(legalSequenceNumber ? { legalSequenceNumber } : {}),
    ...(creationDateTime ? { creationDateTime } : {}),
    ...(periodFrom ? { periodFrom } : {}),
    ...(periodTo ? { periodTo } : {}),
    account: account(accountNode, `${node.sourcePath}/Acct[1]`), balances: directs(node, "Bal").map(balance), entries: directs(node, "Ntry").map(entry), sourcePath: node.sourcePath,
    unknownNodes: unknown(node, new Set(["Id", "Pgntn", "ElctrncSeqNb", "RptgSeq", "LglSeqNb", "CreDtTm", "FrToDt", "CpyDplctInd", "RptgSrc", "Acct", "RltdAcct", "Intrst", "Bal", "TxsSummry", "Ntry", "AddtlStmtInf", "AddtlRptInf", "AddtlNtfctnInf"]))
  };
}

function deepFreeze<T>(value: T): T {
  if (value instanceof Uint8Array) return value;
  if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) deepFreeze(child);
    Object.freeze(value);
  }
  return value;
}

export function buildCamtModel(bytes: Uint8Array): ModelResult {
  const ingestion = inspectCamtBytes(bytes);
  if (!ingestion.ok || !ingestion.identity?.messageId || !ingestion.identity.registry) return { ok: false, diagnostics: ingestion.diagnostics };
  const decoded = decodeXml(bytes);
  if (!decoded.result) return { ok: false, diagnostics: decoded.diagnostics };
  try {
    const xml = buildPreservationDocument(decoded.result.text, bytes);
    const documentNode = [xml.root, ...descendants(xml.root)].find((node) => node.localName === "Document" && node.namespace === ingestion.identity!.namespace)!;
    const business = documentNode.children.find((node) => node.localName === ingestion.identity!.businessRoot && node.namespace === ingestion.identity!.namespace)!;
    const groupHeader = direct(business, "GrpHdr");
    const containers = business.children.filter((node) => node.localName in containerKinds).map(container);
    const groupMessageId = sourced(direct(groupHeader ?? business, "MsgId"));
    const message: CamtBusinessMessage = {
      messageId: ingestion.identity.messageId, family: ingestion.identity.registry.family, version: ingestion.identity.registry.version,
      namespaceUri: ingestion.identity.namespace, ...(groupMessageId ? { groupMessageId } : {}),
      containers, supplementaryData: directs(business, "SplmtryData")
    };
    const diagnostics = [...ingestion.diagnostics];
    if (containers.some(({ account }) => account.id === undefined)) diagnostics.push(diagnostic(diagnosticCodes.modelMissingAccount, "model", "warning", "A message container has no canonical account identifier; its XML remains preserved."));
    diagnostics.push(diagnostic(diagnosticCodes.modelBuilt, "model", "info", `Built a preserving model with ${containers.length} container(s).`));
    const document: CamtDocument = { identity: ingestion.identity, xml, message, diagnostics, dirty: false };
    return { ok: true, document: deepFreeze(document) };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Canonical model construction failed.";
    return { ok: false, diagnostics: [...ingestion.diagnostics, diagnostic(diagnosticCodes.modelInvalidDecimal, "model", "fatal", message)] };
  }
}
