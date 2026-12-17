/* AURELIS · Shared Quiet Scribe ID
   Same Google Identity Services flow and client ID used by The Quiet Scribe.
   The identity is remembered locally on this site; shared cloud profiles need a backend. */
(function(){
"use strict";
var GOOGLE_CLIENT_ID="385405941998-7m2k8s6ghgdui067u9quq9n651j6vu0u.apps.googleusercontent.com",PROFILE_KEY="quietScribeGoogleProfile",MODE_KEY="quietScribeMode";
var $=function(id){return document.getElementById(id);};
var entry=$("quiet-id-entry"),host=$("quiet-google-button"),status=$("auth-status");
var panel=$("signed-in-panel"),signout=$("signout-button"),continueLink=$("continue-link"),guestButton=$("continue-guest");
var newOption=$("qid-new"),existingOption=$("qid-existing"),qidLabel=$("qid-label"),qidHeading=$("qid-heading"),qidCopy=$("qid-copy"),qidNote=$("qid-provider-note");
var accountMode="create",ready=false,rendered=false;
function setStatus(message,state){status.textContent=message||"";status.dataset.state=state||"info";}
function syncAccountNav(label){document.querySelectorAll(".aurelis-account-link").forEach(function(link){link.textContent=label;});}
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
 localStorage.setItem("aurelisAccessMode","member");
 entry.hidden=true;panel.hidden=false;syncAccountNav("Quiet ID");
 $("user-name").textContent=profile.name||"Quiet Scribe reader";
 $("user-email").textContent=profile.email||"Google identity connected";
 var avatar=$("user-avatar");
 if(profile.picture){avatar.src=profile.picture;avatar.hidden=false;}else{avatar.removeAttribute("src");avatar.hidden=true;}
 continueLink.href=returnTarget();
 continueLink.textContent=new URLSearchParams(location.search).get("reason")==="shelf"?"Return to My Shelf ↗":"Continue to AURELIS ↗";
 setStatus("Your Quiet Scribe ID is connected.","success");
}
function credentialResponse(response){
 try{
  if(!response||!response.credential)throw new Error("Google did not return a sign-in credential.");
  var parts=response.credential.split(".");
  if(parts.length!==3)throw new Error("Google returned an invalid sign-in response.");
  var encoded=parts[1].replace(/-/g,"+").replace(/_/g,"/");
  var payload=JSON.parse(atob(encoded+"=".repeat((4-encoded.length%4)%4)));
  var issuer=payload.iss==="https://accounts.google.com"||payload.iss==="accounts.google.com";
  if(!issuer||payload.aud!==GOOGLE_CLIENT_ID||!payload.sub||Number(payload.exp)*1000<=Date.now())throw new Error("This Google identity could not be matched to the Quiet Scribe sign-in.");
  var profile={sub:String(payload.sub),name:String(payload.name||""),email:String(payload.email||""),picture:String(payload.picture||"")};
  localStorage.setItem(MODE_KEY,"google");localStorage.setItem(PROFILE_KEY,JSON.stringify(profile));localStorage.setItem("aurelisAccessMode","member");
  if(profile.name)localStorage.setItem("quietScribeDisplayName",profile.name);
  showSignedIn(profile);
  setStatus(accountMode==="create"?"Your new Quiet Scribe ID is ready. Welcome to AURELIS.":"Welcome back. Your Quiet Scribe ID is connected.","success");
 }catch(e){console.error("Quiet Scribe ID sign-in failed:",e);setStatus(e.message||"Sign-in could not be completed.","error");}
}
function renderGoogleButton(){
 if(!ready||rendered)return;
 window.google.accounts.id.renderButton(host,{type:"standard",theme:"outline",size:"large",text:accountMode==="create"?"signup_with":"signin_with",shape:"rectangular",width:320,logo_alignment:"left"});
 rendered=true;
}
function setAccountMode(mode){
 accountMode=mode==="existing"?"existing":"create";
 var creating=accountMode==="create";
 if(newOption)newOption.setAttribute("aria-pressed",String(creating));
 if(existingOption)existingOption.setAttribute("aria-pressed",String(!creating));
 if(qidLabel)qidLabel.textContent=creating?"CREATE YOUR QUIET SCRIBE ID":"QUIET SCRIBE ID";
 if(qidHeading)qidHeading.textContent=creating?"Start fresh with AURELIS.":"Welcome back.";
 if(qidCopy)qidCopy.textContent=creating
  ?"Choose a Google account to create your ID. No previous Quiet Scribe account is needed."
  :"Choose the same Google account you use with your Quiet Scribe ID.";
 if(qidNote)qidNote.textContent=creating
  ?"Your new ID will use this Google identity on both creative spaces."
  :"You can use this identity on both AURELIS and The Quiet Scribe.";
 if(ready){host.replaceChildren();rendered=false;renderGoogleButton();}
 setStatus("");
}
function initGoogle(){
 if(!ready){
  if(!window.google||!window.google.accounts||!window.google.accounts.id)return;
  window.google.accounts.id.initialize({client_id:GOOGLE_CLIENT_ID,callback:credentialResponse,context:"signin"});
  ready=true;
 }
 renderGoogleButton();
}
function waitForGoogle(attempt){
 initGoogle();
 if(ready)return;
 if(attempt<20)window.setTimeout(function(){waitForGoogle(attempt+1);},300);
 else setStatus("Google sign-in is unavailable right now. Check your connection and try again.","error");
}
if(newOption)newOption.addEventListener("click",function(){setAccountMode("create");});
if(existingOption)existingOption.addEventListener("click",function(){setAccountMode("existing");});
if(guestButton)guestButton.addEventListener("click",function(){
 localStorage.setItem("aurelisAccessMode","guest");
 window.location.href=returnTarget();
});
if(signout)signout.addEventListener("click",function(){
 localStorage.removeItem(MODE_KEY);localStorage.removeItem(PROFILE_KEY);localStorage.removeItem("aurelisAccessMode");
 panel.hidden=true;entry.hidden=false;host.replaceChildren();rendered=false;syncAccountNav("Sign in");
 setStatus("You have signed out of AURELIS on this device.","success");
 if(ready)renderGoogleButton();else waitForGoogle(0);
});
setAccountMode("create");
var existing=readProfile();if(existing)showSignedIn(existing);else waitForGoogle(0);
})();