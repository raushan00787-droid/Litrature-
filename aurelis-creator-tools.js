/* AURELIS Creator Studio: browser-side editorial tools for both local and cloud manuscripts. */
(function(){
"use strict";
var $=function(id){return document.getElementById(id);};
var form=$("writer-form"),host=$("writer-chapters"),preview=$("creator-preview");
if(!form||!host)return;
var goalInput=$("creator-word-goal"),historySelect=$("creator-history-select");
function cards(){return Array.prototype.slice.call(host.querySelectorAll(".platform-chapter-card"));}
function countWords(value){return (String(value||"").trim().match(/\S+/g)||[]).length;}
function readStory(){
 var chapterCards=cards();
 return {
  title:$("writer-title").value.trim(),
  summary:$("writer-summary").value.trim(),
  category:$("writer-category").value,
  tags:$("writer-tags").value.split(",").map(function(t){return t.trim();}).filter(Boolean),
  language:$("writer-language").value,
  completion:$("writer-completion").value,
  rating:$("writer-rating").value,
  notes:Array.prototype.slice.call(document.querySelectorAll('input[name="writer-note"]:checked')).map(function(n){return n.value;}),
  confirmed:$("writer-original-confirm").checked,
  chapters:chapterCards.map(function(card,index){
   return {title:card.querySelector(".platform-chapter-title").value.trim()||("Chapter "+(index+1)),content:card.querySelector(".platform-chapter-content").value};
  })
 };
}
function profileScope(){
 try{
  var p=JSON.parse(localStorage.getItem("quietScribeGoogleProfile")||"null");
  return p&&(p.authUserId||p.sub)||"device";
 }catch(e){return "device";}
}
function historyKey(){
 return "aurelis:creator-checkpoints:v1:"+profileScope()+":"+(($("writer-story-id").value||"new").replace(/[^a-zA-Z0-9_-]/g,"").slice(0,80)||"new");
}
function goalKey(){return "aurelis:creator-goal:v1:"+profileScope();}
function fireFormInput(){
 try{form.dispatchEvent(new Event("input",{bubbles:true}));}catch(e){}
}
function updateMetrics(){
 var data=readStory(),total=data.chapters.reduce(function(sum,ch){return sum+countWords(ch.content);},0);
 var chars=data.chapters.reduce(function(sum,ch){return sum+ch.content.length;},0);
 var target=Math.max(100,Math.min(100000,Number(goalInput&&goalInput.value)||1500));
 var progress=Math.min(100,Math.round(total/target*100));
 if($("creator-total-words"))$("creator-total-words").textContent=total.toLocaleString();
 if($("creator-total-chapters"))$("creator-total-chapters").textContent=data.chapters.length.toLocaleString();
 if($("creator-reading-time"))$("creator-reading-time").textContent=Math.max(1,Math.ceil(total/220))+" min";
 if($("creator-character-count"))$("creator-character-count").textContent=chars.toLocaleString();
 var bar=$("creator-goal-progress");
 if(bar){bar.max=target;bar.value=Math.min(target,total);bar.setAttribute("aria-valuenow",String(Math.min(target,total)));bar.setAttribute("aria-valuemax",String(target));}
 if($("creator-goal-label"))$("creator-goal-label").textContent=total.toLocaleString()+" / "+target.toLocaleString()+" words · "+progress+"%";
 updatePreflight(data);
}
function updatePreflight(data){
 var list=$("creator-preflight-list"),state=$("creator-preflight-status");
 if(!list||!state)return;
 data=data||readStory();
 var titleOk=data.title.length>=3;
 var summaryOk=data.summary.length>=20;
 var chaptersOk=data.chapters.length>0&&data.chapters[0].title.length>0&&data.chapters[0].content.trim().length>=30;
 var chapterTitlesOk=data.chapters.every(function(ch){return !!ch.title.trim();});
 var chapterTextOk=data.chapters.every(function(ch){return !!ch.content.trim();});
 var tagsOk=data.tags.length<=8&&data.tags.every(function(tag){return tag.length<=24;});
 var creditOk=data.confirmed;
 var checks=[
  [titleOk,"Story title has at least 3 characters."],
  [summaryOk,"Description has at least 20 characters."],
  [chaptersOk,"First chapter has a title and at least 30 characters."],
  [chapterTitlesOk,"Every chapter has a title."],
  [chapterTextOk,"No chapter is empty."],
  [tagsOk,"Tags are within the 8-tag limit."],
  [creditOk,"Original-work confirmation is checked."]
 ];
 list.replaceChildren();
 checks.forEach(function(check){
  var item=document.createElement("li");
  item.className=check[0]?"is-ready":"is-pending";
  item.textContent=(check[0]?"✓ ":"○ ")+check[1];
  list.appendChild(item);
 });
 var ready=checks.every(function(item){return item[0];});
 var backend=!!(window.AURELIS_PLATFORM&&window.AURELIS_PLATFORM.configured);
 var cover=$("writer-cover-preview")&&$("writer-cover-preview").querySelector("img");
 if(ready&&backend){
  state.textContent="Manuscript checks passed. Save or publish from the controls below.";
  state.dataset.state="success";
 }else if(ready&&!backend){
  state.textContent="Manuscript checks passed. Cloud publishing is locked until the Supabase backend is configured. You can still save locally and export.";
  state.dataset.state="warning";
 }else{
  state.textContent="Complete the remaining checks before publishing.";
  state.dataset.state="warning";
 }
 if($("creator-cover-hint"))$("creator-cover-hint").textContent=cover?"Cover attached.":"A cover is optional, but recommended for a finished book.";
}
function escapeHtml(value){
 return String(value==null?"":value).replace(/[&<>"']/g,function(ch){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch];
 });
}
function addParagraphs(parent,text){
 String(text||"").split(/\n{2,}/).forEach(function(part){
  if(!part.trim())return;
  var p=document.createElement("p");p.textContent=part.trim();parent.appendChild(p);
 });
}
function openPreview(){
 var data=readStory(),content=$("creator-preview-content");
 if(!content||!preview)return;
 content.replaceChildren();
 var cover=$("writer-cover-preview")&&$("writer-cover-preview").querySelector("img");
 if(cover){
  var image=document.createElement("img");image.className="creator-preview-cover";image.src=cover.src;image.alt="Story cover";content.appendChild(image);
 }
 var kicker=document.createElement("p");kicker.className="creator-preview-kicker";kicker.textContent=(data.category||"Fiction")+" · "+data.language+" · "+data.completion;content.appendChild(kicker);
 var title=document.createElement("h1");title.textContent=data.title||"Untitled story";content.appendChild(title);
 var byline=document.createElement("p");byline.className="creator-preview-byline";byline.textContent="By "+(($("writer-author-name").textContent||"AURELIS author").trim());content.appendChild(byline);
 var summary=document.createElement("p");summary.className="creator-preview-summary";summary.textContent=data.summary||"Your story description will appear here.";content.appendChild(summary);
 if(data.tags.length){var tags=document.createElement("p");tags.className="creator-preview-tags";tags.textContent=data.tags.map(function(t){return "#"+t;}).join("  ");content.appendChild(tags);}
 data.chapters.forEach(function(ch,index){
  var section=document.createElement("section");section.className="creator-preview-chapter";
  var heading=document.createElement("h2");heading.textContent=ch.title||("Chapter "+(index+1));section.appendChild(heading);
  addParagraphs(section,ch.content||"This chapter is still empty.");
  content.appendChild(section);
 });
 preview.hidden=false;preview.setAttribute("aria-hidden","false");document.body.classList.add("creator-preview-open");
 var close=$("creator-preview-close");if(close)close.focus();
}
function closePreview(){
 if(!preview)return;
 preview.hidden=true;preview.setAttribute("aria-hidden","true");document.body.classList.remove("creator-preview-open");
 var button=$("creator-preview-button");if(button)button.focus();
}
function downloadFile(name,content,type){
 var blob=new Blob([content],{type:type}),url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 window.setTimeout(function(){URL.revokeObjectURL(url);},1200);
}
function fileBase(title){
 return String(title||"aurelis-manuscript").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,70)||"aurelis-manuscript";
}
function toMarkdown(data){
 var lines=["# "+(data.title||"Untitled story"),"","> "+data.summary,"","- Author: "+(($("writer-author-name").textContent||"AURELIS author").trim()),"- Genre: "+data.category,"- Language: "+data.language,"- Status: "+data.completion,"- Rating: "+data.rating];
 if(data.tags.length)lines.push("- Tags: "+data.tags.join(", "));
 if(data.notes.length)lines.push("- Content notes: "+data.notes.join(", "));
 lines.push("");
 data.chapters.forEach(function(ch,index){lines.push("## "+(ch.title||("Chapter "+(index+1))),"",ch.content||"", "");});
 return lines.join("\n");
}
function toText(data){
 var lines=[data.title||"Untitled story","=".repeat(Math.max(8,(data.title||"Untitled story").length)),data.summary,"","By "+(($("writer-author-name").textContent||"AURELIS author").trim()),data.category+" · "+data.language,""];
 data.chapters.forEach(function(ch,index){lines.push(ch.title||("Chapter "+(index+1)),"-".repeat(Math.max(8,(ch.title||"Chapter "+(index+1)).length)),"",ch.content||"","");});
 return lines.join("\n");
}
function toHtml(data){
 var content=data.chapters.map(function(ch,index){
  var paragraphs=String(ch.content||"").split(/\n{2,}/).filter(function(p){return p.trim();}).map(function(p){return "<p>"+escapeHtml(p).replace(/\n/g,"<br>")+"</p>";}).join("\n");
  return "<section><h2>"+escapeHtml(ch.title||("Chapter "+(index+1)))+"</h2>"+paragraphs+"</section>";
 }).join("\n");
 var cover=$("writer-cover-preview")&&$("writer-cover-preview").querySelector("img");
 return "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>"+escapeHtml(data.title)+"</title><style>body{max-width:760px;margin:48px auto;padding:0 22px;color:#253448;font:18px/1.9 Georgia,serif}h1,h2{line-height:1.25}h1{font-size:2.5rem}h2{margin-top:3em}p{white-space:normal}.meta{color:#657486;font:13px/1.7 Arial,sans-serif;letter-spacing:.05em;text-transform:uppercase}.cover{display:block;max-width:240px;max-height:320px;object-fit:cover;margin:0 0 28px}</style></head><body>"+(cover?"<img class=\"cover\" src=\""+escapeHtml(cover.src)+"\" alt=\"Cover\">":"")+"<p class=\"meta\">"+escapeHtml(data.category)+" · "+escapeHtml(data.language)+" · "+escapeHtml(data.completion)+"</p><h1>"+escapeHtml(data.title)+"</h1><p>"+escapeHtml(data.summary)+"</p><p class=\"meta\">By "+escapeHtml(($("writer-author-name").textContent||"AURELIS author").trim())+"</p>"+content+"</body></html>";
}
function exportAs(format){
 var data=readStory();
 if(format==="txt")downloadFile(fileBase(data.title)+".txt",toText(data),"text/plain;charset=utf-8");
 else if(format==="html")downloadFile(fileBase(data.title)+".html",toHtml(data),"text/html;charset=utf-8");
 else downloadFile(fileBase(data.title)+".md",toMarkdown(data),"text/markdown;charset=utf-8");
}
function makeChapterCard(titleText,contentText,index){
 var card=document.createElement("section");card.className="platform-chapter-card";
 var top=document.createElement("div");top.className="platform-chapter-card-top";
 var heading=document.createElement("strong");heading.textContent="CHAPTER "+(index+1);
 var remove=document.createElement("button");remove.type="button";remove.className="platform-chapter-remove";remove.textContent="Remove";
 remove.addEventListener("click",function(){
  if(cards().length<=1)return;
  card.remove();updateAll();fireFormInput();
 });
 top.append(heading,remove);
 var titleLabel=document.createElement("label");titleLabel.textContent="Chapter title";
 var title=document.createElement("input");title.type="text";title.className="platform-chapter-title";title.maxLength=100;title.value=titleText||("Chapter "+(index+1));title.placeholder="Chapter title";titleLabel.appendChild(title);
 var textLabel=document.createElement("label");textLabel.textContent="Chapter text";
 var textarea=document.createElement("textarea");textarea.className="platform-chapter-content";textarea.rows=12;textarea.value=contentText||"";textarea.placeholder="Write your chapter here…";textLabel.appendChild(textarea);
 var foot=document.createElement("div");foot.className="platform-chapter-card-foot";
 var count=document.createElement("small");count.className="platform-chapter-words";count.textContent=countWords(contentText)+" words";
 var hint=document.createElement("small");hint.textContent="A paragraph break creates a new paragraph.";
 foot.append(count,hint);card.append(top,titleLabel,textLabel,foot);
 textarea.addEventListener("input",function(){count.textContent=countWords(textarea.value)+" words";updateMetrics();});
 title.addEventListener("input",updateMetrics);
 return card;
}
function reindexCards(){
 var all=cards();
 all.forEach(function(card,index){
  var heading=card.querySelector(".platform-chapter-card-top strong");
  if(heading)heading.textContent="CHAPTER "+(index+1);
  var controls=card.querySelector(".creator-chapter-controls");
  if(controls){
   var up=controls.querySelector('[data-creator-action="up"]');
   var down=controls.querySelector('[data-creator-action="down"]');
   if(up)up.disabled=index===0;
   if(down)down.disabled=index===all.length-1;
  }
  var remove=card.querySelector(".platform-chapter-remove");
  if(remove)remove.disabled=all.length===1;
 });
}
function decorateCards(){
 cards().forEach(function(card){
  var top=card.querySelector(".platform-chapter-card-top");
  if(!top||top.querySelector(".creator-chapter-controls"))return;
  var controls=document.createElement("div");controls.className="creator-chapter-controls";
  [["up","↑"],["down","↓"],["duplicate","Duplicate"]].forEach(function(pair){
   var button=document.createElement("button");button.type="button";button.className="creator-chapter-action";
   button.dataset.creatorAction=pair[0];button.textContent=pair[1];
   button.setAttribute("aria-label",pair[0]==="up"?"Move chapter up":pair[0]==="down"?"Move chapter down":"Duplicate chapter");
   controls.appendChild(button);
  });
  top.insertBefore(controls,top.querySelector(".platform-chapter-remove")||null);
 });
 reindexCards();
}
function updateAll(){decorateCards();updateMetrics();}
function onChapterAction(event){
 var button=event.target.closest(".creator-chapter-action");
 if(!button)return;
 event.preventDefault();
 var card=button.closest(".platform-chapter-card"),action=button.dataset.creatorAction;
 if(!card)return;
 if(action==="up"&&card.previousElementSibling)host.insertBefore(card,card.previousElementSibling);
 else if(action==="down"&&card.nextElementSibling)host.insertBefore(card.nextElementSibling,card);
 else if(action==="duplicate"){
  var title=card.querySelector(".platform-chapter-title").value;
  var content=card.querySelector(".platform-chapter-content").value;
  var copy=makeChapterCard((title||"Chapter")+" (copy)",content,cards().length);
  card.insertAdjacentElement("afterend",copy);
 }
 updateAll();fireFormInput();
}
function replaceText(){
 var find=$("creator-find").value,replace=$("creator-replace").value;
 if(!find){$("creator-find").focus();return;}
 var total=0;
 cards().forEach(function(card){
  var textarea=card.querySelector(".platform-chapter-content"),before=textarea.value,parts=before.split(find);
  if(parts.length>1){total+=parts.length-1;textarea.value=parts.join(replace);textarea.dispatchEvent(new Event("input",{bubbles:true}));}
 });
 $("creator-replace-status").textContent=total?("Replaced "+total+" occurrence"+(total===1?"":"s")+"."):"No matching text found.";
 updateAll();fireFormInput();
}
function checkpoint(){
 var data=readStory(),snapshot={
  savedAt:Date.now(),title:data.title,summary:data.summary,category:data.category,tags:data.tags.join(", "),
  language:data.language,completion:data.completion,rating:data.rating,notes:data.notes,confirmed:data.confirmed,chapters:data.chapters
 };
 try{
  var history=JSON.parse(localStorage.getItem(historyKey())||"[]");if(!Array.isArray(history))history=[];
  history.unshift(snapshot);history=history.slice(0,6);
  localStorage.setItem(historyKey(),JSON.stringify(history));refreshHistory();
  $("creator-checkpoint-status").textContent="Checkpoint saved on this device. "+history.length+" versions kept.";
 }catch(e){$("creator-checkpoint-status").textContent="Could not save a checkpoint. Browser storage may be full. Export the manuscript instead.";}
}
function refreshHistory(){
 if(!historySelect)return;
 var history=[];
 try{history=JSON.parse(localStorage.getItem(historyKey())||"[]");if(!Array.isArray(history))history=[];}catch(e){history=[];}
 var selected=historySelect.value;historySelect.replaceChildren();
 var empty=document.createElement("option");empty.value="";empty.textContent=history.length?"Choose a checkpoint":"No checkpoints yet";historySelect.appendChild(empty);
 history.forEach(function(item,index){
  var option=document.createElement("option");option.value=String(index);
  option.textContent=new Date(item.savedAt).toLocaleString()+" · "+(item.title||"Untitled");
  historySelect.appendChild(option);
 });
 if(selected&&Number(selected)<history.length)historySelect.value=selected;
}
function restoreCheckpoint(){
 if(!historySelect||historySelect.value==="")return;
 try{
  var history=JSON.parse(localStorage.getItem(historyKey())||"[]"),item=history[Number(historySelect.value)];
  if(!item)return;
  if(!window.confirm("Restore this checkpoint? The current editor contents will be replaced. Save a new checkpoint first if you want to keep them."))return;
  $("writer-title").value=item.title||"";$("writer-summary").value=item.summary||"";
  $("writer-category").value=item.category||"Fiction";$("writer-tags").value=item.tags||"";
  $("writer-language").value=item.language||"English";$("writer-completion").value=item.completion||"Ongoing";$("writer-rating").value=item.rating||"Teen";
  $("writer-original-confirm").checked=!!item.confirmed;
  document.querySelectorAll('input[name="writer-note"]').forEach(function(input){input.checked=(item.notes||[]).indexOf(input.value)!==-1;});
  host.replaceChildren();
  (item.chapters||[]).forEach(function(ch,index){host.appendChild(makeChapterCard(ch.title,ch.content,index));});
  if(!host.children.length)host.appendChild(makeChapterCard("Chapter 1","",0));
  $("writer-summary-count").textContent=$("writer-summary").value.length+" / 500";
  updateAll();fireFormInput();
  $("creator-checkpoint-status").textContent="Checkpoint restored. Save the draft to keep this version in your main manuscript.";
 }catch(e){$("creator-checkpoint-status").textContent="Could not restore this checkpoint.";}
}
function importManuscript(file){
 if(!file)return;
 if(file.size>2*1024*1024){$("creator-import-status").textContent="This import is over 2 MB. Split it into smaller files.";return;}
 var reader=new FileReader();
 reader.onload=function(){
  var text=String(reader.result||"").replace(/\r\n?/g,"\n");
  var lines=text.split("\n"),sections=[],current=null;
  var heading=/^\s*(?:#{1,3}\s*)?(?:chapter|ch\.?)\s+[\wIVXivx.-]+.*$/i;
  lines.forEach(function(line){
   if(heading.test(line.trim())){
    current={title:line.trim().replace(/^#{1,3}\s*/,""),content:""};sections.push(current);
   }else if(current){current.content+=(current.content?"\n":"")+line;}
  });
  if(sections.length){
   if(!window.confirm("Found "+sections.length+" chapter headings. Replace the current chapter list with the imported chapters?"))return;
   host.replaceChildren();
   sections.forEach(function(ch,index){host.appendChild(makeChapterCard(ch.title,ch.content.trim(),index));});
   $("creator-import-status").textContent="Imported "+sections.length+" chapters from "+file.name+". Review the result, then save.";
  }else{
   if(!window.confirm("No clear chapter headings were found. Replace the text of the first chapter with this file?"))return;
   var first=cards()[0];
   if(!first){first=makeChapterCard("Chapter 1","",0);host.appendChild(first);}
   first.querySelector(".platform-chapter-content").value=text;
   var wc=first.querySelector(".platform-chapter-words");if(wc)wc.textContent=countWords(text)+" words";
   $("creator-import-status").textContent="Imported text into the first chapter. Add chapter headings manually if needed.";
  }
  updateAll();fireFormInput();
 };
 reader.onerror=function(){$("creator-import-status").textContent="Could not read this file. Try a plain TXT or Markdown file.";};
 reader.readAsText(file);
}
if(goalInput){
 try{goalInput.value=localStorage.getItem(goalKey())||"1500";}catch(e){}
 goalInput.addEventListener("change",function(){
  var value=Math.max(100,Math.min(100000,Number(goalInput.value)||1500));goalInput.value=String(value);
  try{localStorage.setItem(goalKey(),String(value));}catch(e){}
  updateMetrics();
 });
}
var previewButton=$("creator-preview-button");
if(previewButton)previewButton.addEventListener("click",openPreview);
var closeButton=$("creator-preview-close");
if(closeButton)closeButton.addEventListener("click",closePreview);
if(preview)preview.addEventListener("click",function(event){if(event.target===preview)closePreview();});
var focusButton=$("creator-focus-button");
if(focusButton)focusButton.addEventListener("click",function(){
 var active=document.body.classList.toggle("creator-focus-active");
 focusButton.setAttribute("aria-pressed",String(active));focusButton.textContent=active?"Exit focus mode":"Focus mode";
});
var checkpointButton=$("creator-checkpoint-button");
if(checkpointButton)checkpointButton.addEventListener("click",checkpoint);
var restoreButton=$("creator-restore-button");
if(restoreButton)restoreButton.addEventListener("click",restoreCheckpoint);
["md","txt","html"].forEach(function(type){
 var button=$("creator-export-"+type);
 if(button)button.addEventListener("click",function(){exportAs(type);});
});
var replaceButton=$("creator-replace-button");
if(replaceButton)replaceButton.addEventListener("click",replaceText);
var importButton=$("creator-import-button"),importInput=$("creator-import-file");
if(importButton&&importInput)importButton.addEventListener("click",function(){importInput.click();});
if(importInput)importInput.addEventListener("change",function(){var file=importInput.files&&importInput.files[0];importManuscript(file);importInput.value="";});
host.addEventListener("click",onChapterAction);
form.addEventListener("input",function(){updateMetrics();});
form.addEventListener("change",function(){updateMetrics();});
var observer=new MutationObserver(function(){updateAll();});
observer.observe(host,{childList:true});
document.addEventListener("keydown",function(event){
 var key=String(event.key||"").toLowerCase();
 if((event.ctrlKey||event.metaKey)&&key==="enter"){event.preventDefault();openPreview();}
 if((event.ctrlKey||event.metaKey)&&event.shiftKey&&key==="f"){event.preventDefault();if(focusButton)focusButton.click();}
 var active=document.activeElement,card=active&&active.closest?active.closest(".platform-chapter-card"):null;
 if(event.altKey&&card&&(key==="arrowup"||key==="arrowdown")){
  event.preventDefault();var direction=key==="arrowup"?"up":"down";
  var action=card.querySelector('[data-creator-action="'+direction+'"]');if(action&&!action.disabled)action.click();
 }
 if(key==="escape"&&preview&&!preview.hidden)closePreview();
});
refreshHistory();updateAll();
})();