// Feld-Labor: 1 Index und Länge ausprobieren, 2 Feld durchlaufen, 3 Elemente anfügen, einfügen und entfernen
(() => {
  const { $, reiter, auftraege } = LernLab.labor, P = LernLab.prog, { J, w: wahl } = P, C = LernLab.code, esc = C.esc, D = LernLab.feldLabor, z = () => 1 + Math.floor(Math.random() * 30);
  // o: {neu: Set der geänderten Indizes, zeiger: {name: index}, frei: ab diesem Index unbelegt, klick}
  const feld = (w, o = {}) => `<div class="fl-w" tabindex="0" role="group" aria-label="Feld"><div class="fl">${w.map((v, i) => `<div class="fl-p${o.neu && o.neu.has(i) ? ' neu' : ''}${o.frei !== undefined && i >= o.frei ? ' frei' : ''}"><small>${i}</small><span>${esc(v)}</span><em>${Object.entries(o.zeiger || {}).filter(([, k]) => k === i).map(([n]) => `↑ ${n}`).join('<br>')}</em></div>`).join('')}</div></div>`;

  // ---------- 1 Index und Länge ----------
  const START = P.q('int[] zahlen = {12, 7, 19, 4, 15};'), VOR = ['System.out.println(zahlen[0]);', 'System.out.println(zahlen[4]);', 'System.out.println(zahlen.length);', 'zahlen[2] = 50;', 'zahlen[1] = zahlen[0] + zahlen[3];', 'zahlen[5] = 8;', 'zahlen[zahlen.length - 1] = 0;', 'zahlen = new int[3];'].map(c => P.q(c, { umfeld: 'int[] zahlen = {12, 7, 19, 4, 15};' })); let S, log, vor, ein = '';
  const werte = () => S.M.haupt.sc[0].zahlen.wert.attr.map(String);
  function neu1() { S = J.sitzung(J.uebersetze(START)); log = []; vor = werte(); zeig1(); }
  function rufe(c) { vor = werte(); try { const r = S.fuehre(c); log.push({ c, a: r.ausgabe.trim() }); ein = ''; } catch (e) { if (!(e instanceof J.JavaFehler)) throw e; log.push({ c, f: e.message }); } }
  function zeig1(fokus) {
    const w = werte(), n = new Set(w.map((x, i) => x !== vor[i] ? i : -1)); $('f1').innerHTML = `${feld(w, { neu: n })}<p class="muted"><code>${wahl('zahlen.length', 'len(zahlen)')} = ${w.length}</code>, erlaubte Indizes: 0 bis ${w.length - 1}</p><div class="ma-kn fl-kn">${VOR.map(c => `<button class="btn ghost kl" type="button" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <form class="aktionen" id="f1f"><label class="visually-hidden" for="f1e">Eigene Anweisung</label><input class="al-ein" id="f1e" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="eigene Anweisung" value="${esc(ein)}"><button class="btn kl" type="submit">Ausführen</button><button class="btn ghost kl" type="button" id="f1n">Von vorn</button></form><div class="konsole" role="log" aria-label="Verlauf">${log.length ? log.slice(-6).map(l => `<span class="ma-ruf">${esc(l.c)}</span>${l.f ? `\n  Fehler: ${esc(l.f)}` : l.a ? `\n  ${esc(l.a)}` : ''}`).join('\n') : esc(START)}</div>`;
    $('f1').querySelectorAll('[data-c]').forEach((b, i) => { b.onclick = () => { rufe(b.dataset.c); zeig1(i); }; }); $('f1n').onclick = () => { neu1(); $('f1n').focus(); }; $('f1f').onsubmit = e => { e.preventDefault(); let c = $('f1e').value.trim(); if (!c) return; ein = c; if (!P.py && !/[;}]$/.test(c)) c += ';'; rufe(c); zeig1(); $('f1e').focus(); }; if (fokus !== undefined) $('f1').querySelectorAll('[data-c]')[fokus].focus({ preventScroll: true });
  }

  // ---------- 2 und 3: Quelltext Schritt für Schritt ----------
  function stepper(id, L, start, anzahl) {
    const el = $(id), Z = { b: 0, s: 0, w: [...start] }; let B;
    const lade = () => { B = J.schritte(J.uebersetze(P.q(D.code(L[Z.b], Z.w)))).bilder; Z.s = 0; };
    function zeig(fokus) {
      const b = B[Z.s], letzt = Z.s === B.length - 1, vars = b.stapel[0].vars, a = b.objekte.find(o => o.feld), w = a ? a.attr.map(x => x.text) : Z.w.map(String), alt = Z.s && B[Z.s - 1].objekte.find(o => o.feld), num = n => { const v = vars.find(x => x.n === n && x.text !== '?'); return v ? +v.text : undefined; }, zeiger = Object.fromEntries(['i', 'j', 'stelle'].map(n => [n, num(n)]).filter(([, v]) => v !== undefined)), k = L[Z.b], erg = k.erg && vars.find(v => v.n === k.erg);
      el.innerHTML = `<div class="field"><label for="${id}b">Beispiel</label><select id="${id}b">${L.map((x, i) => `<option value="${i}"${i === Z.b ? ' selected' : ''}>${x.t}</option>`).join('')}</select></div><div class="al-zwei"><div>${C.html(P.q(D.code(k, Z.w)), { an: b.zeile })}</div><div>${a ? feld(w, { zeiger, frei: anzahl ? num('anzahl') ?? 5 : undefined, neu: new Set(alt ? w.map((x, i) => x !== alt.attr[i].text ? i : -1) : []) }) : `<p class="muted">Das Feld entsteht in Zeile 1.</p>`}<p class="fl-v">${vars.filter(v => !v.obj).map(v => `<code>${esc(v.n)} = ${esc(v.text)}</code>`).join(' ')}</p>
        <div class="aktionen"><button class="btn ghost kl" type="button" data-a="-1"${Z.s ? '' : ' disabled'}>Zurück</button><button class="btn kl" type="button" data-a="1"${letzt ? ' disabled' : ''}>Nächster Schritt</button><button class="btn ghost kl" type="button" data-a="ende"${letzt ? ' disabled' : ''}>Bis zum Ende</button><button class="btn ghost kl" type="button" data-a="null">Von vorn</button><button class="btn ghost kl" type="button" data-a="neu">Andere Werte</button></div><p class="muted">Schritt ${Z.s + 1} von ${B.length}</p><div aria-live="polite">${letzt ? `<p class="meldung ok"><b>Fertig${erg ? `: ${k.erg} = ${esc(erg.text)}` : ''}.</b> ${k.text}</p>` : ''}</div></div></div>`;
      $(id + 'b').onchange = e => { Z.b = +e.target.value; lade(); zeig(); $(id + 'b').focus(); }; el.querySelectorAll('[data-a]').forEach(x => { x.onclick = () => { const d = x.dataset.a; if (d === 'neu') { Z.w = start.map((_, i) => anzahl && i >= 5 ? 0 : z()); lade(); } else if (d === 'null') Z.s = 0; else if (d === 'ende') Z.s = B.length - 1; else Z.s = Math.max(0, Math.min(B.length - 1, Z.s + +d)); zeig(d); }; });
      if (fokus) { const x = el.querySelector(`[data-a="${fokus}"]:not(:disabled)`) || el.querySelector('[data-a="null"]'); x.focus({ preventScroll: true }); }
    }
    lade(); zeig(); return Z;
  }
  const Z2 = stepper('f2', D.DURCH, D.START, false), Z3 = stepper('f3', D.VERWALTEN, D.VOLL, true);

  auftraege($('auf'), P.auf([
    { t: 'Ein Feld hat die Länge 12. Welchen Index hat das letzte Element?', typ: 'zahl', richtig: 11, tol: .001, tipp: 'Das erste Element hat den Index 0.', erkl: 'Der letzte Index ist immer um 1 kleiner als die Länge.' },
    { t: 'Wie oft wird die Schleife <code>for (int i = 0; i &lt; a.length; i++)</code> bei einem Feld der Länge 7 durchlaufen?', typ: 'zahl', richtig: 7, tol: .001, tipp: 'i nimmt die Werte 0, 1, 2 … an.', erkl: 'i läuft von 0 bis 6, das sind 7 Durchläufe.' },
    { t: 'Was passiert bei <code>i &lt;= a.length</code> als Bedingung?', typ: 'wahl', optionen: ['Das Programm bricht mit einem Fehler ab.', 'Das letzte Element wird zweimal besucht.', 'Das Feld wird um ein Element länger.', 'Nichts, beide Bedingungen sind gleich.'], richtig: 0, warum: ['', 'i erreicht einen Wert, zu dem es kein Element gibt.', 'Die Länge eines Feldes ist fest.', 'Mit <= gibt es einen Durchlauf mehr.'], erkl: 'Im letzten Durchlauf ist i gleich der Länge. Diesen Index gibt es nicht.', py: { t: 'Was passiert, wenn man <code>for i in range(len(a) + 1):</code> schreibt und in der Schleife <code>a[i]</code> liest?', warum: ['', 'i erreicht einen Wert, zu dem es kein Element gibt.', 'Durch das Lesen wächst die Liste nicht.', 'Mit + 1 gibt es einen Durchlauf mehr.'] } },
    { t: 'Warum beginnt man beim Einfügen mit dem Verschieben von hinten?', typ: 'wahl', optionen: ['Sonst überschreibt man Werte, die man noch braucht.', 'Weil das schneller geht.', 'Weil das Feld sonst zu kurz ist.'], richtig: 0, warum: ['', 'Die Zahl der Schritte ist gleich.', 'Die Länge ändert sich nicht.'], erkl: 'Das Beispiel mit dem Denkfehler zeigt es: Vorn begonnen, wird derselbe Wert immer weiter kopiert.' }]));
  LernLab.fl = { stand: () => ({ log, Z2, Z3, werte: werte() }) }; neu1(); reiter('reiter', () => {});
})();
