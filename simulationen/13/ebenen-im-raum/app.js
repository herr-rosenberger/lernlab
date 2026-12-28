(() => {
  const $ = id => document.getElementById(id), X = LernLab.vektor, Q = X.q, V = X.V, tv = X.vTex, qt = X.qTex, qx = X.qTxt;
  const MAX = 50, MODI = ['param', 'normal', 'umw', 'lage', 'spur'], EINS = ['parameter', 'koord', 'punkte'], VEK = ['p', 'u', 'v', 'n', 'pa', 'pb', 'pc'];
  const kl = x => x[0] < 0 ? `(${qt(x)})` : qt(x), num = x => x[0] / x[1], nv = v => v.map(num), fmt = (v, d = 2) => String(+v.toFixed(d)).replace('.', ',');
  const S = { p: V(1, 1, 0), u: V(2, 0, 1), v: V(0, 3, 1), n: V(2, 1, 3), d: Q(6), pa: V(1, 0, 0), pb: V(0, 2, 0), pc: V(0, 0, 3), lam: Q(1), mu: Q(1), modus: 'param', ein: 'parameter', hide: false };
  const szene = LernLab.raum3d.erzeuge($('szene'));
  const SUB = ['₁', '₂', '₃'], EBN = ['x₂x₃', 'x₁x₃', 'x₁x₂'];
  const BSP = {
    param: [['Allgemein', { p: [1, 1, 0], u: [2, 0, 1], v: [0, 3, 1], lam: 1, mu: 1 }], ['Durch den Ursprung', { p: [0, 0, 0], u: [1, 0, 2], v: [0, 1, 1], lam: 1, mu: 1 }], ['Parallel zur x₁x₂-Ebene', { p: [0, 0, 2], u: [1, 0, 0], v: [0, 1, 0], lam: 1, mu: 1 }], ['u und v linear abhängig', { p: [1, 1, 0], u: [1, 2, 3], v: [2, 4, 6], lam: 1, mu: 1 }]],
    normal: [['Allgemein', { p: [1, 2, 3], n: [2, -1, 1] }], ['Parallel zur x₃-Achse', { p: [1, 2, 0], n: [1, 1, 0] }], ['Parallel zur x₁x₂-Ebene', { p: [0, 0, 3], n: [0, 0, 2] }], ['Durch den Ursprung', { p: [0, 0, 0], n: [1, 2, 2] }], ['Normalenvektor kürzbar', { p: [1, 1, 1], n: [4, -2, 6] }]],
    umw: { parameter: [['Beispiel', { p: [2, 0, 1], u: [1, 1, 0], v: [0, 2, 1] }], ['Durch den Ursprung', { p: [0, 0, 0], u: [1, 0, 2], v: [0, 1, 1] }]], koord: [['Beispiel', { n: [2, 1, 3], d: 6 }], ['Parallel zur x₂-Achse', { n: [1, 0, 1], d: 2 }], ['Mit Bruchkoeffizient', { n: [2, 3, 0], d: 3 }]], punkte: [['Beispiel', { pa: [1, 0, 0], pb: [0, 2, 0], pc: [0, 0, 3] }], ['Allgemeine Lage', { pa: [1, 1, 0], pb: [2, 0, 1], pc: [0, 2, 3] }]] },
    lage: [['Allgemein', { n: [2, -1, 3], d: 6 }], ['Parallel zur x₂-Achse', { n: [1, 0, 2], d: 4 }], ['Parallel zur x₁x₂-Ebene', { n: [0, 0, 2], d: 6 }], ['Durch den Ursprung', { n: [1, 2, 3], d: 0 }], ['Enthält die x₃-Achse', { n: [1, 2, 0], d: 0 }]],
    spur: [['Drei Spurpunkte', { n: [2, 1, 3], d: 6 }], ['Parallel zur x₂-Achse', { n: [1, 0, 1], d: 2 }], ['Parallel zur x₁x₂-Ebene', { n: [0, 0, 1], d: 2 }], ['Durch den Ursprung', { n: [1, 2, 3], d: 0 }]]
  };
  const felder = () => S.modus === 'param' ? ['p', 'u', 'v'] : S.modus === 'normal' ? ['p', 'n'] : S.modus === 'umw' ? (S.ein === 'parameter' ? ['p', 'u', 'v'] : S.ein === 'koord' ? ['n', 'd'] : ['pa', 'pb', 'pc']) : ['n', 'd'];
  const spann = () => S.modus === 'param' || (S.modus === 'umw' && S.ein === 'parameter') ? { p: S.p, u: S.u, v: S.v } : S.modus === 'umw' && S.ein === 'punkte' ? { p: S.pa, u: X.vSub(S.pb, S.pa), v: X.vSub(S.pc, S.pa) } : null;
  function ebene() {
    const sp = spann(); try {
      if (sp) return X.vNull(X.cross(sp.u, sp.v)) ? null : X.ebeneAusParameter(sp.p, sp.u, sp.v);
      if (S.modus === 'normal') return X.vNull(S.n) ? null : X.ebeneAusPunktNormal(S.p, S.n);
      return X.vNull(S.n) ? null : { n: S.n, d: S.d };
    } catch (e) { return null; }
  }
  const zahlTex = v => nv(v).map(x => fmt(x, 2).replace(',', '{,}')).join('\\,|\\,');
  const sn = i => 'S' + SUB[i];

  // ---------- Szene ----------
  function objekte() {
    const o = [], E = ebene(), sp = spann(), m = S.modus;
    if (E) o.push({ t: 'ebene', n: E.n, d: E.d, name: 'E', farbe: 0 });
    if (sp) {
      const A = sp.p, B = X.vAdd(A, sp.u), C = X.vAdd(A, sp.v), nm = S.ein === 'punkte' && m === 'umw';
      if (E) o.push({ t: 'parallelogramm', p: A, a: sp.u, b: sp.v, farbe: 3 });
      o.push({ t: 'punkt', p: A, name: nm ? 'A' : 'P', farbe: 1 });
      if (nm) o.push({ t: 'punkt', p: B, name: 'B', farbe: 1 }, { t: 'punkt', p: C, name: 'C', farbe: 1 }, { t: 'polygon', punkte: [A, B, C], farbe: 3, op: 0.35 }); else o.push({ t: 'vektor', von: A, nach: B, name: 'u', farbe: 1 }, { t: 'vektor', von: A, nach: C, name: 'v', farbe: 2 });
      if (m === 'param') { const x1 = X.vAdd(A, X.vMul(S.lam, sp.u)), x = X.vAdd(x1, X.vMul(S.mu, sp.v)); o.push({ t: 'vektor', von: A, nach: x1, farbe: 1, gestrichelt: true }, { t: 'vektor', von: x1, nach: x, farbe: 2, gestrichelt: true }, { t: 'punkt', p: x, name: 'X', farbe: 4 }); }
    }
    if (E && (m === 'normal' || m === 'lage' || (m === 'umw' && S.ein === 'koord'))) {
      const P = m === 'normal' ? S.p : X.aufpunkt(E), len = X.sVal(X.betrag(E.n)), k = len > 3 ? 3 / len : 1;
      o.push({ t: 'punkt', p: P, name: 'P', farbe: 1 }, { t: 'vektor', von: P, nach: nv(P).map((x, i) => x + k * num(E.n[i])), name: 'n' + (k < 1 ? ' (verkürzt)' : ''), farbe: 4, dick: true });
    }
    if (E && (m === 'spur' || (m === 'umw' && S.ein === 'koord'))) {
      const pts = X.spurpunkteEbene(E); pts.forEach(s => o.push({ t: 'punkt', p: s.punkt, name: sn(s.achse - 1), farbe: 3 }));
      if (m === 'spur') { if (pts.length === 3) o.push({ t: 'polygon', punkte: pts.map(s => s.punkt), farbe: 3, op: 0.18 }); X.spurgeradenEbene(E).forEach(s => { if (s.typ === 'gerade') o.push({ t: 'gerade', p: s.gerade.p, u: s.gerade.u, name: 's' + s.ebene.replace(/x/g, ''), farbe: 2 }); }); }
    }
    return o;
  }

  // ---------- Rechnung ----------
  const zeile = t => `<p class="rz">$\\displaystyle ${t}$</p>`, hinweis = (t, ok) => `<p class="feedback ${ok ? 'ok' : ''}">${t}</p>`, text = t => `<p>${t}</p>`;
  const kreuzTeX = (a, b, na, nb) => `\\vec{${na}}\\times\\vec{${nb}}=\\begin{pmatrix}${[[1, 2], [2, 0], [0, 1]].map(([i, j]) => `${kl(a[i])}\\cdot${kl(b[j])}-${kl(a[j])}\\cdot${kl(b[i])}`).join('\\\\')}\\end{pmatrix}=${tv(X.cross(a, b))}`;
  const lhsN = w => X.ebeneKoordTex({ n: w, d: Q(0) }).replace(/x_/g, 'n_');                       // z. B. 2n_1-n_3=0
  const dotTeX = (n, p) => `\\vec{n}\\circ\\overrightarrow{OP}=${[0, 1, 2].map(i => `${kl(n[i])}\\cdot${kl(p[i])}`).join('+')}=${qt(X.dot(n, p))}`;
  function formenAus(n, d, p) {                                                                    // Koordinaten- und Normalenform aus n und p
    const L = [], nk = X.kuerze(n), dk = X.dot(nk, p);
    L.push(dotTeX(n, p), `E:\\ ${X.ebeneKoordTex({ n, d })}`); if (!X.vGleich(nk, n)) L.push(`\\text{gekürzt (durch ${qt(X.qDiv(n.find(x => !X.qNull(x)), nk.find(x => !X.qNull(x))))}):}\\quad E:\\ ${X.ebeneKoordTex({ n: nk, d: dk })}`);
    L.push(`E:\\ ${tv(n)}\\circ\\left[\\vec{x}-${tv(p)}\\right]=0`); return L;
  }
  function normalenWege(u, v) {                                                                   // zwei Wege zum Normalenvektor
    const L = [], H = [], c = X.cross(u, v), nk = X.kuerze(c), g = X.gauss([[...u, 0], [...v, 0]], 3);
    L.push(`\\text{Weg 1 (Kreuzprodukt):}\\quad ${kreuzTeX(u, v, 'u', 'v')}`); if (!X.vGleich(nk, c)) L.push(`\\text{gekürzt:}\\quad\\vec{n}=${tv(nk)}`);
    L.push(`\\text{Weg 2 (Gleichungssystem aus }\\vec{n}\\circ\\vec{u}=0\\text{ und }\\vec{n}\\circ\\vec{v}=0\\text{):}\\quad\\begin{aligned}\\mathrm{I}:&\\ ${lhsN(u)}\\\\\\mathrm{II}:&\\ ${lhsN(v)}\\end{aligned}`);
    if (g.typ === 'unendlich' && g.richtungen.length === 1) { const w = X.kuerze(g.richtungen[0]); L.push(`n_${g.frei[0] + 1}=t:\\quad\\vec{n}=t\\cdot${tv(g.richtungen[0])}\\ \\Rightarrow\\ \\text{mit }t\\text{ passend: }\\vec{n}=${tv(w)}`);
      H.push(text(`Rechenschritte beim Gleichungssystem: ${g.schritte.map(s => s.text).join(';  ') || 'keine nötig'}.`), hinweis(X.kollinear(w, c) ? 'Beide Wege liefern Normalenvektoren, die Vielfache voneinander sind. Jeder davon ist richtig.' : 'Die Normalenvektoren beider Wege sind nicht parallel. Prüfe die Rechnung.', X.kollinear(w, c))); }
    return { L, H, n: nk };
  }
  function paramBlock(p, u, v, name) {
    const L = [], H = [], c = X.cross(u, v);
    L.push(X.ebeneParamTex(p, u, v, 'E'), `${kreuzTeX(u, v, 'u', 'v')}\\ne\\vec{0}`);
    H.push(hinweis('$\\vec{u}$ und $\\vec{v}$ sind <strong>linear unabhängig</strong> (ihr Kreuzprodukt ist nicht der Nullvektor): Sie spannen eine Ebene auf.', true)); return { L, H, c };
  }
  const ebeneHinweis = () => hinweis('Die Spannvektoren sind <strong>linear abhängig</strong> (Kreuzprodukt ist der Nullvektor): Sie spannen nur eine Gerade auf, keine Ebene.', false);
  function rechnung() {
    const L = [], H = [], E = ebene(), m = S.modus, sp = spann();
    if (!E) {
      H.push(sp ? ebeneHinweis() : hinweis('Der Normalenvektor darf nicht der Nullvektor sein, sonst ist keine Ebene festgelegt.', false));
    } else if (m === 'param') {
      const x1 = X.vAdd(sp.p, X.vMul(S.lam, sp.u)), x = X.vAdd(x1, X.vMul(S.mu, sp.v)), b = paramBlock(sp.p, sp.u, sp.v), n = b.c, nk = X.kuerze(n);
      L.push(...b.L, `\\lambda=${qt(S.lam)},\\ \\mu=${qt(S.mu)}:\\quad\\vec{x}=${tv(sp.p)}+${kl(S.lam)}\\cdot${tv(sp.u)}+${kl(S.mu)}\\cdot${tv(sp.v)}=${tv(x)}`, `\\vec{n}=\\vec{u}\\times\\vec{v}=${tv(n)}${X.vGleich(nk, n) ? '' : `\\ \\to\\ ${tv(nk)}`}`, `E:\\ ${X.ebeneKoordTex({ n: nk, d: X.dot(nk, sp.p) })}`);
      H.push(...b.H, hinweis(`Der Punkt $X(${zahlTex(x)})$ liegt für diese $\\lambda$ und $\\mu$ in $E$.`, true));
    } else if (m === 'normal') {
      L.push(`E:\\ \\vec{n}\\circ\\left[\\vec{x}-\\overrightarrow{OP}\\right]=0\\ \\Rightarrow\\ ${tv(S.n)}\\circ\\left[\\vec{x}-${tv(S.p)}\\right]=0`, `\\text{Ausmultiplizieren: }n_1x_1+n_2x_2+n_3x_3=\\vec{n}\\circ\\overrightarrow{OP}`, ...formenAus(S.n, E.d, S.p));
      H.push(hinweis('Der Normalenvektor ist nur bis auf einen Faktor bestimmt: Jedes Vielfache $k\\cdot\\vec{n}$ ergibt (mit $k\\cdot d$) dieselbe Ebene.', true));
    } else if (m === 'umw') {
      if (S.ein === 'koord') {
        const n = S.n, i = n.findIndex(x => !X.qNull(x)), j = (i + 1) % 3, k = (i + 2) % 3, ni = n[i], p = [Q(0), Q(0), Q(0)], u = [Q(0), Q(0), Q(0)], v = [Q(0), Q(0), Q(0)];
        p[i] = X.qDiv(S.d, ni); u[i] = X.qNeg(X.qDiv(n[j], ni)); u[j] = Q(1); v[i] = X.qNeg(X.qDiv(n[k], ni)); v[k] = Q(1);
        const sg = (c, s) => X.qNull(c) ? '' : (c[0] < 0 ? '-' : '+') + (X.qCmp(X.qAbs(c), [1, 1]) === 0 ? '' : qt(X.qAbs(c))) + s;
        L.push(`E:\\ ${X.ebeneKoordTex(E)}`, `\\text{Nach }x_${i + 1}\\text{ auflösen:}\\quad x_${i + 1}=\\dfrac{${qt(S.d)}${sg(X.qNeg(n[j]), `x_${j + 1}`)}${sg(X.qNeg(n[k]), `x_${k + 1}`)}}{${qt(ni)}}`,
          `\\text{Setze }x_${j + 1}=\\lambda,\\ x_${k + 1}=\\mu:\\quad\\begin{aligned}x_${i + 1}&=${qt(p[i])}${sg(u[i], '\\lambda')}${sg(v[i], '\\mu')}\\\\x_${j + 1}&=\\lambda\\\\x_${k + 1}&=\\mu\\end{aligned}`, X.ebeneParamTex(p, u, v, 'E'),
          `\\text{Probe: }\\vec{n}\\circ\\vec{u}=${qt(X.dot(n, u))},\\ \\vec{n}\\circ\\vec{v}=${qt(X.dot(n, v))},\\ \\vec{n}\\circ\\overrightarrow{OP}=${qt(X.dot(n, p))}=d`, `E:\\ ${tv(n)}\\circ\\left[\\vec{x}-${tv(p)}\\right]=0`);
        H.push(hinweis(X.gleicheEbene(X.ebeneAusParameter(p, u, v), E) ? 'Die Probe stimmt: Beide Darstellungen beschreiben dieselbe Ebene. Die Spannvektoren sind nicht eindeutig, jede Wahl von zwei Punkten der Ebene führt zu einer anderen, richtigen Parameterform.' : 'Die Parameterform beschreibt nicht dieselbe Ebene. Prüfe die Rechnung.', true));
      } else {
        const q = sp, nm = S.ein === 'punkte' ? 'A' : 'P', w = normalenWege(q.u, q.v);
        if (S.ein === 'punkte') L.push(`\\vec{u}=\\overrightarrow{AB}=${tv(S.pb)}-${tv(S.pa)}=${tv(q.u)}`, `\\vec{v}=\\overrightarrow{AC}=${tv(S.pc)}-${tv(S.pa)}=${tv(q.v)}`);
        const b = paramBlock(q.p, q.u, q.v); L.push(...b.L, ...w.L, ...formenAus(w.n, X.dot(w.n, q.p), q.p)); H.push(...b.H, ...w.H);
      }
    } else if (m === 'lage') {
      const n = E.n, nul = n.map(X.qNull), z = nul.filter(Boolean).length, lg = X.besondereLage(E), ur = X.qNull(E.d);
      L.push(`E:\\ ${X.ebeneKoordTex(E)}\\qquad\\vec{n}=${tv(n)}`);
      nul.forEach((b, i) => { if (b) H.push(hinweis(`$n_${i + 1}=0$: Der Normalenvektor steht senkrecht auf der $x_${i + 1}$-Achse ($\\vec{n}\\circ\\vec{e}_${i + 1}=0$), also ${z === 1 ? `ist $E$ <strong>parallel zur $x_${i + 1}$-Achse</strong>${ur ? ' und enthält sie wegen $d=0$' : ''}` : `verläuft $E$ parallel zur $x_${i + 1}$-Achse`}.`, true)); });
      if (z === 2) { const k = nul.findIndex(b => !b); H.push(hinweis(ur ? `Nur $n_${k + 1}\\ne0$ und $d=0$: $E$ ist die <strong>${EBN[k]}-Ebene</strong> selbst ($x_${k + 1}=0$).` : `Nur $n_${k + 1}\\ne0$: $E$ ist <strong>parallel zur ${EBN[k]}-Ebene</strong>: $x_${k + 1}=${qt(X.qDiv(E.d, n[k]))}$. Der Normalenvektor zeigt in Richtung der $x_${k + 1}$-Achse.`, true)); }
      if (ur && z === 0) H.push(hinweis('$d=0$: Der Ursprung erfüllt die Gleichung, also <strong>enthält $E$ den Ursprung</strong>.', true)); else if (ur && z === 1) H.push(hinweis('$d=0$: $E$ enthält den Ursprung.', true));
      H.push(hinweis(`<strong>Ergebnis:</strong> ${lg.texte.map(t => `Die Ebene ${t}`).join('; ')}.`, true));
    } else {
      const n = E.n;
      for (let i = 0; i < 3; i++) { if (!X.qNull(n[i])) { const l = X.qDiv(E.d, n[i]), P = [Q(0), Q(0), Q(0)]; P[i] = l; L.push(`S_${i + 1}:\\ x_${[1, 2, 3].filter(c => c !== i + 1).join('=x_')}=0\\ \\Rightarrow\\ ${kl(n[i])}\\,x_${i + 1}=${qt(E.d)}\\ \\Rightarrow\\ x_${i + 1}=${qt(l)}\\ \\Rightarrow\\ S_${i + 1}(${P.map(qt).join('\\,|\\,')})`); }
        else H.push(hinweis(X.qNull(E.d) ? `$n_${i + 1}=0$ und $d=0$: $E$ enthält die $x_${i + 1}$-Achse. Jeder ihrer Punkte ist ein Spurpunkt.` : `$n_${i + 1}=0$: $E$ ist parallel zur $x_${i + 1}$-Achse und hat dort <strong>keinen Spurpunkt</strong>.`, false)); }
      X.spurgeradenEbene(E).forEach(s => { const i = s.i, j = (i + 1) % 3, k = (i + 2) % 3;
        if (s.typ === 'gerade') L.push(`x_${i + 1}=0:\\ ${X.ebeneKoordTex({ n: [0, 1, 2].map(c => c === i ? Q(0) : n[c]), d: E.d }).replace(/^(.*)=/, '$1=')}\\ \\Rightarrow\\ s_{${[1, 2, 3].filter(c => c !== i + 1).join('')}}:\\ \\vec{x}=${tv(s.gerade.p)}+t\\cdot${tv(s.gerade.u)}`);
        else H.push(hinweis(s.typ === 'identisch' ? `$E$ ist die ${s.ebene}-Ebene selbst.` : `$E$ ist parallel zur ${s.ebene}-Ebene, es gibt keine Spurgerade.`, false)); });
      H.push(hinweis('Spurpunkte sind die Schnittpunkte mit den Koordinatenachsen, Spurgeraden die Schnittgeraden mit den Koordinatenebenen.', true));
    }
    const inhalt = L.map(zeile).join('') + H.join('');
    $('rechnung').innerHTML = S.hide ? `<p class="muted">Rechne zuerst selbst und klappe dann die Lösung auf.</p><details><summary>Rechnung und Ergebnis anzeigen</summary>${inhalt}</details>` : inhalt;
    if (LernLab.mathe) LernLab.mathe($('rechnung'));
  }

  // ---------- GeoGebra (Weg C) ----------
  function ggbBefehle() {
    const G = X.ggb('de'), E = ebene(), sp = spann(), m = S.modus, L = [];
    if (sp) { L.push(G.vektor('u', sp.u), G.vektor('v', sp.v)); if (E) L.push(G.ebeneParameter('E', sp), `n = ${G.cmd('kreuzprodukt', 'u', 'v')}`, G.ebene('F', E)); if (m === 'param' && E) L.push(G.punkt('X', X.vAdd(X.vAdd(sp.p, X.vMul(S.lam, sp.u)), X.vMul(S.mu, sp.v)))); }
    else if (E) { L.push(G.ebene('E', E)); if (m === 'normal') L.push(G.punkt('P', S.p), G.vektor('n', S.n)); if (m === 'lage') L.push(G.vektor('n', E.n)); if (m === 'spur') L.push('k_1: X = (0, 0, 0) + t (1, 0, 0)', 'k_2: X = (0, 0, 0) + t (0, 1, 0)', 'k_3: X = (0, 0, 0) + t (0, 0, 1)', ...[1, 2, 3].map(i => `S_${i} = ${G.cmd('schneide', 'E', 'k_' + i)}`), 'F_1: x = 0', 'F_2: y = 0', 'F_3: z = 0', ...[1, 2, 3].map(i => `s_${i} = ${G.cmd('schneide', 'E', 'F_' + i)}`)); }
    $('ggb').textContent = L.join('\n');
  }

  // ---------- Adresse (Konfiguration teilen) ----------
  const vecP = s => { const t = String(s || '').split(','); if (t.length !== 3) return null; const v = t.map(X.parseZahl); return v.every(x => x && Math.abs(num(x)) <= MAX) ? v : null; };
  function speichern() {
    const u = new URL(location.href), p = u.searchParams; [...VEK, 'modus', 'ein', 'd', 'l', 'm'].forEach(k => p.delete(k)); p.set('modus', S.modus); if (S.modus === 'umw') p.set('ein', S.ein);
    felder().forEach(k => { if (k === 'd') p.set('d', qx(S.d)); else p.set(k, S[k].map(qx).join(',')); }); if (S.modus === 'param') { p.set('l', qx(S.lam)); p.set('m', qx(S.mu)); }
    try { history.replaceState(null, '', u.pathname + '?' + p.toString().replace(/%2C/g, ',').replace(/%2F/g, '/') + u.hash); } catch (e) { /* z. B. bei file:// */ }
    document.querySelectorAll('.app-head').forEach(e => { e.dataset.url = location.href.split('#')[0]; });
  }
  LernLab.teilenUrl = () => location.href.split('#')[0];

  // ---------- Oberfläche ----------
  const feld = k => [...document.querySelectorAll(`#f-${k} input`)];
  const felderSchreiben = () => { VEK.forEach(k => feld(k).forEach((e, i) => { e.value = qx(S[k][i]); e.removeAttribute('aria-invalid'); })); $('dIn').value = qx(S.d); $('dIn').removeAttribute('aria-invalid'); };
  const slider = () => { $('lamR').value = num(S.lam); $('muR').value = num(S.mu); $('lamW').textContent = fmt(num(S.lam), 2); $('muW').textContent = fmt(num(S.mu), 2); };
  const bsp = () => S.modus === 'umw' ? BSP.umw[S.ein] : BSP[S.modus];
  function sichtbar() {
    const f = felder(); document.querySelectorAll('#modi [data-modus]').forEach(b => b.setAttribute('aria-pressed', b.dataset.modus === S.modus)); document.querySelectorAll('[data-ein]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ein === S.ein));
    VEK.forEach(k => { $('f-' + k).hidden = !f.includes(k); }); $('f-d').hidden = !f.includes('d'); $('eingabeWahl').hidden = S.modus !== 'umw'; $('faktoren').hidden = S.modus !== 'param'; $('szenenHinweis').hidden = true;
    document.querySelector('#f-n legend').textContent = S.modus === 'normal' ? 'Normalenvektor n' : 'Koeffizienten n = (n₁ | n₂ | n₃)'; document.querySelector('#f-p legend').textContent = S.modus === 'umw' ? 'Aufpunkt P (Stützvektor)' : 'Aufpunkt P (Stützvektor)';
    $('beispiele').innerHTML = bsp().map(([n], i) => `<button class="btn ghost" type="button" data-bsp="${i}">${n}</button>`).join('');
    document.querySelectorAll('[data-bsp]').forEach(b => { b.onclick = () => { const w = bsp()[+b.dataset.bsp][1]; VEK.forEach(k => { if (w[k]) S[k] = V(...w[k]); }); if (w.d != null) S.d = Q(w.d); if (w.lam != null) { S.lam = Q(w.lam); S.mu = Q(w.mu); } felderSchreiben(); slider(); aktual(); }; });
  }
  function aktual() { szene.setze(objekte()); rechnung(); ggbBefehle(); speichern(); }
  const meldung = (ok) => { $('feldFehler').textContent = ok ? 'Erlaubt sind ganze Zahlen, Brüche wie 3/4 und Dezimalzahlen wie −1,5 (Betrag höchstens 50).' : 'Das ist keine gültige Zahl. Beispiele: 2, −1,5, 3/4 (Betrag höchstens 50).'; };
  VEK.forEach(k => feld(k).forEach((e, i) => { e.oninput = () => { const r = X.parseZahl(e.value); if (r && Math.abs(num(r)) <= MAX) { S[k][i] = r; e.removeAttribute('aria-invalid'); meldung(true); aktual(); } else { e.setAttribute('aria-invalid', 'true'); meldung(false); } }; }));
  $('dIn').oninput = e => { const r = X.parseZahl(e.target.value); if (r && Math.abs(num(r)) <= MAX * 10) { S.d = r; e.target.removeAttribute('aria-invalid'); meldung(true); aktual(); } else { e.target.setAttribute('aria-invalid', 'true'); meldung(false); } };
  $('lamR').oninput = e => { S.lam = Q(e.target.value); slider(); aktual(); }; $('muR').oninput = e => { S.mu = Q(e.target.value); slider(); aktual(); };
  document.querySelectorAll('#modi [data-modus]').forEach(b => { b.onclick = () => { S.modus = b.dataset.modus; sichtbar(); aktual(); }; });
  document.querySelectorAll('[data-ein]').forEach(b => { b.onclick = () => { S.ein = b.dataset.ein; sichtbar(); aktual(); }; });
  $('hide').onchange = e => { S.hide = e.target.checked; rechnung(); };

  // Start: Werte aus der Adresse, sonst Beispiel
  { const p = new URLSearchParams(location.search); if (MODI.includes(p.get('modus'))) S.modus = p.get('modus'); if (EINS.includes(p.get('ein'))) S.ein = p.get('ein'); VEK.forEach(k => { const v = vecP(p.get(k)); if (v) S[k] = v; });
    const d = X.parseZahl(p.get('d')); if (d && Math.abs(num(d)) <= MAX * 10) S.d = d; const l = X.parseZahl(p.get('l')), m = X.parseZahl(p.get('m')); if (l && m && Math.abs(num(l)) <= 3 && Math.abs(num(m)) <= 3) { S.lam = l; S.mu = m; } }
  felderSchreiben(); slider(); sichtbar(); aktual();
})();
