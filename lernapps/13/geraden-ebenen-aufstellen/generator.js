// Aufgabengenerator für „Geraden und Ebenen aufstellen“ (Klasse 13): Geradengleichungen, Punktprobe, Spurpunkte, Normalenvektor, Koordinatengleichung der Ebene.
// Gerechnet wird exakt mit js/vektor.js. Jede Aufgabe trägt ein „modell“ mit Gleitkommazahlen; scripts/check.mjs prüft die Lösung damit mit anderen Formeln nach.
(() => {
  const { rnd, rund, tx, bereinige } = LernLab.gen, X = LernLab.vektor, Q = X.q, V = X.V;
  const ri = (a, b) => rnd.int(a, b), fn = v => v.map(x => x[0] / x[1]), tv = X.vTex, kl = x => x[0] < 0 ? `(${X.qTex(x)})` : X.qTex(x);
  const rv = (lo = -4, hi = 4) => { for (;;) { const v = V(ri(lo, hi), ri(lo, hi), ri(lo, hi)); if (!X.vNull(v)) return v; } };
  const punkte3 = () => { for (;;) { const A = rv(-3, 4), B = rv(-3, 4), C = rv(-3, 4); if (!X.vNull(X.cross(X.vSub(B, A), X.vSub(C, A)))) return [A, B, C]; } };
  const pt = (nm, v) => `${nm}(${fn(v).map(x => tx(x)).join('\\,|\\,')})`;
  const parallel = (a, b) => X.vNull(X.cross(a, b));
  const gT = (p, u, name = 'g', par = '\\lambda') => X.geradeTex(X.Gerade(p, u), name, par);
  const richtigG = (p, u) => ({ p: fn(p), u: fn(u) });
  const eT = E => X.ebeneKoordTex(E);
  const ebeneAufg = o => ({ typ: 'ebene', frage: o.frage, richtig: { n: fn(o.E.n), d: X.qVal(o.E.d) }, loesungTeX: o.lsg || eT(o.E), hinweis: o.hint, erklaerung: o.erk, modell: o.modell,
    ...(o.spann ? { spann: o.spann.map(fn), spannNamen: o.spannNamen } : {}), ...(o.punkte ? { punkte: o.punkte.map(([name, p]) => ({ name, p: fn(p) })) } : {}),
    diagnosen: (o.diag || []).filter(([v]) => !parallel(v, o.E.n)).map(([v, text]) => ({ normale: fn(v), text })) });
  const geradeAufg = o => ({ typ: 'gerade', frage: o.frage, richtig: richtigG(o.p, o.u), loesungTeX: o.lsg, hinweis: o.hint, erklaerung: o.erk, modell: o.modell,
    diagnosen: (o.diag || []).filter(d => !parallel(d.richtung || o.u, o.u) || d.stuetz).map(d => d.stuetz ? { stuetz: fn(d.stuetz), text: d.text } : { richtung: fn(d.richtung), text: d.text }) });

  const G = [
    { id: 'gerade_zwei_punkte', erzeuge() {
      const A = rv(-4, 5), B = rv(-4, 5), u = X.vSub(B, A); if (X.vNull(u)) return null;
      return geradeAufg({ frage: `Stelle eine Gleichung der Geraden $g$ durch die Punkte $${pt('A', A)}$ und $${pt('B', B)}$ auf.`, p: A, u,
        hint: 'Als Stützvektor dient der Ortsvektor eines Punktes. Der Richtungsvektor ist der Verbindungsvektor: Spitze minus Fuß.',
        lsg: `\\vec{x}=${tv(A)}+\\lambda\\cdot${tv(u)}`, erk: `Stützvektor: $\\overrightarrow{OA}=${tv(A)}$. Richtungsvektor: $\\overrightarrow{AB}=\\overrightarrow{OB}-\\overrightarrow{OA}=${tv(B)}-${tv(A)}=${tv(u)}$. Also $${gT(A, u)}$. Ebenso richtig sind zum Beispiel $B$ als Stützpunkt oder ein Vielfaches von $\\overrightarrow{AB}$ als Richtungsvektor.`,
        diag: [{ richtung: X.vAdd(A, B), text: 'Du hast die Ortsvektoren addiert. Der Richtungsvektor ist die Differenz (Spitze minus Fuß), nicht die Summe.' },
          { richtung: B, text: 'Der Ortsvektor von B zeigt vom Ursprung zu B. Als Richtungsvektor der Geraden brauchst du den Pfeil von A nach B, also B minus A.' }],
        modell: { art: 'gerade_pp', A: fn(A), B: fn(B) } });
    } },
    { id: 'gerade_parallel', erzeuge() {
      const P = rv(-4, 5), hp = rv(-4, 4), hu = rv(-3, 3);
      return geradeAufg({ frage: `Die Gerade $g$ verläuft durch $${pt('P', P)}$ und ist parallel zur Geraden $${gT(hp, hu, 'h', '\\mu')}$. Gib eine Gleichung von $g$ an.`, p: P, u: hu,
        hint: 'Parallele Geraden haben dieselbe Richtung, aber nicht denselben Stützpunkt.',
        lsg: `\\vec{x}=${tv(P)}+\\lambda\\cdot${tv(hu)}`, erk: `Parallel heißt: gleicher Richtungsvektor $${tv(hu)}$. Die Gerade soll durch $P$ gehen, also ist $\\overrightarrow{OP}=${tv(P)}$ der Stützvektor: $${gT(P, hu)}$.`,
        diag: [{ stuetz: hp, text: 'Du hast den Stützvektor von h übernommen. Die Gerade g soll aber durch P gehen, nur die Richtung stammt von h.' }, { richtung: hp, text: 'Du hast den Stützvektor von h als Richtung genommen. Die Richtung von h steht hinter dem Parameter.' }],
        modell: { art: 'gerade_par', P: fn(P), hp: fn(hp), hu: fn(hu) } });
    } },
    { id: 'richtungsvektor', erzeuge() {
      const A = rv(-4, 5), B = rv(-4, 5), u = X.vSub(B, A); if (X.vNull(u)) return null;
      const diag = [[X.vAdd(A, B), 'Du hast die Ortsvektoren addiert. Der Richtungsvektor ist die Differenz (Spitze minus Fuß).'], [B, 'Das ist der Ortsvektor von B, nicht der Verbindungsvektor.'], [A, 'Das ist der Ortsvektor von A, nicht der Verbindungsvektor.']].filter(([v]) => !parallel(v, u));
      return { typ: 'vektor', parallel: true, frage: `Eine Gerade verläuft durch $${pt('A', A)}$ und $${pt('B', B)}$. Gib einen Richtungsvektor der Geraden an.`, richtig: fn(u), toleranz: 0.005, loesungTeX: tv(u),
        hinweis: 'Spitze minus Fuß: Welcher Pfeil führt von A nach B?', erklaerung: `$\\overrightarrow{AB}=\\overrightarrow{OB}-\\overrightarrow{OA}=${tv(B)}-${tv(A)}=${tv(u)}$. Auch jedes Vielfache davon ist ein Richtungsvektor, zum Beispiel $\\overrightarrow{BA}=${tv(X.vNeg(u))}$.`,
        diagnosen: diag.map(([v, text]) => ({ vektor: fn(v), text })), modell: { art: 'richtung', A: fn(A), B: fn(B) } };
    } },
    { id: 'punkt_lambda', erzeuge() {
      const p = rv(-4, 4), u = rv(-3, 3), k = rnd.pick([-3, -2, -1, 2, 3]), e = X.vAdd(p, X.vMul(k, u));
      const diag = [[X.vSub(p, X.vMul(k, u)), 'Das Vorzeichen von $\\lambda$ wurde nicht beachtet: Du hast $\\lambda$ mit dem falschen Vorzeichen eingesetzt.'], [X.vMul(k, u), 'Der Stützvektor fehlt. Der Punkt hat den Ortsvektor $\\overrightarrow{OP}+\\lambda\\,\\vec{u}$.'], [X.vAdd(p, u), 'Du hast $\\lambda=1$ statt des angegebenen Wertes eingesetzt.']];
      return { typ: 'vektor', frage: `Gegeben ist $${gT(p, u)}$. Welcher Punkt von $g$ gehört zu $\\lambda=${k}$? Gib seinen Ortsvektor an.`, richtig: fn(e), toleranz: 0.005, loesungTeX: tv(e),
        hinweis: 'Setze den Wert für λ in die Geradengleichung ein und rechne koordinatenweise.', erklaerung: `$\\vec{x}=${tv(p)}+${kl(Q(k))}\\cdot${tv(u)}=${tv(e)}$`,
        diagnosen: diag.filter(([v]) => !fn(v).every((x, i) => Math.abs(x - fn(e)[i]) <= 0.011 * Math.max(1, Math.abs(x)))).map(([v, text]) => ({ vektor: fn(v), text })), modell: { art: 'lambda', p: fn(p), u: fn(u), k } };
    } },
    { id: 'punktprobe', erzeuge() {
      const p = rv(-4, 4), u = rv(-3, 3), k = rnd.pick([-3, -2, -1, 1, 2, 3]), liegt = rnd.zufall() < 0.5, i0 = u.findIndex(x => !X.qNull(x));
      let P = X.vAdd(p, X.vMul(k, u)); const Q0 = P;
      if (!liegt) { const j = rnd.pick([0, 1, 2].filter(x => x !== i0)), b = rnd.pick([-2, -1, 1, 2]); P = P.map((c, idx) => idx === j ? X.qAdd(c, Q(b)) : c); }
      const Pm = X.vAdd(p, X.vMul(-k, u)), opt = [`Ja, für $\\lambda=${k}$`, `Ja, für $\\lambda=${-k}$`, 'Nein, $X$ liegt nicht auf $g$'];
      const zeile = `Aus der Zeile $x_${i0 + 1}$ folgt $\\lambda=${k}$. Setzt man diesen Wert in $\\vec{x}=${tv(p)}+${kl(Q(k))}\\cdot${tv(u)}$ ein, erhält man $${tv(Q0)}$`;
      const erk = liegt ? `${zeile}. Das ist genau $X$: Alle drei Zeilen liefern denselben Wert $\\lambda=${k}$.` : `${zeile}. Das ist nicht $${pt('X', P)}$. Die Zeilen liefern keinen gemeinsamen Wert für $\\lambda$, also liegt $X$ nicht auf $g$.`;
      return { typ: 'auswahl', frage: `Gegeben ist $${gT(p, u)}$. Liegt der Punkt $${pt('X', P)}$ auf der Geraden $g$?`, optionen: opt, richtig: liegt ? 0 : 2,
        optionHinweise: liegt ? ['', `Mit $\\lambda=${-k}$ erhält man $${tv(Pm)}$, das ist nicht $X$. Löse die Zeile nach $\\lambda$ auf: Aus $x_${i0 + 1}$ folgt $\\lambda=${k}$.`, `Setze $\\lambda=${k}$ in alle drei Zeilen ein: Es ergibt sich genau $X$.`]
          : [`Die Zeile $x_${i0 + 1}$ liefert zwar $\\lambda=${k}$, aber du musst alle Zeilen prüfen. Mit $\\lambda=${k}$ erhält man $${tv(Q0)}$, nicht $X$.`, `Mit $\\lambda=${-k}$ erhält man $${tv(Pm)}$. Das ist nicht $X$.`, ''],
        hinweis: 'Setze X gleich dem Ortsvektor der Geraden und löse eine Zeile nach λ auf. Gilt der Wert in allen Zeilen?', erklaerung: erk, modell: { art: 'punktprobe', p: fn(p), u: fn(u), P: fn(P), liegt } };
    } },
    { id: 'spurpunkt', erzeuge() {
      const i = ri(0, 2), ui = rnd.pick([-3, -2, -1, 1, 2, 3]), l0 = rnd.pick([-3, -2, -1, 1, 2, 3]), u = rv(-3, 3).map((c, j) => j === i ? Q(ui) : c), p = rv(-4, 4).map((c, j) => j === i ? Q(-l0 * ui) : c);
      const S = X.vAdd(p, X.vMul(l0, u)), e = ['x_2x_3', 'x_1x_3', 'x_1x_2'][i], idx = ['23', '13', '12'][i], diag = [[p.map((c, j) => j === i ? Q(0) : c), `Du hast nur die Koordinate $x_${i + 1}$ auf 0 gesetzt. Berechne zuerst $\\lambda$ aus $x_${i + 1}=0$ und setze es in alle Zeilen ein.`]];
      return { typ: 'vektor', frage: `Die Gerade $${gT(p, u)}$ durchstößt die Koordinatenebene $${e}$ im Spurpunkt $S_{${idx}}$. Berechne seine Koordinaten.`, richtig: fn(S), toleranz: 0.005, loesungTeX: tv(S),
        hinweis: `In der ${['x₂x₃', 'x₁x₃', 'x₁x₂'][i]}-Ebene ist x${'₁₂₃'[i]} = 0.`, erklaerung: `In der $${e}$-Ebene gilt $x_${i + 1}=0$. Die Zeile $x_${i + 1}$ lautet $${tx(X.qVal(p[i]))}+\\lambda\\cdot${kl(u[i])}=0$, also $\\lambda=${l0}$. Einsetzen: $\\vec{s}=${tv(p)}+${kl(Q(l0))}\\cdot${tv(u)}=${tv(S)}$.`,
        diagnosen: diag.filter(([v]) => !fn(v).every((x, j) => Math.abs(x - fn(S)[j]) <= 0.011)).map(([v, text]) => ({ vektor: fn(v), text })), modell: { art: 'spur', p: fn(p), u: fn(u), i } };
    } },
    { id: 'normalenvektor_drei_punkte', erzeuge() {
      const [A, B, C] = punkte3(), AB = X.vSub(B, A), AC = X.vSub(C, A), n = X.kuerze(X.cross(AB, AC));
      return { typ: 'vektor', senkrecht: [fn(AB), fn(AC)], frage: `Die Punkte $${pt('A', A)}$, $${pt('B', B)}$ und $${pt('C', C)}$ legen eine Ebene $E$ fest. Gib einen Normalenvektor von $E$ an.`, richtig: fn(n), loesungTeX: tv(n),
        hinweis: 'Ein Normalenvektor steht senkrecht auf zwei Spannvektoren der Ebene. Das Kreuzprodukt liefert ihn.', erklaerung: `$\\overrightarrow{AB}=${tv(AB)}$, $\\overrightarrow{AC}=${tv(AC)}$. $\\vec{n}=\\overrightarrow{AB}\\times\\overrightarrow{AC}=${tv(X.cross(AB, AC))}$${X.vGleich(n, X.cross(AB, AC)) ? '' : ', gekürzt zum Beispiel ' + tv(n)}. Jedes Vielfache davon ist ebenfalls ein Normalenvektor.`,
        modell: { art: 'senkrecht', senkrecht: [fn(AB), fn(AC)], beispiel: fn(n) } };
    } },
    { id: 'ebene_drei_punkte', erzeuge() {
      const [A, B, C] = punkte3(), AB = X.vSub(B, A), AC = X.vSub(C, A), nr = X.cross(AB, AC), n = X.kuerze(nr), E = { n, d: X.dot(n, A) };
      return ebeneAufg({ frage: `Bestimme eine Gleichung der Ebene $E$ durch $${pt('A', A)}$, $${pt('B', B)}$ und $${pt('C', C)}$ in Koordinatenform.`, E, spann: [AB, AC], spannNamen: ['$\\overrightarrow{AB}$', '$\\overrightarrow{AC}$'], punkte: [['A', A], ['B', B], ['C', C]],
        hint: 'Normalenvektor mit dem Kreuzprodukt bestimmen, dann d durch Einsetzen eines Punktes berechnen.',
        erk: `$\\overrightarrow{AB}=${tv(AB)}$, $\\overrightarrow{AC}=${tv(AC)}$, $\\vec{n}=\\overrightarrow{AB}\\times\\overrightarrow{AC}=${tv(nr)}$${X.vGleich(n, nr) ? '' : ', gekürzt ' + tv(n)}. Mit $A$ folgt $d=\\vec{n}\\circ\\overrightarrow{OA}=${X.qTex(E.d)}$. Also $E:\\ ${eT(E)}$. Jede Gleichung mit einem Vielfachen von $(\\vec{n},d)$ ist ebenfalls richtig.`,
        diag: [[X.cross(A, B), 'Du hast die Ortsvektoren von A und B multipliziert. Der Normalenvektor entsteht aus zwei Spannvektoren der Ebene, zum Beispiel $\\overrightarrow{AB}$ und $\\overrightarrow{AC}$.']],
        modell: { art: 'ebene_3p', A: fn(A), B: fn(B), C: fn(C) } });
    } },
    { id: 'ebene_punkt_normal', erzeuge() {
      const P = rv(-4, 5), n = rv(-4, 4), E = { n, d: X.dot(n, P) };
      return ebeneAufg({ frage: `Die Ebene $E$ geht durch $${pt('P', P)}$ und hat den Normalenvektor $\\vec{n}=${tv(n)}$. Gib eine Gleichung von $E$ in Koordinatenform an.`, E, punkte: [['P', P]],
        hint: 'Koordinatenform: n₁x₁ + n₂x₂ + n₃x₃ = d. Setze die Koordinaten von P ein, um d zu berechnen.',
        erk: `Die Koordinaten von $\\vec{n}$ sind die Faktoren vor $x_1,x_2,x_3$: $${eT({ n, d: Q(0) }).replace(/=0$/, '')}=d$. Mit $P$: $d=\\vec{n}\\circ\\overrightarrow{OP}=${X.qTex(E.d)}$. Also $E:\\ ${eT(E)}$.`,
        modell: { art: 'ebene_pn', P: fn(P), n: fn(n) } });
    } },
    { id: 'ebene_lot', erzeuge() {
      const P = rv(-4, 5), p = rv(-4, 4), u = rv(-3, 3), E = { n: u, d: X.dot(u, P) };
      return ebeneAufg({ frage: `Gegeben sind $${gT(p, u)}$ und der Punkt $${pt('P', P)}$. Bestimme eine Koordinatengleichung der Ebene $E$ durch $P$, die senkrecht zu $g$ steht.`, E, punkte: [['P', P]],
        hint: 'Steht E senkrecht zu g, dann ist der Richtungsvektor von g ein Normalenvektor von E.',
        erk: `Der Richtungsvektor $\\vec{u}=${tv(u)}$ ist Normalenvektor von $E$. Mit $P$ folgt $d=\\vec{u}\\circ\\overrightarrow{OP}=${X.qTex(E.d)}$. Also $E:\\ ${eT(E)}$.`,
        diag: [[p, 'Der Normalenvektor ist der Richtungsvektor von g, nicht ihr Stützvektor.']],
        modell: { art: 'ebene_pn', P: fn(P), n: fn(u) } });
    } },
    { id: 'ebene_parameter', erzeuge() {
      const n = rv(-4, 4), j = rnd.pick([0, 1, 2].filter(k => !X.qNull(n[k]))), Qp = rv(-4, 4), E = { n, d: X.dot(n, Qp) }, a = Qp[j], val = X.qVal(a), kein = Qp.map((c, k) => k === j ? 'a' : tx(X.qVal(c))).join('\\,|\\,');
      let rest = E.d; n.forEach((c, k) => { if (k !== j) rest = X.qSub(rest, X.qMul(c, Qp[k])); });
      const w = bereinige(val, 0.005, [{ wert: X.qVal(rest), text: `Du hast vergessen, durch den Koeffizienten ${tx(X.qVal(n[j]))} von $x_${j + 1}$ zu teilen.` }, { wert: -val, text: 'Beim Umstellen ist ein Vorzeichen verkehrt.' }]);
      return { typ: 'zahl', frage: `Für welchen Wert von $a$ liegt der Punkt $X(${kein})$ in der Ebene $E:\\ ${eT(E)}$?`, richtig: val, toleranz: 0.001, hinweis: 'Setze die Koordinaten von X in die linke Seite der Gleichung ein und löse nach a auf.',
        erklaerung: `Einsetzen in die linke Seite: $${n.map((c, k) => k === j ? (X.qVal(c) === 1 ? 'a' : X.qVal(c) === -1 ? '-a' : kl(c) + 'a') : kl(c) + '\\cdot ' + kl(Qp[k])).join('+')}=${X.qTex(E.d)}$. Aufgelöst nach $a$: $a=${tx(val)}$.`, diagnosen: w, modell: { art: 'ebene_a', n: fn(n), d: X.qVal(E.d), Q: fn(Qp), j } };
    } }
  ];
  LernLab.generatoren = G;
})();
