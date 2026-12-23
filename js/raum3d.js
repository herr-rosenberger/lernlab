// Eigene 3D-Ansicht als SVG (ohne Fremdbibliothek): Koordinatensystem, Punkte, Vektoren, Geraden, Ebenen, Parallelogramme, Spate und Kugeln.
// Ansichten: "schraeg" = bayerisches Schrägbild (x₂ nach rechts, x₃ nach oben, x₁ je Einheit ein Kästchen nach links unten),
//            "dreh"    = drehbare Parallelprojektion (Maus, Touch, Pfeiltasten).
// svg(objekte, opt) liefert den SVG-Text (auch für <img> mit opt.farbe = 'fest'), erzeuge(el, opt) baut die bedienbare Ansicht.
// Koordinaten dürfen Zahlen oder Brüche [p, q] aus js/vektor.js sein. Läuft im Browser und in Node.
//
// Objekte:  {t:'punkt', p, name}  {t:'vektor', von?, nach | v, name}  {t:'strecke', a, b}  {t:'gerade', p, u, name}
//           {t:'ebene', n, d, name}  {t:'parallelogramm', p, a, b}  {t:'polygon', punkte}  {t:'spat', p, a, b, c}  {t:'kugel', m, r}  {t:'text', p, text}
//           gemeinsam: farbe (Nummer 0–4 oder Farbwert), gestrichelt, dick
(() => {
  const LL = typeof window !== 'undefined' ? (window.LernLab = window.LernLab || {}) : (globalThis.LernLab = globalThis.LernLab || {});
  const RAD = Math.PI / 180, W = 560, H = 420, M = 34, SUB = ['₁', '₂', '₃'];
  const PAL = { css: ['var(--accent)', 'var(--f-mathematik)', 'var(--f-physik)', 'var(--f-chemie)', '#a21caf'], fest: ['#4338ca', '#c2410c', '#0369a1', '#15803d', '#a21caf'] };
  const TXT = { css: { text: 'var(--text)', muted: 'var(--muted)', gitter: 'var(--line)', bg: 'var(--bg)' }, fest: { text: '#1a2436', muted: '#51627a', gitter: '#c8d0dc', bg: '#f1f4f8' } };
  const num = x => Array.isArray(x) ? x[0] / x[1] : x, vec = v => v.map(num);
  const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (k, a) => a.map(x => k * x), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const f1 = v => (Math.round(v * 100) / 100).toFixed(2), zf = v => String(Math.round(v * 100) / 100).replace('.', ',');

  function projektion(ansicht, az, el) {
    if (ansicht === 'schraeg') return { f: p => [p[1] - 0.5 * p[0], p[2] - 0.5 * p[0]], tiefe: p => p[0] };   // x₁: 1 Kästchen links, 1 Kästchen unten je Einheit
    const a = az * RAD, e = el * RAD, u = [-Math.sin(a), Math.cos(a), 0], v = [-Math.sin(e) * Math.cos(a), -Math.sin(e) * Math.sin(a), Math.cos(e)], w = [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)];
    return { f: p => [dot(u, p), dot(v, p)], tiefe: p => dot(w, p) };
  }
  const clipGerade = (p, u, box) => {
    let t0 = -1e9, t1 = 1e9;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(u[i]) < 1e-12) { if (p[i] < box[i][0] - 1e-9 || p[i] > box[i][1] + 1e-9) return null; continue; }
      let a = (box[i][0] - p[i]) / u[i], b = (box[i][1] - p[i]) / u[i]; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b);
    }
    return t0 < t1 - 1e-9 ? [t0, t1] : null;
  };
  function clipEbene(n, d, box) {                                                            // Schnitt der Ebene mit dem Quader als geordnetes Vieleck
    const pts = [];
    for (let i = 0; i < 3; i++) for (const bj of [0, 1]) for (const bk of [0, 1]) {
      const j = (i + 1) % 3, k = (i + 2) % 3, A = [0, 0, 0], B = [0, 0, 0]; A[i] = box[i][0]; B[i] = box[i][1]; A[j] = B[j] = box[j][bj]; A[k] = B[k] = box[k][bk];
      const fa = dot(n, A) - d, fb = dot(n, B) - d;
      if (Math.abs(fa) < 1e-9) pts.push(A); else if (fa * fb < 0) pts.push(add(A, mul(fa / (fa - fb), sub(B, A))));
      if (Math.abs(fb) < 1e-9) pts.push(B);
    }
    const eind = []; for (const p of pts) if (!eind.some(q => dot(sub(p, q), sub(p, q)) < 1e-12)) eind.push(p);
    if (eind.length < 3) return null;
    const c = mul(1 / eind.length, eind.reduce((s, p) => add(s, p), [0, 0, 0])), h = Math.abs(n[0]) < Math.abs(n[1]) && Math.abs(n[0]) < Math.abs(n[2]) ? [1, 0, 0] : Math.abs(n[1]) < Math.abs(n[2]) ? [0, 1, 0] : [0, 0, 1];
    const e1 = cross(n, h), e2 = cross(n, e1);
    return eind.map(p => ({ p, w: Math.atan2(dot(sub(p, c), e2), dot(sub(p, c), e1)) })).sort((a, b) => a.w - b.w).map(x => x.p);
  }
  const huelle = pts => {                                                                      // konvexe Hülle in 2D (Andrew)
    const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), kr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), halb = l => { const h = []; for (const p of l) { while (h.length >= 2 && kr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
    return halb(P).concat(halb(P.slice().reverse()));
  };

  function beschreibe(objekte) {
    return objekte.map(o => { const p = k => '(' + vec(k).map(zf).join('|') + ')', n = o.name ? o.name + ' ' : '';
      return { punkt: () => `Punkt ${n}${p(o.p)}`, vektor: () => `Vektor ${n}${o.v ? p(o.v) : 'von ' + p(o.von || [0, 0, 0]) + ' nach ' + p(o.nach)}`, strecke: () => `Strecke ${n}von ${p(o.a)} nach ${p(o.b)}`, gerade: () => `Gerade ${n}durch ${p(o.p)} mit Richtung ${p(o.u)}`,
        ebene: () => `Ebene ${n}mit Normalenvektor ${p(o.n)} und d = ${zf(num(o.d))}`, parallelogramm: () => `Parallelogramm bei ${p(o.p)} aufgespannt von ${p(o.a)} und ${p(o.b)}`, polygon: () => `Vieleck mit ${o.punkte.length} Ecken`, spat: () => `Spat bei ${p(o.p)} aufgespannt von ${p(o.a)}, ${p(o.b)} und ${p(o.c)}`,
        kugel: () => `Kugel ${n}mit Mittelpunkt ${p(o.m)} und Radius ${zf(num(o.r))}`, text: () => o.text }[o.t]?.() || ''; }).filter(Boolean).join('. ') + '.';
  }

  function svg(objekte, opt = {}) {
    const modus = opt.farbe === 'fest' ? 'fest' : 'css', pal = PAL[modus], T = TXT[modus], proj = projektion(opt.ansicht || 'schraeg', opt.az == null ? 35 : opt.az, opt.el == null ? 20 : opt.el);
    const farbe = (o, i = 0) => typeof o.farbe === 'string' ? o.farbe : pal[(o.farbe == null ? i : o.farbe) % pal.length];
    // Ausschnitt: alle Ankerpunkte, mindestens [-1, 3]
    const anker = [[0, 0, 0]]; objekte.forEach(o => { const a = k => anker.push(vec(k)); if (o.p && o.t !== 'ebene') a(o.p); if (o.von) a(o.von); if (o.nach) a(o.nach); if (o.v) a(o.v); if (o.a && o.t === 'strecke') a(o.a); if (o.b && o.t === 'strecke') a(o.b); if (o.m) { const m = vec(o.m), r = num(o.r); for (let i = 0; i < 3; i++) { const l = [...m], h = [...m]; l[i] -= r; h[i] += r; anker.push(l, h); } }
      if (o.t === 'gerade') anker.push(add(vec(o.p), vec(o.u))); if (o.t === 'polygon') o.punkte.forEach(q => anker.push(vec(q))); if (o.t === 'parallelogramm') { const p = vec(o.p), a = vec(o.a), b = vec(o.b); anker.push(add(p, a), add(p, b), add(add(p, a), b)); } if (o.t === 'spat') { const p = vec(o.p); for (let i = 0; i < 8; i++) anker.push(add(p, add(add(mul(i & 1, vec(o.a)), mul((i >> 1) & 1, vec(o.b))), mul((i >> 2) & 1, vec(o.c))))); } });
    const box = opt.bereich ? opt.bereich : [0, 1, 2].map(i => { const lo = Math.min(...anker.map(p => p[i])), hi = Math.max(...anker.map(p => p[i])); return [Math.floor(Math.min(-1, lo - 0.4)), Math.ceil(Math.max(2, hi + 0.4))]; });
    const prim = [];
    const P = (k, x) => prim.push({ k, ...x });
    // Gitter und Achsen
    if (opt.gitter !== false && (opt.ansicht === 'dreh' || opt.gitter)) { for (let k = box[0][0]; k <= box[0][1]; k++) P('linie', { pts: [[k, box[1][0], 0], [k, box[1][1], 0]], c: T.gitter, sw: 1, s: 0, op: 0.6 }); for (let k = box[1][0]; k <= box[1][1]; k++) P('linie', { pts: [[box[0][0], k, 0], [box[0][1], k, 0]], c: T.gitter, sw: 1, s: 0, op: 0.6 }); }
    for (let i = 0; i < 3; i++) {
      const a = [0, 0, 0], b = [0, 0, 0]; a[i] = box[i][0]; b[i] = box[i][1];
      P('pfeil', { a, b, c: T.text, sw: 1.6, s: 1, kopf: 8 }); const l = [0, 0, 0]; l[i] = box[i][1] + 0.45; P('text', { p: l, text: 'x' + SUB[i], c: T.text, size: 15, bold: true, s: 6 });
      const schritt = box[i][1] - box[i][0] > 9 ? 2 : 1;
      const rt = [1, 2, 1][i], versatz = [0.3, -0.3, -0.3][i];
      for (let k = Math.ceil(box[i][0]); k <= box[i][1]; k++) { if (k === 0) continue; const t1 = [0, 0, 0], t2 = [0, 0, 0]; t1[i] = t2[i] = k; t1[rt] = -0.09; t2[rt] = 0.09; P('linie', { pts: [t1, t2], c: T.text, sw: 1.2, s: 1 });
        if (k % schritt === 0 && opt.skala !== false) { const tl = [0, 0, 0]; tl[i] = k; tl[rt] = versatz; P('text', { p: tl, text: String(k), c: T.muted, size: 11, s: 6 }); } }
    }
    // Objekte
    objekte.forEach((o, idx) => {
      const c = farbe(o, idx), sw = o.dick ? 3.4 : 2.4, dash = o.gestrichelt ? '7 5' : null, name = o.name;
      if (o.t === 'punkt') { P('punkt', { p: vec(o.p), c, r: 4.6, s: 5 }); if (name) P('text', { p: vec(o.p), text: name, c, size: 15, bold: true, dx: 8, dy: -8, s: 6 }); }
      else if (o.t === 'vektor') { const a = vec(o.von || [0, 0, 0]), b = o.v ? add(a, vec(o.v)) : vec(o.nach); P('pfeil', { a, b, c, sw, dash, s: 4, kopf: 10 }); if (name) P('text', { p: mul(0.5, add(a, b)), text: name, c, size: 15, bold: true, dx: 7, dy: -7, s: 6 }); }
      else if (o.t === 'strecke') { P('linie', { pts: [vec(o.a), vec(o.b)], c, sw, dash, s: 3 }); if (name) P('text', { p: mul(0.5, add(vec(o.a), vec(o.b))), text: name, c, size: 15, bold: true, dx: 7, dy: -7, s: 6 }); }
      else if (o.t === 'gerade') { const p = vec(o.p), u = vec(o.u), cl = clipGerade(p, u, box); if (cl) { P('linie', { pts: [add(p, mul(cl[0], u)), add(p, mul(cl[1], u))], c, sw, dash, s: 3 }); if (name) P('text', { p: add(p, mul(cl[1] - 0.15 * (cl[1] - cl[0]), u)), text: name, c, size: 15, bold: true, dx: 6, dy: -8, s: 6 }); } }
      else if (o.t === 'ebene') { const pg = clipEbene(vec(o.n), num(o.d), box); if (pg) { P('flaeche', { pts: pg, c, op: 0.2, sw: 1.6, dash: '6 4', s: 0 }); if (name) P('text', { p: pg[0], text: name, c, size: 15, bold: true, dx: 6, dy: -6, s: 6 }); } }
      else if (o.t === 'parallelogramm') { const p = vec(o.p), a = vec(o.a), b = vec(o.b); P('flaeche', { pts: [p, add(p, a), add(add(p, a), b), add(p, b)], c, op: 0.3, sw: 1.6, s: 0 }); }
      else if (o.t === 'polygon') P('flaeche', { pts: o.punkte.map(vec), c, op: o.op || 0.25, sw: 1.8, s: 0 });
      else if (o.t === 'spat') {
        const p = vec(o.p), a = vec(o.a), b = vec(o.b), cc = vec(o.c), E = i => add(p, add(add(mul(i & 1, a), mul((i >> 1) & 1, b)), mul((i >> 2) & 1, cc)));
        [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]].forEach(f => P('flaeche', { pts: f.map(E), c, op: 0.14, sw: 0, s: 0 }));
        [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(e => P('linie', { pts: [E(e[0]), E(e[1])], c, sw: 1.8, s: 2 }));
      }
      else if (o.t === 'kugel') {
        const m = vec(o.m), r = num(o.r), pts = [];
        for (let i = 0; i <= 12; i++) for (let j = 0; j < 24; j++) { const th = Math.PI * i / 12, ph = 2 * Math.PI * j / 24; pts.push(add(m, [r * Math.sin(th) * Math.cos(ph), r * Math.sin(th) * Math.sin(ph), r * Math.cos(th)])); }
        P('huelle', { pts, c, op: 0.1, sw: 1.6, s: 0 });
        for (let a = 0; a < 3; a++) P('linie', { pts: Array.from({ length: 73 }, (_, i) => { const t = 2 * Math.PI * i / 72, q = [0, 0, 0]; q[(a + 1) % 3] = r * Math.cos(t); q[(a + 2) % 3] = r * Math.sin(t); return add(m, q); }), c, sw: 1, s: 2, op: 0.7 });
        if (name) P('text', { p: m, text: name, c, size: 15, bold: true, dx: 6, dy: -6, s: 6 });
      }
      else if (o.t === 'text') P('text', { p: vec(o.p), text: o.text, c, size: 14, s: 6, dx: o.dx || 0, dy: o.dy || 0 });
    });
    // Projektion und Einpassen
    const pr = p => proj.f(p);
    prim.forEach(q => { const ps = q.pts || (q.a ? [q.a, q.b] : [q.p]); q.q2 = ps.map(pr); q.z = ps.reduce((s, p) => s + proj.tiefe(p), 0) / ps.length; });
    const alle = prim.flatMap(q => q.k === 'text' ? [] : q.q2).concat(prim.filter(q => q.k === 'text').map(q => q.q2[0]));
    const x0 = Math.min(...alle.map(p => p[0])), x1 = Math.max(...alle.map(p => p[0])), y0 = Math.min(...alle.map(p => p[1])), y1 = Math.max(...alle.map(p => p[1])), sc = Math.min((W - 2 * M) / Math.max(x1 - x0, 1e-6), (H - 2 * M) / Math.max(y1 - y0, 1e-6)), ox = (W - sc * (x1 - x0)) / 2 - sc * x0, oy = (H + sc * (y1 - y0)) / 2 + sc * y0;
    const S = p => [ox + sc * p[0], oy - sc * p[1]], pt = p => S(p).map(f1).join(','), at = d => d ? ` stroke-dasharray="${d}"` : '';
    prim.sort((a, b) => a.s - b.s || (a.s === 0 ? a.z - b.z : 0));
    const out = prim.map(q => {
      if (q.k === 'linie') return `<polyline fill="none" stroke="${q.c}" stroke-width="${q.sw}"${at(q.dash)}${q.op ? ` stroke-opacity="${q.op}"` : ''} stroke-linejoin="round" points="${q.q2.map(pt).join(' ')}"/>`;
      if (q.k === 'flaeche') return `<polygon fill="${q.c}" fill-opacity="${q.op}" stroke="${q.sw ? q.c : 'none'}" stroke-width="${q.sw}"${at(q.dash)} stroke-linejoin="round" points="${q.q2.map(pt).join(' ')}"/>`;
      if (q.k === 'huelle') return `<polygon fill="${q.c}" fill-opacity="${q.op}" stroke="${q.c}" stroke-width="${q.sw}" points="${huelle(q.q2.map(S)).map(p => p.map(f1).join(',')).join(' ')}"/>`;
      if (q.k === 'pfeil') { const a = S(q.q2[0]), b = S(q.q2[1]), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, k = Math.min(q.kopf, l * 0.5), kx = b[0] - k * ux, ky = b[1] - k * uy;
        return `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(kx)}" y2="${f1(ky)}" stroke="${q.c}" stroke-width="${q.sw}"${at(q.dash)} stroke-linecap="round"/><polygon fill="${q.c}" points="${f1(b[0])},${f1(b[1])} ${f1(kx - 0.45 * k * uy)},${f1(ky + 0.45 * k * ux)} ${f1(kx + 0.45 * k * uy)},${f1(ky - 0.45 * k * ux)}"/>`; }
      if (q.k === 'punkt') { const s = S(q.q2[0]); return `<circle cx="${f1(s[0])}" cy="${f1(s[1])}" r="${q.r}" fill="${q.c}"/>`; }
      const s = S(q.q2[0]), x = f1(s[0] + (q.dx || 0)), y = f1(s[1] + (q.dy == null ? 4 : q.dy)), t = String(q.text).replace(/&/g, '&amp;').replace(/</g, '&lt;'), an = q.dx ? 'start' : 'middle', fw = q.bold ? ' font-weight="700"' : '';
      return `<text x="${x}" y="${y}" text-anchor="${an}" font-size="${q.size}"${fw} fill="${T.bg}" stroke="${T.bg}" stroke-width="3.5" stroke-linejoin="round">${t}</text><text x="${x}" y="${y}" text-anchor="${an}" font-size="${q.size}"${fw} fill="${q.c}">${t}</text>`;
    });
    const beschr = opt.beschreibung || beschreibe(objekte);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${beschr.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"><rect width="${W}" height="${H}" rx="10" fill="${T.bg}"/><g font-family="sans-serif">${out.join('')}</g></svg>`;
  }

  function erzeuge(el, opt = {}) {
    const z = { ansicht: opt.ansicht || 'schraeg', az: opt.az == null ? 35 : opt.az, el: opt.el == null ? 20 : opt.el, objekte: [], beschreibung: '' }, grenze = (v, a, b) => Math.max(a, Math.min(b, v));
    el.classList.add('raum3d');
    el.innerHTML = `${opt.ohneLeiste ? '' : `<div class="raum3d-leiste" role="group" aria-label="Ansicht wählen"><button type="button" class="btn ghost" data-a="schraeg">Schrägbild</button><button type="button" class="btn ghost" data-a="dreh">Drehbare Ansicht</button><button type="button" class="btn ghost" data-reset hidden>Zurücksetzen</button></div>`}<div class="raum3d-flaeche" tabindex="0"></div><p class="raum3d-hinweis muted" hidden>Ziehen mit Maus oder Finger dreht die Ansicht. Mit der Tastatur: Pfeiltasten drehen, Pos1 setzt zurück.</p>`;
    const fl = el.querySelector('.raum3d-flaeche'), hin = el.querySelector('.raum3d-hinweis'), reset = el.querySelector('[data-reset]');
    const zeichne = () => {
      fl.innerHTML = svg(z.objekte, { ansicht: z.ansicht, az: z.az, el: z.el, beschreibung: z.beschreibung, farbe: opt.farbe, gitter: opt.gitter, bereich: opt.bereich, skala: opt.skala });
      fl.setAttribute('aria-label', z.ansicht === 'dreh' ? '3D-Ansicht, drehbar mit den Pfeiltasten' : '3D-Ansicht als Schrägbild'); el.classList.toggle('dreh', z.ansicht === 'dreh'); hin.hidden = z.ansicht !== 'dreh'; if (reset) reset.hidden = z.ansicht !== 'dreh';
      el.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === z.ansicht));
    };
    el.querySelectorAll('[data-a]').forEach(b => { b.onclick = () => { z.ansicht = b.dataset.a; zeichne(); }; });
    if (reset) reset.onclick = () => { z.az = 35; z.el = 20; zeichne(); };
    let zug = null;
    fl.addEventListener('pointerdown', e => { if (z.ansicht !== 'dreh') return; zug = { x: e.clientX, y: e.clientY, az: z.az, el: z.el }; try { fl.setPointerCapture(e.pointerId); } catch (x) { /* ohne Capture weiter */ } });
    fl.addEventListener('pointermove', e => { if (!zug) return; z.az = zug.az - (e.clientX - zug.x) * 0.5; z.el = grenze(zug.el + (e.clientY - zug.y) * 0.5, -85, 85); zeichne(); });
    fl.addEventListener('selectstart', e => e.preventDefault()); fl.addEventListener('dragstart', e => e.preventDefault());   // beim Drehen nichts markieren oder ziehen
    const ende = () => { zug = null; }; fl.addEventListener('pointerup', ende); fl.addEventListener('pointercancel', ende);
    fl.addEventListener('keydown', e => { if (z.ansicht !== 'dreh') return; const d = { ArrowLeft: [5, 0], ArrowRight: [-5, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key];
      if (d) { e.preventDefault(); z.az += d[0]; z.el = grenze(z.el + d[1], -85, 85); zeichne(); } else if (e.key === 'Home') { e.preventDefault(); z.az = 35; z.el = 20; zeichne(); } });
    zeichne();
    return { zustand: z, setze(objekte, beschreibung) { z.objekte = objekte; z.beschreibung = beschreibung || ''; zeichne(); }, ansicht(a) { z.ansicht = a; zeichne(); }, winkel(az, e) { z.az = az; z.el = grenze(e, -85, 85); zeichne(); } };
  }

  LL.raum3d = { svg, erzeuge, beschreibe, projektion, clipGerade, clipEbene };
  if (typeof module !== 'undefined') module.exports = LL.raum3d;
})();
