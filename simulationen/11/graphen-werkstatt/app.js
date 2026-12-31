// Graphen-Werkstatt: zeichnen mit Adjazenzmatrix, Eigenschaften bestimmen, Situationen modellieren. Rechnen und Zeichnen übernimmt js/graph.js.
(() => {
  const { $, reiter, auftraege } = LernLab.labor, X = LernLab.graph, D = LernLab.graphenWerkstatt, esc = X.esc, wahl = (l, id, sel) => `<select id="${id}">${l.map(([v, t]) => `<option value="${v}"${v === sel ? ' selected' : ''}>${t}</option>`).join('')}</select>`;

  // ---------- 1 Zeichnen und Matrix ----------
  let B = D.BEISPIELE[0], ed = null, letzte = null, mein = B.G;
  function rechts(G, an) {
    const l = X.kanten(G), sym = G.m.every((z, i) => z.every((g, j) => g === G.m[j][i])), neu = new Set(); if (letzte && letzte.length === G.m.length) G.m.forEach((z, i) => z.forEach((g, j) => { if (g !== letzte[i][j]) neu.add(`${i},${j}`); })); letzte = G.m.map(z => [...z]); mein = G;
    $('m1').innerHTML = `<h2>Adjazenzmatrix</h2>${X.matrix(G, { klick: true, neu, an })}<p class="muted">Die Zeile sagt, wo die Kante beginnt, die Spalte, wo sie endet. 0 bedeutet: keine Kante.</p>
      <p><b>${G.k.length}</b> Knoten, <b>${l.length}</b> ${l.length === 1 ? 'Kante' : 'Kanten'}. ${!l.length ? 'Zeichne eine Kante und beobachte die Matrix.' : G.gerichtet ? (sym ? 'Die Matrix ist zufällig symmetrisch, denn zu jeder Kante gibt es die Gegenrichtung.' : 'Jede Kante steht genau einmal in der Matrix.') : 'Der Graph ist ungerichtet. Jede Kante steht zweimal in der Matrix, deshalb ist sie symmetrisch zur Diagonalen.'}</p>`;
    $('m1').querySelectorAll('button[data-a]').forEach(b => { b.onclick = () => { const a = +b.dataset.a, c = +b.dataset.b; ed.kante(a, c); const n = $('m1').querySelector(`button[data-a="${a}"][data-b="${c}"]`); if (n) n.focus(); }; });
  }
  const text1 = () => { $('b1t').innerHTML = B.frei ? 'Überlege dir selbst, wofür Knoten und Kanten stehen.' : `<b>Knoten:</b> ${B.k}. <b>Kante:</b> ${B.e.replace(/\.$/, '')}.`; };
  $('b1').innerHTML = D.BEISPIELE.map((b, i) => `<option value="${i}">${b.t}</option>`).join(''); ed = LernLab.graphEditor($('e1'), { G: B.G, schalter: true, aendern: G => rechts(G) }); text1(); rechts(B.G);
  $('b1').onchange = e => { B = D.BEISPIELE[+e.target.value]; letzte = null; ed.setze(B.G, true); text1(); rechts(B.G); };

  // ---------- 2 Eigenschaften ----------
  let G2 = X.kopie(D.BEISPIELE[3].G), zeig = {}, a2 = {}, geprueft = false;
  const ZH = G => { const z = X.zusammen(G); return z.stark ? 'stark' : z.schwach && G.gerichtet ? 'schwach' : 'nein'; }, N = i => esc(G2.k[i].n), P = l => X.wegText(G2, l).replace(/[<>&]/g, ''), kan = l => l.slice(1).map((b, i) => [l[i], b]);
  const FRAGEN = () => [['ger', 'Richtung', [['ja', 'gerichtet'], ['nein', 'ungerichtet']]], ['gew', 'Gewichte', [['ja', 'gewichtet'], ['nein', 'nicht gewichtet']]], ['zh', 'Zusammenhang', G2.gerichtet ? [['stark', 'stark zusammenhängend'], ['schwach', 'nur schwach zusammenhängend'], ['nein', 'nicht zusammenhängend']] : [['stark', 'zusammenhängend'], ['nein', 'nicht zusammenhängend']]], ['zy', 'Zyklus', [['ja', 'enthält einen Zyklus'], ['nein', 'zyklenfrei']]]];
  function befund() {
    const z = X.zusammen(G2), c = X.zyklus(G2), h = ZH(G2), o = z.ohne; return {
      ger: [G2.gerichtet ? 'ja' : 'nein', G2.gerichtet ? 'Die Kanten sind Pfeile.' : 'Die Kanten haben keine Pfeilspitzen, sie gelten in beide Richtungen.'], gew: [G2.gewichtet ? 'ja' : 'nein', G2.gewichtet ? 'An den Kanten stehen Zahlen.' : 'An den Kanten stehen keine Zahlen.'],
      zh: [h, h === 'stark' ? (G2.gerichtet ? 'Von jedem Knoten führt ein Pfad zu jedem anderen.' : 'Zwischen je zwei Knoten gibt es einen Pfad.') : h === 'schwach' ? `Von ${N(o[0])} führt kein Pfad nach ${N(o[1])}. Beachtet man die Richtungen nicht, sind aber alle Knoten verbunden.` : `Zwischen ${N(o[0])} und ${N(o[1])} gibt es keinen Pfad${G2.gerichtet ? ', auch nicht ohne Beachtung der Richtungen' : ''}.`, o ? { knoten: { [o[0]]: 'dran', [o[1]]: 'zu' } } : null],
      zy: [c ? 'ja' : 'nein', c ? `Zum Beispiel ${P(c)}.` : 'Kein Pfad führt zum Ausgangsknoten zurück, ohne eine Kante doppelt zu benutzen.', c ? { kanten: kan(c), knoten: Object.fromEntries(c.map(i => [i, 'da'])) } : null] };
  }
  const bild2 = () => { $('g2').innerHTML = X.svg(G2, zeig); };
  function eigenschaften() {
    bild2(); const F = FRAGEN(), R = befund(); $('q2').innerHTML = `<h2>Welche Eigenschaften hat dieser Graph?</h2>${F.map(([k, t, l]) => { const r = R[k]; return `<div class="field"><label for="q2${k}">${t}</label>${wahl([['', 'wählen'], ...l], 'q2' + k, a2[k] || '')}</div>${geprueft && a2[k] ? `<p class="meldung ${a2[k] === r[0] ? 'ok' : 'nok'}">${a2[k] === r[0] ? '<b>Richtig.</b>' : `<b>Nein:</b> ${l.find(x => x[0] === r[0])[1]}.`} ${r[1]}${r[2] ? ` <button type="button" class="btn ghost kl" data-z="${k}">Im Graphen zeigen</button>` : ''}</p>` : ''}`; }).join('')}<div class="aktionen"><button type="button" class="btn" id="p2">Prüfen</button></div>`;
    F.forEach(([k]) => { $('q2' + k).onchange = e => { a2[k] = e.target.value; }; }); $('p2').onclick = () => { geprueft = true; eigenschaften(); if (F.some(([k]) => !a2[k])) $('q2').insertAdjacentHTML('beforeend', '<p class="meldung">Wähle zu jeder Eigenschaft etwas aus.</p>'); $('p2').focus({ preventScroll: true }); };
    $('q2').querySelectorAll('[data-z]').forEach(b => { b.onclick = () => { zeig = R[b.dataset.z][2]; bild2(); }; }); pfadTeil();
  }
  function pfadTeil() {
    const o = G2.k.map((k, i) => [i, esc(k.n)]); $('w2').innerHTML = `<h3>Pfad suchen</h3><div class="ma-form"><div class="field"><label for="wa">von</label>${wahl(o, 'wa', 0)}</div><div class="field"><label for="wb">nach</label>${wahl(o, 'wb', Math.min(1, o.length - 1))}</div><button type="button" class="btn ghost" id="ws">Suchen</button></div><div id="we" aria-live="polite"></div>`;
    $('ws').onclick = () => { const a = +$('wa').value, b = +$('wb').value, p = X.pfad(G2, a, b); if (a === b) { zeig = { knoten: { [a]: 'dran' } }; bild2(); $('we').innerHTML = '<p>Wähle zwei verschiedene Knoten.</p>'; return; } const e = X.erreichbar(G2, a); zeig = p ? { knoten: Object.fromEntries(p.map(i => [i, 'da'])), kanten: kan(p) } : { knoten: Object.fromEntries(G2.k.map((_, i) => [i, i === a ? 'dran' : i === b ? 'zu' : e[i] ? 'da' : ''])) }; bild2();
      $('we').innerHTML = p ? `<p class="meldung ok">${N(b)} ist von ${N(a)} aus erreichbar: ${P(p)}. Der Pfad hat ${p.length - 1} ${p.length === 2 ? 'Kante' : 'Kanten'}.</p>` : `<p class="meldung nok">${N(b)} ist von ${N(a)} aus nicht erreichbar. ${e.filter(Boolean).length > 1 ? 'Erreichbar sind die farbigen Knoten.' : `Von ${N(a)} aus ist kein anderer Knoten erreichbar.`}</p>`; };
  }
  const neu2 = G => { G2 = X.kopie(G); zeig = {}; a2 = {}; geprueft = false; eigenschaften(); }, muenze = () => Math.random() < .5;
  $('n2').onclick = () => neu2(X.zufall({ n: 5 + Math.floor(Math.random() * 3), gerichtet: Math.random() < .6, gewichtet: muenze(), dichte: Math.random() * .7, zusammen: Math.random() < .7 })); $('e2').onclick = () => neu2(mein);

  // ---------- 3 Modellieren ----------
  let f = 0, a3 = {}, ed3 = null; const mischung = D.FAELLE.map(F => F.o.map(l => [l[1], l[0], l[2]]));
  function fall() {
    const F = D.FAELLE[f]; a3 = {}; $('t3').innerHTML = `<div class="kontext"><p>${F.text}</p></div><h2>Schritt 1: Was ist was?</h2><div class="ma-form"><div class="field"><label for="k3">Knoten sind</label>${wahl([['', 'wählen'], ...mischung[f][0].map(x => [x, x])], 'k3', '')}</div><div class="field"><label for="c3">Kanten stehen für</label>${wahl([['', 'wählen'], ...mischung[f][1].map(x => [x, x])], 'c3', '')}</div><button type="button" class="btn" id="p3">Prüfen</button></div><div id="r3" aria-live="polite"></div>`;
    $('z3').hidden = true; $('p3').onclick = () => { const k = $('k3').value, c = $('c3').value, ok = k === F.o[0][0] && c === F.o[1][0]; $('r3').innerHTML = !k || !c ? '<p class="meldung">Wähle beides aus.</p>' : ok ? '<p class="meldung ok"><b>Richtig.</b> Zeichne jetzt den Graphen.</p>' : `<p class="meldung nok">${k !== F.o[0][0] ? 'Knoten sind die Dinge, die verbunden werden.' : 'Kanten sind die Verbindungen zwischen zwei Knoten.'} Lies noch einmal genau.</p>`; if (ok) zeichnen(); };
  }
  function zeichnen() {
    const F = D.FAELLE[f]; $('z3').hidden = false; $('e3').innerHTML = ''; $('r3b').innerHTML = ''; ed3 = LernLab.graphEditor($('e3'), { G: { ...F.G, m: X.leer(F.G.k.length), gerichtet: false, gewichtet: false }, fest: true, schalter: true, lang: true, aendern: () => { $('r3b').innerHTML = ''; } });
    $('p3b').onclick = () => { const l = D.vergleiche(F.G, ed3.G()), x = ed3.G(); if (l.length) { $('r3b').innerHTML = `<p class="meldung nok">${esc(l[0])}${l.length > 1 && x.gerichtet === F.G.gerichtet && x.gewichtet === F.G.gewichtet ? ` Insgesamt stimmen ${l.length} Stellen noch nicht.` : ''}</p>`; return; } $('r3b').innerHTML = `<div class="meldung ok"><b>Dein Graph passt zum Text.</b> ${F.warum.join(' ')}</div>${X.matrix(F.G)}<div class="aktionen">${f < D.FAELLE.length - 1 ? '<button type="button" class="btn" id="w3">Nächster Fall</button>' : ''}</div>`; if ($('w3')) $('w3').onclick = () => { f++; $('f3').value = f; fall(); $('f3').focus(); }; };
  }
  $('f3').innerHTML = D.FAELLE.map((F, i) => `<option value="${i}">${F.t}</option>`).join(''); $('f3').onchange = e => { f = +e.target.value; fall(); };

  auftraege($('auf'), [
    { t: 'Ein ungerichteter Graph hat 7 Kanten. Wie viele Felder der Adjazenzmatrix sind dann von 0 verschieden?', typ: 'zahl', richtig: 14, tol: .001, tipp: 'Wähle das Busnetz, zähle die Kanten und die farbigen Felder.', erkl: 'Jede Kante steht zweimal in der Matrix, einmal für jede Richtung.' },
    { t: 'Woran erkennst du an der Matrix eines gerichteten Graphen, dass von einem Knoten keine Kante ausgeht?', typ: 'wahl', optionen: ['Seine Zeile enthält nur Nullen.', 'Seine Spalte enthält nur Nullen.', 'Auf der Diagonalen steht eine 0.'], richtig: 0, tipp: 'Sieh dir im Aufgabenplan die Knoten E und F an.', erkl: 'Die Zeile gehört zu den Kanten, die bei diesem Knoten beginnen.', warum: ['', 'Dann endet an diesem Knoten keine Kante.', 'Auf der Diagonalen steht hier immer 0.'] },
    { t: 'Zeichne einen ungerichteten, zusammenhängenden Graphen mit 6 Knoten und möglichst wenigen Kanten. Wie viele Kanten braucht er?', typ: 'zahl', richtig: 5, tol: .001, tipp: 'Beginne mit einem Knoten. Wie viele Kanten kommen dazu, wenn du einen weiteren Knoten anschließt?', erkl: 'Jeder neue Knoten braucht genau eine Kante. Der Graph ist dann zyklenfrei.' },
    { t: 'Im Plan einer Baustelle entsteht ein Zyklus. Was bedeutet das?', typ: 'wahl', optionen: ['Die Arbeiten lassen sich in keiner Reihenfolge erledigen.', 'Alle Arbeiten können gleichzeitig beginnen.', 'Die Baustelle wird nie leer.'], richtig: 0, tipp: 'Zeichne A → B → C → A. Welche Aufgabe kann beginnen?', erkl: 'Jede Aufgabe im Zyklus wartet auf eine andere. Ein Plan muss deshalb zyklenfrei sein.' },
    { t: 'Ein Straßennetz mit Einbahnstraßen ist nur schwach zusammenhängend. Was heißt das für die Autofahrer?', typ: 'wahl', optionen: ['Es gibt Orte, von denen man nicht überall hinkommt.', 'Manche Orte haben gar keine Straße.', 'Alle Wege sind Umwege.'], richtig: 0, tipp: 'Lösche bei den Einbahnstraßen die Kante von D nach A.', erkl: 'Ohne Beachtung der Richtung hängt alles zusammen, mit den Fahrtrichtungen aber nicht.' }]);
  LernLab.gw = { ed: () => ed, ed3: () => ed3, G2: () => G2, neu2, fall: i => { f = i; fall(); }, befund };
  reiter('reiter', t => { if (t === 'eigenschaften') eigenschaften(); if (t === 'modellieren' && !$('t3').innerHTML) fall(); });
})();
