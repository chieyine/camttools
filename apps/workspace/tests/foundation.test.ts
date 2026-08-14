import { describe, expect, it } from "vitest";
import { featureFlags } from "@camttools/runtime-config";
import { buildCamtModel } from "@camttools/camt-model";
import { exportMt940 } from "@camttools/camt-export";
import { samples } from "../src/samples";

describe("workspace foundation", () => {
  it("keeps interpretation and output capabilities disabled", () => {
    expect(featureFlags.canonicalModel).toBe(true);
    expect(featureFlags.xsdValidation).toBe(false);
    expect(featureFlags.generation).toBe(false);
  });
  it("keeps the synthetic camt.053 product tour complete through MT940 export", () => {
    const model = buildCamtModel(new TextEncoder().encode(samples["053"]));
    expect(model.ok).toBe(true);
    if (!model.ok) return;
    const output = exportMt940(model.document);
    expect(new TextDecoder().decode(output.bytes)).toContain(":62F:C260812EUR87,8900");
    expect(output.report.losses).toContainEqual(expect.objectContaining({ code: "MT940_GENERIC_PROFILE" }));
  });
});
