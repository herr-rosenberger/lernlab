// Stehende Wellen: 1 hin- und rücklaufende Welle, 2 Seil anregen und Gitarrensaite, 3 Luftsäule. Töne nur nach einem Klick.
(() => {
  const { $, fmt, zahl, reiter, auftraege } = LernLab.labor, K = LernLab.kreis, W = LernLab.wellen, PI2 = W.PI2, X0 = 60, X1 = 740, BX = X1 - X0;
  const druck = (id, attr, v) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[attr] === v));
  // Abspieltempo und Anhalten gelten für alle drei Abschnitte. akt ist die Animation des offenen Abschnitts.
  let akt; const tempo = () => +$('tempo').value / 100, knopf = () => { $('pause').textContent = akt.aktiv ? 'Anhalten' : 'Abspielen'; }, tempoText = () => { const v = +$('tempo').value, t = v === 100 ? 'normal' : `Zeitlupe, ${v} %`; $('tempoO').textContent = t; $('tempo').setAttribute('aria-valuetext', t); };
  $('tempo').addEventListener('input', tempoText); $('pause').onclick = () => { akt.aktiv ? akt.aus() : akt.an(); knopf(); };

  // ---------- 1 Hin und zurück: Seil 4 m, v = 2 m/s, rechts wird die Welle zurückgeworfen ----------
  const A = { t: 0, ende: 'fest' }, L0 = 4, C0 = 2;
  function bild1() {
    const lam = +$('lam').value, k = PI2 / lam, w = k * C0, px = BX / L0, fest = A.ende === 'fest', Y = [60, 150, 275], a = 30, weg = A.t * C0, rand = d => Math.max(0, Math.min(1, d / (lam / 4)));
    const hin = u => { const x = (u - X0) / px; return a * rand(weg - x) * Math.sin(w * A.t - k * x); }, rueck = u => { const x = (u - X0) / px, d = 2 * L0 - x; return (fest ? -1 : 1) * a * rand(weg - d) * Math.sin(w * A.t - k * d); };
    const fertig = weg > 2 * L0 + lam / 4, stelle = s => X1 - s * px, kn = [], ba = []; for (let m = 0; m * lam / 2 <= L0 + 1e-9; m++) (fest ? kn : ba).push(m * lam / 2); for (let m = 0; (m + .5) * lam / 2 <= L0 + 1e-9; m++) (fest ? ba : kn).push((m + .5) * lam / 2);
    let h = Y.map(y => `<path class="sw-ruhe" d="M${X0} ${y}H${X1}"/>`).join('');
    if ($('hue').checked && fertig) { const f = u => 2 * a * Math.abs(fest ? Math.sin(k * (X1 - u) / px) : Math.cos(k * (X1 - u) / px)); h += `<path class="sw-huelle" d="${W.pfad(f, X0, X1, Y[2], 240)}"/><path class="sw-huelle" d="${W.pfad(u => -f(u), X0, X1, Y[2], 240)}"/>`; }
    h += `<path class="sw-l2" d="${W.pfad(hin, X0, X1, Y[0], 240)}"/><path class="sw-l3" d="${W.pfad(rueck, X0, X1, Y[1], 240)}"/><path class="sw-l" d="${W.pfad(u => hin(u) + rueck(u), X0, X1, Y[2], 240)}"/>${K.pfeil(X0, 18, 46, 0, 'fz')}${K.pfeil(X1, 108, -46, 0, 'fz')}<text x="28" y="66">1</text><text x="28" y="156">2</text><text x="28" y="281">1+2</text>`;
    h += fest ? `<rect class="sw-fest" x="${X1}" y="235" width="12" height="80"/>` : `<path class="sw-ruhe" d="M${X1} 205V345"/>`;
    if ($('kno').checked && fertig) h += kn.map(s => `<circle class="sw-knoten" cx="${stelle(s).toFixed(1)}" cy="${Y[2]}" r="7"/><text class="sw-m" x="${stelle(s).toFixed(1)}" y="368">K</text>`).join('') + ba.map(s => `<text class="sw-m" x="${stelle(s).toFixed(1)}" y="368">B</text>`).join('');
    $('bild1').innerHTML = `<svg viewBox="0 0 800 380" role="img" aria-label="Oben die hinlaufende Welle, in der Mitte die zurückgeworfene Welle, unten ihre Summe">${h}</svg>`; $('lamO').textContent = fmt(lam, 1) + ' m';
    $('w1').innerHTML = weg < L0 ? '<p class="muted">Die Welle 1 läuft nach rechts. Am Ende wird sie zurückgeworfen.</p>' : !fertig ? '<p class="muted">Die zurückgeworfene Welle 2 läuft nach links. Wo beide sind, addieren sich die Auslenkungen.</p>' : `<p class="meldung">In der Summe wandert kein Wellenberg mehr. Das ist eine <b>stehende Welle</b>. An den <b>Knoten</b> (K) bleibt das Seil immer in Ruhe, an den <b>Bäuchen</b> (B) schwingt es am stärksten.${$('kno').checked ? ` Zwei benachbarte Knoten sind ${fmt(lam / 2, 2)} m voneinander entfernt.` : ''}</p>`;
  }
  const L1 = K.lauf(dt => { A.t += dt * .8 * tempo(); bild1(); }, $('bild1')), neu1 = () => { A.t = K.ruhig() ? 6.1 : 0; bild1(); };
  $('lam').addEventListener('input', neu1); ['hue', 'kno'].forEach(i => { $(i).onchange = bild1; }); $('start').onclick = () => { A.t = 0; L1.an(); knopf(); bild1(); }; $('voll').onclick = () => { A.t = Math.max(A.t, 6.1); bild1(); };
  $('ende').onclick = e => { const b = e.target.closest('[data-e]'); if (b) { A.ende = b.dataset.e; druck('ende', 'e', A.ende); neu1(); } };

  // ---------- 2 Seil anregen ----------
  // Auslenkung eines links angeregten, rechts festen Seils: sin(k(L − x)) / sin(kL), durch Dämpfung begrenzt
  const B = { ph: 0, gef: new Set() }, DAE = .07, q2 = () => ({ L: +$('sl').value, c: +$('sc').value, f: +$('sf').value }), staerke = ({ L, c, f }) => 1 / Math.hypot(Math.sin(PI2 * f * L / c), DAE);
  function bild2() {
    const o = q2(), px = BX / 3, xe = X0 + o.L * px, k = PI2 * o.f / o.c, a = 5 * staerke(o); // höchstens rund 71 Bildpunkte
    $('bild2').innerHTML = `<svg viewBox="0 0 800 210" role="img" aria-label="Seil, das links angeregt wird und rechts befestigt ist"><path class="sw-ruhe" d="M${X0} 105H${xe}"/><path class="sw-huelle" d="${W.pfad(u => a * Math.abs(Math.sin(k * (xe - u) / px)), X0, xe, 105, 240)}"/><path class="sw-huelle" d="${W.pfad(u => -a * Math.abs(Math.sin(k * (xe - u) / px)), X0, xe, 105, 240)}"/><path class="sw-l" d="${W.pfad(u => a * Math.sin(k * (xe - u) / px) * Math.cos(B.ph), X0, xe, 105, 240)}"/><rect class="sw-fest" x="${xe}" y="65" width="12" height="80"/><rect class="sw-fest" x="${X0 - 22}" y="80" width="18" height="50" rx="4"/></svg>`;
  }
  function seil() {
    const o = q2(), f1 = o.c / (2 * o.L), n = Math.round(o.f / f1), nah = n >= 1 && Math.abs(o.f - n * f1) <= .051; $('slO').textContent = fmt(o.L, 1) + ' m'; $('scO').textContent = fmt(o.c) + ' m/s'; $('sfO').textContent = fmt(o.f, 1) + ' Hz'; if (nah && n <= 5) B.gef.add(n); bild2();
    $('w2').innerHTML = `<p class="meldung ${nah ? 'ok' : ''}">${nah ? `<b>Eigenfrequenz getroffen!</b> Das Seil schwingt mit ${n} ${n === 1 ? 'Bauch' : 'Bäuchen'}. Hin- und rücklaufende Wellen verstärken sich bei jedem Umlauf.` : 'Das Seil schwingt nur schwach. Verändere die Frequenz, bis es kräftig ausschlägt.'}</p>`;
    $('tab2').innerHTML = `<table class="tabelle"><thead><tr><th scope="col">Bäuche n</th><td>Wellenlänge λ</td><td>Frequenz f</td></tr></thead><tbody>${[1, 2, 3, 4, 5].map(i => `<tr><th scope="row">${i}</th><td>${B.gef.has(i) ? fmt(W.eigen(o.L, i), 2) + ' m' : '?'}</td><td>${B.gef.has(i) ? fmt(i * f1, 2) + ' Hz' : '?'}</td></tr>`).join('')}</tbody></table>`;
    $('deut2').innerHTML = B.gef.size >= 3 ? '<p class="meldung">Auf das Seil passt immer eine ganze Zahl halber Wellenlängen: $L=n\\cdot\\dfrac\\lambda2$. Daraus folgt $f_n=n\\cdot\\dfrac{v}{2L}$. Alle Eigenfrequenzen sind Vielfache der kleinsten, der <b>Grundfrequenz</b>.</p>' : '<p class="muted">Finde mindestens drei Eigenfrequenzen. Dann erscheint hier die Regel.</p>'; LernLab.mathe($('deut2'));
  }
  const L2 = K.lauf(dt => { B.ph += dt * 5 * tempo(); bild2(); }, $('bild2')); $('sf').addEventListener('input', seil); ['sl', 'sc'].forEach(i => $(i).addEventListener('input', () => { B.gef.clear(); seil(); }));
  const LG = .65, FG = 110, gitarre = () => { const l = +$('gl').value / 100, f = FG * LG / l; $('glO').textContent = fmt(l * 100, 1) + ' cm'; $('gfO').textContent = fmt(f, 0) + ' Hz'; return f; }; $('gl').addEventListener('input', gitarre);
  const spiele = (f, form) => { $('tonfb').textContent = W.ton(f, 1.4, form) ? '' : 'Dein Browser kann hier keine Töne abspielen.'; }; $('gton').onclick = () => spiele(gitarre(), 'triangle');

  // ---------- 3 Luftsäule ----------
  const VS = 343, R = { art: 'oo', n: 1, ph: 0 }, q3 = () => { const L = +$('rl').value / 100, lam = W.eigen(L, R.n, R.art === 'oo'); return { L, lam, f: VS / lam }; };
  function bild3() {
    const o = q3(), px = BX / 1.2, xe = X0 + o.L * px, k = PI2 / o.lam / px, Y = 100, form = u => 42 * Math.cos(k * (u - X0)), c = Math.cos(R.ph); let h = `<path class="kb-l" d="M${X0} ${Y - 52}H${xe}M${X0} ${Y + 52}H${xe}${R.art === 'og' ? `M${xe} ${Y - 52}V${Y + 52}` : ''}"/><path class="sw-huelle" d="${W.pfad(form, X0, xe, Y)}"/><path class="sw-huelle" d="${W.pfad(u => -form(u), X0, xe, Y)}"/>`;
    const N = Math.max(8, Math.round(o.L * 40)), amp = Math.min(14, 1 / k * .6); for (let i = 0; i <= N; i++) { const u = X0 + (xe - X0) * i / N; h += `<rect class="sw-t" x="${(u + amp * Math.cos(k * (u - X0)) * c - 1.5).toFixed(1)}" y="${Y - 30}" width="3" height="60" rx="1"/>`; }
    $('bild3').innerHTML = `<svg viewBox="0 0 800 200" role="img" aria-label="Rohr mit schwingender Luft. ${R.art === 'oo' ? 'Beide Enden sind offen.' : 'Das rechte Ende ist geschlossen.'}">${h}<text class="sw-m" x="${X0 - 15}" y="186">offen</text><text class="sw-m" x="${Math.min(xe, 715)}" y="186">${R.art === 'oo' ? 'offen' : 'geschlossen'}</text></svg>`;
  }
  function rohr() { const o = q3(); $('rlO').textContent = fmt(o.L * 100, 0) + ' cm'; $('rfb').innerHTML = ''; ['ql', 'qf'].forEach(i => { $(i).value = ''; }); druck('rart', 'r', R.art); bild3(); }
  const L3 = K.lauf(dt => { R.ph += dt * 5 * tempo(); bild3(); }, $('bild3')); $('rl').addEventListener('input', rohr); $('rn').onchange = e => { R.n = +e.target.value; rohr(); }; $('rart').onclick = e => { const b = e.target.closest('[data-r]'); if (b) { R.art = b.dataset.r; rohr(); } }; $('rton').onclick = () => spiele(q3().f);
  $('rohrf').onsubmit = e => {
    e.preventDefault(); const o = q3(), l = zahl($('ql').value), f = zahl($('qf').value), nah = (a, b) => Math.abs(a - b) <= .02 * b, andere = W.eigen(o.L, R.n, R.art !== 'oo'), z = [], sag = (ok, t) => z.push(`<p class="meldung ${ok ? 'ok' : 'nok'}">${t}</p>`); if (![l, f].every(Number.isFinite)) { $('rfb').innerHTML = '<p class="meldung nok">Trage in beide Felder eine Zahl ein.</p>'; return; }
    nah(l, o.lam) ? sag(1, '<b>Wellenlänge:</b> richtig.') : sag(0, '<b>Wellenlänge:</b> ' + (nah(l, o.lam * 100) ? 'Gib den Wert in Metern an.' : nah(l, o.lam / 2) ? 'Das ist nur die halbe Wellenlänge.' : nah(l, o.L) ? 'Das ist die Rohrlänge. Wie viele Viertelwellen passen in das Rohr?' : nah(l, andere) ? 'Das würde bei der anderen Rohrart stimmen. Achte auf die Enden.' : 'Von einem Bauch bis zum nächsten Knoten ist es eine Viertelwellenlänge. Zähle, wie viele davon in das Rohr passen.'));
    nah(f, o.f) ? sag(1, '<b>Frequenz:</b> richtig. Hör dir den Ton an.') : sag(0, '<b>Frequenz:</b> ' + (!nah(l, o.lam) && l > 0 && nah(f, VS / l) ? 'Richtig gerechnet, aber mit der falschen Wellenlänge.' : nah(f, VS * o.lam) ? 'Du hast multipliziert. Es gilt f = v/λ.' : 'Rechne f = v/λ mit v = 343 m/s.')); $('rfb').innerHTML = z.join('');
  };

  auftraege($('a1'), [
    { t: 'Blende Knoten und Bäuche ein. Wie weit sind zwei benachbarte Knoten bei einer Wellenlänge von 1,6 m voneinander entfernt?', typ: 'zahl', richtig: .8, tol: .02, einheit: 'm', tipp: 'Stelle die Wellenlänge ein und drücke auf „Einlaufen überspringen“.', erkl: 'Der Abstand benachbarter Knoten ist immer eine halbe Wellenlänge.' },
    { t: 'Was ist am festen Ende zu sehen, was am losen Ende?', typ: 'wahl', optionen: ['An beiden Enden ist ein Knoten.', 'Am festen Ende ist ein Bauch, am losen ein Knoten.', 'Am festen Ende ist ein Knoten, am losen ein Bauch.'], richtig: 2, erkl: 'Das feste Ende kann sich nicht bewegen. Das lose Ende schwingt am stärksten.', warum: ['Wechsle zum losen Ende und schau genau hin.', 'Kann sich ein befestigtes Seilende bewegen?'] },
    { t: 'Warum ist das Seil in manchen Augenblicken überall gerade?', typ: 'wahl', optionen: ['Dann ist die Energie verschwunden.', 'Dann trifft überall ein Berg der einen Welle auf ein Tal der anderen. Das Seil bewegt sich aber gerade sehr schnell.', 'Dann ändern beide Wellen ihre Richtung.'], richtig: 1, erkl: 'Die Energie steckt in diesem Moment ganz in der Bewegung des Seils.', warum: ['Gleich danach schwingt das Seil wieder. Wo war die Energie?', null, 'Die beiden Wellen laufen immer gleichmäßig weiter. Vergleiche die Bilder 1 und 2.'] }]);
  auftraege($('a2'), [
    { t: 'Ein Seil ist 2,0 m lang und schwingt mit vier Bäuchen. Wie groß ist die Wellenlänge?', typ: 'zahl', richtig: 1, tol: .01, einheit: 'm', tipp: 'Jeder Bauch nimmt eine halbe Wellenlänge ein.', erkl: '$\\lambda=\\dfrac{2L}{n}=\\dfrac{2\\cdot2{,}0\\,\\mathrm m}{4}=1{,}0\\,\\mathrm m$.' },
    { t: 'Die Grundfrequenz einer Saite beträgt 196 Hz. Welche Frequenz hat die Schwingung mit drei Bäuchen?', typ: 'zahl', richtig: 588, tol: .005, einheit: 'Hz', tipp: 'Die Eigenfrequenzen sind Vielfache der Grundfrequenz.', erkl: '$f_3=3\\cdot196\\,\\mathrm{Hz}=588\\,\\mathrm{Hz}$.' },
    { t: 'Du drückst die Gitarrensaite genau in der Mitte nieder. Der Ton …', typ: 'wahl', optionen: ['hat die doppelte Frequenz.', 'hat die halbe Frequenz.', 'bleibt gleich, wird aber leiser.'], richtig: 0, erkl: 'Halbe Länge bedeutet halbe Wellenlänge, also doppelte Frequenz. Das ist genau eine Oktave höher.', warum: [null, 'Stelle 32,5 cm ein und höre dir den Ton an.', 'Stelle 32,5 cm ein und höre dir den Ton an.'] }]);
  auftraege($('a3'), [
    { t: 'Ein beidseitig offenes Rohr und ein einseitig geschlossenes Rohr sind gleich lang. Welches hat den tieferen Grundton?', typ: 'wahl', optionen: ['das beidseitig offene', 'das einseitig geschlossene', 'beide klingen gleich'], richtig: 1, erkl: 'In das geschlossene Rohr passt beim Grundton nur eine Viertelwelle. Die Wellenlänge ist doppelt so groß, die Frequenz halb so groß.', warum: ['Vergleiche, welcher Teil einer Welle jeweils in das Rohr passt.', null, 'Spiele beide Töne ab.'] },
    { t: 'Du bläst über eine Flasche, in der die Luftsäule 20 cm hoch ist. Welche Frequenz hätte der Grundton in diesem einfachen Modell (v = 343 m/s)?', typ: 'zahl', richtig: VS / .8, tol: .02, einheit: 'Hz', tipp: 'Unten ist die Luftsäule geschlossen, oben offen. λ = 4·L.', erkl: '$f=\\dfrac{343\\,\\tfrac{\\mathrm m}{\\mathrm s}}{4\\cdot0{,}20\\,\\mathrm m}=429\\,\\mathrm{Hz}$. Eine echte Flasche klingt tiefer, weil ihr enger Hals die Schwingung verändert. Für ein gerades Reagenzglas passt das Modell besser.' }]);
  druck('ende', 'e', A.ende); neu1(); seil(); gitarre(); rohr(); tempoText();
  reiter('reiter', t => { [L1, L2, L3].forEach(l => l.aus()); akt = { hin: L1, saite: L2, luft: L3 }[t]; if (!K.ruhig()) akt.an(); knopf(); }); LernLab.sw2 = { A, B, R, bild1, seil, q3 };
})();
