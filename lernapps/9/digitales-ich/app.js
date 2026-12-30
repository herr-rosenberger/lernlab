// Mein digitales Ich: Einstellungen, Betrug, Messenger, Feed. Es wird nichts gespeichert und nichts gesendet.
(() => {
  const { $, reiter } = LernLab.labor, D = LernLab.digiIch, A = LernLab.auftrag, esc = A.esc;
  // ---------- 1 Profil ----------
  const s = D.start(), ok = new Set(); let sicht = 'fremde', mis = 0;
  const SICHT = [['fremde', 'Fremde'], ['freunde', 'Freunde'], ['dienst', 'Plauderix'], ['werbung', 'Werbekunden']];
  $('einst').innerHTML = D.EINST.map(e => `<div class="re-s"><label for="e-${e.id}">${e.t}</label><select id="e-${e.id}" data-e="${e.id}">${e.o.map((o, i) => `<option value="${i}">${o}</option>`).join('')}</select></div>`).join('');
  function profil() {
    const w = D.wissen(s), l = w[sicht]; $('sicht').innerHTML = SICHT.map(([k, t]) => `<button type="button" data-s="${k}" aria-pressed="${k === sicht}">${t}</button>`).join('');
    $('wissen').innerHTML = `<h3>${{ fremde: 'Fremde erfahren über Alex', freunde: 'Freunde erfahren über Alex', dienst: 'Plauderix weiß', werbung: 'Werbekunden bekommen' }[sicht]}</h3>${l.length ? `<ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>` : '<p>Nichts. Das Profil verrät Fremden keine Einzelheiten.</p>'}${sicht === 'fremde' && w.schluss.length ? `<div class="meldung nok"><b>Daraus kann man schließen:</b><ul>${w.schluss.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}`;
    const m = D.MISSIONEN[mis]; $('mnr').innerHTML = D.MISSIONEN.map((_, i) => `<button type="button" data-m="${i}" aria-pressed="${i === mis}">Auftrag ${i + 1}${ok.has(i) ? ' ✓' : ''}</button>`).join(''); $('mtext').textContent = m.t;
  }
  $('einst').onchange = e => { s[e.target.dataset.e] = +e.target.value; $('mm').innerHTML = ''; profil(); };
  $('sicht').onclick = e => { const b = e.target.closest('[data-s]'); if (b) { sicht = b.dataset.s; profil(); $('sicht').querySelector('[aria-pressed=true]').focus(); } };
  $('mnr').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { mis = +b.dataset.m; $('mm').innerHTML = ''; profil(); $('mnr').querySelector('[aria-pressed=true]').focus(); } };
  $('mok').onclick = () => { const m = D.MISSIONEN[mis], g = m.gut(s); if (g) ok.add(mis); profil(); $('mm').innerHTML = `<p class="meldung ${g ? 'ok' : 'nok'}">${g ? '<b>Geschafft.</b> ' + m.m : 'Noch nicht. ' + m.tipp}</p>`; }; A.wahl($('f1'), D.F1);
  // ---------- 2 Betrug ----------
  let nr = 0; const st = D.NACHRICHTEN.map(() => ({ an: [] }));
  function nachricht(f) {
    const n = D.NACHRICHTEN[nr], x = st[nr], alle = [...D.stuecke(n.von), ...D.stuecke(n.t)], stellen = alle.filter(y => y.w), fertig = x.u === n.betrug && (!n.betrug || x.an.length === stellen.length); let k = 0; x.ok = fertig;
    const teil = y => { if (!y.w) return esc(y.t); const i = k++; return x.u === true && n.betrug ? `<span role="button" tabindex="0" class="di-m${x.an.includes(i) ? ' an' : ''}" data-k="${i}" aria-pressed="${x.an.includes(i)}">${esc(y.t)}</span>` : esc(y.t); };
    $('nnr').innerHTML = D.NACHRICHTEN.map((_, i) => `<button type="button" data-n="${i}" aria-pressed="${i === nr}">Nachricht ${i + 1}${st[i].ok ? ' ✓' : ''}</button>`).join('');
    $('nachricht').innerHTML = `<div class="di-n"><p class="di-v">${D.stuecke(n.von).map(teil).join('')}</p><p>${D.stuecke(n.t).map(teil).join('')}</p></div><div class="re-z">${[[true, 'Betrugsversuch'], [false, 'unverdächtig']].map(([v, t]) => `<button type="button" class="btn${x.u === v ? '' : ' ghost'}" data-u="${v}" aria-pressed="${x.u === v}">${t}</button>`).join('')}</div><div aria-live="polite">${x.u === undefined ? '' : x.u !== n.betrug ? `<p class="meldung nok">${n.betrug ? 'Lies noch einmal genau: Wer schreibt, was wird verlangt, und warum so eilig?' : 'Sieh genau hin: Verlangt die Nachricht Geld oder Daten? Gibt es einen Link?'}</p>` : n.betrug ? `<p>Tippe in der Nachricht auf die verdächtigen Stellen: <b>${x.an.length} von ${stellen.length}</b> gefunden. <span id="harmlos"></span></p>${x.an.length ? `<ul>${x.an.map(i => `<li>${stellen[i].w}</li>`).join('')}</ul>` : ''}` : ''}${fertig ? `<p class="meldung ok"><b>Richtig.</b> ${n.m}</p>${nr + 1 < D.NACHRICHTEN.length ? '<button class="btn kl" type="button" data-w>Nächste Nachricht</button>' : ''}` : ''}</div>`;
    if (f) { const q = $('nachricht').querySelector(f); if (q) q.focus({ preventScroll: true }); }
  }
  $('nnr').onclick = e => { const b = e.target.closest('[data-n]'); if (b) { nr = +b.dataset.n; nachricht(); $('nnr').querySelector('[aria-pressed=true]').focus(); } };
  $('nachricht').onclick = e => { const b = e.target.closest('button,.di-m'); if (!b) { const h = $('harmlos'); if (h && e.target.closest('.di-n')) h.textContent = 'Diese Stelle ist für sich allein nicht verdächtig.'; return; } if (b.dataset.u) { st[nr].u = b.dataset.u === 'true'; nachricht(`[data-u="${b.dataset.u}"]`); } else if (b.dataset.k) { if (!st[nr].an.includes(+b.dataset.k)) st[nr].an.push(+b.dataset.k); nachricht(`[data-k="${b.dataset.k}"]`); } else { nr++; nachricht('[data-u]'); } }; $('nachricht').onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.di-m')) { e.preventDefault(); e.target.click(); } }; A.wahl($('hilfe'), D.HILFE);
  // ---------- 3 Messenger ----------
  const g = Object.fromEntries(D.KRIT.map(k => [k.id, 1])), W = ['egal', 'etwas wichtig', 'wichtig', 'sehr wichtig'];
  $('krit').innerHTML = D.KRIT.map(k => `<div class="re-s"><label for="k-${k.id}">${k.t}</label><select id="k-${k.id}" data-g="${k.id}">${W.map((t, i) => `<option value="${i}"${i === 1 ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`).join('');
  function messenger() { const p = D.punkte(g), max = Math.max(...p), sieger = D.MESSENGER.filter((_, i) => p[i] === max); $('mtab').innerHTML = `<div class="sq-w" tabindex="0" role="region" aria-label="Vergleich der Messenger"><table class="di-t"><thead><tr><th scope="col">Eigenschaft</th>${D.MESSENGER.map(m => `<th scope="col">${m}</th>`).join('')}</tr></thead><tbody>${D.KRIT.map(k => `<tr><th scope="row">${k.t}</th>${k.e.map((t, i) => `<td>${t}<span class="muted"> ${g[k.id]} · ${k.p[i]} = ${g[k.id] * k.p[i]}</span></td>`).join('')}</tr>`).join('')}<tr class="summe"><th scope="row">Summe</th>${p.map(x => `<td><b>${x}</b></td>`).join('')}</tr></tbody></table></div><p aria-live="polite">${max === 0 ? 'Dir ist noch nichts wichtig. Verteile Gewichte.' : sieger.length > 1 ? `${sieger.join(' und ')} liegen gleichauf.` : `Zu deinen Gewichten passt <b>${sieger[0]}</b> am besten.`}</p>`; }
  $('krit').onchange = e => { g[e.target.dataset.g] = +e.target.value; messenger(); }; A.wahl($('f3'), D.F3);
  // ---------- 4 Feed ----------
  let w, verlauf, posts, empf = true; const neu = () => { w = D.gewichte(); verlauf = []; posts = D.runde(w, empf); };
  function feed() {
    $('posts').innerHTML = posts.map((p, i) => `<button type="button" class="di-p" data-p="${i}"><small>${p.thema}</small>${p.titel}</button>`).join(''); const l = verlauf.slice(-6).flat(), T = Object.keys(D.THEMEN), n = t => l.filter(x => x === t).length;
    $('statistik').innerHTML = `<h3>Deine letzten ${l.length} Beiträge</h3>${l.length ? T.map(t => `<div class="mi-b"><span>${t}</span><div><i class="${n(t) === Math.max(...T.map(n)) ? 'an' : ''}" style="width:${n(t) / l.length * 100}%"></i></div><b>${n(t)}</b></div>`).join('') : '<p class="muted">Tippe auf einen Beitrag, der dich interessiert.</p>'}`; $('runden').textContent = `${verlauf.length} ${verlauf.length === 1 ? 'Runde' : 'Runden'}`;
  }
  const weiter = t => { if (t) D.klick(w, t); verlauf.push(posts.map(p => p.thema)); posts = D.runde(w, empf); };
  $('posts').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; weiter(posts[+b.dataset.p].thema); feed(); $('posts').querySelector('[data-p="0"]').focus({ preventScroll: true }); };
  $('nichts').onclick = () => { weiter(); feed(); }; $('empf').onchange = e => { empf = e.target.checked; neu(); feed(); }; $('fneu').onclick = () => { neu(); feed(); };
  $('auto').onclick = () => { for (let i = 0; i < 10; i++) { const p = posts.find(x => x.thema === 'Tiere'); weiter(p && 'Tiere'); } feed(); }; A.wahl($('f4'), D.F4);
  A.text($('regeln'), { id: 'reg', name: 'Meine drei Regeln für den Umgang mit Messengern und Netzwerken', start: '1. Bevor ich ein Foto poste, …', liste: ['eine Regel schützt meine eigenen Daten', 'eine Regel schützt die Daten anderer', 'eine Regel betrifft meine Zeit oder Aufmerksamkeit', 'ich kann jede Regel begründen'] });
  neu(); profil(); nachricht(); messenger(); feed(); LernLab.di = { D, s, st }; reiter('reiter', () => {});
})();
