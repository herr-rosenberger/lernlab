// Aufgabengenerator für „Kennlinien deuten“: zufällige Kennlinien (ohmscher Widerstand, Glühlampe, steiler werdende Kurve, Messpunkte).
// Jede Aufgabe zeichnet ihr Diagramm neu (js/diagramm.js). Gefragte Werte liegen auf Gitterlinien, die Lösung wird aus derselben Funktion berechnet, die gezeichnet wird.
(() => {
  const { rnd, rund, sauber, z, tx, bereinige } = LernLab.gen, D = LernLab.diagramm;
  const V = '\\,\\mathrm{V}', A = '\\,\\mathrm{A}', O = '\\,\\Omega', NAMEN = ['A', 'B', 'C', 'D'];
  const GITTER = [[0.1, 0.02, 0.01], [0.12, 0.02, 0.01], [0.2, 0.05, 0.01], [0.3, 0.05, 0.01], [0.5, 0.1, 0.02], [0.6, 0.1, 0.02], [1, 0.2, 0.05]];
  const waehleY = imax => { const g = GITTER.find(x => x[0] >= imax * 1.05); return g ? { ymax: g[0], ys: g[1], ym: g[2] } : null; };
  const BASIS_F = D.pchip([0, 1, 2, 3, 4, 5, 6], [0, 0.03, 0.05, 0.066, 0.08, 0.091, 0.1]);
  const viel = (v, ym) => Math.abs(v / ym - Math.round(v / ym)) < 1e-6;
  const mk = (art, f, xmax, xs, xm, imax, extra) => { const g = waehleY(imax); return g ? { art, f, xmax, xs, xm, g, ...extra } : null; };
  const ohm = R => mk('ohm', u => u / R, 10, 2, 1, 10 / R, { R });
  const lampe = (k, m) => mk('lampe', u => k * BASIS_F(u / m), 6 * m, m, m / 2, k * 0.1, { k, m });
  const steil = a => mk('steil', u => a * u * u, 10, 2, 1, a * 100, { a });
  const kaestchen = b => `Ein kleines Kästchen entspricht waagerecht ${z(b.xm)} V und senkrecht ${z(b.g.ym)} A.`;
  const bild = (b, name, punktText, o = {}) => ({ bild: D.datauri(D.svg({ xmax: b.xmax, ymax: b.g.ymax, xs: b.xs, ys: b.g.ys, xm: b.xm, ym: b.g.ym, kurven: o.kurven || (o.punkte ? [] : [{ f: b.f }]), punkte: o.punkte || [] })),   // bei Messpunkten keine Kurve zeichnen
    bildAlt: `${o.punkte ? 'Messpunkte' : o.kurven ? 'Zwei Kennlinien' : 'Kennlinie von Bauteil ' + name} im I-U-Diagramm. Waagerecht U in V von 0 bis ${z(b.xmax)}, senkrecht I in A von 0 bis ${z(b.g.ymax)}.`, bildText: punktText });
  const pts = (f, us) => us.map(u => `(${z(u)} V | ${z(rund(f(u), 4))} A)`).join(', ');
  const zahl = o => ({ typ: 'zahl', frage: o.frage, richtig: rund(o.richtig, 6), toleranz: o.tol, einheit: o.einheit, hinweis: o.hint, erklaerung: o.erk, ...(o.bild || {}), diagnosen: bereinige(rund(o.richtig, 6), o.tol, o.diag || []) });
  const kurvenText = (b, name) => `Die Kennlinie von Bauteil ${name} verläuft durch die Punkte ${pts(b.f, b.art === 'lampe' ? [0, 1, 2, 3, 4, 5, 6].map(x => x * b.m) : b.art === 'steil' ? [0, 2, 4, 5, 6, 8, 10] : [0, 2, 4, 6, 8, 10])}.`;
  const R_OHM = [20, 25, 40, 50, 100];
  const gueltigeU = b => [2, 3, 4, 5, 6, 7, 8, 9].filter(u => viel(b.f(u), b.g.ym));

  // Antwortoptionen zur Form einer Kennlinie
  const FORMEN = { ohm: 'Einen ohmschen Widerstand: I ist proportional zu U.', zu: 'Ein Bauteil, dessen Widerstand mit wachsender Spannung zunimmt.', ab: 'Ein Bauteil, dessen Widerstand mit wachsender Spannung abnimmt.', schwelle: 'Ein Bauteil, durch das erst ab einer bestimmten Spannung Strom fließt.' };
  const FORM_HINT = {
    ohm: { zu: 'Würde der Widerstand wachsen, würde die Kennlinie flacher werden. Hier ist sie eine Gerade durch den Ursprung.', ab: 'Würde der Widerstand sinken, würde die Kennlinie steiler werden. Hier ist sie eine Gerade durch den Ursprung.', schwelle: 'Hier fließt schon bei kleinen Spannungen Strom, die Kennlinie beginnt im Ursprung.' },
    lampe: { ohm: 'Bei einem ohmschen Widerstand wäre die Kennlinie eine Gerade durch den Ursprung. Hier wird die Kurve flacher.', ab: 'Wird die Kurve flacher, wächst I langsamer als U. Dann nimmt $R=\\dfrac{U}{I}$ zu, nicht ab.', schwelle: 'Hier fließt schon bei kleinen Spannungen Strom, die Kennlinie beginnt im Ursprung.' },
    steil: { ohm: 'Bei einem ohmschen Widerstand wäre die Kennlinie eine Gerade. Hier wird die Kurve steiler.', zu: 'Wird die Kurve steiler, wächst I schneller als U. Dann nimmt $R=\\dfrac{U}{I}$ ab, nicht zu.', schwelle: 'Hier fließt schon bei kleinen Spannungen Strom, die Kennlinie beginnt im Ursprung.' }
  };
  const FORM_ERK = { ohm: 'Die Kennlinie ist eine Gerade durch den Ursprung. Verdoppelt man $U$, verdoppelt sich $I$. Der Quotient $R=\\dfrac{U}{I}$ ist konstant.', lampe: 'Die Kennlinie ist keine Gerade und wird flacher: $I$ wächst langsamer als $U$, also wächst $R=\\dfrac{U}{I}$. So verhält sich zum Beispiel eine Glühlampe.', steil: 'Die Kennlinie wird steiler: $I$ wächst schneller als $U$, also sinkt $R=\\dfrac{U}{I}$. Das Bauteil ist kein ohmscher Widerstand.' };
  const richtigKey = { ohm: 'ohm', lampe: 'zu', steil: 'ab' };

  const G = [
    { id: 'form', erzeuge() {
      const art = rnd.pick(['ohm', 'lampe', 'steil']), b = art === 'ohm' ? ohm(rnd.pick(R_OHM)) : art === 'lampe' ? lampe(rnd.pick([1, 2]), rnd.pick([1, 2])) : steil(rnd.pick([0.002, 0.004, 0.008])); if (!b) return null;
      const name = rnd.pick(NAMEN), r = richtigKey[art], falsch = Object.keys(FORMEN).filter(k => k !== r);
      return { typ: 'auswahl', frage: `Was zeigt die Kennlinie von Bauteil ${name}?`, optionen: [r, ...falsch].map(k => FORMEN[k]), richtig: 0, optionHinweise: ['', ...falsch.map(k => FORM_HINT[art][k])], erklaerung: FORM_ERK[art], ...bild(b, name, kurvenText(b, name)) };
    } },
    { id: 'ablesen_i', erzeuge() {
      const b = ohm(rnd.pick(R_OHM)); if (!b) return null; const us = gueltigeU(b); if (!us.length) return null; const u = rnd.pick(us), i = rund(b.f(u), 4), name = rnd.pick(NAMEN);
      return zahl({ frage: `Wie groß ist die Stromstärke von Bauteil ${name} bei $${tx(u)}${V}$? Gib sie in A an.`, richtig: i, einheit: 'A', tol: b.g.ym, hint: kaestchen(b) + ' Gehe von der Spannung senkrecht nach oben bis zur Kennlinie.',
        erk: `Man liest an der Kennlinie bei $${tx(u)}${V}$ den Wert $${tx(i)}${A}$ ab.`, diag: [{ wert: u, text: 'Das ist die Spannung. Gesucht ist die Stromstärke, sie steht auf der senkrechten Achse.' }, { wert: b.R, text: 'Das ist der Widerstand $R=\\dfrac{U}{I}$, nicht die Stromstärke.' }], bild: bild(b, name, kurvenText(b, name)) });
    } },
    { id: 'ablesen_u', erzeuge() {
      const b = ohm(rnd.pick(R_OHM)); if (!b) return null; const us = gueltigeU(b); if (!us.length) return null; const u = rnd.pick(us), i = rund(b.f(u), 4), name = rnd.pick(NAMEN);
      return zahl({ frage: `Bei welcher Spannung fließen durch Bauteil ${name} $${tx(i)}${A}$? Gib sie in V an.`, richtig: u, einheit: 'V', tol: 0.35, hint: kaestchen(b) + ' Gehe von der Stromstärke waagerecht bis zur Kennlinie.',
        erk: `Bei $${tx(i)}${A}$ liest man an der Kennlinie $${tx(u)}${V}$ ab.`, diag: [{ wert: i, text: 'Das ist die Stromstärke. Gesucht ist die Spannung, sie steht auf der waagerechten Achse.' }, { wert: b.R, text: 'Das ist der Widerstand, nicht die gesuchte Spannung.' }], bild: bild(b, name, kurvenText(b, name)) });
    } },
    { id: 'widerstand_ohm', erzeuge() {
      const b = ohm(rnd.pick(R_OHM)); if (!b) return null; const us = gueltigeU(b); if (!us.length) return null; const u = rnd.pick(us), i = rund(b.f(u), 4), name = rnd.pick(NAMEN), tl = Math.max(0.5, b.R * 0.05);
      return zahl({ frage: `Berechne den Widerstand von Bauteil ${name} aus dem Wert bei $${tx(u)}${V}$. Gib ihn in $\\Omega$ an.`, richtig: b.R, einheit: 'Ω', tol: tl, hint: 'Lies zuerst bei dieser Spannung die Stromstärke ab. ' + kaestchen(b),
        erk: `Bei $${tx(u)}${V}$ liest man $${tx(i)}${A}$ ab. $R=\\dfrac{U}{I}=\\dfrac{${tx(u)}${V}}{${tx(i)}${A}}=${tx(b.R)}${O}$`, diag: [{ wert: rund(i / u, 4), text: 'Die Gleichung wurde umgedreht. Der Widerstand ist die Spannung geteilt durch die Stromstärke: $R=\\dfrac{U}{I}$.' }, { wert: i, text: 'Das ist die abgelesene Stromstärke, noch nicht der Widerstand.' }, { wert: u, text: 'Das ist die Spannung. Teile sie durch die abgelesene Stromstärke.' }], bild: bild(b, name, kurvenText(b, name)) });
    } },
    { id: 'widerstand_nicht_ohm', erzeuge() {
      const lamp = rnd.zufall() < 0.6; let b, u; if (lamp) { b = lampe(rnd.pick([1, 2]), rnd.pick([1, 2])); if (!b) return null; u = rnd.pick([2, 4, 6]) * b.m; } else { b = steil(rnd.pick([0.002, 0.004, 0.008])); if (!b) return null; u = rnd.pick([5, 10]); }
      const i = rund(b.f(u), 4); if (!viel(i, b.g.ym)) return null; const R = rund(u / i, 3), name = rnd.pick(NAMEN);
      return zahl({ frage: `Berechne den Widerstand von Bauteil ${name} bei $${tx(u)}${V}$. Gib ihn in $\\Omega$ an.`, richtig: R, einheit: 'Ω', tol: Math.max(0.6, R * 0.05), hint: 'Lies bei dieser Spannung die Stromstärke ab. ' + kaestchen(b),
        erk: `Bei $${tx(u)}${V}$ liest man $${tx(i)}${A}$ ab. $R=\\dfrac{U}{I}=\\dfrac{${tx(u)}${V}}{${tx(i)}${A}}=${tx(R)}${O}$. Bei anderen Spannungen ergibt sich ein anderer Wert, das Bauteil ist nicht ohmsch.`,
        diag: [{ wert: rund(i / u, 4), text: 'Die Gleichung wurde umgedreht. Es gilt $R=\\dfrac{U}{I}$.' }, { wert: i, text: 'Das ist die abgelesene Stromstärke, noch nicht der Widerstand.' }, { wert: u, text: 'Das ist die Spannung. Teile sie durch die abgelesene Stromstärke.' }], bild: bild(b, name, kurvenText(b, name)) });
    } },
    { id: 'vergleich_r', erzeuge() {
      const rs = rnd.mische(R_OHM).slice(0, 2); const b1 = ohm(rs[0]), b2 = ohm(rs[1]); const g = waehleY(Math.max(10 / rs[0], 10 / rs[1])); if (!g) return null;
      const i1 = 10 / rs[0], i2 = 10 / rs[1]; if (!viel(i1, g.ym) || !viel(i2, g.ym)) return null;
      const gg = g, b = { xmax: 10, xs: 2, xm: 1, g: gg, f: u => u / rs[0] }, k = rnd.int(1, 2), R = rs[k - 1], I = 10 / R;
      const bb = bild(b, '', `Kennlinie 1 verläuft durch ${pts(u => u / rs[0], [0, 4, 8, 10])}. Kennlinie 2 verläuft durch ${pts(u => u / rs[1], [0, 5, 10])}.`, { kurven: [{ f: u => u / rs[0], label: '1' }, { f: u => u / rs[1], farbe: D.A2, gestrichelt: true, label: '2' }] });
      return zahl({ frage: `Berechne den Widerstand von Bauteil ${k} (${k === 1 ? 'durchgezogen' : 'gestrichelt'}) aus dem Wert bei $10${V}$. Gib ihn in $\\Omega$ an.`, richtig: R, einheit: 'Ω', tol: Math.max(0.5, R * 0.05), hint: kaestchen(b),
        erk: `Bei $10${V}$ liest man $${tx(I)}${A}$ ab. $R_${k}=\\dfrac{U}{I}=\\dfrac{10${V}}{${tx(I)}${A}}=${tx(R)}${O}$`, diag: [{ wert: rund(I / 10, 4), text: 'Die Gleichung wurde umgedreht. Es gilt $R=\\dfrac{U}{I}$.' }, { wert: I, text: 'Das ist die abgelesene Stromstärke, noch nicht der Widerstand.' }, { wert: rs[2 - k], text: `Das ist der Widerstand des anderen Bauteils. Du hast die falsche Kennlinie abgelesen.` }], bild: bb });
    } },
    { id: 'vergleich_wahl', erzeuge() {
      const rs = rnd.mische(R_OHM).slice(0, 2).sort((a, c) => a - c), g = waehleY(10 / rs[0]); if (!g) return null;
      const flach = rnd.int(1, 2), R1 = flach === 1 ? rs[1] : rs[0], R2 = flach === 1 ? rs[0] : rs[1], gg = g;
      const b = { xmax: 10, xs: 2, xm: 1, g: gg, f: u => u / R1 }, nm = ['Kennlinie 1 (durchgezogen)', 'Kennlinie 2 (gestrichelt)'], r = flach - 1, a = 1 - r;
      const bb = bild(b, '', `Kennlinie 1 verläuft durch ${pts(u => u / R1, [0, 4, 8, 10])}. Kennlinie 2 verläuft durch ${pts(u => u / R2, [0, 5, 10])}.`, { kurven: [{ f: u => u / R1, label: '1' }, { f: u => u / R2, farbe: D.A2, gestrichelt: true, label: '2' }] });
      return { typ: 'auswahl', frage: 'Welche der beiden Kennlinien gehört zum Bauteil mit dem größeren Widerstand?', optionen: [`${nm[r]}: Bei gleicher Spannung fließt weniger Strom.`, `${nm[a]}: Sie ist steiler.`, 'Beide, denn die Widerstände sind gleich.', 'Das lässt sich nur mit einer dritten Kennlinie sagen.'],
        optionHinweise: ['', 'Je steiler die Kennlinie, desto kleiner der Widerstand: Bei gleicher Spannung fließt mehr Strom.', 'Bei gleicher Spannung fließt unterschiedlich viel Strom, also sind die Widerstände verschieden.', 'Die beiden Kennlinien reichen für den Vergleich aus: Lies bei gleicher Spannung die Stromstärken ab.'], richtig: 0,
        erklaerung: `Bei gleicher Spannung fließt durch das Bauteil der ${nm[r].split(' ')[0]} ${nm[r].split(' ')[1]} weniger Strom, also ist sein Widerstand größer. Je flacher die Kennlinie, desto größer der Widerstand.`, ...bb };
    } },
    { id: 'messpunkte_form', erzeuge() {
      const ohmisch = rnd.zufall() < 0.5, b = ohmisch ? ohm(rnd.pick(R_OHM)) : lampe(rnd.pick([1, 2]), rnd.pick([1, 2])); if (!b) return null;
      const us = ohmisch ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] : [0.5, 1, 2, 3, 4, 5, 6].map(x => x * b.m), punkte = us.map(u => [u, Math.max(0.001, rund(b.f(u) * (1 + (rnd.zufall() * 2 - 1) * 0.03), 3))]);
      const richtig = ohmisch ? 'Die Punkte liegen nahe an einer Geraden durch den Ursprung. Die kleinen Abweichungen sind Messungenauigkeiten, es ist ein ohmscher Widerstand.' : 'Die Punkte folgen einer Kurve, die flacher wird. Der Widerstand wächst mit der Spannung, das Bauteil ist nicht ohmsch.';
      const falsch = ohmisch ? ['Es ist kein ohmscher Widerstand, weil die Punkte nicht genau auf einer Linie liegen.', 'Der Widerstand wird mit wachsender Spannung kleiner.', 'Aus den Messpunkten lässt sich nichts schließen.'] : ['Die Punkte liegen nahe an einer Geraden durch den Ursprung, es ist ein ohmscher Widerstand.', 'Der Widerstand wird mit wachsender Spannung kleiner.', 'Aus den Messpunkten lässt sich nichts schließen.'];
      const hin = ohmisch ? ['Jede Messung hat kleine Abweichungen. Entscheidend ist der Gesamtverlauf: Die Punkte folgen einer Ursprungsgeraden.', 'Wenn der Widerstand sänke, würden die Punkte immer steiler ansteigen. Hier steigen sie gleichmäßig.', 'Doch: Der Gesamtverlauf der Punkte zeigt, ob sie zu einer Geraden durch den Ursprung gehören.'] : ['Bei einer Geraden würde die Steigung gleich bleiben. Hier nimmt sie ab, die Punkte werden flacher.', 'Werden die Punkte flacher, wächst I langsamer als U. Dann nimmt $R=\\dfrac{U}{I}$ zu, nicht ab.', 'Doch: Der Verlauf der Punkte zeigt, dass es keine Gerade ist.'];
      const name = rnd.pick(NAMEN);
      return { typ: 'auswahl', frage: 'Wie verlaufen die Messpunkte, und was bedeutet das?', optionen: [richtig, ...falsch], optionHinweise: ['', ...hin], richtig: 0, erklaerung: ohmisch ? 'Die Stromstärke wächst im gleichen Verhältnis wie die Spannung, der Quotient $\\dfrac{U}{I}$ bleibt (bis auf Messungenauigkeiten) gleich.' : FORM_ERK.lampe,
        ...bild(b, name, `Die Messpunkte (U | I) sind: ${punkte.map(([u, i]) => `(${z(u)} V | ${z(i)} A)`).join(', ')}.`, { punkte }) };
    } },
    { id: 'messpunkte_r', erzeuge() {
      const b = ohm(rnd.pick(R_OHM)); if (!b) return null; const g = waehleY(b.f(10) * 1.08); if (!g) return null; b.g = g;
      const punkte = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(u => [u, rund(b.f(u) * (1 + (rnd.zufall() * 2 - 1) * 0.03), 3)]);
      return zahl({ frage: 'Schätze den Widerstand des Bauteils aus den Messpunkten. Gib ihn in $\\Omega$ an.', richtig: b.R, einheit: 'Ω', tol: Math.max(1, b.R * 0.08), hint: 'Wähle einen Punkt, der gut auf der Geraden liegt, oder lege die Gerade gedanklich durch den Ursprung. ' + kaestchen(b),
        erk: `Die Punkte liegen nahe an der Ursprungsgeraden durch $(10${V}\\,|\\,${tx(rund(b.f(10), 3))}${A})$. Daraus folgt $R=\\dfrac{10${V}}{${tx(rund(b.f(10), 3))}${A}}=${tx(b.R)}${O}$. Einzelne Punkte weichen etwas ab, deshalb ist das ein Schätzwert.`,
        diag: [{ wert: rund(1 / b.R, 4), text: 'Die Gleichung wurde umgedreht. Es gilt $R=\\dfrac{U}{I}$.' }], bild: bild(b, '', `Die Messpunkte (U | I) sind: ${punkte.map(([u, i]) => `(${z(u)} V | ${z(i)} A)`).join(', ')}.`, { punkte }) });
    } },
    { id: 'wertepaare', erzeuge() {
      const R0 = rnd.pick([20, 25, 40, 50, 100]), U1 = rnd.pick([2, 3, 4]), k = rnd.pick([2, 2.5, 3]), U2 = rund(U1 * k, 1), I1 = rund(U1 / R0, 3), I2 = rund(U2 / R0, 3);
      if (!sauber(U1 / R0, 3) || !sauber(U2 / R0, 3) || !sauber(U2, 1)) return null;
      const ohmisch = rnd.zufall() < 0.5, I2m = ohmisch ? I2 : rund(I2 * rnd.pick([0.8, 1.25, 1.5]), 3), Ra = rund(U1 / I1, 2), Rb = rund(U2 / I2m, 2);
      if (!ohmisch && Math.abs(Ra - Rb) < 1) return null;
      const m = `Bei einem Bauteil fließen bei $${tx(U1)}${V}$ genau $${tx(I1)}${A}$ und bei $${tx(U2)}${V}$ genau $${tx(I2m)}${A}$. Kann es ein ohmscher Widerstand sein?`;
      if (ohmisch) return { typ: 'auswahl', frage: m, optionen: [`Ja, es spricht nichts dagegen: Bei beiden Messungen ergibt sich $R=${tx(Ra)}${O}$.`, 'Nein, denn die Stromstärke ist bei der größeren Spannung größer.', 'Nein, denn die Stromstärke ist bei beiden Messungen gleich groß.', 'Das lässt sich nicht beurteilen.'],
        optionHinweise: ['', 'Bei einem ohmschen Widerstand wächst die Stromstärke mit der Spannung. Entscheidend ist, dass $R=\\dfrac{U}{I}$ gleich bleibt.', 'Die Stromstärken sind verschieden. Prüfe $R=\\dfrac{U}{I}$ bei beiden Messungen.', 'Doch: Berechne $R=\\dfrac{U}{I}$ für beide Messungen und vergleiche.'], richtig: 0,
        erklaerung: `$\\dfrac{${tx(U1)}${V}}{${tx(I1)}${A}}=${tx(Ra)}${O}$ und $\\dfrac{${tx(U2)}${V}}{${tx(I2m)}${A}}=${tx(Rb)}${O}$. Beide Werte sind gleich, das passt zu einem ohmschen Widerstand.` };
      return { typ: 'auswahl', frage: m, optionen: [`Nein: Bei $${tx(U1)}${V}$ ist $R=${tx(Ra)}${O}$, bei $${tx(U2)}${V}$ ist $R=${tx(Rb)}${O}$. Der Widerstand ist nicht konstant.`, 'Ja, denn die Stromstärke wird größer, wenn die Spannung größer wird.', `Ja, denn $R$ ist bei beiden Messungen gleich groß.`, 'Das lässt sich nicht beurteilen.'],
        optionHinweise: ['', 'Das reicht nicht: Auch bei einer Glühlampe wächst I mit U. Entscheidend ist, ob $R=\\dfrac{U}{I}$ gleich bleibt.', `Rechne nach: Bei der ersten Messung ist $R=${tx(Ra)}${O}$, bei der zweiten $R=${tx(Rb)}${O}$.`, 'Doch: Berechne $R=\\dfrac{U}{I}$ für beide Messungen und vergleiche.'], richtig: 0,
        erklaerung: `$\\dfrac{${tx(U1)}${V}}{${tx(I1)}${A}}=${tx(Ra)}${O}$ und $\\dfrac{${tx(U2)}${V}}{${tx(I2m)}${A}}=${tx(Rb)}${O}$. Bei einem ohmschen Widerstand müssten beide Werte gleich sein.` };
    } },
    { id: 'proportional', erzeuge() {
      let U1, I1, k, ok = false; for (let n = 0; n < 300 && !ok; n++) { U1 = rnd.pick([2, 3, 4, 5, 6]); I1 = rnd.pick([0.04, 0.05, 0.06, 0.08, 0.1, 0.12, 0.15, 0.2]); k = rnd.pick([1.5, 2, 2.5, 3, 4]); ok = sauber(U1 * k, 1) && sauber(I1 * k, 3); }
      const U2 = rund(U1 * k, 1), I2 = rund(I1 * k, 3), R = rund(U1 / I1, 1);
      return zahl({ frage: `Durch einen ohmschen Widerstand fließen bei $${tx(U1)}${V}$ genau $${tx(I1)}${A}$. Welche Stromstärke fließt bei $${tx(U2)}${V}$? Gib sie in A an.`, richtig: I2, einheit: 'A', tol: Math.max(I2 * 0.005, 0.0005), hint: 'Bei einem ohmschen Widerstand ist $I$ proportional zu $U$.',
        erk: `Die Spannung wird um den Faktor ${tx(k)} größer, also auch die Stromstärke: $I=${tx(k)}\\cdot${tx(I1)}${A}=${tx(I2)}${A}$.`, diag: [{ wert: rund(I1 / k, 4), text: 'Bei einem ohmschen Widerstand wächst die Stromstärke mit der Spannung (proportional), sie sinkt nicht.' }, { wert: rund(I1 + (U2 - U1), 4), text: 'Die Stromstärke wächst nicht um denselben Betrag wie die Spannung, sondern um denselben Faktor.' }, { wert: R, text: 'Das ist der Widerstand, nicht die gesuchte Stromstärke.' }] });
    } }
  ];
  LernLab.generatoren = G;
})();
