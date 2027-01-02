/* sol-glo.app, Home, below the front: the pictures of a stage take turns while one sees it, and the words come in with the scroll.
   Nothing moves out of sight, in a hidden tab, after a press on Pause, or for whoever wishes less motion. No storage, no request but for this site's own pictures. */
(function () {
  "use strict";
  const more = document.getElementById("more"), wish = matchMedia("(prefers-reduced-motion: reduce)");
  if (!more || !window.IntersectionObserver) return;
  const TURN = 2800, FILM = 5200, PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  let held = wish.matches;
  const stages = [];
  more.classList.add("stages");
  for (const s of more.querySelectorAll(".stage")) {
    const slides = [...s.querySelectorAll(".slide")];
    const one = { s, slides, at: 0, seen: false, timer: 0, dots: [], stop: null };
    slides.forEach((e, i) => { e.hidden = false; e.setAttribute("aria-hidden", i > 0); });
    if (slides.length > 1) {
      const bar = document.createElement("div");
      bar.className = "turns";
      slides.forEach((e, i) => {
        const b = document.createElement("button");
        b.type = "button"; b.append(document.createElement("i")); b.setAttribute("aria-label", e.querySelector("figcaption").textContent); b.setAttribute("aria-current", i === 0);
        b.onclick = () => { hold(true); one.want = i; fetchOne(one, i).decode().catch(() => {}).then(() => { if (one.want === i) show(one, i); }); };
        one.dots.push(b); bar.append(b);
      });
      const p = one.stop = document.createElement("button");
      p.type = "button"; p.onclick = () => hold(!held);
      bar.append(p); s.after(bar);
    }
    stages.push(one);
  }
  function show(o, i) {
    if (i === o.at) return;
    fetchOne(o, i);
    o.slides.forEach((e, j) => { e.classList.toggle("was", j === o.at); e.classList.toggle("on", j === i); e.setAttribute("aria-hidden", j !== i); });
    o.dots.forEach((b, j) => b.setAttribute("aria-current", j === i));
    o.at = i;
  }
  /* A picture is asked for when its turn is next, or when it is chosen: not before. */
  function fetchOne(o, i) {
    for (const e of o.slides[i].querySelectorAll("[data-src], [data-srcset]")) {
      if (e.dataset.srcset) e.srcset = e.dataset.srcset;
      if (e.dataset.src) e.src = e.dataset.src;
      e.removeAttribute("data-src"); e.removeAttribute("data-srcset"); e.loading = "eager";
    }
    return o.slides[i].querySelector("img");
  }
  function wait(o) {
    clearTimeout(o.timer); o.timer = 0;
    if (held || !o.seen || document.hidden || o.slides.length < 2) return;
    o.timer = setTimeout(() => {
      const i = (o.at + 1) % o.slides.length, img = fetchOne(o, i);
      const go = () => { if (o.timer) { show(o, i); wait(o); } };      // the next picture is whole before it comes
      (img.decode ? img.decode() : Promise.resolve()).then(go, () => { if (o.timer) wait(o); });
    }, o.slides[o.at].querySelector("picture") ? FILM : TURN);
  }
  function hold(on) {
    held = on; more.classList.toggle("held", on && !wish.matches);
    for (const o of stages) { if (o.stop) { o.stop.innerHTML = on ? PLAY : PAUSE; o.stop.setAttribute("aria-label", on ? "Play the pictures" : "Pause the pictures"); } wait(o); }
  }
  const near = new IntersectionObserver((e) => { for (const x of e) { x.target.classList.toggle("near", x.isIntersecting); if (x.intersectionRatio > .15 || x.boundingClientRect.top < 0) x.target.classList.add("in"); } }, { threshold: [0, .2] });
  for (const e of more.querySelectorAll(".band, .claim, .runs")) near.observe(e);
  const soon = new IntersectionObserver((e) => { for (const x of e) if (x.isIntersecting) { x.target.classList.add("seen"); soon.unobserve(x.target); } }, { rootMargin: "350px" });      // its pictures are asked for from here on
  for (const e of more.querySelectorAll(".band")) soon.observe(e);
  const look = new IntersectionObserver((e) => { for (const x of e) { const o = stages.find((a) => a.s === x.target); o.seen = x.intersectionRatio > .35; wait(o); } }, { threshold: [0, .36] });
  for (const o of stages) look.observe(o.s);
  document.addEventListener("visibilitychange", () => stages.forEach(wait));
  wish.addEventListener("change", () => hold(wish.matches));
  hold(held);
})();
