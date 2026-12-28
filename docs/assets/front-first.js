/* sol-glo.app, Home: runs in the head, before the page is drawn. It says whether this browser can play the front, and
   asks for the one scene of the visitor's hour, so that no other is loaded first. No storage, no other request. */
(function () {
  "use strict";
  var root = document.documentElement;
  if (!(window.CSS && CSS.supports && CSS.supports("color", "color-mix(in srgb, red, blue)") && window.ResizeObserver &&
        window.IntersectionObserver && Element.prototype.getAnimations && Element.prototype.replaceChildren)) return;
  var asked = location.search.match(/[?&]h=(\d+(?:\.\d+)?)/), day = new Date();   // ?h=19 shows the front at that hour
  var clock = asked ? Math.min(23.9, +asked[1]) : day.getHours() + day.getMinutes() / 60;
  var own = clock < 4.4 || clock > 22.3 ? 22.3 : clock;
  window.solGloFront = {
    clock: clock,
    own: own,
    scene: own < 5.8 ? "night" : own < 9.05 ? "dawn" : own < 17.4 ? "day" : own < 20.6 ? "evening" : "night",
    // The cut of a scene for this window: "-p" for an upright one, "-m" for a small one, "" for the whole picture.
    cut: function (w, h) { return w / h < 1 ? "-p" : Math.max(w, h * 16 / 9) * Math.min(2, window.devicePixelRatio || 1) <= 1500 ? "-m" : ""; }
  };
  root.classList.add("front-js");
  function preload(href, as, type) {
    var l = document.createElement("link");
    l.rel = "preload"; l.as = as; l.href = href;
    if (type) { l.type = type; l.crossOrigin = "anonymous"; } else l.fetchPriority = "high";
    document.head.appendChild(l);
  }
  preload("/assets/front/lakeside-" + solGloFront.scene + solGloFront.cut(innerWidth, Math.max(540, innerHeight)) + ".webp", "image");
  preload("/fonts/Fraunces-Italic.woff2", "font", "font/woff2");
  preload("/fonts/Fraunces-Roman.woff2", "font", "font/woff2");
  // Should front.js not arrive, the page falls back to the plain front.
  addEventListener("error", function (e) { if (e.target && e.target.tagName === "SCRIPT") root.classList.remove("front-js"); }, true);
})();
