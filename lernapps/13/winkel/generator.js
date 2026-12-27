// Aufgabengenerator für „Winkel zwischen Geraden und Ebenen“ (Klasse 13): Schnittwinkel von Geraden, Gerade und Ebene, Ebenen, Innenwinkel im Dreieck, Orthogonalität.
// Gerechnet wird exakt mit js/vektor.js. Jede Aufgabe trägt ein „modell“ mit Gleitkommazahlen; scripts/check.mjs rechnet den Winkel mit dem Arkustangens aus Kreuz- und Skalarprodukt nach (anderer Weg als Kosinus bzw. Sinus).
(() => {
  const { rnd, tx, bereinige } = LernLab.gen, X = LernLab.vektor, Q = X.q, V = X.V;
  const ri = (a, b) => rnd.int(a, b), fn = v => v.map(x => x[0] / x[1]), tv = X.vTex, qt = X.qTex;
  const rv = (lo = -3, hi = 3) => { for (;;) { const v = V(ri(lo, hi), ri(lo, hi), ri(lo, hi)); if (!X.vNull(v)) return v; } };
  const pt = (nm, v) => `${nm}(${fn(v).map(x => tx(x)).join('\\,|\\,')})`, eT = E => X.ebeneKoordTex(E), gT = (p, u, nm = 'g', par = '\\lambda') => X.geradeTex(X.Gerade(p, u), nm, par);
  const dg = v => +v.toFixed(1), z1 = v => tx(dg(v), 1), DEG = 180 / Math.PI;
  const sq = v => `\\sqrt{${qt(X.betrag2(v))}}`, ds = (a, b) => qt(X.dot(a, b));
  const zahlAufg = (o) => {
    const w = bereinige(dg(o.phi), 0.06, o.diag.map(([wertd, text]) => ({ wert: dg(wertd), text })));
    return { typ: 'zahl', frage: o.frage, richtig: dg(o.phi), toleranz: 0.06, einheit: '°', loesungTeX: `\\varphi\\approx${z1(o.phi)}^\\circ`, hinweis: o.hint, erklaerung: o.erk, diagnosen: w, modell: o.modell };
  };
  // Winkel (0° bis 180°) und spitzer Winkel zwischen zwei Vektoren
  const wink = (a, b) => Math.atan2(Math.hypot(...fn(X.cross(a, b))), X.qVal(X.dot(a, b))) * DEG;
  const spitz = (a, b) => Math.atan2(Math.hypot(...fn(X.cross(a, b))), Math.abs(X.qVal(X.dot(a, b)))) * DEG;
  const gut = (phi, minDeg = 8, maxDeg = 85) => phi >= minDeg && phi <= maxDeg;
  const koordMitA = (n, d, j) => { let s = ''; n.forEach((c, i) => { if (X.qNull(c) && i !== j) return; const k = i === j ? 'a' : X.qAbs(c)[0] === 1 && X.qAbs(c)[1] === 1 ? '' : qt(X.qAbs(c)), vz = i === j ? '+' : c[0] < 0 ? '-' : '+'; s += vz + k + 'x_' + (i + 1); }); return s.replace(/^\+/, '') + '=' + qt(d); };

  const G = [
    { id: 'winkel_geraden', erzeuge() {
      const u = rv(), v = rv(), p = rv(-4, 4), q = rv(-4, 4), phi = spitz(u, v); if (!gut(phi)) return null;
      const sk = X.dot(u, v), cos = Math.abs(X.qVal(sk)) / (Math.hypot(...fn(u)) * Math.hypot(...fn(v)));
      return zahlAufg({ phi, frage: `Gegeben sind $${gT(p, u, 'g', '\\lambda')}$ und $${gT(q, v, 'h', '\\mu')}$. Berechne den Schnittwinkel $\\varphi$ der Geraden (auf eine Dezimalstelle gerundet, in Grad).`, hint: 'Der Winkel zwischen den Richtungsvektoren; der Zähler steht im Betrag, weil der Schnittwinkel höchstens 90° beträgt.',
        erk: `$\\cos\\varphi=\\dfrac{|\\vec{u}\\circ\\vec{v}|}{|\\vec{u}|\\cdot|\\vec{v}|}=\\dfrac{|${ds(u, v)}|}{${sq(u)}\\cdot${sq(v)}}\\approx${tx(+cos.toFixed(4), 4)}$, also $\\varphi\\approx${z1(phi)}^\\circ$.`,
        diag: [[180 - phi, 'Das ist der stumpfe Winkel. Der Schnittwinkel zweier Geraden ist höchstens $90^\\circ$, setze im Zähler den Betrag $|\\vec{u}\\circ\\vec{v}|$.'], [90 - phi, 'Das ist der Ergänzungswinkel zu $90^\\circ$. Prüfe, ob du Sinus und Kosinus vertauscht hast: Für den Winkel zwischen Geraden gilt der Kosinus.']].filter(([x]) => x > 0),
        modell: { art: 'w_gg', u: fn(u), v: fn(v) } });
    } },
    { id: 'winkel_gerade_ebene', erzeuge() {
      const u = rv(), n = rv(), p = rv(-4, 4), E = { n, d: Q(ri(-8, 8)) }, phi = Math.asin(Math.abs(X.qVal(X.dot(n, u))) / (Math.hypot(...fn(n)) * Math.hypot(...fn(u)))) * DEG; if (!gut(phi)) return null;
      const sn = Math.abs(X.qVal(X.dot(n, u))) / (Math.hypot(...fn(n)) * Math.hypot(...fn(u)));
      return zahlAufg({ phi, frage: `Gegeben sind $${gT(p, u)}$ und $E:\\ ${eT(E)}$. Berechne den Winkel $\\varphi$ zwischen $g$ und $E$ (auf eine Dezimalstelle gerundet, in Grad).`, hint: 'Zwischen Gerade und Ebene verwendet man den Sinus und den Normalenvektor.',
        erk: `$\\sin\\varphi=\\dfrac{|\\vec{n}\\circ\\vec{u}|}{|\\vec{n}|\\cdot|\\vec{u}|}=\\dfrac{|${ds(n, u)}|}{${sq(n)}\\cdot${sq(u)}}\\approx${tx(+sn.toFixed(4), 4)}$, also $\\varphi\\approx${z1(phi)}^\\circ$.`,
        diag: [[90 - phi, 'Das ist der Winkel zwischen der Geraden und dem Normalenvektor. Für den Winkel zur Ebene verwendest du den Sinus, nicht den Kosinus. Es gilt $\\varphi=90^\\circ-$ dein Wert.']], modell: { art: 'w_ge', u: fn(u), n: fn(n) } });
    } },
    { id: 'winkel_ebenen', erzeuge() {
      const n = rv(), m = rv(), E = { n, d: Q(ri(-8, 8)) }, F = { n: m, d: Q(ri(-8, 8)) }, phi = spitz(n, m); if (!gut(phi)) return null;
      const cos = Math.abs(X.qVal(X.dot(n, m))) / (Math.hypot(...fn(n)) * Math.hypot(...fn(m)));
      return zahlAufg({ phi, frage: `Berechne den Schnittwinkel $\\varphi$ der Ebenen $E:\\ ${eT(E)}$ und $F:\\ ${eT(F)}$ (auf eine Dezimalstelle gerundet, in Grad).`, hint: 'Der Schnittwinkel der Ebenen ist der spitze Winkel zwischen den Normalenvektoren.',
        erk: `$\\cos\\varphi=\\dfrac{|\\vec{n}\\circ\\vec{m}|}{|\\vec{n}|\\cdot|\\vec{m}|}=\\dfrac{|${ds(n, m)}|}{${sq(n)}\\cdot${sq(m)}}\\approx${tx(+cos.toFixed(4), 4)}$, also $\\varphi\\approx${z1(phi)}^\\circ$.`,
        diag: [[180 - phi, 'Das ist der stumpfe Winkel zwischen den Normalenvektoren. Der Schnittwinkel ist höchstens $90^\\circ$, nutze den Betrag im Zähler.'], [90 - phi, 'Das ist der Ergänzungswinkel zu $90^\\circ$. Zwischen Ebenen gilt der Kosinus der Normalenvektoren, nicht der Sinus.']].filter(([x]) => x > 0), modell: { art: 'w_ee', n: fn(n), m: fn(m) } });
    } },
    { id: 'winkel_dreieck', erzeuge() {
      for (let i = 0; i < 30; i++) {
        const A = rv(-3, 3), B = rv(-3, 3), C = rv(-3, 3), b = X.vSub(B, A), c = X.vSub(C, A); if (X.vNull(b) || X.vNull(c) || X.vNull(X.cross(b, c))) continue;
        const phi = wink(b, c); if (phi < 10 || phi > 170 || Math.abs(phi - 90) < 4) continue;
        const cos = X.qVal(X.dot(b, c)) / (Math.hypot(...fn(b)) * Math.hypot(...fn(c)));
        return zahlAufg({ phi, frage: `Das Dreieck $ABC$ hat die Ecken $${pt('A', A)}$, $${pt('B', B)}$ und $${pt('C', C)}$. Berechne den Innenwinkel $\\alpha$ bei $A$ (auf eine Dezimalstelle gerundet, in Grad).`, hint: 'Winkel zwischen den Vektoren AB und AC. Hier ohne Betrag: Ein Innenwinkel kann stumpf sein.',
          erk: `$\\overrightarrow{AB}=${tv(b)}$, $\\overrightarrow{AC}=${tv(c)}$. $\\cos\\alpha=\\dfrac{\\overrightarrow{AB}\\circ\\overrightarrow{AC}}{|\\overrightarrow{AB}|\\cdot|\\overrightarrow{AC}|}=\\dfrac{${ds(b, c)}}{${sq(b)}\\cdot${sq(c)}}\\approx${tx(+cos.toFixed(4), 4)}$, also $\\alpha\\approx${z1(phi)}^\\circ$.`,
          diag: [[phi > 90 ? 180 - phi : spitz(b, c), 'Du hast mit dem Betrag des Skalarprodukts gerechnet. Bei einem Innenwinkel gehört kein Betrag in den Zähler, der Winkel kann stumpf sein.'], [Math.abs(90 - phi), 'Das ist der Ergänzungswinkel zu $90^\\circ$. Prüfe, ob du Sinus und Kosinus vertauscht hast.']].filter(([x]) => Math.abs(x - phi) > 0.07),
          modell: { art: 'w_dreieck', A: fn(A), B: fn(B), C: fn(C) } });
      }
      return null;
    } },
    { id: 'a_senkrecht_geraden', erzeuge() {
      for (let i = 0; i < 30; i++) {
        const u = rv(-3, 3), w = rv(-2, 2), v = X.kuerze(X.cross(u, w)), j = ri(0, 2); if (X.vNull(v) || X.qNull(v[j])) continue;
        const a = u[j], uu = u.map((c, k) => k === j ? 'a' : tx(X.qVal(c))), p = rv(-4, 4), q = rv(-4, 4);
        const rest = X.qSub(X.dot(u, v), X.qMul(u[j], v[j])), w2 = bereinige(X.qVal(a), 0.001, [{ wert: -X.qVal(rest), text: 'Du hast nicht durch den Faktor vor $a$ geteilt.' }, { wert: -X.qVal(a), text: 'Beim Umstellen ist ein Vorzeichen verkehrt.' }]);
        return { typ: 'zahl', frage: `Gegeben sind $g:\\ \\vec{x}=${tv(p)}+\\lambda\\cdot\\begin{pmatrix}${uu.join('\\\\')}\\end{pmatrix}$ und $h:\\ \\vec{x}=${tv(q)}+\\mu\\cdot${tv(v)}$. Für welchen Wert von $a$ stehen die Richtungen der beiden Geraden senkrecht aufeinander?`, richtig: X.qVal(a), toleranz: 0.001, hinweis: 'Senkrecht heißt: Das Skalarprodukt der Richtungsvektoren ist 0.',
          erklaerung: `$\\vec{u}\\circ\\vec{v}=${[0, 1, 2].map(k => (k === j ? 'a' : qt(u[k])) + '\\cdot ' + (X.qNeg(v[k])[0] > 0 ? '(' + qt(v[k]) + ')' : qt(v[k]))).join('+')}=0$. Daraus folgt $a=${tx(X.qVal(a))}$.`, diagnosen: w2, modell: { art: 'a_senk', a: fn(u), b: fn(v), j } };
      }
      return null;
    } },
    { id: 'a_senkrecht_ebenen', erzeuge() {
      for (let i = 0; i < 30; i++) {
        const n = rv(-3, 3), w = rv(-2, 2), m = X.kuerze(X.cross(n, w)), j = ri(0, 2); if (X.vNull(m) || X.qNull(m[j]) || X.qNull(n[j])) continue;
        const a = n[j], d = Q(ri(-6, 6)), e = Q(ri(-6, 6)), rest = X.qSub(X.dot(n, m), X.qMul(n[j], m[j]));
        const w2 = bereinige(X.qVal(a), 0.001, [{ wert: -X.qVal(rest), text: 'Du hast nicht durch den Faktor vor $a$ geteilt.' }, { wert: -X.qVal(a), text: 'Beim Umstellen ist ein Vorzeichen verkehrt.' }]);
        return { typ: 'zahl', frage: `Für welchen Wert von $a$ stehen die Ebenen $E:\\ ${koordMitA(n, d, j)}$ und $F:\\ ${eT({ n: m, d: e })}$ senkrecht aufeinander?`, richtig: X.qVal(a), toleranz: 0.001, hinweis: 'Ebenen stehen senkrecht aufeinander, wenn ihre Normalenvektoren senkrecht aufeinander stehen.',
          erklaerung: `Die Normalenvektoren sind $\\vec{n}=(${n.map((c, k) => k === j ? 'a' : qt(c)).join('\\,|\\,')})$ und $\\vec{m}=${tv(m)}$. $\\vec{n}\\circ\\vec{m}=0$ liefert $a=${tx(X.qVal(a))}$.`, diagnosen: w2, modell: { art: 'a_senk', a: fn(n), b: fn(m), j } };
      }
      return null;
    } }
  ];
  LernLab.generatoren = G;
})();
