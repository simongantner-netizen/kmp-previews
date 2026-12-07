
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
  const hex = h => [1, 3, 5].map(i => parseInt(h.trim().slice(i, i + 2), 16));
  const rgb = c => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  const mischF = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const verlauf = (fs, t) => { t = klemm(t) * (fs.length - 1); const i = Math.min(fs.length - 2, Math.floor(t)); return mischF(fs[i], fs[i + 1], t - i); };
  let BLAU = [];
  const farbenLesen = () => { BLAU = getComputedStyle(H).getPropertyValue("--feld").split(",").filter(Boolean).map(hex);
    if (BLAU.length < 4) BLAU = ["#0A2A9E", "#0B3FD0", "#14C4E4", "#4FDCEC"].map(hex); };
  farbenLesen();
  const WARM = ["#B8321F", "#E9573F", "#F18D46", "#FFD0A0"].map(hex);
  const TUERKIS = ["#0E9CC0", "#14C4E4", "#5FE3EE", "#C2F5F9"].map(hex);
  const HELL = ["#0B3FD0", "#14C4E4", "#5FE3EE", "#C2F5F9"].map(hex);
  const WEISS = [[255, 255, 255], [255, 255, 255], [255, 255, 255], [255, 255, 255]];
  const enden = (fs, v) => [verlauf(fs, v * .3), verlauf(fs, .7 + v * .3)];
  const STANDARD = {
    hero:       { n: 19, staerke: 1, deckkraft: .7, x: .5, y: 1.04, b: 1, h: .74, xs: .5, ys: 1.02, bs: 1, hs: .56,
                  neigung: .04, amplitude: 1, wellenlaenge: 1.2, bewegung: .3, tempo: 1, maus: 1 },
    prinzipien: { n: 23, staerke: 1, deckkraft: .7, x: .89, y: .5, b: 1.78, h: 1.16, xs: .5, ys: .5, bs: 1, hs: 1,
                  neigung: .3, amplitude: .54, wellenlaenge: .6, bewegung: .3, tempo: .8, maus: .6 },
    laufbahn:   { n: 15, staerke: 1, deckkraft: .7, x: .82, y: .88, b: 1.16, h: .57, xs: .55, ys: .86, bs: 1.4, hs: .72,
                  neigung: .3, amplitude: .62, wellenlaenge: 1, bewegung: .2, tempo: .7, maus: .8 },
    zahlen:     { n: 21, staerke: 1, deckkraft: .7, x: .15, y: .54, b: 1.5, h: 1.06, xs: .5, ys: .5, bs: 1.6, hs: 1.05,
                  neigung: .3, amplitude: 1.96, wellenlaenge: 1, bewegung: .2, tempo: .7, maus: .8 },
    warum:      { n: 18, staerke: 1, deckkraft: .8, x: .5, y: .5, b: 1, h: .98, xs: .5, ys: .5, bs: 1, hs: .98,
                  neigung: 0, amplitude: .8, wellenlaenge: 1.2, bewegung: .1, tempo: .5, maus: 0 },
    kontakt:    { n: 21, staerke: 1, deckkraft: .7, x: .74, y: 1, b: 1, h: .95, xs: .71, ys: 1, bs: 1, hs: .95,
                  neigung: .3, amplitude: .66, wellenlaenge: 1, bewegung: .2, tempo: .7, maus: .8 }
  };
  const GRENZEN = { n: [3, 60], staerke: [.2, 4], deckkraft: [0, 1], x: [-1, 2], y: [-1, 2], b: [.1, 4], h: [.1, 4],
    xs: [-1, 2], ys: [-1, 2], bs: [.1, 4], hs: [.1, 4], neigung: [-1.5, 1.5], amplitude: [0, 4], wellenlaenge: [.2, 4],
    bewegung: [0, 1.5], tempo: [0, 4], maus: [0, 3] };
  const pruefen = w => { const o = {}; if (!w || typeof w !== "object") return o;
    Object.keys(GRENZEN).forEach(k => { const v = Number(w[k]); if (w[k] !== null && w[k] !== undefined && Number.isFinite(v)) o[k] = klemm(v, ...GRENZEN[k]); });
    return o; };
  const CFG = {};
  Object.keys(STANDARD).forEach(k => { CFG[k] = { ...STANDARD[k] }; });
  const MAUS = { sx: 130, sc: 240, sy: 92, sv: 150, A: 62, Emax: 1.2, feder: 120, abstand: 18, spur: 1, heilen: .45, wachsen: .08, spurMax: 24 };
  let tempo = 0, schub = 0;
  const buehne = { ziel: 0, p: 0, v: 0 };
  const auftakt = { ziel: 0, p: 0, v: 0, top: 0, lauf: 1, sch: 3.2, luecke: 160, breite: 900, raus: 900, pe: 0 };
  const AUF = { offen: [.7, 1.8], ueber: [1.25, 1.65], satz: 1.4, staffel: .85, wort: .4, anker: 2.62, feld: [.3, 1.05], koralle: [.46, 1.3], luecke: [.72, 1.38] };
  const DICKE = .062, DICKE_MIN = 1.3, DICKE_MAX = 3.6;
  const felder = [...document.querySelectorAll("canvas[data-feld]")].map((c, i) => {
    const art = c.dataset.feld, bereich = c.dataset.bereich;
    return { c, x: c.getContext("2d"), art, bereich, cw: 0, ch: 0, w: 0, h: 0, d: 1, sicht: false, gemalt: false,
      zeigen: bewegt && art === "hero" ? 0 : 1, phase: i * 1.7, t: 2 + i * 1.7, hell: c.hasAttribute("data-hell"), weiss: c.hasAttribute("data-weiss"),
      maus: null, spur: [], mk: null, mkSchluessel: "" };
  });
  const feldVon = art => felder.filter(F => F.art === art);
  const heroF = feldVon("hero")[0];
  const K = F => CFG[F.bereich] || STANDARD.hero;
  const boxVon = F => { const k = K(F); return mqBreit.matches ? { x: k.x, y: k.y, b: k.b, h: k.h } : { x: k.xs, y: k.ys, b: k.bs, h: k.hs }; };
  const ro = new ResizeObserver(es => es.forEach(e => { const F = felder.find(f => f.c === e.target); if (!F) return;
    F.cw = e.contentRect.width; F.ch = e.contentRect.height; F.gemalt = false; }));
  const io = new IntersectionObserver(es => es.forEach(e => { const F = felder.find(f => f.c === e.target); if (F) F.sicht = e.isIntersecting; }),
    { rootMargin: "160px 0px" });
  felder.forEach(F => { ro.observe(F.c); io.observe(F.c); });
  const cfgSetzen = (bereich, werte) => {
    if (!STANDARD[bereich]) return;
    CFG[bereich] = { ...STANDARD[bereich], ...pruefen(werte) };
    felder.forEach(F => { if (F.bereich === bereich) { F.gemalt = false; F.mkSchluessel = ""; F.c.style.opacity = CFG[bereich].deckkraft * (F.weiss ? .62 : 1); } });
  };
  Object.keys(STANDARD).forEach(k => cfgSetzen(k, {}));
  const cfgBereit = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? fetch("werkstatt/web-feld.json", { cache: "no-store" }) : Promise.resolve({ ok: false }))
    .then(r => r.ok ? r.json() : {}).catch(() => ({}))
    .then(j => { j = j && typeof j === "object" ? j : {}; Object.keys(STANDARD).forEach(k => { if (j[k]) cfgSetzen(k, j[k]); }); return j; });
  const cfgOderZeit = Promise.race([cfgBereit, new Promise(r => setTimeout(r, 900))]);
  const maskeCanvas = (F, q) => { F.mk = F.mk || document.createElement("canvas");
    const mw = Math.max(8, Math.round(F.w * q)), mh = Math.max(8, Math.round(F.h * q));
    if (F.mk.width !== mw || F.mk.height !== mh) { F.mk.width = mw; F.mk.height = mh; F.mkSchluessel = ""; }
    return F.mk; };
  const unrund = (F, m) => {
    const q = Math.min(1, 200 / Math.max(F.w, F.h)), mk = maskeCanvas(F, q), mw = mk.width, mh = mk.height;
    const schluessel = [m.cx, m.cy, m.R, m.ov, m.dreh, m.ph[0], m.ph[1], m.ph[2], m.innen].map(v => v.toFixed(3)).join("|") + mw;
    if (schluessel !== F.mkSchluessel) {
      F.mkSchluessel = schluessel;
      const k = mk.getContext("2d"), bild = k.createImageData(mw, mh), dd = bild.data;
      const cs = Math.cos(m.dreh), sn = Math.sin(m.dreh), R = m.R * q, cx = m.cx * q, cy = m.cy * q, ov = m.ov, innen = m.innen;
      for (let py = 0; py < mh; py++) for (let px = 0; px < mw; px++) {
        const dx = px + .5 - cx, dy = py + .5 - cy;
        const xe = (dx * cs + dy * sn) / R, ye = (-dx * sn + dy * cs) / R * (1 + ov) / (1 - ov);
        const a = Math.atan2(ye, xe), r = 1 + .075 * Math.sin(2 * a + m.ph[0]) + .05 * Math.sin(3 * a + m.ph[1]) + .025 * Math.sin(5 * a + m.ph[2]);
        const u = klemm((Math.hypot(xe, ye) / r - innen) / (1 - innen));
        dd[(py * mw + px) * 4 + 3] = Math.round(255 * (1 - u * u * (3 - 2 * u)));
      }
      k.putImageData(bild, 0, 0);
    }
    return mk;
  };
  const wolke = (F, b) => {
    const q = .25, mk = maskeCanvas(F, q), mh = mk.height, mw = mk.width;
    const schluessel = [b.cx, b.cy, b.bw, b.bh].map(v => v.toFixed(1)).join("|") + mw + "x" + mh;
    if (schluessel === F.mkSchluessel) return mk;
    F.mkSchluessel = schluessel;
    const k = mk.getContext("2d"); k.clearRect(0, 0, mw, mh);
    const ell = (ux, uy, rx, ry) => { const cx = (b.cx + ux * b.bw) * q, cy = (b.cy + uy * b.bh) * q, RX = rx * b.bw * q, RY = ry * b.bh * q;
      k.save(); k.translate(cx, cy); k.scale(1, RY / RX); const g = k.createRadialGradient(0, 0, RX * .32, 0, 0, RX);
      g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); k.fillStyle = g; k.beginPath(); k.arc(0, 0, RX, 0, Math.PI * 2); k.fill(); k.restore(); };
    const ph = F.phase;
    ell(-.06 + .03 * Math.sin(ph), -.02, .36, .42);
    ell(.15 + .03 * Math.cos(ph), -.1, .27, .34);
    ell(-.2 + .02 * Math.sin(1 + ph), .15, .22, .27);
    return mk;
  };
  const welle = (u, v, t, k, extra) => { const f = 1 / Math.max(.2, k.wellenlaenge), b = Math.max(0, k.bewegung + extra);
    return k.amplitude * (.07 * Math.sin(u * 3.1 * f + v * 1.4 + t * .5) + .04 * Math.sin(u * 5.3 * f - v * 2.6 - t * .33 + 1.3)
      + b * (.035 * Math.sin(u * 8.2 * f + v * 4.1 + t * .8 + 2.2) + .016 * Math.sin(u * 12.5 * f - v * 5.3 - t * 1.05 + .6))); };
  const mausPunkte = F => { const z = F.maus; if (!z || (z.s < .005 && !F.spur.length)) return null;
    const P = F.spur.filter(q => q.s > 0); if (z.s >= .005) P.push({ x: z.px, y: z.py, s: z.s }); return P.length ? P : null; };
  const mausFeld = (F, P, xa, schritt, nS) => {
    if (!F.mE || F.mE.length < nS) { F.mE = new Float64Array(nS + 64); F.mC = new Float64Array(nS + 64); }
    const E = F.mE, C = F.mC, d = F.d, sx2 = (MAUS.sx * d) ** 2, sc2 = (MAUS.sc * d) ** 2, Emax = MAUS.Emax;
    for (let k = 0; k < nS; k++) {
      const px = xa + k * schritt; let S = 0, sw = 0, swy = 0;
      for (let j = 0; j < P.length; j++) { const q = P[j], dx2 = (px - q.x) * (px - q.x);
        S += q.s * Math.exp(-dx2 / sx2); const r = 1 + dx2 / sc2, wc = q.s / (r * r); sw += wc; swy += wc * q.y; }
      E[k] = S / Math.pow(1 + Math.pow(S / Emax, 6), 1 / 6); C[k] = sw > 1e-300 ? swy / sw : 0;
    }
    return E;
  };
  const linien = (F, o, t) => {
    const { x, d } = F, k = K(F), n = Math.max(2, Math.round(k.n)), schritt = Math.max(3, 4 * d);
    const x0 = Math.min(o.cx - o.bw / 2, -schritt), x1 = Math.max(o.cx + o.bw / 2, F.w + schritt);
    const xa = x0 - schritt, nS = Math.ceil((x1 + schritt - xa) / schritt) + 2;
    const P = k.maus > 0 ? mausPunkte(F) : null, E = P ? mausFeld(F, P, xa, schritt, nS) : null, C = F.mC;
    const st = Math.max(1, k.maus * .9), sy = MAUS.sy * d * st, sv2 = (MAUS.sv * d * st) ** 2, A = MAUS.A * d * k.maus, L = o.luecke;
    if (!F.pts || F.pts.length < nS * 2) F.pts = new Float64Array(nS * 2 + 128);
    const pts = F.pts;
    const abstand = o.spread * o.bh / Math.max(1, n - 1);
    x.globalCompositeOperation = "source-over"; x.lineCap = x.lineJoin = "round";
    x.lineWidth = klemm(abstand * DICKE, DICKE_MIN * d, DICKE_MAX * d) * k.staerke;
    for (let i = 0; i < n; i++) {
      const v = n > 1 ? i / (n - 1) : .5;
      const ka = o.kante ? Math.max(.08, glatt(0, .38, v)) * (1 - .45 * glatt(.86, 1, v)) : 1;
      const alpha = F.zeigen * ka; if (alpha < .005) continue;
      x.globalAlpha = alpha;
      const [ca, cb] = o.farbe(v), g = x.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, rgb(ca)); g.addColorStop(1, rgb(cb)); x.strokeStyle = g; x.beginPath();
      const seite = v < .5 ? -1 : 1, rueck = L ? seite * L.G * (1 - .3 * Math.abs(2 * v - 1)) : 0;
      let m = 0;
      for (let j = 0; j < nS; j++) {
        const px = xa + j * schritt, u = (px - o.cx) / o.bh;
        let y0 = o.cy + ((v - .5) * o.spread + o.amp * welle(u, v, t, k, o.extra || 0) + u * o.neig) * o.bh;
        if (L) { const r = (px - L.mitte) / L.r, r2 = r * r; y0 += rueck / (1 + r2 * r2 * r2); }
        let yy = y0;
        if (E && E[j] > 1e-5) { const dy = y0 - C[j]; yy += A * E[j] * Math.tanh(dy / sy) * Math.exp(-dy * dy / sv2); }
        pts[2 * m] = px; pts[2 * m + 1] = yy; m++;
      }
      if (m < 2) continue;
      x.moveTo(pts[0], pts[1]);
      for (let j = 1; j < m - 1; j++) x.quadraticCurveTo(pts[2 * j], pts[2 * j + 1], (pts[2 * j] + pts[2 * j + 2]) / 2, (pts[2 * j + 1] + pts[2 * j + 3]) / 2);
      x.lineTo(pts[2 * m - 2], pts[2 * m - 1]);
      x.stroke();
    }
    x.globalAlpha = 1;
  };
  const WARUM = { innen: .55, phase: .2, gerade: .07 + .03, wander: .04, stau: .45 };
  const linienWarum = (F, o, t) => {
    const { x, d, w } = F, k = K(F), n = Math.max(2, Math.round(k.n)), schritt = Math.max(3, 4 * d), M = o.M;
    const J = (n - 1) / 2, abstand = o.spread * o.bh / Math.max(1, n - 1), aussen = Math.max(1e-3, J * abstand);
    const f = 1 / Math.max(.2, k.wellenlaenge), wa = klemm(.1 + k.bewegung, 0, .6), ampE = k.amplitude * o.bh;
    const taper = j => WARUM.innen + (1 - WARUM.innen) * j / Math.max(.5, J);
    const lw = klemm(abstand * DICKE, DICKE_MIN * d, DICKE_MAX * d) * k.staerke;
    const R = M.hb + Math.max(80 * d, w * .12) + 1.2 * Math.max(0, F.h - w), bump = dx => { const r = dx / R, r2 = r * r; return 1 / (1 + r2 * r2 * r2); }, be = bump(M.hb);
    const j0 = J - Math.floor(J), fall = j => 1 - WARUM.stau * j * abstand / aussen;
    const ausschlag = ampE * 1.25 * taper(j0) * (WARUM.gerade + wa * WARUM.wander);
    const G0 = Math.max(0, M.hh + M.rand + lw / 2 + ausschlag - j0 * abstand) / (be * fall(j0));
    const wl = Math.min(o.bh, w * .75), xa = -2 * schritt, nS = Math.ceil((w + 4 * schritt) / schritt) + 1;
    if (!F.pts || F.pts.length < nS * 2) F.pts = new Float64Array(nS * 2 + 128);
    const pts = F.pts;
    x.globalCompositeOperation = "source-over"; x.lineCap = x.lineJoin = "round"; x.lineWidth = lw; x.strokeStyle = "#FFFFFF";
    for (let i = 0; i < n; i++) {
      const c = i - J, sg = c < 0 ? -1 : 1, j = Math.abs(c), basis = j * abstand, fj = fall(j), tp = taper(j);
      const alpha = F.zeigen * (1 - .3 * glatt(.6, 1, j / Math.max(.5, J))); if (alpha < .005) continue;
      x.globalAlpha = alpha; x.beginPath();
      for (let m = 0; m < nS; m++) {
        const px = xa + m * schritt, dx = px - M.cx, u = dx / wl;
        const gerade = .07 * Math.cos(3.4 * f * u) * Math.cos(.5 * t + WARUM.phase * j) + .03 * Math.cos(6.3 * f * u) * Math.sin(.37 * t - .25 * j + 1.1);
        const wander = WARUM.wander * Math.sin(4.6 * f * u + .3 * t + .35 * j);
        pts[2 * m] = px;
        pts[2 * m + 1] = M.cy + sg * (basis + o.offen * G0 * bump(dx) * fj) + o.amp * ampE * tp * (sg * gerade + wa * wander) + o.neig * dx;
      }
      x.moveTo(pts[0], pts[1]);
      for (let m = 1; m < nS - 1; m++) x.quadraticCurveTo(pts[2 * m], pts[2 * m + 1], (pts[2 * m] + pts[2 * m + 2]) / 2, (pts[2 * m + 1] + pts[2 * m + 3]) / 2);
      x.lineTo(pts[2 * nS - 2], pts[2 * nS - 1]);
      x.stroke();
    }
    x.globalAlpha = 1;
  };
  const maskieren = (F, mk) => { const x = F.x; x.globalCompositeOperation = "destination-in"; x.imageSmoothingEnabled = true;
    x.drawImage(mk, 0, 0, F.w, F.h); x.globalCompositeOperation = "source-over"; };
  const kopfSchutz = (F, k, verschub) => {
    if (!k || !k.rx) return;
    const x = F.x, d = F.d, cx = (k.x + verschub) * d, cy = k.y * d, rx = k.rx * d, ry = k.ry * d;
    x.save(); x.globalCompositeOperation = "destination-out"; x.translate(cx, cy); x.scale(1, ry / rx);
    const g = x.createRadialGradient(0, 0, rx * .62, 0, 0, rx); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, rx, 0, Math.PI * 2); x.fill(); x.restore();
  };
  const textSchutz = (F, t, staerke) => {
    if (!t || staerke < .01) return;
    const d = F.d, f = 44 * d, x0 = Math.max(0, (t.x0 - 36) * d - f), y0 = t.y0 * d - f, x1 = (t.x1 + 36) * d + f, y1 = t.y1 * d + f;
    const w = Math.max(2, Math.round(x1 - x0)), h = Math.max(2, Math.round(y1 - y0));
    F.ts = F.ts || document.createElement("canvas");
    const schl = [x0, y0, w, h].map(Math.round).join("|");
    if (F.tsSchl !== schl) { F.tsSchl = schl; F.ts.width = w; F.ts.height = h; const k = F.ts.getContext("2d");
      const gv = k.createLinearGradient(0, 0, 0, h); gv.addColorStop(0, "rgba(0,0,0,0)"); gv.addColorStop(f / h, "rgba(0,0,0,1)");
      gv.addColorStop(1 - f / h, "rgba(0,0,0,1)"); gv.addColorStop(1, "rgba(0,0,0,0)"); k.fillStyle = gv; k.fillRect(0, 0, w, h);
      const gh = k.createLinearGradient(0, 0, w, 0); gh.addColorStop(0, x0 > 0 ? "rgba(0,0,0,0)" : "rgba(0,0,0,1)"); gh.addColorStop(Math.min(.45, f / w), "rgba(0,0,0,1)");
      gh.addColorStop(1 - Math.min(.45, f / w), "rgba(0,0,0,1)"); gh.addColorStop(1, "rgba(0,0,0,0)");
      k.globalCompositeOperation = "destination-in"; k.fillStyle = gh; k.fillRect(0, 0, w, h); }
    const x = F.x; x.save(); x.globalCompositeOperation = "destination-out"; x.globalAlpha = .92 * staerke; x.drawImage(F.ts, x0, y0); x.restore();
  };
  const buehnenZustand = st => ({
    extra: lerp(.12, 0, glatt(.02, .27, st)),
    amp: 1 + .35 * glatt(.3, .5, st) - .45 * glatt(.6, .92, st),
    tempo: 1 + .5 * glatt(.3, .5, st) - .6 * glatt(.6, .92, st),
    spread: lerp(1.4, 1.1, glatt(.6, .95, st)),
    R: lerp(.42, .37, glatt(.58, .95, st)), innen: lerp(.34, .5, glatt(.58, .95, st)),
    ov: .11 - .05 * st, dreh: .5 + st * 1.2, ph: [1.7 + st * 2.4, 3.9 - st * 1.7, 2.7 + st * 3.2],
    farbe: v => { const a = klemm((st - (.25 + v * .12)) / .07), b = klemm((st - (.58 + v * .12)) / .07);
      const fs = BLAU.map((c, i) => mischF(mischF(c, WARM[i], a), TUERKIS[i], b)); return enden(fs, v); }
  });
  const heroFig = document.querySelector(".hero-person"), heroSekt = document.querySelector(".hero");
  const heroMass = { kopf: null, text: null }, heroUnter = document.querySelector(".hero-unter"), heroInhalt = document.querySelector(".hero-inhalt");
  const heroMessen = () => { if (!heroSekt.offsetHeight) return;
    const fl = heroFig.offsetLeft, ft = heroFig.offsetTop, fw = heroFig.offsetWidth, fh = heroFig.offsetHeight;
    heroMass.kopf = { x: fl + fw * .52, y: ft + fh * .2, rx: Math.max(fw * .45, fh * .25), ry: fh * .38 };
    const tx = heroInhalt.offsetLeft + heroUnter.offsetLeft, ty = heroInhalt.offsetTop + heroUnter.offsetTop;
    const rs = [...(() => { const r = document.createRange(); r.selectNodeContents(heroUnter); return r.getClientRects(); })()];
    const breite = rs.length ? Math.max(...rs.map(r => r.width)) : heroUnter.offsetWidth;
    heroMass.text = { x0: tx, y0: ty, x1: tx + breite, y1: ty + heroUnter.offsetHeight };
    felder.forEach(F => { F.gemalt = false; }); };
  const warumFeld = document.querySelector('canvas[data-feld="warum"]'), haltungEl = document.querySelector(".haltung");
  const warumMass = { ok: false, cx: 0, cy: 0, hb: 0, hh: 0, rand: 0 };
  const warumMessen = () => { if (!warumFeld || !warumFeld.offsetHeight) return;
    const c = warumFeld.getBoundingClientRect(), u = document.querySelector(".warum-ueber").getBoundingClientRect();
    let ks = [...haltungEl.querySelectorAll(".wm")].map(e => e.getBoundingClientRect());
    if (!ks.length) { const rg = document.createRange(); rg.selectNodeContents(haltungEl); ks = [...rg.getClientRects()]; }
    ks = ks.filter(q => q.width > 1); if (!ks.length) return;
    const l = Math.min(u.left, ...ks.map(q => q.left)), r = Math.max(u.right, ...ks.map(q => q.right));
    const o = Math.min(u.top, ...ks.map(q => q.top)), un = Math.max(...ks.map(q => q.bottom));
    warumMass.cx = (l + r) / 2 - c.left; warumMass.cy = (o + un) / 2 - c.top; warumMass.hb = (r - l) / 2; warumMass.hh = (un - o) / 2;
    warumMass.rand = Math.max(22, c.height * .03); warumMass.ok = true;
    felder.forEach(F => { if (F.art === "warum") F.gemalt = false; }); };
  addEventListener("resize", warumMessen); addEventListener("load", warumMessen); document.fonts && document.fonts.ready.then(warumMessen);
  heroMessen(); addEventListener("resize", heroMessen); addEventListener("load", heroMessen); document.fonts && document.fonts.ready.then(heroMessen);
  const zeichnen = (F, t) => {
    const { x, w, h } = F;
    x.clearRect(0, 0, w, h);
    const k = K(F), B = boxVon(F);
    if (F.art === "hero") {
      const s = bewegt ? auftakt.p * auftakt.sch : 0, m = glatt(AUF.feld[0], AUF.feld[1], s), o = sinus((s - AUF.offen[0]) / (AUF.offen[1] - AUF.offen[0]));
      const b = { cx: w * lerp(B.x, .5, m), cy: h * lerp(B.y, .5, m), bw: w, bh: h * lerp(B.h, .98, m) };
      const luecke = o > 0 ? { G: auftakt.luecke * F.d * o, mitte: w / 2, r: auftakt.breite * F.d / 2 + w * .12 } : null;
      linien(F, { ...b, spread: lerp(1.3, 1.06, m), neig: lerp(k.neigung, .03, m), amp: (1 + .4 * schub) * lerp(1, .75, m), extra: .3 * schub,
        farbe: v => enden(BLAU, lerp(v, .4 + .6 * v, m)), luecke, kante: true }, t);
      kopfSchutz(F, heroMass.kopf, bewegt ? auftakt.pe * auftakt.raus : 0);
      textSchutz(F, heroMass.text, 1 - glatt(.046, .368, s));
    } else if (F.art === "anschnitt") {
      const b = { cx: w * B.x, cy: h * B.y, bw: w * B.b, bh: h * B.h };
      linien(F, { ...b, spread: 1.3, neig: k.neigung, amp: 1 + .35 * schub, extra: .3 * schub, farbe: v => enden(F.weiss ? WEISS : F.hell ? HELL : BLAU, v) }, t);
      maskieren(F, wolke(F, b));
    } else if (F.art === "warum") {
      const s = bewegt ? auftakt.p * auftakt.sch : 9, o = sinus((s - AUF.luecke[0]) / (AUF.luecke[1] - AUF.luecke[0])), M = warumMass, d = F.d;
      const Md = M.ok ? { cx: M.cx * d, cy: M.cy * d, hb: M.hb * d, hh: M.hh * d, rand: M.rand * d } : { cx: w / 2, cy: h / 2, hb: w * .4, hh: h * .2, rand: 22 * d };
      linienWarum(F, { bh: h * B.h, spread: 1.06, neig: k.neigung, amp: 1 + .25 * schub, offen: o, M: Md }, t);
    } else if (F.art === "buehne") {
      const st = bewegt ? buehne.p : .22, z = buehnenZustand(st), m = Math.min(w, h * 1.08), cx = w * (B.x - .04 * st), cy = h * B.y;
      linien(F, { cx, cy, bw: m * 1.5 * B.b, bh: m * B.h, spread: z.spread, neig: k.neigung, amp: z.amp * (1 + .35 * schub), extra: z.extra + .3 * schub, farbe: z.farbe }, t);
      maskieren(F, unrund(F, { cx, cy, R: m * z.R * B.b, ov: z.ov, dreh: z.dreh, ph: z.ph, innen: z.innen }));
    }
  };
  const mausSchritt = (F, dt) => {
    const z = F.maus; if (!z) return;
    if (z.cx !== null) { const r = F.c.getBoundingClientRect(), d = F.d || 1; z.x = (z.cx - r.left) * d; z.y = (z.cy - r.top) * d;
      if (z.neu) { z.px = z.x; z.py = z.y; z.lx = z.x; z.ly = z.y; z.neu = false; } }
    const kf = MAUS.feder, c = 2 * Math.sqrt(kf);
    z.vx += ((z.x - z.px) * kf - z.vx * c) * dt; z.px += z.vx * dt;
    z.vy += ((z.y - z.py) * kf - z.vy * c) * dt; z.py += z.vy * dt;
    z.s += ((z.innen ? 1 : 0) - z.s) * (1 - Math.exp(-dt * (z.innen ? 2.6 : 2.2)));
    for (const s of F.spur) { s.alter += dt; s.k *= Math.exp(-dt / (s.weg ? .1 : MAUS.heilen));
      s.s = Math.max(0, s.k * glatt(0, MAUS.wachsen, s.alter) - .0025); }
    F.spur = F.spur.filter(s => s.alter < MAUS.wachsen || s.s > 0);
    const dxs = Math.abs(z.px - z.lx), dd = F.d || 1;
    if (z.s > .05 && dxs > MAUS.abstand * dd) {
      F.spur.push({ x: z.px, y: z.py, k: MAUS.spur * z.s * dxs / (MAUS.sx * dd * 1.7725), s: 0, alter: 0, weg: false }); z.lx = z.px; z.ly = z.py;
      let lebend = F.spur.filter(s => !s.weg).length;
      for (const s of F.spur) { if (lebend <= MAUS.spurMax) break; if (!s.weg) { s.weg = true; lebend--; } }
      if (F.spur.length > 2 * MAUS.spurMax) F.spur.shift(); }
  };
  const mausAn = (F, flaeche) => {
    if (!fein || !F || !flaeche) return;
    F.maus = { cx: null, cy: null, x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, lx: 0, ly: 0, s: 0, innen: false, neu: true };
    flaeche.addEventListener("pointermove", e => { const z = F.maus; z.cx = e.clientX; z.cy = e.clientY;
      const r = F.c.getBoundingClientRect(); z.innen = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (z.s < .01 && z.innen) z.neu = true; });
    flaeche.addEventListener("pointerleave", () => { F.maus.innen = false; });
  };
  let letzt = performance.now(), nachSchleife = null, koralleR = 0, koralleVoll = false;
  const feder = (o, kf, dt, z = .98) => { const c = 2 * Math.sqrt(kf) * z; o.v += ((o.ziel - o.p) * kf - o.v * c) * dt; o.p += o.v * dt;
    if (Math.abs(o.ziel - o.p) < 1e-4 && Math.abs(o.v) < 1e-4) { o.p = o.ziel; o.v = 0; } };
  const schleife = () => {
    const jetzt = performance.now(), dt = Math.min(.05, (jetzt - letzt) / 1000); letzt = jetzt;
    const sZiel = klemm(Math.abs(tempo) / 42); schub += (sZiel - schub) * (1 - Math.exp(-dt * (sZiel > schub ? 6 : 1.6)));
    tempo *= Math.exp(-dt * 4);
    if (bewegt) { feder(buehne, 90, dt); feder(auftakt, 60, dt, 1); }
    const zTempo = bewegt ? buehnenZustand(buehne.p).tempo : 1;
    for (const F of felder) {
      if (bewegt) F.t += dt * (.85 + 2 * schub) * K(F).tempo * (F.art === "buehne" ? zTempo : 1);
      if (F.maus && (F.sicht || F.maus.s > .01)) mausSchritt(F, dt);
    }
    if (nachSchleife) nachSchleife(dt);
    for (const F of felder) {
      if (!F.cw || !F.ch) continue;
      if (!F.sicht && F.gemalt) continue;
      if (bewegt && F.gemalt && ((F.art === "hero" && koralleVoll) || (F.art === "warum" && koralleR <= 0))) continue;
      if (F.c.checkVisibility && !F.c.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && F.gemalt) continue;
      const d = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(F.cw * d), h = Math.round(F.ch * d);
      if (F.c.width !== w || F.c.height !== h) { F.c.width = w; F.c.height = h; F.mkSchluessel = ""; }
      F.w = w; F.h = h; F.d = d;
      zeichnen(F, F.t); F.gemalt = true;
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
  const knoepfe = () => document.querySelectorAll(".knopf.koralle, .knopf.weiss").forEach(k => ["pointerenter", "pointerleave"].forEach(ev =>
    k.addEventListener(ev, e => { if (e.pointerType === "touch") return;
      const r = k.getBoundingClientRect();
      k.classList.add("springt");
      k.style.setProperty("--mx", `${klemm(e.clientX - r.left, 0, r.width).toFixed(0)}px`); k.style.setProperty("--my", `${klemm(e.clientY - r.top, 0, r.height).toFixed(0)}px`);
      void getComputedStyle(k, "::before").clipPath; k.classList.remove("springt"); k.classList.toggle("gefuellt", ev === "pointerenter"); })));
  knoepfe();
  let nachWelt = () => {};
  const weltSetzen = (n, still) => {
    n = n === "2" ? "2" : "1";
    if (!still) { H.classList.add("welt-wechsel"); setTimeout(() => H.classList.remove("welt-wechsel"), 800); }
    H.setAttribute("data-welt", n);
    document.querySelectorAll(".welten button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.welt === n)));
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = n === "2" ? "#EBE2D2" : "#FFFFFF";
    farbenLesen(); felder.forEach(F => { F.gemalt = false; }); zuegeNeu();
    try { const u = new URL(location.href); if (n === "2") u.searchParams.set("welt", "2"); else u.searchParams.delete("welt"); history.replaceState(null, "", u); } catch (e) {}
    if (document.fonts) document.fonts.ready.then(() => { heroMessen(); nachWelt(); }); else { heroMessen(); nachWelt(); }
  };
  weltSetzen(H.getAttribute("data-welt"), true);
  document.querySelectorAll(".welten button").forEach(b => b.addEventListener("click", () => weltSetzen(b.dataset.welt)));
  let springen = y => scrollTo(0, y);
  const imRahmen = /[?&]werkstatt\b/.test(location.search) && window.parent !== window;
  const bereichZiel = (bereich, schritt) => {
    const oben = el => el.getBoundingClientRect().top + scrollY;
    if (bereich === "hero") return 0;
    if (bereich === "prinzipien") { const a = document.querySelector(".ansatz"), weg = Math.max(0, a.offsetHeight - innerHeight);
      return oben(a) + (weg ? weg * klemm((+schritt || 0) / 3 + 1 / 6) : 0); }
    if (bereich === "laufbahn") { const z = document.querySelector(".zeit"), weg = Math.max(0, z.offsetHeight - innerHeight); return oben(z) + weg * .42; }
    if (bereich === "zahlen") return oben(document.querySelector(".beleg"));
    if (bereich === "kontakt") { const k = document.querySelector(".kontakt"); return oben(k) + Math.max(0, k.offsetHeight - innerHeight); }
    return 0;
  };
  const KEY = new URLSearchParams(location.search).get("k");
  if (imRahmen) {
    H.classList.add("im-rahmen");
    addEventListener("message", e => {
      if (e.origin !== location.origin) return;
      const m = e.data || {};
      if (!KEY || m.k !== KEY) return;
      if (m.typ === "werte") cfgSetzen(m.bereich, m.werte);
      else if (m.typ === "gehe") springen(bereichZiel(m.bereich, m.schritt));
      else if (m.typ === "welt") weltSetzen(String(m.welt), true);
    });
    cfgBereit.then(j => window.parent.postMessage({ typ: "bereit", k: KEY, standard: STANDARD, grenzen: GRENZEN, gemerkt: j }, location.origin));
  }
  const navR = document.getElementById("nav"), menueKnopf = navR.querySelector(".menue-knopf");
  let menueLenis = null;
  const menue = auf => { navR.classList.toggle("offen", auf); menueKnopf.setAttribute("aria-expanded", String(auf));
    menueKnopf.querySelector(".menue-wort").textContent = auf ? "Schliessen" : "Menü";
    document.body.style.overflow = auf ? "hidden" : ""; if (menueLenis) auf ? menueLenis.stop() : menueLenis.start(); };
  menueKnopf.addEventListener("click", () => menue(!navR.classList.contains("offen")));
  navR.querySelectorAll("nav a").forEach(a => a.addEventListener("click", () => menue(false)));
  addEventListener("keydown", e => { if (e.key === "Escape" && navR.classList.contains("offen")) { menue(false); menueKnopf.focus(); } });
  mqBreit.addEventListener("change", () => { menue(false); felder.forEach(F => { F.gemalt = false; }); });
  if (!bewegt) {
    const still = () => requestAnimationFrame(schleife);
    new ResizeObserver(still).observe(document.body); still();
    document.fonts && document.fonts.ready.then(still);
    cfgBereit.then(still);
    nachWelt = still;
    io.disconnect(); felder.forEach(F => { F.sicht = true; });
    if (imRahmen) addEventListener("message", () => setTimeout(still, 0));
    warumMessen(); karten(); zuegeStart(null);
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
  springen = y => lenis.scrollTo(y, { immediate: true, force: true });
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
  const warumInhalt = document.querySelector(".warum-inhalt"), heroSek = document.querySelector(".hero");
  const person = document.querySelector(".hero-person");
  const auftaktFeld = document.querySelector(".auftakt-feld"); let letztesAus = "", letzteKoralle = "";
  const warumFlaeche = document.querySelector(".warum-flaeche");
  const messen = () => {
    auftakt.raus = innerWidth - person.offsetLeft + 24;
    auftakt.top = auftaktEl.getBoundingClientRect().top + scrollY;
    auftakt.lauf = Math.max(1, auftaktEl.offsetHeight - innerHeight); auftakt.sch = auftakt.lauf / innerHeight;
    const r = warumInhalt.getBoundingClientRect(), hl = document.querySelector(".haltung").getBoundingClientRect();
    auftakt.luecke = (hl.bottom - r.top) / 2 + 26 + innerHeight * .07;
    auftakt.breite = Math.min(innerWidth * .94, hl.width + innerWidth * .08);
    warumMessen();
  };
  messen(); addEventListener("resize", messen); ScrollTrigger.addEventListener("refresh", messen);
  nachWelt = () => { ScrollTrigger.refresh(); messen(); };
  let geladen = false, letzteAuf = "";
  const setze = (el, wert) => { if (el._t !== wert) { el.style.transform = wert; el._t = wert; } };
  nachSchleife = () => {
    auftakt.ziel = klemm((lenis.scroll - auftakt.top) / auftakt.lauf);
    const s = auftakt.p * auftakt.sch;
    auftakt.pe = sinus((s - .02) / .44);
    const aus = glatt(auftakt.sch - .45, auftakt.sch - .02, auftakt.ziel * auftakt.sch).toFixed(3);
    if (aus !== letztesAus) { letztesAus = aus; auftaktFeld.style.setProperty("--aus", aus); }
    if (geladen) {
      heroW.forEach((wm, i) => { const t = aus3((s - .0575 - i * .0276) / .3), wa = wm.firstChild, o = (1 - glatt(.2, .62, t)).toFixed(3);
        setze(wa, `translate3d(0,${(-140 * t).toFixed(2)}%,0)`); if (wa._o !== o) { wa.style.opacity = o; wa._o = o; } });
      const a = glatt(.046, .368, s), auf = `${(1 - a).toFixed(3)}|${(-a * 40).toFixed(1)}`;
      if (auf !== letzteAuf) { letzteAuf = auf; heroAuf.forEach(el => { el.style.opacity = (1 - a).toFixed(3); el.style.transform = `translate3d(0,${(-a * 40).toFixed(1)}px,0)`; }); }
      setze(person, `translate3d(${(auftakt.pe * auftakt.raus).toFixed(1)}px,0,0)`);
      heroSek.style.visibility = s > .69 ? "hidden" : "";
    }
    const kq = glatt(AUF.koralle[0], AUF.koralle[1], s), bw = warumFlaeche.clientWidth, bh = warumFlaeche.clientHeight;
    const R = kq * Math.hypot(bw, bh) * 1.02, kr = R.toFixed(1);
    if (kr !== letzteKoralle) { letzteKoralle = kr; warumFlaeche.style.clipPath = `circle(${kr}px at 0px ${bh}px)`; }
    koralleR = R; koralleVoll = kq >= 1;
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
  const navBreit = mqBreit.matches && innerWidth >= 1100;
  gsap.fromTo(navBreit ? ".nav .wortmarke, .nav li:not(.nav-kontakt-li)" : ".nav .wortmarke, .menue-knopf", { y: -18, opacity: 0 },
    { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: .07, delay: .15, clearProps: "transform" });
  const kk = document.querySelector(".kopf-kontakt");
  const nk = navBreit ? document.querySelector(".nav-kontakt-li") : kk && getComputedStyle(kk).display !== "none" ? kk : null;
  if (nk) {
    const nkPfeil = nk.querySelector("svg");
    gsap.timeline({ delay: .62 })
      .fromTo(nk, { x: 34, opacity: 0, scale: .9 }, { x: 0, opacity: 1, scale: 1, duration: 1.25, ease: "back.out(1.6)", clearProps: "transform" })
      .fromTo(nkPfeil, { x: -6 }, { x: 0, duration: 1.1, ease: "elastic.out(1, .45)", clearProps: "transform" }, .35);
  }
  const tl = gsap.timeline({ delay: .2, onComplete: () => { heroAuf.forEach(el => { el.style.opacity = ""; el.style.transform = ""; }); geladen = true; } });
  tl.fromTo(".hero-person img", { opacity: 0, yPercent: 8 }, { opacity: 1, yPercent: 0, duration: 1.8, ease: "expo.out" }, 0)
    .to(".hero-titel .we", { y: 0, yPercent: 0, duration: 1.4, ease: "expo.out", stagger: .07 }, .25)
    .fromTo(".hero-inhalt .hero-auf", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: "expo.out", stagger: .1 }, .85);
  gsap.set(".hero-titel .we", { y: 0, yPercent: 140 });
  cfgOderZeit.then(() => gsap.to(heroF, { zeigen: 1, duration: 2.2, ease: "power2.out" }));
  if (scrollY > 40) tl.progress(1);
  mausAn(heroF, document.querySelector(".auftakt-klebt"));
  mausAn(feldVon("buehne")[0], document.querySelector(".ansatz-klebt"));
  feldVon("anschnitt").forEach(F => mausAn(F, F.c.closest("section")));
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
  gsap.fromTo(".ansatz-feld-auf", { scale: .94, xPercent: 5 }, { scale: 1, xPercent: 0, ease: "none",
    scrollTrigger: { trigger: ansatz, start: "top bottom", end: "top top", scrub: .8 } });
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
  const stimmenEl = document.querySelector(".stimmen"), stSpur = stimmenEl.querySelector(".stimmen-spur"), stBahn = stimmenEl.querySelector(".stimmen-bahn");
  const stN = stSpur.children.length, st = { ziel: 0, p: 0, v: 0, weg: 0, neig: 0, sicht: false, an: false };
  const stMessen = () => { st.an = mqBreit.matches; st.weg = st.an ? Math.max(0, stSpur.scrollWidth - stBahn.clientWidth) : 0;
    if (!st.an) { stSpur.style.transform = ""; stSpur._t = ""; } };
  ScrollTrigger.create({ trigger: stimmenEl, start: "top top", end: "bottom bottom",
    onUpdate: s2 => { st.ziel = s2.progress; }, onRefresh: s2 => { st.ziel = s2.progress; stMessen(); } });
  ScrollTrigger.create({ trigger: stimmenEl, start: "top bottom", end: "bottom top", onToggle: s2 => { st.sicht = s2.isActive; } });
  gsap.ticker.add((t, dms) => {
    if (!st.an) return;
    const dt = Math.min(.05, dms / 1000); feder(st, 90, dt);
    const nz = -klemm(tempo / 40, -1, 1) * 4; st.neig += (nz - st.neig) * (1 - Math.exp(-dt * 6)); if (Math.abs(st.neig) < .005) st.neig = 0;
    if (!st.sicht) return;
    const N = stN - 1, q = klemm((st.p - .05) / .9) * N, i = Math.min(N - 1, Math.floor(q)), x = (i + glatt(0, .62, q - i)) / N * st.weg;
    setze(stSpur, `translate3d(${(-x).toFixed(1)}px,0,0) skewX(${st.neig.toFixed(2)}deg)`);
  });
  stMessen(); addEventListener("resize", stMessen); mqBreit.addEventListener("change", stMessen);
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
