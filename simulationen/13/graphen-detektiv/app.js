(() => {
  const { $, fmt, reiter, schrift, achsen } = LernLab.labor, A = LernLab.analysis, X0 = -4, X1 = 4;
  const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = l => l[int(0, l.length - 1)], mische = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = int(0, i); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const G = LernLab.plot($('geg'), 800, 340), Z = LernLab.plot($('sk'), 800, 380);
  let tab, fall, punkte = 0, runden = 0;

  // ---------- Zufallsfunktion: Polynom mit ganzzahligen Nullstellen und untere Grenze a ----------
  const max = (g, x0 = X0, x1 = X1) => { let m = 0; for (let i = 0; i <= 160; i++) m = Math.max(m, Math.abs(g(x0 + (x1 - x0) * i / 160))); return m; };
  function erzeuge() {
    const n = pick([1, 2, 2, 3, 3]), ns = mische([-3, -2, -1, 0, 1, 2, 3]).slice(0, n).sort((a, b) => a - b); if (n > 1 && ns.some((x, i) => i && x - ns[i - 1] < 2)) return erzeuge();
    let c = A.poly.ausNullstellen(ns, pick([-1, 1])); c = A.poly.faktor(c, 4 / max(x => A.poly.wert(c, x), -3.4, 3.4));
    const a = int(-2, 2), S = A.poly.stamm(c), S0 = A.poly.wert(S, a), f = x => A.poly.wert(c, x), J = x => A.poly.wert(S, x) - S0;
    return { c, ns, a, f, J, df: x => A.poly.wert(A.poly.ableitung(c), x), JJ: x => A.poly.wert(A.poly.stamm(S), x) - S0 * x };
  }
  const text = (g, name) => { const l = xs => xs.map(x => fmt(x, 1)).join(' und '), n = A.nullstellen(g, X0, X1), e = A.extrema(g, X0, X1); return `Graph von ${name}. ` + (n.length ? `Nullstellen bei x = ${l(n)}. ` : 'Keine Nullstellen. ') + e.map(p => `${p.art === 'max' ? 'Hochpunkt' : 'Tiefpunkt'} bei (${fmt(p.x, 1)} | ${fmt(p.y, 1)}).`).join(' '); };
  const zeichne = (P, g, farbe, W, H) => { const [lo, hi] = A_y(g); P.view(X0, X1, lo, hi); P.clear(); P.axes(); P.curve(g, P.farbe(farbe)); };
  const A_y = g => { let lo = 0, hi = 0; for (let i = 0; i <= 200; i++) { const y = g(X0 + (X1 - X0) * i / 200); lo = Math.min(lo, y); hi = Math.max(hi, y); } const p = (hi - lo) * .1; return [lo - p, hi + p]; };
  function gegeben(g, name, mitA) {
    zeichne(G, g, '--accent'); const [lo, hi] = A_y(g); if (mitA) { G.line(fall.a, lo, fall.a, hi, G.farbe('--f-mathematik'), 2, [7, 5]); schrift(G, `a = ${fall.a}`.replace('-', '−'), G.X(fall.a) + 34, 296, '--f-mathematik', { fett: 1 }); }
    achsen(G, 'x', name + '(x)', 800, 340); $('geg').setAttribute('aria-label', text(g, name) + (mitA ? ` Untere Grenze a = ${fall.a}.` : ''));
  }
  const stand = () => { $('stand').textContent = runden ? `${punkte} von ${runden} beim ersten Versuch richtig` : ''; };

  // ---------- 1 Zuordnen ----------
  let wahl = [];
  function zuordnen(neu = true) {
    const vor = $('richtung').value === 'fJ', { f, J, df, JJ, a } = fall;
    if (neu) {
      const hub = max(J), k = pick([-1, 1]) * hub * .45;
      const kand = vor ? [
        { g: x => -J(x), t: 'Dieser Graph fällt dort, wo f positiv ist. Wo f > 0 gilt, muss J aber steigen.' },
        { g: df, t: 'Das ist die Ableitung von f. Gesucht ist die umgekehrte Richtung: Die Ableitung von J ist f.' },
        { g: x => J(x) + k, t: 'Der Verlauf passt, aber der Wert an der Stelle a ist nicht 0. Das ist eine Stammfunktion von f, aber nicht die Integralfunktion zur unteren Grenze a.' },
        { g: x => J(-x), t: 'Die Extrempunkte passen nicht: Wechselt f von plus nach minus, hat J einen Hochpunkt, bei minus nach plus einen Tiefpunkt.' }]
        : [
        { g: x => -f(x), t: 'Das Vorzeichen ist vertauscht: Wo J steigt, muss f positiv sein.' },
        { g: JJ, t: 'Das ist eine Stammfunktion von J. Gesucht ist f, also die Ableitung von J.' },
        { g: x => f(x) + pick2(k, f), t: 'Die Nullstellen passen nicht: f muss genau an den Stellen null sein, an denen J eine waagrechte Tangente hat.' },
        { g: x => f(-x), t: 'f passt nicht zur Steigung von J: Wo J steigt, muss f positiv sein, und bei den Extremstellen von J muss f null sein.' }];
      const recht = { g: vor ? J : f, ok: true }, versch = (g, h) => { const m = Math.max(max(g), max(h)); return max(x => g(x) - h(x)) > .25 * m; };
      wahl = [recht]; for (const c of mische(kand)) if (wahl.length < 4 && wahl.every(w => versch(w.g, c.g))) wahl.push(c); wahl = mische(wahl); wahl.fertig = false;
      $('wahl').innerHTML = wahl.map((w, i) => `<button type="button" class="antwort gd" data-i="${i}"><b>${'ABCD'[i]}</b><canvas id="w${i}" role="img" aria-label="${text(w.g, 'Vorschlag ' + 'ABCD'[i])}"></canvas></button>`).join('');
      wahl.forEach((w, i) => { w.P = LernLab.plot($('w' + i), 400, 230); }); $('aus').innerHTML = '';
      $('wahl').querySelectorAll('button').forEach(b => b.onclick = () => { const w = wahl[+b.dataset.i]; if (!wahl.fertig) { if (!wahl.versucht) { runden++; if (w.ok) punkte++; } wahl.versucht = true; stand(); }
        $('wahl').querySelectorAll('button').forEach(x => x.classList.remove('nok')); b.classList.add(w.ok ? 'ok' : 'nok'); if (w.ok) wahl.fertig = true;
        $('aus').innerHTML = `<p class="meldung ${w.ok ? 'ok' : 'nok'}">${w.ok ? '<b>Richtig.</b> ' + begruende(vor) : w.t}</p>`; });
    }
    gegeben(vor ? f : J, vor ? 'f' : 'J', vor);
    $('frage').innerHTML = vor ? `Welcher Graph gehört zur Integralfunktion J von f mit der unteren Grenze a = ${String(a).replace('-', '−')}?` : 'Oben siehst du den Graphen einer Integralfunktion J. Welcher Graph gehört zu f?';
    wahl.forEach(w => zeichne(w.P, w.g, vor ? '--f-mathematik' : '--accent'));
  }
  const pick2 = (k, f) => Math.sign(k) * max(f) * .4;
  const begruende = vor => { const e = A.extrema(fall.J, X0, X1); return (vor ? `J(${fall.a}) = 0. `.replace('-', '−') : '') + e.map(p => `Bei x = ${fmt(p.x, 0)} wechselt f von ${p.art === 'max' ? 'plus nach minus' : 'minus nach plus'}, also hat J dort einen ${p.art === 'max' ? 'Hochpunkt' : 'Tiefpunkt'}.`).join(' '); };

  // ---------- 2 Skizzieren ----------
  let ys = [], akt = 4, zeigeLsg = false, bereichJ = [-1, 1], schritt = .1;
  const XS = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
  // glatte Kurve ohne Überschwinger durch die Punkte (monotone kubische Interpolation)
  function kurve() {
    const d = ys.slice(1).map((y, i) => y - ys[i]), m = ys.map((_, i) => i === 0 ? d[0] : i === 8 ? d[7] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
    return x => { const i = Math.min(7, Math.max(0, Math.floor(x + 4))), t = x + 4 - i, u = 1 - t; return ys[i] * (1 + 2 * t) * u * u + m[i] * t * u * u + ys[i + 1] * t * t * (3 - 2 * t) - m[i + 1] * t * t * u; };
  }
  function skizze(neu = true) {
    if (neu) { ys = XS.map(() => 0); zeigeLsg = false; const [lo, hi] = A_y(fall.J), s = Math.max(hi, -lo); bereichJ = [Math.min(lo, -.35 * s) , Math.max(hi, .35 * s)]; schritt = (bereichJ[1] - bereichJ[0]) / 60; $('aus').innerHTML = ''; }
    gegeben(fall.f, 'f', true); const [lo, hi] = bereichJ; Z.view(X0, X1, lo, hi); Z.clear(); Z.axes(); Z.line(fall.a, lo, fall.a, hi, Z.farbe('--f-mathematik'), 2, [7, 5]);
    if (zeigeLsg) Z.curve(fall.J, Z.farbe('--f-mathematik'), 3);
    Z.curve(kurve(), Z.farbe('--text')); XS.forEach((x, i) => Z.dot(Math.max(X0 + .06, Math.min(X1 - .06, x)), ys[i], Z.farbe(i === akt ? '--f-mathematik' : '--accent'), i === akt ? 10 : 8));
    achsen(Z, 'x', 'deine Skizze von J(x)', 800, 380); $('punkt').textContent = `Gewählter Punkt: x = ${XS[akt]}, y = ${fmt(ys[akt], 1)}`.replace(/-/g, '−');
  }
  const cv = $('sk'); let zieht = false;
  const setze = e => { const r = cv.getBoundingClientRect(), py = (e.clientY - r.top) / r.height * 380, [lo, hi] = bereichJ, y0 = Z.Y(0), eins = Z.Y(1) - y0; ys[akt] = Math.max(lo, Math.min(hi, (py - y0) / eins)); skizze(false); };
  cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * 800; akt = XS.reduce((b, x, i) => Math.abs(Z.X(x) - px) < Math.abs(Z.X(XS[b]) - px) ? i : b, 0); zieht = true; cv.setPointerCapture(e.pointerId); setze(e); });
  cv.addEventListener('pointermove', e => { if (zieht) setze(e); }); ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { zieht = false; }));
  cv.addEventListener('keydown', e => { const k = e.key; if (!/^Arrow/.test(k)) return; e.preventDefault(); if (k === 'ArrowLeft') akt = Math.max(0, akt - 1); else if (k === 'ArrowRight') akt = Math.min(8, akt + 1); else ys[akt] = Math.max(bereichJ[0], Math.min(bereichJ[1], ys[akt] + (k === 'ArrowUp' ? schritt : -schritt))); skizze(false); });
  function pruefeSkizze() {
    const hub = A_y(fall.J), sp = hub[1] - hub[0], ia = XS.indexOf(fall.a), z = [], mi = x => String(x).replace('-', '−');
    z.push([Math.abs(ys[ia]) <= .04 * sp, `J(${mi(fall.a)}) = 0`, `An der unteren Grenze a = ${mi(fall.a)} ist noch keine Fläche entstanden. Dort muss J den Wert 0 haben.`]);
    const f1 = XS.slice(0, 8).filter((x, i) => { const s = Math.sign(fall.f(x + .5)), d = ys[i + 1] - ys[i]; return s * d < -.04 * sp || (s * d <= 0 && Math.abs(fall.J(x + 1) - fall.J(x)) > .05 * sp); });   // kaum sichtbare Änderungen großzügig werten
    z.push([!f1.length, 'J steigt, wo f > 0 ist, und fällt, wo f < 0 ist', f1.length ? `Zwischen x = ${mi(f1[0])} und x = ${mi(f1[0] + 1)} ist f ${fall.f(f1[0] + .5) > 0 ? 'positiv, dort muss J steigen' : 'negativ, dort muss J fallen'}.` : '']);
    const ex = A.extrema(fall.J, X0, X1).map(p => p.x), dev = XS.map((x, i) => Math.abs(ys[i] - fall.J(x)) / sp), w = dev.indexOf(Math.max(...dev));
    if (!f1.length && ex.length) z.push([true, `Extremstellen bei x = ${ex.map(x => mi(fmt(x, 0))).join(' und ')}`, '']);
    z.push([dev[w] <= .1, 'Die Werte passen zur Flächenbilanz', `Am stärksten weicht dein Punkt bei x = ${mi(XS[w])} ab. Zähle die Kästchen zwischen a und dieser Stelle.`]);
    $('aus').innerHTML = `<div class="meldung ${z.every(q => q[0]) ? 'ok' : 'nok'}"><b>${z.every(q => q[0]) ? 'Sehr gut, deine Skizze passt.' : 'Noch nicht ganz.'}</b><ul>${z.map(q => `<li>${q[0] ? '✓ ' + q[1] : '✗ ' + q[2]}</li>`).join('')}</ul></div>`;
  }
  $('pruef').onclick = pruefeSkizze; $('loes').onclick = () => { zeigeLsg = true; skizze(false); };

  // ---------- 3 Argumentieren ----------
  function aussagen() {
    const { f, J, ns, a } = fall, m = x => fmt(x, 1).replace('-', '−'), L = [], hub = max(J), vz = x => f(x) > 0;
    // Vorzeichen von J(b)
    const bs = mische([-3, -2, -1, 0, 1, 2, 3]).filter(b => b !== a && Math.abs(J(b)) > .1 * hub); if (bs.length) { const b = bs[0], beh = Math.random() < .5, pos = J(b) > 0; L.push([`J(${m(b)}) ist ${beh ? 'positiv' : 'negativ'}.`, beh === pos, `Zwischen a = ${m(a)} und x = ${m(b)} überwiegt die Fläche ${(b > a) === pos ? 'über' : 'unter'} der x-Achse. ${b < a ? 'Weil x links von a liegt, dreht sich das Vorzeichen um. ' : ''}Also ist J(${m(b)}) ${pos ? 'positiv' : 'negativ'}.`]); }
    // Extremstelle an Nullstelle von f
    { const x = pick(ns), hoch = f(x - .01) > 0, beh = Math.random() < .5; L.push([`J hat bei x = ${m(x)} einen ${beh ? 'Hochpunkt' : 'Tiefpunkt'}.`, beh === hoch, `f wechselt bei x = ${m(x)} das Vorzeichen von ${hoch ? 'plus nach minus' : 'minus nach plus'}. J hat dort einen ${hoch ? 'Hochpunkt' : 'Tiefpunkt'}.`]); }
    // Extremstelle von f
    const ef = A.extrema(f, X0, X1).filter(p => ns.every(z => Math.abs(z - p.x) > .3)); if (ef.length) { const p = pick(ef), beh = Math.random() < .5; L.push([`J hat bei x ≈ ${m(p.x)} eine ${beh ? 'Wendestelle' : 'Extremstelle'}.`, beh, `f hat bei x ≈ ${m(p.x)} eine Extremstelle, ist dort aber nicht null. Die Steigung von J ist dort am größten oder kleinsten: J hat eine Wendestelle.`]); }
    // Monotonie
    { const g = [X0, ...ns, X1], i = pick(g.slice(1).map((_, k) => k).filter(k => g[k + 1] - g[k] >= 1)), p = g[i], q = g[i + 1], pos = vz((p + q) / 2), beh = Math.random() < .5; L.push([`J ist zwischen x = ${m(p)} und x = ${m(q)} streng monoton ${beh ? 'steigend' : 'fallend'}.`, beh === pos, `Zwischen ${m(p)} und ${m(q)} ist f ${pos ? 'positiv' : 'negativ'}, also ${pos ? 'steigt' : 'fällt'} J.`]); }
    // Untere Grenze, Flächenbilanz
    const an = ns.filter(z => z !== a); L.push(!an.length || Math.random() < .5 ? [`J hat bei x = ${m(a)} eine Nullstelle.`, true, `x = ${m(a)} ist die untere Grenze. Das Integral von a bis a ist immer 0.`] : (b => [`J hat bei x = ${m(b)} auf jeden Fall eine Nullstelle, weil f dort null ist.`, false, 'Eine Nullstelle von f sagt etwas über die Steigung von J, nicht über den Wert. Sicher ist nur J(a) = 0.'])(pick(an)));
    { const p = int(-3, 0), q = p + int(2, 3), innen = ns.some(z => z > p && z < q), gut = !innen && vz((p + q) / 2); L.push([`Das Integral von f über [${m(p)}; ${m(q)}] ist gleich dem Inhalt der Fläche zwischen Graph und x-Achse.`, gut, gut ? 'f ist im ganzen Intervall nicht negativ. Dann stimmen Integral und Flächeninhalt überein.' : innen ? 'f wechselt im Intervall das Vorzeichen. Das Integral verrechnet die Flächen, der Flächeninhalt addiert sie.' : 'Die Fläche liegt unter der x-Achse. Das Integral ist negativ, der Flächeninhalt positiv.']); }
    $('aussagen').innerHTML = mische(L).slice(0, 5).map(([t, w, e], i) => `<fieldset class="frage" data-w="${+w}"><legend>Aussage ${i + 1}</legend><p>${t}</p><div class="aktionen"><button type="button" class="btn ghost kl" data-a="1">wahr</button><button type="button" class="btn ghost kl" data-a="0">falsch</button></div><div class="fa-fb" aria-live="polite" data-e="${e}"></div></fieldset>`).join('');
    $('aussagen').querySelectorAll('fieldset').forEach(q => q.querySelectorAll('button').forEach(b => b.onclick = () => { const ok = b.dataset.a === q.dataset.w, fb = q.querySelector('.fa-fb'); runden++; if (ok) punkte++; stand(); fb.innerHTML = `<p class="meldung ${ok ? 'ok' : 'nok'}"><b>${ok ? 'Richtig.' : 'Nicht richtig.'}</b> ${fb.dataset.e}</p>`; q.querySelectorAll('button').forEach(x => { x.disabled = true; }); }));
    $('aus').innerHTML = '';
  }

  const zeige = neu => tab === 'zuordnen' ? zuordnen(neu) : tab === 'skizze' ? skizze(neu) : (gegeben(fall.f, 'f', true), neu && aussagen());
  const neuerFall = () => { fall = erzeuge(); zeige(true); };
  $('neu').onclick = neuerFall; $('richtung').onchange = neuerFall;
  reiter('reiter', t => { tab = t; neuerFall(); }); LernLab.plot.onTheme(() => zeige(false)); LernLab.mathe(document.querySelector('.merk'));
})();
