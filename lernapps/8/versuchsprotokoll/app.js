(() => {
  const $ = s => document.querySelector(s), mount = $('#app');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const abs = s => esc(s).replace(/\n/g, '<br>');
  const SC = LernLab.schaltbild, DG = LernLab.diagramm, TC = LernLab.textcheck;
  const KEY = 'lernlab:versuchsprotokoll:' + location.pathname, ROUTEN = ['fragestellung', 'sicherheit', 'aufbau', 'messwerte', 'auswertung', 'protokoll'];
  const OPT = { A: 'Amperemeter', V: 'Voltmeter', R: 'Widerstand', Lampe: 'Glühlampe' };
  const zahl = s => { const v = parseFloat(String(s).replace(',', '.')); return Number.isFinite(v) ? v : null; };
  const sig = (v, n = 3) => Number.isFinite(v) ? String(+v.toPrecision(n)).replace('.', ',') : '–';
  let D, st;
  const neuV = () => ({ frage: '', verm: '', mat: {}, sich: {}, luecke: {}, tab: {}, beob: '', ausw: '', fehler: '', fazit: '' });
  const load = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.ver === 1) return o; } catch (e) { /* ohne Speicher weiterarbeiten */ } return { ver: 1, v: 0, name: '', d: {} }; };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* ignorieren */ } };
  const V = () => D.versuche[st.v], S = () => (st.d[V().id] = st.d[V().id] || neuV());

  // ---------- Messtabellen ----------
  const zeilen = m => { const s = S(); if (!s.tab[m.id]) s.tab[m.id] = Array.from({ length: m.zeilen }, (_, i) => m.spalten.map((_, j) => j === 0 && m.vorgabe[i] ? String(m.vorgabe[i][0]).replace('.', ',') : '')); return s.tab[m.id]; };
  const voll = (m, r) => (m.art === 'kennlinie' ? r.slice(0, 2) : r).every(c => zahl(c) !== null);
  const nVoll = m => zeilen(m).filter(r => voll(m, r)).length;
  const REC = {
    kennlinie: { name: 'R = U/I in Ω', f: r => { const u = zahl(r[0]), i = zahl(r[1]); return u !== null && i !== null && i > 0 ? sig(u / i) : ''; } },
    reihe: { name: 'U₁ + U₂ in V', f: r => { const a = zahl(r[4]), b = zahl(r[5]); return a !== null && b !== null ? sig(a + b) : ''; } },
    parallel: { name: 'I₁ + I₂ in A', f: r => { const a = zahl(r[1]), b = zahl(r[2]); return a !== null && b !== null ? sig(a + b) : ''; } }
  };
  const PRUEF = {   // Plausibilität der Messwerte: [{ok, text}]
    kennlinie: rows => { const out = [], v = rows.map((r, i) => ({ i: i + 1, u: zahl(r[0]), I: zahl(r[1]) })).filter(x => x.u !== null && x.I !== null);
      v.forEach((x, k) => { if (x.I <= 0) out.push({ ok: false, text: `Zeile ${x.i}: Die Stromstärke muss größer als 0 sein.` }); if (x.I > 1.5) out.push({ ok: false, text: `Zeile ${x.i}: ${sig(x.I)} A ist hier ungewöhnlich groß. Prüfe die Einheit (A, nicht mA).` });
        if (k && x.u > v[k - 1].u && x.I < v[k - 1].I) out.push({ ok: false, text: `Zeile ${x.i}: Die Spannung ist größer als in der Zeile davor, die Stromstärke aber kleiner. Prüfe diese Messung.` }); });
      if (v.length >= 2 && !out.length) out.push({ ok: true, text: 'Die Stromstärke wächst mit der Spannung. Das passt zu einer Kennlinie.' }); return out; },
    reihe: rows => rows.flatMap((r, i) => { const n = r.map(zahl); if (n.some(x => x === null)) return []; const [u, i1, i2, i3, u1, u2] = n, m = (i1 + i2 + i3) / 3, gleich = m > 0 && Math.max(i1, i2, i3) - Math.min(i1, i2, i3) <= 0.1 * m, sum = u > 0 && Math.abs(u1 + u2 - u) <= 0.1 * u;
      return [{ ok: gleich, text: `Zeile ${i + 1}: ${gleich ? 'Die drei Stromstärken sind im Rahmen der Messgenauigkeit gleich.' : 'Die drei Stromstärken weichen stark voneinander ab. Prüfe Ablesen und Messbereich.'}` }, { ok: sum, text: `Zeile ${i + 1}: ${sum ? 'U₁ + U₂ stimmt mit der Spannung am Netzgerät überein.' : 'U₁ + U₂ weicht stark von der Spannung am Netzgerät ab. Prüfe die Messung.'}` }]; }),
    parallel: rows => rows.flatMap((r, i) => { const n = r.map(zahl); if (n.some(x => x === null)) return []; const [u, i1, i2, ig, u1, u2] = n, sum = ig > 0 && Math.abs(i1 + i2 - ig) <= 0.1 * ig, gl = u > 0 && Math.max(Math.abs(u1 - u), Math.abs(u2 - u)) <= 0.1 * u;
      return [{ ok: sum, text: `Zeile ${i + 1}: ${sum ? 'I₁ + I₂ stimmt mit I_ges überein.' : 'I₁ + I₂ weicht stark von I_ges ab. Prüfe die Messung.'}` }, { ok: gl, text: `Zeile ${i + 1}: ${gl ? 'An beiden Widerständen liegt die Spannung des Netzgeräts an.' : 'U₁ und U₂ weichen stark von der Spannung am Netzgerät ab. Prüfe die Messung.'}` }]; })
  };
  const pruefHtml = m => { const l = PRUEF[m.art](zeilen(m)); return l.length ? `<ul class="pruef">${l.map(x => `<li class="${x.ok ? 'ok' : 'nok'}"><span class="badge" aria-hidden="true">${x.ok ? '✓' : '!'}</span><div><p>${esc(x.text)}</p></div></li>`).join('')}</ul>` : ''; };
  const tabelle = (m, edit) => `<div class="tabwrap"><table class="tabelle messtabelle"><caption>${esc(m.titel)}</caption><thead><tr><th scope="col">Nr.</th>${m.spalten.map(c => `<th scope="col">${esc(c)}</th>`).join('')}<th scope="col">${esc(REC[m.art].name)}</th></tr></thead><tbody>${zeilen(m).map((r, i) => `<tr><th scope="row">${i + 1}</th>${r.map((c, j) => `<td>${edit ? `<input data-m="${m.id}" data-i="${i}" data-j="${j}" inputmode="decimal" autocomplete="off" aria-label="${esc(m.spalten[j])}, Zeile ${i + 1}" value="${esc(c)}">` : esc(c)}</td>`).join('')}<td id="${edit ? 'rc' : 'rs'}-${m.id}-${i}">${REC[m.art].f(r)}</td></tr>`).join('')}</tbody></table></div>`;

  // ---------- Diagramm ----------
  const skala = max => { const roh = Math.max(max, 1e-9) / 5, pot = 10 ** Math.floor(Math.log10(roh)), n = roh / pot, mant = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10, s = mant * pot;
    return { s, m: s / (mant === 2 ? 4 : mant === 5 ? 5 : 2), max: +(Math.max(s, Math.ceil(max / s - 1e-9) * s)).toPrecision(10) }; };
  const diagramm = () => {
    const gr = V().messreihen.filter(m => m.art === 'kennlinie').map(m => ({ name: m.name, farbe: m.farbe, form: m.form, punkte: zeilen(m).filter(r => voll(m, r)).map(r => [zahl(r[0]), zahl(r[1])]).filter(p => p[0] >= 0 && p[1] >= 0) })), alle = gr.flatMap(g => g.punkte);
    if (alle.length < 2) return '<p class="muted">Sobald du mindestens zwei Messwertpaare eingetragen hast, erscheint hier dein Diagramm.</p>';
    const x = skala(Math.max(...alle.map(p => p[0]))), y = skala(Math.max(...alle.map(p => p[1])));
    return DG.svg({ xmax: x.max, ymax: y.max, xs: x.s, ys: y.s, xm: x.m, ym: y.m, gruppen: gr.filter(g => g.punkte.length) });
  };

  // ---------- Schaltbild mit Lücken ----------
  const wahl = (a, id) => S().luecke[a.id + ':' + id];
  const fuelle = (a, b) => b.typ === 'L' ? (wahl(a, b.id) ? { typ: wahl(a, b.id), name: 'R' } : { typ: 'L', nr: a.luecken.findIndex(l => l.id === b.id) + 1 }) : b.kinder ? { typ: b.typ, kinder: b.kinder.map(k => fuelle(a, k)) } : b;
  const bild = a => SC.svg(fuelle(a, a.baum), { quelle: a.quelle });
  const lueckeOk = (a, l) => l.richtig.includes(wahl(a, l.id));
  const GUT = { A: 'Ein Amperemeter misst die Stromstärke und wird in Reihe geschaltet.', V: 'Ein Voltmeter misst die Spannung und wird parallel zum Bauteil geschaltet.', R: 'Hier sitzt das untersuchte Bauteil.', Lampe: 'Hier sitzt das untersuchte Bauteil.' };

  // ---------- Hinweise zu Frage und Vermutung ----------
  const frageHinweise = t => { t = t.trim(); if (!t) return ''; const g = V().groessen.filter(x => TC.norm(t).includes(TC.norm(x))).length, l = [];
    if (!t.includes('?')) l.push('Eine Fragestellung ist eine Frage. Beende sie mit einem Fragezeichen.'); if (g < 2) l.push(`Nenne in der Frage mindestens zwei Größen, zum Beispiel: ${V().groessen.slice(0, 3).join(', ')}.`);
    return l.length ? l.map(x => `<p class="feedback nok">${esc(x)}</p>`).join('') : '<p class="feedback ok">Gute Fragestellung: Sie ist eine Frage und nennt die Größen, um die es geht.</p>'; };
  const vermHinweise = t => { t = t.trim(); if (!t) return ''; const n = TC.norm(t), l = [];
    if (!/\b(weil|da|denn)\b/.test(n)) l.push('Begründe deine Vermutung, zum Beispiel mit „weil …“.'); if (!V().groessen.some(x => n.includes(TC.norm(x)))) l.push('Nenne die Größen, um die es geht.');
    return l.length ? l.map(x => `<p class="feedback nok">${esc(x)}</p>`).join('') : '<p class="feedback ok">Deine Vermutung ist begründet und nennt die Größen.</p>'; };

  const bausteine = (feld, liste) => `<ul class="chips baust" aria-label="Satzbausteine"><li>Satzbausteine:</li>${liste.map(t => `<li><button type="button" class="baustein" data-f="${feld}">${esc(t)}</button></li>`).join('')}</ul>`;
  const grow = t => { t.style.height = 'auto'; t.style.height = Math.max(t.scrollHeight + 2, 110) + 'px'; };
  const bindText = (id, key, extra) => { const t = $('#' + id); t.value = S()[key] || ''; grow(t); t.oninput = () => { S()[key] = t.value; save(); grow(t); if (extra) extra(t.value); }; if (extra) extra(t.value);
    document.querySelectorAll(`.baustein[data-f="${id}"]`).forEach(b => { b.onclick = () => { t.value = (t.value && !/\s$/.test(t.value) ? t.value + ' ' : t.value) + b.textContent.replace(/…$/, ''); t.focus(); t.dispatchEvent(new Event('input')); }; }); };
  const feld = (id, label, liste, ph, rows = 4) => `<div class="karte"><div class="fk-kopf"><label for="${id}">${label}</label></div><textarea id="${id}" rows="${rows}" placeholder="${esc(ph || '')}"></textarea>${liste ? bausteine(id, liste) : ''}<div id="${id}-h" aria-live="polite"></div></div>`;

  // ---------- Aussagen-Check ----------
  const pruefErgebnis = r => {
    const li = (cls, badge, titel, text) => `<li class="${cls}"><span class="badge" aria-hidden="true">${badge}</span><div><p class="pr-status"><strong>${esc(titel)}</strong></p>${text}</div></li>`;
    const ok = r.aussagen.filter(a => a.status === 'ok'), off = r.aussagen.filter(a => a.status !== 'ok');
    return `<ul class="pruef">${ok.map(a => li('ok', '✓', a.titel, `<p>${esc(a.lob)}</p>`)).join('')}${off.map(a => li('nok', '?', a.titel, a.teile.filter(t => t.ok).map(t => `<p>✓ ${esc(t.lob)}</p>`).join('') + a.teile.filter(t => !t.ok).map(t => `<p>${esc(t.frage)}</p>`).join(''))).join('')}${r.zusaetze.map(z => li(z.ok ? 'ok' : 'nok', z.ok ? '✓' : '+', z.titel, `<p>${esc(z.ok ? z.lob : z.frage)}</p>`)).join('')}</ul>` +
      (r.hinweise.length ? `<div class="hint"><strong>Prüfe diese Aussage:</strong><ul>${r.hinweise.map(h => `<li>${esc(h)}</li>`).join('')}</ul></div>` : '');
  };

  const offen = () => { const s = S(), v = V(), o = [];
    if (!s.frage.trim()) o.push('Fragestellung'); if (!s.verm.trim()) o.push('Vermutung'); if (v.sicherheit.some((_, i) => !s.sich[i])) o.push('Sicherheit: nicht alle Aussagen beurteilt');
    v.aufbauten.forEach(a => { if (a.luecken.some(l => !lueckeOk(a, l))) o.push(`Aufbau: „${a.titel}“ noch nicht vollständig richtig`); });
    v.messreihen.forEach(m => { if (nVoll(m) < m.min) o.push(`Messwerte: mindestens ${m.min} vollständige Zeilen in „${m.titel}“`); });
    if (!s.ausw.trim()) o.push('Auswertung'); if (!s.fazit.trim()) o.push('Ergebnis (Fazit)'); return o; };
  const regeln = () => V().sicherheit.filter((x, i) => S().sich[i] && (S().sich[i] === 'ja') === x.richtig).map(x => x.regel);

  const steps = [{
    name: 'Fragestellung',
    html: () => `<p class="eyebrow">Schritt 1 von 6</p><h2>Fragestellung und Vermutung</h2>
      <fieldset class="vauswahl"><legend>Welchen Versuch protokollierst du?</legend>${D.versuche.map((v, i) => `<label class="check"><input type="radio" name="v" value="${i}"${i === st.v ? ' checked' : ''}><span><strong>${esc(v.name)}</strong> – ${esc(v.kurz)}</span></label>`).join('')}</fieldset>
      <p>${esc(V().auftrag)}</p>` + feld('frage', 'Meine Fragestellung', V().frageBausteine, 'Welche Frage soll der Versuch beantworten?', 3) + feld('verm', 'Meine Vermutung', V().vermutungBausteine, 'Was erwartest du, und warum?', 3),
    bind() {
      document.querySelectorAll('input[name="v"]').forEach(r => { r.onchange = () => { st.v = +r.value; save(); render(); }; });
      bindText('frage', 'frage', t => { $('#frage-h').innerHTML = frageHinweise(t); }); bindText('verm', 'verm', t => { $('#verm-h').innerHTML = vermHinweise(t); });
    }
  }, {
    name: 'Sicherheit',
    html: () => `<p class="eyebrow">Schritt 2 von 6</p><h2>Material und Sicherheit</h2><h3>Material</h3><ul class="karten">${V().material.map((m, i) => `<li class="karte"><label class="check"><input type="checkbox" data-mat="${i}"><span>${esc(m)}</span></label></li>`).join('')}</ul>
      <h3>Sicherheit</h3><p>Entscheide bei jeder Aussage, ob sie stimmt. Du bekommst sofort eine Rückmeldung.</p><div class="karten">${V().sicherheit.map((x, i) => `<div class="karte"><p><strong>${esc(x.aussage)}</strong></p><div class="aktionen"><button type="button" class="btn ghost" data-sich="${i}" data-a="ja">Stimmt</button><button type="button" class="btn ghost" data-sich="${i}" data-a="nein">Stimmt nicht</button></div><div id="sf-${i}" aria-live="polite"></div></div>`).join('')}</div>`,
    bind() {
      V().material.forEach((_, i) => { const c = $(`[data-mat="${i}"]`); c.checked = !!S().mat[i]; c.onchange = () => { S().mat[i] = c.checked; save(); }; });
      const zeige = i => { const a = S().sich[i], x = V().sicherheit[i]; document.querySelectorAll(`[data-sich="${i}"]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.a === a));
        $('#sf-' + i).innerHTML = a ? ((a === 'ja') === x.richtig ? `<p class="feedback ok"><strong>Richtig.</strong> ${esc(x.feedback)}</p>` : `<p class="feedback nok"><strong>Nicht ganz.</strong> ${esc(x.feedback)}</p>`) : ''; };
      V().sicherheit.forEach((_, i) => { zeige(i); document.querySelectorAll(`[data-sich="${i}"]`).forEach(b => { b.onclick = () => { S().sich[i] = b.dataset.a; save(); zeige(i); }; }); });
    }
  }, {
    name: 'Aufbau',
    html: () => `<p class="eyebrow">Schritt 3 von 6</p><h2>Aufbau</h2><p>Ergänze im Schaltbild die fehlenden Teile. Achte darauf, wie jedes Teil angeschlossen ist: in Reihe oder parallel. Du bekommst nach jeder Auswahl eine Rückmeldung.</p>` + V().aufbauten.map(a => `<div class="karte"><h3>${esc(a.titel)}</h3><figure class="schaltbild" id="fig-${a.id}" aria-label="${esc(a.beschreibung)}"></figure>
      ${a.luecken.map((l, i) => `<div class="field"><label for="s-${a.id}-${l.id}">Lücke ${i + 1}: ${esc(l.ort)}</label><select id="s-${a.id}-${l.id}"><option value="">– wählen –</option>${Object.entries(OPT).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select><p id="r-${a.id}-${l.id}" aria-live="polite"></p><details><summary>Tipp</summary><p>${esc(l.tipp)}</p></details></div>`).join('')}<p class="pr-summe" id="sum-${a.id}"></p></div>`).join(''),
    bind() {
      V().aufbauten.forEach(a => { const aktual = () => { $('#fig-' + a.id).innerHTML = bild(a); $('#sum-' + a.id).innerHTML = `<strong>${a.luecken.filter(l => lueckeOk(a, l)).length} von ${a.luecken.length}</strong> Lücken richtig.`;
          a.luecken.forEach(l => { const w = wahl(a, l.id); $(`#r-${a.id}-${l.id}`).innerHTML = !w ? '' : lueckeOk(a, l) ? `<span class="feedback ok"><strong>Richtig.</strong> ${esc(GUT[w])}</span>` : `<span class="feedback nok"><strong>Noch nicht.</strong> ${esc((l.falsch || {})[w] || 'Das passt hier nicht.')}</span>`; }); };
        a.luecken.forEach(l => { const s = $(`#s-${a.id}-${l.id}`); s.value = wahl(a, l.id) || ''; s.onchange = () => { S().luecke[a.id + ':' + l.id] = s.value; save(); aktual(); }; }); aktual(); });
    }
  }, {
    name: 'Messwerte',
    html: () => `<p class="eyebrow">Schritt 4 von 6</p><h2>Durchführung und Messwerte</h2><p>Führe den Versuch durch und trage deine Messwerte ein. Zahlen schreibst du mit Komma, zum Beispiel 0,12.</p>
      <div class="karte"><div class="fk-kopf"><label for="beob">${esc(V().beobachtung.label)}</label></div><textarea id="beob" rows="3" placeholder="${esc(V().beobachtung.platzhalter)}"></textarea></div>
      ${V().messreihen.map(m => `<div class="karte">${tabelle(m, true)}<div id="pc-${m.id}" aria-live="polite"></div>${m.art === 'kennlinie' ? `<div class="aktionen"><button type="button" class="btn ghost" data-add="${m.id}">Zeile hinzufügen</button></div>` : ''}</div>`).join('')}
      <p class="hint">${esc(V().genauigkeit)}</p>`,
    bind() {
      bindText('beob', 'beob');
      V().messreihen.forEach(m => { const aktual = () => { zeilen(m).forEach((r, i) => { const c = $(`#rc-${m.id}-${i}`); if (c) c.textContent = REC[m.art].f(r); }); $('#pc-' + m.id).innerHTML = pruefHtml(m); };
        document.querySelectorAll(`input[data-m="${m.id}"]`).forEach(inp => { inp.oninput = () => { zeilen(m)[+inp.dataset.i][+inp.dataset.j] = inp.value; save(); aktual(); }; }); aktual();
        const add = document.querySelector(`[data-add="${m.id}"]`); if (add) add.onclick = () => { if (zeilen(m).length < 14) { zeilen(m).push(m.spalten.map(() => '')); save(); render(); } }; });
    }
  }, {
    name: 'Auswertung',
    html: () => `<p class="eyebrow">Schritt 5 von 6</p><h2>Auswertung</h2><p>${esc(V().auswertungHinweis).replace(/\$([^$]+)\$/g, '$1')}</p>
      ${V().messreihen.some(m => m.art === 'kennlinie') ? `<h3>Diagramm</h3><figure class="diagramm" id="dia" aria-label="Diagramm mit den Messpunkten"></figure>` : ''}
      ${V().messreihen.map(m => `<div class="karte">${tabelle(m, false)}</div>`).join('')}
      ${feld('ausw', 'Auswertung: Beschreibe und deute deine Messwerte', V().auswertungBausteine, 'Was zeigen deine Messwerte?', 6)}
      ${feld('fehler', 'Fehlerbetrachtung: Wie genau sind deine Messwerte?', V().fehlerBausteine, 'Woher können Abweichungen kommen?', 3)}
      ${feld('fazit', 'Ergebnis: Beantworte deine Fragestellung', V().fazitBausteine, 'Was hast du herausgefunden? Stimmte deine Vermutung?', 4)}
      <div class="aktionen"><button class="btn" type="button" id="pruefen">Meine Texte prüfen</button></div><div id="pruefErg" aria-live="polite"></div>`,
    bind() {
      const dia = $('#dia'); if (dia) dia.innerHTML = diagramm();
      bindText('ausw', 'ausw'); bindText('fehler', 'fehler'); bindText('fazit', 'fazit');
      $('#pruefen').onclick = () => { const s = S(), t = [s.ausw, s.fehler, s.fazit].join('\n'); $('#pruefErg').innerHTML = t.trim() ? pruefErgebnis(TC.pruefe(t, V().pruefung)) : '<p class="feedback nok">Schreibe zuerst deine Texte.</p>'; };
    }
  }, {
    name: 'Protokoll',
    html: () => { const o = offen(), s = S(), v = V(); return `<p class="eyebrow">Schritt 6 von 6</p><h2>Protokoll</h2>
      ${o.length ? `<div class="hint noprint"><strong>Noch offen:</strong><ul>${o.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '<p class="feedback ok noprint">Alles bearbeitet. Du kannst das Protokoll drucken oder als PDF speichern.</p>'}
      <div class="field noprint"><label for="name">Dein Name</label><input id="name" type="text" autocomplete="off" placeholder="Vor- und Nachname"></div>
      <div class="ergebnis"><h3>${esc(v.titel)}</h3><p id="nameAus"></p>
      <h4>1 Fragestellung</h4><p>${abs(s.frage.trim()) || '<span class="muted">Noch keine Fragestellung.</span>'}</p>
      <h4>2 Vermutung</h4><p>${abs(s.verm.trim()) || '<span class="muted">Noch keine Vermutung.</span>'}</p>
      <h4>3 Material</h4><ul>${v.material.filter((_, i) => s.mat[i]).map(m => `<li>${esc(m)}</li>`).join('') || '<li class="muted">Nichts abgehakt.</li>'}</ul>
      <h4>4 Sicherheit</h4><ul>${regeln().map(r => `<li>${esc(r)}</li>`).join('') || '<li class="muted">Noch keine Sicherheitsregel beurteilt.</li>'}</ul>
      <h4>5 Aufbau</h4>${v.aufbauten.map(a => `<h5>${esc(a.titel)}</h5><figure class="schaltbild">${bild(a)}</figure>`).join('')}
      <h4>6 Durchführung und Messwerte</h4>${s.beob.trim() ? `<p><strong>Beobachtungen:</strong> ${abs(s.beob.trim())}</p>` : ''}${v.messreihen.map(m => tabelle(m, false)).join('')}
      <h4>7 Auswertung</h4>${v.messreihen.some(m => m.art === 'kennlinie') ? `<figure class="diagramm">${diagramm()}</figure>` : ''}<p>${abs(s.ausw.trim()) || '<span class="muted">Noch keine Auswertung.</span>'}</p>
      <h4>8 Fehlerbetrachtung</h4><p>${abs(s.fehler.trim()) || '<span class="muted">Noch keine Fehlerbetrachtung.</span>'}</p>
      <h4>9 Ergebnis</h4><p>${abs(s.fazit.trim()) || '<span class="muted">Noch kein Ergebnis.</span>'}</p></div>
      <div class="aktionen noprint"><button class="btn" type="button" id="druck">Drucken oder als PDF speichern</button><button class="btn ghost" type="button" id="kopie">Text kopieren</button><span class="muted" id="kopiert" aria-live="polite"></span></div>`; },
    bind() {
      const n = $('#name'); n.value = st.name; const z = () => { $('#nameAus').textContent = st.name ? 'Name: ' + st.name : ''; }; z(); n.oninput = () => { st.name = n.value; save(); z(); };
      $('#druck').onclick = () => print();
      $('#kopie').onclick = async () => { const s = S(), v = V(), tab = m => `${m.titel}\n${m.spalten.concat(REC[m.art].name).join(' | ')}\n${zeilen(m).map(r => r.concat(REC[m.art].f(r)).join(' | ')).join('\n')}`;
        const t = [v.titel, st.name ? 'Name: ' + st.name : '', '1 Fragestellung\n' + s.frage.trim(), '2 Vermutung\n' + s.verm.trim(), '3 Material\n' + v.material.filter((_, i) => s.mat[i]).join('\n'), '4 Sicherheit\n' + regeln().join('\n'),
          '5 Aufbau\n' + v.aufbauten.map(a => `${a.titel}: ${a.beschreibung}`).join('\n'), '6 Durchführung und Messwerte\n' + (s.beob.trim() ? 'Beobachtungen: ' + s.beob.trim() + '\n\n' : '') + v.messreihen.map(tab).join('\n\n'), '7 Auswertung\n' + s.ausw.trim(), '8 Fehlerbetrachtung\n' + s.fehler.trim(), '9 Ergebnis\n' + s.fazit.trim()].filter(Boolean).join('\n\n');
        try { await navigator.clipboard.writeText(t); $('#kopiert').textContent = 'Kopiert.'; } catch (e) { $('#kopiert').textContent = 'Kopieren nicht möglich. Markiere den Text und kopiere ihn von Hand.'; } };
    }
  }];

  function render(fokus) {
    const nr = Math.max(0, ROUTEN.indexOf(location.hash.slice(1))), s = steps[nr], link = (i, cls, text) => `<a class="${cls}" href="#${ROUTEN[i]}">${text}</a>`;
    mount.innerHTML = `<nav class="schritte" aria-label="Arbeitsschritte">${steps.map((x, i) => `<a class="schritt" href="#${ROUTEN[i]}"${i === nr ? ' aria-current="step"' : ''}><span class="nr" aria-hidden="true">${i + 1}</span><span>${x.name}</span></a>`).join('')}</nav>` + s.html() +
      `<div class="nav-unten">${nr > 0 ? link(nr - 1, 'btn ghost', 'Zurück') : '<span></span>'}${nr < steps.length - 1 ? link(nr + 1, 'btn', 'Weiter') : '<span></span>'}</div>`;
    s.bind();
    if (fokus) { const h = mount.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } if (mount.scrollIntoView) mount.scrollIntoView(); }
  }
  fetch('daten.json').then(r => r.json()).then(d => { D = d; st = load(); if (!D.versuche[st.v]) st.v = 0; addEventListener('hashchange', () => render(true)); render(); })
    .catch(() => { mount.innerHTML = '<p class="feedback nok">Die Daten konnten nicht geladen werden. Lade die Seite neu.</p>'; });
})();
