export type CamtFamily = "camt.052" | "camt.053" | "camt.054";

export type ToolStatus = "planned" | "beta" | "stable" | "disabled";

export interface ToolDefinition {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly category: "view" | "validate" | "convert" | "analyse" | "repair" | "privacy";
  readonly supportedFamilies: readonly CamtFamily[];
  readonly capabilityId: string;
  readonly indexable: boolean;
  readonly status: ToolStatus;
}

export const tools = [
  {
    id: "workspace",
    slug: "/",
    title: "CAMT Workspace",
    category: "view",
    supportedFamilies: ["camt.052", "camt.053", "camt.054"],
    capabilityId: "workspace.open",
    indexable: true,
    status: "beta"
  },
  {
    id: "validator",
    slug: "/camt-validator",
    title: "CAMT Validator",
    category: "validate",
    supportedFamilies: ["camt.052", "camt.053", "camt.054"],
    capabilityId: "validation.layered",
    indexable: true,
    status: "beta"
  },
  {
    id: "viewer",
    slug: "/viewer",
    title: "CAMT Viewer",
    category: "view",
    supportedFamilies: ["camt.052", "camt.053", "camt.054"],
    capabilityId: "viewer.explore",
    indexable: true,
    status: "beta"
  },
  {
    id: "analyzer",
    slug: "/camt-analyzer",
    title: "CAMT Analyzer",
    category: "analyse",
    supportedFamilies: ["camt.052", "camt.053", "camt.054"],
    capabilityId: "analysis.hierarchy",
    indexable: true,
    status: "beta"
  },
  {
    id: "balance-checker",
    slug: "/balance-checker",
    title: "CAMT Balance Checker",
    category: "analyse",
    supportedFamilies: ["camt.052", "camt.053", "camt.054"],
    capabilityId: "analysis.reconciliation",
    indexable: true,
    status: "beta"
  },
  {
    id: "camt052-viewer",
    slug: "/camt052-viewer",
    title: "camt.052 Viewer",
    category: "view",
    supportedFamilies: ["camt.052"],
    capabilityId: "viewer.camt052",
    indexable: true,
    status: "beta"
  },
  {
    id: "camt054-viewer",
    slug: "/camt054-viewer",
    title: "camt.054 Viewer",
    category: "view",
    supportedFamilies: ["camt.054"],
    capabilityId: "viewer.camt054",
    indexable: true,
    status: "beta"
  },
  {
    id: "camt053-viewer",
    slug: "/camt053-viewer",
    title: "camt.053 Viewer",
    category: "view",
    supportedFamilies: ["camt.053"],
    capabilityId: "viewer.camt053",
    indexable: true,
    status: "beta"
  },
  {
    id: "camt053-csv",
    slug: "/camt053-to-csv",
    title: "camt.053 to CSV",
    category: "convert",
    supportedFamilies: ["camt.053"],
    capabilityId: "convert.camt053.csv",
    indexable: true,
    status: "beta"
  },
  {
    id: "camt053-excel",
    slug: "/camt053-to-excel",
    title: "camt.053 to Excel",
    category: "convert",
    supportedFamilies: ["camt.053"],
    capabilityId: "convert.camt053.xlsx",
    indexable: true,
    status: "beta"
  },
  {
    id: "camt052-csv",
    slug: "/camt052-to-csv",
    title: "camt.052 to CSV",
    category: "convert",
    supportedFamilies: ["camt.052"],
    capabilityId: "convert.camt052.csv",
    indexable: true,
    status: "beta"
  },
  {
    id: "camt054-csv",
    slug: "/camt054-to-csv",
    title: "camt.054 to CSV",
    category: "convert",
    supportedFamilies: ["camt.054"],
    capabilityId: "convert.camt054.csv",
    indexable: true,
    status: "beta"
  },
  {
    id: "camt053-json",
    slug: "/camt053-to-json",
    title: "camt.053 to JSON",
    category: "convert",
    supportedFamilies: ["camt.053"],
    capabilityId: "convert.camt053.json",
    indexable: true,
    status: "beta"
  },
  {
    id: "anonymizer",
    slug: "/camt-anonymizer",
    title: "CAMT Anonymizer",
    category: "privacy",
    supportedFamilies: ["camt.052", "camt.053", "camt.054"],
    capabilityId: "privacy.anonymise",
    indexable: true,
    status: "beta"
  },
  {
    id: "redactor",
    slug: "/camt-redactor",
    title: "CAMT Redactor",
    category: "privacy",
    supportedFamilies: ["camt.052", "camt.053", "camt.054"],
    capabilityId: "privacy.redact",
    indexable: true,
    status: "beta"
  },
  {
    id: "repair",
    slug: "/repair-camt",
    title: "CAMT Repair",
    category: "repair",
    supportedFamilies: ["camt.052", "camt.053", "camt.054"],
    capabilityId: "repair.lexical-safe",
    indexable: true,
    status: "beta"
  },
  {
    id: "transaction-explorer",
    slug: "/transaction-explorer",
    title: "CAMT Transaction Explorer",
    category: "analyse",
    supportedFamilies: ["camt.052", "camt.053", "camt.054"],
    capabilityId: "analysis.transactions",
    indexable: true,
    status: "beta"
  },
  {
    id: "reference-extractor", slug: "/reference-extractor", title: "CAMT Reference Extractor", category: "analyse", supportedFamilies: ["camt.052", "camt.053", "camt.054"], capabilityId: "extract.references", indexable: true, status: "beta"
  },
  {
    id: "party-extractor", slug: "/party-extractor", title: "CAMT Party Extractor", category: "analyse", supportedFamilies: ["camt.052", "camt.053", "camt.054"], capabilityId: "extract.parties", indexable: true, status: "beta"
  },
  {
    id: "iban-bic-extractor", slug: "/iban-bic-extractor", title: "CAMT IBAN and BIC Extractor", category: "analyse", supportedFamilies: ["camt.052", "camt.053", "camt.054"], capabilityId: "extract.identifiers", indexable: true, status: "beta"
  },
  {
    id: "bank-transaction-codes", slug: "/bank-transaction-codes", title: "CAMT Bank Transaction Code Explorer", category: "analyse", supportedFamilies: ["camt.052", "camt.053", "camt.054"], capabilityId: "analysis.bank-codes", indexable: true, status: "beta"
  },
  {
    id: "remittance-explorer", slug: "/remittance-explorer", title: "CAMT Remittance Explorer", category: "analyse", supportedFamilies: ["camt.052", "camt.053", "camt.054"], capabilityId: "analysis.remittance", indexable: true, status: "beta"
  },
  {
    id: "charges-interest-explorer", slug: "/charges-interest-explorer", title: "CAMT Charges and Interest Explorer", category: "analyse", supportedFamilies: ["camt.052", "camt.053", "camt.054"], capabilityId: "analysis.charges-interest", indexable: true, status: "beta"
  },
  {
    id: "duplicate-finder", slug: "/duplicate-transaction-finder", title: "CAMT Duplicate Transaction Finder", category: "analyse", supportedFamilies: ["camt.052", "camt.053", "camt.054"], capabilityId: "analysis.duplicates", indexable: true, status: "beta"
  },
  {
    id: "metadata-inspector", slug: "/metadata-inspector", title: "CAMT Metadata Inspector", category: "analyse", supportedFamilies: ["camt.052", "camt.053", "camt.054"], capabilityId: "analysis.metadata", indexable: true, status: "beta"
  },
  {
    id: "camt053-mt940", slug: "/camt053-to-mt940", title: "camt.053 to MT940", category: "convert", supportedFamilies: ["camt.053"], capabilityId: "convert.camt053.mt940", indexable: true, status: "beta"
  },
  {
    id: "compare-camt", slug: "/compare-camt", title: "Compare CAMT Files", category: "analyse", supportedFamilies: ["camt.052", "camt.053", "camt.054"], capabilityId: "analysis.compare", indexable: true, status: "beta"
  },
  {
    id: "mt940-camt053",
    slug: "/mt940-to-camt053",
    title: "MT940 to camt.053",
    category: "convert",
    supportedFamilies: ["camt.053"],
    capabilityId: "migration.mt940.camt053",
    indexable: false,
    status: "disabled"
  }
] as const satisfies readonly ToolDefinition[];

export function findTool(id: string): ToolDefinition | undefined {
  return tools.find((tool) => tool.id === id);
}
