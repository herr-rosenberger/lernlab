// Data-Mining-Labor: Muster in Einkäufen, Vorhersagen mit Irrtümern, Fahndung in großen Datenmengen, Abwägen. Es wird nichts gespeichert.
(() => {
  const { $, reiter } = LernLab.labor, D = LernLab.mining, A = LernLab.auftrag, gz = x => Math.round(x).toLocaleString('de-DE').replace(/\./g, '\u00a0'), pz = (x, d = 0) => (x * 100).toLocaleString('de-DE', { maximumFractionDigits: d }) + ' %';
  // ---------- 1 Muster ----------
  const opt = (id, w) => { $(id).innerHTML = D.WAREN.map(x => `<option${x === w ? ' selected' : ''}>${x}</option>`).join(''); }; opt('wenn', 'Nudeln'); opt('dann', 'Tomatensoße'); const gemerkt = [];
  const balken = (t, v, k) => `<div class="mi-b"><span>${t}</span><div><i class="${k}" style="width:${v * 100}%"></i></div><b>${pz(v)}</b></div>`;
  function muster() {
    const a = $('wenn').value, b = $('dann').value; $('merken').disabled = a === b; if (a === b) { $('regel').innerHTML = '<p class="meldung">Wähle zwei verschiedene Produkte.</p>'; return; }
    const x = D.regel(a, b), u = D.urteil(a, b);
    $('regel').innerHTML = `<p>${a} liegt in <b>${x.n}</b> von ${D.KOERBE.length} Einkäufen. In <b>${x.beide}</b> davon liegt auch ${b}.</p>${balken(`${b}, wenn ${a} dabei ist`, x.anteil, 'an')}${balken(`${b} bei allen Einkäufen`, x.sonst, '')}<p class="meldung">${u === 'mehr' ? `<b>Ein Muster:</b> Wer ${a} kauft, nimmt ${b} deutlich häufiger mit als der Durchschnitt.` : u === 'weniger' ? `<b>Auch ein Muster:</b> Wer ${a} kauft, nimmt ${b} seltener mit als der Durchschnitt.` : `<b>Kein klares Muster:</b> ${b} wird mit und ohne ${a} etwa gleich oft gekauft.`}</p>`;
  }
  $('wenn').onchange = $('dann').onchange = muster;
  $('merken').onclick = () => { const a = $('wenn').value, b = $('dann').value, t = `${a} → ${b}`; if (!gemerkt.some(g => g[0] === t)) gemerkt.push([t, D.regel(a, b), D.urteil(a, b)]); gemerkt.sort((p, q) => q[1].anteil / q[1].sonst - p[1].anteil / p[1].sonst); $('liste').innerHTML = `<div class="sq-w" tabindex="0" role="region" aria-label="Gemerkte Regeln"><table class="sq-t"><caption>Gemerkte Regeln, stärkstes Muster zuerst</caption><thead><tr><th scope="col">Regel</th><th scope="col" class="r">mit</th><th scope="col" class="r">alle</th></tr></thead><tbody>${gemerkt.map(([n, x]) => `<tr><td>${n}</td><td class="r">${pz(x.anteil)}</td><td class="r">${pz(x.sonst)}</td></tr>`).join('')}</tbody></table></div>`; };
  A.wahl($('f1'), D.F1);
  // ---------- 2 Vorhersage ----------
  $('punkte').innerHTML = Object.entries(D.PUNKTE).map(([n, p]) => `<li>${n}: ${p} ${p === 1 ? 'Punkt' : 'Punkte'}</li>`).join('');
  function profil() {
    const g = +$('grenze').value, e = D.vorhersage(g); $('grenzew').textContent = `ab ${g} ${g === 1 ? 'Punkt' : 'Punkten'}`;
    $('kunden').innerHTML = D.KUNDEN.map(k => `<i class="${k.kind ? 'k' : ''}${k.p >= g ? ' t' : ''}"></i>`).join('');
    $('kunden').setAttribute('aria-label', `${e.richtig} richtig erkannt, ${e.uebersehen} übersehen, ${e.falsch} fälschlich eingestuft, ${e.ruhe} richtig nicht eingestuft`);
    $('bilanz').innerHTML = `<div class="sq-w" tabindex="0" role="region" aria-label="Bilanz der Vorhersage"><table class="sq-t"><thead><tr><th scope="col">Das Programm sagt</th><th scope="col" class="r">Kleinkind im Haushalt</th><th scope="col" class="r">kein Kleinkind</th></tr></thead><tbody><tr><td>Kleinkind</td><td class="r">${e.richtig}</td><td class="r"><b>${e.falsch} Irrtümer</b></td></tr><tr><td>kein Kleinkind</td><td class="r"><b>${e.uebersehen} übersehen</b></td><td class="r">${e.ruhe}</td></tr></tbody></table></div><p>${e.richtig + e.falsch ? `Babywerbung bekommen ${e.richtig + e.falsch} Haushalte. Bei ${e.falsch} davon liegt das Programm falsch.` : 'Niemand erreicht diese Punktzahl.'}</p>`;
  }
  $('grenze').oninput = profil; A.wahl($('f2'), D.F2);
  // ---------- 3 Fahndung ----------
  $('merk').innerHTML = D.MERKMALE.map(([k, t, p]) => `<label class="ds-c"><input type="checkbox" value="${k}"> <span>${t} <span class="muted">(${pz(p)} aller Menschen)</span></span></label>`).join('');
  function raster() { const an = [...$('merk').querySelectorAll(':checked')].map(x => x.value), x = D.raster(an); $('rasterm').innerHTML = `<p class="mi-z"><b>${gz(x.treffer)}</b> ${x.treffer === 1 ? 'unschuldige Person steht' : 'Unschuldige stehen'} auf der Liste.</p><p>Die gesuchte Person ist mit einer Wahrscheinlichkeit von <b>${pz(x.dabei)}</b> noch dabei.</p>`; }
  function kamera() {
    const x = D.kamera({ n: +$('kn').value, gesucht: 10, erkennt: .9, fehl: +$('kf').value }), r = Math.round(x.anteil * 100);
    $('kameram').innerHTML = `<p class="mi-z"><b>${gz(x.alarme)}</b> Alarme</p><div class="mi-p klein" role="img" aria-label="Von 100 Alarmen sind etwa ${r} richtig">${[...Array(100)].map((_, i) => `<i class="t${i < r ? ' k' : ''}"></i>`).join('')}</div><p><b>${gz(x.echt)}</b> Alarme treffen gesuchte Personen, <b>${gz(x.falsch)}</b> treffen Unschuldige. ${x.anteil < .005 ? 'Von 100 Alarmen ist im Schnitt nicht einmal einer richtig.' : `Von 100 Alarmen ${r === 1 ? 'ist' : 'sind'} im Schnitt etwa ${r} richtig.`}</p>`;
  }
  $('merk').onchange = raster; $('kn').onchange = $('kf').onchange = kamera; A.wahl($('f3'), D.F3);
  // ---------- 4 Abwägen ----------
  let fall = 0; const st = D.WAAGE.map(() => ({}));
  function waage() { const f = D.WAAGE[fall]; $('faelle').innerHTML = D.WAAGE.map((x, i) => `<button type="button" data-f="${i}" aria-pressed="${i === fall}">${x.titel}</button>`).join(''); $('fallt').textContent = f.t; A.waage($('waage'), f, st[fall]); }
  $('faelle').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { fall = +b.dataset.f; waage(); $('faelle').querySelector('[aria-pressed=true]').focus(); } };
  A.text($('urteil'), { id: 'urt', name: 'Deine Bewertung zu einem der drei Beispiele', start: 'Ich bewerte das Beispiel …', liste: ['mindestens eine Chance', 'mindestens ein Risiko', 'wer von einem Irrtum betroffen wäre', 'eine Folge für die ganze Gesellschaft', 'eine Bedingung, unter der ich anders urteilen würde'] });
  muster(); profil(); raster(); kamera(); waage(); LernLab.mi = { D }; reiter('reiter', () => {});
})();
