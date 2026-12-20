/* AURELIS App Core: local offline reading, install prompt and app-level utilities. */
(function(){
"use strict";
var DB_NAME="aurelis-local-library";
var DB_VERSION=1;
var STORE="stories";
var openPromise=null;
function openDb(){
 if(!("indexedDB" in window))return Promise.reject(new Error("Offline storage is unavailable in this browser."));
 if(openPromise)return openPromise;
 openPromise=new Promise(function(resolve,reject){
  var request=indexedDB.open(DB_NAME,DB_VERSION);
  request.onupgradeneeded=function(){
   var db=request.result;
   if(!db.objectStoreNames.contains(STORE))db.createObjectStore(STORE,{keyPath:"id"});
  };
  request.onsuccess=function(){resolve(request.result);};
  request.onerror=function(){reject(request.error||new Error("Could not open offline storage."));};
  request.onblocked=function(){reject(new Error("Close older AURELIS tabs to upgrade offline storage."));};
 });
 return openPromise;
}
function transact(mode,operation){
 return openDb().then(function(db){
  return new Promise(function(resolve,reject){
   var tx=db.transaction(STORE,mode),store=tx.objectStore(STORE),request=operation(store);
   var result;
   if(request){request.onsuccess=function(){result=request.result;};request.onerror=function(){reject(request.error);};}
   tx.oncomplete=function(){resolve(result);};
   tx.onerror=function(){reject(tx.error||new Error("Offline storage transaction failed."));};
   tx.onabort=function(){reject(tx.error||new Error("Offline storage transaction was cancelled."));};
  });
 });
}
function getStory(id){return transact("readonly",function(store){return store.get(String(id));});}
function listStories(){return transact("readonly",function(store){return store.getAll();}).then(function(rows){return (rows||[]).sort(function(a,b){return (b.savedAt||0)-(a.savedAt||0);});});}
function deleteStory(id){return transact("readwrite",function(store){return store.delete(String(id));}).then(function(){window.dispatchEvent(new CustomEvent("aurelis:offline-shelf-changed"));return true;});}
function normaliseStory(story,author){
 var chapters=Array.isArray(story.chapters)&&story.chapters.length?story.chapters:[{title:"Chapter 1",content:story.content||""}];
 return {
  id:String(story.id),title:String(story.title||"Untitled story"),summary:String(story.summary||""),
  category:String(story.category||"Fiction"),language:String(story.language||"English"),
  content_rating:String(story.content_rating||"Teen"),completion_status:String(story.completion_status||"Ongoing"),
  tags:Array.isArray(story.tags)?story.tags.slice(0,8):[],
  cover_url:String(story.cover_url||""),
  author:{display_name:String(author&&author.display_name||"AURELIS author"),username:String(author&&author.username||"")},
  chapters:chapters.map(function(ch,index){return {title:String(ch.title||("Chapter "+(index+1))),content:String(ch.content||"")};}),
  savedAt:Date.now(),publishedAt:story.published_at||null
 };
}
async function saveStory(story,author){
 if(!story||!story.id)throw new Error("No story is available to save.");
 var record=normaliseStory(story,author);
 await transact("readwrite",function(store){return store.put(record);});
 window.dispatchEvent(new CustomEvent("aurelis:offline-shelf-changed"));
 return record;
}
function setStatus(id,message){
 var node=document.getElementById(id);
 if(node)node.textContent=message;
}
function safeText(id,value){
 var node=document.getElementById(id);if(node)node.textContent=value||"";
}
function countWords(text){return (String(text||"").trim().match(/\S+/g)||[]).length;}
var currentStory=null;
var saveOfflineButton=document.getElementById("reader-save-offline");
function updateSaveButton(){
 if(!saveOfflineButton||!currentStory)return;
 getStory(currentStory.id).then(function(saved){
  saveOfflineButton.hidden=false;
  saveOfflineButton.disabled=false;
  saveOfflineButton.textContent=saved?"✓ Available offline":"↓ Save for offline";
  saveOfflineButton.setAttribute("aria-pressed",String(!!saved));
 }).catch(function(){saveOfflineButton.hidden=false;saveOfflineButton.disabled=true;saveOfflineButton.textContent="Offline storage unavailable";});
}
async function saveCurrentStory(){
 if(!currentStory)throw new Error("Open a story before saving it offline.");
 await saveStory(currentStory.story,currentStory.author);
 updateSaveButton();
 setStatus("report-status","Saved to this device. You can read it without an internet connection.","success");
}
if(saveOfflineButton){
 saveOfflineButton.disabled=true;
 saveOfflineButton.addEventListener("click",async function(){
  saveOfflineButton.disabled=true;saveOfflineButton.textContent="Saving…";
  try{await saveCurrentStory();}
  catch(error){setStatus("report-status",error.message||"Could not save this story offline.","error");saveOfflineButton.disabled=false;saveOfflineButton.textContent="Try saving again";}
 });
}
window.addEventListener("aurelis:story-loaded",function(event){
 var detail=event.detail||{};
 if(!detail.story)return;
 currentStory={story:detail.story,author:detail.author||null,id:String(detail.story.id)};
 updateSaveButton();
});
function localProgressKey(id){return "aurelis:offline-progress:v1:"+id;}
function getLocalProgress(id){
 try{return JSON.parse(localStorage.getItem(localProgressKey(id))||"null")||{chapter:0,percent:0};}catch(e){return {chapter:0,percent:0};}
}
function openOfflineReader(id){
 if(!id)return Promise.resolve(false);
 return getStory(id).then(function(story){
  if(!story)return false;
  var shell=document.getElementById("public-story-shell"),host=document.getElementById("public-story-content");
  if(!shell||!host)return false;
  var chapters=Array.isArray(story.chapters)&&story.chapters.length?story.chapters:[{title:"Chapter 1",content:""}];
  var params=new URLSearchParams(location.search);
  var savedProgress=getLocalProgress(id);
  var index=params.has("chapter")?Number(params.get("chapter")):Number(savedProgress.chapter)||0;
  index=Math.max(0,Math.min(chapters.length-1,index));
  currentStory={story:story,author:story.author,id:String(story.id)};
  shell.hidden=false;
  var status=document.getElementById("story-status");if(status)status.hidden=true;
  safeText("public-story-title",story.title);
  safeText("public-story-summary",story.summary);
  safeText("public-story-category",(story.category||"STORY").toUpperCase()+" · "+(story.language||"English")+" · "+(story.content_rating||"Teen"));
  safeText("public-story-author","by "+(story.author&&story.author.display_name||"AURELIS author")+(story.author&&story.author.username?" · @"+story.author.username:""));
  document.title=story.title+" | AURELIS · Offline";
  var cover=document.getElementById("public-story-cover");if(cover)cover.hidden=true;
  var offlineNotice=document.getElementById("aurelis-offline-reader-note");
  if(!offlineNotice){
   offlineNotice=document.createElement("p");offlineNotice.id="aurelis-offline-reader-note";offlineNotice.className="aurelis-offline-note";
   shell.insertBefore(offlineNotice,shell.firstChild.nextSibling);
  }
  offlineNotice.textContent="OFFLINE COPY · Saved on this device. Some community actions are unavailable offline.";
  ["reader-like-story","reader-save-story","reader-follow-author","report-story-button","report-form"].forEach(function(id){var node=document.getElementById(id);if(node)node.hidden=true;});
  var saveBtn=document.getElementById("reader-save-offline");
  if(saveBtn){saveBtn.hidden=false;saveBtn.disabled=true;saveBtn.textContent="✓ Available offline";saveBtn.setAttribute("aria-pressed","true");}
  var select=document.getElementById("reader-chapter-select"),prev=document.getElementById("reader-prev-chapter"),next=document.getElementById("reader-next-chapter");
  if(select){
   select.replaceChildren();
   chapters.forEach(function(ch,i){var option=document.createElement("option");option.value=String(i);option.textContent=ch.title||("Chapter "+(i+1));select.appendChild(option);});
  }
  var readerSize=Number(localStorage.getItem("aurelis:reader-size")||"1");
  if(!Number.isFinite(readerSize))readerSize=1;
  function comfort(){
   shell.style.setProperty("--platform-reader-size",readerSize.toFixed(2)+"rem");
   var wide=localStorage.getItem("aurelis:reader-wide")==="true",spacious=localStorage.getItem("aurelis:reader-spacious")==="true";
   shell.classList.toggle("platform-reader-wide",wide);shell.classList.toggle("platform-reader-spacious",spacious);
   var w=document.getElementById("reader-width-toggle"),sp=document.getElementById("reader-spacing-toggle");
   if(w){w.setAttribute("aria-pressed",String(wide));w.textContent=wide?"Comfort width":"Wide text";}
   if(sp){sp.setAttribute("aria-pressed",String(spacious));sp.textContent=spacious?"Standard spacing":"More spacing";}
  }
  function renderChapter(){
   index=Math.max(0,Math.min(chapters.length-1,index));
   var chapter=chapters[index],chapterTitle=chapter.title||("Chapter "+(index+1));
   if(select)select.value=String(index);
   safeText("reader-chapter-count","Chapter "+(index+1)+" of "+chapters.length);
   host.replaceChildren();
   String(chapter.content||"").split(/\n{2,}/).forEach(function(part){
    if(!part.trim())return;
    var paragraph=document.createElement("p");paragraph.textContent=part.trim();host.appendChild(paragraph);
   });
   if(prev)prev.disabled=index===0;if(next)next.disabled=index===chapters.length-1;
   var overall=Math.round((index/chapters.length)*100);
   safeText("reader-progress-label","Offline reading progress · "+overall+"%");
   var bar=document.getElementById("reader-progress-bar");if(bar)bar.style.width=overall+"%";
   var url=new URL(location.href);url.searchParams.set("chapter",String(index));url.searchParams.set("offline","1");history.replaceState(null,"",url.toString());
   try{localStorage.setItem(localProgressKey(id),JSON.stringify({chapter:index,percent:overall,updatedAt:Date.now()}));}catch(e){}
   setStatus("report-status","Reading saved copy · "+chapterTitle,"info");
   var stats=countWords(chapter.content)+" words in this chapter";
   var statNode=document.getElementById("reader-reading-stats");if(statNode)statNode.textContent=stats+" · "+chapters.length+" chapters · offline";
  }
  if(select)select.onchange=function(){index=Number(select.value);renderChapter();};
  if(prev)prev.onclick=function(){index--;renderChapter();window.scrollTo({top:0,behavior:"smooth"});};
  if(next)next.onclick=function(){index++;renderChapter();window.scrollTo({top:0,behavior:"smooth"});};
  var down=document.getElementById("reader-font-down"),up=document.getElementById("reader-font-up");
  if(down)down.onclick=function(){readerSize=Math.max(.9,Math.round((readerSize-.05)*100)/100);localStorage.setItem("aurelis:reader-size",String(readerSize));comfort();};
  if(up)up.onclick=function(){readerSize=Math.min(1.5,Math.round((readerSize+.05)*100)/100);localStorage.setItem("aurelis:reader-size",String(readerSize));comfort();};
  var night=document.getElementById("reader-night-toggle"),nightOn=localStorage.getItem("aurelis:reader-night")==="true";
  document.body.classList.toggle("aurelis-reader-night",nightOn);
  if(night){night.textContent=nightOn?"Day reading":"Night reading";night.setAttribute("aria-pressed",String(nightOn));night.onclick=function(){nightOn=!nightOn;localStorage.setItem("aurelis:reader-night",String(nightOn));document.body.classList.toggle("aurelis-reader-night",nightOn);night.textContent=nightOn?"Day reading":"Night reading";night.setAttribute("aria-pressed",String(nightOn));};}
  comfort();renderChapter();
  function chapterText(){return String(chapters[index].content||"");}
  var copy=document.getElementById("reader-copy-chapter"),download=document.getElementById("reader-download-chapter"),print=document.getElementById("reader-print-chapter"),share=document.getElementById("reader-share-story");
  async function copyValue(value){
   if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(value);return;}
   var input=document.createElement("textarea");input.value=value;input.style.position="fixed";input.style.opacity="0";document.body.appendChild(input);input.select();
   if(!document.execCommand("copy"))throw new Error("Clipboard unavailable.");input.remove();
  }
  if(copy)copy.onclick=async function(){try{await copyValue(chapterText());setStatus("report-status","Chapter copied from your offline copy.","success");}catch(e){setStatus("report-status",e.message,"error");}};
  if(download)download.onclick=function(){var blob=new Blob([story.title+"\n"+chapters[index].title+"\n\n"+chapterText()],{type:"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="aurelis-offline-chapter.txt";a.click();setTimeout(function(){URL.revokeObjectURL(url);},1000);};
  if(print)print.onclick=function(){window.print();};
  if(share)share.onclick=async function(){var url=new URL("read.html",location.href);url.searchParams.set("id",id);try{if(navigator.share)await navigator.share({title:story.title,url:url.href});else{await copyValue(url.href);setStatus("report-status","Story link copied. Readers need internet unless they saved it too.","info");}}catch(e){}};
  var listen=document.getElementById("reader-listen-toggle"),speaking=false;
  if(listen){
   if(!("speechSynthesis" in window)||typeof SpeechSynthesisUtterance==="undefined"){listen.disabled=true;listen.textContent="Audio unavailable";}
   else listen.onclick=function(){
    if(speaking){window.speechSynthesis.cancel();speaking=false;listen.textContent="▶ Listen to chapter";listen.setAttribute("aria-pressed","false");return;}
    var text=chapterText().replace(/\s+/g," ").trim();if(!text)return;
    var utterance=new SpeechSynthesisUtterance(text);utterance.lang=story.language==="Hindi"||story.language==="Hinglish"?"hi-IN":navigator.language||"en-US";
    utterance.onend=function(){speaking=false;listen.textContent="▶ Listen to chapter";listen.setAttribute("aria-pressed","false");};
    speaking=true;listen.textContent="■ Stop listening";listen.setAttribute("aria-pressed","true");window.speechSynthesis.speak(utterance);
   };
  }
  if(!window.__aurelisOfflineScrollBound){
   window.__aurelisOfflineScrollBound=true;
   window.addEventListener("scroll",function(){
    if(!currentStory||currentStory.id!==String(id))return;
    var max=document.documentElement.scrollHeight-window.innerHeight,pct=max>0?Math.max(0,Math.min(100,Math.round(window.scrollY/max*100))):100;
    var overall=Math.round(((index+pct/100)/chapters.length)*100);
    safeText("reader-progress-label","Offline reading progress · "+overall+"%");
    var bar=document.getElementById("reader-progress-bar");if(bar)bar.style.width=overall+"%";
    try{localStorage.setItem(localProgressKey(id),JSON.stringify({chapter:index,percent:overall,updatedAt:Date.now()}));}catch(e){}
   },{passive:true});
  }
  updateSaveButton();
  return true;
 }).catch(function(){return false;});
}
function renderOfflineShelf(){
 var host=document.getElementById("aurelis-offline-shelf-list"),count=document.getElementById("aurelis-offline-shelf-count");
 if(!host)return;
 listStories().then(function(stories){
  host.replaceChildren();
  if(count)count.textContent=stories.length+" saved offline";
  if(!stories.length){
   var empty=document.createElement("p");empty.className="platform-empty";empty.textContent="Your offline shelf is empty. Open a community story and choose “Save for offline” to read it without internet.";host.appendChild(empty);return;
  }
  stories.forEach(function(story){
   var row=document.createElement("article");row.className="aurelis-offline-book";
   var copy=document.createElement("div"),title=document.createElement("strong"),meta=document.createElement("p");
   title.textContent=story.title;
   meta.textContent=(story.author&&story.author.display_name||"AURELIS author")+" · "+story.chapters.length+" chapters · Saved "+new Date(story.savedAt).toLocaleDateString();
   copy.append(title,meta);
   var actions=document.createElement("div");actions.className="aurelis-offline-book-actions";
   var open=document.createElement("a");open.href="read.html?id="+encodeURIComponent(story.id)+"&offline=1";open.className="aurelis-offline-open";open.textContent="Read offline ↗";
   var remove=document.createElement("button");remove.type="button";remove.className="aurelis-offline-remove";remove.textContent="Remove";
   remove.addEventListener("click",async function(){
    if(!window.confirm("Remove this saved copy from this device?"))return;
    await deleteStory(story.id);renderOfflineShelf();
   });
   actions.append(open,remove);row.append(copy,actions);host.appendChild(row);
  });
 }).catch(function(){host.textContent="Offline storage is not supported in this browser.";});
}
function setupInstall(){
 var nav=document.querySelector("header nav.links")||document.querySelector("header .links");
 if(!nav||nav.querySelector(".aurelis-install-button"))return;
 var installed=window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches;
 if(installed||window.navigator.standalone)return;
 var button=document.createElement("button");button.type="button";button.className="aurelis-install-button";button.textContent="Install app";button.hidden=true;
 nav.appendChild(button);
 var promptEvent=null;
 function showInstallHelp(){
  var dialog=document.createElement("dialog");dialog.className="aurelis-install-dialog";
  var heading=document.createElement("h2");heading.textContent="Install AURELIS";
  var copy=document.createElement("p");copy.textContent="In your browser menu, choose “Add to Home Screen” or “Install app”. AURELIS will open in its own app window.";
  var close=document.createElement("button");close.type="button";close.textContent="Got it";close.addEventListener("click",function(){dialog.close();dialog.remove();});
  dialog.append(heading,copy,close);document.body.appendChild(dialog);
  if(typeof dialog.showModal==="function")dialog.showModal();else window.alert(copy.textContent);
 }
 window.addEventListener("beforeinstallprompt",function(event){
  event.preventDefault();promptEvent=event;button.hidden=false;
 });
 var ua=navigator.userAgent||"";
 var ios=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
 if(ios){button.hidden=false;button.textContent="Add to Home Screen";}
 button.addEventListener("click",async function(){
  if(!promptEvent){showInstallHelp();return;}
  promptEvent.prompt();
  try{await promptEvent.userChoice;}catch(e){}
  promptEvent=null;button.hidden=true;
 });
 window.addEventListener("appinstalled",function(){button.hidden=true;showStatusToast("AURELIS is installed on this device.");});
 if("serviceWorker" in navigator){
  navigator.serviceWorker.addEventListener("controllerchange",function(){showStatusToast("AURELIS has been updated.");});
 }
}
function showStatusToast(message){
 var toast=document.getElementById("aurelis-app-toast");
 if(!toast){toast=document.createElement("div");toast.id="aurelis-app-toast";toast.className="aurelis-app-toast";toast.setAttribute("role","status");document.body.appendChild(toast);}
 toast.textContent=message;toast.classList.add("is-visible");
 window.setTimeout(function(){toast.classList.remove("is-visible");},3200);
}
window.AURELIS_APP_FEATURES={
 saveStory:saveStory,listOfflineStories:listStories,deleteOfflineStory:deleteStory,
 openOfflineReader:openOfflineReader,setCurrentStory:function(story,author){currentStory={story:story,author:author||null,id:String(story.id)};updateSaveButton();},
 showToast:showStatusToast
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setupInstall();renderOfflineShelf();},{once:true});
else{setupInstall();renderOfflineShelf();}
window.addEventListener("aurelis:offline-shelf-changed",renderOfflineShelf);
})();