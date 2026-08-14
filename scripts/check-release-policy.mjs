import { readFile, readdir } from "node:fs/promises";
import { extname, join } from "node:path";

const failures = [];
const workspaceHtml = await readFile("apps/workspace/index.html", "utf8");
const workspaceHeaders = await readFile("apps/workspace/public/_headers", "utf8");
const siteConfig = await readFile("apps/site/next.config.ts", "utf8");
for (const value of ["noindex,nofollow,noarchive", "default-src 'self'", "object-src 'none'", "form-action 'none'", "connect-src 'self'"]) if (!workspaceHtml.includes(value)) failures.push(`workspace HTML missing ${value}`);
for (const value of ["X-Robots-Tag: noindex, nofollow, noarchive", "Content-Security-Policy:", "Referrer-Policy: no-referrer", "X-Content-Type-Options: nosniff", "Cross-Origin-Resource-Policy: same-origin"]) if (!workspaceHeaders.includes(value)) failures.push(`workspace headers missing ${value}`);
for (const value of ["Content-Security-Policy", "Referrer-Policy", "X-Content-Type-Options", "Permissions-Policy", "Cross-Origin-Resource-Policy"]) if (!siteConfig.includes(value)) failures.push(`public site headers missing ${value}`);

async function walk(directory) { const out=[]; for(const entry of await readdir(directory,{withFileTypes:true})){if(["node_modules","dist",".next"].includes(entry.name))continue;const path=join(directory,entry.name);if(entry.isDirectory())out.push(...await walk(path));else if([".ts",".tsx",".js",".mjs",".html"].includes(extname(path)))out.push(path);}return out; }
for(const file of await walk("apps/workspace")){const source=await readFile(file,"utf8");for(const [pattern,label] of [[/\bfetch\s*\(/,"fetch"],[/XMLHttpRequest/,"XMLHttpRequest"],[/sendBeacon/,"sendBeacon"],[/new\s+WebSocket/,"WebSocket"],[/new\s+EventSource/,"EventSource"]])if(pattern.test(source))failures.push(`${file}: unexpected network primitive ${label}`);}
if(failures.length){console.error(failures.join("\n"));process.exit(1);}console.log("Release security/header and no-network source policy passed");
