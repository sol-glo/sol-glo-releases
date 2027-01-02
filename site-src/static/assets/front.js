/* sol-glo.app, Home: the front. The app stands on its glass in front of the painted scenes and shows itself in eight
   chapters. Loaded at first: the scene of the visitor's hour; each other scene before its turn; music only when asked for.
   It stands still while it is paused, out of sight or in a hidden tab, and for whoever wishes less motion.
   No cookies, no storage, no request but for this site's own pictures and music. */
(function () {
"use strict";
const root = document.documentElement, front = document.getElementById("front"), first = window.solGloFront;
if (!front || !first || !root.classList.contains("front-js")) return;
const $ = (id) => document.getElementById("f-" + id), A = "/assets/front/";
const wish = matchMedia("(prefers-reduced-motion: reduce)");
let calm = wish.matches;                         // nothing moves: the visitor wishes it so, or has paused and gone on by hand
const OWN = first.own;
const R = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---- true for the version that is out: from which version on the app does a thing. The one place for these numbers ---- */
const SINCE = {
  satieForRain: "0.2.5",       // rain plays Satie and fog Chopin; before it, the other way round
  fallsBehindMail: "9.0.0"     // rain and snow fall behind the mail too; before it, only behind the forecast. No version has it yet: its number goes in here with it
};
const since = (v, w) => { const a = v.split(".").map(Number), b = w.split(".").map(Number); for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i]; return true; };
const SATIE = ["Gymnopédie No. 1", "gymnopedie"], CHOPIN = ["Prelude “Raindrop”", "raindrop"];
const OUT = front.dataset.version || "0.2.4", satieForRain = since(OUT, SINCE.satieForRain), fallsBehindMail = since(OUT, SINCE.fallsBehindMail);
const behindMail = (k) => { weather(fallsBehindMail ? k : null); if (fallsBehindMail && k !== "snow") wetGlass(); };
const RAIN = satieForRain ? SATIE : CHOPIN, FOG = satieForRain ? CHOPIN : SATIE;

/* ---- the drawings: weather signs, seals, letters, the app's own signs ---- */
const CLOUD = "M13 30a9 9 0 0 1 1-18 12 12 0 0 1 23-1 9.5 9.5 0 0 1 0 19z";
const G = {
  rain: `<path d="${CLOUD}" fill="#c9d8ef"/><path d="m17 36-2 6M26 36l-2 6M35 36l-2 6" stroke="#7fc0ff" stroke-width="3" stroke-linecap="round"/>`,
  snow: `<path d="${CLOUD}" fill="#dfe8f6"/><g fill="#fff"><circle cx="16" cy="38" r="2.6"/><circle cx="26" cy="42" r="2.6"/><circle cx="35" cy="37" r="2.6"/></g>`,
  storm: `<path d="${CLOUD}" fill="#93a3c0"/><path d="m27 28-7 10h5l-3 9 9-12h-5l4-7z" fill="#ffd24d"/>`,
  sun: '<circle cx="25" cy="25" r="9" fill="#ffcf5e"/><path d="M25 6v6M25 38v6M6 25h6M38 25h6M12 12l4 4M34 34l4 4M38 12l-4 4M16 34l-4 4" stroke="#ffcf5e" stroke-width="3" stroke-linecap="round"/>',
  fog: '<path d="M13 26a8 8 0 0 1 1-16 11 11 0 0 1 21-1 8.5 8.5 0 0 1 0 17z" fill="#d3deef"/><path d="M10 32h30M14 38h24M9 44h26" stroke="#a9b8d2" stroke-width="3" stroke-linecap="round"/>',
  moon: '<path d="M33 31A14 14 0 0 1 20 9a15 15 0 1 0 19 19 14 14 0 0 1-6 3z" fill="#ffe3a1"/>'
};
const TILE = { g: ["#ff9a94", "G"], o: ["#66b2ff", "O"], y: ["#b98cff", "Y"], any: ["#5ee0d2", "@"] };
const icon = (k) => `<svg viewBox="0 0 50 50" aria-hidden="true">${G[k]}</svg>`;
const tile = (k) => `<i class="t t-${k}">${TILE[k][1]}</i>`;
const seal = (k, x, y, z = 23) => `<rect x="${x - z / 2}" y="${y - z / 2}" width="${z}" height="${z}" rx="${z * 0.3}" fill="${TILE[k][0]}" stroke="#fff" stroke-width="1.2"/>` +
  `<text x="${x}" y="${y + z * 0.27}" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-weight="600" font-size="${z * 0.76}" fill="#0c1430">${TILE[k][1]}</text>`;
const sheet = (i) => `<svg viewBox="0 0 90 62">${i}</svg>`;
const POST = [
  { r: -7, n: "Gmail", s: sheet('<rect x="1" y="1" width="88" height="60" rx="5" fill="#fff8ea"/><path d="M2 58 35 29M88 58 55 29" stroke="#dcc7a0" stroke-width="1.4"/><path d="M2 4 45 38 88 4" fill="#fffdf6" stroke="#cfb589" stroke-width="1.6" stroke-linejoin="round"/>' + seal("g", 45, 36)) },
  { r: 5, n: "Outlook.com", s: sheet(`<rect x="1" y="1" width="88" height="60" rx="3" fill="#fffdf6"/><image href="${A}coast-summer-day-s.webp" x="5" y="5" width="80" height="52" preserveAspectRatio="xMidYMid slice"/>` + seal("o", 72, 18, 20)) },
  { r: -4, n: "Your calendar", s: sheet('<rect x="16" y="1" width="58" height="60" rx="6" fill="#fffdf6"/><path d="M16 17V7a6 6 0 0 1 6-6h46a6 6 0 0 1 6 6v10z" fill="#e2604f"/><text x="45" y="13" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="9" letter-spacing="1" fill="#fff">SAT</text><text x="45" y="48" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-weight="600" font-size="30" fill="#1c2a4c">12</text>') },
  { r: 6, n: "Yahoo", s: sheet(`<g transform="rotate(-5 45 20)"><rect x="17" y="-13" width="56" height="42" rx="2" fill="#fff"/><image href="${A}farm-evening-s.webp" x="20" y="-10" width="50" height="33" preserveAspectRatio="xMidYMid slice"/></g><path d="M1 18 45 44 89 18v38a5 5 0 0 1-5 5H6a5 5 0 0 1-5-5z" fill="#fff8ea" stroke="#cfb589" stroke-width="1.4" stroke-linejoin="round"/>` + seal("y", 45, 45, 22)) },
  { r: -5, n: "And all others", s: sheet('<path d="M12 14 45 4l33 10v36L45 61 12 50z" fill="#c99459"/><path d="M12 14 45 25l33-11v36L45 61 12 50z" fill="#b57f45"/><path d="M45 25v36l33-11V14z" fill="#a06d38"/><path d="M12 14 45 4l33 10-33 11z" fill="#dcab72"/><path d="m27 9 33 11v9l-7 2.5v-9L20 11.5z" fill="#f3dcae"/>' + seal("any", 29, 41, 20)) }
];
const I = {
  inbox: '<path d="M4 13 7 5h10l3 8v6H4z"/><path d="M4 13h5l1 3h4l1-3h5"/>', send: '<path d="m4 12 16-8-6 16-3-6z"/>',
  draft: '<path d="M6 3h8l4 4v14H6z"/><path d="M9 12h6M9 16h4"/>', star: '<path d="m12 4 2.4 5 5.6.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.6-.8z"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>', box: '<path d="M4 5h16v4H4zM5 9v10h14V9M10 13h4"/>',
  bin: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>', reply: '<path d="M10 7 5 12l5 5M5 12h9a5 5 0 0 1 5 5"/>', find: '<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>'
};
const ic = (k) => `<svg class="i" viewBox="0 0 24 24">${I[k]}</svg>`;
const EQ = "<u><i></i><i></i><i></i></u>";

/* ---- what the front is built of. The likeness of the app is a picture for the eye; its words are not read out ---- */
$("world").innerHTML = ["night", "dawn", "day", "evening"].map((h) => `<img class="bg hour" id="f-${h}" data-scene="lakeside-${h}" alt="">`).join("") +
  '<canvas id="f-stars"></canvas><div id="f-sky"><div id="f-sun" role="slider" tabindex="0" aria-label="Hour of the day" aria-valuemin="4" aria-valuemax="22.4"></div></div><div id="f-clock" aria-hidden="true"></div>' +
  [["coast", "coast-summer-day"], ["farm", "farm-evening"], ["village", "village-summer-night"], ["wet", "lakeside-even-wet"], ["snow", "lakeside-even-snow"]]
    .map(([id, s]) => `<img class="bg ov" id="f-${id}" data-scene="${s}" alt="">`).join("") + '<canvas id="f-air"></canvas>';
$("stage").innerHTML = `<div id="f-app"><div id="f-frame" aria-hidden="true"></div><div id="f-cards"></div>
<div class="gp side" aria-hidden="true"><div class="logo"><img src="${A}icon.svg" alt="">Sol-Glo</div><div class="acc"><span class="st2"><i></i><i></i></span><b>All accounts<small>One combined inbox</small></b></div><div class="cmp">Compose</div>` +
  [["inbox", "Inbox", 5], ["send", "Sent"], ["draft", "Drafts"], ["star", "Starred"], ["clock", "Snoozed"], ["box", "Archive"], ["bin", "Trash"]]
    .map(([k, n, c], i) => `<div class="nav${i ? "" : " on"}">${ic(k)}${n}${c ? `<b>${c}</b>` : ""}</div>`).join("") + `</div>
<div class="gp list" aria-hidden="true"><h3>Inbox</h3><div class="find">${ic("find")}Search mail, people, attachments</div><div class="tabs"><span class="on">All</span><span>Unread</span><span>Important</span></div><div id="f-rows"></div></div>
<div class="gp read" aria-hidden="true"><div class="tools"><span>${ic("box")}</span><span>${ic("bin")}</span><span class="go">${ic("reply")}Reply</span><span>Reply all</span><span>Forward</span><span>${ic("star")}</span></div><div id="f-mail"></div></div>
<div class="stat" aria-hidden="true"><span><i class="dot"></i>All up to date</span><span id="f-sng">${EQ}<span id="f-sngn"></span></span><span class="r hide">Sunset 5:15 PM</span><span class="temp" id="f-temp"></span></div>
<img id="f-real" alt=""></div>`;
const app = $("app"), HOURS = [$("night"), $("dawn"), $("day"), $("evening")], OVER = [...front.querySelectorAll(".ov")];
const air = $("air").getContext("2d"), fx = $("fx").getContext("2d"), st = $("stars").getContext("2d");

/* ---- one clock for all that moves. It stands while the visitor has paused, the front is out of sight, or the tab is hidden ---- */
const holds = new Set(), jobs = new Set(), runs = new Set();
let lost = 0, stoodAt = 0, held = [], raf = 0, last = 0;
const now = () => (holds.size ? stoodAt : performance.now()) - lost;
function arm(j) { j.id = setTimeout(() => { jobs.delete(j); j.f(); }, Math.max(0, j.at - now())); }
function after(ms, f) { const j = { at: now() + ms, f, id: 0 }; jobs.add(j); if (!holds.size) arm(j); }
const later = (ms, f) => { if (!calm) after(ms, f); };
function hold(why, on) {
  const was = holds.size > 0;
  if (on && !was) stoodAt = performance.now();
  if (on) holds.add(why); else holds.delete(why);
  if (was === holds.size > 0) return;
  if (!was) {
    for (const j of jobs) clearTimeout(j.id);
    cancelAnimationFrame(raf); raf = 0;
    held = front.getAnimations({ subtree: true }).filter((a) => a.playState === "running");
    for (const a of held) a.pause();
  } else {
    lost += performance.now() - stoodAt;
    for (const j of jobs) arm(j);
    for (const a of held) if (a.playState === "paused") a.play();
    held = []; wake();
  }
}
const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2);
function glide(a, b, ms, f) { if (calm) { f(b); return; } runs.add({ t0: now(), ms, a, b, f }); wake(); }
const to = (h, ms = 1500) => glide(now24, h, ms, hour);
function halt() { for (const j of jobs) clearTimeout(j.id); jobs.clear(); runs.clear(); }
function wake() { if (raf || holds.size) return; last = performance.now(); raf = requestAnimationFrame(tick); }
function tick() {
  raf = 0;
  const t = performance.now(), dt = Math.min(0.1, (t - last) / 1000), n = now(); last = t;
  for (const r of [...runs]) {
    if (!runs.has(r)) continue;
    const p = Math.min(1, (n - r.t0) / r.ms);
    if (p >= 1) runs.delete(r);
    r.f(r.a + (r.b - r.a) * ease(p));
  }
  const alive = !calm && draw(dt, n);
  if ((alive || runs.size) && !raf && !holds.size) raf = requestAnimationFrame(tick);
}

