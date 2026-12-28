// Stochastik (Browser und Node): Normalverteilung, Binomialverteilung, Zufallswerte, Klasseneinteilung für Histogramme.
// LernLab.stochastik.Phi(x, mu, sigma) = P(X ≤ x) · dichte(x, mu, sigma) · grenze(p, mu, sigma): x mit P(X ≤ x) = p · zwischen(a, b, mu, sigma)
(() => {
  const W2P = Math.sqrt(2 * Math.PI), dichte = (x, m = 0, s = 1) => Math.exp(-(((x - m) / s) ** 2) / 2) / (s * W2P);
  // Rechter Rand 1 - Phi(z) für z ≥ 3 als Kettenbruch, sonst Potenzreihe um 0
  function phi0(z) {
    if (z === Infinity) return 1; if (z === -Infinity) return 0;
    if (Math.abs(z) < 3) { let t = z, s = z; for (let n = 1; n < 200 && Math.abs(t) > 1e-17; n++) { t *= z * z / (2 * n + 1); s += t; } return .5 + dichte(z) * s; }
    const u = Math.abs(z); let k = u; for (let n = 60; n > 0; n--) k = u + n / k; const r = dichte(u) / k; return z > 0 ? 1 - r : r;
  }
  const Phi = (x, m = 0, s = 1) => phi0((x - m) / s), zwischen = (a, b, m = 0, s = 1) => Phi(b, m, s) - Phi(a, m, s);
  function grenze(p, m = 0, s = 1) { if (!(p > 0 && p < 1)) return NaN; let a = -40, b = 40; for (let i = 0; i < 90; i++) { const c = (a + b) / 2; phi0(c) < p ? a = c : b = c; } return m + s * (a + b) / 2; }
  const normal = (m = 0, s = 1, zufall = Math.random) => m + s * Math.sqrt(-2 * Math.log(1 - zufall())) * Math.cos(2 * Math.PI * zufall());
  const binomial = (n, p, k) => { if (k < 0 || k > n || !Number.isInteger(k)) return 0; let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return c * p ** k * (1 - p) ** (n - k); };
  const kennwerte = l => { const n = l.length, m = l.reduce((s, x) => s + x, 0) / n; return { n, m, s: Math.sqrt(l.reduce((s, x) => s + (x - m) ** 2, 0) / n) }; };
  // Klassen [von + i·breite; von + (i+1)·breite[ mit Anzahl n, relativer Häufigkeit h und Säulenhöhe d = h / breite
  function klassen(l, von, bis, breite) { const k = Array.from({ length: Math.round((bis - von) / breite) }, (_, i) => ({ von: von + i * breite, bis: von + (i + 1) * breite, n: 0 })); l.forEach(x => { const i = Math.floor((x - von) / breite + 1e-9); if (k[i]) k[i].n++; }); k.forEach(c => { c.h = l.length ? c.n / l.length : 0; c.d = c.h / breite; }); return k; }
  const api = { dichte, Phi, zwischen, grenze, normal, binomial, kennwerte, klassen };
  if (typeof module !== 'undefined') module.exports = api;
  const G = typeof window !== 'undefined' ? window : globalThis; (G.LernLab = G.LernLab || {}).stochastik = api;
})();
