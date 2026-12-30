// Projekt Pokémon-Liga: Aufträge über verknüpfte Tabellen, Detektivfälle und ein Trainerteam für die Monster-Arena. Es wird nichts gespeichert.
(() => {
  const $ = LernLab.labor.$, S = LernLab.sql, C = LernLab.code, esc = C.esc, E = LernLab.ligaProjekt, L = LernLab.liga, db = L.db, K = E.KAPITEL, FALL = K.length, TEAM = FALL + 1, fertig = K.map(() => new Set()), texte = {}, MAX = 60;
  const TITEL = [...K.map(k => k.titel), 'Detektivfälle', 'Trainerteam']; let kap = 0, nr = 0, fall = null, geloest = 0, patzer = false, wer = 1, team = [];
  const ed = C.editor($('code'), { sprache: S.sprache, umfeld: () => ({ db }) }), schl = () => kap < FALL ? `${kap}.${nr}` : String(kap), auftrag = () => kap < FALL ? K[kap].l[nr] : kap === FALL ? fall : null, merke = () => { texte[schl()] = ed.wert(); };
  $('diagramm').innerHTML = LernLab.klassendiagramm(L.diagramm);
  function tabellen() { const n = kap < FALL ? K[kap].tab : ['ort', 'trainer', 'fang', 'pokemon']; $('schemata').innerHTML = n.map(x => `<details><summary>${S.schema(db[x])} <small>(${db[x].zeilen.length} Zeilen)</small></summary>${S.tabelle(db[x].spalten, db[x].zeilen, { titel: x })}</details>`).join(''); }
  function kapitel() {
    $('kapitel').innerHTML = TITEL.map((t, i) => { const n = i < FALL ? K[i].l.length : 0, f = i < FALL ? fertig[i].size : 0; return `<button type="button" data-k="${i}" aria-pressed="${i === kap}" class="${n && f === n ? 'fertig' : ''}"><b>Kapitel ${i + 1}${n && f === n ? ' ✓' : ''}</b> ${t}<br><small>${n ? `${f} von ${n}` : i === FALL ? `${geloest} gelöst` : 'für die Arena'}</small></button>`; }).join('');
    $('kapitel').querySelectorAll('button').forEach(b => { b.onclick = () => oeffne(+b.dataset.k); });
  }
  function oeffne(k, n) { merke(); kap = k; nr = n ?? (k < FALL ? Math.max(0, K[k].l.findIndex((_, i) => !fertig[k].has(i))) : 0); if (k === FALL && !fall) fall = E.fall(S, db); zeig(); $('titel').focus(); }
  function zeig() {
    patzer = false; kapitel(); tabellen(); $('titel').textContent = TITEL[kap]; for (const x of ['erg', 'meld', 'auswahl']) $(x).innerHTML = ''; const a = auftrag();
    $('nummern').innerHTML = kap < FALL ? K[kap].l.map((_, i) => `<button type="button" data-n="${i}" aria-pressed="${i === nr}">Auftrag ${i + 1}${fertig[kap].has(i) ? ' ✓' : ''}</button>`).join('') : ''; $('nummern').hidden = kap >= FALL; $('nummern').querySelectorAll('button').forEach(b => { b.onclick = () => { merke(); nr = +b.dataset.n; zeig(); $('nummern').querySelector('[aria-pressed=true]').focus(); }; });
    $('text').innerHTML = kap < FALL ? `<p class="muted">Das übst du: ${esc(K[kap].lernt)}</p><p>${esc(K[kap].text)}</p><p><b>Auftrag ${nr + 1}:</b> ${esc(a.t)}</p>` : kap === FALL ? `<p>Im Ligabüro liegt ein Fangbericht ohne Namen. Von wem stammt er? Alle Hinweise beziehen sich auf denselben Fang:</p><ul>${fall.hinweise.map(h => `<li>${esc(h.t)}</li>`).join('')}</ul><p>${esc(a.t)}</p>`
      : `<p>Wähle einen Trainer. Frage dann alle Pokémon ab, die er gefangen hat, und stelle aus zwei davon ein Team für die Monster-Arena zusammen. Die Spalte pokemon.nr muss im Ergebnis vorkommen.</p><div class="field"><label for="wer">Trainer</label><select id="wer">${db.trainer.zeilen.map(z => `<option value="${z[0]}"${z[0] === wer ? ' selected' : ''}>${z[0]} ${esc(z[1])}</option>`).join('')}</select></div>`;
    if (kap === TEAM) $('wer').onchange = () => { wer = +$('wer').value; team = []; $('auswahl').innerHTML = $('meld').innerHTML = $('erg').innerHTML = ''; };
    $('pruefen').textContent = kap === TEAM ? 'Ausführen' : 'Prüfen'; $('nur').hidden = $('loesen').hidden = kap === TEAM; $('neu').hidden = kap !== FALL; ed.setze(texte[schl()] ?? '');
  }
  const tab = (e, titel) => S.ergebnis(e, titel, { leer: 'Keine Zeile erfüllt die Bedingung.', max: MAX }), meld = (t, k = '') => { $('meld').innerHTML = `<div class="meldung ${k}">${t}</div>`; };
  function fuehreAus() { try { const r = S.fuehreAus(ed.wert(), db); ed.marke(0); $('erg').innerHTML = tab(r, 'Dein Ergebnis'); $('meld').innerHTML = r.hinweise.map(h => `<p class="meldung nok">${esc(h)}</p>`).join(''); return r; } catch (e) { if (!(e instanceof S.SqlFehler)) throw e; ed.marke(e.zeile); $('erg').innerHTML = ''; meld(`<b>Zeile ${e.zeile}:</b> ${esc(e.message)}`, 'nok'); return null; } }
  $('nur').onclick = fuehreAus;
  $('pruefen').onclick = () => {
    if (kap === TEAM) { const r = fuehreAus(); if (r) auswahl(r); return; } const a = auftrag(), e = S.pruefe(ed.wert(), { ...a, db }); ed.marke(e.ok ? 0 : e.zeile || 0); $('erg').innerHTML = e.ist ? tab(e.ist, 'Dein Ergebnis') : '';
    if (!e.ok) { patzer = true; return meld(`${e.art === 'fehler' ? `<b>Zeile ${e.zeile}:</b> ` : '<b>Noch nicht ganz.</b> '}${esc(e.text)}`, 'nok'); }
    if (kap === FALL) { if (!fall.gezaehlt) geloest++; fall.gezaehlt = true; kapitel(); meld(`<b>Fall gelöst.</b> Der Bericht stammt von ${esc(fall.name)}. Gefangen wurde ${esc(fall.pokemon[1])}.<div class="ma-neu">${LernLab.figur({ nr: fall.pokemon[0], typ: fall.pokemon[2] })}</div>`, 'ok'); $('neu').focus(); return; }
    fertig[kap].add(nr); kapitel(); const n = K[kap].l.findIndex((_, i) => !fertig[kap].has(i)); $('nummern').children[nr].textContent = `Auftrag ${nr + 1} ✓`;
    meld(`<b>Richtig.</b> ${n >= 0 ? '' : `Kapitel ${kap + 1} ist geschafft. `}<button class="btn kl" type="button" id="weiter">${n >= 0 ? 'Nächster Auftrag' : `Weiter zu Kapitel ${kap + 2}`}</button><details><summary>Musterabfrage vergleichen</summary>${S.html(a.loesung)}</details>`, 'ok'); $('weiter').onclick = () => { if (n >= 0) { merke(); nr = n; zeig(); $('code').focus(); } else oeffne(kap + 1); };
  };
  $('tipp').onclick = () => meld('<b>Tipp:</b> ' + esc(kap === TEAM ? 'Verknüpfe fang und pokemon. Mit trainerNr wählst du den Trainer aus.' : auftrag().tipp)); $('loesen').onclick = () => { if (!patzer) return meld('Versuche es zuerst selbst und klicke auf „Prüfen“. Danach kannst du die Musterabfrage ansehen.'); meld(`<b>Musterabfrage</b>${S.html(auftrag().loesung)}`); };
  $('neu').onclick = () => { fall = E.fall(S, db); texte[schl()] = ''; zeig(); $('titel').focus(); };
  $('code').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('pruefen').click(); } });

  // ---------- Team: Die Abfrage muss genau die Pokémon des gewählten Trainers liefern ----------
  function auswahl(r) {
    const name = db.trainer.zeilen.find(z => z[0] === wer)[1], soll = [...new Set(db.fang.zeilen.filter(z => z[1] === wer).map(z => z[2]))].sort((a, b) => a - b), i = r.spalten.findIndex((s, k) => /^(nr|pokemonNr)$/i.test(s.n) && [...new Set(r.zeilen.map(z => z[k]))].sort((a, b) => a - b).join() === soll.join()); $('auswahl').innerHTML = '';
    if (!soll.length) return meld(`${esc(name)} hat noch nichts gefangen. Wähle einen anderen Trainer.`); if (i < 0) return meld(`Das sind noch nicht genau die Pokémon von ${esc(name)} (Nummer ${wer}). Prüfe die Verknüpfung und die Bedingung für trainerNr. Die Nummer des Pokémon muss im Ergebnis stehen.`, 'nok');
    meld(`<b>Passt.</b> Das ist die Sammlung von ${esc(name)}. Wähle zwei Pokémon aus.`, 'ok'); karten(soll);
  }
  function karten(l, fokus) {
    const p = n => db.pokemon.zeilen.find(z => z[0] === n); $('auswahl').innerHTML = `<div class="pd-karten">${l.map(n => `<button type="button" data-p="${n}" aria-pressed="${team.includes(n)}">${LernLab.figur({ nr: n, typ: p(n)[2] })}<b>${esc(p(n)[1])}</b><br>${p(n)[3]} KP, Angriff ${p(n)[4]}</button>`).join('')}</div>${team.length === 2 ? `<p><a class="btn" href="../../9/monster-arena/?team=${team.join(',')}#arena">Mit diesem Team in die Arena</a></p><p class="muted">Lade dort deine Projektdatei aus der 9. Klasse, falls du sie noch hast.</p>` : ''}`;
    $('auswahl').querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { const n = +b.dataset.p; team = team.includes(n) ? team.filter(x => x !== n) : [...team, n].slice(-2); karten(l, n); }; }); if (fokus) $('auswahl').querySelector(`[data-p="${fokus}"]`).focus({ preventScroll: true });
  }
  LernLab.lg = { stand: () => ({ kap, nr, fertig, fall, geloest, wer, team }) }; zeig();
})();
