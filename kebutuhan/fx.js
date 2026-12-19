"use strict";
// RAFZVELTY — boot screen (5s + sound) and liquid glass refraction
(function () {
  const BOOT_MS = 5000;
  const boot = document.getElementById("boot");
  const bar = boot && boot.querySelector(".bp i");
  const pct = boot && boot.querySelector(".pc");
  const hint = boot && boot.querySelector(".bs");

  // ---------- SOUND (synthesized, no file needed) ----------
  let ctx = null, t0 = 0, played = false;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  function tone(at, f, dur, vol, type) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + dur + 0.05);
  }
  function whoosh(at, dur, from, to, vol) {
    const n = ctx.sampleRate * dur, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(); s.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.2;
    f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    s.connect(f).connect(g).connect(ctx.destination); s.start(at);
  }
  // timeline in seconds since boot start; events earlier than "from" are skipped
  function schedule(from) {
    const base = ctx.currentTime - from;
    const at = t => base + t;
    const ev = [
      [0.0, () => { whoosh(at(0), 1.6, 300, 3200, 0.13); tone(at(0.1), 196, 2.2, 0.07, "sine"); tone(at(0.1), 293.66, 2.2, 0.05, "sine"); }],
      [1.5, () => tone(at(1.5), 659.25, 1.1, 0.12, "sine")],
      [1.9, () => tone(at(1.9), 830.61, 1.1, 0.11, "sine")],
      [2.3, () => tone(at(2.3), 987.77, 1.2, 0.11, "sine")],
      [2.7, () => tone(at(2.7), 1318.5, 1.4, 0.09, "triangle")],
      [4.3, () => { whoosh(at(4.3), 0.9, 4200, 500, 0.1); }],
      [4.7, () => { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(at(4.7 + i * 0.03), f, 1.8, 0.1, "sine")); }]
    ];
    ev.forEach(([t, fn]) => { if (t >= from - 0.02) fn(); });
  }
  function startSound() {
    if (!Ctx || played) return;
    try {
      ctx = ctx || new Ctx();
      const go = () => {
        if (played) return; played = true;
        if (hint) hint.classList.remove("on");
        schedule(Math.max(0, (performance.now() - t0) / 1000));
      };
      if (ctx.state === "running") go();
      else ctx.resume().then(() => { if (ctx.state === "running") go(); }).catch(() => {});
    } catch (e) {}
  }
  const gestures = ["pointerdown", "touchstart", "keydown", "click"];
  function onGesture() { startSound(); if (played) gestures.forEach(g => window.removeEventListener(g, onGesture, true)); }

  // ---------- BOOT TIMELINE ----------
  function finish() {
    if (!boot) return;
    boot.classList.add("out");
    document.body.classList.remove("booting");
    setTimeout(() => boot.remove(), 900);
    gestures.forEach(g => window.removeEventListener(g, onGesture, true));
  }
  if (boot) {
    document.body.classList.add("booting");
    t0 = performance.now();
    gestures.forEach(g => window.addEventListener(g, onGesture, true));
    startSound();
    setTimeout(() => { if (!played && hint) hint.classList.add("on"); }, 400);
    (function tick(now) {
      const p = Math.min(1, (performance.now() - t0) / BOOT_MS);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      if (bar) bar.style.width = (e * 100).toFixed(1) + "%";
      if (pct) pct.textContent = Math.round(e * 100) + "%";
      if (p < 1) requestAnimationFrame(tick); else finish();
    })();
  }

  // ---------- LIQUID GLASS REFRACTION (Chromium) ----------
  const ua = navigator.userAgent;
  const refract = !matchMedia("(prefers-reduced-motion: reduce)").matches && /Chrom(e|ium)|Edg\//.test(ua) && !/CriOS|FxiOS|OPiOS/.test(ua) && !/iPhone|iPad/.test(ua) && !(navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4);
  const NS = "http://www.w3.org/2000/svg";
  const defs = document.createElementNS(NS, "svg");
  defs.setAttribute("width", "0"); defs.setAttribute("height", "0"); defs.style.cssText = "position:absolute;pointer-events:none";
  document.body.appendChild(defs);
  let uid = 0;
  const SEL = ".topbar,.menu-panel,.tool-card,.music-button,.swipe-control,.toast,.banner-frame";
  const REF = ".topbar,.menu-panel,.music-button";
  const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;

  function mapUri(w, h, r, edge) {
    const ex = Math.min(48, edge / w * 100), ey = Math.min(48, edge / h * 100);
    const svg = `<svg xmlns="${NS}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>` +
      `<linearGradient id="x" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="rgb(235,0,0)"/><stop offset="${ex}%" stop-color="rgb(128,0,0)"/><stop offset="${100 - ex}%" stop-color="rgb(128,0,0)"/><stop offset="1" stop-color="rgb(20,0,0)"/></linearGradient>` +
      `<linearGradient id="y" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="rgb(0,235,0)"/><stop offset="${ey}%" stop-color="rgb(0,128,0)"/><stop offset="${100 - ey}%" stop-color="rgb(0,128,0)"/><stop offset="1" stop-color="rgb(0,20,0)"/></linearGradient></defs>` +
      `<rect width="${w}" height="${h}" fill="#000"/><rect width="${w}" height="${h}" rx="${r}" fill="url(#x)"/><rect width="${w}" height="${h}" rx="${r}" fill="url(#y)" style="mix-blend-mode:screen"/></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  function build(el) {
    const b = el.getBoundingClientRect(); if (b.width < 20 || b.height < 20) return;
    const w = Math.round(b.width), h = Math.round(b.height);
    if (el._lw === w && el._lh === h) return; el._lw = w; el._lh = h;
    const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 20;
    const id = el._lid || (el._lid = "lg" + (++uid));
    let f = defs.querySelector("#" + id);
    if (!f) { f = document.createElementNS(NS, "filter"); f.id = id; f.setAttribute("color-interpolation-filters", "sRGB"); defs.appendChild(f); }
    const edge = Math.min(w, h) * 0.4, scale = Math.min(70, 26 + Math.min(w, h) * 0.12);
    f.setAttribute("x", "0"); f.setAttribute("y", "0"); f.setAttribute("width", w); f.setAttribute("height", h); f.setAttribute("filterUnits", "userSpaceOnUse");
    f.innerHTML = `<feImage href="${mapUri(w, h, r, edge)}" x="0" y="0" width="${w}" height="${h}" result="m" preserveAspectRatio="none"/>` +
      `<feGaussianBlur in="SourceGraphic" stdDeviation="1.2" result="s"/>` +
      `<feDisplacementMap in="s" in2="m" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>`;
    const v = `url(#${id}) blur(5px) saturate(1.9) brightness(1.08)`;
    el.style.backdropFilter = v; el.style.webkitBackdropFilter = v;
  }
  if (refract) {
    const ro = new ResizeObserver(es => es.forEach(e => build(e.target)));
    const add = () => document.querySelectorAll(REF).forEach(el => { if (!el._lo) { el._lo = 1; ro.observe(el); build(el); } });
    add(); window.addEventListener("load", add);
  }
  // moving specular sheen
  let raf = 0;
  if (!matchMedia("(hover: none)").matches) document.addEventListener("pointermove", e => {
    if (raf) return; raf = requestAnimationFrame(() => raf = 0);
    const el = e.target.closest && e.target.closest(SEL); if (!el) return;
    const b = el.getBoundingClientRect();
    el.style.setProperty("--mx", ((e.clientX - b.left) / b.width * 100).toFixed(0) + "%");
    el.style.setProperty("--my", ((e.clientY - b.top) / b.height * 100).toFixed(0) + "%");
  }, { passive: true });

  // ---------- ROUNDED DOCK STATE + SCROLL REVEAL ----------
  let ticking = false;
  const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { document.body.classList.toggle("scrolled", window.scrollY > 24); ticking = false; }); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const targets = document.querySelectorAll(".hero .eyebrow,.hero h1,.hero-copy,.banner-frame,.intro-label,.intro-content,.section-head,.tool-card,.coming-row,footer");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    targets.forEach((el, i) => { el.classList.add("rv"); el.style.setProperty("--d", (el.closest(".hero") ? i * 0.08 : 0) + "s"); io.observe(el); });
  }
})();
