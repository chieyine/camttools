import { describe, expect, it } from "vitest";
import { tools } from "../src/index";

describe("tool registry", () => {
  it("has unique ids and slugs", () => {
    expect(new Set(tools.map(({ id }) => id)).size).toBe(tools.length);
    expect(new Set(tools.map(({ slug }) => slug)).size).toBe(tools.length);
  });

  it("only indexes working capability pages", () => {
    expect(tools.every(({ status, indexable }) => status === "beta" || !indexable)).toBe(true);
  });

  it("keeps the launch registry populated with the current task pages", () => {
    expect(tools.filter(({ indexable }) => indexable).length).toBeGreaterThanOrEqual(17);
    expect(tools.find(({ id }) => id === "repair")?.capabilityId).toBe("repair.lexical-safe");
    expect(tools.find(({ id }) => id === "redactor")?.capabilityId).toBe("privacy.redact");
    expect(tools.find(({ id }) => id === "reference-extractor")?.indexable).toBe(true);
    expect(tools.find(({ id }) => id === "metadata-inspector")?.capabilityId).toBe("analysis.metadata");
  });
});
