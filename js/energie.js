// Energieversorgung (Ph11 3.3): Kennzahlen mit Stand, Wirkungsgradketten und Energieflussbilder, Stromnetz-Modell (Tag und Jahr), Hochspannungsleitung, Haushalt, Nutzwertanalyse. Läuft im Browser und in Node.
// Einheiten: GW, GWh, TWh, ct, t, kWh, °C. Das Wetter im Stromnetz-Modell ist erfunden, aber an die Jahreserträge 2025 angepasst und bei jedem Aufruf gleich.
(() => {
  // ---------- Kennzahlen ----------
  // Primärenergieverbrauch Deutschland 2025 in Prozent (AG Energiebilanzen, Schätzung vom Dezember 2025), Nettostromerzeugung 2025 in TWh (Fraunhofer ISE, Energy-Charts, einschließlich Eigenverbrauch)
  const PRIMAER = [['Mineralöl', 35.7, 'f'], ['Erdgas', 26.9, 'f'], ['Erneuerbare Energien', 20.6, 'e'], ['Braunkohle', 7.2, 'f'], ['Steinkohle', 7.1, 'f'], ['Sonstige', 2.5, 's']], STROM = [['Wind', 132, 'e'], ['Sonne', 87, 'e'], ['Erdgas', 78.5, 'f'], ['Braunkohle', 67.2, 'f'], ['Biomasse', 41.1, 'e'], ['Steinkohle', 26.7, 'f'], ['Wasser', 17.8, 'e']];
  // Treibhausgase über den ganzen Lebenszyklus in g CO₂-Äquivalent je kWh Strom (Mediane, Weltklimarat IPCC 2014)
  const CO2 = { kohle: 820, gas: 490, bio: 230, pv: 48, wasser: 24, wind: 11, kern: 12 };

  // ---------- Wirkungsgrad ----------
  const gesamt = l => l.reduce((p, e) => p * e, 1), grenze = (th, tk) => 1 - (tk + 273.15) / (th + 273.15); // höchster möglicher Wirkungsgrad einer Wärmekraftmaschine
  // Energieflussbild: e0 zugeführte Energie, stufen = [{n: Name, eta, w: Name des entwerteten Anteils}], ziel: Name des Nutzens. Breite der Pfeile ist proportional zur Energie
  function fluss(e0, stufen, ziel, { einheit = 'kWh', zahl = v => String(+v.toFixed(1)).replace('.', ',') } = {}) {
    const f = n => +n.toFixed(1), H = 150, k = H / e0, top = 46, x0 = 16, n = stufen.length, w = (800 - 190 - x0) / n; let e = e0, s = '', t = `<text x="${x0 + 4}" y="32" style="text-anchor:start">${zahl(e0)} ${einheit}</text>`;
    stufen.forEach((a, i) => { const x = x0 + i * w, h = e * k, g = e * a.eta, v = Math.max(0, e - g), hv = v * k, hg = g * k, kn = x + w * .5, r = 16, yb = top + H + 62, xa = kn + 12;
      s += `<path class="en-gut" d="M${f(x)} ${top}H${f(x + w + .5)}V${f(top + hg)}H${f(x)}Z"/>`; if (hv > .4) { const b = Math.max(hv, 1.5); s += `<path class="en-weg" d="M${f(x)} ${f(top + hg)}H${f(xa - 4)}C${f(xa + b * .5 + 22)} ${f(top + hg)} ${f(xa + b + 8)} ${f(top + hg + 26)} ${f(xa + b + 8)} ${f(Math.min(yb - 22, top + h + 24))}V${f(yb - 14)}h9L${f(xa + b / 2 + 8)} ${f(yb + 6)}L${f(xa - 1)} ${f(yb - 14)}h9V${f(Math.min(yb - 22, top + h + 24))}C${f(xa + 8)} ${f(top + h + 8)} ${f(xa)} ${f(top + h)} ${f(xa - 10)} ${f(top + h)}H${f(x)}Z"/>`; t += `<text class="en-k" x="${f(xa + b / 2 + 8)}" y="${yb + 27}">${zahl(v)} ${einheit}</text><text class="en-k en-g" x="${f(xa + b / 2 + 8)}" y="${yb + 50}">${a.w}</text>`; }
      s += `<path class="en-t" d="M${f(x + 1)} ${top - 6}V${f(top + h + 6)}"/>`; t += i ? `<text x="${f(x + 6)}" y="32" style="text-anchor:start">${zahl(e)} ${einheit}</text>` : ''; t += `<text class="en-k" x="${f(x + 8)}" y="${f(top + Math.max(20, Math.min(hg / 2 + 6, 80)))}" style="text-anchor:start">${a.n}</text>`; e = g; });
    const X = x0 + n * w, h = Math.max(e * k, 1.5), p = Math.max(10, h * .22), m = top + h / 2; s += `<path class="en-gut" d="M${f(X)} ${top}h26v${-p}l${f(Math.min(44, 16 + h * .25))} ${f(h / 2 + p)}l${f(-Math.min(44, 16 + h * .25))} ${f(h / 2 + p)}v${-p}h-26z"/>`; t += `<text x="790" y="${f(Math.max(m - 4, 52))}" style="text-anchor:end">${zahl(e)} ${einheit}</text><text class="en-k" x="790" y="${f(Math.max(m + 20, 76))}" style="text-anchor:end">${ziel}</text>`;
    return `<svg viewBox="0 0 800 318" role="img" aria-label="Energieflussbild: von ${zahl(e0)} ${einheit} bleiben ${zahl(e)} ${einheit} als ${ziel}">${s}${t}</svg>`;
  }

  // ---------- Stromnetz ----------
  const HEUTE = { wind: 77, pv: 117, sp: 60, kw: 85, lang: 0 }, ETA = .8, ETAL = .35, SOCKEL = 58.9 / 8.76, VERBRAUCH = 495; // Sockel: Biomasse und Wasserkraft, gleichmäßig
  const zufall = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const sonne = (tag, std) => { const d = .409 * Math.sin(2 * Math.PI * (tag - 80) / 365), b = .887, w = (std - 12.3) * Math.PI / 12; return Math.max(0, Math.sin(b) * Math.sin(d) + Math.cos(b) * Math.cos(d) * Math.cos(w)); };
  const LAST = [.79, .76, .75, .75, .77, .83, .93, 1.03, 1.1, 1.13, 1.15, 1.17, 1.16, 1.13, 1.1, 1.09, 1.1, 1.14, 1.16, 1.13, 1.06, .99, .91, .84];
  let jahrC = null, SAAT = 7;
  // 8760 Stunden: last in GW, wind und pv als Anteil der installierten Leistung
  function jahrWetter() {
    if (jahrC) return jahrC; const z = zufall(SAAT), g = () => (z() + z() + z() + z() - 2) * 1.73, last = [], wind = [], pv = []; let a = 0, b = 0, c = 0;
    for (let t = 0; t < 365; t++) { const k = Math.cos(2 * Math.PI * (t - 15) / 365), we = (t + 2) % 7 > 4 ? .87 : 1; c = .6 * c + .8 * g();
      for (let h = 0; h < 24; h++) { a = .985 * a + .1726 * g(); b = .9 * b + .436 * g(); const x = a * .93 + b * .25 + .55 * k - .12; wind.push(.95 / (1 + Math.exp(-(x * 1.35 - 1.5)))); const wolke = .2 + .8 / (1 + Math.exp(-(c * .9 - .25 * a + .35 - .45 * k))); pv.push(sonne(t, h + .5) ** 1.15 * wolke); last.push(LAST[h] * we * (1 + .1 * k)); } }
    const norm = (l, s) => { const f = s / l.reduce((p, q) => p + q, 0); return l.map(x => x * f); };
    return jahrC = { last: norm(last, VERBRAUCH * 1000), wind: norm(wind, 132000 / HEUTE.wind), pv: norm(pv, 87000 / HEUTE.pv) };
  }
  // Vier erfundene Beispieltage: Stundenwerte aus einfachen Formeln
  const TAGE = { winter: { n: 'Windiger Wintertag', tag: 20, v: 1.08, pv: .35, w: h => .62 + .12 * Math.sin((h - 3) * Math.PI / 12) }, sommer: { n: 'Sonniger Sommertag', tag: 172, v: .94, pv: .74, w: h => .08 + .05 * Math.sin((h - 15) * Math.PI / 12) }, flaute: { n: 'Trüber Wintertag ohne Wind', tag: 15, v: 1.12, pv: .14, w: h => .05 + .015 * Math.sin(h * Math.PI / 12) }, april: { n: 'Wechselhafter Apriltag', tag: 105, v: .99, pv: .5, w: h => .3 + .2 * Math.cos((h - 2) * Math.PI / 12) } };
  const tagWetter = id => { const T = TAGE[id], h = [...Array(24).keys()]; return { last: h.map(i => LAST[i] * VERBRAUCH / 8.76 * T.v), wind: h.map(T.w), pv: h.map(i => sonne(T.tag, i + .5) * T.pv) }; };
  // Einsatzreihenfolge je Stunde: Wind, Sonne, Biomasse und Wasser, dann Speicher, dann Langzeitspeicher, dann regelbare Kraftwerke. Was fehlt, ist die Lücke
  function netz(W, e, { start = .5, startL = .5, co2 = CO2.gas } = {}) {
    const n = W.last.length, r = { n, std: [], woche: [], last: 0, wind: 0, pv: 0, fest: 0, sp: 0, lang: 0, kw: 0, lueckeE: 0, luecke: 0, ueber: 0, verlust: 0, kwMax: 0, restMax: 0 }, sp = e.sp || 0, L = (e.lang || 0) * 1000, P = sp / 3; let s = sp * start, l = L * startL; const s0 = s, l0 = l, hin = Math.sqrt(ETA), hinL = .7, zurL = ETAL / hinL;
    for (let i = 0; i < n; i++) {
      const q = W.last[i], w = W.wind[i] * e.wind, p = W.pv[i] * e.pv; let d = q - w - p - SOCKEL, lad = 0, ladL = 0, aus = 0, ausL = 0, kw = 0, lu = 0, ue = 0; r.restMax = Math.max(r.restMax, d);
      if (d < 0) { lad = Math.min(-d, P, (sp - s) / hin); s += lad * hin; d += lad; ladL = Math.min(-d, L ? 80 : 0, (L - l) / hinL); l += ladL * hinL; d += ladL; ue = -d; }
      else { aus = Math.min(d, P, s * hin); s -= aus / hin; d -= aus; ausL = Math.min(d, L ? 80 : 0, l * zurL); l -= ausL / zurL; d -= ausL; kw = Math.min(d, e.kw); d -= kw; lu = d; }
      if (n <= 48) r.std.push({ last: q, wind: w, pv: p, fest: SOCKEL, sp: aus, lang: ausL, kw, luecke: lu, ueber: ue, lad: lad + ladL, stand: s });
      else { const k = Math.min(51, Math.floor(i / 168)), o = r.woche[k] ||= { h: 0, last: 0, wind: 0, pv: 0, fest: 0, sp: 0, lang: 0, kw: 0, luecke: 0, ueber: 0, standL: 0 }; o.h++; o.last += q; o.wind += w; o.pv += p; o.fest += SOCKEL; o.sp += aus; o.lang += ausL; o.kw += kw; o.luecke += lu; o.ueber += ue; o.standL = l; }
      r.last += q; r.wind += w; r.pv += p; r.fest += SOCKEL; r.sp += aus; r.lang += ausL; r.kw += kw; r.lueckeE += lu; if (lu > .05) r.luecke++; r.ueber += ue; r.verlust += lad + ladL - aus - ausL; r.kwMax = Math.max(r.kwMax, kw); }
    r.woche.forEach(o => { for (const k in o) if (k !== 'h' && k !== 'standL') o[k] /= o.h; }); r.verlust -= s - s0 + l - l0; r.rest = s - s0; r.restL = l - l0; r.ende = [sp ? s / sp : 0, L ? l / L : 0]; r.co2 = (r.kw * co2 + r.wind * CO2.wind + r.pv * CO2.pv + r.fest * 168) / 1e6; r.gramm = r.co2 * 1e6 / Math.max(1, r.last - r.lueckeE); r.anteil = 1 - (r.kw + r.lueckeE) / r.last; return r; // co2 in Mio. t, wenn GWh gezählt werden; Biomasse und Wasser im Mittel 168 g
  }
  // Ein Jahr so rechnen, dass die Speicher am Ende so voll sind wie am Anfang: mehrmals hintereinander laufen lassen
  function jahr(e, o = {}) { let r = netz(jahrWetter(), e, o); for (let i = 0; i < 6 && (Math.abs(r.rest) > 1 || Math.abs(r.restL) > 50); i++) r = netz(jahrWetter(), e, { ...o, start: r.ende[0], startL: r.ende[1] }); return r; }
  const mischung = (94 * CO2.kohle + 78.5 * CO2.gas) / 172.5; // Kohle und Gas im Verhältnis von 2025

  // ---------- Hochspannungsleitung ----------
  // P in MW, U in kV, l in km, r in Ω je km. Strom in A, Verlust in MW (für Drehstrom und Gleichstrom mit einer Hin- und Rückleitung gleichen Gesamtwiderstands)
  const leitung = (P, U, l, r = .03) => { const R = r * l, I = P * 1000 / U, v = I * I * R / 1e6; return { R, I, v, q: v / P }; };

  // ---------- Haushalt ----------
  const KL = 300, CW = 4.19, heiz = (flaeche, kenn, temp) => flaeche * kenn * (1 + .06 * (temp - 20)), wasser = (liter, dT = 28) => CW * liter * dT / 3600; // kWh; liter Wasser um dT erwärmen

  // ---------- Nutzwertanalyse ----------
  // g: Gewichte je Kriterium (beliebige Summe), p: Punkte je Kriterium. Ergebnis zwischen 0 und 10
  const nutzwert = (g, p) => { const s = g.reduce((a, b) => a + b, 0); return s ? g.reduce((a, w, i) => a + w * p[i], 0) / s : 0; }, prozent = g => { const s = g.reduce((a, b) => a + b, 0) || 1; return g.map(w => w / s * 100); };
  // Ab welchem Gewicht von Kriterium k (in Prozent, die anderen behalten ihr Verhältnis) führt eine andere Möglichkeit? Liste [[Gewicht, neue Siegerin]]
  function kipp(g, P, k) { const r = g.map((w, i) => i === k ? 0 : w), s = r.reduce((a, b) => a + b, 0), out = []; let alt = -1; if (!s) return out; for (let x = 0; x <= 100; x++) { const h = r.map((w, i) => i === k ? x : w / s * (100 - x)), N = P.map(p => nutzwert(h, p)), m = Math.max(...N), b = N.findIndex(v => v > m - 1e-9); if (b !== alt) { out.push([x, b]); alt = b; } } return out; }

  const X = { PRIMAER, STROM, CO2, gesamt, grenze, fluss, HEUTE, ETA, ETAL, SOCKEL, VERBRAUCH, TAGE, sonne, jahrWetter, tagWetter, netz, jahr, mischung, leitung, KL, CW, heiz, wasser, nutzwert, prozent, kipp }, W = typeof window !== 'undefined' ? window : globalThis; (W.LernLab = W.LernLab || {}).energie = X; if (typeof module !== 'undefined') module.exports = X;
})();
