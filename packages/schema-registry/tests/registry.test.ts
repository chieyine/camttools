import { describe, expect, it } from "vitest";
import { findSchema, schemaRegistry } from "../src/index";

describe("schema registry", () => {
  it("contains the six Phase 0 target namespaces", () => {
    expect(schemaRegistry).toHaveLength(6);
    expect(new Set(schemaRegistry.map(({ namespace }) => namespace)).size).toBe(6);
  });

  it("fails closed for unknown namespaces", () => {
    expect(findSchema("urn:iso:std:iso:20022:tech:xsd:camt.053.001.13")).toBeUndefined();
  });
});
