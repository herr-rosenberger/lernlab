(() => {
  const { $, fmt, reiter, auftraege, achsen, schrift } = LernLab.labor, A = LernLab.analysis, T = LernLab.term, val = id => +$(id).value; let tab;
  const W = 800, H = 420, S = 2, cv = $('raum'), c = cv.getContext('2d'); cv.width = W * S; cv.height = H * S; const Q = LernLab.plot($('graph'), 800, 340);
  // [Name, Term, a, b]
  const FN = [['√x', 'sqrt(x)', 0, 4], ['0,5x (Kegel)', '0.5x', 0, 6], ['√(4 − x²) (Kugel)', 'sqrt(4-x^2)', -2, 2], ['2 (Zylinder)', '2', 0, 4], ['1 + 0,5·sin(2x)', '1+0.5sin(2x)', 0, 6], ['e^(−0,5x)', 'e^(-0.5x)', 0, 5]];
  FN.forEach((f, i) => $('fn').add(new Option(f[0], i))); $('fn').add(new Option('Eigene Eingabe', 'e')); let f = T.parse(FN[0][1]); $('eigen').value = FN[0][1];
  const rgb = s => (s.match(/[\d.]+/g) || [80, 80, 200]).slice(0, 3).map(Number), kz = l => `<div class="kennzahlen">${l.map(([g, w]) => `<div class="kennzahl"><span class="gr">${g}</span><span class="wert">${w}</span></div>`).join('')}</div>`;
  const farbRgb = n => { const s = Q.farbe(n); if (/^rgb/.test(s)) return rgb(s); const t = document.createElement('canvas').getContext('2d'); t.fillStyle = s; t.fillRect(0, 0, 1, 1); return [...t.getImageData(0, 0, 1, 1).data].slice(0, 3); };

  // ---------- 1 Körper: Flächenstücke sortiert von hinten nach vorne zeichnen ----------
  function koerper() {
    const a = val('a'), b = val('b'), n = val('n'), w = val('w') * Math.PI / 180, glatt = $('glatt').checked, psi = val('blick') * Math.PI / 180, th = .32;
    $('aO').textContent = fmt(a, 1); $('bO').textContent = fmt(b, 1); $('nO').textContent = n; $('wO').textContent = val('w') + '°'; $('blickO').textContent = val('blick') + '°';
    const r = x => Math.abs(f(x)), proben = Array.from({ length: 201 }, (_, i) => r(a + (b - a) * i / 200)), gut = proben.every(Number.isFinite), rm = Math.max(...proben.filter(Number.isFinite), .01), mitte = (a + b) / 2, sk = Math.min(560 / ((b - a) * Math.cos(psi) + 2 * rm * Math.abs(Math.sin(psi)) + .01), 165 / rm);
    // x: Drehachse, y: nach oben, z: nach vorne; erst um die Hochachse (psi), dann leicht nach vorne kippen (th)
    const pr = ([x, y, z]) => { const X = (x - mitte) * Math.cos(psi) + z * Math.sin(psi), Z = -(x - mitte) * Math.sin(psi) + z * Math.cos(psi); return [W / 2 + X * sk, H / 2 - (y * Math.cos(th) - Z * Math.sin(th)) * sk, Z * Math.cos(th) + y * Math.sin(th)]; };
    c.setTransform(S, 0, 0, S, 0, 0); c.clearRect(0, 0, W, H); const acc = farbRgb('--accent'), text = Q.farbe('--text'), teile = [], licht = [.35, .75, .56];
    const flaeche = (ps, nrm, rand) => { const q = ps.map(pr), X = nrm[0] * Math.cos(psi) + nrm[2] * Math.sin(psi), Z = -nrm[0] * Math.sin(psi) + nrm[2] * Math.cos(psi), hell = .5 + .5 * Math.abs(X * licht[0] + nrm[1] * licht[1] + Z * licht[2]); teile.push({ q, t: q.reduce((s, p) => s + p[2], 0) / q.length, hell, rand }); };
    if (gut && w > 0) {
      const K = Math.max(2, Math.round(44 * w / (2 * Math.PI))), M = glatt ? 48 : n, h = (b - a) / M, P = (x, ra, k) => { const p = w * k / K; return [x, ra * Math.cos(p), ra * Math.sin(p)]; };
      const deckel = (x, ra, vz) => { for (let k = 0; k < K; k++) flaeche([[x, 0, 0], P(x, ra, k), P(x, ra, k + 1)], [vz, 0, 0], k === 0 ? 0 : 0); };
      for (let i = 0; i < M; i++) { const x0 = a + i * h, x1 = x0 + h, r0 = glatt ? r(x0) : r(x0 + h / 2), r1 = glatt ? r(x1) : r0;
        for (let k = 0; k < K; k++) { const p = w * (k + .5) / K; flaeche([P(x0, r0, k), P(x1, r1, k), P(x1, r1, k + 1), P(x0, r0, k + 1)], [0, Math.cos(p), Math.sin(p)]); }
        if (!glatt || i === 0) deckel(x0, r0, -1); if (!glatt || i === M - 1) deckel(x1, r1, 1);
        if (w < 2 * Math.PI - .01) for (const k of [0, K]) flaeche([[x0, 0, 0], P(x0, r0, k), P(x1, r1, k), [x1, 0, 0]], [0, Math.sin(w * k / K), -Math.cos(w * k / K)]); }
    }
    teile.sort((p, q) => p.t - q.t); c.lineJoin = 'round';
    for (const t of teile) { const fa = `rgb(${acc.map(v => Math.round(Math.min(255, v * t.hell + 40 * (t.hell - .5)))).join()})`; c.beginPath(); t.q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = fa; c.fill(); c.strokeStyle = fa; c.lineWidth = .8; c.stroke(); }
    // Drehachse und erzeugender Graph
    const strich = (ps, farbe, d, dash = []) => { c.strokeStyle = farbe; c.lineWidth = d; c.setLineDash(dash); c.beginPath(); ps.map(pr).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.setLineDash([]); };
    const ue = (b - a) * .12 + .2; strich([[a - ue, 0, 0], [b + ue, 0, 0]], text, 1.5, [7, 5]); const e = pr([b + ue, 0, 0]); c.fillStyle = text; c.font = `600 16px ${getComputedStyle(document.body).fontFamily}`; c.fillText('x', e[0] + 8, e[1] + 5);
    if (gut) strich(proben.map((y, i) => [a + (b - a) * i / 200, y, 0]), Q.farbe('--f-mathematik'), 3);
    // Querschnitt mit Streifen
    const gg = x => f(x), [y0, y1] = Q.autoY(gg, a, b); const rand = (b - a) * .08 + .1; Q.view(a - rand, b + rand, Math.min(y0, 0), Math.max(y1, .5)); Q.clear(); Q.axes(); const hh = (b - a) / n;
    if (gut) for (let i = 0; i < n; i++) Q.rect(a + i * hh, a + (i + 1) * hh, 0, f(a + (i + .5) * hh), Q.farbe('--accent'), .28); Q.curve(x => x >= a - 1e-9 && x <= b + 1e-9 ? f(x) : NaN, Q.farbe('--f-mathematik')); achsen(Q, 'x', 'Radius f(x)', 800, 340);
    if (!gut) { $('aus').innerHTML = '<p class="meldung nok">Die Funktion ist nicht im ganzen Intervall definiert. Wähle andere Grenzen.</p>'; cv.setAttribute('aria-label', 'Kein Körper: Funktion nicht überall definiert'); return; }
    const Vn = A.scheiben(f, a, b, n), V = A.volumen(f, a, b); cv.setAttribute('aria-label', `Rotationskörper von x = ${fmt(a, 1)} bis x = ${fmt(b, 1)} aus ${n} Scheiben, größter Radius ${fmt(rm)}.`); $('graph').setAttribute('aria-label', `Graph von f mit ${n} Streifen. Jeder Streifen wird bei der Rotation zu einer Zylinderscheibe.`);
    $('aus').innerHTML = kz([['Dicke einer Scheibe', fmt(hh) + ' LE'], ['Summe der Scheiben', fmt(Vn) + ' VE'], ['Volumen (Integral)', fmt(V) + ' VE'], ['Abweichung', V > 0 ? fmt(100 * (Vn - V) / V, 2) + ' %' : '–']]) + `<p class="meldung">Das Volumen ist ${fmt(V / Math.PI, 3)} · π. ${val('w') < 360 ? 'Drehe den Winkel auf 360°, dann ist der Körper geschlossen.' : 'Der Radius jeder Scheibe ist der Funktionswert in der Mitte des Streifens.'}</p>`;
  }
  const setzeF = i => { const [, t, a, b] = FN[i]; f = T.parse(t); $('eigen').value = t; $('a').value = a; $('b').value = b; $('fehler').textContent = ''; };
  $('fn').onchange = e => { if (e.target.value !== 'e') setzeF(+e.target.value); zeichne(); };
  $('eigen').oninput = e => { try { f = T.parse(e.target.value); $('fn').value = 'e'; $('fehler').textContent = ''; zeichne(); } catch (x) { $('fehler').textContent = 'Das kann ich nicht lesen: ' + x.message + '.'; } };
  $('a').oninput = () => { if (val('a') >= val('b')) { $('b').value = val('a') + .5; if (val('a') >= val('b')) $('a').value = val('b') - .5; } zeichne(); }; $('b').oninput = () => { if (val('b') <= val('a')) { $('a').value = val('b') - .5; if (val('b') <= val('a')) $('b').value = val('a') + .5; } zeichne(); };
  let zug = null; cv.addEventListener('pointerdown', e => { zug = [e.clientX, val('blick')]; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (zug) { $('blick').value = zug[1] + (e.clientX - zug[0]) * .4; zeichne(); } }); ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { zug = null; }));

  // ---------- 2 Gefäße (Höhe 10 cm) ----------
  const GEF = [['Zylinderglas, f(x) = 3', () => 3], ['Trichter, f(x) = 0,4x', x => .4 * x], ['Schale, f(x) = 1,5·√x', x => 1.5 * Math.sqrt(Math.max(0, x))], ['Vase, f(x) = 2,5 + 1,5·sin(0,6x)', x => 2.5 + 1.5 * Math.sin(.6 * x)]];
  GEF.forEach((g, i) => $('form').add(new Option(g[0], i)));
  const Vh = (g, h) => A.volumen(g, 0, h);
  function gefaess() {
    const g = GEF[val('form')][1], h = val('h'), Jv = A.integralfunktion(x => Math.PI * g(x) ** 2, 0, 0, 10), V = Vh(g, h); $('hO').textContent = fmt(h, 1) + ' cm';
    Q.view(0, 10, 0, Jv(10) * 1.12); Q.clear(); Q.axes(); Q.curve(Jv, Q.farbe('--accent')); Q.line(h, 0, h, V, Q.farbe('--muted'), 1.5, [6, 4]); Q.dot(h, V, Q.farbe('--f-mathematik'), 7); achsen(Q, 'Füllhöhe h in cm', 'Volumen V in cm³', 800, 340);
    $('graph').setAttribute('aria-label', `Volumen abhängig von der Füllhöhe. Bei ${fmt(h, 1)} Zentimetern sind es ${fmt(V, 1)} Kubikzentimeter.`);
    const X = r => 390 + r * 24, Y = x => 270 - x * 24, pfad = bis => { const l = [], re = []; for (let i = 0; i <= 50; i++) { const x = bis * i / 50; l.push(`${X(-g(x)).toFixed(1)} ${Y(x).toFixed(1)}`); re.unshift(`${X(g(x)).toFixed(1)} ${Y(x).toFixed(1)}`); } return [l, re]; }, [l, re] = pfad(10), [fl, fr] = pfad(h);
    $('aus').innerHTML = `<div class="bild"><svg viewBox="0 0 780 300" role="img" aria-label="Gefäß im Längsschnitt, gefüllt bis ${fmt(h, 1)} Zentimeter"><path d="M${fl.join('L')}L${fr.join('L')}Z" fill="var(--accent)" opacity=".5"/>${h > 0 ? `<ellipse cx="390" cy="${Y(h)}" rx="${g(h) * 24}" ry="${g(h) * 5}" fill="var(--accent)" opacity=".7"/>` : ''}<path d="M${l.slice().reverse().join('L')}L${re.slice().reverse().join('L')}" fill="none" stroke="var(--text)" stroke-width="3" stroke-linejoin="round"/><ellipse cx="390" cy="${Y(10)}" rx="${g(10) * 24}" ry="${g(10) * 5}" fill="none" stroke="var(--text)" stroke-width="2"/><path d="M390 285V12" stroke="var(--muted)" stroke-dasharray="6 5"/><text x="400" y="20" font-size="15" fill="var(--text)">x</text></svg></div>` + kz([['Volumen V(h)', fmt(V, 1) + ' cm³'], ['Radius an der Oberfläche', fmt(g(h)) + ' cm'], ['Wasseroberfläche π·f(h)²', fmt(Math.PI * g(h) ** 2, 1) + ' cm²'], ['Fassungsvermögen', fmt(Vh(g, 10), 0) + ' cm³']]) + '<p class="meldung">V(h) ist eine Integralfunktion. Ihre Steigung an der Stelle h ist die Größe der Wasseroberfläche: Dort bringt jeder Millimeter Höhe am meisten, wo das Gefäß am weitesten ist.</p>';
  }
  const zeichne = () => tab === 'koerper' ? koerper() : gefaess();
  ['n', 'w', 'blick', 'glatt', 'form', 'h'].forEach(i => $(i).addEventListener('input', zeichne));

  auftraege($('a1'), [
    { t: 'Berechne das Volumen für f(x) = √x auf [0; 4] mit dem Integral. Gib eine Dezimalzahl an.', typ: 'zahl', richtig: 8 * Math.PI, tol: .003, einheit: 'VE', tipp: 'Quadriere zuerst: (√x)² = x.', erkl: '$V=\\pi\\int_0^4 x\\,dx=\\pi\\left[\\tfrac12x^2\\right]_0^4=8\\pi\\approx25{,}13$.' },
    { t: 'Kegel mit f(x) = 0,5x auf [0; 6]: Um wie viel Prozent sind zwei Scheiben zusammen kleiner als der Kegel?', typ: 'zahl', richtig: 6.25, tol: .01, einheit: '%', tipp: 'Stelle n = 2 ein und lies die Abweichung ab.', erkl: 'Schon zwei Scheiben treffen das Volumen gut, weil der Radius in der Streifenmitte abgelesen wird. Mit doppelt so vielen Scheiben sinkt die Abweichung auf ein Viertel.' },
    { t: 'Jemand rechnet $V=\\pi\\cdot\\left(\\int_a^b f(x)\\,dx\\right)^2$. Was ist daran falsch?', typ: 'wahl', optionen: ['Nichts, das ist dasselbe.', 'Erst muss man f(x) quadrieren und dann integrieren, weil jede Scheibe ihren eigenen Radius hat.', 'Es fehlt der Faktor 2.', 'π muss unter das Quadrat.'], richtig: 1, warum: ['Probiere f(x) = 2 auf [0; 4]: Der Zylinder hat 16π, die falsche Formel liefert 64π.', '', 'Den Faktor 2 gibt es beim Umfang, nicht bei der Kreisfläche.', 'Die Kreisfläche ist π·r², nur der Radius wird quadriert.'], erkl: 'Die Kreisfläche $\\pi\\cdot(f(x))^2$ entsteht an jeder Stelle $x$ einzeln. Erst danach wird summiert.' },
    { t: 'Eine Halbkreislinie mit Radius 2 rotiert. Welches Volumen hat die Kugel?', typ: 'zahl', richtig: 32 * Math.PI / 3, tol: .003, einheit: 'VE', tipp: 'Quadriert ergibt sich 4 − x². Die Grenzen sind −2 und 2.', erkl: '$\\pi\\int_{-2}^{2}(4-x^2)\\,dx=\\tfrac{32}{3}\\pi$. Das passt zur Kugelformel $\\tfrac43\\pi r^3$ mit $r=2$.' }]);
  auftraege($('a2'), [
    { t: 'Zylinderglas: Bis zu welcher Höhe musst du für 100 cm³ füllen?', typ: 'zahl', richtig: 100 / (9 * Math.PI), tol: .02, einheit: 'cm', tipp: 'V(h) = 9π · h', erkl: '$h=\\dfrac{100}{9\\pi}\\approx3{,}54$.' },
    { t: 'Der Trichter ist bis zur halben Höhe gefüllt. Welcher Anteil des Fassungsvermögens ist das?', typ: 'wahl', optionen: ['die Hälfte', 'ein Viertel', 'ein Achtel', 'ein Drittel'], richtig: 2, warum: ['Unten ist der Trichter viel enger als oben.', 'Auch der Radius halbiert sich, und er geht quadratisch ein. Dazu kommt die halbe Höhe.', '', 'Lies V(5) und V(10) ab und teile.'], erkl: 'V(h) ist proportional zu h³. Bei halber Höhe ist es (½)³ = ⅛ des Volumens.' },
    { t: 'In die Vase läuft gleichmäßig Wasser. Wo steigt der Wasserspiegel am schnellsten?', typ: 'wahl', optionen: ['wo die Vase am weitesten ist', 'wo die Vase am engsten ist', 'überall gleich schnell'], richtig: 1, warum: ['Dort verteilt sich das Wasser auf eine große Fläche, der Spiegel steigt langsam.', '', 'Das gilt nur beim Zylinderglas.'], erkl: 'An engen Stellen ist die Wasseroberfläche klein. Dieselbe Menge Wasser ergibt dort mehr Höhe.' },
    { t: 'Wie viel fasst die Schale mit f(x) = 1,5·√x bis zum Rand bei 10 cm? Rechne mit dem Integral.', typ: 'zahl', richtig: 112.5 * Math.PI, tol: .005, einheit: 'cm³', tipp: '(1,5·√x)² = 2,25x', erkl: '$V=\\pi\\int_0^{10}2{,}25x\\,dx=112{,}5\\pi\\approx353$.' }]);
  reiter('reiter', t => { tab = t; zeichne(); }); LernLab.plot.onTheme(zeichne); document.querySelectorAll('.merk').forEach(m => LernLab.mathe(m));
})();
