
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
  const strecke = (v, a, b) => klemm((v - a) / (b - a));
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
  const abstand = (px, py, r) => { const dx = Math.max(r[0] - px, 0, px - r[2]), dy = Math.max(r[1] - py, 0, py - r[3]); return Math.hypot(dx, dy); };
  const skaliere = (sch, d) => sch && { zonen: (sch.zonen || [sch]).map(Z => ({ ...Z, m: Z.m * d, r: Z.r.map(v => v * d) })) };
  const schuetze = (seg, schutz, name) => {
    if (!schutz) return;
    const z = ZAEHLER[name]; let drin = 0;
    for (const Z of schutz.zonen) { if (!(Z.s > 0)) continue;
      for (const S of seg) { let m = 1e9; for (let k = 0; k <= 6; k++) { const t = k / 6; m = Math.min(m, abstand(S[0] + (S[2] - S[0]) * t, S[1] + (S[3] - S[1]) * t, Z.r)); }
        const f = klemm(m / Z.m); if (z && f < 1 && S[4] > .01) z.nah = (z.nah || 0) + 1;
        if (!window.SCHWUNG_OHNE_KOPFSCHUTZ) S[4] *= 1 - Z.s * (1 - f); if (Z.zaehlt !== false && m === 0 && S[4] > .01) drin++; } }
    if (z) z.kopf += drin; };
  const kopfVon = img => (img && img.dataset.kopf ? img.dataset.kopf.split(/\s+/).map(Number) : null);
  const achtWeg = s => { const r = .42, A0 = -35, A1 = 215, s1 = .44, s2 = .12;
    if (s < s1) { const a = (A0 + (A1 - A0) * s / s1) * Math.PI / 180; return [r * Math.cos(a), .43 + r * Math.sin(a)]; }
    if (s < s1 + s2) { const u = (s - s1) / s2, a = A1 * Math.PI / 180, P0 = [r * Math.cos(a), .43 + r * Math.sin(a)], P1 = [-P0[0], -P0[1]], T = [-Math.sin(a) * .8, Math.cos(a) * .8];
      const h1 = 2 * u ** 3 - 3 * u ** 2 + 1, h2 = -2 * u ** 3 + 3 * u ** 2, h3 = u ** 3 - 2 * u ** 2 + u, h4 = u ** 3 - u ** 2;
      return [h1 * P0[0] + h2 * P1[0] + (h3 + h4) * T[0], h1 * P0[1] + h2 * P1[1] + (h3 + h4) * T[1]]; }
    const a = (35 - 250 * (s - s1 - s2) / (1 - s1 - s2)) * Math.PI / 180; return [r * Math.cos(a), -.43 + r * Math.sin(a)]; };
  const N8 = 74, LW8 = .022, L8 = .27;
  const ACHT = Array.from({ length: N8 }, (_, i) => { const s = i / (N8 - 1), P = achtWeg(s), Q = achtWeg(Math.min(1, s + .002)), R = achtWeg(Math.max(0, s - .002));
    const tg = Math.atan2(Q[1] - R[1], Q[0] - R[0]), mitte = Math.exp(-(((s - .5) / .085) ** 2)), ein = Math.min(1, s / .1, (1 - s) / .1);
    return { s, x: P[1], y: -P[0], w: tg - mitte * 1.05, nx: Math.cos(tg), ny: Math.sin(tg), ein }; });
  const RAHMEN8 = (() => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const a of ACHT) { const l = L8 * (.55 + .45 * a.ein); for (const k of [-.5, .5]) { const px = a.x + Math.cos(a.w) * l * k, py = a.y + Math.sin(a.w) * l * k;
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); } }
    return [x0 - LW8 / 2, y0 - LW8 / 2, x1 + LW8 / 2, y1 + LW8 / 2]; })();
  const BREITE8 = RAHMEN8[2] - RAHMEN8[0], MX8 = (RAHMEN8[0] + RAHMEN8[2]) / 2, MY8 = (RAHMEN8[1] + RAHMEN8[3]) / 2;
  const SCHLAUFE = { x: .43, y: 0, innen: .42 - L8 / 2 };
  const maleAcht = (c, x, W, H, px, py, cx, cy, sk, atem, schutz, fade, name = "buehne", zeig = null, farbe = FARBE, dreh = 0) => {
    const d = pixel(), w = Math.round(W * d), h = Math.round(H * d);
    if (!w || !h) return; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h);
    if (fade <= .002) return;
    const k = atem ? atem.k : 0, S = sk * d * (1 + .015 * k * (atem ? Math.sin(atem.pb) : 0));
    const ox = cx * d - px * S, oy = cy * d + py * S;
    const seg = ACHT.map(a => {
      const dw = atem ? .16 * k * Math.sin(atem.p1 - TAU * 1.5 * a.s) : 0;
      const puls = atem ? 1 + .1 * k * Math.sin(atem.p2 - TAU * 2 * a.s + .8) : 1;
      const quer = atem ? .025 * k * Math.sin(atem.p3 - TAU * a.s) : 0;
      let g = 1;
      if (zeig && zeig.q < 1) { let t = klemm((a.s - zeig.s0) / Math.max(.001, zeig.s1 - zeig.s0)); if (zeig.rueck) t = 1 - t; g = sanft((zeig.q * 1.25 - t) / .25); }
      if (zeig && zeig.halb && (zeig.halb === 1 ? a.s > .5 : a.s < .5)) g = 0;
      const qx = a.x + a.nx * quer, qy = a.y + a.ny * quer, w2 = a.w + dw, l = L8 * (.55 + .45 * a.ein) * puls * (.3 + .7 * g), dx = Math.cos(w2) * l / 2, dy = Math.sin(w2) * l / 2;
      return [ox + (qx - dx) * S, oy - (qy - dy) * S, ox + (qx + dx) * S, oy - (qy + dy) * S, a.ein * fade * g]; });
    if (dreh) { const t = dreh * Math.PI / 180, co = Math.cos(t), si = Math.sin(t), pX = cx * d, pY = cy * d;
      for (const g of seg) for (const i of [0, 2]) { const u = g[i] - pX, v = g[i + 1] - pY; g[i] = pX + u * co - v * si; g[i + 1] = pY + u * si + v * co; } }
    entwirren(seg, N8, name);
    if (schutz) schuetze(seg, skaliere(schutz, d), name);
    x.lineCap = "round";
    const lw = Math.max(d, LW8 * S), rand = lw + L8 * S;
    for (const [a1, b1, a2, b2, e] of seg) {
      if (Math.max(a1, a2) < -rand || Math.min(a1, a2) > w + rand || Math.max(b1, b2) < -rand || Math.min(b1, b2) > h + rand) continue;
      strich(x, a1, b1, a2, b2, farbe, e, lw); }
  };
  const maleSpur = (c, x, cssW, cssH, o) => {
    const d = pixel(), w = Math.round(cssW * d), h = Math.round(cssH * d);
    if (!w || !h) return; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h);
    const gap = Math.max(15, cssH * .07) * d, lam = Math.max(760, cssW * 1.05) * d, Q = h, lang = Q * .56, lw = Math.max(1.2 * d, Q * .014);
    const amp = .17 * (1 + .45 * (o.sp || 0)), off = o.off * d, jetzt = o.jetzt * d, breit = Math.max(1, o.breit * d), rand = .06 * w;
    const k0 = Math.floor((-off - lang) / gap), k1 = Math.ceil((w - off + lang) / gap), seg = [];
    for (let k = k0; k <= k1; k++) {
      const X = k * gap, sx = off + X, ph = TAU * X / lam + .7;
      const Y = Q * (.5 + amp * Math.sin(ph)), tg = Math.atan(Q * amp * Math.cos(ph) * TAU / lam);
      const dreh = (.5 + .5 * Math.sin(TAU * X / (lam * 1.3) - .4 - (o.pb || 0))) * .72;
      const g = o.q === 1 ? 1 : sanft((jetzt - sx) / breit + .5);
      const e = (.2 + .8 * g) * Math.min(1, sx / rand, (w - sx) / rand); if (e <= .003) continue;
      const a = tg + Math.PI / 2 - dreh, l = lang * (.4 + .6 * g), dx = Math.cos(a) * l / 2, dy = Math.sin(a) * l / 2;
      seg.push([sx - dx, Y - dy, sx + dx, Y + dy, e]); }
    entwirren(seg, 10, "zeit");
    x.lineCap = "round";
    for (const [x1, y1, x2, y2, e] of seg) strich(x, x1, y1, x2, y2, FARBE, e, lw);
  };
  const hero = $(".hero"), leinwand = $("canvas[data-buehne]"), stift = leinwand && leinwand.getContext("2d");
  const kamera = $(".kamera"), person = $(".hero-person"), personBild = person && $("img", person), heroKopf = kopfVon(personBild);
  const heroText = $(".hero-text"), claim = $(".buehne-claim .zeile > span"), claimP = $(".buehne-claim"), claimUnter = $(".buehne-unter"), schleier = $(".buehne-schleier");
  const LAGEN = {
    quer: { START: { A: 1.774, x: .407, y: .348, r: 13 },
            MITTE: { A: .44, x: .5, y: .42 }, ENDE: { A: .29, x: .5, y: .335 } },
    hoch: { START: { A: 1.9, x: 1.5, y: .9, r: 0 }, MITTE: { A: .86, x: .5, y: .4 }, ENDE: { A: .7, x: .5, y: .34 } },
  };
  let LAGE = LAGEN.quer;
  const startPruefen = o => { const r = {}; for (const [k, lo, hi] of [["A", .1, 4], ["x", -1, 2.5], ["y", -1, 2], ["r", -180, 180]]) if (Number.isFinite(+o?.[k])) r[k] = Math.min(hi, Math.max(lo, +o[k])); return r; };
  const START_STANDARD = { quer: { ...LAGEN.quer.START }, hoch: { ...LAGEN.hoch.START } };
  const startSetzen = (f, o) => { if (LAGEN[f]) LAGEN[f].START = { ...START_STANDARD[f], ...startPruefen(o) }; };
  const startBereit = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? fetch("werkstatt/web-schwung.json", { cache: "no-store" }) : Promise.resolve({ ok: false })).then(r => r.ok ? r.json() : {}).catch(() => ({}))
    .then(j => { j = j && typeof j === "object" ? j : {}; ["quer", "hoch"].forEach(f => { if (j[f]) startSetzen(f, j[f]); }); return j; });
  { const KEY = new URLSearchParams(location.search).get("k");
    if (KEY && window.parent !== window) {
      addEventListener("message", e => { if (e.origin !== location.origin) return; const m = e.data || {}; if (m.k !== KEY) return;
        if (m.typ === "start") startSetzen(m.format, m.werte); });
      startBereit.then(j => window.parent.postMessage({ typ: "bereit", k: KEY, standard: START_STANDARD, gemerkt: j }, location.origin)); } }
  let W = 0, H = 0, heroTop = 0, heroH = 1, heroLauf = 1, hoch = false;
  const pers = { left: 0, top: 0, w: 0, h: 0 };
  const mass = () => {
    W = html.clientWidth; H = innerHeight; hoch = W <= 900;
    LAGE = hoch ? LAGEN.hoch : LAGEN.quer;
    if (kamera) { kamera.style.width = W + "px"; kamera.style.height = H + "px"; }
    if (hero) { heroTop = hero.getBoundingClientRect().top + scrollY; heroH = hero.offsetHeight; heroLauf = Math.max(1, heroH - H); }
    if (person) {
      person.style.height = "";
      const knopf = $(".hero-unten .knopf");
      if (hoch && knopf) { const frei = H - (knopf.offsetTop + knopf.offsetHeight) - 12; if (person.offsetHeight > frei) person.style.height = Math.max(160, frei) + "px"; }
      pers.w = person.offsetWidth; pers.h = person.offsetHeight; pers.left = person.offsetLeft; pers.top = person.offsetTop; }
    textZonen.length = 0;
    if (heroText) for (const el of $$("h1, .hero-unterzeile, .hero-unten .knopf", heroText)) {
      let l = 0, t = 0, n = el; while (n && n !== heroText) { l += n.offsetLeft; t += n.offsetTop; n = n.offsetParent; }
      if (n === heroText) textZonen.push([l, t, l + el.offsetWidth, t + el.offsetHeight]); }
  };
  const textZonen = [];
  const warumEl = $(".warum"), warumBuehne = $(".warum-buehne"), wk = { top: 0, h: 1, w: 1, p: { p: 0, v: 0 }, voll: !bewegt, alt: "" };
  const intro = { s: bewegt ? 1.12 : 1, o: bewegt ? 0 : 1 };
  const lageAcht = (e, e2, t) => {
    const { START: S, MITTE: M, ENDE: E } = LAGE;
    const A1 = Math.exp(Math.log(S.A) + (Math.log(M.A) - Math.log(S.A)) * e), k = (S.A - A1) / (S.A - M.A);
    const A = A1 * Math.exp((Math.log(E.A) - Math.log(M.A)) * e2);
    let cx = (S.x + (M.x - S.x) * k + (E.x - M.x) * e2) * W, cy = (S.y + (M.y - S.y) * k + (E.y - M.y) * e2) * H;
    let sk = A * W / BREITE8 * intro.s, px = MX8, py = MY8;
    if (t > 0) {
      const skEnde = 1.08 * Math.hypot(W, H) / 2 / SCHLAUFE.innen, z = sanft(t);
      const skT = Math.exp(Math.log(sk) + (Math.log(skEnde) - Math.log(sk)) * z), m = sanft(t / .55);
      const zx = MX8 + (SCHLAUFE.x - MX8) * m, zy = MY8 + (SCHLAUFE.y - MY8) * m;
      const sx = cx + (zx - MX8) * sk, sy = cy - (zy - MY8) * sk;
      cx = sx + (W / 2 - sx) * m; cy = sy + (H / 2 - sy) * m; px = zx; py = zy; sk = skT;
    }
    const rot = (S.r || 0) * (1 - klemm(Number.isFinite(k) ? k : 1));
    return { cx, cy, sk, px, py, rot, A: sk * BREITE8 / W };
  };
  mass();
  const teileWoerter = el => {
    if (!el) return [];
    const teile = [];
    el.childNodes.forEach(n => { if (n.nodeType === 3) n.textContent.split(/\s+/).forEach(w => { if (w) teile.push(document.createTextNode(w)); });
      else if (n.nodeType === 1) teile.push(n.cloneNode(true)); });
    el.textContent = "";
    teile.forEach((t, i) => { const m = document.createElement("span"), w = document.createElement("span"); m.className = "wm"; w.className = "wi";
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
  const LB = $$(".station").map(st => ({ st, jahr: $(".station-jahr", st), voll: $(".jahr-voll", st), innen: $(".jahr-voll > span", st),
    rolle: $(".station-rolle > span", st), satz: $(".station-satz > span", st), text: $(".station-text > span", st), mitte: 0, alt: "" }));
  const zb = { w: 1, h: 1, top: 0, lauf: 1, x0: 0, weg: 1, sticky: false, halt: null };
  const zahlen = t => (t || "").trim().split(/\s+/).filter(Boolean).map(Number);
  const AUS = $$("[data-acht-aus]").map((el, i) => ({ el, c: $("canvas", el), x: $("canvas", el).getContext("2d"), sec: el.parentElement, name: "aus" + (i + 1),
    ruhig: el.hasAttribute("data-ruhig"), anKoralle: el.hasAttribute("data-an-koralle"), halb: +(el.dataset.halb || 0), quer: zahlen(el.dataset.quer), hoch: el.dataset.hoch ? zahlen(el.dataset.hoch) : null, sel: el.dataset.schutz || "",
    an: false, w: 1, h: 1, top: 0, cx: 0, cy: 0, sk: 1, s0: 0, s1: 1, rueck: false, zonen: [], sicht: false,
    q: { p: 0, v: 0 }, atem: { k: .55, p1: i * 1.7, p2: 1.3 + i, p3: 2.1 + i * .6, pb: 0 } }));
  const lageAus = () => {
    for (const A of AUS) {
      const cfg = hoch ? A.hoch : A.quer;
      A.an = !!(cfg && cfg.length === 3); A.el.style.display = A.an ? "" : "none"; if (!A.an) continue;
      const unten = (hoch ? A.el.dataset.hochAnker : A.el.dataset.querAnker) === "unten";
      A.el.classList.toggle("unten", unten);
      const Wf = A.sec.clientWidth, secH = A.sec.offsetHeight, [z, cxr, cyr] = cfg, Wb = Math.min(Wf, 1.6 * innerHeight);
      const sk = z * Wb / BREITE8, cx = cxr > .5 ? Wf - (1 - cxr) * Wb : cxr * Wb;
      let s0 = 2, s1 = -1, e0 = null, e1 = null;
      const st = ACHT.map(a => { const l = L8 * (.55 + .45 * a.ein) * 1.14 / 2 * sk, X = cx + (a.x - MX8) * sk, Y = -(a.y - MY8) * sk;
        return { a, X, Y, ex: Math.abs(Math.cos(a.w)) * l + 6, ey: Math.abs(Math.sin(a.w)) * l + 6 }; });
      const imX = o => o.X + o.ex > 0 && o.X - o.ex < Wf && !(A.halb && (A.halb === 1 ? o.a.s > .5 : o.a.s < .5));
      let h;
      if (!unten) { const cy = cyr * Wb; h = 0;
        for (const o of st) if (imX(o) && o.Y + cy + o.ey > 0 && o.Y + cy - o.ey < secH) h = Math.max(h, o.Y + cy + o.ey);
        h = Math.min(secH, Math.ceil(h)); A.cy = cy; }
      else { const ab = cyr * Wb; let oben = 0;
        for (const o of st) if (imX(o) && o.Y + ab - o.ey < 0) oben = Math.min(oben, o.Y + ab - o.ey);
        h = Math.min(secH, Math.ceil(-oben)); A.cy = h + ab; }
      A.w = Wf; A.h = Math.max(1, h); A.cx = cx; A.sk = sk; A.el.style.height = A.h + "px";
      for (const o of st) { const yy = o.Y + A.cy; if (imX(o) && yy + o.ey > 0 && yy - o.ey < A.h) { if (o.a.s < s0) { s0 = o.a.s; e0 = [o.X, yy]; } if (o.a.s > s1) { s1 = o.a.s; e1 = [o.X, yy]; } } }
      const kante = P => P ? Math.min(P[0], Wf - P[0], Math.abs(P[1]), Math.abs(A.h - P[1])) : 1e9;
      A.s0 = s0 > 1 ? 0 : s0; A.s1 = s1 < 0 ? 1 : s1; A.rueck = kante(e1) < kante(e0);
      const r0 = A.el.getBoundingClientRect();
      A.zonen = A.sel ? $$(A.sel, A.sec).filter(e => e.getClientRects().length).map(e => { const r = e.getBoundingClientRect();
        return { r: [r.left - r0.left, r.top - r0.top - 30, r.right - r0.left, r.bottom - r0.top + 30], m: 34, s: 1 }; }) : [];
      A.top = r0.top + scrollY;
      A.farbe = (getComputedStyle(A.el).getPropertyValue("--strich") || "").trim() || FARBE;
    }
  };
  const maleAus = (A, q, atem) => { if (!A.an) return;
    maleAcht(A.c, A.x, A.w, A.h, MX8, MY8, A.cx, A.cy, A.sk, atem, A.zonen.length ? { zonen: A.zonen } : null, 1, A.name, { q, s0: A.s0, s1: A.s1, rueck: A.rueck, halb: A.halb }, A.farbe); };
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
    const reihe = RF.map(o => { const w = o.l.offsetWidth, h = o.l.offsetHeight || 1; return { w, h, ar: w / h }; });
    RF.forEach((o, i) => { const R = reihe[i];
      const solo = hoch ? Math.min(R.w * 1.3, .84 * Wf, .15 * Hf * R.ar) : Math.min(R.w * 2.3, .5 * Wf, .19 * Hf * R.ar);
      o.l.style.width = solo.toFixed(1) + "px"; o.rs = R.w / solo; o.soloH = solo / R.ar; });
    if (!hoch) { const cw = breit - 2 * rand; RF.forEach((o, i) => { o.rx = (Wf - breit) / 2 + rand + (i + .5) * cw / RF.length - Wf / 2; o.ry = 0; }); }
    else { const gap = klemm(.09 * Hf, 56, 96), summe = reihe.reduce((t, R) => t + R.h, 0) + gap * (RF.length - 1); let yy = -summe / 2;
      RF.forEach((o, i) => { o.rx = 0; o.ry = yy + reihe[i].h / 2; yy += reihe[i].h + gap; }); }
  };
  const lageRest = () => {
    if (spurEl && LB.length) {
      const j = LB[0].jahr, r = LB[0].rolle.parentNode, jUnten = spurEl.offsetTop + j.offsetTop + j.offsetHeight;
      zb.sticky = getComputedStyle(spurEl).position === "absolute";
      const luft = Math.min(40, Math.max(18, innerHeight * .034));
      const bandH = Math.max(60, spurEl.offsetTop + r.offsetTop - jUnten - luft);
      zeitBand.style.top = jUnten + "px"; zeitBand.style.height = bandH + "px";
      zb.w = zeitBand.offsetWidth; zb.h = bandH;
      LB.forEach(o => { o.mitte = o.jahr.offsetLeft + o.jahr.offsetWidth / 2; o.alt = ""; });
      const Wf = html.clientWidth;
      zb.x0 = .64 * Wf - LB[0].mitte; zb.weg = Math.max(1, LB[LB.length - 1].mitte + zb.x0 - .36 * Wf);
      zb.halt = hoch ? [0, ...LB.map(o => klemm((zb.x0 - (.38 * Wf - o.mitte)) / zb.weg)), 1] : null;
      zb.top = woher.getBoundingClientRect().top + scrollY; zb.lauf = Math.max(1, woher.offsetHeight - innerHeight);
    }
    lageRef(); lageAus();
  };
  const heroSchutz = (dy, s, ty = 0, to = 1) => {
    if (!heroKopf || !pers.h) return null;
    const bw = pers.h * (personBild.naturalWidth && personBild.naturalHeight ? personBild.naturalWidth / personBild.naturalHeight : 1431 / 1595);
    const left = pers.left + pers.w - bw, top = pers.top + dy;
    const r = [left + heroKopf[0] * bw, top + heroKopf[1] * pers.h, left + heroKopf[2] * bw, top + heroKopf[3] * pers.h];
    const zonen = [];
    const oben = heroTop - scrollY + ty;
    for (const z of textZonen) zonen.push({ s: to, m: 56, r: [z[0], z[1] + oben, z[2], z[3] + oben], zaehlt: false });
    if (textZonen.length) { const rechts = Math.max(...textZonen.map(z => z[2])) + 24;
      zonen.push({ s: to, m: 48, r: [-1e5, -1e5, rechts, 1e5], zaehlt: false }); }
    return { zonen };
  };
  const navEl = $("#nav"), flaechenLagen = [];
  const navLagen = () => { flaechenLagen.length = 0; $$(".dunkel, .koralle").forEach(el => { const t = el.getBoundingClientRect().top + scrollY;
    flaechenLagen.push([t, t + el.offsetHeight, el.classList.contains("koralle") ? "k" : "d", el]); }); };
  const navZustand = () => { if (!navEl) return; const m = scrollY + (navEl.offsetHeight || 70) / 2;
    const L = flaechenLagen.find(([a, b]) => m >= a && m < b), typ = !L ? "" : L[3] === warumEl && !wk.voll ? "" : L[2];
    navEl.classList.toggle("auf-dunkel", typ === "d"); navEl.classList.toggle("auf-koralle", typ === "k"); };
  addEventListener("scroll", navZustand, { passive: true });
  const stillMalen = () => {
    mass(); lageRest(); navLagen(); navZustand();
    if (stift) { const L = lageAcht(0, 0, 0); maleAcht(leinwand, stift, W, H, L.px, L.py, L.cx, L.cy, L.sk, null, heroSchutz(0, 1), 1, "buehne", null, FARBE, L.rot); }
    if (zeitStift && zb.w > 1) maleSpur(zeitC, zeitStift, zb.w, zb.h, { off: 0, jetzt: 0, breit: 1, q: 1 });
    for (const A of AUS) maleAus(A, 1, null);
  };
  if (!bewegt) {
    belegeFertig();
    stillMalen(); addEventListener("resize", stillMalen);
    if (personBild && !personBild.complete) personBild.addEventListener("load", stillMalen);
    addEventListener("load", stillMalen);
    const farbeU = unterschriften(); karten(); navKnopf();
    menue(); welten(() => { stillMalen(); farbeU(); }); formular();
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ lerp: .09, smoothWheel: true, syncTouch: false });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.lagSmoothing(0);
  VOR.push(t => lenis.raf(t));
  window.SchwungSeite = { lenis };
  let zuletzt = performance.now();
  const kam = { p: 0, v: 0 }, schub = { p: 0, v: 0, ziel: 0 };
  const feder = (f, ziel, k, zeta, dt) => { f.v += ((ziel - f.p) * k - f.v * 2 * zeta * Math.sqrt(k)) * dt; f.p += f.v * dt; };
  let zeiger = null;
  if (feineMaus) {
    addEventListener("pointermove", e => { zeiger = [e.clientX, e.clientY]; }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { zeiger = null; });
  }
  const haltung = $("[data-lesen]"), halt = { p: 0, v: 0, alt: [] };
  let haltWoerter = [];
  if (haltung) haltWoerter = teileWoerter(haltung);
  const atem = { k: 1, p1: 0, p2: 1.3, p3: 2.1, pb: 0 };
  const zband = { pb: 0, f: { p: 0, v: 0 }, sicht: false };
  const stSek = $(".stimmen"), stBuehne = $(".stimmen-buehne"), stSpur = $(".stimmen-spur");
  const stInnen = $$(".stimme-innen"), stWer = $$(".stimme-wer"), stTakt = $$(".stimmen-takt i");
  const sti = { an: false, top: 0, lauf: 1, w: 1, f: { p: 0, v: 0 }, alt: "" };
  const lageStimmen = () => {
    sti.an = !!(stBuehne && getComputedStyle(stBuehne).position === "sticky"); sti.alt = "";
    if (!sti.an) { if (stSpur) stSpur.style.transform = ""; stInnen.concat(stWer).forEach(el => { el.style.transform = ""; el.style.opacity = ""; }); return; }
    sti.top = stSek.getBoundingClientRect().top + scrollY; sti.lauf = Math.max(1, stSek.offsetHeight - innerHeight); sti.w = stBuehne.clientWidth;
  };
  let heroSichtbar = true, neuMalen = false;
  const SH = { o: 1 };
  VOR.push(() => {
    const jetzt = performance.now(), dt = Math.min(1 / 30, (jetzt - zuletzt) / 1000); zuletzt = jetzt;
    const y = scrollY;
    const roh = klemm((y - heroTop) / heroLauf);
    feder(kam, roh, 150, 1, dt);
    if (Math.abs(kam.p - roh) < 1e-5 && Math.abs(kam.v) < 1e-5) { kam.p = roh; kam.v = 0; }
    const s = klemm(kam.p) * heroLauf / H;
    schub.ziel = klemm(Math.abs(lenis.velocity || 0) / 38);
    feder(schub, schub.ziel, 70, .45, dt);
    const sv = Math.max(-.12, schub.p), sp = Math.max(0, sv);
    const e = sanft((s - .1) / 1.2), e2 = sanft((s - 1.2) / .6), tauch = strecke(s, 2.25, 3.85), aus = sanft(strecke(s, 3.62, 3.88));
    const a = klemm(y - heroTop, 0, H * .6), o = 1 - sanft(a / (H * .4)), sinkt = sanft(a / (H * .5));
    const dy = sinkt * (pers.h + 24);
    if (person) { person.style.transform = `translate3d(0,${dy.toFixed(1)}px,0)`; person.style.visibility = sinkt >= 1 ? "hidden" : ""; }
    if (heroText) { heroText.style.opacity = o.toFixed(3); heroText.style.visibility = o > 0 ? "" : "hidden";
      heroText.style.transform = `translate3d(0,${(-a * .16).toFixed(1)}px,0)`; }
    if (schleier) schleier.style.opacity = o.toFixed(3);
    if (claim) { const auf = sanft((s - 1.28) / .44), weg = sanft(strecke(s, 2.1, 2.55));
      claim.style.transform = `translate3d(0,${((1 - auf) * 135 - weg * 60).toFixed(2)}%,0)`; claimP.style.opacity = (1 - weg).toFixed(3);
      if (claimUnter) { const u = sanft((s - 1.5) / .4); claimUnter.style.opacity = (u * (1 - weg)).toFixed(3); claimUnter.style.transform = `translate3d(0,${((1 - u) * 18 - weg * 30).toFixed(1)}px,0)`; } }
    const sicht = y < heroTop + heroH;
    if (sicht !== heroSichtbar) { heroSichtbar = sicht; leinwand.style.visibility = sicht ? "" : "hidden"; }
    const L = lageAcht(e, e2, tauch);
    const tempo = 1 + .35 * e2 + .6 * sp;
    atem.p1 += dt * TAU / 4.5 * tempo; atem.p2 += dt * TAU / 3.8 * tempo; atem.p3 += dt * TAU / 6 * tempo; atem.pb += dt * TAU / 5.5;
    atem.k = (1 + 1.1 * e2 * (1 - sanft(tauch / .4)) + .9 * sp) * klemm((LAGE.MITTE.A / L.A) ** .6, .5, 1.15) * (1 - .6 * sanft(tauch / .5));
    if (sicht && stift) maleAcht(leinwand, stift, W, H, L.px, L.py, L.cx, L.cy, L.sk, atem, heroSchutz(dy, sinkt >= 1 ? 0 : 1, -a * .16, o), intro.o * (1 - aus), "buehne", null, FARBE, L.rot);
    if (spurEl && zb.sticky) {
      const roh = klemm((y - zb.top) / zb.lauf);
      feder(zband.f, roh, 150, 1, dt);
      if (Math.abs(zband.f.p - roh) < 1e-5 && Math.abs(zband.f.v) < 1e-5) { zband.f.p = roh; zband.f.v = 0; }
      const imBild = y > zb.top - H * 1.1 && y < zb.top + zb.lauf + H * 1.1;
      if (imBild) {
        let p = klemm(zband.f.p);
        if (zb.halt && !window.SCHWUNG_OHNE_HALT) { const K = zb.halt; let j = 0; while (j < K.length - 2 && p > K[j + 1]) j++;
          const a = K[j], b = K[j + 1]; if (b > a) p = a + (b - a) * sanft(klemm(((p - a) / (b - a) - .16) / .68)); }
        const X = zb.x0 - p * zb.weg, neig = -7 * sv;
        spurEl.style.transform = `translate3d(${X.toFixed(1)}px,0,0) skewX(${neig.toFixed(2)}deg)`;
        for (const o of LB) {
          const q = klemm((.64 * W - (o.mitte + X)) / (.24 * W)), f = sanft(q / .8), r1 = sanft((q - .35) / .4), r2 = sanft((q - .5) / .4), r3 = sanft((q - .6) / .4);
          const k = `${f.toFixed(3)}|${r1.toFixed(3)}|${r2.toFixed(3)}|${r3.toFixed(3)}`; if (k === o.alt) continue; o.alt = k;
          o.voll.style.transform = `translate3d(${((f - 1) * 101).toFixed(2)}%,0,0)`;
          o.innen.style.transform = `translate3d(${((1 - f) * 101).toFixed(2)}%,0,0)`;
          o.rolle.style.transform = `translate3d(0,${((1 - r1) * 115).toFixed(1)}%,0)`;
          o.satz.style.transform = `translate3d(0,${((1 - r2) * 115).toFixed(1)}%,0)`;
          if (o.text) o.text.style.transform = `translate3d(0,${((1 - r3) * 115).toFixed(1)}%,0)`;
        }
        zband.pb += dt * .35 * (1 + sp);
        if (zeitStift) maleSpur(zeitC, zeitStift, zb.w, zb.h, { off: X, jetzt: .52 * W, breit: .26 * W, pb: zband.pb, sp });
      }
    }
    if (rs.an && rs.sicht) {
      const roh = klemm((y - rs.top + .45 * H) / (rs.lauf + .45 * H));
      feder(rs.p, roh, 150, 1, dt);
      if (Math.abs(rs.p.p - roh) < 1e-5 && Math.abs(rs.p.v) < 1e-5) { rs.p.p = roh; rs.p.v = 0; }
      const u = klemm(rs.p.p) * 4.1 - .1;
      if (u > 3.05) rs.gz = 1; else if (u < 2.9) rs.gz = 0;
      feder(rs.g, rs.gz, 110, .55, dt);
      if (Math.abs(rs.g.p - rs.gz) < 1e-4 && Math.abs(rs.g.v) < 1e-4) { rs.g.p = rs.gz; rs.g.v = 0; }
      const g = rs.g.p, gk = klemm(g), n = RF.length;
      RF.forEach((o, i) => {
        const t = u - i, ein = sanft((t + .22) / .45), halt = klemm((t - .2) / .5), weg = i < n - 1 ? sanft((t - .66) / .3) : 0;
        const y0 = H * (.14 * (1 - ein) + .025 - .05 * halt - .17 * weg) + sp * .035 * H * (1 - gk);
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
    }
    for (const A of AUS) {
      if (!A.an || !A.sicht) continue;
      const top = A.top - y;
      feder(A.q, A.anKoralle ? klemm((klemm(wk.p.p) - .5) / .45) : klemm((H * .95 - top) / (H * .45)), 38, 1, dt);
      const at = A.atem, tempo = 1 + .6 * sp;
      at.p1 += dt * TAU / 4.5 * tempo; at.p2 += dt * TAU / 3.8 * tempo; at.p3 += dt * TAU / 6 * tempo; at.pb += dt * TAU / 5.5;
      at.k = .5 * (1 + 1.2 * sp) * (A.ruhig ? .5 : 1);
      maleAus(A, klemm(A.q.p), at);
    }
    if (haltung) { const r0 = klemm((klemm(wk.p.p) - .22) / .6);
      feder(halt, r0, 90, 1, dt); const N = haltWoerter.length, Lw = 3, hp = klemm(halt.p);
      for (let i = 0; i < N; i++) { const t = sanft((hp * (N + Lw) - i) / Lw), v = ((1 - t) * 112).toFixed(1);
        if (halt.alt[i] !== v) { halt.alt[i] = v; haltWoerter[i].style.transform = v === "0.0" ? "none" : `translate3d(0,${v}%,0)`; } } }
    if (sti.an) {
      const roh = klemm((y - sti.top) / sti.lauf);
      feder(sti.f, roh, 150, 1, dt);
      if (Math.abs(sti.f.p - roh) < 1e-5 && Math.abs(sti.f.v) < 1e-5) { sti.f.p = roh; sti.f.v = 0; }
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
    else { const A = AUS.find(A => A.el === e.target); if (A) A.sicht = e.isIntersecting; }
  }), { rootMargin: "160px 0px" });
  if (refSek) io.observe(refSek); AUS.forEach(A => io.observe(A.el));
  html.classList.add("bereit");
  belegeStart(); linienNeu(true);
  gsap.to(intro, { s: 1, o: 1, duration: 3, ease: "power3.out", delay: .1 });
  gsap.fromTo(personBild, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1.8, ease: "expo.out", delay: .25, onStart: () => { person.style.opacity = 1; } });
  const navEin = $$(".nav [data-ein]");
  gsap.fromTo(navEin, { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: .07, delay: .35 });
  const navCta = $(".nav-cta");
  if (navCta && getComputedStyle(navCta).display !== "none") gsap.timeline({ delay: .85 })
    .fromTo(navCta, { opacity: 1, x: 22, clipPath: "inset(0% 0% 0% 100% round 999px)" }, { x: 0, clipPath: "inset(0% 0% 0% 0% round 999px)", duration: 1.15, ease: "expo.out", clearProps: "clipPath,transform,opacity" })
    .fromTo($$(".nav-cta-text, .nav-cta-pfeil", navCta), { opacity: 0, x: 16 }, { opacity: 1, x: 0, duration: 1, ease: "back.out(1.7)", stagger: .09, clearProps: "transform,opacity" }, "-=.9");
  else if (navCta) navCta.style.opacity = "1";
  const kopfWoerter = teileWoerter($('[data-hero="headline"]'));
  const tl = gsap.timeline({ delay: .5, defaults: { ease: "expo.out" } });
  tl.fromTo(kopfWoerter, { yPercent: 112, y: 0 }, { yPercent: 0, y: 0, duration: 1.5, stagger: .075 })
    .fromTo(".hero-unterzeile", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.2 }, "-=1.05")
    .fromTo(".hero-unten .knopf", { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "power2.out" }, "-=1");
  $$("[data-zeilen]").forEach(h => {
    const z = $$(".zeile > span", h);
    gsap.fromTo(z, { yPercent: 108, y: 0 }, { yPercent: 0, y: 0, duration: 1.35, ease: "expo.out", stagger: .1,
      scrollTrigger: { trigger: h, start: "top 88%", once: true } });
  });
  ScrollTrigger.batch("[data-auftritt]", {
    start: "top 90%", once: true,
    onEnter: els => {
      gsap.to(els, { opacity: 1, y: 0, duration: 1.2, ease: "power3.out", stagger: .12, overwrite: true });
      els.forEach(el => el.classList.add("an"));
    },
  });
  $$("[data-linien]").forEach(el => {
    if (el.closest(".pfeiler-zeile")) return;
    ScrollTrigger.create({ trigger: el, start: "top 88%", once: true, onEnter: () => zeigeLinien(el, 0) });
  });
  [".ang", ".beleg"].forEach(sel => $$(sel).forEach((el, k) => { const z = el.matches(".ang") ? $(".ang-text", el) : el; if (z) z.style.setProperty("--linie-verz", (k * .14).toFixed(2) + "s"); }));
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
    const st = { trigger: fm, start: "top 92%", end: "top 30%", scrub: .8 };
    gsap.fromTo($(".foto-vorhang", fm), { scaleY: 1 }, { scaleY: 0, ease: "power2.inOut", scrollTrigger: st });
    gsap.fromTo($("img", fm), { scale: 1.12 }, { scale: 1, ease: "none", scrollTrigger: { ...st } });
  });
  const nav = $("#nav");
  let navY = 0;
  lenis.on("scroll", ({ scroll, direction }) => {
    if (nav.classList.contains("offen")) return;
    if (scroll > 260 && direction > 0 && scroll - navY > 6 && !nav.contains(document.activeElement)) nav.classList.add("weg");
    else if (direction < 0 || scroll < 260) nav.classList.remove("weg");
    nav.classList.toggle("unterlegt", scroll > heroTop + heroLauf + 40);
    navY = scroll;
  });
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute("href");
    if (id === "#") { e.preventDefault(); return; }
    const ziel = id === "#top" ? hero : $(id); if (!ziel) return;
    e.preventDefault(); schliesseMenue();
    lenis.scrollTo(id === "#top" ? 0 : ziel, { offset: id === "#top" ? 0 : -40, duration: 1.8, easing: k => -(Math.cos(Math.PI * k) - 1) / 2 });
    const fokus = id === "#inhalt" ? $(".hero-text h1") : ziel;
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
  const schliesseMenue = menue(lenis);
  formular(gsap);
  const farbeU = unterschriften(); karten(); navKnopf();
  const dokTop = el => el.getBoundingClientRect().top + scrollY;
  const lage = () => {
    lageRest(); lageStimmen(); navLagen(); navZustand();
    if (warumEl) { wk.top = dokTop(warumEl); wk.h = warumBuehne.offsetHeight; wk.w = warumBuehne.clientWidth; wk.alt = ""; }
  };
  const neu = erzwingen => { mass(); linienNeu(erzwingen === true); lage(); };
  welten(() => { neu(true); farbeU(); ScrollTrigger.refresh(); });
  addEventListener("resize", neu);
  if (window.ResizeObserver) new ResizeObserver(() => { mass(); lage(); }).observe(document.body);
  ScrollTrigger.addEventListener("refresh", neu);
  neu();
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { neu(true); ScrollTrigger.refresh(); });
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
  function welten(nachher) {
    const knoepfe = $$("[data-welt-knopf]"), meta = $('meta[name="theme-color"]');
    const setze = (n, schreiben) => {
      html.setAttribute("data-welt", n);
      knoepfe.forEach(k => k.setAttribute("aria-pressed", k.dataset.weltKnopf === n ? "true" : "false"));
      if (meta) meta.content = n === "1" ? "#EBE2D2" : "#FFFFFF";
      leseFarbe();
      if (schreiben) { try { const u = new URL(location.href); if (n === "1") u.searchParams.set("welt", "1"); else u.searchParams.delete("welt"); history.replaceState(null, "", u); } catch (e) {   } }
      const fertig = () => { if (nachher) nachher(); };
      fertig();
      const fam = n === "2" ? "Sora" : '"Instrument Sans"';
      if (document.fonts && document.fonts.load) Promise.all([document.fonts.load(`600 40px ${fam}`), document.fonts.load(`700 40px ${fam}`), document.fonts.load(`500 20px ${fam}`)]).then(fertig, fertig);
    };
    knoepfe.forEach(k => k.addEventListener("click", () => setze(k.dataset.weltKnopf, true)));
    window.SchwungWelt = n => setze(String(n), true);
    setze(html.getAttribute("data-welt") === "1" ? "1" : "2", false);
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
      const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("voll", e.isIntersecting)), { threshold: .7 });
      ks.forEach(k => io.observe(k));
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
