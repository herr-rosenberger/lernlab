// Bausteine für Aufträge mit Rückmeldung (Informatik 9, Datenschutz). Es wird nichts gespeichert, der Stand steckt im übergebenen Objekt.
// LernLab.auftrag.wahl(el, liste, stand, cb)   liste: {t, o: [richtig, falsch, …], w: ['', Hinweis, …], m: Erklärung}, die Reihenfolge wird beim Anzeigen gedreht
// LernLab.auftrag.sql(el, liste, db, {stand, cb})   liste: {t, loesung, tipp, erkenntnis, falsch}   ·   braucht js/sql.js und js/codefeld.js
// LernLab.auftrag.waage(el, fall, stand)   fall: {fuer: [], gegen: []}, jedes Argument bekommt 0 bis 3 Punkte
// LernLab.auftrag.text(el, {id, name, start, liste}, stand)   Textfeld mit Checkliste und Kopierknopf
(() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const folge = (n, i) => [...Array(n).keys()].map(k => (k + i * 2 + 1) % n);

  function wahl(el, liste, stand = {}, cb = () => {}) {
    const zeig = (i, k) => {
      el.innerHTML = liste.map((a, j) => { const u = stand[j]; return `<fieldset class="frage" data-i="${j}"><legend>${a.titel || 'Frage ' + (j + 1)}</legend><p>${a.t}</p><div class="antworten">${folge(a.o.length, j).map(x => `<button type="button" class="antwort${u === x ? x ? ' nok' : ' ok' : ''}" data-u="${x}" aria-pressed="${u === x}">${a.o[x]}</button>`).join('')}</div><div aria-live="polite">${u === undefined ? '' : `<p class="meldung ${u ? 'nok' : 'ok'}">${u ? a.w[u] : '<b>Richtig.</b> ' + a.m}</p>`}</div></fieldset>`; }).join('');
      if (i !== undefined) el.querySelector(`[data-i="${i}"] [data-u="${k}"]`).focus({ preventScroll: true });
    };
    el.onclick = e => { const b = e.target.closest('[data-u]'); if (!b) return; const i = +b.closest('[data-i]').dataset.i; stand[i] = +b.dataset.u; zeig(i, stand[i]); cb(stand); };
    zeig(); return { zeig, fertig: () => liste.every((_, i) => stand[i] === 0) };
  }

  let lfd = 0;
  function sql(el, liste, db, { stand = {}, cb = () => {} } = {}) {
    const S = LernLab.sql, C = LernLab.code, id = 'sa' + (++lfd); stand.fertig = stand.fertig || []; stand.texte = stand.texte || {}; let nr = 0, patzer = false;
    el.innerHTML = `<div class="al-zwei"><div><div class="seg frei" data-x="nr" role="group" aria-label="Auftrag wählen"></div><div data-x="t"></div><label class="visually-hidden" for="${id}">Deine Abfrage</label><textarea id="${id}" rows="5"></textarea><div class="aktionen"><button class="btn" type="button" data-x="ok">Prüfen</button><button class="btn ghost kl" type="button" data-x="tipp">Tipp</button><button class="btn ghost kl" type="button" data-x="zeig">Musterabfrage</button></div><div data-x="m" aria-live="polite"></div></div><div data-x="e"></div></div>`;
    const q = x => el.querySelector(`[data-x=${x}]`), ed = C.editor(document.getElementById(id), { sprache: S.sprache, umfeld: () => ({ db }) }), meld = (t, k = '') => { q('m').innerHTML = `<div class="meldung ${k}">${t}</div>`; };
    const knoepfe = () => { q('nr').innerHTML = liste.map((_, i) => `<button type="button" data-n="${i}" aria-pressed="${i === nr}">Auftrag ${i + 1}${stand.fertig.includes(i) ? ' ✓' : ''}</button>`).join(''); };
    const zeig = () => { patzer = false; knoepfe(); q('t').innerHTML = `<p><b>Auftrag ${nr + 1}:</b> ${liste[nr].t}</p>`; q('e').innerHTML = q('m').innerHTML = ''; ed.setze(stand.texte[nr] || ''); };
    const wechsel = n => { stand.texte[nr] = ed.wert(); nr = n; zeig(); };
    q('nr').onclick = e => { const b = e.target.closest('[data-n]'); if (b) { wechsel(+b.dataset.n); q('nr').querySelector('[aria-pressed=true]').focus(); } };
    q('ok').onclick = () => {
      const a = liste[nr], r = S.pruefe(ed.wert(), { ...a, db }); stand.texte[nr] = ed.wert(); ed.marke(r.ok ? 0 : r.zeile || 0); q('e').innerHTML = r.ist ? S.ergebnis(r.ist, 'Dein Ergebnis', { max: 40, leer: 'Keine Zeile erfüllt die Bedingung.' }) : '';
      if (!r.ok) { patzer = true; meld(`${r.art === 'fehler' ? `<b>Zeile ${r.zeile}:</b> ` : '<b>Noch nicht ganz.</b> '}${esc(r.text)}`, 'nok'); return; }
      if (!stand.fertig.includes(nr)) stand.fertig.push(nr); knoepfe(); const letzt = nr + 1 === liste.length; meld(`<b>Richtig.</b> ${a.erkenntnis}${letzt ? '' : '<div class="aktionen"><button class="btn kl" type="button" data-x="weiter">Nächster Auftrag</button></div>'}`, 'ok'); if (!letzt) q('weiter').onclick = () => { wechsel(nr + 1); document.getElementById(id).focus(); }; cb(stand); };
    q('tipp').onclick = () => meld('<b>Tipp:</b> ' + esc(liste[nr].tipp));
    q('zeig').onclick = () => meld(patzer ? `<b>Musterabfrage</b>${S.html(liste[nr].loesung)}` : 'Versuche es zuerst selbst und klicke auf „Prüfen“. Danach kannst du die Musterabfrage ansehen.');
    document.getElementById(id).addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); q('ok').click(); } });
    zeig(); return { zeig, setze: t => ed.setze(t), fertig: () => stand.fertig.length === liste.length };
  }

  const WICHTIG = ['gar nicht', 'etwas', 'wichtig', 'sehr wichtig'];
  function waage(el, fall, stand, cb = () => {}) {
    const seite = (s, titel) => `<div><h3>${titel}</h3>${fall[s].map((t, i) => { const id = `w${++lfd}`; return `<div class="wa-a"><label for="${id}">${t}</label><div><input type="range" min="0" max="3" step="1" id="${id}" data-s="${s}" data-i="${i}" value="${(stand[s] || [])[i] || 0}"><output for="${id}"></output></div></div>`; }).join('')}</div>`;
    el.innerHTML = `<div class="wa">${seite('fuer', 'Dafür spricht')}${seite('gegen', 'Dagegen spricht')}</div><div class="wa-b" aria-hidden="true"><span class="f"></span><span class="g"></span></div><p data-x="s" aria-live="polite"></p>`;
    const zeig = () => { const p = { fuer: 0, gegen: 0 }; el.querySelectorAll('input').forEach(x => { const s = x.dataset.s; (stand[s] = stand[s] || [])[+x.dataset.i] = +x.value; p[s] += +x.value; x.nextElementSibling.textContent = WICHTIG[+x.value]; x.setAttribute('aria-valuetext', WICHTIG[+x.value]); });
      el.querySelector('.f').style.flex = p.fuer || .001; el.querySelector('.g').style.flex = p.gegen || .001; el.querySelector('[data-x=s]').innerHTML = p.fuer + p.gegen === 0 ? 'Gib jedem Argument ein Gewicht. Es gibt keine Musterlösung.' : `Dafür: <b>${p.fuer}</b> Punkte, dagegen: <b>${p.gegen}</b> Punkte. ${Math.abs(p.fuer - p.gegen) <= 1 ? 'Für dich liegt das nah beieinander. Welche Bedingung würde den Ausschlag geben?' : p.fuer > p.gegen ? 'Du neigst zur Zustimmung. Was würdest du jemandem antworten, der dagegen ist?' : 'Du neigst zur Ablehnung. Was würdest du jemandem antworten, der dafür ist?'}`; cb(stand); };
    el.oninput = zeig; zeig();
  }

  function text(el, { id, name, start, liste }, stand = {}, cb = () => {}) {
    stand.haken = stand.haken || [];
    el.innerHTML = `<label for="${id}">${name}</label><textarea id="${id}" rows="8" class="ds-t" maxlength="5000" placeholder="${esc(start)}"></textarea><fieldset class="frage"><legend>Hast du an alles gedacht?</legend>${liste.map((t, i) => `<label class="ds-c"><input type="checkbox" data-h="${i}"${stand.haken[i] ? ' checked' : ''}> ${t}</label>`).join('')}</fieldset><div class="aktionen"><button class="btn ghost kl" type="button" data-x="kop">Text kopieren</button><span data-x="kopm" aria-live="polite"></span></div>`;
    const t = el.querySelector('textarea'); t.value = stand.text || ''; t.oninput = () => { stand.text = t.value; cb(stand); }; el.onchange = e => { if (e.target.dataset.h) { stand.haken[+e.target.dataset.h] = e.target.checked; cb(stand); } };
    el.querySelector('[data-x=kop]').onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(t.value); } catch { t.select(); ok = false; } el.querySelector('[data-x=kopm]').textContent = ok ? 'Kopiert.' : 'Der Text ist markiert. Kopiere ihn mit Strg + C.'; };
  }
  (window.LernLab = window.LernLab || {}).auftrag = { wahl, sql, waage, text, esc };
})();
