import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const required=["index.html","discover.html","read.html","library.html","guidelines.html","privacy.html","terms.html","write.html","aurelis-platform.js","aurelis-app.js","aurelis-creator-tools.js","aurelis-publishing-suite.js","aurelis-partner-popup.js","aurelis.js","aurelis.css","aurelis-sw.js","manifest.webmanifest","robots.txt","sitemap.xml","_headers"];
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
if(!worker.includes("aurelis-shell-v27")||!worker.includes("aurelis-creator-tools.js")||!worker.includes("aurelis-publishing-suite.js"))errors.push("Creator Studio is missing from the offline app cache");

const publishing=fs.readFileSync(path.join(root,"aurelis-publishing-suite.js"),"utf8");
for(const token of ["application/epub+zip","EPUB/package.opf","mimetype","pub-export-epub","publisher-kit.zip","ISBN","printInterior"])if(!publishing.includes(token))errors.push("Missing publishing-suite feature: "+token);
for(const id of ["pub-subtitle","pub-isbn","pub-trim-size","pub-dedication","pub-export-epub","pub-export-print","pub-export-metadata","pub-export-package"])if(!writer.includes('id="'+id+'"'))errors.push("Missing publishing control: "+id);
const app=fs.readFileSync(path.join(root,"aurelis-app.js"),"utf8");
for(const token of ["indexedDB.open","saveStory","openOfflineReader","renderOfflineShelf","beforeinstallprompt","aurelis:offline-progress"])if(!app.includes(token))errors.push("Missing app-core feature: "+token);
const reader=fs.readFileSync(path.join(root,"read.html"),"utf8");
if(!reader.includes('id="reader-save-offline"')||!reader.includes("aurelis-app.js"))errors.push("Offline reader controls or app script missing");
const library=fs.readFileSync(path.join(root,"library.html"),"utf8");
if(!library.includes('id="aurelis-offline-shelf-list"')||!library.includes("aurelis-app.js"))errors.push("Offline shelf UI or app script missing");
for(const page of ["index.html","discover.html","write.html","my-id.html","account.html","profile.html"]){
 const source=fs.readFileSync(path.join(root,page),"utf8");
 if(!source.includes("aurelis-app.js"))errors.push(page+" is missing the installable app core");
}
const popup=fs.readFileSync(path.join(root,"aurelis-partner-popup.js"),"utf8");
for(const token of ["aurelis:partner-popup-last-shown:v1","DISPLAY_INTERVAL","aria-modal","https://the-quiet-scribe.pages.dev/","Maybe later"])if(!popup.includes(token))errors.push("Missing partner popup behaviour: "+token);
const home=fs.readFileSync(path.join(root,"index.html"),"utf8");
if(home.includes("wp-quiet-scribe")||home.includes("wp-quiet-promo"))errors.push("Old bottom partner promotion still exists on home page");
const discovery=fs.readFileSync(path.join(root,"aurelis-platform.js"),"utf8");
if(discovery.includes("platform-partner-card")||discovery.includes("partnerCard()"))errors.push("Old inline discovery partner card still exists");
for(const page of ["index.html","discover.html"]){
 const source=fs.readFileSync(path.join(root,page),"utf8");
 if(!source.includes("aurelis-partner-popup.js"))errors.push(page+" is missing the partner popup script");
}

if(errors.length){console.error("AURELIS quality check failed:");errors.forEach(error=>console.error(" - "+error));process.exit(1);}
console.log("AURELIS quality check passed. Platform assets, reader controls, Creator Studio, Publishing Suite, EPUB exports, offline cache and local links inspected.");
