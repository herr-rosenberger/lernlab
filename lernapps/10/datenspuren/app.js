// Datenspuren: anonyme Daten verknüpfen, Eindeutigkeit von Merkmalen untersuchen, Chancen und Risiken abwägen. Es wird nichts gespeichert.
(() => {
  const { $, reiter } = LernLab.labor, S = LernLab.sql, C = LernLab.code, esc = C.esc, E = LernLab.datenspuren, db = E.db;

  // ---------- 1 Verknüpfen ----------
  let nr = 0, patzer = false; const fertig = new Set(), texte = {}; $('tabellen').innerHTML = Object.values(db).map(t => S.tabelle(t.spalten, t.zeilen, { titel: t.name === 'schlaf' ? 'schlaf: Umfrage ohne Namen' : 'turnier: öffentliche Teilnehmerliste' })).join('');
  const ed = C.editor($('code'), { sprache: S.sprache, umfeld: () => ({ db }) }), meld = (t, k = '') => { $('meld').innerHTML = `<div class="meldung ${k}">${t}</div>`; }, A = () => E.AUFTRAEGE[nr];
  function zeig() { patzer = false; $('nummern').innerHTML = E.AUFTRAEGE.map((_, i) => `<button type="button" data-n="${i}" aria-pressed="${i === nr}">Auftrag ${i + 1}${fertig.has(i) ? ' ✓' : ''}</button>`).join(''); $('nummern').querySelectorAll('button').forEach(b => { b.onclick = () => { texte[nr] = ed.wert(); nr = +b.dataset.n; zeig(); $('nummern').querySelector('[aria-pressed=true]').focus(); }; }); $('text').innerHTML = `<p><b>Auftrag ${nr + 1}:</b> ${esc(A().t)}</p>`; $('erg').innerHTML = $('meld').innerHTML = ''; ed.setze(texte[nr] ?? ''); }
  $('pruefen').onclick = () => {
    const e = S.pruefe(ed.wert(), { ...A(), db }); ed.marke(e.ok ? 0 : e.zeile || 0); $('erg').innerHTML = e.ist ? S.ergebnis(e.ist, 'Dein Ergebnis', { max: 60, leer: 'Keine Zeile erfüllt die Bedingung.' }) : ''; if (!e.ok) { patzer = true; return meld(`${e.art === 'fehler' ? `<b>Zeile ${e.zeile}:</b> ` : '<b>Noch nicht ganz.</b> '}${esc(e.text)}`, 'nok'); }
    fertig.add(nr); $('nummern').children[nr].textContent = `Auftrag ${nr + 1} ✓`; const letzt = nr + 1 === E.AUFTRAEGE.length; meld(`${A().erkenntnis}<div class="aktionen"><button class="btn kl" type="button" id="weiter">${letzt ? 'Weiter zu „Wie viele Merkmale genügen?“' : 'Nächster Auftrag'}</button></div>`, 'ok'); $('weiter').onclick = () => { if (letzt) { document.querySelector('[data-tab=merkmale]').click(); $('reiter').scrollIntoView({ block: 'center' }); return; } texte[nr] = ed.wert(); if (nr === 1 && !texte[2]) texte[2] = ed.wert(); nr++; zeig(); $('code').focus(); }; };
  $('tipp').onclick = () => meld('<b>Tipp:</b> ' + esc(A().tipp)); $('loesen').onclick = () => { if (!patzer) return meld('Versuche es zuerst selbst und klicke auf „Prüfen“. Danach kannst du die Musterabfrage ansehen.'); meld(`<b>Musterabfrage</b>${S.html(A().loesung)}`); };
  $('code').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('pruefen').click(); } });

  // ---------- 2 Wie viele Merkmale genügen? ----------
  const N = E.PERSONEN.length, prozent = x => (x / N * 100).toLocaleString('de-DE', { maximumFractionDigits: 1 });
  $('merk').innerHTML = E.MERK.map(([k, t], i) => `<label class="ds-c"><input type="checkbox" value="${k}"${i < 1 ? ' checked' : ''}> ${t}</label>`).join(''); $('ich').innerHTML = E.MERK.map(([k, t, l]) => `<div class="field"><label for="i${k}">${t}</label><select id="i${k}" data-m="${k}"><option value="">keine Angabe</option>${l.map(x => `<option>${x}</option>`).join('')}</select></div>`).join('');
  function merkmale() {
    const an = [...$('merk').querySelectorAll(':checked')].map(x => x.value), g = $('grob').checked, e = E.einzig(an, g), balken = [['einzig', 'eindeutig erkennbar', e.einzig], ['klein', 'Gruppe mit 2 bis 4 Personen', e.klein], ['gross', 'Gruppe mit 5 oder mehr', e.gross]];
    $('balken').innerHTML = `<div class="ds-b" role="img" aria-label="${balken.map(b => `${b[1]}: ${b[2]} von ${N}`).join(', ')}">${balken.map(b => b[2] ? `<span class="${b[0]}" style="flex:${b[2]}"></span>` : '').join('')}</div><ul class="ds-l">${balken.map(b => `<li><i class="${b[0]}"></i> ${b[1]}: <b>${b[2]}</b> von ${N} (${prozent(b[2])} %)</li>`).join('')}</ul>`;
    $('urteil').innerHTML = !an.length ? 'Ohne Merkmale sehen alle gleich aus.' : `${an.length === 1 ? '1 Merkmal ergibt' : `${an.length} Merkmale ergeben`} ${e.gruppen} verschiedene Kombinationen. ${e.einzig === 0 ? 'Niemand ist allein mit seiner Kombination.' : e.einzig < N / 4 ? 'Einige Personen sind schon eindeutig erkennbar.' : e.einzig < N * .75 ? 'Viele Personen sind eindeutig erkennbar, ganz ohne Namen.' : 'Fast alle sind eindeutig erkennbar, ganz ohne Namen.'}`;
    const w = Object.fromEntries([...$('ich').querySelectorAll('select')].map(x => [x.dataset.m, x.value])), k = Object.values(w).filter(Boolean).length, z = E.gleich(w, g); $('ichm').innerHTML = !k ? 'Wähle Angaben aus und beobachte, wie die Gruppe kleiner wird.' : z === 0 ? 'Auf diese Kombination passt in unserem Ort niemand. Würdest du dazukommen, wärst du sofort erkennbar.' : z === 1 ? '<b>Nur noch 1 Person</b> passt auf diese Angaben.' : `<b>${z} von ${N} Personen</b> passen auf diese Angaben.`;
  }
  for (const x of ['merk', 'grob', 'ich']) $(x).addEventListener('change', merkmale);

  // ---------- 3 Abwägen ----------
  const urteil = {}, schutz = {};
  function abwaegen(fokus) {
    $('aussagen').innerHTML = E.AUSSAGEN.map((a, i) => { const u = urteil[i]; return `<fieldset class="frage" data-i="${i}"><legend>Beispiel ${i + 1}</legend><p>${esc(a.t)}</p><div class="aktionen">${[['c', 'eher eine Chance'], ['r', 'eher ein Risiko']].map(([k, t]) => `<button type="button" class="btn kl${u === k ? '' : ' ghost'}" data-u="${k}" aria-pressed="${u === k}">${t}</button>`).join('')}</div>${u ? `<p class="meldung ${u === a.r ? 'ok' : ''}">${u === a.r ? '' : 'Man kann es auch anders sehen. '}${esc(a.w)}</p>` : ''}</fieldset>`; }).join('');
    $('schutz').innerHTML = E.SCHUTZ.map((a, i) => { const u = schutz[i]; return `<fieldset class="frage" data-i="${i}"><legend>Situation ${i + 1}</legend><p>${esc(a.t)}</p><div class="antworten">${[0, 1, 2].map(k => (k + i + 1) % 3).map(k => `<button type="button" class="antwort${u === k ? k ? ' nok' : ' ok' : ''}" data-u="${k}">${esc(a.o[k])}</button>`).join('')}</div>${u === undefined ? '' : `<p class="meldung ${u ? 'nok' : 'ok'}">${u ? esc(a.w[u]) : '<b>Richtig.</b> ' + esc(a.m)}</p>`}</fieldset>`; }).join('');
    if (fokus) $(fokus[0]).querySelector(`[data-i="${fokus[1]}"] [data-u="${fokus[2]}"]`).focus({ preventScroll: true });
  }
  for (const [id, o] of [['aussagen', urteil], ['schutz', schutz]]) $(id).addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (!b) return; const i = b.closest('[data-i]').dataset.i; o[i] = id === 'schutz' ? +b.dataset.u : b.dataset.u; abwaegen([id, i, b.dataset.u]); });
  LernLab.ds = { stand: () => ({ nr, fertig: [...fertig], urteil, schutz }) }; zeig(); merkmale(); abwaegen(); reiter('reiter', () => {});
})();
