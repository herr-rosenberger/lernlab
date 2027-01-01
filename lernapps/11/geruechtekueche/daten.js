// Gerüchteküche: erfundenes Freundesnetz mit drei Gruppen und zwei Verbindungspersonen. Läuft im Browser und in Node.
(() => {
  const PERSONEN = [['Ali', 70, 130], ['Ben', 170, 60], ['Cem', 185, 190], ['Dana', 75, 265], ['Emma', 180, 335], ['Finn', 280, 125], ['Gina', 385, 245], ['Hugo', 490, 130], ['Ida', 585, 50], ['Jan', 600, 165], ['Kim', 705, 75], ['Lena', 725, 190], ['Mia', 675, 285], ['Nico', 480, 345], ['Olga', 590, 375], ['Paul', 420, 445], ['Rosa', 545, 485], ['Tim', 690, 440]];
  const FREUNDE = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 5], [2, 3], [2, 4], [2, 5], [3, 4], [5, 6], [6, 7], [6, 13], [7, 8], [7, 9], [8, 9], [8, 10], [9, 10], [9, 11], [10, 11], [11, 12], [12, 14], [13, 14], [13, 15], [14, 16], [14, 17], [15, 16], [16, 17]];
  const FAELLE = [[0, 'Ali'], [7, 'Hugo'], [16, 'Rosa']];
  // Runde, in der jede Person das Gerücht hört (-1: nie). weg: aufgeklärte Personen
  function runden(n, kanten, start, weg = []) { const r = Array(n).fill(-1); r[start] = 0; for (let t = 1, neu = true; neu; t++) { neu = false; for (const [a, b] of kanten) for (const [x, y] of [[a, b], [b, a]]) if (r[x] === t - 1 && r[y] < 0 && !weg.includes(y)) { r[y] = t; neu = true; } } return r; }
  const erreicht = (n, k, s, weg) => runden(n, k, s, weg).filter(x => x >= 0).length;
  // kleinste Zahl Erreichter, wenn höchstens zwei Personen aufgeklärt sind → {zahl, paare}
  function bestes(n, k, s) { let zahl = Infinity, paare = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { if (a === s || b === s) continue; const e = erreicht(n, k, s, [a, b]); if (e < zahl) { zahl = e; paare = []; } if (e === zahl) paare.push([a, b]); } return { zahl, paare }; }
  // Linie zwischen zwei Personen; verdeckt sie jemanden, wird daraus ein Bogen, der allen anderen ausweicht
  function bogen(a, b) { const [, x, y] = PERSONEN[a], [, u, v] = PERSONEN[b], l = Math.hypot(u - x, v - y), frei = h => { const p = (x + u) / 2 - h * (v - y) / l, q = (y + v) / 2 + h * (u - x) / l; let m = Infinity; for (let i = 0; i <= 60; i++) { const t = i / 60, r = 1 - t, X = r * r * x + 2 * r * t * p + t * t * u, Y = r * r * y + 2 * r * t * q + t * t * v; if (X < 25 || X > 775 || Y < 20 || Y > 525) return [0]; PERSONEN.forEach(([, c, d], j) => { if (j !== a && j !== b) m = Math.min(m, Math.hypot(X - c, Y - d)); }); } return [m, p, q]; };
    let best = [-1]; for (let h = 0; h <= 400; h += 10) for (const s of [1, -1]) { const f = frei(h * s); if (f[0] >= 33) return h ? `M${x} ${y}Q${Math.round(f[1])} ${Math.round(f[2])} ${u} ${v}` : `M${x} ${y}L${u} ${v}`; if (f[0] > best[0]) best = f; } return `M${x} ${y}Q${Math.round(best[1])} ${Math.round(best[2])} ${u} ${v}`; }
  const X = { bogen,  PERSONEN, FREUNDE, FAELLE, runden, erreicht, bestes }, G = typeof window !== 'undefined' ? window : globalThis; (G.LernLab = G.LernLab || {}).freundesnetz = X; if (typeof module !== 'undefined') module.exports = X;
})();
