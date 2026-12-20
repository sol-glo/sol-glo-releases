// Tests for docs/oauth/yahoo-forward.js:  node --test site-src/tests/oauth_yahoo.test.mjs   (after python site-src/build.py)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const FILE = new URL("../../docs/oauth/yahoo-forward.js", import.meta.url);
const SRC = readFileSync(FILE, "utf8");

function load() {
  const module = { exports: {} };
  vm.runInNewContext(SRC, { module, URLSearchParams });
  return module.exports.decide;
}
const decide = load();
const target = (search) => decide(search)?.forward ?? null;
const NONCE = "aB3_-xYz0123456789Qw";
const S = (s) => encodeURIComponent(s);

test("forwards a code to the port in state, and nothing else", () => {
  assert.equal(target(`?code=abc123&state=${S("49152." + NONCE)}`),
    `http://127.0.0.1:49152/?code=abc123&state=${S("49152." + NONCE)}`);
});
test("forwards an error the same way", () => {
  assert.equal(target(`?error=access_denied&state=1024.${NONCE}`),
    `http://127.0.0.1:1024/?error=access_denied&state=1024.${NONCE}`);
});
test("drops every other parameter", () => {
  const out = target(`?code=x&state=8080.${NONCE}&next=https://evil.example/&redirect_uri=https://evil.example/`);
  assert.equal(out, `http://127.0.0.1:8080/?code=x&state=8080.${NONCE}`);
  assert.equal(new URL(out).hostname, "127.0.0.1");
});
test("a query naming another host still forwards only to 127.0.0.1", () => {
  for (const extra of ["host=evil.example", "hostname=evil.example", "redirect_uri=http://evil.example:8080/",
                       "port=1", "origin=https://evil.example"]) {
    const out = target(`?code=x&state=8080.${NONCE}&${extra}`);
    assert.equal(out, `http://127.0.0.1:8080/?code=x&state=8080.${NONCE}`, extra);
    assert.equal(new URL(out).hostname, "127.0.0.1", extra);
    assert.equal(new URL(out).port, "8080", extra);
  }
});
test("passes code and state on byte for byte (never form-decoded)", () => {
  for (const code of ["a+b", "a%2Bb", "a%2bb", "A.b~c-d_e%2F+/=?:@"]) {
    assert.equal(target(`?code=${code}&state=8080.${NONCE}`), `http://127.0.0.1:8080/?code=${code}&state=8080.${NONCE}`, code);
  }
});
test('a "+" and a "%2B" in the code are each forwarded unchanged', () => {
  assert.equal(target(`?code=Ab+Cd&state=8080.${NONCE}`), `http://127.0.0.1:8080/?code=Ab+Cd&state=8080.${NONCE}`);
  assert.equal(target(`?code=Ab%2BCd&state=8080.${NONCE}`), `http://127.0.0.1:8080/?code=Ab%2BCd&state=8080.${NONCE}`);
  const out = new URL(target(`?code=Ab+Cd&state=8080.${NONCE}`));
  assert.equal(out.host, "127.0.0.1:8080");
  assert.equal(out.pathname, "/");
  assert.equal(out.username + out.password + out.hash, "");
});
test("refuses a raw code that would break out of its parameter or is badly encoded", () => {
  for (const raw of ["a%2", "a%zz", "a%", "a b", "a<b", "a\"b", "a%00b", "a%0Ab", "a%20b", "a%C3%A9"])
    assert.equal(target(`?code=${raw}&state=8080.${NONCE}`), null, raw);
});
test("matches names exactly in the raw query", () => {
  assert.equal(target(`?%63ode=abc&state=8080.${NONCE}`), null);
  assert.equal(target(`?code=abc&state=8080.${NONCE}&codex=zzz`), `http://127.0.0.1:8080/?code=abc&state=8080.${NONCE}`);
  assert.equal(target(`?code=a=b&state=8080.${NONCE}`), `http://127.0.0.1:8080/?code=a=b&state=8080.${NONCE}`);
});

const hostile = {
  "a host in state": `evil.example.${NONCE}`,
  "host:port in state": `evil.example:8080.${NONCE}`,
  "127.0.0.1:port in state": `127.0.0.1:8080.${NONCE}`,
  "a path in state": `8080/../evil.${NONCE}`,
  "a path after the port": `8080/x.${NONCE}`,
  "userinfo in state": `8080@evil.example.${NONCE}`,
  "a url in state": `https://evil.example/.${NONCE}`,
  "port over range": `65536.${NONCE}`,
  "port far over range": `99999.${NONCE}`,
  "port under 1024": `1023.${NONCE}`,
  "port zero-padded": `08080.${NONCE}`,
  "six-digit port": `100000.${NONCE}`,
  "signed port": `+8080.${NONCE}`,
  "full-width digits": `８０８０.${NONCE}`,
  "space in state": `8080 .${NONCE}`,
  "no nonce": "8080.",
  "short nonce": "8080.abc",
  "no separator": `8080${NONCE}`,
  "port only": "8080",
  "empty state": "",
  "newline in state": `8080.${NONCE}\n`,
  "colon in nonce": `8080.${NONCE}:1`,
};
for (const [name, state] of Object.entries(hostile)) {
  test(`refuses ${name}`, () => assert.equal(target(`?code=abc&state=${S(state)}`), null));
}

