/*
 * Page script for the examples site. Load it as the first script of the page, after examples.js.
 *
 * It adds the header, footer and theme switch to every page, and then builds the rest of the
 * page by type:
 *   example page   a page whose file name is in examples.js: the intro, the demo card, the code
 *                  of the page, and the previous/next links. The existing body (minus scripts)
 *                  becomes the demo, so an example page only has to contain its demo and scripts.
 *   gallery        <body data-page="gallery"> with <main id="gallery">
 *   landing        <body data-page="landing">: the featured examples are drawn into #featured
 *
 * Open any example with ?thumb to see the demo alone (the thumbnail script uses it).
 * No library is needed: the demos load their own jQuery.
 */
(function () {
  "use strict";

  var REPO = "https://github.com/steveohara/pivottablexp";
  var HLJS = "https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.11.1/highlight.min.js";
  var SITE = window.PIVOT_SITE || { categories: [], examples: [] };

  var scriptUrl = document.currentScript ? document.currentScript.src : "";
  var assetsUrl = scriptUrl.replace(/[^/]*$/, "");
  var examplesUrl = new URL("../", assetsUrl).href;
  var rootUrl = new URL("../", examplesUrl).href;

  // ---------- Theme (set before the page is painted) ----------

  var root = document.documentElement;
  try {
    var saved = localStorage.getItem("pvt-theme");
    if (saved === "light" || saved === "dark") root.setAttribute("data-pvt-theme", saved);
  } catch (e) {
    /* storage can be blocked: follow the system */
  }
  var asked = location.search.match(/[?&]theme=(light|dark)/); // for links and screenshots, not remembered
  if (asked) root.setAttribute("data-pvt-theme", asked[1]);
  if (/[?&]thumb(&|=|$)/.test(location.search)) root.classList.add("thumb-mode");

  function isDark() {
    var set = root.getAttribute("data-pvt-theme");
    if (set) return set === "dark";
    return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }

  function toggleTheme() {
    var next = isDark() ? "light" : "dark";
    root.setAttribute("data-pvt-theme", next);
    try {
      localStorage.setItem("pvt-theme", next);
    } catch (e) {
      /* ignore */
    }
  }

  // ---------- Small helpers ----------

  function h(tag, attrs) {
    var node = document.createElement(tag);
    for (var key in attrs || {}) {
      if (attrs[key] == null || attrs[key] === false) continue;
      if (key === "class") node.className = attrs[key];
      else if (key === "html") node.innerHTML = attrs[key]; // only ever our own constants
      else if (key.slice(0, 2) === "on") node.addEventListener(key.slice(2), attrs[key]);
      else node.setAttribute(key, attrs[key]);
    }
    for (var i = 2; i < arguments.length; i++) {
      var kid = arguments[i];
      if (kid == null || kid === false) continue;
      node.appendChild(typeof kid === "string" ? document.createTextNode(kid) : kid);
    }
    return node;
  }

  var ICONS = {
    logo:
      '<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#5b52f0"/><stop offset="1" stop-color="#c026d3"/></linearGradient></defs>' +
      '<rect width="32" height="32" rx="8" fill="url(#lg)"/>' +
      '<g fill="#fff"><rect x="6" y="6" width="8" height="5" rx="1.5" opacity=".95"/>' +
      '<rect x="16" y="6" width="10" height="5" rx="1.5" opacity=".55"/>' +
      '<rect x="6" y="13" width="8" height="5" rx="1.5" opacity=".55"/>' +
      '<rect x="16" y="13" width="10" height="5" rx="1.5" opacity=".95"/>' +
      '<rect x="6" y="20" width="8" height="5" rx="1.5" opacity=".95"/>' +
      '<rect x="16" y="20" width="10" height="5" rx="1.5" opacity=".35"/></g></svg>',
    sun:
      '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon:
      '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    fork:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="6" cy="5" r="2.5"/><circle cx="18" cy="5" r="2.5"/><circle cx="12" cy="19" r="2.5"/>' +
      '<path d="M6 7.5v1.5a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V7.5M12 12v4.5"/></svg>',
    arrow:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    copy:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>',
  };

  // ---------- Header and footer ----------

  function link(href, text, current) {
    return h("a", { href: href, "aria-current": current ? "page" : null }, text);
  }

  function buildHeader(page) {
    var theme = h("button", {
      class: "theme-toggle",
      type: "button",
      "aria-label": "Switch between the light and dark theme",
      title: "Switch theme",
      html: ICONS.sun + ICONS.moon,
      onclick: toggleTheme,
    });
    var github = h("a", { href: REPO, "aria-label": "PivotTableXP on GitHub" });
    github.innerHTML = ICONS.fork + '<span class="label">GitHub</span>';
    var brand = h("a", { class: "brand", href: rootUrl, html: ICONS.logo });
    brand.appendChild(document.createTextNode("PivotTableXP"));
    return h(
      "header",
      { class: "site-header" },
      h(
        "div",
        { class: "wrap" },
        brand,
        h(
          "nav",
          { class: "site-nav", "aria-label": "Main" },
          link(rootUrl, "Home", page === "landing"),
          link(examplesUrl, "Examples", page === "gallery" || page === "example"),
          github,
          theme,
        ),
      ),
    );
  }

  function buildFooter() {
    return h(
      "footer",
      { class: "site-footer" },
      h(
        "div",
        { class: "wrap" },
        h(
          "span",
          {},
          "PivotTableXP is based on ",
          h("a", { href: "https://github.com/nicolaskruchten/pivottable" }, "PivotTable.js"),
          " by Nicolas Kruchten. MIT licence.",
        ),
        h(
          "span",
          {},
          h("a", { href: REPO }, "Source on GitHub"),
          " · ",
          h("a", { href: REPO + "/blob/master/README.md" }, "Read me"),
        ),
      ),
    );
  }

  // ---------- Example pages ----------

  function currentId() {
    var m = location.pathname.match(/([^/]+)\.html$/);
    return m ? m[1] : "";
  }

  function byId(id) {
    for (var i = 0; i < SITE.examples.length; i++) if (SITE.examples[i].id === id) return i;
    return -1;
  }

  function categoryOf(id) {
    for (var i = 0; i < SITE.categories.length; i++) if (SITE.categories[i].id === id) return SITE.categories[i];
    return { id: id, name: id };
  }

  /** The text of the demo's own scripts, without the shared indentation */
  function codeOf(scripts) {
    return scripts
      .map(function (s) {
        var lines = s.textContent.replace(/^\s*\n/, "").replace(/\s+$/, "").split("\n");
        var indent = Infinity;
        lines.forEach(function (l) {
          if (l.trim()) indent = Math.min(indent, l.match(/^\s*/)[0].length);
        });
        if (!isFinite(indent)) indent = 0;
        return lines
          .map(function (l) {
            return l.slice(indent);
          })
          .join("\n");
      })
      .join("\n\n");
  }

  function highlight(codeNode) {
    if (window.hljs) return window.hljs.highlightElement(codeNode);
    var s = document.createElement("script");
    s.src = HLJS;
    s.onload = function () {
      if (window.hljs) window.hljs.highlightElement(codeNode);
    };
    document.head.appendChild(s); // if the CDN is unreachable the code simply stays plain
  }

  function copyButton(getText) {
    var btn = h("button", { class: "btn", type: "button", html: ICONS.copy });
    var label = document.createTextNode("Copy");
    btn.appendChild(label);
    btn.addEventListener("click", function () {
      var done = function () {
        label.nodeValue = "Copied";
        setTimeout(function () {
          label.nodeValue = "Copy";
        }, 1600);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(getText()).then(done, function () {});
    });
    return btn;
  }

  function buildExample(ex, index) {
    var body = document.body;
    var scripts = [].slice.call(body.querySelectorAll("script")).filter(function (s) {
      return !s.src && (!s.type || /javascript/.test(s.type));
    });
    var code = codeOf(scripts);

    // everything that is not a script becomes the demo
    var demoBody = h("div", { class: "demo-body" });
    [].slice.call(body.childNodes).forEach(function (n) {
      if (n.nodeType === 1 && n.tagName === "SCRIPT") return;
      if (n.nodeType === 1 && (n.classList.contains("site-header") || n.classList.contains("skip-link"))) return;
      demoBody.appendChild(n);
    });
    var demo = h("section", { class: "card demo pvt-demo", "aria-label": "Live demo" }, demoBody);
    if (ex.surface) demo.setAttribute("data-pvt-theme", ex.surface); // a chart that draws on white

    var cat = categoryOf(ex.category);
    var chips = h("div", { class: "chips" });
    if (ex.isNew) chips.appendChild(h("span", { class: "chip chip-new" }, "New in PivotTableXP"));
    (ex.uses || []).forEach(function (u) {
      chips.appendChild(h("span", { class: "chip" }, u));
    });

    var main = h(
      "main",
      { class: "wrap example-main", id: "main" },
      h(
        "div",
        { class: "crumbs" },
        h("a", { href: examplesUrl }, "Examples"),
        " / ",
        h("a", { href: examplesUrl + "#" + cat.id }, cat.name),
      ),
      h("div", { class: "intro" }, h("h1", {}, ex.title), h("p", {}, ex.summary), chips),
      h("div", { class: "section-label" }, h("span", {}, "Live demo")),
      demo,
    );

    if (code) {
      var codeNode = h("code", { class: "language-javascript" }, code);
      main.appendChild(
        h(
          "section",
          { class: "code-section" },
          h("div", { class: "section-label" }, h("span", {}, "The code")),
          h(
            "div",
            { class: "card code-card" },
            h(
              "div",
              { class: "code-bar" },
              h("span", {}, "examples/" + ex.id + ".html"),
              h(
                "span",
                {},
                h("a", { class: "btn", href: REPO + "/blob/master/examples/" + ex.id + ".html" }, "View source "),
                " ",
                copyButton(function () {
                  return code;
                }),
              ),
            ),
            h("pre", {}, codeNode),
          ),
        ),
      );
      highlight(codeNode);
    }

    var prev = SITE.examples[index - 1];
    var next = SITE.examples[index + 1];
    if (prev || next) {
      var pager = h("nav", { class: "pager", "aria-label": "More examples" });
      if (prev)
        pager.appendChild(
          h("a", { class: "prev", href: prev.id + ".html", rel: "prev" }, h("small", {}, "Previous"), h("strong", {}, prev.title)),
        );
      if (next)
        pager.appendChild(
          h("a", { class: "next", href: next.id + ".html", rel: "next" }, h("small", {}, "Next"), h("strong", {}, next.title)),
        );
      main.appendChild(pager);
    }
    body.appendChild(main);
  }

  // ---------- Cards, gallery and landing ----------

  function card(ex) {
    var img = h("img", { src: assetsUrl + "thumbs/" + (ex.thumbFrom || ex.id) + ".png", alt: "", loading: "lazy" });
    img.addEventListener("error", function () {
      img.remove();
    });
    var thumb = h("div", { class: "ex-thumb" }, img);
    if (ex.isNew) thumb.appendChild(h("span", { class: "chip chip-new" }, "New"));
    var chips = h("div", { class: "chips" });
    (ex.uses || []).slice(0, 3).forEach(function (u) {
      chips.appendChild(h("span", { class: "chip" }, u));
    });
    return h(
      "a",
      { class: "card ex-card", href: examplesUrl + ex.id + ".html" },
      thumb,
      h("div", { class: "ex-body" }, h("h3", {}, ex.title), h("p", {}, ex.summary), chips),
    );
  }

  function buildGallery() {
    var main = document.getElementById("gallery");
    var query = "";
    var active = "all";
    var results = h("div", { id: "results" });

    var search = h("input", {
      class: "search",
      type: "search",
      placeholder: "Search the examples (press / )",
      "aria-label": "Search the examples",
    });
    var chips = h("div", { class: "chips", role: "group", "aria-label": "Filter by topic" });
    var buttons = {};

    function chip(id, name) {
      var b = h("button", { class: "chip", type: "button", "aria-pressed": "false" }, name);
      b.addEventListener("click", function () {
        active = id;
        render();
      });
      buttons[id] = b;
      chips.appendChild(b);
    }
    chip("all", "All");
    SITE.categories.forEach(function (c) {
      chip(c.id, c.name);
    });

    function matches(ex) {
      if (active !== "all" && ex.category !== active) return false;
      if (!query) return true;
      var hay = (ex.title + " " + ex.summary + " " + (ex.uses || []).join(" ")).toLowerCase();
      return query.split(/\s+/).every(function (w) {
        return hay.indexOf(w) !== -1;
      });
    }

    function render() {
      for (var id in buttons) buttons[id].setAttribute("aria-pressed", String(id === active));
      results.textContent = "";
      var shown = 0;
      SITE.categories.forEach(function (c) {
        var list = SITE.examples.filter(function (ex) {
          return ex.category === c.id && matches(ex);
        });
        if (!list.length) return;
        shown += list.length;
        var grid = h("div", { class: "grid" });
        list.forEach(function (ex) {
          grid.appendChild(card(ex));
        });
        results.appendChild(h("h2", { class: "group-title", id: c.id }, c.name));
        results.appendChild(h("p", { class: "group-blurb" }, c.blurb));
        results.appendChild(grid);
      });
      if (!shown) results.appendChild(h("p", { class: "empty" }, "No examples match. Try fewer words."));
      if (location.hash.length > 1 && active === "all" && !query) {
        var target = document.getElementById(location.hash.slice(1));
        if (target) target.scrollIntoView();
      }
    }

    search.addEventListener("input", function () {
      query = search.value.trim().toLowerCase();
      render();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && document.activeElement !== search && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        search.focus();
      }
    });

    main.appendChild(h("div", { class: "toolbar" }, search, chips));
    main.appendChild(results);
    render();
  }

  function buildFeatured() {
    var mount = document.getElementById("featured");
    if (!mount) return;
    SITE.examples
      .filter(function (ex) {
        return ex.featured;
      })
      .forEach(function (ex) {
        mount.appendChild(card(ex));
      });
  }

  // ---------- Copy buttons for the static snippets on the landing page ----------

  function enhanceSnippets() {
    [].forEach.call(document.querySelectorAll("[data-copy]"), function (pre) {
      var wrap = h("div", { class: "copy-wrap" });
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);
      wrap.appendChild(
        copyButton(function () {
          return pre.textContent;
        }),
      );
    });
  }

  // ---------- Thumbnail mode ----------

  /** Zoom the demo so its content fills the frame, which makes small examples readable as a thumbnail */
  function fitThumbnail() {
    var area = document.querySelector(".demo-body");
    if (!area) return;
    var origin = area.getBoundingClientRect();
    var right = 0;
    var bottom = 0;
    [].forEach.call(area.querySelectorAll("*"), function (el) {
      if (el.closest(".pvtFilterBox")) return;
      var tag = el.tagName.toLowerCase();
      if (el.children.length && tag !== "table" && tag !== "svg") return;
      var box = el.getBoundingClientRect();
      if (!box.width || !box.height) return;
      right = Math.max(right, box.right - origin.left);
      bottom = Math.max(bottom, box.bottom - origin.top);
    });
    if (!right || !bottom) return;
    var scale = Math.min((window.innerWidth - 40) / right, (window.innerHeight - 40) / bottom);
    area.style.zoom = String(Math.max(0.6, Math.min(scale, 3.2)));
  }

  // ---------- Start ----------

  function init() {
    var body = document.body;
    var id = currentId();
    var index = byId(id);
    var page = body.getAttribute("data-page") || (index >= 0 ? "example" : "");
    body.classList.add("site");

    body.insertBefore(buildHeader(page), body.firstChild);
    body.insertBefore(h("a", { class: "skip-link", href: "#main" }, "Skip to the content"), body.firstChild);

    if (page === "example") {
      var ex = SITE.examples[index];
      document.title = ex.title + " | PivotTableXP examples";
      buildExample(ex, index);
    } else if (page === "gallery") {
      buildGallery();
    } else if (page === "landing") {
      buildFeatured();
      enhanceSnippets();
    }
    body.appendChild(buildFooter());
    root.classList.add("site-ready");
    if (root.classList.contains("thumb-mode")) setTimeout(fitThumbnail, 4000);
  }

  document.addEventListener("DOMContentLoaded", init);
  setTimeout(function () {
    root.classList.add("site-ready"); // never leave the page hidden if something above fails
  }, 3000);
})();
