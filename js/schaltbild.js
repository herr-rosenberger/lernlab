// Zeichnet das Schaltbild einer Reihen-/Parallelschaltung als eigenständiges SVG (feste Farben, daher auch als <img> verwendbar).
// svg(baum, {quelle: 'U = 12 V', zeilen: blatt => ['U₂ = ?'], farben: {…}}) liefert den SVG-Text, datauri(svg) einen Wert für <img src>.
// Baum: {typ:'R', name:'R₁', v:20} | {typ:'A'} | {typ:'S'|'P', kinder:[…]}. Läuft im Browser und in Node.
(() => {
  const LL = typeof window !== 'undefined' ? (window.LernLab = window.LernLab || {}) : (globalThis.LernLab = globalThis.LernLab || {});
  const LW = 120, LH = 86, YB = 43, GAP = 16, BAR = 22, zahl = v => String(+Number(v).toFixed(4)).replace('.', ',');
  function svg(baum, opt = {}) {
    const f = { text: '#1a2436', bg: '#f1f4f8', flaeche: '#ffffff', akzent: '#4338ca', ...(opt.farben || {}) };
    const T = (x, y, s, a = 'middle', z = 14, w = 400) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="${f.text}">${s}</text>`;
    const L = (a, b, c, d) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${f.text}" stroke-width="2.5"/>`;
    const blatt = b => ({ w: LW, h: LH, yb: YB, zeichne(x, y) {
      const Y = y + YB, mx = x + LW / 2; let s = '';
      if (b.typ === 'L') s += L(x, Y, mx - 30, Y) + L(mx + 30, Y, x + LW, Y) + `<rect x="${mx - 30}" y="${Y - 16}" width="60" height="32" rx="6" fill="${f.flaeche}" stroke="${f.akzent}" stroke-width="2.5" stroke-dasharray="6 4"/>` + T(mx, Y + 6, '?', 'middle', 18, 700) + T(mx, Y - 24, `Lücke ${b.nr || ''}`, 'middle', 13, 700);
      else if (b.typ === 'Lampe') s += L(x, Y, mx - 20, Y) + L(mx + 20, Y, x + LW, Y) + `<circle cx="${mx}" cy="${Y}" r="20" fill="${f.flaeche}" stroke="${f.text}" stroke-width="2.5"/>` + L(mx - 14, Y - 14, mx + 14, Y + 14) + L(mx - 14, Y + 14, mx + 14, Y - 14) + T(mx, Y + 40, 'Glühlampe', 'middle', 13);
      else if (b.typ === 'R') { s += L(x, Y, mx - 30, Y) + L(mx + 30, Y, x + LW, Y) + `<rect x="${mx - 30}" y="${Y - 12}" width="60" height="24" fill="${f.flaeche}" stroke="${f.text}" stroke-width="2.5"/>` + T(mx, Y - 20, b.v == null ? b.name : `${b.name} = ${zahl(b.v)} Ω`, 'middle', 14, 700); (opt.zeilen ? opt.zeilen(b) : []).forEach((t, i) => { s += T(mx, Y + 30 + i * 16, t, 'middle', 13); }); }
      else s += L(x, Y, mx - 20, Y) + L(mx + 20, Y, x + LW, Y) + `<circle cx="${mx}" cy="${Y}" r="20" fill="${f.flaeche}" stroke="${f.text}" stroke-width="2.5"/>` + T(mx, Y + 7, b.typ, 'middle', 20, 700);
      return s; } });
    const layout = b => {
      if (b.typ === 'S') { const ks = b.kinder.map(layout), yb = Math.max(...ks.map(k => k.yb)), unt = Math.max(...ks.map(k => k.h - k.yb));
        return { w: ks.reduce((x, k) => x + k.w, 0), h: yb + unt, yb, zeichne(x, y) { let cx = x; return ks.map(k => { const t = k.zeichne(cx, y + yb - k.yb); cx += k.w; return t; }).join(''); } }; }
      if (b.typ === 'P') { const ks = b.kinder.map(layout), wmax = Math.max(...ks.map(k => k.w)); let y = 0; const tops = ks.map(k => { const t = y; y += k.h + GAP; return t; });
        const b1 = tops[0] + ks[0].yb, b2 = tops[ks.length - 1] + ks[ks.length - 1].yb, yb = (b1 + b2) / 2;
        return { w: wmax + 2 * BAR, h: y - GAP, yb, zeichne(x, y0) { const xl = x + BAR, xr = xl + wmax;
          let s = L(x, y0 + yb, xl, y0 + yb) + L(xr, y0 + yb, xr + BAR, y0 + yb) + L(xl, y0 + b1, xl, y0 + b2) + L(xr, y0 + b1, xr, y0 + b2);
          ks.forEach((k, i) => { const cx = xl + (wmax - k.w) / 2, Y = y0 + tops[i] + k.yb; s += L(xl, Y, cx, Y) + L(cx + k.w, Y, xr, Y) + k.zeichne(cx, y0 + tops[i]); });
          return s + `<circle cx="${xl}" cy="${y0 + yb}" r="4.5" fill="${f.text}"/><circle cx="${xr}" cy="${y0 + yb}" r="4.5" fill="${f.text}"/>`; } }; }
      return blatt(b);
    };
    const wz = layout(baum), x0 = 50, xl = x0 + 72, yTop = 40, yT = yTop + wz.yb, yB = Math.max(yTop + wz.h + 30, yT + 104), xr = xl + wz.w + 36, W = xr + 40, H = yB + 44, yc = (yT + yB) / 2;
    const inner = L(x0, yT, xl, yT) + wz.zeichne(xl, yTop) + L(xl + wz.w, yT, xr, yT) + L(xr, yT, xr, yB) + L(xr, yB, x0, yB) + L(x0, yB, x0, yc + 10) + L(x0, yT, x0, yc - 10) +
      `<line x1="${x0 - 22}" y1="${yc - 10}" x2="${x0 + 22}" y2="${yc - 10}" stroke="${f.text}" stroke-width="3"/><line x1="${x0 - 12}" y1="${yc + 10}" x2="${x0 + 12}" y2="${yc + 10}" stroke="${f.text}" stroke-width="6"/>` +
      T(x0 - 30, yc - 5, '+', 'end', 20, 700) + T(x0 + 32, yc + 5, opt.quelle || '', 'start', 14, 700) + `<path d="M${x0 + 34} ${yT - 8}L${x0 + 50} ${yT}L${x0 + 34} ${yT + 8}Z" fill="${f.akzent}"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img"><rect width="${W}" height="${H}" rx="10" fill="${f.bg}"/><g font-family="sans-serif">${inner}</g></svg>`;
  }
  LL.schaltbild = { svg, datauri: s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) };
  if (typeof module !== 'undefined') module.exports = LL.schaltbild;
})();
