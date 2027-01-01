// Wellen-Labor: 1 Teilchenkette mit Quer- und Längswelle, 2 Ortsbild und Zeitbild, 3 Wellenarten zuordnen
(() => {
  const { $, fmt, zahl, reiter, auftraege, zuordnen, achsen } = LernLab.labor, K = LernLab.kreis, W = LernLab.wellen, PI2 = W.PI2, [BR, HO] = matchMedia('(max-width:600px)').matches ? [360, 250] : [440, 280];
  // ---------- 1 Kette: 8 m lang, 41 Teilchen ----------
  const A = { t: 0, art: 'quer' }, LEN = 8, N = 40, X0 = 50, PX = 87.5, q = () => ({ f: +$('f').value, c: +$('c').value });
  // Auslenkung am Ort x zur Zeit t, die Welle startet links zur Zeit 0
  const y = (x, t, { f, c }) => { const s = t - x / c; return s <= 0 ? 0 : Math.min(1, s * f * 2) * Math.sin(PI2 * f * s); };
  function bild() {
    const o = q(), lam = o.c / o.f, quer = A.art === 'quer', a = quer ? 48 : Math.min(30, lam * PX / PI2 * .75), Y = 120, mk = 15; let h = `<path class="sw-ruhe" d="M${X0} ${Y}H${X0 + LEN * PX}"/>`;
    const ort = i => { const x = i * LEN / N, d = y(x, A.t, o) * a; return quer ? [X0 + x * PX, Y - d] : [X0 + x * PX + d, Y]; };
    if (quer) h += `<path class="sw-l2" d="M${Array.from({ length: N + 1 }, (_, i) => ort(i).map(v => v.toFixed(1)).join(' ')).join('L')}"/>`;
    for (let i = 0; i <= N; i++) { const [x, yy] = ort(i); h += quer ? `<circle class="sw-t${i === mk ? ' mark' : ''}" cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="${i === mk ? 8 : 5}"/>` : `<rect class="sw-t${i === mk ? ' mark' : ''}" x="${(x - 2.5).toFixed(1)}" y="${Y - 42}" width="5" height="84" rx="2"/>`; }
    const mx = X0 + mk * LEN / N * PX; if ($('bahn').checked) h += quer ? K.pfeil(mx + 15, Y, 0, -a, 'fz') + K.pfeil(mx + 15, Y, 0, a, 'fz') : K.pfeil(mx, Y + 62, -a - 4, 0, 'fz') + K.pfeil(mx, Y + 62, a + 4, 0, 'fz');
    if ($('lz').checked) { const front = Math.min(LEN, A.t * o.c), b = lam * Math.floor(front / lam); if (b >= lam && lam <= LEN) { // zwei benachbarte Stellen im gleichen Schwingungszustand
      const ph = (A.t * o.c) % lam, x1 = ph, x2 = ph + lam; if (x2 <= front + 1e-6) h += `<path class="sw-l3" d="M${X0 + x1 * PX} 30H${X0 + x2 * PX}M${X0 + x1 * PX} 22v16M${X0 + x2 * PX} 22v16"/><text x="${X0 + (x1 + x2) / 2 * PX}" y="16">λ</text>`; } }
    for (let m = 0; m <= LEN; m++) h += `<path class="kb-l" d="M${X0 + m * PX} 208v9"/><text class="sw-m" x="${X0 + m * PX}" y="242">${m}</text>`; h += `<path class="kb-l" d="M${X0} 212H${X0 + LEN * PX}"/><text class="sw-m" x="${X0 + LEN * PX + 24}" y="242">m</text>`;
    $('bild').innerHTML = `<svg viewBox="0 -16 800 266" role="img" aria-label="Kette aus Teilchen mit einer ${quer ? 'Querwelle' : 'Längswelle'}. Ein Teilchen ist hervorgehoben.">${h}</svg>`; $('zeit').textContent = fmt(A.t, 1) + ' s';
  }
  const L = K.lauf(dt => { A.t += dt * +$('tempo').value; bild(); }, $('bild')), knopf = () => { $('pause').textContent = L.aktiv ? 'Anhalten' : 'Weiter'; }, neu = () => { const o = q(); $('fO').textContent = fmt(o.f, 2) + ' Hz'; $('cO').textContent = fmt(o.c, 1) + ' m/s'; A.t = K.ruhig() ? 20 : 0; bild(); };
  ['f', 'c'].forEach(i => $(i).addEventListener('input', neu)); $('bahn').onchange = $('lz').onchange = bild; $('pause').onclick = () => { L.aktiv ? L.aus() : L.an(); knopf(); }; $('start').onclick = () => { A.t = 0; if (!L.aktiv) L.an(); knopf(); };
  $('art').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; A.art = b.dataset.a; art(); neu(); }; const art = () => $('art').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === A.art));

  // ---------- 2 Ortsbild und Zeitbild ----------
  const B = {}, PO = LernLab.plot($('ort'), BR, HO), PZ = LernLab.plot($('zeitb'), BR, HO), rnd = l => l[Math.floor(Math.random() * l.length)], w2 = (x, t) => B.A * Math.sin(PI2 * (t / B.T - x / B.lam) + B.ph);
  function zeichne2() {
    const x0 = +$('x0').value / 100 * B.X, t0 = +$('t0').value / 100 * B.Z; $('x0O').textContent = fmt(x0, 2) + ' m'; $('t0O').textContent = fmt(t0, 2) + ' s';
    for (const [P, X, f, m, xt] of [[PO, B.X, x => w2(x, t0), x0, 'Ort x in m'], [PZ, B.Z, t => w2(x0, t), t0, 'Zeit t in s']]) { P.view(0, X, -B.A * 1.4, B.A * 1.4); P.clear(); P.axes(); P.curve(f, P.farbe(P === PO ? '--accent' : '--f-chemie'), 3); P.line(m, -B.A * 1.4, m, B.A * 1.4, P.farbe('--muted'), 1.5, [5, 5]); P.dot(m, f(m), P.farbe('--f-mathematik'), 7); achsen(P, xt, 'Auslenkung in cm', BR, HO); }
  }
  function neu2() { let l; do l = rnd([.5, .8, 1, 1.5, 2, 2.5, 4]); while (l === B.lam); B.lam = l; do B.T = rnd([.2, .25, .4, .5, .8, 1, 2]); while (B.T === B.lam); B.A = rnd([2, 3, 5]); B.ph = rnd([0, 1, 2, 3]) * Math.PI / 2; B.X = l * rnd([2, 2.5, 3]); B.Z = B.T * rnd([2, 2.5, 3]); ['el', 'et', 'ec'].forEach(i => { $(i).value = ''; }); $('les').innerHTML = ''; zeichne2(); }
  ['x0', 't0'].forEach(i => $(i).addEventListener('input', zeichne2)); $('neu2').onclick = neu2;
  $('lesen').onsubmit = e => {
    e.preventDefault(); const [l, T, c] = ['el', 'et', 'ec'].map(i => zahl($(i).value)), nah = (a, b) => Math.abs(a - b) <= .05 * b, z = [], sag = (ok, t) => z.push(`<p class="meldung ${ok ? 'ok' : 'nok'}">${t}</p>`); if (![l, T, c].every(Number.isFinite)) { $('les').innerHTML = '<p class="meldung nok">Trage in alle drei Felder eine Zahl ein.</p>'; return; }
    nah(l, B.lam) ? sag(1, `<b>Wellenlänge ${fmt(B.lam)} m:</b> richtig.`) : sag(0, nah(l, B.T) ? '<b>Wellenlänge:</b> Du hast im Zeitbild abgelesen. Dort steht auf der x-Achse eine Zeit, keine Länge.' : nah(l, B.lam / 2) ? '<b>Wellenlänge:</b> Das ist nur die Hälfte. Miss von Wellenberg zu Wellenberg.' : '<b>Wellenlänge:</b> Miss im Ortsbild den Abstand zweier benachbarter Wellenberge.');
    nah(T, B.T) ? sag(1, `<b>Periodendauer ${fmt(B.T)} s:</b> richtig.`) : sag(0, nah(T, B.lam) ? '<b>Periodendauer:</b> Du hast im Ortsbild abgelesen. Dort steht auf der x-Achse eine Länge, keine Zeit.' : nah(T, 1 / B.T) ? '<b>Periodendauer:</b> Das ist die Frequenz.' : '<b>Periodendauer:</b> Miss im Zeitbild den Abstand zweier benachbarter Hochpunkte.');
    const C = B.lam / B.T; nah(c, C) ? sag(1, `<b>Ausbreitungsgeschwindigkeit ${fmt(C)} m/s:</b> richtig. In einer Periodendauer läuft die Welle genau eine Wellenlänge weiter.`) : sag(0, nah(c, B.lam * B.T) ? '<b>Geschwindigkeit:</b> Du hast mit T multipliziert. Es gilt v = λ/T = λ·f.' : nah(c, 1 / C) ? '<b>Geschwindigkeit:</b> Du hast den Kehrwert berechnet.' : '<b>Geschwindigkeit:</b> Die Welle läuft in der Zeit T genau um die Strecke λ weiter.'); $('les').innerHTML = z.join('');
  };

  // ---------- 3 Zuordnen ----------
  const Q = 0, LG = 1; zuordnen($('zu'), ['Querwelle', 'Längswelle'], [
    { t: 'Du bewegst das Ende eines Seils auf und ab. Ein Wellenberg läuft das Seil entlang.', k: Q, e: 'Das Seil bewegt sich auf und ab, die Welle läuft waagrecht.' },
    { t: 'Schall breitet sich in der Luft aus.', k: LG, e: 'Die Luftteilchen schwingen in Ausbreitungsrichtung hin und her. Es entstehen Verdichtungen und Verdünnungen.', w: { 0: 'Luftteilchen ziehen ihre Nachbarn nicht zur Seite mit. In welche Richtung stoßen sie sie an?' } },
    { t: 'Im Stadion läuft eine La-Ola-Welle durch die Ränge.', k: Q, e: 'Die Menschen stehen auf und setzen sich, die Welle läuft zur Seite. Niemand wandert mit.', w: { 1: 'In welche Richtung bewegen sich die Menschen, in welche läuft die Welle?' } },
    { t: 'Du stauchst eine lange, liegende Feder am Ende kurz zusammen. Die Verdichtung läuft durch die Feder.', k: LG, e: 'Die Windungen bewegen sich in derselben Richtung wie die Welle.' },
    { t: 'Bei einem Erdbeben kommen zuerst die P-Wellen an. Das Gestein wird in Laufrichtung gedrückt und gedehnt.', k: LG, e: 'P steht für primär. Diese Längswellen sind im Gestein am schnellsten.' },
    { t: 'Danach folgen die S-Wellen. Das Gestein schwingt quer zur Laufrichtung.', k: Q, e: 'S steht für sekundär. Durch den flüssigen äußeren Erdkern kommen diese Querwellen nicht hindurch.' },
    { t: 'Eine Gitarrensaite wird gezupft. Betrachte die Welle auf der Saite.', k: Q, e: 'Die Saite schwingt quer zu ihrer Länge. Der Schall, den sie in der Luft erzeugt, ist dagegen eine Längswelle.', w: { 1: 'Gefragt ist die Saite, nicht der Schall in der Luft.' } },
    { t: 'Im Krankenhaus wird mit Ultraschall ein Bild aufgenommen.', k: LG, e: 'Ultraschall ist Schall mit sehr hoher Frequenz. In weichem Gewebe läuft er als Längswelle.' }], 'Alle acht Beispiele sind richtig zugeordnet.');

  auftraege($('a1'), [
    { t: 'Beobachte das dick markierte Teilchen. Was macht es, während die Welle vorbeiläuft?', typ: 'wahl', optionen: ['Es wandert mit der Welle nach rechts.', 'Es schwingt um seine Ruhelage und bleibt im Mittel am selben Ort.', 'Es bewegt sich auf einem Kreis.'], richtig: 1, erkl: 'Eine Welle transportiert Energie, aber keine Materie.', warum: ['Halte an und lies den Ort des dick markierten Teilchens zu verschiedenen Zeiten ab.'] },
    { t: 'Stelle 1 Hz und 2 m/s ein. Miss die Wellenlänge.', typ: 'zahl', richtig: 2, tol: .06, einheit: 'm', tipp: 'Halte an, sobald die Welle die ganze Kette erfasst hat. Miss von Wellenberg zu Wellenberg.', erkl: 'In einer Sekunde läuft die Welle 2 m weit. In dieser Zeit entsteht genau eine neue Schwingung.' },
    { t: 'Verdopple die Frequenz und lass die Geschwindigkeit gleich. Die Wellenlänge …', typ: 'wahl', optionen: ['halbiert sich.', 'verdoppelt sich.', 'bleibt gleich.'], richtig: 0, erkl: 'Es gilt $v=\\lambda\\cdot f$. Bei gleichem v gehört zur doppelten Frequenz die halbe Wellenlänge.', warum: [null, 'Miss nach: Passen jetzt mehr oder weniger Wellen auf die Kette?', 'Miss nach: Passen jetzt mehr oder weniger Wellen auf die Kette?'] },
    { t: 'Der Kammerton a¹ hat 440 Hz. Schall läuft in Luft mit rund 340 m/s. Wie groß ist die Wellenlänge?', typ: 'zahl', richtig: 340 / 440, tol: .02, einheit: 'm', tipp: '$\\lambda=\\dfrac vf$', erkl: '$\\lambda=\\dfrac{340\\,\\tfrac{\\mathrm m}{\\mathrm s}}{440\\,\\mathrm{Hz}}=0{,}77\\,\\mathrm m$.' }]);
  art(); neu(); neu2(); LernLab.plot.onTheme(zeichne2); reiter('reiter', t => { L.aus(); if (t === 'kette') { if (!K.ruhig()) L.an(); knopf(); } }); LernLab.wl = { A, B, y, bild };
})();