/* ---- the painting's own places, on any screen ---- */
let W = 0, H = 0, px = 0.5, cut = "";
const at = (x, y) => { const s = Math.max(W / 16, H / 9); return [x * 16 * s + (W - 16 * s) * px, y * 9 * s + (H - 9 * s) * 0.42]; };
const HILL = [[0, .478], [.31, .476], [.35, .466], [.45, .462], [.53, .447], [.62, .42], [.69, .414], [.75, .414], [.82, .425], [.88, .443], [.95, .452], [1, .459]];
function size() {
  const r = front.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  W = r.width; H = r.height; px = W / H < 1 ? 0.13 : 0.5;
  const c2 = first.cut(W, H), full = Math.max(W, H * 16 / 9);
  front.style.setProperty("--px", px * 100 + "%");
  front.style.setProperty("--sx", (W - full) * px + "px");
  front.style.setProperty("--sw", full * 0.6 + "px");
  if (c2 !== cut) { cut = c2; for (const e of [...HOURS, ...OVER]) if (e.dataset.now) dress(e); }
  for (const c of [$("air"), $("fx"), $("stars")]) { c.width = W * d; c.height = H * d; c.getContext("2d").setTransform(d, 0, 0, d, 0, 0); }
  const pts = HILL.map((p) => at(...p).map((v) => v.toFixed(1) + "px").join(" "));
  $("sky").style.clipPath = `polygon(0 0,100% 0,100% ${at(1, .459)[1]}px,${pts.reverse().join(",")},0 ${at(0, .478)[1]}px)`;
  dim = -1; hour(now24);
}
/* A scene comes in the cut that fits the window, and is shown once it is here. */
const ready = new Map();
function dress(e) {
  const url = A + e.dataset.scene + cut + ".webp", upright = cut === "-p";
  if (e.dataset.now === url) return ready.get(e);
  e.dataset.now = url;
  const p = new Promise((done) => {
    const i = new Image();
    i.onload = () => { if (e.dataset.now === url) { e.src = url; e.classList.toggle("cut", upright); } (e.decode ? e.decode() : Promise.resolve()).then(done, done); };
    i.onerror = done; i.src = url;
  });
  ready.set(e, p);
  return p;
}

/* ---- the hour: night, dawn, day, evening, night. Until all four are here, the scene of the visitor's hour stands for all ---- */
let now24 = OWN, over = null, allHours = null, hoursHere = false;
function needHours() {
  return allHours || (allHours = Promise.all(HOURS.map(dress)).then(() => {
    front.classList.add("turning"); hoursHere = true; hour(now24);
    setTimeout(() => front.classList.remove("turning"), 1400);
  }));
}
const span = () => (W / H < 1 ? [0.16 * W, 0.86 * W] : [at(.4, 0)[0], Math.min(W * 0.95, at(.95, 0)[0])]);
const sayHour = (h) => `${(Math.floor(h) + 11) % 12 + 1}:${String(Math.floor(h % 1 * 12) * 5).padStart(2, "0")} ${h % 24 < 12 ? "AM" : "PM"}`;
function hour(h) {
  now24 = h;
  const f = (a, b) => clamp((h - a) / (b - a), 0, 1);
  const [night, dawn, day, evening] = HOURS;
  if (hoursHere) {
    night.style.opacity = 1;
    dawn.style.opacity = h > 19.5 ? 0 : f(5, 6.6);
    day.style.opacity = h > 19.5 ? 0 : f(7.6, 10.5);
    evening.style.opacity = h > 19 ? 1 - f(19.6, 21.6) : h > 12 ? f(15.8, 19) : 0;
  } else for (const e of HOURS) e.style.opacity = e.id === "f-" + first.scene ? 1 : 0;
  const dark = Math.max(1 - f(4.6, 6), h > 12 ? f(19.4, 21.2) : 0);
  const u = (h - 5.4) / 14.6, [x0, x1] = span(), base = at(0, .475)[1], top = H * 0.13, x = x0 + (x1 - x0) * u;
  const y = base + H * 0.05 - (base + H * 0.05 - top) * Math.sin(Math.PI * clamp(u, 0, 1)) ** 0.72;
  const s = $("sun"), c = $("clock"), txt = sayHour(h);
  s.style.left = x + "px"; s.style.top = (u < 0 || u > 1 ? base + H * 0.09 : y) + "px";
  s.setAttribute("aria-valuenow", h.toFixed(1)); s.setAttribute("aria-valuetext", txt);
  c.textContent = txt; c.style.left = clamp(x, 60, W - 60) + "px"; c.style.top = Math.min(base - 34, y + em * 3.1) + "px";
  stars(over ? 0 : dark); inkOf(h);
}
let dim = -1, em = 16;
const STARS = Array.from({ length: 90 }, () => [Math.random(), Math.random() * 0.4, Math.random()]);
function stars(a) {
  a = Math.round(a * 20) / 20;
  if (a === dim) return;
  dim = a; st.clearRect(0, 0, W, H);
  if (!a) return;
  st.fillStyle = "#fff";
  for (const [x, y, z] of STARS) {
    if (x < 0.33 && y > 0.05) continue;
    st.globalAlpha = a * (0.25 + 0.6 * z); st.beginPath(); st.arc(x * W, y * H * 0.95, 0.5 + z * 1.1, 0, 7); st.fill();
  }
  st.globalAlpha = 1;
}
let drag = false;
const HMIN = 4, HMAX = 22.4, sun = $("sun");
sun.onpointerdown = (e) => { drag = true; needHours(); stop(); halt(); sun.classList.add("held"); sun.setPointerCapture(e.pointerId); if (note !== 1) tell(1, true, true); };
sun.onpointermove = (e) => { if (!drag) return; const [x0, x1] = span(); hour(clamp(5.4 + (e.clientX - front.getBoundingClientRect().left - x0) / (x1 - x0) * 14.6, HMIN, HMAX)); };
sun.onpointerup = sun.onpointercancel = () => { drag = false; sun.classList.remove("held"); if (!calm) after(45000, settle); };
sun.onkeydown = (e) => {
  const d = { ArrowRight: .5, ArrowUp: .5, ArrowLeft: -.5, ArrowDown: -.5, PageUp: 2, PageDown: -2, Home: -24, End: 24 }[e.key];
  if (!d) return;
  e.preventDefault(); e.stopPropagation(); needHours(); stop(); halt(); hour(clamp(now24 + d, HMIN, HMAX));
};

