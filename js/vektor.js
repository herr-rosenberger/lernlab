// Exakte Vektorrechnung für Geraden, Ebenen und Kugeln (Klasse 13). Läuft im Browser und in Node.
// Zahlen sind Brüche [p, q] (q > 0, gekürzt), Wurzelwerte {a, b} bedeuten a·√b mit quadratfreiem b. Vektoren sind Listen aus drei Brüchen.
// Es wird nie mit Dezimalzahlen gerechnet, daher sind Identitäten wie |a×b|² = |a|²|b|² − (a·b)² exakt prüfbar.
(() => {
  const LL = typeof window !== 'undefined' ? (window.LernLab = window.LernLab || {}) : (globalThis.LernLab = globalThis.LernLab || {});
  const sicher = n => { if (!Number.isSafeInteger(n)) throw new Error('Zahl zu groß'); return n; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; };
  const lcm = (a, b) => sicher(Math.abs(a * b) / gcd(a, b));

  // ---------- Brüche ----------
  const mk = (p, d = 1) => { sicher(p); sicher(d); if (d === 0) throw new Error('Division durch 0'); const g = gcd(p, d) || 1, s = d < 0 ? -1 : 1; return [s * p / g, s * d / g]; };
  const Q = x => {
    if (Array.isArray(x)) return mk(x[0], x[1]);
    if (Number.isInteger(x)) return [x, 1];
    const r = parseZahl(String(x)); if (r) return r;
    throw new Error('keine Zahl: ' + x);
  };
  const qNeg = a => [-a[0], a[1]], qAbs = a => [Math.abs(a[0]), a[1]], qNull = a => a[0] === 0, qVal = a => a[0] / a[1];
  const qAdd = (a, b) => mk(sicher(a[0] * b[1]) + sicher(b[0] * a[1]), sicher(a[1] * b[1]));
  const qSub = (a, b) => qAdd(a, qNeg(b)), qMul = (a, b) => mk(sicher(a[0] * b[0]), sicher(a[1] * b[1]));
  const qDiv = (a, b) => { if (b[0] === 0) throw new Error('Division durch 0'); return mk(sicher(a[0] * b[1]), sicher(a[1] * b[0])); };
  const qCmp = (a, b) => Math.sign(sicher(a[0] * b[1]) - sicher(b[0] * a[1]));
  const qTex = a => (a[0] < 0 ? '-' : '') + (a[1] === 1 ? Math.abs(a[0]) : `\\frac{${Math.abs(a[0])}}{${a[1]}}`);
  const qTxt = a => a[1] === 1 ? String(a[0]) : `${a[0]}/${a[1]}`;                       // lesbar für parseZahl
  function parseZahl(s) {                                                                // "3", "-1/2", "0,25", "(2/3)" → Bruch oder null
    s = String(s).trim().replace(/[−–]/g, '-').replace(/\s+/g, '');
    if (s.startsWith('(') && s.endsWith(')')) s = s.slice(1, -1);
    const m = /^([+-]?)(\d+(?:[.,]\d+)?)(?:\/(\d+(?:[.,]\d+)?))?$/.exec(s); if (!m) return null;
    const dez = t => { const [i, f = ''] = t.replace(',', '.').split('.'); return mk(parseInt(i + f, 10), 10 ** f.length); };
    try { let r = dez(m[2]); if (m[3] !== undefined) r = qDiv(r, dez(m[3])); return m[1] === '-' ? qNeg(r) : r; } catch (e) { return null; }
  }

  // ---------- Wurzelwerte a·√b ----------
  const mkS = (a, b) => qNull(a) || b === 0 ? { a: [0, 1], b: 1 } : { a, b };
  const sqrtQ = f => {                                                                   // √(p/q) vereinfacht
    if (f[0] < 0) throw new Error('Wurzel aus negativer Zahl');
    let n = sicher(f[0] * f[1]), aussen = 1; if (n === 0) return mkS([0, 1], 1);
    for (let k = 2; k * k <= n; k++) while (n % (k * k) === 0) { n /= k * k; aussen *= k; }
    return mkS(mk(aussen, f[1]), n);
  };
  const sQ = a => mkS(Q(a), 1), sNeg = s => mkS(qNeg(s.a), s.b), sAbs = s => mkS(qAbs(s.a), s.b), sVal = s => qVal(s.a) * Math.sqrt(s.b);
  const sMul = (s, t) => { const r = sqrtQ([sicher(s.b * t.b), 1]); return mkS(qMul(qMul(s.a, t.a), r.a), r.b); };
  const sDiv = (s, t) => { const r = sqrtQ(mk(s.b, t.b)); return mkS(qMul(qDiv(s.a, t.a), r.a), r.b); };
  const sGleich = (s, t) => qCmp(s.a, t.a) === 0 && s.b === t.b;
  const sAdd = (s, t) => qNull(s.a) ? t : qNull(t.a) ? s : s.b === t.b ? mkS(qAdd(s.a, t.a), s.b) : null;   // nur gleiche Wurzel
  const sTex = s => { if (s.b === 1) return qTex(s.a); const p = Math.abs(s.a[0]), q = s.a[1], k = p === 1 ? '' : p, w = `${k}\\sqrt{${s.b}}`, neg = s.a[0] < 0 ? '-' : ''; return q === 1 ? neg + w : `${neg}\\frac{${w}}{${q}}`; };
  const sTxt = s => { if (s.b === 1) return qTxt(s.a); const p = Math.abs(s.a[0]), q = s.a[1], w = `${p === 1 ? '' : p}√${s.b}`; return (s.a[0] < 0 ? '-' : '') + (q === 1 ? w : `${w}/${q}`); };

  // ---------- Vektoren ----------
  const V = (x, y, z) => [Q(x), Q(y), Q(z)];
  const vA = a => a.map(Q);
  const vAdd = (a, b) => a.map((x, i) => qAdd(x, b[i])), vSub = (a, b) => a.map((x, i) => qSub(x, b[i])), vNeg = a => a.map(qNeg);
  const vMul = (k, a) => a.map(x => qMul(Q(k), x));
  const vNull = a => a.every(qNull), vGleich = (a, b) => a.every((x, i) => qCmp(x, b[i]) === 0);
  const dot = (a, b) => a.reduce((s, x, i) => qAdd(s, qMul(x, b[i])), [0, 1]);
  const cross = (a, b) => [qSub(qMul(a[1], b[2]), qMul(a[2], b[1])), qSub(qMul(a[2], b[0]), qMul(a[0], b[2])), qSub(qMul(a[0], b[1]), qMul(a[1], b[0]))];
  const spat = (a, b, c) => dot(a, cross(b, c));
  const betrag2 = a => dot(a, a), betrag = a => sqrtQ(betrag2(a));
  const kollinear = (a, b) => vNull(cross(a, b)), orthogonal = (a, b) => qNull(dot(a, b)), komplanar = (a, b, c) => qNull(spat(a, b, c));
  const winkelCos = (a, b) => { if (vNull(a) || vNull(b)) throw new Error('Nullvektor hat keinen Winkel'); return sDiv(sQ(dot(a, b)), sMul(betrag(a), betrag(b))); };
  const winkelGrad = (a, b) => Math.acos(Math.max(-1, Math.min(1, sVal(winkelCos(a, b))))) * 180 / Math.PI;
  const flaeche = (a, b) => betrag(cross(a, b)), dreiecksflaeche = (a, b) => sMul(sQ([1, 2]), flaeche(a, b));
  const volumen = (a, b, c) => qAbs(spat(a, b, c));
  // Abstände (exakt als Wurzelwert a·√b)
  const abstandPunktEbene = (P, E) => sDiv(sAbs(sQ(qSub(dot(E.n, P), E.d))), betrag(E.n));
  const lotfussEbene = (P, E) => vSub(P, vMul(qDiv(qSub(dot(E.n, P), E.d), dot(E.n, E.n)), E.n));
  const spiegelEbene = (P, E) => vSub(vMul(2, lotfussEbene(P, E)), P);
  const abstandPunktGerade = (P, g) => sDiv(betrag(cross(g.u, vSub(P, g.p))), betrag(g.u));
  const lotfussGerade = (P, g) => vAdd(g.p, vMul(qDiv(dot(g.u, vSub(P, g.p)), dot(g.u, g.u)), g.u));
  const abstandGeraden = (g, h) => { const c = cross(g.u, h.u); return vNull(c) ? abstandPunktGerade(h.p, g) : sDiv(sAbs(sQ(dot(vSub(h.p, g.p), c))), betrag(c)); };
  const kuerze = a => { const l = a.reduce((m, x) => lcm(m, x[1]), 1), g = a.reduce((m, x) => gcd(m, x[0] * (l / x[1])), 0); return g === 0 ? a : a.map(x => mk(x[0] * (l / x[1]) / g, 1)); };
  const vTex = a => `\\begin{pmatrix}${a.map(qTex).join('\\\\')}\\end{pmatrix}`;
  const vTxt = a => `(${a.map(qTxt).join('|')})`;
  function parseVektor(s) {                                                              // "(1|2|3)", "(1, 2, 3)", "1 2 3", "(0,5; 1; 2)"
    s = String(s).trim().replace(/^[(\[]|[)\]]$/g, '').trim(); let t;
    if (/[|;]/.test(s)) t = s.split(/[|;]/); else { t = s.split(/,\s+|\s+/); if (t.length !== 3) t = s.split(','); }
    if (t.length !== 3) return null; const v = t.map(parseZahl); return v.every(Boolean) ? v : null;
  }

  // ---------- Gleichungen ----------
  const SUB = ['₁', '₂', '₃'];
  function parseGleichung(text) {                                                        // "2x1 - x2 + 3x3 = 4" → {n: Vektor, d: Bruch} oder null
    let s = String(text).toLowerCase().replace(/[−–]/g, '-').replace(/[·*]/g, '').replace(/\s+/g, '').replace(/[₁₂₃]/g, c => '₁₂₃'.indexOf(c) + 1).replace(/x_\{?(\d)\}?/g, 'x$1');
    const teile = s.split('='); if (teile.length !== 2) return null;
    const n = [[0, 1], [0, 1], [0, 1]]; let konst = [0, 1];
    const seite = (str, vz) => {
      const terme = []; let akt = '', tiefe = 0;
      for (const c of str) { if (c === '(') tiefe++; if (c === ')') tiefe--; if ((c === '+' || c === '-') && tiefe === 0 && akt) { terme.push(akt); akt = ''; } akt += c; }
      if (akt) terme.push(akt); if (!terme.length) return false;
      for (let t of terme) {
        let neg = false; if (t[0] === '+' || t[0] === '-') { neg = t[0] === '-'; t = t.slice(1); }
        const m = /^(.*?)(x[123]|x|y|z)?$/.exec(t); if (!m) return false; const k = m[1] === '' ? (m[2] ? [1, 1] : null) : parseZahl(m[1]); if (!k) return false;
        const w = neg ? qNeg(k) : k, f = vz === 1 ? w : qNeg(w);
        if (m[2]) { const i = m[2] === 'y' ? 1 : m[2] === 'z' ? 2 : m[2] === 'x' ? 0 : +m[2][1] - 1; n[i] = qAdd(n[i], f); } else konst = qAdd(konst, f);
      }
      return true;
    };
    if (!seite(teile[0], 1) || !seite(teile[1], -1)) return null;
    return n.every(qNull) ? null : { n, d: qNeg(konst) };                                // n·x + konst = 0  →  n·x = −konst
  }
  const term = (c, tex) => { const a = qAbs(c), eins = a[0] === 1 && a[1] === 1; return (c[0] < 0 ? '-' : '+') + (eins ? '' : (tex ? qTex(a) : (a[1] === 1 ? a[0] : `(${qTxt(a)})`))) ; };
  const ebeneKoordTex = E => { let s = ''; E.n.forEach((c, i) => { if (!qNull(c)) s += term(c, true) + `x_{${i + 1}}`; }); return (s[0] === '+' ? s.slice(1) : s) + '=' + qTex(E.d); };
  const ebeneKoordTxt = E => { let s = ''; E.n.forEach((c, i) => { if (!qNull(c)) { const a = qAbs(c), eins = a[0] === 1 && a[1] === 1; s += (c[0] < 0 ? ' − ' : ' + ') + (eins ? '' : (a[1] === 1 ? a[0] : `(${qTxt(a)})`)) + 'x' + SUB[i]; } }); return s.replace(/^ \+ /, '').replace(/^ − /, '−') + ' = ' + qTxt(E.d); };

  // ---------- Geraden und Ebenen ----------
  const Gerade = (p, u) => { if (vNull(u)) throw new Error('Richtungsvektor darf nicht der Nullvektor sein'); return { p, u }; };
  const punktAufGerade = (P, g) => { const i = g.u.findIndex(x => !qNull(x)), l = qDiv(qSub(P[i], g.p[i]), g.u[i]); return vGleich(P, vAdd(g.p, vMul(l, g.u))) ? l : null; };
  const gleicheGerade = (g, h) => kollinear(g.u, h.u) && punktAufGerade(h.p, g) !== null;
  const geradeTex = (g, name = 'g', par = '\\lambda') => `${name}:\\ \\vec{x}=${vTex(g.p)}+${par}\\cdot${vTex(g.u)}`;
  const ebeneAusPunktNormal = (P, n) => { if (vNull(n)) throw new Error('Normalenvektor darf nicht der Nullvektor sein'); return { n, d: dot(n, P) }; };
  const ebeneAusParameter = (p, u, v) => { const n = cross(u, v); if (vNull(n)) throw new Error('Spannvektoren sind linear abhängig'); return { n, d: dot(n, p) }; };
  const ebeneAusPunkten = (A, B, C) => ebeneAusParameter(A, vSub(B, A), vSub(C, A));
  const ebeneZuParameter = E => {                                                        // eine mögliche Parameterform {p, u, v}
    const i = E.n.findIndex(x => !qNull(x)), j = (i + 1) % 3, k = (i + 2) % 3, p = [[0, 1], [0, 1], [0, 1]], u = [[0, 1], [0, 1], [0, 1]], v = [[0, 1], [0, 1], [0, 1]];
    p[i] = qDiv(E.d, E.n[i]); u[i] = qNeg(E.n[j]); u[j] = E.n[i]; v[i] = qNeg(E.n[k]); v[k] = E.n[i];
    return { p, u: kuerze(u), v: kuerze(v) };
  };
  const lageGeraden = (g, h) => {                                                       // identisch | parallel | schneidend | windschief
    if (kollinear(g.u, h.u)) { const l = punktAufGerade(h.p, g); return { typ: l !== null ? 'identisch' : 'parallel', lambda: l }; }
    const M = [0, 1, 2].map(i => [g.u[i], qNeg(h.u[i]), qSub(h.p[i], g.p[i])]), r = gauss(M);                  // λ·u − μ·v = q − p
    return r.typ === 'eindeutig' ? { typ: 'schneidend', lambda: r.loesung[0], mu: r.loesung[1], punkt: vAdd(g.p, vMul(r.loesung[0], g.u)), gauss: r, M } : { typ: 'windschief', gauss: r, M };
  };
  const lageEbenen = (E, F) => {                                                        // identisch | parallel | schnitt (mit Schnittgerade)
    if (kollinear(E.n, F.n)) return { typ: gleicheEbene(E, F) ? 'identisch' : 'parallel' };
    const M = [[...E.n, E.d], [...F.n, F.d]], r = gauss(M), u = kuerze(r.richtungen[0]);
    return { typ: 'schnitt', gerade: { p: r.partikulaer, u }, gauss: r, M, frei: r.frei[0] };
  };
  const lotpunkteGeraden = (g, h) => {                                                  // Fußpunkte der kürzesten Verbindung zweier nicht paralleler Geraden
    if (kollinear(g.u, h.u)) return null;
    const qp = vSub(h.p, g.p), M = [[dot(g.u, g.u), qNeg(dot(g.u, h.u)), dot(qp, g.u)], [dot(g.u, h.u), qNeg(dot(h.u, h.u)), dot(qp, h.u)]], r = gauss(M), [l, m] = r.loesung;
    return { lambda: l, mu: m, F: vAdd(g.p, vMul(l, g.u)), G: vAdd(h.p, vMul(m, h.u)), M, gauss: r };
  };
  // ---------- Kugeln: K = { m, r, r2 } mit Mittelpunkt m und Radius r (rational), r2 = r² ----------
  const Kugel = (m, r) => { r = Q(r); if (qCmp(r, [0, 1]) <= 0) throw new Error('Radius muss positiv sein'); return { m, r, r2: qMul(r, r) }; };
  const kugelTex = (K, name = 'K') => `${name}:\\ ${[0, 1, 2].map(k => qNull(K.m[k]) ? `x_{${k + 1}}^2` : `(x_{${k + 1}}${K.m[k][0] > 0 ? '-' : '+'}${qTex(qAbs(K.m[k]))})^2`).join('+')}=${qTex(K.r2)}`;
  const kugelGerade = (K, g) => {                                                          // Schnitt Gerade–Kugel über quadratische Gleichung in λ
    const pm = vSub(g.p, K.m), a = dot(g.u, g.u), b = qMul(Q(2), dot(g.u, pm)), c = qSub(dot(pm, pm), K.r2), D = qSub(qMul(b, b), qMul(qMul(Q(4), a), c));
    const typ = qNull(D) ? 'beruehrt' : D[0] < 0 ? 'keine' : 'schnitt', res = { typ, a, b, c, D, d: abstandPunktGerade(K.m, g) };
    if (typ === 'keine') return res;
    const mitte = qNeg(qDiv(b, qMul(Q(2), a))); res.mitte = mitte;
    if (typ === 'beruehrt') { res.lambdas = [mitte]; res.punkte = [vAdd(g.p, vMul(mitte, g.u))]; res.exakt = true; return res; }
    const w = sqrtQ(D), off = sDiv(w, sQ(qMul(Q(2), a))); res.w = w; res.off = off; res.exakt = w.b === 1;
    res.lamNum = [sVal(off) * -1 + mitte[0] / mitte[1], sVal(off) + mitte[0] / mitte[1]];
    if (res.exakt) { const o = off.a; res.lambdas = [qSub(mitte, o), qAdd(mitte, o)]; res.punkte = res.lambdas.map(l => vAdd(g.p, vMul(l, g.u))); }
    return res;
  };
  const kugelEbene = (K, E) => {                                                          // Schnitt Ebene–Kugel (Schnittkreis)
    const z = qSub(dot(E.n, K.m), E.d), d2 = qDiv(qMul(z, z), dot(E.n, E.n)), c = qCmp(d2, K.r2);
    return { typ: c > 0 ? 'keine' : c === 0 ? 'beruehrt' : 'schnitt', d2, d: abstandPunktEbene(K.m, E), F: lotfussEbene(K.m, E), rho2: qSub(K.r2, d2) };
  };
  const tangentialebene = (K, P) => { const v = vSub(P, K.m); return qNull(qSub(dot(v, v), K.r2)) ? ebeneAusPunktNormal(P, v) : null; };
  const lageKugelPunkt = (K, P) => { const c = qCmp(betrag2(vSub(P, K.m)), K.r2); return c < 0 ? 'innen' : c === 0 ? 'auf' : 'aussen'; };
  const punktAufEbene = (P, E) => qNull(qSub(dot(E.n, P), E.d));
  const gleicheEbene = (E, F) => kollinear(E.n, F.n) && (() => { const i = E.n.findIndex(x => !qNull(x)), k = qDiv(F.n[i], E.n[i]); return qCmp(F.d, qMul(k, E.d)) === 0; })();
  const aufpunkt = E => ebeneZuParameter(E).p;
  const ebeneParamTex = (p, u, v, name = 'E') => `${name}:\\ \\vec{x}=${vTex(p)}+\\lambda\\cdot${vTex(u)}+\\mu\\cdot${vTex(v)}`;
  const ebeneNormalenTex = (E, name = 'E') => `${name}:\\ ${vTex(E.n)}\\circ\\left[\\vec{x}-${vTex(aufpunkt(E))}\\right]=0`;
  const schnittGeradeEbene = (g, E) => { const nu = dot(E.n, g.u); if (qNull(nu)) return { typ: qNull(qSub(dot(E.n, g.p), E.d)) ? 'enthalten' : 'parallel' };
    const l = qDiv(qSub(E.d, dot(E.n, g.p)), nu); return { typ: 'schnitt', lambda: l, punkt: vAdd(g.p, vMul(l, g.u)) }; };
  const ACHSE = ['x₁', 'x₂', 'x₃'], KOORDEBENE = ['x₂x₃', 'x₁x₃', 'x₁x₂'];
  const spurpunkteEbene = E => E.n.map((c, i) => { if (qNull(c)) return null; const P = [[0, 1], [0, 1], [0, 1]]; P[i] = qDiv(E.d, c); return { achse: i + 1, punkt: P }; }).filter(Boolean);
  const spurpunkteGerade = g => g.u.map((c, i) => { if (qNull(c)) return null; const l = qDiv(qNeg(g.p[i]), c), P = vAdd(g.p, vMul(l, g.u)); return { ebene: KOORDEBENE[i], lambda: l, punkt: P }; }).filter(Boolean);
  const spurgeradenEbene = E => [0, 1, 2].map(i => {                                   // Schnitt der Ebene mit der Koordinatenebene x_i = 0
    const j = (i + 1) % 3, k = (i + 2) % 3, nj = E.n[j], nk = E.n[k];
    if (qNull(nj) && qNull(nk)) return { ebene: KOORDEBENE[i], i, typ: qNull(E.d) ? 'identisch' : 'parallel' };
    const p = [[0, 1], [0, 1], [0, 1]], u = [[0, 1], [0, 1], [0, 1]];
    if (!qNull(nj)) p[j] = qDiv(E.d, nj); else p[k] = qDiv(E.d, nk);
    u[j] = qNeg(nk); u[k] = nj;
    return { ebene: KOORDEBENE[i], i, typ: 'gerade', gerade: { p, u: kuerze(u) } };
  });
  function besondereLage(E) {                                                            // Rückschlüsse aus der Koordinatenform
    const nul = E.n.map(qNull), z = nul.filter(Boolean).length, ursprung = qNull(E.d), r = { parallelAchsen: [], koordinatenebene: null, enthaeltAchsen: [], enthaeltUrsprung: ursprung, texte: [] };
    if (z === 2) { const i = nul.findIndex(x => !x); r.koordinatenebene = KOORDEBENE[i]; r.texte.push(ursprung ? `ist die ${KOORDEBENE[i]}-Ebene` : `ist parallel zur ${KOORDEBENE[i]}-Ebene`); }
    else if (z === 1) { const i = nul.findIndex(x => x); r.parallelAchsen = [i + 1]; if (ursprung) r.enthaeltAchsen = [i + 1]; r.texte.push(ursprung ? `enthält die ${ACHSE[i]}-Achse` : `ist parallel zur ${ACHSE[i]}-Achse`); }
    if (ursprung && z === 0) r.texte.push('enthält den Ursprung');
    if (!r.texte.length) r.texte.push('liegt allgemein im Raum (keine besondere Lage)');
    return r;
  }

  // ---------- Gauß-Verfahren (exakt, mit Rechenschritten) ----------
  const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  function gauss(M0, nVar) {                                                             // M0: Zeilen aus Brüchen, letzte Spalte = rechte Seite
    const M = M0.map(r => r.map(Q)), m = M.length, n = nVar == null ? M[0].length - 1 : nVar, schritte = [], piv = [], kopie = () => M.map(r => r.map(x => x.slice()));
    let zeile = 0;
    for (let sp = 0; sp < n && zeile < m; sp++) {
      let p = -1; for (let r = zeile; r < m; r++) if (!qNull(M[r][sp])) { p = r; break; } if (p < 0) continue;
      if (p !== zeile) { [M[p], M[zeile]] = [M[zeile], M[p]]; schritte.push({ text: `${ROM[p]} ↔ ${ROM[zeile]}`, m: kopie() }); }
      const f = M[zeile][sp]; if (qCmp(f, [1, 1]) !== 0) { M[zeile] = M[zeile].map(x => qDiv(x, f)); schritte.push({ text: `${ROM[zeile]} → (${qTxt(qDiv([1, 1], f))})·${ROM[zeile]}`, m: kopie() }); }
      for (let r = 0; r < m; r++) if (r !== zeile && !qNull(M[r][sp])) { const k = M[r][sp]; M[r] = M[r].map((x, j) => qSub(x, qMul(k, M[zeile][j])));
        schritte.push({ text: `${ROM[r]} → ${ROM[r]} ${k[0] > 0 ? '−' : '+'} ${qCmp(qAbs(k), [1, 1]) === 0 ? '' : qTxt(qAbs(k)) + '·'}${ROM[zeile]}`, m: kopie() }); }
      piv.push(sp); zeile++;
    }
    const widerspruch = M.some(r => r.slice(0, n).every(qNull) && !qNull(r[n])), res = { m: M, pivots: piv, rang: piv.length, schritte, typ: widerspruch ? 'keine' : piv.length === n ? 'eindeutig' : 'unendlich' };
    if (res.typ === 'eindeutig') res.loesung = piv.map((_, i) => M[i][n]);
    if (res.typ === 'unendlich') { const frei = [...Array(n).keys()].filter(c => !piv.includes(c)), part = Array.from({ length: n }, () => [0, 1]); piv.forEach((c, i) => { part[c] = M[i][n]; });
      res.frei = frei; res.partikulaer = part; res.richtungen = frei.map(f => { const d = Array.from({ length: n }, () => [0, 1]); d[f] = [1, 1]; piv.forEach((c, i) => { d[c] = qNeg(M[i][f]); }); return d; }); }
    return res;
  }
  const linearkombination = (vs, ziel) => gauss([0, 1, 2].map(i => [...vs.map(v => v[i]), ziel[i]]), vs.length);   // ziel = Σ λⱼ·vⱼ ?
  const rang = vs => gauss([0, 1, 2].map(i => [...vs.map(v => v[i]), 0]), vs.length).rang;
  const linearUnabhaengig = vs => rang(vs) === vs.length;

  // ---------- GeoGebra-Befehle (Weg C: zum Kopieren in die Eingabezeile) ----------
  const BEFEHL = { tangente: ['Tangente', 'Tangent'], schneide: ['Schneide', 'Intersect'], abstand: ['Abstand', 'Distance'], winkel: ['Winkel', 'Angle'], kreuzprodukt: ['Kreuzprodukt', 'Cross'], kugel: ['Kugel', 'Sphere'], ebene: ['Ebene', 'Plane'], strecke: ['Strecke', 'Segment'], gerade: ['Gerade', 'Line'], mittelpunkt: ['Mittelpunkt', 'Midpoint'], vektor: ['Vektor', 'Vector'] };
  const gz = a => a[1] === 1 ? String(a[0]) : `(${qTxt(a)})`;                            // Zahl für GeoGebra, Brüche in Klammern
  const gt = v => `(${v.map(gz).join(', ')})`;
  function ggb(sprache = 'de') {
    const i = sprache === 'en' ? 1 : 0, cmd = (name, ...args) => `${BEFEHL[name][i]}(${args.join(', ')})`, koef = (c, x) => { const a = qAbs(c), eins = a[0] === 1 && a[1] === 1; return (c[0] < 0 ? ' - ' : ' + ') + (eins ? '' : gz(a) + ' ') + x; };
    const ebene = (name, E) => { let s = ''; E.n.forEach((c, k) => { if (!qNull(c)) s += koef(c, 'xyz'[k]); }); return `${name}: ${s.replace(/^ \+ /, '').replace(/^ - /, '-')} = ${qTxt(E.d)}`; };
    return {
      cmd,
      punkt: (name, P) => `${name} = ${gt(P)}`,
      vektor: (name, v) => `${name} = ${cmd('vektor', gt(v))}`,
      gerade: (name, g) => `${name}: X = ${gt(g.p)} + λ ${gt(g.u)}`,
      ebeneParameter: (name, e) => `${name}: X = ${gt(e.p)} + λ ${gt(e.u)} + μ ${gt(e.v)}`,
      ebene,
      kugel: (name, M, r2) => `${name}: ${M.map((m, k) => qNull(m) ? `${'xyz'[k]}^2` : `(${'xyz'[k]} ${m[0] > 0 ? '-' : '+'} ${gz(qAbs(m))})^2`).join(' + ')} = ${qTxt(r2)}`
    };
  }

  LL.vektor = { q: Q, qAdd, qSub, qMul, qDiv, qNeg, qAbs, qCmp, qNull, qVal, qTex, qTxt, parseZahl, sqrtQ, sQ, sNeg, sAbs, sVal, sMul, sDiv, sAdd, sGleich, sTex, sTxt,
    V, vA, vAdd, vSub, vNeg, vMul, vNull, vGleich, dot, cross, spat, betrag2, betrag, kollinear, orthogonal, komplanar, winkelCos, winkelGrad, flaeche, dreiecksflaeche, volumen, kuerze, vTex, vTxt, parseVektor, parseGleichung,
    Gerade, punktAufGerade, gleicheGerade, lageGeraden, lageEbenen, abstandPunktEbene, lotpunkteGeraden, Kugel, kugelTex, kugelGerade, kugelEbene, tangentialebene, lageKugelPunkt, lotfussEbene, spiegelEbene, abstandPunktGerade, lotfussGerade, abstandGeraden, geradeTex, ebeneAusPunktNormal, ebeneAusParameter, ebeneAusPunkten, ebeneZuParameter, punktAufEbene, gleicheEbene, aufpunkt, ebeneKoordTex, ebeneKoordTxt, ebeneParamTex, ebeneNormalenTex,
    schnittGeradeEbene, spurpunkteEbene, spurpunkteGerade, spurgeradenEbene, besondereLage, gauss, linearkombination, rang, linearUnabhaengig, ggb };
  if (typeof module !== 'undefined') module.exports = LL.vektor;
})();
