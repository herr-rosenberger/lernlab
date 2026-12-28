(() => {
  const { $, fmt, reiter, auftraege, achsen } = LernLab.labor;
  // E: Niveaus über dem Grundzustand. ion: Ionisierungsenergie. b: Linienbreite im Stoßspektrum. em: Übergänge [von, nach]
  const S = [
    { id: 'H', n: 'Wasserstoff (Atomhülle)', e: 'eV', E: [0, 10.2, 12.09, 12.75], l: ['n = 1', 'n = 2', 'n = 3', 'n = 4'], ion: 13.6, max: 16, b: 0.12, m: ['absorption', 'stoss', 'emission'], sonde: 'Elektronen', em: [[1, 0], [2, 0], [3, 0], [2, 1], [3, 1], [3, 2]], et: 'Die Übergänge auf n = 1 liegen im Ultravioletten, die auf n = 2 im Sichtbaren.' },
    { id: 'Hg', n: 'Quecksilber (Atomhülle)', e: 'eV', E: [0, 4.89, 6.7], l: ['Grundzustand', '1. Anregung', '2. Anregung'], ion: 10.44, max: 12, b: 0.1, m: ['absorption', 'stoss', 'emission'], sonde: 'Elektronen', em: [[1, 0], [2, 0]], et: 'Die Linie bei 4,89 eV gehört zu 254 nm (UV). Sie spielt beim Franck-Hertz-Versuch die Hauptrolle.' },
    { id: 'C', n: 'Kohlenstoff-12 (Atomkern)', e: 'MeV', E: [0, 4.44, 7.65, 9.64], l: ['Grundzustand', '4,44 MeV', '7,65 MeV', '9,64 MeV'], max: 20, b: 0.12, m: ['stoss', 'emission'], sonde: 'Protonen', em: [[1, 0], [2, 1]], et: 'Angeregte Kerne geben γ-Strahlung ab. Oberhalb von 7,3 MeV zerfällt der Kern allerdings meist in α-Teilchen.' },
    { id: 'p', n: 'Proton (Hadron)', e: 'MeV', E: [0, 294, 500, 580, 750], l: ['Proton', 'Δ(1232)', 'N(1440)', 'N(1520)', 'N(1680)'], max: 1500, b: 45, m: ['stoss'], sonde: 'Elektronen', em: [], et: '' },
    { id: 'cc', n: 'Charmonium (c und c̄)', e: 'MeV', E: [0, 318, 414, 459, 589], l: ['J/ψ', 'χc0', 'χc1', 'χc2', 'ψ(2S)'], max: 700, b: 5, m: ['emission'], sonde: '', em: [[1, 0], [2, 0], [3, 0], [4, 1], [4, 2], [4, 3]], et: 'Das Spektrum erinnert an das eines Atoms. Es belegt, dass J/ψ und seine Verwandten aus zwei gebundenen Quarks bestehen. (Rückstoß vernachlässigt.)' }
  ];
  const P = LernLab.plot($('spek'), 800, 330); let s = S[0], tab = 'absorption';
  const st = x => fmt(x, s.max > 100 ? 0 : 2) + ' ' + s.e, gauss = (x, m, b) => Math.exp(-(((x - m) / b) ** 2) / 2);
  function schema(pfeile) {
    const H = 280, y = E => 245 - E / Math.max(s.ion || 0, ...s.E) * 205, svg = [];
    let letzte = 999;
    s.E.forEach((E, i) => { const yy = y(E), ly = Math.min(letzte - 17, yy + 5); letzte = ly; svg.push(`<line x1="230" x2="600" y1="${yy}" y2="${yy}" stroke="var(--text)" stroke-width="3"/><path d="M600 ${yy}L618 ${ly - 5}" stroke="var(--muted)" fill="none"/><text x="622" y="${ly}" font-size="15" fill="var(--text)">${st(E)}</text><text x="${212}" y="${ly}" text-anchor="end" font-size="15" fill="var(--text)">${s.l[i]}</text><path d="M230 ${yy}L216 ${ly - 5}" stroke="var(--muted)" fill="none"/>`); });
    if (s.ion) svg.push(`<rect x="230" y="18" width="370" height="${y(s.ion) - 18}" fill="var(--accent-soft)"/><text x="415" y="${y(s.ion) - 7}" text-anchor="middle" font-size="14" fill="var(--text)">Ionisierung ab ${st(s.ion)}</text>`);
    pfeile.forEach(([a, b, f], i) => { const x = 255 + i * 330 / Math.max(6, pfeile.length), y1 = y(a), y2 = y(b), r = y2 < y1 ? 1 : -1; svg.push(`<path d="M${x} ${y1}V${y2 + r * 8}M${x - 6} ${y2 + r * 10}L${x} ${y2}L${x + 6} ${y2 + r * 10}" stroke="${f}" stroke-width="3" fill="none"/>`); });
    $('schema').innerHTML = `<svg viewBox="0 0 780 ${H}" role="img" aria-label="Energieniveauschema ${s.n}: ${s.E.map((E, i) => s.l[i] + ' bei ' + st(E)).join(', ')}">${svg.join('')}</svg>`;
  }
  function zeige() {
    if (!s.m.includes(tab)) s = S.find(x => x.m.includes(tab));
    $('systeme').innerHTML = S.map(x => `<button type="button" class="auf" data-id="${x.id}" aria-pressed="${x === s}" ${x.m.includes(tab) ? '' : 'disabled'}>${x.n}</button>`).join('');
    $('systeme').querySelectorAll('button').forEach(b => b.onclick = () => { s = S.find(x => x.id === b.dataset.id); zeige(); $('systeme').querySelector(`[data-id="${s.id}"]`).focus(); });
    $('e').closest('.field').hidden = tab === 'emission';
    const E = +$('e').value / 1000 * s.max, akz = P.farbe('--accent'), rot = P.farbe('--f-mathematik'); $('eO').textContent = st(E); $('eL').textContent = tab === 'stoss' ? `Energie der ${s.sonde}` : 'Photonenenergie';
    P.view(0, s.max * (tab === 'emission' && s.ion ? 0.9 : 1), 0, 1.15); P.clear(); P.axes(); let txt = '';
    if (tab === 'absorption') {
      const b = s.max * 0.004, T = x => (s.ion && x > s.ion ? 0.35 : 1) - s.E.slice(1).reduce((a, m, i) => a + (0.9 - i * 0.2) * gauss(x, m, b), 0);
      P.curve(T, akz, 3); P.line(E, 0, E, 1.15, rot, 1.5, [6, 5]); P.dot(E, T(E), rot, 7); achsen(P, 'Photonenenergie in ' + s.e, 'durchgelassener Anteil', 800, 330);
      const k = s.E.findIndex((m, i) => i && Math.abs(m - E) < s.max * 0.006), ion = E >= s.ion;
      schema(k > 0 ? [[0, s.E[k], 'var(--f-mathematik)']] : ion ? [[0, s.ion, 'var(--f-mathematik)']] : []);
      txt = k > 0 ? `<p class="meldung ok"><b>Absorbiert.</b> Die Photonenenergie passt zum Übergang auf „${s.l[k]}“.</p>` : ion ? `<p class="meldung ok"><b>Ionisierung.</b> Das Elektron verlässt das Atom mit der Bewegungsenergie ${st(E - s.ion)}.</p>` : '<p class="meldung nok"><b>Nicht absorbiert.</b> Ein Photon gibt seine Energie nur ganz oder gar nicht ab. Es gibt kein passendes Niveau.</p>';
    } else if (tab === 'stoss') {
      const mgl = s.E.filter((m, i) => i && m <= E);
      P.curve(x => x > E ? 0 : Math.min(1.1, gauss(x, 0, s.b * 0.6)) + mgl.reduce((a, m, i) => a + (0.6 - i * 0.08) * gauss(x, m, s.b), 0) + (s.ion && x > s.ion ? 0.12 : 0) + (s.id === 'p' && x > 140 ? 0.1 : 0), akz, 3); P.line(E, 0, E, 1.15, rot, 1.5, [6, 5]);
      achsen(P, `Energieabgabe des Stoßteilchens in ${s.e}`, `Anzahl der gestreuten ${s.sonde} (relativ)`, 800, 330); schema(mgl.map(m => [0, m, 'var(--f-mathematik)']));
      txt = mgl.length ? `<p class="meldung ok"><b>Inelastische Stöße.</b> Die ${s.sonde} geben genau die Beträge ${mgl.map(st).join(', ')} ab und fliegen mit der restlichen Energie weiter, zum Beispiel mit ${st(E - mgl[0])}.</p>` : `<p class="meldung">Nur elastische Stöße: Die Energie reicht nicht für die erste Anregung (${st(s.E[1])}).</p>`;
      if (s.id === 'p') txt += '<p class="muted">Die Linien sind sehr breit, weil die angeregten Zustände nach etwa 10⁻²³ s zerfallen. Damit man die Darstellung vergleichen kann, ist der Rückstoß des Protons nicht berücksichtigt.</p>';
    } else {
      const li = s.em.map(([a, b]) => s.E[a] - s.E[b]);
      li.forEach((x, i) => P.curve(t => gauss(t, x, s.max * 0.003), i % 2 ? rot : akz, 2.5)); achsen(P, 'Photonenenergie in ' + s.e, 'Intensität (schematisch)', 800, 330);
      schema(s.em.map(([a, b], i) => [s.E[a], s.E[b], i % 2 ? 'var(--f-mathematik)' : 'var(--accent)']));
      txt = `<p class="meldung ok"><b>Linienspektrum.</b> Abgegebene Photonenenergien: ${[...li].sort((a, b) => a - b).map(st).join(', ')}. ${s.et}</p>`;
    }
    $('aus').innerHTML = txt;
    $('hin').textContent = tab === 'absorption' ? 'Bestrahle Atome aus dem Grundzustand. Fahre die Photonenenergie langsam durch und suche Einbrüche.' : tab === 'stoss' ? 'Beschieße das System mit Teilchen. Gemessen wird, wie viel Energie sie dabei abgeben.' : 'Angeregte Systeme geben Energie als Photonen ab. Jede Linie gehört zu einer Differenz zweier Niveaus.';
  }
  $('e').addEventListener('input', zeige);
  auftraege($('a1'), [
    { t: 'Photonen absorbieren: Bei welcher Energie absorbiert Quecksilber zum ersten Mal?', typ: 'zahl', richtig: 4.89, tol: 0.015, einheit: 'eV', tipp: 'Suche den ersten Einbruch im Spektrum.', erkl: 'Das ist die Energie, die auch beim Franck-Hertz-Versuch die Abstände der Maxima bestimmt.' },
    { t: 'Ein Elektron mit 9,0 eV stößt mit einem Quecksilberatom und regt den Zustand bei 6,70 eV an. Welche Energie hat es danach?', typ: 'zahl', richtig: 2.3, tol: 0.02, einheit: 'eV', erkl: '$9{,}0\\,\\mathrm{eV}-6{,}70\\,\\mathrm{eV}=2{,}3\\,\\mathrm{eV}$. Anders als ein Photon kann ein Elektron einen Teil seiner Energie abgeben.' },
    { t: 'Protonen mit 20 MeV werden an Kohlenstoff-12 gestreut. Einige haben danach 15,56 MeV. Welche Anregungsenergie hat der Kern?', typ: 'zahl', richtig: 4.44, tol: 0.01, einheit: 'MeV', erkl: '$20\\,\\mathrm{MeV}-15{,}56\\,\\mathrm{MeV}=4{,}44\\,\\mathrm{MeV}$, der Rückstoß ist vernachlässigt. Atomkerne haben also ebenfalls diskrete Niveaus.' },
    { t: 'Vergleiche im Stoßversuch Hülle, Kern und Proton. Welche Aussage passt?', typ: 'wahl', optionen: ['Je kleiner das System, desto kleiner die Anregungsenergie', 'Alle Systeme haben gleiche Anregungsenergien', 'Je kleiner das System, desto größer die Anregungsenergie'], richtig: 2, erkl: 'Das kennst du vom Potentialtopf: Die Energien wachsen, wenn der Topf enger wird.' },
    { t: 'Was kann man daraus schließen, dass sich das Proton anregen lässt?', typ: 'wahl', optionen: ['Es hat eine innere Struktur', 'Es ist elementar', 'Es enthält Elektronen'], richtig: 0, erkl: 'Nur zusammengesetzte Systeme haben angeregte Zustände. Die Bausteine sind die Quarks.' }]);
  reiter('reiter', t => { tab = t; zeige(); }); LernLab.plot.onTheme(zeige);
})();
