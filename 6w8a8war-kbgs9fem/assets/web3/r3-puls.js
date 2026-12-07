
(() => {
  "use strict";
  const H = document.documentElement;
  const libs = !!(window.gsap && window.ScrollTrigger && window.Lenis);
  const bewegt = H.classList.contains("bewegt") && libs;
  if (!bewegt) H.classList.remove("bewegt");
  H.classList.add("bereit");
  const fein = matchMedia("(pointer: fine)").matches;
  const mqBreit = matchMedia("(min-width: 900px) and (orientation: landscape), (min-width: 1100px)");
  const klemm = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const glatt = (a, b, x) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const aus3 = t => 1 - Math.pow(1 - klemm(t), 3);
  const sinus = t => (1 - Math.cos(Math.PI * klemm(t))) / 2;
  const sinusAus = t => Math.sin(Math.PI / 2 * klemm(t));
  const lerp = (a, b, t) => a + (b - a) * t;
  let tempo = 0, schub = 0;
  const buehne = { ziel: 0, p: 0, v: 0 };
  const auftakt = { ziel: 0, p: 0, v: 0, top: 0, lauf: 1, sch: 3.2, raus: 900, pe: 0 };
  const AUF = { ueber: [1.25, 1.65], satz: 1.4, staffel: .85, wort: .4, anker: 2.62, ecke: [.12, .58], seite: [.4, 1.3] };
  const feder = (o, kf, dt, z = .98) => { const c = 2 * Math.sqrt(kf) * z; o.v += ((o.ziel - o.p) * kf - o.v * c) * dt; o.p += o.v * dt;
    if (Math.abs(o.ziel - o.p) < 1e-4 && Math.abs(o.v) < 1e-4) { o.p = o.ziel; o.v = 0; } };
  const atem = t => { const p = ((t % 10) + 10) % 10 / 10;
    return p < .4 ? .5 - .5 * Math.cos(Math.PI * p / .4) : .5 + .5 * Math.cos(Math.PI * (p - .4) / .6); };
  const welle = (t, per, ph = 0) => Math.sin(t * 2 * Math.PI / per + ph);
  const RAD = Math.PI / 180;
  const P = {};
  ["ecke", "seite", "front", "boden"].forEach(n => { const c = document.querySelector(".puls-" + n);
    if (c) P[n] = { c, i: c.querySelector("i"), sicht: true, t: "" }; });
  const unruhe = { ziel: 0, p: 0, v: 0 };
  const frontEin = { ziel: bewegt ? 0 : 1, p: bewegt ? 0 : 1, v: 0 };
  const bodenEin = { ziel: bewegt ? 0 : 1, p: bewegt ? 0 : 1, v: 0 };
  let eckeStart = bewegt ? Infinity : -1e9;
  const M = { ok: false, ecke: { cw: 1, ch: 1, grenze: 1 }, seite: { cw: 1, ch: 1, rx: 0 }, front: { ch: 1, fb: 40, k: .35 },
    boden: { cw: 1, L: 200, D: 40, rmax: 0 } };
  const E = { atemMax: 1, unruheMax: 1.06 };
  const pulsMessen = () => {
    const fig = document.querySelector(".hero-person");
    if (P.ecke && fig) { const c = P.ecke.c, cw = c.clientWidth, ch = c.clientHeight, rx = P.ecke.i.offsetWidth / 2, ry = P.ecke.i.offsetHeight / 2;
      const fl = fig.offsetLeft, ft = fig.offsetTop, fw = fig.offsetWidth, fh = fig.offsetHeight, drift = .03 * cw;
      let dmin = Infinity;
      [.02, .1, .18, .24, .33, .41].forEach(fy => [.22, .3, .4, .52, .64, .72, .8].forEach(fx => {
        const dx = Math.max(0, fl + fw * fx - drift), dy = Math.max(0, ch - (ft + fh * fy));
        dmin = Math.min(dmin, Math.hypot(dx / rx, dy / ry)); }));
      M.ecke = { cw, ch, grenze: rx && ry ? Math.min(1, dmin / (E.atemMax * E.unruheMax * 1.12)) : 1 }; }
    if (P.seite) { const c = P.seite.c; M.seite = { cw: c.clientWidth, ch: c.clientHeight, rx: P.seite.i.offsetWidth / 2 }; }
    const raster = document.querySelector(".ansatz-raster");
    if (P.front && raster) { const c = P.front.c, ch = c.clientHeight, links = raster.getBoundingClientRect().left - c.getBoundingClientRect().left;
      const k = .35, fb = Math.max(18, (links - 14) / (1.1 + k));
      M.front = { ch, fb, k }; P.front.i.style.setProperty("--fb", Math.round(fb) + "px"); }
    const kr = document.querySelector(".kontakt-raster");
    if (P.boden && kr) { const c = P.boden.c, cr = c.getBoundingClientRect(), ch = c.clientHeight, cw = c.clientWidth;
      const fB = kr.getBoundingClientRect().bottom - cr.top, rmax = 1.6 * RAD, kipp = Math.sin(rmax) * cw * .5;
      const L = Math.max(120, (ch - fB - 32 - 2 * kipp) / 1.44), D = .18 * L + kipp + 4, bt = ch - D - L;
      M.boden = { cw, L, D, rmax };
      P.boden.i.style.setProperty("--bt", Math.round(bt) + "px"); P.boden.i.style.setProperty("--bh", Math.round(L) + "px"); }
    M.ok = true; Object.values(P).forEach(p => { p.t = ""; });
  };
  const setzeT = (p, w) => { if (p.t !== w) { p.i.style.transform = w; p.t = w; } };
  const pulsZeichnen = (t, s, ruhig) => {
    if (!M.ok) return;
    const u = ruhig ? 0 : klemm(unruhe.p, -1.3, 1.3), ua = Math.abs(u);
    if (P.ecke && P.ecke.sicht) {
      const a = ruhig ? .7 : atem(t), an = ruhig ? 1 : aus3((performance.now() - eckeStart) / 2600), m = M.ecke;
      const zurueck = ruhig ? 1 : 1 - sinus((s - AUF.ecke[0]) / (AUF.ecke[1] - AUF.ecke[0]));
      const sc = (.8 + .2 * a) * (1 + .05 * Math.min(1, ua)) * m.grenze * an * zurueck;
      const dx = ruhig ? 0 : .03 * m.cw * welle(t, 13), r = ruhig ? 0 : 4 * welle(t, 17, 1);
      setzeT(P.ecke, sc < .001 ? "scale(0)" : `translate3d(${dx.toFixed(2)}px,0,0) rotate(${r.toFixed(3)}deg) scale(${sc.toFixed(4)})`);
    }
    if (P.seite && P.seite.sicht) {
      const a = ruhig ? .7 : atem(t + 3), m = M.seite, ein = ruhig ? 1 : sinus((s - AUF.seite[0]) / (AUF.seite[1] - AUF.seite[0]));
      const hub = mqBreit.matches ? .09 : .05;
      const tx = (1 - ein) * m.rx * 1.04, ty = ruhig ? 0 : m.ch * (hub * welle(t, 11, 1) - .05 * u), r = ruhig ? 0 : 3.5 * welle(t, 15, 2) + 2.5 * u;
      const sc = (.84 + .16 * a) * (.9 + .1 * ein) * (1 + .04 * Math.min(1, ua));
      setzeT(P.seite, ein <= 0 ? "translate3d(200%,0,0)" : `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) rotate(${r.toFixed(3)}deg) scale(${sc.toFixed(4)})`);
    }
    if (P.front && P.front.sicht) {
      const a = ruhig ? .7 : atem(t + 6), m = M.front, ein = klemm(frontEin.p, 0, 1.1);
      const stufe = ruhig ? 1 : lerp(.76, 1, klemm(buehne.p));
      const sx = (.7 + .3 * a) * stufe * (1 + .1 * Math.min(1, ua)) * ein;
      const rmax = Math.atan(m.k * m.fb / (.5 * m.ch)) / RAD, r = ruhig ? 0 : rmax * klemm(.7 * welle(t, 9) + .3 * u, -1, 1) * Math.min(1, ein);
      setzeT(P.front, sx < .001 ? "scaleX(0)" : `rotate(${r.toFixed(3)}deg) scaleX(${sx.toFixed(4)})`);
    }
    if (P.boden && P.boden.sicht) {
      const a = ruhig ? .5 : atem(t + 1), m = M.boden, ein = klemm(bodenEin.p, 0, 1.05);
      const ty = -(a - .5) * .36 * m.L - .08 * m.L * Math.min(1, ua) + (1 - Math.min(1, ein)) * m.D * .9;
      const r = ruhig ? 0 : (m.rmax / RAD) * klemm(.75 * welle(t, 12, 2) + .25 * u, -1, 1), sy = .5 + .5 * Math.min(1, ein);
      setzeT(P.boden, `translate3d(0,${ty.toFixed(2)}px,0) rotate(${r.toFixed(3)}deg) scaleY(${sy.toFixed(4)})`);
    }
  };
  const pulsSicht = new IntersectionObserver(es => es.forEach(e => { const p = Object.values(P).find(q => q.c === e.target); if (p) p.sicht = e.isIntersecting; }),
    { rootMargin: "120px 0px" });
  if (bewegt) Object.values(P).forEach(p => { p.sicht = false; pulsSicht.observe(p.c); });
  const pulsRo = new ResizeObserver(() => { pulsMessen(); if (!bewegt) pulsZeichnen(0, 9, true); });
  Object.values(P).forEach(p => pulsRo.observe(p.c));
  [".hero-person", ".ansatz-raster", ".kontakt-raster"].forEach(q => { const el = document.querySelector(q); if (el) pulsRo.observe(el); });
  addEventListener("load", pulsMessen); document.fonts && document.fonts.ready.then(pulsMessen);
  pulsMessen();
  let nachSchleife = null, letzt = performance.now(), t0 = performance.now();
  const schleife = () => {
    const jetzt = performance.now(), dt = Math.min(.05, (jetzt - letzt) / 1000); letzt = jetzt;
    const sZiel = klemm(Math.abs(tempo) / 42); schub += (sZiel - schub) * (1 - Math.exp(-dt * (sZiel > schub ? 6 : 1.6)));
    unruhe.ziel = klemm(tempo / 36, -1.2, 1.2);
    tempo *= Math.exp(-dt * 4);
    feder(buehne, 90, dt); feder(auftakt, 60, dt, 1); feder(unruhe, 55, dt, .62);
    feder(frontEin, 70, dt, .9); feder(bodenEin, 60, dt, .9);
    if (nachSchleife) nachSchleife(dt);
    pulsZeichnen((jetzt - t0) / 1000, auftakt.p * auftakt.sch, false);
  };
  const woerter = el => {
    const teile = [];
    [...el.childNodes].forEach(n => {
      if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach(s => { if (s) teile.push(/^\s+$/.test(s) ? " " : s); });
      else teile.push(n);
    });
    el.textContent = "";
    const ws = []; let vorher = null;
    teile.forEach(tl => {
      if (tl === " ") { el.append(" "); vorher = null; return; }
      if (vorher && typeof tl === "string" && /^[.,;:!?»]+$/.test(tl)) { vorher.append(tl); return; }
      const wm = document.createElement("span"), wa = document.createElement("span"), we = document.createElement("span");
      wm.className = "wm"; wa.className = "wa"; we.className = "we";
      we.append(tl); wa.append(we); wm.append(wa); el.append(wm); ws.push(wm); vorher = we;
    });
    return ws;
  };
  const zuege = [];
  const zugMalen = (S, zwingen) => {
    const c = S.c, d = Math.min(devicePixelRatio || 1, 2), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d);
    if (!w || !h) return;
    const neu = c.width !== w || c.height !== h; if (neu) { c.width = w; c.height = h; }
    if (!neu && !zwingen && Math.abs(S.p - S.gemalt) < 1e-4) return;
    S.gemalt = S.p; S.g.clearRect(0, 0, w, h); if (S.p <= 0) return;
    Handschrift.zeichne(S.g, S.v, { b: w, h, farbe: getComputedStyle(c).color, bis: S.p >= 1 ? Infinity : S.p * S.v.dauer });
  };
  function zuegeNeu() { zuege.forEach(S => zugMalen(S, true)); }
  const zuegeStart = schreiben => {
    if (!window.Handschrift) return;
    const leinwaende = [...document.querySelectorAll("canvas[data-strich]")];
    fetch("assets/gl/unterschriften.json").then(r => r.ok ? r.json() : null).then(j => {
      const fav = j && (j.liste || []).find(u => u.favorit && u.art === "voll"); if (!fav) return;
      leinwaende.forEach(c => {
        const fett = +(c.dataset.fett || 1), v = Handschrift.vorbereiten(fav, { staerke: ((fav.stil && fav.stil.staerke) || 3) * fett });
        c.style.aspectRatio = (v.box[2] / v.box[3]).toFixed(4);
        const S = { c, g: c.getContext("2d"), v, p: schreiben ? 0 : 1, gemalt: -1 }; zuege.push(S);
        new ResizeObserver(() => zugMalen(S, true)).observe(c);
        if (schreiben) schreiben(S); else zugMalen(S, true);
      });
    }).catch(() => {});
  };
  const karten = () => {
    const ks = [...document.querySelectorAll(".karte")];
    ks.forEach(k => ["pointerenter", "pointerleave"].forEach(ev => k.addEventListener(ev, e => {
      if (e.pointerType === "touch") return;
      const r = k.getBoundingClientRect(); let x = e.clientX - r.left, y = e.clientY - r.top;
      const d = [x, r.width - x, y, r.height - y], m = Math.min(...d);
      if (m === d[0]) x = 0; else if (m === d[1]) x = r.width; else if (m === d[2]) y = 0; else y = r.height;
      k.style.setProperty("--tv", ev === "pointerleave" ? "0s" : m === d[2] ? ".55s" : m === d[3] ? ".06s" : ".16s");
      k.classList.add("springt");
      k.style.setProperty("--mx", `${x.toFixed(0)}px`); k.style.setProperty("--my", `${y.toFixed(0)}px`);
      void getComputedStyle(k, "::before").clipPath;
      k.classList.remove("springt");
      k.classList.toggle("voll", ev === "pointerenter"); })));
    if (matchMedia("(hover: none)").matches) { const io2 = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("voll", e.isIntersecting)),
      { rootMargin: "-38% 0px -38% 0px" }); ks.forEach(k => io2.observe(k)); }
  };
  let nachWelt = () => {};
  const weltSetzen = (n, still) => {
    n = n === "2" ? "2" : "1";
    if (!still) { H.classList.add("welt-wechsel"); setTimeout(() => H.classList.remove("welt-wechsel"), 800); }
    H.setAttribute("data-welt", n);
    document.querySelectorAll(".welten button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.welt === n)));
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = n === "2" ? "#EBE2D2" : "#FFFFFF";
    zuegeNeu();
    try { const u = new URL(location.href); if (n === "2") u.searchParams.set("welt", "2"); else u.searchParams.delete("welt"); history.replaceState(null, "", u); } catch (e) {}
    if (document.fonts) document.fonts.ready.then(() => { pulsMessen(); nachWelt(); }); else { pulsMessen(); nachWelt(); }
  };
  weltSetzen(H.getAttribute("data-welt"), true);
  document.querySelectorAll(".welten button").forEach(b => b.addEventListener("click", () => weltSetzen(b.dataset.welt)));
  const navR = document.getElementById("nav"), menueKnopf = navR.querySelector(".menue-knopf");
  let menueLenis = null;
  const menue = auf => { navR.classList.toggle("offen", auf); menueKnopf.setAttribute("aria-expanded", String(auf));
    menueKnopf.querySelector(".menue-wort").textContent = auf ? "Schliessen" : "Menü";
    document.body.style.overflow = auf ? "hidden" : ""; if (menueLenis) auf ? menueLenis.stop() : menueLenis.start(); };
  menueKnopf.addEventListener("click", () => menue(!navR.classList.contains("offen")));
  navR.querySelectorAll("nav a").forEach(a => a.addEventListener("click", () => menue(false)));
  addEventListener("keydown", e => { if (e.key === "Escape" && navR.classList.contains("offen")) { menue(false); menueKnopf.focus(); } });
  mqBreit.addEventListener("change", () => { menue(false); pulsMessen(); });
  if (!bewegt) {
    const still = () => { pulsMessen(); pulsZeichnen(0, 9, true); };
    still(); document.fonts && document.fonts.ready.then(still); addEventListener("load", still);
    nachWelt = still;
    karten(); zuegeStart(null);
    const belegt = () => navR.classList.toggle("belegt", scrollY > 30);
    addEventListener("scroll", belegt, { passive: true }); belegt();
    formular(); return;
  }
  gsap.registerPlugin(ScrollTrigger);
  const heroW = woerter(document.querySelector(".hero-titel"));
  const haltungW = woerter(document.querySelector(".haltung"));
  H.classList.add("geteilt");
  const lenis = new Lenis({ lerp: .09, smoothWheel: true, syncTouch: false });
  menueLenis = lenis;
  let navWeg = false;
  lenis.on("scroll", e => {
    ScrollTrigger.update(); tempo = e.velocity || 0;
    const y = e.scroll; navR.classList.toggle("belegt", y > 30);
    if (navR.classList.contains("offen")) return;
    if (y > 180 && e.direction === 1 && !navWeg) { navWeg = true; gsap.to(navR, { yPercent: -112, duration: .7, ease: "power3.out" }); }
    else if ((e.direction === -1 || y < 180) && navWeg) { navWeg = false; gsap.to(navR, { yPercent: 0, duration: .55, ease: "power3.out" }); }
  });
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  gsap.ticker.add(schleife);
  const auftaktEl = document.getElementById("auftakt");
  const heroAuf = [...document.querySelectorAll(".hero-auf")], warumUeber = document.querySelector(".warum-ueber");
  const heroSek = document.querySelector(".hero");
  const person = document.querySelector(".hero-person");
  const messen = () => {
    auftakt.raus = innerWidth - person.offsetLeft + 24;
    auftakt.top = auftaktEl.getBoundingClientRect().top + scrollY;
    auftakt.lauf = Math.max(1, auftaktEl.offsetHeight - innerHeight); auftakt.sch = auftakt.lauf / innerHeight;
    pulsMessen();
  };
  messen(); addEventListener("resize", messen); ScrollTrigger.addEventListener("refresh", messen);
  nachWelt = () => { ScrollTrigger.refresh(); messen(); };
  let geladen = false, letzteAuf = "";
  const setze = (el, wert) => { if (el._t !== wert) { el.style.transform = wert; el._t = wert; } };
  nachSchleife = () => {
    auftakt.ziel = klemm((lenis.scroll - auftakt.top) / auftakt.lauf);
    const s = auftakt.p * auftakt.sch;
    auftakt.pe = sinus((s - .02) / .44);
    if (geladen) {
      heroW.forEach((wm, i) => { const t = aus3((s - .0575 - i * .0276) / .3), wa = wm.firstChild, o = (1 - glatt(.2, .62, t)).toFixed(3);
        setze(wa, `translate3d(0,${(-140 * t).toFixed(2)}%,0)`); if (wa._o !== o) { wa.style.opacity = o; wa._o = o; } });
      const a = glatt(.046, .368, s), auf = `${(1 - a).toFixed(3)}|${(-a * 40).toFixed(1)}`;
      if (auf !== letzteAuf) { letzteAuf = auf; heroAuf.forEach(el => { el.style.opacity = (1 - a).toFixed(3); el.style.transform = `translate3d(0,${(-a * 40).toFixed(1)}px,0)`; }); }
      setze(person, `translate3d(${(auftakt.pe * auftakt.raus).toFixed(1)}px,0,0)`);
      heroSek.style.visibility = s > .69 ? "hidden" : "";
    }
    warumUeber.style.opacity = glatt(AUF.ueber[0], AUF.ueber[1], s).toFixed(3);
    const n = haltungW.length;
    haltungW.forEach((wm, i) => { const t = sinusAus((s - AUF.satz - i / n * AUF.staffel) / AUF.wort); setze(wm.firstChild, `translate3d(0,${(140 * (1 - t)).toFixed(2)}%,0)`); });
  };
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute("href"); e.preventDefault(); if (id === "#") return;
    const ziel = id === "#oben" ? 0 : document.querySelector(id); if (ziel === null) return;
    const imAuftakt = id === "#warum";
    const y = ziel === 0 ? 0 : imAuftakt ? auftakt.top + auftakt.lauf * AUF.anker / auftakt.sch : ziel.getBoundingClientRect().top + scrollY, weit = Math.abs(y - scrollY);
    const versatz = ziel !== 0 && !imAuftakt && !ziel.matches("section") ? -110 : 0;
    lenis.scrollTo(ziel === 0 || imAuftakt ? y : ziel, { offset: versatz, duration: Math.min(2.6, 1.1 + weit / 5200), easing: t => -(Math.cos(Math.PI * t) - 1) / 2,
      onComplete: () => { if (ziel === 0) return; const f = id === "#kontakt" ? document.getElementById("f-name") : ziel;
        if (!f.hasAttribute("tabindex") && !f.matches("input")) f.setAttribute("tabindex", "-1"); f.focus({ preventScroll: true }); } });
  });
  gsap.fromTo(mqBreit.matches && innerWidth >= 1100 ? ".nav .wortmarke, .nav li" : ".nav .wortmarke, .menue-knopf", { y: -18, opacity: 0 },
    { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: .07, delay: .15, clearProps: "transform" });
  const tl = gsap.timeline({ delay: .2, onStart: () => { eckeStart = performance.now() + 250; },
    onComplete: () => { heroAuf.forEach(el => { el.style.opacity = ""; el.style.transform = ""; }); geladen = true; } });
  tl.fromTo(".hero-person img", { opacity: 0, yPercent: 8 }, { opacity: 1, yPercent: 0, duration: 1.8, ease: "expo.out" }, 0)
    .to(".hero-titel .we", { y: 0, yPercent: 0, duration: 1.4, ease: "expo.out", stagger: .07 }, .25)
    .fromTo(".hero-inhalt .hero-auf", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: "expo.out", stagger: .1 }, .85);
  gsap.set(".hero-titel .we", { y: 0, yPercent: 140 });
  if (scrollY > 40) { tl.progress(1); eckeStart = -1e9; }
  ScrollTrigger.create({ trigger: ".ansatz", start: "top bottom", end: "top 15%",
    onUpdate: s => { frontEin.ziel = s.progress; }, onRefresh: s => { frontEin.ziel = s.progress; } });
  ScrollTrigger.create({ trigger: ".kontakt", start: "top bottom", end: "top 25%",
    onUpdate: s => { bodenEin.ziel = s.progress; }, onRefresh: s => { bodenEin.ziel = s.progress; } });
  document.querySelectorAll("[data-zeilen]").forEach(el => ScrollTrigger.create({ trigger: el, start: "top 88%", once: true,
    onEnter: () => gsap.to(el.querySelectorAll(".zl > span"), { y: 0, duration: 1.3, ease: "expo.out", stagger: .11 }) }));
  ScrollTrigger.batch("[data-auf]", { start: "top 90%", once: true,
    onEnter: els => { els.forEach(e => e.classList.add("da")); gsap.fromTo(els, { opacity: 0, y: 30, filter: "blur(6px)" },
      { opacity: 1, y: 0, filter: "none", duration: 1.2, ease: "expo.out", stagger: .09, clearProps: "filter" }); } });
  const ansatz = document.querySelector(".ansatz"), pfs = [...ansatz.querySelectorAll(".pf")];
  let aktiv = 0, gezeigt = false;
  gsap.set(pfs[0].querySelectorAll(".zl > span"), { yPercent: 108 }); gsap.set(pfs[0].querySelectorAll(".pf-nr, .pf-text"), { opacity: 0, y: 24 });
  pfs[0].classList.add("an");
  const pfein = (pf, dir, verz) => {
    gsap.fromTo(pf.querySelectorAll(".zl > span"), { yPercent: 108 * dir }, { yPercent: 0, duration: 1.15, ease: "expo.out", stagger: .09, delay: verz, overwrite: true });
    gsap.fromTo(pf.querySelectorAll(".pf-nr, .pf-text"), { opacity: 0, y: 26 * dir }, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: .08, delay: verz + .12, overwrite: true });
  };
  const pfaus = (pf, dir, i) => {
    gsap.to(pf.querySelectorAll(".zl > span"), { yPercent: -108 * dir, duration: .55, ease: "power3.in", stagger: .04, overwrite: true });
    gsap.to(pf.querySelectorAll(".pf-nr, .pf-text"), { opacity: 0, y: -18 * dir, duration: .45, ease: "power2.in", overwrite: true,
      onComplete: () => { if (aktiv !== i) pf.classList.remove("an"); } });
  };
  ScrollTrigger.create({ trigger: ansatz, start: "top 55%", once: true, onEnter: () => { gezeigt = true; if (aktiv === 0) pfein(pfs[0], 1, .1); } });
  ScrollTrigger.create({ trigger: ansatz, start: "top top", end: "bottom bottom",
    onUpdate: self => {
      buehne.ziel = self.progress;
      const neu = Math.min(2, Math.floor(self.progress * 3 + .0001));
      if (neu !== aktiv) { const dir = neu > aktiv ? 1 : -1, alt = aktiv; aktiv = neu; pfs[neu].classList.add("an");
        pfaus(pfs[alt], dir, alt); pfein(pfs[neu], dir, gezeigt ? .32 : 0); gezeigt = true; }
    } });
  karten();
  const kartenEls = gsap.utils.toArray(".karte");
  gsap.set(kartenEls, { y: 70, opacity: 0 });
  ScrollTrigger.create({ trigger: ".karten", start: "top 86%", once: true,
    onEnter: () => gsap.to(kartenEls, { y: 0, opacity: 1, duration: 1.3, ease: "expo.out", stagger: .12, clearProps: "transform,opacity" }) });
  kartenEls.forEach(k => gsap.fromTo(k.querySelector("img"), { yPercent: -4, scale: 1.1 }, { yPercent: 4, scale: 1.1, ease: "none",
    scrollTrigger: { trigger: k, start: "top bottom", end: "bottom top", scrub: .8 } }));
  document.querySelectorAll(".zeit-person img").forEach(img => {
    gsap.fromTo(img, { yPercent: 16 }, { yPercent: 0, ease: "none",
      scrollTrigger: { trigger: img.closest(".zeit"), start: "top 96%", end: "top 20%", scrub: .9 } });
  });
  zuegeStart(S => ScrollTrigger.create({ trigger: S.c, start: "top 90%", once: true,
    onEnter: () => gsap.to(S, { p: 1, duration: S.v.dauer / 1000, delay: .3, ease: "none", onUpdate: () => zugMalen(S) }) }));
  const zeitEl = document.querySelector(".zeit"), zeitRaster = zeitEl.querySelector(".zeit-raster"), strahl = zeitEl.querySelector(".strahl");
  const zeitPerson = zeitEl.querySelector(".zeit-person"), zeitLinie = zeitEl.querySelector(".zeit-linie");
  const stationen = [...strahl.querySelectorAll(".station")].map(st => ({ st, jahr: st.querySelector(".st-jahr"), geist: st.querySelector(".st-geist"),
    fuell: st.querySelector(".st-fuell"), fuellIn: st.querySelector(".st-fuell > span"), rolle: st.querySelector(".st-rolle"),
    text: [...st.querySelectorAll(".st-rolle, .st-satz, .st-text")], mitte: 0, halb: 0, ziel: 0, f: -1, e: -1 }));
  const lauf = { ziel: 0, p: 0, v: 0, x0: 0, halte: [], start: 0, rand: 20, neig: 0, W: 1, sicht: false };
  const laufMessen = () => {
    const W = H.clientWidth, raster = zeitRaster.getBoundingClientRect().left, links = raster + strahl.offsetLeft;
    lauf.W = W; lauf.rand = raster; lauf.start = (mqBreit.matches ? .58 : .8) * W;
    stationen.forEach(o => { o.halb = o.geist.offsetWidth / 2; o.mitte = links + o.st.offsetLeft + o.halb; o.f = o.e = -1;
      o.ziel = Math.max(.36 * W, raster + o.halb); });
    lauf.x0 = .6 * W - stationen[0].mitte;
    lauf.halte = [lauf.x0, ...stationen.map(o => o.ziel - o.mitte)];
    const o = stationen[0], basis = zeitRaster.offsetTop + strahl.offsetTop + o.st.offsetTop;
    const oben = basis + o.jahr.offsetTop + o.jahr.offsetHeight, unten = basis + o.rolle.offsetTop;
    zeitLinie.style.top = `${((oben + unten) / 2 - 1).toFixed(1)}px`;
    laufZeichnen();
  };
  const TEXT_AB = [[.3, .6, 18], [.45, .8, 20], [.55, .92, 22]];
  const bandX = q0 => { const N = lauf.halte.length - 1, t = q0 * N, i = Math.min(N - 1, Math.floor(t)), f = glatt(0, .65, t - i);
    return lerp(lauf.halte[i], lauf.halte[i + 1], f); };
  function laufZeichnen() {
    if (lauf.halte.length < 2) return;
    const q0 = klemm((lauf.p - .03) / .94), x = bandX(q0);
    setze(strahl, `translate3d(${x.toFixed(1)}px,0,0) skewX(${lauf.neig.toFixed(2)}deg)`);
    setze(zeitPerson, `translate3d(${((.5 - q0) * 4).toFixed(2)}vw,0,0)`);
    stationen.forEach(o => {
      const c = o.mitte + x, q = klemm((lauf.start - c) / Math.max(1, lauf.start - o.ziel)), f = +glatt(.05, .6, q).toFixed(4);
      const links = c - o.halb, raus = glatt(lauf.rand - 260, lauf.rand - 30, links), e = +(q * raus).toFixed(3);
      if (f !== o.f) { o.f = f; o.fuell.style.transform = `translate3d(${((f - 1) * 101).toFixed(2)}%,0,0)`;
        o.fuellIn.style.transform = `translate3d(${((1 - f) * 101).toFixed(2)}%,0,0)`; }
      if (e !== o.e) { o.e = e; o.text.forEach((t, k) => { const [a, b, y] = TEXT_AB[Math.min(k, 2)], ek = glatt(a, b, e);
        t.style.opacity = ek.toFixed(3); t.style.transform = `translate3d(0,${((1 - ek) * y).toFixed(1)}px,0)`; }); }
    });
  }
  ScrollTrigger.create({ trigger: zeitEl, start: "top top", end: "bottom bottom",
    onUpdate: s => { lauf.ziel = s.progress; }, onRefresh: s => { lauf.ziel = s.progress; } });
  ScrollTrigger.create({ trigger: zeitEl, start: "top bottom", end: "bottom top", onToggle: s => { lauf.sicht = s.isActive; } });
  ScrollTrigger.create({ trigger: zeitEl, start: "top 55%", once: true, onEnter: () => zeitLinie.classList.add("an") });
  gsap.ticker.add((t, dms) => {
    const dt = Math.min(.05, dms / 1000); feder(lauf, 90, dt);
    const nz = -klemm(tempo / 40, -1, 1) * 7; lauf.neig += (nz - lauf.neig) * (1 - Math.exp(-dt * 6));
    if (Math.abs(lauf.neig) < .005) lauf.neig = 0;
    if (lauf.sicht) laufZeichnen();
  });
  laufMessen(); addEventListener("resize", laufMessen); ScrollTrigger.addEventListener("refresh", laufMessen);
  mqBreit.addEventListener("change", laufMessen);
  const rollend = [];
  document.querySelectorAll(".bel").forEach((li, n) => {
    const z = li.querySelector(".bel-rollt"), wert = z.textContent.trim(), ziffern = [...wert];
    const vor = document.createElement("span"); vor.className = "nur-vorleser"; vor.textContent = wert;
    const sicht = document.createElement("span"); sicht.setAttribute("aria-hidden", "true");
    const spalten = ziffern.map((d, i) => { const runden = 1 + i + (ziffern.length === 1 ? 1 : 0), K2 = runden * 10 + +d;
      const st = document.createElement("span"), band = document.createElement("span"); st.className = "bel-stelle"; band.className = "bel-band";
      for (let k = 0; k <= K2; k++) { const b = document.createElement("b"); b.textContent = k % 10; band.append(b); }
      st.append(band); sicht.append(st); return { band, K: K2, dauer: 1.45 + i * .32, verz: i * .05 }; });
    z.textContent = ""; z.append(vor, sicht);
    const trenn = li.querySelector(".trenn"), teile = li.querySelectorAll(".bel-teil"), satz = li.querySelector(".bel-satz");
    const R = { spalten, start: 0, fertig: false };
    ScrollTrigger.create({ trigger: li, start: "top 84%", once: true, onEnter: () => {
      const v = (n % 2) * .14;
      if (trenn) { trenn.style.transitionDelay = v + "s"; trenn.classList.add("an"); }
      gsap.fromTo(teile, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", delay: v + .3 });
      gsap.fromTo(satz, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1.2, ease: "expo.out", delay: v + .95 });
      R.start = performance.now() + (v + .3) * 1000; rollend.push(R); } });
  });
  gsap.ticker.add(() => {
    if (!rollend.length) return; const jetzt = performance.now();
    for (const R of rollend) { if (R.fertig) continue; let alle = true;
      for (const c of R.spalten) { const u = klemm(((jetzt - R.start) / 1000 - c.verz) / c.dauer), k = c.K * (1 - Math.pow(1 - u, 4));
        if (u < 1) alle = false; const w = `translate3d(0,${(-k * 1.1).toFixed(4)}em,0)`; if (c.band._t !== w) { c.band.style.transform = w; c.band._t = w; } }
      if (alle) R.fertig = true; }
  });
  const logos = [...document.querySelectorAll(".logo")];
  gsap.set(logos.map(li => li.querySelector(".logo-bild")), { y: 0, yPercent: 104 });
  ScrollTrigger.create({ trigger: ".logos", start: "top 82%", once: true, onEnter: () => logos.forEach((li, i) => {
    const t = li.querySelector(".trenn"); if (t) { t.style.transitionDelay = Math.max(0, i * .34 - .14) + "s"; t.classList.add("an"); }
    gsap.to(li.querySelector(".logo-bild"), { yPercent: 0, duration: 1.6, ease: "expo.out", delay: .12 + i * .34 });
  }) });
  const band = document.querySelector(".band"), spur = band.querySelector(".band-spur");
  const orig = [...spur.children];
  for (let n = 0; n < 3; n++) orig.forEach(f => { const k = f.cloneNode(true); k.setAttribute("aria-hidden", "true"); k.setAttribute("inert", ""); spur.append(k); });
  const periode = () => spur.children[orig.length].offsetLeft - orig[0].offsetLeft;
  let halbe = periode(), versatz = 0, bandTempo = 0, bandHalt = false;
  new ResizeObserver(() => { halbe = periode(); }).observe(spur);
  band.addEventListener("pointerenter", () => { bandHalt = true; }); band.addEventListener("pointerleave", () => { bandHalt = false; });
  band.addEventListener("focusin", () => { bandHalt = true; }); band.addEventListener("focusout", () => { bandHalt = false; });
  gsap.ticker.add((t, dms) => { const dt = Math.min(.05, dms / 1000), ziel = bandHalt ? 0 : 34 + schub * 160;
    bandTempo += (ziel - bandTempo) * (1 - Math.exp(-dt * (bandHalt ? 5 : 2.5))); versatz -= bandTempo * dt;
    if (versatz <= -halbe) versatz += halbe; spur.style.transform = `translate3d(${versatz.toFixed(2)}px,0,0)`; });
  if (fein) document.querySelectorAll(".magnet").forEach(el => {
    const qx = gsap.quickTo(el, "x", { duration: .6, ease: "power3.out" }), qy = gsap.quickTo(el, "y", { duration: .6, ease: "power3.out" });
    el.addEventListener("pointermove", e => { const r = el.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * .3); qy((e.clientY - r.top - r.height / 2) * .35); });
    el.addEventListener("pointerleave", () => { gsap.to(el, { x: 0, y: 0, duration: 1.1, ease: "elastic.out(1, .4)", overwrite: true }); });
  });
  formular();
  document.fonts && document.fonts.ready.then(() => { ScrollTrigger.refresh(); messen(); });
  addEventListener("load", () => { ScrollTrigger.refresh(); messen(); });
  function formular() {
    const f = document.getElementById("formular"); if (!f) return;
    const name = f.querySelector("#f-name"), mail = f.querySelector("#f-email"), danke = f.querySelector(".danke");
    const setze = (inp, txt) => { const feld = inp.closest(".feld"), p = feld.querySelector(".fehler");
      feld.classList.toggle("falsch", !!txt); inp.setAttribute("aria-invalid", txt ? "true" : "false"); p.textContent = txt || ""; };
    [name, mail].forEach(i => i.addEventListener("input", () => { if (i.closest(".feld").classList.contains("falsch")) setze(i, ""); }));
    f.addEventListener("submit", e => {
      e.preventDefault();
      const fn = name.value.trim() ? "" : "Hier fehlt noch dein Name.";
      const fm = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail.value.trim()) ? "" : "Diese Adresse sieht noch nicht vollständig aus.";
      setze(name, fn); setze(mail, fm);
      if (fn || fm) { (fn ? name : mail).focus(); return; }
      f.classList.add("gesendet"); setTimeout(() => danke.focus({ preventScroll: true }), 400);
    });
  }
})();
