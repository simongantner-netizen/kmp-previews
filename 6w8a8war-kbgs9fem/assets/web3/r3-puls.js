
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
  const AUF = { ueber: [1.45, 1.85], satz: 1.6, staffel: .85, wort: .4, anker: 2.84, ecke: [.12, .58], seite: [.4, 1.05],
    voll: [.72, 1.5], leer: [3.12, 3.72], aus: [2.98, 3.16] };
  const feder = (o, kf, dt, z = .98) => { const c = 2 * Math.sqrt(kf) * z; o.v += ((o.ziel - o.p) * kf - o.v * c) * dt; o.p += o.v * dt;
    if (Math.abs(o.ziel - o.p) < 1e-4 && Math.abs(o.v) < 1e-4) { o.p = o.ziel; o.v = 0; } };
  const atem = t => { const p = ((t % 10) + 10) % 10 / 10;
    return p < .4 ? .5 - .5 * Math.cos(Math.PI * p / .4) : .5 + .5 * Math.cos(Math.PI * (p - .4) / .6); };
  const welle = (t, per, ph = 0) => Math.sin(t * 2 * Math.PI / per + ph);
  const RAD = Math.PI / 180;
  const STANDARD = {
    kopf: { form: "rund", breit: { ax: .68, ay: 1, rx: 1.01, ry: .7 }, schmal: { ax: 0, ay: 1, rx: .9, ry: .36 },
      voll: .15, weiss: 1, weich: .85, deckkraft: 1, atem: .32, wandern: .08, kippen: 8, verformen: .16, phase: 0 },
    warum: { form: "rund", breit: { ax: 0, ay: .55, rx: 1.03, ry: .668, tiefe: .3 }, schmal: { ax: 1, ay: .76, rx: .8, ry: .26, tiefe: .3 },
      voll: .284, weiss: .866, weich: .51, deckkraft: 1, atem: .27, wandern: .14, kippen: 9, verformen: .26, phase: 3 },
    ansatz: { form: "gerade", breit: { ax: 0, ay: 1, tiefe: .64 }, schmal: { ax: 0, ay: 1, tiefe: .4 },
      voll: 0, weiss: 1, weich: .5, deckkraft: 1, atem: .28, wandern: .16, kippen: 0, verformen: .24, phase: 3.4 },
    angebot: { form: "rund", breit: { ax: 0, ay: 1, rx: 1.15, ry: .95 }, schmal: { ax: 0, ay: 1, rx: 1.2, ry: .9 },
      voll: .14, weiss: 1, weich: .85, deckkraft: 1, atem: .2, wandern: .06, kippen: 5, verformen: .18, phase: 2 },
    ueber: { form: "gerade", breit: { ax: 0, ay: .5, tiefe: .66 }, schmal: { ax: .5, ay: 0, tiefe: .64 },
      voll: .6, weiss: 1, weich: .85, deckkraft: 1, atem: .08, wandern: .04, kippen: 3, verformen: .12, phase: 4.2 },
    kontakt: { form: "gerade", breit: { ax: .5, ay: 1, tiefe: .64 }, schmal: { ax: .5, ay: 1, tiefe: .24 },
      voll: .17, weiss: 1, weich: .85, deckkraft: 1, atem: .3, wandern: .14, kippen: 2.4, verformen: .1, phase: 1 }
  };
  const NAMEN = Object.keys(STANDARD);
  const klon = o => JSON.parse(JSON.stringify(o));
  const mischen = (std, neu) => { const o = klon(std); if (!neu || typeof neu !== "object") return o;
    Object.keys(neu).forEach(k => { if (k === "breit" || k === "schmal") o[k] = { ...o[k], ...neu[k] }; else if (k in o) o[k] = neu[k]; });
    return o; };
  const CFG = {}; NAMEN.forEach(n => { CFG[n] = klon(STANDARD[n]); });
  const lokal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const probe = /[?&]probe\b/.test(location.search);
  const cfgBereit = lokal ? fetch(`werkstatt/web-puls${probe ? "-probe" : ""}.json`, { cache: "no-store" })
    .then(r => r.ok ? r.json() : {}).catch(() => ({})) : Promise.resolve({});
  const fmt = () => mqBreit.matches ? "breit" : "schmal";
  const randVon = (ax, ay, gerade) => {
    const e = .002; let nx = ax <= e ? -1 : ax >= 1 - e ? 1 : 0, ny = ay <= e ? -1 : ay >= 1 - e ? 1 : 0;
    if (!nx && !ny) { const d = [ax, 1 - ax, ay, 1 - ay], m = Math.min(...d);
      if (m === d[0]) nx = -1; else if (m === d[1]) nx = 1; else if (m === d[2]) ny = -1; else ny = 1; }
    if (gerade && nx && ny) nx = 0;
    return { nx, ny };
  };
  const profil = (c, u) => { if (u <= c.voll) return 1; if (u >= c.weiss) return 0;
    const t = (u - c.voll) / Math.max(.001, c.weiss - c.voll);
    return (1 - t) * (1 - c.weich) + (.5 + .5 * Math.cos(Math.PI * t)) * c.weich; };
  const stufen = (c, von = 0, bis = 1) => {
    const us = [0]; if (c.voll > 0) us.push(c.voll);
    for (let k = 1; k < 32; k++) us.push(c.voll + (c.weiss - c.voll) * k / 32);
    us.push(c.weiss); if (c.weiss < 1) us.push(1);
    let vor = -1;
    return us.filter(u => { const ok = u > vor + 1e-6 && u <= 1 + 1e-9; if (ok) vor = u; return ok; })
      .map(u => `rgba(233,87,63,${(profil(c, u) * c.deckkraft).toFixed(3)}) ${((von + (bis - von) * u) * 100).toFixed(3)}%`).join(",");
  };
  const VL = [];
  const neuerVerlauf = (name, c, extra = {}) => {
    const v = { name, c, i: c.querySelector("i"), cfg: CFG[name], g: null, grenze: 1, t: "", sicht: true,
      ein: { ziel: bewegt ? 0 : 1, p: bewegt ? 0 : 1, v: 0 }, ax: null, ay: null, ...extra };
    VL.push(v); return v;
  };
  const verlaufVon = n => VL.find(v => v.name === n);
  function verlaufBauen(v) {
    const c = v.cfg, f = c[fmt()], cw = v.c.clientWidth, ch = v.c.clientHeight;
    if (!cw || !ch || !v.i) return;
    const ax = v.ax != null ? v.ax : f.ax, ay = v.ay != null ? v.ay : f.ay, gerade = c.form === "gerade", r = randVon(ax, ay, gerade);
    const g = { cw, ch, ax: ax * cw, ay: ay * ch, nx: r.nx, ny: r.ny, gerade }, st = v.i.style;
    if (!gerade) {
      g.Rx = Math.max(8, f.rx * cw); g.Ry = Math.max(8, f.ry * ch);
      st.left = (g.ax - g.Rx).toFixed(1) + "px"; st.top = (g.ay - g.Ry).toFixed(1) + "px";
      st.width = (2 * g.Rx).toFixed(1) + "px"; st.height = (2 * g.Ry).toFixed(1) + "px"; st.transformOrigin = "50% 50%";
      st.background = `radial-gradient(closest-side,${stufen(c)})`;
    } else {
      const quer = r.nx !== 0, L = quer ? cw : ch, Q = quer ? ch : cw;
      g.T = Math.max(8, (f.tiefe || .3) * L); g.O = Math.max(260, .5 * L);
      const lang = 1.5 * Q, start = -.25 * Q, voll = g.O / (g.O + g.T);
      const richtung = quer ? (r.nx < 0 ? "to right" : "to left") : (r.ny < 0 ? "to bottom" : "to top");
      st.background = `linear-gradient(${richtung},rgba(233,87,63,${c.deckkraft}) 0%,${stufen(c, voll, 1)})`;
      if (quer) { st.top = start.toFixed(1) + "px"; st.height = lang.toFixed(1) + "px"; st.width = (g.O + g.T).toFixed(1) + "px";
        st.left = (r.nx < 0 ? -g.O : cw - g.T).toFixed(1) + "px"; st.transformOrigin = `${(r.nx < 0 ? g.O : g.T).toFixed(1)}px ${(g.ay - start).toFixed(1)}px`; }
      else { st.left = start.toFixed(1) + "px"; st.width = lang.toFixed(1) + "px"; st.height = (g.O + g.T).toFixed(1) + "px";
        st.top = (r.ny < 0 ? -g.O : ch - g.T).toFixed(1) + "px"; st.transformOrigin = `${(g.ax - start).toFixed(1)}px ${(r.ny < 0 ? g.O : g.T).toFixed(1)}px`; }
    }
    v.g = g; v.t = "";
    v.c.classList.toggle("auslauf", v.name !== "angebot" && v.name !== "ueber" && (!!r.nx && !r.ny || !bewegt && v.name !== "kontakt"));
    if (v.zw) { v.zw.style.cssText = st.cssText; v.zc.classList.toggle("auslauf", v.c.classList.contains("auslauf")); }
    v.grenze = 1; v.grenze = kopfschutz(v); v.grenze = schriftschutz(v); v.vollSkala = 0;
  }
  const haltungAus = (v, a, kf, wf, ua, ein, skala = 1, fa = 0, fs = 0) => {
    const c = v.cfg, g = v.g, raus = 1 - klemm(ein), F = (c.verformen || 0) * (1 + .3 * ua);
    const s = (1 - c.atem * (1 - a)) * skala * (1 + .05 * ua) * v.grenze, kipp = c.kippen * kf, w = c.wandern * wf;
    const sk = Math.atan(F * fs * (g.gerade ? .5 : .9)) / RAD;
    if (!g.gerade) {
      let tx = 0, ty = 0;
      if (g.nx && !g.ny) ty = w * g.ch; else tx = w * g.cw;
      const hin = 1.08 * (1 + F) * 1.05;
      tx += g.nx * raus * g.Rx * hin; ty += g.ny * raus * g.Ry * hin;
      const entlang = 1 + F * fa, tiefe = 1 - .5 * F * fa, langX = !(g.nx && !g.ny);
      return { tx, ty, kipp, sx: s * (langX ? entlang : tiefe), sy: s * (langX ? tiefe : entlang), sk, skx: !!g.ny };
    }
    const sn = s * (1 + w) * (1 + .3 * F * fa), quer = g.nx ? g.ch : g.cw;
    const tief = g.T * 1.12 * (1 + Math.abs(c.wandern)) * (1 + .3 * F) + (Math.abs(Math.sin(c.kippen * 1.2 * RAD)) + F * .7) * quer * .8;
    return { tx: g.nx * raus * tief, ty: g.ny * raus * tief, kipp, sx: g.nx ? sn : 1, sy: g.nx ? 1 : sn, sk, skx: !!g.nx };
  };
  function verlaufHaltung(v, t, z) {
    const c = v.cfg, ruhig = !!z.ruhig, u = ruhig ? 0 : klemm(z.u || 0, -1.3, 1.3);
    const a = z.a != null ? z.a : ruhig ? .6 : atem(t + c.phase);
    const kf = ruhig ? 0 : klemm(.8 * welle(t, 9 + c.phase % 4, c.phase) + .4 * u, -1.2, 1.2);
    const wf = ruhig ? 0 : welle(t, 13, c.phase * .7);
    const fa = ruhig ? 0 : .65 * welle(t, 7.3, c.phase * 1.7) + .35 * welle(t, 3.7, c.phase * .9 + 1);
    const fs = ruhig ? 0 : klemm(.7 * welle(t, 11.3, c.phase * 1.3 + 2) + .3 * welle(t, 5.1, c.phase) + .3 * u, -1.2, 1.2);
    return haltungAus(v, a, kf, wf, Math.min(1, Math.abs(u)), z.ein, z.skala, fa, fs);
  }
  const transformVon = p => `translate3d(${p.tx.toFixed(2)}px,${p.ty.toFixed(2)}px,0) rotate(${p.kipp.toFixed(3)}deg) ${p.skx ? "skewX" : "skewY"}(${p.sk.toFixed(3)}deg) scale(${p.sx.toFixed(4)},${p.sy.toFixed(4)})`;
  function verlaufZeichnen(v, t, z) {
    if (!v.g) return;
    v.p = z.ein <= .0005 ? null : verlaufHaltung(v, t, z);
    const w = v.p ? transformVon(v.p) : "translate3d(0,0,0) scale(0)";
    if (v.t !== w) { v.i.style.transform = w; if (v.zw) v.zw.style.transform = w; v.t = w; }
  }
  function deckkraftBei(v, p, x, y) {
    if (!p) return 0;
    const g = v.g, c = v.cfg, k = -p.kipp * RAD, dx = x - g.ax - p.tx, dy = y - g.ay - p.ty;
    let lx = dx * Math.cos(k) - dy * Math.sin(k), ly = dx * Math.sin(k) + dy * Math.cos(k);
    if (p.sk) { const tn = Math.tan(p.sk * RAD); if (p.skx) lx -= ly * tn; else ly -= lx * tn; }
    if (!g.gerade) return profil(c, Math.hypot(lx / (g.Rx * p.sx), ly / (g.Ry * p.sy))) * c.deckkraft;
    const innen = g.nx ? -g.nx * lx : -g.ny * ly, T = g.T * (g.nx ? p.sx : p.sy);
    return (innen <= 0 ? 1 : profil(c, innen / T)) * c.deckkraft;
  }
  const posen = (v, a, ua, skala = 1) => { const o = [];
    [-1.2, 0, 1.2].forEach(kf => [-1, 0, 1].forEach(wf => [-1, -.5, 0, .5, 1].forEach(fa => [-1.2, -.6, 0, .6, 1.2].forEach(fs =>
      o.push(haltungAus(v, a, kf, wf, ua, 1, skala, fa, fs)))))); return o; };
  const aeusserste = v => posen(v, 1, 1);
  function vollSkala(v) {
    if (v.vollSkala) return v.vollSkala; if (!v.g) return 1;
    const g = v.g, ecken = [[0, 0], [g.cw, 0], [0, g.ch], [g.cw, g.ch], [g.cw / 2, 0], [g.cw / 2, g.ch], [g.cw, g.ch / 2]];
    const ruhe = [0, 1].flatMap(ua => posen(v, 0, ua));
    const voll = sk => ruhe.every(p0 => { const p = { ...p0, sx: p0.sx * sk, sy: p0.sy * sk }; return ecken.every(([x, y]) => deckkraftBei(v, p, x, y) > .998); });
    let lo = 1, hi = 2; while (!voll(hi) && hi < 64) hi *= 1.6;
    for (let n = 0; n < 16; n++) { const m = (lo + hi) / 2; if (voll(m)) hi = m; else lo = m; }
    return (v.vollSkala = hi * 1.02);
  }
  function kopfschutz(v) {
    const pts = v.kopf ? v.kopf() : null; if (!pts || !pts.length || !v.g) return 1;
    const zuViel = gr => { v.grenze = gr; return aeusserste(v).some(p => pts.some(([x, y]) => deckkraftBei(v, p, x, y) > .015)); };
    if (!zuViel(1)) return 1;
    let lo = 0, hi = 1; for (let n = 0; n < 18; n++) { const m = (lo + hi) / 2; if (zuViel(m)) hi = m; else lo = m; }
    return lo;
  }
  const tiefste = (v, pts) => { if (!pts || !pts.length || !v.p) return 0; let m = 1;
    for (const [x, y] of pts) { m = Math.min(m, deckkraftBei(v, v.p, x, y)); if (m <= 0) break; } return m; };
  const schriftPunkte = (els, behaelter) => { const cr = behaelter.getBoundingClientRect(), o = [];
    els.forEach(el => { if (!el) return; const r = el.getBoundingClientRect(); if (!r.width) return;
      for (let i = 0; i <= 4; i++) for (let j = 0; j <= 2; j++) o.push([r.left - cr.left + r.width * i / 4, r.top - cr.top + r.height * j / 2]); });
    return o; };
  function schriftschutz(v) {
    const pts = v.weiss ? v.weiss() : null, g0 = v.grenze; if (!pts || !pts.length || !v.g) return g0;
    const zuWenig = gr => { v.grenze = gr; return [0, 1].some(ua => posen(v, 0, ua).some(p => pts.some(([x, y]) => deckkraftBei(v, p, x, y) < .95))); };
    if (!zuWenig(g0)) return g0;
    let lo = g0, hi = g0 * 1.5; while (zuWenig(hi) && hi < 8) { lo = hi; hi *= 1.5; }
    for (let n = 0; n < 14; n++) { const m = (lo + hi) / 2; if (zuWenig(m)) lo = m; else hi = m; }
    return hi;
  }
  const gesicht = (bild, behaelter, fxs, fys) => () => {
    const b = bild(); if (!b) return null; const r = b.getBoundingClientRect(), cr = behaelter.getBoundingClientRect();
    if (!r.width) return null; const o = [];
    fys.forEach(fy => fxs.forEach(fx => o.push([r.left - cr.left + r.width * fx, r.top - cr.top + r.height * fy]))); return o;
  };
  const behaelter = n => document.querySelector(`.puls[data-verlauf="${n}"]`);
  if (behaelter("kopf")) {
    const c = behaelter("kopf");
    neuerVerlauf("kopf", c, { kopf: () => { const fig = document.querySelector(".hero-person"); if (!fig) return null;
      const fl = fig.offsetLeft, ft = fig.offsetTop, fw = fig.offsetWidth, fh = fig.offsetHeight, o = [];
      [.02, .1, .18, .24, .33, .41].forEach(fy => [.22, .3, .4, .52, .64, .72, .8].forEach(fx => o.push([fl + fw * fx, ft + fh * fy]))); return o; } });
  }
  if (behaelter("warum")) { const c = behaelter("warum"), zc = document.createElement("div");
    zc.className = "puls zwilling"; zc.setAttribute("aria-hidden", "true"); zc.append(document.createElement("i")); c.after(zc);
    neuerVerlauf("warum", c, { zc, zw: zc.firstChild, m: -1 }); }
  if (behaelter("ansatz")) neuerVerlauf("ansatz", behaelter("ansatz"));
  if (behaelter("ueber")) { const c = behaelter("ueber"), kopfEls = [...document.querySelectorAll(".ueber-kopf .ueberzeile, .ueber-kopf .zl")];
    neuerVerlauf("ueber", c, { weiss: () => schriftPunkte(kopfEls, c) }); }
  if (behaelter("kontakt")) { const c = behaelter("kontakt");
    neuerVerlauf("kontakt", c, { kopf: gesicht(() => document.querySelector(".kontakt-bild"), c, [.15, .3, .5, .7, .85], [.12, .25, .4, .55, .7]) }); }
  const kartenV = [...document.querySelectorAll(".karte")].map(k => {
    const c = document.createElement("span"); c.className = "puls puls-karte"; c.dataset.verlauf = "angebot"; c.setAttribute("aria-hidden", "true");
    c.append(document.createElement("i")); k.prepend(c);
    return neuerVerlauf("angebot", c, { karte: k, ein: { ziel: 0, p: 0, v: 0 } });
  });
  const alleBauen = () => VL.forEach(verlaufBauen);
  let tWerk = null;
  const WK = { aktiv: false, zwinge: null };
  const unruhe = { ziel: 0, p: 0, v: 0 };
  let eckeStart = bewegt ? Infinity : -1e9;
  const stillZeichnen = () => VL.forEach(v => verlaufZeichnen(v, 0, { ein: v.ein.p, ruhig: true, a: tWerk }));
  const verlaufRo = new ResizeObserver(() => { alleBauen(); if (!bewegt) stillZeichnen(); });
  VL.forEach(v => verlaufRo.observe(v.c));
  [".hero-person", ".kontakt-bild"].forEach(q => { const el = document.querySelector(q); if (el) verlaufRo.observe(el); });
  const sichtIo = new IntersectionObserver(es => es.forEach(e => { const v = VL.find(q => q.c === e.target); if (v) v.sicht = e.isIntersecting; }),
    { rootMargin: "120px 0px" });
  if (bewegt) VL.forEach(v => { v.sicht = false; sichtIo.observe(v.c); });
  alleBauen();
  cfgBereit.then(j => { NAMEN.forEach(n => { CFG[n] = mischen(STANDARD[n], j && j[n]); }); VL.forEach(v => { v.cfg = CFG[v.name]; });
    alleBauen(); if (!bewegt) stillZeichnen(); });
  addEventListener("load", () => { alleBauen(); if (!bewegt) stillZeichnen(); });
  document.fonts && document.fonts.ready.then(() => { alleBauen(); if (!bewegt) stillZeichnen(); });
  const ansatzZiel = { rein: 0, raus: 0 };
  const satz = { ziel: 1, p: 1, v: 0, deckel: 0, o: -1, el: document.querySelector(".warum-inhalt") };
  let nachSchleife = null, letzt = performance.now(), t0 = performance.now();
  const schleife = () => {
    const jetzt = performance.now(), dt = Math.min(.05, (jetzt - letzt) / 1000); letzt = jetzt;
    const sZiel = klemm(Math.abs(tempo) / 42); schub += (sZiel - schub) * (1 - Math.exp(-dt * (sZiel > schub ? 6 : 1.6)));
    unruhe.ziel = klemm(tempo / 36, -1.2, 1.2);
    tempo *= Math.exp(-dt * 4);
    feder(buehne, 90, dt); feder(auftakt, 60, dt, 1); feder(unruhe, 55, dt, .62);
    if (nachSchleife) nachSchleife(dt);
    const t = (jetzt - t0) / 1000, s = auftakt.p * auftakt.sch, u = unruhe.p;
    const kor = sinus((s - AUF.voll[0]) / (AUF.voll[1] - AUF.voll[0])) * (1 - sinus((s - AUF.leer[0]) / (AUF.leer[1] - AUF.leer[0])));
    VL.forEach(v => {
      let skala = 1;
      if (v.name === "kopf") v.ein.p = (WK.aktiv ? 1 : aus3((jetzt - eckeStart) / 2600)) * (1 - sinus((s - AUF.ecke[0]) / (AUF.ecke[1] - AUF.ecke[0])));
      else if (v.name === "warum") { v.ein.p = sinus((s - AUF.seite[0]) / (AUF.seite[1] - AUF.seite[0]));
        skala = Math.pow(vollSkala(v), kor);
        const m = sinusAus(kor / .45);
        if (Math.abs(m - v.m) > .0005) { v.m = m; v.zc.style.opacity = m.toFixed(4); } }
      else { if (v.name === "ansatz") v.ein.ziel = Math.min(ansatzZiel.rein, 1 - ansatzZiel.raus);
        if (v.karte && WK.zwinge === "angebot" && v === kartenV[0]) v.ein.ziel = 1;
        feder(v.ein, v.karte ? 46 : 64, dt, .9);
        if (v.name === "ansatz") skala = lerp(.86, 1, klemm(buehne.p)); }
      if (!v.sicht) return;
      verlaufZeichnen(v, t, { ein: v.ein.p, u, a: tWerk, skala });
      if (v.name === "warum") satz.deckel = kor > 0 ? klemm((tiefste(v, v.schrift) - .97) / .025) : 0;
    });
    if (satz.el) {
      const w = verlaufVon("warum"); if (w && !w.sicht) satz.deckel = 0;
      satz.ziel = 1 - sinus((s - AUF.aus[0]) / (AUF.aus[1] - AUF.aus[0])); feder(satz, 90, dt);
      const o = +Math.min(klemm(satz.p), satz.deckel).toFixed(3);
      if (o !== satz.o) { satz.o = o; satz.el.style.opacity = o; }
    }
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
  const randPunkt = (el, e) => { const r = el.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    const d = [x * r.width, (1 - x) * r.width, y * r.height, (1 - y) * r.height], m = Math.min(...d);
    if (m === d[0]) x = 0; else if (m === d[1]) x = 1; else if (m === d[2]) y = 0; else y = 1;
    return { x: klemm(x), y: klemm(y) }; };
  const karten = () => {
    const an = (v, auf) => { v.ein.ziel = auf ? 1 : 0; v.karte.classList.toggle("voll", auf);
      if (!bewegt) { v.ein.p = v.ein.ziel; verlaufZeichnen(v, 0, { ein: v.ein.p, ruhig: true }); } };
    kartenV.forEach(v => {
      const k = v.karte;
      k.addEventListener("pointerenter", e => { if (e.pointerType === "touch") return;
        if (v.ein.p < .02) { const q = randPunkt(k, e); v.ax = q.x; v.ay = q.y; verlaufBauen(v); }
        an(v, true); });
      k.addEventListener("pointerleave", e => { if (e.pointerType === "touch") return; an(v, false); });
      k.addEventListener("focusin", () => { if (v.ein.p < .02) { v.ax = v.ay = null; verlaufBauen(v); } an(v, true); });
      k.addEventListener("focusout", e => { if (!k.contains(e.relatedTarget)) an(v, false); });
    });
    if (matchMedia("(hover: none)").matches) { const io2 = new IntersectionObserver(es => es.forEach(e => {
        const v = kartenV.find(q => q.karte === e.target); if (!v) return; v.ax = v.ay = null; verlaufBauen(v); an(v, e.isIntersecting); }),
      { rootMargin: "-38% 0px -38% 0px" }); kartenV.forEach(v => io2.observe(v.karte)); }
  };
  const kopfKnopf = () => document.querySelectorAll(".nav-kontakt").forEach(k => {
    ["pointerenter", "pointerleave"].forEach(ev => k.addEventListener(ev, e => {
      if (e.pointerType === "touch") return;
      const q = randPunkt(k, e), r = k.getBoundingClientRect();
      k.classList.add("springt"); k.style.setProperty("--mx", (q.x * r.width).toFixed(0) + "px"); k.style.setProperty("--my", (q.y * r.height).toFixed(0) + "px");
      void k.offsetWidth; k.classList.remove("springt");
      k.classList.toggle("voll", ev === "pointerenter"); }));
  });
  kopfKnopf();
  let nachWelt = () => {};
  const weltSetzen = (n, still) => {
    n = n === "2" ? "2" : "1";
    if (!still) { H.classList.add("welt-wechsel"); setTimeout(() => H.classList.remove("welt-wechsel"), 800); }
    H.setAttribute("data-welt", n);
    document.querySelectorAll(".welten button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.welt === n)));
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = n === "2" ? "#EBE2D2" : "#FFFFFF";
    zuegeNeu();
    try { const u = new URL(location.href); if (n === "2") u.searchParams.set("welt", "2"); else u.searchParams.delete("welt"); history.replaceState(null, "", u); } catch (e) {}
    if (document.fonts) document.fonts.ready.then(() => { alleBauen(); nachWelt(); }); else { alleBauen(); nachWelt(); }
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
  mqBreit.addEventListener("change", () => { menue(false); alleBauen(); if (!bewegt) stillZeichnen(); });
  if (!bewegt) {
    const still = () => { alleBauen(); stillZeichnen(); };
    still(); document.fonts && document.fonts.ready.then(still); addEventListener("load", still);
    nachWelt = still;
    karten(); zuegeStart(null); werkstatt(null);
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
    alleBauen();
    const wv = verlaufVon("warum"); if (wv) wv.schrift = schriftPunkte([...document.querySelectorAll(".haltung .wm"), warumUeber], wv.c);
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
  const breitNav = innerWidth >= 1100;
  gsap.fromTo(breitNav ? ".nav .wortmarke, .nav li:not(.nav-kontakt-li)" : ".nav .wortmarke, .menue-knopf", { y: -18, opacity: 0 },
    { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: .07, delay: .15, clearProps: "transform" });
  gsap.fromTo(breitNav ? ".nav-kontakt-li" : ".nav-kontakt-kopf", { x: 46, opacity: 0, scale: .86 },
    { x: 0, opacity: 1, scale: 1, duration: 1.25, ease: "back.out(1.5)", delay: .62, clearProps: "transform" });
  const tl = gsap.timeline({ delay: .2, onStart: () => { eckeStart = performance.now() + 250; },
    onComplete: () => { heroAuf.forEach(el => { el.style.opacity = ""; el.style.transform = ""; }); geladen = true; } });
  tl.fromTo(".hero-person img", { opacity: 0, yPercent: 8 }, { opacity: 1, yPercent: 0, duration: 1.8, ease: "expo.out" }, 0)
    .to(".hero-titel .we", { y: 0, yPercent: 0, duration: 1.4, ease: "expo.out", stagger: .07 }, .25)
    .fromTo(".hero-inhalt .hero-auf", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: "expo.out", stagger: .1 }, .85);
  gsap.set(".hero-titel .we", { y: 0, yPercent: 140 });
  if (scrollY > 40) { tl.progress(1); eckeStart = -1e9; }
  const ansatzV = verlaufVon("ansatz"), kontaktV = verlaufVon("kontakt");
  ScrollTrigger.create({ trigger: ".ansatz", start: "top bottom", end: "top 15%",
    onUpdate: s => { ansatzZiel.rein = s.progress; }, onRefresh: s => { ansatzZiel.rein = s.progress; } });
  ScrollTrigger.create({ trigger: ".ansatz", start: "top top", end: "bottom bottom",
    onUpdate: s => { ansatzZiel.raus = ansatzV && ansatzV.g && ansatzV.g.ny ? glatt(.86, .97, s.progress) : 0; },
    onRefresh: s => { ansatzZiel.raus = ansatzV && ansatzV.g && ansatzV.g.ny ? glatt(.86, .97, s.progress) : 0; } });
  if (kontaktV) ScrollTrigger.create({ trigger: ".kontakt", start: "top bottom", end: "top 25%",
    onUpdate: s => { kontaktV.ein.ziel = s.progress; }, onRefresh: s => { kontaktV.ein.ziel = s.progress; } });
  const aufKoralle = el => !!el.closest(".ueber-kopf");
  document.querySelectorAll("[data-zeilen]").forEach(el => { if (aufKoralle(el)) return; ScrollTrigger.create({ trigger: el, start: "top 88%", once: true,
    onEnter: () => gsap.to(el.querySelectorAll(".zl > span"), { y: 0, duration: 1.3, ease: "expo.out", stagger: .11 }) }); });
  ScrollTrigger.batch([...document.querySelectorAll("[data-auf]")].filter(el => !aufKoralle(el)), { start: "top 90%", once: true,
    onEnter: els => { els.forEach(e => e.classList.add("da")); gsap.fromTo(els, { opacity: 0, y: 30, filter: "blur(6px)" },
      { opacity: 1, y: 0, filter: "none", duration: 1.2, ease: "expo.out", stagger: .09, clearProps: "filter" }); } });
  const ueberV = verlaufVon("ueber");
  if (ueberV) {
    const rein = s => { ueberV.ein.ziel = Math.max(ueberV.ein.ziel, s.progress); };
    ScrollTrigger.create({ trigger: ".ueber", start: "top bottom", end: "top 45%", onUpdate: rein, onRefresh: rein });
    const kopfEls = [...document.querySelectorAll(".ueber-kopf .ueberzeile, .ueber-kopf .zl")];
    const zeigen = () => {
      if (ueberV.ein.p < .9 || !ueberV.sicht || tiefste(ueberV, schriftPunkte(kopfEls, ueberV.c)) < .93) return;
      gsap.ticker.remove(zeigen);
      gsap.fromTo(".ueber-kopf .ueberzeile", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.2, ease: "expo.out" });
      gsap.to(".ueber-kopf .zl > span", { y: 0, duration: 1.3, ease: "expo.out", stagger: .11, delay: .08 });
    };
    gsap.ticker.add(zeigen);
  }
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
  const stEl = document.querySelector(".stimmen"), stSpur = stEl.querySelector(".stimmen-spur"), stJetzt = stEl.querySelector(".sz-jetzt");
  const stFig = [...stSpur.querySelectorAll(".stimme")];
  const st = { ziel: 0, p: 0, v: 0, halte: [0], sicht: false, neig: 0, i: -1 };
  const stZeichnen = () => {
    if (!mqBreit.matches) { if (stSpur._t) { stSpur.style.transform = ""; stSpur._t = ""; } return; }
    const N = st.halte.length - 1; if (N < 1) return;
    const t = klemm((st.p - .08) / .84) * N, i = Math.min(N - 1, Math.floor(t)), f = sinus(klemm((t - i - .14) / .72));
    const x = lerp(st.halte[i], st.halte[i + 1], f);
    setze(stSpur, `translate3d(${x.toFixed(1)}px,0,0) skewX(${st.neig.toFixed(2)}deg)`);
    const nah = klemm(Math.round(t), 0, N); if (nah !== st.i) { st.i = nah; stJetzt.textContent = String(nah + 1).padStart(2, "0"); }
  };
  const stMessen = () => { stEl.style.setProperty("--innen", H.clientWidth + "px"); st.halte = stFig.map(f => -f.offsetLeft); stZeichnen(); };
  ScrollTrigger.create({ trigger: stEl, start: "top top", end: "bottom bottom", onUpdate: s => { st.ziel = s.progress; }, onRefresh: s => { st.ziel = s.progress; } });
  ScrollTrigger.create({ trigger: stEl, start: "top bottom", end: "bottom top", onToggle: s => { st.sicht = s.isActive; } });
  gsap.ticker.add((t, dms) => {
    const dt = Math.min(.05, dms / 1000); feder(st, 90, dt);
    const nz = -klemm(tempo / 40, -1, 1) * 6; st.neig += (nz - st.neig) * (1 - Math.exp(-dt * 6)); if (Math.abs(st.neig) < .005) st.neig = 0;
    if (st.sicht) stZeichnen();
  });
  stMessen(); addEventListener("resize", stMessen); ScrollTrigger.addEventListener("refresh", stMessen); mqBreit.addEventListener("change", stMessen);
  if (fein) document.querySelectorAll(".magnet").forEach(el => {
    const qx = gsap.quickTo(el, "x", { duration: .6, ease: "power3.out" }), qy = gsap.quickTo(el, "y", { duration: .6, ease: "power3.out" });
    el.addEventListener("pointermove", e => { const r = el.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * .3); qy((e.clientY - r.top - r.height / 2) * .35); });
    el.addEventListener("pointerleave", () => { gsap.to(el, { x: 0, y: 0, duration: 1.1, ease: "elastic.out(1, .4)", overwrite: true }); });
  });
  werkstatt(lenis);
  formular();
  document.fonts && document.fonts.ready.then(() => { ScrollTrigger.refresh(); messen(); });
  addEventListener("load", () => { ScrollTrigger.refresh(); messen(); });
  function werkstatt(len) {
    if (!lokal || !/[?&]werkstatt\b/.test(location.search) || window.parent === window) return;
    WK.aktiv = true;
    const haupt = n => n === "angebot" ? kartenV[0] : verlaufVon(n);
    const nachBau = n => { VL.filter(v => v.name === n).forEach(v => { v.cfg = CFG[n]; verlaufBauen(v); }); if (!bewegt) stillZeichnen(); };
    const oben = el => el.getBoundingClientRect().top + scrollY;
    const zielY = n => {
      if (n === "kopf") return 0;
      if (n === "warum") return bewegt ? auftakt.top + auftakt.lauf * Math.min(auftakt.sch, AUF.leer[1] + .04) / auftakt.sch : oben(document.querySelector(".warum"));
      if (n === "ansatz") { const el = document.querySelector(".ansatz"); return bewegt ? oben(el) + (el.offsetHeight - innerHeight) * .5 : oben(el); }
      if (n === "angebot") return oben(document.querySelector(".karte")) - Math.max(80, innerHeight * .12);
      if (n === "ueber") { const el = document.querySelector(".ueber"); return oben(el) - Math.max(0, (innerHeight - el.offsetHeight) / 2); }
      const el = document.querySelector(".kontakt"); return oben(el) + el.offsetHeight - innerHeight;
    };
    const hellVon = el => { const m = getComputedStyle(el).color.match(/[\d.]+/g); return !!m && +m[0] > 200 && +m[1] > 200 && +m[2] > 200; };
    const schrift = v => { const sek = v.karte || v.c.closest("section"); if (!sek) return [];
      return [...sek.querySelectorAll("h1,h2,h3,p,label,blockquote,figcaption,.knopf,input,textarea")].filter(el => {
        let o = 1; for (let e = el; e && o > .05; e = e.parentElement) o *= +getComputedStyle(e).opacity;
        return getComputedStyle(el).visibility !== "hidden" && o > .05 && el.getClientRects().length && !el.closest("[aria-hidden=true]"); })
        .flatMap(el => { const hell = !el.matches(".knopf, .knopf *") && hellVon(el);
          if (/input|textarea/i.test(el.tagName)) return [{ r: el.getBoundingClientRect(), hell }];
          const rg = document.createRange(); rg.selectNodeContents(el); return [...rg.getClientRects()].map(r => ({ r, hell })); })
        .filter(({ r }) => r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight); };
    const API = {
      namen: NAMEN, standard: klon(STANDARD), bewegt,
      gemerkt: () => cfgBereit,
      werte: n => klon(CFG[n]),
      setze: (n, w) => { CFG[n] = mischen(STANDARD[n], w); nachBau(n); },
      format: fmt,
      atemFest: a => { tWerk = a; if (!bewegt) stillZeichnen(); },
      zwinge: n => { WK.zwinge = n; const k = kartenV[0]; if (!k) return;
        if (n === "angebot") { k.ax = k.ay = null; verlaufBauen(k); k.karte.classList.add("voll"); if (!bewegt) { k.ein.p = 1; stillZeichnen(); } }
        else { k.ein.ziel = 0; k.karte.classList.remove("voll"); if (!bewegt) { k.ein.p = 0; stillZeichnen(); } } },
      gehe: n => { const y = Math.max(0, zielY(n)); if (len) len.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y); API.zwinge(n); },
      geometrie: n => { const v = haupt(n); if (!v || !v.g) return null; const r = v.c.getBoundingClientRect();
        return { x: r.left, y: r.top, w: r.width, h: r.height, g: { ...v.g }, grenze: v.grenze, fmt: fmt() }; },
      pruefe: n => { const v = haupt(n); if (!v || !v.g) return null; const cr = v.c.getBoundingClientRect(), gross = aeusserste(v);
        const alle = [...gross, ...[0, 1].flatMap(ua => posen(v, 0, ua))]; let max = 0, min = null;
        schrift(v).forEach(({ r, hell }) => { for (let i = 0; i <= 4; i++) for (let j = 0; j <= 2; j++) { const x = r.left - cr.left + r.width * i / 4, y = r.top - cr.top + r.height * j / 2;
          if (hell) alle.forEach(p => { const d = deckkraftBei(v, p, x, y); min = min === null ? d : Math.min(min, d); });
          else gross.forEach(p => { max = Math.max(max, deckkraftBei(v, p, x, y)); }); } });
        return { grenze: v.grenze, text: max, weiss: min }; }
    };
    window.PulsWerkstatt = API;
  }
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
