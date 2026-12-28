(() => {
  const { $, reiter, auftraege, fmt } = LernLab.labor, X = LernLab.teilchen, { QUARKS, T } = X;

  // ---------- Hadronen bauen ----------
  const FARBEN = { r: ['rot', '#dc2626'], g: ['grün', '#16a34a'], b: ['blau', '#2563eb'] };
  let wahl = [], entdeckt = new Map();       // wahl: [{q:'u'|'U', f:'r'}]
  const farbname = w => (X.istAnti(w.q) ? 'anti' : '') + FARBEN[w.f][0];
  const knoepfe = (el, liste) => { el.innerHTML = liste.map(q => `<button type="button" class="btn ghost" data-q="${q}" title="${X.istAnti(q) ? 'Anti-' : ''}${QUARKS[q.toLowerCase()].n}" aria-label="${X.istAnti(q) ? 'Anti-' : ''}${QUARKS[q.toLowerCase()].n}">${X.zeichen(q)}</button>`).join('');
    el.querySelectorAll('button').forEach(b => b.onclick = () => { if (wahl.length === 3) wahl = []; const frei = X.istAnti(b.dataset.q) && wahl.length === 1 && !X.istAnti(wahl[0].q) ? wahl[0].f : 'rgb'[wahl.length]; wahl.push({ q: b.dataset.q, f: frei }); bau(); }); };
  // farbneutral: Quark + Antiquark mit passender Antifarbe oder drei verschiedene (Anti-)Farben
  function neutral() {
    const a = wahl.filter(w => X.istAnti(w.q));
    if (wahl.length === 2 && a.length === 1) return wahl[0].f === wahl[1].f;
    if (wahl.length === 3 && (a.length === 0 || a.length === 3)) return new Set(wahl.map(w => w.f)).size === 3;
    return false;
  }
  function bau() {
    const h = X.hadron(wahl.map(w => w.q)), n = wahl.length, ok = h.typ && neutral() && !h.top;
    const pos = n === 2 ? [[290, 130], [490, 130]] : [[390, 75], [290, 190], [490, 190]];
    const kreise = wahl.map((w, i) => { const [x, y] = n === 1 ? [390, 130] : pos[i], an = X.istAnti(w.q), c = FARBEN[w.f][1];
      return `<circle cx="${x}" cy="${y}" r="42" fill="${an ? 'var(--surface)' : c}" stroke="${c}" stroke-width="7" ${an ? 'stroke-dasharray="12 6"' : ''}/><text x="${x}" y="${y + 12}" text-anchor="middle" font-size="36" font-weight="700" fill="${an ? 'var(--text)' : '#fff'}">${X.zeichen(w.q)}</text><text x="${n === 3 ? x + [56, -56, 56][i] : x}" y="${n === 3 ? y + 5 : y + 66}" text-anchor="${n === 3 ? ['start', 'end', 'start'][i] : 'middle'}" font-size="15" fill="var(--text)" stroke="var(--surface)" stroke-width="5" paint-order="stroke">${farbname(w)} · Q = ${X.drittel(X.q3(w.q))}</text>`; }).join('');
    const feder = n > 1 ? (n === 2 ? [[0, 1]] : [[0, 1], [1, 2], [0, 2]]).map(([a, b]) => { const [x1, y1] = pos[a], [x2, y2] = pos[b], N = 60; let d = ''; for (let i = 0; i <= N; i++) { const t = i / N, s = Math.sin(t * Math.PI * 12) * 9, L = Math.hypot(x2 - x1, y2 - y1); d += (i ? 'L' : 'M') + (x1 + (x2 - x1) * t - (y2 - y1) / L * s).toFixed(1) + ' ' + (y1 + (y2 - y1) * t + (x2 - x1) / L * s).toFixed(1); } return `<path d="${d}" fill="none" stroke="var(--muted)" stroke-width="3"/>`; }).join('') : '';
    $('bau').innerHTML = `<svg viewBox="0 0 780 280" role="img" aria-label="${n ? 'Gewählt: ' + wahl.map(w => X.zeichen(w.q) + ' ' + farbname(w)).join(', ') : 'Noch kein Quark gewählt'}"><circle cx="390" cy="138" r="134" fill="${ok ? 'var(--accent-soft)' : 'none'}" stroke="${ok ? 'var(--accent)' : 'var(--line)'}" stroke-width="3" ${ok ? '' : 'stroke-dasharray="8 8"'}/>${feder}${kreise}${n ? '' : '<text x="390" y="144" text-anchor="middle" font-size="18" fill="var(--muted)">Wähle Quarks rechts aus</text>'}</svg>`;
    let m = '', art = '';
    if (!n) m = 'Kombiniere Quarks zu einem farbneutralen Teilchen. Freie Quarks und farbige Kombinationen gibt es nicht (Confinement).';
    else if (n === 1) m = 'Ein einzelnes Quark ist nicht farbneutral und kommt nicht frei vor. Füge weitere Quarks hinzu.';
    else if (!h.typ) { m = n === 2 ? 'Zwei Quarks oder zwei Antiquarks sind nie farbneutral. Möglich sind Quark und Antiquark oder drei Quarks.' : 'Diese Mischung ist kein Baryon. Für ein Baryon brauchst du drei Quarks, für ein Antibaryon drei Antiquarks.'; art = 'nok'; }
    else if (h.top) { m = 'Das Top-Quark zerfällt nach etwa 5·10⁻²⁵ s. Das ist zu kurz, um ein Hadron zu bilden.'; art = 'nok'; }
    else if (!neutral()) { m = h.typ === 'Meson' ? 'Noch nicht farbneutral: Farbe und Antifarbe müssen zusammenpassen, zum Beispiel rot und antirot.' : 'Noch nicht farbneutral: Die drei Quarks müssen drei verschiedene Farben tragen.'; art = 'nok'; }
    else { art = 'ok'; if (h.sym) entdeckt.set(h.sym, h.name); m = `<b>${h.typ}</b>: ${h.sym ? `Das ist ${h.sym} (${h.name}).` : 'Diese Kombination ist erlaubt. Sie gehört nicht zu den hier hinterlegten bekannten Hadronen.'}${{ duu: ' Auch das kurzlebige Δ⁺ hat denselben Quarkinhalt, aber eine größere Masse.', ddu: ' Auch das kurzlebige Δ⁰ hat denselben Quarkinhalt, aber eine größere Masse.', dsu: ' Auch das Σ⁰ hat denselben Quarkinhalt.' }[wahl.map(w => w.q).sort().join('')] || ''}`; }
    const mitte = n ? `<div class="kennzahlen"><div class="kennzahl"><span class="gr">Ladung Q (in e)</span><span class="wert">${X.drittel(h.Q3)}</span></div><div class="kennzahl"><span class="gr">Baryonenzahl B</span><span class="wert">${X.drittel(h.B3)}</span></div><div class="kennzahl"><span class="gr">Farbneutral</span><span class="wert">${neutral() ? 'ja' : 'nein'}</span></div></div>` : '';
    $('hadron').innerHTML = `<p class="meldung ${art}">${m}</p>${mitte}`;
    $('farben').innerHTML = n ? wahl.map((w, i) => `<div class="field"><label for="f${i}">${X.zeichen(w.q)}</label><select id="f${i}">${Object.keys(FARBEN).map(k => `<option value="${k}" ${w.f === k ? 'selected' : ''}>${X.istAnti(w.q) ? 'anti' : ''}${FARBEN[k][0]}</option>`).join('')}</select></div>`).join('') : '<p class="muted">Noch keine Quarks gewählt.</p>';
    wahl.forEach((w, i) => $('f' + i).onchange = e => { w.f = e.target.value; bau(); $('f' + i).focus(); });
    $('liste').innerHTML = entdeckt.size ? [...entdeckt].map(([s, nm]) => `<li title="${nm}">${s}</li>`).join('') : '<li>noch nichts</li>';
  }

  // ---------- Standardmodell-Tafel ----------
  const Q = (id, fam) => ({ id, n: QUARKS[id].n, art: 'Quark', Q: X.drittel(QUARKS[id].Q3), fam, ww: ['stark', 'em', 'schwach', 'grav'] });
  const LT = (id, sym, n, q, fam, m, t) => ({ id, sym, n, art: 'Lepton', Q: q, fam, m, t, ww: q === '0' ? ['schwach', 'grav'] : ['em', 'schwach', 'grav'] });
  const TAFEL = [
    { ...Q('u', 1), m: '≈ 2,2 MeV/c²', t: 'Baustein von Proton (uud) und Neutron (udd).' }, { ...Q('c', 2), m: '≈ 1,27 GeV/c²', t: '1974 durch das J/ψ-Meson nachgewiesen.' }, { ...Q('t', 3), m: '≈ 173 GeV/c²', t: 'Das schwerste bekannte Elementarteilchen, 1995 am Tevatron entdeckt.' },
    { id: 'g', sym: 'g', n: 'Gluon', art: 'Austauschteilchen', Q: '0', m: '0', t: 'Vermittelt die starke Wechselwirkung zwischen Farbladungen. Es trägt selbst Farbladung, deshalb nimmt die Kraft zwischen Quarks mit wachsendem Abstand nicht ab.', ww: ['stark'], von: 'stark' },
    { id: 'H', sym: 'H', n: 'Higgs-Boson', art: 'Higgs-Boson', Q: '0', m: '≈ 125 GeV/c²', t: 'Anregung des Higgs-Feldes, das den Elementarteilchen ihre Masse verleiht. 2012 am LHC entdeckt.', ww: ['schwach'] },
    { ...Q('d', 1), m: '≈ 4,7 MeV/c²', t: 'Baustein von Proton und Neutron. Beim β⁻-Zerfall wandelt sich ein d- in ein u-Quark um.' }, { ...Q('s', 2), m: '≈ 93 MeV/c²', t: 'Baustein „seltsamer“ Hadronen wie Kaon und Λ.' }, { ...Q('b', 3), m: '≈ 4,18 GeV/c²', t: '1977 durch das Υ-Meson nachgewiesen.' },
    { id: 'γ', sym: 'γ', n: 'Photon', art: 'Austauschteilchen', Q: '0', m: '0', t: 'Vermittelt die elektromagnetische Wechselwirkung. Weil es keine Masse hat, ist die Reichweite unbegrenzt.', ww: ['em'], von: 'em' }, null,
    LT('e', 'e⁻', 'Elektron', '−1', 1, '0,511 MeV/c²', 'Bildet die Hülle der Atome und ist stabil.'), LT('μ', 'μ⁻', 'Myon', '−1', 2, '105,7 MeV/c²', 'Schwerer Verwandter des Elektrons mit einer Lebensdauer von 2,2 µs.'), LT('τ', 'τ⁻', 'Tauon', '−1', 3, '1,777 GeV/c²', 'Das schwerste Lepton. Es kann sogar in Hadronen zerfallen.'),
    { id: 'Z', sym: 'Z⁰', n: 'Z-Boson', art: 'Austauschteilchen', Q: '0', m: '91,19 GeV/c²', t: 'Vermittelt die schwache Wechselwirkung ohne Ladungsaustausch.', ww: ['schwach'], von: 'schwach' }, null,
    LT('νe', 'νₑ', 'Elektron-Neutrino', '0', 1, 'sehr klein', 'Entsteht zum Beispiel bei der Kernfusion in der Sonne.'), LT('νμ', 'νμ', 'Myon-Neutrino', '0', 2, 'sehr klein', 'Entsteht zum Beispiel beim Zerfall von Pionen.'), LT('ντ', 'ντ', 'Tau-Neutrino', '0', 3, 'sehr klein', 'Im Jahr 2000 direkt nachgewiesen.'),
    { id: 'W', sym: 'W±', n: 'W-Bosonen', art: 'Austauschteilchen', Q: '±1', m: '80,4 GeV/c²', t: 'Vermitteln die schwache Wechselwirkung und wandeln dabei Teilchen ineinander um, zum Beispiel d → u. Die große Masse erklärt die sehr kurze Reichweite.', ww: ['em', 'schwach'], von: 'schwach' }, null
  ];
  const WW = [['stark', 'Starke Wechselwirkung', 'Austauschteilchen: Gluonen. Reichweite etwa 10⁻¹⁵ m. Wirkt auf alles mit Farbladung: Quarks und Gluonen. Sie bindet Quarks zu Hadronen und als Restwechselwirkung Nukleonen zu Kernen.'],
    ['em', 'Elektromagnetische Wechselwirkung', 'Austauschteilchen: Photon. Reichweite unbegrenzt. Wirkt auf alle elektrisch geladenen Teilchen. Sie hält Atome und Moleküle zusammen.'],
    ['schwach', 'Schwache Wechselwirkung', 'Austauschteilchen: W⁺, W⁻ und Z⁰. Reichweite etwa 10⁻¹⁸ m. Wirkt auf alle Quarks und Leptonen. Sie ermöglicht Umwandlungen wie den β-Zerfall.'],
    ['grav', 'Gravitation', 'Sie gehört nicht zum Standardmodell. Ein Austauschteilchen (Graviton) ist nur vermutet. Zwischen einzelnen Teilchen ist sie verschwindend klein.']];
  const FC = { Quark: 'var(--f-informatik)', Lepton: 'var(--f-chemie)', Austauschteilchen: 'var(--f-mathematik)', 'Higgs-Boson': 'var(--f-geographie)' };
  let aktiv = 'u', ww = null;
  function tafel() {
    $('tafel').innerHTML = ['1. Familie', '2. Familie', '3. Familie', 'Austausch', 'Higgs'].map(k => `<div class="sm-kopf">${k}</div>`).join('') + TAFEL.map(t => t ? `<button type="button" class="sm-t" data-id="${t.id}" aria-label="${t.n}, Ladung ${t.Q}" aria-pressed="${t.id === aktiv}" style="--sm:${FC[t.art]};${ww && ww !== 'grav' && !t.ww.includes(ww) ? 'opacity:.3' : ''}"><b>${t.sym || t.id}</b><span class="nm">${t.n}</span><span>Q = ${t.Q}</span></button>` : '<span></span>').join('');
    $('tafel').querySelectorAll('button').forEach(b => b.onclick = () => { aktiv = b.dataset.id; tafel(); $('tafel').querySelector(`[data-id="${aktiv}"]`).focus(); });
    const t = TAFEL.find(x => x && x.id === aktiv), w = WW.find(x => x[0] === ww);
    $('info').innerHTML = (w ? `<p class="meldung ok"><b>${w[1]}.</b> ${w[2]}</p>` : '') + `<h2 style="margin-top:1rem">${t.n} (${t.sym || t.id})</h2><p>${t.t}</p><dl class="werte"><dt>Gruppe</dt><dd>${t.art}${t.fam ? `, ${t.fam}. Familie` : ''}</dd><dt>Ladung Q (in e)</dt><dd>${t.Q}</dd><dt>Masse</dt><dd>${t.m}</dd><dt>${t.von ? 'Vermittelt' : 'Nimmt teil an'}</dt><dd>${(t.von ? [t.von] : t.ww.filter(x => x !== 'grav')).map(x => ({ stark: 'stark', em: 'elektromagnetisch', schwach: 'schwach' }[x])).join(', ')}</dd></dl>${t.art === 'Quark' || t.art === 'Lepton' ? '<p class="muted">Zu jedem Quark und Lepton gibt es ein Antiteilchen mit gleicher Masse und entgegengesetzten Ladungen.</p>' : ''}`;
    $('ww').innerHTML = WW.map(x => `<button type="button" class="auf" data-w="${x[0]}" aria-pressed="${x[0] === ww}">${x[1]}</button>`).join('');
    $('ww').querySelectorAll('button').forEach(b => b.onclick = () => { ww = ww === b.dataset.w ? null : b.dataset.w; tafel(); $('ww').querySelector(`[data-w="${b.dataset.w}"]`).focus(); });
  }

  // ---------- Reaktionen ----------
  let R = [['n'], ['p', 'e-']], seite = 1;
  const alle = [...X.REAKTIONEN.map(r => [r[0], r[1]]), ...X.VERBOTEN].sort((a, b) => X.text(...a).localeCompare(X.text(...b), 'de'));   // gemischt, damit die Reihenfolge nichts verrät
  function reaktion() {
    const [v, n] = R, s = l => l.length ? l.map(i => T[i].sym).join(' + ') : '…';
    $('reakt').textContent = s(v) + '  →  ' + s(n);
    $('vor').setAttribute('aria-pressed', seite === 0); $('nach').setAttribute('aria-pressed', seite === 1);
    if (!v.length || !n.length) { $('bilanz').innerHTML = '<p class="meldung">Wähle auf beiden Seiten mindestens ein Teilchen.</p>'; return; }
    const e = X.pruefe(v, n), z = x => x > 0 ? '+' + x : String(x).replace('-', '−'), bem = X.REAKTIONEN.find(r => X.text(r[0], r[1]) === X.text(v, n));
    $('bilanz').innerHTML = `<table class="tabelle"><thead><tr><th scope="col">Erhaltungsgröße</th><td>vorher</td><td>nachher</td><td>erhalten?</td></tr></thead><tbody>${e.zeilen.map(x => `<tr><th scope="row">${x.name}</th><td>${z(x.vor)}</td><td>${z(x.nach)}</td><td><b>${x.ok ? '✓ ja' : '✗ nein'}</b></td></tr>`).join('')}<tr><th scope="row">Ruheenergie in MeV</th><td>${fmt(e.mv, 1)}</td><td>${fmt(e.mn, 1)}</td><td><b>${e.zerfall ? e.energie ? '✓ reicht' : '✗ zu klein' : e.mn > e.mv ? 'Bewegungsenergie nötig' : '✓ reicht'}</b></td></tr></tbody></table>` +
      (e.erlaubt ? `<p class="meldung ok"><b>Möglich.</b> Alle Erhaltungssätze sind erfüllt. Art der Wechselwirkung: ${e.ww}. ${bem ? bem[2] : ''}</p>`
        : `<p class="meldung nok"><b>Nicht möglich.</b> ${e.zeilen.filter(x => !x.ok).map(x => 'Verletzt: ' + x.name + '.').join(' ')}${e.energie ? '' : ' Bei einem Zerfall muss die Ruheenergie vorher größer sein als nachher.'}${e.impuls ? '' : ' Energie und Impuls lassen sich mit nur einem Teilchen nach der Reaktion nicht gleichzeitig erhalten.'}</p>`);
  }
  $('beispiel').innerHTML = '<option value="">– auswählen –</option>' + alle.map((r, i) => `<option value="${i}">${X.text(...r)}</option>`).join('');
  $('beispiel').onchange = e => { if (e.target.value !== '') { R = alle[+e.target.value].map(l => [...l]); reaktion(); } };
  $('vor').onclick = () => { seite = 0; reaktion(); }; $('nach').onclick = () => { seite = 1; reaktion(); };
  $('teilchen').innerHTML = Object.values(T).map(t => `<button type="button" class="btn ghost" data-t="${t.id}" title="${t.n}" aria-label="${t.n} hinzufügen">${t.sym}</button>`).join('');
  $('teilchen').querySelectorAll('button').forEach(b => b.onclick = () => { if (R[seite].length < 4) R[seite].push(b.dataset.t); reaktion(); });
  $('zurueck').onclick = () => { R[seite].pop(); reaktion(); }; $('rleer').onclick = () => { R = [[], []]; seite = 0; $('beispiel').value = ''; reaktion(); };

  knoepfe($('quarks'), [...'udscbt']); knoepfe($('antiquarks'), [...'UDSCBT']); $('leeren').onclick = () => { wahl = []; bau(); };
  auftraege($('a1'), [
    { t: 'Baue das Proton und das Neutron. Welches Quark muss man im Proton austauschen, damit ein Neutron entsteht?', typ: 'wahl', optionen: ['ein u-Quark durch ein d-Quark', 'ein d-Quark durch ein u-Quark', 'ein u-Quark durch ein s-Quark'], richtig: 0, erkl: 'Proton: uud, Neutron: udd. Genau diese Umwandlung findet beim β⁺-Zerfall im Kern statt.' },
    { t: 'Finde ein Baryon mit der Ladung +2. Welchen Quarkinhalt hat es?', typ: 'wahl', optionen: ['ddd', 'uud', 'uuu'], richtig: 2, erkl: '$3\\cdot\\tfrac{2}{3}=2$. Das Teilchen heißt Δ⁺⁺. Drei gleiche Quarks waren ein wichtiger Hinweis auf die Farbladung.' },
    { t: 'Welche Ladung (in e) hat das Meson aus einem c-Quark und einem Anti-d-Quark?', typ: 'zahl', richtig: 1, einheit: 'e', tipp: 'Die Ladung eines Antiquarks ist entgegengesetzt zu der des Quarks.', erkl: '$\\tfrac{2}{3}+\\tfrac{1}{3}=1$. Das ist das D⁺-Meson.' },
    { t: 'Kann ein Hadron aus Quarks eine drittelzahlige Gesamtladung haben, wenn es farbneutral ist?', typ: 'wahl', optionen: ['Ja, zum Beispiel uu', 'Nein, farbneutrale Kombinationen haben immer ganzzahlige Ladung', 'Ja, aber nur Mesonen'], richtig: 1, erkl: 'Drei Quarks oder Quark und Antiquark ergeben immer eine ganze Zahl. Deshalb beobachtet man keine Drittelladungen.' }]);
  auftraege($('a2'), [
    { t: 'Welche Teilchen spüren nur die schwache Wechselwirkung (und die Gravitation)?', typ: 'wahl', optionen: ['Elektronen', 'Neutrinos', 'Quarks'], richtig: 1, erkl: 'Neutrinos haben weder elektrische Ladung noch Farbladung. Deshalb durchdringen sie die Erde fast ungehindert.' },
    { t: 'Aus welcher Familie besteht die gewöhnliche Materie um uns?', typ: 'wahl', optionen: ['aus der 1. Familie', 'aus der 2. Familie', 'aus allen drei Familien gleich'], richtig: 0, erkl: 'u-Quark, d-Quark und Elektron genügen für alle Atome. Teilchen der 2. und 3. Familie zerfallen rasch, Neutrinos ausgenommen.' },
    { t: 'Warum hat die schwache Wechselwirkung eine so kurze Reichweite?', typ: 'wahl', optionen: ['Weil sie nur auf Neutrinos wirkt', 'Weil ihre Austauschteilchen eine sehr große Masse haben', 'Weil ihre Austauschteilchen elektrisch neutral sind'], richtig: 1, erkl: 'W- und Z-Bosonen haben 80 bis 91 GeV/c². Je größer die Masse, desto kürzer die Reichweite.' }]);
  auftraege($('a3'), [
    { t: 'Warum genügt „n → p + e⁻“ nicht für den β⁻-Zerfall? Lade die Reaktion und lies die Bilanz.', typ: 'wahl', optionen: ['Die elektrische Ladung ist nicht erhalten', 'Die Baryonenzahl ist nicht erhalten', 'Die Elektron-Leptonenzahl ist nicht erhalten'], richtig: 2, erkl: 'Es fehlt ein Teilchen mit $L_e=-1$ und $Q=0$: das Anti-Elektron-Neutrino.' },
    { t: 'Ergänze μ⁻ → e⁻ + … so, dass alle Erhaltungssätze erfüllt sind.', typ: 'wahl', optionen: ['γ', 'νₑ + ν̄μ', 'ν̄ₑ + νμ'], richtig: 2, erkl: 'Vorher: $L_\\mu=1$, $L_e=0$. Nachher liefert νμ die Myonzahl 1, und ν̄ₑ gleicht das Elektron aus.' },
    { t: 'Warum ist das Proton nach heutigem Wissen stabil?', typ: 'wahl', optionen: ['Es ist das leichteste Baryon, die Baryonenzahl muss erhalten bleiben', 'Es enthält keine Quarks', 'Es ist elektrisch geladen'], richtig: 0, erkl: 'Bei einem Zerfall müsste wieder ein Baryon entstehen, aber es gibt kein leichteres.' },
    { t: 'Bei p + p → p + p + p + p̄ entstehen zwei zusätzliche Teilchen. Wie groß ist ihre Ruheenergie zusammen?', typ: 'zahl', richtig: 1876.6, tol: 0.01, einheit: 'MeV', tipp: 'Vergleiche die Ruheenergien vorher und nachher.', erkl: 'Es kommen ein Proton und ein Antiproton dazu: $2\\cdot 938{,}3\\,\\mathrm{MeV}$. Diese Energie stammt aus der Bewegungsenergie.' }]);
  bau(); tafel(); reaktion(); reiter('reiter', () => {});
})();
