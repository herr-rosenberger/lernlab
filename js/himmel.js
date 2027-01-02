// Astronomische Weltbilder (Ph11 3.1): Planetendaten, Keplerbewegung, Marsschleife und Venusphasen in drei Weltmodellen, Hubble-Gesetz. Läuft im Browser und in Node.
// Einheiten: Längen in AE, Zeiten in Jahren (Marsschleife und Venus: Tage), Winkel im Bogenmaß, außer wo Grad dabeisteht. y zeigt nach oben, alle Planeten laufen gegen den Uhrzeigersinn.
(() => {
  const PI2 = 2 * Math.PI, GRAD = 180 / Math.PI, JAHR = 365.25;
  // Name, große Halbachse a in AE, Exzentrizität e, Umlaufdauer T in Jahren
  const PLANETEN = [['Merkur', .387, .206, .241], ['Venus', .723, .007, .615], ['Erde', 1, .017, 1], ['Mars', 1.524, .093, 1.881], ['Jupiter', 5.203, .048, 11.86], ['Saturn', 9.537, .054, 29.45], ['Uranus', 19.19, .047, 84.02], ['Neptun', 30.07, .009, 164.8]].map(([n, a, e, T]) => ({ n, a, e, T }));
  const HALLEY = { n: 'Halleyscher Komet', a: 17.83, e: .967, T: 75.3 };
  // Jupitermonde: Bahnradius in 1000 km, Umlaufdauer in Tagen
  const MONDE = [['Io', 421.7, 1.769], ['Europa', 671.1, 3.551], ['Ganymed', 1070.4, 7.155], ['Kallisto', 1882.7, 16.689]].map(([n, r, T]) => ({ n, r, T }));

  // ---------- Kepler ----------
  // Kepler-Gleichung M = E − e·sin E durch Halbieren und Newton-Schritte lösen
  function anomalie(M, e) { M = ((M % PI2) + PI2) % PI2; let u = 0, o = PI2, E = M; for (let i = 0; i < 60; i++) { const f = E - e * Math.sin(E) - M; if (Math.abs(f) < 1e-13) break; f > 0 ? o = E : u = E; const n = E - f / (1 - e * Math.cos(E)); E = n > u && n < o ? n : (u + o) / 2; } return E; }
  // Ort zum Bruchteil q des Umlaufs seit dem sonnennächsten Punkt. Die Sonne steht im Ursprung, der sonnennächste Punkt liegt auf der positiven x-Achse
  function ort(a, e, q) { const E = anomalie(PI2 * q, e), x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E); return { x, y, r: Math.hypot(x, y), E }; }
  // Überstrichene Fläche von Bruchteil q an, solange der Bruchteil d dauert: Punkte, Fläche in AE², Weg in AE
  function sektor(a, e, q, d, n = 400) { const P = []; let f = 0, s = 0; for (let i = 0; i <= n; i++) { const o = ort(a, e, q + d * i / n), v = P.at(-1); if (v) { f += (v.x * o.y - v.y * o.x) / 2; s += Math.hypot(o.x - v.x, o.y - v.y); } P.push(o); } return { P, f, s }; }
  // Bahngeschwindigkeit in km/s: 1 AE je Jahr sind 4,74 km/s
  const tempo = (a, e, T, q) => PI2 * a / T * 4.74 * Math.sqrt(2 * a / ort(a, e, q).r - 1);
  const umlauf = a => a ** 1.5, halbachse = T => Math.cbrt(T * T);

  // ---------- Marsschleife: Kreisbahnen, Tag 0 ist die Opposition ----------
  const kreis = (r, T, t, w0 = 0) => { const w = w0 + PI2 * t / (T * JAHR); return [r * Math.cos(w), r * Math.sin(w)]; }, M = PLANETEN[3], NEIG = 1.85 / GRAD, KNOTEN = -65 / GRAD;
  function mars(t) {
    const E = kreis(1, 1, t), A = kreis(M.a, M.T, t), dx = A[0] - E[0], dy = A[1] - E[1], z = M.a * Math.sin(NEIG) * Math.sin(Math.atan2(A[1], A[0]) - KNOTEN);
    return { erde: E, mars: A, laenge: Math.atan2(dy, dx) * GRAD, breite: Math.atan2(z, Math.hypot(dx, dy)) * GRAD, abstand: Math.hypot(dx, dy), defer: A, epi: [-E[0], -E[1]] }; // Erde im Mittelpunkt: Mars = Deferent + Epizykel, das ist dieselbe Richtung
  }
  const rueck = t => mars(t + .05).laenge < mars(t - .05).laenge;
  function rueckdauer() { let t = 0; while (rueck(t)) t += .1; return 2 * t; }

  // ---------- Venus: Tag 0 ist die obere Konjunktion (Venus hinter der Sonne). modell: 'helio' | 'brahe' | 'ptol' ----------
  const V = PLANETEN[1], DEF = .5, SYN = JAHR / (1 / V.T - 1);
  function venus(t, modell = 'helio') {
    const e = kreis(1, 1, t), v = kreis(V.a, V.T, t, Math.PI); let erde = e, sonne = [0, 0], ve = v, mitte = [0, 0];
    if (modell !== 'helio') { erde = [0, 0]; sonne = [-e[0], -e[1]]; mitte = modell === 'ptol' ? sonne.map(x => x * DEF) : sonne; const k = modell === 'ptol' ? DEF : 1; ve = [mitte[0] + k * v[0], mitte[1] + k * v[1]]; }
    const a = [erde[0] - ve[0], erde[1] - ve[1]], b = [sonne[0] - ve[0], sonne[1] - ve[1]], s = [sonne[0] - erde[0], sonne[1] - erde[1]], d = Math.hypot(...a), c = (a[0] * b[0] + a[1] * b[1]) / (d * Math.hypot(...b)), ost = s[0] * -a[1] + s[1] * a[0];
    return { erde, sonne, venus: ve, mitte, hell: (1 + c) / 2, rechts: ost >= 0, gross: 1 / (modell === 'ptol' ? d / DEF : d) }; // hell: beleuchteter Anteil der Scheibe, rechts: helle Seite rechts (Abendstern), gross: scheinbare Größe
  }
  // Scheibe mit Lichtgestalt als SVG-Pfade um (x, y)
  function scheibe(x, y, R, f, rechts) { const rx = R * Math.abs(1 - 2 * f), s = rechts ? 1 : 0; return `<circle class="hi-nacht" cx="${x}" cy="${y}" r="${R.toFixed(1)}"/><path class="hi-tag" d="M${x} ${(y - R).toFixed(1)}A${R.toFixed(1)} ${R.toFixed(1)} 0 0 ${s} ${x} ${(y + R).toFixed(1)}A${rx.toFixed(1)} ${R.toFixed(1)} 0 0 ${f > .5 ? s : 1 - s} ${x} ${(y - R).toFixed(1)}Z"/>`; }

  // ---------- Hubble: v in km/s, d in Mpc, H in km/s je Mpc, Alter in Milliarden Jahren ----------
  const LICHT = 299792, alter = H => 977.8 / H, MLJ = 3.262;
  const X = { PI2, GRAD, JAHR, PLANETEN, HALLEY, MONDE, anomalie, ort, sektor, tempo, umlauf, halbachse, mars, rueck, rueckdauer, venus, SYN, DEF, scheibe, LICHT, alter, MLJ }, W = typeof window !== 'undefined' ? window : globalThis; (W.LernLab = W.LernLab || {}).himmel = X; if (typeof module !== 'undefined') module.exports = X;
})();
