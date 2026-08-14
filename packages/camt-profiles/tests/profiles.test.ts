import { describe, expect, it } from "vitest";
import { parseProfilePack, starterAccountingProfile, validateProfilePack } from "../src/index";

describe("profile packs", () => {
  it("validates the versioned generic accounting profile without claiming ERP evidence", () => {
    const result = validateProfilePack(starterAccountingProfile);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.profile.evidence).toBeUndefined();
  });
  it("rejects unsupported, incomplete, and malformed packs", () => {
    expect(validateProfilePack({ format: "other", formatVersion: 2 }).ok).toBe(false);
    expect(parseProfilePack("not json")).toEqual({ ok: false, errors: ["PROFILE_JSON_INVALID"] });
  });
});
