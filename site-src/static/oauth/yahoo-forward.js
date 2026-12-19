/* Sol-Glo's Yahoo sign-in hand-back. Yahoo sends the browser here with ?code=...&state=... (or ?error=...).
   This page forwards ONLY to Sol-Glo's own listener on this PC, http://127.0.0.1:<port>/, where <port> is the
   digits before the first "." in `state` (1024-65535). Nothing else from the address is copied: the query is
   rebuilt from `code` (or `error`) and `state`, by name. A `state` of "p.<random>" (paste mode) forwards nothing
   and shows the code for the user to paste into Sol-Glo. Anything else forwards nothing and shows an error.
   No other script, no analytics, no storage, no network requests. */
(function () {
  "use strict";

  var STATE = /^([1-9][0-9]{3,4})\.([A-Za-z0-9_-]{16,256})$/;   // "<port>.<random>", made by Sol-Glo
  var CODE = /^[\x21-\x7E]{1,4096}$/;                            // printable ASCII, no spaces (RFC 6749 VSCHAR)
  var PASTE = /^p\.[A-Za-z0-9_-]{16,256}$/;                       // "p.<random>": paste mode, never forwarded
  var ERROR = /^[A-Za-z0-9_.-]{1,64}$/;

  function one(params, name) {
    var all = params.getAll(name);
    return all.length === 1 ? all[0] : (all.length === 0 ? null : undefined);
  }

  // What to do with this address: {forward: url}, {paste: code}, or null (nothing forwarded, nothing shown).
  function decide(search) {
    var params = new URLSearchParams(search);
    var state = one(params, "state"), code = one(params, "code"), error = one(params, "error");
    if (typeof state !== "string" || code === undefined || error === undefined) return null;
    if (PASTE.test(state)) return code !== null && error === null && CODE.test(code) ? { paste: code } : null;
    var url = target(params, state, code, error);
    return url ? { forward: url } : null;
  }

  function target(params, state, code, error) {
    var m = STATE.exec(state);
    if (!m) return null;
    var port = Number(m[1]);
    if (!(port >= 1024 && port <= 65535)) return null;
    var first;
    if (code !== null && error === null && CODE.test(code)) first = "code=" + encodeURIComponent(code);
    else if (error !== null && code === null && ERROR.test(error)) first = "error=" + encodeURIComponent(error);
    else return null;
    return "http://127.0.0.1:" + port + "/?" + first + "&state=" + encodeURIComponent(state);
  }

  if (typeof module === "object" && module.exports) { module.exports = { decide: decide }; return; }

  var search = window.location.search;
  try { window.history.replaceState(null, "", window.location.pathname); } catch (e) { /* keep going */ }
  var what = search ? decide(search) : null;
  var show = function (id) { var el = document.getElementById(id); if (el) el.hidden = false; return el; };
  var hide = function (id) { var el = document.getElementById(id); if (el) el.hidden = true; };
  hide("oauth-nojs");
  if (what && what.forward) {
    show("oauth-going");
    window.location.replace(what.forward);
  } else if (what && what.paste) {
    show("oauth-paste");
    var box = document.getElementById("oauth-code"), button = document.getElementById("oauth-copy");
    var done = document.getElementById("oauth-copied");
    if (box) box.value = what.paste;
    if (button && box) button.addEventListener("click", function () {
      var ok = function () { if (done) done.textContent = "Copied. Now paste it into Sol-Glo."; };
      box.focus(); box.select();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(what.paste).then(ok, function () { if (document.execCommand("copy")) ok(); });
      } else if (document.execCommand("copy")) { ok(); }
    });
  } else {
    show("oauth-bad");
  }
})();
