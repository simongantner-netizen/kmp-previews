(() => {
  "use strict";
  const html = document.documentElement;
  const ruhig = html.classList.contains("ruhig");
  const feinZeiger = matchMedia("(pointer: fine)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const klemme = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  let lenis = null;
  if (!ruhig && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false, anchors: { offset: -76 }, autoRaf: true });
    window.lenis = lenis;
  }
  const feder = (tau, start = 0) => {
    const f = { ist: start, ziel: start };
    f.schritt = (dt) => { f.ist += (f.ziel - f.ist) * (1 - Math.exp(-dt / tau)); return f.ist; };
    return f;
  };
  const fortschritt = (el) => {
    const r = el.getBoundingClientRect();
    return klemme(-r.top / Math.max(1, el.offsetHeight - innerHeight));
  };
  const zerlege = (el, alsZeichen) => {
    const woerter = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    let i = 0;
    el.innerHTML = woerter.map((w) => {
      if (alsZeichen) {
        return `<span class="zeichen" aria-hidden="true">${[...w].map((z) => `<span style="--i:${i++}">${z}</span>`).join("")}</span>`;
      }
      return `<span class="wort" aria-hidden="true"><span style="--i:${i++}">${w}</span></span>`;
    }).join(" ");
  };
  $$("[data-zeichen]").forEach((el) => zerlege(el, true));
  $$("[data-woerter]").forEach((el) => zerlege(el, false));
  const fussMarke = $("[data-fuss-marke]");
  if (fussMarke) zerlege(fussMarke, true);
  const fussZeichen = fussMarke ? $$(".zeichen > span", fussMarke) : [];
  const auftritte = $$("[data-auftritt], [data-woerter]");
  if ("IntersectionObserver" in window && !ruhig) {
    const io = new IntersectionObserver((eintraege) => {
      eintraege.filter((e) => e.isIntersecting).forEach((e, i) => {
        e.target.style.setProperty("--verzug", `${i * 0.08}s`);
        e.target.classList.add("ist-da");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -4% 0px", threshold: 0.05 });
    auftritte.forEach((el) => io.observe(el));
    $$(".auftakt [data-auftritt]").forEach((el, i) => {
      io.unobserve(el);
      el.style.setProperty("--verzug", `${0.9 + i * 0.12}s`);
      requestAnimationFrame(() => el.classList.add("ist-da"));
    });
  } else {
    auftritte.forEach((el) => el.classList.add("ist-da"));
  }
  const video = $("[data-held-video]");
  const ersatzBild = $("[data-held-ersatz-bild]");
  if (video && !ruhig) {
    video.muted = true; video.defaultMuted = true; video.playsInline = true;
    let laeuft = false, ersatzAn = false;
    const ERSATZ = "assets/img/held-rollen.webp";
    let blobUrl = null;
    const ersatz = () => {
      if (ersatzAn || laeuft) return;
      ersatzAn = true;
      video.pause();
      const zeigen = (src) => { if (ersatzBild) ersatzBild.src = src; html.classList.add("held-ohne-video"); };
      if (window.fetch && window.URL && URL.createObjectURL) {
        fetch(ERSATZ).then((r) => r.blob()).then((b) => {
          if (blobUrl) URL.revokeObjectURL(blobUrl);
          blobUrl = URL.createObjectURL(b);
          zeigen(blobUrl);
        }).catch(() => zeigen(`${ERSATZ}?t=${Date.now()}`));
      } else zeigen(`${ERSATZ}?t=${Date.now()}`);
    };
    const versuch = () => {
      if (laeuft || ersatzAn || video.ended) return;
      const p = video.play();
      if (p && p.then) p.then(() => { laeuft = true; video.classList.add("spielt"); }).catch((e) => { if (e && e.name === "NotAllowedError") ersatz(); });
    };
    if (video.ended || video.currentTime > 4.5) video.currentTime = 0;
    versuch();
    video.addEventListener("timeupdate", () => { if (video.currentTime > 0.04 && !ersatzAn) video.classList.add("spielt"); });
    video.addEventListener("loadeddata", versuch);
    video.addEventListener("canplay", versuch);
    video.addEventListener("error", ersatz, { once: true });
    setTimeout(() => { if (!laeuft && video.readyState < 2) ersatz(); }, 6000);
    addEventListener("pageshow", (e) => {
      if (!e.persisted) return;
      laeuft = false; ersatzAn = false;
      html.classList.remove("held-ohne-video");
      video.classList.remove("spielt");
      if (ersatzBild) ersatzBild.removeAttribute("src");
      video.currentTime = 0;
      versuch();
    });
  }
  const bandText = [
    ["Von Hand gemacht", "Marbach SG", "Gleiche Backstube", "Gleiches Rezept"],
    ["100 Schachteln im Monat", "Nummeriert", "Matt gepudert", "Nicht zum Teilen"],
  ];
  const baender = $$("[data-band]").map((band, k) => {
    const spur = $("[data-band-spur]", band);
    const einmal = bandText[k].map((t) => `<span>${t}</span><i>●</i>`).join("");
    spur.innerHTML = einmal.repeat(6);
    return { spur, richtung: Number(band.dataset.band), x: 0, breite: 0 };
  });
  const bandMessen = () => baender.forEach((b) => { b.breite = b.spur.scrollWidth / 6; });
  bandMessen();
  addEventListener("resize", bandMessen);
  const schale = $("[data-schale]");
  const faecher = [];
  if (schale) {
    const reihe = document.createElement("div");
    reihe.className = "faecher";
    const dreh = [-18, 24, -6, 38, -30, 12, 28, -22, 4, -36, 16, -10];
    for (let i = 0; i < 12; i++) {
      const n = (i % 6) + 1;
      const fach = document.createElement("div");
      fach.className = "fach";
      fach.innerHTML =
        `<button class="mandel-knopf" type="button" aria-label="Mandel ${i + 1} nehmen"><span class="mandel" style="--dreh:${dreh[i]}deg;--zitter:${i % 2 ? 1 : -1.2}">` +
        `<picture><source type="image/avif" srcset="assets/img/mandel-${n}-160.avif 160w, assets/img/mandel-${n}-320.avif 320w" sizes="(max-width: 820px) 22vw, 9vw">` +
        `<img src="assets/img/mandel-${n}-320.webp" srcset="assets/img/mandel-${n}-160.webp 160w, assets/img/mandel-${n}-320.webp 320w" sizes="(max-width: 820px) 22vw, 9vw" alt="" loading="lazy" decoding="async"></picture></span></button>`;
      reihe.appendChild(fach);
      faecher.push(fach);
    }
    schale.appendChild(reihe);
  }
  const reihenfolge = [6, 1, 11, 4, 0, 8, 3, 10, 2, 7, 5, 9];
  const genommen = new Set();
  const zaehler = $("[data-zaehler]");
  const zaehlerText = $("[data-zaehler-text]");
  const saetze = $$("[data-saetze] li");
  let perScroll = 0, letzteZahl = 12;
  const zeichneSchachtel = () => {
    const leer = new Set(genommen);
    for (let k = 0; k < perScroll; k++) leer.add(reihenfolge[k]);
    if (leer.size >= 12) {
      const uebrig = reihenfolge.slice().reverse().find((i) => !genommen.has(i)) ?? reihenfolge[11];
      leer.delete(uebrig);
    }
    faecher.forEach((f, i) => f.classList.toggle("ist-leer", leer.has(i)));
    const zahl = 12 - leer.size;
    if (zaehler && zahl !== letzteZahl) {
      zaehler.textContent = String(zahl);
      zaehler.classList.remove("tick"); void zaehler.offsetWidth; zaehler.classList.add("tick");
      if (zaehlerText) zaehlerText.textContent = zahl === 1 ? "Mandel in der Schachtel" : "Mandeln in der Schachtel";
      letzteZahl = zahl;
    }
    const s = klemme(12 - zahl, 0, saetze.length - 1);
    saetze.forEach((li, i) => li.classList.toggle("ist-aktiv", i === s));
  };
  faecher.forEach((fach, i) => {
    fach.querySelector(".mandel-knopf").addEventListener("click", () => {
      if (fach.classList.contains("ist-leer")) return;
      if (letzteZahl <= 1) {
        fach.classList.remove("wehrt-sich"); void fach.offsetWidth; fach.classList.add("wehrt-sich");
        saetze.forEach((li, k) => li.classList.toggle("ist-aktiv", k === saetze.length - 1));
        return;
      }
      genommen.add(i);
      zeichneSchachtel();
    });
  });
  const setzeSchachtel = (p) => {
    const n = klemme(Math.floor(((p - 0.06) / 0.86) * 12), 0, 11);
    if (n === perScroll) return;
    perScroll = n;
    zeichneSchachtel();
  };
  const spur = $("[data-spur]");
  const spurPfad = $("[data-spur-pfad]");
  const spurMandeln = [];
  if (spur && spurPfad && !ruhig) {
    const ziel = $("[data-spur-mandeln]");
    for (let k = 0; k < 7; k++) {
      const n = (k % 6) + 1;
      const img = document.createElement("img");
      img.className = "spur-mandel";
      img.src = `assets/img/mandel-${n}-160.webp`;
      img.alt = "";
      img.decoding = "async";
      ziel.appendChild(img);
      spurMandeln.push({ img, versatz: k * 0.085, dreh: 0, vorher: null });
    }
  }
  const spurLaenge = spurPfad ? spurPfad.getTotalLength() : 0;
  const edition = $("[data-edition]");
  const stempel = $("[data-stempel]");
  const rollen = $$("[data-rollen] .ziffern");
  const buehne = $("[data-kippen]");
  const kipp = $("[data-kipp]");
  let gestempelt = false;
  const fKx = feder(160), fKy = feder(160);
  if (buehne && kipp && feinZeiger && !ruhig) {
    buehne.addEventListener("pointermove", (e) => {
      const r = buehne.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      fKy.ziel = x * 14; fKx.ziel = -y * 10;
      kipp.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
      kipp.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
      kipp.style.setProperty("--go", "1");
    });
    buehne.addEventListener("pointerleave", () => { fKx.ziel = 0; fKy.ziel = 0; kipp.style.setProperty("--go", "0"); });
  }
  const zaehleAuf = (bis) => {
    const start = performance.now(), dauer = ruhig ? 0 : 1400;
    const lauf = () => {
      const t = dauer ? klemme((performance.now() - start) / dauer) : 1;
      const x = bis * (1 - Math.pow(1 - t, 3));
      if (rollen.length === 3) {
        rollen[1].style.setProperty("--z", klemme(x - 9, 0, 1).toFixed(3));
        rollen[2].style.setProperty("--z", Math.min(x, 10).toFixed(3));
      }
      if (t < 1) requestAnimationFrame(lauf);
    };
    lauf();
  };
  const nah = $("[data-nah]");
  const nahBuehne = $("[data-nah-buehne]");
  const nahBild = $("[data-nah-bild]");
  const lupe = $("[data-lupe]");
  const glas = $("[data-lupe-glas]");
  const ZOOM = 1.35, BILD_B = 2688, BILD_H = 1520;
  let lupeAn = false, nahOffen = false;
  if (nahBuehne && lupe && glas && feinZeiger && !ruhig) {
    const lupeLaden = () => {
      glas.style.backgroundImage = "url('assets/img/nah5-4096.webp')";
      glas.style.backgroundImage = 'image-set(url("assets/img/nah5-4096.avif") type("image/avif"), url("assets/img/nah5-4096.webp") type("image/webp"))';
    };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { lupeLaden(); io.disconnect(); } }, { rootMargin: "100% 0px" });
      io.observe(nahBuehne);
    } else lupeLaden();
    nahBuehne.addEventListener("pointermove", (e) => {
      if (!nahOffen) return;
      const r = nahBuehne.getBoundingClientRect();
      const W = r.width, H = r.height;
      const s = Math.max(W / BILD_B, H / BILD_H);
      const dw = BILD_B * s, dh = BILD_H * s, ox = (W - dw) / 2, oy = (H - dh) / 2;
      const cx = e.clientX - r.left, cy = e.clientY - r.top;
      const lw = lupe.offsetWidth, lh = lupe.offsetHeight;
      lupe.style.setProperty("--lx", `${cx - lw / 2}px`);
      lupe.style.setProperty("--ly", `${cy - lh / 2}px`);
      glas.style.backgroundSize = `${(dw * ZOOM).toFixed(1)}px ${(dh * ZOOM).toFixed(1)}px`;
      glas.style.backgroundPosition = `${(-((cx - ox) * ZOOM - (lw / 2 - 4))).toFixed(1)}px ${(-((cy - oy) * ZOOM - (lh / 2 - 4))).toFixed(1)}px`;
      if (!lupeAn) { lupe.classList.add("ist-an"); lupeAn = true; }
    });
    nahBuehne.addEventListener("pointerleave", () => { lupe.classList.remove("ist-an"); lupeAn = false; });
  }
  const zeit = $("[data-zeit]");
  const zeitSpur = $("[data-zeit-spur]");
  const zeitKarten = $$(".zeit-karte");
  const jahrRollen = $$("[data-jahr] .ziffern");
  const zeitBalken = $("[data-zeit-balken]");
  let aktivKarte = -1;
  const setzeJahr = (jahr) => String(jahr).split("").forEach((z, k) => jahrRollen[k] && jahrRollen[k].style.setProperty("--z", z));
  if (ruhig) zeitKarten.forEach((k) => k.classList.add("ist-aktiv"));
  const formular = $("[data-formular]");
  if (formular) {
    const mengen = $$(".menge", formular);
    const summeEl = $("[data-summe]", formular);
    const mindestEl = $("[data-mindest]", formular);
    const meldung = $("[data-meldung]", formular);
    const chf = (x) => `Fr. ${x.toFixed(2)}`;
    const rechne = () => {
      const s = mengen.reduce((a, m) => a + Number(m.dataset.preis) * Number($("[data-anzahl]", m).textContent), 0);
      summeEl.textContent = chf(s);
      mindestEl.textContent = s >= 95 ? "Mindestbestellwert erreicht." : `Noch ${chf(95 - s)} bis zum Mindestbestellwert.`;
      return s;
    };
    mengen.forEach((m) => {
      const out = $("[data-anzahl]", m);
      const setz = (d) => { out.textContent = String(klemme(Number(out.textContent) + d, 0, 99)); rechne(); };
      $("[data-plus]", m).addEventListener("click", () => setz(1));
      $("[data-minus]", m).addEventListener("click", () => setz(-1));
    });
    formular.addEventListener("submit", (e) => {
      e.preventDefault();
      const s = rechne();
      const name = formular.elements.name.value.trim();
      const mail = formular.elements.email.value.trim();
      if (s < 95) { meldung.textContent = "Bitte Schachteln für mindestens Fr. 95.00 wählen."; return; }
      if (!name || !/^\S+@\S+\.\S+$/.test(mail)) { meldung.textContent = "Bitte Name und E-Mail angeben."; return; }
      meldung.textContent = `Danke, ${name}. Diese Vorschau verschickt noch keine Anfragen.`;
    });
  }
  const firmen = $("[data-firmen-formular]");
  if (firmen) {
    const meldung = $("[data-firmen-meldung]", firmen);
    firmen.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = firmen.elements;
      if (!f.firma.value.trim() || !f.name.value.trim() || !/^\S+@\S+\.\S+$/.test(f.email.value.trim())) {
        meldung.textContent = "Bitte Firma, Name und E-Mail angeben."; return;
      }
      meldung.textContent = `Danke, ${f.name.value.trim()}. Diese Vorschau verschickt noch keine Anfragen.`;
    });
  }
  const suche = $("[data-suche]");
  if (suche) {
    const zeilen = $$("[data-laden-liste] li");
    const zahl = $("[data-suche-zahl]");
    const leer = $("[data-laden-leer]");
    const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    suche.addEventListener("input", () => {
      const q = norm(suche.value.trim());
      let n = 0;
      zeilen.forEach((z) => { const t = !q || norm(z.textContent).includes(q); z.hidden = !t; if (t) n++; });
      zahl.textContent = n === 1 ? "1 Laden" : `${n} Läden`;
      leer.hidden = n > 0;
    });
  }
  const knopf = $("[data-navi-knopf]");
  const liste = $("[data-navi-liste]");
  if (knopf && liste) {
    const setze = (offen) => { knopf.setAttribute("aria-expanded", String(offen)); liste.classList.toggle("ist-offen", offen); };
    knopf.addEventListener("click", () => setze(knopf.getAttribute("aria-expanded") !== "true"));
    liste.addEventListener("click", (e) => { if (e.target.closest("a")) setze(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape") setze(false); });
  }
  const akt = $("[data-schachtel]");
  const kopf = $("[data-kopf]");
  const themen = $$("[data-thema]").filter((el) => el !== html);
  const schweben = $$("[data-schwebe]");
  const fNah = feder(110, 0), fV = feder(140), fZeit = feder(130), fSpur = feder(120);
  let zuletzt = performance.now(), yVorher = scrollY, letztesY = scrollY, thema = "krepp", uhr = 0;
  const bild = (jetzt) => {
    const dt = Math.min(100, jetzt - zuletzt) || 16;
    zuletzt = jetzt; uhr += dt / 1000;
    const y = scrollY, vh = innerHeight, vw = innerWidth;
    const tempo = ((y - yVorher) / dt) * 1000; yVorher = y;
    fV.ziel = ruhig ? 0 : klemme(tempo / 2400, -1, 1);
    const v = fV.schritt(dt);
    html.style.setProperty("--v", v.toFixed(4));
    const mitte = vh * 0.5;
    let hier = null;
    for (const el of themen) {
      const anker = el.querySelector("[data-thema-anker]");
      const oben = anker ? anker.getBoundingClientRect().top + vh * 0.2 : el.getBoundingClientRect().top;
      if (oben <= mitte) hier = el;
    }
    const neu = hier ? hier.dataset.thema : thema;
    if (neu !== thema) { thema = neu; html.dataset.thema = thema; }
    if (!ruhig) baender.forEach((b) => {
      if (!b.breite) return;
      b.x -= b.richtung * (0.04 + Math.abs(v) * 0.9) * dt;
      b.x = ((b.x % b.breite) - b.breite) % b.breite;
      b.spur.style.setProperty("--x", `${b.x.toFixed(1)}px`);
    });
    if (akt) setzeSchachtel(fortschritt(akt));
    if (spurMandeln.length && spurLaenge) {
      const r = spur.getBoundingClientRect();
      if (r.bottom > -100 && r.top < vh + 100) {
        fSpur.ziel = klemme((vh - r.top) / (vh + r.height));
        const p = fSpur.schritt(dt);
        const sx = r.width / 1600, sy = r.height / 420;
        spurMandeln.forEach((m) => {
          const d = klemme(p * 1.5 - m.versatz, 0, 1) * spurLaenge;
          const a = spurPfad.getPointAtLength(d), b = spurPfad.getPointAtLength(Math.min(spurLaenge, d + 2));
          const x = a.x * sx, yy = a.y * sy;
          if (m.vorher !== null) m.dreh += (x - m.vorher) * 2.2 + v * 4;
          m.vorher = x;
          const neig = Math.atan2((b.y - a.y) * sy, (b.x - a.x) * sx) * 57.3;
          m.img.style.transform = `translate3d(${x.toFixed(1)}px, ${yy.toFixed(1)}px, 0) rotate(${(neig + m.dreh).toFixed(1)}deg)`;
        });
      }
    }
    if (edition && stempel) {
      const r = edition.getBoundingClientRect();
      if (!gestempelt && r.top < vh * 0.55) {
        gestempelt = true;
        stempel.classList.add("gestempelt");
        setTimeout(() => { buehne && buehne.classList.add("ruckt"); zaehleAuf(10); }, ruhig ? 0 : 480);
      }
      if (kipp && !ruhig) {
        kipp.style.setProperty("--kx", `${fKx.schritt(dt).toFixed(2)}deg`);
        kipp.style.setProperty("--ky", `${fKy.schritt(dt).toFixed(2)}deg`);
      }
    }
    if (nah) {
      fNah.ziel = ruhig ? 1 : klemme(fortschritt(nah) * 1.35);
      const p = fNah.schritt(dt);
      nah.style.setProperty("--q", (1 - p).toFixed(4));
      nahOffen = p > 0.92;
      if (!nahOffen && lupeAn && lupe) { lupe.classList.remove("ist-an"); lupeAn = false; }
    }
    if (zeit && zeitSpur && !ruhig) {
      fZeit.ziel = fortschritt(zeit);
      const p = fZeit.schritt(dt);
      const weg = Math.max(0, zeitSpur.scrollWidth - vw);
      zeitSpur.style.setProperty("--tx", `${(-p * weg).toFixed(1)}px`);
      if (zeitBalken) zeitBalken.style.setProperty("--zp", p.toFixed(4));
      const best = klemme(Math.round(p * (zeitKarten.length - 1) * 1.04 - 0.02), 0, zeitKarten.length - 1);
      if (best !== aktivKarte) {
        aktivKarte = best;
        zeitKarten.forEach((k, i) => k.classList.toggle("ist-aktiv", i === best));
        setzeJahr(zeitKarten[best].dataset.jahrWert);
      }
    }
    if (!ruhig) schweben.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      el.style.setProperty("--s", (((r.top + r.height / 2) - vh / 2) * -0.07).toFixed(1));
    });
    if (fussZeichen.length && !ruhig) {
      const st = Math.abs(v);
      fussZeichen.forEach((z, i) => z.style.setProperty("--w", `${(Math.sin(uhr * 6 + i * 0.55) * st * 26).toFixed(1)}px`));
    }
    if (kopf) {
      const d = y - letztesY;
      if (Math.abs(d) > 6) {
        kopf.classList.toggle("ist-weg", d > 0 && y > 260 && !(liste && liste.classList.contains("ist-offen")));
        letztesY = y;
      }
    }
    requestAnimationFrame(bild);
  };
  if (ruhig && stempel) { stempel.classList.add("gestempelt"); zaehleAuf(10); }
  if (ruhig && zeitKarten.length) setzeJahr(2024);
  requestAnimationFrame(bild);
})();
