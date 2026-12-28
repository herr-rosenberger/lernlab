// Aufgabengenerator für „Vektorrechnung auffrischen“ (Klasse 12 → 13): Addition, Vielfache, Betrag, Skalarprodukt, Winkel, Kreuzprodukt, Flächen, Spatprodukt, Linearkombination.
// Gerechnet wird exakt mit js/vektor.js. Jede Aufgabe trägt ein „modell“ mit Gleitkommazahlen; scripts/check.mjs rechnet die Lösung damit mit anderen Formeln nach
// (Heron, Kosinussatz, Determinante, Eigenschaften des Kreuzprodukts), unabhängig von vektor.js.
(() => {
  const { rnd, rund, sauber, tx, bereinige } = LernLab.gen, X = LernLab.vektor, Q = X.q, V = X.V;
  const ri = (a, b) => rnd.int(a, b), fn = v => v.map(x => x[0] / x[1]), kl = x => x[0] < 0 ? `(${X.qTex(x)})` : X.qTex(x), tv = X.vTex;
  const rv = (lo = -4, hi = 4) => { for (;;) { const v = V(ri(lo, hi), ri(lo, hi), ri(lo, hi)); if (!X.vNull(v)) return v; } };
  const unabh = () => { for (;;) { const a = rv(), b = rv(); if (!X.vNull(X.cross(a, b))) return [a, b]; } };
  const pt = (nm, v) => `${nm}(${fn(v).map(tx).join('\\,|\\,')})`;
  const vecDef = (v, nm) => `$\\vec{${nm}}=${tv(v)}$`;
  const faktor = (k, nm) => (k === 1 ? '' : k === -1 ? '-' : k) + `\\vec{${nm}}`;
  const vT = o => ({ typ: 'vektor', frage: o.frage, richtig: fn(o.erg).map(x => rund(x, 6)), toleranz: 0.005, loesungTeX: tv(o.erg), hinweis: o.hint, erklaerung: o.erk, modell: o.modell,
    diagnosen: o.diag.filter(([v]) => !fn(v).every((x, i) => Math.abs(x - fn(o.erg)[i]) <= 0.011 * Math.max(1, Math.abs(x)))).map(([v, text]) => ({ vektor: fn(v).map(x => rund(x, 6)), text })) });
  const zS = (s, o) => { const val = X.sVal(s), ganz = s.b === 1 && s.a[1] === 1; return { typ: 'zahl', frage: o.frage, richtig: rund(val, 5), toleranz: ganz ? 0.001 : 0.005, ...(ganz ? {} : { exakt: true, loesungTeX: `${X.sTex(s)}\\approx${tx(rund(val, 2))}` }), ...(o.einheit ? { einheit: o.einheit } : {}), hinweis: o.hint, erklaerung: o.erk, modell: o.modell, diagnosen: bereinige(rund(val, 5), ganz ? 0.001 : 0.005, o.diag || []) }; };
  const zQ = (q, o) => zS(X.sQ(q), o);
  const wurz = (v, nm) => { const n2 = X.betrag2(v), s = X.betrag(v), roh = `\\sqrt{${X.qTex(n2)}}`; return `|\\vec{${nm}}|=\\sqrt{${v.map(x => kl(x) + '^2').join('+')}}=${roh}${X.sTex(s) !== roh ? '=' + X.sTex(s) : ''}`; };
  const TRIPEL = [[1, 2, 2], [2, 3, 6], [2, 6, 9], [4, 4, 7], [1, 4, 8], [3, 4, 0], [0, 5, 12], [4, 8, 1], [6, 2, 3], [0, 3, 4]];
  const perm = v => rnd.mische(v).map(x => x * rnd.pick([-1, 1]));
  const WINKEL = [[[1, 0, 0], [1, 1, 0]], [[1, 1, 0], [1, 0, 1]], [[1, 0, 0], [0, 1, 0]], [[1, 1, 1], [1, 0, 0]], [[1, 0, 0], [-1, 1, 0]], [[1, 1, 0], [-1, 0, 1]], [[2, 1, 2], [1, 0, 0]], [[1, 2, 3], [3, 0, 1]], [[2, -1, 1], [1, 1, 3]]];

  const G = [
    { id: 'summe', erzeuge() {
      const a = rv(), b = rv(), art = rnd.pick(['plus', 'minus', 'skalar', 'kombi']), k = rnd.pick([-3, -2, 2, 3]), m = rnd.pick([-3, -2, -1, 2, 3]); let e, ausdruck, erk, ka = 1, kb = 1, diag = [], zeig = 'ab';
      if (art === 'plus') { e = X.vAdd(a, b); ausdruck = '\\vec{a}+\\vec{b}'; erk = `${tv(a)}+${tv(b)}=${tv(e)}`; diag = [[X.vSub(a, b), 'Das ist $\\vec{a}-\\vec{b}$. Gefragt ist die Summe.']]; }
      else if (art === 'minus') { e = X.vSub(a, b); kb = -1; ausdruck = '\\vec{a}-\\vec{b}'; erk = `${tv(a)}-${tv(b)}=${tv(e)}`; diag = [[X.vAdd(a, b), 'Das ist die Summe. Bei der Differenz wird $\\vec{b}$ subtrahiert.'], [X.vSub(b, a), 'Die Reihenfolge ist vertauscht: $\\vec{b}-\\vec{a}$ ist der Gegenvektor.']]; }
      else if (art === 'skalar') { e = X.vMul(k, a); ka = k; kb = 0; zeig = 'a'; ausdruck = `${kl(Q(k))}\\cdot\\vec{a}`; erk = `${kl(Q(k))}\\cdot${tv(a)}=${tv(e)}`; diag = [[[X.qMul(Q(k), a[0]), a[1], a[2]], 'Der Faktor wirkt auf jede Koordinate, nicht nur auf die erste.']]; }
      else { e = X.vAdd(X.vMul(k, a), X.vMul(m, b)); ka = k; kb = m; ausdruck = `${faktor(k, 'a')}${m < 0 ? '-' : '+'}${Math.abs(m) === 1 ? '' : Math.abs(m)}\\vec{b}`; erk = `${kl(Q(k))}\\cdot${tv(a)}+${kl(Q(m))}\\cdot${tv(b)}=${tv(X.vAdd(X.vMul(k, a), X.vMul(m, b)))}`; diag = [[X.vSub(X.vMul(k, a), X.vMul(m, b)), 'Das Vorzeichen von $\\vec{b}$ stimmt nicht.'], [X.vAdd(X.vMul(k, a), b), 'Der Faktor bei $\\vec{b}$ wurde vergessen.']]; }
      return vT({ frage: `Gegeben ${zeig === 'a' ? 'ist' : 'sind'} ${vecDef(a, 'a')}${zeig === 'a' ? '' : ' und ' + vecDef(b, 'b')}. Berechne $${ausdruck}$.`, erg: e, hint: 'Rechne koordinatenweise. Ein Faktor wirkt auf jede Koordinate.', erk: `$${ausdruck}=${erk}$`, diag, modell: { art: 'summe', a: fn(a), b: fn(b), ka, kb } });
    } },
    { id: 'verbindung', erzeuge() {
      const P = rv(-5, 5), R = rv(-5, 5), e = X.vSub(R, P);
      return vT({ frage: `Gegeben sind die Punkte $${pt('P', P)}$ und $${pt('Q', R)}$. Berechne den Vektor $\\overrightarrow{PQ}$.`, erg: e, hint: 'Spitze minus Fuß: Vom Punkt P geht der Pfeil zum Punkt Q.', erk: `$\\overrightarrow{PQ}=\\overrightarrow{OQ}-\\overrightarrow{OP}=${tv(R)}-${tv(P)}=${tv(e)}$`,
        diag: [[X.vSub(P, R), 'Das ist $\\overrightarrow{QP}$, der Gegenvektor. Spitze minus Fuß heißt hier Q minus P.'], [X.vAdd(P, R), 'Die Koordinaten wurden addiert. Beim Verbindungsvektor wird subtrahiert.']], modell: { art: 'verbindung', P: fn(P), Q: fn(R) } });
    } },
    { id: 'mittelpunkt', erzeuge() {
      const A = rv(-5, 5), B = rv(-5, 5), e = X.vMul([1, 2], X.vAdd(A, B));
      return vT({ frage: `Berechne den Mittelpunkt $M$ der Strecke $[AB]$ mit $${pt('A', A)}$ und $${pt('B', B)}$. Gib $\\overrightarrow{OM}$ an.`, erg: e, hint: 'Der Mittelpunkt liegt in der Mitte: Addiere die Ortsvektoren und halbiere.', erk: `$\\overrightarrow{OM}=\\tfrac12(\\vec{a}+\\vec{b})=\\tfrac12\\left(${tv(A)}+${tv(B)}\\right)=${tv(e)}$`,
        diag: [[X.vAdd(A, B), 'Die Summe wurde nicht halbiert.'], [X.vMul([1, 2], X.vSub(B, A)), 'Das ist der halbe Verbindungsvektor $\\tfrac12\\overrightarrow{AB}$, nicht der Mittelpunkt.']], modell: { art: 'mittelpunkt', A: fn(A), B: fn(B) } });
    } },
    { id: 'betrag', erzeuge() {
      const a = rnd.zufall() < 0.4 ? V(...perm(rnd.pick(TRIPEL))) : rv(-5, 5), s = X.betrag(a), n2 = X.betrag2(a);
      return zS(s, { frage: `Berechne die Länge von ${vecDef(a, 'a')}.`, hint: 'Die Länge ist die Wurzel aus der Summe der Koordinatenquadrate.', erk: `$${wurz(a, 'a')}$`,
        diag: [{ wert: rund(X.qVal(n2), 5), text: 'Die Wurzel fehlt. Es gilt $|\\vec{a}|=\\sqrt{a_1^2+a_2^2+a_3^2}$.' }, { wert: rund(a.reduce((t, x) => t + Math.abs(x[0] / x[1]), 0), 5), text: 'Die Koordinaten wurden einfach addiert. Man quadriert, addiert und zieht dann die Wurzel.' }], modell: { art: 'betrag', a: fn(a) } });
    } },
    { id: 'einheitsvektor', erzeuge() {
      const a = V(...perm(rnd.pick(TRIPEL))), l = Q(Math.round(Math.sqrt(X.qVal(X.betrag2(a))))), e = X.vMul(X.qDiv([1, 1], l), a);
      return vT({ frage: `Bestimme den Einheitsvektor in Richtung von ${vecDef(a, 'a')}.`, erg: e, hint: 'Teile den Vektor durch seine Länge.', erk: `$|\\vec{a}|=${X.qTex(l)}$, also $\\vec{a}_0=\\dfrac{1}{${X.qTex(l)}}\\cdot${tv(a)}=${tv(e)}$`,
        diag: [[a, 'Das ist $\\vec{a}$ selbst. Teile durch die Länge $|\\vec{a}|$, damit die Länge 1 wird.'], [X.vMul(X.qDiv([1, 1], X.qMul(l, l)), a), 'Es wurde durch $|\\vec{a}|^2$ geteilt. Teile durch $|\\vec{a}|$.']], modell: { art: 'einheit', a: fn(a) } });
    } },
    { id: 'skalarprodukt', erzeuge() {
      const a = rv(), b = rv(), d = X.dot(a, b), t = [0, 1, 2].map(i => X.qMul(a[i], b[i]));
      return zQ(d, { frage: `Berechne das Skalarprodukt $\\vec{a}\\circ\\vec{b}$ für ${vecDef(a, 'a')} und ${vecDef(b, 'b')}.`, hint: 'Multipliziere die Koordinaten paarweise und addiere die Produkte.', erk: `$\\vec{a}\\circ\\vec{b}=${[0, 1, 2].map(i => `${kl(a[i])}\\cdot${kl(b[i])}`).join('+')}=${X.qTex(d)}$`,
        diag: [{ wert: t[0][0] / t[0][1] + t[1][0] / t[1][1], text: 'Das dritte Produkt fehlt. Alle drei Produkte werden addiert.' }, { wert: t.reduce((s, x) => s + Math.abs(x[0] / x[1]), 0), text: 'Die Vorzeichen der Produkte wurden nicht beachtet.' }], modell: { art: 'skalar', a: fn(a), b: fn(b) } });
    } },
    { id: 'orthogonal_x', erzeuge() {
      for (let n = 0; n < 200; n++) {
        const k = ri(0, 2), a = fn(rv(-4, 4)), b = fn(rv(-4, 4)); if (b[k] === 0) continue; const rest = [0, 1, 2].filter(i => i !== k).reduce((s, i) => s + a[i] * b[i], 0), x = -rest / b[k]; if (!sauber(x, 2) || Math.abs(x) > 10) continue;
        const av = a.map((v, i) => i === k ? 'x' : String(v)), at = `\\begin{pmatrix}${av.join('\\\\')}\\end{pmatrix}`, bt = `\\begin{pmatrix}${b.join('\\\\')}\\end{pmatrix}`, term = [0, 1, 2].map(i => i === k ? `x\\cdot${b[i] < 0 ? '(' + b[i] + ')' : b[i]}` : `${a[i] < 0 ? '(' + a[i] + ')' : a[i]}\\cdot${b[i] < 0 ? '(' + b[i] + ')' : b[i]}`).join('+');
        return { typ: 'zahl', frage: `Bestimme $x$ so, dass $\\vec{a}=${at}$ und $\\vec{b}=${bt}$ senkrecht aufeinander stehen.`, richtig: rund(x, 5), toleranz: 0.005, ...(Number.isInteger(x) ? {} : { exakt: true, loesungTeX: `x=${tx(x)}` }), hinweis: 'Senkrecht heißt $\\vec{a}\\circ\\vec{b}=0$. Stelle die Gleichung auf und löse sie nach $x$.',
          erklaerung: `$\\vec{a}\\circ\\vec{b}=${term}=0$, also $${tx(b[k])}\\,x${rest >= 0 ? '+' : ''}${tx(rest)}=0$ und $x=${tx(x)}$.`, diagnosen: bereinige(rund(x, 5), 0.005, [{ wert: rund(-x, 5), text: 'Das Vorzeichen stimmt nicht: Bringe den Rest auf die andere Seite.' }, { wert: rund(rest / b[k], 5), text: 'Beim Umstellen fehlt das Minuszeichen.' }]), modell: { art: 'ortho_x', a: a, b: b, k } };
      }
      return null;
    } },
    { id: 'winkel', erzeuge() {
      const [p, q] = rnd.pick(WINKEL), idx = rnd.mische([0, 1, 2]), sg = [0, 1, 2].map(() => rnd.pick([-1, 1])), a = V(...[0, 1, 2].map(i => sg[i] * p[idx[i]] * ri(1, 2))), b = V(...[0, 1, 2].map(i => sg[i] * q[idx[i]] * ri(1, 2))), phi = rund(X.winkelGrad(a, b), 1), cs = X.winkelCos(a, b);
      return { typ: 'zahl', frage: `Berechne den Winkel $\\varphi$ zwischen ${vecDef(a, 'a')} und ${vecDef(b, 'b')}. Gib ihn in Grad an (eine Nachkommastelle).`, richtig: phi, toleranz: 0.15, einheit: '°', hinweis: 'Es gilt $\\cos\\varphi=\\dfrac{\\vec{a}\\circ\\vec{b}}{|\\vec{a}|\\cdot|\\vec{b}|}$.',
        erklaerung: `$\\cos\\varphi=\\dfrac{${X.qTex(X.dot(a, b))}}{${X.sTex(X.betrag(a))}\\cdot${X.sTex(X.betrag(b))}}=${X.sTex(cs)}\\approx${tx(rund(X.sVal(cs), 4))}$, also $\\varphi\\approx${tx(phi)}^\\circ$.`,
        diagnosen: bereinige(phi, 0.15, [{ wert: rund(180 - phi, 1), text: 'Das ist der Nebenwinkel $180^\\circ-\\varphi$. Prüfe das Vorzeichen des Skalarprodukts.' }, { wert: rund(Math.acos(Math.min(1, Math.abs(X.sVal(cs)))) * 180 / Math.PI, 1), text: 'Der Betrag des Skalarprodukts wurde verwendet. Bei einem stumpfen Winkel ist $\\cos\\varphi$ negativ.' }]), modell: { art: 'winkel', a: fn(a), b: fn(b) } };
    } },
    { id: 'kreuzprodukt', erzeuge() {
      const [a, b] = unabh(), n = X.cross(a, b), pr = [0, 1, 2].map(i => X.qMul(a[i], b[i]));
      return vT({ frage: `Berechne $\\vec{a}\\times\\vec{b}$ für ${vecDef(a, 'a')} und ${vecDef(b, 'b')}.`, erg: n, hint: 'Die Komponenten sind $a_2b_3-a_3b_2$, $a_3b_1-a_1b_3$ und $a_1b_2-a_2b_1$.',
        erk: `$\\vec{a}\\times\\vec{b}=\\begin{pmatrix}${[[1, 2], [2, 0], [0, 1]].map(([i, j]) => `${kl(a[i])}\\cdot${kl(b[j])}-${kl(a[j])}\\cdot${kl(b[i])}`).join('\\\\')}\\end{pmatrix}=${tv(n)}$. Probe: $(\\vec{a}\\times\\vec{b})\\circ\\vec{a}=0$.`,
        diag: [[X.vNeg(n), 'Das ist $\\vec{b}\\times\\vec{a}$. Beim Kreuzprodukt kommt es auf die Reihenfolge an: $\\vec{a}\\times\\vec{b}=-\\vec{b}\\times\\vec{a}$.'], [[n[0], X.qNeg(n[1]), n[2]], 'Das Vorzeichen der mittleren Koordinate stimmt nicht: $a_3b_1-a_1b_3$.'], [pr, 'Das sind die Produkte der Koordinaten, nicht das Kreuzprodukt.']], modell: { art: 'kreuz', a: fn(a), b: fn(b) } });
    } },
    { id: 'flaeche', erzeuge() {
      const dreieck = rnd.zufall() < 0.5, [a, b] = unabh(), n = X.cross(a, b), fl = X.betrag(n);
      if (!dreieck) return zS(fl, { frage: `Berechne den Flächeninhalt des Parallelogramms, das von ${vecDef(a, 'a')} und ${vecDef(b, 'b')} aufgespannt wird.`, einheit: 'FE', hint: 'Der Flächeninhalt ist die Länge des Kreuzprodukts.', erk: `$\\vec{a}\\times\\vec{b}=${tv(n)}$, also $A=|\\vec{a}\\times\\vec{b}|=${wurz(n, 'n').replace('|\\vec{n}|=', '')}\\approx${tx(rund(X.sVal(fl), 2))}$ FE.`,
        diag: [{ wert: rund(X.sVal(fl) / 2, 5), text: 'Das ist die Fläche des Dreiecks, nicht des Parallelogramms.' }, { wert: rund(X.sVal(X.sMul(X.betrag(a), X.betrag(b))), 5), text: 'Das Produkt der Längen ist nur dann der Flächeninhalt, wenn die Vektoren senkrecht aufeinander stehen.' }], modell: { art: 'flaeche_p', a: fn(a), b: fn(b) } });
      const A = rv(-3, 3), B = X.vAdd(A, a), C = X.vAdd(A, b), h = X.dreiecksflaeche(a, b);
      return zS(h, { frage: `Berechne den Flächeninhalt des Dreiecks $ABC$ mit $${pt('A', A)}$, $${pt('B', B)}$ und $${pt('C', C)}$.`, einheit: 'FE', hint: 'Das Dreieck ist die Hälfte des Parallelogramms, das $\\overrightarrow{AB}$ und $\\overrightarrow{AC}$ aufspannen.',
        erk: `$\\overrightarrow{AB}=${tv(a)}$, $\\overrightarrow{AC}=${tv(b)}$, $\\overrightarrow{AB}\\times\\overrightarrow{AC}=${tv(n)}$. Also $A=\\tfrac12\\,|\\overrightarrow{AB}\\times\\overrightarrow{AC}|=${X.sTex(h)}\\approx${tx(rund(X.sVal(h), 2))}$ FE.`,
        diag: [{ wert: rund(X.sVal(fl), 5), text: 'Das ist die Fläche des Parallelogramms. Ein Dreieck hat die halbe Fläche.' }], modell: { art: 'flaeche_d', A: fn(A), B: fn(B), C: fn(C) } });
    } },
    { id: 'spat', erzeuge() {
      const a = rv(-3, 3), b = rv(-3, 3), c = rv(-3, 3), sp = X.spat(a, b, c); if (X.qNull(sp) && rnd.zufall() < 0.8) return null; const tet = rnd.zufall() < 0.3, vol = X.qAbs(sp);
      if (tet) return zQ(X.qMul([1, 6], vol), { frage: `Berechne das Volumen der dreiseitigen Pyramide (Tetraeder), die von ${vecDef(a, 'a')}, ${vecDef(b, 'b')} und ${vecDef(c, 'c')} aufgespannt wird.`, einheit: 'VE', hint: 'Das Tetraeder hat ein Sechstel des Volumens des Spats.',
        erk: `$(\\vec{a}\\times\\vec{b})\\circ\\vec{c}=${X.qTex(sp)}$, also $V=\\tfrac16\\,|${X.qTex(sp)}|=${X.qTex(X.qMul([1, 6], vol))}$ VE.`, diag: [{ wert: rund(X.qVal(vol), 5), text: 'Das ist das Volumen des Spats. Das Tetraeder hat ein Sechstel davon.' }], modell: { art: 'spat_t', a: fn(a), b: fn(b), c: fn(c) } });
      return zQ(vol, { frage: `Berechne das Volumen des Spats, der von ${vecDef(a, 'a')}, ${vecDef(b, 'b')} und ${vecDef(c, 'c')} aufgespannt wird.`, einheit: 'VE', hint: 'Das Volumen ist der Betrag des Spatprodukts $(\\vec{a}\\times\\vec{b})\\circ\\vec{c}$.',
        erk: `$\\vec{a}\\times\\vec{b}=${tv(X.cross(a, b))}$, $(\\vec{a}\\times\\vec{b})\\circ\\vec{c}=${X.qTex(sp)}$, also $V=|${X.qTex(sp)}|=${X.qTex(vol)}$ VE.`,
        diag: [{ wert: rund(X.qVal(sp), 5), text: 'Ein Volumen ist nie negativ: Nimm den Betrag des Spatprodukts.' }, { wert: rund(X.qVal(vol) / 6, 5), text: 'Das ist das Volumen des Tetraeders. Gefragt ist der Spat.' }], modell: { art: 'spat', a: fn(a), b: fn(b), c: fn(c) } });
    } },
    { id: 'komplanar_t', erzeuge() {
      for (let n = 0; n < 200; n++) {
        const [a, b] = unabh(), l = ri(-3, 3), m = ri(-3, 3), c = X.vAdd(X.vMul(l, a), X.vMul(m, b)), cr = X.cross(a, b); if (X.qNull(cr[0]) || (l === 0 && m === 0) || Math.abs(c[0][0] / c[0][1]) > 10) continue;
        const t = c[0][0] / c[0][1], ct = `\\begin{pmatrix}t\\\\${X.qTex(c[1])}\\\\${X.qTex(c[2])}\\end{pmatrix}`;
        return { typ: 'zahl', frage: `Bestimme $t$ so, dass ${vecDef(a, 'a')}, ${vecDef(b, 'b')} und $\\vec{c}=${ct}$ komplanar sind.`, richtig: t, toleranz: 0.005, hinweis: 'Komplanar heißt: Das Spatprodukt $(\\vec{a}\\times\\vec{b})\\circ\\vec{c}$ ist 0. Stelle diese Gleichung für $t$ auf.',
          erklaerung: `$\\vec{a}\\times\\vec{b}=${tv(cr)}$. $(\\vec{a}\\times\\vec{b})\\circ\\vec{c}=${kl(cr[0])}\\,t+${kl(cr[1])}\\cdot${kl(c[1])}+${kl(cr[2])}\\cdot${kl(c[2])}=0$ ergibt $t=${tx(t)}$.`, diagnosen: bereinige(t, 0.005, [{ wert: -t, text: 'Das Vorzeichen stimmt nicht: Bringe die konstanten Terme auf die andere Seite.' }]), modell: { art: 'komplanar_t', a: fn(a), b: fn(b), c: fn(c) } };
      }
      return null;
    } },
    { id: 'linearkombination', erzeuge() {
      const [a, b] = unabh(), l = rnd.pick([-3, -2, -1, 1, 2, 3]), m = rnd.pick([-3, -2, -1, 1, 2, 3]), c = X.vAdd(X.vMul(l, a), X.vMul(m, b)), frageL = rnd.zufall() < 0.5, w = frageL ? l : m, sym = frageL ? '\\lambda' : '\\mu', anderes = frageL ? m : l;
      return { typ: 'zahl', frage: `Es gilt $\\vec{c}=\\lambda\\cdot\\vec{a}+\\mu\\cdot\\vec{b}$ mit ${vecDef(a, 'a')}, ${vecDef(b, 'b')} und ${vecDef(c, 'c')}. Bestimme $${sym}$.`, richtig: w, toleranz: 0.001, hinweis: 'Schreibe die Vektorgleichung koordinatenweise auf. So entsteht ein Gleichungssystem mit den Unbekannten $\\lambda$ und $\\mu$.',
        erklaerung: `Aus $\\vec{c}=\\lambda\\vec{a}+\\mu\\vec{b}$ folgt ein Gleichungssystem. Es hat die Lösung $\\lambda=${l}$ und $\\mu=${m}$. Probe: $${kl(Q(l))}\\cdot${tv(a)}+${kl(Q(m))}\\cdot${tv(b)}=${tv(c)}$.`, diagnosen: bereinige(w, 0.001, [{ wert: anderes, text: `Das ist ${frageL ? '$\\mu$' : '$\\lambda$'}. Prüfe, welcher Faktor zu welchem Vektor gehört.` }, { wert: -w, text: 'Das Vorzeichen stimmt nicht. Mach die Probe mit allen drei Koordinaten.' }]), modell: { art: 'lk', a: fn(a), b: fn(b), c: fn(c), l, m, frageL } };
    } },
    { id: 'senkrecht_waehlen', erzeuge() {
      const zwei = rnd.zufall() < 0.6;
      if (zwei) { const [a, b] = unabh(), n = X.cross(a, b); return { typ: 'vektor', frage: `Gib einen Vektor an, der sowohl auf ${vecDef(a, 'a')} als auch auf ${vecDef(b, 'b')} senkrecht steht.`, richtig: fn(n), senkrecht: [fn(a), fn(b)], loesungTeX: `\\text{z. B. }${tv(n)}`, hinweis: 'Das Kreuzprodukt steht auf beiden Vektoren senkrecht. Auch jedes Vielfache davon ist richtig.', erklaerung: `$\\vec{a}\\times\\vec{b}=${tv(n)}$ steht senkrecht auf $\\vec{a}$ und $\\vec{b}$. Jedes Vielfache davon (außer dem Nullvektor) ist ebenfalls richtig.`, diagnosen: [], modell: { art: 'senkrecht', senkrecht: [fn(a), fn(b)], beispiel: fn(n) } }; }
      for (let n = 0; n < 50; n++) { const a = rv(-5, 5); if (X.qNull(a[0]) && X.qNull(a[1])) continue; const e = V(X.qNeg(a[1]), a[0], 0); return { typ: 'vektor', frage: `Gib einen Vektor an, der auf ${vecDef(a, 'a')} senkrecht steht.`, richtig: fn(e), senkrecht: [fn(a)], loesungTeX: `\\text{z. B. }${tv(e)}`, hinweis: 'Gesucht ist ein Vektor $\\vec{v}\\neq\\vec{0}$ mit $\\vec{a}\\circ\\vec{v}=0$. Vertausche zwei Koordinaten und ändere ein Vorzeichen, die dritte wird 0.', erklaerung: `Zum Beispiel $\\vec{v}=${tv(e)}$: $\\vec{a}\\circ\\vec{v}=${kl(a[0])}\\cdot${kl(e[0])}+${kl(a[1])}\\cdot${kl(e[1])}+0=0$. Es gibt viele richtige Vektoren.`, diagnosen: [], modell: { art: 'senkrecht', senkrecht: [fn(a)], beispiel: fn(e) } }; }
      return null;
    } },
    { id: 'lage_vektoren', erzeuge() {
      const art = rnd.pick(['ortho', 'kolli', 'weder']); let a = rv(-4, 4), b;
      if (art === 'ortho') { for (;;) { b = X.cross(a, rv(-3, 3)); if (!X.vNull(b)) break; } } else if (art === 'kolli') b = X.vMul(rnd.pick([-3, -2, 2, 3]), a); else { for (;;) { b = rv(-4, 4); if (!X.qNull(X.dot(a, b)) && !X.vNull(X.cross(a, b))) break; } }
      const d = X.dot(a, b), cr = X.cross(a, b), OPT = { ortho: 'Die Vektoren stehen senkrecht aufeinander.', kolli: 'Die Vektoren sind kollinear (parallel).', weder: 'Die Vektoren sind weder senkrecht noch kollinear.', beide: 'Die Vektoren sind senkrecht und kollinear.' };
      const hin = { ortho: `Es ist $\\vec{a}\\circ\\vec{b}=${X.qTex(d)}$.`, kolli: `Es ist $\\vec{a}\\times\\vec{b}=${tv(cr)}$.`, weder: `Es ist $\\vec{a}\\circ\\vec{b}=${X.qTex(d)}$ und $\\vec{a}\\times\\vec{b}=${tv(cr)}$.`, beide: 'Zwei Vektoren ungleich dem Nullvektor können nicht gleichzeitig senkrecht und kollinear sein.' };
      const falsch = Object.keys(OPT).filter(k => k !== art), erkl = { ortho: `$\\vec{a}\\circ\\vec{b}=${X.qTex(d)}=0$: Die Vektoren sind orthogonal. $\\vec{a}\\times\\vec{b}\\ne\\vec{0}$, also nicht kollinear.`, kolli: `$\\vec{a}\\times\\vec{b}=\\vec{0}$: Die Vektoren sind kollinear. Das Skalarprodukt ist $${X.qTex(d)}\\ne0$, also nicht senkrecht.`, weder: `$\\vec{a}\\circ\\vec{b}=${X.qTex(d)}\\ne0$ (nicht senkrecht) und $\\vec{a}\\times\\vec{b}=${tv(cr)}\\ne\\vec{0}$ (nicht kollinear).` };
      return { typ: 'auswahl', frage: `Gegeben sind ${vecDef(a, 'a')} und ${vecDef(b, 'b')}. Welche Aussage stimmt?`, optionen: [art, ...falsch].map(k => OPT[k]), optionHinweise: ['', ...falsch.map(k => k === 'beide' ? hin.beide : art === 'ortho' && k === 'kolli' ? `Kollinear wäre $\\vec{a}\\times\\vec{b}=\\vec{0}$. Hier ist $\\vec{a}\\times\\vec{b}=${tv(cr)}$.` : art === 'kolli' && k === 'ortho' ? `Senkrecht wäre $\\vec{a}\\circ\\vec{b}=0$. Hier ist $\\vec{a}\\circ\\vec{b}=${X.qTex(d)}$.` : art === 'weder' ? hin.weder : hin[art])], richtig: 0, erklaerung: erkl[art], modell: { art: 'lage', a: fn(a), b: fn(b), erwartet: art } };
    } }
  ];
  LernLab.generatoren = G;
})();
