// Bausteine für Labor-Simulationen mit mehreren Versuchen: Reiter, Forschungsaufträge mit Selbstkontrolle, Achsenbeschriftung.
// Nutzung: const L = LernLab.labor; L.reiter('reiter', id => zeichne(id)); L.auftraege(element, [{t, typ:'zahl'|'wahl', …}]);
(() => {
  const $ = id => document.getElementById(id);
  const fmt = (v, d = 2) => Number.isFinite(v) ? (+v.toFixed(d)).toLocaleString('de-DE', { maximumFractionDigits: d }) : '–';
  const sig = (v, n = 3) => { if (!Number.isFinite(v)) return '–'; if (v === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(v))); return e < -3 || e > 5 ? fmt(v / 10 ** e, n - 1) + '·10' + String(e).replace(/[-\d]/g, c => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]) : fmt(v, Math.max(0, n - 1 - e)); };
  const zahl = s => { const t = String(s).trim().replace(/\s/g, '').replace(',', '.'); return t === '' ? NaN : Number(t); };

  // Reiter: Knöpfe mit data-tab im Element id; Bereiche tragen data-bereich="a" (auch mehrere, durch Leerzeichen getrennt)
  function reiter(id, cb) {
    const box = $(id), ks = [...box.querySelectorAll('[data-tab]')];
    const zeige = t => { ks.forEach(k => k.setAttribute('aria-pressed', k.dataset.tab === t));
      document.querySelectorAll('[data-bereich]').forEach(b => { b.hidden = !b.dataset.bereich.split(' ').includes(t); }); cb(t); };
    ks.forEach(k => k.addEventListener('click', () => { zeige(k.dataset.tab); history.replaceState(null, '', '#' + k.dataset.tab); }));
    const h = location.hash.slice(1); zeige(ks.some(k => k.dataset.tab === h) ? h : ks[0].dataset.tab);
    return zeige;
  }

  // Forschungsaufträge: {t, typ:'zahl', richtig, tol (relativ), einheit, tipp?, erkl} oder {t, typ:'wahl', optionen, richtig:Index, tipp?, erkl}
  let nr = 0;
  // fertig: Rückruf, sobald alle Aufträge richtig beantwortet sind
  function auftraege(el, liste, fertig) {
    const gut = new Set(), ok1 = a => { if (gut.has(a)) return; gut.add(a); if (fertig && gut.size === liste.length) fertig(); };
    el.innerHTML = liste.map((a, i) => { const id = 'fa' + (++nr); a.id = id;
      return `<fieldset class="frage" id="${id}"><legend>Auftrag ${i + 1}</legend><p>${a.t}</p>` + (a.typ === 'zahl'
        ? `<form class="aktionen" novalidate><label class="visually-hidden" for="${id}e">Antwort zu Auftrag ${i + 1}</label><input class="fa-ein" id="${id}e" type="text" inputmode="decimal" autocomplete="off"><span>${a.einheit || ''}</span><button class="btn kl" type="submit">Prüfen</button>`
        : a.optionen.map((o, k) => `<button type="button" class="antwort" data-k="${k}">${o}</button>`).join('') + '<div class="aktionen">') +
        (a.tipp ? '<button class="btn ghost kl" type="button" data-tipp>Tipp</button>' : '') + (a.typ === 'zahl' ? '</form>' : '</div>') + `<div class="fa-fb" aria-live="polite"></div></fieldset>`; }).join('');
    liste.forEach(a => {
      const f = $(a.id), fb = f.querySelector('.fa-fb'), sag = (ok, t) => { fb.innerHTML = `<p class="meldung ${ok === null ? '' : ok ? 'ok' : 'nok'}">${t}</p>`; LernLab.mathe && LernLab.mathe(fb); };
      const tipp = f.querySelector('[data-tipp]'); if (tipp) tipp.onclick = () => sag(null, '<b>Tipp:</b> ' + a.tipp);
      let versuche = 0;
      if (a.typ === 'zahl') f.querySelector('form').onsubmit = e => { e.preventDefault(); const v = zahl($(a.id + 'e').value), r = typeof a.richtig === 'function' ? a.richtig() : a.richtig;
        if (!Number.isFinite(v)) return sag(false, 'Gib eine Zahl ein, zum Beispiel 3,5.');
        if (Math.abs(v - r) <= Math.abs(r) * (a.tol || 0.03)) { sag(true, '<b>Richtig.</b> ' + a.erkl); return ok1(a); }
        versuche++; sag(false, versuche < 2 ? 'Das passt noch nicht. ' + (a.tipp ? 'Der Tipp hilft dir weiter.' : 'Prüfe deine Ablesung und die Einheiten.') : `Noch nicht richtig. Erwartet wird etwa <b>${sig(r)} ${a.einheit || ''}</b>. ${a.erkl}`); };
      else f.querySelectorAll('.antwort').forEach(b => b.onclick = () => { const ok = +b.dataset.k === a.richtig; f.querySelectorAll('.antwort').forEach(x => x.classList.remove('ok', 'nok')); b.classList.add(ok ? 'ok' : 'nok');
        sag(ok, ok ? '<b>Richtig.</b> ' + a.erkl : (a.warum && a.warum[+b.dataset.k]) || 'Das stimmt nicht. Probiere es in der Simulation aus und wähle neu.'); if (ok) ok1(a); });
    });
    if (LernLab.mathe) LernLab.mathe(el);
  }

  // Herleitung in Schritten: {t Frage, o Antworten, r Index der richtigen, w Rückmeldungen zu den falschen, e Ergebnis}. Der nächste Schritt erscheint nach der richtigen Antwort. ende: Text, fertig: Rückruf
  function schritte(el, liste, { ende = '', fertig } = {}) {
    let weit = 0; const zeig = () => {
      el.innerHTML = liste.slice(0, weit + 1).map((s, i) => `<fieldset class="frage"><legend>Schritt ${i + 1}</legend><p>${s.t}</p>${i < weit ? `<p class="meldung ok">${s.e}</p>` : `${s.o.map((o, j) => `<button type="button" class="antwort" data-o="${j}">${o}</button>`).join('')}<div class="fa-fb" aria-live="polite"></div>`}</fieldset>`).join('') + (weit === liste.length ? `<p class="meldung ok">${ende}</p>` : '') + (weit ? '<div class="aktionen"><button class="btn ghost kl" type="button" data-neu>Von vorn beginnen</button></div>' : ''); if (LernLab.mathe) LernLab.mathe(el); };
    el.addEventListener('click', e => { if (e.target.closest('[data-neu]')) { weit = 0; zeig(); return; } const b = e.target.closest('[data-o]'); if (!b) return; const s = liste[weit], j = +b.dataset.o; if (j === (s.r || 0)) { weit++; zeig(); const n = el.querySelectorAll('fieldset')[Math.min(weit, liste.length - 1)], f = n && n.querySelector('.antwort'); if (f) f.focus({ preventScroll: true }); if (weit === liste.length && fertig) fertig(); } else { b.classList.add('nok'); const fb = b.parentElement.querySelector('.fa-fb'); fb.innerHTML = `<p class="meldung nok">${s.w[j]}</p>`; if (LernLab.mathe) LernLab.mathe(fb); } });
    zeig();
  }

  // Zuordnen: kats = Namen der Gruppen, liste = [{t, k: Index der Gruppe, e: Begründung, w?: {Index: Rückmeldung}}]
  function zuordnen(el, kats, liste, ende = 'Alles zugeordnet.') {
    const ok = new Set(); el.innerHTML = liste.map((x, i) => `<fieldset class="frage zu" data-i="${i}"><legend class="visually-hidden">Beispiel ${i + 1}</legend><p>${x.t}</p><div class="zu-k">${kats.map((k, j) => `<button type="button" class="btn ghost kl" data-z="${j}">${k}</button>`).join('')}</div><div class="fa-fb" aria-live="polite"></div></fieldset>`).join('') + '<div data-ende aria-live="polite"></div>';
    el.addEventListener('click', e => { const b = e.target.closest('[data-z]'); if (!b) return; const f = b.closest('[data-i]'), i = +f.dataset.i, x = liste[i], j = +b.dataset.z, r = j === x.k; f.querySelectorAll('[data-z]').forEach(y => y.classList.remove('ok', 'nok')); b.classList.add(r ? 'ok' : 'nok'); f.querySelector('.fa-fb').innerHTML = `<p class="meldung ${r ? 'ok' : 'nok'}">${r ? '<b>Richtig.</b> ' + x.e : (x.w && x.w[j]) || 'Das passt nicht. Überlege noch einmal.'}</p>`; if (r) ok.add(i); if (ok.size === liste.length) el.querySelector('[data-ende]').innerHTML = `<p class="meldung ok"><b>${ende}</b></p>`; }); if (LernLab.mathe) LernLab.mathe(el);
  }

  // Achsenbeschriftung für js/plot.js. rand: Text mit Kontur in der Flächenfarbe, damit er über Kurven lesbar bleibt
  const rand = (P, t, x, y) => { const c = P.ctx; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = P.farbe('--surface'); c.strokeText(t, x, y); c.fillText(t, x, y); };
  function achsen(P, xText, yText, W = 800, H = 450) {
    const c = P.ctx; c.save(); c.font = `600 14px ${getComputedStyle(document.body).fontFamily}`; c.fillStyle = P.farbe('--text');
    c.textAlign = 'right'; rand(P, xText, W - 20, H - 38); c.textAlign = 'left'; rand(P, yText, 60, 30); c.restore();
  }
  function schrift(P, t, px, py, farbe = '--text', o = {}) { const c = P.ctx; c.save(); c.font = `${o.fett ? 700 : 500} ${o.gr || 14}px ${getComputedStyle(document.body).fontFamily}`; c.fillStyle = P.farbe(farbe); c.textAlign = o.a || 'center'; rand(P, t, px, py); c.restore(); }
  const regler = (id, cb) => { $(id).addEventListener('input', cb); return () => +$(id).value; };
  (window.LernLab = window.LernLab || {}).labor = { $, fmt, sig, zahl, reiter, auftraege, schritte, zuordnen, achsen, schrift, regler };
})();
