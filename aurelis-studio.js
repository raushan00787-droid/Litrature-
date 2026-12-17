(function(){
"use strict";
var $=function(id){return document.getElementById(id);};
var gate=$("studio-gate"),app=$("studio-app"),form=$("draft-form");
var authors={raushan:"Raushan Raj",anushka:"Anushka"};
function getProfile(){
 try{
  if(localStorage.getItem("quietScribeMode")!=="google"||localStorage.getItem("aurelisAccessMode")==="guest")return null;
  var p=JSON.parse(localStorage.getItem("quietScribeGoogleProfile")||"null");
  return p&&typeof p.sub==="string"&&p.sub?p:null;
 }catch(e){return null;}
}
var profile=getProfile();
if(!profile){gate.hidden=false;app.hidden=true;return;}
gate.hidden=true;app.hidden=false;
$("studio-user").textContent="Connected as "+(profile.name||profile.email||"Quiet Scribe ID");
var authorParam=new URLSearchParams(location.search).get("author");
if(authors[authorParam])$("draft-author").value=authorParam;
var key="aurelis:local-author-drafts:v1:"+profile.sub;
var drafts=[];
function readDrafts(){try{var value=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(value)?value:[];}catch(e){return [];}}
function writeDrafts(){try{localStorage.setItem(key,JSON.stringify(drafts));return true;}catch(e){setStatus("Storage is full. Export a draft before continuing.");return false;}}
function setStatus(message){$("draft-status").textContent=message;}
function currentDraft(){
 return {id:$("draft-id").value||("draft-"+Date.now()),author:$("draft-author").value,title:$("draft-title").value.trim(),category:$("draft-category").value,status:$("draft-statusline").value,blurb:$("draft-blurb").value.trim(),body:$("draft-body").value,updated:Date.now()};
}
function clearForm(){
 form.reset();$("draft-id").value="";if(authors[authorParam])$("draft-author").value=authorParam;setStatus("New draft");
}
function escapeText(value){return String(value||"");}
function renderDrafts(){
 var host=$("draft-list");host.replaceChildren();
 if(!drafts.length){var empty=document.createElement("p");empty.className="ah-empty-drafts";empty.textContent="Your first draft will live here.";host.appendChild(empty);return;}
 drafts.slice().sort(function(a,b){return b.updated-a.updated;}).forEach(function(d){
  var row=document.createElement("div");row.className="ah-draft-row";
  var open=document.createElement("button");open.type="button";open.className="ah-draft-open";
  var title=document.createElement("strong");title.textContent=escapeText(d.title||"Untitled story");
  var meta=document.createElement("small");meta.textContent=(authors[d.author]||"AURELIS author")+" · "+d.category+" · "+d.status;
  open.appendChild(title);open.appendChild(meta);open.addEventListener("click",function(){loadDraft(d.id);});
  var remove=document.createElement("button");remove.type="button";remove.className="ah-draft-remove";remove.textContent="Delete";remove.addEventListener("click",function(){
   drafts=drafts.filter(function(item){return item.id!==d.id;});writeDrafts();renderDrafts();if($("draft-id").value===d.id)clearForm();
  });
  row.appendChild(open);row.appendChild(remove);host.appendChild(row);
 });
}
function loadDraft(id){
 var d=drafts.find(function(item){return item.id===id;});if(!d)return;
 $("draft-id").value=d.id;$("draft-author").value=d.author;$("draft-title").value=d.title;
 $("draft-category").value=d.category;$("draft-statusline").value=d.status;$("draft-blurb").value=d.blurb;$("draft-body").value=d.body;
 setStatus("Editing saved draft");
}
form.addEventListener("submit",function(event){
 event.preventDefault();var d=currentDraft();if(!d.title||!d.body.trim()){setStatus("Add a title and story text first.");return;}
 var index=drafts.findIndex(function(item){return item.id===d.id;});
 if(index>=0)drafts[index]=d;else drafts.push(d);
 if(!writeDrafts())return;
 $("draft-id").value=d.id;setStatus("Saved on this device · "+new Date(d.updated).toLocaleString());renderDrafts();
});
$("new-draft").addEventListener("click",clearForm);
$("export-draft").addEventListener("click",function(){
 var d=currentDraft();if(!d.title||!d.body.trim()){setStatus("Add a title and story text before exporting.");return;}
 var md="# "+d.title+"\n\n**Author:** "+(authors[d.author]||"AURELIS author")+"\n**Category:** "+d.category+"\n**Status:** "+d.status+"\n\n"+(d.blurb?"> "+d.blurb+"\n\n":"")+d.body+"\n";
 var blob=new Blob([md],{type:"text/markdown;charset=utf-8"});var url=URL.createObjectURL(blob);
 var a=document.createElement("a");a.href=url;a.download=d.title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+".md";document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
 setStatus("Markdown file exported.");
});
drafts=readDrafts();renderDrafts();
})();