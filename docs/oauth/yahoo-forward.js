/* Sol-Glo's Yahoo sign-in hand-back. Yahoo sends the browser here with ?code=...&state=... (or ?error=...).
   This page forwards ONLY to Sol-Glo's own listener on this PC, http://127.0.0.1:<port>/, where <port> is the
   digits before the first "." in `state` (1024-65535). Nothing else from the address is copied: the query is
   rebuilt from `code` (or `error`) and `state`, found by name in the raw query and forwarded unchanged, byte for
   byte; Sol-Glo decodes them as form data (RFC 6749 Appendix B), so a "+" there means a space and a real "+"
   comes as "%2B". A `state` of "p.<random>" (paste mode) forwards nothing and shows the code, decoded the same way,
   for the user to paste into Sol-Glo. Anything else forwards nothing and shows an error.
   No other script, no analytics, no storage, no network requests. */
(function () {
  "use strict";

  var STATE = /^([1-9][0-9]{3,4})\.([A-Za-z0-9_-]{16,256})$/;   // "<port>.<random>", made by Sol-Glo
  var PASTE = /^p\.[A-Za-z0-9_-]{16,256}$/;                       // "p.<random>": paste mode, never forwarded
  var ERROR = /^[A-Za-z0-9_.-]{1,64}$/;
  // A raw query value: URL query characters other than "&" and "#", with "%" only as "%" and two hex digits.
  var RAW = /^(?:[A-Za-z0-9\-._~!$'()*+,;=:@\/?]|%[0-9A-Fa-f]{2}){1,4096}$/;
  var CODE = /^[\x21-\x7E]{1,4096}$/;                            // the code itself: printable ASCII, no spaces

  // The raw value of the one parameter called `name` (null if absent, undefined if more than one).
  function one(search, name) {
    var found = [];
    search.replace(/^\?/, "").split("&").forEach(function (pair) {
      var eq = pair.indexOf("=");
      if ((eq < 0 ? pair : pair.slice(0, eq)) === name) found.push(eq < 0 ? "" : pair.slice(eq + 1));
    });
    return found.length === 1 ? found[0] : (found.length === 0 ? null : undefined);
  }

  // Whether a raw `code` is safe to forward unchanged: query characters only, "%XX" well formed, and no
  // percent-encoded space, control or non-ASCII character. (A bare "+" is forwarded as is; Sol-Glo decides.)
  function forwardable(raw) {
    if (typeof raw !== "string" || !RAW.test(raw)) return false;
    try { return CODE.test(decodeURIComponent(raw)); } catch (e) { return false; }
  }

  // The code as Sol-Glo decodes it, as form data: "+" is a space, "%XX" a byte. Null if that is not a usable code.
  function codeOf(raw) {
    if (!forwardable(raw)) return null;
    var text = decodeURIComponent(raw.replace(/\+/g, " "));
    return CODE.test(text) ? text : null;
  }

  // What to do with this address: {forward: url}, {paste: code}, or null (nothing forwarded, nothing shown).
  function decide(search) {
    var state = one(search, "state"), code = one(search, "code"), error = one(search, "error");
    if (typeof state !== "string" || code === undefined || error === undefined) return null;
    if (PASTE.test(state)) return code !== null && error === null && codeOf(code) !== null ? { paste: codeOf(code) } : null;
    var url = target(state, code, error);
    return url ? { forward: url } : null;
  }

  function target(state, code, error) {
    var m = STATE.exec(state);
    if (!m) return null;
    var port = Number(m[1]);
    if (!(port >= 1024 && port <= 65535)) return null;
    var first;
    if (code !== null && error === null && forwardable(code)) first = "code=" + code;
    else if (error !== null && code === null && ERROR.test(error)) first = "error=" + error;
    else return null;
    return "http://127.0.0.1:" + port + "/?" + first + "&state=" + state;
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
