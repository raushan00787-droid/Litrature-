import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const required=["index.html","discover.html","read.html","library.html","guidelines.html","privacy.html","terms.html","write.html","aurelis-platform.js","aurelis-creator-tools.js","aurelis.js","aurelis.css","aurelis-sw.js","manifest.webmanifest","robots.txt","sitemap.xml","_headers"];
const errors=[];
for(const file of required)if(!fs.existsSync(path.join(root,file)))errors.push("Missing required file: "+file);
try{JSON.parse(fs.readFileSync(path.join(root,"manifest.webmanifest"),"utf8"));}catch{errors.push("manifest.webmanifest is not valid JSON");}
const platform=fs.readFileSync(path.join(root,"aurelis-platform.js"),"utf8");
if(!platform.includes("var STATIC_STORIES = ["))errors.push("Offline search fallback catalogue missing");
for(const id of ["discover-load-more","reader-share-story","reader-copy-chapter","reader-download-chapter","reader-print-chapter","reader-width-toggle","reader-spacing-toggle"])if(!platform.includes(id))errors.push("Missing control wiring: "+id);
for(const file of ["index.html","discover.html","read.html","library.html","guidelines.html","privacy.html","terms.html","write.html"]){
 const source=fs.readFileSync(path.join(root,file),"utf8");
 for(const match of source.matchAll(/(?:src|href)=["']([^"'#]+)["']/gi)){
  const raw=match[1];if(/^(?:https?:|mailto:|tel:|data:|javascript:|\/\/)/i.test(raw))continue;
  const clean=raw.split("?")[0].split("#")[0];if(!clean||clean.endsWith("/"))continue;
  const target=path.resolve(root,clean.replace(/^\.\//,""));
  if((target===root||target.startsWith(root+path.sep))&&!fs.existsSync(target))errors.push(file+" links to missing local file: "+clean);
 }
}
const config=fs.readFileSync(path.join(root,"aurelis-platform-config.js"),"utf8");
if(/sb_secret_[A-Za-z0-9]+|-----BEGIN [A-Z ]*PRIVATE KEY-----/i.test(config))errors.push("Server-only credential found in browser config");
const writer=fs.readFileSync(path.join(root,"write.html"),"utf8");
for(const id of ["creator-preview-button","creator-focus-button","creator-checkpoint-button","creator-export-md","creator-export-txt","creator-export-html","creator-import-file","creator-preflight-list"])if(!writer.includes('id="'+id+'"'))errors.push("Missing Creator Studio control: "+id);
const creator=fs.readFileSync(path.join(root,"aurelis-creator-tools.js"),"utf8");
for(const token of ["MutationObserver","replaceText","creator-checkpoints","openPreview","importManuscript"])if(!creator.includes(token))errors.push("Missing Creator Studio feature: "+token);
const style=fs.readFileSync(path.join(root,"aurelis.css"),"utf8");
if(!style.includes(".creator-tool-deck")||!style.includes(".creator-preview"))errors.push("Creator Studio styles missing");
const worker=fs.readFileSync(path.join(root,"aurelis-sw.js"),"utf8");
if(!worker.includes("aurelis-shell-v24")||!worker.includes("aurelis-creator-tools.js"))errors.push("Creator Studio is missing from the offline app cache");
if(errors.length){console.error("AURELIS quality check failed:");errors.forEach(error=>console.error(" - "+error));process.exit(1);}
console.log("AURELIS quality check passed. Platform assets, reader controls, Creator Studio tools, offline cache and local links inspected.");