/* ---- what flies ---- */
let bits = [], fall = null, amt = 0, drops = [], flakes = [], flash = 0;
const SET = ["#ffd27a", "#8cc4ff", "#ff9fb6", "#c9a7ff", "#9fe3c0"], pick = () => SET[Math.floor(R(0, 5))];
const wetKind = () => fall === "rain" || fall === "storm";
function weather(k) {
  fall = k;
  if (calm) return;
  if (wetKind()) drops = Array.from({ length: Math.round(Math.min(420, W / 5.5)) }, () => ({ x: R(-.05, 1.1), y: R(0, 1), z: R(.35, 1) }));
  if (k === "snow") flakes = Array.from({ length: Math.round(Math.min(360, W / 6.5)) }, () => ({ x: R(0, 1), y: R(0, 1), z: R(.3, 1), p: R(0, 6) }));
  wake();
}
function wing(c, x, y, s, flap, rot, col) {
  c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col;
  for (const m of [-1, 1]) {
    c.save(); c.scale(m * flap, 1);
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * .4, -s * 1.1, s * 1.3, -s * .9, s * 1.05, -s * .1); c.bezierCurveTo(s * .95, s * .25, s * .4, s * .2, 0, 0); c.fill();
    c.globalAlpha *= .82;
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * .5, s * .1, s * .95, s * .35, s * .65, s * .8); c.bezierCurveTo(s * .4, s, s * .1, s * .5, 0, 0); c.fill();
    c.restore();
  }
  c.strokeStyle = "#2a1c30"; c.lineWidth = Math.max(1, s * .12); c.lineCap = "round"; c.beginPath(); c.moveTo(0, -s * .35); c.lineTo(0, s * .45); c.stroke(); c.restore();
}
function flakeAt(c, x, y, s, a) {
  c.save(); c.globalAlpha = a; c.translate(x, y); c.strokeStyle = "#fff"; c.lineWidth = Math.max(1, s * .2); c.beginPath();
  for (let i = 0; i < 3; i++) { const q = i * Math.PI / 3; c.moveTo(-s * Math.cos(q), -s * Math.sin(q)); c.lineTo(s * Math.cos(q), s * Math.sin(q)); }
  c.stroke(); c.restore();
}
/* One frame. True while there is something left to draw. */
function draw(dt, t) {
  air.clearRect(0, 0, W, H); fx.clearRect(0, 0, W, H);
  amt += ((fall ? 1 : 0) - amt) * Math.min(1, dt * 2);
  const wet = wetKind();
  if (drops.length) {
    air.strokeStyle = "#e4eefc"; air.lineCap = "round";
    for (const d of drops) {
      d.y += dt * (1.15 + d.z); d.x -= dt * .14;
      if (d.y > 1.05) { d.y = -.05; d.x = R(0, 1.12); }
      air.globalAlpha = .44 * d.z * amt; air.lineWidth = .6 + d.z * .9;
      air.beginPath(); air.moveTo(d.x * W, d.y * H); air.lineTo(d.x * W - H * .006 * d.z, d.y * H + H * .045 * d.z); air.stroke();
    }
    if (wet) for (let i = 0; i < 34; i++) {     // rings on the water
      const v = t / 900 + i * .618, p = v % 1, q = Math.floor(v), [x, y] = at(.05 + (q * .37 + i * .217) % 1 * .9, .56 + (q * .53 + i * .131) % 1 * .26), r = p * W * .011 * (y / H * 1.4);
      air.globalAlpha = (1 - p) * .42 * amt; air.lineWidth = 1; air.beginPath(); air.ellipse(x, y, r, r * .3, 0, 0, 7); air.stroke();
    }
    else drops = [];
  }
  if (flakes.length) {
    air.fillStyle = "#fff";
    for (const f of flakes) {
      f.y += dt * (.05 + f.z * .11); f.p += dt;
      if (f.y > 1.03) { f.y = -.03; f.x = R(0, 1); }
      air.globalAlpha = (.35 + .6 * f.z) * amt; air.beginPath(); air.arc((f.x + Math.sin(f.p) * .01) * W, f.y * H, (.8 + f.z * 2.2) * Math.max(1, H / 800), 0, 7); air.fill();
    }
    if (fall !== "snow") flakes = [];
  }
  if (flash > 0) { flash -= dt * 2.2; air.globalAlpha = Math.max(0, flash) * .28; air.fillStyle = "#dfe9ff"; air.fillRect(0, 0, W, H); }
  glassDrops(dt); staff(dt, t);
  air.globalAlpha = 1;
  bits = bits.filter((b) => { b.t += dt; if (b.t < 0) return true; const p = b.t / b.life; if (p >= 1) return false; b.draw(p, b.t); return true; });
  fx.globalAlpha = air.globalAlpha = 1;
  if (bits.length || beads || tuneOn || tune > .01 || fall || drops.length || flakes.length || flash > 0) return true;
  wipeCanvases(); return false;
}
function wipeCanvases() { air.clearRect(0, 0, W, H); fx.clearRect(0, 0, W, H); }
/* the front itself is the window pane: beads that stand, drops that run */
let beads = null, runners = [], wetness = 0;
function bead(c, x, y, r) {
  c.fillStyle = "#07122455"; c.beginPath(); c.ellipse(x, y + r * .2, r, r * 1.2, 0, 0, 7); c.fill();
  const g = c.createRadialGradient(x - r * .1, y + r * .6, 0, x, y, r * 1.25);
  g.addColorStop(0, "#f6faffd0"); g.addColorStop(.55, "#cfe0f248"); g.addColorStop(1, "#cfe0f20c");
  c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r * .94, r * 1.13, 0, 0, 7); c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.arc(x - r * .34, y - r * .42, r * .2, 0, 7); c.fill();
}
function wetGlass() {
  if (calm) return;
  const u = Math.max(1, H / 900);
  if (!beads) {
    beads = document.createElement("canvas"); beads.width = W; beads.height = H;
    const c = beads.getContext("2d");
    for (let i = 0; i < W * H / 5200; i++) bead(c, R(0, W), R(0, H), (Math.random() < .12 ? R(4, 7.5) : R(1, 3.2)) * u);
  }
  runners = Array.from({ length: Math.round(Math.min(60, W / 45)) }, () => ({ x: R(0, W), y: R(-H * .4, H * .9), v: 0, s: R(3.5, 8) * u, n: R(0, 1.6), tail: 0 }));
}
function glassDrops(dt) {
  wetness += ((beads && wetKind() ? 1 : 0) - wetness) * Math.min(1, dt * 1.6);
  if (!beads) return;
  if (wetness < .02 && !wetKind()) { beads = null; return; }
  air.globalAlpha = wetness; air.drawImage(beads, 0, 0, W, H);
  for (const d of runners) {
    d.n -= dt; if (d.n < 0) { d.v = Math.random() < .42 ? 0 : R(.1, .45) * H; d.n = R(.25, 1.3); }
    d.y += d.v * dt; d.tail += ((d.v ? H * .1 : 0) - d.tail) * dt * 2.4;
    if (d.v) d.x += Math.sin(d.y * .05 + d.s * 9) * dt * 7;
    if (d.y > H * 1.06) { d.y = -20; d.x = R(0, W); }
    const g = air.createLinearGradient(0, d.y - d.tail, 0, d.y); g.addColorStop(0, "#e8f1ff00"); g.addColorStop(1, "#e8f1ff50");
    air.fillStyle = g; air.fillRect(d.x - d.s * .4, d.y - d.tail, d.s * .8, d.tail); bead(air, d.x, d.y, d.s);
  }
  air.globalAlpha = 1;
}
/* lightning: a bolt in the sky beside the app, and its light on all */
function strike(at) {
  if (calm) return;
  const P = [[at * W, -10]]; let x = at * W, y = 0;
  while (y < H * .42) { x += R(-.022, .026) * W; y += R(.03, .06) * H; P.push([x, y]); }
  const k = P[Math.floor(P.length / 2)], B = [k, [k[0] + W * .03, k[1] + H * .05], [k[0] + W * .035, k[1] + H * .11]];
  flash = 1;
  add({ life: .55, draw(p) {
    const a = p < .25 || (p > .4 && p < .55) ? 1 : Math.max(0, .8 - p);
    for (const [l, w, c] of [[P, 9, "#9fc4ff"], [P, 2.6, "#fff"], [B, 1.4, "#fff"]]) { air.globalAlpha = a * (w > 5 ? .25 : 1); air.strokeStyle = c; air.lineWidth = w * H / 900; air.lineJoin = "round"; air.beginPath(); l.forEach(([u, v], i) => i ? air.lineTo(u, v) : air.moveTo(u, v)); air.stroke(); }
    fx.globalAlpha = 1;
  } });
}
/* a staff of light that waves through the open air, with notes on it */
let tune = 0, tuneOn = false, notes = [];
function staff(dt, t) {
  tune += ((tuneOn ? 1 : 0) - tune) * Math.min(1, dt * 1.5);
  if (tune < .01) { notes = []; return; }
  const ac = getComputedStyle(front).getPropertyValue("--f-ac"), gap = H * .0145;
  const Y = (x) => H * .092 + Math.sin(x / W * 5.2 + t / 1400) * H * .038 + Math.sin(x / W * 11 - t / 900) * H * .012;
  fx.lineWidth = Math.max(1.4, H / 480);
  for (let l = 0; l < 5; l++) {
    fx.strokeStyle = l === 2 ? "#ffe3a1" : ac; fx.globalAlpha = tune * (.5 + .16 * Math.sin(t / 500 + l)); fx.beginPath();
    for (let x = -20; x < W + 20; x += 16) { const y = Y(x) + (l - 2) * gap * (1 + .35 * Math.sin(x / W * 6 + t / 1100)); if (x === -20) fx.moveTo(x, y); else fx.lineTo(x, y); }
    fx.stroke();
  }
  if (tuneOn && Math.random() < dt * 3.4) notes.push({ x: -30, l: Math.floor(R(-2, 3)), k: Math.random(), c: pick() });
  notes = notes.filter((n) => n.x < W + 40);
  for (const n of notes) {
    n.x += dt * W * .13;
    const y = Y(n.x) + n.l * gap + Math.sin(t / 260 + n.k * 9) * 3, s = gap * .78, a = tune * Math.min(1, n.x / W * 9, (W - n.x) / W * 9);
    if (a <= 0) continue;
    fx.globalAlpha = a; fx.fillStyle = fx.strokeStyle = n.c;
    fx.save(); fx.translate(n.x, y); fx.rotate(-.35); fx.beginPath(); fx.ellipse(0, 0, s * .8, s * .56, 0, 0, 7); fx.fill(); fx.restore();
    fx.lineWidth = s * .2; fx.beginPath(); fx.moveTo(n.x + s * .7, y - s * .2); fx.lineTo(n.x + s * .7, y - s * 3.2);
    if (n.k > .5) fx.quadraticCurveTo(n.x + s * 2, y - s * 2.2, n.x + s * 1.3, y - s * 1.2);
    fx.stroke();
  }
  fx.globalAlpha = 1;
}
function add(b) { if (calm) return; b.t = -(b.wait || 0); bits.push(b); wake(); }
function butterfly(x, y, o = {}) {
  const col = pick(), s = R(.011, .018) * H, dx = o.dx ?? R(-150, 150), up = o.up ?? R(120, 330), ph = R(0, 6);
  add({ wait: o.wait, life: R(2.4, 4), draw(p, t) {
    fx.globalAlpha = Math.min(1, p * 8) * Math.min(1, (1 - p) * 3);
    const e = 1 - (1 - p) ** 1.7;
    wing(fx, x + dx * e + Math.sin(t * 3 + ph) * 16, y - up * e + Math.sin(t * 5 + ph) * 7, s, .25 + .75 * Math.abs(Math.sin(t * 13 + ph)), Math.sin(t * 3 + ph) * .35 + dx / 900, col);
  } });
}
function paper(x, y) {
  const col = pick(), vx = R(-240, 240), vy = R(-330, -60), s = R(4, 9) * H / 800, ph = R(0, 6);
  add({ life: R(1.8, 3), draw(p, t) {
    fx.save(); fx.globalAlpha = Math.min(1, (1 - p) * 3); fx.translate(x + vx * t * (1 - p * .4), y + vy * t + 260 * t * t); fx.rotate(ph + t * 4);
    fx.scale(1, Math.cos(t * 9 + ph)); fx.fillStyle = col; fx.fillRect(-s, -s * .6, s * 2, s * 1.2); fx.restore();
  } });
}
function flakeFly(x, y) {
  const vx = R(-70, 90), s = R(4, 9) * H / 800, ph = R(0, 6);
  add({ life: R(2, 3.6), draw(p, t) { flakeAt(fx, x + vx * t + Math.sin(t * 2 + ph) * 14, y - 20 * t + 34 * t * t, s, Math.min(1, p * 6) * (1 - p)); } });
}

/* ---- colors: the app's five looks, and the ink of the words ---- */
const LOOKS = [["#66b2ff", "#0b1630", "#eef6ff", "#86c6ff", "#4f86ff"], ["#5ee0d2", "#07262a", "#eafff9", "#62e6d6", "#2aa6cf"], ["#6be58f", "#0a2718", "#f6ffe4", "#86ee9c", "#2fbd72"],
  ["#b98cff", "#1f1440", "#fbefff", "#cda6ff", "#8c62ff"], ["#ff9e7a", "#34160f", "#fff2dc", "#ffbd84", "#ff6d52"]];
const V = ["--f-ac", "--f-pa", "--f-i1", "--f-i2", "--f-i3"], paint = (k, v) => front.style.setProperty(k, v), clear = (v) => paint("--f-cl", v);
function look(i) { LOOKS[i].forEach((c, j) => paint(V[j], c)); }
const INK = [[4.4, "#e4ebff", "#9db4ff", "#6f86f2"], [6.4, "#fff0c9", "#ffb98a", "#ff7f7a"], [9, "#fffbe6", "#ffdf86", "#ff9f43"], [13, "#fffdf0", "#ffe48c", "#ffb02e"],
  [17.6, "#fff1c4", "#ffbf6b", "#ff7350"], [19.8, "#ffe3d3", "#ff9d94", "#c06bff"], [22.3, "#e4ebff", "#9db4ff", "#6f86f2"]];
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, p) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * p))})`; };
let inkByHour = false;
function inkOf(h) {
  if (!inkByHour) return;
  let i = INK.findIndex((k) => k[0] >= h); if (i < 1) i = i < 0 ? INK.length - 1 : 1;
  const a = INK[i - 1], b = INK[i], p = clamp((h - a[0]) / (b[0] - a[0]), 0, 1);
  for (let j = 1; j < 4; j++) paint(V[j + 1], mix(a[j], b[j], p));
}

/* ---- the mail in the likeness: made up ---- */
const MAIL = [
  { k: "g", f: "June Harlow", a: "june@harlow.example", w: "9:42 AM", s: "Saturday at the lake", x: ["Hi Jordan,", "The cabin is ours from Friday evening. Bring the good coffee, and a jacket: it gets cool by the water after sunset.", "Dana comes with the canoe on Saturday morning. See you there!"], p: ["lakeside-dawn", "lakeside-evening"] },
  { k: "o", f: "Priya Shah", a: "priya@northlight.example", w: "9:05 AM", s: "Quote for the March install", x: ["Hi Jordan,", "Thanks for the walk through the site yesterday. The numbers are in, and the north wall comes out cheaper than we thought.", "If you like them, we can begin on the 9th."] },
  { k: "g", f: "Dana Alvarez", a: "dana@alvarez.example", w: "8:15 AM", s: "Re: Saturday plans", x: ["Sounds great!", "I can bring the grill tools if you have charcoal covered. And the big canoe, of course."] },
  { k: "y", f: "Matt Brandt", a: "matt@brandt.example", w: "7:48 AM", s: "Photos from the coast", x: ["The sunset ones came out really well. Pick your favorites and I will print them."], p: ["coast-summer-day", "farm-evening", "village-summer-night"] },
  { k: "any", f: "Quillnet", a: "reports@quillnet.example", w: "7:02 AM", s: "Weekly network report", x: ["0 threats blocked, 31 clients, uptime 100 % this week."] },
  { k: "g", f: "Stowkeep", a: "hello@stowkeep.example", w: "Sat", s: "Your backup is complete", x: ["All your files are safe as of 11:58 PM."] },
  { k: "o", f: "Bramblewick Parts", a: "orders@bramblewick.example", w: "Fri", s: "Your order has shipped", x: ["Good news: it is on its way."] }
];
const mailOf = new WeakMap(), rows = $("rows");
function row(m, fresh) {
  const e = document.createElement("div");
  e.className = "m" + (fresh ? " new" : ""); e.innerHTML = `${tile(m.k)}<b>${m.f}</b><small>${m.w}</small><span>${m.s}</span>`; mailOf.set(e, m);
  return e;
}
function open(m, quiet) {
  const e = $("mail");
  for (const r of rows.children) r.classList.toggle("on", mailOf.get(r) === m);
  e.innerHTML = `<h3>${m.s}</h3><div class="who">${tile(m.k)}<div><b>${m.f}</b> <small class="same">&lt;${m.a}&gt;</small><small>to me, ${m.w}</small></div></div><div class="txt">${m.x.map((t) => `<p>${t}</p>`).join("")}</div>` +
    (m.p ? `<div class="pic">${m.p.map((p) => `<img src="${A}${p}-s.webp" alt="">`).join("")}</div>` : "");
  if (!quiet && !calm) [...e.children].forEach((c, i) => c.animate([{ opacity: 0, transform: "translateY(18px)", filter: "blur(8px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 700, delay: i * 110, easing: "ease-out", fill: "backwards" }));
}
function desk() { rows.replaceChildren(...MAIL.map((m, i) => row(m, i < 3))); open(MAIL[0], true); app.classList.remove("open"); }
const TEMP = { sun: ["sun", "72°", "Clear"], night: ["moon", "58°", "Clear"], rain: ["rain", "43°", "Rain"], snow: ["snow", "27°", "Snow"] };
function temp(k) { const [a, b, c] = TEMP[k]; $("temp").innerHTML = `<span class="tp">${icon(a)}${b} ${c}</span>`; }

/* ---- the forecast: two cards cut from a picture of the app, three drawn after it, so that they can follow the hour one points at ---- */
const CARDS = { chip: [0, 0, 414, 62], a: [0, 76, 594, 350], b: [610, 76, 594, 350], c: [0, 442, 594, 338], d: [610, 442, 594, 338] };
/* the radar of two hours, cut from a film of the app: 24 pictures, four in a row */
const REEL = 24, reel = (i) => { const e = $("rad"); if (e) e.style.backgroundPosition = `${i % 4 * 100 / 3}% ${Math.floor(i / 4) * 20}%`; };
function play(ms) { later(0, () => glide(0, 1, ms, (p) => reel(Math.min(REEL - 1, Math.floor(p * REEL))))); }
const face = (k) => $("c-a").classList.toggle("turned", k === "wind");
const DAY = [[0, 28], [3, 27], [6, 27], [9, 33], [12, 41], [15, 43], [16.8, 43], [19, 38], [21, 32], [24, 29]];
const GUST = [8, 8, 7, 7, 6, 6, 7, 8, 9, 10, 11, 12, 13, 14, 14, 15, 16, 17, 19, 21, 23, 25, 26, 24, 18], CH = [0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 20, 35, 50, 70, 85, 90, 85, 80, 75, 70, 75, 80, 85, 85];
const lerpA = (a, h) => { const i = Math.min(a.length - 2, Math.floor(h)); return a[i] + (a[i + 1] - a[i]) * (h - i); };
const deg = (h) => { let i = DAY.findIndex((d) => d[0] >= h); if (i < 1) i = 1; const a = DAY[i - 1], b = DAY[i], p = (h - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * p * p * (3 - 2 * p); };
const hx = (h) => 34 + h / 24 * 526, ty = (t) => 232 - (t - 24) * 6;
const clockOf = (h) => { const m = Math.round(h * 4) * 15, k = Math.floor(m / 60) % 24; return `${(k + 11) % 12 + 1}:${String(m % 60).padStart(2, "0")} ${k < 12 ? "AM" : "PM"}`; };
const what = (h) => (h < 5.5 ? ["moon", "Clear"] : h < 8 ? ["sun", "Sunny"] : h < 12 ? ["fog", "Clouds"] : h < 19 ? ["rain", "Rain"] : h < 20.5 ? ["rain", "Sleet"] : ["snow", "Snow"]);
const seg = (x, y, w, l, v, id, c = "#66b2ff") => `<text x="${x}" y="${y}">${l}</text><text x="${x}" y="${y + 22}" class="f" font-size="19" id="f-${id}">${v}</text><rect x="${x}" y="${y + 34}" width="${w}" height="6" rx="3" fill="#ffffff24"/><rect x="${x}" y="${y + 34}" width="0" height="6" rx="3" fill="${c}" id="f-${id}b" data-w="${w}"/>`;
const SUNUP = 'fill="none" stroke="#ffc46b" stroke-width="2.4" stroke-linecap="round"';
const LIVE = {
  a: () => `<svg class="lv" viewBox="0 0 594 350" aria-hidden="true"><g id="f-wi" transform="translate(14 12) scale(1.75)"></g><text x="112" y="88" class="f" font-size="70" id="f-wt">43</text><text x="196" y="50" class="f warm" font-size="24">°F</text><text x="244" y="46" class="f" font-size="22" id="f-wc">Rain</text><text x="244" y="68" id="f-wd">Rain until about 5 PM</text>
