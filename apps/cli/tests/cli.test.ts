import { describe, expect, it } from "vitest";
import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { runCli } from "../src/index";

const fixture = new URL("../../../fixtures/valid/minimal-camt053-v14.xml", import.meta.url).pathname;

describe("CLI", () => {
  it("inspects and validates through the same preserving core", async () => {
    const inspected = await runCli(["inspect", fixture]);
    expect(inspected.exitCode).toBe(0);
    expect(JSON.parse(inspected.stdout)).toMatchObject({ ok: true, family: "camt.053", version: 14 });
    const validated = await runCli(["validate", fixture]);
    expect([0, 2]).toContain(validated.exitCode);
    expect(JSON.parse(validated.stdout).layers).toHaveLength(8);
  });
  it("returns a usage error without a file", async () => {
    expect((await runCli([])).exitCode).toBe(64);
  });
  it("compares and safely formats documents",async()=>{const directory=await mkdtemp(join(tmpdir(),"camttools-cli-"));const compared=await runCli(["compare",fixture,fixture,directory]);expect(compared.exitCode).toBe(0);expect(JSON.parse(compared.stdout).report.equal).toBe(true);const formatted=await runCli(["format",fixture,"compact",directory]);expect(formatted.exitCode).toBe(0);expect(new TextDecoder().decode(await readFile(formatted.outputPath!))).toContain("<Document");});
  it("recursively converts a folder and records isolated results",async()=>{const directory=await mkdtemp(join(tmpdir(),"camttools-batch-"));const input=join(directory,"input");const output=join(directory,"output");await mkdir(join(input,"nested"),{recursive:true});await writeFile(join(input,"nested","statement.xml"),await readFile(fixture));await writeFile(join(input,"broken.xml"),"not xml");const result=await runCli(["batch",input,"entry-csv",output]);expect(result.exitCode).toBe(2);const manifest=JSON.parse(await readFile(join(output,"batch-report.json"),"utf8"));expect(manifest).toMatchObject({discovered:2,succeeded:1,failed:1});expect(await readFile(join(output,manifest.results.find((item:{ok:boolean})=>item.ok).output),"utf8")).toContain("row_level");});
});
