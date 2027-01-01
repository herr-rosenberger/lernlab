// Oberfläche für Etappenprojekte (js/etappen.js): Etappen, Editor, Tests, Tipps, Probelauf, Projektdatei. Es wird nichts im Browser gespeichert, nur auf Wunsch als Datei.
// const P = LernLab.projekt({R, app, titel, start, aufbau, da, vor, dabei, konst, ersatz, ziel, tabs, daten}); P.los() am Ende aufrufen.
//   R: Ergebnis von LernLab.etappen · app: Name in der Projektdatei · aufbau[i]: Java-Text, der die Objekte für den Probelauf der Etappe i erzeugt · da[i]: deren Namen · vor[i]: vorgeschlagene Aufrufe
//   dabei: {Klasse: [[Methodenkopf, Erklärung]]} schon fertige Methoden · konst: {Klasse: Text} · ersatz: {'@BILD@': HTML} im Auftrag · ziel: {i: [Reiter, Knopftext, Satz]} nach geschaffter Etappe
//   tabs: {name: {braucht: Etappe, zeige()}} weitere Reiter · daten: {lies(d) → Fehlertext | '', schreibe() → Objekt} zusätzlicher Inhalt der Projektdatei
// Die Seite enthält #reiter (erster Knopf data-tab="bauen"), ein leeres <div data-bereich="bauen">, ein leeres <div id="datei">, #hinweis und für jeden weiteren Reiter ein Element in-name.
(() => {
  LernLab.projekt = ({ R, app, titel, aufbau, da, vor, dabei = {}, konst = {}, ersatz = {}, ziel = {}, tabs = {}, daten = null }) => {
    const { $, reiter } = LernLab.labor, PG = LernLab.prog, { J, py } = PG, C = LernLab.code, esc = C.esc, E = R.ETAPPEN, q = R.q, D0 = R.DATEIEN;
    document.querySelector('[data-bereich=bauen]').innerHTML = `<div class="ma-et" id="etappen" role="group" aria-label="Etappe wählen"></div><h2 id="titel" tabindex="-1"></h2><div class="al-zwei"><div><div id="auftrag"></div><div class="seg" id="dateien" role="group" aria-label="Datei wählen"></div><label class="visually-hidden" for="code">Quelltext</label><textarea id="code" rows="20"></textarea>
      <div class="aktionen"><button class="btn" type="button" id="testen">Testen</button><button class="btn ghost kl" type="button" id="tipp">Tipp</button><button class="btn ghost kl" type="button" id="loesen">Musterlösung einsetzen</button><button class="btn ghost kl" type="button" id="zurueck" hidden>Rückgängig</button></div><div id="meld" aria-live="polite"></div></div><div><details id="kkbox"><summary><b>Diese Methoden sind schon fertig</b></summary><div id="kk"></div></details><h2>Probelauf</h2><div id="probe"></div></div></div>`;
    $('datei').className = 'ma-datei'; $('datei').innerHTML = '<button class="btn ghost kl" type="button" id="sichern">Projekt speichern</button><button class="btn ghost kl" type="button" id="laden">Projekt laden</button><input class="visually-hidden" id="lade" type="file" accept=".json,application/json" tabindex="-1" aria-label="Projektdatei wählen">';
    let dateien = { ...R.VORLAGE }, et = 0, datei = E[0].datei, ergebnis = [], tippNr = 0, alt = null, geaendert = false, ed = null; const nr = i => `Etappe ${i + 1}`, kopf = t => $('reiter').querySelector(`[data-tab=${t}]`).click();
    const holeText = () => { if (dateien[datei] !== ed.wert()) { dateien[datei] = ed.wert(); geaendert = true; } }, pruefeAlle = () => { ergebnis = E.map((_, i) => R.pruefe(i, dateien)); }, fehlerText = f => `<b>${f.datei}, Zeile ${f.zeile}:</b> ${esc(f.text)}`, fehlt = i => E[i].braucht.find(k => !ergebnis[k].ok);

    // Sitzung: Objekte bleiben zwischen den Aufrufen erhalten
    function sitzung(bau, text, max) {
      const S = J.sitzung(J.uebersetze(bau.P.quelle), { max }), log = [], o = { log };
      o.rufe = (code, still) => { let r; try { r = S.fuehre(code); } catch (e) { if (!(e instanceof J.JavaFehler)) throw e; const f = R.fehlerAus(e, e.zeile > 1 ? bau.teile : [['Aufruf', code]]); if (!still) log.push({ code, fehler: f }); return { fehler: f }; } if (!still) log.push({ code, aus: r.ausgabe.replace(/\s+$/, '') }); return r; };
      o.fehler = o.rufe(text, true).fehler || null; return o;
    }
    const protokoll = (l, n = 6) => `<div class="konsole ma-log" role="log">${l.length ? l.slice(-n).map(e => `<span class="ma-ruf">${esc(e.code)}</span>${e.fehler ? `\n  ${fehlerText(e.fehler)}` : e.aus ? '\n' + e.aus.split('\n').map(z => '  ' + esc(z)).join('\n') : ''}`).join('\n') : 'Noch nichts passiert.'}</div>`;

    // ---------- Probelauf ----------
    const PR = { S: null, code: '', grund: '', ein: '' }, VOR = vor.map(l => l.map(q));
    function probeNeu() {
      PR.S = null; const f = fehlt(et); if (f !== undefined) { PR.grund = `Für den Probelauf muss zuerst ${nr(f)} „${E[f].titel}“ fertig sein.`; return probe(); } const bau = R.baue(dateien, E[et].datei);
      if (bau.fehler) { PR.grund = `Sobald deine Klasse <code>${bau.fehler.datei}</code> keine Fehler mehr enthält, kannst du sie hier ausprobieren.`; return probe(); }
      PR.code = q(aufbau[et]); PR.S = sitzung(bau, PR.code, 600000); if (PR.S.fehler) { PR.grund = fehlerText(PR.S.fehler); PR.S = null; } probe();
    }
    function probe(fokus) {
      if (!PR.S) { $('probe').innerHTML = `<p class="meldung">${PR.grund}</p>`; return; } const S = PR.S, o = da[et].map(n => `<code>${n}</code>`);
      $('probe').innerHTML = `<p class="muted">Bereit ${o.length > 1 ? `stehen ${o.slice(0, -1).join(', ')} und ${o[o.length - 1]}` : `steht ${o[0]}`}.</p><div class="ma-kn">${VOR[et].map(c => `<button class="btn ghost kl" type="button" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
        <form class="aktionen" id="pf"><label class="visually-hidden" for="pe">Eigener Aufruf</label><input class="al-ein" id="pe" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="eigener Aufruf" value="${esc(PR.ein)}"><button class="btn kl" type="submit">Ausführen</button><button class="btn ghost kl" type="button" id="pn">Von vorn</button></form>${protokoll(S.log)}<details><summary>So wurden die Objekte erzeugt</summary>${C.html(PR.code)}</details>`; const l = $('probe').querySelector('.ma-log'); l.scrollTop = l.scrollHeight;
      $('probe').querySelectorAll('[data-c]').forEach((b, i) => { b.onclick = () => { S.rufe(b.dataset.c); probe(i); }; }); $('pn').onclick = () => { PR.ein = ''; probeNeu(); if ($('pn')) $('pn').focus(); };
      $('pf').onsubmit = e => { e.preventDefault(); let c = $('pe').value.trim(); if (!c) return; if (!py && !/[;}]$/.test(c)) c += ';'; const r = S.rufe(c); PR.ein = r.fehler ? $('pe').value : ''; probe(); $('pe').focus(); }; if (fokus !== undefined) $('probe').querySelectorAll('[data-c]')[fokus].focus({ preventScroll: true });
    }

    // ---------- Programmieren ----------
    const kopfText = s => { const m = /^(\S+) (\w+)\((.*)\)$/.exec(s); return C.methText({ n: m[2], typ: m[1], ps: m[3] ? m[3].split(', ').map(p => { const [typ, n] = p.split(' '); return { n, typ }; }) : [] }); };
    function zeigeKarte(d) { const l = dabei[d] || []; $('kkbox').hidden = !l.length; $('kk').innerHTML = `<div class="kk gr-kk"><h4>${d}</h4><ul>${l.map(([m, t]) => `<li><code>${esc(kopfText(m))}</code><small>${t}</small></li>`).join('')}</ul></div><p class="muted">${konst[d] || ''}</p>`; }
    function zeigeEtappen() { $('etappen').innerHTML = E.map((e, i) => `<button type="button" data-e="${i}" aria-pressed="${i === et}" class="${ergebnis[i].ok ? 'fertig' : ''}"><b>${nr(i)}${ergebnis[i].ok ? ' ✓' : ''}</b> ${e.titel}${ergebnis[i].ok ? '<span class="visually-hidden"> geschafft</span>' : ''}</button>`).join(''); $('etappen').querySelectorAll('button').forEach(b => { b.onclick = () => { holeText(); oeffne(+b.dataset.e); $('titel').focus(); }; }); }
    function zeigeDatei(d) { datei = d; ed.setze(dateien[d]); const l = R.BRAUCHT[E[et].datei]; $('dateien').hidden = l.length < 2; $('dateien').innerHTML = l.map(x => `<button type="button" data-d="${x}" aria-pressed="${x === d}">${x}</button>`).join(''); $('dateien').querySelectorAll('button').forEach(b => { b.onclick = () => { holeText(); zeigeDatei(b.dataset.d); $('dateien').querySelector('[aria-pressed=true]').focus(); }; }); }
    function oeffne(i) { et = i; tippNr = 0; PR.ein = ''; const e = E[i]; pruefeAlle(); zeigeEtappen(); $('titel').textContent = `${nr(i)}: ${e.titel}`; $('auftrag').innerHTML = `<p class="muted">Das lernst du: ${e.lernt}</p>${Object.entries(ersatz).reduce((t, [a, b]) => t.replace(a, () => b), e.text)}`; zeigeKarte(e.datei); $('meld').innerHTML = ''; zeigeDatei(e.datei); probeNeu(); }
    const springe = i => { kopf('bauen'); holeText(); oeffne(i); $('titel').focus(); };
    function bericht() {
      const r = ergebnis[et], f = r.fehler, v = fehlt(et); if (v !== undefined) { $('meld').innerHTML = `<div class="meldung nok">Dafür muss zuerst ${nr(v)} „${E[v].titel}“ fertig sein.<div class="aktionen"><button class="btn kl" type="button" id="hinV">Zu ${nr(v)}</button></div></div>`; $('hinV').onclick = () => springe(v); return; }
      if (f && f.datei !== datei && D0.includes(f.datei)) zeigeDatei(f.datei); ed.marke(f ? f.zeile : 0); let erst = true; const z = ziel[et];
      const punkte = r.punkte.map(p => { const zeig = !p.ok && erst; if (zeig) erst = false; return `<li class="${p.ok ? 'ok' : 'nok'}"><span aria-hidden="true">${p.ok ? '✓' : '○'}</span> ${esc(p.t)}<span class="visually-hidden">${p.ok ? ' erfüllt' : ' noch offen'}</span>${zeig && p.text ? `<div class="meldung nok">${esc(p.text)}${p.code ? `<details><summary>Test ansehen</summary>${C.html(p.code)}</details>` : ''}</div>` : ''}</li>`; }).join('');
      $('meld').innerHTML = f ? `<p class="meldung nok">${fehlerText(f)}</p>` : `${r.ok ? `<div class="meldung ok"><b>Geschafft!</b> Alle Tests sind bestanden.${z ? ' ' + z[2] : ''}<div class="aktionen">${E[et + 1] ? '<button class="btn kl" type="button" id="naechste">Weiter</button>' : ''}${z ? `<button class="btn ghost kl" type="button" id="hinP">${z[1]}</button>` : ''}</div></div>` : ''}<ul class="ma-liste">${punkte}</ul>`;
      if ($('naechste')) $('naechste').onclick = () => springe(et + 1); if ($('hinP')) $('hinP').onclick = () => kopf(z[0]);
    }
    $('testen').onclick = () => { holeText(); pruefeAlle(); zeigeEtappen(); bericht(); probeNeu(); };
    $('tipp').onclick = () => { const t = E[et].tipps; $('meld').innerHTML = `<p class="meldung"><b>Tipp ${tippNr % t.length + 1} von ${t.length}:</b> ${t[tippNr % t.length]}</p>`; tippNr++; };
    $('loesen').onclick = () => { holeText(); if (R.pruefe(et, dateien).ok) { $('meld').innerHTML = '<p class="meldung">Diese Etappe ist schon gelöst. Dein Quelltext bleibt, wie er ist.</p>'; return; } alt = { d: { ...dateien }, datei }; dateien = R.loese(et, dateien); geaendert = true; pruefeAlle(); zeigeEtappen(); zeigeDatei(E[et].datei); bericht(); probeNeu(); $('meld').insertAdjacentHTML('afterbegin', '<p class="meldung">Die Musterlösung steht jetzt im Quelltext. Mit „Rückgängig“ bekommst du deinen eigenen Text zurück.</p>'); $('zurueck').hidden = false; };
    $('zurueck').onclick = () => { if (!alt) return; dateien = alt.d; const d = alt.datei; alt = null; $('zurueck').hidden = true; pruefeAlle(); zeigeEtappen(); zeigeDatei(d); $('meld').innerHTML = '<p class="meldung">Dein eigener Quelltext ist wieder da.</p>'; probeNeu(); $('testen').focus(); };

    // ---------- Programm der Gruppe benutzen → {rufe(Java-Text) → Ausgabe oder null, fehler} ----------
    function programm(d, max = 12000000) { const bau = R.baue(dateien, d); if (bau.fehler) return { fehler: bau.fehler, rufe: () => null }; const S = sitzung(bau, '', max), o = { fehler: S.fehler, rufe(code) { if (o.fehler) return null; const x = S.rufe(q(code), true); if (x.fehler) { o.fehler = x.fehler; return null; } return x.ausgabe.replace(/\n$/, ''); } }; return o; }
    const wegweiser = (el, i) => { const v = fehlt(i) === undefined ? i : fehlt(i); el.innerHTML = `<p class="meldung">Das kann dein Programm noch nicht. Als Nächstes fehlt <b>${nr(v)}: ${E[v].titel}</b>.</p><button class="btn" type="button" data-hin>Zu ${nr(v)}</button>`; el.querySelector('[data-hin]').onclick = () => springe(v); };

    // ---------- Projektdatei ----------
    const hinweis = (t, ok) => { $('hinweis').className = ok === undefined ? 'muted' : 'meldung ' + (ok ? 'ok' : 'nok'); $('hinweis').textContent = t; }, alsDatei = () => JSON.stringify({ app, version: 1, sprache: PG.akt, dateien, ...(daten ? { daten: daten.schreibe() } : {}) }, null, 1);
    const lade = (name, blob) => { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); };
    $('sichern').onclick = () => { holeText(); lade(app + '.json', new Blob([alsDatei()], { type: 'application/json' })); geaendert = false; hinweis(`Die Datei ${app}.json wird heruntergeladen. Mit „Projekt laden“ machst du später weiter.`, true); };
    function ladeText(t) {
      const nein = () => hinweis(`Diese Datei ist keine Projektdatei zu „${titel}“.`, false); let d; try { d = JSON.parse(t); } catch { return nein(); } if (!d || d.app !== app || !d.dateien || !D0.every(x => typeof d.dateien[x] === 'string' && d.dateien[x].length < 40000)) return nein();
      const um = PG.projekt(Object.fromEntries(D0.map(x => [x, d.dateien[x].replace(/\r\n?/g, '\n')])), d.sprache); if (um.fehler) return hinweis(um.fehler, false); const f = daten ? daten.lies(d.daten) : ''; if (f) return hinweis(f, false); dateien = { ...um.dateien }; alt = null; $('zurueck').hidden = true;
      ed.setze(dateien[datei]); pruefeAlle(); const o = E.findIndex((_, i) => !ergebnis[i].ok); kopf('bauen'); oeffne(o < 0 ? E.length - 1 : o); geaendert = false; hinweis(`${um.hinweis ? um.hinweis + ' ' : ''}Projekt geladen. Geschafft: ${ergebnis.filter(x => x.ok).length} von ${E.length} Etappen.`, true);
    }
    $('laden').onclick = () => { holeText(); if (geaendert && !confirm('Dein jetziges Projekt wird ersetzt. Ungespeicherte Änderungen gehen verloren. Trotzdem laden?')) return; $('lade').click(); };
    $('lade').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size > 1000000) return hinweis('Diese Datei ist zu groß für eine Projektdatei.', false); ladeText(await f.text()); };
    PG.vorWechsel = () => { holeText(); return geaendert ? PG.wechselFrage : ''; };
    window.addEventListener('beforeunload', e => { holeText(); if (geaendert && !PG.wechselt) { e.preventDefault(); e.returnValue = ''; } });
    const adresse = location.href.split(/[?#]/)[0].replace(/index\.html$/, '') + (py ? '?sprache=python' : ''); LernLab.teilenUrl = () => adresse;

    ed = C.editor($('code'), { umfeld: () => { const l = R.BRAUCHT[E[et].datei], n = l.indexOf(datei); return { davor: l.slice(0, n).map(x => dateien[x] + '\n').join(''), danach: l.slice(n + 1).map(x => '\n' + dateien[x]).join('') }; } }); ed.setze(dateien[datei]);
    const P = { programm, wegweiser, springe, hinweis, lade, fehlerText, esc, fertig: i => ergebnis[i].ok, merke: () => { geaendert = true; }, ladeText, alsDatei, setzeDateien: d => { dateien = { ...dateien, ...d }; ed.setze(dateien[datei]); pruefeAlle(); zeigeEtappen(); }, stand: () => ({ dateien, ergebnis, et, datei }),
      wahl: (id, l, liste, v) => `<div class="field"><label for="${id}">${l}</label><select id="${id}">${liste.map(([k, t]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`,
      los() { oeffne(0); reiter('reiter', t => { if (t === 'bauen') return; holeText(); pruefeAlle(); zeigeEtappen(); const x = tabs[t], el = $('in-' + t); if (x.braucht !== undefined && !ergebnis[x.braucht].ok) return wegweiser(el, x.braucht); x.zeige(el); }); } };
    LernLab.pe = P; return P;
  };
})();