<text x="430" y="34">Today</text><rect x="430" y="46" width="140" height="9" rx="4.5" fill="url(#f-rg)"/><circle id="f-wr" cx="560" cy="50.5" r="7" fill="#fff" stroke="#0e172b" stroke-width="2.5"/><text x="430" y="80" class="f cool">26°</text><text x="570" y="80" text-anchor="end" class="f warm">44°</text><path d="M16 118h562M16 206h562" stroke="#ffffff1c"/>
${seg(18, 146, 150, "Rain or snow", "85%", "w1")}${seg(212, 146, 150, "Gusts", "14 mph", "w2", "#ffb45e")}${seg(406, 146, 150, "Humidity", "92%", "w3")}
<path d="M20 262h36M26 262a12 12 0 0 1 24 0zM38 240v-9m-4 4 4-4 4 4" ${SUNUP}/><text x="70" y="246">Sunrise</text><text x="70" y="267" class="f" font-size="17">7:53 AM</text><path d="M212 262h36M218 262a12 12 0 0 1 24 0zM230 231v9m-4-4 4 4 4-4" ${SUNUP}/><text x="262" y="246">Sunset</text><text x="262" y="267" class="f" font-size="17">5:15 PM</text>
<circle cx="424" cy="252" r="13" fill="#f4e6c4"/><text x="450" y="246">Moon</text><text x="450" y="267" class="f" font-size="17">Waning gibbous</text><text x="18" y="318" id="f-wn">Maple Hollow, now</text>
<defs><linearGradient id="f-rg"><stop stop-color="#7fb6ff"/><stop offset=".6" stop-color="#e8c79a"/><stop offset="1" stop-color="#ffb45e"/></linearGradient></defs><g font-size="14"><rect x="424" y="296" width="152" height="30" rx="10" fill="#ffffff12" stroke="#ffffff2e"/><rect x="427" y="299" width="50" height="24" rx="8" fill="#ffffff26"/><text x="452" y="316" text-anchor="middle">Now</text><text x="526" y="316" text-anchor="middle">Conditions</text></g></svg><svg class="lv wind" viewBox="0 0 594 350" aria-hidden="true"><text x="18" y="32" class="hd">Conditions</text><g transform="translate(124 186)"><circle r="92" fill="#0003" stroke="#dbe6f8" stroke-width="2"/>
${Array.from({ length: 36 }, (_, i) => `<path d="M0-90V${i % 9 ? -82 : -76}" stroke="#dbe6f8" stroke-width="${i % 9 ? 1.2 : 2.6}" transform="rotate(${i * 10})"/>`).join("")}
<g class="f" font-size="16" text-anchor="middle"><text y="-56">N</text><text y="68">S</text><text x="62" y="6">E</text><text x="-62" y="6">W</text></g><g id="f-nd"><path d="M0-88 10-60 0-67-10-60z" fill="#ffd84d"/><path d="M0 88V66" stroke="#ffd84d" stroke-width="4" stroke-linecap="round"/></g><text y="4" text-anchor="middle" class="f" font-size="36" id="f-ws">14</text><text y="24" text-anchor="middle" font-size="13" id="f-wf">mph from WSW</text></g>
<rect x="246" y="52" width="330" height="106" rx="12" fill="none" stroke="#ffffff26"/><text x="262" y="78">Wind at that hour</text><text x="262" y="104" class="f" font-size="20" id="f-wg">gusts 16 mph</text><rect x="262" y="120" width="298" height="9" rx="4.5" fill="url(#f-gg)"/><circle id="f-wk" cy="124.5" r="8" fill="#ff8a5c" stroke="#fff" stroke-width="3"/>
<rect x="246" y="174" width="158" height="112" rx="12" fill="none" stroke="#ffffff26"/><text x="262" y="200">Dew point</text><text x="262" y="228" class="f" font-size="22" id="f-wp">41°</text><rect x="418" y="174" width="158" height="112" rx="12" fill="none" stroke="#ffffff26"/><text x="434" y="200">Pressure</text><text x="434" y="228" class="f" font-size="22">30.16</text><path d="M434 246q60 2 124 18" fill="none" stroke="#ffc46b" stroke-width="3" stroke-linecap="round"/>
<defs><linearGradient id="f-gg"><stop stop-color="#5fd98a"/><stop offset=".45" stop-color="#f0d05e"/><stop offset="1" stop-color="#ff6a5c"/></linearGradient></defs><g font-size="14"><rect x="424" y="296" width="152" height="30" rx="10" fill="#ffffff12" stroke="#ffffff2e"/><rect x="479" y="299" width="94" height="24" rx="8" fill="#ffffff26"/><text x="452" y="316" text-anchor="middle">Now</text><text x="526" y="316" text-anchor="middle">Conditions</text></g></svg>`,
  b: () => {
    let d = "";
    for (let i = 0; i <= 96; i++) d += (i ? "L" : "M") + hx(i / 4).toFixed(1) + " " + ty(deg(i / 4)).toFixed(1);
    return `<svg class="lv" viewBox="0 0 594 350" id="f-dayc" role="slider" tabindex="-1" aria-hidden="true" aria-label="Hour of the forecast" aria-valuemin="0" aria-valuemax="24"><g aria-hidden="true"><text x="18" y="32" class="hd">Today</text><text x="576" y="32" text-anchor="end" id="f-dl" class="f" font-size="17">Now</text>
