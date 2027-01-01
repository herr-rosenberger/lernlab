// Projekt Fahrplanauskunft: Klassen Client und Auskunft programmieren (etappen.js prüft), im Probelauf ausprobieren, als Browser und auf der Karte benutzen und mit einem echten Server verbinden (programme.js).
// Zwei Umfänge: alles oder nur eine Webseite anfordern (Adresse ?weg=seite). Der Server ist simuliert, von dieser Seite aus wird nichts gesendet. Es wird nichts im Browser gespeichert, nur auf Wunsch als Datei.
(() => {
  const { $, reiter } = LernLab.labor, PG = LernLab.prog, { J, w, py } = PG, C = LernLab.code, R = LernLab.fahrplan, PR0 = LernLab.fahrplanProgramme, X = LernLab.graph, esc = C.esc, E = R.ETAPPEN, kopf = t => $('reiter').querySelector(`[data-tab=${t}]`).click(), dr = s => `System.out.println(${s});`, q = s => PG.q(s, { umfeld: R.UMFELD });
  let nurS = new URLSearchParams(location.search).get('weg') === 'seite', dateien = { ...R.VORLAGE }, et = 0, datei = 'Client', ergebnis = [], tippNr = 0, alt = null, geaendert = false, ed = null;
  const liste = () => R.OFFEN[nurS ? 'seite' : 'alles'], nr = i => E[i].zusatz ? 'Zusatz' : `Etappe ${liste().indexOf(i) + 1}`;
  const holeText = () => { if (dateien[datei] !== ed.wert()) { dateien[datei] = ed.wert(); geaendert = true; } }, pruefeAlle = () => { ergebnis = E.map((_, i) => R.pruefe(i, dateien)); }, fehlerText = f => `<b>${f.datei}, Zeile ${f.zeile}:</b> ${esc(f.text)}`, fehlt = i => E[i].braucht.find(k => !ergebnis[k].ok);

  // Der geteilte Link enthält Umfang und Sprache
  const adresse = s => { const p = [s && 'weg=seite', py && 'sprache=python'].filter(Boolean).join('&'); return location.href.split(/[?#]/)[0].replace(/index\.html$/, '') + (p ? '?' + p : ''); }; LernLab.teilenUrl = () => adresse(nurS); $('wegLink').href = adresse(true);
  const reiterSicht = () => { $('reiter').querySelector('[data-tab=karte]').hidden = nurS; };

  // Sitzung: Objekte bleiben zwischen den Aufrufen erhalten
  function sitzung(bau, aufbau) {
    const S = J.sitzung(J.uebersetze(bau.P.quelle), { max: 600000 }), log = [], o = { log };
    o.rufe = (code, still) => { let r; try { r = S.fuehre(code); } catch (e) { if (!(e instanceof J.JavaFehler)) throw e; const f = R.fehlerAus(e, e.zeile > 1 ? bau.teile : [['Aufruf', code]]); if (!still) log.push({ code, fehler: f }); return { fehler: f }; } if (!still) log.push({ code, aus: r.ausgabe.replace(/\s+$/, '') }); return r; };
    o.fehler = o.rufe(aufbau, true).fehler || null; return o;
  }
  const protokoll = (l, n = 6) => `<div class="konsole ma-log" role="log">${l.length ? l.slice(-n).map(e => `<span class="ma-ruf">${esc(e.code)}</span>${e.fehler ? `\n  ${fehlerText(e.fehler)}` : e.aus ? '\n' + e.aus.split('\n').map(z => '  ' + esc(z)).join('\n') : ''}`).join('\n') : 'Noch nichts passiert.'}</div>`;
  const AUFBAU = { Client: `Client client = new Client("${R.HOST}", 80);`, Auskunft: `Client client = new Client("${R.HOST}", 80);\nAuskunft auskunft = new Auskunft(client);` }, DA = { Client: ['client'], Auskunft: ['client', 'auskunft'] };

  // ---------- Probelauf ----------
  const PR = { S: null, code: '', grund: '', ein: '' };
  const VOR = [['client.druckeAntwort("/index.html");', 'client.druckeAntwort("/orte.html");', 'client.druckeAntwort("/geheim.html");'], [dr('client.ladeInhalt("/index.html")'), dr('client.ladeInhalt("/geheim.html")')], [dr('auskunft.gibDauer("Ahornfurt", "Windau")'), dr('auskunft.gibDauer("Ahornfurt", "Perleninsel")'), 'client.druckeAntwort("/fahrplan?von=Ahornfurt&nach=Windau");'], ['auskunft.druckeWeg("Kaltquell", "Sandhafen");', 'auskunft.druckeWeg("Perleninsel", "Korallenriff");', 'auskunft.druckeWeg("Windau", "Perleninsel");'], ['client.druckeLinks("/index.html");', 'client.druckeLinks("/hilfe.html");']].map(l => l.map(q));
  function probeNeu() {
    PR.S = null; const f = fehlt(et); if (f !== undefined) { PR.grund = `Für den Probelauf muss zuerst ${nr(f)} „${E[f].titel}“ fertig sein.`; return probe(); } const bau = R.baue(dateien, E[et].datei);
    if (bau.fehler) { PR.grund = `Sobald deine Klasse <code>${bau.fehler.datei}</code> keine Fehler mehr enthält, kannst du sie hier ausprobieren.`; return probe(); }
    PR.code = q(AUFBAU[E[et].datei]); PR.S = sitzung(bau, PR.code); if (PR.S.fehler) { PR.grund = fehlerText(PR.S.fehler); PR.S = null; } probe();
  }
  function probe(fokus) {
    if (!PR.S) { $('probe').innerHTML = `<p class="meldung">${PR.grund}</p>`; return; } const S = PR.S, o = DA[E[et].datei].map(n => `<code>${n}</code>`);
    $('probe').innerHTML = `<p class="muted">Bereit ${o.length > 1 ? `stehen ${o.slice(0, -1).join(', ')} und ${o[o.length - 1]}` : `steht ${o[0]}`}.</p><div class="ma-kn">${VOR[et].map(c => `<button class="btn ghost kl" type="button" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <form class="aktionen" id="pf"><label class="visually-hidden" for="pe">Eigener Aufruf</label><input class="al-ein" id="pe" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="eigener Aufruf" value="${esc(PR.ein)}"><button class="btn kl" type="submit">Ausführen</button><button class="btn ghost kl" type="button" id="pn">Von vorn</button></form>${protokoll(S.log)}<details><summary>So wurden die Objekte erzeugt</summary>${C.html(PR.code)}</details>`; const l = $('probe').querySelector('.ma-log'); l.scrollTop = l.scrollHeight;
    $('probe').querySelectorAll('[data-c]').forEach((b, i) => { b.onclick = () => { S.rufe(b.dataset.c); probe(i); }; }); $('pn').onclick = () => { PR.ein = ''; probeNeu(); if ($('pn')) $('pn').focus(); };
    $('pf').onsubmit = e => { e.preventDefault(); let c = $('pe').value.trim(); if (!c) return; if (!py && !/[;}]$/.test(c)) c += ';'; const r = S.rufe(c); PR.ein = r.fehler ? $('pe').value : ''; probe(); $('pe').focus(); }; if (fokus !== undefined) $('probe').querySelectorAll('[data-c]')[fokus].focus({ preventScroll: true });
  }

  // ---------- Klassenkarten ----------
  const KA = R.KLASSE, zeile = (c, t) => `<li><code>${esc(c)}</code><small>${esc(t)}</small></li>`;
  $('kk').innerHTML = `<div class="kk gr-kk"><h4>Verbindung</h4><ul>${zeile(PG.kurz(KA.kon[0], { umfeld: R.UMFELD }), KA.kon[1])}${KA.meth.map(m => zeile(C.methText(m), m.t)).join('')}</ul></div><details><summary>Quelltext der simulierten Verbindung (zum Nachschauen, für deine Aufgabe nicht nötig)</summary><p>Hier steckt auch der Server mit seinen Seiten. Das Programm zum Herunterladen benutzt stattdessen eine Klasse, die eine echte Netzverbindung aufbaut.</p>${C.html(R.VERBINDUNG)}</details>`;
  $('cl').innerHTML = `<div class="kk gr-kk"><h4>Client</h4><ul>${[[{ n: 'stelleAnfrage', typ: 'Verbindung', ps: [{ n: 'pfad', typ: 'String' }] }, 'schickt eine Anfrage und gibt die Verbindung zurück'], [{ n: 'pruefeKopf', typ: 'boolean', ps: [{ n: 'v', typ: 'Verbindung' }] }, 'liest den Kopf der Antwort und gibt zurück, ob die Anfrage erfolgreich war'], [{ n: 'ladeInhalt', typ: 'String', ps: [{ n: 'pfad', typ: 'String' }] }, 'gibt den Inhalt einer Seite zurück']].map(([m, t]) => zeile(C.methText(m), t)).join('')}</ul></div>`;

  // ---------- Programmieren ----------
  function zeigeEtappen() { $('etappen').innerHTML = liste().map(i => `<button type="button" data-e="${i}" aria-pressed="${i === et}" class="${ergebnis[i].ok ? 'fertig' : ''}"><b>${nr(i)}${ergebnis[i].ok ? ' ✓' : ''}</b> ${E[i].titel}${ergebnis[i].ok ? '<span class="visually-hidden"> geschafft</span>' : ''}</button>`).join(''); $('etappen').querySelectorAll('button').forEach(b => { b.onclick = () => { holeText(); oeffne(+b.dataset.e); $('titel').focus(); }; }); }
  function zeigeDatei(d) { datei = d; ed.setze(dateien[d]); const l = R.BRAUCHT[E[et].datei]; $('dateien').hidden = l.length < 2; $('dateien').innerHTML = l.map(x => `<button type="button" data-d="${x}" aria-pressed="${x === d}">${x}</button>`).join(''); $('dateien').querySelectorAll('button').forEach(b => { b.onclick = () => { holeText(); zeigeDatei(b.dataset.d); $('dateien').querySelector('[aria-pressed=true]').focus(); }; }); }
  function oeffne(i) { et = i; tippNr = 0; PR.ein = ''; const e = E[i]; pruefeAlle(); zeigeEtappen(); $('titel').textContent = `${nr(i)}: ${e.titel}`; $('auftrag').innerHTML = `<p class="muted">Das lernst du: ${e.lernt}</p>${e.text}`; $('kkbox').open = i < 2; $('clbox').hidden = e.datei !== 'Auskunft'; $('clbox').open = i === 2; $('meld').innerHTML = ''; zeigeDatei(e.datei); probeNeu(); }
  function zeigeUmfang() { $('umfang').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.w === 'seite') === nurS))); $('umfangText').textContent = nurS ? 'Du programmierst die Klasse Client. Sie fordert Webseiten an und wertet die Antwort aus.' : 'Du programmierst die Klassen Client und Auskunft. Am Ende fragt dein Programm einen Server nach der schnellsten Verbindung.'; }
  // f: Etappe, die geöffnet werden soll. Der eigene Quelltext bleibt beim Wechsel erhalten
  function setzeUmfang(s, f) { if (ed) holeText(); nurS = s; datei = 'Client'; alt = null; $('zurueck').hidden = true; const u = new URL(location.href); if (s) u.searchParams.set('weg', 'seite'); else u.searchParams.delete('weg'); try { history.replaceState(history.state, '', u); } catch { /* bei file:// nicht erlaubt */ } zeigeUmfang(); if (f === undefined) { pruefeAlle(); f = liste().find(i => !ergebnis[i].ok); } oeffne(f === undefined ? 1 : f); reiterSicht(); }
  $('umfang').querySelectorAll('button').forEach(b => { b.onclick = () => { if ((b.dataset.w === 'seite') !== nurS) setzeUmfang(b.dataset.w === 'seite'); }; });
  function bericht() {
    const r = ergebnis[et], f = r.fehler, v = fehlt(et); if (v !== undefined) { $('meld').innerHTML = `<div class="meldung nok">Dafür muss zuerst ${nr(v)} „${E[v].titel}“ fertig sein.<div class="aktionen"><button class="btn kl" type="button" id="hinV">Zu ${nr(v)}</button></div></div>`; $('hinV').onclick = () => { holeText(); oeffne(v); $('titel').focus(); }; return; }
    if (f && f.datei !== datei && R.DATEIEN.includes(f.datei)) zeigeDatei(f.datei); ed.marke(f ? f.zeile : 0); let erst = true; const l = liste(), n = l[l.indexOf(et) + 1], ziel = et === 1 ? ['browser', 'Zu deinem Browser'] : et === 3 ? ['karte', 'Zur Fahrplanauskunft'] : null;
    const punkte = r.punkte.map(p => { const zeig = !p.ok && erst; if (zeig) erst = false; return `<li class="${p.ok ? 'ok' : 'nok'}"><span aria-hidden="true">${p.ok ? '✓' : '○'}</span> ${esc(p.t)}<span class="visually-hidden">${p.ok ? ' erfüllt' : ' noch offen'}</span>${zeig && p.text ? `<div class="meldung nok">${esc(p.text)}${p.code ? `<details><summary>Test ansehen</summary>${C.html(p.code)}</details>` : ''}</div>` : ''}</li>`; }).join('');
    $('meld').innerHTML = f ? `<p class="meldung nok">${fehlerText(f)}</p>` : `${r.ok ? `<div class="meldung ok"><b>Geschafft!</b> Alle Tests sind bestanden.${et === 1 ? ' Dein Client kann jetzt Webseiten in einem eigenen Browser anzeigen.' : et === 3 ? ' Deine Fahrplanauskunft ist bereit für die Karte.' : ''}<div class="aktionen">${n !== undefined ? '<button class="btn kl" type="button" id="naechste">Weiter</button>' : ''}${ziel ? `<button class="btn ghost kl" type="button" id="hinP">${ziel[1]}</button>` : ''}</div></div>` : ''}<ul class="ma-liste">${punkte}</ul>`;
    if ($('naechste')) $('naechste').onclick = () => { holeText(); oeffne(n); $('titel').focus(); }; if ($('hinP')) $('hinP').onclick = () => kopf(ziel[0]);
  }
  $('testen').onclick = () => { holeText(); pruefeAlle(); zeigeEtappen(); bericht(); probeNeu(); };
  $('tipp').onclick = () => { const t = E[et].tipps; $('meld').innerHTML = `<p class="meldung"><b>Tipp ${tippNr % t.length + 1} von ${t.length}:</b> ${t[tippNr % t.length]}</p>`; tippNr++; };
  $('loesen').onclick = () => { holeText(); if (R.pruefe(et, dateien).ok) { $('meld').innerHTML = '<p class="meldung">Diese Etappe ist schon gelöst. Dein Quelltext bleibt, wie er ist.</p>'; return; } alt = { d: { ...dateien }, datei }; dateien = R.loese(et, dateien); geaendert = true; pruefeAlle(); zeigeEtappen(); zeigeDatei(E[et].datei); bericht(); probeNeu(); $('meld').insertAdjacentHTML('afterbegin', '<p class="meldung">Die Musterlösung steht jetzt im Quelltext. Mit „Rückgängig“ bekommst du deinen eigenen Text zurück.</p>'); $('zurueck').hidden = false; };
  $('zurueck').onclick = () => { if (!alt) return; dateien = alt.d; const d = alt.datei; alt = null; $('zurueck').hidden = true; pruefeAlle(); zeigeEtappen(); zeigeDatei(d); $('meld').innerHTML = '<p class="meldung">Dein eigener Quelltext ist wieder da.</p>'; probeNeu(); $('testen').focus(); };

  // Ein Programm der Schüler benutzen: Aufrufe nacheinander, → {aus: [Ausgaben], fehler, log}
  function mitProgramm(d, rufe) { const bau = R.baue(dateien, d); if (bau.fehler) return { fehler: bau.fehler, aus: [], log: [] }; const S = sitzung(bau, q(AUFBAU[d])), aus = []; let fehler = S.fehler; for (const r of rufe) { if (fehler) break; const x = S.rufe(q(r)); if (x.fehler) fehler = x.fehler; else aus.push(x.ausgabe.replace(/\n$/, '')); } return { aus, fehler, log: S.log }; }
  const wegweiser = (el, i) => { const v = fehlt(i) === undefined ? i : fehlt(i); el.innerHTML = `<p class="meldung">Das kann dein Programm noch nicht. Als Nächstes fehlt <b>${nr(v)}: ${E[v].titel}</b>.</p><button class="btn" type="button" data-hin>Zu ${nr(v)}</button>`; el.querySelector('[data-hin]').onclick = () => { kopf('bauen'); oeffne(v); $('titel').focus(); }; };

  // ---------- Mein Browser ----------
  const BR = { pfad: '/index.html', html: '', roh: '', fehler: '' }, ERLAUBT = { h1: 'h3', h2: 'h4', p: 'p', ul: 'ul', ol: 'ol', li: 'li', strong: 'strong', b: 'b', em: 'em' };
  // Inhalt anzeigen: nur bekannte Elemente, ohne Programme und fremde Dateien
  function bau(n) { return [...n.childNodes].map(k => k.nodeType === 3 ? esc(k.textContent) : k.nodeType !== 1 || /^(script|style)$/.test(k.localName) ? '' : k.localName === 'a' ? `<button type="button" class="fa-link" data-p="${esc(k.getAttribute('href') || '/')}">${bau(k)}</button>` : ERLAUBT[k.localName] ? `<${ERLAUBT[k.localName]}>${bau(k)}</${ERLAUBT[k.localName]}>` : bau(k)).join(''); }
  function lade(p) { p = p.trim().replace(/["\\\s]/g, ''); if (!p.startsWith('/')) p = '/' + p; BR.pfad = p; const r = mitProgramm('Client', [dr(`client.ladeInhalt("${p}")`), `client.druckeAntwort("${p}");`]); BR.fehler = r.fehler ? fehlerText(r.fehler) : ''; BR.html = r.fehler ? '' : bau(new DOMParser().parseFromString(r.aus[0], 'text/html').body); BR.roh = r.aus[1] || ''; }
  function browser(f) {
    const el = $('browser'); if (!ergebnis[1].ok) return wegweiser(el, 1); if (!BR.roh && !BR.fehler) lade(BR.pfad);
    el.innerHTML = `<div class="al-zwei gleich"><div><div class="nz-browser"><form class="nz-adr" id="bf"><label class="visually-hidden" for="bp">Pfad auf dem Server</label><input id="bp" type="text" maxlength="80" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(BR.pfad)}"><button class="btn kl" type="submit">Öffnen</button></form><div class="nz-seite" id="bs" aria-live="polite">${BR.fehler ? `<p>${BR.fehler}</p>` : BR.html || '<h3>Keine Seite</h3><p>Dein Programm hat keinen Inhalt geliefert.</p>'}</div></div><p class="muted">Server: ${R.HOST}. Diese Seite hat dein Programm geladen.</p></div><div><p class="kr-et">Vollständige Antwort des Servers</p><pre class="wb-roh">${esc(BR.roh) || '–'}</pre></div></div>`;
    $('bf').onsubmit = e => { e.preventDefault(); lade($('bp').value); browser('bp'); }; $('bs').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { lade(b.dataset.p); browser('bp'); } }; if (f) $(f).focus();
  }

  // ---------- Fahrplanauskunft auf der Karte ----------
  const KT = { von: 'Kaltquell', nach: 'Nebelkoog', r: null };
  function karte(f) {
    const el = $('karte'); if (!ergebnis[3].ok) return wegweiser(el, 3); const num = n => R.ORTE.indexOf(n), orte = KT.r ? KT.r.orte : [], kn = { [num(KT.von)]: 'dran', [num(KT.nach)]: 'dran' }, ka = []; orte.forEach((o, i) => { if (!(num(o) in kn)) kn[num(o)] = 'da'; if (i) { const a = num(orte[i - 1]), b = num(o); ka.push([Math.min(a, b), Math.max(a, b)]); } });
    const sel = (id, l, v) => `<div class="field"><label for="${id}">${l}</label><select id="${id}">${[...R.ORTE].sort((a, b) => a.localeCompare(b, 'de')).map(o => `<option${o === v ? ' selected' : ''}>${o}</option>`).join('')}</select></div>`;
    el.innerHTML = `<div class="al-zwei"><div><div class="ma-form">${sel('kv', 'Start', KT.von)}${sel('kn', 'Ziel', KT.nach)}</div><div class="aktionen"><button class="btn" type="button" id="kf">Mit meinem Programm abfragen</button></div><div aria-live="polite">${KT.r ? KT.r.fehler ? `<p class="meldung nok">${fehlerText(KT.r.fehler)}</p>` : orte.length ? `<div class="meldung ok"><b>${esc(KT.r.kopf)}</b><br>${orte.map(esc).join(' → ')}</div>` : `<p class="meldung">${esc(KT.r.kopf)}</p>` : ''}</div>${KT.r ? `<h3>Das hat dein Programm gemacht</h3>${protokoll(KT.r.log)}<p class="muted">Dein Programm kennt die Karte nicht. Gesucht hat der Server, dein Programm hat nur gefragt und die Antwort gelesen.</p>` : ''}</div><div class="fa-karte">${X.svg(R.KARTE, { knoten: kn, kanten: ka })}</div></div>`;
    for (const [id, k] of [['kv', 'von'], ['kn', 'nach']]) $(id).onchange = e => { KT[k] = e.target.value; KT.r = null; karte(id); };
    $('kf').onclick = () => { const r = mitProgramm('Auskunft', [`auskunft.druckeWeg("${KT.von}", "${KT.nach}");`]), l = (r.aus[0] || '').split('\n'); KT.r = { fehler: r.fehler, log: r.log, kopf: l[0] || 'Dein Programm hat nichts ausgegeben.', orte: l.slice(1).map(z => z.replace(/^- /, '')).filter(o => R.ORTE.includes(o)) }; karte('kf'); }; if (f) $(f).focus({ preventScroll: true });
  }

  // ---------- Echtes Netz ----------
  function echt() {
    const el = $('echt'); if (!ergebnis[0].ok) return wegweiser(el, 0); const s = PG.akt, N = PR0.NAMEN[s], voll = !nurS && ergebnis[3].ok, start = py ? 'python3' : 'java';
    el.innerHTML = `<p>Ein Programm im Browser darf keine eigenen Netzverbindungen aufbauen. Auf deinem Rechner geht es: Lade zwei Dateien herunter und lass deinen Client mit einem echten Server sprechen. Deine ${voll ? 'Klassen sind' : 'Klasse Client ist'} schon enthalten.</p>
      <ol class="fa-schritte"><li><b>Server starten.</b> Speichere den Fahrplanserver, öffne im selben Ordner ein Terminal und gib ein:<pre class="wb-roh">${start} ${N.server}</pre><button class="btn kl" type="button" data-l="server">${N.server} herunterladen</button></li>
      <li><b>Client starten.</b> Öffne ein zweites Terminal. Dort siehst du die Antwort, im ersten Terminal erscheinen deine Anfragen.<pre class="wb-roh">${start} ${N.client}</pre><button class="btn kl" type="button" data-l="client">${N.client} herunterladen</button></li>
      <li><b>Ein richtiger Browser als Client.</b> Rufe bei laufendem Server <code>http://localhost:8080/</code> in deinem Browser auf. Im Terminal des Servers siehst du, dass er ähnlich fragt wie dein Programm.</li>
      <li><b>Der Server der Nachbarn.</b> Stellt im Serverprogramm <code>${py ? 'NUR_DIESER_RECHNER = False' : 'nurDieserRechner = false'}</code> ein. Trage im Client statt <code>localhost</code> die IP-Adresse des anderen Rechners ein. Sprecht das vorher mit eurer Lehrkraft ab, denn danach kann jeder im selben Netz diesen Server erreichen.</li>
      <li><b>Ein Server im Internet.</b> Trage als Host <code>example.com</code> und als Port 80 ein und fordere den Pfad <code>/</code> an. Diese Seite ist für solche Versuche gedacht. Die meisten anderen Webserver verlangen heute HTTPS an Port 443, das kann dein Client noch nicht.</li></ol>
      ${py ? '' : `<p>Du arbeitest mit BlueJ oder einer anderen Entwicklungsumgebung? Dann genügt dir die Klasse <code>Verbindung</code>, die übrigen Klassen kopierst du aus dem Projekt. <button class="btn ghost kl" type="button" data-l="verbindung">${N.verbindung} herunterladen</button></p>`}`;
    el.querySelectorAll('[data-l]').forEach(b => { b.onclick = () => { const k = b.dataset.l, t = k === 'server' ? PR0.server(s) : k === 'client' ? PR0.client(s, dateien, voll) : PR0.verbindung(s), a = document.createElement('a'), u = URL.createObjectURL(new Blob([t], { type: 'text/plain' })); a.href = u; a.download = N[k]; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); }; });
  }

  // ---------- Projektdatei ----------
  const hinweis = (t, ok) => { $('hinweis').className = ok === undefined ? 'muted' : 'meldung ' + (ok ? 'ok' : 'nok'); $('hinweis').textContent = t; }, alsDatei = () => JSON.stringify({ app: 'fahrplanauskunft', version: 1, sprache: PG.akt, weg: nurS ? 'seite' : 'alles', dateien }, null, 1);
  $('sichern').onclick = () => { holeText(); const u = URL.createObjectURL(new Blob([alsDatei()], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = 'fahrplanauskunft.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); geaendert = false; hinweis('Die Datei fahrplanauskunft.json wird heruntergeladen. Mit „Projekt laden“ machst du später weiter.', true); };
  function ladeText(t) {
    const nein = () => hinweis('Diese Datei ist keine Projektdatei der Fahrplanauskunft.', false); let d; try { d = JSON.parse(t); } catch { return nein(); } if (!d || d.app !== 'fahrplanauskunft' || !d.dateien || !R.DATEIEN.every(x => typeof d.dateien[x] === 'string' && d.dateien[x].length < 40000)) return nein();
    const um = PG.projekt(Object.fromEntries(R.DATEIEN.map(x => [x, d.dateien[x].replace(/\r\n?/g, '\n')])), d.sprache); if (um.fehler) return hinweis(um.fehler, false); dateien = { ...um.dateien };
    ed.setze(dateien[datei]); setzeUmfang(d.weg === 'seite'); geaendert = false; kopf('bauen'); const z = liste().filter(i => !E[i].zusatz); hinweis(`${um.hinweis ? um.hinweis + ' ' : ''}Projekt geladen. Geschafft: ${z.filter(i => ergebnis[i].ok).length} von ${z.length} Etappen.`, true);
  }
  $('laden').onclick = () => { holeText(); if (geaendert && !confirm('Dein jetziges Projekt wird ersetzt. Ungespeicherte Änderungen gehen verloren. Trotzdem laden?')) return; $('lade').click(); };
  $('lade').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size > 300000) return hinweis('Diese Datei ist zu groß für eine Projektdatei.', false); ladeText(await f.text()); };
  PG.vorWechsel = () => { holeText(); return geaendert ? PG.wechselFrage : ''; };
  window.addEventListener('beforeunload', e => { holeText(); if (geaendert && !PG.wechselt) { e.preventDefault(); e.returnValue = ''; } });

  ed = C.editor($('code'), { umfeld: () => { const l = R.BRAUCHT[E[et].datei], n = l.indexOf(datei); return { davor: R.VERBINDUNG + '\n' + l.slice(0, n).map(x => dateien[x] + '\n').join(''), danach: l.slice(n + 1).map(x => '\n' + dateien[x]).join('') }; } }); ed.setze(dateien[datei]);
  LernLab.fa = { PR, BR, KT, ladeText, alsDatei, setzeUmfang, setzeDateien: d => { dateien = { ...dateien, ...d }; ed.setze(dateien[datei]); pruefeAlle(); zeigeEtappen(); }, stand: () => ({ dateien, ergebnis, et, datei, nurS }) }; zeigeUmfang(); reiterSicht(); oeffne(0);
  reiter('reiter', t => { if (t !== 'bauen') { holeText(); pruefeAlle(); zeigeEtappen(); } if (t === 'karte' && nurS) return kopf('bauen'); if (t === 'browser') { BR.roh = BR.fehler = ''; browser(); } if (t === 'karte') { KT.r = null; karte(); } if (t === 'echt') echt(); });
})();