test("refuses a missing state", () => assert.equal(target("?code=abc"), null));
test("refuses two states", () => assert.equal(target(`?code=a&state=8080.${NONCE}&state=9090.${NONCE}`), null));
test("refuses two codes", () => assert.equal(target(`?code=a&code=b&state=8080.${NONCE}`), null));
test("refuses code and error together", () => assert.equal(target(`?code=a&error=x&state=8080.${NONCE}`), null));
test("refuses neither code nor error", () => assert.equal(target(`?state=8080.${NONCE}`), null));
test("refuses an empty code", () => assert.equal(target(`?code=&state=8080.${NONCE}`), null));
test("refuses a code with a space or control character", () => {
  assert.equal(target(`?code=${S("a b")}&state=8080.${NONCE}`), null);
  assert.equal(target(`?code=${S("a\r\nb")}&state=8080.${NONCE}`), null);
  assert.equal(target(`?code=${S("aé")}&state=8080.${NONCE}`), null);
});
test("refuses a hostile error", () => assert.equal(target(`?error=${S("<script>")}&state=8080.${NONCE}`), null));
test("refuses an overlong code", () => assert.equal(target(`?code=${"a".repeat(4097)}&state=8080.${NONCE}`), null));

// The page itself: the address bar is cleaned before anything else, and only 127.0.0.1 is ever navigated to.
function runPage(search) {
  const calls = [];
  const els = {};
  const document = {
    getElementById: (id) => (els[id] ??= { id, hidden: true, value: "", textContent: "", listeners: {},
      addEventListener(type, fn) { this.listeners[type] = fn; }, focus() {}, select() {} }),
    execCommand: () => false,
  };
  const navigator = { clipboard: { writeText: (t) => { calls.push(["clipboard", t]); return Promise.resolve(); } } };
  const window = {
    location: { search, pathname: "/oauth/yahoo", replace: (u) => calls.push(["replace", u]) },
    history: { replaceState: (_s, _t, u) => calls.push(["replaceState", u]) },
  };
  vm.runInNewContext(SRC, { window, document, navigator, URLSearchParams });
  return { calls, els };
}
test("page: replaceState first, then forwards to 127.0.0.1 only", () => {
  const { calls, els } = runPage(`?code=abc&state=8080.${NONCE}`);
  assert.deepEqual(calls[0], ["replaceState", "/oauth/yahoo"]);
  assert.equal(calls.length, 2);
  assert.equal(calls[1][0], "replace");
  assert.ok(calls[1][1].startsWith("http://127.0.0.1:8080/?"));
  assert.equal(els["oauth-going"].hidden, false);
});
test("page: a hostile state cleans the address bar, forwards nothing, shows the error", () => {
  for (const state of Object.values(hostile)) {
    const { calls, els } = runPage(`?code=abc&state=${S(state)}`);
    assert.deepEqual(calls, [["replaceState", "/oauth/yahoo"]]);
    assert.equal(els["oauth-bad"].hidden, false);
  }
});
test("page: no query at all forwards nothing", () => {
  const { calls } = runPage("");
  assert.deepEqual(calls, [["replaceState", "/oauth/yahoo"]]);
});

// Paste mode: state "p.<nonce>" shows the code and never forwards; a port state never shows the code.
test("paste mode: decides to show the code, never a URL", () => {
  assert.deepEqual({ ...decide(`?code=abc&state=p.${NONCE}`) }, { paste: "abc" });
  assert.equal(target(`?code=abc&state=p.${NONCE}`), null);
});
test("paste mode: refuses an error, a bad code, or a malformed paste state", () => {
  assert.equal(decide(`?error=access_denied&state=p.${NONCE}`), null);
  assert.equal(decide(`?code=${S("a b")}&state=p.${NONCE}`), null);
  assert.equal(decide(`?code=a+b&state=p.${NONCE}`)?.paste, "a+b");
  assert.equal(decide(`?code=a%2Bb&state=p.${NONCE}`)?.paste, "a+b");
  for (const st of ["p.", "p.short", `P.${NONCE}`, `p.${NONCE}:1`, `p.8080.${NONCE}`, `pp.${NONCE}`, `p${NONCE}`])
    assert.equal(decide(`?code=abc&state=${S(st)}`), null, st);
});
test("page: paste mode cleans the address bar, shows the code, forwards nothing", async () => {
  const { calls, els } = runPage(`?code=${S("A.b~c")}&state=p.${NONCE}`);
  assert.deepEqual(calls, [["replaceState", "/oauth/yahoo"]]);
  assert.equal(els["oauth-paste"].hidden, false);
  assert.equal(els["oauth-code"].value, "A.b~c");
  assert.equal(els["oauth-going"]?.hidden ?? true, true);
  els["oauth-copy"].listeners.click();
  await new Promise((r) => setImmediate(r));
  assert.deepEqual(calls.at(-1), ["clipboard", "A.b~c"]);
  assert.ok(calls.every(([k]) => k !== "replace"));
});
test("page: a port state never shows the code", () => {
  const { els } = runPage(`?code=secret123&state=8080.${NONCE}`);
  assert.equal(els["oauth-paste"]?.hidden ?? true, true);
  assert.equal(els["oauth-code"]?.value ?? "", "");
});
test("page: a hostile state never shows the code", () => {
  for (const state of Object.values(hostile)) {
    const { els } = runPage(`?code=secret123&state=${S(state)}`);
    assert.equal(els["oauth-code"]?.value ?? "", "");
    assert.equal(els["oauth-paste"]?.hidden ?? true, true);
  }
});
