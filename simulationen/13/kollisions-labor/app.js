(() => {
  const { $, fmt, sig, reiter, auftraege, achsen, schrift } = LernLab.labor, MP = 0.938; let tab = 'energie';

  // ---------- 1 Schwerpunktsenergie ----------
  const wfix = E => Math.sqrt(2 * MP * MP + 2 * E * MP), wcol = E => 2 * E;
  // Schwelle: nötige Schwerpunktsenergie in GeV bei p + p (Baryonenzahl bleibt erhalten, zwei Nukleonen bleiben übrig)
  const ZIEL = [['Pion π⁰', 2 * MP + 0.135], ['Antiproton (p + p̄ zusätzlich)', 4 * MP], ['J/ψ-Meson', 2 * MP + 3.097], ['Υ-Meson', 2 * MP + 9.46], ['Z-Boson', 2 * MP + 91.2], ['Higgs-Boson', 2 * MP + 125.2], ['Top-Quark-Paar', 2 * MP + 345]];
  const P1 = LernLab.plot($('sch'), 800, 380), TeV = E => E >= 1000 ? sig(E / 1000) + ' TeV' : sig(E) + ' GeV';
  function energie() {
    const E = 10 ** +$('es').value, col = $('art').value === 'col', W = (col ? wcol : wfix)(E), lx = Math.log10(E); $('esO').textContent = TeV(E);
    const p = (x, f, t) => `<circle cx="${x}" cy="80" r="24" fill="${f}"/><text x="${x}" y="87" text-anchor="middle" font-size="20" font-weight="700" fill="#fff">p</text><text x="${x}" y="130" text-anchor="middle" font-size="15" fill="var(--text)">${t}</text>`, pf = (a, b) => `<path d="M${a} 80H${b}M${b + (b > a ? -12 : 12)} 71L${b} 80L${b + (b > a ? -12 : 12)} 89" stroke="var(--text)" stroke-width="3.5" fill="none"/>`;
    $('stoss').innerHTML = `<svg viewBox="0 0 780 150" role="img" aria-label="${col ? 'Zwei Protonen fliegen aufeinander zu' : 'Ein Proton fliegt auf ein ruhendes Proton'}">${p(130, '#4338ca', TeV(E))}${pf(165, 300)}${p(650, '#0f766e', col ? TeV(E) : 'in Ruhe')}${col ? pf(615, 480) : ''}<text x="390" y="87" text-anchor="middle" font-size="26">💥</text></svg>`;
    P1.view(0.2, 4, 0.2, 4.4); P1.clear(); P1.axes(); ZIEL.forEach(z => { P1.line(0.2, Math.log10(z[1]), 4, Math.log10(z[1]), P1.farbe('--line'), 1.5, [4, 4]); });
    P1.curve(x => Math.log10(wfix(10 ** x)), P1.farbe('--f-mathematik'), col ? 2 : 4); P1.curve(x => Math.log10(wcol(10 ** x)), P1.farbe('--accent'), col ? 4 : 2); P1.dot(lx, Math.log10(W), P1.farbe('--text'), 7);
    achsen(P1, 'log₁₀ (Strahlenergie in GeV)', 'log₁₀ (Schwerpunktsenergie in GeV)', 800, 380); schrift(P1, 'Collider', 560, 75, '--accent', { fett: 1 }); schrift(P1, 'ruhendes Ziel', 650, 285, '--f-mathematik', { fett: 1 });
    $('aus').innerHTML = `<div class="kennzahlen"><div class="kennzahl"><span class="gr">Schwerpunktsenergie</span><span class="wert">${TeV(W)}</span></div><div class="kennzahl"><span class="gr">Anteil an der Gesamtenergie</span><span class="wert">${fmt(100 * W / (col ? 2 * E : E + MP), W / E < .05 ? 1 : 0)} %</span></div></div><h2>Was lässt sich erzeugen?</h2><table class="tabelle"><thead><tr><th scope="col">Teilchen</th><td>nötige Energie</td><td>möglich?</td></tr></thead><tbody>${ZIEL.map(z => `<tr><th scope="row">${z[0]}</th><td>${TeV(z[1])}</td><td><b>${W >= z[1] ? '✓ ja' : '✗ nein'}</b></td></tr>`).join('')}</tbody></table><p class="muted">Das ist die Mindestenergie. Weil je nur ein Quark oder Gluon jedes Protons hart zusammenstößt, braucht man für eine merkliche Rate viel mehr.</p>`;
  }
  ['art', 'es'].forEach(i => $(i).addEventListener('input', energie));

  // ---------- 2 Invariante Masse ----------
  const BER = [{ v: [2, 5], n: 60, res: [[3.097, .05, .3], [3.686, .06, .05]] }, { v: [8, 12], n: 80, res: [[9.46, .08, .2], [10.02, .08, .07], [10.36, .08, .045]] }, { v: [50, 130], n: 80, res: [[91.19, 2.3, .6]] }];
  const P2 = LernLab.plot($('inv'), 800, 430); let h = [], letztes = null;
  const gaussZ = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  const ber = () => BER[+$('ber').value];
  function masse1() { const b = ber(), [a, e] = b.v; let u = Math.random(); for (const [m, s, w] of b.res) { if (u < w) return m + s * gaussZ(); u -= w; } const k = 2.2 / (e - a); return a - Math.log(1 - Math.random() * (1 - Math.exp(-2.2))) / k; }
  function ereignis(m) { const E1 = m * (0.6 + Math.random()), c = Math.max(-1, Math.min(0.5, -1 + Math.random() * 1.2)), E2 = m * m / (2 * E1 * (1 - c)); return { E1, E2, th: Math.acos(c) * 180 / Math.PI, m }; }
  function nimm(n) { const b = ber(), [a, e] = b.v; for (let i = 0; i < n; i++) { const m = masse1(); if (i === n - 1) letztes = ereignis(m); const k = Math.floor((m - a) / (e - a) * b.n); if (k >= 0 && k < b.n) h[k]++; } masse(); }
  function masse() {
    const b = ber(), [a, e] = b.v, max = Math.max(5, ...h), w = (e - a) / b.n, mk = a + (e - a) * $('mk').value / 1000; $('mkO').textContent = fmt(mk, e > 20 ? 1 : 2) + ' GeV/c²';
    P2.view(a, e, 0, max * 1.15); P2.clear(); P2.axes(); h.forEach((z, i) => { if (z) P2.rect(a + i * w, a + (i + 1) * w, 0, z, P2.farbe('--accent'), .45); }); P2.line(mk, 0, mk, max * 1.15, P2.farbe('--f-mathematik'), 1.5, [6, 5]);
    achsen(P2, 'invariante Masse des Myonpaars in GeV/c²', 'Anzahl der Ereignisse', 800, 430);
    const n = h.reduce((x, y) => x + y, 0);
    $('aus').innerHTML = `<p>Ereignisse im Diagramm: <b>${n}</b></p>` + (letztes ? `<div class="regel"><p><b>Letztes Ereignis:</b> $E_1=${fmt(letztes.E1, 2).replace(',', '{,}')}\\,\\mathrm{GeV}$, $E_2=${fmt(letztes.E2, 2).replace(',', '{,}')}\\,\\mathrm{GeV}$, Winkel $\\alpha=${fmt(letztes.th, 0)}^\\circ$</p>$$m=\\frac{\\sqrt{2E_1E_2(1-\\cos\\alpha)}}{c^2}=${fmt(letztes.m, 2).replace(',', '{,}')}\\,\\mathrm{GeV}/c^2$$</div>` : '') + `<p class="meldung">${n < 300 ? 'Ein einzelnes Ereignis verrät nichts. Erst mit vielen Ereignissen hebt sich ein Maximum vom Untergrund ab.' : 'Ein Maximum bedeutet: Viele Myonpaare stammen aus dem Zerfall desselben kurzlebigen Teilchens. Der flache Verlauf darunter ist zufälliger Untergrund.'}</p>`;
    LernLab.mathe($('aus'));
  }
  const leer = () => { h = new Array(ber().n).fill(0); letztes = null; masse(); };
  $('m1').onclick = () => nimm(1); $('m100').onclick = () => nimm(200); $('m5000').onclick = () => nimm(5000); $('mleer').onclick = leer; $('ber').addEventListener('input', leer); $('mk').addEventListener('input', masse);

  // ---------- 3 Detektor ----------
  // spur: Krümmung in der Spurkammer (0 = keine Spur), stopp: Schicht, in der das Teilchen endet
  const TE = [{ n: 'Elektron', q: -1, s: 1, t: 'Als geladenes Teilchen hinterlässt es eine gekrümmte Spur und gibt im elektromagnetischen Kalorimeter seine ganze Energie ab.' }, { n: 'Positron', q: 1, s: 1, t: 'Wie das Elektron, aber die Spur ist entgegengesetzt gekrümmt.' }, { n: 'Photon', q: 0, s: 1, t: 'Es ist ungeladen und hinterlässt keine Spur. Seine Energie gibt es im elektromagnetischen Kalorimeter ab.' }, { n: 'Proton', q: 1, s: 2, t: 'Geladenes Hadron: Spur in der Spurkammer, Energieabgabe vor allem im hadronischen Kalorimeter.' }, { n: 'Neutron', q: 0, s: 2, t: 'Ungeladenes Hadron: keine Spur, aber Energieabgabe im hadronischen Kalorimeter.' }, { n: 'Myon μ⁻', q: -1, s: 4, t: 'Es durchdringt alle Schichten und wird ganz außen in den Myonkammern nachgewiesen.' }, { n: 'Neutrino', q: 0, s: 5, t: 'Es hinterlässt nichts. Man erkennt es nur daran, dass in der Impulsbilanz etwas fehlt.' }];
  let akt = 0, raet = null;
  const SCH = [['Spurkammer', 40, 230, '--f-physik'], ['Elektromagn. Kalorimeter', 230, 330, '--f-chemie'], ['Hadronisches Kalorimeter', 330, 480, '--f-geographie'], ['Magnetspule', 480, 530, '--muted'], ['Myonkammern', 530, 740, '--f-mathematik']];
  function det() {
    const t = raet === null ? TE[akt] : TE[raet], ende = [0, 280, 405, 505, 740, 740][t.s], pts = []; let y = 150, m = 0;
    for (let x = 40; x <= ende; x += 5) { pts.push(x + ' ' + y.toFixed(1)); m += t.q * (x < 480 ? 0.0055 : -0.004) * 5 / (t.s === 4 ? 1.8 : 1) * 0.35; y += m * 5; }
    const stern = (x, y, r, k) => Array.from({ length: k }, (_, i) => { const a = -0.7 + 1.4 * i / (k - 1); return `<line x1="${x}" y1="${y}" x2="${x + r * Math.cos(a)}" y2="${y + r * Math.sin(a)}"/>`; }).join('');
    const unsicht = t.q === 0;
    $('det').innerHTML = `<svg viewBox="0 0 780 330" role="img" aria-label="Schnitt durch den Detektor. ${raet === null ? t.n + ': ' + t.t : 'Unbekanntes Teilchen: ' + (t.q ? 'gekrümmte Spur' : 'keine Spur') + ', ' + ['', 'Schauer im elektromagnetischen Kalorimeter', 'Schauer im hadronischen Kalorimeter', '', 'Signal in den Myonkammern', 'kein Signal'][t.s]}">${SCH.map(([n, a, b, f]) => `<rect x="${a}" y="40" width="${b - a}" height="230" fill="var(${f})" opacity=".16"/><line x1="${a}" x2="${a}" y1="40" y2="270" stroke="var(${f})" stroke-width="2"/>`).join('')}${SCH.map(([n, a, b], i) => `<text x="${(a + b) / 2}" y="${i % 2 ? 312 : 292}" text-anchor="middle" font-size="14" fill="var(--text)">${n}</text>`).join('')}<circle cx="40" cy="150" r="9" fill="var(--text)"/><text x="40" y="28" text-anchor="middle" font-size="14" fill="var(--text)">Kollision</text>
      ${unsicht && raet !== null ? '' : `<path d="M${pts.join('L')}" fill="none" stroke="var(--text)" stroke-width="${unsicht ? 2 : 3.5}" ${unsicht ? 'stroke-dasharray="6 7"' : ''}/>`}${t.s < 3 ? `<g stroke="var(--f-mathematik)" stroke-width="3">${stern(t.s === 1 ? 245 : 345, +pts.at(t.s === 1 ? -8 : -13).split(' ')[1], t.s === 1 ? 65 : 105, t.s === 1 ? 7 : 9)}</g>` : ''}${t.s === 4 ? [580, 640, 700].map(x => `<circle cx="${x}" cy="${pts[(x - 40) / 5].split(' ')[1]}" r="8" fill="var(--f-mathematik)"/>`).join('') : ''}</svg>`;
    $('teil').innerHTML = TE.map((x, i) => `<button type="button" class="auf" data-i="${i}" aria-pressed="${raet === null && i === akt}">${x.n}</button>`).join('');
    $('teil').querySelectorAll('button').forEach(b => b.onclick = () => { raet = null; $('raetf').innerHTML = ''; akt = +b.dataset.i; det(); $('teil').querySelector(`[data-i="${akt}"]`).focus(); });
    $('aus').innerHTML = raet === null ? `<p class="meldung"><b>${t.n}.</b> ${t.t}${unsicht ? ' Die gestrichelte Linie zeigt den Weg, der Detektor sieht ihn nicht.' : ''}</p>` : '<p class="meldung">Angezeigt wird nur, was der Detektor misst. Entscheide rechts, welches Teilchen es war.</p>';
  }
  $('raet').onclick = () => { let n; do n = Math.floor(Math.random() * TE.length); while (n === raet); raet = n; det();
    $('raetf').innerHTML = `<div class="opts">${TE.map((x, i) => `<button type="button" class="antwort" data-i="${i}">${x.n}</button>`).join('')}</div><div id="rfb"></div>`;
    $('raetf').querySelectorAll('.antwort').forEach(b => b.onclick = () => { const ok = +b.dataset.i === raet; b.classList.add(ok ? 'ok' : 'nok'); $('rfb').innerHTML = `<p class="meldung ${ok ? 'ok' : 'nok'}" style="margin-top:.6rem">${ok ? '<b>Richtig.</b> ' + TE[raet].t : 'Nein. Achte auf Spur, Krümmung und die letzte Schicht mit Signal.'}</p>`; }); };

  auftraege($('a1'), [
    { t: 'Am LHC hat jeder Protonenstrahl 6,8 TeV. Wie groß ist die Schwerpunktsenergie?', typ: 'zahl', richtig: 13.6, tol: 0.01, einheit: 'TeV', erkl: 'Beim Collider ist der Gesamtimpuls null. Die ganze Energie steht zur Verfügung: $2\\cdot6{,}8\\,\\mathrm{TeV}$.' },
    { t: 'Wie groß wäre sie, wenn ein solcher Strahl ruhende Protonen träfe?', typ: 'zahl', richtig: wfix(6800), tol: 0.03, einheit: 'GeV', tipp: '$E_\\mathrm{S}=\\sqrt{2(mc^2)^2+2E\\,mc^2}$ mit $mc^2=0{,}938\\,\\mathrm{GeV}$.', erkl: '$\\sqrt{2\\cdot0{,}938^2+2\\cdot6800\\cdot0{,}938}\\,\\mathrm{GeV}\\approx113\\,\\mathrm{GeV}$. Der Rest steckt als Bewegungsenergie im gemeinsamen Schwerpunkt.' },
    { t: 'Ab welcher Gesamtenergie des Strahls lassen sich an ruhenden Protonen Antiprotonen erzeugen?', typ: 'zahl', richtig: 7 * MP, tol: 0.04, einheit: 'GeV', tipp: 'Nach dem Stoß sind mindestens vier Teilchen mit Protonenmasse da: $E_\\mathrm{S}=4mc^2$.', erkl: '$16(mc^2)^2=2(mc^2)^2+2E\\,mc^2$ ergibt $E=7mc^2=6{,}6\\,\\mathrm{GeV}$.' }]);
  auftraege($('a2'), [
    { t: 'Sammle im Bereich 2 bis 5 GeV/c² mindestens 5000 Ereignisse. Welche Masse hat das Teilchen am höchsten Maximum?', typ: 'zahl', richtig: 3.097, tol: 0.015, einheit: 'GeV/c²', erkl: 'Das ist das J/ψ-Meson aus c und c̄. Seine Entdeckung 1974 bestätigte das vierte Quark.' },
    { t: 'Ein Teilchen zerfällt in zwei Myonen mit je 45,6 GeV, die genau entgegengesetzt fliegen. Welche Masse hat es?', typ: 'zahl', richtig: 91.2, tol: 0.01, einheit: 'GeV/c²', tipp: 'Setze $\\alpha=180^\\circ$, also $\\cos\\alpha=-1$.', erkl: '$\\sqrt{2\\cdot45{,}6^2\\cdot2}=91{,}2$. Es ist das Z-Boson.' },
    { t: 'Warum reicht ein einzelnes Ereignis nicht als Nachweis?', typ: 'wahl', optionen: ['Myonen sind instabil', 'Es könnte auch zufälliger Untergrund sein', 'Die Energie ist nicht erhalten'], richtig: 1, erkl: 'Entdeckungen sind statistische Aussagen. In der Teilchenphysik verlangt man eine Abweichung von fünf Standardabweichungen.' }]);
  auftraege($('a3'), [
    { t: 'Ein Teilchen hinterlässt keine Spur, aber einen Schauer im elektromagnetischen Kalorimeter. Was war es?', typ: 'wahl', optionen: ['Elektron', 'Photon', 'Neutron'], richtig: 1, erkl: 'Keine Spur bedeutet ungeladen. Ein Neutron würde vor allem im hadronischen Kalorimeter reagieren.' },
    { t: 'Wozu dient das Magnetfeld in der Spurkammer?', typ: 'wahl', optionen: ['Es beschleunigt die Teilchen', 'Es hält Neutrinos zurück', 'Die Krümmung der Bahn verrät Ladungsvorzeichen und Impuls'], richtig: 2, erkl: 'Aus $r=\\dfrac{p}{qB}$ folgt der Impuls. Stark gekrümmte Bahnen gehören zu kleinem Impuls.' },
    { t: 'Wie erkennt man, dass ein Neutrino entstanden ist?', typ: 'wahl', optionen: ['Quer zum Strahl fehlt Impuls', 'Es leuchtet in den Myonkammern', 'Gar nicht'], richtig: 0, erkl: 'Quer zum Strahl ist der Gesamtimpuls null. Fehlt dort etwas, hat ein unsichtbares Teilchen es mitgenommen.' }]);
  h = new Array(BER[0].n).fill(0);
  const alle = t => { tab = t; ({ energie, masse, detektor: det })[t](); };
  reiter('reiter', alle); LernLab.plot.onTheme(() => alle(tab));
})();
