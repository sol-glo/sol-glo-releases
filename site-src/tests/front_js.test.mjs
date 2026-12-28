// The songs follow the version that is out: until 0.2.4 rain plays Chopin and fog Satie, from 0.2.5 the other way round.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const source = readFileSync(new URL("../static/assets/front.js", import.meta.url), "utf8");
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
