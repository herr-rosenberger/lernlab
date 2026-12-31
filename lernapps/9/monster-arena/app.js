// Monster-Arena: Projekt in Etappen programmieren (etappen.js prüft), im Probelauf ausprobieren und in der Arena spielen.
// Alle Aktionen im Spiel sind echte Aufrufe der Methoden, die im Projekt stehen. Es wird nichts im Browser gespeichert, nur auf Wunsch als Datei.
(() => {
  const { $, reiter } = LernLab.labor, PG = LernLab.prog, { J, w, py } = PG, C = LernLab.code, A = LernLab.arena, esc = C.esc, E = A.ETAPPEN;
  const KL = { Normal: 'Pokemon', Feuer: 'FeuerPokemon', Wasser: 'WasserPokemon', Pflanze: 'PflanzenPokemon' }, z = n => Math.floor(Math.random() * n);
  let dateien = { ...A.VORLAGE }, eigene = [], et = 0, datei = 'Pokemon', tab = 'bauen', ergebnis = [], tippNr = 0, alt = null, geaendert = false, ed = null;
  const PD = LernLab.pokedexTabelle.zeilen, GAST = (new URLSearchParams(location.search).get('team') || '').split(',').map(n => PD.find(z => z[0] === +n)).filter((z, i, l) => z && l.indexOf(z) === i && !LernLab.pokemon.some(p => p.nr === z[0])).slice(0, 2).map(([nr, name, typ, kp, angriff]) => ({ nr, name, typ: Object.hasOwn(KL, typ) ? typ : 'Normal', kp, angriff, vorstufe: 0 }));   // Team aus dem Pokédex, das nicht zu den 30 der Arena gehört
  const alle = () => [...LernLab.pokemon, ...GAST, ...eigene], poke = nr => alle().find(p => p.nr === +nr);
  const holeText = () => { if (dateien[datei] !== ed.wert()) { dateien[datei] = ed.wert(); geaendert = true; } };
  const pruefeAlle = () => { ergebnis = E.map((_, i) => A.pruefe(i, dateien)); };
  const fehlerText = f => `<b>${f.datei}, Zeile ${f.zeile}:</b> ${esc(f.text)}`;

  // ---------- Kampf mit den Klassen des Projekts ----------
  // bau: Ergebnis von A.baue. aufbau: Quelltext, der die Objekte anlegt. Danach laufen Aufrufe in derselben Sitzung weiter.
  function sitzung(bau, aufbau) {
    const S = J.sitzung(J.uebersetze(bau.P.quelle)), log = []; const o = { log, S, P: S.M && bau.P };
    o.wert = n => S.M.haupt.sc[0][n].wert;
    o.pokemon = () => S.M.objekte.filter(x => 'kp' in x.attr);
    o.rufe = (code, still) => {
      const kp = new Map(o.pokemon().map(x => [x, x.attr.kp])), zeilen = []; let letzte = null;
      const schau = () => { for (const x of o.pokemon()) { const v = kp.get(x), n = x.attr.kp; if (v === undefined) kp.set(x, n); else if (v !== n) { if (letzte && letzte.x === x) letzte.nach = n; else zeilen.push(letzte = { x, vor: v, nach: n }); kp.set(x, n); } } };
      let r; try { r = S.fuehre(code, still ? null : schau); } catch (e) { const f = A.fehlerAus(e, bau.teile); log.push({ code, fehler: f }); return { fehler: f }; }
      if (!still) log.push({ code, zeilen: zeilen.filter(l => l.vor !== l.nach).map(l => ({ n: l.x.attr.name, vor: l.vor, nach: l.nach })), aus: r.ausgabe.trim() }); return r; };
    const r = o.rufe(aufbau, true); o.fehler = r.fehler || null; return o;
  }
  const klasseVon = (p, P) => P.klassen[KL[p.typ]] ? KL[p.typ] : 'Pokemon', neuCode = (v, p, P) => PG.q(`Pokemon ${v} = new ${klasseVon(p, P)}(${JSON.stringify(p.name)}, ${p.kp}, ${p.angriff});`), ST = w(';', ''), zeig = s => w(`System.out.println(${s});`, `print(${s})`);
  // In Python steht der Datentyp eines Parameters nicht im Quelltext. Lässt er sich nicht erschließen, entscheidet der Name.
  const pTyp = p => p.typ || (/gegner|ziel|pokemon/i.test(p.n) ? 'Pokemon' : 'int');
  const auswahl = (id, text, nr) => `<div class="field"><label for="${id}">${text}</label><select id="${id}">${Object.keys(KL).map(t => `<optgroup label="${t}">${alle().filter(p => p.typ === t).map(p => `<option value="${p.nr}"${p.nr === +nr ? ' selected' : ''}>${esc(p.name)} (${p.kp} KP, Angriff ${p.angriff})</option>`).join('')}</optgroup>`).join('')}</select></div>`;
  function karte(o, p, links, klein) {
    const kp = o.attr.kp, max = Math.max(1, 'maxKp' in o.attr && o.attr.maxKp ? o.attr.maxKp : p.kp), q = Math.max(0, Math.min(100, 100 * kp / max)), aus = kp <= 0;
    return `<div class="ma-karte${klein ? ' klein' : ''}">${LernLab.figur({ nr: p.nr, typ: p.typ, besiegt: aus, links })}<div><b>${esc(String(o.attr.name))}</b>${klein ? '' : ` <small>${o.klasse}</small>`}<div class="ma-kp${q <= 25 ? ' wenig' : q <= 50 ? ' halb' : ''}"><i style="width:${q}%"></i></div><small>${kp} von ${max} KP${aus ? ', besiegt' : ''}</small></div></div>`;
  }
  const protokoll = (l, n = 6) => `<div class="konsole ma-log" role="log">${l.length ? l.slice(-n).map(e => e.text ? `<b>${esc(e.text)}</b>` : `<span class="ma-ruf">${esc(e.code)}</span>${e.fehler ? `\n  ${fehlerText(e.fehler)}` : (e.zeilen.length ? e.zeilen.slice(-14).map(x => `\n  ${esc(x.n)}: ${x.vor} → ${x.nach} KP`).join('') : e.aus ? '' : '\n  keine Änderung der KP') + (e.aus ? `\n  Rückgabewert: ${esc(e.aus)}` : '')}`).join('\n') : 'Noch nichts passiert.'}</div>`;
  const methoden = (P, k, f) => P.alleMethoden(k).filter(m => m.s === 'public' && !m.n.startsWith('__') && f(m));

  // ---------- Probelauf: zwei einzelne Pokémon ----------
  const PR = { l: 4, r: 1, S: null, bau: null, w: 10 };
  function probeNeu() {
    PR.S = null; PR.bau = A.baue(dateien, et < 3 && dateien.Typen === A.VORLAGE.Typen ? 'Pokemon' : 'Typen'); const P = PR.bau.P, k = P && P.klassen.Pokemon; PR.grund = '';
    if (!k) PR.grund = 'Sobald deine Klasse <code>Pokemon</code> fehlerfrei ist, erscheinen hier zwei Objekte zum Ausprobieren.'; else if (!['name', 'kp', 'angriff'].every(n => k.attr.some(a => a.n === n)) || !k.kon.some(c => py ? c.ps.length === 3 : c.ps.map(p => p.typ).join() === 'String,int,int')) PR.grund = 'Für den Probelauf fehlen noch die Attribute <code>name</code>, <code>kp</code>, <code>angriff</code> oder der Konstruktor mit drei Parametern.';
    else { const code = `${neuCode('links', poke(PR.l), P)}\n${neuCode('rechts', poke(PR.r), P)}`; try { PR.S = sitzung(PR.bau, code); if (PR.S.fehler) { PR.grund = fehlerText(PR.S.fehler); PR.S = null; } else PR.code = code; } catch (e) { PR.grund = fehlerText(A.fehlerAus(e, PR.bau.teile)); } }
    probe();
  }
  function probe(fokus) {
    if (!PR.S) { $('probe').innerHTML = `<p class="meldung">${PR.grund}</p>`; return; }
    const P = PR.bau.P, knoepfe = (v, g) => methoden(P, PR.S.wert(v).klasse, m => !m.ps.length || m.ps.length === 1 && ['int', 'Pokemon'].includes(pTyp(m.ps[0]))).map(m => { const a = !m.ps.length ? '' : pTyp(m.ps[0]) === 'int' ? 'w' : g; return `<button class="btn ghost kl" type="button" data-v="${v}" data-m="${m.n}" data-a="${a}" data-r="${m.typ === 'void' ? '' : 1}">${m.n}(${a === 'w' ? `<span class="ma-w">${PR.w}</span>` : a})</button>`; }).join('') || '<p class="muted">Noch keine Methoden</p>';
    const seite = (v, nr, g, li) => { const o = PR.S.wert(v); return `<div>${karte(o, poke(nr), li)}<p class="ma-obj"><code>${v}</code></p><div class="ma-kn">${knoepfe(v, g)}</div></div>`; };
    $('probe').innerHTML = `<div class="ma-form">${auswahl('pl', 'Links', PR.l)}${auswahl('pr', 'Rechts', PR.r)}</div><div class="ma-duell">${seite('links', PR.l, 'rechts', true)}${seite('rechts', PR.r, 'links', false)}</div>
      ${P.klassen.Pokemon.meth.some(m => m.ps.length === 1 && pTyp(m.ps[0]) === 'int') ? `<div class="field"><label for="pw">Übergabewert${w(' für int', ' (ganze Zahl)')}</label><input class="fa-ein" id="pw" type="text" inputmode="numeric" value="${PR.w}" autocomplete="off"></div>` : ''}<h3>Aufrufe</h3>${protokoll(PR.S.log)}<button class="btn ghost kl" type="button" id="pn">Von vorn</button>
      <details><summary>Klassenkarten und Erzeugung</summary><div class="karten">${Object.values(P.klassen).map(k => C.klassenkarte({ n: k.n + (k.ober ? w(` extends ${k.ober}`, ` (Unterklasse von ${k.ober})`) : ''), attr: k.attr, meth: k.meth })).join('')}</div>${C.html(PR.code)}</details>`;
    $('pl').onchange = e => { PR.l = +e.target.value; probeNeu(); $('pl').focus(); }; $('pr').onchange = e => { PR.r = +e.target.value; probeNeu(); $('pr').focus(); }; $('pn').onclick = () => { probeNeu(); $('pn').focus(); };
    if ($('pw')) $('pw').oninput = e => { if (/^\d{1,3}$/.test(e.target.value.trim())) { PR.w = +e.target.value; $('probe').querySelectorAll('.ma-w').forEach(x => { x.textContent = PR.w; }); } };
    $('probe').querySelectorAll('[data-m]').forEach((b, i) => { b.onclick = () => { const r = `${b.dataset.v}.${b.dataset.m}(${b.dataset.a === 'w' ? PR.w : b.dataset.a})`; PR.S.rufe(b.dataset.r ? zeig(r) : r + ST); probe(i); }; });
    if (fokus !== undefined) $('probe').querySelectorAll('[data-m]')[fokus].focus();
  }

  // ---------- Programmieren ----------
  function zeigeEtappen() { $('etappen').innerHTML = E.map((e, i) => `<button type="button" data-e="${i}" aria-pressed="${i === et}" class="${ergebnis[i].ok ? 'fertig' : ''}"><b>${e.zusatz ? 'Zusatz' : 'Etappe ' + (i + 1)}${ergebnis[i].ok ? ' ✓' : ''}</b> ${e.titel}${ergebnis[i].ok ? '<span class="visually-hidden"> geschafft</span>' : ''}</button>`).join(''); $('etappen').querySelectorAll('button').forEach(b => { b.onclick = () => { holeText(); oeffne(+b.dataset.e); $('titel').focus(); }; }); }
  function zeigeDatei(d) { datei = d; ed.setze(dateien[d]); $('dateien').innerHTML = A.DATEIEN.map(x => `<button type="button" data-d="${x}" aria-pressed="${x === d}">${x}</button>`).join(''); $('dateien').querySelectorAll('button').forEach(b => { b.onclick = () => { holeText(); zeigeDatei(b.dataset.d); $('dateien').querySelector('[aria-pressed=true]').focus(); }; }); }
  function oeffne(i) { et = i; tippNr = 0; const e = E[i]; pruefeAlle(); zeigeEtappen(); $('titel').textContent = e.titel; $('auftrag').innerHTML = `<p class="muted">Das lernst du: ${e.lernt}</p>${e.text}`; $('meld').innerHTML = ''; zeigeDatei(e.datei); probeNeu(); }
  function bericht() {
    const r = ergebnis[et], e = E[et], f = r.fehler, weiter = E[et + 1] && !e.zusatz; if (f && f.datei !== datei) zeigeDatei(f.datei); ed.marke(f ? f.zeile : 0);
    let erst = true; const liste = r.punkte.map(p => { const zeig = !p.ok && erst; if (zeig) erst = false; return `<li class="${p.ok ? 'ok' : 'nok'}"><span aria-hidden="true">${p.ok ? '✓' : '○'}</span> ${esc(p.t)}<span class="visually-hidden">${p.ok ? ' erfüllt' : ' noch offen'}</span>${zeig && p.text ? `<div class="meldung nok">${esc(p.text)}${p.code ? `<details><summary>Test ansehen</summary>${C.html(p.code)}</details>` : ''}</div>` : ''}</li>`; }).join('');
    const kampf = e.datei === 'Kampf' && !f && A.baue(dateien).P, m = kampf && kampf.klassen.Kampf && kampf.klassen.Kampf.meth.find(x => x.n === 'kaempfe');
    $('meld').innerHTML = (f ? `<p class="meldung nok">${fehlerText(f)}</p>` : r.ok ? `<div class="meldung ok"><b>Geschafft!</b> Alle Tests sind bestanden.${et === 4 ? ' Die Arena ist jetzt offen.' : ''}<div class="aktionen">${weiter ? '<button class="btn kl" type="button" id="naechste">Weiter</button>' : ''}${ergebnis[4].ok ? '<button class="btn ghost kl" type="button" id="zurArena">In die Arena</button>' : ''}</div></div>` : '') + (f ? '' : `<ul class="ma-liste">${liste}</ul>`) + (m ? `<details><summary>Struktogramm zu kaempfe()</summary>${C.struktogramm(m.r.l)}</details>` : '');
    if ($('naechste')) $('naechste').onclick = () => { oeffne(et + 1); $('titel').focus(); }; if ($('zurArena')) $('zurArena').onclick = () => { $('reiter').querySelector('[data-tab=arena]').click(); };
  }
  $('testen').onclick = () => { holeText(); pruefeAlle(); zeigeEtappen(); bericht(); probeNeu(); };
  $('tipp').onclick = () => { const t = E[et].tipps; $('meld').innerHTML = `<p class="meldung"><b>Tipp ${tippNr % t.length + 1} von ${t.length}:</b> ${t[tippNr % t.length]}</p>`; tippNr++; };
  $('loesen').onclick = () => { holeText(); if (A.pruefe(et, dateien).ok) { $('meld').innerHTML = '<p class="meldung">Diese Etappe ist schon gelöst. Dein Quelltext bleibt, wie er ist.</p>'; return; } alt = { d: { ...dateien }, datei }; dateien = A.loese(et, dateien); geaendert = true; pruefeAlle(); zeigeEtappen(); zeigeDatei(E[et].datei); bericht(); probeNeu(); $('meld').insertAdjacentHTML('afterbegin', '<p class="meldung">Die Musterlösung steht jetzt im Quelltext. Mit „Rückgängig“ bekommst du deinen eigenen Text zurück.</p>'); $('zurueck').hidden = false; };
  $('zurueck').onclick = () => { if (!alt) return; dateien = alt.d; const d = alt.datei; alt = null; $('zurueck').hidden = true; pruefeAlle(); zeigeEtappen(); zeigeDatei(d); $('meld').innerHTML = '<p class="meldung">Dein eigener Quelltext ist wieder da.</p>'; probeNeu(); $('testen').focus(); };

  // ---------- Arena: zwei Trainer mit je zwei Pokémon ----------
  const AR = { wahl: [4, 25, 7, 1], gegner: 'computer', S: null, dran: 1, ende: '', lauf: 0 };
  // ?team=4,25 kommt aus dem Projekt Pokédex und besetzt Trainer Rot vor
  const TEAM = (new URLSearchParams(location.search).get('team') || '').split(',').map(Number), teamDa = TEAM.length === 2 && TEAM[0] !== TEAM[1] && TEAM.every(n => poke(n)); if (teamDa) AR.wahl = [...TEAM, ...[7, 1, 25, 4].filter(n => !TEAM.includes(n)).slice(0, 2)];
  const teamText = () => teamDa && AR.wahl[0] === TEAM[0] && AR.wahl[1] === TEAM[1] ? `<p class="meldung ok">Dein Team aus dem Pokédex steht bereit: <b>${TEAM.map(n => esc(poke(n).name)).join(' und ')}</b>.</p>` : '';
  const tr = n => { const o = AR.S.wert('trainer' + n); return { o, aktiv: o.attr.aktiv, reserve: o.attr.reserve }; }, tot = o => o.attr.kp <= 0, pkVon = o => AR.poke.get(o);
  const name = n => n === 1 ? 'Rot' : 'Blau';
  function arena() {
    AR.lauf++; const g = [0, 1, 2, 4].find(i => !A.pruefe(i, dateien).ok);
    if (g !== undefined) { AR.S = null; $('arena').innerHTML = `<h2>Die Arena ist noch zu</h2>${teamText()}<p>${teamDa ? 'Lade oben dein gespeichertes Projekt oder programmiere weiter. ' : ''}Für einen Kampf mit Wechsel brauchst du die Etappen 1 bis 3 und Etappe 5. Als Nächstes fehlt <b>Etappe ${g + 1}: ${E[g].titel}</b>.</p><button class="btn" type="button" id="hin">Zu Etappe ${g + 1}</button>`; $('hin').onclick = () => { $('reiter').querySelector('[data-tab=bauen]').click(); oeffne(g); $('titel').focus(); }; return; }
    if (AR.S && AR.stand === JSON.stringify(dateien)) return zeichne(); aufstellung(teamText());
  }
  function aufstellung(m = '') {
    AR.S = null; AR.lauf++;
    $('arena').innerHTML = `<h2>Aufstellung</h2>${m}${A.pruefe(3, dateien).ok ? '' : '<p class="meldung">Etappe 4 ist noch offen. Feuer, Wasser und Pflanze haben deshalb noch keine besonderen Fähigkeiten.</p>'}<div class="ma-duell"><fieldset class="frage"><legend>Trainer Rot</legend>${auswahl('w0', 'Aktiv', AR.wahl[0])}${auswahl('w1', 'Reserve', AR.wahl[1])}</fieldset><fieldset class="frage"><legend>Trainer Blau</legend>${auswahl('w2', 'Aktiv', AR.wahl[2])}${auswahl('w3', 'Reserve', AR.wahl[3])}</fieldset></div>
      <div class="field"><label for="geg">Wer steuert Blau?</label><select id="geg"><option value="computer">Computer</option><option value="mensch">Zweite Person am selben Gerät</option></select></div><div class="aktionen"><button class="btn" type="button" id="los">Kampf starten</button><button class="btn ghost" type="button" id="zufall">Zufällige Teams</button></div>`;
    $('geg').value = AR.gegner; $('geg').onchange = e => { AR.gegner = e.target.value; }; [0, 1, 2, 3].forEach(i => { $('w' + i).onchange = e => { AR.wahl[i] = +e.target.value; }; });
    $('zufall').onclick = () => { const l = alle().map(p => p.nr); AR.wahl = [0, 1, 2, 3].map(() => l.splice(z(l.length), 1)[0]); aufstellung(); $('zufall').focus(); }; $('los').onclick = starte;
  }
  function starte() {
    const bau = A.baue(dateien), P = bau.P, v = ['rot1', 'rot2', 'blau1', 'blau2'], pk = AR.wahl.map(poke);
    AR.code = v.map((x, i) => neuCode(x, pk[i], P)).join('\n') + '\n' + PG.q('Trainer trainer1 = new Trainer("Rot", rot1, rot2);\nTrainer trainer2 = new Trainer("Blau", blau1, blau2);' + (A.pruefe(5, dateien).ok ? '\nKampf kampf = new Kampf(trainer1, trainer2);' : ''));
    const S = sitzung(bau, AR.code); if (S.fehler) return aufstellung(`<p class="meldung nok">${fehlerText(S.fehler)}</p>`);
    AR.S = S; AR.bau = bau; AR.stand = JSON.stringify(dateien); AR.poke = new Map(v.map((x, i) => [S.wert(x), pk[i]])); AR.dran = 1; AR.ende = ''; AR.runden = 0; zeichne(); $('arena').querySelector('[data-z]').focus();
  }
  function zuege(n) {
    const t = tr(n), P = AR.bau.P, l = [];
    if (!tot(t.aktiv)) for (const m of methoden(P, t.aktiv.klasse, m => m.typ === 'void' && (!m.ps.length || m.ps.length === 1 && pTyp(m.ps[0]) === 'Pokemon'))) l.push({ t: m.n, art: m.ps.length ? 'angriff' : 'eigen', code: `trainer${n}.gibAktiv().${m.n}(${m.ps.length ? `trainer${3 - n}.gibAktiv()` : ''})${ST}` });
    for (const m of methoden(P, 'Trainer', m => m.typ === 'void' && !m.ps.length)) l.push({ t: m.n, art: m.n, code: `trainer${n}.${m.n}()${ST}`, aus: m.n === 'wechsle' ? tot(t.reserve) : m.n === 'benutzeTrank' ? t.o.attr.traenke <= 0 || tot(t.aktiv) : tot(t.aktiv) });
    return l;
  }
  const besiegt = n => { const t = tr(n); return tot(t.aktiv) && tot(t.reserve); };
  function ziehe(c) {
    const war = tot(tr(AR.dran).aktiv), r = AR.S.rufe(c); AR.runden++;
    if (besiegt(1) || besiegt(2)) { AR.ende = besiegt(1) && besiegt(2) ? 'Unentschieden, niemand kann mehr kämpfen.' : `Trainer ${name(besiegt(1) ? 2 : 1)} gewinnt!`; AR.S.log.push({ text: AR.ende }); }
    else if (!r.fehler && !(war && !tot(tr(AR.dran).aktiv))) AR.dran = 3 - AR.dran;   // Der Wechsel nach einer Niederlage kostet keinen Zug
    zeichne();
  }
  function computer() {
    const lauf = AR.lauf; setTimeout(() => { if (lauf !== AR.lauf || !AR.S || AR.ende || AR.dran !== 2) return; const t = tr(2), l = zuege(2).filter(x => !x.aus), hat = a => l.find(x => x.art === a), an = l.filter(x => x.art === 'angriff');
      const max = t.aktiv.attr.maxKp || pkVon(t.aktiv).kp, c = tot(t.aktiv) ? hat('wechsle') : t.aktiv.attr.kp < max * .35 && hat('benutzeTrank') && z(3) ? hat('benutzeTrank') : an[z(an.length)] || l[0]; if (c) ziehe(c.code); }, 900);
  }
  function zeichne() {
    AR.lauf++; const pc = AR.gegner === 'computer', dran = AR.dran;
    const seite = n => { const t = tr(n), an = !AR.ende && dran === n && !(pc && n === 2); return `<div class="ma-tr${!AR.ende && dran === n ? ' dran' : ''}"><h3>Trainer ${name(n)} <small>${t.o.attr.traenke} ${t.o.attr.traenke === 1 ? 'Trank' : 'Tränke'}</small></h3>${karte(t.aktiv, pkVon(t.aktiv), n === 1)}<p class="muted">In Reserve:</p>${karte(t.reserve, pkVon(t.reserve), n === 1, true)}<div class="ma-kn">${zuege(n).map(c => `<button class="btn kl${c.art === 'angriff' ? '' : ' ghost'}" type="button"${an ? ' data-z="' + esc(c.code) + '"' : ''}${an && !c.aus ? '' : ' disabled'}>${c.t}</button>`).join('')}</div></div>`; };
    const t = tr(dran), auto = !AR.ende && AR.bau.P.klassen.Kampf && /\bkampf = /.test(AR.code);
    $('arena').innerHTML = `<h2>Kampf</h2><p class="meldung${AR.ende ? ' ok' : ''}" aria-live="polite">${AR.ende ? `<b>${AR.ende}</b> Der Kampf dauerte ${AR.runden} ${AR.runden === 1 ? 'Aufruf' : 'Aufrufe'}.` : tot(t.aktiv) ? `${esc(t.aktiv.attr.name)} ist besiegt. Trainer ${name(dran)} muss wechseln.` : `Trainer ${name(dran)} ist dran.`}</p><div class="ma-duell">${seite(1)}${seite(2)}</div>
      <div class="aktionen">${auto ? '<button class="btn ghost kl" type="button" id="auto">Automatisch zu Ende: kaempfe()</button>' : ''}<button class="btn ghost kl" type="button" id="nochmal">Noch einmal</button><button class="btn ghost kl" type="button" id="teams">Neue Teams</button></div><h3>Aufrufe und Wirkung</h3>${protokoll(AR.S.log, 8)}<details><summary>So wurden die Objekte erzeugt</summary>${C.html(AR.code)}</details>`;
    const log = $('arena').querySelector('.ma-log'); log.scrollTop = log.scrollHeight; $('arena').querySelectorAll('[data-z]').forEach(b => { b.onclick = () => { const i = b.textContent; ziehe(b.dataset.z); const k = [...$('arena').querySelectorAll('[data-z]:not(:disabled)')]; (k.find(x => x.textContent === i) || k[0] || $('nochmal')).focus({ preventScroll: true }); }; });
    $('nochmal').onclick = starte; $('teams').onclick = () => { aufstellung(); $('los').focus(); }; if ($('auto')) $('auto').onclick = () => { ziehe(zeig('kampf.kaempfe()')); $('nochmal').focus({ preventScroll: true }); };
    if (pc && dran === 2 && !AR.ende) computer();
  }

  // ---------- Eigene Pokémon ----------
  function eigenes(e) {
    const n = String(e.name || '').trim(), kp = +e.kp, an = +e.angriff; if (!/^[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß0-9 -]{0,13}$/.test(n)) return 'Der Name beginnt mit einem Buchstaben und hat höchstens 14 Zeichen (Buchstaben, Ziffern, Leerzeichen, Bindestrich).';
    if (!Object.hasOwn(KL, e.typ)) return 'Wähle einen Typ.'; if (![kp, an].every(x => Number.isInteger(x) && x >= 10)) return 'KP und Angriff sind ganze Zahlen ab 10.'; if (kp + an > 150) return `KP und Angriff ergeben zusammen ${kp + an}. Erlaubt sind höchstens 150.`;
    if (alle().some(p => p.name.toLowerCase() === n.toLowerCase())) return `Ein Pokémon mit dem Namen ${n} gibt es schon.`; if (eigene.length >= 12) return 'Mehr als 12 eigene Pokémon passen nicht in das Projekt.'; return { nr: Math.max(1000, ...eigene.map(p => p.nr)) + 1, name: n, typ: e.typ, kp, angriff: an, vorstufe: 0 };
  }
  $('eigen').onsubmit = e => { e.preventDefault(); const p = eigenes({ name: $('en').value, typ: $('et').value, kp: $('ek').value.trim() || NaN, angriff: $('ea').value.trim() || NaN }); if (typeof p === 'string') { $('emeld').innerHTML = `<p class="meldung nok">${esc(p)}</p>`; return; } eigene.push(p); geaendert = true; $('en').value = ''; $('emeld').innerHTML = `<div class="meldung ok"><b>${esc(p.name)}</b> steht jetzt bei der Aufstellung zur Auswahl.<div class="ma-neu">${LernLab.figur({ nr: p.nr, typ: p.typ, links: true })}</div></div>`; if (!AR.S) arena(); };

  // ---------- Projektdatei ----------
  const hinweis = (t, ok) => { $('hinweis').className = ok === undefined ? 'muted' : 'meldung ' + (ok ? 'ok' : 'nok'); $('hinweis').textContent = t; };
  const alsDatei = () => JSON.stringify({ app: 'monster-arena', version: 1, sprache: PG.akt, dateien, eigene: eigene.map(({ name, typ, kp, angriff }) => ({ name, typ, kp, angriff })) }, null, 1);
  $('sichern').onclick = () => { holeText(); const u = URL.createObjectURL(new Blob([alsDatei()], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = 'monster-arena.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); geaendert = false; hinweis('Die Datei monster-arena.json wird heruntergeladen. Mit „Projekt laden“ machst du später weiter.', true); };
  function ladeText(t) {
    let d; try { d = JSON.parse(t); } catch { return hinweis('Diese Datei ist keine Projektdatei der Monster-Arena.', false); }
    if (!d || d.app !== 'monster-arena' || !d.dateien || !A.DATEIEN.every(x => typeof d.dateien[x] === 'string' && d.dateien[x].length < 40000)) return hinweis('Diese Datei ist keine Projektdatei der Monster-Arena.', false);
    const neu = PG.projekt(Object.fromEntries(A.DATEIEN.map(x => [x, d.dateien[x].replace(/\r\n?/g, '\n')])), d.sprache); if (neu.fehler) return hinweis(neu.fehler, false);
    dateien = neu.dateien; eigene = []; for (const e of Array.isArray(d.eigene) ? d.eigene.slice(0, 12) : []) { const p = eigenes(e || {}); if (typeof p !== 'string') eigene.push(p); }
    AR.S = null; if (!AR.wahl.every(poke)) AR.wahl = [4, 25, 7, 1]; if (!poke(PR.l)) PR.l = 4; if (!poke(PR.r)) PR.r = 1; alt = null; $('zurueck').hidden = true; geaendert = false; pruefeAlle(); const i = ergebnis.findIndex(r => !r.ok); oeffne(i < 0 ? 0 : i); if (tab === 'arena') arena(); hinweis(`Projekt geladen. ${neu.hinweis ? neu.hinweis + ' ' : ''}Geschafft: ${ergebnis.filter((r, k) => r.ok && !E[k].zusatz).length} von 6 Etappen.`, true);
  }
  $('laden').onclick = () => { holeText(); if (geaendert && !confirm('Dein jetziges Projekt wird ersetzt. Ungespeicherte Änderungen gehen verloren. Trotzdem laden?')) return; $('lade').click(); };
  $('lade').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size > 300000) return hinweis('Diese Datei ist zu groß für ein Projekt der Monster-Arena.', false); ladeText(await f.text()); };
  PG.vorWechsel = () => { holeText(); return geaendert ? PG.wechselFrage : ''; };
  window.addEventListener('beforeunload', e => { holeText(); if (geaendert && !PG.wechselt) { e.preventDefault(); e.returnValue = ''; } });

  ed = C.editor($('code'), { umfeld: () => { const i = A.DATEIEN.indexOf(datei), q = l => l.map(d => dateien[d]).join('\n'); return { davor: q(A.DATEIEN.slice(0, i)) + '\n', danach: '\n' + q(A.DATEIEN.slice(i + 1)) }; } }); LernLab.ma = { AR, PR, ladeText, alsDatei, stand: () => ({ dateien, eigene, ergebnis, et, datei }) };
  oeffne(0); reiter('reiter', t => { tab = t; if (t === 'arena') { holeText(); arena(); } else AR.lauf++; });
})();
