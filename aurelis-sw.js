/* AURELIS offline shell. Version bump when core assets change. */
"use strict";
var CACHE_NAME = "aurelis-shell-v27";
var APP_FILES = [
  "./",
  "./index.html",
  "./account.html",
  "./discover.html",
  "./my-id.html",
  "./write.html",
  "./read.html",
  "./profile.html",
  "./library.html",
  "./rooms.html",
  "./fiction.html",
  "./poetry.html",
  "./ideas.html",
  "./archive.html",
  "./authors.html",
  "./about.html",
  "./elsewhere.html",
  "./author-anushka.html",
  "./author-raushan.html",
  "./the-closest-stranger.html",
  "./aurelis-platform.js?v=20261220-app-tech",
  "./aurelis-app.js?v=20261220-app-tech",
  "./aurelis-partner-popup.js?v=20261220-partner-popup",
  "./aurelis-creator-tools.js?v=20261220-creator-studio",
  "./aurelis-publishing-suite.js?v=20261220-publishing-suite",
  "./aurelis-platform-config.js?v=20261220-aurelis-global",
  "./aurelis-auth.js?v=20261220-aurelis-global",
  "./aurelis.css?v=20261220-app-tech",
  "./aurelis.js?v=20261220-aurelis-global",
  "./aurelis-twilight.svg",
  "./aurelis-icon.svg",
  "./manifest.webmanifest",
  "./robots.txt",
  "./sitemap.xml",
  "./guidelines.html",
  "./privacy.html",
  "./terms.html"
];
self.addEventListener("install",function(event){
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function(cache){return cache.addAll(APP_FILES);})
      .then(function(){return self.skipWaiting();})
  );
});
self.addEventListener("activate",function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(key){
        return key.indexOf("aurelis-shell-")===0&&key!==CACHE_NAME;
      }).map(function(key){return caches.delete(key);}));
    }).then(function(){return self.clients.claim();})
  );
});
self.addEventListener("fetch",function(event){
  var request=event.request;
  if(request.method!=="GET")return;
  var url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  if(url.pathname.endsWith("/aurelis-platform-config.js")){
    event.respondWith(fetch(request).then(function(response){
      if(response&&response.ok){var copy=response.clone();caches.open(CACHE_NAME).then(function(cache){cache.put(request,copy);});}
      return response;
    }).catch(function(){return caches.match(request);}));
    return;
  }
  if(request.mode==="navigate"){
    event.respondWith(fetch(request).then(function(response){
      if(response&&response.ok){var copy=response.clone();caches.open(CACHE_NAME).then(function(cache){cache.put(request,copy);});}
      return response;
    }).catch(function(){return caches.match(request).then(function(cached){return cached||caches.match("./index.html");});}));
    return;
  }
  event.respondWith(caches.match(request).then(function(cached){
    var network=fetch(request).then(function(response){
      if(response&&response.ok){var copy=response.clone();caches.open(CACHE_NAME).then(function(cache){cache.put(request,copy);});}
      return response;
    });
    return cached||network.catch(function(){return caches.match(request);});
  }));
});
