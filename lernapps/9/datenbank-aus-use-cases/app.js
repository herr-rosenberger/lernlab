// Datenbank aus Use-Cases: 1 Text markieren, 2 Spalten, Datentypen und Primärschlüssel festlegen, 3 Tabellen ansehen, 4 Datenbank abfragen. Der letzte Eintrag ist ein eigener Text ohne Musterlösung.
(() => {
  const $ = id => document.getElementById(id), C = LernLab.code, esc = C.esc, U = LernLab.useCases, S = LernLab.sql, EIGEN = U.FAELLE.length;
  const ART = { K: ['Klasse', 'K'], A: ['Attribut', 'A'], X: ['nicht speichern', '–'] }, TYPEN = ['INT', 'DOUBLE', 'VARCHAR(30)', 'DATE', 'BOOLEAN'], opt = (l, w) => l.map(([v, t]) => `<option value="${esc(v)}"${v === w ? ' selected' : ''}>${esc(t)}</option>`).join('');
  // Zustand je Fall: schritt 1 bis 4, offen: weitester Schritt, mark: id → Art, zu: id → {kl, typ, n} (bei Klassen {n, pk}), falsch: ids mit Fehler, frage: aktuelle Abfrage, fertig: gelöste Abfragen, texte: getippte Abfragen, daten: Tabellenname → Zeilen (eigener Fall)
  const neu = () => ({ schritt: 1, offen: 1, mark: {}, zu: {}, falsch: [], geloest: false, frage: 0, fertig: [], texte: {}, daten: {} }), Z = Array.from({ length: EIGEN + 1 }, neu); let nr = 0, werkzeug = 'K';
  Z[EIGEN].text = 'Eine Trainerin plant das nächste Training. Zu jedem Training gehören ein Datum, eine Sporthalle und eine Dauer in Minuten. Jeder Spieler hat einen Namen und eine Trikotnummer. Sie möchte wissen, wer verletzt ist.';
  const z = () => Z[nr], fall = () => U.FAELLE[nr], eigen = () => nr === EIGEN;
  // Eigener Text: Jedes Wort ist markierbar, gleiche Wörter gehören zusammen
  const worte = s => s.split(/([A-Za-zÄÖÜäöüß][\wÄÖÜäöüß-]*)/).filter(Boolean).map(t => /^[A-Za-zÄÖÜäöüß]/.test(t) ? { t, id: 'w' + t.toLowerCase() } : { t });
  const saetze = () => eigen() ? z().text.split(/\n+/).filter(s => s.trim()).map(worte) : fall().ablauf.map(U.stuecke);
  const alleIds = () => [...new Set(saetze().flat().filter(x => x.id).map(x => x.id))], wort = id => saetze().flat().find(x => x.id === id).t;
  const el = id => fall().el[id], ids = art => alleIds().filter(id => z().mark[id] === art);

  function diagramm() {
    const f = fall(), l = [f.titel, ...f.andere], h = 26 + l.length * 46;
    return `<svg class="uc-bild" viewBox="0 0 340 ${h}" role="img" aria-label="Use-Case-Diagramm: ${esc(f.akteur)} nutzt das System ${esc(f.system)} für ${esc(l.join(', '))}"><rect x="112" y="2" width="226" height="${h - 4}" rx="4"/><text x="225" y="19" class="fett">${esc(f.system)}</text><g class="mann" transform="translate(42 ${h / 2 - 34})"><circle cx="0" cy="8" r="7"/><path d="M0 15V36M-13 22H13M0 36L-10 52M0 36L10 52"/></g><text x="48" y="${h / 2 + 34}">${esc(f.akteur)}</text>${l.map((t, i) => { const y = 48 + i * 46; return `<path d="M60 ${h / 2 - 12}L${134} ${y}"/><ellipse cx="225" cy="${y}" rx="92" ry="18" class="${i ? '' : 'an'}"/><text x="225" y="${y + 4.5}">${esc(t)}</text>`; }).join('')}</svg>`;
  }
  function wahl(fokus) {
    $('faelle').innerHTML = [...U.FAELLE.map((f, i) => [f.titel, f.system, Z[i].geloest]), ['Eigener Use-Case', 'dein Thema', false]].map(([t, s, ok], i) => `<button type="button" data-f="${i}" aria-pressed="${i === nr}" class="${ok ? 'fertig' : ''}"><b>${i < EIGEN ? `Fall ${i + 1}` : 'Frei'}${ok ? ' ✓' : ''}</b>${t}</button>`).join('');
    $('faelle').querySelectorAll('button').forEach(b => { b.onclick = () => { nr = +b.dataset.f; wahl(true); zeig(); }; }); if (fokus) $('faelle').querySelector('[aria-pressed=true]').focus();
  }
  function kopf() {
    $('kopf').innerHTML = eigen() ? `<h2 id="titel" tabindex="-1">Eigener Use-Case</h2><p>Beschreibe in einigen Sätzen, welche Daten jemand braucht und wofür. Verwende keine echten Namen. Hier gibt es keine Musterlösung, vergleiche dein Modell mit anderen.</p>`
      : `<h2 id="titel" tabindex="-1">Use-Case: ${esc(fall().titel)}</h2><div class="uc-kopf"><dl><dt>Akteur</dt><dd>${esc(fall().akteur)}</dd><dt>Auslöser</dt><dd>${esc(fall().ausloeser)}</dd><dt>Ergebnis</dt><dd>${esc(fall().ergebnis)}</dd></dl>${diagramm()}</div>`;
    $('schritte').innerHTML = ['Markieren', 'Festlegen', 'Tabellen', 'Abfragen'].map((t, i) => `<button type="button" data-s="${i + 1}" aria-pressed="${z().schritt === i + 1}"${i + 1 > z().offen ? ' disabled' : ''}>${i + 1} ${t}</button>`).join('');
    $('schritte').querySelectorAll('button').forEach(b => { b.onclick = () => gehe(+b.dataset.s); });
  }
  const gehe = s => { z().schritt = s; z().offen = Math.max(z().offen, s); z().falsch = []; zeig(); $('titel').focus({ preventScroll: true }); $('schritte').scrollIntoView({ block: 'nearest' }); };
  function zeig() { kopf(); $('meld').innerHTML = ''; [markieren, festlegen, tabellen, abfragen][z().schritt - 1](); }

  // ---------- Schritt 1 ----------
  function markieren() {
    const s = z(); $('inhalt').innerHTML = `${eigen() ? `<div class="field"><label for="etext">Dein Text</label><textarea id="etext" rows="5" maxlength="1500">${esc(s.text)}</textarea></div>` : ''}<p>Was gehört in die Datenbank? Wähle eine Farbe und tippe dann auf ${eigen() ? 'die passenden Wörter' : 'die umrandeten Stellen im Ablauf. Jede Stelle braucht eine Farbe'}.</p>
      <div class="sq-schr uc-wz" id="wz" role="group" aria-label="Womit markieren?">${Object.entries(ART).filter(([k]) => !eigen() || k !== 'X').map(([k, [t, x]]) => `<button type="button" data-w="${k}" class="uc-${k}" aria-pressed="${k === werkzeug}"><i aria-hidden="true">${x}</i> ${t}</button>`).join('')}</div><div id="ablauf"></div>
      <div class="aktionen"><button class="btn" type="button" id="pruefen">${eigen() ? 'Weiter zum Festlegen' : 'Prüfen'}</button>${eigen() ? '' : '<button class="btn ghost kl" type="button" id="loesen">Lösung zeigen</button>'}</div>`;
    $('wz').querySelectorAll('button').forEach(b => { b.onclick = () => { werkzeug = b.dataset.w; $('wz').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }; });
    if (eigen()) { if (werkzeug === 'X') { werkzeug = 'K'; $('wz').firstElementChild.setAttribute('aria-pressed', true); } $('etext').oninput = () => { s.text = $('etext').value; const da = new Set(alleIds()); for (const k of Object.keys(s.mark)) if (!da.has(k)) { delete s.mark[k]; delete s.zu[k]; } s.daten = {}; s.offen = 1; kopf(); text(); }; }
    $('pruefen').onclick = pruefe1; if ($('loesen')) $('loesen').onclick = () => { for (const id of alleIds()) s.mark[id] = el(id).art; s.falsch = []; text(); erklaere(); }; text();
  }
  function text(fokus) {
    const s = z(), li = saetze().map(st => `<li>${st.map(x => x.id ? `<button type="button" class="uc-w${s.mark[x.id] ? ' uc-' + s.mark[x.id] : ''}${s.falsch.includes(x.id) ? ' nok' : ''}" data-id="${esc(x.id)}" aria-label="${esc(x.t)}, ${s.mark[x.id] ? ART[s.mark[x.id]][0] : 'nicht markiert'}">${esc(x.t)}${s.mark[x.id] ? `<i aria-hidden="true">${ART[s.mark[x.id]][1]}</i>` : ''}</button>` : esc(x.t)).join('')}</li>`).join('');
    $('ablauf').innerHTML = `<${eigen() ? 'ul' : 'ol'} class="uc-text${eigen() ? ' frei' : ''}">${li || '<li>Schreibe zuerst einen Text.</li>'}</${eigen() ? 'ul' : 'ol'}>`;
    $('ablauf').querySelectorAll('button').forEach((b, i) => { b.onclick = () => { const id = b.dataset.id; if (s.mark[id] === werkzeug) delete s.mark[id]; else s.mark[id] = werkzeug; s.falsch = s.falsch.filter(x => x !== id); if (eigen()) { delete s.zu[id]; s.daten = {}; } s.offen = 1; $('meld').innerHTML = ''; kopf(); text(i); }; }); if (fokus !== undefined) $('ablauf').querySelectorAll('button')[fokus].focus({ preventScroll: true });
  }
  const sag = (h, art = '') => { $('meld').innerHTML = `<div class="meldung ${art}">${h}</div>`; };
  function pruefe1() {
    const s = z(); if (eigen()) { if (!ids('K').length) return sag('Markiere mindestens eine Klasse.', 'nok'); if (!ids('A').length) return sag('Eine Klasse braucht auch Attribute. Markiere passende Wörter.', 'nok'); return gehe(2); }
    const l = alleIds(), leer = l.filter(id => !s.mark[id]); if (leer.length) return sag(`${leer.length === 1 ? 'Eine Stelle ist' : `${leer.length} Stellen sind`} noch nicht markiert. Markiere auch, was nicht gespeichert wird.`, 'nok');
    s.falsch = l.filter(id => s.mark[id] !== el(id).art); text(); if (!s.falsch.length) return erklaere(true);
    sag(`<b>${l.length - s.falsch.length} von ${l.length} Stellen stimmen.</b> Sieh dir die rot umrandeten noch einmal an:<ul>${s.falsch.slice(0, 4).map(id => `<li>„${esc(wort(id))}“: ${esc(el(id).h)}</li>`).join('')}</ul>${s.falsch.length > 4 ? '<p>Weitere Hinweise folgen, wenn diese Stellen stimmen.</p>' : ''}`, 'nok');
  }
  function erklaere(ok) {
    const l = alleIds(); sag(`<b>${ok ? 'Alles richtig markiert.' : 'So kann man den Text markieren.'}</b><details${ok ? '' : ' open'}><summary>Begründungen</summary><ul>${l.map(id => `<li>„${esc(wort(id))}“ (${ART[el(id).art][0]}): ${esc(el(id).h)}</li>`).join('')}</ul></details><div class="aktionen"><button class="btn" type="button" id="weiter">Weiter zum Festlegen</button></div>`, ok ? 'ok' : ''); $('weiter').onclick = () => gehe(2); $('weiter').focus({ preventScroll: true });
  }

  // ---------- Schritt 2: zu welcher Klasse, Datentyp, Primärschlüssel ----------
  const gross = t => t[0].toUpperCase() + t.slice(1), klein = t => t[0].toLowerCase() + t.slice(1), name = id => eigen() ? (z().zu[id] || {}).n ?? (z().mark[id] === 'K' ? gross : klein)(wort(id).replace(/-/g, '')) : el(id).n;
  const teile = k => ids('A').filter(a => (z().zu[a] || {}).kl === k);
  function festlegen() {
    const s = z(), kl = ids('K'), W = [['', 'wählen']]; if (kl.length === 1) for (const id of ids('A')) s.zu[id] = { kl: kl[0], ...s.zu[id] };
    const feld = (id, k, t, l) => `<label>${t}<select data-id="${esc(id)}" data-k="${k}">${opt(l, (s.zu[id] || {})[k] ?? '')}</select></label>`, kopfz = id => eigen() ? `<label>Name<input type="text" data-id="${esc(id)}" data-k="n" value="${esc(name(id))}" maxlength="25" autocomplete="off" spellcheck="false" autocapitalize="off"></label>` : `<div class="uc-n"><code>${esc(name(id))}</code><small>„${esc(wort(id))}“</small></div>`;
    const zeile = (id, rest) => `<div class="uc-z${s.falsch.includes(id) ? ' nok' : ''}" data-z="${esc(id)}">${kopfz(id)}${rest}</div>`;
    $('inhalt').innerHTML = `<p>${eigen() ? 'Gib allen Teilen passende Namen: Klassen beginnen groß, Attribute klein. Lege dann Datentypen und Primärschlüssel fest.' : 'Aus jeder Klasse wird eine Tabelle, aus jedem Attribut eine Spalte. Lege Datentypen und Primärschlüssel fest.'}</p>
      <h3>Attribute</h3>${ids('A').map(id => zeile(id, feld(id, 'kl', 'gehört zu', [...W, ...kl.map(k => [k, name(k)])]) + feld(id, 'typ', 'Datentyp', [...W, ...TYPEN.map(t => [t, t])]))).join('')}
      <h3>${kl.length > 1 ? 'Klassen und ihre Primärschlüssel' : 'Klasse und ihr Primärschlüssel'}</h3>${kl.map(id => zeile(id, `<label>Primärschlüssel<select data-id="${esc(id)}" data-k="pk"></select></label>`)).join('')}
      <details><summary>Datentypen</summary><ul><li><code>INT</code>: ganze Zahl</li><li><code>DOUBLE</code>: Kommazahl</li><li><code>VARCHAR(30)</code>: Text bis 30 Zeichen</li><li><code>DATE</code>: Datum</li><li><code>BOOLEAN</code>: wahr oder falsch</li></ul></details>
      <div class="aktionen"><button class="btn" type="button" id="pruefen">${eigen() ? 'Tabellen anlegen' : 'Prüfen'}</button>${eigen() ? '' : '<button class="btn ghost kl" type="button" id="loesen">Lösung zeigen</button>'}</div>`;
    // Als Primärschlüssel stehen nur Attribute zur Wahl, die der Klasse schon zugeordnet sind
    const pks = () => $('inhalt').querySelectorAll('[data-k=pk]').forEach(x => { const id = x.dataset.id, t = teile(id), w = s.zu[id] = { ...s.zu[id] }; if (w.pk && w.pk !== '+nr' && !t.includes(w.pk)) w.pk = ''; x.innerHTML = opt([...W, ...t.map(a => [a, name(a)]), ['+nr', 'neue Spalte nr']], w.pk || ''); }); pks();
    $('inhalt').querySelectorAll('[data-k]').forEach(x => { x.oninput = () => { const id = x.dataset.id, k = x.dataset.k; s.zu[id] = { ...s.zu[id], [k]: x.value }; x.closest('.uc-z').classList.remove('nok'); s.falsch = s.falsch.filter(y => y !== id); if (s.offen > 2) { s.offen = 2; $('schritte').querySelectorAll('button').forEach((b, i) => { b.disabled = i > 1; }); } if (eigen()) s.daten = {}; if (k === 'n' && s.mark[id] === 'K') $('inhalt').querySelectorAll('[data-k=kl] option').forEach(o => { if (o.value === id) o.textContent = x.value; }); if (k === 'kl' || k === 'n') pks(); }; });
    $('pruefen').onclick = eigen() ? pruefeEigen : pruefe2; if ($('loesen')) $('loesen').onclick = () => { for (const id of ids('A')) s.zu[id] = { kl: el(id).kl, typ: el(id).typ }; for (const id of kl) s.zu[id] = { pk: el(id).pk || '+nr' }; s.falsch = []; festlegen(); sag('So passt das Schema.<div class="aktionen"><button class="btn" type="button" id="weiter">Weiter zu den Tabellen</button></div>'); $('weiter').onclick = () => gehe(3); };
  }
  const TT = { INT: 'Hier wird eine ganze Zahl gespeichert.', DOUBLE: 'Dieser Wert kann Nachkommastellen haben.', DATE: 'Für Kalendertage gibt es einen eigenen Datentyp.', BOOLEAN: 'Hier gibt es nur zwei Möglichkeiten.', 'VARCHAR(30)': 'Hier passt nur ein Text.' };
  function pruefe2() {
    const s = z(), m = []; s.falsch = []; const nok = (id, t) => { s.falsch.push(id); m.push(`<li><code>${esc(name(id))}</code>: ${esc(t)}</li>`); };
    for (const id of ids('A')) { const e = el(id), w = s.zu[id] || {}, t = []; if (!w.kl) t.push('Wähle eine Klasse.'); else if (w.kl !== e.kl) t.push(`Gehört das wirklich zu ${el(w.kl).n}? ${e.h}`); if (!w.typ) t.push('Wähle einen Datentyp.'); else if (w.typ !== e.typ) t.push(TT[e.typ] + (w.kl === e.kl && e.typ === 'VARCHAR(30)' && w.typ !== 'BOOLEAN' ? ' ' + e.h : '')); if (t.length) nok(id, t.join(' ')); }
    for (const id of ids('K')) { const e = el(id), w = (s.zu[id] || {}).pk, soll = e.pk || '+nr'; if (!w) nok(id, 'Wähle einen Primärschlüssel.'); else if (w !== soll) nok(id, w === '+nr' ? 'Eine neue Nummer ginge. Es gibt aber schon ein Attribut, das jeden Datensatz eindeutig kennzeichnet. Lies noch einmal nach.' : `Bei ${name(w)} kann derselbe Wert mehrmals vorkommen.${e.pk ? '' : ' Prüfe, ob überhaupt ein Attribut sicher eindeutig ist.'}`); }
    $('inhalt').querySelectorAll('.uc-z').forEach(x => x.classList.toggle('nok', s.falsch.includes(x.dataset.z))); if (m.length) return sag(`<b>Noch nicht ganz.</b><ul>${m.join('')}</ul>`, 'nok'); gehe(3);
  }
  // Datenbank zum aktuellen Fall: Musterlösung mit Beispieldaten oder eigenes Modell mit eingetragenen Datensätzen
  function db() {
    if (!eigen()) return U.datenbank(fall().el); const s = z(), o = {}; for (const id of ids('K')) o[id] = { art: 'K', n: name(id), pk: s.zu[id].pk === '+nr' ? null : s.zu[id].pk }; for (const id of ids('A')) o[id] = { art: 'A', n: name(id), kl: s.zu[id].kl, typ: s.zu[id].typ };
    const l = U.datenbank(o); for (const x of l) x.tab.zeilen = s.daten[x.tab.name] = s.daten[x.tab.name] || []; return l;
  }
  function pruefeEigen() {
    const s = z(); for (const id of ids('A')) { const w = s.zu[id] || {}; if (!w.kl) return sag(`Zu welcher Klasse gehört <code>${esc(name(id))}</code>?`, 'nok'); if (!w.typ) return sag(`Wähle einen Datentyp für <code>${esc(name(id))}</code>.`, 'nok'); }
    for (const id of ids('K')) { if (!(s.zu[id] || {}).pk) return sag(`Wähle einen Primärschlüssel für <code>${esc(name(id))}</code>.`, 'nok'); if (!name(id)) return sag('Eine Klasse hat noch keinen Namen.', 'nok'); }
    const l = db(), n = l.map(x => x.tab.name.toLowerCase()), d = n.find((x, i) => n.indexOf(x) !== i); if (d) return sag(`Die Tabelle ${esc(d)} gibt es doppelt. Gib den Klassen verschiedene Namen.`, 'nok');
    for (const x of l) { const f = S.schemaFehler(x.tab.name, x.tab.spalten); if (f) return sag(`${esc(x.klasse.n)}: ${esc(f)}`, 'nok'); } gehe(3);
  }

  // ---------- Schritt 3: Klassenkarte, Schema, Tabelle ----------
  function tabellen() {
    const l = db(), p = !eigen() && fall().plus, reihe = [0, 1, 2].map(i => (i + nr) % 3), leer = l.filter(x => !x.klasse.attr.length);
    $('inhalt').innerHTML = `<p>${l.length > 1 ? `Die Datenbank hat ${l.length} Tabellen, eine für jede Klasse.` : 'Die Datenbank hat eine Tabelle.'} Der Primärschlüssel ist unterstrichen.${eigen() ? ' Im nächsten Schritt trägst du Datensätze ein.' : ''}</p>${leer.length ? `<p class="meldung">${leer.map(x => esc(x.klasse.n)).join(', ')}: Hier fehlen Attribute. Ist das wirklich eine Klasse?</p>` : ''}
      ${l.map(x => `<h3>Klasse ${esc(x.klasse.n)}, Tabelle ${esc(x.tab.name)}</h3><div class="uc-tab">${C.klassenkarte(x.klasse)}<div><p>${S.schema(x.tab)}</p>${eigen() ? '' : S.tabelle(x.tab.spalten, x.tab.zeilen, { titel: `${x.tab.name}: ${x.tab.zeilen.length} Datensätze` })}</div></div>`).join('')}
      ${l.some(x => x.tab.spalten.some(c => c.typ === 'BOOLEAN')) ? '<p class="muted">Wahrheitswerte speichert die Datenbank als 1 (wahr) und 0 (falsch).</p>' : ''}<details><summary>So legt man die Tabellen in einem echten Datenbanksystem an</summary>${l.map(x => S.create(x.tab)).join('')}</details>
      ${p ? `<h3>Nachgefragt</h3><p>${esc(p.t)}</p><div class="antworten">${reihe.map(i => `<button type="button" class="antwort" data-o="${i}">${esc(p.o[i])}</button>`).join('')}</div>` : ''}<div class="aktionen"><button class="btn" type="button" id="abfragen">${eigen() ? 'Datensätze eintragen' : 'Weiter zu den Abfragen'}</button></div>`;
    $('inhalt').querySelectorAll('[data-o]').forEach(b => { b.onclick = () => { const ok = b.dataset.o === '0'; $('inhalt').querySelectorAll('.antwort').forEach(x => x.classList.remove('ok', 'nok')); b.classList.add(ok ? 'ok' : 'nok'); sag(ok ? '<b>Richtig.</b>' : esc(p.w[+b.dataset.o]), ok ? 'ok' : 'nok'); }; }); $('abfragen').onclick = () => gehe(4);
  }

  // ---------- Schritt 4: Abfragen ----------
  const feldTeil = '<label class="visually-hidden" for="code">Deine Abfrage</label><textarea id="code" rows="5"></textarea>', zeigE = e => { $('erg').innerHTML = S.ergebnis(e, 'Dein Ergebnis'); };
  const nurLauf = (ed, D) => { try { const e = S.fuehreAus(ed.wert(), D); ed.marke(0); zeigE(e); return e; } catch (x) { if (!(x instanceof S.SqlFehler)) throw x; ed.marke(x.zeile); $('erg').innerHTML = ''; sag(`<b>Zeile ${x.zeile}:</b> ${esc(x.message)}`, 'nok'); return null; } };
  function abfragen() {
    if (eigen()) return eigeneDaten(); const s = z(), l = db(), D = U.alsDb(l), Q = fall().fragen, q = Q[s.frage], muster = { db: D, loesung: q.q };
    $('inhalt').innerHTML = `<p>Beantworte mit SQL, was im Use-Case gefragt ist.</p>${l.map(x => `<details${l.length === 1 || x.id === q.k ? ' open' : ''}><summary>Tabelle <code>${esc(x.tab.name)}</code></summary><p>${S.schema(x.tab)}</p>${S.tabelle(x.tab.spalten, x.tab.zeilen, { titel: x.tab.name })}</details>`).join('')}
      <div class="seg" id="fragen" role="group" aria-label="Frage wählen">${Q.map((_, i) => `<button type="button" data-q="${i}" aria-pressed="${i === s.frage}">Frage ${i + 1}${s.fertig.includes(i) ? ' ✓' : ''}</button>`).join('')}</div><p><b>${esc(q.t)}</b></p>${feldTeil}
      <div class="aktionen"><button class="btn" type="button" id="pruefen">Prüfen</button><button class="btn ghost kl" type="button" id="tipp">Tipp</button><button class="btn ghost kl" type="button" id="loesen">Musterabfrage</button></div><div id="erg"></div>`;
    const ed = C.editor($('code'), { sprache: S.sprache, umfeld: () => ({ db: D }) }); ed.setze(s.texte[s.frage] || ''); const merke = () => { s.texte[s.frage] = ed.wert(); };
    $('fragen').querySelectorAll('button').forEach(b => { b.onclick = () => { merke(); s.frage = +b.dataset.q; $('meld').innerHTML = ''; abfragen(); $('fragen').querySelector('[aria-pressed=true]').focus(); }; }); $('tipp').onclick = () => sag(`<b>Tipp:</b> ${esc(q.tipp)}`); $('loesen').onclick = () => sag(`<b>Musterabfrage</b>${S.html(q.q)}`);
    $('pruefen').onclick = () => {
      merke(); if (!ed.wert().trim()) return sag('Schreibe zuerst eine Abfrage.', 'nok'); const e = S.pruefe(ed.wert(), muster); ed.marke(e.ok ? 0 : e.zeile || 0); $('erg').innerHTML = ''; if (e.ist) zeigE(e.ist); if (!e.ok) return sag(`${e.art === 'fehler' ? `<b>Zeile ${e.zeile}:</b> ` : '<b>Noch nicht ganz.</b> '}${esc(e.text)}`, 'nok');
      if (!s.fertig.includes(s.frage)) s.fertig.push(s.frage); $('fragen').querySelectorAll('button')[s.frage].textContent = `Frage ${s.frage + 1} ✓`; const offen = Q.findIndex((_, i) => !s.fertig.includes(i)); if (offen < 0 && !s.geloest) { s.geloest = true; wahl(); }
      sag(`<b>Richtig.</b>${offen < 0 ? ` Die Datenbank „${esc(fall().system)}“ ist fertig und beantwortet alle Fragen.` : ''}<div class="aktionen"><button class="btn" type="button" id="weiter">${offen >= 0 ? 'Nächste Frage' : nr + 1 < EIGEN ? 'Nächster Use-Case' : 'Eigener Use-Case'}</button></div>`, 'ok');
      $('weiter').onclick = () => { if (offen >= 0) { s.frage = offen; $('meld').innerHTML = ''; abfragen(); $('code').focus(); return; } nr++; wahl(); zeig(); $('titel').focus({ preventScroll: true }); $('titel').scrollIntoView({ block: 'center' }); }; };
  }
  function eigeneDaten() {
    const l = db(), D = U.alsDb(l), s = z(); $('inhalt').innerHTML = `<p>Trage erfundene Datensätze ein und frage sie ab. Alles bleibt nur erhalten, solange diese Seite offen ist.</p>${l.map((x, t) => `<h3>Tabelle ${esc(x.tab.name)}</h3><p>${S.schema(x.tab)}</p><form class="sq-form" data-t="${t}" novalidate>${x.tab.spalten.map((c, i) => `<div class="field"><label for="d${t}_${i}">${esc(c.n)}</label>${c.typ === 'BOOLEAN' ? `<select id="d${t}_${i}"><option value="1">wahr (1)</option><option value="0">falsch (0)</option></select>` : `<input id="d${t}_${i}" type="${c.typ === 'DATE' ? 'date' : 'text'}" autocomplete="off"${['INT', 'DOUBLE'].includes(c.typ) ? ' inputmode="decimal"' : ''}>`}</div>`).join('')}<button class="btn" type="submit">Datensatz einfügen</button></form><div id="dm${t}" aria-live="polite"></div><div id="dt${t}"></div>`).join('')}
      <h3>Abfragen</h3>${feldTeil}<div class="aktionen"><button class="btn" type="button" id="los">Ausführen</button></div><div id="erg"></div>`;
    const male = t => { const x = l[t].tab; $('dt' + t).innerHTML = S.tabelle(x.spalten, x.zeilen, { titel: x.name, leer: 'noch keine Datensätze', vorn: [['', i => `<button class="btn ghost kl" type="button" data-l="${i}" aria-label="Datensatz ${i + 1} löschen">✕</button>`]] }); $('dt' + t).querySelectorAll('[data-l]').forEach(b => { b.onclick = () => { x.zeilen.splice(+b.dataset.l, 1); male(t); vor(t); }; }); };
    const vor = t => { const x = l[t].tab, i = x.spalten.findIndex(c => c.pk); if (x.spalten[i].typ === 'INT') $(`d${t}_${i}`).value = Math.max(0, ...x.zeilen.map(y => y[i])) + 1; };
    l.forEach((x, t) => { male(t); vor(t); $('inhalt').querySelector(`form[data-t="${t}"]`).onsubmit = e => {
      e.preventDefault(); const T = x.tab, w = T.spalten.map((c, i) => S.leseWert($(`d${t}_${i}`).value, c)), i = w.findIndex(y => y.f), nok = (m, k) => { $('dm' + t).innerHTML = `<p class="meldung nok">${esc(m)}</p>`; $(`d${t}_${k}`).focus(); }; if (i >= 0) return nok(w[i].f, i);
      const v = w.map(y => y.v), p = T.spalten.findIndex(c => c.pk), g = y => typeof y === 'string' ? S.falte(y) : y; if (T.zeilen.some(y => g(y[p]) === g(v[p]))) return nok(`Abgelehnt: Der Primärschlüssel ${T.spalten[p].n} = ${v[p]} kommt schon vor.`, p); if (T.zeilen.length >= 60) return nok('Mehr als 60 Datensätze zeigt die App nicht an.', 0);
      T.zeilen.push(v); $('dm' + t).innerHTML = ''; T.spalten.forEach((c, k) => { if (c.typ !== 'BOOLEAN') $(`d${t}_${k}`).value = ''; }); male(t); vor(t); const erstes = T.spalten.findIndex(c => !(c.pk && c.typ === 'INT')); $(`d${t}_${Math.max(0, erstes)}`).focus(); }; });
    const ed = C.editor($('code'), { sprache: S.sprache, umfeld: () => ({ db: D }) }); ed.setze(s.texte[0] || `SELECT *\nFROM ${l[0].tab.name}`); $('los').onclick = () => { s.texte[0] = ed.wert(); $('meld').innerHTML = ''; nurLauf(ed, D); };
  }
  window.addEventListener('beforeunload', e => { if (Object.keys(Z[EIGEN].mark).length) { e.preventDefault(); e.returnValue = ''; } });
  LernLab.uc = { stand: () => ({ nr, ...z() }), db }; wahl(); zeig();
})();
