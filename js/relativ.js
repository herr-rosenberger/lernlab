// Spezielle Relativitätstheorie (Ph11 3.2): Faktor γ, Blitz im Zug, Lichtuhr, Myonen. Läuft im Browser und in Node (Qualitätsprüfung).
// b = Geschwindigkeit als Anteil der Lichtgeschwindigkeit (v : c).
(() => {
  const C = 299792.458, CM = 300; // km/s; gerundet 300 m je Mikrosekunde (für die Labore)
  const wurzel = b => Math.sqrt((1 - b) * (1 + b)), gamma = b => 1 / wurzel(b);
  const mehr = b => { const s = wurzel(b); return b * b / (s * (1 + s)); };   // γ − 1, auch für sehr kleine b genau
  const nach = b => b * b / (1 + wurzel(b));                                   // 1 − 1/γ: so viel bleibt eine bewegte Uhr je Zeiteinheit zurück
  const tempo = g => Math.sqrt((g - 1) * (g + 1)) / g;                         // v : c aus γ
  const summe = (a, b) => (a + b) / (1 + a * b);                               // Geschwindigkeiten zusammensetzen, Anteile von c
  // Blitz in der Mitte eines Zuges mit Ruhelänge L (m). Der Zug fährt im System des Beobachters mit b (negativ: nach links).
  // vorn, hinten: Zeiten (µs), nach denen das Licht das vordere (rechte) und hintere (linke) Ende erreicht; l: Länge des Zuges in diesem System
  const zug = (b, L = CM) => { const l = L / gamma(b), h = l / 2; return { l, vorn: h / (CM * (1 - b)), hinten: h / (CM * (1 + b)) }; };
  const zick = x => { const r = ((x % 2) + 2) % 2; return r < 1 ? r : 2 - r; }; // Höhe des Lichts in einer Lichtuhr (0 bis 1) nach x Laufzeiten
  // Myonen: h Flughöhe (km), T Halbwertszeit in Ruhe (µs). zeit: Flugzeit (µs) von der Erde aus, eigen: Zeit im System der Myonen, l: Höhe im System der Myonen
  const MYON = 1.52, myon = (h, b, T = MYON) => { const g = gamma(b), zeit = h * 1e6 / (b * C), eigen = zeit / g; return { zeit, eigen, l: h / g, klass: 2 ** (-zeit / T), rel: 2 ** (-eigen / T) }; };
  const X = { C, CM, MYON, gamma, mehr, nach, tempo, summe, zug, zick, myon }, W = typeof window !== 'undefined' ? window : globalThis; (W.LernLab = W.LernLab || {}).relativ = X; if (typeof module !== 'undefined') module.exports = X;
})();
