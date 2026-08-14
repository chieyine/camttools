import { describe, expect, it } from "vitest";
import { featureFlags, workspaceLimits } from "../src/index";

describe("runtime configuration", () => {
  it("enables only read-only ingestion and model capabilities", () => {
    expect(featureFlags.parsing).toBe(true);
    expect(featureFlags.canonicalModel).toBe(true);
    expect(featureFlags.semanticValidation).toBe(true);
    expect(featureFlags.reconciliation).toBe(true);
    expect(featureFlags.readOnlyExports).toBe(true);
    expect(featureFlags.xlsxExport).toBe(true);
    expect(featureFlags.anonymisation).toBe(true);
    expect(featureFlags.mt940MappingAnalysis).toBe(true);
    expect(featureFlags.mt940Migration).toBe(false);
    expect(featureFlags.mt940LegacyExport).toBe(true);
    expect(featureFlags.camtComparison).toBe(true);
    expect(featureFlags.xmlFormatting).toBe(true);
    expect(featureFlags.batchFolderConversion).toBe(true);
    expect(featureFlags.generation).toBe(false);
    expect(featureFlags.xsdValidation).toBe(false);
    expect(featureFlags.generation).toBe(false);
  });

  it("keeps thresholds ordered", () => {
    expect(workspaceLimits.normalPathBytes).toBeLessThan(workspaceLimits.warningBytes);
    expect(workspaceLimits.warningBytes).toBeLessThan(workspaceLimits.maximumBytes);
  });
});
