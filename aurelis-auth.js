/* AURELIS · Shared Quiet Scribe ID. Same Google Identity Services client as The Quiet Scribe.
   Static-site identity is remembered locally; this is not a cloud account database. */
(function () {
"use strict";
var GOOGLE_CLIENT_ID="385405941998-7m2k8s6ghgdui067u9quq9n651j6vu0u.apps.googleusercontent.com", PROFILE_KEY="quietScribeGoogleProfile", MODE_KEY="quietScribeMode";
var $=function(id){return document.getElementById(id);};
var entry=$("quiet-id-entry"),start=$("quiet-id-start"),fallback=$("quiet-id-fallback"),googleHost=$("quiet-google-button");
var status=$("auth-status"),panel=$("signed-in-panel"),signout=$("signout-button"),continueLink=$("continue-link");
var googleReady=false,buttonRendered=false;
function setStatus(message,state){status.textContent=message||"";status.dataset.state=state||"info";}
function readProfile(){
 try{if(localStorage.getItem(MODE_KEY)!=="google")return null;var p=JSON.parse(localStorage.getItem(PROFILE_KEY)||"null");return p&&p.sub?p:null;}
 catch(e){return null;}
}
function returnTarget(){
 var candidate=new URLSearchParams(location.search).get("return");
 if(!candidate)return "index.html";
 try{
  var target=new URL(candidate,location.href);
  if(target.origin!==location.origin)return "index.html";
  var base=location.pathname.replace(/account\.html.*$/,"");
  return target.pathname.startsWith(base)?target.href:"index.html";
 }catch(e){return "index.html";}
}
function showSignedIn(profile){
 entry.hidden=true;panel.hidden=false;
 $("user-name").textContent=profile.name||"Quiet Scribe reader";
 $("user-email").textContent=profile.email||"Google identity connected";
 var avatar=$("user-avatar");
 if(profile.picture){avatar.src=profile.picture;avatar.hidden=false;}else{avatar.removeAttribute("src");avatar.hidden=true;}
 continueLink.href=returnTarget();
 continueLink.textContent=new URLSearchParams(location.search).get("reason")==="shelf"?"Return to My Shelf ↗":"Continue to AURELIS ↗";
 setStatus("Your Quiet Scribe ID is connected.","success");
}
function decodeCredential(token){
 var parts=String(token||"").split(".");
 if(parts.length!==3)throw new Error("Google returned an invalid sign-in response.");
 var encoded=parts[1].replace(/-/g,"+").replace(/_/g,"/");
 var p=JSON.parse(atob(encoded+"=".repeat((4-encoded.length%4)%4)));
 var issuer=p.iss==="https://accounts.google.com"||p.iss==="accounts.google.com";
 if(!issuer||p.aud!==GOOGLE_CLIENT_ID||!p.sub||Number(p.exp)*1000<=Date.now())throw new Error("This Google identity could not be matched to the Quiet Scribe sign-in.");
 return {sub:String(p.sub),name:String(p.name||""),email:String(p.email||""),picture:String(p.picture||"")};
}
function credentialResponse(response){
 try{
  if(!response||!response.credential)throw new Error("Google did not return a sign-in credential.");
  var p=decodeCredential(response.credential);
  localStorage.setItem(MODE_KEY,"google");localStorage.setItem(PROFILE_KEY,JSON.stringify(p));
  if(p.name)localStorage.setItem("quietScribeDisplayName",p.name);
  showSignedIn(p);
 }catch(e){console.error("Quiet Scribe ID sign-in failed:",e);setStatus(e.message||"Sign-in could not be completed.","error");}
}
function renderFallback(){
 fallback.hidden=false;start.hidden=true;
 if(buttonRendered||!googleReady)return;
 window.google.accounts.id.renderButton(googleHost,{type:"standard",theme:"outline",size:"large",text:"continue_with",shape:"rectangular",width:Math.min(340,Math.max(260,Math.floor(entry.getBoundingClientRect().width-48))),logo_alignment:"left"});
 buttonRendered=true;
}
function initGoogle(){
 if(googleReady)return;
 if(!window.google||!window.google.accounts||!window.google.accounts.id)return;
 window.google.accounts.id.initialize({client_id:GOOGLE_CLIENT_ID,callback:credentialResponse,context:"signin",auto_select:false,cancel_on_tap_outside:true});
 googleReady=true;
}
function waitForGoogle(n){
 initGoogle();if(googleReady)return;
 if(n<20)window.setTimeout(function(){waitForGoogle(n+1);},300);
 else{start.disabled=true;setStatus("Google sign-in is unavailable right now. Check your connection and try again.","error");}
}
start.addEventListener("click",function(){
 initGoogle();
 if(!googleReady){setStatus("Preparing your Quiet Scribe ID…");waitForGoogle(0);return;}
 setStatus("Opening secure account selection…");
 window.google.accounts.id.prompt(function(note){
  if(note.isNotDisplayed()||note.isSkippedMoment()||note.isDismissedMoment()){
   setStatus("Choose the same Google account you use in The Quiet Scribe.");renderFallback();
  }
 });
});
if(signout)signout.addEventListener("click",function(){
 localStorage.removeItem(MODE_KEY);localStorage.removeItem(PROFILE_KEY);
 panel.hidden=true;entry.hidden=false;start.hidden=false;fallback.hidden=true;googleHost.replaceChildren();buttonRendered=false;
 setStatus("You have signed out of AURELIS on this device.","success");
});
var existing=readProfile();if(existing)showSignedIn(existing);else waitForGoogle(0);
})();