// Klassen-Werkstatt: Klassen entwerfen (Klassenkarte, Objektkarte, Quelltext), Objekte erzeugen und Methoden aufrufen, Fachbegriffe zuordnen
(() => {
  const { $, reiter, auftraege } = LernLab.labor, J = LernLab.java, C = LernLab.code, esc = C.esc, TYPEN = ['String', 'int', 'double', 'boolean'];
  let tab = 'entwurf';

  // ---------- 1 Entwurf ----------
  const VORL = {
    auto: { n: 'Auto', attr: [['farbe', 'String', 'rot'], ['tempo', 'int', '0'], ['istGestartet', 'boolean', 'false']], meth: [['starten', 'void', '', ''], ['beschleunigen', 'void', 'int', 'betrag'], ['gibTempo', 'int', '', '']] },
    handy: { n: 'Handy', attr: [['marke', 'String', 'Nova'], ['akkustand', 'int', '80']], meth: [['laden', 'void', 'int', 'prozent'], ['istLeer', 'boolean', '', '']] },
    hund: { n: 'Hund', attr: [['name', 'String', 'Bello'], ['gewicht', 'double', '12.5']], meth: [['bellen', 'void', '', ''], ['fressen', 'void', 'double', 'menge']] },
    leer: { n: 'Beispiel', attr: [['name', 'String', 'A']], meth: [] } };
  let E = null; const opt = (l, v) => l.map(([a, b]) => `<option value="${a}"${a === v ? ' selected' : ''}>${b}</option>`).join('');
  function felder() {
    $('kn').value = E.n;
    $('attrL').innerHTML = E.attr.map((a, i) => `<fieldset class="cf-zeile" data-i="${i}"><legend class="visually-hidden">Attribut ${i + 1}</legend><input type="text" data-k="0" aria-label="Name" value="${esc(a[0])}"><select data-k="1" aria-label="Datentyp">${opt(TYPEN.map(t => [t, t]), a[1])}</select><input type="text" data-k="2" aria-label="Attributwert im Beispielobjekt" value="${esc(a[2])}"><button type="button" class="btn ghost kl" data-weg aria-label="Attribut ${esc(a[0])} entfernen">✕</button></fieldset>`).join('') + (E.attr.length ? '<p class="muted">Name, Datentyp, Wert im Beispiel</p>' : '');
    $('methL').innerHTML = E.meth.map((m, i) => `<fieldset class="cf-zeile" data-i="${i}"><legend class="visually-hidden">Methode ${i + 1}</legend><input type="text" data-k="0" aria-label="Name" value="${esc(m[0])}"><select data-k="1" aria-label="Rückgabetyp">${opt([['void', 'void'], ...TYPEN.map(t => [t, t])], m[1])}</select><button type="button" class="btn ghost kl" data-weg aria-label="Methode ${esc(m[0])} entfernen">✕</button><select data-k="2" aria-label="Datentyp des Parameters">${opt([['', 'ohne Parameter'], ...TYPEN.map(t => [t, t])], m[2])}</select><input type="text" data-k="3" aria-label="Name des Parameters" value="${esc(m[3])}"${m[2] ? '' : ' disabled'}></fieldset>`).join('') + (E.meth.length ? '<p class="muted">Name, Rückgabetyp, darunter der Parameter</p>' : '');
  }
  for (const [box, l] of [['attrL', 'attr'], ['methL', 'meth']]) {
    $(box).addEventListener('input', e => { const f = e.target.closest('fieldset'), k = +e.target.dataset.k, z = E[l][+f.dataset.i]; z[k] = e.target.value; if (l === 'meth' && k === 2) { const p = f.querySelector('[data-k="3"]'); p.disabled = !z[2]; if (z[2] && !z[3]) p.value = z[3] = 'wert'; } zeige(); });
    $(box).addEventListener('click', e => { if (e.target.closest('[data-weg]')) { E[l].splice(+e.target.closest('fieldset').dataset.i, 1); felder(); zeige(); $(l + 'N').focus(); } });
  }
  $('kn').addEventListener('input', () => { E.n = $('kn').value; zeige(); }); $('vorl').addEventListener('change', () => { E = structuredClone(VORL[$('vorl').value]); felder(); zeige(); });
  $('attrN').onclick = () => { E.attr.push(['attribut' + (E.attr.length + 1), 'int', '0']); felder(); zeige(); }; $('methN').onclick = () => { E.meth.push(['methode' + (E.meth.length + 1), 'void', '', '']); felder(); zeige(); };
  const LEER = { int: '0', double: '0.0', boolean: 'false', String: '""' }, gross = s => s[0].toUpperCase() + s.slice(1);
  const wert = (v, t) => { v = v.trim(); if (t === 'String') return JSON.stringify(v.replace(/"/g, '')); if (t === 'double') v = v.replace(',', '.'); return v; };
  function quelle(e) {
    return `public class ${e.n} {\n${e.attr.map(a => `  private ${a[1]} ${a[0]};\n`).join('')}\n  public ${e.n}(${e.attr.map(a => `${a[1]} ${a[0]}`).join(', ')}) {\n${e.attr.map(a => `    this.${a[0]} = ${a[0]};\n`).join('')}  }\n${e.meth.map(m => `\n  public ${m[1]} ${m[0]}(${m[2] ? `${m[2]} ${m[3]}` : ''}) {\n    // Hier fehlt noch der Algorithmus.\n${m[1] === 'void' ? '' : `    return ${LEER[m[1]]};\n`}  }\n`).join('')}}`;
  }
  function entwurf() {
    const e = E, NAME = /^[A-Za-zÄÖÜäöüß_][\wÄÖÜäöüß]*$/, f = [], q = quelle(e);
    for (const [n, w] of [[e.n, 'die Klasse'], ...e.attr.map(a => [a[0], 'ein Attribut']), ...e.meth.flatMap(m => [[m[0], 'eine Methode'], ...(m[2] ? [[m[3], 'einen Parameter']] : [])])]) if (!NAME.test(n)) f.push(`„${esc(n)}“ ist kein erlaubter Name für ${w}. Verwende Buchstaben und Ziffern ohne Leerzeichen, vorne einen Buchstaben.`);
    let obj = null; const on = 'mein' + e.n; if (!f.length) try { obj = J.fuehreAus(J.uebersetze(`${q}\n${e.n} ${on} = new ${e.n}(${e.attr.map(a => wert(a[2], a[1]) || '?').join(', ')});`)).bild.objekte[0]; } catch (x) { if (!(x instanceof J.JavaFehler)) throw x; let k = null; try { J.uebersetze(q); } catch (y) { k = y; } f.push(k ? esc(k.message) : 'Ein Attributwert passt nicht zu seinem Datentyp. Ganze Zahlen (int) haben kein Komma, Wahrheitswerte sind true oder false.'); }
    const stil = []; if (/^[a-zäöü]/.test(e.n)) stil.push(`Klassennamen beginnen üblicherweise groß: ${esc(gross(e.n))}.`); for (const n of [...e.attr.map(a => a[0]), ...e.meth.map(m => m[0])]) if (/^[A-ZÄÖÜ]/.test(n)) stil.push(`${esc(n)} beginnt üblicherweise mit einem kleinen Buchstaben.`);
    $('aus').innerHTML = `<div class="karten">${C.klassenkarte({ n: e.n, attr: e.attr.map(a => ({ n: a[0], typ: a[1] })), meth: e.meth.map(m => ({ n: m[0], typ: m[1], ps: m[2] ? [{ typ: m[2], n: m[3] }] : [] })) })}${obj ? C.objektkarte({ ...obj, name: on }) : ''}</div>${f.map(t => `<p class="meldung nok">${t}</p>`).join('')}${stil.length ? `<p class="meldung">${stil.join(' ')}</p>` : ''}<h3>So sieht die Klasse in Java aus</h3>${C.html(q)}`;
  }

  // ---------- 2 Objekte ----------
  const KL = {
    Konto: { q: `public class Konto {\n  private String inhaber;\n  private double stand;\n\n  public Konto(String inhaber) {\n    this.inhaber = inhaber;\n    stand = 0;\n  }\n\n  public void einzahlen(double betrag) {\n    stand = stand + betrag;\n  }\n\n  public void abheben(double betrag) {\n    if (betrag <= stand) {\n      stand = stand - betrag;\n    }\n  }\n\n  public double gibStand() {\n    return stand;\n  }\n}`, w: { inhaber: 'Mia', betrag: '50' } },
    Lampe: { q: `public class Lampe {\n  private boolean istAn;\n  private int helligkeit;\n\n  public Lampe() {\n    istAn = false;\n    helligkeit = 5;\n  }\n\n  public void schalten() {\n    istAn = !istAn;\n  }\n\n  public void setzeHelligkeit(int stufe) {\n    if (stufe >= 1 && stufe <= 10) {\n      helligkeit = stufe;\n    }\n  }\n\n  public boolean gibIstAn() {\n    return istAn;\n  }\n}`, w: { stufe: '8' } },
    Auto: { q: `public class Auto {\n  private String farbe;\n  private int tempo;\n\n  public Auto(String farbe, int tempo) {\n    this.farbe = farbe;\n    this.tempo = tempo;\n  }\n\n  public void beschleunigen(int betrag) {\n    tempo = tempo + betrag;\n  }\n\n  public void bremsen(int betrag) {\n    tempo = tempo - betrag;\n    if (tempo < 0) {\n      tempo = 0;\n    }\n  }\n\n  public void lackieren(String neueFarbe) {\n    farbe = neueFarbe;\n  }\n\n  public int gibTempo() {\n    return tempo;\n  }\n}`, w: { farbe: 'rot', tempo: '30', betrag: '20', neueFarbe: 'blau' } } };
  const W = Object.values(KL).map(k => k.q).join('\n'), PW = J.uebersetze(W); let S = null, namen = [], log = [], bild = null, meld = '';
  $('kls').innerHTML = Object.keys(KL).map(k => `<option>${k}</option>`).join('');
  const frei = k => { let i = 1; const b = k.toLowerCase(); while (namen.some(x => x.n === b + i)) i++; return b + i; };
  const eingaben = (box, ps, pre) => { $(box).innerHTML = ps.map((p, i) => `<div class="field"><label for="${pre}${i}">${esc(p.n)} (${esc(p.typ)})</label><input id="${pre}${i}" type="text" autocomplete="off" spellcheck="false" value="${esc(Object.values(KL).map(k => k.w[p.n]).find(x => x) || '')}"></div>`).join(''); };
  const uebergabe = (ps, pre) => ps.map((p, i) => wert($(pre + i).value, p.typ)).join(', ');
  const start = () => { S = J.sitzung(J.uebersetze(W)); namen = []; log = []; bild = null; meld = ''; };
  const klWahl = () => { const k = $('kls').value; $('on').value = frei(k); eingaben('konP', PW.klassen[k].kon[0].ps, 'kp'); };
  const meWahl = () => { const o = namen.find(x => x.n === $('ob').value), alt = $('me').value, m = o ? PW.klassen[o.k].meth : []; $('me').innerHTML = m.map(x => `<option value="${x.n}">${esc(C.methText(x))}</option>`).join(''); if (m.some(x => x.n === alt)) $('me').value = alt; $('ruf').disabled = !o; paWahl(); };
  const paWahl = () => { const o = namen.find(x => x.n === $('ob').value), m = o && PW.klassen[o.k].meth.find(x => x.n === $('me').value); eingaben('metP', m ? m.ps : [], 'mp'); };
  function tu(code, anzeige) {
    const vor = bild; try { const r = S.fuehre(code); bild = S.bild(); if (vor) bild.objekte.forEach(o => { const v = vor.objekte.find(x => x.id === o.id); if (v) o.attr.forEach((a, i) => { a.neu = a.text !== v.attr[i].text; }); }); log.push([anzeige, r.ausgabe.trim()]); meld = ''; return true; }
    catch (x) { if (!(x instanceof J.JavaFehler)) throw x; meld = /Datentyp/.test(x.message) ? `${esc(x.message)}` : /schon/.test(x.message) ? `Den Objektnamen gibt es schon. Wähle einen anderen.` : esc(x.message); return false; }
  }
  $('neu').onclick = () => { const k = $('kls').value, n = $('on').value.trim(); if (tu(`${k} ${n} = new ${k}(${uebergabe(PW.klassen[k].kon[0].ps, 'kp')});`, `${k} ${n} = new ${k}(${uebergabe(PW.klassen[k].kon[0].ps, 'kp')});`)) { namen.push({ n, k }); $('ob').innerHTML = namen.map(x => `<option>${esc(x.n)}</option>`).join(''); $('ob').value = n; meWahl(); $('on').value = frei(k); } zeige(); };
  $('ruf').onclick = () => { const o = namen.find(x => x.n === $('ob').value); if (!o) return; const m = PW.klassen[o.k].meth.find(x => x.n === $('me').value), a = `${o.n}.${m.n}(${uebergabe(m.ps, 'mp')})`; tu(m.typ === 'void' ? a + ';' : `System.out.println(${a});`, a + ';'); zeige(); };
  $('leer').onclick = () => { start(); $('ob').innerHTML = ''; meWahl(); klWahl(); zeige(); };
  $('kls').addEventListener('change', () => { klWahl(); zeige(); }); $('ob').addEventListener('change', () => { meWahl(); zeige(); }); $('me').addEventListener('change', paWahl);
  function objekte() {
    const o = namen.find(x => x.n === $('ob').value), k = $('kls').value;
    $('aus').innerHTML = `<h3>Objekte</h3>${namen.length ? `<div class="karten">${bild.objekte.map((x, i) => C.objektkarte({ ...x, name: namen[i].n }, { klasse: o && namen[i].n === o.n ? 'gewaehlt' : '' })).join('')}</div>` : '<p class="muted">Noch keine Objekte. Erzeuge rechts eines.</p>'}${meld ? `<p class="meldung nok">${meld}</p>` : ''}
      <h3>Ausgeführte Anweisungen</h3><div class="konsole">${log.length ? log.slice(-8).map(([a, r]) => `${esc(a)}${r ? `   <b>→ Rückgabewert ${esc(r)}</b>` : ''}`).join('\n') : ' '}</div><h3>Klasse ${k}</h3><div class="karten">${C.klassenkarte(PW.klassen[k])}</div><details><summary>Quelltext der Klasse ${k}</summary>${C.html(KL[k].q)}</details>`;
  }

  // ---------- 3 Zuordnen ----------
  const ART = ['Klasse', 'Objekt', 'Attribut', 'Attributwert', 'Methode'], SIT = [
    ['Eine Bücherei verwaltet Bücher. Das Buch buch17 ist gerade verliehen, sein Titel ist „Momo“.', { Klasse: ['Buch'], Objekt: ['buch17'], Attribut: ['titel', 'seitenzahl'], Attributwert: ['"Momo"', '304'], Methode: ['ausleihen()', 'zurueckgeben()'] }],
    ['In einem Rennspiel fährt der Wagen kart3. Er ist blau und hat noch 2 Leben.', { Klasse: ['Kart'], Objekt: ['kart3'], Attribut: ['farbe', 'leben'], Attributwert: ['"blau"', '2'], Methode: ['lenken()', 'bremsen()'] }],
    ['Im Zoo lebt der Elefant dumbo. Er wiegt 4200 kg und wird täglich gefüttert.', { Klasse: ['Elefant'], Objekt: ['dumbo'], Attribut: ['gewicht', 'alter'], Attributwert: ['4200.0', '23'], Methode: ['fuettern()', 'wiegen()'] }],
    ['Eine Schule plant Räume. Raum r204 hat 32 Plätze und einen Beamer.', { Klasse: ['Raum'], Objekt: ['r204'], Attribut: ['plaetze', 'hatBeamer'], Attributwert: ['32', 'true'], Methode: ['belegen()', 'freigeben()'] }],
    ['Ein Musikdienst spielt das Lied lied5. Es dauert 185 Sekunden.', { Klasse: ['Lied'], Objekt: ['lied5'], Attribut: ['dauer', 'interpret'], Attributwert: ['185', '"Die Zwei"'], Methode: ['abspielen()', 'pausieren()'] }],
    ['An der Haltestelle wartet der Bus bus12. Er hat 40 Sitzplätze und fährt nach „Bahnhof“.', { Klasse: ['Bus'], Objekt: ['bus12'], Attribut: ['ziel', 'sitzplaetze'], Attributwert: ['"Bahnhof"', '40'], Methode: ['abfahren()', 'halten()'] }]];
  const HILF = { Klasse: 'Das ist der Bauplan. Klassennamen beginnen groß.', Objekt: 'Das ist ein bestimmtes Exemplar mit eigenem Namen.', Attribut: 'Das ist eine Eigenschaft, für die jedes Objekt einen Wert hat.', Attributwert: 'Das ist der konkrete Wert einer Eigenschaft.', Methode: 'Das ist eine Fähigkeit. Man erkennt sie an den Klammern ().' };
  const misch = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); let akt = null, letzte = -1, gut = 0, ges = 0;
  function neuS() { let i; do i = Math.floor(Math.random() * SIT.length); while (i === letzte); letzte = i; akt = [SIT[i][0], misch(ART.flatMap(a => misch(SIT[i][1][a]).slice(0, a === 'Methode' || a === 'Attribut' ? 2 : 1).map(t => [t, a])))]; zeige(); }
  function sort() {
    $('aus').innerHTML = `<p>${esc(akt[0])}</p><div class="sortier" id="karten">${akt[1].map(([t, a], i) => `<fieldset data-d="${a}"><legend><code>${esc(t)}</code></legend><div class="seg" role="group" aria-label="Fachbegriff zu ${esc(t)}">${ART.map(x => `<button type="button" data-w="${x}">${x}</button>`).join('')}</div><p class="fb" aria-live="polite" hidden></p></fieldset>`).join('')}</div>`;
    $('karten').querySelectorAll('fieldset').forEach(f => { let erst = true; f.querySelectorAll('button').forEach(b => { b.onclick = () => { const ok = b.dataset.w === f.dataset.d, p = f.querySelector('.fb'); f.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); if (erst) { ges++; if (ok) gut++; erst = false; } p.hidden = false; p.className = 'fb meldung ' + (ok ? 'ok' : 'nok'); p.innerHTML = ok ? `<b>Richtig.</b> ${HILF[f.dataset.d]}` : `Noch nicht. ${b.dataset.w}: ${HILF[b.dataset.w]}`; $('stand').textContent = `${gut} von ${ges} beim ersten Versuch richtig`; }; }); });
  }
  $('neuS').onclick = neuS;

  const zeige = () => { if (tab === 'entwurf') entwurf(); else if (tab === 'objekte') objekte(); else if (akt) sort(); };
  E = structuredClone(VORL.auto); felder(); start(); klWahl(); meWahl();
  auftraege($('a1'), [
    { t: 'Ergänze in der Klasse Auto das Attribut <code>kennzeichen</code>. Welcher Datentyp passt?', typ: 'wahl', optionen: ['String', 'int', 'boolean', 'double'], richtig: 0, warum: ['', 'Ein Kennzeichen enthält auch Buchstaben.', 'boolean kennt nur true und false.', 'double ist für Kommazahlen.'], erkl: 'Ein Kennzeichen besteht aus Buchstaben und Ziffern, also ist es eine Zeichenkette.' },
    { t: 'Ändere im Beispielobjekt den Wert von <code>farbe</code>. Welche Karte ändert sich?', typ: 'wahl', optionen: ['nur die Objektkarte', 'nur die Klassenkarte', 'beide Karten', 'keine Karte'], richtig: 0, warum: ['', 'Schau noch einmal auf die eckige Karte: Dort stehen keine Werte.', 'In der Klassenkarte stehen nur Datentyp und Name des Attributs.', 'Probiere es mit einer anderen Farbe aus.'], erkl: 'Werte gehören zum Objekt. Die Klasse legt nur fest, dass es das Attribut gibt.' },
    { t: 'Eine Methode soll das Tempo zurückgeben. Welchen Rückgabetyp braucht sie, wenn <code>tempo</code> den Datentyp int hat?', typ: 'wahl', optionen: ['int', 'void', 'String', 'boolean'], richtig: 0, warum: ['', 'void heißt: Die Methode gibt nichts zurück.', 'Das Tempo ist eine Zahl, keine Zeichenkette.', 'boolean passt nur zu Ja-Nein-Fragen.'], erkl: 'Der Rückgabetyp steht im Methodenkopf vor dem Namen und passt zum zurückgegebenen Wert.' }]);
  auftraege($('a2'), [
    { t: 'Erzeuge ein Konto, zahle 50 ein und versuche, 80 abzuheben. Welcher Wert steht danach in <code>stand</code>?', typ: 'zahl', richtig: 50, tol: .001, tipp: 'Lies im Quelltext nach, wann <code>abheben</code> etwas ändert.', erkl: 'Die Bedingung betrag &lt;= stand ist nicht erfüllt. Deshalb bleibt der Stand gleich.' },
    { t: 'Erzeuge zwei Autos und beschleunige nur eines. Was passiert mit dem anderen?', typ: 'wahl', optionen: ['Es ändert sich nicht.', 'Es wird gleich schnell.', 'Es wird langsamer.', 'Es wird gelöscht.'], richtig: 0, erkl: 'Jedes Objekt hat eigene Attributwerte. Ein Methodenaufruf wirkt auf das Objekt vor dem Punkt.' },
    { t: 'Ein Auto fährt 30. Du rufst <code>bremsen(50)</code> auf. Welches Tempo hat es danach?', typ: 'wahl', optionen: ['0', '−20', '30', '20'], richtig: 0, warum: ['', 'Die Bedingung in der Methode verhindert negative Werte.', 'Das Auto bremst wirklich. Probiere es aus.', 'Rechne 30 − 50 und beachte die Bedingung.'], erkl: '30 − 50 ist negativ. Die Bedingung setzt das Tempo dann auf 0.' },
    { t: 'Was unterscheidet <code>gibStand()</code> von <code>einzahlen(…)</code>?', typ: 'wahl', optionen: ['gibStand() liefert einen Wert zurück und ändert nichts.', 'gibStand() ändert den Stand.', 'einzahlen(…) liefert den neuen Stand zurück.', 'Es gibt keinen Unterschied.'], richtig: 0, warum: ['', 'Beobachte die Objektkarte beim Aufruf.', 'einzahlen hat den Rückgabetyp void.', 'Vergleiche die Rückgabetypen in der Klassenkarte.'], erkl: 'Methoden mit Rückgabetyp beantworten eine Frage. Methoden mit void führen einen Auftrag aus.' }]);
  reiter('reiter', t => { tab = t; if (t === 'sort' && !akt) neuS(); else zeige(); });
})();
