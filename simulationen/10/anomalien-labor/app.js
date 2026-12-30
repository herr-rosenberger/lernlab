// Anomalien-Labor: Redundanz finden, dann ändern, einfügen und löschen, jeweils in einer großen Liste und in verknüpften Tabellen. Rechenteil: daten.js
(() => {
  const { $, reiter, auftraege } = LernLab.labor, S = LernLab.sql, esc = LernLab.code.esc, A = LernLab.anomalien, tab = (T, o = {}) => S.tabelle(T.spalten, T.zeilen, { titel: T.name, ...o }), frag = (q, db, titel) => S.html(q, { klein: true }) + S.ergebnis(S.fuehreAus(q, db), titel, { leer: 'Dazu ist nichts gespeichert.' });
  const kn = (id, t, an, x = '') => `<button type="button" class="btn ${an ? '' : 'ghost'} kl" data-a="${id}" ${x}>${t}</button>`, zelle = (T, k, wann) => (i, c) => c === k && wann(i) ? 'hell' : '';

  // ---------- 1 Redundanz ----------
  const L0 = A.liste(), alle = A.mehrfach(), gefunden = new Set(); let z1 = null;
  function redundanz() {
    const f = z1 && A.fakt(...z1); $('r1').innerHTML = S.tabelle(L0.spalten, L0.zeilen, { titel: 'liste: alle Fänge der Liga', zelle: (i, k) => f && f.zeilen.includes(i) && f.spalten.includes(k) ? 'hell' : '' }); $('r1').querySelectorAll('tbody tr').forEach((tr, i) => [...tr.children].forEach((td, k) => { td.innerHTML = `<button type="button" class="an-z" data-z="${i}" data-k="${k}">${td.innerHTML}</button>`; }));
    if (z1) $('r1').querySelector(`[data-z="${z1[0]}"][data-k="${z1[1]}"]`).focus({ preventScroll: true });
    $('r1m').innerHTML = !z1 ? '<p class="meldung">Tippe auf Zellen. Du siehst dann, wie oft dieselbe Information gespeichert ist.</p>' : !f ? `<p class="meldung">Diese Angabe gehört nur zu Fang ${L0.zeilen[z1[0]][0]}. Sie steht genau einmal da.</p>` : f.zeilen.length > 1 ? `<p class="meldung nok"><b>Redundant:</b> „${esc(f.text)}“ ist ${f.zeilen.length}-mal gespeichert. Einmal würde genügen.</p>` : `<p class="meldung ok">„${esc(f.text)}“ ist nur einmal gespeichert.</p>`;
    $('r1s').textContent = `Mehrfach gespeicherte Informationen gefunden: ${gefunden.size} von ${alle.size}`; if (gefunden.size === alle.size) $('r1m').innerHTML += '<p class="meldung ok"><b>Alle gefunden.</b> Überflüssige Mehrfachspeicherung heißt Redundanz. Welche Probleme sie macht, siehst du in den nächsten Bereichen.</p>';
  }
  $('r1').addEventListener('click', e => { const b = e.target.closest('[data-z]'); if (!b) return; z1 = [+b.dataset.z, +b.dataset.k]; const f = A.fakt(...z1); if (f && f.zeilen.length > 1) gefunden.add(f.text); redundanz(); });

  // ---------- 2 Ändern ----------
  let L2, D2; const NEU = 4300;
  function aendern() {
    const alt = L2.zeilen.filter(z => z[2] === 'Ahornfurt' && z[3] !== NEU).length, neu = 4 - alt, rechts = D2.ort.zeilen[0][2] === NEU, q1 = "SELECT DISTINCT ort, einwohner\nFROM liste\nWHERE ort = 'Ahornfurt'", q2 = "SELECT name, einwohner\nFROM ort\nWHERE name = 'Ahornfurt'";
    $('ae').innerHTML = `<div><h3>Eine große Liste</h3>${tab(L2, { zelle: (i, k) => k === 3 && L2.zeilen[i][2] === 'Ahornfurt' ? L2.zeilen[i][3] === NEU ? 'neuw' : 'hell' : '' })}<p>${L2.zeilen.map((z, i) => z[2] === 'Ahornfurt' && z[3] !== NEU ? kn(i, `Zeile ${z[0]} ändern`) : '').join(' ')}</p>${frag(q1, { liste: L2 }, 'Antwort der Datenbank')}<p class="meldung ${neu && alt ? 'nok' : ''}">${neu && alt ? `<b>Widerspruch.</b> ${neu} von 4 Zellen geändert, Ahornfurt hat jetzt zwei verschiedene Einwohnerzahlen. Der Datenbestand ist inkonsistent.` : alt ? 'Noch ist nichts geändert. Alle vier Zeilen sagen dasselbe.' : 'Alle vier Zellen sind geändert. Erst jetzt ist der Datenbestand wieder konsistent.'}</p></div>
      <div><h3>Verknüpfte Tabellen</h3>${tab(D2.ort, { zelle: (i, k) => i === 0 && k === 2 ? rechts ? 'neuw' : 'hell' : '' })}<p>${rechts ? '' : kn('ort', 'Ahornfurt ändern')}</p>${frag(q2, D2, 'Antwort der Datenbank')}<p class="meldung ${rechts ? 'ok' : ''}">${rechts ? '<b>Fertig.</b> Eine Zelle genügt. Ein Widerspruch kann gar nicht entstehen.' : 'Die Einwohnerzahl steht nur an einer Stelle.'}</p></div>`;
  }
  const start2 = () => { L2 = A.liste(); D2 = A.geteilt(); aendern(); };
  $('ae').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'ort') D2.ort.zeilen[0][2] = NEU; else L2.zeilen[+b.dataset.a][3] = NEU; aendern(); const n = $('ae').querySelector('[data-a]') || $('aneu'); n.focus({ preventScroll: true }); }); $('aneu').onclick = start2;

  // ---------- 3 Einfügen ----------
  let art3 = '', D3; function einfuegen() {
    const L = A.liste(); if (art3 === 'erfunden') L.zeilen.push([9, 'Aylin', 'Nebelkoog', 3100, 'Karpador', 'Wasser', 1]); const da = D3.trainer.zeilen.length > 5, zaehl = "SELECT nr, pokemon\nFROM liste\nWHERE trainer = 'Aylin'";
    $('ei').innerHTML = `<div><h3>Eine große Liste</h3>${tab(L, { zeile: i => i === 8 ? 'neu' : '' })}<p>${kn('leer', 'Ohne Fang eintragen', art3 === 'leer')} ${kn('erfunden', 'Mit erfundenem Fang eintragen', art3 === 'erfunden')}</p>${art3 === 'leer' ? '<p class="meldung nok"><b>Abgelehnt.</b> Die Spalte nr ist der Primärschlüssel und zählt Fänge. Ohne Fang gibt es keine Nummer, und pokemon, typ und level blieben leer.</p>' : art3 === 'erfunden' ? `${frag(zaehl, { liste: L }, 'Was hat Aylin gefangen?')}<p class="meldung nok"><b>Falsche Daten.</b> Aylin steht jetzt in der Liste, aber mit einem Karpador, das sie nie gefangen hat.</p>` : '<p class="meldung">Wie bringst du Aylin in der Liste unter? Probiere beides aus.</p>'}</div>
      <div><h3>Verknüpfte Tabellen</h3>${tab(D3.ort, { zeile: i => i === 3 ? 'neu' : '' })}${tab(D3.trainer, { zeile: i => i === 5 ? 'neu' : '' })}<p>${da ? '' : kn('gut', 'Ort und Trainerin eintragen')}</p><p class="meldung ${da ? 'ok' : ''}">${da ? '<b>Eingetragen.</b> Aylin hat einen Datensatz in trainer. In fang kommt sie erst vor, wenn sie etwas fängt.' : 'Orte, Trainer und Fänge haben jeweils eine eigene Tabelle.'}</p></div>`;
  }
  const start3 = () => { art3 = ''; D3 = A.geteilt(); einfuegen(); };
  $('ei').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'gut') { D3.ort.zeilen.push([4, 'Nebelkoog', 3100]); D3.trainer.zeilen.push([6, 'Aylin', 4]); } else art3 = b.dataset.a; einfuegen(); ($('ei').querySelector(`[data-a=${b.dataset.a}]`) || $('eneu')).focus({ preventScroll: true }); }); $('eneu').onclick = start3;

  // ---------- 4 Löschen ----------
  let L4, D4; function loeschen() {
    const l = L4.zeilen.some(z => z[0] === 5), r = D4.fang.zeilen.some(z => z[0] === 5), q1 = "SELECT trainer, ort, einwohner\nFROM liste\nWHERE trainer = 'Lena'", q2 = "SELECT trainer.name, ort.name, einwohner\nFROM trainer, ort\nWHERE trainer.ortNr = ort.nr\n  AND trainer.name = 'Lena'";
    $('lo').innerHTML = `<div><h3>Eine große Liste</h3>${tab(L4, { zeile: i => L4.zeilen[i][0] === 5 ? 'neu' : '' })}<p>${l ? kn('l', 'Fang 5 löschen') : ''}</p>${frag(q1, { liste: L4 }, 'Wo wohnt Lena?')}<p class="meldung ${l ? '' : 'nok'}">${l ? 'Noch weiß die Datenbank alles über Lena.' : '<b>Zu viel verloren.</b> Mit dem Fang sind auch Lena, ihr Ort Kieselbach und der Typ von Schiggy verschwunden.'}</p></div>
      <div><h3>Verknüpfte Tabellen</h3>${tab(D4.fang, { zeile: i => D4.fang.zeilen[i][0] === 5 ? 'neu' : '' })}<p>${r ? kn('r', 'Fang 5 löschen') : ''}</p>${frag(q2, D4, 'Wo wohnt Lena?')}<p class="meldung ${r ? '' : 'ok'}">${r ? 'Der Fang steht in einer eigenen Tabelle.' : '<b>Nur der Fang ist weg.</b> Lena, Kieselbach und Schiggy sind weiterhin gespeichert.'}</p></div>`;
  }
  const start4 = () => { L4 = A.liste(); D4 = A.geteilt(); loeschen(); };
  $('lo').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const T = b.dataset.a === 'l' ? L4 : D4.fang; T.zeilen = T.zeilen.filter(z => z[0] !== 5); loeschen(); ($('lo').querySelector('[data-a]') || $('lneu')).focus({ preventScroll: true }); }); $('lneu').onclick = start4;

  // ---------- 5 Schutz durch Fremdschlüssel ----------
  const D5 = A.geteilt(), tipp = {}; $('s5t').innerHTML = `<div class="an-vier">${['ort', 'trainer', 'pokemon', 'fang'].map(n => tab(D5[n])).join('')}</div>`;
  function schutz(fokus) {
    $('s5').innerHTML = A.VERSUCHE.map((v, i) => { const nein = A.pruefe(D5, v.o), t = tipp[i], ok = t !== undefined && t === !nein; return `<fieldset class="frage" data-v="${i}"><legend>${i + 1} ${v.t}</legend>${S.html(v.sql, { klein: true })}<p>${kn('ja', 'wird ausgeführt', t === true)} ${kn('nein', 'wird abgelehnt', t === false)}</p>${t === undefined ? '' : `<p class="meldung ${ok ? 'ok' : 'nok'}"><b>${ok ? 'Richtig.' : 'Nicht ganz.'}</b> ${nein ? `Die Datenbank lehnt ab: ${nein}` : 'Die Datenbank führt den Befehl aus.'} ${v.w}</p>`}</fieldset>`; }).join('');
    const n = A.VERSUCHE.filter((v, i) => tipp[i] !== undefined && tipp[i] === !A.pruefe(D5, v.o)).length; $('s5s').textContent = `Richtig vorhergesagt: ${n} von ${A.VERSUCHE.length}`; if (fokus) $('s5').querySelector(`[data-v="${fokus[0]}"] [data-a=${fokus[1]}]`).focus({ preventScroll: true });
  }
  $('s5').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const i = b.closest('[data-v]').dataset.v; tipp[i] = b.dataset.a === 'ja'; schutz([i, b.dataset.a]); });

  auftraege($('auf'), [
    { t: 'Ein Verein speichert zu jeder Bestellung auch die Adresse des Kunden. Ein Kunde zieht um, die Adresse wird nur in einer von fünf Bestellungen geändert. Was liegt vor?', typ: 'wahl', optionen: ['eine Änderungsanomalie', 'eine Einfügeanomalie', 'eine Löschanomalie', 'keine Anomalie'], richtig: 0, warum: ['', 'Es wird nichts Neues eingetragen.', 'Es wird nichts gelöscht.', 'Der Kunde hat jetzt zwei verschiedene Adressen.'], erkl: 'Die Adresse ist redundant gespeichert. Wird nur ein Teil geändert, widersprechen sich die Daten.' },
    { t: 'Was bedeutet Konsistenz?', typ: 'wahl', optionen: ['Die gespeicherten Daten widersprechen sich nicht.', 'Jede Angabe ist mehrfach gesichert.', 'Alle Tabellen haben gleich viele Zeilen.', 'Die Daten sind verschlüsselt.'], richtig: 0, warum: ['', 'Das wäre Redundanz. Sie gefährdet die Konsistenz.', 'Auf die Anzahl der Zeilen kommt es nicht an.', 'Verschlüsselung schützt vor fremden Blicken, nicht vor Widersprüchen.'], erkl: 'Je weniger Redundanz es gibt, desto leichter bleibt der Datenbestand konsistent.' },
    { t: 'In der Tabelle <code>fang</code> steht die Trainernummer 1 zweimal. Ist das Redundanz, die man vermeiden sollte?', typ: 'wahl', optionen: ['Nein, jede Zeile gehört zu einem anderen Fang.', 'Ja, jede Zahl darf nur einmal vorkommen.', 'Ja, Fremdschlüssel müssen eindeutig sein.'], richtig: 0, warum: ['', 'Eindeutig muss nur der Primärschlüssel sein.', 'Eindeutig muss nur der Primärschlüssel sein.'], erkl: 'Der Fremdschlüssel sagt jedes Mal etwas Neues, nämlich wer diesen einen Fang gemacht hat. Name und Ort stehen trotzdem nur einmal in der Datenbank.' }]);
  LernLab.an = { stand: () => ({ gefunden: gefunden.size, L2, D2, L4, D4, tipp }) }; redundanz(); start2(); start3(); start4(); schutz(); reiter('reiter', () => {});
})();
