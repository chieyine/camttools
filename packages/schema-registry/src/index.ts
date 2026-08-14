export type CamtFamily = "camt.052" | "camt.053" | "camt.054";
export type SchemaSupport = "target" | "identify-only" | "disabled";

export interface SchemaRegistryRecord {
  readonly messageId: string;
  readonly family: CamtFamily;
  readonly version: 8 | 14;
  readonly namespace: string;
  readonly businessRoot: "BkToCstmrAcctRpt" | "BkToCstmrStmt" | "BkToCstmrDbtCdtNtfctn";
  readonly catalogueState: "current" | "archived";
  readonly support: SchemaSupport;
  readonly officialSourceUrl: string;
  readonly catalogueReviewedAt: string;
  readonly xsdLocalPath?: string;
  readonly xsdSha256?: string;
}

const families = [
  ["camt.052", "BkToCstmrAcctRpt"],
  ["camt.053", "BkToCstmrStmt"],
  ["camt.054", "BkToCstmrDbtCdtNtfctn"]
] as const;

export const schemaRegistry: readonly SchemaRegistryRecord[] = families.flatMap(
  ([family, businessRoot]) =>
    ([14, 8] as const).map((version) => {
      const versionText = version.toString().padStart(2, "0");
      const messageId = `${family}.001.${versionText}`;
      return {
        messageId,
        family,
        version,
        namespace: `urn:iso:std:iso:20022:tech:xsd:${messageId}`,
        businessRoot,
        catalogueState: version === 14 ? "current" : "archived",
        support: "target",
        officialSourceUrl:
          version === 14
            ? "https://www.iso20022.org/catalogue-messages"
            : "https://www.iso20022.org/catalogue-messages/iso-20022-messages-archive",
        catalogueReviewedAt: "2026-08-12"
      } satisfies SchemaRegistryRecord;
    })
);

export function findSchema(namespace: string): SchemaRegistryRecord | undefined {
  return schemaRegistry.find((record) => record.namespace === namespace);
}
