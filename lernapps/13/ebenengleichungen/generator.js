// Aufgabengenerator für „Ebenengleichungen umwandeln und besondere Lage“ (Klasse 13): Parameterform, Normalenform, Koordinatenform, Spurpunkte, besondere Lagen.
// Gerechnet wird exakt mit js/vektor.js. Jede Aufgabe trägt ein „modell“ mit Gleitkommazahlen; scripts/check.mjs prüft die Lösung damit mit anderen Formeln nach.
(() => {
  const { rnd, tx, bereinige } = LernLab.gen, X = LernLab.vektor, Q = X.q, V = X.V;
  const ri = (a, b) => rnd.int(a, b), fn = v => v.map(x => x[0] / x[1]), tv = X.vTex, kl = x => x[0] < 0 ? `(${X.qTex(x)})` : X.qTex(x), qt = X.qTex;
  const rv = (lo = -3, hi = 3) => { for (;;) { const v = V(ri(lo, hi), ri(lo, hi), ri(lo, hi)); if (!X.vNull(v)) return v; } };
  const par = (a, b) => X.vNull(X.cross(a, b)), nf = (lo, hi, ...nicht) => { for (;;) { const k = ri(lo, hi); if (!nicht.includes(k)) return k; } };
  const pt = (nm, v) => `${nm}(${fn(v).map(x => tx(x)).join('\\,|\\,')})`, eT = E => X.ebeneKoordTex(E), E_ = k => V(k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0);
  const klein = v => v.every(c => Math.abs(c[0] / c[1]) <= 14), SUB = ['₁', '₂', '₃'], KE = ['x_2x_3', 'x_1x_3', 'x_1x_2'];
  // Zwei unabhängige Vektoren senkrecht zu n (ganzzahlig)
  const spann = n => { for (let i = 0; i < 100; i++) { const u = X.kuerze(X.cross(n, rv(-2, 2))), v = X.kuerze(X.cross(n, rv(-2, 2))); if (!X.vNull(u) && !X.vNull(v) && !par(u, v) && klein(u) && klein(v)) return [u, v]; } return null; };
  const ebeneAufg = o => ({ typ: 'ebene', frage: o.frage, richtig: { n: fn(o.E.n), d: X.qVal(o.E.d) }, loesungTeX: eT(o.E), hinweis: o.hint, erklaerung: o.erk, modell: o.modell,
    ...(o.spann ? { spann: o.spann.map(fn), spannNamen: o.spannNamen } : {}), ...(o.punkte ? { punkte: o.punkte.map(([name, p]) => ({ name, p: fn(p) })) } : {}), diagnosen: (o.diag || []).filter(([v]) => !par(v, o.E.n)).map(([v, text]) => ({ normale: fn(v), text })) });

  // ---------- besondere Lage: Aussagen mit Wahrheitswert und Begründung ----------
  function aussagen(E) {
    const n = E.n.map(X.qNull), ursp = X.qNull(E.d), L = [];
    for (let k = 0; k < 3; k++) {
      L.push({ id: 'par_achse' + k, text: `Die Ebene verläuft parallel zur $x_${k + 1}$-Achse.`, wahr: n[k], grund: n[k] ? `Es gilt $n_${k + 1}=0$. Dann ist $\\vec{n}\\circ\\vec{e}_${k + 1}=0$, die Achsenrichtung liegt in der Ebene.` : `Es gilt $n_${k + 1}\\ne0$, also $\\vec{n}\\circ\\vec{e}_${k + 1}\\ne0$: Die Achse durchstößt die Ebene.` });
      L.push({ id: 'enth_achse' + k, text: `Die Ebene enthält die $x_${k + 1}$-Achse.`, wahr: n[k] && ursp, grund: n[k] && ursp ? `$n_${k + 1}=0$ und $d=0$: Die Achse verläuft parallel zur Ebene und der Ursprung liegt in ihr.` : !n[k] ? `Es gilt $n_${k + 1}\\ne0$: Die Achse durchstößt die Ebene und liegt nicht in ihr.` : 'Es gilt $d\\ne0$: Der Ursprung liegt nicht in der Ebene, also kann sie keine Koordinatenachse enthalten.' });
      const i = (k + 1) % 3, j = (k + 2) % 3, zwei = n[i] && n[j];
      L.push({ id: 'par_ebene' + k, text: `Die Ebene ist echt parallel zur $${KE[k]}$-Ebene.`, wahr: zwei && !ursp, grund: zwei && !ursp ? `Nur $n_${k + 1}\\ne0$ und $d\\ne0$: Die Ebene hat die Form $x_${k + 1}=c$ mit $c\\ne0$.` : !zwei ? `Der Normalenvektor ist kein Vielfaches von $\\vec{e}_${k + 1}$, die Ebene ist gegenüber der $${KE[k]}$-Ebene geneigt.` : 'Mit $d=0$ ist es die $' + KE[k] + '$-Ebene selbst, nicht eine echt parallele.' });
      L.push({ id: 'ist_ebene' + k, text: `Die Ebene ist die $${KE[k]}$-Ebene.`, wahr: zwei && ursp, grund: zwei && ursp ? `$x_${k + 1}=0$ beschreibt genau die $${KE[k]}$-Ebene.` : !zwei ? `Der Normalenvektor ist kein Vielfaches von $\\vec{e}_${k + 1}$.` : `Es gilt $d\\ne0$: Die Ebene ist nur parallel zur $${KE[k]}$-Ebene, nicht diese selbst.` });
    }
    L.push({ id: 'ursprung', text: 'Die Ebene enthält den Ursprung.', wahr: ursp, grund: ursp ? 'Mit $d=0$ erfüllt der Ursprung die Gleichung.' : 'Der Ursprung eingesetzt ergibt $0$, rechts steht aber $d\\ne0$.' });
    const alle = n.every(x => !x) && !ursp;
    L.push({ id: 'alle_achsen', text: 'Die Ebene schneidet jede der drei Koordinatenachsen, aber nicht im Ursprung.', wahr: alle, grund: alle ? 'Alle $n_i\\ne0$ und $d\\ne0$: Auf jeder Achse gibt es einen Schnittpunkt $\\frac{d}{n_i}\\ne0$.' : n.some(x => x) ? 'Mindestens ein $n_i=0$: Die Ebene ist parallel zu einer Achse und schneidet sie nicht.' : 'Mit $d=0$ gehen alle Schnittpunkte durch den Ursprung.' });
    return L;
  }
  const lageMuster = { par_achse: /parallel zur \$x_(\d)\$-Achse/, enth_achse: /enthält die \$x_(\d)\$-Achse/, par_ebene: /echt parallel/, ist_ebene: /ist die/, ursprung: /Ursprung/, alle_achsen: /jede der drei/ };

  const G = [
    { id: 'parameter_zu_koordinaten', erzeuge() {
      const p = rv(-4, 4), u = rv(-3, 3), v = rv(-3, 3); if (par(u, v)) return null;
      const n0 = X.cross(u, v), n = X.kuerze(n0), E = { n, d: X.dot(n, p) }; if (!klein(n)) return null;
      return ebeneAufg({ frage: `Bestimme eine Koordinatengleichung der Ebene $E:\\ \\vec{x}=${tv(p)}+\\lambda\\cdot${tv(u)}+\\mu\\cdot${tv(v)}$.`, E, spann: [u, v], spannNamen: ['$\\vec{u}$', '$\\vec{v}$'], punkte: [['P', p], ['P + u', X.vAdd(p, u)], ['P + v', X.vAdd(p, v)]],
        hint: 'Normalenvektor = Kreuzprodukt der Spannvektoren. Dann d mit dem Aufpunkt berechnen.',
        erk: `$\\vec{n}=\\vec{u}\\times\\vec{v}=${tv(n0)}$${X.vGleich(n, n0) ? '' : ', gekürzt ' + tv(n)}. Mit dem Aufpunkt: $d=\\vec{n}\\circ\\overrightarrow{OP}=${qt(E.d)}$. Also $E:\\ ${eT(E)}$.`,
        diag: [[X.vAdd(u, v), 'Du hast die Spannvektoren addiert. Der Normalenvektor ist das Kreuzprodukt $\\vec{u}\\times\\vec{v}$.']], modell: { art: 'ebene_3p', A: fn(p), B: fn(X.vAdd(p, u)), C: fn(X.vAdd(p, v)) } });
    } },
    { id: 'normalenform_zu_koordinaten', erzeuge() {
      const P = rv(-4, 4), n = rv(-3, 3), E = { n, d: X.dot(n, P) };
      return ebeneAufg({ frage: `Gib die Ebene $E:\\ ${tv(n)}\\circ\\left[\\vec{x}-${tv(P)}\\right]=0$ in Koordinatenform an.`, E, punkte: [['P', P]], hint: 'Multipliziere aus: n∘x − n∘p = 0, also n∘x = n∘p.',
        erk: `Ausmultiplizieren: $${tv(n)}\\circ\\vec{x}=${tv(n)}\\circ${tv(P)}=${qt(E.d)}$. Also $E:\\ ${eT(E)}$.`, modell: { art: 'ebene_pn', P: fn(P), n: fn(n) } });
    } },
    { id: 'punkt_in_ebene', erzeuge() {
      const A = rv(-4, 4), n = rv(-3, 3), E = { n, d: X.dot(n, A) };
      return { typ: 'vektor', ebene: { n: fn(n), d: X.qVal(E.d) }, frage: `Gib den Ortsvektor eines Punktes an, der in der Ebene $E:\\ ${eT(E)}$ liegt.`, richtig: fn(A), loesungTeX: tv(A), hinweis: 'Wähle zwei Koordinaten und berechne die dritte. Oder probiere kleine Zahlen und mache die Punktprobe.',
        erklaerung: `Zum Beispiel $${pt('A', A)}$: $${[0, 1, 2].filter(i => !X.qNull(n[i])).map(i => kl(n[i]) + '\\cdot' + kl(A[i])).join('+')}=${qt(E.d)}$. Es gibt unendlich viele richtige Punkte.`, modell: { art: 'punkt_in_e', n: fn(n), d: X.qVal(E.d) } };
    } },
    { id: 'spannvektor', erzeuge() {
      const n = rv(-3, 3), sp = spann(n); if (!sp) return null; const [u] = sp, E = { n, d: Q(ri(-6, 6)) };
      return { typ: 'vektor', senkrecht: [fn(n)], frage: `Gib einen Vektor an, der in der Ebene $E:\\ ${eT(E)}$ verläuft (ein möglicher Spannvektor).`, richtig: fn(u), loesungTeX: tv(u), hinweis: 'Ein Vektor liegt in der Ebene, wenn er senkrecht auf dem Normalenvektor steht.',
        erklaerung: `Der Normalenvektor ist $\\vec{n}=${tv(n)}$. Gesucht ist ein Vektor mit $\\vec{n}\\circ\\vec{u}=0$, zum Beispiel $\\vec{u}=${tv(u)}$: $${[0, 1, 2].map(i => kl(n[i]) + '\\cdot' + kl(u[i])).join('+')}=0$. Jeder Vektor ungleich $\\vec{0}$ mit $\\vec{n}\\circ\\vec{u}=0$ ist richtig.`, modell: { art: 'senkrecht', senkrecht: [fn(n)], beispiel: fn(u) } };
    } },
    { id: 'normalenvektor_ablesen', erzeuge() {
      const n = rv(-4, 4), E = { n, d: Q(ri(-9, 9)) };
      return { typ: 'vektor', parallel: true, frage: `Gib einen Normalenvektor der Ebene $E:\\ ${eT(E)}$ an.`, richtig: fn(n), toleranz: 0.005, loesungTeX: tv(n), hinweis: 'Die Faktoren vor x₁, x₂, x₃ sind die Koordinaten. Fehlt eine Variable, ist ihr Faktor 0.',
        erklaerung: `Aus $n_1x_1+n_2x_2+n_3x_3=d$ liest man $\\vec{n}=${tv(n)}$ ab. Jedes Vielfache ist ebenfalls ein Normalenvektor.`, diagnosen: [], modell: { art: 'normale', n: fn(n) } };
    } },
    { id: 'spurpunkt_achse', erzeuge() {
      const k = ri(0, 2), c = nf(-4, 4, 0), a = nf(-6, 6, 0), n = rv(-4, 4).map((x, i) => i === k ? Q(c) : x), E = { n, d: Q(c * a) }, S = [0, 1, 2].map(i => i === k ? Q(a) : Q(0));
      return { typ: 'vektor', frage: `Die Ebene $E:\\ ${eT(E)}$ schneidet die $x_${k + 1}$-Achse im Spurpunkt $S_${k + 1}$. Gib seinen Ortsvektor an.`, richtig: fn(S), toleranz: 0.005, loesungTeX: tv(S), hinweis: `Auf der x${SUB[k]}-Achse sind die beiden anderen Koordinaten 0.`,
        erklaerung: `Auf der $x_${k + 1}$-Achse gilt $x_${[0, 1, 2].filter(i => i !== k)[0] + 1}=x_${[0, 1, 2].filter(i => i !== k)[1] + 1}=0$. Die Gleichung wird zu $${kl(Q(c))}\\cdot x_${k + 1}=${qt(E.d)}$, also $x_${k + 1}=${a}$. Der Spurpunkt ist $${pt('S_' + (k + 1), S)}$.`,
        diagnosen: [{ vektor: fn(S).map((x, i) => i === k ? c * a : 0), text: 'Du hast die rechte Seite $d$ als Koordinate übernommen. Teile noch durch den Koeffizienten von $x_' + (k + 1) + '$.' }].filter(x => Math.abs(x.vektor[k] - a) > 0.011), modell: { art: 'spur_ebene', n: fn(n), d: c * a, k } };
    } },
    { id: 'besondere_lage', erzeuge() {
      const z = rnd.pick([0, 1, 1, 2, 2]), ursp = rnd.zufall() < 0.5, nullen = rnd.mische([0, 1, 2]).slice(0, z), n = [0, 1, 2].map(i => nullen.includes(i) ? Q(0) : Q(nf(-4, 4, 0))), E = { n, d: ursp ? Q(0) : Q(nf(-8, 8, 0)) };
      const L = aussagen(E), wahr = L.filter(a => a.wahr), falsch = L.filter(a => !a.wahr); if (!wahr.length || falsch.length < 3) return null;
      const r = rnd.pick(wahr), fs = rnd.mische(falsch).slice(0, 3), alle = rnd.mische([r, ...fs]);
      return { typ: 'auswahl', frage: `Gegeben ist die Ebene $E:\\ ${eT(E)}$. Welche Aussage stimmt?`, optionen: alle.map(a => a.text), richtig: alle.indexOf(r), optionHinweise: alle.map(a => a === r ? '' : a.grund), hinweis: 'Prüfe, welche Koeffizienten 0 sind und ob d = 0 gilt.', erklaerung: r.grund,
        modell: { art: 'lage_ebene', n: fn(n), d: X.qVal(E.d), ids: alle.map(a => a.id), richtigId: r.id } };
    } },
    { id: 'parallel_koordinatenebene', erzeuge() {
      const k = ri(0, 2), P = rv(-5, 5), E = { n: E_(k), d: P[k] };
      return ebeneAufg({ frage: `Die Ebene $E$ geht durch $${pt('P', P)}$ und verläuft parallel zur $${KE[k]}$-Ebene. Gib eine Koordinatengleichung an.`, E, punkte: [['P', P]], hint: 'Parallel zur Koordinatenebene: Der Normalenvektor zeigt in Richtung der fehlenden Achse.',
        erk: `Der Normalenvektor ist $\\vec{e}_${k + 1}$, die Gleichung hat also die Form $x_${k + 1}=d$. Mit $P$ folgt $d=${qt(P[k])}$. Also $E:\\ ${eT(E)}$.`, modell: { art: 'ebene_pn', P: fn(P), n: fn(E_(k)) } });
    } },
    { id: 'ebene_mit_achse', erzeuge() {
      const k = ri(0, 2), P = rv(-4, 4), n0 = X.cross(E_(k), P); if (X.vNull(n0)) return null; const n = X.kuerze(n0), E = { n, d: Q(0) };
      return ebeneAufg({ frage: `Die Ebene $E$ enthält die $x_${k + 1}$-Achse und den Punkt $${pt('P', P)}$. Gib eine Koordinatengleichung von $E$ an.`, E, spann: [E_(k), P], spannNamen: [`$\\vec{e}_${k + 1}$`, '$\\overrightarrow{OP}$'], punkte: [['P', P]], hint: 'Die Ebene geht durch den Ursprung. Spannvektoren: Achsenrichtung und Ortsvektor von P.',
        erk: `Spannvektoren sind $\\vec{e}_${k + 1}=${tv(E_(k))}$ und $\\overrightarrow{OP}=${tv(P)}$ (der Ursprung liegt in $E$). $\\vec{n}=\\vec{e}_${k + 1}\\times\\overrightarrow{OP}=${tv(n0)}$${X.vGleich(n, n0) ? '' : ', gekürzt ' + tv(n)}. Mit dem Ursprung: $d=0$. Also $E:\\ ${eT(E)}$.`, modell: { art: 'ebene_achse', k, P: fn(P) } });
    } },
    { id: 'parameterform_erkennen', erzeuge() {
      const A = rv(-3, 3), n = rv(-3, 3), E = { n, d: X.dot(n, A) }, sp = spann(n); if (!sp) return null; const [u, v] = sp, e = rnd.pick([0, 1, 2]);
      const fehler = rnd.mische(['punkt', 'richtung', 'parallel']), mk = (p, a, b) => ({ p, u: a, v: b });
      let falsch = [];
      { const p2 = X.vAdd(A, E_(e)); if (X.qNull(X.qSub(X.dot(n, p2), E.d))) return null; falsch.push(['punkt', mk(p2, u, v), `Der Aufpunkt $${pt('P', p2)}$ erfüllt die Gleichung nicht: $${qt(X.dot(n, p2))}\\ne${qt(E.d)}$.`]); }
      { const u2 = X.vAdd(u, E_(e)); if (X.qNull(X.dot(n, u2)) || par(u2, v)) return null; falsch.push(['richtung', mk(A, u2, v), `Der erste Spannvektor steht nicht senkrecht auf $\\vec{n}$: $\\vec{n}\\circ\\vec{u}=${qt(X.dot(n, u2))}\\ne0$. Er führt aus der Ebene heraus.`]); }
      { const k = nf(-3, 3, 0, 1); falsch.push(['parallel', mk(A, u, X.vMul(k, u)), 'Die beiden Spannvektoren sind Vielfache voneinander. Sie spannen nur eine Gerade auf, keine Ebene.']); }
      if (!klein(u) || !klein(v)) return null;
      const opts = rnd.mische([['richtig', mk(A, u, v), ''], ...falsch]), tex = o => `E:\\ \\vec{x}=${tv(o.p)}+\\lambda\\cdot${tv(o.u)}+\\mu\\cdot${tv(o.v)}`;
      return { typ: 'auswahl', frage: `Welche Gleichung ist eine Parameterform der Ebene $E:\\ ${eT(E)}$?`, optionen: opts.map(o => '$' + tex(o[1]) + '$'), richtig: opts.findIndex(o => o[0] === 'richtig'), optionHinweise: opts.map(o => o[2]), hinweis: 'Der Aufpunkt muss die Gleichung erfüllen, die Spannvektoren müssen senkrecht auf n stehen und dürfen keine Vielfachen sein.',
        erklaerung: `Der Aufpunkt $${pt('P', A)}$ erfüllt die Gleichung, und beide Spannvektoren stehen senkrecht auf $\\vec{n}=${tv(n)}$ und sind keine Vielfachen voneinander.`, modell: { art: 'param_auswahl', n: fn(n), d: X.qVal(E.d), opts: opts.map(o => ({ art: o[0], p: fn(o[1].p), u: fn(o[1].u), v: fn(o[1].v) })) } };
    } }
  ];
  LernLab.generatoren = G;
})();
