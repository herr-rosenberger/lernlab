// Objekte verbinden: 1 Beziehungen in Attribute übersetzen, 2 Methoden schreiben und testen lassen, 3 Nachfrage
(() => {
  const $ = LernLab.labor.$, J = LernLab.java, C = LernLab.code, esc = C.esc, V = LernLab.verbinden, F = V.FAELLE, mische = n => [...Array(n).keys()].map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const Z = F.map(f => ({ schritt: 0, offen: 0, w: f.bez.map(() => undefined), reihe: f.bez.map(b => mische(b.o.length)), text: f.auf.map(a => a.vorlage), ok: f.auf.map(() => false), plus: mische(3) })), fertig = new Set(); let nr = 0, ed = null; const f = () => F[nr], z = () => Z[nr], N = () => ['Attribute', ...f().auf.map((_, i) => 'Methode ' + (i + 1)), 'Nachgefragt'];
  const MELD = $('meld'), sag = (t, k = '') => { MELD.innerHTML = t ? `<div class="meldung ${k}">${t}</div>` : ''; }, sichere = () => { if (ed) z().text[z().schritt - 1] = ed.wert(); };
  function gehe(n) { sichere(); const s = z(); s.schritt = n; s.offen = Math.max(s.offen, n); zeig(); $('schritte').querySelector('[aria-pressed=true]').focus(); }
  const weiter = t => `<div class="aktionen"><button class="btn" type="button" id="weiter">${t}</button></div>`;
  function zeig() {
    ed = null; const s = z(); $('inhalt').after(MELD); sag(''); $('faelle').innerHTML = F.map((x, i) => `<button type="button" data-f="${i}" aria-pressed="${i === nr}" class="${fertig.has(i) ? 'fertig' : ''}"><b>Fall ${i + 1}${fertig.has(i) ? ' ✓' : ''}</b> ${x.titel}</button>`).join(''); $('faelle').querySelectorAll('button').forEach(b => { b.onclick = () => { sichere(); nr = +b.dataset.f; zeig(); $('titel').focus(); }; });
    $('titel').textContent = `Fall ${nr + 1}: ${f().titel}`; $('text').textContent = f().text; $('diagramm').innerHTML = LernLab.klassendiagramm(f().diagramm); $('schritte').innerHTML = N().map((t, i) => `<button type="button" data-s="${i}" aria-pressed="${s.schritt === i}"${i > s.offen ? ' disabled' : ''}>${i + 1} ${t}</button>`).join(''); $('schritte').querySelectorAll('button').forEach(b => { b.onclick = () => gehe(+b.dataset.s); });
    s.schritt === 0 ? attribute() : s.schritt <= f().auf.length ? methode(s.schritt - 1) : nachfrage();
  }
  function attribute(fokus) {
    const s = z(); $('inhalt').innerHTML = `<p>Eine Beziehung setzt man in Java mit Referenzen um. Bei höchstens einem Partner genügt eine Variable, bei mehreren braucht man ein Feld.</p>${f().bez.map((b, i) => `<fieldset class="frage"><legend>${esc(b.t)}</legend><div class="antworten">${s.reihe[i].map(k => `<button type="button" class="antwort${s.w[i] === k ? k ? ' nok' : ' ok' : ''}" data-b="${i}" data-o="${k}"><code>${esc(b.o[k][0]).replace(/\n/g, '<br>')}</code></button>`).join('')}</div>${s.w[i] ? `<p class="meldung nok">${esc(b.o[s.w[i]][1])}</p>` : s.w[i] === 0 ? '<p class="meldung ok">Richtig.</p>' : ''}</fieldset>`).join('')}`;
    $('inhalt').querySelectorAll('[data-o]').forEach(b => { b.onclick = () => { s.w[+b.dataset.b] = +b.dataset.o; attribute([b.dataset.b, b.dataset.o]); }; }); if (fokus) $('inhalt').querySelector(`[data-b="${fokus[0]}"][data-o="${fokus[1]}"]`).focus({ preventScroll: true });
    if (s.w.every(w => w === 0)) { s.offen = Math.max(s.offen, 1); sag('<b>Alle Beziehungen sind umgesetzt.</b> Jetzt fehlen noch die Methoden.' + weiter('Weiter'), 'ok'); $('weiter').onclick = () => gehe(1); } else sag('');
  }
  function methode(k) {
    const a = f().auf[k], s = z(), A = V.aufgabe(f(), k), [davor, danach] = A.rahmen.split('//ANTWORT'); $('inhalt').innerHTML = `<div class="al-zwei"><div><p>${a.t}</p><label class="visually-hidden" for="code">Dein Quelltext</label><textarea id="code" rows="${Math.max(10, a.loesung.split('\n').length + 3)}"></textarea><div class="aktionen"><button class="btn" type="button" id="testen">Testen</button><button class="btn ghost kl" type="button" id="tipp">Tipp</button><button class="btn ghost kl" type="button" id="loesen">Lösung zeigen</button></div></div><div><h3>Schon vorhanden</h3>${C.html(V.zeig(f(), k))}</div></div>`;
    $('inhalt').querySelector('.al-zwei > div').append(MELD);   // Rückmeldung direkt unter den Knöpfen, nicht unter dem langen Quelltext daneben
    ed = C.editor($('code'), { umfeld: () => ({ davor, danach }) }); ed.setze(s.text[k]);
    $('tipp').onclick = () => sag('<b>Tipp:</b> ' + esc(a.tipp)); $('loesen').onclick = () => { s.text[k] = ed.wert(); sag(`<b>So kann die Lösung aussehen:</b>${C.html(a.loesung)}<p>Schreibe sie mit eigenen Worten nach und lass sie testen. Dann geht es weiter.</p>`); };
    $('testen').onclick = () => {
      const r = J.teste(ed.wert(), A); ed.marke(r.ok ? 0 : r.zeile || 0); const test = r.test ? `<details><summary>Test ansehen</summary>${C.html(r.test.code)}</details>` : '', zl = t => esc(t).replace(/\n/g, ' | ');
      if (!r.ok) return sag(r.art === 'fehler' ? `<b>${r.zeile ? `Zeile ${r.zeile}: ` : ''}</b>${esc(r.text)}${test}` : `${r.test.text ? esc(r.test.text) + ' ' : ''}Erwartet: <code>${zl(r.soll)}</code>. Dein Ergebnis: <code>${zl(r.ist) || '(keine Ausgabe)'}</code>.${test}`, 'nok');
      s.ok[k] = true; s.offen = Math.max(s.offen, k + 2); $('schritte').querySelectorAll('button')[k + 2].disabled = false; sag('<b>Richtig.</b> Alle Tests sind bestanden.' + weiter('Weiter'), 'ok'); $('weiter').onclick = () => gehe(k + 2);
    };
  }
  function nachfrage() {
    const p = f().plus; $('inhalt').innerHTML = `<p>${p.t}</p><div class="antworten">${z().plus.map(i => `<button type="button" class="antwort" data-o="${i}">${esc(p.o[i])}</button>`).join('')}</div><details><summary>Das ganze Programm ansehen</summary>${C.html(V.quelle(f(), f().auf.length, ''))}</details>`;
    $('inhalt').querySelectorAll('[data-o]').forEach(b => { b.onclick = () => { const i = +b.dataset.o; $('inhalt').querySelectorAll('.antwort').forEach(x => x.classList.remove('ok', 'nok')); b.classList.add(i ? 'nok' : 'ok'); if (i) return sag(esc(p.w[i]), 'nok'); fertig.add(nr); $('faelle').children[nr].classList.add('fertig'); $('faelle').children[nr].querySelector('b').textContent = `Fall ${nr + 1} ✓`; sag(`<b>Richtig.</b> Dieser Fall ist geschafft.${nr + 1 < F.length ? weiter('Nächster Fall') : '<div class="aktionen"><a class="btn" href="../arena-liga/">Weiter zum Projekt Arena-Liga</a></div>'}`, 'ok'); if ($('weiter')) $('weiter').onclick = () => { nr++; zeig(); $('titel').focus({ preventScroll: true }); $('titel').scrollIntoView({ block: 'center' }); }; }; });
  }
  LernLab.ov = { stand: () => ({ nr, fertig: [...fertig], ...z() }) }; zeig();
})();
