import { describe, expect, it } from "vitest";
import { tools } from "@camttools/tool-registry";
import { formatPages, guides, indexablePaths, publicTools, trustPages } from "../src/lib/content";

describe("public content registry",()=>{
  it("publishes the Phase 8 minimum content set with unique canonical paths",()=>{expect(guides.length).toBeGreaterThanOrEqual(10);expect(formatPages.length).toBe(4);expect(trustPages.map(({slug})=>slug)).toEqual(expect.arrayContaining(["about","privacy","cookies","terms","editorial-policy","compatibility","browser-support","contact","changelog","how-it-works"]));expect(new Set(indexablePaths).size).toBe(indexablePaths.length);});
  it("does not index capabilities whose release gates are closed",()=>{for(const closed of ["/camt-xsd-validator","/csv-to-camt053","/excel-to-camt053","/mt940-to-camt053"])expect(indexablePaths).not.toContain(closed);});
  it("requires complete tool disclosures",()=>{for(const tool of publicTools){expect(tool.inputs.length).toBeGreaterThan(0);expect(tool.outputs.length).toBeGreaterThan(0);expect(tool.versions.length).toBeGreaterThan(0);expect(tool.rowLevel.length).toBeGreaterThan(20);expect(tool.amountBehaviour.length).toBeGreaterThan(20);expect(tool.limitations.length).toBeGreaterThan(0);}});
  it("keeps every guide connected to an indexable working tool",()=>{const toolSlugs=new Set(publicTools.map(({slug})=>slug));for(const guide of guides){expect(toolSlugs.has(guide.toolSlug)).toBe(true);expect(guide.sections.length).toBeGreaterThanOrEqual(3);}});
  it("keeps the public content registry aligned with the capability registry",()=>{const publicSlugs=new Set(["/",...publicTools.map(({slug})=>`/${slug}`)]);const registeredSlugs=new Set(tools.filter(({indexable})=>indexable).map(({slug})=>slug));expect(registeredSlugs).toEqual(publicSlugs);});
});
