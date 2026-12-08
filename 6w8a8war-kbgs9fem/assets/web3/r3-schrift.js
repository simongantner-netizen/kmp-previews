
(() => {
  const html = document.documentElement;
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const libs = !!(window.gsap && window.ScrollTrigger && window.Lenis);
  const bewegt = !ruhig && libs && html.classList.contains("bewegt");
  if (!bewegt) html.classList.remove("bewegt");
  const VOR = window.VorMalen || [];
  const feineMaus = matchMedia("(pointer: fine)").matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const klemm = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const sanft = k => { k = klemm(k); return k * k * (3 - 2 * k); };
  const strecke = (v, a, b) => klemm((v - a) / (b - a));
  const zahlen = t => (t || "").trim().split(/\s+/).filter(Boolean).map(Number);
  const dokTop = el => el.getBoundingClientRect().top + scrollY;
  const pixel = () => Math.min(devicePixelRatio || 1, 2);
  const FORM = [[2, .048, .4], [3, .022, 1.9]], FORM_SUMME = FORM.reduce((t, f) => t + f[1], 0);
  const atemWert = t => { const p = ((t % 10) + 10) % 10 / 10; return p < .4 ? .5 - .5 * Math.cos(Math.PI * p / .4) : .5 + .5 * Math.cos(Math.PI * (p - .4) / .6); };
  const PUNKTE = 84;
  const kieselPolygon = (cx, cy, R, st, dr) => {
    let s = "polygon(";
    for (let i = 0; i < PUNKTE; i++) { const w = i / PUNKTE * Math.PI * 2; let r = 1;
      for (const [k, amp, ph] of FORM) r += amp * st * Math.sin(k * w + ph + dr * (k % 2 ? 1 : -1));
      s += (i ? "," : "") + (cx + Math.cos(w) * R * r).toFixed(1) + "px " + (cy + Math.sin(w) * R * r).toFixed(1) + "px"; }
    return s + ")";
  };
  const FL = $$("[data-flaeche]").map(host => {
    const art = host.dataset.flaeche, lay = $(".flaeche", host), [kx, ky] = zahlen(host.dataset.kiesel || ".5 .5");
    const [la, lb] = host.dataset.lauf ? zahlen(host.dataset.lauf) : (art === "vorhang" ? [.98, .62] : [.98, .8]);
    return { host, lay, art, kx, ky, la, lb, phase: +(host.dataset.phase || 0), ton: host.dataset.ton, basis: host.dataset.basis,
      f: { p: 0, v: 0 }, top: 0, hostH: 1, w: 1, h: 1, lauf: 1, Rmax: 1, sticky: false, T: 1e9, LT: 1e9, kante: 0, R: 0, ri: 0, cx: 0, cy: 0, alt: "", warten: [] };
  });
  const flaecheVon = el => { const host = el.closest("[data-flaeche]"); return host ? FL.find(F => F.host === host) : null; };
  const deckt = (F, b) => {
    const f = klemm(F.f.p); if (f >= .999) return true; if (f <= 0) return false;
    if (F.art === "vorhang") return b[3] <= F.kante;
    for (const [x, y] of [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]]) if (Math.hypot(x - F.cx, y - F.cy) > F.ri) return false;
    return true;
  };
  const zeigeWenn = (el, fn) => {
    const F = bewegt && flaecheVon(el);
    if (!F || F.f.p >= .999) return fn();
    const r = el.getBoundingClientRect(), l = F.lay.getBoundingClientRect();
    const b = [r.left - l.left, r.top - l.top, r.right - l.left, r.bottom - l.top];
    if (deckt(F, b)) return fn();
    F.warten.push({ b, fn });
  };
  let W = html.clientWidth, H = innerHeight, hoch = W <= 900;
  const hero = $(".hero"), buehne = $(".buehne"), tinte = $(".buehne-tinte"), person = $(".hero-person"), personBild = person && $("img", person);
  const kopf = personBild && personBild.dataset.kopf ? zahlen(personBild.dataset.kopf) : null;
  const heroText = $(".hero-text"), claim = $(".buehne-claim .zeile > span"), claimP = $(".buehne-claim"), claimUnter = $(".buehne-unter");
  const hk = { top: 0, h: 1, lauf: 1, persH: 1, f: { p: 0, v: 0 }, c: 0 };
  const warumEl = $(".warum"), haltung = $("[data-lesen]");
  const woher = $(".woher"), spurEl = $(".zeit-spur"), achse = $(".zeit-achse"), fuellung = $(".zeit-fuellung");
  const LB = $$(".station").map(st => ({ st, jahr: $(".station-jahr", st), voll: $(".jahr-voll", st), innen: $(".jahr-voll > span", st),
    rolle: $(".station-rolle > span", st), satz: $(".station-satz > span", st), text: $(".station-text > span", st), punkt: $(".station-punkt", st),
    mitte: 0, px: 0, jetzt: false, alt: "" }));
  const zb = { top: 0, lauf: 1, x0: 0, weg: 1, sticky: false, halt: null, al: 0, ab: 1, f: { p: 0, v: 0 }, alt: "" };
  const lageZeit = () => {
    if (!spurEl || !LB.length) return;
    zb.sticky = bewegt && getComputedStyle(spurEl).position === "absolute";
    LB.forEach(o => { o.mitte = o.st.offsetLeft + o.jahr.offsetLeft + o.jahr.offsetWidth / 2; o.px = o.st.offsetLeft + o.punkt.offsetLeft + o.punkt.offsetWidth / 2; o.alt = ""; });
    const steht = getComputedStyle(achse).width === "3px";
    if (!steht) {
      const ende = zb.sticky ? LB[LB.length - 1].st.offsetLeft + LB[LB.length - 1].st.offsetWidth : spurEl.clientWidth - parseFloat(getComputedStyle(spurEl).paddingRight || 0);
      zb.al = zb.sticky ? LB[0].px - 2 * W : LB[0].px; zb.ab = Math.max(1, ende - zb.al);
      spurEl.style.setProperty("--achse-l", zb.al.toFixed(1) + "px"); spurEl.style.setProperty("--achse-b", zb.ab.toFixed(1) + "px");
    } else { spurEl.style.removeProperty("--achse-l"); spurEl.style.removeProperty("--achse-b"); }
    if (!zb.sticky) return;
    zb.x0 = .64 * W - LB[0].mitte; zb.weg = Math.max(1, LB[LB.length - 1].mitte + zb.x0 - .36 * W);
    zb.halt = hoch ? [0, ...LB.map(o => klemm((zb.x0 - (.38 * W - o.mitte)) / zb.weg)), 1] : null;
    zb.top = dokTop(woher); zb.lauf = Math.max(1, woher.offsetHeight - H);
  };
  const refSek = $(".referenzen"), refBuehne = $(".ref-buehne"), refKopf = $(".ref-kopf"), refLogos = $$(".ref-logo");
  const RF = refLogos.map(l => ({ l, rx: 0, ry: 0, rs: 1, alt: "" }));
  const rs = { an: false, top: 0, lauf: 1, p: { p: 0, v: 0 }, g: { p: 0, v: 0 }, gz: 0 };
  const lageRef = () => {
    if (!refSek || !refBuehne) return;
    rs.an = bewegt && getComputedStyle(refBuehne).position === "sticky";
    RF.forEach(o => { o.l.style.width = ""; o.alt = ""; });
    if (!rs.an) { RF.forEach(o => { o.l.style.transform = ""; o.l.style.opacity = ""; }); return; }
    rs.top = dokTop(refSek); rs.lauf = Math.max(1, refSek.offsetHeight - H);
    const breit = Math.min(W, 1920), rand = parseFloat(getComputedStyle(refKopf).paddingLeft) || 0;
    const reihe = RF.map(o => { const w = o.l.offsetWidth, h = o.l.offsetHeight || 1; return { w, h, ar: w / h }; });
    RF.forEach((o, i) => { const R = reihe[i];
      const solo = hoch ? Math.min(R.w * 1.3, .84 * W, .15 * H * R.ar) : Math.min(R.w * 2.3, .5 * W, .19 * H * R.ar);
      o.l.style.width = solo.toFixed(1) + "px"; o.rs = R.w / solo; });
    if (!hoch) { const cw = breit - 2 * rand; RF.forEach((o, i) => { o.rx = (W - breit) / 2 + rand + (i + .5) * cw / RF.length - W / 2; o.ry = 0; }); }
    else { const gap = klemm(.09 * H, 56, 96), summe = reihe.reduce((t, R) => t + R.h, 0) + gap * (RF.length - 1); let yy = -summe / 2;
      RF.forEach((o, i) => { o.rx = 0; o.ry = yy + reihe[i].h / 2; yy += reihe[i].h + gap; }); }
  };
  const stSek = $(".stimmen"), stBuehne = $(".stimmen-buehne"), stSpur = $(".stimmen-spur");
  const stInnen = $$(".stimme-innen"), stWer = $$(".stimme-wer"), stTakt = $$(".stimmen-takt i");
  const sti = { an: false, top: 0, lauf: 1, w: 1, f: { p: 0, v: 0 }, alt: "" };
  const lageStimmen = () => {
    sti.an = bewegt && !!(stBuehne && getComputedStyle(stBuehne).position === "sticky"); sti.alt = "";
    if (!sti.an) { if (stSpur) stSpur.style.transform = ""; stInnen.concat(stWer).forEach(el => { el.style.transform = ""; el.style.opacity = ""; }); return; }
    sti.top = dokTop(stSek); sti.lauf = Math.max(1, stSek.offsetHeight - H); sti.w = stBuehne.clientWidth;
  };
  const navEl = $("#nav"), ZONEN = [];
  const lageZonen = () => { ZONEN.length = 0;
    $$("[data-ton]").forEach(el => { const t = dokTop(el); ZONEN.push({ el, t, b: t + el.offsetHeight, ton: el.dataset.ton, F: FL.find(F => F.host === el) || null }); }); };
  const lageFlaechen = () => {
    for (const F of FL) {
      F.top = dokTop(F.host); F.hostH = F.host.offsetHeight; F.w = F.lay.clientWidth; F.h = F.lay.clientHeight;
      F.sticky = getComputedStyle(F.lay.parentElement).position === "sticky";
      F.cx = F.kx * F.w; F.cy = F.ky * F.h; F.alt = "";
      const tmin = F.top - (html.scrollHeight - H); F.lauf = Math.max(1, Math.min(F.lb * H, F.la * H - tmin));
      F.Rmax = Math.hypot(Math.max(F.cx, F.w - F.cx), Math.max(F.cy, F.h - F.cy)) / (1 - FORM_SUMME * 2.85) * 1.02;
    }
  };
  const mass = () => {
    W = html.clientWidth; H = innerHeight; hoch = W <= 900;
    if (hero) { hk.top = dokTop(hero); hk.h = hero.offsetHeight; hk.lauf = Math.max(1, hk.h - H); }
    if (person) {
      person.style.height = "";
      const knopf = $(".hero-unten .knopf");
      if (hoch && knopf) { const frei = H - (knopf.offsetTop + knopf.offsetHeight) - 12; if (person.offsetHeight > frei) person.style.height = Math.max(160, frei) + "px"; }
      hk.persH = person.offsetHeight;
    }
  };
  const lage = () => { mass(); lageFlaechen(); lageZeit(); lageRef(); lageStimmen(); lageZonen(); };
  let navTon = "";
  const navZustand = y => {
    if (!navEl) return;
    const m = y + (navEl.offsetHeight || 70) / 2; let ton = "w";
    for (const Z of ZONEN) {
      if (m < Z.t || m >= Z.b) continue;
      if (Z.el === hero) { ton = bewegt && hk.c * H > m - y ? "d" : "w"; continue; }
      if (!bewegt || !Z.F) { ton = Z.ton; continue; }
      const F = Z.F, f = klemm(F.f.p);
      let drauf = f >= .999;
      if (!drauf && f > 0) { const py = m - y - F.LT;
        drauf = F.art === "vorhang" ? py <= F.kante : Math.hypot(W / 2 - F.cx, py - F.cy) < F.ri; }
      ton = drauf ? F.ton : F.basis;
    }
    if (ton === navTon) return; navTon = ton;
    navEl.classList.toggle("auf-hell", ton === "h"); navEl.classList.toggle("auf-dunkel", ton === "d"); navEl.classList.toggle("auf-koralle", ton === "k");
  };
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
  if (!bewegt) {
    const still = () => { lage(); navZustand(scrollY); };
    still(); addEventListener("resize", still); addEventListener("load", still);
    if (document.fonts) document.fonts.ready.then(still);
    addEventListener("scroll", () => navZustand(scrollY), { passive: true });
    $$(".foto").forEach(f => f.classList.add("gezeigt"));
    unterschriften(); karten(); navKnopf(); menue(null); formular(null);
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ lerp: .09, smoothWheel: true, syncTouch: false });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.lagSmoothing(0);
  VOR.push(t => lenis.raf(t));
  window.SchriftSeite = { lenis, FL, hk };
  let zuletzt = performance.now(), zeit = 0;
  const feder = (f, ziel, k, zeta, dt) => { f.v += ((ziel - f.p) * k - f.v * 2 * zeta * Math.sqrt(k)) * dt; f.p += f.v * dt; };
  const ruhe = (f, ziel, e) => { if (Math.abs(f.p - ziel) < e && Math.abs(f.v) < e) { f.p = ziel; f.v = 0; } };
  const schub = { p: 0, v: 0 };
  let haltWoerter = haltung ? teileWoerter(haltung) : [];
  const halt = { p: 0, v: 0, alt: [] };
  VOR.push(() => {
    const jetzt = performance.now(), dt = Math.min(1 / 30, (jetzt - zuletzt) / 1000); zuletzt = jetzt; zeit += dt;
    const y = scrollY;
    feder(schub, klemm((lenis.velocity || 0) / 38, -1, 1), 70, .45, dt);
    const sv = schub.p, unruhe = Math.min(1, Math.abs(sv));
    if (hero) {
      const roh = klemm((y - hk.top) / H, 0, hk.lauf / H);
      feder(hk.f, roh, 150, 1, dt); ruhe(hk.f, roh, 1e-5);
      const s = Math.max(0, hk.f.p);
      if (y < hk.top + hk.h + 10) {
        const sinkt = sanft(s / .5), o = 1 - sanft(s / .4);
        if (person) { person.style.transform = `translate3d(0,${(sinkt * (hk.persH + 24)).toFixed(1)}px,0)`; person.style.visibility = sinkt >= 1 ? "hidden" : ""; }
        if (heroText) { heroText.style.opacity = o.toFixed(3); heroText.style.visibility = o > 0 ? "" : "hidden"; heroText.style.transform = `translate3d(0,${(-s * H * .16).toFixed(1)}px,0)`; }
        let kante = sanft(strecke(s, .26, .82)) * H;
        if (sinkt < 1 && kopf) kante = Math.min(kante, H - hk.persH + sinkt * (hk.persH + 24) + kopf[1] * hk.persH - 90);
        kante = klemm(kante, 0, H); hk.c = kante / H;
        const k = hk.c >= .999 ? "none" : `inset(0 0 ${(H - kante).toFixed(1)}px 0)`;
        if (k !== tinte._alt) { tinte._alt = k; tinte.style.clipPath = k; }
        if (claimP) { const v = sinkt >= 1 ? "visible" : "hidden"; if (claimP.style.visibility !== v) claimP.style.visibility = v; }
        if (claim) { const auf = sanft(strecke(s, .6, 1.02));
          claim.style.transform = `translate3d(0,${((1 - auf) * 135).toFixed(2)}%,0) skewX(${(-5 * sv).toFixed(2)}deg)`;
          if (claimUnter) { const u = sanft(strecke(s, .8, 1.12)); claimUnter.style.opacity = u.toFixed(3); claimUnter.style.transform = `translate3d(0,${((1 - u) * 18).toFixed(1)}px,0)`; } }
      }
    }
    for (const F of FL) {
      const T = F.top - y, ziel = klemm((F.la * H - T) / F.lauf);
      F.T = T; F.LT = F.sticky ? Math.min(Math.max(T, 0), T + F.hostH - H) : T;
      const sicht = T < H * 1.15 && T + F.hostH > -H * .15;
      if (sicht) { feder(F.f, ziel, 90, 1, dt); ruhe(F.f, ziel, 1e-4); } else { F.f.p = ziel; F.f.v = 0; }
      const f = klemm(F.f.p);
      let k;
      if (F.art === "vorhang") {
        F.kante = f * Math.max(0, H - F.LT);
        k = f >= .999 ? "none" : f <= 0 ? "inset(0 0 100% 0)" : `inset(0 0 ${Math.max(0, F.h - F.kante).toFixed(1)}px 0)`;
      } else {
        const ein = atemWert(zeit + F.phase), st = 1.86 - 1.26 * ein + unruhe * .95, dr = zeit * .2 + ein * .9 + F.phase;
        F.R = F.Rmax * Math.pow(f, 1.1); F.ri = F.R * (1 - FORM_SUMME * st);
        k = f >= .999 ? "none" : f <= 0 ? "circle(0px at 50% 50%)" : (sicht ? kieselPolygon(F.cx, F.cy, F.R, st, dr) : F.alt);
      }
      if (k !== F.alt) { F.alt = k; F.lay.style.clipPath = k; }
      if (F.warten.length) F.warten = F.warten.filter(w => { if (deckt(F, w.b)) { w.fn(); return false; } return true; });
    }
    if (haltung && warumEl) { const F = flaecheVon(haltung), r0 = F ? klemm((klemm(F.f.p) - .3) / .55) : 1;
      feder(halt, r0, 90, 1, dt); const N = haltWoerter.length, Lw = 3, hp = klemm(halt.p);
      for (let i = 0; i < N; i++) { const t = sanft((hp * (N + Lw) - i) / Lw), v = ((1 - t) * 112).toFixed(1);
        if (halt.alt[i] !== v) { halt.alt[i] = v; haltWoerter[i].style.transform = v === "0.0" ? "none" : `translate3d(0,${v}%,0)`; } } }
    if (zb.sticky) {
      const roh = klemm((y - zb.top) / zb.lauf);
      feder(zb.f, roh, 150, 1, dt); ruhe(zb.f, roh, 1e-5);
      if (y > zb.top - H * 1.1 && y < zb.top + zb.lauf + H * 1.1) {
        let p = klemm(zb.f.p);
        if (zb.halt) { const K = zb.halt; let j = 0; while (j < K.length - 2 && p > K[j + 1]) j++;
          const a = K[j], b = K[j + 1]; if (b > a) p = a + (b - a) * sanft(klemm(((p - a) / (b - a) - .16) / .68)); }
        const X = zb.x0 - p * zb.weg, neig = -5 * sv, marke = .52 * W;
        const sk = `${X.toFixed(1)}|${neig.toFixed(2)}`;
        if (sk !== zb.alt) { zb.alt = sk; spurEl.style.transform = `translate3d(${X.toFixed(1)}px,0,0) skewX(${neig.toFixed(2)}deg)`;
          fuellung.style.transform = `scaleX(${klemm((marke - X - zb.al) / zb.ab).toFixed(4)})`; }
        for (const o of LB) {
          const da = o.px + X <= marke; if (da !== o.jetzt) { o.jetzt = da; o.st.classList.toggle("jetzt", da); }
          const q = klemm((.64 * W - (o.mitte + X)) / (.24 * W)), f = sanft(q / .8), r1 = sanft((q - .35) / .4), r2 = sanft((q - .5) / .4), r3 = sanft((q - .6) / .4);
          const k = `${f.toFixed(3)}|${r1.toFixed(3)}|${r2.toFixed(3)}|${r3.toFixed(3)}`; if (k === o.alt) continue; o.alt = k;
          o.voll.style.transform = `translate3d(${((f - 1) * 101).toFixed(2)}%,0,0)`;
          o.innen.style.transform = `translate3d(${((1 - f) * 101).toFixed(2)}%,0,0)`;
          o.rolle.style.transform = `translate3d(0,${((1 - r1) * 115).toFixed(1)}%,0)`;
          o.satz.style.transform = `translate3d(0,${((1 - r2) * 115).toFixed(1)}%,0)`;
          if (o.text) o.text.style.transform = `translate3d(0,${((1 - r3) * 115).toFixed(1)}%,0)`;
        }
      }
    }
    if (rs.an && y > rs.top - H * 1.2 && y < rs.top + rs.lauf + H * 1.2) {
      const roh = klemm((y - rs.top + .45 * H) / (rs.lauf + .45 * H));
      feder(rs.p, roh, 150, 1, dt); ruhe(rs.p, roh, 1e-5);
      const u = klemm(rs.p.p) * 4.1 - .1;
      if (u > 3.05) rs.gz = 1; else if (u < 2.9) rs.gz = 0;
      feder(rs.g, rs.gz, 110, .55, dt); ruhe(rs.g, rs.gz, 1e-4);
      const g = rs.g.p, gk = klemm(g), n = RF.length, sp = Math.max(0, sv);
      RF.forEach((o, i) => {
        const t = u - i, ein = sanft((t + .22) / .45), hl = klemm((t - .2) / .5), weg = i < n - 1 ? sanft((t - .66) / .3) : 0;
        const y0 = H * (.14 * (1 - ein) + .025 - .05 * hl - .17 * weg) + sp * .035 * H * (1 - gk);
        const xx = o.rx * g, yy = y0 + (o.ry - y0) * g, sc = 1 + (o.rs - 1) * g, solo = ein * (1 - weg) ** 2, op = klemm(solo + (1 - solo) * gk);
        const k = `${xx.toFixed(1)}|${yy.toFixed(1)}|${sc.toFixed(4)}|${op.toFixed(3)}`; if (k === o.alt) return; o.alt = k;
        o.l.style.transform = `translate3d(${xx.toFixed(1)}px,${yy.toFixed(1)}px,0) translate(-50%,-50%) scale(${sc.toFixed(4)})`;
        o.l.style.opacity = op.toFixed(3);
      });
    }
    if (sti.an) {
      const roh = klemm((y - sti.top) / sti.lauf);
      feder(sti.f, roh, 150, 1, dt); ruhe(sti.f, roh, 1e-5);
      if (y > sti.top - H * 1.1 && y < sti.top + sti.lauf + H * 1.1) {
        const n = stInnen.length, r0 = klemm(sti.f.p) * (n - 1), j = Math.min(n - 2, Math.floor(r0));
        const u = j + sanft(klemm((r0 - j - .2) / .6)), neig = -4.5 * Math.max(-.12, sv);
        const k = `${u.toFixed(4)}|${neig.toFixed(2)}`;
        if (k !== sti.alt) { sti.alt = k;
          stSpur.style.transform = `translate3d(${(-u * sti.w).toFixed(1)}px,0,0) skewX(${neig.toFixed(2)}deg)`;
          for (let i = 0; i < n; i++) { const dd = i - u, a = Math.min(1, Math.abs(dd));
            stInnen[i].style.transform = `translate3d(${(dd * .14 * sti.w).toFixed(1)}px,0,0)`; stInnen[i].style.opacity = (1 - .75 * a).toFixed(3);
            if (stWer[i]) stWer[i].style.transform = `translate3d(${(dd * .1 * sti.w).toFixed(1)}px,0,0)`;
            if (stTakt[i]) stTakt[i].style.setProperty("--f", klemm(1 - Math.abs(dd)).toFixed(3)); } }
      }
    }
    navZustand(y);
    for (const m of magnete) {
      feder(m.fx, m.tx, 170, .42, dt); feder(m.fy, m.ty, 170, .42, dt);
      const ruht = Math.abs(m.fx.p) + Math.abs(m.fy.p) + Math.abs(m.fx.v) + Math.abs(m.fy.v) < .01 && !m.tx && !m.ty;
      if (ruht) { if (m.an) { m.el.style.transform = ""; m.an = false; } continue; }
      m.an = true; m.el.style.transform = `translate3d(${m.fx.p.toFixed(2)}px,${m.fy.p.toFixed(2)}px,0)`;
    }
  });
  html.classList.add("bereit");
  $$(".beleg").forEach(li => { $(".beleg-wert", li).textContent = String(li.dataset.von === "jahr" ? new Date().getFullYear() : +li.dataset.von); });
  linienNeu(true);
  if (personBild) gsap.fromTo(personBild, { yPercent: 105, y: 0 }, { yPercent: 0, y: 0, duration: 1.9, ease: "expo.out", delay: .25 });
  gsap.fromTo($$(".nav [data-ein]"), { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: .07, delay: .35 });
  const navCta = $(".nav-cta");
  if (navCta && getComputedStyle(navCta).display !== "none") gsap.timeline({ delay: .85 })
    .fromTo(navCta, { opacity: 1, x: 22, clipPath: "inset(0% 0% 0% 100% round 999px)" }, { x: 0, clipPath: "inset(0% 0% 0% 0% round 999px)", duration: 1.15, ease: "expo.out", clearProps: "clipPath,transform,opacity" })
    .fromTo($$(".nav-cta-text, .nav-cta-pfeil", navCta), { opacity: 0, x: 16 }, { opacity: 1, x: 0, duration: 1, ease: "back.out(1.7)", stagger: .09, clearProps: "transform,opacity" }, "-=.9");
  else if (navCta) navCta.style.opacity = "1";
  const kopfWoerter = teileWoerter($('[data-hero="headline"]'));
  gsap.timeline({ delay: .5, defaults: { ease: "expo.out" } })
    .fromTo(kopfWoerter, { yPercent: 112, y: 0 }, { yPercent: 0, y: 0, duration: 1.5, stagger: .075 })
    .fromTo(".hero-unterzeile", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.2 }, "-=1.05")
    .fromTo(".hero-unten .knopf", { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "power2.out" }, "-=1");
  const einmal = (el, start, fn) => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: () => zeigeWenn(el, fn) });
  $$("[data-zeilen], [data-steigt]").forEach(h => einmal(h, "top 88%", () =>
    gsap.fromTo($$(".zeile > span", h), { yPercent: 108, y: 0 }, { yPercent: 0, y: 0, duration: 1.35, ease: "expo.out", stagger: .1 })));
  let auftrittTakt = 0, auftrittZeit = 0;
  $$("[data-auftritt]").forEach(el => einmal(el, "top 90%", () => {
    const t = performance.now(); auftrittTakt = t - auftrittZeit < 140 ? auftrittTakt + 1 : 0; auftrittZeit = t;
    gsap.to(el, { opacity: 1, y: 0, duration: 1.2, ease: "power3.out", delay: auftrittTakt * .12, overwrite: true });
  }));
  $$("[data-linien]").forEach(el => einmal(el, "top 88%", () => zeigeLinien(el, el.closest(".pfeiler-zeile") ? .25 : 0)));
  $$(".foto").forEach(f => einmal(f, "top 88%", () => f.classList.add("gezeigt")));
  $$("[data-karte]").forEach((k, i) => { k.style.setProperty("--verz", (i * .14).toFixed(2) + "s");
    ScrollTrigger.create({ trigger: k, start: "top 90%", once: true, onEnter: () => k.classList.add("da") }); });
  $$(".beleg").forEach((li, i) => { li.style.setProperty("--verz", ((i % 2) * .14).toFixed(2) + "s");
    einmal(li, "top 88%", () => { li.classList.add("an"); zaehleBeleg(li, 350 + (i % 2) * 140); }); });
  let navY = 0;
  lenis.on("scroll", ({ scroll, direction }) => {
    if (navEl.classList.contains("offen")) return;
    if (scroll > 260 && direction > 0 && scroll - navY > 6 && !navEl.contains(document.activeElement)) navEl.classList.add("weg");
    else if (direction < 0 || scroll < 260) navEl.classList.remove("weg");
    navEl.classList.toggle("unterlegt", scroll > hk.top + hk.lauf + 40);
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
  unterschriften(); karten(); navKnopf();
  const neu = erzwingen => { linienNeu(erzwingen === true); lage(); };
  addEventListener("resize", neu);
  if (window.ResizeObserver) new ResizeObserver(() => lage()).observe(document.body);
  ScrollTrigger.addEventListener("refresh", lage);
  neu();
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { neu(true); ScrollTrigger.refresh(); });
  addEventListener("load", () => { neu(); ScrollTrigger.refresh(); });
  if (personBild && !personBild.complete) personBild.addEventListener("load", () => lage());
  function menue(len) {
    const knopf = $(".menue-knopf"), nv = $("#nav"), wort = knopf && $(".menue-wort", knopf);
    const setze = auf => { nv.classList.toggle("offen", auf); knopf.setAttribute("aria-expanded", auf ? "true" : "false");
      if (wort) wort.textContent = auf ? wort.dataset.zu : "Menü"; if (len) auf ? len.stop() : len.start(); };
    const zu = () => { if (nv.classList.contains("offen")) setze(false); };
    if (!knopf) return zu;
    knopf.addEventListener("click", () => { nv.classList.remove("weg"); setze(!nv.classList.contains("offen")); });
    addEventListener("keydown", e => { if (e.key === "Escape") zu(); });
    $$("#menue a").forEach(a => a.addEventListener("click", zu));
    return zu;
  }
  function unterschriften() {
    const HS = window.Handschrift;
    const liste = $$("canvas[data-unterschrift]").map(c => {
      const fav = HS && HS.favorit(c.dataset.unterschrift); if (!fav) return null;
      const v = HS.vorbereiten(fav), [, , bw, bh] = v.box; c.style.aspectRatio = (bw / bh).toFixed(4);
      return { c, g: c.getContext("2d"), v, p: bewegt ? 0 : 1, gemalt: -1, farbe: getComputedStyle(c.parentElement).color || "#FFFFFF" };
    }).filter(Boolean);
    const male = (S, zwingen) => {
      const d = pixel(), w = Math.round(S.c.clientWidth * d), h = Math.round(S.c.clientHeight * d); if (!w || !h) return;
      const neu = S.c.width !== w || S.c.height !== h; if (neu) { S.c.width = w; S.c.height = h; }
      if (!neu && !zwingen && Math.abs(S.p - S.gemalt) < 1e-4) return;
      S.gemalt = S.p; S.g.clearRect(0, 0, w, h); if (S.p <= 0) return;
      HS.zeichne(S.g, S.v, { b: w, h, farbe: S.farbe, bis: S.p >= 1 ? Infinity : S.p * S.v.dauer });
    };
    liste.forEach(S => male(S, true));
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => liste.forEach(S => male(S, true))); liste.forEach(S => ro.observe(S.c)); }
    if (bewegt) liste.forEach(S => einmal(S.c, "top 92%", () =>
      gsap.to(S, { p: 1, duration: S.v.dauer / 1000, delay: .9, ease: "none", overwrite: true, onUpdate: () => male(S) })));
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
    const setze = (k, e) => { const r = k.getBoundingClientRect(); let x = e.clientX - r.left, yy = e.clientY - r.top;
      const d = [x, r.width - x, yy, r.height - yy], m = Math.min(...d);
      if (m === d[0]) x = 0; else if (m === d[1]) x = r.width; else if (m === d[2]) yy = 0; else yy = r.height;
      k.classList.add("springt"); k.style.setProperty("--mx", x.toFixed(0) + "px"); k.style.setProperty("--my", yy.toFixed(0) + "px"); };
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
