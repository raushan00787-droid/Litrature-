/* AURELIS community platform: public discovery + account-owned writing. */
(function(){
"use strict";
var cfg=window.AURELIS_BACKEND||{};
var configured=!!(window.supabase&&typeof window.supabase.createClient==="function"&&cfg.supabaseUrl&&cfg.supabaseAnonKey&&!/YOUR_|PASTE_/i.test(cfg.supabaseUrl+cfg.supabaseAnonKey));
var db=configured?window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}):null;
window.AURELIS_PLATFORM={client:db,configured:configured};
var $=function(id){return document.getElementById(id);};
var page=document.body.getAttribute("data-platform")||"";
var escapeSlug=function(value){return String(value||"").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"").slice(0,20)||"writer";};
function show(id,visible){var el=$(id);if(el)el.hidden=!visible;}
function status(id,message,state){var el=$(id);if(el){el.textContent=message||"";el.dataset.state=state||"info";}}
function setText(id,value){var el=$(id);if(el)el.textContent=value||"";}
function make(tag,className,text){var el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el;}
function messageBox(host,message){host.replaceChildren(make("p","platform-empty",message));}
async function getUser(){
 if(!db)return null;
 var result=await db.auth.getUser();
 if(result.error)throw result.error;
 return result.data.user||null;
}
async function ensureProfile(user){
 var found=await db.from("aurelis_profiles").select("*").eq("id",user.id).maybeSingle();
 if(found.error)throw found.error;
 if(found.data)return found.data;
 var meta=user.user_metadata||{};
 var display=meta.full_name||meta.name||(user.email?user.email.split("@")[0]:"AURELIS Writer");
 var username=escapeSlug(display)+"_"+user.id.replace(/-/g,"").slice(0,5).toLowerCase();
 var row={id:user.id,username:username,display_name:String(display).slice(0,40),bio:""};
 var created=await db.from("aurelis_profiles").insert(row).select().single();
 if(created.error)throw created.error;
 return created.data;
}
function storyUrl(id){return "read.html?id="+encodeURIComponent(id);}
function storyCard(story,compact){
 var card=make("article","platform-story-card");
 var cover=make("div","platform-story-cover platform-cover-"+escapeSlug(story.category||"fiction"),(story.category||"STORY").toUpperCase());
 if(story.cover_url){
  cover.textContent="";
  var image=make("img","platform-story-cover-image");image.src=story.cover_url;image.alt=(story.title||"")+" cover";cover.appendChild(image);
  var label=make("span","platform-story-cover-label",(story.category||"STORY").toUpperCase());cover.appendChild(label);
 }
 var body=make("div","platform-story-copy");
 var title=make("h3","",story.title||"Untitled story");
 var summary=make("p","",story.summary||"A story published on AURELIS.");
 var meta=make("div","platform-story-meta");
 meta.appendChild(make("span","platform-story-genre",(story.category||"Fiction").toUpperCase()));
 var author=(story.aurelis_profiles&&story.aurelis_profiles.username)||story.username||"author";
 if(story.aurelis_profiles&&story.aurelis_profiles.username){
  var authorLink=make("a","platform-story-author","@"+author);authorLink.href="profile.html?u="+encodeURIComponent(author);meta.appendChild(authorLink);
 }else meta.appendChild(make("span","platform-story-author",author));
 var link=make("a","platform-story-open",compact?"Open ↗":"Read story ↗");link.href=story.href||storyUrl(story.id);
 body.append(meta,title,summary,link);card.append(cover,body);return card;
}
function splitStoryContent(host,content){
 host.replaceChildren();
 String(content||"").split(/\n{2,}/).forEach(function(part){
  if(!part.trim())return;
  host.appendChild(make("p","",part.trim()));
 });
}
var STATIC_STORIES = [
 {id:"closest-stranger",title:"The Closest Stranger",summary:"A long-form work of fiction from the original AURELIS shelves.",category:"Fiction",username:"Anushka",href:"the-closest-stranger.html",language:"English",tags:["fiction","novel","story","long form"],completion_status:"Ongoing"},
 {id:"final-act",title:"The Final Act",summary:"English poetry by Raushan Raj.",category:"Poetry",username:"Raushan Raj",href:"poetry.html#final-act-title",language:"English",tags:["poetry","poem","verse","english"],completion_status:"Completed"},
 {id:"miracle-chosen",title:"The Miracle of Being Chosen",summary:"A philosophical reflection on connection, choice and meaning.",category:"Ideas",username:"Raushan Raj",href:"ideas.html#the-miracle-of-being-chosen",language:"English",tags:["ideas","philosophy","reflection","essay"],completion_status:"Completed"}
];
function normaliseSearch(value){
 return String(value||"").normalize("NFKC").toLocaleLowerCase().replace(/\s+/g," ").trim();
}
async function fetchPublished(query,limit,category,sort,language,offset){
 var pageSize=Math.max(1,Math.min(48,Number(limit)||24)),start=Math.max(0,Number(offset)||0),localQuery=normaliseSearch(query);
 if(!db){
  var local=STATIC_STORIES.filter(function(story){
   var categoryMatch=!category||story.category.toLowerCase()===category.toLowerCase();
   var languageMatch=!language||String(story.language||"").toLowerCase()===language.toLowerCase();
   var haystack=[story.title,story.summary,story.category,story.username,story.language].concat(story.tags||[]).join(" ").toLocaleLowerCase();
   return categoryMatch&&languageMatch&&(!localQuery||localQuery.split(" ").every(function(term){return haystack.indexOf(term)!==-1;}));
  });
  if(sort==="title")local.sort(function(x,y){return x.title.localeCompare(y.title);});
  else if(sort==="oldest")local.reverse();
  var localPage=local.slice(start,start+pageSize+1),localHasMore=localPage.length>pageSize;
  localPage=localPage.slice(0,pageSize);localPage.hasMore=localHasMore;return localPage;
 }
 var q=String(query||"").normalize("NFKC").split(String.fromCharCode(92)).join(" ").replace(/[%,()]/g," ")
  .replace(new RegExp("[^\\p{L}\\p{N}\\p{M}\\s-]","gu")," ").replace(new RegExp("\\s+","g")," ").trim().slice(0,80);
 var terms=q.split(" ").filter(Boolean).slice(0,6),ascending=sort==="oldest",windowSize=Math.min(1000,start+pageSize+1);
 var base=function(){
  var request=db.from("aurelis_stories").select("id,title,summary,category,published_at,author_id,cover_url,tags,language,completion_status").eq("status","published");
  if(category)request=request.eq("category",category);if(language)request=request.eq("language",language);
  if(sort==="title")request=request.order("title",{ascending:true});else request=request.order("published_at",{ascending:ascending});
  return request.limit(windowSize);
 };
 var stories=[];
 if(terms.length){
  var storyFilters=[];terms.forEach(function(term){
   storyFilters.push("title.ilike.%"+term+"%","summary.ilike.%"+term+"%","category.ilike.%"+term+"%","language.ilike.%"+term+"%","tags.ov.{"+term+"}");
  });
  var direct=await base().or(storyFilters.join(","));if(direct.error)throw direct.error;
  stories=direct.data||[];var seen={};stories.forEach(function(story){seen[story.id]=true;});
  var profileFilters=[];terms.forEach(function(term){profileFilters.push("username.ilike.%"+term+"%","display_name.ilike.%"+term+"%");});
  var people=await db.from("aurelis_profiles").select("id").or(profileFilters.join(",")).limit(50);if(people.error)throw people.error;
  var personIds=(people.data||[]).map(function(profile){return profile.id;});
  if(personIds.length){
   var byAuthor=await base().in("author_id",personIds);if(byAuthor.error)throw byAuthor.error;
   (byAuthor.data||[]).forEach(function(story){if(!seen[story.id]){stories.push(story);seen[story.id]=true;}});
  }
  if(sort==="title")stories.sort(function(x,y){return (x.title||"").localeCompare(y.title||"");});
  else stories.sort(function(x,y){return (new Date(x.published_at||0)-new Date(y.published_at||0))*(ascending?1:-1);});
 }else{var all=await base();if(all.error)throw all.error;stories=all.data||[];}
 if(!stories.length){stories.hasMore=false;return stories;}
 var ids=Array.from(new Set(stories.map(function(story){return story.author_id;})));
 var profiles=await db.from("aurelis_profiles").select("id,username,display_name,avatar_url").in("id",ids);if(profiles.error)throw profiles.error;
 var byId={};(profiles.data||[]).forEach(function(profile){byId[profile.id]=profile;});
 stories.forEach(function(story){story.aurelis_profiles=byId[story.author_id]||null;});
 var pageRows=stories.slice(start,start+pageSize+1),hasMore=pageRows.length>pageSize,page=pageRows.slice(0,pageSize);page.hasMore=hasMore;return page;
}
function partnerCard(){
 var card=make("article","platform-partner-card");
 card.setAttribute("aria-label","Featured community partner: The Quiet Scribe");
 var mark=make("div","platform-partner-mark","✦");mark.setAttribute("aria-hidden","true");
 var copy=make("div","platform-partner-copy");
 copy.appendChild(make("p","platform-partner-kicker","FEATURED COMMUNITY PARTNER · EXTERNAL WEBSITE"));
 copy.appendChild(make("h2","","The Quiet Scribe"));
 copy.appendChild(make("p","","A quiet place for thoughts that have nowhere else to go. Write, think, read, and speak freely."));
 var link=make("a","platform-partner-link","Enter the Quiet ↗");
 link.href="https://the-quiet-scribe.pages.dev/";link.target="_blank";link.rel="noopener noreferrer";
 copy.appendChild(link);card.append(mark,copy);return card;
}
async function loadLibrary(){
 var host=$("library-community-stories");if(!host)return;
 if(!configured){messageBox(host,"Community stories will appear here after AURELIS Cloud is connected. The founding shelves above remain open.");return;}
 try{
  var stories=await fetchPublished("",9);host.replaceChildren();
  if(!stories.length){messageBox(host,"The community shelf is waiting for its first published story.");return;}
  stories.forEach(function(story){host.appendChild(storyCard(story,false));});
 }catch(e){messageBox(host,"Community stories could not load right now.");console.error(e);}
}
async function loadHome(){
 var input=$("home-search"),form=$("home-search-form");
 if(form)form.addEventListener("submit",function(e){e.preventDefault();location.href="discover.html?q="+encodeURIComponent(input?input.value.trim():"");});
 var host=$("community-stories");
 if(!configured){if(host)messageBox(host,"Community publishing is being connected. The existing AURELIS shelves are still open.");return;}
 try{
  var stories=await fetchPublished("",6);
  if(host){host.replaceChildren();if(!stories.length)messageBox(host,"No community stories yet. Be the first to publish one.");else stories.forEach(function(s){host.appendChild(storyCard(s,false));});}
  var count=$("community-count");if(count)count.textContent=String(stories.length);
 }catch(e){if(host)messageBox(host,"Community stories could not load right now.");console.error(e);}
}
async function loadDiscover(){
 var input=$("discover-search"),host=$("discover-results"),count=$("discover-count");if(!input||!host)return;
 var genre=$("discover-genre"),sort=$("discover-sort"),language=$("discover-language"),clear=$("discover-clear"),loadMore=$("discover-load-more"),timer=0,requestNumber=0;
 var pageSize=24,pageOffset=0,isLoading=false,params=new URLSearchParams(location.search);
 var initialGenre=params.get("genre")||"",initialLanguage=params.get("language")||"",initialSort=params.get("sort")||"newest";
 input.value=params.get("q")||"";
 if(genre&&Array.prototype.some.call(genre.options,function(o){return o.value===initialGenre;}))genre.value=initialGenre;
 if(language&&Array.prototype.some.call(language.options,function(o){return o.value===initialLanguage;}))language.value=initialLanguage;
 if(sort&&Array.prototype.some.call(sort.options,function(o){return o.value===initialSort;}))sort.value=initialSort;
 function updateUrl(q,category,lang,order){
  var next=new URLSearchParams();if(q)next.set("q",q);if(category)next.set("genre",category);if(lang)next.set("language",lang);if(order&&order!=="newest")next.set("sort",order);
  var search=next.toString();history.replaceState(null,"",location.pathname+(search?"?"+search:""));
 }
 async function run(reset){
  reset=reset!==false;if(isLoading&&!reset)return;
  var requestId=++requestNumber,q=input.value.trim(),category=genre?genre.value:"",order=sort?sort.value:"newest",lang=language?language.value:"";
  if(reset){pageOffset=0;host.replaceChildren();updateUrl(q,category,lang,order);}
  isLoading=true;if(loadMore){loadMore.disabled=true;loadMore.textContent="Loading…";}if(reset)messageBox(host,"Finding stories…");
  try{
   var stories=await fetchPublished(q,pageSize,category,order,lang,pageOffset);if(requestId!==requestNumber)return;
   var partnerSearch=/quiet|scribe|journal|thought|silence/i.test(q),oldPromo=host.querySelector(".platform-partner-card");if(oldPromo)oldPromo.remove();
   if(reset)host.replaceChildren();
   if(partnerSearch){var promoted=partnerCard();if(host.firstChild)host.insertBefore(promoted,host.firstChild);else host.appendChild(promoted);}
   if(!stories.length&&reset)host.appendChild(make("p","platform-empty",q||category||lang?"No stories matched these filters. Try another search or clear the filters.":"The community shelf is waiting for its first story."));
   else stories.forEach(function(story){host.appendChild(storyCard(story,false));});
   pageOffset+=stories.length;if(!partnerSearch)host.appendChild(partnerCard());
   if(count)count.textContent=pageOffset+" "+(pageOffset===1?"story":"stories")+" shown · 1 featured partner";
   if(loadMore){loadMore.hidden=!stories.hasMore;loadMore.disabled=false;loadMore.textContent="Load more stories";}
   status("discover-status","","");isLoading=false;
  }catch(error){
   if(requestId!==requestNumber)return;if(reset)host.replaceChildren();
   host.appendChild(make("p","platform-empty","Community search is temporarily unavailable. The featured partner is still here."));
   if(!host.querySelector(".platform-partner-card"))host.appendChild(partnerCard());
   if(count)count.textContent="Search temporarily unavailable · 1 featured partner";
   if(loadMore){loadMore.hidden=true;loadMore.disabled=false;loadMore.textContent="Load more stories";}
   status("discover-status","Search is temporarily unavailable. Please try again later.","error");console.error("AURELIS discovery search:",error);isLoading=false;
  }
 }
 function refresh(){clearTimeout(timer);timer=setTimeout(function(){run(true);},180);}
 input.addEventListener("input",refresh);if(genre)genre.addEventListener("change",function(){run(true);});
 if(language)language.addEventListener("change",function(){run(true);});if(sort)sort.addEventListener("change",function(){run(true);});
 if(loadMore)loadMore.addEventListener("click",function(){if(!isLoading)run(false);});
 document.querySelectorAll("[data-genre]").forEach(function(button){button.addEventListener("click",function(){
  var value=button.getAttribute("data-genre")||"";if(genre)genre.value=value;
  document.querySelectorAll("[data-genre]").forEach(function(item){item.classList.toggle("active",item===button);});run(true);
 });});
 if(clear)clear.addEventListener("click",function(){input.value="";if(genre)genre.value="";if(language)language.value="";if(sort)sort.value="newest";
  document.querySelectorAll("[data-genre]").forEach(function(item){item.classList.toggle("active",item.getAttribute("data-genre")==="");});run(true);input.focus();});
 document.addEventListener("keydown",function(event){if(event.key==="/"&&!/input|textarea|select/i.test(document.activeElement&&document.activeElement.tagName||"")){event.preventDefault();input.focus();}});
 document.querySelectorAll("[data-genre]").forEach(function(item){item.classList.toggle("active",item.getAttribute("data-genre")===(genre?genre.value:""));});run(true);
}

