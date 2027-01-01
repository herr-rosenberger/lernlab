// RSA-Schlüssel: Nachrechnung in JavaScript und Rätsel zum Knacken. Läuft im Browser und in Node.
// Ganze Zahlen (int) reichen bis 2147483647. Deshalb sind Primzahlen von 17 bis 211 erlaubt: n bleibt unter 46341, und jedes Zeichen bis 255 passt hinein.
(() => {
  const MIN = 17, MAX = 211, prim = n => { if (n < 2) return false; for (let t = 2; t * t <= n; t++) if (n % t === 0) return false; return true; }, ggT = (a, b) => b ? ggT(b, a % b) : a, rechne = (z, h, n) => { let r = 1; z %= n; while (h) { if (h & 1) r = r * z % n; z = z * z % n; h >>= 1; } return r; };
  const paar = (p, q) => { const m = (p - 1) * (q - 1); let e = 3, d = 1; while (ggT(e, m) !== 1) e++; while (e * d % m !== 1) d++; return { p, q, n: p * q, m, e, d }; }, geheim = (t, k) => [...t].map(c => rechne(c.charCodeAt(0), k.e, k.n)), hash = (t, n) => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % n, 7);
  const RAETSEL = [[17, 23, 'Treffpunkt: Sporthalle'], [59, 83, 'Der Schlüssel war zu kurz.'], [151, 197, 'Auch fünf Stellen reichen nicht.']].map(([p, q, text]) => { const k = paar(p, q); return { n: k.n, e: k.e, zahlen: geheim(text, k), text }; });
  // Dauer mit einer Milliarde Versuchen pro Sekunde, wenn man alle Teiler bis zur Wurzel von n ausprobiert
  const DAUER = [[5, 'sofort'], [20, '10 Sekunden'], [30, '12 Tage'], [40, '3000 Jahre'], [617, 'unvorstellbar lange']];
  const X = { MIN, MAX, prim, ggT, rechne, paar, geheim, hash, RAETSEL, DAUER }, G = typeof window !== 'undefined' ? window : globalThis; (G.LernLab = G.LernLab || {}).rsadaten = X; if (typeof module !== 'undefined') module.exports = X;
})();
