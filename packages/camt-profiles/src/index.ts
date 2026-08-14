export type ProfileType = "market-guideline" | "bank-export" | "erp-import" | "accounting-csv" | "internal-mapping";
export type MappingDisposition = "direct" | "derived" | "defaulted" | "unmapped";

export interface ProfileMapping {
  readonly source: string;
  readonly target: string;
  readonly disposition: MappingDisposition;
  readonly cardinality: string;
  readonly transformation?: string;
  readonly loss?: string;
}

export interface ProfileEvidence {
  readonly testedAt: string;
  readonly targetProduct: string;
  readonly targetVersion: string;
  readonly sourceDocuments: readonly string[];
  readonly fixtures: readonly string[];
  readonly evidenceLevel: "official-documentation" | "synthetic-test" | "authorised-partner" | "unverified-community";
  readonly reviewer: string;
  readonly retestAt?: string;
}

export interface ProfilePack {
  readonly format: "camttools-profile-pack";
  readonly formatVersion: 1;
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly type: ProfileType;
  readonly messageId?: string;
  readonly mappings: readonly ProfileMapping[];
  readonly evidence?: ProfileEvidence;
  readonly knownLimitations: readonly string[];
}

export type ProfileValidation = { readonly ok: true; readonly profile: ProfilePack } | { readonly ok: false; readonly errors: readonly string[] };

const profileTypes = new Set<ProfileType>(["market-guideline", "bank-export", "erp-import", "accounting-csv", "internal-mapping"]);
const dispositions = new Set<MappingDisposition>(["direct", "derived", "defaulted", "unmapped"]);
const plain = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const nonEmpty = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
const stringArray = (value: unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === "string");

export function validateProfilePack(value: unknown): ProfileValidation {
  const errors: string[] = [];
  if (!plain(value)) return { ok: false, errors: ["PROFILE_OBJECT_REQUIRED"] };
  if (value.format !== "camttools-profile-pack" || value.formatVersion !== 1) errors.push("PROFILE_FORMAT_UNSUPPORTED");
  for (const key of ["id", "name", "version"] as const) if (!nonEmpty(value[key])) errors.push(`PROFILE_${key.toUpperCase()}_REQUIRED`);
  if (!profileTypes.has(value.type as ProfileType)) errors.push("PROFILE_TYPE_INVALID");
  if (value.messageId !== undefined && !/^camt\.\d{3}\.\d{3}\.\d{2}$/.test(String(value.messageId))) errors.push("PROFILE_MESSAGE_ID_INVALID");
  if (!Array.isArray(value.mappings)) errors.push("PROFILE_MAPPINGS_REQUIRED");
  else value.mappings.forEach((mapping, index) => {
    if (!plain(mapping) || !nonEmpty(mapping.source) || !nonEmpty(mapping.target) || !nonEmpty(mapping.cardinality) || !dispositions.has(mapping.disposition as MappingDisposition)) errors.push(`PROFILE_MAPPING_INVALID_${index}`);
  });
  if (!stringArray(value.knownLimitations)) errors.push("PROFILE_LIMITATIONS_REQUIRED");
  if (value.evidence !== undefined) {
    const evidence = value.evidence;
    if (!plain(evidence) || !nonEmpty(evidence.testedAt) || !nonEmpty(evidence.targetProduct) || !nonEmpty(evidence.targetVersion) || !stringArray(evidence.sourceDocuments) || !stringArray(evidence.fixtures) || !nonEmpty(evidence.reviewer)) errors.push("PROFILE_EVIDENCE_INVALID");
  }
  return errors.length ? { ok: false, errors } : { ok: true, profile: value as unknown as ProfilePack };
}

export const starterAccountingProfile: ProfilePack = {
  format: "camttools-profile-pack", formatVersion: 1, id: "accounting-entry-csv-v1", name: "Generic accounting entry CSV", version: "1.0.0", type: "accounting-csv", messageId: "camt.053.001.14",
  mappings: [
    { source: "Stmt/Ntry/BookgDt", target: "booking_date", disposition: "direct", cardinality: "one per entry" },
    { source: "Stmt/Ntry/Amt", target: "amount_lexical", disposition: "direct", cardinality: "one per entry", transformation: "preserve lexical decimal" },
    { source: "Stmt/Ntry/CdtDbtInd", target: "credit_debit", disposition: "direct", cardinality: "one per entry" },
    { source: "Stmt/Ntry/NtryDtls/TxDtls", target: "transaction_details", disposition: "unmapped", cardinality: "zero to many", loss: "Use transaction-level or normalized export when detail is required" }
  ],
  knownLimitations: ["Generic layout; no ERP or accounting product compatibility is claimed.", "Entry rows do not flatten child transaction details."]
};

export function parseProfilePack(json: string): ProfileValidation {
  try { return validateProfilePack(JSON.parse(json)); }
  catch { return { ok: false, errors: ["PROFILE_JSON_INVALID"] }; }
}
