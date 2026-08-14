import { readFile, readdir } from "node:fs/promises";
import { extname, join } from "node:path";

const files=[];async function walk(directory){for(const entry of await readdir(directory,{withFileTypes:true})){const path=join(directory,entry.name);if(entry.isDirectory())await walk(path);else if([".ts",".tsx"].includes(extname(path)))files.push(path);}}await walk("apps/site/src");
const source=(await Promise.all(files.map((file)=>readFile(file,"utf8")))).join("\n");
const hrefs=[...source.matchAll(/(?:href=|href:)\s*["'](\/[a-z0-9./-]+)["']/g)].map(match=>match[1]);
const content=await import(new URL("../apps/site/src/lib/content.ts",import.meta.url).href);
const valid=new Set([...content.indexablePaths,"/formats/iso20022-camt","/.well-known/security.txt"]);
const framework=new Set(["/"]);
const failures=[];for(const href of hrefs)if(!valid.has(href)&&!framework.has(href))failures.push(`unregistered internal link ${href}`);
for(const path of content.indexablePaths)if(/[A-Z_?]/.test(path)||path!=="/"&&path.endsWith("/"))failures.push(`noncanonical path ${path}`);
if(new Set(content.indexablePaths).size!==content.indexablePaths.length)failures.push("duplicate sitemap path");
const pages=[...content.publicTools,...content.guides,...content.formatPages,...content.trustPages];
const duplicate=(values,label)=>{const seen=new Set();for(const value of values){const key=value.trim().toLocaleLowerCase();if(seen.has(key))failures.push(`duplicate ${label}: ${value}`);seen.add(key);}};
duplicate(pages.map(({title})=>title),"page title");duplicate(pages.map(({description})=>description),"meta description");
for(const page of pages){if(page.title.length<3||page.title.length>70)failures.push(`${page.slug}: title length ${page.title.length} is outside 3-70 characters`);if(page.description.length<50||page.description.length>170)failures.push(`${page.slug}: description length ${page.description.length} is outside 50-170 characters`);}
for(const tool of content.publicTools){if(tool.steps.length<3)failures.push(`${tool.slug}: fewer than three task steps`);if(tool.limitations.length<2)failures.push(`${tool.slug}: fewer than two explicit limitations`);if(tool.inputs.length===0||tool.outputs.length===0||tool.versions.length===0)failures.push(`${tool.slug}: incomplete input/output/version disclosure`);if(tool.delivery==="cli"&&!tool.limitations.some(item=>item.toLocaleLowerCase().includes("cli")||item.toLocaleLowerCase().includes("command")))failures.push(`${tool.slug}: CLI delivery is not disclosed in limitations`);}
for(const guide of content.guides){if(guide.sections.length<3)failures.push(`${guide.slug}: guide needs at least three substantive sections`);duplicate(guide.sections.map(({heading})=>`${guide.slug}:${heading}`),"guide section heading");}
for(const required of ["apps/site/src/app/manifest.ts","apps/site/src/app/opengraph-image.tsx","apps/site/src/app/error.tsx","apps/site/src/app/global-error.tsx"])if(!files.includes(required))failures.push(`missing Next.js quality file ${required}`);
if(failures.length){console.error([...new Set(failures)].join("\n"));process.exit(1);}console.log(`Public content/link gate passed (${content.indexablePaths.length} canonical URLs)`);
