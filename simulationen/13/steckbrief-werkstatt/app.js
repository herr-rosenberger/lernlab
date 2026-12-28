(() => {
  const { $, fmt, zahl, reiter, auftraege, achsen } = LernLab.labor, A = LernLab.analysis, T = LernLab.term, P = LernLab.plot($('g'), 800, 420); let tab;
  const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = l => l[int(0, l.length - 1)], mische = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = int(0, i); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const tz = v => fmt(v, 4).replace(/\./g, '').replace(',', '{,}'), mi = s => String(s).replace(/-(?=\d)/g, '−'), kl = v => v < 0 ? `(${tz(v)})` : tz(v), STR = ['f', "f'", "f''"];
  // Summe c·x^n als TeX
  const poly = (exps, c) => { let s = ''; exps.forEach((n, i) => { const v = Math.abs(c[i]) < 1e-9 ? 0 : c[i]; if (!v) return; const b = Math.abs(v), k = +b.toFixed(4) === 1 && n ? '' : tz(b); s += (v < 0 ? '-' : s ? '+' : '') + k + (n ? 'x' + (n > 1 ? `^{${n}}` : '') : ''); }); return s || '0'; };
  const wert = (exps, c) => x => exps.reduce((s, n, i) => s + c[i] * x ** n, 0);

  // ---------- 1 Übersetzen ----------
  let punkte = 0, runden = 0;
  function karten() {
    const K = [
      () => { const a = int(-4, 4), b = int(1, 6) * pick([-1, 1]); if (a === b || !a) return K[0](); return [`Der Graph geht durch den Punkt (${a} | ${b}).`, `f(${a})=${b}`, [`f(${b})=${a}`, `f'(${a})=${b}`, `f(${a})=0`], 'Die x-Koordinate steht in der Klammer, die y-Koordinate ist der Funktionswert.']; },
      () => { const a = int(1, 5) * pick([-1, 1]); return [`f hat bei x = ${a} eine Extremstelle.`, `f'(${a})=0`, [`f(${a})=0`, `f''(${a})=0`, `f'(0)=${a}`], 'An einer Extremstelle ist die Tangente waagrecht, die Steigung also null.']; },
      () => { const a = int(1, 5) * pick([-1, 1]); return [`f hat bei x = ${a} eine Wendestelle.`, `f''(${a})=0`, [`f'(${a})=0`, `f(${a})=0`, `f''(0)=${a}`], 'An einer Wendestelle ist die zweite Ableitung null.']; },
      () => { const a = int(1, 4), m = int(2, 6) * pick([-1, 1]); if (a === m) return K[3](); return [`Die Tangente an der Stelle x = ${a} hat die Steigung ${m}.`, `f'(${a})=${m}`, [`f(${a})=${m}`, `f'(${m})=${a}`, `f''(${a})=${m}`], 'Die Steigung der Tangente ist der Wert der ersten Ableitung.']; },
      () => { const a = int(1, 5) * pick([-1, 1]); return [`Der Graph berührt die x-Achse bei x = ${a}.`, `f(${a})=0,\\ f'(${a})=0`, [`f(${a})=0,\\ f''(${a})=0`, `f'(${a})=0`, `f(0)=${a},\\ f'(0)=0`], 'Berühren heißt: gemeinsamer Punkt und gleiche Steigung. Die x-Achse hat die Steigung 0.']; },
      () => { const a = int(1, 4), b = int(1, 6); return [`Der Graph hat den Hochpunkt H(${a} | ${b + 4}).`, `f(${a})=${b + 4},\\ f'(${a})=0`, [`f(${a})=${b + 4},\\ f''(${a})=0`, `f'(${a})=${b + 4}`, `f(${b + 4})=${a},\\ f'(${a})=0`], 'Ein Extrempunkt liefert zwei Bedingungen: Punkt und waagrechte Tangente.']; },
      () => { const a = int(1, 4) * pick([-1, 1]); return [`Der Graph hat bei x = ${a} einen Sattelpunkt.`, `f'(${a})=0,\\ f''(${a})=0`, [`f(${a})=0,\\ f'(${a})=0`, `f''(${a})=0`, `f(${a})=0,\\ f''(${a})=0`], 'Ein Sattelpunkt ist ein Wendepunkt mit waagrechter Tangente.']; },
      () => { const m = int(2, 5), t = int(1, 4), a = int(1, 3); return [`Die Gerade y = ${m}x + ${t} ist Tangente an den Graphen bei x = ${a}.`, `f(${a})=${m * a + t},\\ f'(${a})=${m}`, [`f(${a})=${m},\\ f'(${a})=${m * a + t}`, `f(${a})=${t},\\ f'(${a})=${m}`, `f'(${a})=${m}`], 'Der Berührpunkt liegt auf der Tangente, und die Steigungen stimmen überein.']; },
      () => { const b = int(2, 5), F = int(6, 20); return [`Die Flächenbilanz zwischen Graph und x-Achse von 0 bis ${b} beträgt ${F}.`, `\\int_0^{${b}}f(x)\\,dx=${F}`, [`f(${b})=${F}`, `f'(${b})=${F}`, `\\int_0^{${F}}f(x)\\,dx=${b}`], 'Die Flächenbilanz ist das bestimmte Integral. Die Grenzen sind die x-Werte.']; }];
    $('karten').innerHTML = mische(K).slice(0, 5).map((k, i) => { const [t, r, f, e] = k(), o = mische([[r, 1], ...f.map(x => [x, 0])]); return `<fieldset class="frage" data-e="${e}"><legend>Karte ${i + 1}</legend><p>${mi(t)}</p>${o.map(([x, ok]) => `<button type="button" class="antwort" data-ok="${ok}">$${x}$</button>`).join('')}<div class="fa-fb" aria-live="polite"></div></fieldset>`; }).join('');
    $('karten').querySelectorAll('fieldset').forEach(q => { let erst = true; q.querySelectorAll('.antwort').forEach(b => b.onclick = () => { const ok = b.dataset.ok === '1'; if (erst) { runden++; if (ok) punkte++; erst = false; $('stand').textContent = `${punkte} von ${runden} beim ersten Versuch richtig`; } q.querySelectorAll('.antwort').forEach(x => x.classList.remove('nok')); b.classList.add(ok ? 'ok' : 'nok'); q.querySelector('.fa-fb').innerHTML = `<p class="meldung ${ok ? 'ok' : 'nok'}">${ok ? '<b>Richtig.</b> ' : 'Noch nicht. '}${q.dataset.e}</p>`; }); });
    LernLab.mathe($('karten')); $('aus').innerHTML = '';
  }

  // ---------- 2 Werkstatt ----------
  const ANS = [['Grad 2: ax² + bx + c', [2, 1, 0]], ['Grad 3: ax³ + bx² + cx + d', [3, 2, 1, 0]], ['Grad 3, punktsymmetrisch: ax³ + bx', [3, 1]], ['Grad 4, achsensymmetrisch: ax⁴ + bx² + c', [4, 2, 0]], ['Grad 4: ax⁴ + … + e', [4, 3, 2, 1, 0]]];
  // Eigenschaft: [Name, y-Feld (null = keins), Zeilen [k, x, Wert], Text]
  const ART = {
    punkt: ['Punkt (x | y)', 'y', (x, y) => [[0, x, y]], (x, y) => `Punkt (${x} | ${y})`], max: ['Hochpunkt (x | y)', 'y', (x, y) => [[0, x, y], [1, x, 0]], (x, y) => `Hochpunkt (${x} | ${y})`], min: ['Tiefpunkt (x | y)', 'y', (x, y) => [[0, x, y], [1, x, 0]], (x, y) => `Tiefpunkt (${x} | ${y})`],
    ext: ['Extremstelle x', null, x => [[1, x, 0]], x => `Extremstelle ${x}`], wp: ['Wendepunkt (x | y)', 'y', (x, y) => [[0, x, y], [2, x, 0]], (x, y) => `Wendepunkt (${x} | ${y})`], wst: ['Wendestelle x', null, x => [[2, x, 0]], x => `Wendestelle ${x}`], stg: ['Steigung m bei x', 'Steigung m', (x, y) => [[1, x, y]], (x, y) => `Steigung ${y} bei x = ${x}`], ber: ['berührt die x-Achse bei x', null, x => [[0, x, 0], [1, x, 0]], x => `berührt die x-Achse bei ${x}`], fl: ['Integral von 0 bis x ist A', 'A', (x, y) => [[-1, x, y]], (x, y) => `Integral von 0 bis ${x} ist ${y}`] };
  const BSP = [['Beispiel wählen …'], ['Hoch- und Tiefpunkt', 1, [['max', 0, 4], ['min', 2, 0]]], ['Brückenbogen', 0, [['max', 0, 5], ['punkt', 10, 0]]], ['Straßenübergang', 1, [['punkt', 0, 0], ['stg', 0, 0], ['punkt', 4, 2], ['stg', 4, 0]]], ['Zu wenige Bedingungen', 1, [['punkt', 0, 1], ['ext', 2, 0]]], ['Widerspruch', 0, [['max', 0, 3], ['max', 2, 5]]], ['Gleichungen erfüllt, trotzdem falsch', 1, [['max', 0, 0], ['min', 2, 4]]]];
  ANS.forEach((a, i) => $('ans').add(new Option(a[0], i))); Object.entries(ART).forEach(([k, a]) => $('art').add(new Option(a[0], k))); BSP.forEach((b, i) => $('bsp').add(new Option(b[0], i)));
  let bed = [], ansatz = 1; $('ans').value = 1;
  const zeileTeX = (exps, [k, x, y]) => { const c = A.steckbriefZeile(exps, k, x), N = 'abcde'; let s = ''; c.forEach((v, i) => { if (Math.abs(v) < 1e-12) return; const b = Math.abs(v); s += (v < 0 ? '-' : s ? '+' : '') + (+b.toFixed(6) === 1 ? '' : tz(b)) + N[i]; }); return [k < 0 ? `\\int_0^{${tz(x)}}f(x)\\,dx=${tz(y)}` : `${STR[k]}(${tz(x)})=${tz(y)}`, `${s || '0'}=${tz(y)}`]; };
  function zeichne(f, marken, name) {
    const xs = marken.map(m => m[0]), x0 = Math.min(-1, ...xs) - 1.5, x1 = Math.max(1, ...xs) + 1.5; let lo = Math.min(0, ...marken.map(m => m[1])), hi = Math.max(0, ...marken.map(m => m[1])); if (f) { const a = Math.min(0, ...xs), b = Math.max(0, ...xs); for (let i = 0; i <= 100; i++) { const y = f(a + (b - a) * i / 100); if (Number.isFinite(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y); } } } const r = Math.max(hi - lo, 2) * .3;
    P.view(x0, x1, lo - r, hi + r); P.clear(); P.axes(); if (f) P.curve(f, P.farbe('--accent')); marken.forEach(m => P.dot(m[0], m[1], P.farbe('--f-mathematik'), 7)); achsen(P, 'x', 'f(x)', 800, 420); $('g').setAttribute('aria-label', name);
  }
  // Prüft, ob die Eigenschaft wirklich vorliegt (nicht nur die notwendige Bedingung)
  function erfuellt(f, [art, x, y]) {
    const d = A.ableitung(f), d2 = A.ableitung2(f), nah = (a, b) => Math.abs(a - b) <= 1e-4 * (1 + Math.abs(b)), e = .03, vz = g => Math.sign(g(x - e)) * Math.sign(g(x + e));
    if (art === 'punkt') return nah(f(x), y); if (art === 'stg') return nah(d(x), y); if (art === 'ber') return nah(f(x), 0) && nah(d(x), 0); if (art === 'fl') return nah(A.integral(f, 0, x), y);
    if (art === 'wp' || art === 'wst') return (art === 'wst' || nah(f(x), y)) && nah(d2(x), 0) && vz(d2) < 0;
    return (art === 'ext' || nah(f(x), y)) && nah(d(x), 0) && vz(d) < 0 && (art === 'ext' || (art === 'max') === (d(x - e) > 0));
  }
  const text = ([art, x, y]) => mi(ART[art][3](fmt(x), fmt(y)));
  function werkstatt() {
    const exps = ANS[ansatz][1], z = bed.flatMap(([a, x, y]) => ART[a][2](x, y)), marken = bed.filter(b => ['punkt', 'max', 'min', 'wp', 'ber'].includes(b[0])).map(b => [b[1], b[0] === 'ber' ? 0 : b[2]]);
    const L = z.length ? A.gauss(z.map(q => A.steckbriefZeile(exps, q[0], q[1])), z.map(q => q[2])) : { art: 'unendlich', rang: 0 }, f = L.art === 'eindeutig' ? wert(exps, L.x) : null;
    zeichne(f, marken, f ? 'Graph der gefundenen Funktion mit den gegebenen Punkten' : 'Koordinatensystem mit den gegebenen Punkten'); const n = exps.length, falsch = f ? bed.filter(b => !erfuellt(f, b)) : [], entartet = f && Math.abs(L.x[0]) < 1e-9;
    $('aus').innerHTML = `<h2>Bedingungen</h2>` + (bed.length ? `<table class="tabelle"><thead><tr><th scope="col">Eigenschaft</th><td>Gleichung</td><td>eingesetzt</td><td></td></tr></thead><tbody>${bed.map((b, i) => { const q = ART[b[0]][2](b[1], b[2]).map(r => zeileTeX(exps, r)); return `<tr><th scope="row">${text(b)}</th><td>${q.map(r => `$${r[0]}$`).join('<br>')}</td><td>${q.map(r => `$${r[1]}$`).join('<br>')}</td><td><button type="button" class="btn ghost kl" data-weg="${i}" aria-label="${text(b)} entfernen">✕</button></td></tr>`; }).join('')}</tbody></table>` : '<p class="muted">Noch keine. Füge rechts Eigenschaften hinzu oder lade ein Beispiel.</p>')
      + (L.art === 'eindeutig' ? `<div class="regel">$$f(x)=${poly(exps, L.x)}$$</div>` : '') + `<p class="meldung ${L.art === 'keine' || falsch.length ? 'nok' : L.art === 'eindeutig' ? 'ok' : ''}">${L.art === 'keine' ? '<b>Keine Lösung.</b> Die Gleichungen widersprechen sich. Keine Funktion dieses Typs hat alle diese Eigenschaften.' : L.art === 'unendlich' ? `<b>Noch nicht eindeutig.</b> Der Ansatz hat ${n} Koeffizienten, bisher gibt es ${L.rang} unabhängige ${L.rang === 1 ? 'Gleichung' : 'Gleichungen'}. Es ${n - L.rang === 1 ? 'fehlt noch eine' : `fehlen noch ${n - L.rang}`}.` : falsch.length ? `<b>Vorsicht:</b> Die Gleichungen sind erfüllt, aber diese Eigenschaft liegt nicht vor: ${falsch.map(text).join(', ')}. f′(x) = 0 oder f″(x) = 0 ist nur eine notwendige Bedingung.` : `<b>Eindeutig bestimmt.</b> Alle Eigenschaften sind erfüllt.${entartet ? ' Der höchste Koeffizient ist aber 0, der Grad ist also kleiner als im Ansatz.' : ''}`}</p>`;
    $('aus').querySelectorAll('[data-weg]').forEach(b => b.onclick = () => { bed.splice(+b.dataset.weg, 1); werkstatt(); }); LernLab.mathe($('aus'));
  }
  const feld = () => { const a = ART[$('art').value]; $('byF').hidden = a[1] === null; if (a[1]) $('byL').textContent = a[1]; }; $('art').onchange = feld; feld();
  $('ans').onchange = () => { ansatz = +$('ans').value; werkstatt(); }; $('leer').onclick = () => { bed = []; werkstatt(); };
  $('dazu').onclick = () => { const a = $('art').value, x = zahl($('bx').value), y = ART[a][1] ? zahl($('by').value) : 0; if (![x, y].every(v => Number.isFinite(v) && Math.abs(v) <= 100)) { $('fehler').textContent = 'Gib Zahlen zwischen −100 und 100 ein, zum Beispiel 2,5.'; return; } if (bed.length >= 8) { $('fehler').textContent = 'Mehr als acht Bedingungen brauchst du nicht.'; return; } $('fehler').textContent = ''; bed.push([a, x, y]); werkstatt(); };
  const lade = i => { const b = BSP[i]; if (!b[2]) return; ansatz = b[1]; $('ans').value = ansatz; bed = b[2].map(q => [...q]); werkstatt(); }; $('bsp').onchange = e => lade(+e.target.value);

  // ---------- 3 Rätsel ----------
  let R = null;
  function neuesRaetsel() {
    for (;;) {
      const art = pick(['q', 'k1', 'k2', 'k3', 's', 'p']); let exps, c, b;
      if (art === 'q') { const k = pick([1, 2, -1, -2]), p = int(-3, 3), q = int(-4, 5), x = p + pick([1, 2, -1]); exps = [2, 1, 0]; c = [k, -2 * k * p, k * p * p + q]; b = [[k > 0 ? 'min' : 'max', p, q], ['punkt', x, k * (x - p) ** 2 + q]]; }
      else if (art === 's') { const k = pick([1, -1]), p = pick([1, 2]), d = int(-3, 5); exps = [4, 2, 0]; c = [k, -2 * k * p * p, d]; b = [[k > 0 ? 'min' : 'max', p, d - k * p ** 4], ['punkt', 0, d]]; }
      else if (art === 'p') { const k = pick([1, 2, -1]), p = pick([1, 2]); exps = [3, 1]; c = [k, -3 * k * p * p]; b = [[k > 0 ? 'min' : 'max', p, -2 * k * p ** 3]]; }
      else { const k = pick([1, 2, -1]), p = int(-2, 1), q = p + pick([2, 4]), d = int(-3, 4), m = (p + q) / 2; exps = [3, 2, 1, 0]; c = [k, -3 * k * m, 3 * k * p * q, d]; const f = wert(exps, c); b = art === 'k1' ? [[k > 0 ? 'max' : 'min', p, f(p)], [k > 0 ? 'min' : 'max', q, f(q)]] : art === 'k2' ? [['wp', m, f(m)], ['ext', q, 0], ['punkt', q + 1, f(q + 1)]] : [['punkt', 0, d], ['stg', 0, 3 * k * p * q], ['ext', p, 0], ['wst', m, 0]]; }
      const z = b.flatMap(([a, x, y]) => ART[a][2](x, y)), L = A.gauss(z.map(q => A.steckbriefZeile(exps, q[0], q[1])), z.map(q => q[2])), f = wert(exps, c);
      if (L.art !== 'eindeutig' || L.x.some((v, i) => Math.abs(v - c[i]) > 1e-6) || b.some(q => Math.abs(q[2]) > 40 || !erfuellt(f, q))) continue;
      R = { exps, c, b, f }; break;
    }
    const typ = { '2,1,0': 'eine quadratische Funktion', '4,2,0': 'eine achsensymmetrische ganzrationale Funktion 4. Grades (Achse: y-Achse)', '3,1': 'eine punktsymmetrische ganzrationale Funktion 3. Grades (Zentrum: Ursprung)', '3,2,1,0': 'eine ganzrationale Funktion 3. Grades' }[R.exps.join()];
    $('text').innerHTML = `<p>Gesucht ist ${typ} mit diesen Eigenschaften:</p><ul>${R.b.map(b => `<li>${text(b)}</li>`).join('')}</ul>`; $('ein').value = ''; $('aus').innerHTML = ''; raetsel(null);
  }
  const marken = () => R.b.filter(b => ['punkt', 'max', 'min', 'wp'].includes(b[0])).map(b => [b[1], b[2]]); let gezeigt = null;
  const raetsel = f => { gezeigt = f; zeichne(f, marken(), f ? 'Graph deines Terms mit den gegebenen Punkten' : 'Koordinatensystem mit den gegebenen Punkten'); };
  $('pruef').onclick = () => { const e = $('ein').value.trim(); if (!e) { $('aus').innerHTML = '<p class="meldung nok">Gib zuerst einen Term ein.</p>'; return; } let f; try { f = T.parse(e); } catch (x) { $('aus').innerHTML = `<p class="meldung nok">Das kann ich nicht lesen: ${x.message}.</p>`; return; }
    raetsel(f); const l = R.b.map(b => [erfuellt(f, b), text(b)]), typOk = [-3.1, -1.3, .4, 1.7, 2.9].every(x => Math.abs(f(x) - R.f(x)) < 1e-6 * (1 + Math.abs(R.f(x)))), alle = l.every(q => q[0]);
    $('aus').innerHTML = `<div class="meldung ${typOk ? 'ok' : 'nok'}"><b>${typOk ? 'Richtig, alle Bedingungen sind erfüllt.' : alle ? 'Die Eigenschaften stimmen, aber der Funktionstyp passt nicht.' : 'Noch nicht ganz.'}</b><ul>${l.map(q => `<li>${q[0] ? '✓' : '✗'} ${q[1]}</li>`).join('')}</ul></div>`; };
  $('loes').onclick = () => { raetsel(R.f); const z = R.b.flatMap(([a, x, y]) => ART[a][2](x, y)); $('aus').innerHTML = `<div class="regel"><p>Ansatz: $f(x)=${R.exps.map((n, i) => 'abcde'[i] + (n ? 'x' + (n > 1 ? `^{${n}}` : '') : '')).join('+')}$</p><ul>${z.map(q => zeileTeX(R.exps, q)).map(q => `<li>$${q[0]}$, also $${q[1]}$</li>`).join('')}</ul><p>Lösung: $f(x)=${poly(R.exps, R.c)}$</p></div>`; LernLab.mathe($('aus')); };
  $('neuR').onclick = neuesRaetsel; $('neuK').onclick = karten; $('ein').addEventListener('keydown', e => { if (e.key === 'Enter') $('pruef').click(); });

  auftraege($('a2'), [
    { t: 'Lade „Brückenbogen“. Wie hoch ist der Bogen an der Stelle x = 6?', typ: 'zahl', richtig: 3.2, tol: .005, einheit: '', tipp: 'Setze in den gefundenen Term ein: f(x) = −0,05x² + 5.', erkl: '$f(6)=-0{,}05\\cdot36+5=3{,}2$.' },
    { t: 'Wie viele unabhängige Bedingungen braucht man für eine ganzrationale Funktion 4. Grades ohne Symmetrie?', typ: 'zahl', richtig: 5, tol: .001, einheit: '', tipp: 'Zähle die Koeffizienten im Ansatz.', erkl: 'Der Ansatz $ax^4+bx^3+cx^2+dx+e$ hat fünf Unbekannte. Man braucht fünf unabhängige Gleichungen.' },
    { t: 'Lade „Widerspruch“. Warum gibt es keine Lösung?', typ: 'wahl', optionen: ['Eine Parabel hat nur eine Extremstelle.', 'Die Hochpunkte liegen zu hoch.', 'Es sind zu wenige Bedingungen.', 'Parabeln haben keinen Hochpunkt.'], richtig: 0, warum: ['', 'Auf die Höhe kommt es nicht an, sondern auf die Anzahl der Extremstellen.', 'Es sind sogar vier Gleichungen für drei Koeffizienten.', 'Nach unten geöffnete Parabeln haben einen Hochpunkt.'], erkl: '$f\'(x)=2ax+b$ hat für $a\\ne0$ nur eine Nullstelle. Hier wären es zwei. Mit $a=b=0$ wäre die Funktion konstant und ginge nicht durch beide Punkte.' },
    { t: 'Lade „Gleichungen erfüllt, trotzdem falsch“. Was ist passiert?', typ: 'wahl', optionen: ['Das Gleichungssystem wurde falsch gelöst.', 'Bei x = 0 liegt ein Tiefpunkt statt eines Hochpunkts, weil f′(0) = 0 beides zulässt.', 'Es gibt mehrere Lösungen.', 'Der Graph geht nicht durch die Punkte.'], richtig: 1, warum: ['Setze ein: Alle vier Gleichungen stimmen.', '', 'Die Lösung ist eindeutig.', 'Beide Punkte liegen auf dem Graphen.'], erkl: 'Der Punkt (0 | 0) liegt tiefer als (2 | 4). Bei einer Funktion 3. Grades liegt der Hochpunkt immer höher als der Tiefpunkt.' }]);
  lade(1); $('bsp').value = 1;
  const zeige = neu => { if (tab === 'ueb') { if (neu && !$('karten').children.length) karten(); else if (neu) $('aus').innerHTML = ''; } else if (tab === 'werk') werkstatt(); else if (neu && !R) neuesRaetsel(); else { if (neu) $('aus').innerHTML = ''; raetsel(gezeigt); } };
  reiter('reiter', t => { tab = t; zeige(true); }); LernLab.plot.onTheme(() => zeige(false)); document.querySelectorAll('.merk').forEach(m => LernLab.mathe(m));
})();
