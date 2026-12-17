/* AURELIS · Quiet Scribe Google ID + Supabase-backed author account.
   Google ID tokens are exchanged with Supabase Auth before publishing is enabled. */
(function(){
"use strict";
var GOOGLE_CLIENT_ID="385405941998-7m2k8s6ghgdui067u9quq9n651j6vu0u.apps.googleusercontent.com";
var PROFILE_KEY="quietScribeGoogleProfile",MODE_KEY="quietScribeMode";
var cfg=window.AURELIS_BACKEND||{};
var backendConfigured=!!(window.supabase&&typeof window.supabase.createClient==="function"&&cfg.supabaseUrl&&cfg.supabaseAnonKey&&!/YOUR_|PASTE_/i.test(cfg.supabaseUrl+cfg.supabaseAnonKey));
var db=backendConfigured?window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}):null;
window.AURELIS_AUTH={client:db,backendConfigured:backendConfigured};
var $=function(id){return document.getElementById(id);};
var entry=$("quiet-id-entry"),host=$("quiet-google-button"),status=$("auth-status");
var panel=$("signed-in-panel"),signout=$("signout-button"),continueLink=$("continue-link"),guestButton=$("continue-guest");
var newOption=$("qid-new"),existingOption=$("qid-existing"),qidLabel=$("qid-label"),qidHeading=$("qid-heading"),qidCopy=$("qid-copy"),qidNote=$("qid-provider-note");
var accountMode="create",ready=false,rendered=false,pendingNonce="",initPromise=null;
function setStatus(message,state){if(status){status.textContent=message||"";status.dataset.state=state||"info";}}
function syncAccountNav(label){document.querySelectorAll(".aurelis-account-link").forEach(function(link){link.textContent=label;});}
function readProfile(){
 try{if(localStorage.getItem(MODE_KEY)!=="google")return null;var p=JSON.parse(localStorage.getItem(PROFILE_KEY)||"null");return p&&p.sub?p:null;}
 catch(e){return null;}
}
function returnTarget(){
 var candidate=new URLSearchParams(location.search).get("return");
 if(!candidate)return "my-id.html";
 try{
  var target=new URL(candidate,location.href);
  if(target.origin!==location.origin)return "my-id.html";
  var base=location.pathname.replace(/account\.html.*$/,"");
  return target.pathname.startsWith(base)?target.href:"my-id.html";
 }catch(e){return "my-id.html";}
}
function showSignedIn(profile){
 localStorage.setItem("aurelisAccessMode","member");
 if(entry)entry.hidden=true;if(panel)panel.hidden=false;syncAccountNav("My ID");
 $("user-name").textContent=profile.name||"AURELIS writer";
 $("user-email").textContent=profile.email||"Google identity connected";
 var avatar=$("user-avatar");
 if(profile.picture){avatar.src=profile.picture;avatar.hidden=false;}else{avatar.removeAttribute("src");avatar.hidden=true;}
 if(continueLink){continueLink.href=returnTarget();continueLink.textContent="Open My AURELIS ID ↗";}
 if(profile.backendConnected)setStatus("Your AURELIS account is connected. Your author ID and publishing space are ready.","success");
 else setStatus("Google identity connected on this device. Public publishing stays locked until the AURELIS database is configured.","warning");
}
function decodeGoogleToken(token){
 var parts=token.split(".");
 if(parts.length!==3)throw new Error("Google returned an invalid sign-in response.");
 var encoded=parts[1].replace(/-/g,"+").replace(/_/g,"/");
 var payload=JSON.parse(atob(encoded+"=".repeat((4-encoded.length%4)%4)));
 var issuer=payload.iss==="https://accounts.google.com"||payload.iss==="accounts.google.com";
 if(!issuer||payload.aud!==GOOGLE_CLIENT_ID||!payload.sub||Number(payload.exp)*1000<=Date.now())throw new Error("This Google identity could not be matched to the AURELIS sign-in.");
 return {sub:String(payload.sub),name:String(payload.name||""),email:String(payload.email||""),picture:String(payload.picture||"")};
}
async function credentialResponse(response){
 try{
  if(!response||!response.credential)throw new Error("Google did not return a sign-in credential.");
  var profile=decodeGoogleToken(response.credential);
  if(db){
   var result=await db.auth.signInWithIdToken({provider:"google",token:response.credential,nonce:pendingNonce});
   if(result.error)throw result.error;
   profile.authUserId=result.data.user.id;
   profile.backendConnected=true;
  }else{
   profile.backendConnected=false;
  }
  localStorage.setItem(MODE_KEY,"google");localStorage.setItem(PROFILE_KEY,JSON.stringify(profile));localStorage.setItem("aurelisAccessMode","member");
  if(profile.name)localStorage.setItem("quietScribeDisplayName",profile.name);
  showSignedIn(profile);
  if(!db)setStatus("Google identity connected. Finish the backend setup to activate public author IDs and publishing.","warning");
 }catch(e){console.error("AURELIS sign-in failed:",e);setStatus("Sign-in could not be completed: "+(e.message||"Please try again."),"error");}
}
function renderGoogleButton(){
 if(!ready||rendered||!host)return;
 window.google.accounts.id.renderButton(host,{type:"standard",theme:"outline",size:"large",text:accountMode==="create"?"signup_with":"signin_with",shape:"rectangular",width:320,logo_alignment:"left"});
 rendered=true;
}
function setAccountMode(mode){
 accountMode=mode==="existing"?"existing":"create";
 var creating=accountMode==="create";
 if(newOption)newOption.setAttribute("aria-pressed",String(creating));
 if(existingOption)existingOption.setAttribute("aria-pressed",String(!creating));
 if(qidLabel)qidLabel.textContent=creating?"CREATE YOUR AURELIS ID":"AURELIS ID";
 if(qidHeading)qidHeading.textContent=creating?"Start your own author shelf.":"Welcome back.";
 if(qidCopy)qidCopy.textContent=creating?"Use your Google account to create a personal AURELIS author ID. You do not need to have used Quiet Scribe before.":"Use the same Google account connected to your Quiet Scribe ID.";
 if(qidNote)qidNote.textContent=creating?"Your published stories will appear under your own author ID, not under the platform creators.":"Your author ID, drafts and published stories belong to your account.";
 if(ready){host.replaceChildren();rendered=false;renderGoogleButton();}
 setStatus("");
}
async function createNoncePair(){
 if(!window.crypto||!window.crypto.subtle)throw new Error("Secure browser cryptography is unavailable. Open AURELIS over HTTPS.");
 var bytes=new Uint8Array(32);window.crypto.getRandomValues(bytes);
 var raw=btoa(Array.from(bytes).map(function(b){return String.fromCharCode(b);}).join(""));
 var digest=await window.crypto.subtle.digest("SHA-256",new TextEncoder().encode(raw));
 var hashed=Array.from(new Uint8Array(digest)).map(function(b){return b.toString(16).padStart(2,"0");}).join("");
 return {raw:raw,hashed:hashed};
}
function initGoogle(){
 if(ready)return Promise.resolve(true);
 if(initPromise)return initPromise;
 if(!window.google||!window.google.accounts||!window.google.accounts.id)return Promise.resolve(false);
 initPromise=(async function(){
  var noncePair=await createNoncePair();
  pendingNonce=noncePair.raw;
  window.google.accounts.id.initialize({
   client_id:GOOGLE_CLIENT_ID,
   callback:credentialResponse,
   context:"signin",
   nonce:noncePair.hashed,
   use_fedcm_for_prompt:true
  });
  ready=true;renderGoogleButton();return true;
 })().catch(function(error){
  console.error("AURELIS Google initialization failed:",error);
  setStatus(error.message||"Google sign-in could not be prepared.","error");
  return false;
 }).finally(function(){initPromise=null;});
 return initPromise;
}
async function waitForGoogle(attempt){
 var ok=await initGoogle();if(ok)return;
 if(attempt<20)window.setTimeout(function(){waitForGoogle(attempt+1);},300);
 else if(!ready)setStatus("Google sign-in is unavailable right now. Check your connection and try again.","error");
}
if(newOption)newOption.addEventListener("click",function(){setAccountMode("create");});
if(existingOption)existingOption.addEventListener("click",function(){setAccountMode("existing");});
if(guestButton)guestButton.addEventListener("click",function(){localStorage.setItem("aurelisAccessMode","guest");window.location.href=returnTarget();});
if(signout)signout.addEventListener("click",async function(){
 if(db){try{await db.auth.signOut();}catch(e){console.error(e);}}
 localStorage.removeItem(MODE_KEY);localStorage.removeItem(PROFILE_KEY);localStorage.removeItem("aurelisAccessMode");
 if(panel)panel.hidden=true;if(entry)entry.hidden=false;host.replaceChildren();rendered=false;syncAccountNav("My ID");
 setStatus("You have signed out of AURELIS on this device.","success");
 window.location.reload();
});
setAccountMode("create");
var existing=readProfile();
if(existing&&db){
 db.auth.getUser().then(function(result){
  if(result.data&&result.data.user&&result.data.user.id===existing.authUserId)showSignedIn(Object.assign({},existing,{backendConnected:true}));
  else{setStatus("Your saved Google ID needs one fresh sign-in to activate cloud publishing.","warning");waitForGoogle(0);}
 }).catch(function(){waitForGoogle(0);});
}else if(existing){showSignedIn(existing);waitForGoogle(0);}
else waitForGoogle(0);
})();