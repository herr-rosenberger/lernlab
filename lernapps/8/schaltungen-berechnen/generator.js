// Aufgabengenerator für „Schaltungen berechnen und erklären“: zufällige Reihen-, Parallel- und gemischte Schaltungen mit „schönen“ Zahlen.
// Das Schaltbild wird für jede Aufgabe neu gezeichnet (js/schaltbild.js), die Lösung formelbasiert berechnet (js/schaltung.js).
// Jede Aufgabe trägt ein „modell“, mit dem scripts/check.mjs die Lösung unabhängig mit dem Netzwerk-Löser nachrechnet.
(() => {
  const { rnd, rund, sauber, z, tx, bereinige } = LernLab.gen, SCH = LernLab.schaltung, BILD = LernLab.schaltbild;
  const V = '\\,\\mathrm{V}', A = '\\,\\mathrm{A}', O = '\\,\\Omega', RG = 'R_{\\mathrm{ges}}';
  const R_LISTE = [10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 50, 60, 90, 100, 120, 150], U_LISTE = [6, 9, 12, 18, 24];
  const SUB = '₀₁₂₃₄₅₆₇₈₉', sub = n => String(n).replace(/\d/g, d => SUB[+d]);
  const tol = (r, rel = 0.005, min = 0.0005) => Math.max(Math.abs(r) * rel, min);
  const summe = l => l.reduce((x, y) => x + y, 0), ziehe = n => rnd.mische(R_LISTE).slice(0, n);
  const blatt = (i, v) => ({ typ: 'R', id: 'R' + i, name: 'R' + sub(i), v });
  const FORM = {
    reihe: vs => ({ typ: 'S', kinder: vs.map((v, i) => blatt(i + 1, v)) }),
    parallel: vs => ({ typ: 'P', kinder: vs.map((v, i) => blatt(i + 1, v)) }),
    gemischtA: vs => ({ typ: 'S', kinder: [blatt(1, vs[0]), { typ: 'P', kinder: [blatt(2, vs[1]), blatt(3, vs[2])] }] }),   // R₁ in Reihe zu R₂ ∥ R₃
    gemischtB: vs => ({ typ: 'P', kinder: [blatt(1, vs[0]), { typ: 'S', kinder: [blatt(2, vs[1]), blatt(3, vs[2])] }] })      // R₁ ∥ (R₂ in Reihe zu R₃)
  };
  const liste = a => a.length === 2 ? `${a[0]} und ${a[1]}` : `${a.slice(0, -1).join(', ')} und ${a[a.length - 1]}`;
  const alt = (form, rs, U, mitA) => { const L = rs.map((v, i) => `R${i + 1} = ${z(v)} Ohm`), q = `Spannungsquelle mit ${z(U)} V`;
    return form === 'reihe' ? `Reihenschaltung: ${q}, dahinter in Reihe ${liste(L)}${mitA ? '. Ein Amperemeter A liegt zwischen R1 und R2' : ''}.`
      : form === 'parallel' ? `Parallelschaltung: ${q}, daran parallel ${liste(L)}.`
      : form === 'gemischtA' ? `Gemischte Schaltung: ${q}, dahinter ${L[0]} in Reihe zu den parallelen Widerständen ${L[1]} und ${L[2]}.`
      : `Gemischte Schaltung: ${q}. Parallel liegen ${L[0]} und die Reihenschaltung aus ${L[1]} und ${L[2]}.`; };
  // Baum (mit Werten) und Bild; ziel markiert den gefragten Widerstand mit „? “
  const schaltung = (form, rs, U, o = {}) => {
    let baum = FORM[form](rs); if (o.ampere) baum = { typ: 'S', kinder: [baum.kinder[0], { typ: 'A', id: 'A1' }, ...baum.kinder.slice(1)] };
    const zeilen = o.ziel ? (b => b.id === o.ziel.id ? [`${o.ziel.sym} = ?`] : []) : undefined;
    return { baum, bild: BILD.datauri(BILD.svg(baum, { quelle: `U = ${z(U)} V`, zeilen })), bildAlt: alt(form, rs, U, o.ampere) };
  };
  const zahlenAufgabe = (o) => ({ typ: 'zahl', frage: o.frage, richtig: rund(o.richtig, 6), toleranz: o.tol || tol(o.richtig), einheit: o.einheit, hinweis: o.hint, erklaerung: o.erk, bild: o.s.bild, bildAlt: o.s.bildAlt,
    diagnosen: bereinige(rund(o.richtig, 6), o.tol || tol(o.richtig), o.diag), modell: { baum: o.s.baum, E: o.U, art: o.art, id: o.id } });
  const rn = (rs, k) => `R_${k + 1}`;

  const G = [
    { id: 'reihe_rges', erzeuge() {
      const n = rnd.pick([2, 3]), rs = ziehe(n), U = rnd.pick(U_LISTE), R = summe(rs), s = schaltung('reihe', rs, U);
      return zahlenAufgabe({ frage: `Berechne den Gesamtwiderstand $${RG}$ der Reihenschaltung in $\\Omega$.`, richtig: R, einheit: 'Ω', tol: 0.01, hint: 'In der Reihenschaltung addieren sich die Widerstände.', s, U, art: 'Rges',
        erk: `$${RG}=${rs.map((_, i) => rn(rs, i)).join('+')}=${rs.map(v => tx(v) + O).join('+')}=${tx(R)}${O}$`,
        diag: [{ wert: rund(1 / summe(rs.map(v => 1 / v)), 3), text: 'Das ist der Ersatzwiderstand einer Parallelschaltung. In der Reihenschaltung addieren sich die Widerstände.' }, { wert: Math.max(...rs), text: 'Du hast nur den größten Widerstand genommen. Alle Widerstände der Reihenschaltung zählen.' }] });
    } },
    { id: 'reihe_strom', erzeuge() {
      let n, rs, U, R, I = null; for (let t = 0; t < 300 && I === null; t++) { n = rnd.pick([2, 3]); rs = ziehe(n); U = rnd.pick(U_LISTE); R = summe(rs); const i = U / R; if (sauber(i, 3) && i >= 0.02) I = i; }
      if (I === null) return null; const s = schaltung('reihe', rs, U);
      return zahlenAufgabe({ frage: 'Berechne die Stromstärke $I$ im Stromkreis in A.', richtig: I, einheit: 'A', hint: `Berechne zuerst $${RG}$. Dann gilt $I=\\dfrac{U}{${RG}}$.`, s, U, art: 'Iges',
        erk: `$${RG}=${rs.map((_, i) => rn(rs, i)).join('+')}=${tx(R)}${O}$, also $I=\\dfrac{U}{${RG}}=\\dfrac{${tx(U)}${V}}{${tx(R)}${O}}=${tx(I)}${A}$`,
        diag: [...rs.map((v, k) => ({ wert: U / v, text: `Du hast nur $R_${k + 1}$ benutzt. In der Reihenschaltung fließt der Strom durch alle Widerstände, der Gesamtwiderstand ist die Summe.` })), { wert: U * R, text: 'Es wurde multipliziert statt geteilt. Es gilt $I=\\dfrac{U}{R}$.' }] });
    } },
    { id: 'reihe_teilspannung', erzeuge() {
      let n, rs, U, R, I, k, Uk = null; for (let t = 0; t < 300 && Uk === null; t++) { n = rnd.pick([2, 3]); rs = ziehe(n); U = rnd.pick(U_LISTE); R = summe(rs); I = U / R; k = rnd.int(0, n - 1); const u = I * rs[k]; if (sauber(I, 4) && sauber(u, 2) && I >= 0.02) Uk = u; }
      if (Uk === null) return null; const s = schaltung('reihe', rs, U, { ziel: { id: 'R' + (k + 1), sym: `U${sub(k + 1)}` } });
      return zahlenAufgabe({ frage: `Berechne die Spannung $U_${k + 1}$ an $R_${k + 1}$ in V.`, richtig: Uk, einheit: 'V', tol: tol(Uk, 0.005, 0.02), hint: `Berechne zuerst die Stromstärke $I$ im Stromkreis. Dann gilt $U_${k + 1}=R_${k + 1}\\cdot I$.`, s, U, art: 'U', id: 'R' + (k + 1),
        erk: `$${RG}=${tx(R)}${O}$, $I=\\dfrac{U}{${RG}}=\\dfrac{${tx(U)}${V}}{${tx(R)}${O}}=${tx(I)}${A}$, also $U_${k + 1}=R_${k + 1}\\cdot I=${tx(rs[k])}${O}\\cdot${tx(I)}${A}=${tx(Uk)}${V}$`,
        diag: [{ wert: U, text: 'Das ist die Gesamtspannung der Quelle. In der Reihenschaltung verteilt sie sich auf alle Widerstände.' }, { wert: rund(U / n, 3), text: 'Die Spannung teilt sich nicht gleichmäßig auf, sondern im Verhältnis der Widerstände.' },
          ...rs.map((v, j) => j === k ? null : { wert: I * v, text: `Du hast mit $R_${j + 1}$ gerechnet. Gefragt ist $U_${k + 1}$ an $R_${k + 1}$.` }).filter(Boolean)] });
    } },
    { id: 'reihe_messung', erzeuge() {
      let n, rs, U, R, I = null; for (let t = 0; t < 300 && I === null; t++) { n = rnd.pick([2, 3]); rs = ziehe(n); U = rnd.pick(U_LISTE); R = summe(rs); const i = U / R; if (sauber(i, 3) && i >= 0.02) I = i; }
      if (I === null) return null; const s = schaltung('reihe', rs, U, { ampere: true });
      return zahlenAufgabe({ frage: 'Welche Stromstärke zeigt das Amperemeter an? Gib sie in A an.', richtig: I, einheit: 'A', hint: 'In der Reihenschaltung ist die Stromstärke an jeder Stelle gleich. Berechne sie für den ganzen Stromkreis.', s, U, art: 'I', id: 'A1',
        erk: `Der Stromkreis ist unverzweigt, die Stromstärke ist überall gleich. $${RG}=${tx(R)}${O}$, also $I=\\dfrac{U}{${RG}}=\\dfrac{${tx(U)}${V}}{${tx(R)}${O}}=${tx(I)}${A}$`,
        diag: [...rs.map((v, k) => ({ wert: U / v, text: `Du hast nur $R_${k + 1}$ benutzt. Das Amperemeter zeigt die Stromstärke im ganzen Stromkreis, und die ist durch den Gesamtwiderstand bestimmt.` })), { wert: rund(I / n, 4), text: 'Der Strom teilt sich in der Reihenschaltung nicht auf. Die Stromstärke ist an jeder Stelle gleich groß.' }] });
    } },
    { id: 'parallel_zweig', erzeuge() {
      let n, rs, U, k, I = null; for (let t = 0; t < 300 && I === null; t++) { n = rnd.pick([2, 3]); rs = ziehe(n); U = rnd.pick(U_LISTE); k = rnd.int(0, n - 1); if (rs.every(v => sauber(U / v, 3) && U / v >= 0.02)) I = U / rs[k]; }
      if (I === null) return null; const s = schaltung('parallel', rs, U, { ziel: { id: 'R' + (k + 1), sym: `I${sub(k + 1)}` } }), ig = summe(rs.map(v => U / v));
      return zahlenAufgabe({ frage: `Welche Stromstärke fließt durch $R_${k + 1}$? Gib sie in A an.`, richtig: I, einheit: 'A', hint: `An jedem Zweig liegt die volle Spannung $U$ an: $I_${k + 1}=\\dfrac{U}{R_${k + 1}}$.`, s, U, art: 'I', id: 'R' + (k + 1),
        erk: `$I_${k + 1}=\\dfrac{U}{R_${k + 1}}=\\dfrac{${tx(U)}${V}}{${tx(rs[k])}${O}}=${tx(I)}${A}$`,
        diag: [...rs.map((v, j) => j === k ? null : { wert: U / v, text: `Du hast mit $R_${j + 1}$ gerechnet. Gefragt ist der Zweig mit $R_${k + 1}$.` }).filter(Boolean), { wert: rund(ig, 4), text: 'Das ist die Gesamtstromstärke aller Zweige zusammen, nicht die Stromstärke in diesem Zweig.' }] });
    } },
    { id: 'parallel_gesamt', erzeuge() {
      let n, rs, U, ig = null; for (let t = 0; t < 300 && ig === null; t++) { n = rnd.pick([2, 3]); rs = ziehe(n); U = rnd.pick(U_LISTE); if (rs.every(v => sauber(U / v, 3) && U / v >= 0.02)) ig = summe(rs.map(v => U / v)); }
      if (ig === null) return null; const s = schaltung('parallel', rs, U), is = rs.map(v => U / v);
      return zahlenAufgabe({ frage: 'Berechne die Gesamtstromstärke $I$ an der Quelle in A.', richtig: ig, einheit: 'A', hint: 'Berechne zuerst die Stromstärke in jedem Zweig. Die Stromstärken der Zweige addieren sich.', s, U, art: 'Iges',
        erk: `${is.map((v, i) => `$I_${i + 1}=\\dfrac{${tx(U)}${V}}{${tx(rs[i])}${O}}=${tx(v)}${A}$`).join(', ')}. Knotenregel: $I=${is.map((_, i) => `I_${i + 1}`).join('+')}=${is.map(v => tx(v) + A).join('+')}=${tx(ig)}${A}$`,
        diag: [{ wert: rund(U / summe(rs), 4), text: 'Es wurden die Widerstände addiert. Das gilt in der Reihenschaltung. In der Parallelschaltung addieren sich die Stromstärken der Zweige.' }, ...is.map((v, k) => ({ wert: v, text: `Das ist nur die Stromstärke im Zweig von $R_${k + 1}$. Die Gesamtstromstärke ist die Summe aller Zweigströme.` }))] });
    } },
    { id: 'parallel_spannung', erzeuge() {
      const n = rnd.pick([2, 3]), rs = ziehe(n), U = rnd.pick(U_LISTE), k = rnd.int(0, n - 1), s = schaltung('parallel', rs, U, { ziel: { id: 'R' + (k + 1), sym: `U${sub(k + 1)}` } });
      return zahlenAufgabe({ frage: `Welche Spannung liegt an $R_${k + 1}$ an? Gib sie in V an.`, richtig: U, einheit: 'V', tol: 0.02, hint: 'Wie viele Stellen gibt es, an denen der Strom die Quelle verlassen und wieder erreichen kann?', s, U, art: 'U', id: 'R' + (k + 1),
        erk: 'In der Parallelschaltung liegt an jedem Zweig die volle Spannung der Quelle an.',
        diag: [{ wert: rund(U / n, 3), text: 'In der Parallelschaltung teilt sich die Spannung nicht auf. Jeder Zweig liegt direkt an der Quelle.' }] });
    } },
    { id: 'parallel_rges', erzeuge() {
      let n, rs, U, ig, R = null; for (let t = 0; t < 300 && R === null; t++) { n = rnd.pick([2, 3]); rs = ziehe(n); U = rnd.pick(U_LISTE); if (rs.every(v => sauber(U / v, 3) && U / v >= 0.02)) { ig = summe(rs.map(v => U / v)); const r = U / ig; if (sauber(r, 1)) R = r; } }
      if (R === null) return null; const s = schaltung('parallel', rs, U);
      return zahlenAufgabe({ frage: `Die Gesamtstromstärke an der Quelle beträgt $${tx(ig)}${A}$. Berechne den Gesamtwiderstand $${RG}$ in $\\Omega$. (Zusatz)`, richtig: R, einheit: 'Ω', tol: 0.05, hint: 'Nutze die Definition $R=\\dfrac{U}{I}$ mit der Gesamtstromstärke.', s, U, art: 'Rges',
        erk: `$${RG}=\\dfrac{U}{I}=\\dfrac{${tx(U)}${V}}{${tx(ig)}${A}}=${tx(R)}${O}$. Das ist weniger als jeder einzelne Widerstand.`,
        diag: [{ wert: summe(rs), text: 'Die Widerstände wurden addiert. Das gilt in der Reihenschaltung, nicht in der Parallelschaltung.' }, { wert: rund(summe(rs) / n, 3), text: 'Der Mittelwert der Widerstände ist nicht der Gesamtwiderstand. Nutze $R=\\dfrac{U}{I}$ mit der Gesamtstromstärke.' }] });
    } },
    { id: 'gemischt_a', erzeuge() {
      let rs, U, w = null; for (let t = 0; t < 600 && w === null; t++) {
        rs = ziehe(3); U = rnd.pick(U_LISTE); const r23 = rs[1] * rs[2] / (rs[1] + rs[2]), rg = rs[0] + r23, I1 = U / rg, U1 = I1 * rs[0], U23 = U - U1, I2 = U23 / rs[1], I3 = U23 / rs[2];
        if (sauber(r23, 3) && sauber(I1, 3) && sauber(U1, 2) && sauber(U23, 2) && sauber(I2, 3) && sauber(I3, 3) && I1 >= 0.05 && I2 >= 0.02 && I3 >= 0.02) w = { r23, rg, I1, U1, U23, I2, I3 };
      }
      if (w === null) return null; const v = rnd.pick(['U1', 'U23', 'I2', 'I3', 'Rges']), vor = `Durch $R_1$ fließt die Stromstärke $${tx(w.I1)}${A}$. `;
      const T = {
        U1: { f: 'Berechne die Spannung $U_1$ an $R_1$ in V.', r: w.U1, e: 'V', ziel: { id: 'R1', sym: `U${sub(1)}` }, art: 'U', id: 'R1', h: 'Es gilt $U_1=R_1\\cdot I_1$.', erk: `$U_1=R_1\\cdot I_1=${tx(rs[0])}${O}\\cdot${tx(w.I1)}${A}=${tx(w.U1)}${V}$`, d: [{ wert: w.U1 + w.U23, text: 'Das ist die Gesamtspannung. Sie verteilt sich auf $R_1$ und die Parallelschaltung.' }, { wert: w.I1 * rs[1], text: 'Du hast mit $R_2$ gerechnet. $R_1$ hat die gesuchte Spannung.' }] },
        U23: { f: 'Welche Spannung liegt an $R_2$ (und ebenso an $R_3$) in V?', r: w.U23, e: 'V', ziel: { id: 'R2', sym: `U${sub(2)}` }, art: 'U', id: 'R2', h: 'Die Gesamtspannung teilt sich auf $R_1$ und die Parallelschaltung aus $R_2$ und $R_3$ auf.', erk: `$U_{23}=U-U_1=${tx(U)}${V}-${tx(w.U1)}${V}=${tx(w.U23)}${V}$, mit $U_1=R_1\\cdot I_1=${tx(w.U1)}${V}$. An $R_2$ und $R_3$ liegt dieselbe Spannung an.`, d: [{ wert: U, text: 'Das ist die Gesamtspannung. Ein Teil davon liegt schon an $R_1$.' }, { wert: w.U1, text: 'Das ist die Spannung an $R_1$, nicht an der Parallelschaltung.' }] },
        I2: { f: 'Berechne die Stromstärke $I_2$ durch $R_2$ in A.', r: w.I2, e: 'A', ziel: { id: 'R2', sym: `I${sub(2)}` }, art: 'I', id: 'R2', h: 'Berechne zuerst die Spannung an der Parallelschaltung: $U_{23}=U-U_1$.', erk: `$U_1=R_1\\cdot I_1=${tx(w.U1)}${V}$, $U_{23}=U-U_1=${tx(w.U23)}${V}$, also $I_2=\\dfrac{U_{23}}{R_2}=\\dfrac{${tx(w.U23)}${V}}{${tx(rs[1])}${O}}=${tx(w.I2)}${A}$`, d: [{ wert: w.I1, text: 'Das ist die Stromstärke vor der Verzweigung. Sie teilt sich auf $R_2$ und $R_3$ auf.' }, { wert: U / rs[1], text: 'Du hast die Gesamtspannung benutzt. An $R_2$ liegt nur die Spannung $U_{23}$ an.' }, { wert: w.I3, text: 'Das ist die Stromstärke durch $R_3$.' }] },
        I3: { f: 'Berechne die Stromstärke $I_3$ durch $R_3$ in A.', r: w.I3, e: 'A', ziel: { id: 'R3', sym: `I${sub(3)}` }, art: 'I', id: 'R3', h: 'Berechne zuerst die Spannung an der Parallelschaltung: $U_{23}=U-U_1$.', erk: `$U_1=R_1\\cdot I_1=${tx(w.U1)}${V}$, $U_{23}=U-U_1=${tx(w.U23)}${V}$, also $I_3=\\dfrac{U_{23}}{R_3}=\\dfrac{${tx(w.U23)}${V}}{${tx(rs[2])}${O}}=${tx(w.I3)}${A}$`, d: [{ wert: w.I1, text: 'Das ist die Stromstärke vor der Verzweigung. Sie teilt sich auf $R_2$ und $R_3$ auf.' }, { wert: U / rs[2], text: 'Du hast die Gesamtspannung benutzt. An $R_3$ liegt nur die Spannung $U_{23}$ an.' }, { wert: w.I2, text: 'Das ist die Stromstärke durch $R_2$.' }] },
        Rges: { f: `Berechne den Gesamtwiderstand der ganzen Schaltung aus $U$ und $I_1$ in $\\Omega$. (Zusatz)`, r: w.rg, e: 'Ω', art: 'Rges', h: 'Nutze $R=\\dfrac{U}{I}$. Durch $R_1$ fließt die Gesamtstromstärke.', erk: `$${RG}=\\dfrac{U}{I_1}=\\dfrac{${tx(U)}${V}}{${tx(w.I1)}${A}}=${tx(w.rg)}${O}$`, d: [{ wert: summe(rs), text: 'Es wurden alle Widerstände addiert. Das gilt nur in der Reihenschaltung.' }] }
      }[v];
      const s = schaltung('gemischtA', rs, U, { ziel: T.ziel });
      return zahlenAufgabe({ frage: vor + T.f, richtig: T.r, einheit: T.e, tol: T.e === 'V' ? tol(T.r, 0.005, 0.02) : v === 'Rges' ? 0.05 : tol(T.r), hint: T.h, s, U, art: T.art, id: T.id, erk: T.erk, diag: T.d });
    } },
    { id: 'gemischt_b', erzeuge() {
      let rs, U, w = null; for (let t = 0; t < 600 && w === null; t++) {
        rs = ziehe(3); U = rnd.pick(U_LISTE); const r23 = rs[1] + rs[2], I1 = U / rs[0], I23 = U / r23, U2 = I23 * rs[1], ig = I1 + I23;
        if (sauber(I1, 3) && sauber(I23, 3) && sauber(U2, 2) && sauber(ig, 3) && I1 >= 0.02 && I23 >= 0.02) w = { r23, I1, I23, U2, ig };
      }
      if (w === null) return null; const v = rnd.pick(['I1', 'I23', 'U2', 'Iges']);
      const T = {
        I1: { f: 'Welche Stromstärke fließt durch $R_1$? Gib sie in A an.', r: w.I1, e: 'A', ziel: { id: 'R1', sym: `I${sub(1)}` }, art: 'I', id: 'R1', h: 'Der Zweig mit $R_1$ liegt direkt an der Quelle.', erk: `$I_1=\\dfrac{U}{R_1}=\\dfrac{${tx(U)}${V}}{${tx(rs[0])}${O}}=${tx(w.I1)}${A}$`, d: [{ wert: w.I23, text: 'Das ist die Stromstärke im anderen Zweig (mit $R_2$ und $R_3$).' }, { wert: w.ig, text: 'Das ist die Gesamtstromstärke beider Zweige.' }] },
        I23: { f: 'Welche Stromstärke fließt durch $R_2$? Gib sie in A an.', r: w.I23, e: 'A', ziel: { id: 'R2', sym: `I${sub(2)}` }, art: 'I', id: 'R2', h: '$R_2$ und $R_3$ liegen in Reihe in einem Zweig. Dieser Zweig liegt an der Spannung $U$.', erk: `Im Zweig liegen $R_2$ und $R_3$ in Reihe: $R_{23}=R_2+R_3=${tx(w.r23)}${O}$. Also $I_2=\\dfrac{U}{R_{23}}=\\dfrac{${tx(U)}${V}}{${tx(w.r23)}${O}}=${tx(w.I23)}${A}$`, d: [{ wert: U / rs[1], text: 'Du hast nur $R_2$ benutzt. In diesem Zweig fließt der Strom auch durch $R_3$.' }, { wert: w.I1, text: 'Das ist die Stromstärke im Zweig mit $R_1$.' }, { wert: w.ig, text: 'Das ist die Gesamtstromstärke beider Zweige.' }] },
        U2: { f: 'Welche Spannung liegt an $R_2$ an? Gib sie in V an.', r: w.U2, e: 'V', ziel: { id: 'R2', sym: `U${sub(2)}` }, art: 'U', id: 'R2', h: 'Berechne zuerst die Stromstärke im Zweig mit $R_2$ und $R_3$.', erk: `$I_2=\\dfrac{U}{R_2+R_3}=\\dfrac{${tx(U)}${V}}{${tx(w.r23)}${O}}=${tx(w.I23)}${A}$, also $U_2=R_2\\cdot I_2=${tx(rs[1])}${O}\\cdot${tx(w.I23)}${A}=${tx(w.U2)}${V}$`, d: [{ wert: U, text: 'Das ist die Spannung am ganzen Zweig. Sie verteilt sich auf $R_2$ und $R_3$.' }, { wert: rund(U / 2, 3), text: 'Die Spannung teilt sich im Verhältnis der Widerstände auf, nicht gleichmäßig.' }] },
        Iges: { f: 'Berechne die Gesamtstromstärke $I$ an der Quelle in A.', r: w.ig, e: 'A', art: 'Iges', h: 'Berechne die Stromstärke in beiden Zweigen. Sie addieren sich.', erk: `$I_1=\\dfrac{U}{R_1}=${tx(w.I1)}${A}$ und $I_2=\\dfrac{U}{R_2+R_3}=${tx(w.I23)}${A}$, zusammen $I=${tx(w.I1)}${A}+${tx(w.I23)}${A}=${tx(w.ig)}${A}$`, d: [{ wert: w.I1, text: 'Das ist nur der Zweig mit $R_1$.' }, { wert: w.I23, text: 'Das ist nur der Zweig mit $R_2$ und $R_3$.' }] }
      }[v];
      const s = schaltung('gemischtB', rs, U, { ziel: T.ziel });
      return zahlenAufgabe({ frage: T.f, richtig: T.r, einheit: T.e, tol: T.e === 'V' ? tol(T.r, 0.005, 0.02) : tol(T.r), hint: T.h, s, U, art: T.art, id: T.id, erk: T.erk, diag: T.d });
    } },
    { id: 'beziehung', erzeuge() {
      const art = rnd.pick(['S', 'P']), gr = rnd.pick(['U', 'I']), n = rnd.pick([2, 3]), rs = ziehe(n), U = rnd.pick(U_LISTE), idx = [...Array(n).keys()].map(i => i + 1);
      const rel = { 'S|U': `U=${idx.map(i => `U_${i}`).join('+')}`, 'S|I': `I=${idx.map(i => `I_${i}`).join('=')}`, 'P|U': `U=${idx.map(i => `U_${i}`).join('=')}`, 'P|I': `I=${idx.map(i => `I_${i}`).join('+')}` };
      const erkl = { 'S|U': 'In der Reihenschaltung teilt sich die Spannung auf: Die Teilspannungen ergeben zusammen die Gesamtspannung.', 'S|I': 'Der Stromkreis ist unverzweigt, deshalb ist die Stromstärke an allen Stellen gleich.', 'P|U': 'Jeder Zweig liegt direkt an der Quelle, deshalb liegt an allen Widerständen dieselbe Spannung an.', 'P|I': 'An der Verzweigung teilt sich der Strom auf: Die Stromstärken der Zweige ergeben zusammen die Gesamtstromstärke.' };
      const ARTN = { S: 'Reihenschaltung', P: 'Parallelschaltung' }, GRN = { U: 'Spannungen', I: 'Stromstärken' }, key = `${art}|${gr}`;
      const falsch = Object.keys(rel).filter(k => k !== key), s = schaltung(art === 'S' ? 'reihe' : 'parallel', rs, U);
      return { typ: 'auswahl', frage: `In dieser ${ARTN[art]} mit ${n} Widerständen: Welche Beziehung gilt für die ${GRN[gr]}?`, optionen: [key, ...falsch].map(k => `$${rel[k]}$`), richtig: 0,
        optionHinweise: ['', ...falsch.map(k => { const [a2, g2] = k.split('|'); return a2 === art ? `Das gilt für die ${GRN[g2]}, nicht für die ${GRN[gr]}. Gefragt sind die ${GRN[gr]}.` : g2 === gr ? `Diese Beziehung gilt in der ${ARTN[a2]}, nicht in der ${ARTN[art]}.` : `Diese Beziehung gehört zur ${ARTN[a2]} und gilt für die ${GRN[g2]}.`; })],
        erklaerung: erkl[key], bild: s.bild, bildAlt: s.bildAlt };
    } }
  ];
  LernLab.generatoren = G;
})();
