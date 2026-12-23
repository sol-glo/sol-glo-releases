/* sol-glo.app: fills in the newest release's version, date and size on Home and Download, from GitHub's public
   API. What's new is written into the page at build time and this script never touches it (the GitHub releases
   carry no notes). Without this script the pages still work: the download buttons point at the newest installer by
   themselves. No cookies, no storage, no other requests. */
(function () {
  "use strict";
  var API = "https://api.github.com/repos/sol-glo/sol-glo-releases/releases";

  // The day in New York, as on What's new, whatever time zone the visitor is in.
  function date(iso) {
    return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "America/New_York" });
  }
  function mb(bytes) { return Math.round(bytes / 1048576) + " MB"; }
  function version(r) { return String(r.tag_name || "").replace(/^v/, ""); }
  function asset(r, name) {
    for (var i = 0; i < (r.assets || []).length; i++) if (r.assets[i].name === name) return r.assets[i];
    return null;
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

})();
