/* AURELIS Publishing Suite · EPUB 3, print interior and publisher handoff exports. */
(function(){
"use strict";
var $=function(id){return document.getElementById(id);};
var form=$("writer-form");
if(!form)return;
var fieldIds=["pub-subtitle","pub-series","pub-series-number","pub-edition","pub-publisher","pub-isbn","pub-year","pub-copyright","pub-trim-size","pub-dedication","pub-acknowledgements","pub-author-note"];
function clean(value){return String(value==null?"":value).trim();}
function authorName(){
 var node=$("writer-author-name"),value=node?clean(node.textContent):"AURELIS author";
 return value.split(" · @")[0]||"AURELIS author";
}
function storyData(){
 var cards=Array.prototype.slice.call($("writer-chapters").querySelectorAll(".platform-chapter-card"));
 return {
  title:clean($("writer-title").value),
  summary:clean($("writer-summary").value),
  category:$("writer-category").value,
  language:$("writer-language").value,
  completion:$("writer-completion").value,
  rating:$("writer-rating").value,
  tags:clean($("writer-tags").value).split(",").map(function(tag){return clean(tag);}).filter(Boolean).slice(0,8),
  notes:Array.prototype.slice.call(document.querySelectorAll('input[name="writer-note"]:checked')).map(function(input){return input.value;}),
  chapters:cards.map(function(card,index){
   return {
    title:clean(card.querySelector(".platform-chapter-title").value)||("Chapter "+(index+1)),
    content:card.querySelector(".platform-chapter-content").value||""
   };
  })
 };
}
function metadata(){
 var value={};
 fieldIds.forEach(function(id){var node=$(id);value[id]=node?node.value:"";});
 value.year=clean(value["pub-year"])||String(new Date().getFullYear());
 value.trimSize=value["pub-trim-size"]||"5.5x8.5";
 return value;
}
function profileScope(){
 try{
  var profile=JSON.parse(localStorage.getItem("quietScribeGoogleProfile")||"null");
  return profile&&(profile.authUserId||profile.sub)||"device";
 }catch(error){return "device";}
}
function storageKey(){
 var id=clean($("writer-story-id").value)||new URLSearchParams(location.search).get("local")||new URLSearchParams(location.search).get("id")||"new";
 id=String(id).replace(/[^a-zA-Z0-9_-]/g,"").slice(0,90)||"new";
 return "aurelis:publication-kit:v1:"+profileScope()+":"+id;
}
function status(message,state){
 var node=$("pub-kit-status");
 if(node){node.textContent=message;node.dataset.state=state||"info";}
}
function saveMetadata(){
 try{localStorage.setItem(storageKey(),JSON.stringify(metadata()));}
 catch(error){status("Book-production details could not be saved in this browser. Export a publisher kit to keep a copy.","warning");}
}
function restoreMetadata(){
 try{
  var saved=JSON.parse(localStorage.getItem(storageKey())||"null");
  if(!saved)return;
  fieldIds.forEach(function(id){var node=$(id);if(node&&typeof saved[id]==="string")node.value=saved[id];});
 }catch(error){console.warn("AURELIS production metadata could not be restored.",error);}
}
function wordCount(text){return (String(text||"").trim().match(/\S+/g)||[]).length;}
function totalWords(data){return data.chapters.reduce(function(total,chapter){return total+wordCount(chapter.content);},0);}
function estimatedPages(data,meta){
 var words=totalWords(data),rates={"A5":270,"5x8":300,"5.5x8.5":330,"6x9":360};
 return Math.max(1,Math.ceil(words/(rates[meta.trimSize]||330))+Math.max(4,data.chapters.length));
}
function validIsbn(value){
 var isbn=String(value||"").replace(/[-\s]/g,"").toUpperCase();
 if(/^\d{9}[\dX]$/.test(isbn)){
  var sum=0;
  for(var i=0;i<10;i++){var digit=isbn.charAt(i)==="X"?10:Number(isbn.charAt(i));sum+=(10-i)*digit;}
  return sum%11===0;
 }
 if(/^\d{13}$/.test(isbn)){
  var total=0;
  for(var j=0;j<12;j++)total+=Number(isbn.charAt(j))*(j%2?3:1);
  return (10-total%10)%10===Number(isbn.charAt(12));
 }
 return false;
}
function preflight(){
 var data=storyData(),meta=metadata(),list=$("pub-preflight-list"),state=$("pub-preflight-status");
 if(!list||!state)return;
 var isbn=clean(meta["pub-isbn"]),titles=data.chapters.map(function(ch){return ch.title.toLocaleLowerCase();});
 var duplicate=titles.some(function(title,index){return titles.indexOf(title)!==index;});
 var cover=$("writer-cover-preview")&&$("writer-cover-preview").querySelector("img");
 var checks=[
  [data.title.length>=3,"Book title is present."],
  [data.chapters.length>0&&data.chapters.every(function(ch){return !!clean(ch.content);}),"Every chapter contains text."],
  [!duplicate,"Chapter titles are unique."],
  [!isbn||validIsbn(isbn),"ISBN format and check digit are valid."],
  [!!clean(meta["pub-subtitle"]),"Subtitle added (optional but useful)."],
  [!!clean(meta["pub-publisher"]),"Publisher or imprint named (optional)."],
  [!!cover,"Cover attached (recommended)."]
 ];
 list.replaceChildren();
 checks.forEach(function(check){
  var item=document.createElement("li");
  item.className=check[0]?"is-ready":"is-pending";
  item.textContent=(check[0]?"✓ ":"○ ")+check[1];
  list.appendChild(item);
 });
 var blockers=checks.slice(0,4).filter(function(check){return !check[0];}).length;
 state.textContent=blockers?"Resolve "+blockers+" production issue"+(blockers===1?"":"s")+" before exporting the final package.":"Production checks look good. Optional metadata can still be added before export.";
 state.dataset.state=blockers?"warning":"success";
 var pages=estimatedPages(data,meta);
 var output=$("pub-page-estimate");
 if(output)output.textContent=pages+" estimated interior pages · "+totalWords(data).toLocaleString()+" words";
}
function escapeXml(value){
 return String(value==null?"":value).replace(/[&<>"']/g,function(ch){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[ch];
 });
}
function escapeHtml(value){
 return String(value==null?"":value).replace(/[&<>"']/g,function(ch){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch];
 });
}
function paragraphs(text,xmlMode){
 return String(text||"").replace(/\r\n?/g,"\n").split(/\n{2,}/).filter(function(part){return clean(part);}).map(function(part){
  var safe=xmlMode?escapeXml(part):escapeHtml(part);
  safe=safe.replace(/\n/g,xmlMode?"<br/>":"<br>");
  return "<p>"+safe+"</p>";
 }).join("\n");
}
function slug(value){
 return String(value||"aurelis-book").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,64)||"aurelis-book";
}
function languageCode(value){
 var codes={"English":"en","Hindi":"hi","Hinglish":"hi-Latn","Urdu":"ur","Bengali":"bn","Japanese":"ja","French":"fr","Spanish":"es"};
 return codes[value]||"en";
}
function trimDimensions(value){
 var map={"A5":"A5","5x8":"5in 8in","5.5x8.5":"5.5in 8.5in","6x9":"6in 9in"};
 return map[value]||map["5.5x8.5"];
}
function bookMetadata(data,meta){
 return {
  format:"AURELIS-PUBLISHER-KIT",version:1,exportedAt:new Date().toISOString(),
  title:data.title,subtitle:clean(meta["pub-subtitle"]),author:authorName(),
  series:clean(meta["pub-series"]),seriesNumber:clean(meta["pub-series-number"]),
  edition:clean(meta["pub-edition"]),publisher:clean(meta["pub-publisher"]),
  isbn:clean(meta["pub-isbn"]),publicationYear:meta.year,
  copyright:clean(meta["pub-copyright"]),language:data.language,languageCode:languageCode(data.language),
  genre:data.category,tags:data.tags,contentRating:data.rating,contentNotes:data.notes,
  trimSize:meta.trimSize,estimatedInteriorPages:estimatedPages(data,meta),
  wordCount:totalWords(data),chapterCount:data.chapters.length,
  dedication:clean(meta["pub-dedication"]),
  acknowledgements:clean(meta["pub-acknowledgements"]),
  authorNote:clean(meta["pub-author-note"])
 };
}
function frontMatterHtml(data,meta){
 var out='<section class="title-page"><div class="title-lockup"><h1>'+escapeHtml(data.title||"Untitled")+'</h1>';
 if(clean(meta["pub-subtitle"]))out+='<p class="subtitle">'+escapeHtml(meta["pub-subtitle"])+'</p>';
 out+='<p class="byline">'+escapeHtml(authorName())+'</p></div></section>';
 var year=meta.year,rights=clean(meta["pub-copyright"])||("Copyright © "+year+" "+authorName()+". All rights reserved.");
 out+='<section class="copyright-page"><p>'+escapeHtml(rights)+'</p>';
 if(clean(meta["pub-publisher"]))out+='<p>Published by '+escapeHtml(meta["pub-publisher"])+'</p>';
 if(clean(meta["pub-edition"]))out+='<p>'+escapeHtml(meta["pub-edition"])+' edition</p>';
 if(clean(meta["pub-isbn"]))out+='<p>ISBN: '+escapeHtml(meta["pub-isbn"])+'</p>';
 out+='<p>First AURELIS export · '+escapeHtml(year)+'</p></section>';
 if(clean(meta["pub-dedication"]))out+='<section class="dedication-page"><div>'+paragraphs(meta["pub-dedication"],false)+'</div></section>';
 if(clean(meta["pub-acknowledgements"]))out+='<section class="frontmatter-page"><h2>Acknowledgements</h2>'+paragraphs(meta["pub-acknowledgements"],false)+'</section>';
 if(clean(meta["pub-author-note"]))out+='<section class="frontmatter-page"><h2>Author’s Note</h2>'+paragraphs(meta["pub-author-note"],false)+'</section>';
 out+='<section class="contents-page"><h2>Contents</h2><ol>';
 data.chapters.forEach(function(chapter,index){out+='<li><a href="#chapter-'+(index+1)+'">'+escapeHtml(chapter.title||("Chapter "+(index+1)))+'</a></li>';});
 out+='</ol></section>';
 return out;
}
function printInterior(data,meta){
 var dimensions=trimDimensions(meta.trimSize);
 var body=frontMatterHtml(data,meta);
 data.chapters.forEach(function(chapter,index){
  body+='<section class="chapter-page" id="chapter-'+(index+1)+'"><h2>'+escapeHtml(chapter.title||("Chapter "+(index+1)))+'</h2>'+paragraphs(chapter.content,false)+'</section>';
 });
 var css="*{box-sizing:border-box}html{background:#eceae5}body{margin:0 auto;max-width:720px;background:#fff;color:#202b36;font:11.5pt/1.75 Georgia,'Times New Roman',serif}main{padding:0.8in 0.75in}.title-page{min-height:8in;display:grid;place-items:center;text-align:center;page-break-after:always}.title-lockup{max-width:90%}.title-page h1{font-size:30pt;line-height:1.15;margin:0 0 16pt}.subtitle{font-style:italic;font-size:15pt}.byline{margin-top:34pt;font:10pt Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase}.copyright-page,.dedication-page,.frontmatter-page,.contents-page{min-height:6.2in;page-break-after:always}.copyright-page{display:flex;flex-direction:column;justify-content:flex-end;font:8.5pt/1.6 Arial,sans-serif;color:#4a5662}.dedication-page{display:grid;place-items:center;text-align:center;font-style:italic}.frontmatter-page h2,.contents-page h2{font-size:19pt;font-weight:normal}.contents-page ol{padding-left:22px}.contents-page li{margin:8pt 0}.contents-page a{color:inherit;text-decoration:none}.chapter-page{page-break-before:always;break-before:page}.chapter-page h2{text-align:center;font-size:18pt;font-weight:normal;margin:0 0 34pt;page-break-after:avoid}.chapter-page p{text-indent:1.15em;margin:0 0 9pt;orphans:3;widows:3}.chapter-page p:first-of-type{text-indent:0} @page{size:"+dimensions+";margin:0.72in 0.7in 0.72in} @media print{html{background:#fff}body{max-width:none;margin:0}main{padding:0}.title-page,.copyright-page,.dedication-page,.frontmatter-page,.contents-page,.chapter-page{break-after:page}.chapter-page{break-before:page}.chapter-page p{orphans:3;widows:3}} @media screen{body{margin:24px auto;box-shadow:0 8px 50px rgba(0,0,0,.12)}main{padding:clamp(28px,7vw,80px)}}";
 return '<!doctype html><html lang="'+escapeHtml(languageCode(data.language))+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escapeHtml(data.title)+' · Print Interior</title><style>'+css+'</style></head><body><main>'+body+'</main></body></html>';
}
function manuscriptMarkdown(data,meta){
 var lines=["# "+(data.title||"Untitled")];
 if(clean(meta["pub-subtitle"]))lines.push("## "+clean(meta["pub-subtitle"]));
 lines.push("","By "+authorName(),"","> "+data.summary,"","- Genre: "+data.category,"- Language: "+data.language,"- Edition: "+(clean(meta["pub-edition"])||"Unspecified"),"- Publisher: "+(clean(meta["pub-publisher"])||"Unspecified"),"- ISBN: "+(clean(meta["pub-isbn"])||"Not assigned"),"");
 if(clean(meta["pub-dedication"]))lines.push("## Dedication","",clean(meta["pub-dedication"]),"");
 if(clean(meta["pub-acknowledgements"]))lines.push("## Acknowledgements","",clean(meta["pub-acknowledgements"]),"");
 if(clean(meta["pub-author-note"]))lines.push("## Author’s Note","",clean(meta["pub-author-note"]),"");
 data.chapters.forEach(function(chapter,index){lines.push("## "+(chapter.title||("Chapter "+(index+1))),"",chapter.content||"","");});
 return lines.join("\n");
}
function download(name,blob){
 var objectUrl=URL.createObjectURL(blob),anchor=document.createElement("a");
 anchor.href=objectUrl;anchor.download=name;document.body.appendChild(anchor);anchor.click();anchor.remove();
 window.setTimeout(function(){URL.revokeObjectURL(objectUrl);},1800);
}
function bytes(value){return value instanceof Uint8Array?value:new TextEncoder().encode(String(value==null?"":value));}
function concatBytes(parts){
 var size=parts.reduce(function(total,part){return total+part.length;},0),out=new Uint8Array(size),offset=0;
 parts.forEach(function(part){out.set(part,offset);offset+=part.length;});
 return out;
}
var crcTable=(function(){
 var table=new Uint32Array(256);
 for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);table[n]=c>>>0;}
 return table;
})();
function crc32(data){
 var crc=0xffffffff;
 for(var i=0;i<data.length;i++)crc=crcTable[(crc^data[i])&255]^(crc>>>8);
 return (crc^0xffffffff)>>>0;
}
function zipStore(entries){
 var encoder=new TextEncoder(),localParts=[],centralParts=[],offset=0,now=new Date();
 var dosTime=(now.getHours()<<11)|(now.getMinutes()<<5)|Math.floor(now.getSeconds()/2);
 var dosDate=((Math.max(1980,now.getFullYear())-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate();
 entries.forEach(function(entry){
  var name=encoder.encode(entry.name),data=bytes(entry.data),crc=crc32(data);
  var local=new Uint8Array(30+name.length),lv=new DataView(local.buffer);
  lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(6,0x0800,true);
  lv.setUint16(8,0,true);lv.setUint16(10,dosTime,true);lv.setUint16(12,dosDate,true);
  lv.setUint32(14,crc,true);lv.setUint32(18,data.length,true);lv.setUint32(22,data.length,true);
  lv.setUint16(26,name.length,true);lv.setUint16(28,0,true);local.set(name,30);
  localParts.push(local,data);
  var central=new Uint8Array(46+name.length),cv=new DataView(central.buffer);
  cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);
  cv.setUint16(8,0x0800,true);cv.setUint16(10,0,true);cv.setUint16(12,dosTime,true);cv.setUint16(14,dosDate,true);
  cv.setUint32(16,crc,true);cv.setUint32(20,data.length,true);cv.setUint32(24,data.length,true);
  cv.setUint16(28,name.length,true);cv.setUint16(30,0,true);cv.setUint16(32,0,true);
  cv.setUint16(34,0,true);cv.setUint16(36,0,true);cv.setUint32(38,0,true);cv.setUint32(42,offset,true);
  central.set(name,46);centralParts.push(central);
  offset+=local.length+data.length;
 });
 var centralSize=centralParts.reduce(function(total,part){return total+part.length;},0);
 var end=new Uint8Array(22),ev=new DataView(end.buffer);
 ev.setUint32(0,0x06054b50,true);ev.setUint16(4,0,true);ev.setUint16(6,0,true);
 ev.setUint16(8,entries.length,true);ev.setUint16(10,entries.length,true);
 ev.setUint32(12,centralSize,true);ev.setUint32(16,offset,true);ev.setUint16(20,0,true);
 return concatBytes(localParts.concat(centralParts).concat([end]));
}
async function coverAsset(){
 var image=$("writer-cover-preview")&&$("writer-cover-preview").querySelector("img");
 if(!image||!image.src)return null;
 try{
  if(image.src.indexOf("data:")===0){
   var match=image.src.match(/^data:([^;,]+)?(;base64)?,([\s\S]*)$/);
   if(!match)return null;
   var mime=match[1]||"image/jpeg",raw=match[3],buffer;
   if(match[2]){var binary=atob(raw);buffer=new Uint8Array(binary.length);for(var i=0;i<binary.length;i++)buffer[i]=binary.charCodeAt(i);}
   else buffer=new TextEncoder().encode(decodeURIComponent(raw));
   return {bytes:buffer,mime:mime};
  }
  var response=await fetch(image.src,{mode:"cors"});
  if(!response.ok)throw new Error("Cover image unavailable");
  return {bytes:new Uint8Array(await response.arrayBuffer()),mime:response.headers.get("content-type")||"image/jpeg"};
 }catch(error){console.warn("EPUB cover could not be embedded:",error);return null;}
}
function epubXhtml(data,meta,chapter,index){
 var title=chapter?chapter.title:(data.title||"Title page");
 var content="";
 if(chapter)content="<h1>"+escapeXml(title)+"</h1>"+paragraphs(chapter.content,true);
 else{
  content="<h1>"+escapeXml(data.title||"Untitled")+"</h1>";
  if(clean(meta["pub-subtitle"]))content+="<p class=\"subtitle\">"+escapeXml(meta["pub-subtitle"])+"</p>";
  content+="<p class=\"byline\">"+escapeXml(authorName())+"</p>";
  content+="<p>"+escapeXml(data.summary)+"</p>";
  if(clean(meta["pub-dedication"]))content+="<section><h2>Dedication</h2>"+paragraphs(meta["pub-dedication"],true)+"</section>";
  if(clean(meta["pub-acknowledgements"]))content+="<section><h2>Acknowledgements</h2>"+paragraphs(meta["pub-acknowledgements"],true)+"</section>";
  if(clean(meta["pub-author-note"]))content+="<section><h2>Author’s Note</h2>"+paragraphs(meta["pub-author-note"],true)+"</section>";
  content+="<p class=\"copyright\">"+escapeXml(clean(meta["pub-copyright"])||("Copyright © "+meta.year+" "+authorName()))+"</p>";
 }
 return '<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml" xml:lang="'+escapeXml(languageCode(data.language))+'"><head><title>'+escapeXml(title)+'</title><link rel="stylesheet" type="text/css" href="styles.css"/></head><body><section>'+content+'</section></body></html>';
}
async function createEpub(data,meta){
 var cover=await coverAsset(),files=[
  {name:"mimetype",data:"application/epub+zip"},
  {name:"META-INF/container.xml",data:'<?xml version="1.0" encoding="UTF-8"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="EPUB/package.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'},
  {name:"EPUB/styles.css",data:"body{font-family:serif;line-height:1.65;margin:5%}h1{text-align:center;margin:1.8em 0 1.4em;font-weight:normal}p{text-indent:1em;margin:.35em 0}.subtitle,.byline,.copyright{text-align:center;text-indent:0;font-style:italic}.copyright{margin-top:4em;font-size:.85em}"},
  {name:"EPUB/title.xhtml",data:epubXhtml(data,meta,null,0)}
 ];
 var manifest=['<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>','<item id="css" href="styles.css" media-type="text/css"/>','<item id="title" href="title.xhtml" media-type="application/xhtml+xml"/>'];
 var spine=['<itemref idref="title"/>'],navLinks=[],coverReference="";
 if(cover){
  var extension=/png/i.test(cover.mime)?"png":/webp/i.test(cover.mime)?"webp":"jpg";
  var media=extension==="png"?"image/png":extension==="webp"?"image/webp":"image/jpeg";
  files.push({name:"EPUB/cover."+extension,data:cover.bytes});
  manifest.push('<item id="cover-image" href="cover.'+extension+'" media-type="'+media+'" properties="cover-image"/>');
  coverReference='<item id="cover-page" href="cover.xhtml" media-type="application/xhtml+xml"/>';
  manifest.push(coverReference);spine.unshift('<itemref idref="cover-page" linear="no"/>');
  files.push({name:"EPUB/cover.xhtml",data:'<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>Cover</title></head><body><img src="cover.'+extension+'" alt="'+escapeXml(data.title)+' cover" style="max-width:100%;height:auto"/></body></html>'});
 }
 data.chapters.forEach(function(chapter,index){
  var id="chapter-"+(index+1),href=id+".xhtml";
  files.push({name:"EPUB/"+href,data:epubXhtml(data,meta,chapter,index)});
  manifest.push('<item id="'+id+'" href="'+href+'" media-type="application/xhtml+xml"/>');
  spine.push('<itemref idref="'+id+'"/>');
  navLinks.push('<li><a href="'+href+'">'+escapeXml(chapter.title||("Chapter "+(index+1)))+'</a></li>');
 });
 files.push({name:"EPUB/nav.xhtml",data:'<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="'+escapeXml(languageCode(data.language))+'"><head><title>Contents</title></head><body><nav epub:type="toc" id="toc"><h1>Contents</h1><ol>'+navLinks.join("")+'</ol></nav></body></html>'});
 var isbn=clean(meta["pub-isbn"]),identifier=validIsbn(isbn)?"urn:isbn:"+isbn.replace(/[-\s]/g,""):"urn:uuid:"+(window.crypto&&crypto.randomUUID?crypto.randomUUID():"aurelis-"+Date.now().toString(36));
 var metadataXml='<metadata xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/"><dc:identifier id="pub-id">'+escapeXml(identifier)+'</dc:identifier><dc:title>'+escapeXml(data.title||"Untitled")+'</dc:title><dc:creator>'+escapeXml(authorName())+'</dc:creator><dc:language>'+escapeXml(languageCode(data.language))+'</dc:language><dc:description>'+escapeXml(data.summary)+'</dc:description><dc:type>Text</dc:type><dc:date>'+escapeXml(meta.year)+"</dc:date>";
 if(clean(meta["pub-publisher"]))metadataXml+='<dc:publisher>'+escapeXml(meta["pub-publisher"])+'</dc:publisher>';
 if(clean(meta["pub-subtitle"]))metadataXml+='<meta property="subtitle">'+escapeXml(meta["pub-subtitle"])+'</meta>';
 if(clean(meta["pub-series"]))metadataXml+='<meta property="belongs-to-collection" id="series">'+escapeXml(meta["pub-series"])+'</meta>';
 if(clean(meta["pub-edition"]))metadataXml+='<meta property="edition">'+escapeXml(meta["pub-edition"])+'</meta>';
 if(cover)metadataXml+='<meta name="cover" content="cover-image"/>';
 metadataXml+='<meta property="dcterms:modified">'+new Date().toISOString().replace(/\.\d{3}Z$/,"Z")+'</meta></metadata>';
 var opf='<?xml version="1.0" encoding="utf-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="pub-id" xml:lang="'+escapeXml(languageCode(data.language))+'">'+metadataXml+'<manifest>'+manifest.join("")+'</manifest><spine>'+spine.join("")+'</spine></package>';
 files.push({name:"EPUB/package.opf",data:opf});
 return zipStore(files);
}
async function exportEpub(){
 var data=storyData(),meta=metadata();
 if(!data.title||!data.chapters.length){status("Add a title and at least one chapter before creating an EPUB.","warning");return;}
 status("Building your EPUB 3 book…");
 try{
  var bytes=await createEpub(data,meta);
  download(slug(data.title)+".epub",new Blob([bytes],{type:"application/epub+zip"}));
  status("EPUB 3 export prepared. Open it in an ebook reader and review the result before distribution.","success");
 }catch(error){console.error(error);status("EPUB export failed: "+(error.message||"unknown error"),"error");}
}
function exportPrint(){
 var data=storyData(),meta=metadata();
 if(!data.title||!data.chapters.length){status("Add a title and at least one chapter before exporting the interior.","warning");return;}
 download(slug(data.title)+"-print-interior.html",new Blob([printInterior(data,meta)],{type:"text/html;charset=utf-8"}));
 status("Print interior downloaded. Open the HTML file in a browser and use Print → Save as PDF after checking page breaks.","success");
}
function exportMetadata(){
 var data=storyData(),meta=metadata(),payload=bookMetadata(data,meta);
 download(slug(data.title)+"-publishing-metadata.json",new Blob([JSON.stringify(payload,null,2)],{type:"application/json;charset=utf-8"}));
 status("Publishing metadata exported as JSON.","success");
}
async function exportPackage(){
 var data=storyData(),meta=metadata();
 if(!data.title||!data.chapters.length){status("Add a title and at least one chapter before creating the publisher kit.","warning");return;}
 status("Assembling EPUB, print interior and metadata…");
 try{
  var epub=await createEpub(data,meta),payload=bookMetadata(data,meta),entries=[
   {name:"ebook/"+slug(data.title)+".epub",data:epub},
   {name:"print/"+slug(data.title)+"-print-interior.html",data:printInterior(data,meta)},
   {name:"metadata/publishing-metadata.json",data:JSON.stringify(payload,null,2)},
   {name:"manuscript/"+slug(data.title)+".md",data:manuscriptMarkdown(data,meta)},
   {name:"README.txt",data:"AURELIS Publisher Handoff Kit\n\n1. EPUB 3 ebook: review in at least one EPUB reader before distribution.\n2. Print interior HTML: open in a browser, choose Print, and save as PDF after checking page breaks.\n3. Metadata JSON: book details for your publishing workflow.\n4. Markdown manuscript: editable text backup.\n\nISBN is optional. Do not use an ISBN unless it has been assigned to this edition by its publisher or issuing agency.\n"}
  ];
  download(slug(data.title)+"-publisher-kit.zip",new Blob([zipStore(entries)],{type:"application/zip"}));
  status("Publisher handoff kit downloaded: EPUB, print interior, metadata and editable manuscript.","success");
 }catch(error){console.error(error);status("Publisher kit could not be created: "+(error.message||"unknown error"),"error");}
}
document.addEventListener("aurelis:writer-saved",saveMetadata);
fieldIds.forEach(function(id){var field=$(id);if(field){field.addEventListener("input",function(){saveMetadata();preflight();});field.addEventListener("change",function(){saveMetadata();preflight();});}});
form.addEventListener("input",preflight);
form.addEventListener("change",preflight);
var buttonMap={"pub-export-epub":exportEpub,"pub-export-print":exportPrint,"pub-export-metadata":exportMetadata,"pub-export-package":exportPackage};
Object.keys(buttonMap).forEach(function(id){var button=$(id);if(button)button.addEventListener("click",buttonMap[id]);});
restoreMetadata();
preflight();
window.addEventListener("beforeunload",saveMetadata);
})();