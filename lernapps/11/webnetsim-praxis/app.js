// Praxisphase mit WebNetSim2: Auftragskarten je Rolle (Adresse ?rolle=haushalt|provider|anbieter), Beobachtungsbogen zum Ausfüllen oder Drucken, Auswertung. Es wird nichts gespeichert und nichts gesendet.
(() => {
  const { $, reiter, auftraege } = LernLab.labor, W = LernLab.wns, R = W.ROLLEN, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); let rolle = new URLSearchParams(location.search).get('rolle'); if (!Object.hasOwn(R, rolle || '')) rolle = 'haushalt';
  LernLab.teilenUrl = () => location.href.split(/[?#]/)[0].replace(/index\.html$/, '') + '?rolle=' + rolle;

  $('karten').innerHTML = Object.entries(R).map(([id, r]) => `<div class="wn-rolle" data-r="${id}"><h3>${r.n}</h3><p>${esc(r.kurz)}</p><div class="wn-karten">${r.karten.map((k, i) => `<article class="wn-karte"><h4><span>Karte ${i + 1}</span> ${esc(k.t)}</h4><p class="muted">Du brauchst: ${esc(k.braucht)}.</p><ul class="wn-tun">${k.tun.map((t, j) => `<li><label><input type="checkbox" id="${id}${i}${j}"> <span>${esc(t)}</span></label></li>`).join('')}</ul><p><b>Beobachte:</b></p><ul>${k.sieh.map(s => `<li>${esc(s)}</li>`).join('')}</ul>${k.zusatz ? `<p><b>Zusatz:</b> ${esc(k.zusatz)}</p>` : ''}</article>`).join('')}</div></div>`).join('');
  const zeigeRolle = () => { $('rollen').querySelectorAll('[data-w]').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === rolle)); $('karten').querySelectorAll('[data-r]').forEach(d => { d.hidden = d.dataset.r !== rolle; }); };
  $('rollen').onclick = e => { const b = e.target.closest('[data-w]'); if (b) { rolle = b.dataset.w; zeigeRolle(); } };

  $('bogen').innerHTML = W.BOGEN.map(([t, a, sp, n], b) => `<section class="wn-teil"><h3>${esc(t)}</h3><p>${esc(a)}</p><div class="wn-tab"><table class="tabelle"><thead><tr>${sp.map(s => `<th scope="col">${esc(s)}</th>`).join('')}</tr></thead><tbody>${Array.from({ length: n }, (_, z) => `<tr>${sp.map((s, k) => `<td><input type="text" maxlength="80" autocomplete="off" aria-label="${esc(t)}, Zeile ${z + 1}: ${esc(s)}" id="b${b}${z}${k}"></td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`).join('') + `<section class="wn-teil"><h3>Der Weg einer Anfrage</h3><p>Beschreibe oder zeichne alle Stationen vom Computer eines Haushalts bis zu einem Webserver bei einem anderen Provider.</p><label class="visually-hidden" for="bweg">Weg einer Anfrage</label><textarea id="bweg" rows="4" maxlength="600"></textarea></section>`;

  auftraege($('fragen'), W.FRAGEN);
  $('schichten').innerHTML = `<div class="wn-tab"><table class="tabelle"><thead><tr><th scope="col">Das hast du gemacht</th><th scope="col">Das steckt dahinter</th><th scope="col">Zuständig ist</th></tr></thead><tbody>${W.SCHICHTEN.map(z => `<tr>${z.map((x, i) => `<td>${i === 2 ? `<b>${esc(x)}</b>` : esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

  const teile = () => { const n = Math.round(+$('anzahl').value), v = n >= 3 && n <= 60 ? W.verteile(n) : null; $('verteilung').textContent = v ? `${v.provider} Provider, ${v.anbieter} Website-Anbieter, ${v.haushalt} ${v.haushalt === 1 ? 'Haushalt' : 'Haushalte'}` : 'Gib eine Zahl von 3 bis 60 ein.'; }; $('anzahl').oninput = teile; teile();
  // Drucken: alle Karten (je Rolle eine Seite) oder der Bogen
  $('druckKarten').onclick = () => { const l = $('karten').querySelectorAll('[data-r]'); l.forEach(d => { d.hidden = false; }); window.print(); zeigeRolle(); };
  $('druckBogen').onclick = () => window.print();
  zeigeRolle(); reiter('reiter', () => {});
})();
