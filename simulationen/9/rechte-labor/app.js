// Rechte-Labor: Rechte vergeben, Schaden bei gestohlenem Passwort vergleichen, Protokoll mit SQL auswerten. Es wird nichts gespeichert.
(() => {
  const { $, reiter } = LernLab.labor, D = LernLab.rechteLabor, X = LernLab.rechte, M = D.M, R = X.alles(M), alt = X.alles(M);
  const ed = X.editor($('rechte'), M, R, (r, geprueft) => { const n = M.rollen.filter(x => !X.maengel(M, R, x.id).length).length; $('stand').innerHTML = !geprueft ? '' : n === M.rollen.length ? '<p class="meldung ok"><b>Alle vier Rollen passen.</b> Vergleiche jetzt im Bereich „Passwort gestohlen“, was das gebracht hat.</p>' : `<p class="muted">${n} von ${M.rollen.length} Rollen passen.</p>`; });

  let opfer = 'haus';
  const balken = (name, a, b, max) => `<tr><th scope="row">${name}</th>${[a, b].map(v => `<td><div class="re-b"><span style="width:${max ? v / max * 100 : 0}%"></span></div>${v}</td>`).join('')}</tr>`;
  function schaden() {
    const a = X.schaden(M, alt, opfer), b = X.schaden(M, R, opfer), gleich = JSON.stringify(R) === JSON.stringify(alt), r = M.rollen.find(x => x.id === opfer);
    $('opfer').innerHTML = M.rollen.map(x => `<button type="button" data-o="${x.id}" aria-pressed="${x.id === opfer}">${x.name}</button>`).join('');
    $('vergleich').innerHTML = `<div class="sq-w" tabindex="0" role="region" aria-label="Vergleich"><table class="re-v"><caption>Passwort gestohlen: ${r.name}</caption><thead><tr><th scope="col">Der Dieb kann …</th><th scope="col">wenn alle alles dürfen</th><th scope="col">mit deinen Rechten</th></tr></thead><tbody>${balken('Personen einsehen', a.personen, b.personen, M.tab.zeilen.length)}${balken('Werte lesen', a.lesbar, b.lesbar, a.gesamt)}${balken('davon Gesundheitsdaten', a.sensibel, b.sensibel, M.tab.zeilen.length)}${balken('Werte ändern', a.aenderbar, b.aenderbar, a.gesamt)}</tbody></table></div>`;
    $('folge').innerHTML = gleich ? 'Du hast noch keine Rechte eingeschränkt. Vergib sie zuerst im Bereich „Rechte vergeben“.' : b.lesbar === 0 ? 'Mit diesem Konto kommt niemand an Daten. Kann die Rolle so noch arbeiten?' : `Mit deinen Rechten kann der Dieb noch ${b.lesbar} von ${b.gesamt} Werten lesen. ${b.lesbar < a.lesbar / 2 ? 'Weniger Rechte bedeuten weniger Schaden, auch wenn niemand etwas falsch gemacht hat.' : 'Diese Rolle braucht viele Daten. Ihr Konto muss deshalb besonders gut geschützt werden.'}`;
  }
  $('opfer').onclick = e => { const b = e.target.closest('[data-o]'); if (b) { opfer = b.dataset.o; schaden(); $('opfer').querySelector('[aria-pressed=true]').focus(); } };
  LernLab.auftrag.wahl($('dieb'), [{ t: 'Der Dieb kennt jetzt Name, Adresse und Telefonnummer von Mias Eltern. Was könnte er damit versuchen?', o: ['Sich am Telefon oder bei einer Bestellung als Mias Eltern ausgeben', 'Mias Zeugnis fälschen, ohne die Datenbank zu brauchen', 'Mit der Telefonnummer das Handy der Eltern entsperren'], w: ['', 'Dafür helfen ihm Adresse und Telefonnummer nicht.', 'Die Nummer allein öffnet kein Handy.'], m: 'Wer sich mit fremden Daten als eine andere Person ausgibt, begeht Identitätsdiebstahl. Je mehr Einzelheiten er kennt, desto glaubwürdiger wirkt er.' }]);
  const T = D.db.protokoll; $('protokoll').innerHTML = LernLab.sql.tabelle(T.spalten, T.zeilen, { titel: 'protokoll' });
  const A = LernLab.auftrag.sql($('sql'), D.AUFTRAEGE, D.db); LernLab.auftrag.wahl($('fragen'), D.FRAGEN);
  LernLab.rl = { R, M, ed, A }; reiter('reiter', t => { if (t === 'passwort') schaden(); });
})();
