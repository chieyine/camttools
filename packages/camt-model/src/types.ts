import type { CamtIdentity, IngestionDiagnostic, SourceLocation } from "@camttools/secure-ingestion";

export interface SourceRange {
  readonly start: SourceLocation;
  readonly end: SourceLocation;
}

export interface PreservedXmlAttribute {
  readonly qName: string;
  readonly localName: string;
  readonly namespace: string;
  readonly lexicalValue: string;
}

export interface PreservedXmlNode {
  readonly kind: "element";
  readonly qName: string;
  readonly localName: string;
  readonly namespace: string;
  readonly sourcePath: string;
  readonly sourceRange: SourceRange;
  readonly attributes: readonly PreservedXmlAttribute[];
  readonly children: readonly PreservedXmlNode[];
  readonly textSegments: readonly string[];
  readonly rawXml: string;
}

export interface PreservedXmlDocument {
  readonly root: PreservedXmlNode;
  readonly lexicalXml: string;
  readonly originalBytes: Uint8Array;
}

export interface ExactDecimal {
  readonly coefficient: bigint;
  readonly scale: number;
  readonly lexical: string;
}

export interface Money {
  readonly currency: string;
  readonly decimal: ExactDecimal;
  readonly sourcePath: string;
}

export interface IsoTemporal {
  readonly kind: "date" | "date-time";
  readonly lexical: string;
  readonly offset?: string;
  readonly sourcePath: string;
}

export interface SourcedValue {
  readonly value: string;
  readonly sourcePath: string;
}

export interface CashAccount {
  readonly id?: SourcedValue;
  readonly idType?: "IBAN" | "OTHER";
  readonly currency?: SourcedValue;
  readonly name?: SourcedValue;
  readonly owners: readonly SourcedValue[];
  readonly servicerBic?: SourcedValue;
  readonly sourcePath: string;
  readonly unknownNodes: readonly PreservedXmlNode[];
}

export interface CamtBalance {
  readonly type?: SourcedValue;
  readonly amount?: Money;
  readonly creditDebitIndicator?: SourcedValue;
  readonly signedCoefficient?: bigint;
  readonly date?: IsoTemporal;
  readonly sourcePath: string;
  readonly unknownNodes: readonly PreservedXmlNode[];
}

export interface TransactionReferences {
  readonly accountServicerReference?: SourcedValue;
  readonly paymentInformationId?: SourcedValue;
  readonly instructionId?: SourcedValue;
  readonly endToEndId?: SourcedValue;
  readonly transactionId?: SourcedValue;
  readonly mandateId?: SourcedValue;
  readonly uetr?: SourcedValue;
  readonly sourcePath: string;
}

export interface CamtTransactionDetails {
  readonly localId: string;
  readonly references?: TransactionReferences;
  readonly amounts: readonly Money[];
  readonly relatedParties: readonly SourcedValue[];
  readonly relatedAgents: readonly SourcedValue[];
  readonly remittance: readonly SourcedValue[];
  readonly codes: readonly SourcedValue[];
  readonly purposes: readonly SourcedValue[];
  readonly charges: readonly SourcedValue[];
  readonly interest: readonly SourcedValue[];
  readonly exchange: readonly SourcedValue[];
  readonly relatedDates: readonly SourcedValue[];
  readonly sourcePath: string;
  readonly unknownNodes: readonly PreservedXmlNode[];
}

export interface CamtEntryDetails {
  readonly localId: string;
  readonly transactionDetails: readonly CamtTransactionDetails[];
  readonly sourcePath: string;
  readonly unknownNodes: readonly PreservedXmlNode[];
}

export interface CamtEntry {
  readonly localId: string;
  readonly entryReference?: SourcedValue;
  readonly amount?: Money;
  readonly creditDebitIndicator?: SourcedValue;
  readonly signedCoefficient?: bigint;
  readonly reversalIndicator?: boolean;
  readonly status?: SourcedValue;
  readonly bookingDate?: IsoTemporal;
  readonly valueDate?: IsoTemporal;
  readonly accountServicerReference?: SourcedValue;
  readonly bankTransactionCodes: readonly SourcedValue[];
  readonly additionalInformation?: SourcedValue;
  readonly charges: readonly SourcedValue[];
  readonly interest: readonly SourcedValue[];
  readonly entryDetails: readonly CamtEntryDetails[];
  readonly sourcePath: string;
  readonly unknownNodes: readonly PreservedXmlNode[];
}

export interface CamtContainer {
  readonly localId: string;
  readonly kind: "report" | "statement" | "notification";
  readonly id?: SourcedValue;
  readonly electronicSequenceNumber?: SourcedValue;
  readonly legalSequenceNumber?: SourcedValue;
  readonly creationDateTime?: IsoTemporal;
  readonly periodFrom?: IsoTemporal;
  readonly periodTo?: IsoTemporal;
  readonly account: CashAccount;
  readonly balances: readonly CamtBalance[];
  readonly entries: readonly CamtEntry[];
  readonly sourcePath: string;
  readonly unknownNodes: readonly PreservedXmlNode[];
}

export interface CamtBusinessMessage {
  readonly messageId: string;
  readonly family: "camt.052" | "camt.053" | "camt.054";
  readonly version: number;
  readonly namespaceUri: string;
  readonly groupMessageId?: SourcedValue;
  readonly containers: readonly CamtContainer[];
  readonly supplementaryData: readonly PreservedXmlNode[];
}

export interface CamtDocument {
  readonly identity: CamtIdentity;
  readonly xml: PreservedXmlDocument;
  readonly message: CamtBusinessMessage;
  readonly diagnostics: readonly IngestionDiagnostic[];
  readonly dirty: false;
}

export type ModelResult =
  | { readonly ok: true; readonly document: CamtDocument }
  | { readonly ok: false; readonly diagnostics: readonly IngestionDiagnostic[] };
