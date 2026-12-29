// Projekt Pokédex: Aufträge in Kapiteln, Detektivfälle und ein Team für die Monster-Arena. Es wird nichts gespeichert.
(() => {
  const $ = LernLab.labor.$, S = LernLab.sql, C = LernLab.code, esc = C.esc, E = LernLab.pokedex, T = LernLab.pokedexTabelle, db = { pokemon: T }, K = E.KAPITEL, FALL = K.length, TEAM = FALL + 1, fertig = K.map(() => new Set()), texte = {};
  const TITEL = [...K.map(k => k.titel), 'Detektivfälle', 'Dein Team']; let kap = 0, nr = 0, fall = null, geloest = 0, patzer = false, team = [], treffer = [];
  const ed = C.editor($('code'), { sprache: S.sprache, umfeld: () => ({ db }) }), schl = () => kap < FALL ? `${kap}.${nr}` : String(kap), auftrag = () => kap < FALL ? K[kap].l[nr] : kap === FALL ? fall : null;
  $('schema').innerHTML = S.schema(T); $('tabelle').innerHTML = S.ergebnis(T, 'pokemon');

  function kapitel() {
    $('kapitel').innerHTML = TITEL.map((t, i) => { const n = i < FALL ? K[i].l.length : 0, f = i < FALL ? fertig[i].size : 0; return `<button type="button" data-k="${i}" aria-pressed="${i === kap}" class="${n && f === n ? 'fertig' : ''}"><b>Kapitel ${i + 1}${n && f === n ? ' ✓' : ''}</b> ${t}<br><small>${n ? `${f} von ${n}` : i === FALL ? `${geloest} gelöst` : 'freie Abfragen'}</small></button>`; }).join('');
    $('kapitel').querySelectorAll('button').forEach(b => { b.onclick = () => oeffne(+b.dataset.k); });
  }
  function oeffne(k, n) { merke(); kap = k; nr = n ?? (k < FALL ? Math.max(0, K[k].l.findIndex((_, i) => !fertig[k].has(i))) : 0); if (k === FALL && !fall) fall = E.fall(S, T); zeig(); $('titel').focus(); }
  const merke = () => { texte[schl()] = ed.wert(); };
  function zeig() {
    patzer = false; kapitel(); $('titel').textContent = TITEL[kap]; $('erg').innerHTML = ''; $('meld').innerHTML = ''; $('auswahl').innerHTML = ''; const a = auftrag();
    $('nummern').innerHTML = kap < FALL ? K[kap].l.map((_, i) => `<button type="button" data-n="${i}" aria-pressed="${i === nr}">Auftrag ${i + 1}${fertig[kap].has(i) ? ' ✓' : ''}</button>`).join('') : ''; $('nummern').hidden = kap >= FALL; $('nummern').querySelectorAll('button').forEach(b => { b.onclick = () => { merke(); nr = +b.dataset.n; zeig(); $('nummern').querySelector('[aria-pressed=true]').focus(); }; });
    $('text').innerHTML = kap < FALL ? `<p class="muted">Das übst du: ${esc(K[kap].lernt)}</p><p>${esc(K[kap].text)}</p><p><b>Auftrag ${nr + 1}:</b> ${esc(a.t)}</p>` : kap === FALL ? `<p>Ein Pokémon ist entwischt. Zeugen haben Hinweise hinterlassen, nur eines passt zu allen:</p><ul>${fall.hinweise.map(h => `<li>${esc(h.t)}</li>`).join('')}</ul><p>${esc(a.t)}</p>`
      : '<p>Suche mit eigenen Abfragen zwei Pokémon für die <a href="../monster-arena/">Monster-Arena</a>. Frage die Spalte nr oder name mit ab, dann kannst du die Treffer auswählen.</p><p class="muted">Tipp: In der Arena zählen KP und Angriff. Feuer, Wasser und Pflanze haben besondere Fähigkeiten.</p>';
    $('pruefen').textContent = kap === TEAM ? 'Ausführen' : 'Prüfen'; $('nur').hidden = $('tipp').hidden = $('loesen').hidden = kap === TEAM; $('neu').hidden = kap !== FALL; ed.setze(texte[schl()] ?? (kap === TEAM ? 'SELECT nr, name, kp, angriff\nFROM pokemon\nORDER BY angriff DESC' : '')); if (kap === TEAM) teamZeig();
  }
  const tab = (e, titel) => S.ergebnis(e, titel, { leer: 'Keine Zeile erfüllt die Bedingung.' }), meld = (t, k = '') => { $('meld').innerHTML = `<div class="meldung ${k}">${t}</div>`; };
  function fuehreAus() { try { const r = S.fuehreAus(ed.wert(), db); ed.marke(0); $('erg').innerHTML = tab(r, 'Dein Ergebnis'); $('meld').innerHTML = r.hinweise.map(h => `<p class="meldung">${esc(h)}</p>`).join(''); return r; } catch (e) { if (!(e instanceof S.SqlFehler)) throw e; ed.marke(e.zeile); $('erg').innerHTML = ''; meld(`<b>Zeile ${e.zeile}:</b> ${esc(e.message)}`, 'nok'); return null; } }
  $('nur').onclick = fuehreAus;
  $('pruefen').onclick = () => {
    if (kap === TEAM) { const r = fuehreAus(); if (r) teamAus(r); return; } const a = auftrag(), e = S.pruefe(ed.wert(), { ...a, db }); ed.marke(e.ok ? 0 : e.zeile || 0); $('erg').innerHTML = e.ist ? tab(e.ist, 'Dein Ergebnis') : '';
    if (!e.ok) { patzer = true; return meld(`${e.art === 'fehler' ? `<b>Zeile ${e.zeile}:</b> ` : '<b>Noch nicht ganz.</b> '}${esc(e.text)}`, 'nok'); }
    if (kap === FALL) { if (!fall.gezaehlt) geloest++; fall.gezaehlt = true; kapitel(); meld(`<b>Fall gelöst.</b> Es war ${esc(fall.name)}.<div class="ma-neu">${LernLab.figur({ nr: fall.nr, typ: T.zeilen.find(z => z[0] === fall.nr)[2] })}</div>`, 'ok'); $('neu').focus(); return; }
    fertig[kap].add(nr); kapitel(); const n = K[kap].l.findIndex((_, i) => !fertig[kap].has(i)); $('nummern').children[nr].textContent = `Auftrag ${nr + 1} ✓`;
    meld(`<b>Richtig.</b> ${n >= 0 ? '' : `Kapitel ${kap + 1} ist geschafft. `}<button class="btn kl" type="button" id="weiter">${n >= 0 ? 'Nächster Auftrag' : `Weiter zu Kapitel ${kap + 2}`}</button><details><summary>Musterabfrage vergleichen</summary>${S.html(a.loesung)}</details>`, 'ok'); $('weiter').onclick = () => { if (n >= 0) { merke(); nr = n; zeig(); $('code').focus(); } else oeffne(kap + 1); };
  };
  $('tipp').onclick = () => meld('<b>Tipp:</b> ' + esc(auftrag().tipp)); $('loesen').onclick = () => { if (!patzer) return meld('Versuche es zuerst selbst und klicke auf „Prüfen“. Danach kannst du die Musterabfrage ansehen.'); meld(`<b>Musterabfrage</b>${S.html(auftrag().loesung)}`); };
  $('neu').onclick = () => { fall = E.fall(S, T); texte[schl()] = ''; zeig(); $('titel').focus(); };
  $('code').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('pruefen').click(); } });

  // ---------- Team für die Monster-Arena ----------
  function teamAus(r) { const i = r.spalten.findIndex(s => s.n.toLowerCase() === 'nr'), j = r.spalten.findIndex(s => s.n.toLowerCase() === 'name'); treffer = i < 0 && j < 0 ? [] : [...new Set(r.zeilen.map(z => T.zeilen.find(t => i >= 0 ? t[0] === z[i] : t[1] === z[j])).filter(Boolean))]; if (i < 0 && j < 0) meld('Frage die Spalte nr oder name mit ab, dann kannst du hier auswählen.'); teamZeig(); }
  function teamZeig(fokus) {
    const p = n => T.zeilen.find(z => z[0] === n), karte = (z, art) => `${LernLab.figur({ nr: z[0], typ: z[2] })}<b>${esc(z[1])}</b><br>${art}`;
    $('auswahl').innerHTML = `<h3>Dein Team</h3>${team.length ? `<div class="pd-karten">${team.map(n => `<div>${karte(p(n), `${p(n)[3]} KP, Angriff ${p(n)[4]}`)}</div>`).join('')}</div>` : '<p class="muted">Noch niemand ausgewählt.</p>'}${team.length === 2 ? `<p><a class="btn" href="../monster-arena/?team=${team.join(',')}#arena">Mit diesem Team in die Arena</a></p><p class="muted">Lade dort zuerst deine Projektdatei, falls du die Monster-Arena schon programmiert hast. Dein Team bleibt ausgewählt.</p>` : ''}${treffer.length ? `<h3>Wähle zwei Pokémon</h3><div class="pd-karten">${treffer.slice(0, 60).map(z => `<button type="button" data-p="${z[0]}" aria-pressed="${team.includes(z[0])}">${karte(z, esc(z[2]))}</button>`).join('')}</div>${treffer.length > 60 ? `<p class="muted">Angezeigt werden die ersten 60 von ${treffer.length} Treffern. Grenze die Abfrage ein, um andere zu sehen.</p>` : ''}` : ''}`;
    $('auswahl').querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { const n = +b.dataset.p; team = team.includes(n) ? team.filter(x => x !== n) : [...team, n].slice(-2); teamZeig(n); }; }); if (fokus) $('auswahl').querySelector(`[data-p="${fokus}"]`).focus({ preventScroll: true });
  }
  LernLab.pd = { stand: () => ({ kap, nr, fertig, fall, geloest, team }) }; zeig();
})();
