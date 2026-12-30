// Zugriffsrechte auf eine Tabelle: wer darf welche Spalten und welche Zeilen lesen oder ändern? Rechenkern läuft auch in Node.
// modell M: {tab: {name, spalten: [{n, typ, t: Name im Text, sens?}], zeilen}, rollen: [{id, name, aufgabe, bereiche: [[id, Text, [Zeilennummern]], …] klein nach groß, braucht: {z, s: {spalte: 1 lesen | 2 lesen und ändern}}, warum?: {spalte: Text}}]}
// rechte R: {rolle: {z: Bereich, s: {spalte: 0 | 1 | 2}}}   ·   Spalten mit pk sind Nummern ohne eigenes Recht
(() => {
  const STUFE = ['kein Zugriff', 'lesen', 'lesen und ändern'], spalten = M => M.tab.spalten.filter(c => !c.pk), rolle = (M, id) => M.rollen.find(r => r.id === id);
  const alles = M => Object.fromEntries(M.rollen.map(r => [r.id, { z: r.bereiche[r.bereiche.length - 1][0], s: Object.fromEntries(spalten(M).map(c => [c.n, 2])) }]));
  const muster = M => Object.fromEntries(M.rollen.map(r => [r.id, { z: r.braucht.z, s: Object.fromEntries(spalten(M).map(c => [c.n, r.braucht.s[c.n] || 0])) }]));
  const zeilen = (M, R, id) => Object.values(R[id].s).some(Boolean) ? rolle(M, id).bereiche.find(b => b[0] === R[id].z)[2] : [];
  function maengel(M, R, id) {
    const r = rolle(M, id), h = R[id], L = [];
    for (const c of spalten(M)) { const ist = h.s[c.n], soll = r.braucht.s[c.n] || 0, w = r.warum && r.warum[c.n]; if (ist < soll) L.push({ art: 'fehlt', spalte: c.n, t: `<b>${c.t}</b>: ${soll === 2 ? ist ? 'Ändern ist für die Aufgaben nötig.' : 'Lesen und Ändern sind für die Aufgaben nötig.' : 'Lesen ist für die Aufgaben nötig.'}` });
      if (ist > soll) L.push({ art: 'zuviel', spalte: c.n, t: `<b>${c.t}</b>: ${soll ? 'Lesen genügt.' : 'Dieser Zugriff ist für die Aufgaben nicht nötig.'}${w ? ' ' + w : ''}` }); }
    if (Object.values(h.s).some(Boolean) && Object.keys(r.braucht.s).length) { const i = b => r.bereiche.findIndex(x => x[0] === b), d = i(h.z) - i(r.braucht.z); if (d) L.push({ art: d < 0 ? 'fehlt' : 'zuviel', spalte: null, t: `<b>Zeilen</b>: ${d < 0 ? 'Der Bereich ist zu klein für die Aufgaben.' : 'Ein kleinerer Bereich genügt.'}` }); }
    return L;
  }
  // Was sieht und verändert jemand, der das Passwort dieser Rolle hat?
  function schaden(M, R, id) { const z = zeilen(M, R, id), s = spalten(M), les = s.filter(c => R[id].s[c.n] > 0), aen = s.filter(c => R[id].s[c.n] > 1); return { personen: z.length, lesbar: z.length * les.length, aenderbar: z.length * aen.length, sensibel: z.length * les.filter(c => c.sens).length, gesamt: M.tab.zeilen.length * s.length }; }
  function lies(M, x) { const R = alles(M); try { for (const r of M.rollen) { const h = x[r.id]; if (r.bereiche.some(b => b[0] === h.z)) R[r.id].z = h.z; for (const c of spalten(M)) if ([0, 1, 2].includes(h.s[c.n])) R[r.id].s[c.n] = h.s[c.n]; } } catch { return null; } return R; }

  // Oberfläche: Rolle wählen, Rechte setzen, daneben die Sicht nach dem Einloggen
  function editor(el, M, R, cb = () => {}) {
    let id = M.rollen[0].id, geprueft = false;
    const sicht = () => { const z = zeilen(M, R, id), s = M.tab.spalten.map((c, k) => [c, k]).filter(([c]) => c.pk || R[id].s[c.n]); return z.length ? LernLab.sql.tabelle(s.map(x => x[0]), z.map(i => s.map(([, k]) => M.tab.zeilen[i][k])), { titel: `Eingeloggt als ${rolle(M, id).name}`, zelle: (i, k) => R[id].s[s[k][0].n] === 2 ? 'hell' : '' }) + '<p class="muted">Hinterlegte Felder lassen sich ändern.</p>' : `<p class="meldung">${rolle(M, id).name} sieht nach dem Einloggen keine Daten.</p>`; };
    const pruefung = () => { const L = maengel(M, R, id), g = (a, t) => { const l = L.filter(x => x.art === a); return l.length ? `<p class="meldung nok"><b>${t}</b><br>${l.map(x => x.t).join('<br>')}</p>` : ''; }; return L.length ? g('fehlt', 'So klappt die Arbeit nicht:') + g('zuviel', 'Das geht zu weit:') : `<p class="meldung ok"><b>Passt.</b> ${rolle(M, id).name} kann alle Aufgaben erledigen und sieht nicht mehr als nötig.</p>`; };
    function zeig(fokus) {
      const r = rolle(M, id), gut = x => !maengel(M, R, x).length;
      el.innerHTML = `<div class="seg frei" role="group" aria-label="Rolle wählen">${M.rollen.map(x => `<button type="button" data-r="${x.id}" aria-pressed="${x.id === id}">${x.name}${geprueft && gut(x.id) ? ' ✓' : ''}</button>`).join('')}</div><p><b>Aufgabe:</b> ${r.aufgabe}</p><div class="al-zwei"><div><fieldset class="frage re-f"><legend>Welche Zeilen?</legend><div class="re-z">${r.bereiche.map(b => `<button type="button" class="btn kl${R[id].z === b[0] ? '' : ' ghost'}" data-z="${b[0]}" aria-pressed="${R[id].z === b[0]}">${b[1]}</button>`).join('')}</div></fieldset><fieldset class="frage re-f"><legend>Welche Spalten?</legend>${spalten(M).map(c => `<div class="re-s"><label for="re-${c.n}">${c.t}</label><select id="re-${c.n}" data-s="${c.n}">${STUFE.map((t, k) => `<option value="${k}"${R[id].s[c.n] === k ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`).join('')}</fieldset><div class="aktionen"><button class="btn" type="button" data-p>Rechte prüfen</button><button class="btn ghost kl" type="button" data-n>Dieser Rolle alles entziehen</button></div></div><div><div data-x="m" aria-live="polite">${geprueft ? pruefung() : ''}</div><div>${sicht()}</div></div></div>`;
      if (fokus) { const f = el.querySelector(fokus); if (f) f.focus({ preventScroll: true }); }
    }
    el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.r) { id = b.dataset.r; zeig(`[data-r="${id}"]`); } else if (b.dataset.z) { R[id].z = b.dataset.z; zeig(`[data-z="${b.dataset.z}"]`); cb(R); } else if ('p' in b.dataset) { geprueft = true; zeig('[data-p]'); cb(R, true); } else if ('n' in b.dataset) { for (const k in R[id].s) R[id].s[k] = 0; zeig('[data-n]'); cb(R); } };
    el.onchange = e => { const s = e.target.dataset.s; if (!s) return; R[id].s[s] = +e.target.value; zeig('#re-' + s); cb(R); };
    zeig(); return { zeig, waehle: x => { id = x; zeig(); }, fertig: () => M.rollen.every(r => !maengel(M, R, r.id).length) };
  }
  const A = { STUFE, alles, muster, zeilen, maengel, schaden, lies, editor, spalten }, G = typeof window !== 'undefined' ? window : globalThis; (G.LernLab = G.LernLab || {}).rechte = A; if (typeof module !== 'undefined') module.exports = A;
})();
