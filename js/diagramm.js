// Zeichnet I-U-Kennlinien als eigenständiges SVG (feste Farben, daher auch als <img> verwendbar). Läuft im Browser und in Node.
// svg({xmax, ymax, xs, ys, xm, ym, kurven: [{f, farbe, gestrichelt, label}], punkte: [[U, I]]}): xs/ys = Beschriftung, xm/ym = kleine Gitterlinien.
// pchip(xs, ys) liefert eine glatte, monotone Kurve durch Punkte; datauri(svg) einen Wert für <img src>.
(() => {
  const LL = typeof window !== 'undefined' ? (window.LernLab = window.LernLab || {}) : (globalThis.LernLab = globalThis.LernLab || {});
  const W = 560, H = 380, L = 70, R = 24, T = 24, B = 58, INK = '#1a2436', BG = '#f1f4f8', GRID = '#d3dae5', GRID2 = '#9aa6b8', A1 = '#4338ca', A2 = '#c2410c';
  const z = v => String(+Number(v).toFixed(4)).replace('.', ',');
  function svg(o) {
    const { xmax, ymax, xs, ys, xm, ym, kurven = [], punkte = [] } = o, X = v => L + v / xmax * (W - L - R), Y = v => H - B - v / ymax * (H - T - B), p = [];
    for (let k = 0; k * xm <= xmax + 1e-9; k++) p.push(`<line x1="${X(k * xm).toFixed(1)}" y1="${T}" x2="${X(k * xm).toFixed(1)}" y2="${H - B}" stroke="${GRID}" stroke-width="1"/>`);
    for (let k = 0; k * ym <= ymax + 1e-9; k++) p.push(`<line x1="${L}" y1="${Y(k * ym).toFixed(1)}" x2="${W - R}" y2="${Y(k * ym).toFixed(1)}" stroke="${GRID}" stroke-width="1"/>`);
    for (let k = 0; k * xs <= xmax + 1e-9; k++) p.push(`<line x1="${X(k * xs).toFixed(1)}" y1="${T}" x2="${X(k * xs).toFixed(1)}" y2="${H - B}" stroke="${GRID2}" stroke-width="1.3"/><text x="${X(k * xs).toFixed(1)}" y="${H - B + 20}" text-anchor="middle" font-size="15" fill="${INK}">${z(k * xs)}</text>`);
    for (let k = 0; k * ys <= ymax + 1e-9; k++) p.push(`<line x1="${L}" y1="${Y(k * ys).toFixed(1)}" x2="${W - R}" y2="${Y(k * ys).toFixed(1)}" stroke="${GRID2}" stroke-width="1.3"/><text x="${L - 8}" y="${(Y(k * ys) + 5).toFixed(1)}" text-anchor="end" font-size="15" fill="${INK}">${z(k * ys)}</text>`);
    const my = (T + H - B) / 2;
    p.push(`<line x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}" stroke="${INK}" stroke-width="2.5"/><line x1="${L}" y1="${T}" x2="${L}" y2="${H - B}" stroke="${INK}" stroke-width="2.5"/>`,
      `<text x="${(L + W - R) / 2}" y="${H - 12}" text-anchor="middle" font-size="16" font-weight="700" fill="${INK}">U in V</text><text x="18" y="${my}" text-anchor="middle" font-size="16" font-weight="700" fill="${INK}" transform="rotate(-90 18 ${my})">I in A</text>`);
    for (const k of kurven) {
      const pts = Array.from({ length: 301 }, (_, i) => { const u = xmax * i / 300; return `${X(u).toFixed(1)},${Y(k.f(u)).toFixed(1)}`; });
      p.push(`<polyline fill="none" stroke="${k.farbe || A1}" stroke-width="3.2" stroke-linejoin="round"${k.gestrichelt ? ' stroke-dasharray="9 6"' : ''} points="${pts.join(' ')}"/>`);
      if (k.label) { const ex = X(xmax) - 8, ey = Y(k.f(xmax)); p.push(`<circle cx="${(ex - 14).toFixed(0)}" cy="${(ey - 14).toFixed(0)}" r="12" fill="${BG}" stroke="${k.farbe || A1}" stroke-width="2"/><text x="${(ex - 14).toFixed(0)}" y="${(ey - 9).toFixed(0)}" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">${k.label}</text>`); }
    }
    for (const [u, i] of punkte) { const a = X(u), b = Y(i); p.push(`<path d="M${(a - 5).toFixed(1)} ${(b - 5).toFixed(1)}L${(a + 5).toFixed(1)} ${(b + 5).toFixed(1)}M${(a - 5).toFixed(1)} ${(b + 5).toFixed(1)}L${(a + 5).toFixed(1)} ${(b - 5).toFixed(1)}" stroke="${A1}" stroke-width="2.6" stroke-linecap="round"/>`); }
    const marke = (a, b, g) => g.form === 'o' ? `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="5.5" fill="none" stroke="${g.farbe}" stroke-width="2.4"/>` : `<path d="M${(a - 5).toFixed(1)} ${(b - 5).toFixed(1)}L${(a + 5).toFixed(1)} ${(b + 5).toFixed(1)}M${(a - 5).toFixed(1)} ${(b + 5).toFixed(1)}L${(a + 5).toFixed(1)} ${(b - 5).toFixed(1)}" stroke="${g.farbe}" stroke-width="2.6" stroke-linecap="round"/>`;
    (o.gruppen || []).forEach((g, k) => { for (const [u, i] of g.punkte) p.push(marke(X(u), Y(i), g)); p.push(marke(L + 18, T + 18 + k * 22, g) + `<text x="${L + 32}" y="${T + 23 + k * 22}" font-size="14" fill="${INK}">${g.name || ''}</text>`); });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img"><rect width="${W}" height="${H}" rx="10" fill="${BG}"/><g font-family="sans-serif">${p.join('')}</g></svg>`;
  }
  function pchip(x, y) {                       // monotone kubische Interpolation (Fritsch-Carlson)
    const n = x.length, h = [], d = [], m = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) { h.push(x[i + 1] - x[i]); d.push((y[i + 1] - y[i]) / h[i]); }
    for (let i = 1; i < n - 1; i++) if (d[i - 1] * d[i] > 0) { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); }
    const ende = (h0, h1, d0, d1) => { const v = ((2 * h0 + h1) * d0 - h0 * d1) / (h0 + h1); return v * d0 <= 0 ? 0 : (d0 * d1 <= 0 && Math.abs(v) > Math.abs(3 * d0)) ? 3 * d0 : v; };
    m[0] = ende(h[0], h[1], d[0], d[1]); m[n - 1] = ende(h[n - 2], h[n - 3], d[n - 2], d[n - 3]);
    return t => { let i = 0; while (i < n - 2 && t >= x[i + 1]) i++; const s = (t - x[i]) / h[i];
      return (2 * s ** 3 - 3 * s ** 2 + 1) * y[i] + (s ** 3 - 2 * s ** 2 + s) * h[i] * m[i] + (-2 * s ** 3 + 3 * s ** 2) * y[i + 1] + (s ** 3 - s ** 2) * h[i] * m[i + 1]; };
  }
  LL.diagramm = { svg, pchip, datauri: s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s), A1, A2 };
  if (typeof module !== 'undefined') module.exports = LL.diagramm;
})();
