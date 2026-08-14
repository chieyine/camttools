import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join, relative, resolve } from "node:path";
import { buildCamtModel, type CamtDocument } from "@camttools/camt-model";
import { validateCamtDocument } from "@camttools/camt-validation";
import { exportDocument, type ExportKind } from "@camttools/camt-export";
import { compareCamtDocuments, formatCamtXml } from "@camttools/camt-transform";

const exportKinds = new Set<ExportKind>(["entry-csv", "transaction-csv", "wide-csv", "xlsx", "canonical-json", "preservation-json", "normalized-zip", "mt940"]);
const json = (value: unknown) => JSON.stringify(value, (_key, item) => typeof item === "bigint" ? item.toString() : item, 2) + "\n";
const usage = "Usage: camttools <inspect|validate|export|compare|format|batch> ...\n";
export interface CliResult { readonly exitCode: number; readonly stdout: string; readonly stderr: string; readonly outputPath?: string; }

async function load(fileName: string): Promise<{ ok: true; document: CamtDocument } | { ok: false; result: CliResult }> {
  let bytes: Uint8Array; try { bytes = new Uint8Array(await readFile(fileName)); } catch { return { ok: false, result: { exitCode: 66, stdout: "", stderr: `Unable to read ${fileName}.\n` } }; }
  const model = buildCamtModel(bytes); return model.ok ? { ok: true, document: model.document } : { ok: false, result: { exitCode: 2, stdout: json({ ok: false, diagnostics: model.diagnostics }), stderr: "" } };
}
async function xmlFiles(root: string): Promise<string[]> {
  const found: string[] = []; const visit = async (directory: string) => { for (const item of await readdir(directory, { withFileTypes: true })) { if (item.isSymbolicLink()) continue; const path = join(directory, item.name); if (item.isDirectory()) await visit(path); else if (item.isFile() && [".xml", ".camt"].includes(extname(item.name).toLowerCase())) found.push(path); if (found.length > 1000) throw new Error("BATCH_FILE_LIMIT"); } }; await visit(root); return found.sort();
}
async function batch(inputDirectory: string, kindValue: string | undefined, outputDirectory: string | undefined): Promise<CliResult> {
  if (!kindValue || !exportKinds.has(kindValue as ExportKind) || !outputDirectory) return { exitCode: 64, stdout: "", stderr: `Usage: camttools batch <input-directory> <export-kind> <output-directory>\nExport kind must be one of: ${[...exportKinds].join(", ")}.\n` };
  const inputRoot = resolve(inputDirectory); const outputRoot = resolve(outputDirectory); let files: string[];
  try { files = await xmlFiles(inputRoot); } catch (error) { return { exitCode: 66, stdout: "", stderr: `${error instanceof Error && error.message === "BATCH_FILE_LIMIT" ? "Batch exceeds the 1000-file safety limit" : `Unable to read ${inputDirectory}`} .\n` }; }
  await mkdir(outputRoot, { recursive: true }); const results: Array<Record<string, unknown>> = []; const usedOutputs = new Set<string>();
  for (const file of files) { const loaded = await load(file); const source = relative(inputRoot, file); if (!loaded.ok) { results.push({ source, ok: false, exitCode: loaded.result.exitCode, diagnostic: loaded.result.stderr || JSON.parse(loaded.result.stdout) }); continue; }
    try { const targetDirectory = resolve(outputRoot, dirname(source)); if (relative(outputRoot, targetDirectory).startsWith("..")) throw new Error("BATCH_PATH_ESCAPE"); await mkdir(targetDirectory, { recursive: true }); const baseStem = basename(file, extname(file)); let suffix = 1; let output = exportDocument(loaded.document, kindValue as ExportKind, { fileStem: baseStem }); let outputPath = join(targetDirectory, output.fileName); while (usedOutputs.has(outputPath)) { suffix++; output = exportDocument(loaded.document, kindValue as ExportKind, { fileStem: `${baseStem}-${suffix}` }); outputPath = join(targetDirectory, output.fileName); } usedOutputs.add(outputPath); await writeFile(outputPath, output.bytes); await writeFile(`${outputPath}.report.json`, json(output.report)); results.push({ source, ok: true, output: relative(outputRoot, outputPath), report: relative(outputRoot, `${outputPath}.report.json`) }); }
    catch (error) { results.push({ source, ok: false, exitCode: 2, diagnostic: error instanceof Error ? error.message : "Export failed" }); }
  }
  const manifest = { format: "camttools-batch-manifest", formatVersion: 1, inputRoot, outputRoot, exportKind: kindValue, discovered: files.length, succeeded: results.filter(item => item.ok).length, failed: results.filter(item => !item.ok).length, results }; const manifestPath = join(outputRoot, "batch-report.json"); await writeFile(manifestPath, json(manifest)); return { exitCode: manifest.failed ? 2 : 0, stdout: json({ manifestPath, ...manifest }), stderr: "", outputPath: manifestPath };
}

