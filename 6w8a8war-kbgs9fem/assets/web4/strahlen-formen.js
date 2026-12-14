
(() => {
  const TAU = Math.PI * 2;
  const achtWeg = s => { const r = .42, A0 = -35, A1 = 215, s1 = .44, s2 = .12;
    if (s < s1) { const a = (A0 + (A1 - A0) * s / s1) * Math.PI / 180; return [r * Math.cos(a), .43 + r * Math.sin(a)]; }
    if (s < s1 + s2) { const u = (s - s1) / s2, a = A1 * Math.PI / 180, P0 = [r * Math.cos(a), .43 + r * Math.sin(a)], P1 = [-P0[0], -P0[1]], T = [-Math.sin(a) * .8, Math.cos(a) * .8];
      const h1 = 2 * u ** 3 - 3 * u ** 2 + 1, h2 = -2 * u ** 3 + 3 * u ** 2, h3 = u ** 3 - 2 * u ** 2 + u, h4 = u ** 3 - u ** 2;
      return [h1 * P0[0] + h2 * P1[0] + (h3 + h4) * T[0], h1 * P0[1] + h2 * P1[1] + (h3 + h4) * T[1]]; }
    const a = (35 - 250 * (s - s1 - s2) / (1 - s1 - s2)) * Math.PI / 180; return [r * Math.cos(a), -.43 + r * Math.sin(a)]; };
  const N8 = 74, LW = .022, L = .27, R = .42;
  const ACHT = Array.from({ length: N8 }, (_, i) => { const s = i / (N8 - 1), P = achtWeg(s), Q = achtWeg(Math.min(1, s + .002)), Rr = achtWeg(Math.max(0, s - .002));
    const tg = Math.atan2(Q[1] - Rr[1], Q[0] - Rr[0]), mitte = Math.exp(-(((s - .5) / .085) ** 2)), ein = Math.min(1, s / .1, (1 - s) / .1);
    return [P[1], -P[0], tg - mitte * 1.05, L * (.55 + .45 * ein), ein]; });
  const rahmen = st => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [mx, my, w, l] of st) for (const k of [-.5, .5]) { const px = mx + Math.cos(w) * l * k, py = my + Math.sin(w) * l * k;
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
    return [x0 - LW / 2, y0 - LW / 2, x1 + LW / 2, y1 + LW / 2]; };
  const WEG8 = (() => { let l = 0, p = achtWeg(0); for (let i = 1; i <= 2000; i++) { const q = achtWeg(i / 2000); l += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; } return l; })();
  const N_KREIS = Math.round(TAU * R / (WEG8 / (N8 - 1)));
  const KREIS = Array.from({ length: N_KREIS }, (_, i) => { const t = i / N_KREIS * TAU; return [R * Math.cos(t), R * Math.sin(t), t, L, 1]; });
  const FORM = { acht: { st: ACHT, rh: rahmen(ACHT) }, kreis: { st: KREIS, rh: rahmen(KREIS) } };
  FORM.nah = FORM.acht;
  for (const f of Object.values(FORM)) { f.br = f.rh[2] - f.rh[0]; f.ho = f.rh[3] - f.rh[1]; f.mx = (f.rh[0] + f.rh[2]) / 2; f.my = (f.rh[1] + f.rh[3]) / 2; }
  const band = (bw, bh) => { const n = Math.max(36, Math.min(170, Math.round(bw / Math.max(9, bh * .06)))), amp = .2, lang = bh * .3, wl = 1.05, ph = .7, dr = 1.3;
    const yb = u => bh * (.5 + amp * Math.sin(TAU * u * wl + ph)), seg = [];
    for (let i = 0; i < n; i++) { const u = i / (n - 1), X = (-.02 + 1.04 * u) * bw, Y = yb(u), tg = Math.atan2(yb(u + .002) - yb(u - .002), .004 * 1.04 * bw);
      const a = tg + Math.PI / 2 - (.5 + .5 * Math.sin(TAU * u * .9 - .4)) * dr, e = Math.max(0, Math.min(1, u / .07, (1 - u) / .07));
      const dx = Math.cos(a) * lang / 2, dy = Math.sin(a) * lang / 2; seg.push([X - dx, Y - dy, X + dx, Y + dy, e]); }
    return { seg, lw: Math.max(1.1, bh * .011) }; };
  const striche = (el, W, H) => {
    const cx = el.x * W, cy = el.y * H, bw = el.b * W, rot = (el.r || 0) * Math.PI / 180, co = Math.cos(rot), si = Math.sin(rot), fx = el.flip ? -1 : 1;
    let seg, lw;
    if (el.form === "band") { const bh = bw * (el.hv || .25), B = band(bw, bh); lw = B.lw;
      seg = B.seg.map(([x1, y1, x2, y2, e]) => [x1 - bw / 2, y1 - bh / 2, x2 - bw / 2, y2 - bh / 2, e]); }
    else { const F = FORM[el.form] || FORM.kreis, sk = bw / F.br; lw = LW * sk;
      const t0 = el.t0 === undefined ? 0 : el.t0, t1 = el.t1 === undefined ? 1 : el.t1, teil = F.st === ACHT && (t0 > 0 || t1 < 1), n = F.st.length;
      seg = F.st.filter((_, i) => !teil || (i / (n - 1) >= t0 - 1e-9 && i / (n - 1) <= t1 + 1e-9)).map(([mx, my, w, l, e]) => { const dx = Math.cos(w) * l / 2, dy = Math.sin(w) * l / 2;
        return [(mx - dx - F.mx) * sk, -(my - dy - F.my) * sk, (mx + dx - F.mx) * sk, -(my + dy - F.my) * sk, e]; }); }
    const a = el.a === undefined ? 1 : el.a;
    return { lw, seg: seg.map(([x1, y1, x2, y2, e]) => { x1 *= fx; x2 *= fx;
      return [cx + x1 * co - y1 * si, cy + x1 * si + y1 * co, cx + x2 * co - y2 * si, cy + x2 * si + y2 * co, e * a]; }) };
  };
  const kasten = (el, W) => { const bw = el.b * W; if (el.form === "band") return [bw, bw * (el.hv || .25)]; const F = FORM[el.form] || FORM.kreis; return [bw, bw * F.ho / F.br]; };
  const rgba = (hex, a) => { const h = hex.replace("#", ""), v = h.length === 3 ? h.split("").map(c => c + c) : h.match(/../g); return `rgba(${v.map(x => parseInt(x, 16)).join(",")},${Math.max(0, a).toFixed(3)})`; };
  const male = (ctx, elemente, W, H, farbe, d = 1) => {
    ctx.save(); ctx.lineCap = "round";
    for (const el of elemente) { const { seg, lw } = striche(el, W, H);
      for (const [x1, y1, x2, y2, e] of seg) { if (e <= .003) continue;
        const g = ctx.createLinearGradient(x1 * d, y1 * d, x2 * d, y2 * d); g.addColorStop(0, rgba(farbe, .15 * e)); g.addColorStop(1, rgba(farbe, e));
        ctx.strokeStyle = g; ctx.lineWidth = Math.max(d, lw * d); ctx.beginPath(); ctx.moveTo(x1 * d, y1 * d); ctx.lineTo(x2 * d, y2 * d); ctx.stroke(); } }
    ctx.restore(); };
  const mass = f => [(FORM[f] || FORM.kreis).br, (FORM[f] || FORM.kreis).ho];
  window.StrahlenFormen = { striche, kasten, male, mass, N_KREIS, FORMEN: ["kreis", "acht", "nah", "band"] };
})();
