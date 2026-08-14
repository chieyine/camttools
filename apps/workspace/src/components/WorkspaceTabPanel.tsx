import type { ExportKind, ExportReport } from "@camttools/camt-export";
import type { CamtComparisonReport, PrivacyClass, RepairAction, TransformationPreview } from "@camttools/camt-transform";
import type { ReconciliationRequest, ReconciliationResult } from "@camttools/camt-validation";
import type { ViewerSummary, ViewerTab } from "../viewer-contract";
import { DeveloperToolsView } from "./DeveloperToolsView";
import { DiagnosticsView } from "./DiagnosticsView";
import { DuplicatesView } from "./DuplicatesView";
import { EntriesView } from "./EntriesView";
import { ExportsView } from "./ExportsView";
import { IndexesView } from "./IndexesView";
import { MessageTreeView } from "./MessageTreeView";
import { PrivacyView } from "./PrivacyView";
import { ProfilesView } from "./ProfilesView";
import { ReconciliationView } from "./ReconciliationView";
import { RepairView } from "./RepairView";
import { SummaryView } from "./SummaryView";
import { ValidationView } from "./ValidationView";

interface WorkspaceTabPanelProps {
  readonly tab: ViewerTab;
  readonly summary: ViewerSummary;
  readonly reconciliation?: ReconciliationResult;
  readonly exportReport?: ExportReport;
  readonly privacyPreview?: Omit<TransformationPreview, "outputBytes">;
  readonly comparison?: { readonly rightFileName: string; readonly report: CamtComparisonReport };
  readonly onSource: (sourcePath: string) => void;
  readonly actions: {
    readonly diagnostics: () => void;
    readonly reconcile: (request: ReconciliationRequest) => void;
    readonly reconciliationReport: (result: ReconciliationResult) => void;
    readonly clearReconciliation: () => void;
    readonly export: (kind: ExportKind, maximumWideDetails?: number) => void;
    readonly clearPrivacy: () => void;
    readonly privacyPreview: (seed: string, classes: readonly PrivacyClass[], mode: "anonymise" | "redact") => void;
    readonly privacyDownload: () => void;
    readonly repairPreview: (actions: readonly RepairAction[]) => void;
    readonly repairDownload: () => void;
    readonly raw: () => void;
    readonly compare: (file: File) => void;
    readonly downloadComparison: () => void;
    readonly format: (mode: "pretty" | "compact") => void;
  };
}

export function WorkspaceTabPanel({ tab, summary, reconciliation, exportReport, privacyPreview, comparison, onSource, actions }: WorkspaceTabPanelProps) {
  switch (tab) {
    case "overview": return <SummaryView summary={summary} onSource={onSource} />;
    case "tree": return <MessageTreeView summary={summary} onSource={onSource} />;
    case "entries": return <EntriesView summary={summary} onSource={onSource} />;
    case "indexes": return <IndexesView summary={summary} onSource={onSource} />;
    case "duplicates": return <DuplicatesView summary={summary} onSource={onSource} />;
    case "validation": return <ValidationView summary={summary} onSource={onSource} />;
    case "diagnostics": return <DiagnosticsView summary={summary} onDownload={actions.diagnostics} />;
    case "reconciliation": return <ReconciliationView summary={summary} {...(reconciliation ? { result: reconciliation } : {})} onRun={actions.reconcile} onDownload={actions.reconciliationReport} onSelectionChange={actions.clearReconciliation} />;
    case "exports": return <ExportsView family={summary.family} {...(exportReport ? { report: exportReport } : {})} onExport={actions.export} />;
    case "tools": return <DeveloperToolsView primaryFileName={summary.fileName} {...(comparison ? { comparison } : {})} onCompare={actions.compare} onDownloadComparison={actions.downloadComparison} onFormat={actions.format} />;
    case "profiles": return <ProfilesView />;
    case "privacy": return <PrivacyView {...(privacyPreview ? { preview: privacyPreview } : {})} onOptionsChange={actions.clearPrivacy} onPreview={actions.privacyPreview} onDownload={actions.privacyDownload} />;
    case "repair": return <RepairView {...(privacyPreview ? { preview: privacyPreview } : {})} onOptionsChange={actions.clearPrivacy} onPreview={({ actions: selected }) => actions.repairPreview(selected)} onDownload={actions.repairDownload} />;
    case "raw": return <section className="card"><h3>Raw XML</h3><p>The exact source remains in the worker. Open the safe text viewer for line numbers, local search, wrapping, and source inspection.</p><button type="button" onClick={actions.raw}>Open raw XML</button></section>;
  }
}