<rect x="34" y="50" width="526" height="13" rx="6.5" fill="url(#f-sk)"/><circle id="f-dsun" cy="56.5" r="9" fill="#ffd27a" stroke="#0e172b" stroke-width="2.5"/>
${Array.from({ length: 24 }, (_, i) => `<rect class="ch" x="${hx(i) + 3}" width="16" y="${236 - lerpA(CH, i + .5) * .72}" height="${lerpA(CH, i + .5) * .72}" fill="#4f9bf0" opacity=".34"/>`).join("")}
<path d="${d}L${hx(24)} 236L${hx(0)} 236Z" fill="url(#f-ar)"/><path d="${d}" fill="none" stroke="#e9d3b0" stroke-width="3"/>
${[0, 3, 6, 9, 12, 15, 21].map((h) => `<circle cx="${hx(h)}" cy="${ty(deg(h))}" r="3.6" fill="#dfe8f8"/><text x="${hx(h)}" y="${ty(deg(h)) - 12}" text-anchor="middle">${Math.round(deg(h))}°</text>`).join("")}
${[0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => `<text x="${hx(h)}" y="258" text-anchor="middle" font-size="13">${(h + 11) % 12 + 1} ${h % 24 < 12 ? "AM" : "PM"}</text>`).join("")}
${GUST.slice(0, 24).map((g, i) => `<rect class="gu" x="${hx(i) + 5}" y="${316 - g * 1.35}" width="11" height="${g * 1.35}" rx="3" fill="${g < 12 ? "#b9c9c4" : g < 18 ? "#f0c75e" : "#ff8a5c"}" opacity=".55"/>`).join("")}
<text x="18" y="340" font-size="13">rain or snow chance, and wind and gusts</text>
<g id="f-mk"><path d="M0 70V316" stroke="#66b2ff" stroke-width="2.5"/><circle id="f-mkd" r="8" fill="#66b2ff" stroke="#fff" stroke-width="3"/><g id="f-mkl"><rect x="-39" y="-46" width="78" height="27" rx="13.5" fill="#fff6dc"/><text id="f-mkt" class="dark" y="-27" text-anchor="middle" font-weight="600">Now</text></g></g></g>
<defs><linearGradient id="f-sk"><stop stop-color="#101f55"/><stop offset=".3" stop-color="#1c2b66"/><stop offset=".36" stop-color="#c06a4a"/><stop offset=".46" stop-color="#e9c67a"/><stop offset=".64" stop-color="#ffdf8c"/><stop offset=".73" stop-color="#ff9a5c"/><stop offset=".8" stop-color="#22306f"/><stop offset="1" stop-color="#101f55"/></linearGradient><linearGradient id="f-ar" x2="0" y2="1"><stop stop-color="#ffc98a" stop-opacity=".34"/><stop offset="1" stop-color="#ffc98a" stop-opacity="0"/></linearGradient></defs></svg>`;
  },
  c: () => `<i id="f-rad"></i>`
};
for (const [k, [x, y, w, h]] of Object.entries(CARDS)) {
  const e = document.createElement("div");
  e.id = "f-c-" + k; e.innerHTML = LIVE[k] ? LIVE[k]() : "";
  Object.assign(e.style, { left: x / 12.04 + "%", top: y / 7.8 + "%", width: w / 12.04 + "%", height: h / 7.8 + "%", pointerEvents: "none" });
  $("cards").append(e);
}
const NOWH = 16.8, dayc = $("dayc"), GUSTS = [...dayc.querySelectorAll(".gu")], CHANCES = [...dayc.querySelectorAll(".ch")];
const COMPASS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
let at24 = NOWH, told = "", lit = -1;
const txt = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; }, barOf = (id, p) => $(id + "b").setAttribute("width", Math.max(4, p * $(id + "b").dataset.w));
function moment(h, o = {}) {
  at24 = h = clamp(h, 0, 24);
  const isNow = Math.abs(h - NOWH) < .12, k = Math.min(23.99, h), t = o.t ?? deg(h), g = o.g ?? lerpA(GUST, k), c = o.c ?? lerpA(CH, k), [i, w] = o.w || what(h), x = hx(h);
  const dir = o.dir ?? 248 + Math.sin(h * .55) * 46 + (h > 18 ? (h - 18) * 13 : 0), hum = Math.min(97, 52 + c * .45), when = isNow ? "Now" : clockOf(h);
  if (told !== i) { told = i; $("wi").innerHTML = G[i]; }
  txt("wt", String(Math.round(t))); txt("wc", w); txt("wd", o.w ? "a new report, just now" : isNow ? "Rain until about 5 PM" : `at ${clockOf(h)}`); txt("wn", isNow ? "Maple Hollow, now" : `Maple Hollow, at ${clockOf(h)}`);
  $("wr").setAttribute("cx", 437 + (clamp(t, 26, 44) - 26) / 18 * 126);
  txt("w1", Math.round(c) + "%"); barOf("w1", c / 100); txt("w2", Math.round(g) + " mph"); barOf("w2", g / 30); txt("w3", Math.round(hum) + "%"); barOf("w3", hum / 100);
  $("mk").setAttribute("transform", `translate(${x} 0)`); $("mkd").setAttribute("cy", ty(deg(h))); $("mkl").setAttribute("transform", `translate(${x < 74 ? 74 - x : x > 520 ? 520 - x : 0} ${ty(deg(h)) - 4})`);
  txt("mkt", when); txt("dl", when); $("dsun").setAttribute("cx", x);
  const hr = Math.floor(h);
  if (hr !== lit) { lit = hr; GUSTS.forEach((e, j) => e.setAttribute("opacity", j === hr ? 1 : .5)); CHANCES.forEach((e, j) => e.setAttribute("opacity", j === hr ? .95 : .34)); }
  $("nd").setAttribute("transform", `rotate(${dir})`); txt("ws", String(Math.round(g * .62 + 3))); txt("wf", "mph from " + COMPASS[Math.round(dir / 22.5) % 16]); txt("wg", `gusts ${Math.round(g)} mph`);
  $("wk").setAttribute("cx", 270 + g / 30 * 282); txt("wp", Math.round(t - 4) + "°");
  dayc.setAttribute("aria-valuenow", h.toFixed(1)); dayc.setAttribute("aria-valuetext", `${when}, ${Math.round(t)}°, ${w}, gusts ${Math.round(g)} mph`);
  const q = said?.querySelector(".when"); if (q) q.textContent = `${when}  ·  ${Math.round(t)}°  ·  ${w}`;
}
const dayAt = (e) => { const b = dayc.getBoundingClientRect(); return ((e.clientX - b.left) / b.width * 594 - 34) / 526 * 24; };
let pull = false;
dayc.onpointerdown = (e) => { pull = true; stop(); halt(); dayc.setPointerCapture(e.pointerId); moment(dayAt(e)); };
dayc.onpointermove = (e) => { if (pull || (!auto && e.pointerType === "mouse")) moment(dayAt(e)); };
dayc.onpointerup = dayc.onpointercancel = () => { pull = false; if (!calm) after(45000, settle); };
dayc.onpointerleave = () => { if (!pull && !auto) glide(at24, NOWH, 700, moment); };
dayc.onkeydown = (e) => {
  const d = { ArrowRight: .5, ArrowUp: .5, ArrowLeft: -.5, ArrowDown: -.5, PageUp: 3, PageDown: -3, Home: -24, End: 24 }[e.key];
  if (!d) return;
  e.preventDefault(); e.stopPropagation(); stop(); halt(); moment(at24 + d);
};
let cardsOn = false;
function cards(show) {
  if (show === cardsOn) return;
  cardsOn = show; if (show) $("cards").classList.add("shown"); dayc.tabIndex = show ? 0 : -1; dayc.setAttribute("aria-hidden", !show);
  [...$("cards").children].forEach((e, i) => {
    for (const a of e.getAnimations()) a.cancel();
    dayc.style.pointerEvents = show ? "" : "none";
    if (show && !e.firstChild) e.innerHTML = `<img src="${A}c-rain-${e.id.slice(4)}.webp" alt="">`;
    e.style.opacity = show ? 1 : 0;
    if (calm) return;
    if (show) e.animate([{ opacity: 0, transform: "perspective(1200px) translateY(4em) rotateX(-24deg) scale(.94)", filter: "blur(8px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 1000, delay: i * 150, easing: "cubic-bezier(.2,.9,.25,1)", fill: "backwards" });
    else e.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-1.5em)", filter: "blur(8px)" }], { duration: 500, delay: i * 50, fill: "backwards" });
  });
}

/* ---- where the app stands ---- */
let aw = 0, ah = 0, small = false, spot = "hero", col = {};
function layout() {
  small = W / H < 1.05; front.classList.toggle("small", small);
  em = parseFloat(getComputedStyle(front).fontSize);
  const bar = $("foot").offsetHeight + Math.max(H * .02, 10) * 2, m = Math.max(W * .026, 16), top = H * .045;
  if (small) { aw = W * .94; ah = (H - bar) * .56; } else { aw = Math.min(W * .6, (H - bar - top) * 16 / 9); ah = aw * 9 / 16; }
  app.style.setProperty("--aw", aw + "px"); app.style.setProperty("--ah", ah + "px"); front.style.setProperty("--aw", aw + "px"); front.style.setProperty("--af", (small ? aw / 31 : aw / 81) + "px");
  col = { bar, m, top, mid: top + (H - bar - top) / 2, w: small ? W - 2 * m : W - aw - 3 * m, hero: small ? 1 : Math.min(1.16, W * .74 / aw) };
  stand(spot); if (said) place(said);
}
function stand(p) {
  spot = p;
  let x = 0, y = 0, t = "";
  if (small) y = H - col.bar - ah / 2 - H / 2 - 6;
  else if (p === "hero") { y = H * .455 + ah * col.hero / 2 - H / 2; t = ` rotateX(7deg) scale(${col.hero})`; }
  else if (p === "low") { y = H * .95 + ah / 2 - H / 2; t = " rotateX(42deg) scale(.9)"; }
  else { x = (p === "left" ? col.m + aw / 2 : W - col.m - aw / 2) - W / 2; y = col.mid - H / 2; t = ` rotateY(${p === "left" ? 3 : -3}deg)`; }
  app.style.transform = `translate(${x}px,${y}px) perspective(2400px)${t}`;
  $("sl").classList.toggle("on", p === "right" && !small); $("sr").classList.toggle("on", p === "left" && !small); $("st").classList.toggle("on", p === "hero" || p === "low" || small);
}
front.addEventListener("pointermove", (e) => {
  if (calm || holds.size || e.pointerType !== "mouse") return;
  const r = front.getBoundingClientRect();
  $("stage").style.transform = `translate(${-((e.clientX - r.left) / W - .5) * 14}px,${-((e.clientY - r.top) / H - .5) * 9}px)`;
});

/* ---- words made of light. "*" sets the bright words, "|" a new line ---- */
let said = null;
const plain = (t) => t.replaceAll("*", "").replace(" | ", " ");
function letters(t) {
  const big = document.createElement("div"); let n = 0, hi = false;
  big.className = "big"; big.setAttribute("aria-hidden", "true");
  t.split(" ").forEach((w, i) => {
    if (w === "|") { big.append(document.createElement("br")); return; }
    if (i) big.append(" ");
    if (w[0] === "*") hi = true;
    const word = document.createElement("span"); word.className = hi ? "wd hi" : "wd";
    for (const c of w.replaceAll("*", "")) { const l = document.createElement("span"); l.className = "l"; l.textContent = c; l.style.setProperty("--n", n++); word.append(l); }
    if (w.endsWith("*")) hi = false;
    big.append(word);
  });
  return big;
}
function place(e) {
  const { o, side } = e.say, s = e.style;
  if (side === "mid") { Object.assign(s, { left: 0, right: 0, width: "", height: "", top: H * (small ? .05 : .055) + "px", padding: "0 5vw", justifyContent: "" }); s.setProperty("--fs", Math.min(W * .2, H * (small ? .13 : .2)) + "px"); }
  else if (small) { Object.assign(s, { left: 0, right: 0, width: "", height: "", top: H * .045 + "px", padding: "0 5vw", justifyContent: "" }); s.setProperty("--fs", Math.min(W / 6.4, H * .062) * (o.z || 1) + "px"); }
  else {
    const x = side === "left" ? col.m * 1.25 : W - col.m - col.w + col.m * .4;
    Object.assign(s, { left: x + "px", right: "", width: col.w - col.m * .2 + "px", top: 0, height: H - col.bar + col.top + "px", padding: "", justifyContent: "center" });
    s.setProperty("--fs", Math.min(col.w / 5, H * .128) * (o.z || 1) + "px");
  }
  e.classList.toggle("mid", side === "mid" || small);
  fit(e);
}
/* Where the words would run into the app (above it, on a phone), or into the post of the last chapter, they are set smaller. */
function fit(e) {
  e.style.fontSize = "";
  if (!e.isConnected || e.say.side === "mid") return;
  const room = small ? H - col.bar - ah - 14 - H * .045 : H - col.bar + col.top - (e.say.o.k === "all" ? 160 : 20), fs = parseFloat(e.style.getPropertyValue("--fs"));
  const tall = () => { const a = e.firstChild, z = e.lastChild; return z.offsetTop + z.offsetHeight - a.offsetTop; };
  for (let r = 1; tall() > room && r > .5;) { r -= .05; e.style.fontSize = r + "em"; e.style.setProperty("--fs", fs * r + "px"); }
}
/* how the letters of each chapter come: [keyframes, duration, delay, easing] */
const CLEAR = { opacity: 1, transform: "none", filter: "none" };
const IN = {
  open: (i) => [[{ opacity: 0, transform: "translateY(.35em) scale(.7)", filter: "blur(14px) brightness(3)" }, { opacity: 1, transform: "translateY(-.03em) scale(1.04)", filter: "blur(0) brightness(1.8)", offset: .6 }, CLEAR], 1500, 300 + i * 120, "ease-out"],
  hours: (i) => [[{ opacity: 0, transform: "translateY(1.1em) rotate(9deg)", filter: "blur(6px)" }, CLEAR], 1100, 200 + i * 46, "cubic-bezier(.2,1.2,.35,1)"],
  places: (i) => [[{ opacity: 0, transform: `translateX(${1.6 + i * .05}em) skewX(-24deg)`, filter: "blur(10px)" }, CLEAR], 1000, 150 + i * 34, "cubic-bezier(.15,.9,.25,1)"],
  weather: () => [[{ opacity: 0, transform: `translateY(${-H * R(.3, .5)}px) scaleY(1.5)` }, { opacity: 1, transform: "translateY(.06em) scaleY(.86)", offset: .72 }, { opacity: 1, transform: "none" }], 850, 150 + R(0, 900), "cubic-bezier(.5,0,.8,.6)"],
  hour: (i) => [[{ opacity: 0, transform: "perspective(600px) rotateX(-100deg)", transformOrigin: "50% 100%" }, { opacity: 1, transform: "perspective(600px) rotateX(18deg)", offset: .7 }, { opacity: 1, transform: "none" }], 1000, 150 + i * 60, "ease-out"],
  flight: (i) => [[{ opacity: 0, transform: `translate(${R(-3, 3)}em,${R(1.5, 3.4)}em) rotate(${R(-70, 70)}deg) scale(.4)`, filter: "blur(4px)" }, { opacity: 1, transform: "translateY(-.12em) rotate(-3deg)", offset: .75, filter: "none" }, CLEAR], 1500, 150 + i * 48, "cubic-bezier(.2,.8,.3,1)"],
  song: (i) => [[{ opacity: 0, transform: "translateY(.5em) scaleY(.1)" }, { opacity: 1, transform: "translateY(-.16em) scaleY(1.25)", offset: .55 }, { opacity: 1, transform: "none" }], 800, 200 + i * 70, "ease-out"],
  all: (i) => [[{ opacity: 0, transform: `translate(${i % 2 ? -1 : 1}em,0) scale(1.7)`, filter: "blur(16px)" }, CLEAR], 1100, 150 + i * 36, "cubic-bezier(.2,.85,.25,1)"]
};
const GONE = {
  open: () => ({ opacity: 0, transform: "translateY(-.5em) scale(1.25)", filter: "blur(14px) brightness(2.4)" }), hours: () => ({ opacity: 0, transform: "translateY(1em) rotate(-8deg)", filter: "blur(6px)" }),
  places: () => ({ opacity: 0, transform: "translateX(-1.6em) skewX(20deg)", filter: "blur(10px)" }), weather: () => ({ opacity: 0, transform: `translateY(${R(.7, 1.6)}em) scaleY(1.9)`, filter: "blur(5px)" }),
  hour: () => ({ opacity: 0, transform: "perspective(600px) rotateX(96deg)" }), flight: () => ({ opacity: 0, transform: `translate(${R(-2, 2)}em,${R(-4, -2)}em) rotate(${R(-50, 50)}deg) scale(.5)`, filter: "blur(3px)" }),
  song: () => ({ opacity: 0, transform: "scaleY(.06)" }), all: () => ({ opacity: 0, filter: "blur(12px)" })
};
function say(o, side) {
  const e = document.createElement("div"), k = document.createElement("div"), p = document.createElement("p"), big = letters(o.t);
  e.className = "say" + (o.wave ? " wave" : ""); e.say = { o, side };
  k.className = "kick"; k.textContent = o.kick; p.textContent = o.p;
  k.setAttribute("aria-hidden", "true"); p.setAttribute("aria-hidden", "true");
  e.append(k, big, p); $("talk").append(e); place(e); said = e;
  if (calm) return e;
  let end = 0;
  [...big.querySelectorAll(".l")].forEach((l, i) => {
    const [f, d, w, z] = IN[o.k](i);
    end = Math.max(end, w + d * .6);
    l.animate(f, { duration: d, delay: w, easing: z, fill: "backwards" });
    if (o.k === "flight" && i % 3 === 0) after(w + d * .55, () => { const b = box(l); butterfly(b.x + b.w / 2, b.y + b.h * .2, { up: H * R(.1, .32), dx: R(-160, 160) }); });
  });
  k.animate([{ opacity: 0, letterSpacing: ".7em" }, { opacity: 1, letterSpacing: ".24em" }], { duration: 1100, delay: 100, easing: "ease-out", fill: "backwards" });
  p.animate([{ opacity: 0, transform: "translateY(.8em)", filter: "blur(6px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 900, delay: end, easing: "ease-out", fill: "backwards" });
  return e;
}
/* The words go; returns how long that takes. */
function hushWords(k) {
  const e = said;
  if (!e) return 0;
  said = null;
  if (calm) { e.remove(); return 0; }
  const L = [...e.querySelectorAll(".l")];
  L.forEach((l, i) => l.animate([{ opacity: 1 }, (GONE[k] || GONE.all)()], { duration: 620, delay: i * Math.min(16, 340 / L.length), easing: "ease-in", fill: "both" }));
  for (const x of e.children) if (!x.matches(".big")) x.animate([{ opacity: 1 }, { opacity: 0, filter: "blur(8px)" }], { duration: 420, fill: "both" });
  if (k === "flight") for (let i = 0; i < 9; i++) { const b = box(L[Math.floor(R(0, L.length))]); butterfly(b.x, b.y, { wait: i * .05, up: H * R(.2, .45), dx: R(-200, 200) }); }
  setTimeout(() => e.remove(), 1100);
  return 640;
}

/* ---- mail that flies, out of the window, through the open air, and back into it ---- */
let trail = "butterflies";
function shed(x, y) {
  if (trail === "confetti") { paper(x, y); paper(x, y); }
  else if (trail === "leaves") leaf(x + R(-20, 20), y + R(-10, 10));
  else if (trail === "snow") flakeFly(x + R(-20, 20), y + R(-12, 12));
  else if (Math.random() < .42) butterfly(x, y, { dx: R(-200, 200), up: H * R(.05, .26) });
}
const box = (e) => { const r = e.getBoundingClientRect(), b = front.getBoundingClientRect(); return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height }; };
function fly(i, kind) {
  const r = rows.children[i]; if (!r) return;
  const m = mailOf.get(r), a = box(r), z = box($("mail")), e = document.createElement("div");
  trail = kind; e.className = "flyer"; e.setAttribute("aria-hidden", "true"); e.innerHTML = `${tile(m.k)}<div><b>${m.f}</b><span>${m.s}</span></div>`;
  $("talk").append(e); r.classList.add("off"); app.classList.remove("open");
  const w = e.offsetWidth, h = e.offsetHeight, left = spot === "left", s = { x: a.x + a.w / 2, y: a.y + a.h / 2 }, f = { x: z.x + Math.min(z.w / 2, w * .8), y: z.y + h * .6 };
  const far = small ? { x: W * .5, y: H * .2 } : { x: left ? W * .86 : W * .14, y: H * .2 }, out = small ? { x: W * .9, y: H * .4 } : { x: left ? W * .7 : W * .32, y: H * .86 };
  const C = (p, k) => { const q = 1 - p; return q * q * q * s[k] + 3 * q * q * p * out[k] + 3 * q * p * p * far[k] + p * p * p * f[k]; };
  let was = 0, x0 = s.x;
  glide(0, 1, 3100, (p) => {
    const x = C(p, "x"), y = C(p, "y"), tilt = clamp((x - x0) * 1.1, -16, 16); x0 = x;
    e.style.transform = `translate(${x - w / 2}px,${y - h / 2}px) rotate(${tilt}deg) scale(${1 + .32 * Math.sin(Math.PI * p)})`;
    if (p - was > .013) { was = p; shed(x - w * .3 * Math.sign(tilt || 1), y); }
    if (p < 1) return;
    e.animate([{ opacity: 1 }, { opacity: 0, filter: "blur(8px)" }], { duration: 320, fill: "both" }).onfinish = () => e.remove();
    for (let j = 0; j < (kind === "butterflies" ? 26 : kind === "snow" ? 46 : 40); j++) shed(x + R(-w * .5, w * .5), y + R(-h * .4, h * .4));
    r.classList.remove("off", "new"); app.classList.add("open"); open(m);
  });
}
/* ---- what else a message does: it burns, it finds its folder, it turns into a moon ---- */
const name = (t) => { const q = said?.querySelector(".spot"); if (!q) return; q.textContent = t; q.animate([{ opacity: 0, transform: "translateX(1em)", filter: "blur(6px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 600, easing: "ease-out" }); };
function spark(x, y, o = {}) {
  const c = o.c || ["#fff3c4", "#ffd27a", "#ff9a3c", "#ff6a3c"][Math.floor(R(0, 4))], vx = o.vx ?? R(-40, 40), vy = o.vy ?? R(-170, -50), s = (o.s || R(1.4, 3.6)) * H / 800;
  add({ life: o.life || R(.5, 1.3), draw(p, t) { fx.globalAlpha = (1 - p) * .95; fx.fillStyle = c; fx.beginPath(); fx.arc(x + vx * t + Math.sin(t * 9 + x) * 3, y + vy * t, s * (1 - p * .6), 0, 7); fx.fill(); } });
}
function leaf(x, y) {
  const c = ["#e8a33a", "#d8642f", "#b8412c", "#c9b04a"][Math.floor(R(0, 4))], s = R(6, 11) * H / 800, ph = R(0, 6), vx = R(-60, 90);
  add({ life: R(2, 3.4), draw(p, t) {
    fx.save(); fx.globalAlpha = Math.min(1, p * 8) * Math.min(1, (1 - p) * 3); fx.translate(x + vx * t + Math.sin(t * 2.4 + ph) * 26, y + 16 * t + 30 * t * t); fx.rotate(Math.sin(t * 2.4 + ph) * 1.2 + ph); fx.scale(1, .45 + .55 * Math.abs(Math.cos(t * 2 + ph)));
    fx.fillStyle = c; fx.beginPath(); fx.moveTo(-s, 0); fx.quadraticCurveTo(0, -s * .9, s, 0); fx.quadraticCurveTo(0, s * .9, -s, 0); fx.fill(); fx.strokeStyle = "#0004"; fx.lineWidth = 1; fx.beginPath(); fx.moveTo(-s * 1.3, 0); fx.lineTo(s * .8, 0); fx.stroke(); fx.restore();
  } });
}
/* the rows below come up */
function gone(r) { const h = r.offsetHeight; r.animate([{ height: h + "px", opacity: 0 }, { height: 0, paddingTop: 0, paddingBottom: 0, marginTop: 0, marginBottom: 0, opacity: 0 }], { duration: 380, easing: "cubic-bezier(.3,0,.2,1)", fill: "both" }).onfinish = () => r.remove(); }
function burn(i) {
  const r = rows.children[i]; if (!r) return;
  const a = box(r);
  r.classList.add("burns");
  glide(0, 1, 1500, (p) => {
    const e = 112 - p * 124, x = a.x + a.w * e / 100;      // the sun is on the right: there it catches
    r.style.maskImage = r.style.webkitMaskImage = `linear-gradient(97deg,#000 ${e - 5}%,#0000 ${e}%)`;
    r.style.setProperty("--burn", e + "%");
    if (x > a.x && x < a.x + a.w) for (let j = 0; j < 4; j++) spark(x + R(-7, 5), a.y + R(0, a.h), { vx: R(-14, 34) });
    if (p >= 1) { r.style.opacity = 0; gone(r); }
  });
}
/* To its folder on an arc, with a trail of light; moon: it draws itself together first, and that flies. */
function send(i, to, moon) {
  const r = rows.children[i], n = app.querySelectorAll(".nav")[to]; if (!r || !n) return;
  const m = mailOf.get(r), a = box(r), z = box(n), e = document.createElement("div"), b = { x: z.x + z.w * .16, y: z.y + z.h / 2 }, s = { x: a.x + a.w / 2, y: a.y + a.h / 2 };
  e.setAttribute("aria-hidden", "true"); e.className = moon ? "flyer moon" : "flyer"; if (!moon) e.innerHTML = `${tile(m.k)}<div><b>${m.f}</b><span>${m.s}</span></div>`;
  $("talk").append(e); const w = e.offsetWidth, h = e.offsetHeight;
  if (moon) r.animate([{ transform: "none", opacity: 1, borderRadius: "1em" }, { transform: "scale(.12,.5)", opacity: 0, borderRadius: "9em" }], { duration: 420, easing: "ease-in", fill: "both" });
  else r.classList.add("off");
  e.style.opacity = moon ? 0 : 1;
  after(moon ? 260 : 0, () => glide(0, 1, moon ? 1700 : 1250, (p) => {
    const q = 1 - p, top = Math.min(s.y, b.y) - H * (moon ? .3 : .16), x = q * q * s.x + 2 * q * p * (s.x + b.x) / 2 + p * p * b.x, y = q * q * s.y + 2 * q * p * top + p * p * b.y;
    e.style.opacity = Math.min(1, p * 8) * Math.min(1, q * 6 + .2); e.style.transform = `translate(${x - w / 2}px,${y - h / 2}px) scale(${moon ? 1.1 - .6 * p : 1 - .86 * p}) rotate(${moon ? -40 * q : 0}deg)`;
    for (let j = 0; j < 3; j++) spark(x + R(-4, 4), y + R(-4, 4), { c: moon ? "#ffeec2" : ["#ffffff", "#bfe0ff", "#ffe3a1"][j], vx: R(-14, 14), vy: R(-14, 26), life: R(.4, 1), s: moon ? R(.8, 2) : 0 });
    if (p < 1) return;
    e.remove(); gone(r);
    n.animate([{ transform: "none", boxShadow: "0 0 0 0 #ffe3a100" }, { transform: "scale(1.07)", boxShadow: "0 0 1.8em #ffe3a1cc", offset: .35 }, { transform: "none", boxShadow: "0 0 0 0 #ffe3a100" }], { duration: 620, easing: "ease-out" });
  }));
}
function arrive(m) {
  const e = row(m, true); rows.prepend(e);
  while (rows.children.length > 8) rows.lastChild.remove();
  if (calm) return;
  const h = e.offsetHeight;
  e.animate([{ height: 0, paddingTop: 0, paddingBottom: 0, opacity: 0, transform: "translateX(-1.5em)" }, { height: h + "px", opacity: 1, transform: "none" }], { duration: 650, easing: "cubic-bezier(.2,.9,.25,1)" });
  e.animate([{ boxShadow: "0 0 0 2px #ffe3a1, 0 0 2.4em #ffd27a", background: "#ffd27a55" }, { boxShadow: "0 0 0 0 #ffe3a100", background: "#ffd27a00" }], { duration: 1900, easing: "ease-out" });
}

