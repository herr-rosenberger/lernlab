// Projekt Pokémon-App prüfen: sechs Etappen, Stand als Datei speichern und laden. Im Browser wird nichts gespeichert.
(() => {
  const $ = id => document.getElementById(id), D = LernLab.fangfieber, A = LernLab.auftrag, X = LernLab.rechte;
  const leer = () => ({ spalten: {}, sql: { fertig: [], texte: {} }, rechte: X.alles(D.M), einw: {}, panne: {}, gut: { haken: [] } }); let S = leer(), nr = 0, geaendert = false;
  const ET = [['Spalten', 'Was wird gespeichert?'], ['Standorte', 'Was verraten sie?'], ['Rechte', 'Wer darf was?'], ['Einwilligung', 'Klar und fair fragen'], ['Datenpanne', 'Richtig reagieren'], ['Gutachten', 'Dein Urteil']];
  const nullen = (o, l) => l.every((_, i) => o[i] === 0), fertig = [() => D.bilanz(S.spalten).gut === D.SPALTEN.length, () => S.sql.fertig.length === D.AUFTRAEGE.length, () => D.M.rollen.every(r => !X.maengel(D.M, S.rechte, r.id).length), () => nullen(S.einw, D.EINW), () => nullen(S.panne, D.PANNE), () => (S.gut.text || '').trim().length > 150 && [0, 1, 2, 3, 4].every(i => S.gut.haken[i])];
  const hinweis = (t, k = '') => { $('meldung').innerHTML = `<p class="meldung ${k}">${t}</p>`; };
  function etappen() { $('etappen').innerHTML = ET.map(([t, u], i) => `<button type="button" data-e="${i}" aria-pressed="${i === nr}"${fertig[i]() ? ' class="fertig"' : ''}><b>Etappe ${i + 1}${fertig[i]() ? ' ✓' : ''}</b>${t}: ${u}</button>`).join(''); const n = fertig.filter(f => f()).length; $('stand').textContent = `${n} von ${ET.length} Etappen geschafft`; $('fazit').innerHTML = n === ET.length ? '<p class="meldung ok"><b>Prüfung abgeschlossen.</b> Fangfieber braucht jetzt weniger Daten, vergibt passende Rechte und fragt fair um Erlaubnis.</p>' : ''; }
  const neu = () => { geaendert = true; etappen(); };
  function spalten(f) {
    $('spalten').innerHTML = D.SPALTEN.map(c => { const u = S.spalten[c.n]; return `<fieldset class="frage" data-c="${c.n}"><legend>${c.n}</legend><p>Beispiel: ${c.bsp}<br>Zweck laut Firma: ${c.zweck}</p><div class="re-z">${D.WAHL.map(([k, t]) => `<button type="button" class="btn kl${u === k ? '' : ' ghost'}" data-u="${k}" aria-pressed="${u === k}">${t}</button>`).join('')}</div><div aria-live="polite">${u ? `<p class="meldung ${u === c.gut ? 'ok' : 'nok'}">${c.w[u]}</p>` : ''}</div></fieldset>`; }).join('');
    const b = D.bilanz(S.spalten); $('bilanz').textContent = `${b.gut} von ${b.von} Spalten sinnvoll entschieden`; if (f) $('spalten').querySelector(`[data-c="${f[0]}"] [data-u="${f[1]}"]`).focus({ preventScroll: true });
  }
  $('spalten').onclick = e => { const b = e.target.closest('[data-u]'); if (!b) return; const c = b.closest('[data-c]').dataset.c; S.spalten[c] = b.dataset.u; spalten([c, b.dataset.u]); neu(); };
  // Vorschau des Einwilligungstextes: ohne Auswahl steht dort die Fassung der Firma
  const ALT = ['Wir nutzen deinen Standort für verschiedene Zwecke.', null, null, null, 'Einen Widerruf schicken Sie bitte per Fax.', null];
  function vorschau() { const g = i => S.einw[i] === 0, z = i => S.einw[i] === undefined ? ALT[i] : D.EINW[i].o[S.einw[i]], kreuz = t => `<li><span aria-hidden="true">${g(1) ? '☐' : '☑'}</span> ${t}</li>`;
    $('vorschau').innerHTML = `<h3>So sieht die Abfrage aus</h3><div class="ff-v"><p><b>Willkommen bei Fangfieber!</b></p><p>${z(0)}</p><ul>${g(2) ? kreuz('Standort für Pokémon in der Nähe') + kreuz('Newsletter') + kreuz('Weitergabe an Werbepartner') : kreuz('Ich bin mit allem einverstanden (Standort, Newsletter, Werbepartner)')}</ul><p>${z(4)}</p>${g(5) ? '<p>Du bist noch nicht 16? Dann bitten wir auch deine Eltern um ihre Zustimmung.</p>' : ''}<div class="ff-k"><span class="ja">Zustimmen</span><span class="${g(3) ? 'ja' : 'nein'}">Ablehnen</span></div></div>`; }
  function inhalt() {
    spalten(); $('tabelle').innerHTML = LernLab.sql.tabelle(D.db.standort.spalten, D.db.standort.zeilen, { titel: 'standort' }); A.sql($('sql'), D.AUFTRAEGE, D.db, { stand: S.sql, cb: neu }); X.editor($('rechte'), D.M, S.rechte, neu); A.wahl($('einw'), D.EINW, S.einw, () => { vorschau(); neu(); }); vorschau(); A.wahl($('panne'), D.PANNE, S.panne, neu);
    A.text($('gut'), { id: 'gt', name: 'Dein Gutachten', start: 'Ich habe die App Fangfieber geprüft. Problematisch war vor allem …', liste: ['das größte Problem der bisherigen App', 'was sich geändert hat und warum', 'ein Nutzen, für den die App weiterhin Daten braucht', 'ein Risiko, das trotzdem bleibt', 'eine klare Empfehlung: freigeben, mit Auflagen freigeben oder ablehnen'] }, S.gut, neu); etappen();
  }
  function zeig(i, fokus) { nr = i; document.querySelectorAll('[data-etappe]').forEach(b => { b.hidden = +b.dataset.etappe !== nr; }); etappen(); history.replaceState(null, '', '#' + (nr + 1)); if (fokus) $('etappen').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); }
  $('etappen').onclick = e => { const b = e.target.closest('[data-e]'); if (b) zeig(+b.dataset.e, true); };
  $('weiter').onclick = () => { zeig((nr + 1) % ET.length); $('etappen').scrollIntoView({ block: 'start' }); };
  $('sichern').onclick = () => { const u = URL.createObjectURL(new Blob([JSON.stringify({ projekt: 'pokemon-app-pruefen', version: 1, ...S }, null, 1)], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = 'fangfieber.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); geaendert = false; hinweis('Die Datei fangfieber.json wird heruntergeladen. Mit „Projekt laden“ machst du später weiter.', 'ok'); };
  function lies(t) { let Z = null; try { Z = D.ausDatei(JSON.parse(t), X); } catch { } if (!Z) return hinweis('Diese Datei gehört nicht zu diesem Projekt.', 'nok'); S = Z; geaendert = false; inhalt(); hinweis('Dein Projekt ist geladen.', 'ok'); }
  $('laden').onclick = () => { if (geaendert && !confirm('Dein jetziges Projekt wird ersetzt. Ungespeicherte Änderungen gehen verloren. Trotzdem laden?')) return; $('lade').click(); };
  $('lade').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size > 200000) return hinweis('Diese Datei ist zu groß für ein Projekt.', 'nok'); lies(await f.text()); };
  window.addEventListener('beforeunload', e => { if (geaendert) e.preventDefault(); });
  LernLab.ff = { D, lies, stand: () => S, fertig: () => fertig.map(f => f()) }; inhalt(); const h = +location.hash.slice(1) - 1; zeig(ET[h] ? h : 0);
})();
