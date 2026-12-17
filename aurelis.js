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
    links.replaceChildren();
    [
      {href:"index.html",label:"Home"},
      {href:"discover.html",label:"Discover"},
      {href:"library.html",label:"Library"},
      {href:"my-id.html",label:"My ID"},
      {href:"write.html",label:"＋ Write",className:"nav-cta"}
    ].forEach(function(item){
      var link=document.createElement("a");
      link.href=item.href;link.textContent=item.label;
      if(item.className)link.className=item.className;
      links.appendChild(link);
    });

    var file = location.pathname.split("/").pop() || "index.html";
    var currentSection = file;
    if (["fiction.html", "poetry.html", "ideas.html", "archive.html"].indexOf(file) !== -1) currentSection = "library.html";
    if (file === "the-closest-stranger.html") currentSection = "library.html";
    if (["author-raushan.html", "author-anushka.html"].indexOf(file) !== -1) currentSection = "authors.html";
    if (file === "account.html" || file === "profile.html") currentSection = "my-id.html";
    if (file === "studio.html" || file === "write.html") currentSection = "write.html";
    if (file === "read.html") currentSection = "discover.html";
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


  /* Mobile-first app navigation: AURELIS keeps its own editorial visual language. */
  if (!document.querySelector(".aurelis-bottom-nav")) {
    var bottomNav=document.createElement("nav");
    bottomNav.className="aurelis-bottom-nav";
    bottomNav.setAttribute("aria-label","Main sections");
    var fileName=location.pathname.split("/").pop()||"index.html";
    var activeTab="home";
    if(["discover.html","read.html","the-closest-stranger.html","fiction.html","poetry.html","ideas.html","archive.html"].indexOf(fileName)!==-1)activeTab="discover";
    if(fileName==="library.html")activeTab="library";
    if(["write.html","studio.html"].indexOf(fileName)!==-1)activeTab="write";
    if(["my-id.html","account.html","profile.html"].indexOf(fileName)!==-1)activeTab="my-id";
    var tabItems=[
      {id:"home",href:"index.html",icon:"⌂",label:"Home"},
      {id:"discover",href:"discover.html",icon:"⌕",label:"Discover"},
      {id:"write",href:"write.html",icon:"＋",label:"Write",featured:true},
      {id:"library",href:"library.html",icon:"▤",label:"Library"},
      {id:"my-id",href:"my-id.html",icon:"♙",label:"My ID"}
    ];
    tabItems.forEach(function(tab){
      var a=document.createElement("a");a.className="aurelis-tab"+(tab.featured?" aurelis-tab-featured":"");
      a.href=tab.href;a.setAttribute("aria-label",tab.label);
      if(tab.id===activeTab){a.classList.add("active");a.setAttribute("aria-current","page");}
      var icon=document.createElement("span");icon.className="aurelis-tab-icon";icon.setAttribute("aria-hidden","true");icon.textContent=tab.icon;
      var label=document.createElement("span");label.className="aurelis-tab-label";label.textContent=tab.label;
      a.append(icon,label);bottomNav.appendChild(a);
    });
    body.appendChild(bottomNav);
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
    "studio.html": [{label:"Aurelis", href:"index.html"},{label:"Write", current:true}],
    "write.html": [{label:"Aurelis", href:"index.html"},{label:"Write", current:true}],
    "discover.html": [{label:"Aurelis", href:"index.html"},{label:"Discover", current:true}],
    "my-id.html": [{label:"Aurelis", href:"index.html"},{label:"My ID", current:true}],
    "profile.html": [{label:"Aurelis", href:"index.html"},{label:"Author ID", current:true}],
    "read.html": [{label:"Aurelis", href:"index.html"},{label:"Discover", href:"discover.html"},{label:"Story", current:true}],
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

  /* AURELIS CORE: personal shelf, global discovery and reading continuity. */
  var AURELIS_STORE = {
    shelf: "aurelis:v2:shelf",
    progress: "aurelis:v2:progress",
    fontSize: "aurelis:v2:font-size",
    night: "aurelis:v2:night"
  };
  var AURELIS_WORKS = [
    {id:"closest-stranger",title:"The Closest Stranger",author:"Anushka",kind:"Fiction",href:"the-closest-stranger.html",keywords:"novel story long form fiction flora jule"},
    {id:"final-act",title:"The Final Act",author:"Raushan Raj",kind:"Poetry",href:"poetry.html#final-act-title",keywords:"poem poetry english verse"},
    {id:"miracle-chosen",title:"The Miracle of Being Chosen",author:"Raushan Raj",kind:"Ideas",href:"ideas.html#the-miracle-of-being-chosen",keywords:"philosophy reflection love kafka essay"}
  ];
  var AURELIS_INDEX = [
    {title:"Home",kind:"The House",href:"index.html",description:"The entrance to Aurelis."},
    {title:"Stories",kind:"The House",href:"library.html",description:"Read the published works by Raushan Raj and Anushka."},
    {title:"Fiction Room",kind:"Room 01",href:"fiction.html",description:"Stories, chapters, characters and worlds."},
    {title:"Poetry Room",kind:"Room 02",href:"poetry.html",description:"Poems, fragments and language."},
    {title:"Ideas Room",kind:"Room 03",href:"ideas.html",description:"Essays, philosophy and reflection."},
    {title:"Archive",kind:"Room 04",href:"archive.html",description:"Older and completed works."},
    
    {title:"Authors",kind:"The House",href:"authors.html",description:"Meet the two authors behind AURELIS."},
    {title:"Writer Studio",kind:"Author workspace",href:"studio.html",description:"Open the local draft desk for AURELIS authors."},
    {title:"About Aurelis",kind:"The House",href:"about.html",description:"The purpose and structure of the literary house."},
    {title:"Anushka",kind:"Author",href:"author-anushka.html",description:"Author of The Closest Stranger."},
    {title:"Raushan",kind:"Author",href:"author-raushan.html",description:"Writer and editor at Aurelis."}
  ];
  AURELIS_WORKS.forEach(function (work) {
    AURELIS_INDEX.unshift({title:work.title,kind:work.kind+" · "+work.author,href:work.href,description:work.keywords});
  });

  function aurelisRead(key, fallback) {
    try {
      var value = localStorage.getItem(key);
      return value === null ? fallback : JSON.parse(value);
    } catch (error) { return fallback; }
  }
  function aurelisWrite(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (error) { return false; }
  }
  function aurelisQuietIdentity() {
    if (localStorage.getItem("quietScribeMode") !== "google") return null;
    var profile = aurelisRead("quietScribeGoogleProfile", null);
    return profile && typeof profile.sub === "string" && profile.sub ? profile : null;
  }
  function aurelisHasQuietId() { return localStorage.getItem("aurelisAccessMode") !== "guest" && !!aurelisQuietIdentity(); }
  function aurelisAccountHref(reason) {
    var returnTo = new URL(location.href);
    if (reason === "shelf") returnTo.hash = "aurelis-shelf";
    return "account.html?reason=" + encodeURIComponent(reason || "feature") + "&return=" + encodeURIComponent(returnTo.href);
  }
  function aurelisWorkById(id) {
    for (var i=0;i<AURELIS_WORKS.length;i++) if (AURELIS_WORKS[i].id===id) return AURELIS_WORKS[i];
    return null;
  }
  function aurelisResolveWork(href) {
    try {
      var url = new URL(href, location.href);
      var file = url.pathname.split("/").pop();
      if (file==="the-closest-stranger.html") return aurelisWorkById("closest-stranger");
      if (file==="poetry.html" && url.hash==="#final-act-title") return aurelisWorkById("final-act");
      if (file==="ideas.html" && url.hash==="#the-miracle-of-being-chosen") return aurelisWorkById("miracle-chosen");
    } catch (error) {}
    return null;
  }
  function aurelisShelf() {
    var ids = aurelisRead(AURELIS_STORE.shelf, []);
    return Array.isArray(ids) ? ids.filter(function(id){return !!aurelisWorkById(id);}) : [];
  }
  function aurelisProgress() {
    var value = aurelisRead(AURELIS_STORE.progress, {});
    return value && typeof value==="object" ? value : {};
  }
  function aurelisProgressFor(id) {
    return aurelisProgress()[id] || null;
  }
  function aurelisSaveProgress(work, data) {
    if (!aurelisHasQuietId()) return;
    var all = aurelisProgress();
    all[work.id] = {
      page:data.page || 0,
      total:data.total || 0,
      percent:data.percent || 0,
      updated:Date.now(),
      title:work.title,
      author:work.author,
      kind:work.kind,
      href:work.href
    };
    aurelisWrite(AURELIS_STORE.progress, all);
    aurelisWrite("aurelis:v2:last-read", work.id);
    aurelisRenderContinue();
  }
  function aurelisMakeSaveButton(work, compact) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = compact ? "aurelis-save-btn is-compact" : "aurelis-save-btn";
    button.setAttribute("data-aurelis-save", work.id);
    var hasId = aurelisHasQuietId();
    var saved = hasId && aurelisShelf().indexOf(work.id)!==-1;
    button.setAttribute("aria-pressed", saved ? "true" : "false");
    button.textContent = saved ? "Saved ✓" : (hasId ? "＋ Save" : "🔒 Sign in to save");
    button.setAttribute("aria-label", saved ? "Remove " + work.title + " from My Shelf" : (hasId ? "Save " + work.title + " to My Shelf" : "Sign in with your Quiet Scribe ID to save " + work.title));
    return button;
  }
  function aurelisRefreshSaveButtons() {
    var hasId = aurelisHasQuietId();
    Array.prototype.slice.call(document.querySelectorAll("[data-aurelis-save]")).forEach(function(button){
      var id = button.getAttribute("data-aurelis-save");
      var saved = hasId && aurelisShelf().indexOf(id)!==-1;
      var work = aurelisWorkById(id);
      button.setAttribute("aria-pressed",String(saved));
      button.textContent = saved ? "Saved ✓" : (hasId ? "＋ Save" : "🔒 Sign in to save");
      if (work) button.setAttribute("aria-label",saved ? "Remove " + work.title + " from My Shelf" : (hasId ? "Save " + work.title + " to My Shelf" : "Sign in with your Quiet Scribe ID to save " + work.title));
    });
    document.querySelectorAll("[data-aurelis-shelf-count]").forEach(function(count){
      count.textContent = String(hasId ? aurelisShelf().length : 0);
    });
  }
  function aurelisAttachSaveControls() {
    Array.prototype.slice.call(document.querySelectorAll("a[href]")).forEach(function(anchor){
      if (anchor.closest(".aurelis-overlay") || anchor.classList.contains("aurelis-nav-action") || anchor.classList.contains("aurelis-save-link")) return;
      var work = aurelisResolveWork(anchor.getAttribute("href"));
      if (!work || anchor.parentElement.classList.contains("aurelis-work-row")) return;
      if (anchor.closest(".hero-card")) return;
      var wrapper = document.createElement("div");
      wrapper.className = "aurelis-work-row";
      anchor.parentNode.insertBefore(wrapper,anchor);
      wrapper.appendChild(anchor);
      anchor.classList.add("aurelis-work-link");
      wrapper.appendChild(aurelisMakeSaveButton(work,true));
    });
  }

  var aurelisToastTimer = null;
  function aurelisToast(message) {
    var toast = document.querySelector(".aurelis-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "aurelis-toast";
      toast.setAttribute("role","status");
      toast.setAttribute("aria-live","polite");
      body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    if (aurelisToastTimer) clearTimeout(aurelisToastTimer);
    aurelisToastTimer = setTimeout(function(){toast.classList.remove("is-visible");},2100);
  }

  var aurelisPanel = document.createElement("div");
  aurelisPanel.className = "aurelis-overlay";
  aurelisPanel.hidden = true;
  aurelisPanel.innerHTML =
    '<div class="aurelis-overlay-backdrop" data-aurelis-close></div>'+
    '<section class="aurelis-panel" role="dialog" aria-modal="true" aria-labelledby="aurelis-panel-title">'+
      '<div class="aurelis-panel-head"><div><div class="label">AURELIS PERSONAL SPACE</div><h2 id="aurelis-panel-title">Search the house</h2></div>'+
      '<button type="button" class="aurelis-panel-close" data-aurelis-close aria-label="Close panel">×</button></div>'+
      '<div class="aurelis-panel-tabs"><button type="button" data-aurelis-view="search">Search</button><button type="button" data-aurelis-view="shelf">My Shelf <span data-aurelis-shelf-count>0</span></button></div>'+
      '<div class="aurelis-panel-search"><label for="aurelis-global-search">Find a work, room or writer</label><input id="aurelis-global-search" type="search" autocomplete="off" placeholder="Try a title, author or subject…"></div>'+
      '<div class="aurelis-panel-results" id="aurelis-panel-results"></div>'+
      '<p class="aurelis-panel-foot">Saved works and reading progress stay on this device.</p>'+
    '</section>';
  body.appendChild(aurelisPanel);
  var aurelisPanelTitle = aurelisPanel.querySelector("#aurelis-panel-title");
  var aurelisPanelSearch = aurelisPanel.querySelector(".aurelis-panel-search");
  var aurelisPanelInput = aurelisPanel.querySelector("#aurelis-global-search");
  var aurelisPanelResults = aurelisPanel.querySelector("#aurelis-panel-results");
  var aurelisPanelMode = "search";
  var aurelisLastFocus = null;

  function aurelisOpenPanel(mode) {
    aurelisPanelMode = mode || "search";
    aurelisLastFocus = document.activeElement;
    aurelisPanel.hidden = false;
    body.classList.add("aurelis-panel-open");
    aurelisSetPanelMode(aurelisPanelMode);
    if (aurelisPanelMode==="search") {
      aurelisPanelInput.value = "";
      aurelisRenderSearch("");
      aurelisPanelInput.focus();
    } else {
      aurelisPanelSearch.hidden = true;
      aurelisPanelTitle.textContent = "My Shelf";
      aurelisRenderShelf();
      aurelisPanel.querySelector('[data-aurelis-view="shelf"]').focus();
    }
  }
  function aurelisClosePanel() {
    aurelisPanel.hidden = true;
    body.classList.remove("aurelis-panel-open");
    if (aurelisLastFocus && aurelisLastFocus.focus) aurelisLastFocus.focus();
  }
  function aurelisSetPanelMode(mode) {
    aurelisPanelMode = mode;
    aurelisPanelTitle.textContent = mode==="shelf" ? "My Shelf" : "Search the house";
    aurelisPanelSearch.hidden = mode==="shelf";
    aurelisPanel.querySelectorAll("[data-aurelis-view]").forEach(function(tab){
      tab.setAttribute("aria-pressed",String(tab.getAttribute("data-aurelis-view")===mode));
    });
    if (mode==="shelf") aurelisRenderShelf();
    else aurelisRenderSearch(aurelisPanelInput.value);
  }
  function aurelisRenderSearch(query) {
    var q = (query||"").trim().toLocaleLowerCase();
    aurelisPanelResults.replaceChildren();
    var results = AURELIS_INDEX.filter(function(item){
      return !q || (item.title+" "+item.kind+" "+item.description).toLocaleLowerCase().indexOf(q)!==-1;
    }).slice(0,12);
    if (!results.length) {
      var empty = document.createElement("p");
      empty.className = "aurelis-empty";
      empty.textContent = "No pages found. Try another title, author or subject.";
      aurelisPanelResults.appendChild(empty);
      return;
    }
    results.forEach(function(item){
      var link = document.createElement("a");
      link.className = "aurelis-result";
      link.href = item.href;
      var copy = document.createElement("span");
      var title = document.createElement("strong");
      title.textContent = item.title;
      var detail = document.createElement("small");
      detail.textContent = item.kind+" · "+item.description;
      copy.appendChild(title);copy.appendChild(detail);
      var arrow = document.createElement("span");arrow.className="aurelis-result-arrow";arrow.textContent="↗";
      link.appendChild(copy);link.appendChild(arrow);
      link.addEventListener("click",aurelisClosePanel);
      aurelisPanelResults.appendChild(link);
    });
  }
  function aurelisRenderShelf() {
    aurelisPanelResults.replaceChildren();
    if (!aurelisHasQuietId()) {
      var locked = document.createElement("div");
      locked.className = "aurelis-shelf-lock";
      var heading = document.createElement("h3");
      heading.textContent = "Your shelf begins with a Quiet Scribe ID.";
      var copy = document.createElement("p");
      copy.textContent = "Read the house freely. Connect the same identity you use in The Quiet Scribe to save works and keep your personal reading space.";
      var enter = document.createElement("a");
      enter.href = aurelisAccountHref("shelf");
      enter.textContent = "Continue with Quiet Scribe ID ↗";
      locked.appendChild(heading); locked.appendChild(copy); locked.appendChild(enter);
      aurelisPanelResults.appendChild(locked);
      return;
    }
    var saved = aurelisShelf();
    if (!saved.length) {
      var empty = document.createElement("div");
      empty.className = "aurelis-shelf-empty";
      var heading = document.createElement("h3");heading.textContent="Your shelf is waiting.";
      var copy = document.createElement("p");copy.textContent="Save a story, poem or reflection and it will be kept here for your next visit.";
      var explore = document.createElement("a");explore.href="library.html";explore.textContent="Explore the Library ↗";explore.addEventListener("click",aurelisClosePanel);
      empty.appendChild(heading);empty.appendChild(copy);empty.appendChild(explore);
      aurelisPanelResults.appendChild(empty);
      return;
    }
    saved.forEach(function(id){
      var work = aurelisWorkById(id);
      if (!work) return;
      var row = document.createElement("div");row.className="aurelis-shelf-item";
      var link = document.createElement("a");link.href=work.href;
      var title = document.createElement("strong");title.textContent=work.title;
      var meta = document.createElement("small");meta.textContent=work.kind+" · "+work.author;
      link.appendChild(title);link.appendChild(meta);link.addEventListener("click",aurelisClosePanel);
      var remove = document.createElement("button");remove.type="button";remove.textContent="Remove";remove.setAttribute("data-aurelis-remove",id);
      row.appendChild(link);row.appendChild(remove);aurelisPanelResults.appendChild(row);
    });
  }
  aurelisPanelInput.addEventListener("input",function(){aurelisRenderSearch(aurelisPanelInput.value);});
  aurelisPanel.addEventListener("click",function(event){
    var close = event.target.closest("[data-aurelis-close]");
    if (close) {aurelisClosePanel();return;}
    var view = event.target.closest("[data-aurelis-view]");
    if (view) {aurelisSetPanelMode(view.getAttribute("data-aurelis-view"));return;}
    var remove = event.target.closest("[data-aurelis-remove]");
    if (remove) {
      var id = remove.getAttribute("data-aurelis-remove");
      aurelisWrite(AURELIS_STORE.shelf,aurelisShelf().filter(function(value){return value!==id;}));
      aurelisRefreshSaveButtons();aurelisRenderShelf();aurelisToast("Removed from My Shelf.");
    }
  });

  if (links) {
    var searchAction = document.createElement("a");
    searchAction.href="#aurelis-search";searchAction.className="aurelis-nav-action";
    searchAction.textContent="⌕ Search";
    searchAction.addEventListener("click",function(event){event.preventDefault();aurelisOpenPanel("search");});
    var shelfAction = document.createElement("a");
    shelfAction.href="#aurelis-shelf";shelfAction.className="aurelis-nav-action";
    shelfAction.innerHTML='My Shelf <span data-aurelis-shelf-count>0</span>';
    shelfAction.addEventListener("click",function(event){event.preventDefault();aurelisOpenPanel("shelf");});
    links.appendChild(searchAction);links.appendChild(shelfAction);
  }
  document.addEventListener("keydown",function(event){
    if (event.key==="Escape" && !aurelisPanel.hidden) {aurelisClosePanel();return;}
    if ((event.ctrlKey||event.metaKey) && event.key.toLowerCase()==="k") {
      event.preventDefault();aurelisOpenPanel("search");return;
    }
    if (event.key==="/" && aurelisPanel.hidden && !event.target.closest("input,textarea,select,[contenteditable='true']")) {
      event.preventDefault();aurelisOpenPanel("search");
    }
  });
  aurelisPanel.addEventListener("keydown",function(event){
    if(event.key!=="Tab")return;
    var focusable=Array.prototype.slice.call(aurelisPanel.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]')).filter(function(el){return !el.hidden && !el.closest("[hidden]");});
    if(!focusable.length)return;
    if(event.shiftKey && document.activeElement===focusable[0]){event.preventDefault();focusable[focusable.length-1].focus();}
    else if(!event.shiftKey && document.activeElement===focusable[focusable.length-1]){event.preventDefault();focusable[0].focus();}
  });

  aurelisAttachSaveControls();
  aurelisRefreshSaveButtons();
  if (location.hash === "#aurelis-shelf" && aurelisHasQuietId()) aurelisOpenPanel("shelf");
  document.addEventListener("click",function(event){
    var button=event.target.closest("[data-aurelis-save]");
    if(!button)return;
    event.preventDefault();event.stopPropagation();
    if (!aurelisHasQuietId()) {
      aurelisOpenPanel("shelf");
      aurelisToast("Connect your Quiet Scribe ID to save works.");
      return;
    }
    var id=button.getAttribute("data-aurelis-save"),saved=aurelisShelf();
    if(saved.indexOf(id)!==-1){saved=saved.filter(function(value){return value!==id;});aurelisWrite(AURELIS_STORE.shelf,saved);aurelisToast("Removed from My Shelf.");}
    else {saved.push(id);aurelisWrite(AURELIS_STORE.shelf,saved);aurelisToast("Saved to My Shelf.");}
    aurelisRefreshSaveButtons();
    if(aurelisPanelMode==="shelf"&&!aurelisPanel.hidden)aurelisRenderShelf();
  });

  /* Save and restore reading preferences on the dedicated reading pages. */
  if (storyReader && tools) {
    var storedSize = Number(aurelisRead(AURELIS_STORE.fontSize,1));
    if (isFinite(storedSize)) {size=Math.max(.9,Math.min(1.25,storedSize));applySize();}
    var storedNight = aurelisRead(AURELIS_STORE.night,false)===true;
    if (storedNight) body.classList.add("reading-night");
    var nightButton = tools.querySelector("[data-reader-theme]");
    if (nightButton) {nightButton.setAttribute("aria-pressed",String(storedNight));nightButton.textContent=storedNight?"Day reading":"Night reading";}
    tools.addEventListener("click",function(event){
      if(event.target.closest("[data-reader-size]")) aurelisWrite(AURELIS_STORE.fontSize,size);
      if(event.target.closest("[data-reader-theme]")) aurelisWrite(AURELIS_STORE.night,body.classList.contains("reading-night"));
    });

    var storySaveButton = aurelisMakeSaveButton(aurelisWorkById("closest-stranger"),false);
    storySaveButton.classList.add("aurelis-save-current");
    tools.insertBefore(storySaveButton,tools.firstChild);
    var savedStory = aurelisProgressFor("closest-stranger");
    var resumeButton = document.createElement("button");
    resumeButton.type="button";resumeButton.className="reader-tool aurelis-resume-button";
    resumeButton.textContent=savedStory && savedStory.page>1 ? "Resume page "+savedStory.page : "Start from page 1";
    resumeButton.addEventListener("click",function(){
      var enterButton=document.getElementById("enter");
      if(enterButton)enterButton.click();
      var latestStory=aurelisProgressFor("closest-stranger");
      var targetPage=latestStory && latestStory.page>1 ? latestStory.page : 1;
      setTimeout(function(){
        if(window.AurelisReader && typeof window.AurelisReader.goToPage==="function") window.AurelisReader.goToPage(targetPage);
      },1100);
    });
    tools.appendChild(resumeButton);
    if(!aurelisHasQuietId() || !savedStory || savedStory.page<=1) resumeButton.hidden=true;

    var indicator=document.getElementById("pageIndicator");
    function recordStoryProgress(){
      if(!indicator)return;
      var match=indicator.textContent.match(/(\d+)\s*\/\s*(\d+)/);
      if(!match)return;
      var pageNo=Number(match[1]),total=Number(match[2]);
      if(pageNo>1)aurelisSaveProgress(aurelisWorkById("closest-stranger"),{page:pageNo,total:total,percent:Math.round(pageNo/total*100)});
      if(resumeButton){resumeButton.textContent="Resume page "+pageNo;resumeButton.hidden=pageNo<=1;}
    }
    if(indicator&&window.MutationObserver){
      new MutationObserver(recordStoryProgress).observe(indicator,{childList:true,characterData:true,subtree:true});
    }
  }

  /* Long-form poems and essays remember how far the reader has travelled. */
  var scrollWork = null;
  if (pageFile==="poetry.html") scrollWork=aurelisWorkById("final-act");
  if (pageFile==="ideas.html") scrollWork=aurelisWorkById("miracle-chosen");
  if (scrollWork) {
    var scrollTarget = pageFile==="poetry.html" ? document.querySelector(".reader") : document.getElementById("the-miracle-of-being-chosen");
    if (scrollTarget) {
      var articleSaveButton = aurelisMakeSaveButton(scrollWork,false);
      articleSaveButton.classList.add("aurelis-save-current");
      var articleTitle = scrollTarget.querySelector("h2");
      if (articleTitle) articleTitle.insertAdjacentElement("afterend",articleSaveButton);
      var savedScroll = aurelisProgressFor(scrollWork.id);
      var bar=document.createElement("div");bar.className="aurelis-scroll-progress";bar.innerHTML="<span></span>";
      scrollTarget.insertAdjacentElement("beforebegin",bar);
      var barFill=bar.querySelector("span"),lastSavedPercent=-1;
      function trackArticleProgress(){
        var rect=scrollTarget.getBoundingClientRect();
        var start=window.scrollY+rect.top;
        var range=Math.max(1,scrollTarget.offsetHeight-window.innerHeight*.65);
        var percent=Math.max(0,Math.min(100,Math.round((window.scrollY-start+window.innerHeight*.35)/range*100)));
        barFill.style.width=percent+"%";
        if(percent>=5 && (lastSavedPercent<0 || Math.abs(percent-lastSavedPercent)>=4)){
          aurelisSaveProgress(scrollWork,{percent:percent});
          lastSavedPercent=percent;
        }
      }
      window.addEventListener("scroll",trackArticleProgress,{passive:true});
      trackArticleProgress();
      var resumeArticle=document.createElement("button");
      resumeArticle.type="button";resumeArticle.className="aurelis-save-btn aurelis-resume-article";
      resumeArticle.textContent=savedScroll && savedScroll.percent>5 ? "Continue from "+savedScroll.percent+"%" : "Reading progress";
      if(!aurelisHasQuietId() || !savedScroll || savedScroll.percent<=5)resumeArticle.hidden=true;
      var articleHeading=scrollTarget.querySelector("h2") || scrollTarget;
      articleHeading.insertAdjacentElement("afterend",resumeArticle);
      resumeArticle.addEventListener("click",function(){
        var saved=aurelisProgressFor(scrollWork.id);
        if(saved&&saved.percent>0){
          var startY=window.scrollY+scrollTarget.getBoundingClientRect().top;
          var target=startY+(scrollTarget.offsetHeight-window.innerHeight*.65)*(saved.percent/100);
          window.scrollTo({top:target,behavior:"smooth"});
        }
      });
    }
  }

  /* One compact "continue reading" surface on the home and library pages. */
  function aurelisRenderContinue(){
    if (!aurelisHasQuietId()) return;
    var host = pageFile==="index.html" ? document.querySelector(".mini-note") : (pageFile==="library.html" ? document.querySelector("main .back") : null);
    if(!host || document.querySelector(".aurelis-continue"))return;
    var progress=aurelisProgress(),lastId=aurelisRead("aurelis:v2:last-read","");
    var last=lastId && progress[lastId] ? lastId : "";
    if(!last){
      var ids=Object.keys(progress);
      ids.sort(function(a,b){return (progress[b].updated||0)-(progress[a].updated||0);});
      last=ids.length?ids[0]:"";
    }
    var work=aurelisWorkById(last),state=last&&progress[last];
    if(!work||!state||((state.page||0)<=1&&(state.percent||0)<=5))return;
    var card=document.createElement("section");card.className="aurelis-continue";
    var copy=document.createElement("div");
    var label=document.createElement("div");label.className="label";label.textContent="PICK UP WHERE YOU LEFT OFF";
    var title=document.createElement("h2");title.textContent=work.title;
    var meta=document.createElement("p");meta.textContent=work.author+" · "+(state.page ? "Page "+state.page+" of "+state.total : state.percent+"% read");
    copy.appendChild(label);copy.appendChild(title);copy.appendChild(meta);
    var link=document.createElement("a");link.href=work.href;link.textContent="Continue reading ↗";
    card.appendChild(copy);card.appendChild(link);
    host.insertAdjacentElement(host.classList.contains("back")?"afterend":"afterend",card);
  }
  aurelisRenderContinue();


  /* Installable app shell and offline-ready reading status. */
  if (document.querySelector("footer") && !document.querySelector(".aurelis-connection")) {
    var connectionStatus=document.createElement("span");
    connectionStatus.className="aurelis-connection";
    connectionStatus.setAttribute("role","status");
    connectionStatus.textContent=navigator.onLine ? "Connecting your reading space…" : "Offline mode";
    var footerHost=document.querySelector("footer .footer-inner, footer .wrap");
    if(footerHost)footerHost.appendChild(connectionStatus);
    function updateConnectionStatus(){
      connectionStatus.textContent=navigator.onLine ? "Online · your shelf is saved on this device" : "Offline · cached pages remain available";
      connectionStatus.classList.toggle("is-offline",!navigator.onLine);
    }
    window.addEventListener("online",updateConnectionStatus);
    window.addEventListener("offline",updateConnectionStatus);
    updateConnectionStatus();
    if("serviceWorker" in navigator && (location.protocol==="https:" || location.hostname==="localhost")){
      navigator.serviceWorker.register("./aurelis-sw.js",{scope:"./"}).then(function(){
        connectionStatus.textContent=navigator.onLine ? "Offline reading enabled" : "Offline reading available";
        connectionStatus.classList.add("is-ready");
      }).catch(function(){
        connectionStatus.textContent=navigator.onLine ? "Online reading" : "Offline mode";
      });
    }
  }

})();