/* ---- songs: loaded when pressed, not before ---- */
let audio = null;
const SONGS = [
  ["sun", "Clear", "Soft Day", "soft-day-short", () => { scene(null); weather(null); to(9.5); }],
  ["rain", "Rain", ...RAIN, () => { scene("wet"); behindMail("rain"); }],
  ["storm", "Storm", "The Storm, “Pastoral”", "storm", () => { scene("wet"); behindMail("storm"); if (calm || !fallsBehindMail) return; flash = 1; after(5200, () => { flash = .9; wake(); }); after(11500, () => { flash = 1; wake(); }); }],
  ["snow", "Snow", "Winter, first movement", "winter", () => { scene("snow"); behindMail("snow"); }],
  ["fog", "Fog", ...FOG, () => { weather(null); scene(null); to(6.2); }]
];
function hush(atOnce) {
  for (const b of front.querySelectorAll(".sg")) b.setAttribute("aria-pressed", false);
  if (!audio) return;
  const a = audio; audio = null;
  if (atOnce) { a.pause(); return; }
  let v = a.volume; const i = setInterval(() => { v -= .08; if (v <= 0) { clearInterval(i); a.pause(); } else a.volume = v; }, 40);
}
const sing = (t) => { $("sngn").textContent = t || ""; $("sng").classList.toggle("on", !!t); };
function press(b) {
  const was = b.getAttribute("aria-pressed") === "true";
  stop(); halt(); hush(); tuneOn = false; sing("");
  if (was) { if (bedWant && bed) bedTo(.4); if (!calm) after(45000, settle); return; }
  const s = SONGS[b.dataset.i];
  front.classList.remove("rest"); s[4](); temp({ sun: "sun", rain: "rain", storm: "rain", snow: "snow", fog: "sun" }[s[0]]);
  b.setAttribute("aria-pressed", true); sing(s[2] + "  ·  Stop"); tuneOn = !calm; wake(); bedTo(0);
  const a = audio = new Audio(A + s[3] + ".mp3"); a.volume = .8;
  const end = () => { if (audio !== a) return; hush(); tuneOn = false; sing(""); if (bedWant && bed) bedTo(.4); if (!calm) after(15000, settle); };
  a.onended = end; a.play().catch(end);
}
/* ---- the page's own music, "Soft Day": from the first click on the front, or by its button ---- */
let bed = null, bedWant = true, bedGo = 0, bedAt = 0, bedGoal = 0;
/* Fades to v. The level is counted here and never read back from the player: on an iPhone a page cannot set the volume, and
   it always reads 1. */
