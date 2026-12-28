// Aufgabengenerator für „Abstände berechnen“ (Klasse 13): Punkt–Ebene, Punkt–Gerade, parallele Ebenen, Gerade–Ebene, parallele und windschiefe Geraden, Lot- und Spiegelpunkte.
// Gerechnet wird exakt mit js/vektor.js. Jede Aufgabe trägt ein „modell“ mit Gleitkommazahlen; scripts/check.mjs rechnet den Abstand durch Minimierung nach (ohne Abstandsformel).
(() => {
  const { rnd, tx, bereinige } = LernLab.gen, X = LernLab.vektor, Q = X.q, V = X.V;
  const ri = (a, b) => rnd.int(a, b), fn = v => v.map(x => x[0] / x[1]), tv = X.vTex, qt = X.qTex;
  const rv = (lo = -3, hi = 3) => { for (;;) { const v = V(ri(lo, hi), ri(lo, hi), ri(lo, hi)); if (!X.vNull(v)) return v; } };
  const pt = (nm, v) => `${nm}(${fn(v).map(x => tx(x)).join('\\,|\\,')})`, eT = E => X.ebeneKoordTex(E), gT = (p, u, nm = 'g', par = '\\lambda') => X.geradeTex(X.Gerade(p, u), nm, par);
  const r2 = v => +v.toFixed(2), sq = v => `\\sqrt{${qt(X.betrag2(v))}}`, ds = (a, b) => qt(X.dot(a, b));
  const klein = v => v.every(c => Math.abs(c[0] / c[1]) <= 16);
  const PYTH = [[1, 2, 2], [2, 3, 6], [2, 6, 9], [1, 4, 8], [4, 4, 7]];                 // Normalenvektoren mit ganzzahliger Länge 3, 7, 11, 9, 9
  const pythN = () => { const t = rnd.mische(rnd.pick(PYTH)).map(c => c * rnd.pick([1, -1])); return V(t[0], t[1], t[2]); };
  const par = (a, b) => X.vNull(X.cross(a, b));
  // Abstandsaufgabe: richtig auf zwei Dezimalstellen, exakter Wert in loesungTeX
  const zahlAufg = o => {
    const w = X.sVal(o.s), tex = X.sTex(o.s), ganz = Math.abs(w - Math.round(w)) < 1e-9, wertTex = ganz ? `${Math.round(w)}` : `${tex}\\approx${tx(r2(w), 2)}`;
    return { typ: 'zahl', frage: o.frage + (ganz ? '' : ' Gib den Abstand auf zwei Dezimalstellen gerundet an.'), richtig: r2(w), toleranz: 0.006, einheit: 'LE', loesungTeX: `d=${wertTex}`, hinweis: o.hint, erklaerung: o.erk, diagnosen: bereinige(r2(w), 0.006, (o.diag || []).map(([x, text]) => ({ wert: r2(x), text }))), modell: o.modell };
  };
  const vekAufg = o => ({ typ: 'vektor', frage: o.frage, richtig: fn(o.erg), toleranz: 0.005, loesungTeX: tv(o.erg), hinweis: o.hint, erklaerung: o.erk, modell: o.modell,
    diagnosen: (o.diag || []).filter(([v]) => !fn(v).every((x, i) => Math.abs(x - fn(o.erg)[i]) <= 0.011 * Math.max(1, Math.abs(x)))).map(([v, text]) => ({ vektor: fn(v), text })) });
  const sinnvoll = w => w >= 0.3 && w <= 14;

  const G = [
    { id: 'punkt_ebene', erzeuge() {
      const nice = rnd.zufall() < 0.5, P = rv(-4, 4); let n, E;
      if (nice) { n = pythN(); const L = Math.round(Math.sqrt(X.qVal(X.betrag2(n)))), k = ri(1, 5) * rnd.pick([1, -1]); E = { n, d: X.qSub(X.dot(n, P), Q(k * L)) }; }
      else { n = rv(-3, 3); E = { n, d: Q(ri(-9, 9)) }; }
      const s = X.abstandPunktEbene(P, E), w = X.sVal(s); if (!sinnvoll(w)) return null;
      const zaehler = X.qSub(X.dot(n, P), E.d), nn = X.sVal(X.betrag(n));
      return zahlAufg({ s, frage: `Berechne den Abstand des Punktes $${pt('P', P)}$ von der Ebene $E:\\ ${eT(E)}$.`, hint: 'Setze P in die linke Seite der Gleichung ein, ziehe d ab und teile durch die Länge des Normalenvektors. Der Abstand ist nie negativ.',
        erk: `$d=\\dfrac{|\\vec{n}\\circ\\overrightarrow{OP}-d_E|}{|\\vec{n}|}=\\dfrac{|${ds(n, P)}-${qt(E.d)}|}{${sq(n)}}=\\dfrac{${qt(X.qAbs(zaehler))}}{${sq(n)}}$.`,
        diag: [[Math.abs(X.qVal(zaehler)), 'Du hast nicht durch die Länge des Normalenvektors geteilt. Teile durch $|\\vec{n}|$ (Hessesche Normalenform).'], [Math.abs(X.qVal(X.dot(n, P))) / nn, 'Du hast $d$ nicht abgezogen. Setze $P$ ein und subtrahiere die rechte Seite $d$ der Gleichung.']],
        modell: { art: 'abst_pe', P: fn(P), n: fn(n), d: X.qVal(E.d) } });
    } },
    { id: 'lotfusspunkt_ebene', erzeuge() {
      const P = rv(-4, 4), n = rv(-3, 3), E = { n, d: Q(ri(-9, 9)) }, F = X.lotfussEbene(P, E); if (X.punktAufEbene(P, E) || !klein(F)) return null;
      const k = X.qDiv(X.qSub(X.dot(n, P), E.d), X.dot(n, n));
      return vekAufg({ frage: `Bestimme den Lotfußpunkt $F$ des Lotes von $${pt('P', P)}$ auf die Ebene $E:\\ ${eT(E)}$. Gib den Ortsvektor von $F$ an.`, erg: F, hint: 'Lotgerade: durch P mit dem Normalenvektor als Richtung. Schneide sie mit der Ebene.',
        erk: `Lotgerade $l:\\ \\vec{x}=${tv(P)}+t\\cdot${tv(n)}$. Einsetzen in $E$: $${ds(n, P)}+t\\cdot${ds(n, n)}=${qt(E.d)}$, also $t=${qt(X.qNeg(k))}$. Damit $\\overrightarrow{OF}=${tv(F)}$.`,
        diag: [[X.vAdd(P, X.vMul(k, n)), 'Das Vorzeichen von $t$ ist verkehrt: Du bist vom Lot auf die falsche Seite gelaufen. Setze $t$ in die Lotgerade ein und kontrolliere durch Einsetzen von $F$ in $E$.'], [X.vSub(X.vMul(2, F), P), 'Das ist der Spiegelpunkt $P\'$, nicht der Lotfußpunkt.']], modell: { art: 'lot_e', P: fn(P), n: fn(n), d: X.qVal(E.d) } });
    } },
    { id: 'spiegelpunkt_ebene', erzeuge() {
      const P = rv(-4, 4), n = rv(-3, 3), E = { n, d: Q(ri(-9, 9)) }, F = X.lotfussEbene(P, E), S = X.spiegelEbene(P, E); if (X.punktAufEbene(P, E) || !klein(S)) return null;
      return vekAufg({ frage: `Spiegle den Punkt $${pt('P', P)}$ an der Ebene $E:\\ ${eT(E)}$. Gib den Ortsvektor des Spiegelpunkts $P'$ an.`, erg: S, hint: 'Bestimme zuerst den Lotfußpunkt F. Er ist der Mittelpunkt der Strecke PP′.',
        erk: `Lotfußpunkt $${pt('F', F)}$ (Lotgerade durch $P$ mit Richtung $\\vec{n}$ schneiden). $F$ ist Mittelpunkt von $[PP']$, also $\\overrightarrow{OP'}=2\\cdot\\overrightarrow{OF}-\\overrightarrow{OP}=${tv(S)}$.`,
        diag: [[F, 'Das ist der Lotfußpunkt. Der Spiegelpunkt liegt noch einmal so weit hinter der Ebene: $\\overrightarrow{OP\'}=2\\cdot\\overrightarrow{OF}-\\overrightarrow{OP}$.']], modell: { art: 'spiegel_e', P: fn(P), n: fn(n), d: X.qVal(E.d) } });
    } },
    { id: 'punkt_gerade', erzeuge() {
      const P = rv(-4, 4), p = rv(-4, 4), u = rv(-3, 3), g = X.Gerade(p, u), s = X.abstandPunktGerade(P, g), w = X.sVal(s); if (!sinnvoll(w)) return null;
      const pp = X.vSub(P, p), c = X.cross(u, pp);
      return zahlAufg({ s, frage: `Berechne den Abstand des Punktes $${pt('P', P)}$ von der Geraden $${gT(p, u)}$.`, hint: 'Abstand = Fläche des Parallelogramms aus u und (P − Aufpunkt) geteilt durch die Länge von u.',
        erk: `$\\overrightarrow{AP}=${tv(pp)}$, $\\vec{u}\\times\\overrightarrow{AP}=${tv(c)}$. $d=\\dfrac{|\\vec{u}\\times\\overrightarrow{AP}|}{|\\vec{u}|}=\\dfrac{${sq(c)}}{${sq(u)}}$.`,
        diag: [[X.sVal(X.betrag(c)), 'Du hast nicht durch $|\\vec{u}|$ geteilt. Das ist die Fläche des Parallelogramms, nicht die Höhe.'], [X.sVal(X.betrag(pp)), 'Das ist der Abstand von $P$ zum Aufpunkt der Geraden, nicht zur Geraden selbst.']],
        modell: { art: 'abst_pg', P: fn(P), p: fn(p), u: fn(u) } });
    } },
    { id: 'lotfusspunkt_gerade', erzeuge() {
      const P = rv(-4, 4), p = rv(-4, 4), u = rv(-3, 3), g = X.Gerade(p, u), F = X.lotfussGerade(P, g); if (X.punktAufGerade(P, g) !== null || !klein(F)) return null;
      const pp = X.vSub(P, p), l = X.qDiv(X.dot(u, pp), X.dot(u, u));
      return vekAufg({ frage: `Bestimme den Lotfußpunkt $F$ des Lotes von $${pt('P', P)}$ auf die Gerade $${gT(p, u)}$. Gib den Ortsvektor von $F$ an.`, erg: F, hint: 'Der Verbindungsvektor von F nach P steht senkrecht auf u. Daraus ergibt sich λ.',
        erk: `$${pt('F', F)}$ liegt auf $g$: $\\overrightarrow{PF}=\\overrightarrow{OA}+\\lambda\\vec{u}-\\overrightarrow{OP}$ ist senkrecht zu $\\vec{u}$. Aus $\\vec{u}\\circ(\\overrightarrow{OA}+\\lambda\\vec{u}-\\overrightarrow{OP})=0$ folgt $\\lambda=\\dfrac{\\vec{u}\\circ\\overrightarrow{AP}}{\\vec{u}\\circ\\vec{u}}=${qt(l)}$. Also $\\overrightarrow{OF}=${tv(F)}$.`,
        diag: [[p, 'Das ist der Aufpunkt der Geraden ($\\lambda=0$), nicht der Lotfußpunkt.'], [X.vSub(X.vMul(2, F), P), 'Das ist der Spiegelpunkt von $P$ an der Geraden, nicht der Lotfußpunkt.']], modell: { art: 'lot_g', P: fn(P), p: fn(p), u: fn(u) } });
    } },
    { id: 'parallele_ebenen', erzeuge() {
      const nice = rnd.zufall() < 0.6, n = nice ? pythN() : rv(-3, 3), k = rnd.pick([2, 3, -2, -1]), d = Q(ri(-8, 8)), delta = Q(ri(1, 6) * rnd.pick([1, -1])), E = { n, d }, F = { n: X.vMul(k, n), d: X.qMul(Q(k), X.qAdd(d, delta)) };
      const s = X.abstandPunktEbene(X.aufpunkt(E), F), w = X.sVal(s); if (!sinnvoll(w) || !klein(F.n)) return null;
      const dd = X.qSub(d, X.qDiv(F.d, Q(k))), nz = X.sVal(X.betrag(n));
      return zahlAufg({ s, frage: `Die Ebenen $E:\\ ${eT(E)}$ und $F:\\ ${eT(F)}$ sind parallel. Berechne ihren Abstand.`, hint: 'Wähle einen Punkt von E und berechne seinen Abstand von F. Oder bringe beide Gleichungen auf denselben Normalenvektor.',
        erk: `$\\vec{m}=${kl(Q(k))}\\cdot\\vec{n}$. Teilt man die Gleichung von $F$ durch $${k}$, steht dort $${eT({ n, d: X.qDiv(F.d, Q(k)) })}$. Abstand $=\\dfrac{|d_E-d_F'|}{|\\vec{n}|}=\\dfrac{|${qt(d)}-${kl(X.qDiv(F.d, Q(k)))}|}{${sq(n)}}=\\dfrac{${qt(X.qAbs(dd))}}{${sq(n)}}$.`,
        diag: [[Math.abs(X.qVal(X.qSub(d, F.d))) / nz, 'Du hast die rechten Seiten verglichen, ohne die Gleichungen auf denselben Normalenvektor zu bringen.'], [Math.abs(X.qVal(dd)), 'Du hast nicht durch die Länge des Normalenvektors geteilt.']], modell: { art: 'abst_ee', n: fn(n), d: X.qVal(d), m: fn(F.n), e: X.qVal(F.d) } });
    } },
    { id: 'gerade_parallel_ebene', erzeuge() {
      for (let i = 0; i < 30; i++) {
        const n = rnd.zufall() < 0.5 ? pythN() : rv(-3, 3), u = X.cross(n, rv(-2, 2)); if (X.vNull(u) || !klein(u)) continue;
        const p = rv(-4, 4), d = X.qAdd(X.dot(n, p), Q(ri(1, 8) * rnd.pick([1, -1]))), E = { n, d }, s = X.abstandPunktEbene(p, E), w = X.sVal(s); if (!sinnvoll(w)) continue;
        const zaehler = X.qSub(X.dot(n, p), d);
        return zahlAufg({ s, frage: `Die Gerade $${gT(p, u)}$ verläuft parallel zur Ebene $E:\\ ${eT(E)}$. Berechne den Abstand von $g$ und $E$.`, hint: 'Alle Punkte der Geraden haben denselben Abstand. Berechne den Abstand des Aufpunkts von der Ebene.',
          erk: `Es gilt $\\vec{n}\\circ\\vec{u}=0$, die Gerade ist parallel zur Ebene. Abstand des Aufpunkts: $d=\\dfrac{|${ds(n, p)}-${qt(d)}|}{${sq(n)}}=\\dfrac{${qt(X.qAbs(zaehler))}}{${sq(n)}}$.`,
          diag: [[Math.abs(X.qVal(zaehler)), 'Du hast nicht durch die Länge des Normalenvektors geteilt.']], modell: { art: 'abst_pe', P: fn(p), n: fn(n), d: X.qVal(d), parallel: fn(u) } });
      }
      return null;
    } },
    { id: 'parallele_geraden', erzeuge() {
      for (let i = 0; i < 30; i++) {
        const p = rv(-4, 4), u = rv(-3, 3), w = rv(-3, 3), k = rnd.pick([2, -1, 3, -2]), q = X.vAdd(p, w), v = X.vMul(k, u); if (par(w, u)) continue;
        const g = X.Gerade(p, u), h = X.Gerade(q, v), s = X.abstandGeraden(g, h), wv = X.sVal(s); if (!sinnvoll(wv)) continue;
        const c = X.cross(u, w);
        return zahlAufg({ s, frage: `Die Geraden $${gT(p, u, 'g', '\\lambda')}$ und $${gT(q, v, 'h', '\\mu')}$ sind parallel. Berechne ihren Abstand.`, hint: 'Berechne den Abstand eines Punktes von h (zum Beispiel des Aufpunkts) von der Geraden g.',
          erk: `Die Richtungsvektoren sind Vielfache ($\\vec{v}=${k}\\cdot\\vec{u}$). Abstand des Aufpunkts $B$ von $h$ zur Geraden $g$: $\\overrightarrow{AB}=${tv(w)}$, $\\vec{u}\\times\\overrightarrow{AB}=${tv(c)}$, $d=\\dfrac{${sq(c)}}{${sq(u)}}$.`,
          diag: [[X.sVal(X.betrag(c)), 'Du hast nicht durch $|\\vec{u}|$ geteilt.'], [X.sVal(X.betrag(w)), 'Das ist der Abstand der beiden Aufpunkte, nicht der Abstand der Geraden.']], modell: { art: 'abst_gg', p: fn(p), u: fn(u), q: fn(q), v: fn(v) } });
      }
      return null;
    } },
    { id: 'windschiefe_geraden', erzeuge() {
      for (let i = 0; i < 40; i++) {
        const p = rv(-4, 4), u = rv(-3, 3), q = rv(-4, 4), v = rv(-3, 3), c = X.cross(u, v); if (X.vNull(c) || !klein(c)) continue;
        const g = X.Gerade(p, u), h = X.Gerade(q, v); if (X.lageGeraden(g, h).typ !== 'windschief') continue;
        const s = X.abstandGeraden(g, h), wv = X.sVal(s); if (!sinnvoll(wv)) continue;
        const qp = X.vSub(q, p), sp = X.dot(qp, c);
        return zahlAufg({ s, frage: `Die Geraden $${gT(p, u, 'g', '\\lambda')}$ und $${gT(q, v, 'h', '\\mu')}$ sind windschief. Berechne ihren Abstand.`, hint: 'Bilde den Vektor n = u × v, der senkrecht auf beiden Richtungen steht. Projiziere dann den Verbindungsvektor der Aufpunkte darauf.',
          erk: `$\\vec{n}=\\vec{u}\\times\\vec{v}=${tv(c)}$, $\\overrightarrow{AB}=${tv(qp)}$. $d=\\dfrac{|\\overrightarrow{AB}\\circ\\vec{n}|}{|\\vec{n}|}=\\dfrac{|${qt(sp)}|}{${sq(c)}}$.`,
          diag: [[Math.abs(X.qVal(sp)), 'Du hast nicht durch $|\\vec{n}|$ geteilt. Das ist das Spatprodukt (Volumen), nicht der Abstand.'], [X.sVal(X.betrag(qp)), 'Das ist der Abstand der Aufpunkte, nicht der Abstand der Geraden.']], modell: { art: 'abst_gg', p: fn(p), u: fn(u), q: fn(q), v: fn(v) } });
      }
      return null;
    } }
  ];
  const kl = x => x[0] < 0 ? `(${qt(x)})` : qt(x);
  LernLab.generatoren = G;
})();