function getLocalGoogleProfile(){
 try{
  if(localStorage.getItem("quietScribeMode")!=="google")return null;
  var profile=JSON.parse(localStorage.getItem("quietScribeGoogleProfile")||"null");
  return profile&&profile.sub?profile:null;
 }catch(e){return null;}
}
function localProfileKey(sub){return "aurelis:local-profile:v1:"+sub;}
function localDraftKey(sub){return "aurelis:local-author-drafts:v1:"+sub;}
function getLocalProfile(){
 var google=getLocalGoogleProfile();if(!google)return null;
 try{
  var stored=JSON.parse(localStorage.getItem(localProfileKey(google.sub))||"null");
  if(stored)return Object.assign({},google,stored);
 }catch(e){}
 var raw=String(google.name||google.email||"writer").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"").slice(0,18)||"writer";
 var generated={sub:google.sub,name:google.name||"AURELIS Writer",email:google.email||"",picture:google.picture||"",display_name:google.name||"AURELIS Writer",username:raw+"_"+String(Math.floor(1000+Math.random()*9000)),bio:""};
 saveLocalProfile(generated);return generated;
}
function saveLocalProfile(profile){
 localStorage.setItem(localProfileKey(profile.sub),JSON.stringify({
  display_name:profile.display_name,username:profile.username,bio:profile.bio||""
 }));
}
function getLocalDrafts(sub){
 try{var drafts=JSON.parse(localStorage.getItem(localDraftKey(sub))||"[]");return Array.isArray(drafts)?drafts:[];}
 catch(e){return [];}
}
function saveLocalDrafts(sub,drafts){
 localStorage.setItem(localDraftKey(sub),JSON.stringify(drafts));
}
function loadLocalMyId(){
 var app=$("my-id-app"),profile=getLocalProfile();
 if(!profile){show("my-id-gate",true);show("my-id-app",false);status("my-id-status","Sign in with Google first. You can explore AURELIS without an account, but your personal ID needs a sign-in.","warning");return;}
 show("my-id-gate",false);show("my-id-app",true);
 setText("my-id-name",profile.display_name||profile.name);
 setText("my-id-handle","@"+profile.username+" · LOCAL ID");
 var avatar=$("my-id-avatar");
 if(avatar){avatar.replaceChildren();if(profile.picture){var image=make("img","");image.src=profile.picture;image.alt="";avatar.appendChild(image);}else avatar.textContent=(profile.display_name||"A").charAt(0).toUpperCase();}
 $("profile-display-name").value=profile.display_name||profile.name||"";
 $("profile-username").value=profile.username||"";
 $("profile-bio").value=profile.bio||"";
 var drafts=getLocalDrafts(profile.sub).slice().sort(function(a,b){return (b.updated_at||0)-(a.updated_at||0);});
 var shelfKey="aurelis:v2:shelf",progressKey="aurelis:v2:progress";
 var shelf=Array.isArray(aurelisReadLocal(shelfKey,[]))?aurelisReadLocal(shelfKey,[]):[];
 var progress=aurelisReadLocal(progressKey,{})||{};
 var publicCount=drafts.filter(function(d){return d.status==="published";}).length;
 setText("my-id-stats",drafts.length+" drafts · "+shelf.length+" saved · "+Object.keys(progress).length+" reading");
 var host=$("my-id-stories"),filter=$("my-id-draft-filter");
 function exportFile(name,data){
  var blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json;charset=utf-8"});
  var url=URL.createObjectURL(blob),a=make("a","");
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(url);},1000);
 }
 function saveDraftList(next){saveLocalDrafts(profile.sub,next);drafts=next.slice().sort(function(a,b){return (b.updated_at||0)-(a.updated_at||0);});renderDrafts();}
 function renderDrafts(){
  if(!host)return;host.replaceChildren();
  var query=filter?filter.value.trim().toLowerCase():"";
  var visible=drafts.filter(function(d){return !query||[d.title,d.summary,d.category,(d.tags||[]).join(" ")].join(" ").toLowerCase().indexOf(query)!==-1;});
  if(!visible.length){messageBox(host,query?"No drafts match that filter.":"Your writing shelf is empty. Start your first story.");return;}
  visible.forEach(function(d){
   var row=make("div","platform-my-story platform-draft-management"),copy=make("div","platform-draft-copy");
   if(d.cover_data_url){var cover=make("img","platform-draft-thumb");cover.src=d.cover_data_url;cover.alt="";row.appendChild(cover);}
   var words=(d.chapters||[]).reduce(function(total,ch){return total+String(ch.content||"").trim().split(/\s+/).filter(Boolean).length;},0);
   copy.append(make("strong","",d.title||"Untitled draft"),make("small","",String(d.category||"Fiction")+" · "+words+" words · "+new Date(d.updated_at||Date.now()).toLocaleDateString()));
   var actions=make("div","platform-my-actions");
   var edit=make("a","platform-link","Continue");edit.href="write.html?local="+encodeURIComponent(d.id);
   var exportButton=make("button","platform-link","Export");exportButton.type="button";exportButton.onclick=function(){exportFile((d.title||"aurelis-draft").toLowerCase().replace(/[^a-z0-9]+/g,"-")+".json",{format:"aurelis-draft",version:1,draft:d});};
   var duplicate=make("button","platform-link","Duplicate");duplicate.type="button";duplicate.onclick=function(){
    var copy=JSON.parse(JSON.stringify(d));copy.id="local_"+Date.now().toString(36)+"_"+Math.random().toString(36).slice(2,7);copy.title=(d.title||"Untitled story")+" (copy)";copy.status="draft";copy.updated_at=Date.now();
    var next=drafts.slice();next.unshift(copy);saveDraftList(next);status("local-backup-status","Draft duplicated. Edit the copy without changing the original.","success");
   };
   var remove=make("button","platform-link platform-danger-link","Delete");remove.type="button";remove.onclick=function(){
    if(!window.confirm("Delete this local draft? This cannot be undone unless you exported a backup."))return;
    saveDraftList(drafts.filter(function(item){return item.id!==d.id;}));
    status("local-backup-status","Draft deleted from this device.","success");
   };
   actions.append(edit,exportButton,duplicate,remove);row.append(copy,actions);host.appendChild(row);
  });
 }
 if(filter)filter.oninput=renderDrafts;
 var idNav=document.querySelector(".platform-id-subnav");
 if(idNav){
  var links=Array.prototype.slice.call(idNav.querySelectorAll("a"));
  function markIdSection(){var hash=location.hash||"#my-id-stories-panel";links.forEach(function(link){var active=link.getAttribute("href")===hash;link.classList.toggle("active",active);if(active)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current");});}
  links.forEach(function(link){link.addEventListener("click",function(){markIdSection();});});
  window.addEventListener("hashchange",markIdSection);markIdSection();
 }
 renderDrafts();

 function localWorks(){
  return [
   {id:"closest-stranger",title:"The Closest Stranger",author:"Anushka",kind:"Fiction",href:"the-closest-stranger.html"},
   {id:"final-act",title:"The Final Act",author:"Raushan Raj",kind:"Poetry",href:"poetry.html#final-act-title"},
   {id:"miracle-chosen",title:"The Miracle of Being Chosen",author:"Raushan Raj",kind:"Ideas",href:"ideas.html#the-miracle-of-being-chosen"}
  ];
 }
 function renderSaved(){
  var area=$("my-id-saved");if(!area)return;area.replaceChildren();
  var works=localWorks().filter(function(work){return shelf.indexOf(work.id)!==-1;});
  if(!works.length){messageBox(area,"Your saved shelf is empty. Use the Save button beside a story in the Library.");return;}
  works.forEach(function(work){
   var row=make("div","platform-my-story"),copy=make("div","");
   copy.append(make("strong","",work.title),make("small","",work.kind+" · "+work.author));
   var actions=make("div","platform-my-actions"),open=make("a","platform-link","Open");open.href=work.href;
   var remove=make("button","platform-link platform-danger-link","Remove");remove.type="button";remove.onclick=function(){
    shelf=shelf.filter(function(id){return id!==work.id;});aurelisWriteLocal(shelfKey,shelf);renderSaved();setStats();
   };
   actions.append(open,remove);row.append(copy,actions);area.appendChild(row);
  });
 }
 function renderProgress(){
  var area=$("my-id-progress");if(!area)return;area.replaceChildren();
  var works=localWorks().filter(function(work){return progress[work.id]&&Number(progress[work.id].percent)>0;});
  works.sort(function(a,b){return (progress[b.id].updated||0)-(progress[a.id].updated||0);});
  if(!works.length){messageBox(area,"Your reading progress will appear here as you read the original AURELIS stories.");return;}
  works.forEach(function(work){
   var state=progress[work.id],row=make("div","platform-my-story"),copy=make("div","");
   copy.append(make("strong","",work.title),make("small","",Math.round(state.percent)+"% read · "+new Date(state.updated||Date.now()).toLocaleDateString()));
   var link=make("a","platform-link","Continue reading");link.href=work.href;row.append(copy,link);area.appendChild(row);
  });
 }
 function setStats(){setText("my-id-stats",drafts.length+" drafts · "+shelf.length+" saved · "+Object.keys(progress).length+" reading");}
 renderSaved();renderProgress();
 var following=$("my-id-following");if(following)messageBox(following,"Following writers across devices will be available when AURELIS Cloud is connected.");
 var profileLink=$("public-profile-link");
 if(profileLink){profileLink.href="#";profileLink.setAttribute("aria-disabled","true");profileLink.textContent="Public profile unlocks after cloud setup";}
 var copyProfile=$("copy-profile-link");if(copyProfile){copyProfile.disabled=true;copyProfile.textContent="Cloud setup required";}
 var photoInput=$("profile-avatar-file");if(photoInput)photoInput.disabled=true;
 var photoLabels=document.querySelectorAll('label[for="profile-avatar-file"]');photoLabels.forEach(function(label){label.hidden=true;});
 var note=make("aside","platform-local-notice");
 note.append(make("strong","","LOCAL AUTHOR ID · THIS DEVICE"),make("p","","Your profile, drafts, saved shelf and reading progress are stored in this browser. Export a backup before clearing browser data or changing devices. Public profiles and cloud sync activate after AURELIS Cloud is connected."));
 var hero=app.querySelector(".platform-my-hero");
 if(hero&&!$("local-id-notice")){note.id="local-id-notice";hero.insertAdjacentElement("afterend",note);}
 var form=$("profile-form");
 if(form)form.onsubmit=function(event){
  event.preventDefault();
  var display=$("profile-display-name").value.trim(),username=$("profile-username").value.trim().toLowerCase(),bio=$("profile-bio").value.trim();
  if(display.length<2||!/^[a-z0-9_]{3,24}$/.test(username)){status("profile-status","Use a display name of at least 2 characters and a username with 3–24 letters, numbers or underscores.","error");return;}
  profile.display_name=display;profile.username=username;profile.bio=bio;saveLocalProfile(profile);
  setText("my-id-name",display);setText("my-id-handle","@"+username+" · LOCAL ID");
  status("profile-status","Local author profile saved on this device. It is not public yet.","success");
 };
 var exportAll=$("export-local-backup");
 if(exportAll)exportAll.onclick=function(){
  var backup={format:"aurelis-local-backup",version:1,exportedAt:new Date().toISOString(),profile:{display_name:profile.display_name,username:profile.username,bio:profile.bio},drafts:getLocalDrafts(profile.sub),shelf:shelf,progress:progress};
  exportFile("aurelis-backup-"+(profile.username||"writer")+".json",backup);
  status("local-backup-status","Your AURELIS backup has been exported. Keep the file somewhere safe.","success");
 };
 var importInput=$("import-local-backup");
 if(importInput)importInput.onchange=async function(){
  var file=importInput.files&&importInput.files[0];if(!file)return;
  if(file.size>8*1024*1024){status("local-backup-status","Backup is larger than 8 MB. Export smaller draft files separately.","error");importInput.value="";return;}
  try{
   var backup=JSON.parse(await file.text());
   if(!backup||backup.format!=="aurelis-local-backup"||backup.version!==1||!Array.isArray(backup.drafts))throw new Error("This is not a supported AURELIS backup file.");
   if(backup.drafts.length>300)throw new Error("This backup contains too many drafts.");
   var existing=getLocalDrafts(profile.sub),map={};
   existing.forEach(function(d){map[d.id]=d;});
   backup.drafts.forEach(function(d){
    if(!d||typeof d!=="object"||typeof d.title!=="string"||!Array.isArray(d.chapters))return;
    var safe=Object.assign({},d);
    if(!safe.id||map[safe.id])safe.id="import_"+Date.now().toString(36)+"_"+Math.random().toString(36).slice(2,8);
    safe.status="draft";safe.storage="local";safe.updated_at=Date.now();
    map[safe.id]=safe;
   });
   var imported=Object.keys(map).map(function(key){return map[key];});
   saveLocalDrafts(profile.sub,imported);drafts=imported;renderDrafts();
   if(Array.isArray(backup.shelf)){
    shelf=Array.from(new Set(shelf.concat(backup.shelf.filter(function(id){return ["closest-stranger","final-act","miracle-chosen"].indexOf(id)!==-1;}))));
    aurelisWriteLocal(shelfKey,shelf);renderSaved();
   }
   if(backup.progress&&typeof backup.progress==="object"){
    Object.keys(backup.progress).forEach(function(id){if(["closest-stranger","final-act","miracle-chosen"].indexOf(id)!==-1)progress[id]=backup.progress[id];});
    aurelisWriteLocal(progressKey,progress);renderProgress();
   }
   setStats();status("local-backup-status","Backup restored. "+backup.drafts.length+" draft entries were checked and merged.","success");
  }catch(error){status("local-backup-status",error.message||"Could not import this backup.","error");}
  importInput.value="";
 };
}
function aurelisReadLocal(key,fallback){
 try{var value=localStorage.getItem(key);return value===null?fallback:JSON.parse(value);}catch(e){return fallback;}
}
function aurelisWriteLocal(key,value){
 try{localStorage.setItem(key,JSON.stringify(value));return true;}catch(e){return false;}
}
async function loadMyId(){
 var gate=$("my-id-gate"),app=$("my-id-app");
 if(!configured){loadLocalMyId();return;}
 try{
  var user=await getUser();
  if(!user){show("my-id-gate",true);show("my-id-app",false);return;}
  show("my-id-gate",false);show("my-id-app",true);
  var profile=await ensureProfile(user);
  setText("my-id-name",profile.display_name);setText("my-id-handle","@"+profile.username);
  var avatar=$("my-id-avatar");
  if(avatar){
   avatar.replaceChildren();
   if(profile.avatar_url){var photo=make("img","");photo.src=profile.avatar_url;photo.alt=profile.display_name+" profile photo";avatar.appendChild(photo);}
   else avatar.textContent=(profile.display_name||"A").trim().charAt(0).toUpperCase();
  }
  $("profile-display-name").value=profile.display_name||"";
  $("profile-username").value=profile.username||"";
  $("profile-bio").value=profile.bio||"";
  var storiesResult=await db.from("aurelis_stories").select("id,title,summary,category,status,updated_at,cover_url").eq("author_id",user.id).order("updated_at",{ascending:false});
  if(storiesResult.error)throw storiesResult.error;
  var stories=storiesResult.data||[];
  var draftCount=stories.filter(function(s){return s.status==="draft";}).length;
  var pubCount=stories.filter(function(s){return s.status==="published";}).length;
  var shelfResult=await db.from("aurelis_shelf").select("story_id,saved_at").eq("user_id",user.id).order("saved_at",{ascending:false}).limit(30);
  if(shelfResult.error)throw shelfResult.error;
  var shelfRows=shelfResult.data||[];
  var progressResult=await db.from("aurelis_reading_progress").select("story_id,chapter_index,progress_percent,updated_at").eq("user_id",user.id).order("updated_at",{ascending:false}).limit(12);
  if(progressResult.error)throw progressResult.error;
  var followResult=await db.from("aurelis_follows").select("author_id,created_at").eq("follower_id",user.id).order("created_at",{ascending:false});
  if(followResult.error)throw followResult.error;
  setText("my-id-stats",pubCount+" published · "+draftCount+" drafts · "+shelfRows.length+" saved · "+followResult.data.length+" following");
  var storyHost=$("my-id-stories");storyHost.replaceChildren();
  if(!stories.length)messageBox(storyHost,"Your author shelf is empty. Start with your first story.");
  stories.forEach(function(s){
   var row=make("div","platform-my-story");
   var copy=make("div","");
   copy.append(make("strong","",s.title),make("small","",s.category+" · "+(s.status==="published"?"Public":"Private draft")));
   var actions=make("div","platform-my-actions");
   var edit=make("a","platform-link",s.status==="published"?"Edit story":"Continue draft");edit.href="write.html?id="+encodeURIComponent(s.id);actions.appendChild(edit);
   if(s.status==="published"){var read=make("a","platform-link","Read");read.href=storyUrl(s.id);actions.appendChild(read);}
   row.append(copy,actions);storyHost.appendChild(row);
  });
  var savedHost=$("my-id-saved");if(savedHost){
   savedHost.replaceChildren();
   if(!shelfRows.length)messageBox(savedHost,"Your saved shelf is empty. Save a story while reading to keep it here.");
   else{
    var ids=shelfRows.map(function(s){return s.story_id;});
    var savedStories=await db.from("aurelis_stories").select("id,title,summary,category,status").in("id",ids).eq("status","published");
    if(savedStories.error)throw savedStories.error;
    var savedMap={};(savedStories.data||[]).forEach(function(s){savedMap[s.id]=s;});
    shelfRows.forEach(function(item){
     var s=savedMap[item.story_id];if(!s)return;
     var row=make("div","platform-my-story"),copy=make("div","");
     copy.append(make("strong","",s.title),make("small","",s.category+" · Saved "+new Date(item.saved_at).toLocaleDateString()));
     var link=make("a","platform-link","Open");link.href=storyUrl(s.id);row.append(copy,link);savedHost.appendChild(row);
    });
   }
  }
  var progressHost=$("my-id-progress");if(progressHost){
   progressHost.replaceChildren();
   if(!progressResult.data||!progressResult.data.length)messageBox(progressHost,"Your reading history will appear here as you read community stories.");
   else{
    var pids=progressResult.data.map(function(p){return p.story_id;});
    var pStories=await db.from("aurelis_stories").select("id,title,category,status").in("id",pids).eq("status","published");
    if(pStories.error)throw pStories.error;
    var pMap={};(pStories.data||[]).forEach(function(s){pMap[s.id]=s;});
    progressResult.data.forEach(function(progress){
     var s=pMap[progress.story_id];if(!s)return;
     var row=make("div","platform-my-story"),copy=make("div","");
     copy.append(make("strong","",s.title),make("small","",s.category+" · "+progress.progress_percent+"% read"));
     var link=make("a","platform-link","Resume");link.href=storyUrl(s.id)+"&chapter="+progress.chapter_index;
     row.append(copy,link);progressHost.appendChild(row);
    });
   }
  }
  var followingHost=$("my-id-following");
  if(followingHost){
   followingHost.replaceChildren();
   var followingRows=followResult.data||[];
   if(!followingRows.length)messageBox(followingHost,"You are not following any writers yet. Open an author's profile and tap Follow.");
   else{
    var followingIds=followingRows.map(function(row){return row.author_id;});
    var followingProfiles=await db.from("aurelis_profiles").select("id,username,display_name").in("id",followingIds);
    if(followingProfiles.error)throw followingProfiles.error;
    followingProfiles.data.forEach(function(person){
     var row=make("div","platform-my-story"),copy=make("div","");
     copy.append(make("strong","",person.display_name),make("small","","@"+person.username));
     var actions=make("div","platform-my-actions"),open=make("a","platform-link","View profile");
     open.href="profile.html?u="+encodeURIComponent(person.username);
     var unfollow=make("button","platform-link","Unfollow");unfollow.type="button";
     unfollow.addEventListener("click",async function(){
      var removed=await db.from("aurelis_follows").delete().eq("follower_id",user.id).eq("author_id",person.id);
      if(removed.error){status("profile-status",removed.error.message,"error");return;}
      row.remove();
      status("profile-status","You unfollowed @"+person.username+".","success");
     });
     actions.append(open,unfollow);row.append(copy,actions);followingHost.appendChild(row);
    });
   }
  }
  var profileLink=$("public-profile-link");
  var publicProfileUrl=new URL("profile.html?u="+encodeURIComponent(profile.username),location.href).href;
  if(profileLink)profileLink.href=publicProfileUrl;
  var copyProfile=$("copy-profile-link");
  if(copyProfile)copyProfile.onclick=async function(){
   try{
    await navigator.clipboard.writeText(publicProfileUrl);
    status("profile-status","Your public author ID link has been copied.","success");
   }catch(copyError){
    status("profile-status","Copy is unavailable here. Your public link is: "+publicProfileUrl,"warning");
   }
  };
  var profileForm=$("profile-form");
  if(profileForm)profileForm.onsubmit=async function(e){
   e.preventDefault();status("profile-status","Saving profile…");
   var display=$("profile-display-name").value.trim(),username=$("profile-username").value.trim().toLowerCase(),bio=$("profile-bio").value.trim();
   if(display.length<2||!/^[a-z0-9_]{3,24}$/.test(username)){status("profile-status","Use a display name (2+ characters) and a username with 3–24 letters, numbers or underscores.","error");return;}
   var saved=await db.from("aurelis_profiles").update({display_name:display,username:username,bio:bio,updated_at:new Date().toISOString()}).eq("id",user.id).select().single();
   if(saved.error){status("profile-status",saved.error.code==="23505"?"That username is already taken. Try another one.":saved.error.message,"error");return;}
   setText("my-id-name",display);setText("my-id-handle","@"+username);if(profileLink)profileLink.href="profile.html?u="+encodeURIComponent(username);
   status("profile-status","Your author ID has been updated.","success");
  };
  var avatarInput=$("profile-avatar-file");
  if(avatarInput)avatarInput.onchange=async function(){
   var file=avatarInput.files&&avatarInput.files[0];if(!file)return;
   if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>3*1024*1024){status("profile-status","Choose a JPG, PNG or WebP image under 3 MB.","error");avatarInput.value="";return;}
   status("profile-status","Uploading profile photo…");
   var ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";
   var path=user.id+"/profile-"+Date.now()+"."+ext;
   var upload=await db.storage.from("aurelis-covers").upload(path,file,{upsert:true,contentType:file.type});
   if(upload.error){status("profile-status",upload.error.message,"error");return;}
   var url=db.storage.from("aurelis-covers").getPublicUrl(path).data.publicUrl;
   var changed=await db.from("aurelis_profiles").update({avatar_url:url,updated_at:new Date().toISOString()}).eq("id",user.id);
   if(changed.error){status("profile-status",changed.error.message,"error");return;}
   profile.avatar_url=url;
   if(avatar){avatar.replaceChildren();var img=make("img","");img.src=url;img.alt=profile.display_name+" profile photo";avatar.appendChild(img);}
   status("profile-status","Profile photo updated.","success");
  };
 }catch(e){show("my-id-gate",true);show("my-id-app",false);status("my-id-status","Could not load your author ID: "+e.message,"error");console.error(e);}
}
function loadLocalWriter(){
 var profile=getLocalProfile();
 if(!profile){show("writer-gate",true);show("writer-app",false);status("writer-gate-status","Sign in with Google to open your private writing desk. Local drafts stay on this device until cloud publishing is configured.","warning");return;}
 show("writer-gate",false);show("writer-app",true);
 setText("writer-author-name",(profile.display_name||profile.name)+" · @"+profile.username);
 var avatar=$("writer-avatar");if(avatar){avatar.textContent=(profile.display_name||"W").charAt(0).toUpperCase();}
 var notice=make("aside","platform-local-notice");
 notice.append(make("strong","","LOCAL WRITING MODE"),make("p","","You can prepare stories, save private drafts and keep an optimised cover on this device. Public publishing, cloud backups and synced cover uploads activate after AURELIS Cloud is connected."));
 var hero=$("writer-app").querySelector(".platform-author-strip");
 if(hero&&!$("local-writer-notice")){notice.id="local-writer-notice";hero.insertAdjacentElement("afterend",notice);}
 var params=new URLSearchParams(location.search),localId=params.get("local")||"",all=getLocalDrafts(profile.sub);
 var current=all.find(function(d){return d.id===localId;})||null,localCoverData=current&&current.cover_data_url?current.cover_data_url:"";
 var chapters=current&&Array.isArray(current.chapters)&&current.chapters.length?current.chapters.map(function(ch){return {title:ch.title||"",content:ch.content||""};}):[{title:"Chapter 1",content:""}];
 $("writer-story-id").value=localId;
 if(current){
  $("writer-title").value=current.title||"";$("writer-summary").value=current.summary||"";
  $("writer-category").value=current.category||"Fiction";$("writer-tags").value=(current.tags||[]).join(", ");
  $("writer-language").value=current.language||"English";$("writer-completion").value=current.completion_status||"Ongoing";
  $("writer-rating").value=current.content_rating||"Teen";
  $("writer-original-confirm").checked=!!current.original_confirmed;
  document.querySelectorAll('input[name="writer-note"]').forEach(function(input){input.checked=(current.content_notes||[]).indexOf(input.value)!==-1;});
  setText("writer-form-label","LOCAL PRIVATE DRAFT");setText("writer-save-state","Saved on this device");
 }else setText("writer-save-state","Not saved yet · Local mode");
 function countWords(text){return (String(text||"").trim().match(/\S+/g)||[]).length;}
 function showLocalCover(source){var preview=$("writer-cover-preview");if(!preview)return;preview.replaceChildren();if(source){var image=make("img","");image.src=source;image.alt="Local story cover";preview.appendChild(image);}else preview.append(make("span","","✦"),make("small","","ADD COVER"));}
 showLocalCover(localCoverData);
 function readChapters(){
  return Array.prototype.slice.call($("writer-chapters").querySelectorAll(".platform-chapter-card")).map(function(card,index){
   return {title:card.querySelector(".platform-chapter-title").value.trim()||("Chapter "+(index+1)),content:card.querySelector(".platform-chapter-content").value};
  });
 }
 function paintCount(){
  var total=readChapters().reduce(function(n,ch){return n+countWords(ch.content);},0);
  setText("writer-word-count",total+" words · "+Math.max(1,Math.ceil(total/220))+" min read");
 }
 function checkList(){
  var data=readChapters(),tests=[["check-title",$("writer-title").value.trim().length>=3],["check-summary",$("writer-summary").value.trim().length>=20],["check-chapter",data.length&&data[0].content.trim().length>=30],["check-credit",$("writer-original-confirm").checked]];
  tests.forEach(function(test){var node=$(test[0]);if(node){node.classList.toggle("is-done",!!test[1]);var mark=node.querySelector("b");if(mark)mark.textContent=test[1]?"✓":"○";}});
 }
 function drawChapters(){
  var host=$("writer-chapters");host.replaceChildren();
  chapters.forEach(function(ch,index){
   var card=make("section","platform-chapter-card"),top=make("div","platform-chapter-card-top");
   top.append(make("strong","","CHAPTER "+(index+1)));
   var remove=make("button","platform-chapter-remove","Remove");remove.type="button";remove.disabled=chapters.length===1;
   remove.onclick=function(){chapters=readChapters();chapters.splice(index,1);if(!chapters.length)chapters=[{title:"Chapter 1",content:""}];drawChapters();};
   top.appendChild(remove);
   var label=make("label","","Chapter title"),title=make("input","platform-chapter-title");title.value=ch.title||("Chapter "+(index+1));title.maxLength=100;label.appendChild(title);
   var textLabel=make("label","","Chapter text"),content=make("textarea","platform-chapter-content");content.rows=12;content.value=ch.content||"";content.placeholder="Write your chapter…";textLabel.appendChild(content);
   var foot=make("div","platform-chapter-card-foot"),word=make("small","platform-chapter-words",countWords(ch.content)+" words");foot.append(word,make("small","","Private local draft"));
   title.oninput=checkList;content.oninput=function(){word.textContent=countWords(content.value)+" words";paintCount();checkList();};
   card.append(top,label,textLabel,foot);host.appendChild(card);
  });
  paintCount();checkList();
 }
 drawChapters();
 $("writer-add-chapter").onclick=function(){
  chapters=readChapters();if(chapters.length>=100){status("writer-status","Maximum 100 chapters reached.","error");return;}
  chapters.push({title:"Chapter "+(chapters.length+1),content:""});drawChapters();
 };
 $("writer-title").oninput=checkList;
 $("writer-summary").oninput=function(){setText("writer-summary-count",this.value.length+" / 500");checkList();};
 $("writer-original-confirm").onchange=checkList;
 $("writer-cover-file").onchange=function(){
  var file=this.files&&this.files[0];if(!file)return;
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>3*1024*1024){status("writer-cover-status","Choose a JPG, PNG or WebP image under 3 MB.","error");this.value="";return;}
  var reader=new FileReader();reader.onload=function(){
   var image=new Image();image.onload=function(){
    var scale=Math.min(1,900/Math.max(image.width,image.height)),canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
    var context=canvas.getContext("2d");context.drawImage(image,0,0,canvas.width,canvas.height);
    try{localCoverData=canvas.toDataURL("image/webp",.78);}catch(e){localCoverData=reader.result;}
    showLocalCover(localCoverData);status("writer-cover-status","Optimised cover saved with your local draft on this device.","success");
   };image.onerror=function(){status("writer-cover-status","This image could not be previewed. Try another file.","error");};image.src=reader.result;
  };
  reader.readAsDataURL(file);
 };
 async function saveDraft(silent){
  var title=$("writer-title").value.trim(),data=readChapters();
  if(title.length<3){status("writer-status","Add a title of at least 3 characters before saving.","error");$("writer-title").focus();return;}
  var draft={
   id:localId||("local_"+Date.now().toString(36)+"_"+Math.random().toString(36).slice(2,7)),
   title:title,summary:$("writer-summary").value.trim(),category:$("writer-category").value,
   tags:$("writer-tags").value.split(",").map(function(t){return t.trim().toLowerCase().slice(0,24);}).filter(Boolean).slice(0,8),
   language:$("writer-language").value,completion_status:$("writer-completion").value,
   content_rating:$("writer-rating").value,
   content_notes:Array.prototype.slice.call(document.querySelectorAll('input[name="writer-note"]:checked')).map(function(n){return n.value;}),
   original_confirmed:$("writer-original-confirm").checked,cover_data_url:localCoverData,
   chapters:data.map(function(ch){return {title:ch.title,content:ch.content,word_count:countWords(ch.content)};}),
   status:"draft",updated_at:Date.now(),storage:"local"
  };
  try{
   var drafts=getLocalDrafts(profile.sub),index=drafts.findIndex(function(d){return d.id===draft.id;});
   if(index>=0)drafts[index]=draft;else drafts.unshift(draft);
   saveLocalDrafts(profile.sub,drafts);
   localId=draft.id;$("writer-story-id").value=localId;
   if(!new URLSearchParams(location.search).has("local"))history.replaceState(null,"","write.html?local="+encodeURIComponent(localId));
   setText("writer-form-label","LOCAL PRIVATE DRAFT");setText("writer-save-state","Saved on this device · "+new Date().toLocaleTimeString());
   if(!silent)status("writer-status","Private draft saved on this device. It is not uploaded or public.","success");
  }catch(e){status("writer-status","This browser could not save the draft. Try exporting or shortening large text.","error");}
 }
 var localAutosaveTimer=0;
 $("writer-form").addEventListener("input",function(){clearTimeout(localAutosaveTimer);localAutosaveTimer=setTimeout(function(){if($("writer-title").value.trim().length>=3)saveDraft(true);},1600);});
 $("writer-form").onsubmit=function(e){e.preventDefault();saveDraft(false);};
 document.addEventListener("keydown",function(event){
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="s"){
   event.preventDefault();saveDraft(false);
  }
 });
 $("writer-publish").onclick=function(){
  saveDraft(false).then(function(){status("writer-status","Your draft is saved locally. Public publishing is locked until the secure cloud backend is configured.","warning");});
 };
 var exportButton=$("writer-export");
 if(exportButton)exportButton.onclick=function(){
  var textContent=readChapters().map(function(ch,index){return ch.title+"\n\n"+ch.content;}).join("\n\n");
  var blob=new Blob(["# "+$("writer-title").value.trim()+"\n\n"+$("writer-summary").value+"\n\n"+textContent],{type:"text/markdown;charset=utf-8"});
  var url=URL.createObjectURL(blob),a=make("a","");a.href=url;a.download=(($("writer-title").value.trim()||"aurelis-draft").replace(/[^a-z0-9-_]+/gi,"-"))+".md";a.click();URL.revokeObjectURL(url);
 };
}
async function loadWriter(){
 var gate=$("writer-gate"),app=$("writer-app"),form=$("writer-form");
 if(!configured){loadLocalWriter();return;}
 try{
  var user=await getUser();if(!user){show("writer-gate",true);show("writer-app",false);return;}
  var profile=await ensureProfile(user);
  show("writer-gate",false);show("writer-app",true);
  setText("writer-author-name",profile.display_name+" · @"+profile.username);
  var avatar=$("writer-avatar");
  if(avatar){avatar.replaceChildren();if(profile.avatar_url){var av=make("img","");av.src=profile.avatar_url;av.alt="";avatar.appendChild(av);}else avatar.textContent=(profile.display_name||"W").charAt(0).toUpperCase();}
  var chapterHost=$("writer-chapters"),chapters=[{title:"Chapter 1",content:""}],currentStatus="draft",coverUrl="",selectedCover=null,serverUpdatedAt=0,backupTimer=0;
  var storyId=new URLSearchParams(location.search).get("id")||"",backupKey="aurelis:writer-backup:"+user.id+":"+(storyId||"new");
  function safeWordCount(value){return (String(value||"").trim().match(/\S+/g)||[]).length;}
  function updateWordCount(){var total=chapters.reduce(function(sum,c){return sum+safeWordCount(c.content);},0);setText("writer-word-count",total+" words · "+Math.max(1,Math.ceil(total/220))+" min read");}
  function collectChapters(){
   return Array.prototype.slice.call(chapterHost.querySelectorAll(".platform-chapter-card")).map(function(card,index){
    return {chapter_number:index+1,title:card.querySelector(".platform-chapter-title").value.trim()||("Chapter "+(index+1)),content:card.querySelector(".platform-chapter-content").value,word_count:safeWordCount(card.querySelector(".platform-chapter-content").value)};
   });
  }
  function updateChecklist(){
   var data=collectChapters(),title=$("writer-title").value.trim(),summary=$("writer-summary").value.trim();
   [["check-title",title.length>=3],["check-summary",summary.length>=20],["check-chapter",data.length>0&&data[0].title.length>0&&data[0].content.trim().length>=30],["check-credit",$("writer-original-confirm").checked]].forEach(function(pair){
    var node=$(pair[0]);if(node){node.classList.toggle("is-done",pair[1]);var mark=node.querySelector("b");if(mark)mark.textContent=pair[1]?"✓":"○";}
   });
  }
  function renderChapters(){
   chapterHost.replaceChildren();
   chapters.forEach(function(chapter,index){
    var card=make("section","platform-chapter-card");
    var top=make("div","platform-chapter-card-top");
    var heading=make("strong","", "CHAPTER "+(index+1));
    var remove=make("button","platform-chapter-remove","Remove");
    remove.type="button";remove.disabled=chapters.length===1;
    remove.addEventListener("click",function(){chapters=collectChapters();chapters.splice(index,1);if(!chapters.length)chapters.push({title:"Chapter 1",content:""});renderChapters();});
    top.append(heading,remove);
    var titleLabel=make("label","","Chapter title");var titleInput=make("input","platform-chapter-title");
    titleInput.type="text";titleInput.maxLength=100;titleInput.value=chapter.title||("Chapter "+(index+1));titleInput.placeholder="Chapter title";
    titleLabel.appendChild(titleInput);
    var contentLabel=make("label","","Chapter text");var content=make("textarea","platform-chapter-content");
    content.rows=12;content.value=chapter.content||"";content.placeholder="Write this chapter here…";
    contentLabel.appendChild(content);
    var foot=make("div","platform-chapter-card-foot");
    var wc=make("small","platform-chapter-words",safeWordCount(chapter.content)+" words");
    var hint=make("small","","A paragraph break creates a new paragraph.");
    foot.append(wc,hint);
    content.addEventListener("input",function(){wc.textContent=safeWordCount(content.value)+" words";updateWordCount();updateChecklist();});
    titleInput.addEventListener("input",updateChecklist);
    card.append(top,titleLabel,contentLabel,foot);chapterHost.appendChild(card);
   });
   updateWordCount();updateChecklist();
  }
  function setCoverPreview(source){
   var preview=$("writer-cover-preview");if(!preview)return;
   preview.replaceChildren();
   if(source){var image=make("img","");image.src=source;image.alt="Story cover preview";preview.appendChild(image);}
   else{preview.append(make("span","","✦"),make("small","","ADD COVER"));}
  }
  var idInput=$("writer-story-id");idInput.value=storyId;
  if(storyId){
   var loaded=await db.from("aurelis_stories").select("*").eq("id",storyId).eq("author_id",user.id).maybeSingle();
   if(loaded.error)throw loaded.error;
   if(!loaded.data)throw new Error("This story does not belong to your AURELIS ID, or it could not be found.");
   var s=loaded.data;serverUpdatedAt=new Date(s.updated_at||0).getTime();currentStatus=s.status||"draft";
   $("writer-title").value=s.title||"";$("writer-summary").value=s.summary||"";
   $("writer-category").value=s.category||"Fiction";$("writer-tags").value=(s.tags||[]).join(", ");
   $("writer-language").value=s.language||"English";$("writer-completion").value=s.completion_status||"Ongoing";
   $("writer-rating").value=s.content_rating||"Teen";
   document.querySelectorAll('input[name="writer-note"]').forEach(function(input){input.checked=(s.content_notes||[]).indexOf(input.value)!==-1;});
   coverUrl=s.cover_url||"";setCoverPreview(coverUrl);
   chapters=Array.isArray(s.chapters)&&s.chapters.length?s.chapters.map(function(c){return {title:c.title||"",content:c.content||""};}):[{title:"Chapter 1",content:s.content||""}];
   setText("writer-form-label",currentStatus==="published"?"EDIT PUBLISHED STORY":"EDIT PRIVATE DRAFT");
   setText("writer-save-state",currentStatus==="published"?"Public story · Editing":"Private draft · Editing");
   if(currentStatus==="published"){var existingView=$("writer-view-story");existingView.href=storyUrl(s.id);existingView.hidden=false;$("writer-publish").textContent="Update publication";setText("writer-published-note","This story is currently public. Saving changes keeps it published.");}
  }else setCoverPreview("");
  renderChapters();
  try{
   var browserBackup=JSON.parse(localStorage.getItem(backupKey)||"null");
   if(browserBackup&&browserBackup.savedAt>serverUpdatedAt){
    $("writer-title").value=browserBackup.title||$("writer-title").value;
    $("writer-summary").value=browserBackup.summary||$("writer-summary").value;
    $("writer-category").value=browserBackup.category||$("writer-category").value;
    $("writer-tags").value=browserBackup.tags||$("writer-tags").value;
    $("writer-language").value=browserBackup.language||$("writer-language").value;
    $("writer-completion").value=browserBackup.completion||$("writer-completion").value;
    $("writer-rating").value=browserBackup.rating||$("writer-rating").value;
    document.querySelectorAll('input[name="writer-note"]').forEach(function(input){input.checked=(browserBackup.notes||[]).indexOf(input.value)!==-1;});
    if(Array.isArray(browserBackup.chapters)&&browserBackup.chapters.length)chapters=browserBackup.chapters;
    if(browserBackup.coverUrl){coverUrl=browserBackup.coverUrl;setCoverPreview(coverUrl);}
    renderChapters();setText("writer-summary-count",$("writer-summary").value.length+" / 500");
    setText("writer-save-state","Recovered browser backup · Not yet synced");
    status("writer-status","Recovered an unsynced backup from this device. Save draft to sync it to your AURELIS ID.","warning");
   }
  }catch(backupError){console.warn("AURELIS local writer backup could not be restored.",backupError);}
  function saveLocalBackup(){
   try{
    var backup={
     savedAt:Date.now(),title:$("writer-title").value,summary:$("writer-summary").value,
     category:$("writer-category").value,tags:$("writer-tags").value,language:$("writer-language").value,
     completion:$("writer-completion").value,rating:$("writer-rating").value,
     notes:Array.prototype.slice.call(document.querySelectorAll('input[name="writer-note"]:checked')).map(function(input){return input.value;}),
     coverUrl:coverUrl,chapters:collectChapters()
    };
    localStorage.setItem(backupKey,JSON.stringify(backup));
    setText("writer-save-state","Backup saved on this device · Cloud save pending");
   }catch(backupError){setText("writer-save-state","Browser backup unavailable · Save your draft manually");}
  }
  form.addEventListener("input",function(){clearTimeout(backupTimer);backupTimer=setTimeout(saveLocalBackup,900);});
  form.addEventListener("change",function(){clearTimeout(backupTimer);backupTimer=setTimeout(saveLocalBackup,900);});
  $("writer-add-chapter").onclick=function(){
   chapters=collectChapters();if(chapters.length>=100){status("writer-status","This story has reached the 100-chapter limit.","error");return;}
   chapters.push({title:"Chapter "+(chapters.length+1),content:""});renderChapters();
   chapterHost.lastElementChild.scrollIntoView({behavior:"smooth",block:"center"});
  };
  $("writer-title").addEventListener("input",updateChecklist);
  $("writer-summary").addEventListener("input",function(){setText("writer-summary-count",$("writer-summary").value.length+" / 500");updateChecklist();});
  $("writer-original-confirm").addEventListener("change",updateChecklist);
  $("writer-cover-file").onchange=function(){
   var file=$("writer-cover-file").files&&$("writer-cover-file").files[0];if(!file)return;
   if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>3*1024*1024){status("writer-cover-status","Choose a JPG, PNG or WebP image under 3 MB.","error");$("writer-cover-file").value="";return;}
   selectedCover=file;var reader=new FileReader();reader.onload=function(){setCoverPreview(reader.result);};reader.readAsDataURL(file);
   status("writer-cover-status","Cover selected. It uploads when you save the story.","success");
  };
  async function uploadCover(){
   if(!selectedCover)return coverUrl;
   var ext=selectedCover.type==="image/png"?"png":selectedCover.type==="image/webp"?"webp":"jpg";
   var fileName="cover-"+Date.now()+"."+ext,path=user.id+"/"+fileName;
   var upload=await db.storage.from("aurelis-covers").upload(path,selectedCover,{upsert:true,contentType:selectedCover.type});
   if(upload.error)throw upload.error;
   coverUrl=db.storage.from("aurelis-covers").getPublicUrl(path).data.publicUrl;
   selectedCover=null;return coverUrl;
  }
  async function saveStory(targetStatus){
   var title=$("writer-title").value.trim(),summary=$("writer-summary").value.trim(),data=collectChapters();
   if(title.length<3){status("writer-status","Add a story title with at least 3 characters.","error");$("writer-title").focus();return;}
   if(targetStatus==="published"){
    if(summary.length<20){status("writer-status","Add a description of at least 20 characters before publishing.","error");$("writer-summary").focus();return;}
    if(!data.length||!data[0].title.trim()||data[0].content.trim().length<30){status("writer-status","Your first chapter needs a title and at least 30 characters of story text.","error");return;}
    if(!$("writer-original-confirm").checked){status("writer-status","Confirm that you own this work or have permission to publish it.","error");return;}
   }
   if(!data.length)data=[{title:"Chapter 1",content:""}];
   status("writer-status",targetStatus==="published"?"Checking your story before publishing…":"Saving private draft…");
   try{
    var uploaded=await uploadCover();
    var notes=Array.prototype.slice.call(document.querySelectorAll('input[name="writer-note"]:checked')).map(function(input){return input.value;});
    var payload={
     author_id:user.id,title:title,summary:summary,category:$("writer-category").value,
     tags:$("writer-tags").value.split(",").map(function(t){return t.trim().toLowerCase().slice(0,24);}).filter(Boolean).slice(0,8),
     language:$("writer-language").value,completion_status:$("writer-completion").value,
     content_rating:$("writer-rating").value,content_notes:notes,cover_url:uploaded||null,
     content:data[0].content,chapters:data.map(function(c,index){return {chapter_number:index+1,title:c.title,content:c.content,word_count:safeWordCount(c.content)};}),
     status:targetStatus,updated_at:new Date().toISOString(),
     published_at:targetStatus==="published"?new Date().toISOString():null
    };
    var current=idInput.value,result;
    if(current){
     result=await db.from("aurelis_stories").update(payload).eq("id",current).eq("author_id",user.id).select("id").single();
    }else{
     result=await db.from("aurelis_stories").insert(payload).select("id").single();
    }
    if(result.error)throw result.error;
    idInput.value=result.data.id;storyId=result.data.id;currentStatus=targetStatus;
    localStorage.removeItem(backupKey);backupKey="aurelis:writer-backup:"+user.id+":"+storyId;serverUpdatedAt=Date.now();
    status("writer-status",targetStatus==="published"?"Published! Your story is now on the public AURELIS shelves.":"Draft saved privately to your author ID.","success");
    setText("writer-save-state",targetStatus==="published"?"Published · Just updated":"Draft saved · Just now");
    if(targetStatus==="published"){
     var link=$("writer-view-story");link.href=storyUrl(result.data.id);link.hidden=false;
     $("writer-publish").textContent="Update publication";
     setText("writer-published-note","Your story is public. You can edit it here at any time.");
     setText("writer-form-label","EDIT PUBLISHED STORY");
    }else setText("writer-form-label","EDIT PRIVATE DRAFT");
   }catch(error){status("writer-status",error.message||"The story could not be saved. Check the connection and try again.","error");console.error(error);}
  }
  form.onsubmit=function(e){e.preventDefault();saveStory(currentStatus==="published"?"published":"draft");};
  $("writer-publish").onclick=function(){saveStory("published");};
 }catch(e){show("writer-gate",true);show("writer-app",false);status("writer-gate-status","Writer Studio could not open: "+e.message,"error");console.error(e);}
}
async function loadReader(){
 var host=$("public-story-content");
 if(!configured){status("story-status","The public publishing database is not configured yet. Existing AURELIS catalogue stories remain available from the Library.");return;}
 var id=new URLSearchParams(location.search).get("id");if(!id){status("story-status","No story was selected.");return;}
 try{
  var result=await db.from("aurelis_stories").select("id,title,summary,content,category,published_at,author_id,cover_url,chapters,content_rating,language,completion_status,tags").eq("id",id).eq("status","published").maybeSingle();
  if(result.error)throw result.error;if(!result.data){status("story-status","This story is not available.");return;}
  var story=result.data;
  var readerShell=$("public-story-shell"),readerSize=Number(localStorage.getItem("aurelis:reader-size")||"1");
  var widthButton=$("reader-width-toggle"),spacingButton=$("reader-spacing-toggle");
  var readerWide=localStorage.getItem("aurelis:reader-wide")==="true",readerSpacious=localStorage.getItem("aurelis:reader-spacious")==="true";
  function applyReaderComfort(){
   if(readerShell){readerShell.classList.toggle("platform-reader-wide",readerWide);readerShell.classList.toggle("platform-reader-spacious",readerSpacious);}
   if(widthButton){widthButton.setAttribute("aria-pressed",String(readerWide));widthButton.textContent=readerWide?"Comfort width":"Wide text";}
   if(spacingButton){spacingButton.setAttribute("aria-pressed",String(readerSpacious));spacingButton.textContent=readerSpacious?"Standard spacing":"More spacing";}
  }
  if(widthButton)widthButton.onclick=function(){readerWide=!readerWide;localStorage.setItem("aurelis:reader-wide",String(readerWide));applyReaderComfort();};
  if(spacingButton)spacingButton.onclick=function(){readerSpacious=!readerSpacious;localStorage.setItem("aurelis:reader-spacious",String(readerSpacious));applyReaderComfort();};
  applyReaderComfort();
  if(!Number.isFinite(readerSize))readerSize=1;
  function applyReaderSize(){if(readerShell)readerShell.style.setProperty("--platform-reader-size",readerSize.toFixed(2)+"rem");}
  applyReaderSize();
  var down=$("reader-font-down"),up=$("reader-font-up"),night=$("reader-night-toggle");
  if(down)down.onclick=function(){readerSize=Math.max(.9,Math.round((readerSize-.05)*100)/100);localStorage.setItem("aurelis:reader-size",String(readerSize));applyReaderSize();};
  if(up)up.onclick=function(){readerSize=Math.min(1.5,Math.round((readerSize+.05)*100)/100);localStorage.setItem("aurelis:reader-size",String(readerSize));applyReaderSize();};
  if(night){
   var nightOn=localStorage.getItem("aurelis:reader-night")==="true";
   document.body.classList.toggle("aurelis-reader-night",nightOn);night.setAttribute("aria-pressed",String(nightOn));night.textContent=nightOn?"Day reading":"Night reading";
   night.onclick=function(){nightOn=!nightOn;document.body.classList.toggle("aurelis-reader-night",nightOn);localStorage.setItem("aurelis:reader-night",String(nightOn));night.setAttribute("aria-pressed",String(nightOn));night.textContent=nightOn?"Day reading":"Night reading";};
  }
  var authorResult=await db.from("aurelis_profiles").select("id,username,display_name,avatar_url").eq("id",story.author_id).maybeSingle();
  if(authorResult.error)throw authorResult.error;
  var author=authorResult.data;
  setText("public-story-title",story.title);setText("public-story-summary",story.summary);setText("public-story-category",(story.category||"STORY").toUpperCase()+" · "+(story.language||"English")+" · "+(story.content_rating||"Teen"));
  setText("public-story-author",author?"by "+author.display_name+" · @"+author.username:"AURELIS author");
  document.title=story.title+" | AURELIS";
  var cover=$("public-story-cover");if(cover){if(story.cover_url){cover.src=story.cover_url;cover.alt=story.title+" cover";cover.hidden=false;}else cover.hidden=true;}
  var chapters=Array.isArray(story.chapters)&&story.chapters.length?story.chapters:[{title:"Chapter 1",content:story.content||""}];
  var totalWords=chapters.reduce(function(total,chapter){var content=String(chapter.content||"").trim();return total+(content?content.split(new RegExp("\\s+","g")).filter(Boolean).length:0);},0);
  var readingMinutes=Math.max(1,Math.ceil(totalWords/220));
  setText("reader-reading-stats",totalWords.toLocaleString()+" words · about "+readingMinutes+" min · "+chapters.length+" "+(chapters.length===1?"chapter":"chapters"));
  var user=await getUser().catch(function(){return null;});
  var currentIndex=Math.max(0,Math.min(chapters.length-1,Number(new URLSearchParams(location.search).get("chapter"))||0));
  if(user){
   var progress=await db.from("aurelis_reading_progress").select("chapter_index").eq("user_id",user.id).eq("story_id",id).maybeSingle();
   if(progress.error)throw progress.error;
   if(!new URLSearchParams(location.search).has("chapter")&&progress.data)currentIndex=Math.max(0,Math.min(chapters.length-1,progress.data.chapter_index||0));
  }
  var select=$("reader-chapter-select"),prev=$("reader-prev-chapter"),next=$("reader-next-chapter"),progressBar=$("reader-progress-bar");
  select.replaceChildren();
  chapters.forEach(function(chapter,index){var option=make("option","",chapter.title||("Chapter "+(index+1)));option.value=String(index);select.appendChild(option);});
  var lastSavedBucket=-1,saveTimer=0;
  function progressPercent(scrollPercent){
   return Math.max(0,Math.min(100,Math.round(((currentIndex+(scrollPercent||0)/100)/chapters.length)*100)));
  }
  async function persistProgress(percent){
   if(!user)return;
   var payload={user_id:user.id,story_id:id,chapter_index:currentIndex,progress_percent:percent,updated_at:new Date().toISOString()};
   var saved=await db.from("aurelis_reading_progress").upsert(payload,{onConflict:"user_id,story_id"});
   if(saved.error)console.warn("AURELIS reading progress was not saved:",saved.error.message);
  }
  var listenButton=$("reader-listen-toggle"),speechActive=false,speechChunks=[],speechChunkIndex=0;
  function resetNarration(){
   if("speechSynthesis" in window)window.speechSynthesis.cancel();
   speechActive=false;speechChunks=[];speechChunkIndex=0;
   if(listenButton){listenButton.textContent="▶ Listen to chapter";listenButton.setAttribute("aria-pressed","false");}
  }
  function speakNextChunk(){
   if(!speechActive||speechChunkIndex>=speechChunks.length){resetNarration();return;}
   var utterance=new SpeechSynthesisUtterance(speechChunks[speechChunkIndex++]);
   var voiceLanguages={"English":"en-US","Hindi":"hi-IN","Hinglish":"hi-IN","Bengali":"bn-IN","Spanish":"es-ES","French":"fr-FR","Arabic":"ar-SA","Portuguese":"pt-PT","Japanese":"ja-JP"};
   utterance.lang=voiceLanguages[story.language]||navigator.language||"en-US";
   utterance.onend=speakNextChunk;
   utterance.onerror=function(){resetNarration();status("report-status","Audio reading is unavailable in this browser or for this voice.","warning");};
   window.speechSynthesis.speak(utterance);
  }
  if(listenButton){
   if(!("speechSynthesis" in window)||typeof SpeechSynthesisUtterance==="undefined"){
    listenButton.disabled=true;listenButton.textContent="Audio reading unavailable";
   }else{
    listenButton.onclick=function(){
     if(speechActive){resetNarration();return;}
     var chapterText=String(chapters[currentIndex].content||"").replace(new RegExp("\\s+","g")," ").trim();
     if(!chapterText){status("report-status","This chapter has no text to read aloud.","info");return;}
     speechChunks=[];var remaining=chapterText;while(remaining.length>1800){var cut=remaining.lastIndexOf(" ",1800);if(cut<900)cut=1800;speechChunks.push(remaining.slice(0,cut).trim());remaining=remaining.slice(cut).trim();}if(remaining)speechChunks.push(remaining);
     speechChunkIndex=0;speechActive=true;
     listenButton.textContent="■ Stop listening";listenButton.setAttribute("aria-pressed","true");
     speakNextChunk();
    };
   }
  }
  window.addEventListener("pagehide",resetNarration);
  function renderChapter(index){
   if(speechActive)resetNarration();
   currentIndex=Math.max(0,Math.min(chapters.length-1,index));
   var chapterUrl=new URL(location.href);chapterUrl.searchParams.set("chapter",String(currentIndex));history.replaceState(null,"",chapterUrl.toString());
   select.value=String(currentIndex);
   var chapter=chapters[currentIndex];
   setText("reader-chapter-count","Chapter "+(currentIndex+1)+" of "+chapters.length);
   splitStoryContent(host,chapter.content||"");
   prev.disabled=currentIndex===0;next.disabled=currentIndex===chapters.length-1;
   var base=progressPercent(0);setText("reader-progress-label","Reading progress · "+base+"%");
   if(progressBar)progressBar.style.width=base+"%";
   persistProgress(base);
  }
  select.onchange=function(){renderChapter(Number(select.value));window.scrollTo({top:0,behavior:"smooth"});};
  prev.onclick=function(){renderChapter(currentIndex-1);window.scrollTo({top:0,behavior:"smooth"});};
  next.onclick=function(){renderChapter(currentIndex+1);window.scrollTo({top:0,behavior:"smooth"});};
  renderChapter(currentIndex);
  function currentChapterText(){return String(chapters[currentIndex].content||"");}
  async function copyText(value){
   if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(value);return;}
   var field=document.createElement("textarea");field.value=value;field.setAttribute("readonly","");
   field.style.position="fixed";field.style.opacity="0";document.body.appendChild(field);field.select();
   var copied=document.execCommand("copy");field.remove();if(!copied)throw new Error("Clipboard access is unavailable.");
  }
  var shareButton=$("reader-share-story"),copyChapterButton=$("reader-copy-chapter"),downloadChapterButton=$("reader-download-chapter"),printChapterButton=$("reader-print-chapter");
  if(shareButton)shareButton.onclick=async function(){
   try{if(navigator.share)await navigator.share({title:story.title,text:"Read "+story.title+" on AURELIS.",url:location.href});
    else{await copyText(location.href);status("report-status","Story link copied. Share it with your readers.","success");}}
   catch(error){if(error&&error.name!=="AbortError")status("report-status","Could not share this story from this browser.","warning");}
  };
  if(copyChapterButton)copyChapterButton.onclick=async function(){
   try{await copyText(story.title+"\n"+(chapters[currentIndex].title||"Chapter "+(currentIndex+1))+"\n\n"+currentChapterText());status("report-status","Chapter text copied to your clipboard.","success");}
   catch(error){status("report-status","Could not copy this chapter. Check clipboard permissions.","warning");}
  };
  if(downloadChapterButton)downloadChapterButton.onclick=function(){
   var safeTitle=String(story.title||"aurelis-story").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"aurelis-story";
   var safeChapter=String(chapters[currentIndex].title||"chapter-"+(currentIndex+1)).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"chapter";
   var blob=new Blob([story.title+"\n"+(chapters[currentIndex].title||"Chapter "+(currentIndex+1))+"\n\n"+currentChapterText()],{type:"text/plain;charset=utf-8"});
   var objectUrl=URL.createObjectURL(blob),link=document.createElement("a");link.href=objectUrl;link.download=safeTitle+"-"+safeChapter+".txt";
   document.body.appendChild(link);link.click();link.remove();window.setTimeout(function(){URL.revokeObjectURL(objectUrl);},1000);
   status("report-status","A text copy of this chapter has been prepared for download.","success");
  };
  if(printChapterButton)printChapterButton.onclick=function(){window.print();};
  var canonical=document.querySelector('link[rel="canonical"]');if(canonical)canonical.href=location.href;
  var ogTitle=document.querySelector('meta[property="og:title"]');if(ogTitle)ogTitle.content=story.title+" | AURELIS";
  var ogDescription=document.querySelector('meta[property="og:description"]');if(ogDescription)ogDescription.content=String(story.summary||"Read this story on AURELIS.").slice(0,200);
  window.addEventListener("scroll",function(){
   clearTimeout(saveTimer);
   saveTimer=window.setTimeout(function(){
    var max=document.documentElement.scrollHeight-window.innerHeight;
    var chapterPercent=max>0?Math.max(0,Math.min(100,Math.round(window.scrollY/max*100))):100;
    var overall=progressPercent(chapterPercent);
    setText("reader-progress-label","Reading progress · "+overall+"%");
    if(progressBar)progressBar.style.width=overall+"%";
    var bucket=Math.floor(overall/10);
    if(bucket!==lastSavedBucket){lastSavedBucket=bucket;persistProgress(overall);}
   },500);
  },{passive:true});
  var likeButton=$("reader-like-story");
  if(likeButton){
   async function refreshLikes(){
    var totals=await db.from("aurelis_story_stats").select("like_count").eq("story_id",id).maybeSingle();
    if(totals.error)throw totals.error;
    var count=totals.data?totals.data.like_count:0;
    setText("reader-like-count",String(count));
    if(user){
     var liked=await db.from("aurelis_story_likes").select("story_id").eq("user_id",user.id).eq("story_id",id).maybeSingle();
     if(liked.error)throw liked.error;
     likeButton.firstChild.textContent=liked.data?"♥ Liked ":"♡ Like ";
    }else likeButton.firstChild.textContent="♡ Like ";
   }
   likeButton.onclick=async function(){
    try{
     if(!user){location.href="account.html?return="+encodeURIComponent("read.html?id="+id);return;}
     var liked=await db.from("aurelis_story_likes").select("story_id").eq("user_id",user.id).eq("story_id",id).maybeSingle();
     if(liked.error)throw liked.error;
     if(liked.data){
      var unlike=await db.from("aurelis_story_likes").delete().eq("user_id",user.id).eq("story_id",id);
      if(unlike.error)throw unlike.error;
     }else{
      var like=await db.from("aurelis_story_likes").insert({user_id:user.id,story_id:id});
      if(like.error)throw like.error;
     }
     await refreshLikes();
    }catch(e){status("report-status","Could not update your Like: "+e.message,"error");}
   };
   await refreshLikes();
  }
  var shelfButton=$("reader-save-story");
  async function refreshShelf(){
   if(!shelfButton)return;
   if(!user){shelfButton.textContent="＋ Save to My Shelf";return;}
   var existing=await db.from("aurelis_shelf").select("story_id").eq("user_id",user.id).eq("story_id",id).maybeSingle();
   if(existing.error)throw existing.error;
   shelfButton.textContent=existing.data?"✓ Saved to My Shelf":"＋ Save to My Shelf";
  }
  if(shelfButton){
   shelfButton.onclick=async function(){
    try{
     if(!user){location.href="account.html?return="+encodeURIComponent("read.html?id="+id);return;}
     var existing=await db.from("aurelis_shelf").select("story_id").eq("user_id",user.id).eq("story_id",id).maybeSingle();
     if(existing.error)throw existing.error;
     if(existing.data){
      var removed=await db.from("aurelis_shelf").delete().eq("user_id",user.id).eq("story_id",id);if(removed.error)throw removed.error;
      shelfButton.textContent="＋ Save to My Shelf";
     }else{
      var added=await db.from("aurelis_shelf").insert({user_id:user.id,story_id:id});if(added.error)throw added.error;
      shelfButton.textContent="✓ Saved to My Shelf";
     }
    }catch(e){status("report-status","Could not update My Shelf: "+e.message,"error");}
   };
   await refreshShelf();
  }
  var followButton=$("reader-follow-author");
  if(followButton&&author&&user&&user.id!==author.id){
   followButton.hidden=false;
   async function refreshFollow(){
    var item=await db.from("aurelis_follows").select("author_id").eq("follower_id",user.id).eq("author_id",author.id).maybeSingle();
    if(item.error)throw item.error;followButton.textContent=item.data?"✓ Following":"＋ Follow author";
   }
   followButton.onclick=async function(){
    try{
     var item=await db.from("aurelis_follows").select("author_id").eq("follower_id",user.id).eq("author_id",author.id).maybeSingle();
     if(item.error)throw item.error;
     if(item.data){var remove=await db.from("aurelis_follows").delete().eq("follower_id",user.id).eq("author_id",author.id);if(remove.error)throw remove.error;followButton.textContent="＋ Follow author";}
     else{var add=await db.from("aurelis_follows").insert({follower_id:user.id,author_id:author.id});if(add.error)throw add.error;followButton.textContent="✓ Following";}
    }catch(e){status("report-status","Could not update follow status: "+e.message,"error");}
   };
   await refreshFollow();
  }
  var reportButton=$("report-story-button"),reportForm=$("report-form");
  if(reportButton)reportButton.onclick=async function(){
   if(!user){show("report-signin-note",true);status("report-status","Sign in to send a private report.");return;}
   show("report-signin-note",false);show("report-form",true);
  };
  if(reportForm)reportForm.onsubmit=async function(event){
   event.preventDefault();
   try{
    if(!user){show("report-signin-note",true);return;}
    var submission=await db.from("aurelis_story_reports").insert({story_id:id,reporter_id:user.id,reason:$("report-reason").value,details:$("report-details").value.trim()});
    if(submission.error)throw submission.error;
    show("report-form",false);status("report-status","Report submitted privately for review. Thank you.","success");
    reportButton.textContent="Report submitted ✓";reportButton.disabled=true;
   }catch(reportError){status("report-status","Your report could not be sent: "+reportError.message,"error");}
  };
  show("public-story-shell",true);show("story-status",false);
 }catch(e){status("story-status","Could not open this story: "+e.message,"error");console.error(e);}
}
async function loadPublicProfile(){
 var username=new URLSearchParams(location.search).get("u"),host=$("public-profile-stories");
 if(!configured||!username){status("public-profile-status","Author profile not available.");return;}
 try{
  var p=await db.from("aurelis_profiles").select("id,username,display_name,bio,avatar_url,created_at").eq("username",username).maybeSingle();
  if(p.error)throw p.error;if(!p.data){status("public-profile-status","This author ID could not be found.");return;}
  var profile=p.data;
  setText("public-profile-name",profile.display_name);setText("public-profile-handle","@"+profile.username);setText("public-profile-bio",profile.bio);
  var avatar=$("public-profile-avatar");
  if(avatar){avatar.replaceChildren();if(profile.avatar_url){var image=make("img","");image.src=profile.avatar_url;image.alt=profile.display_name+" profile photo";avatar.appendChild(image);}else avatar.textContent=(profile.display_name||"A").charAt(0).toUpperCase();}
  var stories=await db.from("aurelis_stories").select("id,title,summary,category,published_at,author_id,cover_url").eq("author_id",profile.id).eq("status","published").order("published_at",{ascending:false});
  if(stories.error)throw stories.error;
  var list=host;list.replaceChildren();if(!stories.data.length)messageBox(list,"No public stories yet.");
  stories.data.forEach(function(s){s.aurelis_profiles=profile;list.appendChild(storyCard(s,false));});
  setText("public-profile-stats",stories.data.length+" published "+(stories.data.length===1?"story":"stories"));
  var followButton=$("public-profile-follow"),user=await getUser().catch(function(){return null;});
  if(followButton){
   if(!user||user.id===profile.id){followButton.hidden=true;}
   else{
    followButton.hidden=false;
    async function refreshFollow(){
     var check=await db.from("aurelis_follows").select("author_id").eq("follower_id",user.id).eq("author_id",profile.id).maybeSingle();
     if(check.error)throw check.error;
     followButton.textContent=check.data?"✓ Following":"＋ Follow";
    }
    followButton.onclick=async function(){
     try{
      var check=await db.from("aurelis_follows").select("author_id").eq("follower_id",user.id).eq("author_id",profile.id).maybeSingle();
      if(check.error)throw check.error;
      if(check.data){
       var removed=await db.from("aurelis_follows").delete().eq("follower_id",user.id).eq("author_id",profile.id);
       if(removed.error)throw removed.error;followButton.textContent="＋ Follow";
      }else{
       var added=await db.from("aurelis_follows").insert({follower_id:user.id,author_id:profile.id});
       if(added.error)throw added.error;followButton.textContent="✓ Following";
      }
     }catch(e){status("public-profile-status","Could not update follow status: "+e.message,"error");}
    };
    await refreshFollow();
   }
  }
  document.title=profile.display_name+" · AURELIS";
  show("public-profile-shell",true);show("public-profile-status",false);
 }catch(e){status("public-profile-status",e.message,"error");console.error(e);}
}
async function boot(){
 if(page==="home")await loadHome();
 if(page==="library")await loadLibrary();
 if(page==="discover")await loadDiscover();
 if(page==="my-id")await loadMyId();
 if(page==="writer")await loadWriter();
 if(page==="reader")await loadReader();
 if(page==="profile")await loadPublicProfile();
}
if(db){db.auth.onAuthStateChange(function(event){if((event==="SIGNED_IN"||event==="SIGNED_OUT"||event==="TOKEN_REFRESHED")&&(page==="my-id"||page==="writer"))setTimeout(boot,0);});}
boot();
})();