(() => {
  const { $, fmt, reiter, auftraege, achsen, schrift } = LernLab.labor, A = LernLab.analysis, T = LernLab.term, val = id => +$(id).value; let tab;
  const P = LernLab.plot($('g'), 800, 440), Q = LernLab.plot($('fa'), 800, 320), mi = s => String(s).replace(/-/g, '−'), kz = l => `<div class="kennzahlen">${l.map(([g, w]) => `<div class="kennzahl"><span class="gr">${g}</span><span class="wert">${w}</span></div>`).join('')}</div>`;
  // n Name, t Term, x/y Ausschnitt, a [min, max, Start], ort Ortskurve der Extrempunkte, weg Lösungsweg
  const SCH = [
    { n: 'x² − 2ax', t: 'x^2-2ax', x: [-4, 4], y: [-7, 9], a: [-2.5, 2.5, 1], ort: '-x^2', weg: '$f_a\'(x)=2x-2a=0$ liefert $x=a$ und $T(a\\,|\\,-a^2)$. Aus $x=a$ folgt $y=-x^2$.' },
    { n: 'x³ − 3a²x', t: 'x^3-3a^2x', x: [-4, 4], y: [-12, 12], a: [0.2, 2, 1], ort: '-2x^3', weg: '$f_a\'(x)=3x^2-3a^2=0$ liefert $x=\\pm a$. Für $x=a$ ist $y=a^3-3a^3=-2a^3$, also $y=-2x^3$. Für $x=-a$ ergibt sich dieselbe Kurve.' },
    { n: 'x · e^(−ax)', t: 'x*e^(-ax)', x: [-1, 7], y: [-1.5, 2.2], a: [0.2, 2, 0.5], ort: 'x/e', weg: '$f_a\'(x)=(1-ax)\\,e^{-ax}=0$ liefert $x=\\frac1a$ und $y=\\frac{1}{a}e^{-1}$. Aus $x=\\frac1a$ folgt $y=\\frac{x}{e}$ (für $x>0$).' },
    { n: '(x + a) · e^(−x)', t: '(x+a)*e^(-x)', x: [-3, 5], y: [-3, 8], a: [-2, 3, 1], ort: 'e^(-x)', weg: '$f_a\'(x)=(1-x-a)\\,e^{-x}=0$ liefert $x=1-a$. Dort ist $x+a=1$, also $y=e^{-x}$.' },
    { n: 'x − a · ln x', t: 'x-a*ln(x)', x: [0, 7], y: [-1, 8], a: [0.2, 4, 1.5], ort: 'x-x*ln(x)', weg: '$f_a\'(x)=1-\\frac{a}{x}=0$ liefert $x=a$ und $y=a-a\\ln a$. Mit $a=x$ folgt $y=x-x\\ln x$ (für $x>0$).' },
    { n: 'e^x − ax', t: 'e^x-ax', x: [-3, 3], y: [-4, 9], a: [0.2, 5, 2], ort: '(1-x)*e^x', weg: '$f_a\'(x)=e^x-a=0$ liefert $x=\\ln a$, also $a=e^x$. Einsetzen: $y=e^x-e^x\\cdot x=(1-x)\\,e^x$.' }];
  const FL = [
    { n: 'ax − x²', t: 'ax-x^2', b: a => a, x: [-.5, 4.5], y: [-1, 4.5], a: [.5, 4, 2] },
    { n: 'a · x · (2 − x)', t: 'a*x*(2-x)', b: () => 2, x: [-.5, 2.5], y: [-1, 4.5], a: [.5, 4, 2] },
    { n: 'x² · (a − x)', t: 'x^2*(a-x)', b: a => a, x: [-.5, 4], y: [-1, 7], a: [.5, 3.5, 2] },
    { n: 'x − ax²', t: 'x-a*x^2', b: a => 1 / a, x: [-.3, 3], y: [-.3, .8], a: [.4, 3, 1] }];
  SCH.forEach((s, i) => $('fn').add(new Option(s.n, i))); $('fn').add(new Option('Eigene Eingabe', 'e')); FL.forEach((s, i) => $('ff').add(new Option(s.n, i)));
  let s = SCH[0], g = T.parse(s.t, ['a']), gefunden = false;
  const setzeA = r => { $('a').min = r[0]; $('a').max = r[1]; $('a').value = r[2]; };
  const liste = (xs, f) => xs.length ? xs.map(f).join(', ') : 'keine', pkt = p => mi(`(${fmt(p.x)} | ${fmt(p.y)})`);

  function schar() {
    const a = val('a'), f = x => g(x, { a }), [x0, x1] = s.x; $('aO').textContent = mi(fmt(a, 1)); P.view(x0, x1, ...s.y); P.clear(); P.axes();
    if ($('mehr').checked) for (let i = 0; i <= 6; i++) { const b = +$('a').min + (+$('a').max - +$('a').min) * i / 6; P.curve(x => g(x, { a: b }), P.farbe('--muted'), 1); }
    if (tab === 'ort') { for (let i = 0; i <= 40; i++) { const b = +$('a').min + (+$('a').max - +$('a').min) * i / 40; A.extrema(x => g(x, { a: b }), x0, x1).forEach(p => P.dot(p.x, p.y, P.farbe('--f-mathematik'), 3)); } if (gefunden && s.ort) P.curve(T.parse(s.ort), P.farbe('--f-mathematik'), 2.5); }
    if (tab === 'schar' && $('abl').checked) P.curve(A.ableitung(f), P.farbe('--f-mathematik'), 2);
    P.curve(f, P.farbe('--accent'), 4); const e = A.extrema(f, x0, x1), w = A.wendestellen(f, x0, x1), n = A.nullstellen(f, x0, x1); e.forEach(p => P.dot(p.x, p.y, P.farbe('--text'), 7)); achsen(P, 'x', `f(x) für a = ${mi(fmt(a, 1))}`, 800, 440);
    $('g').setAttribute('aria-label', `Graph der Schar für a = ${fmt(a, 1)}. Nullstellen: ${liste(n, x => fmt(x))}. Extrempunkte: ${liste(e, pkt)}.`);
    $('aus').innerHTML = kz([['Nullstellen', liste(n, x => mi(fmt(x)))], ['Extrempunkte', liste(e, p => (p.art === 'max' ? 'H' : 'T') + pkt(p))], ['Wendepunkte', liste(w, x => 'W' + pkt({ x, y: f(x) }))]]) + `<p class="muted">Gerundete Werte im gezeigten Ausschnitt.${tab === 'schar' && $('abl').checked ? ' Orange: Graph der Ableitung.' : tab === 'ort' ? ' Orange Punkte: Extrempunkte für viele Werte von a.' : ''}</p>`;
  }
  function flaeche() {
    const q = FL[val('ff')], a = val('a'), h = T.parse(q.t, ['a']), f = x => h(x, { a }), b = q.b(a), I = u => A.integral(x => h(x, { a: u }), 0, q.b(u)); $('aO').textContent = fmt(a, 1);
    P.view(...q.x, ...q.y); P.clear(); P.axes(); P.area(f, 0, b, P.farbe('--accent'), P.farbe('--f-mathematik')); P.curve(f, P.farbe('--accent'), 4); achsen(P, 'x', `f(x) für a = ${fmt(a, 1)}`, 800, 440);
    const [a0, a1] = q.a, mx = Math.max(I(a0), I(a1)) * 1.12; Q.view(0, a1, 0, mx); Q.clear(); Q.axes(); const st = Array.from({ length: 81 }, (_, i) => a0 + (a1 - a0) * i / 80), w = st.map(I), k = (st[1] - st[0]); Q.curve(u => { if (u < a0) return NaN; const i = Math.min(79, Math.floor((u - a0) / k)), t = (u - st[i]) / k; return w[i] * (1 - t) + w[i + 1] * t; }, Q.farbe('--f-mathematik')); Q.dot(a, I(a), Q.farbe('--text'), 7); achsen(Q, 'Parameter a', 'Flächeninhalt A(a)', 800, 320);
    $('g').setAttribute('aria-label', `Graph für a = ${fmt(a, 1)} mit der Fläche zwischen 0 und ${fmt(b)}.`); $('fa').setAttribute('aria-label', `Flächeninhalt abhängig von a. Für a = ${fmt(a, 1)} beträgt er ${fmt(I(a), 3)}.`);
    $('aus').innerHTML = kz([['Nullstellen', `0 und ${fmt(b)}`], ['Flächeninhalt A(a)', fmt(I(a), 3) + ' FE']]) + '<p class="meldung">Die Grenzen des Integrals hängen oft selbst von a ab. Bestimme zuerst die Nullstellen in Abhängigkeit von a.</p>';
  }
  const zeichne = () => tab === 'flaeche' ? flaeche() : schar();
  const waehle = i => { s = SCH[i]; g = T.parse(s.t, ['a']); $('eigen').value = s.t; $('fehler').textContent = ''; setzeA(s.a); gefunden = false; $('ok').value = ''; $('fb').innerHTML = ''; };
  $('fn').onchange = e => { if (e.target.value !== 'e') waehle(+e.target.value); else if (tab === 'ort') { $('fn').value = 0; waehle(0); } zeichne(); };
  $('eigen').oninput = e => { try { g = T.parse(e.target.value, ['a']); s = { x: [-5, 5], y: [-8, 8], a: [-3, 3, 1] }; if ($('fn').value !== 'e') { $('fn').value = 'e'; setzeA(s.a); } $('fehler').textContent = ''; zeichne(); } catch (x) { $('fehler').textContent = 'Das kann ich nicht lesen: ' + x.message + '.'; } };
  $('ff').onchange = () => { setzeA(FL[val('ff')].a); zeichne(); }; ['a', 'mehr', 'abl'].forEach(i => $(i).addEventListener('input', zeichne));
  const sag = (ok, t) => { $('fb').innerHTML = `<p class="meldung ${ok === null ? '' : ok ? 'ok' : 'nok'}">${t}</p>`; LernLab.mathe($('fb')); }, PX = [.3, .8, 1.4, 1.9, 2.6, 3.3];
  $('pruef').onclick = () => { const e = $('ok').value.trim(); if (!e) return sag(false, 'Gib zuerst einen Term ein.'); if (/(^|[^a-z])a(?![a-z])/i.test(e)) return sag(false, 'In der Ortskurve darf kein a mehr vorkommen. Löse die x-Koordinate des Extrempunkts nach a auf und setze ein.');
    try { gefunden = T.gleich(e.replace(/^\s*y\s*=/i, ''), s.ort, { punkte: PX, parameter: ['c'] }); } catch (x) { return sag(false, 'Das kann ich nicht lesen: ' + x.message + '.'); } sag(gefunden, gefunden ? '<b>Richtig.</b> ' + s.weg : 'Das passt noch nicht. Bestimme zuerst den Extrempunkt in Abhängigkeit von a und eliminiere dann a.'); zeichne(); };
  $('loes').onclick = () => { gefunden = true; sag(null, s.weg); zeichne(); };

  auftraege($('a1'), [
    { t: 'Schar x² − 2ax: Welcher Punkt liegt auf allen Graphen?', typ: 'wahl', optionen: ['(0 | 0)', '(1 | −1)', '(2 | 0)', 'Es gibt keinen.'], richtig: 0, warum: ['', 'Das ist nur der Tiefpunkt für a = 1.', 'Das ist nur für a = 1 eine Nullstelle.', 'Verschiebe a und beobachte, welcher Punkt sich nicht bewegt.'], erkl: '$x^2-2ax=x^2-2bx$ für $a\\ne b$ geht nur für $x=0$. Dort ist $f_a(0)=0$.' },
    { t: 'Schar x − a · ln x: An welcher Stelle x schneiden sich alle Graphen?', typ: 'zahl', richtig: 1, tol: .01, einheit: '', tipp: 'Wann hat a keinen Einfluss mehr? Dafür muss der Faktor bei a null sein.', erkl: 'Bei $\\ln x=0$ fällt $a$ heraus, also bei $x=1$. Der gemeinsame Punkt ist $(1\\,|\\,1)$.' },
    { t: 'Schar eˣ − ax: Für welchen Wert von a liegt der Tiefpunkt auf der x-Achse?', typ: 'zahl', richtig: Math.E, tol: .02, einheit: '', tipp: 'Der Tiefpunkt ist T(ln a | a − a·ln a). Setze die y-Koordinate gleich 0.', erkl: '$a(1-\\ln a)=0$ liefert $\\ln a=1$, also $a=e\\approx2{,}72$.' },
    { t: 'Warum hat die Schar (x + a) · e^(−x) keinen gemeinsamen Punkt?', typ: 'wahl', optionen: ['Weil e^(−x) nie null wird und a deshalb an jeder Stelle den Funktionswert verändert.', 'Weil jeder Graph eine andere Nullstelle hat.', 'Weil a auch negativ sein kann.', 'Weil die Graphen verschiedene Hochpunkte haben.'], richtig: 0, warum: ['', 'Auch Graphen mit verschiedenen Nullstellen können sich in einem gemeinsamen Punkt schneiden.', 'Das Vorzeichen von a spielt hier keine Rolle.', 'Das gilt auch für Scharen mit gemeinsamem Punkt.'], erkl: '$f_a(x)-f_b(x)=(a-b)\\,e^{-x}$ ist für $a\\ne b$ nie null.' }]);
  auftraege($('a2'), [
    { t: 'Eine Schar hat den Tiefpunkt T(a | −a²). Jemand gibt als Ortskurve y = −a² an. Was fehlt?', typ: 'wahl', optionen: ['Nichts, das ist die Ortskurve.', 'Man muss a durch x ersetzen, weil x = a gilt: y = −x².', 'Man muss noch ableiten.', 'Man muss a = 0 einsetzen.'], richtig: 1, warum: ['Eine Ortskurve ist eine Gleichung zwischen x und y. Hier kommt x nicht vor.', '', 'Abgeleitet wurde schon, um T zu finden.', 'Dann bekommt man nur einen einzigen Tiefpunkt.'], erkl: 'Die Ortskurve beschreibt alle Tiefpunkte auf einmal. Der Parameter muss deshalb verschwinden.' },
    { t: 'Schar x · e^(−ax): Für welchen Wert von a hat der Hochpunkt die y-Koordinate 1?', typ: 'zahl', richtig: 1 / Math.E, tol: .02, einheit: '', tipp: 'Der Hochpunkt ist H(1/a | 1/(a·e)).', erkl: '$\\frac{1}{ae}=1$ liefert $a=\\frac1e\\approx0{,}37$. Der Hochpunkt liegt dann bei $x=e$.' },
    { t: 'Ein Extrempunkt einer Schar ist E(2a | 8a³). Welche Ortskurve gehört dazu?', typ: 'wahl', optionen: ['y = x³', 'y = 8x³', 'y = 4x²', 'y = 2x³'], richtig: 0, warum: ['', 'Du hast a = x eingesetzt. Aus x = 2a folgt aber a = x/2.', 'Der Exponent 3 bleibt erhalten.', 'Rechne nach: 8 · (x/2)³.'], erkl: '$a=\\frac{x}{2}$, also $y=8\\cdot\\frac{x^3}{8}=x^3$.' }]);
  auftraege($('a3'), [
    { t: 'Schar ax − x²: Für welches a hat die Fläche den Inhalt 36? Der Regler reicht nicht so weit, rechne.', typ: 'zahl', richtig: 6, tol: .005, einheit: '', tipp: 'Integriere von 0 bis a. Es ergibt sich A(a) = a³/6.', erkl: '$\\frac{a^3}{6}=36$ liefert $a^3=216$, also $a=6$.' },
    { t: 'Schar x² · (a − x): Wie ändert sich der Flächeninhalt, wenn sich a verdoppelt?', typ: 'wahl', optionen: ['Er verdoppelt sich.', 'Er vervierfacht sich.', 'Er wird 8-mal so groß.', 'Er wird 16-mal so groß.'], richtig: 3, warum: ['Vergleiche A(1) und A(2) am Regler.', 'Vergleiche A(1) und A(2) am Regler.', 'Das gilt für ax − x². Hier ist die Potenz höher.', ''], erkl: '$A(a)=\\frac{a^4}{12}$. Mit $2a$ statt $a$ entsteht der Faktor $2^4=16$.' },
    { t: 'Schar x − ax²: Für welches a beträgt der Flächeninhalt 2/3?', typ: 'zahl', richtig: .5, tol: .01, einheit: '', tipp: 'Die rechte Nullstelle ist 1/a. Damit wird A(a) = 1/(6a²).', erkl: '$\\frac{1}{6a^2}=\\frac23$ liefert $a^2=\\frac14$, also $a=0{,}5$ (für $a>0$).' }]);
  waehle(0); reiter('reiter', t => { tab = t; if (t === 'flaeche') setzeA(FL[val('ff')].a); else if ($('fn').value === 'e' && t === 'ort') { $('fn').value = 0; waehle(0); } else setzeA(s.a); zeichne(); }); LernLab.plot.onTheme(zeichne); document.querySelectorAll('.merk').forEach(m => LernLab.mathe(m));
})();
