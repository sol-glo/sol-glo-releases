// The songs follow the version that is out: until 0.2.4 rain plays Chopin and fog Satie, from 0.2.5 the other way round.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const source = readFileSync(new URL("../static/assets/front.js", import.meta.url), "utf8").replace(/\r\n/g, "\n");       // a checkout on Windows may have them
const since = Function("return " + source.match(/const since = (.*);\n/)[1])();

test("versions are compared by number, not by letter", () => {
  assert.equal(since("0.2.4", "0.2.5"), false);
  assert.equal(since("0.2.5", "0.2.5"), true);
  assert.equal(since("0.2.10", "0.2.5"), true);
  assert.equal(since("0.3.0", "0.2.5"), true);
  assert.equal(since("0.1.19", "0.2.5"), false);
  assert.equal(since("1.0.0", "0.2.5"), true);
});
test("the words name the composer that rain plays", () => {
  assert.match(source, /const RAIN = satieForRain \? SATIE : CHOPIN, FOG = satieForRain \? CHOPIN : SATIE;/);
  assert.match(source, /\$\{satieForRain \? "Satie" : "Chopin"\} for rain/);
});

// "Soft Day" by its button, against a player whose volume can be set and one where it always reads 1 (an iPhone).
const bedCode = source.slice(source.indexOf("let bed = null"), source.indexOf("function bedStart()"));
for (const [name, fixed] of [["the volume can be set", false], ["the volume always reads 1", true]]) {
  test(`the music comes and goes when ${name}`, async () => {
    let level = 0, id = 0; const timers = new Map();   // the steps are taken by hand, so that no clock decides
    const player = { paused: true, play() { this.paused = false; return Promise.resolve(); }, pause() { this.paused = true; },
      get volume() { return fixed ? 1 : level; }, set volume(v) { if (!fixed) level = v; } };
    const button = {}, $ = () => ({ setAttribute: (k, v) => { button[k] = v; } });
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const every = (f) => { timers.set(++id, f); return id; }, end = (i) => timers.delete(i);
    const bedTo = Function("$", "clamp", "setInterval", "clearInterval", "player", bedCode + "bed = player; return (v, now) => { bedTo(v, now); };")($, clamp, every, end, player);
    const wait = async () => { for (let i = 0; i < 100; i++) { for (const f of [...timers.values()]) f(); await null; } };
    bedTo(.4); await wait();
    assert.equal(player.paused, false); assert.equal(button["aria-pressed"], true);
    if (!fixed) assert.equal(level, .4);
    bedTo(0); assert.equal(button["aria-pressed"], false, "the button shows it at once"); await wait();
    assert.equal(player.paused, true, "it stops"); assert.equal(timers.size, 0, "no timer goes on");
    bedTo(.4); await wait(); bedTo(0, true);
    assert.equal(player.paused, true, "at once, when the tab is hidden"); assert.equal(button["aria-pressed"], false);
  });
}

test("the numbers of the versions stand in one place", () => {
  assert.equal((source.match(/"\d+\.\d+\.\d+"/g) || []).length, 3, "the two in SINCE, and what counts when the page names none");
  assert.doesNotMatch(source.slice(source.indexOf("const SONGS")), /\d+\.\d+\.\d+"/);
});

test("music that is turned off while it still loads leaves its button off", async () => {
  let loaded;
  const player = { paused: true, volume: 0, play() { this.paused = false; return new Promise((r) => { loaded = r; }); }, pause() { this.paused = true; } };
  const button = {}, $ = () => ({ setAttribute: (k, v) => { button[k] = v; } }), timers = new Map(); let id = 0;
  const bedTo = Function("$", "clamp", "setInterval", "clearInterval", "player", bedCode + "bed = player; return bedTo;")($, (v, a, b) => Math.max(a, Math.min(b, v)), (f) => { timers.set(++id, f); return id; }, (i) => timers.delete(i), player);
  bedTo(.4); bedTo(0);
  for (let i = 0; i < 100; i++) for (const f of [...timers.values()]) f();
  loaded(); await null; await null;
  assert.equal(player.paused, true); assert.equal(button["aria-pressed"], false);
});
