// site.js must never replace What's new: the GitHub releases carry no notes, so a replaced list would read
// "No notes" for every version (SOLREV on PR #8). The built list is the only list.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const here = new URL(".", import.meta.url);
const source = readFileSync(new URL("../static/assets/site.js", here), "utf8");
const release = { tag_name: "v0.1.9", published_at: "2026-12-23T01:06:36Z", body: "", draft: false, prerelease: false,
  assets: [{ name: "SolGlo-win-Setup.exe", size: 83886080 }] };

async function run({ withVersionLine }) {
  const fetched = [];
  const versionLine = { attrs: { "data-release": "version date setup-size" }, textContent: "built text",
    getAttribute(k) { return this.attrs[k]; } };
  const list = { touched: 0, replaceChildren() { this.touched++; }, appendChild() { this.touched++; },
    set innerHTML(v) { this.touched++; } };
  const document = {
    querySelectorAll: (sel) => (sel === "[data-release]" && withVersionLine ? [versionLine] : []),
    getElementById: (id) => (id === "releases" ? list : null),
    createElement: () => { list.touched++; return { appendChild() {} }; },
    createDocumentFragment: () => { list.touched++; return { appendChild() {} }; },
  };
  const fetch = (url) => { fetched.push(url); return Promise.resolve({ ok: true,
    json: () => Promise.resolve(url.endsWith("/latest") ? release : [release, { ...release, tag_name: "v0.1.8" }]) }); };
  vm.runInNewContext(source, { document, fetch });
  await new Promise((r) => setTimeout(r, 20));
  return { fetched, list, versionLine };
}

test("What's new keeps its built list when every release has empty notes", async () => {
  const { fetched, list } = await run({ withVersionLine: false });
  assert.equal(list.touched, 0, "site.js changed the #releases list");
  assert.deepEqual(fetched, [], "site.js asked for the release list on a page with no version line");
});

test("the version line is still filled in (positive control: the script runs in this harness)", async () => {
  const { fetched, versionLine, list } = await run({ withVersionLine: true });
  assert.deepEqual(fetched, ["https://api.github.com/repos/sol-glo/sol-glo-releases/releases/latest"]);
  // Published at 8:06 PM in New York: December 22, as What's new says, though it is the 23rd in UTC.
  assert.equal(versionLine.textContent, "Version 0.1.9 · released December 22, 2026 · 80 MB");
  assert.equal(list.touched, 0);
});
