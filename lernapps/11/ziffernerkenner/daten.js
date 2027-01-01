// Ziffernerkenner: gezeichnete Ziffern (7 breit, 9 hoch) in zwei Handschriften, dazu zufällige Verschiebung und Störung. Läuft im Browser und in Node.
(() => {
  const BREIT = 7, HOCH = 9, N = BREIT * HOCH, bild = s => s.split(' ').map(z => [...z].map(Number));
  // je Ziffer zwei Schreibweisen mit 5 mal 7 Kästchen
  const SCHRIFT = [
    ['01110 10001 10001 10001 10001 10001 01110', '00110 01001 01001 01001 01001 01001 00110'],
    ['00100 01100 00100 00100 00100 00100 01110', '00010 00110 01010 00010 00010 00010 00010'],
    ['01110 10001 00001 00110 01000 10000 11111', '11110 00001 00001 01110 10000 10000 11111'],
    ['11110 00001 00001 01110 00001 00001 11110', '11111 00010 00100 00110 00001 10001 01110'],
    ['00010 00110 01010 10010 11111 00010 00010', '10001 10001 10001 11111 00001 00001 00001'],
    ['11111 10000 11110 00001 00001 10001 01110', '01111 01000 01000 01110 00001 00001 01110'],
    ['01110 10000 10000 11110 10001 10001 01110', '00010 00100 01000 11110 10001 10001 01110'],
    ['11111 00001 00010 00100 01000 01000 01000', '11111 00001 00001 01111 00010 00010 00010'],
    ['01110 10001 10001 01110 10001 10001 01110', '00110 01001 01001 00110 01001 01001 00110'],
    ['01110 10001 10001 01111 00001 00001 01110', '01111 10001 10001 01111 00001 00010 01100']].map(l => l.map(bild));
  // Ein Beispiel: bis zu „stoer“ Kästchen umgedreht, dann um höchstens ein Kästchen verschoben
  function zeichne(ziffer, zf, { schieb = true, stoer = 4 } = {}) {
    const g = SCHRIFT[ziffer][Math.floor(zf() * 2)].map(z => [...z]), dx = schieb ? Math.floor(zf() * 3) : 1, dy = schieb ? Math.floor(zf() * 3) : 1, x = Array(N).fill(0), n = Math.floor(zf() * (stoer + 1));
    for (let i = 0; i < n; i++) g[Math.floor(zf() * 7)][Math.floor(zf() * 5)] ^= 1; g.forEach((z, r) => z.forEach((v, s) => { if (v) x[(r + dy) * BREIT + s + dx] = 1; })); return x;
  }
  // Ausrichten: die Ziffer so weit wie möglich nach links oben schieben
  function richte(x) { const an = x.map((v, i) => v ? i : -1).filter(i => i >= 0); if (!an.length) return [...x]; const dx = Math.min(...an.map(i => i % BREIT)), dy = Math.min(...an.map(i => i / BREIT | 0)), y = Array(N).fill(0); for (const i of an) y[i - dy * BREIT - dx] = 1; return y; }
  // Anteil der Beispiele absichtlich falsch beschriften
  const vertausche = (l, anteil, zf) => { const n = Math.round(l.length * anteil); return l.map((b, i) => i < n ? { ...b, z: (b.z + 1 + Math.floor(zf() * 9)) % 10, falsch: true } : b); };
  // je Ziffer n Beispiele, gemischt
  const satz = (n, zf, o) => Array.from({ length: 10 * n }, (_, i) => ({ x: zeichne(i % 10, zf, o), z: i % 10 })).map(b => [zf(), b]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const gueltig = b => b && Array.isArray(b.x) && b.x.length === N && b.x.every(v => v === 0 || v === 1) && Number.isInteger(b.z) && b.z >= 0 && b.z <= 9;
  const Z = { BREIT, HOCH, N, SCHRIFT, zeichne, richte, vertausche, satz, gueltig }, G = typeof window !== 'undefined' ? window : globalThis; (G.LernLab = G.LernLab || {}).ziffern = Z; if (typeof module !== 'undefined') module.exports = Z;
})();
