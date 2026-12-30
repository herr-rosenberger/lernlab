// Klassendiagramm mit Kardinalitäten als SVG (Informatik 10).
// LernLab.klassendiagramm({klassen: [{n, attr: [Text], x, y}], bez: [{a, b, name, ka, kb, attr?: [Text]}]}, {an: Index einer Beziehung}) → HTML
// Vererbung: {a: Unterklasse, b: Oberklasse, erbt: true}, die Oberklasse steht in einer Zeile weiter oben.
// x und y zählen Spalten und Zeilen. Beziehungen verlaufen waagrecht oder senkrecht zwischen benachbarten Klassen. ka steht bei Klasse a, kb bei b. attr: Attribute der Beziehung.
(() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), LX = 170, LY = 96, Z = 21;
  function diagramm(D, o = {}) {
    const sp = Math.max(...D.klassen.map(k => k.x)) + 1, ze = Math.max(...D.klassen.map(k => k.y)) + 1, b = Array(sp).fill(110), h = Array(ze).fill(60);
    D.klassen.forEach(k => { b[k.x] = Math.max(b[k.x], k.n.length * 9.5 + 28, ...k.attr.map(a => a.length * 8.2 + 24)); h[k.y] = Math.max(h[k.y], 32 + Math.max(1, k.attr.length) * Z + 14); });
    const vor = (l, i, d) => l.slice(0, i).reduce((s, x) => s + x + d, 2), K = Object.fromEntries(D.klassen.map(k => [k.n, { ...k, l: vor(b, k.x, LX), o: vor(h, k.y, LY), b: b[k.x], h: 32 + Math.max(1, k.attr.length) * Z + 14 }])), rand = Math.max(0, ...D.bez.filter(r => !r.erbt && K[r.a].y !== K[r.b].y).map(r => Math.min(K[r.a].l + K[r.a].b / 2, K[r.b].l + K[r.b].b / 2) + 20 + (r.name.length + 2 + (r.attr ? r.attr.join(', ').length + 3 : 0)) * 9)), W = Math.max(vor(b, sp, LX) - LX + 2, rand), H = vor(h, ze, LY) - LY + 2;
    const t = (x, y, s, k = '', a = 'middle') => `<text x="${x}" y="${y}" class="${k}" text-anchor="${a}">${esc(s)}</text>`;
    const linie = (r, i) => { let A = K[r.a], B = K[r.b], ka = r.ka, kb = r.kb, pf = '▸'; const an = o.an === i ? ' an' : ''; if (r.erbt) { const xa = A.l + A.b / 2, xb = B.l + B.b / 2, yb = B.o + B.h, m = A.o - 26; return `<g class="kd-b${an}"><path d="M${xa} ${A.o}V${m}H${xb}V${yb + 15}M${xb} ${yb}l-10 15h20z" fill="none"/></g>`; } if (A.y === B.y) { if (A.x > B.x) { [A, B, ka, kb, pf] = [B, A, kb, ka, '◂']; } const y = Math.min(A.o + A.h, B.o + B.h) - 24, x1 = A.l + A.b, x2 = B.l, m = (x1 + x2) / 2; return `<g class="kd-b${an}"><path d="M${x1} ${y}H${x2}"/>${t(m, y - 24, pf === '▸' ? `${r.name} ▸` : `◂ ${r.name}`)}${t(x1 + 8, y - 6, ka, 'kard', 'start')}${t(x2 - 8, y - 6, kb, 'kard', 'end')}${r.attr ? t(m, y + 18, `{${r.attr.join(', ')}}`, 'kd-at') : ''}</g>`; }
      if (A.y > B.y) { [A, B, ka, kb, pf] = [B, A, kb, ka, '▴']; } else pf = '▾'; const x = Math.min(A.l + A.b / 2, B.l + B.b / 2), y1 = A.o + A.h, y2 = B.o, m = (y1 + y2) / 2; return `<g class="kd-b${an}"><path d="M${x} ${y1}V${y2}"/>${t(x + 12, m + 5, `${r.name} ${pf}${r.attr ? ` {${r.attr.join(', ')}}` : ''}`, '', 'start')}${t(x - 8, y1 + 18, ka, 'kard', 'end')}${t(x - 8, y2 - 8, kb, 'kard', 'end')}</g>`; };
    const kasten = k => `<g class="kd-k"><rect x="${k.l}" y="${k.o}" width="${k.b}" height="${k.h}"/><path d="M${k.l} ${k.o + 30}h${k.b}"/>${t(k.l + k.b / 2, k.o + 21, k.n, 'fett')}${k.attr.map((a, i) => t(k.l + 12, k.o + 50 + i * Z, a, 'mono', 'start')).join('')}</g>`;
    const satz = D.bez.map(r => r.erbt ? `${r.a} ist Unterklasse von ${r.b}` : `${r.a} ${r.name} ${r.b}, Kardinalität ${r.ka} zu ${r.kb}`).join('; ');
    return `<div class="kd" tabindex="0" role="region" aria-label="Klassendiagramm"><svg viewBox="0 0 ${W} ${H}" style="width:${W}px" role="img" aria-label="${esc(`Klassen: ${D.klassen.map(k => k.n).join(', ')}. ${satz}.`)}">${D.bez.map(linie).join('')}${Object.values(K).map(kasten).join('')}</svg></div>`;
  }
  (window.LernLab = window.LernLab || {}).klassendiagramm = diagramm;
})();
