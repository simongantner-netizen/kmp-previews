(() => {
  "use strict";
  const html = document.documentElement;
  const ruhig = html.classList.contains("ruhig");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const klemme = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  let lenis = null;
  if (!ruhig && window.Lenis) {
    lenis = new window.Lenis({
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false,
      anchors: { offset: -76 },
      autoRaf: true,
    });
    window.lenis = lenis;
  }
  const feder = (tau) => {
    const f = { ist: 0, ziel: 0, tau };
    f.schritt = (dt) => { f.ist += (f.ziel - f.ist) * (1 - Math.exp(-dt / f.tau)); return f.ist; };
    return f;
  };
  const fortschritt = (el) => {
    const r = el.getBoundingClientRect();
    return klemme(-r.top / Math.max(1, el.offsetHeight - innerHeight));
  };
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
        `<span class="fach-nr">${String(i + 1).padStart(2, "0")}</span>` +
        `<span class="mandel-huelle"><span class="mandel" style="--dreh:${dreh[i]}deg;--zitter:${i % 2 ? 1 : -1.2}">` +
        `<picture><source type="image/avif" srcset="assets/img/mandel-${n}-160.avif 160w, assets/img/mandel-${n}-320.avif 320w" sizes="(max-width: 820px) 22vw, 9vw">` +
        `<img src="assets/img/mandel-${n}-320.webp" srcset="assets/img/mandel-${n}-160.webp 160w, assets/img/mandel-${n}-320.webp 320w" sizes="(max-width: 820px) 22vw, 9vw" alt="" loading="lazy" decoding="async"></picture></span></span>`;
      reihe.appendChild(fach);
      faecher.push(fach);
    }
    schale.appendChild(reihe);
  }
  const reihenfolge = [6, 1, 11, 4, 0, 8, 3, 10, 2, 7, 5];
  const zaehler = $("[data-zaehler]");
  const zaehlerText = $(".zaehler-text");
  const saetze = $$("[data-saetze] li");
  let entfernt = -1;
  const setzeSchachtel = (p) => {
    const n = klemme(Math.floor(((p - 0.06) / 0.86) * 12), 0, 11);
    if (n === entfernt) return;
    entfernt = n;
    faecher.forEach((f, i) => f.classList.toggle("ist-leer", reihenfolge.indexOf(i) > -1 && reihenfolge.indexOf(i) < n));
    if (zaehler) {
      zaehler.textContent = String(12 - n);
      if (zaehlerText) zaehlerText.textContent = 12 - n === 1 ? "Mandel in der Schachtel" : "Mandeln in der Schachtel";
      zaehler.classList.remove("tick"); void zaehler.offsetWidth; zaehler.classList.add("tick");
    }
    const s = n === 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : n < 11 ? 3 : 4;
    saetze.forEach((li, i) => li.classList.toggle("ist-aktiv", i === s));
  };
  const auftritte = $$("[data-auftritt]");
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
      el.style.setProperty("--verzug", `${0.55 + i * 0.12}s`);
      requestAnimationFrame(() => el.classList.add("ist-da"));
    });
  } else {
    auftritte.forEach((el) => el.classList.add("ist-da"));
  }
  $$(".jahre li").forEach((li) => { if (ruhig) li.classList.add("ist-da"); });
  const video = $("[data-held-video]");
  if (video && !ruhig) {
    const los = () => { video.play().catch(() => {}); };
    if (document.readyState === "complete") setTimeout(los, 500);
    else addEventListener("load", () => setTimeout(los, 500), { once: true });
  }
  const kopf = $("[data-kopf]");
  const dunkle = $$(".flaeche-dunkel, .flaeche-kakao");
  let letztesY = scrollY;
  const knopf = $("[data-navi-knopf]");
  const liste = $("[data-navi-liste]");
  if (knopf && liste) {
    const setze = (offen) => { knopf.setAttribute("aria-expanded", String(offen)); liste.classList.toggle("ist-offen", offen); };
    knopf.addEventListener("click", () => setze(knopf.getAttribute("aria-expanded") !== "true"));
    liste.addEventListener("click", (e) => { if (e.target.closest("a")) setze(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape") setze(false); });
  }
  const formular = $("[data-formular]");
  if (formular) {
    const mengen = $$(".menge", formular);
    const summeEl = $("[data-summe]", formular);
    const mindestEl = $("[data-mindest]", formular);
    const meldung = $("[data-meldung]", formular);
    const chf = (x) => `Fr. ${x.toFixed(2)}`;
    const rechne = () => {
      const s = mengen.reduce((a, m) => a + Number(m.dataset.preis) * Number($("[data-anzahl]", m).value || $("[data-anzahl]", m).textContent), 0);
      summeEl.textContent = chf(s);
      mindestEl.textContent = s >= 95 ? "Mindestbestellwert erreicht." : `Noch ${chf(95 - s)} bis zum Mindestbestellwert.`;
      return s;
    };
    mengen.forEach((m) => {
      const out = $("[data-anzahl]", m);
      const setz = (d) => { const n = klemme(Number(out.textContent) + d, 0, 99); out.textContent = String(n); out.value = String(n); rechne(); };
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
      zeilen.forEach((z) => { const treffer = !q || norm(z.textContent).includes(q); z.hidden = !treffer; if (treffer) n++; });
      zahl.textContent = n === 1 ? "1 Laden" : `${n} Läden`;
      leer.hidden = n > 0;
    });
  }
  const akt = $("[data-schachtel]");
  const edition = $("[data-edition]");
  const nah = $("[data-nah]");
  const fuss = $("[data-fuss]");
  const rollen = $$("[data-rollen] .ziffern");
  const schweben = $$("[data-schwebe]");
  const fNah = feder(110), fZahl = feder(160), fFuss = feder(140), fV = feder(140);
  let zuletzt = performance.now(), yVorher = scrollY;
  const bild = (jetzt) => {
    const dt = Math.min(100, jetzt - zuletzt) || 16;
    zuletzt = jetzt;
    const y = scrollY;
    const vh = innerHeight;
    const tempo = ((y - yVorher) / dt) * 1000;
    yVorher = y;
    fV.ziel = ruhig ? 0 : klemme(tempo / 2400, -1, 1);
    html.style.setProperty("--v", fV.schritt(dt).toFixed(4));
    if (akt) setzeSchachtel(fortschritt(akt));
    if (nah) {
      fNah.ziel = ruhig ? 1 : fortschritt(nah) * 1.25;
      nah.style.setProperty("--q", (1 - klemme(fNah.schritt(dt))).toFixed(4));
    }
    if (edition) {
      const r = edition.getBoundingClientRect();
      fZahl.ziel = ruhig ? 10 : klemme((vh - r.top) / (vh * 0.9 + r.height * 0.35)) * 10;
      const x = ruhig ? 10 : fZahl.schritt(dt);
      if (rollen.length === 3) {
        rollen[0].style.setProperty("--z", "0");
        rollen[1].style.setProperty("--z", klemme(x - 9, 0, 1).toFixed(3));
        rollen[2].style.setProperty("--z", Math.min(x, 10).toFixed(3));
      }
    }
    if (!ruhig) schweben.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      el.style.setProperty("--s", (((r.top + r.height / 2) - vh / 2) * -0.07).toFixed(1));
    });
    if (fuss) {
      const r = fuss.getBoundingClientRect();
      fFuss.ziel = ruhig ? 1 : klemme((vh - r.top) / (r.height * 0.9));
      fuss.style.setProperty("--f", fFuss.schritt(dt).toFixed(4));
    }
    if (kopf) {
      const d = y - letztesY;
      if (Math.abs(d) > 6) {
        kopf.classList.toggle("ist-weg", d > 0 && y > 260 && !(liste && liste.classList.contains("ist-offen")));
        letztesY = y;
      }
      const h = kopf.offsetHeight / 2;
      kopf.classList.toggle("ist-dunkel", dunkle.some((el) => { const r = el.getBoundingClientRect(); return r.top <= h && r.bottom >= h; }));
    }
    requestAnimationFrame(bild);
  };
  requestAnimationFrame(bild);
})();
