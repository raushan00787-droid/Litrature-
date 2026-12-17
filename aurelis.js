/* AURELIS progressive enhancements: navigation, discovery and reader comfort. */
(function () {
  "use strict";
  var body = document.body;
  var main = document.querySelector("main");
  var header = document.querySelector("header");
  var links = header ? header.querySelector(".links") : null;

  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* A restrained ambient layer: warm light, fine dust and drifting paper flecks. */
  if (!reduceMotion && !document.querySelector(".aurelis-atmosphere")) {
    var atmosphere = document.createElement("div");
    atmosphere.className = "aurelis-atmosphere";
    atmosphere.setAttribute("aria-hidden", "true");

    [
      {x:"11%", y:"19%", drift:"9px", duration:"17s", delay:"-4s"},
      {x:"26%", y:"73%", drift:"-8px", duration:"21s", delay:"-12s"},
      {x:"43%", y:"31%", drift:"7px", duration:"19s", delay:"-7s"},
      {x:"61%", y:"83%", drift:"-10px", duration:"23s", delay:"-15s"},
      {x:"78%", y:"24%", drift:"8px", duration:"18s", delay:"-9s"},
      {x:"91%", y:"57%", drift:"-7px", duration:"22s", delay:"-2s"},
      {x:"8%", y:"88%", drift:"6px", duration:"20s", delay:"-16s"},
      {x:"69%", y:"48%", drift:"-6px", duration:"24s", delay:"-5s"}
    ].forEach(function (item) {
      var mote = document.createElement("span");
      mote.className = "aurelis-mote";
      mote.style.setProperty("--x", item.x);
      mote.style.setProperty("--y", item.y);
      mote.style.setProperty("--drift", item.drift);
      mote.style.setProperty("--duration", item.duration);
      mote.style.setProperty("--delay", item.delay);
      atmosphere.appendChild(mote);
    });

    [
      {x:"17%", y:"43%", drift:"12px", tilt:"-13deg", duration:"27s", delay:"-8s"},
      {x:"52%", y:"14%", drift:"-10px", tilt:"8deg", duration:"31s", delay:"-19s"},
      {x:"84%", y:"76%", drift:"9px", tilt:"-6deg", duration:"29s", delay:"-13s"},
      {x:"36%", y:"91%", drift:"-8px", tilt:"14deg", duration:"33s", delay:"-2s"}
    ].forEach(function (item) {
      var fleck = document.createElement("span");
      fleck.className = "aurelis-paper-fleck";
      fleck.style.setProperty("--x", item.x);
      fleck.style.setProperty("--y", item.y);
      fleck.style.setProperty("--drift", item.drift);
      fleck.style.setProperty("--tilt", item.tilt);
      fleck.style.setProperty("--duration", item.duration);
      fleck.style.setProperty("--delay", item.delay);
      atmosphere.appendChild(fleck);
    });


    [
      {x:"8%",size:"17px",drift:"90px",tilt:"-20deg",duration:"25s",delay:"-8s"},
      {x:"19%",size:"12px",drift:"-55px",tilt:"35deg",duration:"29s",delay:"-17s"},
      {x:"31%",size:"20px",drift:"75px",tilt:"-10deg",duration:"31s",delay:"-3s"},
      {x:"43%",size:"13px",drift:"-65px",tilt:"45deg",duration:"27s",delay:"-20s"},
      {x:"55%",size:"18px",drift:"85px",tilt:"15deg",duration:"33s",delay:"-12s"},
      {x:"66%",size:"11px",drift:"-48px",tilt:"-35deg",duration:"26s",delay:"-5s"},
      {x:"76%",size:"16px",drift:"65px",tilt:"24deg",duration:"30s",delay:"-23s"},
      {x:"88%",size:"19px",drift:"-72px",tilt:"-18deg",duration:"34s",delay:"-14s"},
      {x:"96%",size:"12px",drift:"-52px",tilt:"38deg",duration:"28s",delay:"-1s"},
      {x:"25%",size:"14px",drift:"68px",tilt:"-28deg",duration:"32s",delay:"-26s"},
      {x:"72%",size:"10px",drift:"-42px",tilt:"18deg",duration:"24s",delay:"-10s"}
    ].forEach(function (item) {
      var petal = document.createElement("span");
      petal.className = "aurelis-petal";
      petal.style.setProperty("--x", item.x);
      petal.style.setProperty("--size", item.size);
      petal.style.setProperty("--drift", item.drift);
      petal.style.setProperty("--tilt", item.tilt);
      petal.style.setProperty("--duration", item.duration);
      petal.style.setProperty("--delay", item.delay);
      atmosphere.appendChild(petal);
    });

    [
      {x:"72%", y:"21%", duration:"26s", delay:"-9s"},
      {x:"39%", y:"58%", duration:"34s", delay:"-25s"}
    ].forEach(function (item) {
      var streak = document.createElement("span");
      streak.className = "aurelis-streak";
      streak.style.setProperty("--x", item.x);
      streak.style.setProperty("--y", item.y);
      streak.style.setProperty("--duration", item.duration);
      streak.style.setProperty("--delay", item.delay);
      atmosphere.appendChild(streak);
    });


    /* A small number of stars keep the sky from feeling like a static image. */
    [
      {x:"14%",y:"15%",size:"2px",duration:"3.8s",delay:"-1.2s"},
      {x:"29%",y:"26%",size:"3px",duration:"4.5s",delay:"-3.1s"},
      {x:"47%",y:"10%",size:"2px",duration:"3.2s",delay:"-2s"},
      {x:"63%",y:"19%",size:"2px",duration:"5.1s",delay:"-4.2s"},
      {x:"82%",y:"12%",size:"3px",duration:"4.2s",delay:"-1.8s"},
      {x:"92%",y:"33%",size:"2px",duration:"3.6s",delay:"-2.7s"},
      {x:"8%",y:"57%",size:"2px",duration:"4.7s",delay:"-3.6s"},
      {x:"38%",y:"48%",size:"2px",duration:"3.9s",delay:"-1.5s"},
      {x:"73%",y:"62%",size:"2px",duration:"5.3s",delay:"-4.6s"},
      {x:"88%",y:"78%",size:"3px",duration:"4.1s",delay:"-2.4s"}
    ].forEach(function (item) {
      var star = document.createElement("span");
      star.className = "aurelis-star";
      star.style.setProperty("--x", item.x);
      star.style.setProperty("--y", item.y);
      star.style.setProperty("--size", item.size);
      star.style.setProperty("--duration", item.duration);
      star.style.setProperty("--delay", item.delay);
      atmosphere.appendChild(star);
    });

    body.insertBefore(atmosphere, body.firstChild);
  }

  if (main && !main.id) main.id = "main-content";

  if (!document.querySelector(".skip-link")) {
    var skip = document.createElement("a");
    skip.className = "skip-link";
    skip.href = "#" + (main ? main.id : "main-content");
    skip.textContent = "Skip to content";
    body.insertBefore(skip, body.firstChild);
  }

  if (links) {
    links.id = links.id || "aurelis-primary-links";
    var anchors = Array.prototype.slice.call(links.querySelectorAll("a[href]"));
    var hasLibraryCta = anchors.some(function (a) { return a.classList.contains("nav-cta"); });
    var hasScribe = anchors.some(function (a) { return a.href.indexOf("the-quiet-scribe.pages.dev") !== -1; });

    if (!hasLibraryCta) {
      var cta = document.createElement("a");
      cta.className = "nav-cta";
      cta.href = "library.html";
      cta.textContent = "Enter Aurelis ↗";
      links.appendChild(cta);
    }
    if (!hasScribe) {
      var scribe = document.createElement("a");
      scribe.href = "https://the-quiet-scribe.pages.dev/";
      scribe.target = "_blank";
      scribe.rel = "noopener noreferrer";
      scribe.textContent = "The Quiet Scribe ↗";
      links.appendChild(scribe);
    }

    var file = location.pathname.split("/").pop() || "index.html";
    var currentSection = file;
    if (["fiction.html", "poetry.html", "ideas.html", "archive.html"].indexOf(file) !== -1) currentSection = "rooms.html";
    if (file === "the-closest-stranger.html") currentSection = "library.html";
    if (["author-raushan.html", "author-anushka.html"].indexOf(file) !== -1) currentSection = "authors.html";
    Array.prototype.slice.call(links.querySelectorAll("a[href]")).forEach(function (a) {
      try {
        var target = new URL(a.href, location.href);
        var targetFile = target.pathname.split("/").pop() || "index.html";
        if (target.origin === location.origin && targetFile === currentSection) {
          a.classList.add("active");
          a.setAttribute("aria-current", "page");
        }
      } catch (e) {}
    });

    var toggle = document.createElement("button");
    toggle.className = "menu-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-controls", links.id);
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation menu");
    toggle.innerHTML = '<span class="menu-toggle-icon" aria-hidden="true"><i></i><i></i></span><span class="menu-toggle-text">Menu</span>';
    links.parentElement.insertBefore(toggle, links);

    function closeMenu() {
      links.classList.remove("is-open");
      body.classList.remove("menu-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation menu");
      toggle.querySelector(".menu-toggle-text").textContent = "Menu";
    }
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") !== "true";
      links.classList.toggle("is-open", open);
      body.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      toggle.querySelector(".menu-toggle-text").textContent = open ? "Close" : "Menu";
    });
    links.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) closeMenu();
    });
  }


  /* Keep the location trail accurate on every page, not just the homepage. */
  var pageFile = location.pathname.split("/").pop() || "index.html";
  var breadcrumbMap = {
    "index.html": [{label:"Aurelis", current:true}],
    "library.html": [{label:"Aurelis", href:"index.html"},{label:"Library", current:true}],
    "rooms.html": [{label:"Aurelis", href:"index.html"},{label:"Rooms", current:true}],
    "fiction.html": [{label:"Aurelis", href:"index.html"},{label:"Rooms", href:"rooms.html"},{label:"Fiction", current:true}],
    "poetry.html": [{label:"Aurelis", href:"index.html"},{label:"Rooms", href:"rooms.html"},{label:"Poetry", current:true}],
    "ideas.html": [{label:"Aurelis", href:"index.html"},{label:"Rooms", href:"rooms.html"},{label:"Ideas", current:true}],
    "archive.html": [{label:"Aurelis", href:"index.html"},{label:"Rooms", href:"rooms.html"},{label:"Archive", current:true}],
    "authors.html": [{label:"Aurelis", href:"index.html"},{label:"Authors", current:true}],
    "author-anushka.html": [{label:"Aurelis", href:"index.html"},{label:"Authors", href:"authors.html"},{label:"Anushka", current:true}],
    "author-raushan.html": [{label:"Aurelis", href:"index.html"},{label:"Authors", href:"authors.html"},{label:"Raushan", current:true}],
    "about.html": [{label:"Aurelis", href:"index.html"},{label:"About", current:true}],
    "elsewhere.html": [{label:"Aurelis", href:"index.html"},{label:"Elsewhere", current:true}],
    "the-closest-stranger.html": [{label:"Aurelis", href:"index.html"},{label:"Library", href:"library.html"},{label:"Fiction", href:"fiction.html"},{label:"The Closest Stranger", current:true}]
  };
  var breadcrumbHost = document.querySelector(".house-map-inner, .map .wrap, .crumb .wrap");
  if (!breadcrumbHost && header) {
    var trail = document.createElement("nav");
    trail.className = "house-map aurelis-breadcrumb";
    trail.setAttribute("aria-label", "Breadcrumb");
    breadcrumbHost = document.createElement("div");
    breadcrumbHost.className = "wrap house-map-inner";
    trail.appendChild(breadcrumbHost);
    header.insertAdjacentElement("afterend", trail);
  }
  if (breadcrumbHost) {
    breadcrumbHost.classList.add("house-map-inner");
    var trailContainer = breadcrumbHost.closest(".house-map, .map, .crumb") || breadcrumbHost;
    trailContainer.setAttribute("role", "navigation");
    trailContainer.setAttribute("aria-label", "Breadcrumb");
    var crumbs = breadcrumbMap[pageFile] || [{label:"Aurelis",href:"index.html"},{label:"Library",href:"library.html"},{label:"Works",current:true}];
    breadcrumbHost.replaceChildren();
    crumbs.forEach(function (crumb, index) {
      if (index > 0) {
        var separator = document.createElement("i");
        separator.className = "aurelis-crumb-separator";
        separator.setAttribute("aria-hidden", "true");
        separator.textContent = "→";
        breadcrumbHost.appendChild(separator);
      }
      var item = document.createElement(crumb.href && !crumb.current ? "a" : "span");
      item.textContent = crumb.label;
      if (crumb.href && !crumb.current) item.href = crumb.href;
      if (crumb.current) item.setAttribute("aria-current", "page");
      breadcrumbHost.appendChild(item);
    });
  }

  var libraryGrid = document.querySelector("main .grid");
  var libraryBack = document.querySelector("main .back");
  if (libraryGrid && libraryBack && /(^|\/)library\.html$/.test(location.pathname)) {
    var searchWrap = document.createElement("div");
    searchWrap.className = "catalogue-search";
    searchWrap.innerHTML = '<label for="aurelis-search">Find something to read</label><input id="aurelis-search" type="search" autocomplete="off" placeholder="Search titles, rooms, or writers…" aria-describedby="aurelis-search-count"><span class="search-count" id="aurelis-search-count" aria-live="polite"></span>';
    libraryBack.insertAdjacentElement("afterend", searchWrap);

    var searchInput = searchWrap.querySelector("input");
    var count = searchWrap.querySelector(".search-count");
    var candidates = Array.prototype.slice.call(document.querySelectorAll("main .grid .card, main .list .item"));
    var catalogueGroups = Array.prototype.slice.call(document.querySelectorAll("main .catalogue-group"));
    var empty = document.createElement("p");
    empty.className = "search-empty";
    empty.hidden = true;
    empty.textContent = "No matching shelves yet. Try a title, room, or author.";
    var lastGroup = document.querySelector("main .catalogue-group:last-of-type");
    var firstList = document.querySelector("main .list");
    var emptyAnchor = lastGroup || firstList;
    if (emptyAnchor) emptyAnchor.insertAdjacentElement("afterend", empty);

    function filterCatalogue() {
      var query = searchInput.value.trim().toLocaleLowerCase();
      var visible = 0;
      candidates.forEach(function (item) {
        var matches = !query || item.textContent.toLocaleLowerCase().indexOf(query) !== -1;
        item.hidden = !matches;
        if (matches) visible += 1;
      });
      catalogueGroups.forEach(function (group) {
        var visibleItems = group.querySelectorAll(".list .item:not([hidden])").length;
        group.hidden = query.length > 0 && visibleItems === 0;
      });
      count.textContent = visible + (visible === 1 ? " result" : " results");
      empty.hidden = visible !== 0;
    }
    searchInput.addEventListener("input", filterCatalogue);
    filterCatalogue();
  }

  var storyReader = document.getElementById("bookReader");
  var readerSection = document.querySelector(".reader-section");
  if (storyReader && readerSection) {
    body.classList.add("aurelis-story");
    var readerShell = readerSection.querySelector(".reader-shell");
    var readerTop = readerSection.querySelector(".reader-top");
    var tools = document.createElement("div");
    tools.className = "reader-tools";
    tools.innerHTML = '<span class="reader-tools-label">Reading comfort</span><button class="reader-tool" type="button" data-reader-size="down" aria-label="Decrease text size">A−</button><button class="reader-tool" type="button" data-reader-size="up" aria-label="Increase text size">A+</button><button class="reader-tool" type="button" data-reader-theme aria-pressed="false">Night reading</button>';
    var singleReader = readerSection.querySelector(".single-reader");
    if (readerShell && singleReader) {
      if (readerTop) readerTop.insertAdjacentElement("afterend", tools);
      else readerShell.insertBefore(tools, singleReader);
    }

    var size = 1;
    function applySize() {
      storyReader.style.setProperty("--reader-font-size", size.toFixed(2) + "rem");
    }
    tools.querySelector('[data-reader-size="down"]').addEventListener("click", function () {
      size = Math.max(.9, Math.round((size - .05) * 100) / 100);
      applySize();
    });
    tools.querySelector('[data-reader-size="up"]').addEventListener("click", function () {
      size = Math.min(1.25, Math.round((size + .05) * 100) / 100);
      applySize();
    });
    tools.querySelector("[data-reader-theme]").addEventListener("click", function (event) {
      var enabled = body.classList.toggle("reading-night");
      event.currentTarget.setAttribute("aria-pressed", String(enabled));
      event.currentTarget.textContent = enabled ? "Day reading" : "Night reading";
    });

    if (readerShell && singleReader) {
      var progress = document.createElement("div");
      progress.className = "reader-progress";
      progress.setAttribute("role", "progressbar");
      progress.setAttribute("aria-label", "Story page progress");
      progress.setAttribute("aria-valuemin", "1");
      progress.setAttribute("aria-valuemax", "1");
      progress.setAttribute("aria-valuenow", "1");
      progress.innerHTML = '<div class="reader-progress-fill"></div>';
      readerShell.insertBefore(progress, singleReader);
      var fill = progress.querySelector(".reader-progress-fill");
      var indicator = document.getElementById("pageIndicator");
      function syncProgress() {
        var match = indicator && indicator.textContent.match(/(\d+)\s*\/\s*(\d+)/);
        var current = match ? Number(match[1]) : 1;
        var total = match ? Number(match[2]) : 1;
        var value = total ? Math.min(100, current / total * 100) : 0;
        fill.style.width = value + "%";
        progress.setAttribute("aria-valuemax", String(Math.max(total, 1)));
        progress.setAttribute("aria-valuenow", String(Math.max(current, 1)));
      }
      syncProgress();
      if (indicator && window.MutationObserver) {
        new MutationObserver(syncProgress).observe(indicator, { childList: true, characterData: true, subtree: true });
      }
    }
    applySize();
  }

  var revealTargets = document.querySelectorAll(".hero-grid > :first-child, .hero-card, .mini-note-inner, .heading-row, .work, .room, .person, main .card, main .note, .closing-box, .catalogue-heading, .catalogue-group .item");
  if (window.IntersectionObserver && !reduceMotion) {
    document.documentElement.classList.add("aurelis-motion-ready");
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    Array.prototype.slice.call(revealTargets).forEach(function (element, index) {
      element.classList.add("aurelis-reveal");
      element.style.transitionDelay = (index % 4) * 55 + "ms";
      observer.observe(element);
    });
  }
})();