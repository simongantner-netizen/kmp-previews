
(() => {
  const html = document.documentElement;
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const libs = !!(window.gsap && window.ScrollTrigger && window.Lenis);
  const bewegt = !ruhig && libs;
  if (!bewegt) html.classList.remove("bewegt");
  const VOR = window.VorMalen || [];
  const feineMaus = matchMedia("(pointer: fine)").matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const klemm = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const sanft = k => { k = klemm(k); return k * k * (3 - 2 * k); };
  const TAU = Math.PI * 2;
  const pixel = () => Math.min(devicePixelRatio || 1, 2);
  let FARBE = "#1F3456";
  const leseFarbe = () => { FARBE = (getComputedStyle(html).getPropertyValue("--strich") || "").trim() || "#1F3456"; };
  leseFarbe();
  const rgba = (hex, a) => { const h = hex.replace("#", ""), v = h.length === 3 ? h.split("").map(c => c + c) : h.match(/../g); return `rgba(${v.map(x => parseInt(x, 16)).join(",")},${a.toFixed(3)})`; };
  const strich = (x, x1, y1, x2, y2, farbe, e, lw) => { if (e <= .003) return; const g = x.createLinearGradient(x1, y1, x2, y2); g.addColorStop(0, rgba(farbe, .15 * e)); g.addColorStop(1, rgba(farbe, e));
    x.strokeStyle = g; x.lineWidth = lw; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); };
  const kreuzt = (A, B) => { const o = (ax, ay, bx, by, cx, cy) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    const d1 = o(A[0], A[1], A[2], A[3], B[0], B[1]), d2 = o(A[0], A[1], A[2], A[3], B[2], B[3]), d3 = o(B[0], B[1], B[2], B[3], A[0], A[1]), d4 = o(B[0], B[1], B[2], B[3], A[2], A[3]);
    return d1 * d2 < 0 && d3 * d4 < 0; };
  const kuerzen = (S, f) => { const mx = (S[0] + S[2]) / 2, my = (S[1] + S[3]) / 2; S[0] = mx + (S[0] - mx) * f; S[1] = my + (S[1] - my) * f; S[2] = mx + (S[2] - mx) * f; S[3] = my + (S[3] - my) * f; };
  const zaehle = (seg, fenster) => { let k = 0; for (let i = 0; i < seg.length; i++) for (let j = i + 1; j < Math.min(seg.length, i + 1 + fenster); j++) if (kreuzt(seg[i], seg[j])) k++; return k; };
  const ZAEHLER = window.SchwungZaehler = {};
  const entwirren = (seg, fenster, name) => { const z = ZAEHLER[name] || (ZAEHLER[name] = { bilder: 0, roh: 0, kreuz: 0, kopf: 0 });
    const roh = zaehle(seg, fenster); z.bilder++; z.roh += roh;
    if (!roh || window.SCHWINGUNG_ROH) return;
    for (let runde = 0; runde < 12; runde++) { let frei = true;
      for (let i = 0; i < seg.length; i++) for (let j = i + 1; j < Math.min(seg.length, i + 1 + fenster); j++) if (kreuzt(seg[i], seg[j])) { kuerzen(seg[i], .9); kuerzen(seg[j], .9); frei = false; }
      if (frei) break; }
    z.kreuz += zaehle(seg, fenster); };
  const BAND_VORGABE = { y: null, h: null, amp: .17, wellen: null, phase: .7, lang: .56, anzahl: null, dreh: .72, staerke: .014, deckkraft: 1, tempo: .5, reiten: .9 };
  let ZL = window.ZeitstrahlLagen || {};
  const bandWert = k => { const b = ZL.band && ZL.band[W > 900 ? "quer" : "hoch"]; const v = b && b[k]; return v == null ? BAND_VORGABE[k] : v; };
  const welleLam = cssW => { const n = bandWert("wellen"); return n ? cssW / n : Math.max(760, cssW * 1.05); };
  const welleAmp = sp => bandWert("amp") * (1 + .45 * (sp || 0));
  const welle = (X, off, cssW, cssH, sp) => cssH * welleAmp(sp) * Math.sin(TAU * (X + bandWert("tempo") * off) / welleLam(cssW) + bandWert("phase"));
  const welleSteig = (X, off, cssW, cssH, sp) => cssH * welleAmp(sp) * Math.cos(TAU * (X + bandWert("tempo") * off) / welleLam(cssW) + bandWert("phase")) * TAU / welleLam(cssW);
  const MAUS_DREH = 3.5 * Math.PI / 180, MAUS_LANG = .05, MAUS_KRAFT = .1;
  const bandReserve = cssH => window.ZEITBAND_OHNE_RESERVE ? 0 : Math.ceil(Math.max(0, cssH * welleAmp(.6) + .58 * cssH * bandWert("lang") + Math.max(1.2, cssH * bandWert("staerke")) - cssH / 2) + 3);
  const maleSpur = (c, x, cssW, cssH, o) => {
    const d = pixel(), res = bandReserve(cssH), w = Math.round(cssW * d), h = Math.round((cssH + 2 * res) * d);
    if (!w || !h) return; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; c.style.top = -res + "px"; c.style.height = (cssH + 2 * res) + "px"; }
    zb.res = res;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h);
    const n = bandWert("anzahl"), gap = (n ? cssW / n : Math.max(15, cssH * .07)) * d, lam = welleLam(cssW) * d, Q = cssH * d, lang = Q * bandWert("lang"),
      lw = Math.max(1.2 * d, Q * bandWert("staerke")), dk = bandWert("deckkraft"), drehMax = bandWert("dreh");
    const off = o.off * d, jetzt = o.jetzt * d, breit = Math.max(1, o.breit * d), rand = .06 * w;
    const k0 = Math.floor((-off - lang) / gap), k1 = Math.ceil((w - off + lang) / gap), seg = [];
    for (let k = k0; k <= k1; k++) {
      const X = k * gap, sx = off + X;
      const Y = res * d + Q / 2 + welle(X / d, o.off, cssW, cssH, o.sp) * d, tg = Math.atan(welleSteig(X / d, o.off, cssW, cssH, o.sp));
      const dreh = (.5 + .5 * Math.sin(TAU * X / (lam * 1.3) - .4 - (o.pb || 0))) * drehMax;
      const g = o.q === 1 ? 1 : sanft((jetzt - sx) / breit + .5);
      let e = dk * (.2 + .8 * g) * Math.min(1, sx / rand, (w - sx) / rand); if (e <= .003) continue;
      let a = tg + Math.PI / 2 - dreh, l = lang * (.4 + .6 * g);
      if (o.at != null) { l *= 1 - .08 * (.5 - .5 * Math.cos(o.at - TAU * X / lam)); a += .03 * Math.sin(.8 * o.at - .7 * TAU * X / lam); }
      if (o.hv) { const ddx = o.hv.x * d - sx, ddy = o.hv.y * d - Y, ss = o.hv.s * d, mg = o.hv.i * Math.exp(-(ddx * ddx + ddy * ddy) / (2 * ss * ss));
        if (Math.abs(mg) > .004) { let del = Math.atan2(ddy, ddx) - a; del = ((del + Math.PI / 2) % Math.PI + Math.PI) % Math.PI - Math.PI / 2;
          a += Math.max(-1, Math.min(1, del / MAUS_DREH)) * MAUS_DREH * mg; l *= 1 + MAUS_LANG * mg; e = Math.min(1, e * (1 + MAUS_KRAFT * Math.max(0, mg))); } }
      const dx = Math.cos(a) * l / 2, dy = Math.sin(a) * l / 2;
      seg.push([sx - dx, Y - dy, sx + dx, Y + dy, e]); }
    entwirren(seg, 10, "zeit");
    zb.seg = seg.map(g => [g[0] / d, g[1] / d - res, g[2] / d, g[3] / d - res, g[4]]);
    zb.lw = lw / d;
    x.lineCap = "round";
    for (const [x1, y1, x2, y2, e] of seg) strich(x, x1, y1, x2, y2, FARBE, e, lw);
  };
  const hero = $(".hero"), person = $(".hero-person"), personBild = person && $("img", person), held = $(".held");
  let W = 0, H = 0, HH = 0, heroTop = 0, hoch = false;
  const mass = () => {
    W = html.clientWidth; H = innerHeight; hoch = W <= 900;
    HH = hero ? hero.offsetHeight : H; heroTop = hero ? hero.getBoundingClientRect().top + scrollY : 0;
  };
  mass();
  const teileWoerter = el => {
    if (!el) return [];
    const teile = [];
    el.childNodes.forEach(n => { if (n.nodeType === 3) n.textContent.split(/\s+/).forEach(w => { if (w) teile.push(document.createTextNode(w)); });
      else if (n.nodeType === 1) teile.push(n.cloneNode(true)); });
    el.textContent = "";
    teile.forEach((t, i) => { if (t.nodeName === "BR") { el.appendChild(t); return; }
      const m = document.createElement("span"), w = document.createElement("span"); m.className = "wm"; w.className = "wi";
      w.appendChild(t); m.appendChild(w); el.appendChild(m); if (i < teile.length - 1) el.appendChild(document.createTextNode(" ")); });
    el.classList.add("geteilt");
    return $$(".wi", el);
  };
  function teileLinien(el) {
    if (el._text == null) el._text = el.textContent.replace(/\s+/g, " ").trim();
    el.textContent = "";
    const woerter = el._text.split(" ");
    const spans = woerter.map((w, i) => { const sp = document.createElement("span"); sp.textContent = w; el.appendChild(sp); if (i < woerter.length - 1) el.appendChild(document.createTextNode(" ")); return sp; });
    const zeilen = []; let oben = null;
    spans.forEach(sp => { const t = sp.offsetTop; if (oben === null || t - oben > 2) { zeilen.push([]); oben = t; } zeilen[zeilen.length - 1].push(sp.textContent); });
    el.textContent = "";
    zeilen.forEach((z, i) => { const m = document.createElement("span"), w = document.createElement("span"); m.className = "lz"; w.className = "li"; w.textContent = z.join(" ");
      m.appendChild(w); el.appendChild(m); if (i < zeilen.length - 1) el.appendChild(document.createTextNode(" ")); });
    el.classList.add("geteilt"); el._breite = el.clientWidth;
  }
  function zeigeLinien(el, verz) {
    if (!el.classList.contains("geteilt")) teileLinien(el);
    el.classList.add("an");
    const li = $$(".li", el);
    gsap.fromTo(li, { yPercent: 105, y: 0 }, { yPercent: 0, y: 0, duration: 1.15, ease: "expo.out", stagger: .075, delay: verz || 0, overwrite: true,
      onComplete: () => li.forEach(x => { x.style.transform = ""; }) });
  }
  function linienNeu(erzwingen) {
    $$("[data-linien]").forEach(el => { if (!el.classList.contains("geteilt") || erzwingen || Math.abs(el.clientWidth - el._breite) > 1) teileLinien(el); });
  }
  function belegeFertig() { $$(".beleg").forEach(li => li.classList.add("an")); }
  function zaehleBeleg(li, verz) {
    const wert = $(".beleg-wert", li);
    const ziel = +li.dataset.zaehler, jahr = new Date().getFullYear(), von = li.dataset.von === "jahr" ? jahr : +li.dataset.von;
    const dauer = li.dataset.von === "jahr" ? 2400 : 2100, t0 = performance.now() + verz;
    const schritt = () => {
      const k = klemm((performance.now() - t0) / dauer), e = 1 - Math.pow(1 - k, 3), v = Math.round(von + (ziel - von) * e);
      if (wert.textContent !== String(v)) wert.textContent = String(v);
      if (k < 1) requestAnimationFrame(schritt);
    };
    requestAnimationFrame(schritt);
    setTimeout(() => { wert.textContent = String(ziel); }, verz + dauer + 400);
  }
  function belegeStart() {
    $$(".beleg").forEach(li => { const v = li.dataset.von === "jahr" ? new Date().getFullYear() : +li.dataset.von; $(".beleg-wert", li).textContent = String(v); });
  }
  const woher = $(".woher"), spurEl = $(".zeit-spur"), zeitBand = $(".zeit-band"), zeitC = $("canvas[data-zeitband]"), zeitStift = zeitC && zeitC.getContext("2d");
  const woherPerson = $(".woher-person");
  const LB = $$(".station").map(st => ({ st, jahr: $(".station-jahr", st), voll: $(".jahr-voll", st), innen: $(".jahr-voll > span", st),
    jahrText: ($(".jahr-geist", st) || {}).textContent, unten: $(".station-unten", st), bild: $(".station-bild", st), knopf: $(".station-knopf", st),
    rolle: $(".station-rolle > span", st), satz: $(".station-satz > span", st), text: $(".station-text > span", st), mitte: 0, alt: "" }));
  const zb = { w: 1, h: 1, top: 0, lauf: 1, x0: 0, weg: 1, sticky: false, halt: null, res: 0 };
  let messLeinwand = null; const messKontext = () => (messLeinwand || (messLeinwand = document.createElement("canvas").getContext("2d")));
  const ATEM = { tief: .08, tiefKreis: .16, periode: 6.5, ein: .65 };
  const atemRampe = at => sanft(klemm(at / (TAU * ATEM.ein)));
  const SF = window.StrahlenFormen, LAGEN = window.StrahlenLagen || {};
  const TRAEGER = { kopf: ".hero", warum: ".warum-buehne", ansatz: ".ansatz", angebot: ".angebot", ueber: ".ueber", woher: ".woher-buehne",
    wirkung: ".wirkung", referenzen: ".ref-buehne", stimmen: ".stimmen-buehne", kontakt: ".kontakt", fuss: ".fuss" };
  const STR = !SF ? [] : Object.keys(LAGEN).map(id => {
    const host = $(TRAEGER[id]); if (!host) return null;
    const box = document.createElement("div"); box.className = "strahlen"; box.setAttribute("aria-hidden", "true"); box.dataset.strahlen = id;
    host.prepend(box); host.classList.add("strahlen-traeger");
    return { id, host, box, lage: LAGEN[id], teile: [], an: false, sicht: false, W: 1, H: 1, top: 0, farbe: FARBE, q: { p: bewegt ? 0 : 1, v: 0 }, ziel: bewegt ? 0 : 1,
      gemalt: -1, flash: id === "warum" && bewegt ? { t0: -1, fertig: false, th: { p: 0, v: 0 } } : null };
  }).filter(Boolean);
  let strahlenRuhe = !bewegt;
  const teilNeu = S => { const c = document.createElement("canvas"); S.box.appendChild(c);
    return { c, x: c.getContext("2d"), seg: [], reihe: [], aussen: [], lw: 1, d: 1, ox: 0, oy: 0, dreh: [0, 0], mitte: [0, 0], winkel: 0, kick: 0, ph1: Math.random() * TAU, ph2: Math.random() * TAU, amp: 1, ampS: 0, alt: "" }; };
  const richte = (S, T, el) => {
    const { seg, lw } = SF.striche(el, S.W, S.H), kreis = el.form === "kreis", cx = el.x * S.W, cy = el.y * S.H, M = 80;
    const pad = .25 * Math.max(0, ...seg.map(g => Math.hypot(g[2] - g[0], g[3] - g[1]) / 2)) + 2;
    const kasten = g => [Math.min(g[0], g[2]) - lw - pad, Math.min(g[1], g[3]) - lw - pad, Math.max(g[0], g[2]) + lw + pad, Math.max(g[1], g[3]) + lw + pad];
    const trifft = (k, m) => k[2] > -m && k[0] < S.W + m && k[3] > -m && k[1] < S.H + m;
    const nutz = kreis ? seg : seg.filter(g => trifft(kasten(g), M));
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const g of nutz) { const k = kasten(g); x0 = Math.min(x0, k[0]); y0 = Math.min(y0, k[1]); x1 = Math.max(x1, k[2]); y1 = Math.max(y1, k[3]); }
    if (S.flash) { x0 = -M; y0 = -M; x1 = S.W + M; y1 = S.H + M; }
    else if (!kreis) { x0 = Math.max(x0, -M); y0 = Math.max(y0, -M); x1 = Math.min(x1, S.W + M); y1 = Math.min(y1, S.H + M); }
    if (!nutz.length || x1 <= x0) { T.seg = []; T.c.style.display = "none"; return; }
    T.c.style.display = "";
    x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
    const flaeche = (x1 - x0) * (y1 - y0); let d = pixel(); if (flaeche * d * d > 5e6) d = Math.max(1, Math.sqrt(5e6 / flaeche));
    const cw = Math.max(1, Math.round((x1 - x0) * d)), ch = Math.max(1, Math.round((y1 - y0) * d));
    if (T.c.width !== cw || T.c.height !== ch) { T.c.width = cw; T.c.height = ch; }
    T.c.style.width = (cw / d) + "px"; T.c.style.height = (ch / d) + "px"; T.c.style.left = x0 + "px"; T.c.style.top = y0 + "px";
    T.ox = x0; T.oy = y0; T.d = d; T.lw = lw; T.kreis = kreis; T.form = el.form;
    T.seg = nutz.map(([a, b, c2, e2, al]) => [a - x0, b - y0, c2 - x0, e2 - y0, al]);
    const mid = g => [(g[0] + g[2]) / 2, (g[1] + g[3]) / 2], sicht = T.seg.map(g => { const [mx, my] = mid(g); return mx + x0 >= 0 && mx + x0 <= S.W && my + y0 >= 0 && my + y0 <= S.H; });
    const vis = T.seg.filter((_, i) => sicht[i]);
    T.sichtOben = vis.length ? Math.min(...vis.map(g => Math.min(g[1], g[3]))) + y0 : 0;
    const mm = vis.length ? vis.map(mid).reduce((t, p) => [t[0] + p[0] / vis.length, t[1] + p[1] / vis.length], [0, 0]) : [cx - x0, cy - y0];
    T.mitte = mm; T.form0 = [cx - x0, cy - y0]; T.dreh = kreis ? T.form0 : mm;
    T.c.style.transformOrigin = `${T.dreh[0].toFixed(2)}px ${T.dreh[1].toFixed(2)}px`;
    const weit = Math.max(60, ...vis.map(g => Math.max(Math.hypot(g[0] - mm[0], g[1] - mm[1]), Math.hypot(g[2] - mm[0], g[3] - mm[1]))));
    T.amp = Math.min(1.3, 9 / weit * 180 / Math.PI); T.ampS = Math.min(.008, 4 / weit);
    const n = T.seg.length;
    if (kreis) {
      const wi = T.seg.map(g => { const [mx, my] = mid(g); return Math.atan2(my - T.form0[1], mx - T.form0[0]); });
      const idx = T.seg.map((_, i) => i).filter(i => sicht[i]).sort((a, b) => wi[a] - wi[b]);
      if (idx.length > 1) {
        let luecke = -1, bei = 0;
        idx.forEach((i, k) => { const j = idx[(k + 1) % idx.length], dd = ((wi[j] - wi[i]) % TAU + TAU) % TAU; if (dd > luecke) { luecke = dd; bei = (k + 1) % idx.length; } });
        const bogen = idx.slice(bei).concat(idx.slice(0, bei));
        const rechtsZuerst = mid(T.seg[bogen[0]])[0] >= mid(T.seg[bogen[bogen.length - 1]])[0];
        if (!rechtsZuerst) bogen.reverse();
        T.reihe = new Array(n).fill(1); bogen.forEach((i, k) => { T.reihe[i] = k / (bogen.length - 1); });
      } else T.reihe = new Array(n).fill(0);
    } else {
      const erst = mid(T.seg[0])[0], letzt = mid(T.seg[n - 1])[0], vorwaerts = erst >= letzt;
      T.reihe = T.seg.map((_, i) => n > 1 ? (vorwaerts ? i : n - 1 - i) / (n - 1) : 0);
    }
    T.phase = kreis ? T.seg.map(g => { const [mx, my] = mid(g); return 3 * Math.atan2(my - T.form0[1], mx - T.form0[0]); }) : T.reihe.map(r => TAU * 1.25 * r);
    T.tief = kreis ? ATEM.tiefKreis : ATEM.tief;
    const rand = T.seg.map(g => { const [mx, my] = mid(g), X = mx + x0, Y = my + y0; return Math.min(S.W - X, Y, X, S.H - Y); });
    const ord = rand.map((r, i) => i).sort((a, b) => rand[a] - rand[b]); T.aussen = new Array(n); ord.forEach((i, k) => { T.aussen[i] = n > 1 ? k / (n - 1) : 0; });
    T.alt = "";
  };
  const lageStrahlen = () => {
    for (const S of STR) {
      const els = (hoch ? S.lage.hoch : S.lage.quer) || [];
      S.W = S.host.clientWidth; S.H = S.host.offsetHeight;
      S.an = els.length > 0 && S.W > 0 && S.H > 0; S.box.style.display = S.an ? "" : "none";
      while (S.teile.length > els.length) S.teile.pop().c.remove();
      if (!S.an) continue;
      S.farbe = (getComputedStyle(S.box).getPropertyValue("--strich") || "").trim() || FARBE;
      els.forEach((el, i) => richte(S, S.teile[i] || (S.teile[i] = teilNeu(S)), el));
      const hostTop = S.host.getBoundingClientRect().top + scrollY;
      S.top = hostTop + Math.max(0, Math.min(...S.teile.map(T => T.sichtOben)));
      S.gemalt = -1;
    }
  };
  const FLASH = { staffel: .55, strich: 1.0, flug: .07, dauer: 1.55, winkel: 18 };
  const zurueck = u => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2; };
  const MAUS = { sigma: 80, dreh: MAUS_DREH, lang: MAUS_LANG, kraft: MAUS_KRAFT };
  const mausFein = false && bewegt && matchMedia("(pointer: fine)").matches;
  const abstandRechteck = (px, py, r) => Math.hypot(Math.max(r[0] - px, 0, px - r[2]), Math.max(r[1] - py, 0, py - r[3]));
  const zuHost = (T, lx, ly) => { const t = T.cssTh || 0, k = T.cssSc || 1, [ox, oy] = T.dreh, u = (lx - ox) * k, v = (ly - oy) * k;
    return [T.ox + ox + u * Math.cos(t) - v * Math.sin(t), T.oy + oy + u * Math.sin(t) + v * Math.cos(t)]; };
  const vonHost = (T, hx, hy) => { const t = -(T.cssTh || 0), k = T.cssSc || 1, [ox, oy] = T.dreh, u = hx - T.ox - ox, v = hy - T.oy - oy;
    return [ox + (u * Math.cos(t) - v * Math.sin(t)) / k, oy + (u * Math.sin(t) + v * Math.cos(t)) / k]; };
  const luftZurSchrift = (T, x1, y1, x2, y2, texte, lw) => { let m = 1e9;
    for (let k = 0; k <= 8; k++) { const u = k / 8, [hx, hy] = zuHost(T, x1 + (x2 - x1) * u, y1 + (y2 - y1) * u); for (const r of texte) m = Math.min(m, abstandRechteck(hx, hy, r)); }
    return m - lw / 2 - 16; };
  const mausStrich = (T, x1, y1, x2, y2, e, hv, lw) => {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, ddx = hv.x - mx, ddy = hv.y - my;
    let g = hv.i * Math.exp(-(ddx * ddx + ddy * ddy) / (2 * hv.s * hv.s)) * (window.STRAHLEN_MAUS_STAERKE || 1);
    if (Math.abs(g) < .004) return null;
    const hl = Math.hypot(x2 - x1, y2 - y1) / 2;
    if (!window.STRAHLEN_MAUS_OHNE_SCHUTZ && hv.texte && hv.texte.length) {
      const erlaubt = Math.max(0, luftZurSchrift(T, x1, y1, x2, y2, hv.texte, lw) - 2), proG = hl * (MAUS.lang + 1.25 * MAUS.dreh) + 1;
      g = Math.sign(g) * Math.min(Math.abs(g), erlaubt / proG); }
    let del = Math.atan2(ddy, ddx) - Math.atan2(y2 - y1, x2 - x1); del = ((del + Math.PI / 2) % Math.PI + Math.PI) % Math.PI - Math.PI / 2;
    const rot = Math.max(-1, Math.min(1, del / MAUS.dreh)) * MAUS.dreh * g, f = 1 + MAUS.lang * g, co = Math.cos(rot), si = Math.sin(rot);
    const hx = (x2 - x1) / 2 * f, hy = (y2 - y1) / 2 * f, rx = hx * co - hy * si, ry = hx * si + hy * co;
    return [mx - rx, my - ry, mx + rx, my + ry, Math.min(1, e * (1 + MAUS.kraft * Math.max(0, g)))]; };
  const maleTeil = (S, T, q, fl, th, hv, at) => {
    const mit = window.StrahlenMitschnitt ? (T.mitschnitt = []) : null;
    const x = T.x, d = T.d; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, T.c.width, T.c.height);
    if (!T.seg.length) return;
    x.lineCap = "round"; x.lineWidth = Math.max(d, T.lw * d);
    const co = th ? Math.cos(th) : 1, si = th ? Math.sin(th) : 0, [px, py] = T.form0, W2 = Math.max(S.W, S.H);
    for (let i = 0; i < T.seg.length; i++) {
      let [x1, y1, x2, y2, e] = T.seg[i], f = 1, g = 1, dx = 0, dy = 0;
      if (fl != null) {
        const u = klemm((fl - T.aussen[i] * FLASH.staffel) / FLASH.strich);
        if (u <= 0) continue;
        f = .35 + .65 * (1 - (1 - u) ** 3); g = sanft(u);
        const mx = (x1 + x2) / 2 - T.mitte[0], my = (y1 + y2) / 2 - T.mitte[1], ll = Math.hypot(mx, my) || 1, weg = (1 - (1 - (1 - u) ** 3)) * FLASH.flug * W2;
        dx = mx / ll * weg; dy = my / ll * weg;
      } else if (q < 1) { g = sanft((q * 1.4 - T.reihe[i]) / .4); if (g <= 0) continue; f = .45 + .55 * g; }
      if (at != null) f *= 1 - (T.tief || ATEM.tief) * atemRampe(at) * (.5 - .5 * Math.cos(at - T.phase[i]));
      e *= g; if (e <= .003) continue;
      if (f !== 1) { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; x1 = mx + (x1 - mx) * f; y1 = my + (y1 - my) * f; x2 = mx + (x2 - mx) * f; y2 = my + (y2 - my) * f; }
      x1 += dx; x2 += dx; y1 += dy; y2 += dy;
      if (th) { const r = (X, Y) => [px + (X - px) * co - (Y - py) * si, py + (X - px) * si + (Y - py) * co]; [x1, y1] = r(x1, y1); [x2, y2] = r(x2, y2); }
      if (hv) { const m = mausStrich(T, x1, y1, x2, y2, e, hv, T.lw); if (m) [x1, y1, x2, y2, e] = m; }
      if (mit) mit.push([...zuHost(T, x1, y1), ...zuHost(T, x2, y2), T.lw, i, x1, y1, x2, y2]);
      strich(x, x1 * d, y1 * d, x2 * d, y2 * d, S.farbe, e, x.lineWidth);
    }
  };
  const maleFlaeche = (S, q, fl, th, at) => { for (const T of S.teile) maleTeil(S, T, q, fl, th, null, at); };
  const setzeLage = (T, k) => { if (k !== T.alt) { T.alt = k; T.c.style.transform = k; } };
  const strahlenStill = () => { for (const S of STR) { if (!S.an) continue; maleFlaeche(S, 1, null, 0); S.gemalt = 1; for (const T of S.teile) setzeLage(T, ""); } };
  window.StrahlenSeite = { STR, zuHost, maus: mausFein, ruhe: an => { strahlenRuhe = !!an; if (an) strahlenStill(); }, neu: () => { lageStrahlen(); if (strahlenRuhe) strahlenStill(); } };
  const refWorte = () => {
    const ctx = document.createElement("canvas").getContext("2d");
    $$(".ref-wort").forEach(svg => {
      const t = $("text", svg); if (!t) return; const cs = getComputedStyle(t);
      ctx.font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
      const m = ctx.measureText("H"), auf = m.actualBoundingBoxAscent || 72;
      let lang = 0; try { lang = t.getComputedTextLength(); } catch (e) { lang = 0; }
      if (!lang) return;
      const ls = parseFloat(cs.letterSpacing) || 0, breite = lang - Math.max(0, ls);
      svg.setAttribute("viewBox", `0 ${(80 - auf).toFixed(2)} ${breite.toFixed(2)} ${auf.toFixed(2)}`);
      const ar = breite / auf; svg.style.aspectRatio = ar.toFixed(4); svg.style.setProperty("--ref-w", `calc(var(--ref-h) * ${ar.toFixed(4)})`);
    });
  };
  refWorte();
  const refSek = $(".referenzen"), refBuehne = $(".ref-buehne"), refKopf = $(".ref-kopf"), refLogos = $$(".ref-logo");
  const RF = refLogos.map(l => ({ l, rx: 0, ry: 0, rs: 1, soloH: 1, alt: "" }));
  const rs = { an: false, sicht: false, top: 0, lauf: 1, p: { p: 0, v: 0 }, g: { p: 0, v: 0 }, gz: 0 };
  const lageRef = () => {
    if (!refSek || !refBuehne) return;
    rs.an = bewegt && getComputedStyle(refBuehne).position === "sticky";
    RF.forEach(o => { o.l.style.width = ""; o.alt = ""; });
    if (!rs.an) { RF.forEach(o => { o.l.style.transform = ""; o.l.style.opacity = ""; }); return; }
    rs.top = refSek.getBoundingClientRect().top + scrollY; rs.lauf = Math.max(1, refSek.offsetHeight - innerHeight);
    const Wf = html.clientWidth, Hf = innerHeight, breit = Math.min(Wf, 1920), rand = parseFloat(getComputedStyle(refKopf).paddingLeft) || 0;
    const reihe = RF.map(o => { const r = o.l.getBoundingClientRect(), w = r.width, h = r.height || 1; return { w, h, ar: w / h }; });
    RF.forEach((o, i) => { const R = reihe[i];
      const solo = hoch ? Math.min(R.w * 1.3, .84 * Wf, .15 * Hf * R.ar) : Math.min(R.w * 2.3, .5 * Wf, .19 * Hf * R.ar);
      o.l.style.width = solo.toFixed(1) + "px"; o.rs = R.w / solo; o.soloH = solo / R.ar; });
    if (!hoch) { const cw = breit - 2 * rand, summe = reihe.reduce((t, R) => t + R.w, 0), luecke = (cw - summe) / Math.max(1, RF.length - 1);
      let xx = (Wf - breit) / 2 + rand; RF.forEach((o, i) => { o.rx = xx + reihe[i].w / 2 - Wf / 2; o.ry = 0; xx += reihe[i].w + luecke; }); rs.luecke = luecke; }
    else { const gap = klemm(.07 * Hf, 44, 84), summe = reihe.reduce((t, R) => t + R.h, 0) + gap * (RF.length - 1); let yy = -summe / 2;
      RF.forEach((o, i) => { o.rx = 0; o.ry = yy + reihe[i].h / 2; yy += reihe[i].h + gap; }); rs.luecke = gap; }
  };
  const lageRest = () => {
    if (spurEl && LB.length) {
      const j = LB[0].jahr, un = LB[0].unten;
      zb.sticky = getComputedStyle(spurEl).position === "absolute";
      const jUnten = spurEl.offsetTop + j.offsetTop + j.offsetHeight;
      const luft = Math.min(40, Math.max(18, innerHeight * .034));
      let bandH = Math.max(60, spurEl.offsetTop + un.offsetTop - jUnten - luft), bandTop = jUnten;
      if (!window.ZEITBAND_ALTE_LAGE) {
        let inkUnten = jUnten;
        try { const geist = $(".jahr-geist", j), cs = getComputedStyle(j), lh = parseFloat(cs.lineHeight), mx = messKontext();
          mx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const m = mx.measureText(geist.textContent);
          if (m.fontBoundingBoxAscent && lh) inkUnten = spurEl.offsetTop + j.offsetTop + geist.offsetTop + (lh - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent + Math.max(0, m.actualBoundingBoxDescent || 0); } catch (e) {}
        const oben = inkUnten + 16, unten = spurEl.offsetTop + un.offsetTop - 16, platz = Math.max(40, unten - oben);
        const ausdehnung = 2 * bandWert("amp") * (1 + .45 * .6) + 1.16 * bandWert("lang") + 2 * bandWert("staerke");
        bandH = Math.min(bandH, platz / ausdehnung); bandTop = (oben + unten) / 2 - bandH / 2; zb.inkUnten = inkUnten; }
      if (zb.sticky && bandWert("h") != null) bandH = bandWert("h") * innerHeight;
      if (zb.sticky && bandWert("y") != null) bandTop = bandWert("y") * innerHeight - bandH / 2;
      zeitBand.style.top = bandTop + "px"; zeitBand.style.height = bandH + "px";
      zb.w = zeitBand.offsetWidth; zb.h = bandH;
      LB.forEach(o => { if (!zb.sticky || !hoch) { o.st.style.removeProperty("--bild-b"); }
        else { const frei = innerHeight - (spurEl.offsetTop + o.unten.offsetTop + o.unten.offsetHeight + 18) - 72;
          o.st.style.setProperty("--bild-b", klemm(frei * .8, 64, 170).toFixed(1) + "px"); }
        const L = zb.sticky && ZL.bilder && ZL.bilder[o.jahrText] && ZL.bilder[o.jahrText][hoch ? "hoch" : "quer"], bi = o.bild;
        if (!bi) return;
        if (L) { const b = (L.b != null ? L.b * W : bi.getBoundingClientRect().width || 150);
          Object.assign(bi.style, { left: ((L.dx || 0) * b).toFixed(2) + "px", top: ((L.dy || 0) * b).toFixed(2) + "px", right: "auto", width: b.toFixed(2) + "px",
            aspectRatio: L.ar ? `1 / ${L.ar}` : "" });
          const im = $("img", bi); if (im) im.style.objectPosition = `${L.px != null ? L.px : 50}% ${L.py != null ? L.py : 50}%`; }
        else { ["left", "top", "right", "width", "aspectRatio"].forEach(k => { bi.style[k] = ""; }); const im = $("img", bi); if (im) im.style.objectPosition = ""; } });
      LB.forEach(o => { o.links = o.st.offsetLeft; o.breit = o.st.offsetWidth; o.ausAlt = ""; o.unten.style.opacity = ""; o.mitte = o.links + o.jahr.offsetLeft + o.jahr.offsetWidth / 2; o.alt = ""; o.lesbar = null;
        const bi = o.bild; o.bildL = bi ? o.unten.offsetLeft + bi.offsetLeft : 0; o.bildR = bi ? o.bildL + bi.offsetWidth : 0; });
      const Wf = html.clientWidth;
      zb.rein = hoch ? .64 : .70; zb.halteBei = hoch ? .38 : .46; zb.raus = hoch ? .36 : .40;
      zb.x0 = zb.rein * Wf - LB[0].mitte; zb.weg = Math.max(1, LB[LB.length - 1].mitte + zb.x0 - zb.raus * Wf);
      zb.halt = [0, ...LB.map(o => klemm((zb.x0 - (zb.halteBei * Wf - o.mitte)) / zb.weg)), 1];
      const pb = woherPerson && $("img", woherPerson);
      zb.personL = pb && getComputedStyle(woherPerson).display !== "none" ? pb.getBoundingClientRect().left + pb.getBoundingClientRect().width * .04 : Wf;
      zb.top = woher.getBoundingClientRect().top + scrollY; zb.lauf = Math.max(1, woher.offsetHeight - innerHeight);
    }
    lageRef(); lageStrahlen();
  };
  const navEl = $("#nav"), flaechenLagen = [];
  const warumEl = $(".warum"), warumBuehne = $(".warum-buehne"), wk = { top: 0, h: 1, w: 1, p: { p: 0, v: 0 }, voll: !bewegt, alt: "" };
  const navLagen = () => { flaechenLagen.length = 0; $$(".dunkel, .akzentflaeche").forEach(el => { const t = el.getBoundingClientRect().top + scrollY;
    flaechenLagen.push([t, t + el.offsetHeight, el.classList.contains("akzentflaeche") ? "k" : "d", el]); }); };
  const navZustand = () => { if (!navEl) return; const m = scrollY + (navEl.offsetHeight || 70) / 2;
    const L = flaechenLagen.find(([a, b]) => m >= a && m < b), typ = !L ? "" : L[3] === warumEl && !wk.voll ? "" : L[2];
    navEl.classList.toggle("auf-dunkel", typ === "d"); navEl.classList.toggle("auf-akzent", typ === "k"); navEl.classList.toggle("auf-held", m < heroTop + HH); };
  addEventListener("scroll", navZustand, { passive: true });
  const stillMalen = () => {
    mass(); lageRest(); navLagen(); navZustand();
    if (zeitStift && zb.w > 1) maleSpur(zeitC, zeitStift, zb.w, zb.h, { off: 0, jetzt: 0, breit: 1, q: 1 });
    strahlenStill();
  };
  if (!bewegt) {
    belegeFertig();
    stillMalen(); addEventListener("resize", stillMalen);
    if (personBild && !personBild.complete) personBild.addEventListener("load", stillMalen);
    addEventListener("load", stillMalen);
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { refWorte(); stillMalen(); });
    unterschriften(); karten(); navKnopf(); menue(); formular();
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ lerp: .09, smoothWheel: true, syncTouch: false });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.lagSmoothing(0);
  VOR.push(t => lenis.raf(t));
  window.SchwungSeite = { lenis };
  let zuletzt = performance.now();
  const schub = { p: 0, v: 0, ziel: 0 }, tiefe = { p: 0, v: 0 };
  const feder = (f, ziel, k, zeta, dt) => { f.v += ((ziel - f.p) * k - f.v * 2 * zeta * Math.sqrt(k)) * dt; f.p += f.v * dt; };
  const haltung = $("[data-lesen]"), halt = { p: 0, v: 0, alt: [] };
  let haltWoerter = [];
  if (haltung) haltWoerter = teileWoerter(haltung);
  const zband = { pb: 0, f: { p: 0, v: 0 }, sicht: false, alt: "", gemalt: "" };
  LB.forEach(o => { o.wy = { p: 0, v: 0 }; o.wyAlt = ""; });
  const stSek = $(".stimmen"), stBuehne = $(".stimmen-buehne"), stSpur = $(".stimmen-spur");
  const stInnen = $$(".stimme-innen"), stWer = $$(".stimme-wer"), stTakt = $$(".stimmen-takt i");
  const sti = { an: false, top: 0, lauf: 1, w: 1, f: { p: 0, v: 0 }, alt: "" };
  const lageStimmen = () => {
    sti.an = !!(stBuehne && getComputedStyle(stBuehne).position === "sticky"); sti.alt = "";
    if (!sti.an) { if (stSpur) stSpur.style.transform = ""; stInnen.concat(stWer).forEach(el => { el.style.transform = ""; el.style.opacity = ""; }); return; }
    sti.top = stSek.getBoundingClientRect().top + scrollY; sti.lauf = Math.max(1, stSek.offsetHeight - innerHeight); sti.w = stBuehne.clientWidth;
  };
  let heroSichtbar = true, kopfAlt = "";
  const neuesHv = () => ({ x: { p: 0, v: 0 }, y: { p: 0, v: 0 }, i: { p: 0, v: 0 }, maus: null, an: false, gemalt: false, texte: [], textZeit: 0 });
  const texteVon = host => { const r0 = host.getBoundingClientRect(), out = [], rg = document.createRange(), gang = document.createTreeWalker(host, NodeFilter.SHOW_TEXT); let n;
    while ((n = gang.nextNode())) { if (!n.textContent.trim() || n.parentElement.closest(".strahlen")) continue; rg.selectNodeContents(n);
      for (const r of rg.getClientRects()) if (r.width > 1) out.push([r.left - r0.left, r.top - r0.top, r.right - r0.left, r.bottom - r0.top]); }
    const kasten = (sel, f) => host.querySelectorAll(sel).forEach(e => { const r = e.getBoundingClientRect(); if (!r.width) return; const k = f ? f(r, e) : [r.left, r.top, r.right, r.bottom]; out.push([k[0] - r0.left, k[1] - r0.top, k[2] - r0.left, k[3] - r0.top]); });
    kasten(".knopf, .unterschrift canvas"); kasten(".pfeiler-zeile", r => [r.left, r.top, r.right, r.top + 2]);
    kasten(".fuss-unten", (r, e) => { const cs = getComputedStyle(e); return [r.left + parseFloat(cs.paddingLeft), r.top, r.right - parseFloat(cs.paddingRight), r.top + 2]; });
    kasten(".feld input, .feld textarea", r => [r.left, r.bottom - 2, r.right, r.bottom]);
    return out; };
  const mausFeder = (hv, dt) => {
    if (hv.an && hv.maus) { if (Math.abs(hv.i.p) < .02) { hv.x.p = hv.maus[0]; hv.y.p = hv.maus[1]; hv.x.v = hv.y.v = 0; }
      feder(hv.x, hv.maus[0], 34, .85, dt); feder(hv.y, hv.maus[1], 34, .85, dt); }
    feder(hv.i, hv.an ? 1 : 0, hv.an ? 14 : 8, 1, dt);
    return hv.an || Math.abs(hv.i.p) > .003 || Math.abs(hv.i.v) > .003; };
  function mausTakt(S, jetzt, dt) {
    const hv = S.hv, r0 = (hv.an || hv.gemalt) ? S.host.getBoundingClientRect() : null;
    if (hv.an && hv.maus && r0 && (hv.maus[0] < r0.left || hv.maus[0] > r0.right || hv.maus[1] < r0.top || hv.maus[1] > r0.bottom)) hv.an = false;
    if (!hv.an && !hv.gemalt) return;
    const aktiv = mausFeder(hv, dt);
    if (!aktiv) { if (hv.gemalt) { maleFlaeche(S, 1, null, 0); hv.gemalt = false; } hv.i.p = hv.i.v = 0; return; }
    if (hv.an && jetzt - hv.textZeit > 1200) { hv.texte = texteVon(S.host); hv.textZeit = jetzt; }
    const s = klemm(.066 * S.W, 70, 130) * MAUS.sigma / 95;
    for (const T of S.teile) { const [lx, ly] = vonHost(T, hv.x.p - r0.left, hv.y.p - r0.top);
      maleTeil(S, T, 1, null, 0, { x: lx, y: ly, i: hv.i.p, s: s / (T.cssSc || 1), texte: hv.texte }); }
    hv.gemalt = true;
  }
  const woherBuehne = $(".woher-buehne");
  if (mausFein && woherBuehne) { zband.hv = neuesHv();
    woherBuehne.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; zband.hv.maus = [e.clientX, e.clientY]; zband.hv.an = true; }, { passive: true });
    woherBuehne.addEventListener("pointerleave", () => { zband.hv.an = false; }); }
  if (mausFein) STR.forEach(S => { S.hv = neuesHv();
    S.host.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; S.hv.maus = [e.clientX, e.clientY]; if (!S.hv.an) { S.hv.an = true; S.hv.textZeit = 0; } }, { passive: true });
    S.host.addEventListener("pointerleave", () => { S.hv.an = false; }); });
  VOR.push(() => {
    const jetzt = performance.now(), dt = Math.min(1 / 30, (jetzt - zuletzt) / 1000); zuletzt = jetzt;
    const y = scrollY;
    schub.ziel = Math.min(.6, Math.abs(lenis.velocity || 0) / 60);
    feder(schub, schub.ziel, 14, 1, dt);
    const sv = Math.max(-.12, schub.p), sp = Math.max(0, sv);
    const roh = klemm(y - heroTop, 0, HH);
    feder(tiefe, roh, 160, 1, dt);
    if (Math.abs(tiefe.p - roh) < .05 && Math.abs(tiefe.v) < .05) { tiefe.p = roh; tiefe.v = 0; }
    const sicht = y < heroTop + HH;
    if (sicht !== heroSichtbar) heroSichtbar = sicht;
    if (sicht) {
      const ty = tiefe.p, kx = `${ty.toFixed(1)}`;
      if (kx !== kopfAlt) { kopfAlt = kx;
        if (held) held.style.transform = ty ? `translate3d(0,${(-ty * .12).toFixed(1)}px,0)` : "";
        if (person) person.style.transform = ty ? `translate3d(0,${(ty * .08).toFixed(1)}px,0)` : ""; }
    }
    if (spurEl && zb.sticky) {
      const roh2 = klemm((y - zb.top) / zb.lauf);
      feder(zband.f, roh2, 48, 1, dt);
      if (Math.abs(zband.f.p - roh2) < 1e-5 && Math.abs(zband.f.v) < 1e-5) { zband.f.p = roh2; zband.f.v = 0; }
      const imBild = y > zb.top - H * 1.1 && y < zb.top + zb.lauf + H * 1.1;
      if (imBild) {
        let p = klemm(zband.f.p);
        if (zb.halt && !window.SCHWUNG_OHNE_HALT) { const K = zb.halt; let j = 0; while (j < K.length - 2 && p > K[j + 1]) j++;
          const a = K[j], b = K[j + 1]; if (b > a) p = a + (b - a) * sanft(klemm(((p - a) / (b - a) - .16) / .68)); }
        const X = zb.x0 - p * zb.weg, neig = -4 * sv;
        const sk = `${X.toFixed(1)}|${neig.toFixed(2)}`;
        if (sk !== zband.alt) { zband.alt = sk; spurEl.style.transform = `translate3d(${X.toFixed(1)}px,0,0) skewX(${neig.toFixed(2)}deg)`; }
        if (woherPerson) woherPerson.style.transform = `translate3d(${(-p * .025 * W).toFixed(1)}px,0,0)`;
        for (const o of LB) {
          const q = hoch ? klemm((.64 * W - (o.mitte + X)) / (.24 * W)) : klemm((.66 * W - (o.mitte + X)) / (.2 * W)) * .99;
          const f = sanft(q / .8), r1 = hoch ? sanft((q - .35) / .4) : sanft((q - .3) / .35), r2 = hoch ? sanft((q - .5) / .4) : sanft((q - .42) / .35), r3 = hoch ? sanft((q - .6) / .4) : sanft((q - .5) / .4);
          const lx = o.links + X, lesbar = r3 > .95 && (hoch ? lx > -8 && lx < .5 * W : lx + o.bildL > 8 && lx + o.bildR < zb.personL - 12);
          if (lesbar !== o.lesbar) { o.lesbar = lesbar; o.st.classList.toggle("lesbar", lesbar); if (!lesbar && o.st.classList.contains("zeigt")) zeigeBild(o, false); }
          feder(o.wy, welle(o.mitte, X, zb.w, zb.h, sp) * bandWert("reiten"), 70, .9, dt);
          const wy = o.wy.p.toFixed(1); if (wy !== o.wyAlt) { o.wyAlt = wy; o.st.style.transform = `translate3d(0,${wy}px,0)`; }
          if (hoch) { const aus = klemm((o.links + X + o.breit - .12 * W) / (.25 * W)).toFixed(3);
            if (aus !== o.ausAlt) { o.ausAlt = aus; o.unten.style.opacity = aus === "1.000" ? "" : aus; } }
          const k = `${f.toFixed(3)}|${r1.toFixed(3)}|${r2.toFixed(3)}|${r3.toFixed(3)}`; if (k === o.alt) continue; o.alt = k;
          o.voll.style.transform = `translate3d(${((f - 1) * 101).toFixed(2)}%,0,0)`;
          o.innen.style.transform = `translate3d(${((1 - f) * 101).toFixed(2)}%,0,0)`;
          o.rolle.style.transform = `translate3d(0,${((1 - r1) * 115).toFixed(1)}%,0)`;
          o.satz.style.transform = `translate3d(0,${((1 - r2) * 115).toFixed(1)}%,0)`;
          if (o.text) o.text.style.transform = `translate3d(0,${((1 - r3) * 115).toFixed(1)}%,0)`;
        }
        zband.pb += dt * .5 * sp;
        let bhv = null;
        if (mausFein && zband.hv && !html.classList.contains("zs-werkzeug")) { const hv = zband.hv;
          if (hv.an || Math.abs(hv.i.p) > .003 || Math.abs(hv.i.v) > .003) { const r0 = zeitBand.getBoundingClientRect();
            if (hv.an && hv.maus && (hv.maus[1] < r0.top - 120 || hv.maus[1] > r0.bottom + 120)) hv.an = false;
            if (mausFeder(hv, dt)) bhv = { x: hv.x.p - r0.left, y: hv.y.p - r0.top, i: hv.i.p, s: klemm(.066 * W, 70, 130) }; else { hv.i.p = hv.i.v = 0; } } }
        const atBand = html.classList.contains("zs-werkzeug") ? null : (zband.at = (zband.at || 0) + dt * TAU / 6.5);
        const bk = `${X.toFixed(1)}|${sp.toFixed(3)}|${zband.pb.toFixed(3)}|${atBand == null ? "" : atBand.toFixed(2)}` + (bhv ? `|${bhv.x.toFixed(1)}|${bhv.y.toFixed(1)}|${bhv.i.toFixed(4)}` : "");
        if (zeitStift && bk !== zband.gemalt) { zband.gemalt = bk; maleSpur(zeitC, zeitStift, zb.w, zb.h, { off: X, jetzt: (hoch ? .52 : .56) * W, breit: .26 * W, pb: zband.pb, sp, hv: bhv, at: atBand }); }
      }
    }
    if (rs.an && rs.sicht) {
      const n = RF.length;
      const roh3 = klemm((y - rs.top + .45 * H) / (rs.lauf + .45 * H));
      feder(rs.p, roh3, 150, 1, dt);
      if (Math.abs(rs.p.p - roh3) < 1e-5 && Math.abs(rs.p.v) < 1e-5) { rs.p.p = roh3; rs.p.v = 0; }
      const u = klemm(rs.p.p) * (n + 1.1) - .1;
      if (u > n + .05) rs.gz = 1; else if (u < n - .1) rs.gz = 0;
      feder(rs.g, rs.gz, 110, .55, dt);
      if (Math.abs(rs.g.p - rs.gz) < 1e-4 && Math.abs(rs.g.v) < 1e-4) { rs.g.p = rs.gz; rs.g.v = 0; }
      const g = rs.g.p, gk = klemm(g);
      RF.forEach((o, i) => {
        const t = u - i, ein = sanft((t + .22) / .45), hl = klemm((t - .2) / .5), weg = i < n - 1 ? sanft((t - .66) / .3) : 0;
        const y0 = H * (.14 * (1 - ein) + .025 - .05 * hl - .17 * weg) + sp * .035 * H * (1 - gk);
        const xx = o.rx * g, yy = y0 + (o.ry - y0) * g, sc = 1 + (o.rs - 1) * g, solo = ein * (1 - weg) ** 2, op = klemm(solo + (1 - solo) * gk);
        const k = `${xx.toFixed(1)}|${yy.toFixed(1)}|${sc.toFixed(4)}|${op.toFixed(3)}`; if (k === o.alt) return; o.alt = k;
        o.l.style.transform = `translate3d(${xx.toFixed(1)}px,${yy.toFixed(1)}px,0) translate(-50%,-50%) scale(${sc.toFixed(4)})`;
        o.l.style.opacity = op.toFixed(3);
      });
    }
    if (warumEl) {
      const top = wk.top - y, ziel = klemm((H * .3 - top) / H);
      feder(wk.p, ziel, 70, 1, dt);
      if (Math.abs(wk.p.p - ziel) < 1e-4 && Math.abs(wk.p.v) < 1e-4) { wk.p.p = ziel; wk.p.v = 0; }
      const p = klemm(wk.p.p), r = Math.pow(p, 1.15) * Math.hypot(wk.w, wk.h) * 1.01, k = p >= .999 ? "none" : `circle(${r.toFixed(1)}px at 0% 100%)`;
      if (k !== wk.alt) { wk.alt = k; warumBuehne.style.clipPath = k; }
      const voll = p > .97; if (voll !== wk.voll) { wk.voll = voll; navZustand(); }
      if (p > .75) for (const S of STR) if (S.flash && S.flash.t0 < 0 && S.sicht && S.an) { S.flash.t0 = jetzt; S.flash.th.p = FLASH.winkel; S.flash.th.v = 0; }
    }
    if (!strahlenRuhe) for (const S of STR) {
      if (!S.an || !S.sicht) continue;
      if (S.flash) {
        const F = S.flash;
        if (F.t0 < 0) { if (S.gemalt !== 0) { maleFlaeche(S, 0, null, 0); S.gemalt = 0; } continue; }
        const t = (jetzt - F.t0) / 1000;
        S.atem = (S.atem || 0) + dt * TAU / ATEM.periode;
        if (!F.fertig) {
          feder(F.th, 0, 9, 1, dt);
          maleFlaeche(S, 1, t, F.th.p * Math.PI / 180, S.atem);
          if (t > FLASH.dauer && Math.abs(F.th.p) < .02) F.fertig = true;
        } else maleFlaeche(S, 1, null, 0, S.atem);
        S.gemalt = 1;
      } else {
        S.ziel = Math.max(S.ziel, klemm((H * .96 - (S.top - y)) / (H * .3)));
        feder(S.q, S.ziel, 16, 1, dt);
        if (Math.abs(S.q.p - S.ziel) < 1e-4 && Math.abs(S.q.v) < 1e-4) { S.q.p = S.ziel; S.q.v = 0; }
        const q = klemm(S.q.p);
        if (q >= .02 && S.atem == null) { S.atem = 0; for (const T of S.teile) if (T.kreis) T.kick = 16; }
        if (S.atem != null) { S.atem += dt * TAU / ATEM.periode; maleFlaeche(S, q, null, 0, S.atem); S.gemalt = q; }
        else if (Math.abs(q - S.gemalt) > 1e-4) { maleFlaeche(S, q, null, 0); S.gemalt = q; }
        if (q < .02) continue;
      }
      const R = atemRampe(S.atem || 0);
      for (const T of S.teile) {
        if (T.kreis) {
          T.kick *= Math.exp(-dt * .8);
          T.winkel = (T.winkel + dt * (360 / 121 * (1 + 2.5 * sp) + T.kick)) % 360;
          setzeLage(T, `rotate(${T.winkel.toFixed(3)}deg)`); T.cssTh = +T.winkel.toFixed(3) * Math.PI / 180; T.cssSc = 1;
        } else {
          T.ph1 += dt * TAU / 10.5 * (1 + .8 * sp); T.ph2 += dt * TAU / 7.5 * (1 + .5 * sp);
          const A = R * T.amp * .55 * (1 + .6 * sp), th = A * Math.sin(T.ph1), sc = 1 + R * T.ampS * Math.sin(T.ph2);
          setzeLage(T, `rotate(${th.toFixed(3)}deg) scale(${sc.toFixed(5)})`); T.cssTh = +th.toFixed(3) * Math.PI / 180; T.cssSc = +sc.toFixed(5);
        }
      }
      if (mausFein && S.hv && S.gemalt === 1 && !html.classList.contains("zs-werkzeug")) mausTakt(S, jetzt, dt);
    }
    if (haltung) { const r0 = klemm((klemm(wk.p.p) - .22) / .6);
      feder(halt, r0, 90, 1, dt); const N = haltWoerter.length, Lw = 3, hp = klemm(halt.p);
      for (let i = 0; i < N; i++) { const t = sanft((hp * (N + Lw) - i) / Lw), v = ((1 - t) * 112).toFixed(1);
        if (halt.alt[i] !== v) { halt.alt[i] = v; haltWoerter[i].style.transform = v === "0.0" ? "none" : `translate3d(0,${v}%,0)`; } } }
    if (sti.an) {
      const roh4 = klemm((y - sti.top) / sti.lauf);
      feder(sti.f, roh4, 150, 1, dt);
      if (Math.abs(sti.f.p - roh4) < 1e-5 && Math.abs(sti.f.v) < 1e-5) { sti.f.p = roh4; sti.f.v = 0; }
      if (y > sti.top - H * 1.1 && y < sti.top + sti.lauf + H * 1.1) {
        const n = stInnen.length, r0 = klemm(sti.f.p) * (n - 1), j = Math.min(n - 2, Math.floor(r0));
        const u = window.SCHWUNG_OHNE_HALT ? r0 : j + sanft(klemm((r0 - j - .2) / .6)), neig = -4.5 * sv;
        const k = `${u.toFixed(4)}|${neig.toFixed(2)}`;
        if (k !== sti.alt) { sti.alt = k;
          stSpur.style.transform = `translate3d(${(-u * sti.w).toFixed(1)}px,0,0) skewX(${neig.toFixed(2)}deg)`;
          for (let i = 0; i < n; i++) { const dd = i - u, a = Math.min(1, Math.abs(dd));
            stInnen[i].style.transform = `translate3d(${(dd * .14 * sti.w).toFixed(1)}px,0,0)`; stInnen[i].style.opacity = (1 - .75 * a).toFixed(3);
            if (stWer[i]) stWer[i].style.transform = `translate3d(${(dd * .1 * sti.w).toFixed(1)}px,0,0)`;
            if (stTakt[i]) stTakt[i].style.setProperty("--f", klemm(1 - Math.abs(dd)).toFixed(3)); } }
      }
    }
    for (const m of magnete) {
      feder(m.fx, m.tx, 170, .42, dt); feder(m.fy, m.ty, 170, .42, dt);
      const ruht = Math.abs(m.fx.p) + Math.abs(m.fy.p) + Math.abs(m.fx.v) + Math.abs(m.fy.v) < .01 && !m.tx && !m.ty;
      if (ruht) { if (m.an) { m.el.style.transform = ""; m.an = false; } continue; }
      m.an = true; m.el.style.transform = `translate3d(${m.fx.p.toFixed(2)}px,${m.fy.p.toFixed(2)}px,0)`;
    }
  });
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.target === refSek) rs.sicht = e.isIntersecting;
    else { const S = STR.find(S => S.host === e.target); if (S) S.sicht = e.isIntersecting; }
  }), { rootMargin: "160px 0px" });
  if (refSek) io.observe(refSek); STR.forEach(S => io.observe(S.host));
  html.classList.add("bereit");
  belegeStart(); linienNeu(true);
  const navEin = $$(".nav [data-ein]");
  gsap.fromTo(navEin, { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: .07, delay: .35 });
  const navCta = $(".nav-cta");
  if (navCta && getComputedStyle(navCta).display !== "none") gsap.timeline({ delay: .85 })
    .fromTo(navCta, { opacity: 1, x: 22, clipPath: "inset(0% 0% 0% 100% round 999px)" }, { x: 0, clipPath: "inset(0% 0% 0% 0% round 999px)", duration: 1.15, ease: "expo.out", clearProps: "clipPath,transform,opacity" })
    .fromTo($$(".nav-cta-text, .nav-cta-pfeil", navCta), { opacity: 0, x: 16 }, { opacity: 1, x: 0, duration: 1, ease: "back.out(1.7)", stagger: .09, clearProps: "transform,opacity" }, "-=.9");
  else if (navCta) navCta.style.opacity = "1";
  const tl = gsap.timeline({ delay: .3, defaults: { ease: "expo.out" } });
  tl.fromTo(".held-zeile > span", { yPercent: 104, y: 0 }, { yPercent: 0, y: 0, duration: 1.6, stagger: .12 })
    .fromTo(personBild, { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: 1.8, onStart: () => { person.style.opacity = 1; } }, .35)
    .fromTo(".hero-unten [data-ein]", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.2, stagger: .1, ease: "power3.out" }, .9);
  $$("[data-zeilen]").forEach(h => {
    const z = $$(".zeile > span", h);
    gsap.fromTo(z, { yPercent: 108, y: 0 }, { yPercent: 0, y: 0, duration: 1.6, ease: "power3.out", stagger: .1,
      scrollTrigger: { trigger: h, start: "top 88%", once: true } });
  });
  ScrollTrigger.batch("[data-auftritt]", {
    start: "top 90%", once: true,
    onEnter: els => {
      gsap.to(els, { opacity: 1, y: 0, duration: 1.45, ease: "power2.out", stagger: .12, overwrite: true });
      els.forEach(el => el.classList.add("an"));
    },
  });
  $$("[data-linien]").forEach(el => {
    if (el.closest(".pfeiler-zeile")) return;
    ScrollTrigger.create({ trigger: el, start: "top 88%", once: true, onEnter: () => zeigeLinien(el, 0) });
  });
  $$(".beleg").forEach((el, k) => el.style.setProperty("--linie-verz", (k * .14).toFixed(2) + "s"));
  $$(".pfeiler-zeile").forEach(z => {
    const h3 = $(".h3", z), txt = $("[data-linien]", z);
    ScrollTrigger.create({ trigger: z, start: "top 86%", once: true, onEnter: () => {
      z.classList.add("an");
      gsap.fromTo(h3, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.3, ease: "expo.out", delay: .25 });
      if (txt) zeigeLinien(txt, .4);
    } });
  });
  const belegListe = $(".belege");
  if (belegListe) ScrollTrigger.create({ trigger: belegListe, start: "top 82%", once: true, onEnter: () => {
    $$(".beleg", belegListe).forEach((li, i) => { li.classList.add("an"); zaehleBeleg(li, 450 + i * 140); });
  } });
  const fussUnten = $(".fuss-unten");
  if (fussUnten) ScrollTrigger.create({ trigger: fussUnten, start: "top 96%", once: true, onEnter: () => fussUnten.classList.add("an") });
  $$(".foto-maske").forEach(fm => {
    const v = $(".foto-vorhang", fm), im = $("img", fm);
    gsap.set(v, { scaleY: 1 }); gsap.set(im, { scale: 1.12 });
    ScrollTrigger.create({ trigger: fm, start: "top bottom", once: true, onEnter: () => {
      gsap.to(v, { scaleY: 0, duration: 1.05, ease: "power3.inOut" });
      gsap.to(im, { scale: 1, duration: 1.7, ease: "power3.out" }); } });
  });
  const nav = $("#nav");
  let navY = 0;
  lenis.on("scroll", ({ scroll, direction }) => {
    if (nav.classList.contains("offen")) return;
    if (scroll > 260 && direction > 0 && scroll - navY > 6 && !nav.contains(document.activeElement)) nav.classList.add("weg");
    else if (direction < 0 || scroll < 260) nav.classList.remove("weg");
    nav.classList.toggle("unterlegt", scroll > heroTop + HH * .8);
    navY = scroll;
  });
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute("href");
    if (id === "#") { e.preventDefault(); return; }
    const ziel = id === "#top" ? hero : $(id); if (!ziel) return;
    e.preventDefault(); schliesseMenue();
    lenis.scrollTo(id === "#top" ? 0 : ziel, { offset: id === "#top" ? 0 : -40, duration: 1.8, easing: k => -(Math.cos(Math.PI * k) - 1) / 2 });
    const fokus = id === "#inhalt" ? $(".held") : ziel;
    if (fokus && id !== "#top") { if (!fokus.hasAttribute("tabindex")) fokus.setAttribute("tabindex", "-1"); fokus.focus({ preventScroll: true }); }
  });
  const magnete = [];
  if (feineMaus) $$(".magnet").forEach(el => {
    const m = { el, fx: { p: 0, v: 0 }, fy: { p: 0, v: 0 }, tx: 0, ty: 0, an: false };
    el.addEventListener("pointermove", e => { const r = el.getBoundingClientRect();
      m.tx = (e.clientX - (r.left + r.width / 2) - m.fx.p) * .3; m.ty = (e.clientY - (r.top + r.height / 2) - m.fy.p) * .3; });
    el.addEventListener("pointerleave", () => { m.tx = 0; m.ty = 0; });
    magnete.push(m);
  });
  function zeigeBild(o, an) {
    o.st.classList.toggle("zeigt", an);
    if (o.knopf) { o.knopf.setAttribute("aria-expanded", an ? "true" : "false"); const t = $("span", o.knopf); if (t) t.textContent = an ? "Bild ausblenden" : "Bild zeigen"; }
  }
  LB.forEach(o => o.st.addEventListener("click", e => {
    if (matchMedia("(hover: hover)").matches && !(o.knopf && o.knopf.contains(e.target))) return;
    if (!o.st.classList.contains("lesbar")) return;
    const an = !o.st.classList.contains("zeigt"); LB.forEach(p => { if (p !== o && p.st.classList.contains("zeigt")) zeigeBild(p, false); }); zeigeBild(o, an);
  }));
  const schliesseMenue = menue(lenis);
  formular(gsap);
  unterschriften(); karten(); navKnopf();
  const dokTop = el => el.getBoundingClientRect().top + scrollY;
  const lage = () => {
    lageRest(); lageStimmen(); navLagen(); navZustand();
    if (warumEl) { wk.top = dokTop(warumEl); wk.h = warumBuehne.offsetHeight; wk.w = warumBuehne.clientWidth; wk.alt = ""; }
  };
  const neu = erzwingen => { mass(); linienNeu(erzwingen === true); lage(); kopfAlt = ""; };
  addEventListener("resize", neu);
  const bandNeu = () => { zband.gemalt = ""; LB.forEach(o => { o.alt = ""; o.lesbar = null; }); };
  window.ZeitstrahlSeite = {
    VORGABE: BAND_VORGABE,
    setze: lagen => { ZL = lagen || {}; neu(); bandNeu(); },
    lagen: () => ZL,
    zuStation: i => { if (!zb.halt) return; const y = Math.round(zb.top + zb.halt[i + 1] * zb.lauf); lenis.scrollTo(y, { immediate: true });
      const r = klemm((y - zb.top) / zb.lauf); zband.f.p = r; zband.f.v = 0; schub.p = 0; schub.v = 0; schub.ziel = 0; bandNeu(); return y; },
    fahre: f => { const y = Math.round(zb.top + klemm(f) * zb.lauf); lenis.scrollTo(y, { immediate: true }); zband.f.p = klemm(f); zband.f.v = 0; schub.p = 0; schub.v = 0; bandNeu(); return y; },
    halte: () => (zb.halt || []).slice(),
    vorgaben: () => { const H0 = innerHeight, r = zeitBand.getBoundingClientRect(), b0 = $(".woher-buehne").getBoundingClientRect();
      return { wellen: W / Math.max(760, W * 1.05), anzahl: W / Math.max(15, zb.h * .07), y: (r.top - b0.top + r.height / 2) / H0, h: r.height / H0 }; },
    messe: () => { const b0 = $(".woher-buehne").getBoundingClientRect(), r = zeitBand.getBoundingClientRect();
      return { band: { top: r.top - b0.top, h: r.height, w: r.width, res: zb.res, lw: zb.lw, inkUnten: zb.inkUnten }, seg: (zb.seg || []).map(g => g.slice()), stationen: LB.map(o => {
        const u = o.unten.getBoundingClientRect(), bi = o.bild ? o.bild.getBoundingClientRect() : null;
        return { jahr: o.jahrText, lesbar: !!o.lesbar, unten: [u.left, u.top, u.width, u.height], bild: bi && [bi.left - u.left, bi.top - u.top, bi.width, bi.height], bildAbs: bi && [bi.left, bi.top, bi.width, bi.height] }; }) }; },
  };
  if (window.ResizeObserver) new ResizeObserver(() => { mass(); lage(); }).observe(document.body);
  ScrollTrigger.addEventListener("refresh", neu);
  neu();
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { refWorte(); neu(true); ScrollTrigger.refresh(); });
  addEventListener("load", () => { neu(); ScrollTrigger.refresh(); });
  if (personBild && !personBild.complete) personBild.addEventListener("load", neu);
  function menue(len) {
    const knopf = $(".menue-knopf"), nv = $("#nav");
    const zu = () => { if (!nv.classList.contains("offen")) return; nv.classList.remove("offen"); knopf.setAttribute("aria-expanded", "false"); if (len) len.start(); };
    if (!knopf) return zu;
    knopf.addEventListener("click", () => { const auf = !nv.classList.contains("offen"); nv.classList.toggle("offen", auf); nv.classList.remove("weg");
      knopf.setAttribute("aria-expanded", auf ? "true" : "false"); if (len) auf ? len.stop() : len.start(); });
    addEventListener("keydown", e => { if (e.key === "Escape") { zu(); } });
    $$("#menue a").forEach(a => a.addEventListener("click", zu));
    return zu;
  }
  function unterschriften() {
    const HS = window.Handschrift;
    const liste = $$("canvas[data-unterschrift]").map(c => {
      const fav = HS && HS.favorit(c.dataset.unterschrift); if (!fav) return null;
      const v = HS.vorbereiten(fav), [, , bw, bh] = v.box; c.style.aspectRatio = (bw / bh).toFixed(4);
      return { c, g: c.getContext("2d"), v, p: bewegt ? 0 : 1, gemalt: -1, farbe: "#1F3456" };
    }).filter(Boolean);
    const male = (S, zwingen) => {
      const d = pixel(), w = Math.round(S.c.clientWidth * d), h = Math.round(S.c.clientHeight * d); if (!w || !h) return;
      const neu = S.c.width !== w || S.c.height !== h; if (neu) { S.c.width = w; S.c.height = h; }
      if (!neu && !zwingen && Math.abs(S.p - S.gemalt) < 1e-4) return;
      S.gemalt = S.p; S.g.clearRect(0, 0, w, h); if (S.p <= 0) return;
      HS.zeichne(S.g, S.v, { b: w, h, farbe: S.farbe, bis: S.p >= 1 ? Infinity : S.p * S.v.dauer });
    };
    const farbe = () => liste.forEach(S => { S.farbe = getComputedStyle(S.c.parentElement).color || S.farbe; male(S, true); });
    farbe();
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => liste.forEach(S => male(S, true))); liste.forEach(S => ro.observe(S.c)); }
    if (bewegt) liste.forEach(S => ScrollTrigger.create({ trigger: S.c, start: "top 90%", once: true,
      onEnter: () => gsap.to(S, { p: 1, duration: S.v.dauer / 1000, delay: .4, ease: "none", overwrite: true, onUpdate: () => male(S) }) }));
    window.SchwungUnterschrift = liste;
    return farbe;
  }
  function navKnopf() {
    const k = $(".nav-cta"); if (!k) return;
    const f = $(".nav-cta-fuellung", k);
    const setze = e => { const r = k.getBoundingClientRect(); k.classList.add("springt"); k.style.setProperty("--mx", e.clientX - r.left < r.width / 2 ? "0%" : "100%"); };
    const los = () => { void getComputedStyle(f).clipPath; k.classList.remove("springt"); };
    k.addEventListener("pointerenter", e => { if (e.pointerType === "touch") return; setze(e); k.classList.remove("gefuellt"); los(); k.classList.add("gefuellt"); });
    k.addEventListener("pointerleave", e => { if (e.pointerType === "touch") return; setze(e); los(); k.classList.remove("gefuellt"); });
  }
  function karten() {
    const ks = $$(".ang");
    const setze = (k, e) => { const r = k.getBoundingClientRect(); let x = e.clientX - r.left, y = e.clientY - r.top;
      const d = [x, r.width - x, y, r.height - y], m = Math.min(...d);
      if (m === d[0]) x = 0; else if (m === d[1]) x = r.width; else if (m === d[2]) y = 0; else y = r.height;
      k.classList.add("springt"); k.style.setProperty("--mx", x.toFixed(0) + "px"); k.style.setProperty("--my", y.toFixed(0) + "px"); };
    const los = k => { void getComputedStyle(k, "::before").clipPath; k.classList.remove("springt"); };
    ks.forEach(k => {
      k.addEventListener("pointerenter", e => { if (e.pointerType === "touch") return; setze(k, e); k.classList.remove("gefuellt"); los(k); k.classList.add("gefuellt"); });
      k.addEventListener("pointerleave", e => { if (e.pointerType === "touch") return; setze(k, e); los(k); k.classList.remove("gefuellt"); });
    });
    if (matchMedia("(hover: none)").matches && "IntersectionObserver" in window) {
      const io2 = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("voll", e.isIntersecting)), { threshold: .7 });
      ks.forEach(k => io2.observe(k));
    }
  }
  function formular(g) {
    const f = $("#formular"); if (!f) return;
    const felder = $(".formular-felder", f), danke = $(".danke", f);
    const pruefe = (input, fehler, ok) => { const gut = ok(input.value.trim()); fehler.hidden = gut; input.setAttribute("aria-invalid", gut ? "false" : "true"); return gut; };
    const name = $("#f-name"), mail = $("#f-email");
    const regeln = [[name, $("#fehler-name"), v => v.length > 0], [mail, $("#fehler-email"), v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)]];
    regeln.forEach(([i, fe, ok]) => i.addEventListener("input", () => { if (i.getAttribute("aria-invalid") === "true") pruefe(i, fe, ok); }));
    f.addEventListener("submit", e => {
      e.preventDefault();
      const ergebnis = regeln.map(r => pruefe(...r));
      const erster = regeln.find((r, i) => !ergebnis[i]);
      if (erster) { erster[0].focus(); return; }
      f.style.minHeight = f.offsetHeight + "px";
      const zeige = () => { felder.hidden = true; danke.hidden = false; $(".danke-titel", danke).focus({ preventScroll: true }); };
      if (g) {
        g.to(felder, { opacity: 0, y: -12, duration: .45, ease: "power2.in", onComplete: () => {
          zeige();
          g.fromTo(danke.children, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: .1 });
        } });
      } else zeige();
    });
  }
})();
