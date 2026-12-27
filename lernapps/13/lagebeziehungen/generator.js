// Aufgabengenerator für „Lagebeziehungen untersuchen“ (Klasse 13): Gerade–Gerade, Gerade–Ebene, Ebene–Ebene, Schnittpunkte, Schnittgerade, Parameter a.
// Gerechnet wird exakt mit js/vektor.js. Jede Aufgabe trägt ein „modell“ mit Gleitkommazahlen; scripts/check.mjs prüft die Lösung damit mit anderen Formeln nach (Determinante, Skalarprodukt).
(() => {
  const { rnd, rund, tx, bereinige } = LernLab.gen, X = LernLab.vektor, Q = X.q, V = X.V;
  const ri = (a, b) => rnd.int(a, b), fn = v => v.map(x => x[0] / x[1]), tv = X.vTex, kl = x => x[0] < 0 ? `(${X.qTex(x)})` : X.qTex(x), qt = X.qTex;
  const rv = (lo = -3, hi = 3) => { for (;;) { const v = V(ri(lo, hi), ri(lo, hi), ri(lo, hi)); if (!X.vNull(v)) return v; } };
  const par = (a, b) => X.vNull(X.cross(a, b)), nf = (lo, hi, ...nicht) => { for (;;) { const k = ri(lo, hi); if (!nicht.includes(k)) return k; } };
  const pt = (nm, v) => `${nm}(${fn(v).map(x => tx(x)).join('\\,|\\,')})`;
  const gT = (p, u, nm = 'g', par_ = '\\lambda') => X.geradeTex(X.Gerade(p, u), nm, par_);
  const eT = E => X.ebeneKoordTex(E);
  const gross = v => v.every(c => Math.abs(c[0] / c[1]) <= 14);

  // ---------- Fälle erzeugen ----------
  function fallGG(typ) {
    for (let n = 0; n < 200; n++) {
      const u = rv(), p = rv(-4, 4); let q, v;
      if (typ === 'schneidend') { const S = rv(-4, 4), l = ri(-3, 3), m = ri(-3, 3); v = rv(); if (par(u, v)) continue; const g0 = X.vSub(S, X.vMul(l, u)), h0 = X.vSub(S, X.vMul(m, v)); if (!gross(g0) || !gross(h0)) continue; return { p: g0, u, q: h0, v, S, l, m, typ }; }
      if (typ === 'identisch') { const k = nf(-3, 3, 0), m = nf(-3, 3, 0, 1); q = X.vAdd(p, X.vMul(k, u)); v = X.vMul(m, u); return { p, u, q, v, k, typ }; }
      if (typ === 'parallel') { const w = rv(-3, 3); if (par(w, u)) continue; q = X.vAdd(p, w); v = X.vMul(nf(-3, 3, 0, 1), u); return { p, u, q, v, typ }; }
      q = rv(-4, 4); v = rv(); if (par(u, v)) continue; const lg = X.lageGeraden(X.Gerade(p, u), X.Gerade(q, v)); if (lg.typ === 'windschief') return { p, u, q, v, typ };
    }
    return null;
  }
  function fallGE(typ) {
    for (let n = 0; n < 200; n++) {
      const nn = rv(-3, 3), w = rv(-2, 2); let u, p, d;
      if (typ === 'schneidend') { u = rv(); if (X.qNull(X.dot(nn, u))) continue; const S = rv(-4, 4), l = ri(-3, 3); p = X.vSub(S, X.vMul(l, u)); d = X.dot(nn, S); if (!gross(p)) continue; return { p, u, n: nn, d, S, l, typ }; }
      u = X.cross(nn, w); if (X.vNull(u) || !gross(u)) continue;
      if (typ === 'enthalten') { p = rv(-4, 4); return { p, u, n: nn, d: X.dot(nn, p), typ }; }
      p = rv(-4, 4); d = X.qAdd(X.dot(nn, p), Q(nf(-4, 4, 0))); return { p, u, n: nn, d, typ };
    }
    return null;
  }
  function fallEE(typ) {
    for (let n = 0; n < 200; n++) {
      const a = rv(-3, 3), d = Q(ri(-8, 8)); let b, e;
      if (typ === 'schnitt') { b = rv(-3, 3); if (par(a, b)) continue; return { n: a, d, m: b, e: Q(ri(-8, 8)), typ }; }
      const k = nf(-3, 3, 0, 1); b = X.vMul(k, a); e = typ === 'identisch' ? X.qMul(Q(k), d) : X.qAdd(X.qMul(Q(k), d), Q(nf(-5, 5, 0))); return { n: a, d, m: b, e, k, typ };
    }
    return null;
  }

  // Zwei Zeilen des Systems λ·u − μ·v = q − p lösen, dritte Zeile prüfen (für die Erklärung bei „windschief“)
  function zweiZeilen(g, h) {
    for (const [i, j, k] of [[0, 1, 2], [0, 2, 1], [1, 2, 0]]) {
      const det = X.qSub(X.qMul(g.u[i], X.qNeg(h.u[j])), X.qMul(X.qNeg(h.u[i]), g.u[j])); if (X.qNull(det)) continue;
      const r = X.gauss([[g.u[i], X.qNeg(h.u[i]), X.qSub(h.p[i], g.p[i])], [g.u[j], X.qNeg(h.u[j]), X.qSub(h.p[j], g.p[j])]]);
      if (r.typ !== 'eindeutig') continue;
      const [l, m] = r.loesung, links = X.qAdd(g.p[k], X.qMul(l, g.u[k])), rechts = X.qAdd(h.p[k], X.qMul(m, h.u[k]));
      return { i, j, k, l, m, links, rechts };
    }
    return null;
  }
  const ROM = ['I', 'II', 'III'];
  const zeilenText = (g, h) => { const z = zweiZeilen(g, h); return z ? `Die Zeilen ${ROM[z.i]} und ${ROM[z.j]} liefern $\\lambda=${qt(z.l)}$ und $\\mu=${qt(z.m)}$. Einsetzen in Zeile ${ROM[z.k]} ergibt links $${qt(z.links)}$, rechts $${qt(z.rechts)}$. Das passt nicht, also gibt es keinen Schnittpunkt.` : ''; };

  const OPT_GG = { identisch: 'Die Geraden sind identisch', parallel: 'Die Geraden sind echt parallel', schneidend: 'Die Geraden schneiden sich in genau einem Punkt', windschief: 'Die Geraden sind windschief' };
  const OPT_GE = { schneidend: 'Die Gerade schneidet die Ebene in genau einem Punkt', parallel: 'Die Gerade ist echt parallel zur Ebene', enthalten: 'Die Gerade liegt in der Ebene' };
  const OPT_EE = { schnitt: 'Die Ebenen schneiden sich in einer Geraden', parallel: 'Die Ebenen sind echt parallel', identisch: 'Die Ebenen sind identisch' };
  const mische = l => rnd.mische(l);

  const G = [
    { id: 'lage_geraden', erzeuge() {
      const typ = rnd.pick(['identisch', 'parallel', 'schneidend', 'windschief']), f = fallGG(typ); if (!f) return null;
      const g = X.Gerade(f.p, f.u), h = X.Gerade(f.q, f.v), keys = Object.keys(OPT_GG), opt = keys.map(k => OPT_GG[k]), nicht = 'Die Richtungsvektoren sind keine Vielfachen voneinander. Die Geraden können also weder identisch noch parallel sein.';
      const hin = { identisch: typ === 'parallel' ? 'Der Aufpunkt von h liegt nicht auf g, also sind die Geraden nicht identisch.' : par(f.u, f.v) ? '' : nicht,
        parallel: typ === 'identisch' ? `Der Aufpunkt $Q$ liegt auf $g$ (für $\\lambda=${f.k}$), also sind die Geraden identisch und nicht nur parallel.` : par(f.u, f.v) ? '' : nicht,
        schneidend: par(f.u, f.v) ? 'Die Richtungsvektoren sind Vielfache voneinander. Parallele Geraden schneiden sich nicht in genau einem Punkt.' : zeilenText(g, h),
        windschief: par(f.u, f.v) ? 'Die Richtungsvektoren sind Vielfache voneinander. Dann sind die Geraden parallel oder identisch, nicht windschief.' : (typ === 'schneidend' ? `Das Gleichungssystem hat eine Lösung: $\\lambda=${f.l}$ und $\\mu=${f.m}$. Die Geraden schneiden sich.` : '') };
      const erk = typ === 'identisch' ? `Die Richtungsvektoren sind Vielfache voneinander. Der Aufpunkt $Q$ liegt auf $g$ (für $\\lambda=${f.k}$). Die Geraden sind identisch.`
        : typ === 'parallel' ? 'Die Richtungsvektoren sind Vielfache voneinander. Der Aufpunkt $Q$ liegt nicht auf $g$. Die Geraden sind echt parallel.'
        : typ === 'schneidend' ? `Die Richtungsvektoren sind keine Vielfachen. Gleichsetzen liefert $\\lambda=${qt(Q(f.l))}$ und $\\mu=${qt(Q(f.m))}$ und den Schnittpunkt $${pt('S', f.S)}$.`
        : `Die Richtungsvektoren sind keine Vielfachen. ${zeilenText(g, h)} Die Geraden sind windschief.`;
      return { typ: 'auswahl', frage: `Gegeben sind $${gT(f.p, f.u, 'g', '\\lambda')}$ und $${gT(f.q, f.v, 'h', '\\mu')}$. Welche Lage haben die Geraden?`, optionen: opt, richtig: keys.indexOf(typ), optionHinweise: keys.map(k => k === typ ? '' : hin[k]),
        hinweis: 'Prüfe zuerst, ob die Richtungsvektoren Vielfache voneinander sind. Wenn nicht: Gleichsetzen und das Gleichungssystem lösen.', erklaerung: erk, modell: { art: 'lage_gg', p: fn(f.p), u: fn(f.u), q: fn(f.q), v: fn(f.v), erwartet: typ, schluessel: keys } };
    } },
    { id: 'schnittpunkt_geraden', erzeuge() {
      const f = fallGG('schneidend'); if (!f) return null;
      const diag = [[f.p, 'Das ist der Aufpunkt von $g$ ($\\lambda=0$), nicht der Schnittpunkt.'], [f.q, 'Das ist der Aufpunkt von $h$ ($\\mu=0$), nicht der Schnittpunkt.'], [X.vSub(f.p, X.vMul(f.l, f.u)), 'Das Vorzeichen von $\\lambda$ wurde beim Einsetzen verkehrt verwendet.']];
      return { typ: 'vektor', frage: `Die Geraden $${gT(f.p, f.u, 'g', '\\lambda')}$ und $${gT(f.q, f.v, 'h', '\\mu')}$ schneiden sich. Bestimme den Schnittpunkt $S$ und gib seinen Ortsvektor an.`, richtig: fn(f.S), toleranz: 0.005, loesungTeX: tv(f.S),
        hinweis: 'Setze die Geraden gleich, löse das Gleichungssystem nach λ und μ und setze λ in g ein.', erklaerung: `Gleichsetzen liefert $\\lambda=${f.l}$ und $\\mu=${f.m}$. Einsetzen in $g$: $\\vec{s}=${tv(f.p)}+${kl(Q(f.l))}\\cdot${tv(f.u)}=${tv(f.S)}$. Probe mit $h$: $${tv(f.q)}+${kl(Q(f.m))}\\cdot${tv(f.v)}=${tv(f.S)}$.`,
        diagnosen: diag.filter(([v]) => !fn(v).every((x, i) => Math.abs(x - fn(f.S)[i]) <= 0.011)).map(([v, text]) => ({ vektor: fn(v), text })), modell: { art: 'S_gg', p: fn(f.p), u: fn(f.u), q: fn(f.q), v: fn(f.v) } };
    } },
    { id: 'lambda_geraden', erzeuge() {
      const f = fallGG('schneidend'); if (!f) return null;
      const w = bereinige(f.l, 0.001, [{ wert: f.m, text: 'Das ist der Wert von $\\mu$ (Parameter von $h$). Gefragt ist $\\lambda$, der Parameter von $g$.' }, { wert: -f.l, text: 'Das Vorzeichen ist verkehrt. Prüfe durch Einsetzen in $g$.' }]);
      return { typ: 'zahl', frage: `Die Geraden $${gT(f.p, f.u, 'g', '\\lambda')}$ und $${gT(f.q, f.v, 'h', '\\mu')}$ schneiden sich. Für welchen Wert von $\\lambda$ erhält man den Schnittpunkt?`, richtig: f.l, toleranz: 0.001, hinweis: 'Gleichsetzen und das Gleichungssystem für λ und μ lösen.',
        erklaerung: `Gleichsetzen liefert $\\lambda=${f.l}$ und $\\mu=${f.m}$. Der Schnittpunkt ist $${pt('S', f.S)}$.`, diagnosen: w, modell: { art: 'lam_gg', p: fn(f.p), u: fn(f.u), q: fn(f.q), v: fn(f.v) } };
    } },
    { id: 'parameter_a_geraden', erzeuge() {
      for (let n = 0; n < 50; n++) {
        const f = fallGG('schneidend'); if (!f) return null;
        const det = X.qSub(X.qMul(f.u[0], f.v[1]), X.qMul(f.u[1], f.v[0])); if (X.qNull(det)) continue;
        const a = f.q[2], qa = `(${tx(X.qVal(f.q[0]))}\\,|\\,${tx(X.qVal(f.q[1]))}\\,|\\,a)`;
        const w = bereinige(X.qVal(a), 0.001, [{ wert: f.l, text: 'Das ist der Wert von $\\lambda$. Die dritte Zeile liefert erst $a$, wenn man $\\lambda$ und $\\mu$ eingesetzt hat.' }, { wert: f.m, text: 'Das ist der Wert von $\\mu$. Setze ihn in die dritte Zeile ein, um $a$ zu berechnen.' }]);
        return { typ: 'zahl', frage: `Gegeben sind $${gT(f.p, f.u, 'g', '\\lambda')}$ und $h:\\ \\vec{x}=\\begin{pmatrix}${tx(X.qVal(f.q[0]))}\\\\${tx(X.qVal(f.q[1]))}\\\\a\\end{pmatrix}+\\mu\\cdot${tv(f.v)}$. Für welchen Wert von $a$ schneiden sich $g$ und $h$?`, richtig: X.qVal(a), toleranz: 0.001,
          hinweis: 'Löse die ersten beiden Zeilen nach λ und μ. Die dritte Zeile liefert dann a.', erklaerung: `Die Zeilen I und II liefern $\\lambda=${f.l}$ und $\\mu=${f.m}$. Zeile III: $${qt(f.p[2])}+${kl(Q(f.l))}\\cdot${kl(f.u[2])}=a+${kl(Q(f.m))}\\cdot${kl(f.v[2])}$, also $a=${tx(X.qVal(a))}$.`, diagnosen: w,
          modell: { art: 'a_gg', p: fn(f.p), u: fn(f.u), q: [f.q[0][0] / f.q[0][1], f.q[1][0] / f.q[1][1]], v: fn(f.v) } };
      }
      return null;
    } },
    { id: 'lage_gerade_ebene', erzeuge() {
      const typ = rnd.pick(['schneidend', 'parallel', 'enthalten']), f = fallGE(typ); if (!f) return null;
      const E = { n: f.n, d: f.d }, a = X.dot(f.n, f.p), b = X.dot(f.n, f.u), keys = Object.keys(OPT_GE);
      const hin = { schneidend: b[0] === 0 ? `Es gilt $\\vec{n}\\circ\\vec{u}=0$: Die Gerade verläuft parallel zur Ebene, ein einzelner Schnittpunkt ist nicht möglich.` : '', parallel: typ === 'enthalten' ? `Der Aufpunkt erfüllt die Ebenengleichung ($${qt(a)}=${qt(f.d)}$). Die Gerade liegt also in der Ebene.` : b[0] !== 0 ? `Es gilt $\\vec{n}\\circ\\vec{u}=${qt(b)}\\ne0$: Die Gerade durchstößt die Ebene.` : '',
        enthalten: typ === 'parallel' ? `Der Aufpunkt erfüllt die Ebenengleichung nicht: $${qt(a)}\\ne${qt(f.d)}$. Die Gerade liegt also nicht in der Ebene.` : `Es gilt $\\vec{n}\\circ\\vec{u}=${qt(b)}\\ne0$: Die Gerade durchstößt die Ebene und liegt nicht in ihr.` };
      const erk = typ === 'schneidend' ? `Einsetzen: $${qt(a)}+\\lambda\\cdot${kl(b)}=${qt(f.d)}$, also $\\lambda=${f.l}$. Genau eine Lösung: Die Gerade schneidet die Ebene im Punkt $${pt('S', f.S)}$.` : typ === 'parallel' ? `Einsetzen: $${qt(a)}+\\lambda\\cdot0=${qt(f.d)}$. Das ist falsch für jedes $\\lambda$, die Gerade ist echt parallel zur Ebene.` : `Einsetzen: $${qt(a)}+\\lambda\\cdot0=${qt(f.d)}$. Das ist für jedes $\\lambda$ wahr, die Gerade liegt in der Ebene.`;
      return { typ: 'auswahl', frage: `Gegeben sind $${gT(f.p, f.u)}$ und die Ebene $E:\\ ${eT(E)}$. Welche Lage haben $g$ und $E$?`, optionen: keys.map(k => OPT_GE[k]), richtig: keys.indexOf(typ), optionHinweise: keys.map(k => k === typ ? '' : hin[k]),
        hinweis: 'Setze die Gerade in die Ebenengleichung ein und löse nach λ.', erklaerung: erk, modell: { art: 'lage_ge', p: fn(f.p), u: fn(f.u), n: fn(f.n), d: X.qVal(f.d), erwartet: typ, schluessel: keys } };
    } },
    { id: 'schnittpunkt_gerade_ebene', erzeuge() {
      const f = fallGE('schneidend'); if (!f) return null;
      const E = { n: f.n, d: f.d }, a = X.dot(f.n, f.p), b = X.dot(f.n, f.u);
      const diag = [[f.p, 'Das ist der Aufpunkt von $g$ ($\\lambda=0$), nicht der Schnittpunkt.'], [X.vSub(f.p, X.vMul(f.l, f.u)), 'Das Vorzeichen von $\\lambda$ wurde beim Einsetzen verkehrt verwendet.']];
      return { typ: 'vektor', frage: `Die Gerade $${gT(f.p, f.u)}$ schneidet die Ebene $E:\\ ${eT(E)}$. Bestimme den Schnittpunkt und gib seinen Ortsvektor an.`, richtig: fn(f.S), toleranz: 0.005, loesungTeX: tv(f.S),
        hinweis: 'Setze x₁, x₂, x₃ der Geraden in die Ebenengleichung ein und löse nach λ.', erklaerung: `Einsetzen: $${qt(a)}+\\lambda\\cdot${kl(b)}=${qt(f.d)}$, also $\\lambda=${f.l}$. Dann $\\vec{s}=${tv(f.p)}+${kl(Q(f.l))}\\cdot${tv(f.u)}=${tv(f.S)}$.`,
        diagnosen: diag.filter(([v]) => !fn(v).every((x, i) => Math.abs(x - fn(f.S)[i]) <= 0.011)).map(([v, text]) => ({ vektor: fn(v), text })), modell: { art: 'S_ge', p: fn(f.p), u: fn(f.u), n: fn(f.n), d: X.qVal(f.d) } };
    } },
    { id: 'parameter_a_parallel', erzeuge() {
      for (let n = 0; n < 50; n++) {
        const nn = rv(-3, 3), w = rv(-2, 2), u = X.cross(nn, w), j = ri(0, 2); if (X.vNull(u) || X.qNull(nn[j]) || !gross(u)) continue;
        const p = rv(-4, 4), d = X.qAdd(X.dot(nn, p), Q(nf(-4, 4, 0))), a = u[j], uu = u.map((c, k) => k === j ? 'a' : tx(X.qVal(c))), E = { n: nn, d }, sum = X.qSub(X.dot(nn, u), X.qMul(nn[j], u[j]));
        const wd = bereinige(X.qVal(a), 0.001, [{ wert: X.qVal(sum), text: `Du hast nicht durch den Koeffizienten ${tx(X.qVal(nn[j]))} von $x_${j + 1}$ geteilt.` }, { wert: -X.qVal(a), text: 'Beim Umstellen ist ein Vorzeichen verkehrt.' }]);
        return { typ: 'zahl', frage: `Gegeben sind $g:\\ \\vec{x}=${tv(p)}+\\lambda\\cdot\\begin{pmatrix}${uu.join('\\\\')}\\end{pmatrix}$ und $E:\\ ${eT(E)}$. Für welchen Wert von $a$ verläuft $g$ parallel zu $E$?`, richtig: X.qVal(a), toleranz: 0.001,
          hinweis: 'Parallel heißt: Der Richtungsvektor steht senkrecht auf dem Normalenvektor, also n∘u = 0.', erklaerung: `Bedingung: $\\vec{n}\\circ\\vec{u}=0$, also $${[0, 1, 2].map(k => kl(nn[k]) + '\\cdot ' + (k === j ? 'a' : kl(u[k]))).join('+')}=0$. Daraus folgt $a=${tx(X.qVal(a))}$. Der Aufpunkt liegt nicht in $E$, die Gerade ist also echt parallel.`, diagnosen: wd,
          modell: { art: 'a_ge', u: fn(u), n: fn(nn), j } };
      }
      return null;
    } },
    { id: 'lage_ebenen', erzeuge() {
      const typ = rnd.pick(['schnitt', 'parallel', 'identisch']), f = fallEE(typ); if (!f) return null;
      const keys = Object.keys(OPT_EE), E = { n: f.n, d: f.d }, F = { n: f.m, d: f.e };
      const hin = { schnitt: typ === 'schnitt' ? '' : 'Die Normalenvektoren sind Vielfache voneinander. Dann sind die Ebenen parallel oder identisch und schneiden sich nicht in einer Geraden.', parallel: typ === 'identisch' ? `Die rechte Seite passt auch: $${kl(Q(f.k))}\\cdot${qt(f.d)}=${qt(f.e)}$. Die Ebenen sind identisch.` : 'Die Normalenvektoren sind keine Vielfachen. Die Ebenen sind nicht parallel.',
        identisch: typ === 'parallel' ? `Zwar ist $\\vec{m}=${kl(Q(f.k))}\\cdot\\vec{n}$, aber $${kl(Q(f.k))}\\cdot${qt(f.d)}\\ne${qt(f.e)}$. Die Ebenen sind echt parallel.` : 'Die Normalenvektoren sind keine Vielfachen. Die Ebenen sind nicht identisch.' };
      const erk = typ === 'schnitt' ? 'Die Normalenvektoren sind keine Vielfachen voneinander. Die Ebenen sind nicht parallel und schneiden sich in einer Geraden.' : `Es gilt $\\vec{m}=${kl(Q(f.k))}\\cdot\\vec{n}$. Vergleich der rechten Seiten: $${kl(Q(f.k))}\\cdot${qt(f.d)}=${qt(X.qMul(Q(f.k), f.d))}$ und $e=${qt(f.e)}$. ${typ === 'identisch' ? 'Beide stimmen überein: Die Ebenen sind identisch.' : 'Die Werte sind verschieden: Die Ebenen sind echt parallel.'}`;
      return { typ: 'auswahl', frage: `Gegeben sind $E:\\ ${eT(E)}$ und $F:\\ ${eT(F)}$. Welche Lage haben die Ebenen?`, optionen: keys.map(k => OPT_EE[k]), richtig: keys.indexOf(typ), optionHinweise: keys.map(k => k === typ ? '' : hin[k]),
        hinweis: 'Vergleiche zuerst die Normalenvektoren, danach bei Vielfachen die rechten Seiten.', erklaerung: erk, modell: { art: 'lage_ee', n: fn(f.n), d: X.qVal(f.d), m: fn(f.m), e: X.qVal(f.e), erwartet: typ, schluessel: keys } };
    } },
    { id: 'schnittgerade', erzeuge() {
      for (let n = 0; n < 50; n++) {
        const u = rv(-2, 2), A = rv(-3, 3), n1 = X.cross(u, rv(-2, 2)), n2 = X.cross(u, rv(-2, 2)); if (X.vNull(n1) || X.vNull(n2) || par(n1, n2)) continue;
        const a = X.kuerze(n1), b = X.kuerze(n2), E = { n: a, d: X.dot(a, A) }, F = { n: b, d: X.dot(b, A) }, lg = X.lageEbenen(E, F); if (lg.typ !== 'schnitt' || !gross(a) || !gross(b)) continue;
        const s = lg.gerade;
        return { typ: 'gerade', frage: `Bestimme eine Gleichung der Schnittgeraden $s$ der Ebenen $E:\\ ${eT(E)}$ und $F:\\ ${eT(F)}$.`, richtig: { p: fn(s.p), u: fn(s.u) }, loesungTeX: `\\vec{x}=${tv(s.p)}+\\lambda\\cdot${tv(s.u)}`,
          hinweis: 'Löse das System aus beiden Gleichungen. Eine Unbekannte bleibt frei und wird zum Parameter. Der Richtungsvektor steht senkrecht auf beiden Normalenvektoren.',
          erklaerung: `Zwei Gleichungen mit drei Unbekannten: Setzt man $x_${lg.frei + 1}=\\lambda$, erhält man $s:\\ \\vec{x}=${tv(s.p)}+\\lambda\\cdot${tv(s.u)}$. Kontrolle: Der Richtungsvektor ist ein Vielfaches von $\\vec{n}\\times\\vec{m}=${tv(X.cross(a, b))}$. Jede gleichwertige Geradengleichung ist richtig.`,
          modell: { art: 'schnittgerade', n: fn(a), d: X.qVal(E.d), m: fn(b), e: X.qVal(F.d) } };
      }
      return null;
    } }
  ];
  LernLab.generatoren = G;
})();