export async function runCli(args: readonly string[]): Promise<CliResult> {
  const [command, fileName, third, fourth] = args;
  if (command === "batch" && fileName) return batch(fileName, third, fourth);
  if (!command || !fileName || !["inspect", "validate", "export", "compare", "format"].includes(command)) return { exitCode: 64, stdout: "", stderr: usage };
  const loaded = await load(fileName); if (!loaded.ok) return loaded.result;
  if (command === "inspect") return { exitCode: 0, stdout: json({ ok: true, identity: loaded.document.identity, family: loaded.document.message.family, version: loaded.document.message.version, containers: loaded.document.message.containers.length, entries: loaded.document.message.containers.reduce((total, container) => total + container.entries.length, 0) }), stderr: "" };
  if (command === "validate") { const validation = validateCamtDocument(loaded.document); const failed = validation.layers.some(({ status }) => status === "failed"); return { exitCode: failed ? 2 : 0, stdout: json(validation), stderr: "" }; }
  if (command === "compare") { if (!third) return { exitCode: 64, stdout: "", stderr: "Usage: camttools compare <left-file> <right-file> [output-directory]\n" }; const right = await load(third); if (!right.ok) return right.result; const report = compareCamtDocuments(loaded.document, right.document); const outputPath = resolve(fourth ?? ".", `${basename(fileName, extname(fileName))}-vs-${basename(third, extname(third))}.comparison.json`); await mkdir(dirname(outputPath), { recursive: true }); await writeFile(outputPath, json(report)); return { exitCode: report.equal ? 0 : 1, stdout: json({ outputPath, report }), stderr: "", outputPath }; }
  if (command === "format") { const mode = third === "compact" ? "compact" : third === "pretty" || !third ? "pretty" : undefined; if (!mode) return { exitCode: 64, stdout: "", stderr: "Usage: camttools format <file> [pretty|compact] [output-directory]\n" }; try { const output = formatCamtXml(loaded.document, mode); const outputPath = resolve(fourth ?? ".", `${basename(fileName, extname(fileName))}.${mode}.xml`); await mkdir(dirname(outputPath), { recursive: true }); await writeFile(outputPath, output.bytes); return { exitCode: 0, stdout: json({ outputPath, changed: output.changed, mode: output.mode, reopened: output.reopened, warnings: output.warnings }), stderr: "", outputPath }; } catch (error) { return { exitCode: 2, stdout: "", stderr: `${error instanceof Error ? error.message : "Formatting failed"}\n` }; } }
  if (!third || !exportKinds.has(third as ExportKind)) return { exitCode: 64, stdout: "", stderr: `Export kind must be one of: ${[...exportKinds].join(", ")}.\n` };
  try { const output = exportDocument(loaded.document, third as ExportKind, { fileStem: basename(fileName, extname(fileName)) }); const outputPath = resolve(fourth ?? ".", output.fileName); await mkdir(dirname(outputPath), { recursive: true }); await writeFile(outputPath, output.bytes); await writeFile(`${outputPath}.report.json`, json(output.report)); return { exitCode: 0, stdout: json({ outputPath, reportPath: `${outputPath}.report.json`, report: output.report }), stderr: "", outputPath }; }
  catch (error) { return { exitCode: 2, stdout: "", stderr: `${error instanceof Error ? error.message : "Export failed"}\n` }; }
}
