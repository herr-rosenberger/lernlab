(() => {
  const { $, fmt, reiter, auftraege, achsen, schrift } = LernLab.labor, rad = g => g * Math.PI / 180; let tab = 'bragg';

  // ---------- 1 Bragg ----------
  const KR = [['Lithiumfluorid', 201], ['Natriumchlorid (Kochsalz)', 282], ['Graphit', 335], ['Unbekannter Kristall X', 304]];
  $('kr').innerHTML = KR.map((k, i) => `<option value="${i}">${k[0]}${i < 3 ? ` (d = ${k[1]} pm)` : ''}</option>`).join('');
  const P1 = LernLab.plot($('kurve'), 800, 330);
  // Interferenz von N Netzebenen
  const inten = (t, d, la, N = 14) => { const x = 2 * Math.PI * d * Math.sin(rad(t)) / la, s = Math.sin(x); return Math.abs(s) < 1e-6 ? 1 : (Math.sin(N * x) / (N * s)) ** 2; };
  function bragg() {
    const [name, d] = KR[+$('kr').value], la = +$('la').value, t = +$('gw').value, geh = +$('kr').value === 3;
    $('laO').textContent = la + ' pm'; $('gwO').textContent = fmt(t, 1) + '°';
    const D = d * 0.3, si = Math.sin(rad(t)), co = Math.cos(rad(t)), x0 = 390, y0 = 95, y1 = y0 + D, L = 330, delta = 2 * d * si, k = delta / la, kr = Math.round(k), I = inten(t, d, la);
    const strahl = (y, f) => `<path d="M${x0 - L * co} ${y - L * si}L${x0} ${y}L${x0 + L * co} ${y - L * si}" stroke="${f}" stroke-width="2.5" fill="none"/>`;
    const F1 = [x0 - D * si * co, y1 - D * si * si], F2 = [x0 + D * si * co, y1 - D * si * si];
    let atome = ''; for (let r = 0; r < 3; r++) { atome += `<line x1="40" x2="740" y1="${y0 + r * D}" y2="${y0 + r * D}" stroke="var(--line)" stroke-width="2"/>`; for (let i = -4; i <= 4; i++) atome += `<circle cx="${x0 + i * 85}" cy="${y0 + r * D}" r="7" fill="var(--muted)"/>`; }
    $('kristall').innerHTML = `<svg viewBox="0 0 780 320" role="img" aria-label="Zwei parallele Strahlen werden an benachbarten Netzebenen reflektiert. Gangunterschied ${fmt(k, 2)} Wellenlängen."><g>${atome}${strahl(y0, 'var(--accent)')}${strahl(y1, 'var(--accent)')}
      <path d="M${x0} ${y0}L${F1}M${x0} ${y0}L${F2}" stroke="var(--text)" stroke-width="1.5" stroke-dasharray="5 4"/><path d="M${F1}L${x0} ${y1}L${F2}" stroke="var(--f-mathematik)" stroke-width="6" fill="none" stroke-linecap="round"/></g>
      <path d="M700 ${y0}V${y1}" stroke="var(--text)" stroke-width="2"/><text x="710" y="${y0 + D / 2 + 5}" font-size="18" fill="var(--text)">d</text><text x="60" y="310" font-size="16" fill="var(--f-mathematik)" font-weight="700">Gangunterschied 2d·sin ϑ</text></svg>`;
    P1.view(0, 72, 0, 1.15); P1.clear(); P1.axes(); P1.curve(x => x < 2.5 ? NaN : inten(x, d, la), P1.farbe('--accent'), 2.5); P1.line(t, 0, t, 1.15, P1.farbe('--f-mathematik'), 1.5, [6, 5]); P1.dot(t, I, P1.farbe('--f-mathematik'), 7);
    achsen(P1, 'Glanzwinkel ϑ in Grad', 'Intensität (relativ)', 800, 330);
    $('aus').innerHTML = `<dl class="werte"><dt>Gangunterschied in Wellenlängen</dt><dd>${geh ? 'unbekannt' : fmt(k, 2)}</dd><dt>Intensität</dt><dd>${fmt(I * 100, 0)} %</dd></dl><p class="meldung ${I > 0.8 ? 'ok' : ''}">${I > 0.8 ? `<b>Maximum ${kr}. Ordnung.</b> Der Gangunterschied beträgt ${kr} Wellenlänge${kr > 1 ? 'n' : ''}. Die Wellen aller Netzebenen verstärken sich.` : 'Der Gangunterschied ist kein ganzzahliges Vielfaches von λ. Die Wellen der vielen Netzebenen löschen sich weitgehend aus.'}</p>`;
  }
  ['kr', 'la', 'gw'].forEach(i => $(i).addEventListener('input', bragg));
  document.querySelectorAll('[data-la]').forEach(b => b.onclick = () => { $('la').value = b.dataset.la; bragg(); });

  // ---------- 2 Fluoreszenz: [Name, Z, Kα, Kβ, K-Kante] in keV ----------
  const EL = { Ca: ['Calcium', 20, 3.69, 4.01, 4.04], Ti: ['Titan', 22, 4.51, 4.93, 4.97], Cr: ['Chrom', 24, 5.41, 5.95, 5.99], Mn: ['Mangan', 25, 5.90, 6.49, 6.54], Fe: ['Eisen', 26, 6.40, 7.06, 7.11], Co: ['Cobalt', 27, 6.93, 7.65, 7.71], Ni: ['Nickel', 28, 7.48, 8.26, 8.33], Cu: ['Kupfer', 29, 8.05, 8.91, 8.98], Zn: ['Zink', 30, 8.64, 9.57, 9.66], As: ['Arsen', 33, 10.54, 11.73, 11.87], Sr: ['Strontium', 38, 14.16, 15.84, 16.10], Mo: ['Molybdän', 42, 17.48, 19.61, 20.00], Ag: ['Silber', 47, 22.16, 24.94, 25.51], Sn: ['Zinn', 50, 25.27, 28.49, 29.20] };
  const PR = [['Messing', { Cu: 1, Zn: .6 }], ['Edelstahl', { Fe: 1, Cr: .35, Ni: .2 }], ['Bronze', { Cu: 1, Sn: .3 }], ['Titanweiß-Farbe', { Ti: 1, Ca: .3 }], ['Probe A: Münze', { Ag: 1, Cu: .4 }], ['Probe B: grüne Tapete um 1850', { Cu: 1, As: .8 }], ['Probe C: Werkzeugstahl', { Fe: 1, Mo: .45, Cr: .3 }]];
  $('pr').innerHTML = PR.map((p, i) => `<option value="${i}">${p[0]}</option>`).join('');
  $('tab').innerHTML = `<table class="tabelle"><thead><tr><th scope="col">Element</th><td>Z</td><td>Kα in keV</td></tr></thead><tbody>${Object.entries(EL).map(([k, e]) => `<tr><th scope="row">${e[0]} (${k})</th><td>${e[1]}</td><td>${fmt(e[2], 2)}</td></tr>`).join('')}</tbody></table>`;
  const P2 = LernLab.plot($('rfa'), 800, 430);
  function rfa() {
    const p = PR[+$('pr').value], E0 = +$('an').value, c = +$('cu').value, g = (x, m, b) => Math.exp(-(((x - m) / b) ** 2) / 2);
    $('anO').textContent = fmt(E0, 1) + ' keV'; $('cuO').textContent = fmt(c, 2) + ' keV';
    const an = Object.entries(p[1]).filter(([k]) => E0 > EL[k][4]), f = x => 0.03 + 0.04 * Math.exp(-(((x - E0 * 0.75) / 6) ** 2)) + an.reduce((s, [k, a]) => s + a * (g(x, EL[k][2], .09) + 0.16 * g(x, EL[k][3], .1)), 0);
    P2.view(2, 32, 0, 1.15); P2.clear(); P2.axes(); P2.curve(x => f(x), P2.farbe('--accent'), 2.5); P2.line(c, 0, c, 1.15, P2.farbe('--f-mathematik'), 1.5, [6, 5]);
    achsen(P2, 'Photonenenergie in keV', 'Zählrate (relativ)', 800, 430);
    const fehlt = Object.keys(p[1]).length - an.length;
    $('aus').innerHTML = `<dl class="werte"><dt>Zählrate an der Marke</dt><dd>${fmt(f(c) * 100, 0)} %</dd></dl><p class="meldung ${fehlt ? 'nok' : ''}">${fehlt ? '<b>Mindestens ein Element leuchtet nicht.</b> Die Anregungsenergie reicht nicht, um dort ein Elektron aus der K-Schale zu lösen.' : 'Jedes Element zeigt eine starke Kα-Linie und rechts davon eine schwache Kβ-Linie. Beim Übergang L → K entsteht Kα, bei M → K entsteht Kβ.'}</p>`;
  }
  ['pr', 'an', 'cu'].forEach(i => $(i).addEventListener('input', rfa));

  // ---------- 3 Quellen ----------
  const P3 = LernLab.plot($('sync'), 800, 430), EC = (E, B) => 0.665 * E * E * B;
  function quellen() {
    const U = +$('ub').value, E = +$('es').value, B = +$('bf').value, ec = EC(E, B), gam = E * 1000 / 0.511;
    $('ubO').textContent = U + ' kV'; $('esO').textContent = fmt(E, 1) + ' GeV'; $('bfO').textContent = fmt(B, 2) + ' T';
    const g = (x, m) => Math.exp(-(((x - m) / 0.12) ** 2) / 2), roehre = x => x >= U ? NaN : Math.log10(Math.max(1e-3, 0.4 * (U / x - 1) * Math.exp(-((3 / x) ** 3)) + (U > 8.98 ? (U / 8.98 - 1) ** 1.6 * (30 * g(x, 8.05) + 6 * g(x, 8.91)) : 0)));
    const sy = x => 6 + Math.log10(Math.max(1e-9, 1.8 * E * Math.pow(x / ec, 0.3) * Math.exp(-x / ec)));    // Näherung für den Photonenfluss
    P3.view(0, 62, -2, 8); P3.clear(); P3.axes(); P3.curve(x => x < 0.5 ? NaN : roehre(x), P3.farbe('--f-mathematik'), 2.5); P3.curve(x => x < 0.1 ? NaN : sy(x), P3.farbe('--accent'), 3);
    achsen(P3, 'Photonenenergie in keV', 'log₁₀ der Intensität (schematisch)', 800, 430); schrift(P3, 'Synchrotron', 700, 60, '--accent', { fett: 1 }); schrift(P3, 'Röntgenröhre', 700, 80, '--f-mathematik', { fett: 1 });
    $('aus').innerHTML = `<table class="tabelle"><thead><tr><th scope="col">Eigenschaft</th><td>Röntgenröhre</td><td>Synchrotron</td></tr></thead><tbody><tr><th scope="row">Spektrum</th><td>Bremsspektrum bis ${U} keV${U > 8.98 ? ' und Linien' : ''}</td><td>lückenlos, kritische Energie ${fmt(ec, 1)} keV</td></tr><tr><th scope="row">kleinste Wellenlänge</th><td>${fmt(1240 / U, 1)} pm</td><td>keine scharfe Grenze</td></tr><tr><th scope="row">Bündelung</th><td>in alle Richtungen</td><td>Kegel mit etwa ${fmt(1000 / gam, 2)} mrad (${fmt(180 / Math.PI / gam, 4)}°)</td></tr></tbody></table><p class="meldung">Die Abstände der Kurven sind nur eine grobe Orientierung. In Wirklichkeit übertrifft die Brillanz moderner Speicherringe die einer Röhre um viele Größenordnungen.</p>`;
  }
  ['ub', 'es', 'bf'].forEach(i => $(i).addEventListener('input', quellen));

  auftraege($('a1'), [
    { t: 'Kochsalz (d = 282 pm), λ = 154 pm: Bei welchem Glanzwinkel liegt das Maximum 1. Ordnung?', typ: 'zahl', richtig: Math.asin(154 / 564) * 180 / Math.PI, tol: 0.02, einheit: '°', tipp: 'Bragg-Bedingung: $2d\\sin\\vartheta=k\\cdot\\lambda$ mit $k=1$.', erkl: '$\\sin\\vartheta=\\dfrac{154}{2\\cdot282}=0{,}273$, also $\\vartheta=15{,}8^\\circ$.' },
    { t: 'Bestimme den Netzebenenabstand des unbekannten Kristalls X.', typ: 'zahl', richtig: 304, tol: 0.03, einheit: 'pm', tipp: 'Stelle λ = 154 pm ein, suche das erste Maximum und löse die Bragg-Bedingung nach d auf.', erkl: 'Das Maximum liegt bei $\\vartheta\\approx14{,}7^\\circ$: $d=\\dfrac{154\\,\\mathrm{pm}}{2\\sin14{,}7^\\circ}\\approx304\\,\\mathrm{pm}$. Das passt zu Calcit.' },
    { t: 'Was passiert mit den Maxima, wenn du von Kupfer- auf Molybdänstrahlung wechselst?', typ: 'wahl', optionen: ['Sie rücken zu kleineren Winkeln, und es werden mehr', 'Sie rücken zu größeren Winkeln', 'Sie bleiben gleich'], richtig: 0, erkl: 'Kleinere Wellenlänge bedeutet kleinere Winkel. Damit passen mehr Ordnungen in den Messbereich.' },
    { t: 'Warum eignet sich sichtbares Licht nicht für diesen Versuch?', typ: 'wahl', optionen: ['Es ist nicht kohärent', 'Seine Wellenlänge ist viel größer als 2d, die Bedingung ist nicht erfüllbar', 'Es ist zu langsam'], richtig: 1, erkl: 'Aus $\\sin\\vartheta\\le1$ folgt $\\lambda\\le2d$, also einige hundert Pikometer. Licht hat 400 000 bis 750 000 pm.' }]);
  auftraege($('a2'), [
    { t: 'Welche beiden Elemente enthält die Münze (Probe A)?', typ: 'wahl', optionen: ['Zinn und Kupfer', 'Silber und Kupfer', 'Silber und Zink'], richtig: 1, erkl: 'Die Kα-Linien liegen bei 22,16 keV (Ag) und 8,05 keV (Cu). Die Probe wird dabei nicht beschädigt.' },
    { t: 'Grüne Tapeten machten im 19. Jahrhundert Menschen krank. Welches Element findest du neben Kupfer in Probe B?', typ: 'wahl', optionen: ['Arsen', 'Zink', 'Eisen'], richtig: 0, erkl: 'Kα bei 10,54 keV gehört zu Arsen. Der Farbstoff heißt Schweinfurter Grün.' },
    { t: 'Senke bei der Münze die Anregungsenergie. Ab welcher Energie erscheinen die K-Linien des Silbers?', typ: 'zahl', richtig: 25.51, tol: 0.03, einheit: 'keV', tipp: 'Suche die kleinste Einstellung, bei der die Linie bei 22,16 keV gerade noch da ist.', erkl: 'Die Energie muss größer sein als die Bindungsenergie in der K-Schale (25,5 keV), nicht nur größer als die Energie der Linie.' },
    { t: 'Berechne mit dem Gesetz von Moseley die Kα-Energie von Eisen (Z = 26): $E=\\tfrac34\\cdot13{,}6\\,\\mathrm{eV}\\cdot(Z-1)^2$.', typ: 'zahl', richtig: 6.375, tol: 0.01, einheit: 'keV', erkl: '$10{,}2\\,\\mathrm{eV}\\cdot25^2=6375\\,\\mathrm{eV}$. Gemessen werden 6,40 keV.' }]);
  auftraege($('a3'), [
    { t: 'Welche Anforderung erfüllt die Röntgenröhre schlecht, das Synchrotron aber gut?', typ: 'wahl', optionen: ['Wellenlänge um 0,1 nm', 'Frei wählbare Wellenlänge bei hoher Intensität', 'Betrieb im Labor einer Schule'], richtig: 1, erkl: 'Die Röhre ist nur auf ihren charakteristischen Linien intensiv. Das Synchrotronspektrum ist lückenlos und überall intensiv.' },
    { t: 'Begründe mit dem Text: Warum strahlen die Elektronen im Speicherring?', typ: 'wahl', optionen: ['Weil sie auf eine Anode treffen', 'Weil sie auf ein tieferes Energieniveau fallen', 'Weil sie durch die Ablenkung beschleunigt werden'], richtig: 2, erkl: 'Auch eine reine Richtungsänderung ist eine Beschleunigung. Beschleunigte Ladungen strahlen.' },
    { t: 'Welche Photonenenergie gehört zur Wellenlänge 0,10 nm?', typ: 'zahl', richtig: 12.4, tol: 0.02, einheit: 'keV', tipp: '$E=\\dfrac{hc}{\\lambda}$ mit $hc=1240\\,\\mathrm{eV\\,nm}$.', erkl: '$E=\\dfrac{1240\\,\\mathrm{eV\\,nm}}{0{,}10\\,\\mathrm{nm}}=12{,}4\\,\\mathrm{keV}$. Dieser Wert liegt im intensiven Bereich des Synchrotrons.' },
    { t: 'Wozu braucht man am Synchrotron einen Monochromator?', typ: 'wahl', optionen: ['Er beschleunigt die Elektronen', 'Er wählt aus dem lückenlosen Spektrum eine Wellenlänge aus', 'Er kühlt die Probe'], richtig: 1, erkl: 'Ein Kristall reflektiert nach der Bragg-Bedingung nur eine Wellenlänge. Der erste Versuch dieser Simulation ist also zugleich ein Werkzeug.' }]);
  const alle = t => { tab = t; ({ bragg, fluoreszenz: rfa, quellen })[t](); };
  reiter('reiter', alle); LernLab.plot.onTheme(() => alle(tab));
})();
