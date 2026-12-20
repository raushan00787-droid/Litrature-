/* AURELIS featured-partner popup. Quiet, dismissible and frequency-capped. */
(function(){
"use strict";
var page=document.body&&document.body.getAttribute("data-platform");
if(page!=="home"&&page!=="discover")return;
var STORAGE_KEY="aurelis:partner-popup-last-shown:v1";
var DISPLAY_INTERVAL=7*24*60*60*1000;
var DELAY=5200;
var alreadyShown=false;
try{
 var previous=Number(localStorage.getItem(STORAGE_KEY)||0);
 if(previous&&Date.now()-previous<DISPLAY_INTERVAL)return;
}catch(e){}
function closePopup(remember){
 if(!overlay||overlay.hidden)return;
 overlay.hidden=true;
 overlay.setAttribute("aria-hidden","true");
 document.body.classList.remove("aurelis-partner-popup-open");
 document.removeEventListener("keydown",onKeydown);
 if(remember){
  try{localStorage.setItem(STORAGE_KEY,String(Date.now()));}catch(e){}
 }
}
function onKeydown(event){
 if(event.key==="Escape"){closePopup(true);return;}
 if(event.key==="Tab"){
  var focusables=overlay.querySelectorAll('a[href],button:not([disabled])');
  if(!focusables.length)return;
  var first=focusables[0],last=focusables[focusables.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 }
}
var overlay=document.createElement("div");
overlay.className="aurelis-partner-overlay";
overlay.hidden=true;
overlay.setAttribute("aria-hidden","true");
var dialog=document.createElement("section");
dialog.className="aurelis-partner-dialog";
dialog.setAttribute("role","dialog");
dialog.setAttribute("aria-modal","true");
dialog.setAttribute("aria-labelledby","aurelis-partner-title");
dialog.setAttribute("aria-describedby","aurelis-partner-description");
var close=document.createElement("button");
close.type="button";close.className="aurelis-partner-close";close.textContent="×";
close.setAttribute("aria-label","Close featured partner");
close.addEventListener("click",function(){closePopup(true);});
var mark=document.createElement("div");
mark.className="aurelis-partner-mark";mark.setAttribute("aria-hidden","true");mark.textContent="✦";
var kicker=document.createElement("p");
kicker.className="aurelis-partner-kicker";kicker.textContent="AURELIS FEATURED PARTNER";
var title=document.createElement("h2");title.id="aurelis-partner-title";title.textContent="The Quiet Scribe";
var description=document.createElement("p");
description.id="aurelis-partner-description";
description.className="aurelis-partner-description";
description.textContent="A quiet place for thoughts that have nowhere else to go. Write, think, read, and speak freely.";
var link=document.createElement("a");
link.className="aurelis-partner-visit";
link.href="https://the-quiet-scribe.pages.dev/";
link.target="_blank";link.rel="noopener noreferrer";
link.textContent="Visit The Quiet Scribe ↗";
link.addEventListener("click",function(){closePopup(true);});
var later=document.createElement("button");
later.type="button";later.className="aurelis-partner-later";later.textContent="Maybe later";
later.addEventListener("click",function(){closePopup(true);});
var note=document.createElement("p");note.className="aurelis-partner-note";note.textContent="Write. Think. Remember.";
dialog.append(close,mark,kicker,title,description,link,later,note);
overlay.appendChild(dialog);
overlay.addEventListener("click",function(event){if(event.target===overlay)closePopup(true);});
document.body.appendChild(overlay);
function showPopup(){
 if(alreadyShown||document.visibilityState==="hidden")return;
 alreadyShown=true;
 try{localStorage.setItem(STORAGE_KEY,String(Date.now()));}catch(e){}
 overlay.hidden=false;overlay.setAttribute("aria-hidden","false");
 document.body.classList.add("aurelis-partner-popup-open");
 document.addEventListener("keydown",onKeydown);
 close.focus();
}
if(document.readyState==="complete"||document.readyState==="interactive")window.setTimeout(showPopup,DELAY);
else document.addEventListener("DOMContentLoaded",function(){window.setTimeout(showPopup,DELAY);},{once:true});
})();