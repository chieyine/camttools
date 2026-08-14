import { spawn } from "node:child_process";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const siteUrl = "http://127.0.0.1:4310";
const workspaceUrl = "http://127.0.0.1:4311";
const chromeCandidates = [process.env.CHROME_BIN, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean);
const chrome = chromeCandidates.find(existsSync);
if (!chrome) throw new Error("BROWSER_SMOKE_CHROME_MISSING: set CHROME_BIN to a Chrome or Chromium executable.");

const temporary = await mkdtemp(join(tmpdir(), "camttools-browser-smoke-"));
const downloads = join(temporary, "downloads");
await mkdir(downloads, { recursive: true });
const processes = [];
const logs = [];
function start(command, args, cwd) { const child = spawn(command, args, { cwd, env: { ...process.env, NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1" }, stdio: ["ignore", "pipe", "pipe"] }); child.stdout.on("data", chunk => logs.push(chunk.toString())); child.stderr.on("data", chunk => logs.push(chunk.toString())); processes.push(child); return child; }
const pause = milliseconds => new Promise(resolvePause => setTimeout(resolvePause, milliseconds));
async function waitForHttp(url) { for (let attempt = 0; attempt < 80; attempt++) { try { const response = await fetch(url); if (response.ok) return; } catch {} await pause(250); } throw new Error(`BROWSER_SMOKE_SERVER_TIMEOUT: ${url}\n${logs.join("").slice(-4000)}`); }

class Cdp {
  constructor(url) { this.socket = new WebSocket(url); this.sequence = 0; this.pending = new Map(); this.events = []; }
  async open() { await new Promise((resolveOpen, reject) => { this.socket.addEventListener("open", resolveOpen, { once: true }); this.socket.addEventListener("error", reject, { once: true }); }); this.socket.addEventListener("message", event => { const message = JSON.parse(event.data); if (message.id) { const pending = this.pending.get(message.id); if (!pending) return; this.pending.delete(message.id); message.error ? pending.reject(new Error(message.error.message)) : pending.resolve(message.result); } else this.events.push(message); }); }
  call(method, params = {}) { const id = ++this.sequence; this.socket.send(JSON.stringify({ id, method, params })); return new Promise((resolveCall, reject) => this.pending.set(id, { resolve: resolveCall, reject })); }
  close() { this.socket.close(); }
}

let client;
try {
  start(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "4310"], join(root, "apps/site"));
  start(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1", "--port", "4311"], join(root, "apps/workspace"));
  await Promise.all([waitForHttp(siteUrl), waitForHttp(workspaceUrl)]);
  const browser = start(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--remote-debugging-port=0", `--user-data-dir=${join(temporary, "chrome")}`, "about:blank"], root);
  const activePort = join(temporary, "chrome", "DevToolsActivePort"); let port;
  for (let attempt = 0; attempt < 80; attempt++) { try { port = (await readFile(activePort, "utf8")).split("\n")[0]; break; } catch { if (browser.exitCode !== null) throw new Error(`BROWSER_SMOKE_CHROME_EXITED: ${logs.join("").slice(-4000)}`); await pause(100); } }
  if (!port) throw new Error("BROWSER_SMOKE_DEBUG_PORT_TIMEOUT");
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); const page = targets.find(target => target.type === "page"); if (!page) throw new Error("BROWSER_SMOKE_PAGE_TARGET_MISSING");
  client = new Cdp(page.webSocketDebuggerUrl); await client.open();
  await Promise.all([client.call("Page.enable"), client.call("Runtime.enable"), client.call("Network.enable"), client.call("Accessibility.enable")]);
  await client.call("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: downloads, eventsEnabled: true });
  const evaluate = async expression => { const result = await client.call("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); if (result.exceptionDetails) throw new Error(`BROWSER_SMOKE_EVALUATION: ${result.exceptionDetails.text}`); return result.result.value; };
  const navigate = async url => { client.events.length = 0; await client.call("Page.navigate", { url }); for (let attempt = 0; attempt < 80; attempt++) { if (await evaluate("document.readyState === 'complete'")) return; await pause(100); } throw new Error(`BROWSER_SMOKE_NAVIGATION_TIMEOUT: ${url}`); };
  const waitFor = async (expression, label) => { for (let attempt = 0; attempt < 100; attempt++) { if (await evaluate(expression)) return; await pause(100); } throw new Error(`BROWSER_SMOKE_WAIT_TIMEOUT: ${label}`); };
  const assert = (condition, message) => { if (!condition) throw new Error(`BROWSER_SMOKE_ASSERTION: ${message}`); };
  const screenshot = async name => { const capture = await client.call("Page.captureScreenshot", { format: "png", captureBeyondViewport: true }); await writeFile(join(temporary, name), Buffer.from(capture.data, "base64")); };

  await navigate(siteUrl);
  assert(await evaluate("document.body.innerText.includes('Understand CAMT files without uploading them')"), "public homepage hero missing");
  assert(await evaluate("document.querySelector('[data-nextjs-dialog], .vite-error-overlay') === null"), "public framework error overlay present");
  assert((await client.call("Accessibility.getFullAXTree")).nodes.some(node => node.role?.value === "heading" && node.name?.value.includes("Understand CAMT")), "public accessibility tree lacks the primary heading");
  await screenshot("public-home.png");
  await client.call("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await navigate(`${siteUrl}/tools`); assert(await evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), "public tools page overflows mobile viewport");
  await client.call("Emulation.clearDeviceMetricsOverride");

  await navigate(workspaceUrl);
  assert(await evaluate("document.body.innerText.includes('See the statement behind the XML.')"), "workspace landing content missing");
  assert(await evaluate("document.querySelector('.vite-error-overlay') === null"), "workspace Vite error overlay present");
  await evaluate("[...document.querySelectorAll('button')].find(button => button.textContent?.trim() === 'camt.053')?.click()");
  await waitFor("document.body.innerText.includes('SAMPLE-053') && document.body.innerText.includes('STATEMENT-1')", "synthetic camt.053 model");
  assert((await client.call("Accessibility.getFullAXTree")).nodes.some(node => node.role?.value === "tab" && node.name?.value === "Overview"), "workspace accessible tab pattern missing");
  await screenshot("workspace-loaded.png");

  await evaluate("[...document.querySelectorAll('[role=tab]')].find(tab => tab.textContent?.includes('Compare & format'))?.click()");
  await waitFor("document.body.innerText.includes('Compare with another CAMT file')", "developer tools tab");
  const fixture = await readFile(join(root, "fixtures/valid/minimal-camt053-v14.xml")); const encoded = fixture.toString("base64");
  await evaluate(`(() => { const input=document.querySelector('.file-action input[type=file]'); const bytes=Uint8Array.from(atob('${encoded}'), character => character.charCodeAt(0)); const transfer=new DataTransfer(); transfer.items.add(new File([bytes], 'comparison.xml', {type:'application/xml'})); Object.defineProperty(input, 'files', {value:transfer.files, configurable:true}); input.dispatchEvent(new Event('change', {bubbles:true})); })()`);
  await waitFor("document.body.innerText.includes('Differences found')", "comparison result");
  assert(await evaluate("document.body.innerText.includes('Changed') && document.body.innerText.includes('Download JSON report')"), "comparison report controls missing");
  await evaluate("[...document.querySelectorAll('button')].find(button => button.textContent?.includes('Download pretty XML'))?.click()");
  await waitFor("document.body.innerText.includes('securely reopened')", "formatter success notification");

  await evaluate("[...document.querySelectorAll('[role=tab]')].find(tab => tab.textContent?.trim() === 'Exports')?.click()");
  await waitFor("document.body.innerText.includes('MT940 legacy export')", "MT940 export card");
  await evaluate("[...document.querySelectorAll('.export-grid article')].find(article => article.textContent?.includes('MT940 legacy export'))?.querySelector('button')?.click()");
  await waitFor("document.body.innerText.includes('loss report were downloaded')", "MT940 download notification");
  for (let attempt = 0; attempt < 50; attempt++) { const names = await readdir(downloads).catch(() => []); if (names.some(name => name.endsWith(".sta")) && names.some(name => name.endsWith(".report.json")) && names.some(name => name.endsWith(".pretty.xml"))) break; await pause(100); }
  const downloaded = await readdir(downloads).catch(() => []); assert(downloaded.some(name => name.endsWith(".sta")), "MT940 file was not downloaded"); assert(downloaded.some(name => name.endsWith(".report.json")), "loss report was not downloaded"); assert(downloaded.some(name => name.endsWith(".pretty.xml")), "formatted XML was not downloaded");
  const workspaceRequests = client.events.filter(event => event.method === "Network.requestWillBeSent").map(event => event.params.request.url); assert(workspaceRequests.every(url => url.startsWith(workspaceUrl) || url.startsWith("blob:") || url.startsWith("data:")), `workspace made an unexpected request: ${workspaceRequests.find(url => !url.startsWith(workspaceUrl) && !url.startsWith("blob:") && !url.startsWith("data:"))}`);
  const runtimeErrors = client.events.filter(event => event.method === "Runtime.exceptionThrown" || event.method === "Runtime.consoleAPICalled" && event.params.type === "error"); assert(runtimeErrors.length === 0, `browser runtime errors detected: ${JSON.stringify(runtimeErrors).slice(0, 1000)}`);
  await screenshot("workspace-tools.png");
  console.log(JSON.stringify({ ok: true, flows: ["public metadata/render", "mobile overflow", "workspace sample", "accessible tabs", "comparison", "formatter", "MT940 export", "no unexpected workspace network"], downloaded, evidenceDirectory: temporary }, null, 2));
} finally {
  client?.close();
  for (const child of processes.reverse()) if (child.exitCode === null) child.kill("SIGTERM");
  if (process.env.KEEP_BROWSER_SMOKE !== "1") await rm(temporary, { recursive: true, force: true });
}