function bedTo(v, atOnce) {
  clearInterval(bedGo);
  if (!bed) return;
  const mark = (on) => $("mu").setAttribute("aria-pressed", on);
  bedGoal = v;
  if (!v) mark(false);
  if (atOnce) { bed.volume = bedAt = 0; bed.pause(); return; }
  if (v) bed.play().then(() => mark(bedGoal > 0)).catch(() => mark(false));     // it may have been turned off while it still loaded
  bedGo = setInterval(() => {
    const d = v - bedAt, there = Math.abs(d) < .02;
    bed.volume = bedAt = there ? v : clamp(bedAt + Math.sign(d) * .015, 0, 1);
    if (there) { clearInterval(bedGo); if (!v) bed.pause(); }
  }, 40);
}
function bedStart() {
  if (!bed) { bed = new Audio(); bed.src = A + (bed.canPlayType('audio/ogg; codecs="vorbis"') ? "soft-day.ogg" : "soft-day.m4a"); bed.loop = true; bed.volume = 0; }
  if (!audio) bedTo(.4);
}
$("mu").onclick = () => { bedWant = $("mu").getAttribute("aria-pressed") !== "true"; if (bedWant) bedStart(); else bedTo(0); };
front.addEventListener("click", function begin(e) {
  if (e.target.closest("a, #f-mu, #f-pp, .sg")) return;
  front.removeEventListener("click", begin); if (bedWant) bedStart();
});

/* ---- places ---- */
function scene(id, wipe) {
  over = id;
  const e = id && $(id);
  if (!wipe) for (const o of OVER) if (o !== e) o.classList.remove("on");
  if (e) dress(e).then(() => { if (over === id) reveal(e, wipe); });
  $("sky").classList.toggle("off", !!id); sun.tabIndex = id ? -1 : 0; hour(now24);
}
function reveal(e, wipe) {
  const only = () => { for (const o of OVER) { o.style.zIndex = ""; if (o.id !== "f-" + over) o.classList.remove("on"); } };
  if (!wipe || calm || e.classList.contains("on")) { e.classList.add("on"); only(); return; }
  const c = spot === "left" ? "78% 40%" : "22% 40%";
  e.style.zIndex = 1;
  e.animate([{ clipPath: `circle(0% at ${c})` }, { clipPath: `circle(140% at ${c})` }], { duration: 1900, easing: "cubic-bezier(.5,0,.25,1)" }).onfinish = only;
  e.style.transition = "none"; e.classList.add("on"); requestAnimationFrame(() => { e.style.transition = ""; });
}
/* What a chapter shows, asked for one chapter ahead. */
const REAL = `${A}app-inbox-${OWN >= 17 ? "evening" : "day"}`;
const real = () => REAL + (aw * (small ? 16 / 9 : 1.16) * Math.min(2, devicePixelRatio || 1) > 1400 ? "" : "-m") + ".webp";
function fetchFor(k) {
  if (k === "hours") needHours();
  if (k === "places") ["coast", "farm", "village"].forEach((s) => dress($(s)));
  if (k === "weather") { dress($("wet")); dress($("snow")); for (const c of ["chip", "d"]) new Image().src = `${A}c-rain-${c}.webp`; new Image().src = `${A}c-radar${innerWidth <= 700 ? "-m" : ""}.webp`; }
  if (k === "all") new Image().src = real();
}

