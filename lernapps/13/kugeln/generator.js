// Aufgabengenerator für „Kugeln“ (Klasse 13): Kugelgleichung, Lage von Punkt, Gerade und Ebene, Schnittpunkte, Schnittkreis, Tangentialebene.
// Gerechnet wird exakt mit js/vektor.js. Jede Aufgabe trägt ein „modell“ mit Gleitkommazahlen; scripts/check.mjs rechnet nach (ohne die Formeln aus vektor.js).
(() => {
  const { rnd, tx, bereinige } = LernLab.gen, X = LernLab.vektor, Q = X.q, V = X.V;
  const ri = (a, b) => rnd.int(a, b), fn = v => v.map(x => x[0] / x[1]), tv = X.vTex, qt = X.qTex;
  const rv = (lo = -3, hi = 3) => { for (;;) { const v = V(ri(lo, hi), ri(lo, hi), ri(lo, hi)); if (!X.vNull(v)) return v; } };
  const pt = (nm, v) => `${nm}(${fn(v).map(x => tx(x)).join('\\,|\\,')})`, eT = E => X.ebeneKoordTex(E), gT = (p, u, nm = 'g', par = '\\lambda') => X.geradeTex(X.Gerade(p, u), nm, par);
  const r2 = v => +v.toFixed(2), klein = v => v.every(c => Math.abs(c[0] / c[1]) <= 16), kT = K => X.kugelTex(K, 'K');
  const PYTH = [[1, 2, 2], [2, 3, 6], [2, 6, 9], [1, 4, 8], [4, 4, 7]];                 // Normalenvektoren mit ganzzahliger Länge 3, 7, 11, 9, 9
  const pythN = () => { const t = rnd.mische(rnd.pick(PYTH)).map(c => c * rnd.pick([1, -1])); return V(t[0], t[1], t[2]); };
  const nlen = n => Math.round(Math.sqrt(X.qVal(X.betrag2(n))));
  // Vektoren mit ganzzahliger Länge r (Punkte der Kugel mit ganzzahligen Koordinaten)
  const AUF = { 3: [[1, 2, 2]], 5: [[3, 4, 0]], 6: [[2, 4, 4]], 7: [[2, 3, 6]], 9: [[1, 4, 8], [4, 4, 7]], 10: [[6, 8, 0]], 2: [[2, 0, 0]], 4: [[4, 0, 0]] };
  const radien = [2, 3, 3, 4, 5, 5, 6, 7, 9, 10];
  const vAuf = r => { const t = rnd.mische(rnd.pick(AUF[r])).map(c => c * rnd.pick([1, -1])); return V(t[0], t[1], t[2]); };
  const kugel = (rr = rnd.pick(radien)) => X.Kugel(rv(-3, 3), rr);
  const zahlAufg = o => { const w = o.wert, ganz = Math.abs(w - Math.round(w)) < 1e-9, tex = ganz ? `${Math.round(w)}` : `${o.tex}\\approx${tx(r2(w), 2)}`;
    return { typ: 'zahl', frage: o.frage + (ganz ? '' : ' Gib das Ergebnis auf zwei Dezimalstellen gerundet an.'), richtig: r2(w), toleranz: 0.006, einheit: o.einheit === undefined ? 'LE' : o.einheit, loesungTeX: `${o.name || 'd'}=${tex}`, hinweis: o.hint, erklaerung: o.erk,
      diagnosen: bereinige(r2(w), 0.006, (o.diag || []).map(([x, text]) => ({ wert: r2(x), text }))), modell: o.modell }; };
  const vekAufg = o => ({ typ: 'vektor', frage: o.frage, richtig: fn(o.erg), toleranz: 0.005, loesungTeX: tv(o.erg), hinweis: o.hint, erklaerung: o.erk, modell: o.modell,
    diagnosen: (o.diag || []).filter(([v]) => !fn(v).every((x, i) => Math.abs(x - fn(o.erg)[i]) <= 0.011 * Math.max(1, Math.abs(x)))).map(([v, text]) => ({ vektor: fn(v), text })) });
  const ebeneAufg = o => ({ typ: 'ebene', frage: o.frage, richtig: { n: fn(o.E.n), d: X.qVal(o.E.d) }, loesungTeX: eT(o.E), hinweis: o.hint, erklaerung: o.erk, modell: o.modell,
    diagnosen: (o.diag || []).filter(([v]) => !X.kollinear(v, o.E.n)).map(([v, text]) => ({ normale: fn(v), text })) });
  const poly = (a, b, c, e) => { const t = (k, c0) => c0[0] === 0 ? '' : `${c0[0] > 0 ? '+' : '-'}${Math.abs(c0[0]) === 1 && c0[1] === 1 ? '' : qt(X.qAbs(c0))}x_{${k + 1}}`; const s = [a, b, c].map((x, k) => t(k, x)).join(''), z = e[0] === 0 ? '' : `${e[0] > 0 ? '+' : '-'}${qt(X.qAbs(e))}`; return `x_1^2+x_2^2+x_3^2${s}${z}=0`; };
  const OPT_GK = ['Die Gerade ist eine Passante: kein gemeinsamer Punkt.', 'Die Gerade ist eine Tangente: genau ein gemeinsamer Punkt.', 'Die Gerade ist eine Sekante: zwei gemeinsame Punkte.'];

  const G = [
    { id: 'kugelgleichung', erzeuge() {
      const K = kugel(rnd.pick([2, 3, 4, 5, 6])); if (X.vNull(K.m)) return null;
      const fals = [X.Kugel(X.vMul(-1, K.m), K.r), { m: K.m, r: K.r, r2: K.r }, { m: K.m, r: K.r, r2: X.qMul(K.r, Q(2)) }];
      const opt = [K, ...fals].map(k => `$${kT(k).replace(/^K:\\ /, '')}$`); if (new Set(opt).size < 4) return null;
      const ord = rnd.mische([0, 1, 2, 3]), O = ord.map(i => opt[i]);
      return { typ: 'auswahl', frage: `Eine Kugel hat den Mittelpunkt $${pt('M', K.m)}$ und den Radius $r=${qt(K.r)}$. Welche Gleichung beschreibt die Kugel?`, optionen: O, richtig: ord.indexOf(0),
        optionHinweise: ord.map(i => i === 0 ? '' : i === 1 ? 'Die Vorzeichen der Koordinaten von $M$ sind vertauscht: In der Gleichung steht $x_k-m_k$.' : i === 2 ? 'Rechts steht $r^2$, nicht $r$.' : 'Rechts steht $r^2=r\\cdot r$, nicht $2r$.'),
        hinweis: 'Die Kugelgleichung lautet $(x_1-m_1)^2+(x_2-m_2)^2+(x_3-m_3)^2=r^2$.', erklaerung: `Alle Punkte $X$ mit $|\\overrightarrow{MX}|=r$ liegen auf der Kugel. Quadrieren ergibt $${kT(K).replace(/^K:\\ /, '')}$.` };
    } },
    { id: 'punkt_lage', erzeuge() {
      const K = kugel(rnd.pick([3, 5, 7, 9])), w = rnd.int(0, 2); let P;
      if (w === 1) P = X.vAdd(K.m, vAuf(Math.round(X.qVal(K.r)))); else for (let i = 0; i < 80; i++) { const c = X.vAdd(K.m, rv(-9, 9)), l = X.lageKugelPunkt(K, c); if ((w === 0 && l === 'innen') || (w === 2 && l === 'aussen')) { P = c; break; } }
      if (!P) return null; const typ = X.lageKugelPunkt(K, P), idx = ['innen', 'auf', 'aussen'].indexOf(typ), mp = X.vSub(P, K.m), l2 = X.betrag2(mp);
      return { typ: 'auswahl', frage: `Gegeben ist die Kugel $${kT(K)}$ und der Punkt $${pt('P', P)}$. Wo liegt $P$?`, optionen: ['innerhalb der Kugel', 'auf der Kugel', 'außerhalb der Kugel'], richtig: idx,
        optionHinweise: [0, 1, 2].map(i => i === idx ? '' : `Vergleiche $|\\overrightarrow{MP}|^2=${qt(l2)}$ mit $r^2=${qt(K.r2)}$: ${idx === 0 ? 'Der Abstand ist kleiner als der Radius.' : idx === 1 ? 'Beide Werte sind gleich.' : 'Der Abstand ist größer als der Radius.'}`),
        hinweis: 'Berechne $\\overrightarrow{MP}$ und vergleiche $|\\overrightarrow{MP}|^2$ mit $r^2$.', erklaerung: `$\\overrightarrow{MP}=${tv(mp)}$, $|\\overrightarrow{MP}|^2=${qt(l2)}$ und $r^2=${qt(K.r2)}$.`, modell: { art: 'kug_lage', M: fn(K.m), r: X.qVal(K.r), P: fn(P), erw: idx } };
    } },
    { id: 'mittelpunkt_aus_gleichung', erzeuge() {
      const M = rv(-4, 4), r = ri(1, 6), e = X.qSub(X.betrag2(M), Q(r * r)), co = M.map(c => X.qMul(Q(-2), c));
      return vekAufg({ frage: `Eine Kugel hat die Gleichung $${poly(...co, e)}$. Bestimme den Ortsvektor des Mittelpunkts.`, erg: M, hint: 'Ergänze quadratisch: $x_k^2-2m_kx_k$ gehört zu $(x_k-m_k)^2$. Der Koeffizient von $x_k$ ist $-2m_k$.',
        erk: `Der Koeffizient bei $x_k$ ist $-2m_k$, also $m_k=-\\frac{1}{2}\\cdot$ Koeffizient. Damit $\\overrightarrow{OM}=${tv(M)}$ und $r^2=|\\overrightarrow{OM}|^2-(${qt(e)})=${r * r}$.`,
        diag: [[co, 'Du hast nicht halbiert und das Vorzeichen nicht gedreht: Der Koeffizient bei $x_k$ ist $-2m_k$.'], [V(...fn(M).map(c => -c)), 'Das Vorzeichen ist verkehrt: Der Koeffizient bei $x_k$ ist $-2m_k$, nicht $+2m_k$.']], modell: { art: 'kug_expand', k: fn(co), e: X.qVal(e), M: fn(M), r, was: 'M' } });
    } },
    { id: 'radius_aus_gleichung', erzeuge() {
      const M = rv(-4, 4), r = ri(1, 7), e = X.qSub(X.betrag2(M), Q(r * r)), co = M.map(c => X.qMul(Q(-2), c)), m2 = X.qVal(X.betrag2(M));
      return zahlAufg({ wert: r, tex: String(r), name: 'r', frage: `Eine Kugel hat die Gleichung $${poly(...co, e)}$. Bestimme den Radius.`, hint: 'Bestimme zuerst den Mittelpunkt (Koeffizient bei $x_k$ ist $-2m_k$). Dann gilt $r^2=|\\overrightarrow{OM}|^2-e$ mit dem Absolutglied $e$.',
        erk: `$\\overrightarrow{OM}=${tv(M)}$, $|\\overrightarrow{OM}|^2=${m2}$, Absolutglied $e=${qt(e)}$. $r^2=${m2}-(${qt(e)})=${r * r}$, also $r=${r}$.`,
        diag: [[r * r, 'Das ist $r^2$. Ziehe noch die Wurzel.'], [Math.sqrt(Math.abs(X.qVal(e))), 'Das Absolutglied ist nicht $r^2$. Es gilt $e=|\\overrightarrow{OM}|^2-r^2$.']], modell: { art: 'kug_expand', k: fn(co), e: X.qVal(e), M: fn(M), r, was: 'r' } });
    } },
    { id: 'durchmesser', erzeuge() {
      const A = rv(-5, 5), B = rv(-5, 5); if (X.vGleich(A, B)) return null; const M = X.vMul(Q([1, 2]), X.vAdd(A, B)), d = X.betrag(X.vSub(B, A)), w = X.sVal(d) / 2; if (w < 0.8 || w > 9) return null;
      if (rnd.zufall() < 0.5) return vekAufg({ frage: `Die Punkte $${pt('A', A)}$ und $${pt('B', B)}$ sind die Endpunkte eines Durchmessers einer Kugel. Bestimme den Mittelpunkt der Kugel.`, erg: M, hint: 'Der Mittelpunkt halbiert die Strecke $[AB]$.', erk: `$\\overrightarrow{OM}=\\frac{1}{2}(\\overrightarrow{OA}+\\overrightarrow{OB})=${tv(M)}$.`,
        diag: [[X.vAdd(A, B), 'Du hast nicht durch 2 geteilt: Der Mittelpunkt ist der Mittelwert der Koordinaten.'], [X.vSub(B, A), 'Das ist der Vektor $\\overrightarrow{AB}$, nicht der Mittelpunkt.']], modell: { art: 'kug_dm', A: fn(A), B: fn(B), was: 'M' } });
      return zahlAufg({ wert: w, tex: `\\frac{1}{2}\\sqrt{${qt(X.betrag2(X.vSub(B, A)))}}`, name: 'r', frage: `Die Punkte $${pt('A', A)}$ und $${pt('B', B)}$ sind die Endpunkte eines Durchmessers einer Kugel. Bestimme den Radius der Kugel.`, hint: 'Der Radius ist die Hälfte des Durchmessers $|\\overrightarrow{AB}|$.',
        erk: `$\\overrightarrow{AB}=${tv(X.vSub(B, A))}$, $|\\overrightarrow{AB}|=\\sqrt{${qt(X.betrag2(X.vSub(B, A)))}}$, $r=\\frac{1}{2}|\\overrightarrow{AB}|$.`, diag: [[2 * w, 'Das ist der Durchmesser. Der Radius ist halb so groß.']], modell: { art: 'kug_dm', A: fn(A), B: fn(B), was: 'r' } });
    } },
    { id: 'gerade_kugel_lage', erzeuge() {
      const K = kugel(rnd.pick([3, 5, 7, 9])), S = X.vAdd(K.m, vAuf(Math.round(X.qVal(K.r)))), w = rnd.int(0, 2); let u, p;
      if (w === 2) { const S2 = X.vAdd(K.m, vAuf(Math.round(X.qVal(K.r)))); u = X.vSub(S2, S); if (X.vNull(u)) return null; p = X.vSub(S, X.vMul(ri(-2, 2), u)); }
      else { const rad = X.vSub(S, K.m); u = X.cross(rad, rv(-2, 2)); if (X.vNull(u)) return null; u = X.kuerze(u); p = X.vSub(S, X.vMul(ri(-2, 2), u)); if (w === 0) p = X.vAdd(p, X.vMul(ri(1, 2), rad)); }
      if (!klein(p) || !klein(u)) return null; const g = X.Gerade(p, u), r = X.kugelGerade(K, g), idx = { keine: 0, beruehrt: 1, schnitt: 2 }[r.typ], pm = X.vSub(p, K.m);
      return { typ: 'auswahl', frage: `Gegeben sind die Kugel $${kT(K)}$ und die Gerade $${gT(p, u)}$. Wie liegen Gerade und Kugel zueinander?`, optionen: OPT_GK, richtig: idx,
        optionHinweise: [0, 1, 2].map(i => i === idx ? '' : `Setze die Gerade in die Kugelgleichung ein und bestimme die Diskriminante: $D=${qt(r.D)}$. ${idx === 0 ? 'Bei $D<0$ gibt es keine Lösung.' : idx === 1 ? 'Bei $D=0$ gibt es genau eine Lösung.' : 'Bei $D>0$ gibt es zwei Lösungen.'}`),
        hinweis: 'Setze $\\vec{x}=\\overrightarrow{OP}+\\lambda\\vec{u}$ in die Kugelgleichung ein und untersuche die quadratische Gleichung in $\\lambda$ mit der Diskriminante.',
        erklaerung: `$\\overrightarrow{MP}=${tv(pm)}$. Die Gleichung $${qt(r.a)}\\lambda^2+${qt(r.b)}\\lambda+${qt(r.c)}=0$ hat die Diskriminante $D=${qt(r.D)}$.`, modell: { art: 'kug_gl', M: fn(K.m), r: X.qVal(K.r), p: fn(p), u: fn(u), erw: idx } };
    } },
    { id: 'schnittpunkt_gerade_kugel', erzeuge() {
      const K = kugel(rnd.pick([3, 5, 7, 9])), rr = Math.round(X.qVal(K.r)), S1 = X.vAdd(K.m, vAuf(rr)), tang = rnd.zufall() < 0.4; let u, p, S, lam;
      if (tang) { const rad = X.vSub(S1, K.m); u = X.cross(rad, rv(-2, 2)); if (X.vNull(u)) return null; u = X.kuerze(u); lam = ri(1, 2) * rnd.pick([1, -1]); S = S1; p = X.vSub(S1, X.vMul(lam, u)); }
      else { const S2 = X.vAdd(K.m, vAuf(rr)); u = X.vSub(S2, S1); if (X.vNull(u)) return null; lam = ri(1, 2) * rnd.pick([1, -1]); S = S1; p = X.vSub(S1, X.vMul(lam, u)); }
      if (!klein(p) || !klein(u)) return null; const g = X.Gerade(p, u), r = X.kugelGerade(K, g); if (!r.exakt || r.typ !== (tang ? 'beruehrt' : 'schnitt')) return null;
      const erg = tang ? r.punkte[0] : r.punkte[0], andere = r.punkte[1], pm = X.vSub(p, K.m);
      if (tang) return vekAufg({ frage: `Die Gerade $${gT(p, u)}$ ist eine Tangente der Kugel $${kT(K)}$. Bestimme den Berührpunkt.`, erg, hint: 'Setze die Gerade in die Kugelgleichung ein. Die quadratische Gleichung hat genau eine Lösung $\\lambda$.',
        erk: `$${qt(r.a)}\\lambda^2+${qt(r.b)}\\lambda+${qt(r.c)}=0$ mit $D=0$, also $\\lambda=${qt(r.mitte)}$. Der Berührpunkt ist $${pt('B', erg)}$.`, diag: [[p, 'Das ist der Aufpunkt der Geraden ($\\lambda=0$), nicht der Berührpunkt. Setze den Wert von $\\lambda$ ein, der die Kugelgleichung erfüllt.'], [K.m, 'Das ist der Mittelpunkt der Kugel, kein Punkt der Geraden.']], modell: { art: 'kug_sg', M: fn(K.m), r: X.qVal(K.r), p: fn(p), u: fn(u), erg: fn(erg), tang: true } });
      return vekAufg({ frage: `Die Gerade $${gT(p, u)}$ schneidet die Kugel $${kT(K)}$ in zwei Punkten. Gib den Schnittpunkt an, der zum kleineren Wert von $\\lambda$ gehört.`, erg, hint: 'Setze die Gerade in die Kugelgleichung ein, löse die quadratische Gleichung in $\\lambda$ und setze den kleineren Wert in die Gerade ein.',
        erk: `$\\overrightarrow{MP}=${tv(pm)}$. $${qt(r.a)}\\lambda^2+${qt(r.b)}\\lambda+${qt(r.c)}=0$ mit $D=${qt(r.D)}$ ergibt $\\lambda_1=${qt(r.lambdas[0])}$ und $\\lambda_2=${qt(r.lambdas[1])}$. Zum kleineren Wert gehört $${pt('S_1', erg)}$ (der andere Punkt ist $${pt('S_2', andere)}$).`,
        diag: [[andere, 'Das ist der Schnittpunkt zum größeren Wert von $\\lambda$. Gefragt ist der kleinere.'], [p, 'Das ist der Aufpunkt der Geraden ($\\lambda=0$), nicht ein Schnittpunkt.']], modell: { art: 'kug_sg', M: fn(K.m), r: X.qVal(K.r), p: fn(p), u: fn(u), erg: fn(erg), tang: false } });
    } },
    { id: 'kugel_beruehrt_ebene', erzeuge() {
      const nice = rnd.zufall() < 0.5, M = rv(-3, 3); let n, E, k;
      if (nice) { n = pythN(); k = ri(1, 6); const L = nlen(n); E = { n, d: X.qSub(X.dot(n, M), Q(k * L * rnd.pick([1, -1]))) }; } else { n = rv(-3, 3); E = { n, d: Q(ri(-9, 9)) }; }
      const s = X.abstandPunktEbene(M, E), w = X.sVal(s); if (w < 0.4 || w > 12 || X.punktAufEbene(M, E)) return null;
      return zahlAufg({ wert: w, tex: X.sTex(s), name: 'r', frage: `Eine Kugel mit dem Mittelpunkt $${pt('M', M)}$ berührt die Ebene $E:\\ ${eT(E)}$. Bestimme den Radius der Kugel.`, hint: 'Der Radius ist der Abstand des Mittelpunkts von der Ebene (Hessesche Normalenform).',
        erk: `$r=d(M,E)=\\dfrac{|\\vec{n}\\circ\\overrightarrow{OM}-d|}{|\\vec{n}|}=\\dfrac{|${qt(X.dot(n, M))}-${qt(E.d)}|}{\\sqrt{${qt(X.betrag2(n))}}}$.`,
        diag: [[Math.abs(X.qVal(X.qSub(X.dot(n, M), E.d))), 'Du hast nicht durch $|\\vec{n}|$ geteilt.']], modell: { art: 'abst_pe', P: fn(M), n: fn(n), d: X.qVal(E.d) } });
    } },
    { id: 'ebene_kugel_lage', erzeuge() {
      const M = rv(-3, 3), n = pythN(), L = nlen(n), r = ri(2, 7), idx = rnd.int(0, 2), k = idx === 0 ? ri(0, r - 1) : idx === 1 ? r : r + ri(1, 3), E = { n, d: X.qSub(X.dot(n, M), Q(k * L * (k === 0 ? 1 : rnd.pick([1, -1])))) }, K = X.Kugel(M, r);
      return { typ: 'auswahl', frage: `Gegeben sind die Kugel $${kT(K)}$ und die Ebene $E:\\ ${eT(E)}$. Wie liegen Ebene und Kugel zueinander?`, optionen: ['Die Ebene schneidet die Kugel in einem Kreis.', 'Die Ebene berührt die Kugel in genau einem Punkt.', 'Die Ebene und die Kugel haben keinen gemeinsamen Punkt.'], richtig: idx,
        optionHinweise: [0, 1, 2].map(i => i === idx ? '' : `Berechne den Abstand $d$ des Mittelpunkts von der Ebene und vergleiche ihn mit $r=${r}$: Hier ist $d=${k}$, ${idx === 0 ? 'also $d\\lt r$.' : idx === 1 ? 'also $d=r$.' : 'also $d>r$.'}`),
        hinweis: 'Vergleiche den Abstand des Mittelpunkts von der Ebene mit dem Radius.', erklaerung: `$d=\\dfrac{|\\vec{n}\\circ\\overrightarrow{OM}-d_E|}{|\\vec{n}|}=\\dfrac{${qt(X.qAbs(X.qSub(X.dot(n, M), E.d)))}}{${L}}=${k}$, $r=${r}$.`, modell: { art: 'kug_ke_lage', M: fn(M), r, n: fn(n), d: X.qVal(E.d), erw: idx } };
    } },
    { id: 'schnittkreis_radius', erzeuge() {
      const M = rv(-3, 3), nice = rnd.zufall() < 0.7; let n, rr, E;
      if (nice) { n = pythN(); const tr = rnd.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10], [0, 5, 5], [0, 3, 3]]); rr = tr[2]; E = { n, d: X.qSub(X.dot(n, M), Q(tr[0] * nlen(n) * (tr[0] === 0 ? 1 : rnd.pick([1, -1])))) }; }
      else { n = rv(-3, 3); rr = ri(3, 9); E = { n, d: Q(ri(-9, 9)) }; }
      const K = X.Kugel(M, rr), res = X.kugelEbene(K, E); if (res.typ !== 'schnitt') return null; const rho = X.sqrtQ(res.rho2), w = X.sVal(rho); if (w < 0.5 || w > 14) return null;
      return zahlAufg({ wert: w, tex: X.sTex(rho), name: '\\rho', frage: `Die Ebene $E:\\ ${eT(E)}$ schneidet die Kugel $${kT(K)}$ in einem Kreis. Bestimme den Radius des Schnittkreises.`, hint: 'Berechne den Abstand $d$ des Mittelpunkts von der Ebene. Mit dem Satz des Pythagoras gilt $\\rho^2=r^2-d^2$.',
        erk: `$d^2=${qt(res.d2)}$, $r^2=${qt(K.r2)}$, also $\\rho=\\sqrt{r^2-d^2}=\\sqrt{${qt(res.rho2)}}$.`, diag: [[X.qVal(res.rho2), 'Das ist $\\rho^2$. Ziehe noch die Wurzel.'], [rr, 'Das ist der Radius der Kugel, nicht der des Schnittkreises. Der Schnittkreis ist kleiner: $\\rho^2=r^2-d^2$.'], [Math.sqrt(X.qVal(K.r2) + X.qVal(res.d2)), 'Du hast $d^2$ addiert statt subtrahiert. Es gilt $\\rho^2=r^2-d^2$.']],
        modell: { art: 'kug_ke', M: fn(M), r: rr, n: fn(n), d: X.qVal(E.d), erg: w } });
    } },
    { id: 'schnittkreis_mittelpunkt', erzeuge() {
      const M = rv(-3, 3), n = rv(-3, 3), E = { n, d: Q(ri(-9, 9)) }, K = X.Kugel(M, ri(3, 9)), res = X.kugelEbene(K, E); if (res.typ !== 'schnitt' || !klein(res.F)) return null; const k = X.qDiv(X.qSub(X.dot(n, M), E.d), X.dot(n, n));
      return vekAufg({ frage: `Die Ebene $E:\\ ${eT(E)}$ schneidet die Kugel $${kT(K)}$ in einem Kreis. Bestimme den Ortsvektor des Mittelpunkts des Schnittkreises.`, erg: res.F, hint: 'Der Mittelpunkt des Schnittkreises ist der Lotfußpunkt von $M$ auf die Ebene. Schneide die Lotgerade durch $M$ mit Richtung $\\vec{n}$ mit $E$.',
        erk: `Lotgerade $l:\\ \\vec{x}=${tv(M)}+t\\cdot${tv(n)}$. Einsetzen in $E$ ergibt $t=${qt(X.qNeg(k))}$ und damit $\\overrightarrow{OF}=${tv(res.F)}$.`, diag: [[M, 'Das ist der Mittelpunkt der Kugel, nicht der des Schnittkreises. Er liegt in der Ebene $E$.'], [X.vAdd(M, X.vMul(k, n)), 'Das Vorzeichen von $t$ ist verkehrt. Kontrolliere durch Einsetzen von $F$ in $E$.']], modell: { art: 'lot_e', P: fn(M), n: fn(n), d: X.qVal(E.d) } });
    } },
    { id: 'tangentialebene', erzeuge() {
      const K = kugel(rnd.pick([3, 5, 6, 7, 9])), P = X.vAdd(K.m, vAuf(Math.round(X.qVal(K.r)))), n = X.vSub(P, K.m), E = X.tangentialebene(K, P); if (!E) return null;
      return ebeneAufg({ E, frage: `Der Punkt $${pt('P', P)}$ liegt auf der Kugel $${kT(K)}$. Bestimme eine Gleichung der Tangentialebene in $P$ in Koordinatenform.`, hint: 'Der Radius $\\overrightarrow{MP}$ steht senkrecht auf der Tangentialebene und ist ein Normalenvektor. Setze dann $P$ ein.',
        erk: `$\\vec{n}=\\overrightarrow{MP}=${tv(n)}$. $d=\\vec{n}\\circ\\overrightarrow{OP}=${qt(X.dot(n, P))}$, also $T:\\ ${eT(E)}$.`, diag: [[P, 'Du hast den Ortsvektor von $P$ als Normalenvektor genommen. Der Normalenvektor ist der Radius $\\overrightarrow{MP}=\\overrightarrow{OP}-\\overrightarrow{OM}$.']], modell: { art: 'tang_e', M: fn(K.m), r: X.qVal(K.r), P: fn(P) } });
    } },
    { id: 'tangentialebene_parallel', erzeuge() {
      const M = rv(-3, 3), n = pythN(), L = nlen(n), r = ri(1, 5), K = X.Kugel(M, r), d = X.qAdd(X.dot(n, M), Q(r * L)), E = { n, d };
      return ebeneAufg({ E, frage: `Gegeben ist die Kugel $${kT(K)}$. Bestimme die Tangentialebene, die parallel zur Ebene $${X.ebeneKoordTex({ n, d: Q(0) })}$ ist und auf der Seite liegt, in die der Normalenvektor $\\vec{n}=${tv(n)}$ von $M$ aus zeigt.`,
        hint: 'Der Abstand des Mittelpunkts von der gesuchten Ebene ist $r$. Setze $\\vec{n}\\circ\\vec{x}=d$ an und bestimme $d$ aus $\\dfrac{|\\vec{n}\\circ\\overrightarrow{OM}-d|}{|\\vec{n}|}=r$.',
        erk: `$|\\vec{n}|=${L}$. Aus $|${qt(X.dot(n, M))}-d|=r\\cdot|\\vec{n}|=${r * L}$ folgt $d=${qt(X.dot(n, M))}\\pm${r * L}$. Auf der Seite von $\\vec{n}$ liegt $d=${qt(d)}$: $T:\\ ${eT(E)}$.`,
        diag: [[n, 'Der Normalenvektor stimmt. Der Wert $d$ ist falsch: Der Abstand des Mittelpunkts von der Ebene muss $r$ sein, also $|\\vec{n}\\circ\\overrightarrow{OM}-d|=r\\cdot|\\vec{n}|$.']], modell: { art: 'tang_par', M: fn(M), r, n: fn(n) } });
    } }
  ];
  LernLab.generatoren = G;
})();
