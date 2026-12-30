// Datenfluss-Werkstatt: Diagramme zu Texten bauen und testen, dazu freies Bauen mit eigenen Eingaben
(() => {
  const { $, reiter } = LernLab.labor, T = LernLab.tabelle, X = LernLab.datenfluss, A = LernLab.werkstatt.AUFGABEN, esc = X.esc, mische = n => [...Array(n).keys()].map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const Z = A.map(() => ({ D: null, tipp: 0, ok: false, plus: mische(3) })); let nr = 0, ed = null; const sag = (t, k = '') => { $('meld').innerHTML = t ? `<div class="meldung ${k}">${t}</div>` : ''; };
  const liste = () => { $('faelle').innerHTML = A.map((a, i) => `<button type="button" data-f="${i}" aria-pressed="${i === nr}" class="${Z[i].ok ? 'fertig' : ''}"><b>Aufgabe ${i + 1}${Z[i].ok ? ' ✓' : ''}</b> ${a.titel} <span class="muted" aria-label="Schwierigkeit ${a.stufe} von 3">${'★'.repeat(a.stufe)}</span></button>`).join(''); $('faelle').querySelectorAll('button').forEach(b => { b.onclick = () => { nr = +b.dataset.f; zeig(); $('titel').focus(); }; }); };
  function zeig() {
    const a = A[nr], z = Z[nr]; liste(); sag(''); $('titel').textContent = `Aufgabe ${nr + 1}: ${a.titel}`; $('text').textContent = a.text;
    ed = LernLab.dfEditor($('editor'), { ein: a.ein, aus: a.aus, palette: a.palette, D: z.D, aendern: D => { z.D = D; if ($('meld').querySelector('.ok')) sag(''); } });
  }
  $('testen').onclick = () => {
    const a = A[nr], r = X.teste(ed.D(), a); z0(r, a); };
  function z0(r, a) {
    if (r.offen) { ed.zeige(r.id); return sag(`<b>Das Diagramm ist noch nicht vollständig.</b> ${esc(r.text)}`, 'nok'); }
    if (!r.ok) return sag(`<b>Noch nicht ganz.</b> Bei ${a.ein.map((e, i) => `${esc(e.n)} = ${esc(T.zeig(r.test[i]))}`).join(' und ')} liefert dein Diagramm <b>${esc(T.zeig(r.ist))}</b>. Richtig wäre <b>${esc(T.zeig(r.soll))}</b>.${r.text ? `<br>${esc(r.text)}` : ''}`, 'nok');
    const p = a.plus; sag(`<b>Richtig.</b> Dein Diagramm liefert bei allen Testwerten das richtige Ergebnis.<p>Als Formel: <code>${esc(a.aus)} = ${esc(T.text(X.zuBaum(ed.D())))}</code></p><p><b>Nachgefragt:</b> ${esc(p.t)}</p><div class="antworten">${Z[nr].plus.map(i => `<button type="button" class="antwort" data-o="${i}">${esc(p.o[i])}</button>`).join('')}</div><div id="nach"></div>`, 'ok');
    $('meld').querySelectorAll('[data-o]').forEach(b => { b.onclick = () => { const i = +b.dataset.o; $('meld').querySelectorAll('.antwort').forEach(x => x.classList.remove('ok', 'nok')); b.classList.add(i ? 'nok' : 'ok'); if (i) { $('nach').innerHTML = `<p>${esc(p.w[i])}</p>`; return; } Z[nr].ok = true; liste(); $('nach').innerHTML = `<p>Genau.</p>${nr + 1 < A.length ? '<button class="btn" type="button" id="weiter">Nächste Aufgabe</button>' : '<a class="btn" href="../diagramm-und-formel/">Weiter zu Diagramm und Formel</a>'}`; if ($('weiter')) $('weiter').onclick = () => { nr++; zeig(); $('titel').focus({ preventScroll: true }); $('titel').scrollIntoView({ block: 'center' }); }; }; });
  }
  $('tipp').onclick = () => { const a = A[nr], z = Z[nr]; sag(`<b>Tipp ${z.tipp % a.tipps.length + 1} von ${a.tipps.length}:</b> ${esc(a.tipps[z.tipp++ % a.tipps.length])}`); };
  $('loesen').onclick = () => { const a = A[nr]; sag(`<b>So kann das Diagramm aussehen:</b>${X.svg(X.ausFormel(a.loesung, a.ein, a.aus))}<p>Baue es selbst nach und teste es.</p>`); };

  // ---------- Frei bauen ----------
  const ALLE = ['+', '-', '*', '/', '^', '>', '>=', '=', 'WENN', 'UND', 'ODER', 'SUMME', 'MITTELWERT', 'MIN', 'MAX', 'RUNDEN', 'AUFRUNDEN', 'ABRUNDEN', 'WURZEL', 'REST', '&', 'LÄNGE']; let fr = null;
  const formel = D => { const b = X.zuBaum(D); $('ff').innerHTML = b ? `<code>${esc(X.ausgabe(D).n)} = ${esc(T.text(b))}</code>` : '<span class="muted">Die Formel erscheint, sobald das Diagramm vollständig ist.</span>'; };
  function frei() { const l = $('fe').value.split(/[;,\s]+/).filter(Boolean).slice(0, 5), falsch = l.find(n => !/^[A-Za-zÄÖÜäöüß_][\wÄÖÜäöüß]*$/.test(n) || T.leseAdr(n) || /^(wahr|falsch)$/i.test(n)); if (!l.length || falsch || new Set(l.map(n => n.toLowerCase())).size < l.length) { $('fm').textContent = falsch ? `„${falsch}“ ist als Name nicht möglich. Namen bestehen aus Buchstaben und sehen nicht aus wie eine Zelle.` : 'Gib mindestens einen Namen an. Jeder Name darf nur einmal vorkommen.'; return; } $('fm').textContent = ''; fr = LernLab.dfEditor($('feditor'), { ein: l.map((n, i) => ({ n, v: 3 + 2 * i })), aus: 'ergebnis', palette: ALLE, aendern: formel }); formel(fr.D()); }
  $('fform').onsubmit = e => { e.preventDefault(); frei(); };
  LernLab.dw = { Z, ed: () => ed, fr: () => fr, stand: () => nr }; zeig(); reiter('reiter', t => { if (t === 'frei' && !fr) frei(); });
})();
