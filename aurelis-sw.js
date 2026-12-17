/* AURELIS offline reading shell. Version bump when core assets change. */
"use strict";

var CACHE_NAME = "aurelis-shell-v14";
var APP_FILES = [
  "./",
  "./index.html",
  "./account.html",
  "./studio.html",
  "./discover.html",
  "./my-id.html",
  "./write.html",
  "./read.html",
  "./profile.html",
  "./aurelis-platform.js?v=20261217-wattpad1",
  "./aurelis-platform-config.js?v=20261217-wattpad1",
  "./aurelis-studio.js?v=20261218-authors1",
  "./aurelis-auth.js?v=20261217-wattpad1",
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
  "./aurelis.css?v=20261217-wattpad1",
  "./aurelis.css?v=20261217-wattpad1",
  "./aurelis.js?v=20261217-wattpad1",
  "./aurelis.js?v=20261217-wattpad1",
  "./aurelis.js?v=20261217-wattpad1",
  "./aurelis-twilight.svg",
  "./aurelis-icon.svg",
  "./manifest.webmanifest"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(APP_FILES); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (key) {
          return key.indexOf("aurelis-shell-") === 0 && key !== CACHE_NAME;
        }).map(function (key) { return caches.delete(key); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;

  var url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then(function (response) {
        if (response && response.ok) {
          var copy = response.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(request, copy); });
        }
        return response;
      }).catch(function () {
        return caches.match(request).then(function (cached) {
          return cached || caches.match("./index.html");
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(function (cached) {
      var network = fetch(request).then(function (response) {
        if (response && response.ok) {
          var copy = response.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(request, copy); });
        }
        return response;
      });
      return cached || network.catch(function () { return caches.match(request); });
    })
  );
});
