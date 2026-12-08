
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
  const FORM = [[2, .048, .4], [3, .022, 1.9]];
  const atemWert = t => { const p = ((t % 10) + 10) % 10 / 10; return p < .4 ? .5 - .5 * Math.cos(Math.PI * p / .4) : .5 + .5 * Math.cos(Math.PI * (p - .4) / .6); };
  const KORALLE = "#E9573F";
  let unruhe = 0;
  const PHASE = { auftakt: 0, warum: 3, kontakt: 6 };
  const rund = [...document.querySelectorAll("canvas[data-rund]")].map(c => ({ c, x: c.getContext("2d"), art: c.dataset.rund,
    phase: PHASE[c.dataset.rund] || 0, extra: 0, cw: 0, ch: 0, sicht: !bewegt, lage: null }));
  const rundVon = art => rund.find(K => K.art === art);
  const ro = new ResizeObserver(es => es.forEach(e => { const K = rund.find(k => k.c === e.target); if (K) { K.cw = e.contentRect.width; K.ch = e.contentRect.height; } }));
  const io = new IntersectionObserver(es => es.forEach(e => { const K = rund.find(k => k.c === e.target); if (K) K.sicht = e.isIntersecting; }), { rootMargin: "120px 0px" });
  rund.forEach(K => { ro.observe(K.c); io.observe(K.c); });
  function zeichne(K, t) {
    const c = K.c, x = K.x, d = Math.min(devicePixelRatio || 1, 2), E = K.lage;
    const W = Math.round(K.cw * d), Hh = Math.round(K.ch * d);
    if (!W || !Hh) return;
    if (c.width !== W || c.height !== Hh) { c.width = W; c.height = Hh; }
    x.clearRect(0, 0, W, Hh);
    if (!E || !(E.Rm > 0)) return;
    const steht = !bewegt, tt = steht ? 0 : t + K.phase, ein = steht ? .6 : atemWert(tt);
    const cx = E.cx * d, cy = E.cy * d, R = E.Rm * d * (.80 + .20 * ein);
    const drift = steht ? 0 : tt * .2 + ein * .9 + K.extra, formStaerke = 1.86 - 1.26 * ein + unruhe * .95, n = 200;
    x.beginPath();
    for (let i = 0; i <= n; i++) { const w = i / n * Math.PI * 2; let r = 1;
      for (const [k, amp, ph] of FORM) r += amp * formStaerke * Math.sin(k * w + ph + drift * (k % 2 ? 1 : -1));
      const px = cx + Math.cos(w) * R * r, py = cy + Math.sin(w) * R * r; i ? x.lineTo(px, py) : x.moveTo(px, py); }
    x.closePath(); x.fillStyle = KORALLE; x.fill();
  }
  const person = document.querySelector(".hero-person"), personImg = person.querySelector("img");
  const haltungEl = document.querySelector(".haltung"), warumEl = document.querySelector(".warum");
  const M = { bild: null, text: null };
  const textKasten = () => {
    const w = warumEl.getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(haltungEl);
    const rs = [...r.getClientRects()].filter(q => q.width > 1);
    if (!rs.length) return null;
    const hl = haltungEl.getBoundingClientRect();
    return { l: Math.min(...rs.map(q => q.left)) - w.left, r: Math.max(...rs.map(q => q.right)) - w.left, t: hl.top - w.top, b: hl.bottom - w.top };
  };
  const rundMessen = () => {
    if (personImg.offsetHeight) M.bild = { l: person.offsetLeft, t: person.offsetTop, w: personImg.offsetWidth, h: personImg.offsetHeight };
    if (warumEl.offsetHeight) M.text = textKasten();
  };
  const heroLage = (verschub, hub) => { const B = M.bild; if (!B) return null;
    return { cx: B.l + B.w * .02 + verschub, cy: B.t + B.h * .9 + hub, Rm: B.h * .4 }; };
  const warumLage = (W, Hh, T) => {
    if (mqBreit.matches) { const Rm = Math.min(Hh * .42, W * .32);
      let cx = W - Rm * .42; if (T) cx = Math.max(cx, T.r + 48 + Rm * 1.12);
      return { cx, cy: Hh * .52, Rm }; }
    const Rm = Math.min(W * .58, Hh * .28);
    let cy = Hh - Rm * .95; if (T) cy = Math.max(cy, T.b + 28 + Rm * 1.12);
    return { cx: W - Rm * .32, cy, Rm };
  };
  const kontaktLage = (W, Hh, auf) => {
    const Rm = mqBreit.matches ? Math.min(Hh * .5, W * .3) : Math.min(W * .56, 300);
    const cx = W - Rm * (mqBreit.matches ? .12 : .22), cy = Hh - Rm * (mqBreit.matches ? .1 : .2);
    return { cx, cy: cy + (1 - auf) * Rm * 1.4, Rm };
  };
  const MIN_FORM = .8 * (1 - FORM.reduce((a, f) => a + f[1], 0) * (1.86 + .95));
  const vollLage = (W, Hh) => { const cx = W * .6, cy = Hh * .5;
    return { cx, cy, Rm: Math.hypot(Math.max(cx, W - cx), Math.max(cy, Hh - cy)) / MIN_FORM * 1.04 }; };
  const randLage = (W, Hh, A) => {
    const breit = mqBreit.matches;
    let Rm = breit ? Math.min(Hh * .27, W * .2) : Math.min(W * .4, Hh * .2);
    const unten = A ? (breit ? A.pf : A.kopf) - 28 : Hh * .8;
    Rm = Math.max(40, Math.min(Rm, unten / 1.6));
    const cy = Math.min(Hh * .42, unten - Rm * 1.2);
    let cx = W - Rm * (breit ? .12 : -.05);
    if (breit && A) cx = Math.max(cx, A.rechts + 48 + Rm * 1.2);
    return { cx, cy, Rm };
  };
  const mische = (a, b, t) => ({ cx: lerp(a.cx, b.cx, t), cy: lerp(a.cy, b.cy, t), Rm: a.Rm * Math.pow(b.Rm / a.Rm, t) });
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
    const ks = [...document.querySelectorAll(".karte, .nav-kontakt")];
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
      { rootMargin: "-38% 0px -38% 0px" }); ks.filter(k => k.classList.contains("karte")).forEach(k => io2.observe(k)); }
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
    if (document.fonts) document.fonts.ready.then(() => { rundMessen(); nachWelt(); }); else { rundMessen(); nachWelt(); }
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
  mqBreit.addEventListener("change", () => menue(false));
  if (!bewegt) {
    const auftaktK = rundVon("auftakt"), warumK = rundVon("warum"), kontaktK = rundVon("kontakt");
    const still = () => requestAnimationFrame(() => {
      rundMessen();
      if (auftaktK) auftaktK.lage = heroLage(0, 0);
      if (warumK) warumK.lage = warumLage(warumK.cw, warumK.ch, M.text);
      if (kontaktK) kontaktK.lage = kontaktLage(kontaktK.cw, kontaktK.ch, 1);
      rund.forEach(K => zeichne(K, 0));
    });
    new ResizeObserver(still).observe(document.body); still();
    document.fonts && document.fonts.ready.then(still);
    addEventListener("load", still);
    nachWelt = still;
    karten(); zuegeStart(null);
    const belegt = () => navR.classList.toggle("belegt", scrollY > 30);
    addEventListener("scroll", belegt, { passive: true }); belegt();
    formular(); return;
  }
  gsap.registerPlugin(ScrollTrigger);
  const swEl = document.getElementById("seitwaerts"), swKlebt = swEl.querySelector(".sw-klebt"), swSpur = swEl.querySelector(".sw-spur");
  const swTafeln = [...swSpur.querySelectorAll(".sw-tafel")];
  const swInnen = swTafeln.map(t => t.querySelector(".ref-innen, .rahmen, .stimme-innen"));
  const swLogos = [...swEl.querySelectorAll(".logo-fenster")], swWeg = swEl.querySelector(".sw-weg span");
  const sw = { an: false, ziel: 0, p: 0, v: 0, halte: [0], wege: [], summe: 1, lead: .05, neig: 0, sicht: false, W: 1 };
  const swHalte = () => {
    const W = swKlebt.clientWidth; sw.W = W;
    swTafeln.forEach(t => { t._l = t.offsetLeft; t._w = t.offsetWidth; });
    const st = swTafeln.slice(2);
    sw.halte = [0, ...st.map(t => -(t._l - (W - t._w) / 2))].map(x => Math.min(0, x));
    sw.wege = sw.halte.slice(1).map((x, i) => Math.abs(x - sw.halte[i]));
    sw.summe = sw.wege.reduce((a, b) => a + b, 0) || 1;
  };
  const swModus = () => {
    const an = mqBreit.matches; H.classList.toggle("sw", an); sw.an = an;
    if (!an) { swEl.style.removeProperty("--sw-hoehe"); [swSpur, ...swInnen, ...swLogos, swWeg].forEach(e => { e.style.transform = ""; e._t = undefined; }); return; }
    swHalte();
    const lauf = sw.summe * .47 + innerHeight * .25; sw.lead = innerHeight * .12 / lauf;
    swEl.style.setProperty("--sw-hoehe", `${Math.round(lauf + innerHeight)}px`);
  };
  swModus();
  const heroW = woerter(document.querySelector(".hero-titel"));
  const haltungW = woerter(haltungEl);
  H.classList.add("geteilt");
  let tempo = 0;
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
  const auftakt = { ziel: 0, p: 0, v: 0, top: 0, lauf: 1, sch: 3.75, raus: 900, A: null };
  const AUF = { raus: [.02, .46], wachs: [.46, 1.2], satz: 1.24, staffel: .55, wort: .38, weg: [2.34, 2.62], zurueck: [2.62, 3.55], anker: 2.25 };
  const feder = (o, kf, dt, z = .98) => { const c = 2 * Math.sqrt(kf) * z; o.v += ((o.ziel - o.p) * kf - o.v * c) * dt; o.p += o.v * dt;
    if (Math.abs(o.ziel - o.p) < 1e-4 && Math.abs(o.v) < 1e-4) { o.p = o.ziel; o.v = 0; } };
  const auftaktEl = document.getElementById("auftakt");
  const heroAuf = [...document.querySelectorAll(".hero-auf")];
  const heroSek = document.querySelector(".hero");
  const ansatzEl = document.getElementById("ansatz"), ansatzKopf = ansatzEl.querySelector(".ansatz-kopf"),
    ansatzTitel = ansatzEl.querySelector(".titel"), pfeilerEl = ansatzEl.querySelector(".pfeiler");
  const ansatzMessen = () => {
    const a = ansatzEl.getBoundingClientRect(), k = ansatzKopf.getBoundingClientRect(), pf = pfeilerEl.getBoundingClientRect();
    const rechts = Math.max(k.left, ...[...ansatzTitel.querySelectorAll(".zl > span")].flatMap(q => {
      const r = document.createRange(); r.selectNodeContents(q); return [...r.getClientRects()].map(c => c.right); }));
    const kopfOff = k.top - a.top, mitteOff = (k.top + k.bottom) / 2 - a.top, pfOff = pf.top - a.top;
    const ueber = Math.max(0, Math.round(innerHeight * (1 - (mqBreit.matches ? .5 : .58)) + mitteOff));
    ansatzEl.style.setProperty("--ansatz-ueber", `${ueber}px`);
    const y0 = innerHeight - ueber;
    auftakt.A = { kopf: y0 + kopfOff, pf: y0 + pfOff, rechts };
  };
  const messen = () => {
    ansatzMessen();
    auftakt.raus = innerWidth - person.offsetLeft + 24;
    auftakt.top = auftaktEl.getBoundingClientRect().top + scrollY;
    auftakt.lauf = Math.max(1, auftaktEl.offsetHeight - innerHeight); auftakt.sch = auftakt.lauf / innerHeight;
    rundMessen();
  };
  messen(); addEventListener("resize", messen); ScrollTrigger.addEventListener("refresh", messen);
  nachWelt = () => { ScrollTrigger.refresh(); messen(); };
  const rAuftakt = rundVon("auftakt"), rKontakt = rundVon("kontakt");
  const intro = { p: 0 };
  let tl = null;
  const kontaktAuf = { ziel: 0, p: 0, v: 0 };
  ScrollTrigger.create({ trigger: ".kontakt", start: "top bottom", end: "top 25%",
    onUpdate: s => { kontaktAuf.ziel = s.progress; }, onRefresh: s => { kontaktAuf.ziel = s.progress; } });
  let geladen = false, letzteAuf = "", satzNeig = 0;
  const setze = (el, wert) => { if (el._t !== wert) { el.style.transform = wert; el._t = wert; } };
  let letzt = performance.now();
  const schritt = () => {
    const jetzt = performance.now(), dt = Math.min(.05, (jetzt - letzt) / 1000); letzt = jetzt;
    const ziel = Math.min(1, Math.abs(lenis.velocity || 0) / 55);
    unruhe += (ziel - unruhe) * Math.min(1, dt * (ziel > unruhe ? 7 : 1.4));
    tempo *= Math.exp(-dt * 4);
    feder(auftakt, 60, dt, 1); feder(kontaktAuf, 40, dt, 1);
    auftakt.ziel = klemm((lenis.scroll - auftakt.top) / auftakt.lauf);
    const s = auftakt.p * auftakt.sch, pe = sinus((s - AUF.raus[0]) / (AUF.raus[1] - AUF.raus[0]));
    if (!geladen && s > .03 && tl) tl.progress(1);
    setze(person, `translate3d(${(pe * auftakt.raus).toFixed(1)}px,0,0)`);
    heroSek.style.visibility = s > .69 ? "hidden" : "";
    if (geladen) {
      heroW.forEach((wm, i) => { const t = aus3((s - .0575 - i * .0276) / .3), wa = wm.firstChild, o = (1 - glatt(.2, .62, t)).toFixed(3);
        setze(wa, `translate3d(0,${(-140 * t).toFixed(2)}%,0)`); if (wa._o !== o) { wa.style.opacity = o; wa._o = o; } });
      const a = glatt(.046, .368, s), auf = `${(1 - a).toFixed(3)}|${(-a * 40).toFixed(1)}`;
      if (auf !== letzteAuf) { letzteAuf = auf; heroAuf.forEach(el => { el.style.opacity = (1 - a).toFixed(3); el.style.transform = `translate3d(0,${(-a * 40).toFixed(1)}px,0)`; }); }
    }
    const n = haltungW.length, wegT = (AUF.weg[1] - AUF.weg[0]);
    haltungW.forEach((wm, i) => { const t = sinusAus((s - AUF.satz - i / n * AUF.staffel) / AUF.wort);
      const u = sinus((s - AUF.weg[0] - i / n * wegT * .45) / (wegT * .55));
      setze(wm.firstChild, `translate3d(0,${(140 * (1 - t) - 150 * u).toFixed(2)}%,0)`); });
    const nz = -klemm(tempo / 40, -1, 1) * 4; satzNeig += (nz - satzNeig) * (1 - Math.exp(-dt * 6));
    if (Math.abs(satzNeig) < .005) satzNeig = 0;
    setze(haltungEl, satzNeig ? `skewX(${satzNeig.toFixed(2)}deg)` : "none");
    if (rAuftakt && rAuftakt.cw) {
      const W = rAuftakt.cw, Hh = rAuftakt.ch;
      const B = M.bild, hub = B ? (1 - intro.p) * (B.h * .4 * 1.15 + Hh - (B.t + B.h * .9)) : 0;
      const hl = heroLage(pe * auftakt.raus, hub), vl = vollLage(W, Hh), rl = randLage(W, Hh, auftakt.A);
      const g = sinus((s - AUF.wachs[0]) / (AUF.wachs[1] - AUF.wachs[0])), z = sinus((s - AUF.zurueck[0]) / (AUF.zurueck[1] - AUF.zurueck[0]));
      rAuftakt.lage = z > 0 ? mische(vl, rl, z) : hl ? (g > 0 ? mische(hl, vl, g) : hl) : vl;
    }
    if (rKontakt && rKontakt.cw) rKontakt.lage = kontaktLage(rKontakt.cw, rKontakt.ch, kontaktAuf.p);
    const t = jetzt / 1000;
    for (const K of rund) { K.extra += unruhe * dt * 1.4; if (K.sicht) zeichne(K, t); }
  };
  gsap.ticker.add(schritt);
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
  const navBreit = mqBreit.matches && innerWidth >= 1100;
  gsap.fromTo(navBreit ? ".nav .wortmarke, .nav li:not(.nav-kontakt-li)" : ".nav .wortmarke, .menue-knopf", { y: -18, opacity: 0 },
    { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: .07, delay: .15, clearProps: "transform" });
  gsap.fromTo(navBreit ? ".nav-kontakt-li" : ".kopf-kontakt", { x: 46, opacity: 0, scale: .86 },
    { x: 0, opacity: 1, scale: 1, duration: 1.25, ease: "back.out(1.7)", delay: .62, clearProps: "transform" });
  tl = gsap.timeline({ delay: .2, onComplete: () => { heroAuf.forEach(el => { el.style.opacity = ""; el.style.transform = ""; }); geladen = true; } });
  tl.fromTo(".hero-person img", { opacity: 0, yPercent: 8 }, { opacity: 1, yPercent: 0, duration: 1.8, ease: "expo.out" }, 0)
    .to(intro, { p: 1, duration: 2.2, ease: "expo.out" }, .1)
    .to(".hero-titel .we", { y: 0, yPercent: 0, duration: 1.4, ease: "expo.out", stagger: .07 }, .25)
    .fromTo(".hero-inhalt .hero-auf", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: "expo.out", stagger: .1 }, .85);
  gsap.set(".hero-titel .we", { y: 0, yPercent: 140 });
  if (scrollY > 40) tl.progress(1);
  document.querySelectorAll("[data-zeilen]").forEach(el => ScrollTrigger.create({ trigger: el, start: "top 88%", once: true,
    onEnter: () => gsap.to(el.querySelectorAll(".zl > span"), { y: 0, duration: 1.3, ease: "expo.out", stagger: .11 }) }));
  ScrollTrigger.batch("[data-auf]", { start: "top 90%", once: true,
    onEnter: els => { els.forEach(e => e.classList.add("da")); gsap.fromTo(els, { opacity: 0, y: 30, filter: "blur(6px)" },
      { opacity: 1, y: 0, filter: "none", duration: 1.2, ease: "expo.out", stagger: .09, clearProps: "filter" }); } });
  const pfs = gsap.utils.toArray(".pf");
  ScrollTrigger.batch(pfs, { start: "top 84%", once: true, onEnter: els => els.forEach((pf, i) => {
    const v = i * .14;
    gsap.fromTo(pf.querySelectorAll(".pf-titel .zl > span"), { y: 0, yPercent: 108 }, { yPercent: 0, y: 0, duration: 1.2, ease: "expo.out", stagger: .09, delay: v + .08 });
    gsap.fromTo(pf.querySelectorAll(".pf-nr, .pf-text"), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: .22, delay: v }); }) });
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
  const swX = q => { let d = q * sw.summe;
    for (let i = 0; i < sw.wege.length; i++) { const w = sw.wege[i];
      if (d <= w || i === sw.wege.length - 1) return lerp(sw.halte[i], sw.halte[i + 1], glatt(0, .58, klemm(d / Math.max(1, w)))); d -= w; }
    return 0; };
  const swZeichnen = () => {
    if (!sw.an || sw.halte.length < 2) return;
    const q = klemm((sw.p - sw.lead) / (1 - 2 * sw.lead)), x = swX(q), W = sw.W, n = sw.neig.toFixed(2);
    setze(swSpur, `translate3d(${x.toFixed(1)}px,0,0)`);
    for (let i = 1; i < swTafeln.length; i++) { const t = swTafeln[i], c = t._l + t._w / 2 + x - W / 2;
      setze(swInnen[i], `translate3d(${(-c * .04).toFixed(1)}px,0,0) skewX(${n}deg)`); }
    swLogos.forEach((l, i) => setze(l, `translate3d(${(-x * (.03 + i * .06)).toFixed(1)}px,0,0) skewX(${n}deg)`));
    setze(swWeg, `scaleX(${q.toFixed(4)})`);
  };
  ScrollTrigger.create({ trigger: swEl, start: "top top", end: "bottom bottom",
    onUpdate: s => { sw.ziel = s.progress; }, onRefresh: s => { sw.ziel = s.progress; if (sw.an) swHalte(); } });
  ScrollTrigger.create({ trigger: swEl, start: "top bottom", end: "bottom top", onToggle: s => { sw.sicht = s.isActive; } });
  gsap.ticker.add((t, dms) => {
    if (!sw.an) return;
    const dt = Math.min(.05, dms / 1000); feder(sw, 90, dt);
    const nz = -klemm(tempo / 40, -1, 1) * 5; sw.neig += (nz - sw.neig) * (1 - Math.exp(-dt * 6));
    if (Math.abs(sw.neig) < .005) sw.neig = 0;
    if (sw.sicht) swZeichnen();
  });
  addEventListener("resize", swModus);
  mqBreit.addEventListener("change", () => { swModus(); ScrollTrigger.refresh(); });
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
