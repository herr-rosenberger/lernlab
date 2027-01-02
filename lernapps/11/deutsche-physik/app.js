// Einstein und die „Deutsche Physik“: 1 Zeitstrahl, 2 Quelle und Aussagen einordnen, 3 Folgen, 4 Stellungnahme. Keine Punkte; nichts wird gespeichert oder gesendet.
(() => {
  const { $, reiter } = LernLab.labor, { QUELLEN, ZEIT, ART, KAT, AUSSAGEN, WEGE, THEMEN, TEILE, FAKTEN, CHECK } = LernLab.dphysik, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), text = {}; let fil = '';
  const link = (q, kurz) => `<a href="${QUELLEN[q][2]}" target="_blank" rel="noopener">${kurz ? QUELLEN[q][1].split(',')[0] : QUELLEN[q][0]}<span class="extern" aria-hidden="true">↗</span><span class="visually-hidden"> (öffnet in neuem Tab)</span></a>`;

  const zeit = () => { $('filter').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === fil)); $('zeit').innerHTML = ZEIT.filter(z => !fil || z.art === fil).map(z => `<li class="dp-${z.art}"><p class="dp-j"><b>${z.j}</b> <span>${ART[z.art]}</span></p><h3>${z.t}</h3><p>${z.x}</p><p class="muted">Zum Nachlesen: ${z.q.map(q => link(q)).join(', ')}</p></li>`).join(''); };
  $('filter').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { fil = b.dataset.f; zeit(); } };

  // Aussagen einordnen: Rückmeldung ohne Wertung in Punkten, die Einordnung erscheint nach jeder Wahl
  $('auss').innerHTML = AUSSAGEN.map((a, i) => `<fieldset class="frage zu" data-i="${i}"><legend class="visually-hidden">Aussage ${i + 1}</legend><p>${a.t}</p><div class="zu-k">${KAT.map((k, j) => `<button type="button" class="btn ghost kl" data-z="${j}" aria-pressed="false">${k}</button>`).join('')}</div><div aria-live="polite"></div></fieldset>`).join('');
  $('auss').onclick = e => { const b = e.target.closest('[data-z]'); if (!b) return; const f = b.closest('[data-i]'), a = AUSSAGEN[f.dataset.i], g = +b.dataset.z === a.k; f.querySelectorAll('[data-z]').forEach(x => x.setAttribute('aria-pressed', x === b)); f.lastElementChild.innerHTML = `<p class="meldung"><b>${g ? 'So sehen wir es auch.' : `Wir ordnen das anders ein: ${KAT[a.k]}.`}</b> ${a.e}</p>`; };

  $('wege').innerHTML = WEGE.map(w => `<article><h4>${w.n}</h4><p class="muted">${w.d}</p><p>${w.x}</p><p class="muted">Zum Nachlesen: ${link(w.q)}</p></article>`).join('');
  $('quellen').innerHTML = Object.keys(QUELLEN).map(q => `<li>${link(q)}, ${QUELLEN[q][1]}</li>`).join('');

  // ---------- Stellungnahme ----------
  $('thema').innerHTML = Object.entries(THEMEN).map(([k, t]) => `<option value="${k}">${t[0]}</option>`).join('');
  $('teile').innerHTML = TEILE.map(([id, n, f]) => `<div class="field"><label for="t-${id}">${n}</label><p class="muted" id="h-${id}">${f}</p><textarea id="t-${id}" data-t="${id}" rows="4" aria-describedby="h-${id}"></textarea><button type="button" class="btn ghost kl" data-a="${id}">Satzanfang einsetzen</button></div>`).join('');
  $('fakten').innerHTML = FAKTEN.map((f, i) => `<li><span>${f}</span><button type="button" class="btn ghost kl" data-b="${i}" aria-label="Einsetzen: ${esc(f)}">Einsetzen</button></li>`).join('');
  const thema = () => THEMEN[$('thema').value], ganz = () => TEILE.map(([id]) => (text[id] || '').trim()).filter(Boolean), name = () => $('name').value.trim();
  const brief = () => { const g = ganz(); $('brief').innerHTML = `<h3>${esc(thema()[0])}</h3>${g.length ? g.map(x => `<p class="ku-abs">${esc(x)}</p>`).join('') : '<p class="muted">Hier erscheint dein Text.</p>'}${name() ? `<p>${esc(name())}</p>` : ''}`; };
  const einf = (id, t) => { const a = $('t-' + id), v = a.value; a.value = v + (v && !/\s$/.test(v) ? '\n' : '') + t; text[id] = a.value; a.focus(); brief(); };
  $('teile').oninput = e => { if (e.target.dataset.t) { text[e.target.dataset.t] = e.target.value; brief(); } }; $('teile').onclick = e => { const b = e.target.closest('[data-a]'); if (b) einf(b.dataset.a, TEILE.find(t => t[0] === b.dataset.a)[3]); }; $('fakten').onclick = e => { const b = e.target.closest('[data-b]'); if (b) einf('grund', FAKTEN[b.dataset.b]); };
  $('thema').onchange = () => { $('tipp').textContent = thema()[1]; brief(); }; $('name').oninput = brief;
  $('check').onclick = () => { const t = ganz().join('\n'); if (t.length < 60) { $('checkout').innerHTML = '<p class="meldung">Schreibe zuerst ein paar Sätze.</p>'; return; } const r = LernLab.textcheck.pruefe(t, CHECK); $('checkout').innerHTML = `<ul class="pruef">${r.aussagen.map(a => `<li class="${a.status === 'ok' ? 'ok' : 'nok'}"><span class="badge">${a.status === 'ok' ? '✓' : '?'}</span><div><p class="pr-status"><b>${a.titel}</b></p>${a.teile.map(x => `<p>${x.ok ? x.lob : x.frage}</p>`).join('')}</div></li>`).join('')}</ul>${r.hinweise.map(h => `<p class="meldung nok">${h}</p>`).join('')}<p class="muted">Die Prüfung sucht nur nach Stichwörtern für Aufbau und Belege. Deine Meinung bewertet sie nicht.</p>`; };
  $('druck').onclick = () => print(); $('sichern').onclick = () => { const a = document.createElement('a'), b = [thema()[0], ...ganz(), name()].filter(Boolean).join('\n\n').replace(/\r?\n/g, '\r\n'); a.href = URL.createObjectURL(new Blob(['\ufeff' + b], { type: 'text/plain' })); a.download = 'stellungnahme.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  zeit(); $('tipp').textContent = thema()[1]; brief(); reiter('reiter', () => {}); LernLab.dp = { text, brief };
})();