/* ---- the show ---- */
const hello = first.clock < 5 ? "Good night" : first.clock < 12 ? "Good morning" : first.clock < 18 ? "Good afternoon" : "Good evening";
const N = [
  { k: "open", n: "Meet Sol-Glo", kick: hello, t: "*Sol-Glo*", p: "Your mail, on glass, in your colors, in front of the weather outside your window.", ms: 10500 },
  { k: "hours", n: "Your hours", kick: "It lives by your clock", t: "It wakes up | *with you*", p: "Dawn, noon, sunset, stars: the view behind your mail keeps your hours. Go on, drag the sun.", ms: 12500 },
  { k: "places", n: "Four places", kick: "Four places, four seasons", t: "Look out of *another window*", p: "Your mail stays where it is. The world behind it is yours to pick.", ms: 11500 },
  { k: "weather", n: "Your weather", kick: "A weather station, built in", t: "When it rains outside, | *it rains in here*", z: .8, p: "Click the temperature, and your mail steps aside: US radar that moves, ten days, sun and moon, and the weather of your own street falling behind it all.", ms: 18500 },
  { k: "hour", n: "Any hour", kick: "Point at the day", t: "And later? | *Just ask.*", ink: ["#fff8e2", "#ffd98a", "#ff9d4d"], p: "Move along the day, and the forecast goes with you: temperature, rain, gusts, and a compass that swings with the wind. Take the line and try it.", ms: 14500 },
  { k: "flight", n: "It comes alive", kick: "Everything you do", t: "Your mail | *comes alive*", ink: ["#fff1f7", "#ffb8d6", "#c884ff"], p: "A message has 49 ways to fly to you. Deleted mail burns, archived mail finds its folder. More is on the way. Or all quiet, if you prefer.", ms: 21500 },
  { k: "song", n: "A song for mail", kick: "Turn it on, if you like", t: "New mail | *sings the weather*", ink: ["#fff9e4", "#ffd583", "#ff8478"], wave: 1, p: `${satieForRain ? "Satie" : "Chopin"} for rain, Vivaldi for snow, Beethoven for a storm. Press one to listen.`, ms: 13000 },
  { k: "all", n: "All of it", kick: "Every account", t: "All your mail. | *One calm place.*", ink: ["#fffbea", "#ffe09a", "#86c6ff"], z: .92, p: "Gmail, Outlook.com, Yahoo, IMAP and POP, straight from them to you. No ads, no tracking, no server of ours.", ms: 16000 }
];
function colors(start, step, times) { for (let i = 1; i <= times; i++) after(start + (i - 1) * step, () => look(i % 5)); }
const isNight = (h) => h > 19.6 || h < 5.4;
const ACT = {
  open() {
    hour(calm ? OWN : Math.max(4.4, OWN - 1.4)); temp(isNight(OWN) ? "night" : "sun");
    if (!calm) { app.style.transition = "none"; stand("low"); void app.offsetWidth; app.style.transition = ""; }
    stand("hero"); say(N[0], "mid"); to(OWN, 7000);
    if (calm) return;
    colors(2100, 1050, 8); after(3800, () => clear(.55)); after(8200, () => clear(.2)); after(9900, () => look(0));
  },
  hours() {
    stand("right"); say(N[1], "left"); front.classList.add("canDrag"); inkByHour = true;
    front.style.transition = "--f-ac .75s,--f-pa .75s,--f-cl 1.6s"; inkOf(now24); clear(.75);
    const h = clamp(now24, 4.4, 22.3);
    later(1100, () => glide(h, h + 18, 9800, (v) => { if (drag) return; const g = v > 22.4 ? v - 18 : v; hour(g); const k = g > 19.8 || g < 5.6 ? "night" : "sun"; if (k !== sky) temp(sky = k); }));
  },
  places() {
    stand("left"); clear(.8);
    const e = say(N[2], "right"), q = document.createElement("div");
    q.className = "spot"; q.setAttribute("aria-hidden", "true"); e.append(q); fit(e);
    const go = (id, name, t) => { scene(id, 1); temp(t); q.textContent = name; if (!calm) q.animate([{ opacity: 0, transform: "translateX(1.2em)", filter: "blur(8px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 800, easing: "ease-out" }); };
    to(10.5);
    if (calm) { go("coast", "Flower coast", "sun"); return; }
    after(1500, () => go("coast", "Flower coast", "sun")); after(4700, () => { go("farm", "Prairie farm", "sun"); look(4); }); after(7900, () => { go("village", "Night village", "night"); look(3); });
  },
  weather() {
    stand("right"); say(N[3], "left"); scene("wet"); behindMail("rain"); temp("rain"); clear(.35); moment(NOWH);
    const step = () => { app.classList.add("bare"); face("now"); reel(REEL - 1); cards(true); if (!fallsBehindMail) { weather("rain"); wetGlass(); } };
    if (calm) { step(); return; }
    after(2900, () => $("temp").classList.add("hot")); after(3900, step);
    play(4200); after(4900, () => play(6400));
    after(8600, () => { front.classList.add("dark"); weather("storm"); moment(NOWH, { t: 41, g: 29, c: 95, w: ["storm", "Storm"], dir: 285 }); strike(.3); }); after(10300, () => strike(.12)); after(12000, () => strike(.42));
    after(13600, () => { front.classList.remove("dark"); scene("snow", 1); weather("snow"); temp("snow"); glide(0, 1, 1500, (p) => moment(NOWH, { t: 43 - 16 * p, g: 16 - 6 * p, c: 85, w: p < .5 ? ["rain", "Rain"] : ["snow", "Snow"], dir: 250 + 70 * p })); });
  },
  hour() {
    const fresh = !cardsOn, d = fresh ? 1400 : 0, e = (stand("right"), app.classList.add("bare"), cards(true), say(N[4], "left")), q = document.createElement("div");
    q.className = "spot when"; q.setAttribute("aria-hidden", "true"); e.insertBefore(q, e.querySelector("p")); fit(e);
    scene("wet", 1); weather("rain"); wetGlass(); temp("rain"); face(calm ? "wind" : "now"); moment(NOWH);
    later(2300 + d, () => glide(NOWH, 21.6, 3400, moment)); later(5900 + d, () => face("wind")); later(6300 + d, () => glide(21.6, 5.4, 3600, moment)); later(10300 + d, () => glide(5.4, NOWH, 2400, moment));
  },
  flight() {
    stand("left"); const e = say(N[5], "right"), q = document.createElement("div");
    q.className = "spot"; q.setAttribute("aria-hidden", "true"); if (!calm) e.insertBefore(q, e.querySelector("p")); fit(e);
    to(17.4); temp("sun"); clear(.3);
    if (calm) { app.classList.add("open"); open(MAIL[3]); return; }
    after(2300, () => { name("Open it"); fly(3, "butterflies"); }); after(6500, () => { name("Delete it"); if (small) app.classList.remove("open"); burn(4); }); after(9000, () => { look(1); name("Archive it"); send(2, 5); });
    after(11300, () => { look(3); name("Snooze it"); send(2, 4, true); }); after(14200, () => { look(4); name("Open another"); fly(1, "leaves"); });
  },
  song() {
    stand("right"); to(8.6); temp("sun");
    const e = say(N[6], "left"), g = document.createElement("div");
    g.className = "sgs"; g.setAttribute("role", "group"); g.setAttribute("aria-label", "Songs");
    g.innerHTML = SONGS.map((s, i) => `<button type="button" class="sg" data-i="${i}" aria-pressed="false" aria-label="${s[2]}, for ${s[1].toLowerCase()}">${icon(s[0])}<span>${s[1]}</span>${EQ}</button>`).join("");
    e.append(g); fit(e); g.onclick = (c) => { const b = c.target.closest(".sg"); if (b) press(b); };
    if (!calm) g.animate([{ opacity: 0, transform: "translateY(1em)" }, { opacity: 1, transform: "none" }], { duration: 800, delay: 2300, fill: "backwards" });
    const one = () => arrive({ k: "g", f: "Wren Hale", a: "wren@hale.example", w: "Now", s: "Coffee on the porch?", x: ["The kettle is on."] });
    const two = () => arrive({ k: "y", f: "Lena Moss", a: "lena@moss.example", w: "Now", s: "Look at that sky", x: ["Go to the window. Now!"] });
    if (calm) { one(); two(); return; }
    after(2400, () => { one(); sing("Soft Day  ·  Stop"); tuneOn = true; wake(); }); after(7600, two);
  },
  all() {
    const eve = OWN >= 17, e = (stand("right"), say(N[7], "left"));
    to(eve ? 19 : 10.5); temp(eve ? "night" : "sun"); clear(.45);
    const show = () => { const r = $("real"); r.src = real(); (r.decode ? r.decode() : Promise.resolve()).then(() => { if (note === 7) r.classList.add("on"); }, () => {}); };
    if (calm) { show(); return; }
    const top = e.querySelector(".kick").offsetTop, qe = e.querySelector("p"), low = qe.offsetTop + qe.offsetHeight, end = H - col.bar;
    front.style.setProperty("--pw", (small ? W * .15 : Math.max(54, Math.min(col.w * .2, 200, (Math.min(top, end - low) - 34) / 1.05))) + "px");
    const L = box(rows), up = top * .5, dn = (low + end) / 2 - 6, pw = parseFloat(front.style.getPropertyValue("--pw"));
    const spots = small ? POST.map((p, i) => [W * (.12 + i * .19), H * .33]) : [[.12, up], [.42, up * .86], [.73, up], [.25, dn], [.6, dn]].map(([x, y]) => [col.m * 1.25 + col.w * x + pw * .1, y]);
    const NEW = [["g", "Harbor Bakery", "Your sourdough is ready"], ["o", "Ines Evans", "Dinner on Friday?"], ["any", "Your calendar", "Lunch with Dana, Sat 12"], ["y", "Sam Ortiz", "Re: Site survey photos"], ["any", "Mugwillow Coffee", "New beans are in"]];
    POST.forEach((m, i) => {
      const p = document.createElement("div"), [x, y] = spots[i];
      p.className = "post"; p.setAttribute("aria-hidden", "true"); p.innerHTML = m.s + (small ? "" : `<em>${m.n}</em>`); p.style.left = x + "px"; p.style.top = y + "px"; $("stage").append(p);
      p.animate([{ transform: `translate(${-W * .3}px,${(y < H / 2 ? -1 : 1) * H * .3}px) rotate(${m.r - 40}deg) scale(.4)`, opacity: 0 }, { transform: `translate(8px,-6px) rotate(${m.r + 4}deg) scale(1.06)`, opacity: 1, offset: .75 }, { transform: `rotate(${m.r}deg)`, opacity: 1 }],
        { duration: 1500, delay: 1700 + i * 260, easing: "cubic-bezier(.2,.8,.3,1)", fill: "both" });
      after(5600 + i * 620, () => {
        const tx = L.x + L.w * .4 - x, dy = L.y + 20 - y;
        p.querySelector("em")?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "both" });
        p.animate([{ transform: `rotate(${m.r}deg)`, opacity: 1 }, { transform: `translate(${tx * .45}px,${dy * .4 - H * .1}px) rotate(${m.r + 14}deg) scale(.85)`, opacity: 1, offset: .5 }, { transform: `translate(${tx}px,${dy}px) rotate(0deg) scale(.12)`, opacity: .8 }],
          { duration: 950, easing: "ease-in", fill: "both" }).onfinish = () => { p.remove(); if (note !== 7) return; const n = NEW[i]; arrive({ k: n[0], f: n[1], a: "", w: "Now", s: n[2], x: [""] }); };
      });
    });
    after(10600, show);
  }
};
let sky = "sun";

/* ---- the chapters' turn ---- */
let turn = 0, note = -1, auto = true, was = null, bar = null;
const tabs = $("tabs"), pp = $("pp");
function marks() { [...tabs.children].forEach((b, j) => { b.setAttribute("aria-current", j === note); b.classList.toggle("full", auto && !calm ? j < note : j === note); }); }
function fill(ms) { bar = tabs.children[note].lastChild.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: ms, fill: "forwards" }); }
function stop() { auto = false; if (bar) { bar.cancel(); bar = null; } marks(); }
/* i: the chapter; hand: the visitor chose it, so the show stops there; sunHeld: they have taken the sun */
function tell(i, hand, sunHeld) {
  if (holds.has("user")) still();
  const me = ++turn;
  halt(); hush(); front.classList.remove("rest");
  if (hand) stop();
  if (bar) { bar.cancel(); bar = null; }
  const ms = hushWords(was);
  for (const e of front.querySelectorAll(".flyer, .post")) { if (calm) e.remove(); else e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "both" }).onfinish = () => e.remove(); }
  if (!sunHeld) front.classList.remove("canDrag");
  tuneOn = false; sing(""); note = i; was = N[i].k; marks();
  if (hand) $("told").textContent = `${N[i].n}. ${plain(N[i].t)} ${N[i].p}`;
  const go = () => {
    if (me !== turn) return;
    inkByHour = false; front.classList.remove("dark"); front.style.transition = ""; look(0); clear(0);
    if (was !== "hour") { cards(false); app.classList.remove("bare"); }
    if (was !== "weather" && was !== "hour") { weather(null); scene(null); }
    $("temp").classList.remove("hot"); $("real").classList.remove("on"); desk();
    if (i) needHours();
    if (sunHeld) { stand("right"); say(N[1], "left"); front.classList.add("canDrag"); inkByHour = true; inkOf(now24); return; }
    ACT[was]();
    N[i].ink?.forEach((c, j) => paint(V[j + 2], c));
    if (calm) return;
    if (!auto) { after(45000, settle); return; }
    fill(N[i].ms);
    after(2500, () => { if (N[i + 1]) fetchFor(N[i + 1].k); });
    // Whoever has gone by keyboard to a thing that goes with its chapter keeps it: the show waits, and after a while it rests there.
    let waited = 0;
    const next = () => {
      if (!auto || me !== turn) return;
      if (document.activeElement?.closest(".sgs, #f-dayc, #f-sun")) { if (++waited > 45) { stop(); settle(); } else after(1000, next); return; }
      if (i + 1 < N.length) tell(i + 1); else finale();
    };
    after(N[i].ms, next);
  };
  if (ms) after(ms * .8, go); else go();
}
function finale() {
  stop(); $("real").classList.remove("on"); stand("hero"); hushWords("all");
  after(620, () => say({ ...N[0], kick: "That is" }, "mid")); colors(1600, 2400, 10); after(26500, () => { look(0); settle(); });
}
/* Rest: rain and staff fade out, the letters stand; only the slow drift goes on. */
function settle() { if (audio) { after(15000, settle); return; } weather(null); tuneOn = false; sing(""); front.classList.add("rest"); }
/* Paused, and going on by hand: from here all is shown still. */
function still() {
  for (const a of held) { try { a.finish(); } catch { a.cancel(); } }
  held = []; calm = true; front.classList.add("calm"); halt(); hold("user", false);
  bits = []; drops = []; flakes = []; notes = []; beads = null; flash = tune = amt = wetness = 0; wipeCanvases();
}
function knob() { const s = calm || holds.has("user"); pp.classList.toggle("stopped", s); pp.setAttribute("aria-label", s ? "Play the moving pictures" : "Pause the moving pictures"); pp.title = s ? "Play" : "Pause"; }
pp.onclick = () => {
  if (calm) { calm = false; front.classList.remove("calm"); root.classList.add("front-moves"); auto = true; tell(Math.max(0, note)); }
  else hold("user", !holds.has("user"));
  knob();
};
N.forEach((o, i) => {
  const b = document.createElement("button");
  b.type = "button"; b.textContent = o.n; b.setAttribute("aria-label", o.n); b.append(document.createElement("i"));
  b.onclick = () => { tell(i, true); knob(); };
  tabs.append(b);
});
addEventListener("keydown", (e) => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], f = document.activeElement;
  if (!d || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || holds.has("away") || (f && f !== document.body && !tabs.contains(f))) return;
  const i = (note + d + N.length) % N.length;
  tell(i, true); knob(); if (tabs.contains(f)) tabs.children[i].focus();
});
wish.addEventListener("change", () => { if (wish.matches && !calm) { hold("user", true); tell(Math.max(0, note), true); knob(); } });

/* ---- out of sight, or in a hidden tab: nothing moves, and no music plays ---- */
function quiet(why, on) {
  if (on === holds.has(why)) return;
  hold(why, on);
  if (on) { hush(why === "hidden"); tuneOn = false; sing(""); bedTo(0, why === "hidden"); }
  else if (!holds.has("away") && !holds.has("hidden") && bed && bedWant) bedTo(.4);
}
new IntersectionObserver((e) => quiet("away", e[e.length - 1].intersectionRatio < .15), { threshold: [0, .15, .3] }).observe(front);
document.addEventListener("visibilitychange", () => quiet("hidden", document.hidden));
/* the header comes with the first scroll */
const top = document.querySelector(".top");
if (top) new IntersectionObserver((e) => top.classList.toggle("here", !e[e.length - 1].isIntersecting)).observe($("mark"));

/* The two films under the front weigh more than all of it, and play once: they are asked for when one comes near them, not
   while one looks at the front (front.css keeps their place). */
const near = new IntersectionObserver((e) => { for (const x of e) if (x.isIntersecting) { x.target.classList.add("near"); near.unobserve(x.target); } }, { rootMargin: "250px" });
for (const f of document.querySelectorAll("figure.late")) near.observe(f);

/* ---- begin ---- */
/* a word at the music button, with notes that rise from it, till the music has played once. It is a part of the button: a click on it is a click on that */
const hint = document.createElement("span");
hint.id = "f-hint"; hint.setAttribute("aria-hidden", "true"); hint.innerHTML = "<em>It's better with music</em>" + "♪♫♪♬".replace(/./gu, "<b>$&</b>");
$("mu").append(hint);
new MutationObserver((e, o) => { if ($("mu").getAttribute("aria-pressed") === "true") { front.classList.add("heard"); o.disconnect(); } }).observe($("mu"), { attributeFilter: ["aria-pressed"] });
for (const e of [$("mu"), pp]) e.hidden = false;
front.classList.toggle("calm", calm); knob();
size(); desk(); temp("sun"); layout();
new ResizeObserver(() => { const r = front.getBoundingClientRect(); if (r.width === W && r.height === H) return; size(); layout(); }).observe(front);
dress(HOURS.find((e) => e.id === "f-" + first.scene));
if (document.hidden) quiet("hidden", true);
const asked = N.findIndex((o) => o.k === location.hash.slice(1));      // #weather opens that chapter
(document.fonts ? Promise.race([document.fonts.load('640 italic 99px Fraunces').then(() => document.fonts.load('420 20px Fraunces')), new Promise((r) => setTimeout(r, 2500))]) : Promise.resolve())
  .then(() => after(0, () => { layout(); if (note < 0) { tell(Math.max(0, asked), asked >= 0); knob(); } }), () => tell(0));
})();
