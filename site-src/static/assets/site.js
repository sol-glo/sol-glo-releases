/* sol-glo.app: fills in the newest release (version, date, size) and the list on What's new, from GitHub's
   public API. Without this script the pages still work: the download buttons point at the newest installer by
   themselves, and the release lines link to GitHub's release page. No cookies, no storage, no other requests. */
(function () {
  "use strict";
  var API = "https://api.github.com/repos/sol-glo/sol-glo-releases/releases";
  var REPO = "https://github.com/sol-glo/sol-glo-releases/releases";

  function date(iso) {
    return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  }
  function mb(bytes) { return Math.round(bytes / 1048576) + " MB"; }
  function version(r) { return String(r.tag_name || "").replace(/^v/, ""); }
  function asset(r, name) {
    for (var i = 0; i < (r.assets || []).length; i++) if (r.assets[i].name === name) return r.assets[i];
    return null;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function getJson(url) {
    return fetch(url, { headers: { Accept: "application/vnd.github+json" }, credentials: "omit", referrerPolicy: "no-referrer" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }

  var latest = document.querySelectorAll("[data-release]");
  if (latest.length) {
    getJson(API + "/latest").then(function (r) {
      var setup = asset(r, "SolGlo-win-Setup.exe"), portable = asset(r, "SolGlo-win-Portable.zip");
      var values = {
        version: version(r),
        date: date(r.published_at),
        "setup-size": setup ? mb(setup.size) : "",
        "portable-size": portable ? mb(portable.size) : ""
      };
      latest.forEach(function (e) {
        var parts = e.getAttribute("data-release").split(" ").map(function (k) {
          return k === "version" ? "Version " + values.version : k === "date" ? "released " + values.date : values[k];
        }).filter(Boolean);
        if (parts.length) e.textContent = parts.join(" · ");
      });
    }).catch(function () { /* keep the link to the release page */ });
  }

  var list = document.getElementById("releases");
  if (list) {
    getJson(API + "?per_page=30").then(function (all) {
      var shown = all.filter(function (r) { return !r.draft && !r.prerelease; }).slice(0, 15);
      if (!shown.length) return;
      var frag = document.createDocumentFragment();
      shown.forEach(function (r, i) {
        var card = el("section", "card release");
        var h = el("h2", null, "Sol-Glo " + version(r));
        if (i === 0) h.appendChild(el("span", "tag", "Latest"));
        card.appendChild(h);
        card.appendChild(el("p", "updated", "Released " + date(r.published_at)));
        var body = String(r.body || "").trim();
        if (body) {
          body.split(/\n\s*\n/).forEach(function (para) {
            var lines = para.split("\n");
            if (lines.every(function (l) { return /^\s*[-*] /.test(l); })) {
              var ul = el("ul");
              lines.forEach(function (l) { ul.appendChild(el("li", null, l.replace(/^\s*[-*] /, "").replace(/\*\*/g, ""))); });
              card.appendChild(ul);
            } else {
              card.appendChild(el("p", null, para.replace(/^#+\s*/, "").replace(/\*\*/g, "")));
            }
          });
        } else {
          card.appendChild(el("p", "soft", "No notes were published for this version."));
        }
        var a = el("a", null, "Files for " + version(r) + " on GitHub");
        a.href = REPO + "/tag/" + encodeURIComponent(r.tag_name);
        var p = el("p", "soft"); p.appendChild(a); card.appendChild(p);
        frag.appendChild(card);
      });
      list.replaceChildren(frag);
    }).catch(function () { /* keep the list the page was built with */ });
  }
})();
