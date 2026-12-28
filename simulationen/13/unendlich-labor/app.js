(() => {
  const { $, fmt, reiter, auftraege, achsen, schrift } = LernLab.labor, val = id => +$(id).value; let tab;
  const P = LernLab.plot($('fl'), 800, 360), Q = LernLab.plot($('gr'), 800, 320), kz = l => `<div class="kennzahlen">${l.map(([g, w]) => `<div class="kennzahl"><span class="gr">${g}</span><span class="wert">${w}</span></div>`).join('')}</div>`;
  const gross = v => v >= 1e4 ? Math.round(v).toLocaleString('de-DE') : fmt(v, v < 10 ? 2 : v < 100 ? 1 : 0), klein = v => v >= .01 ? fmt(v, 3) : (+v.toPrecision(2)).toLocaleString('de-DE', { maximumFractionDigits: 8 });
  // Modelle: Integral I(Grenze) exakt, Grenzwert lim (Infinity: kein endlicher Wert)
  const potenz = k => ({ f: x => x > 0 ? x ** -k : NaN, name: `1/x${k === 1 ? '' : '^' + fmt(k)}` });
  function modell() {
    const k = val('k');
    if (tab === 'pol') return { ...potenz(k), I: a => k === 1 ? -Math.log(a) : (1 - a ** (1 - k)) / (1 - k), lim: k < 1 ? 1 / (1 - k) : Infinity };
    const art = $('fn').value;
    if (art === 'exp') return { f: x => Math.exp(-k * x), name: `e^(−${fmt(k)}x)`, a: 0, I: b => (1 - Math.exp(-k * b)) / k, lim: 1 / k };
    if (art === 'gl') return { f: x => 2 * x * Math.exp(-x * x), name: '2x·e^(−x²)', a: 0, I: b => 1 - Math.exp(-b * b), lim: 1 };
    return { ...potenz(k), a: 1, I: b => k === 1 ? Math.log(b) : (b ** (1 - k) - 1) / (1 - k), lim: k > 1 ? 1 / (k - 1) : Infinity };
  }
  // unteres Diagramm: Integral abhängig von der Grenze (log. Achse), Grenzwert gestrichelt
  function verlauf(I, lim, s, xt, yt, extra) {
    const mx = Number.isFinite(lim) ? lim * 1.35 : Math.max(2, Math.min(60, I(6) * 1.1)); Q.view(0, 6, 0, mx); Q.clear(); Q.axes(); if (Number.isFinite(lim)) { Q.line(0, lim, 6, lim, Q.farbe('--f-mathematik'), 2, [8, 6]); schrift(Q, `Grenzwert ${fmt(lim)}`, 700, Q.Y(lim) - 10, '--f-mathematik', { fett: 1 }); }
    if (extra) Q.curve(extra, Q.farbe('--f-mathematik')); Q.curve(I, Q.farbe('--accent')); Q.dot(s, Math.min(I(s), mx), Q.farbe('--text'), 7); achsen(Q, xt, yt, 800, 320);
  }
  function flaeche() {
    const m = modell(), s = val('g'), pol = tab === 'pol', g = pol ? 10 ** -s : 10 ** s, I = m.I(g), endlich = Number.isFinite(m.lim); $('kO').textContent = fmt(val('k')); $('kfeld').hidden = !pol && $('fn').value === 'gl'; $('gO').textContent = pol ? `a = ${klein(g)}` : `b = ${gross(g)}`;
    if (pol) { P.view(0, 1.15, 0, 12); P.clear(); P.axes(); P.area(m.f, g, 1, P.farbe('--accent'), P.farbe('--f-mathematik')); P.curve(m.f, P.farbe('--text')); P.line(g, 0, g, 12, P.farbe('--f-mathematik'), 2, [6, 4]); }
    else { const x1 = Math.max(6, Math.min(12, g * 1.15)); P.view(0, x1, 0, m.a ? 1.4 : 1.15); P.clear(); P.axes(); P.area(m.f, m.a, Math.min(g, x1), P.farbe('--accent'), P.farbe('--f-mathematik')); P.curve(m.f, P.farbe('--text')); if (g < x1) P.line(g, 0, g, 2, P.farbe('--f-mathematik'), 2, [6, 4]); else schrift(P, `Grenze b = ${gross(g)} liegt weit rechts außerhalb →`, 590, 120, '--f-mathematik', { fett: 1 }); }
    achsen(P, 'x', 'f(x) = ' + m.name, 800, 360); verlauf(u => m.I(pol ? 10 ** -u : 10 ** u), m.lim, s, pol ? '−log₁₀ a  (rechts: a nahe 0)' : 'log₁₀ b  (rechts: b sehr groß)', 'Wert des Integrals');
    $('fl').setAttribute('aria-label', `Graph von f(x) = ${m.name} mit der Fläche ${pol ? `von ${klein(g)} bis 1` : `von ${m.a} bis ${gross(g)}`}. Inhalt ${fmt(I, 4)}.`); $('gr').setAttribute('aria-label', endlich ? `Das Integral nähert sich dem Grenzwert ${fmt(m.lim)}.` : 'Das Integral wächst über alle Grenzen.');
    const st = pol ? [.1, .01, .001, 1e-4, 1e-6] : [10, 100, 1e3, 1e4, 1e6];
    $('aus').innerHTML = kz([[pol ? 'untere Grenze a' : 'obere Grenze b', pol ? klein(g) : gross(g)], ['Integral', fmt(I, 4)], ['Grenzwert', endlich ? fmt(m.lim, 4) : 'kein endlicher']]) + `<table class="tabelle"><thead><tr><th scope="col">Grenze ${pol ? 'a' : 'b'}</th>${st.map(x => `<td>${pol ? klein(x) : gross(x)}</td>`).join('')}</tr></thead><tbody><tr><th scope="row">Integral</th>${st.map(x => `<td>${fmt(m.I(x), 4)}</td>`).join('')}</tr></tbody></table><p class="meldung">${endlich ? `Die Fläche ${pol ? 'reicht unendlich weit nach oben' : 'hört nie auf'}, aber ihr Inhalt bleibt unter ${fmt(m.lim)}. Das uneigentliche Integral hat den Wert <b>${fmt(m.lim, 4)}</b>.` : 'Das Integral wird größer als jede Zahl, manchmal nur sehr langsam. Das uneigentliche Integral hat <b>keinen endlichen Wert</b>.'}</p>`;
  }
  function horn() {
    const s = val('g'), b = 10 ** s, V = Math.PI * (1 - 1 / b), Fl = Math.log(b); $('gO').textContent = `b = ${gross(b)}`; const x1 = Math.max(6, Math.min(12, b * 1.15)), e = Math.min(b, x1);
    P.view(0, x1, -1.25, 1.25); P.clear(); P.axes(); P.area(x => 1 / x, 1, e, P.farbe('--accent'), P.farbe('--accent')); P.area(x => -1 / x, 1, e, P.farbe('--accent'), P.farbe('--accent')); [1, -1].forEach(v => P.curve(x => x >= 1 ? v / x : NaN, P.farbe('--text')));
    const el = (x, r) => { const c = P.ctx; c.save(); c.strokeStyle = P.farbe('--text'); c.lineWidth = 2; c.beginPath(); c.ellipse(P.X(x), P.Y(0), 9 * r + 2, P.Y(0) - P.Y(r), 0, 0, 7); c.stroke(); c.restore(); }; el(1, 1); if (b < x1) el(b, 1 / b); else schrift(P, `Das Horn geht weiter bis b = ${gross(b)} →`, 600, 60, '--f-mathematik', { fett: 1 }); achsen(P, 'x', 'Radius 1/x', 800, 360);
    verlauf(u => Math.PI * (1 - 10 ** -u), Math.PI, s, 'log₁₀ b  (rechts: b sehr groß)', 'Volumen in VE'); $('fl').setAttribute('aria-label', `Längsschnitt des Horns von 1 bis ${gross(b)}`); $('gr').setAttribute('aria-label', 'Das Volumen nähert sich dem Grenzwert π.');
    $('aus').innerHTML = kz([['Länge bis b', gross(b)], ['Fläche unter dem Graphen', fmt(Fl, 3) + ' FE'], ['Volumen des Horns', fmt(V, 4) + ' VE']]) + `<p class="meldung">Fläche unter dem Graphen: ln b, wächst ohne Grenze. Volumen: π·(1 − 1/b), bleibt unter π ≈ 3,1416.</p>`;
  }
  const zeichne = () => tab === 'horn' ? horn() : flaeche(); ['fn', 'k', 'g'].forEach(i => $(i).addEventListener('input', zeichne));
  auftraege($('a1'), [
    { t: 'Welchen Wert hat $\\int_1^{\\infty}\\frac{1}{x^{1{,}5}}\\,dx$?', typ: 'zahl', richtig: 2, tol: .005, einheit: '', tipp: 'Eine Stammfunktion ist $-2x^{-0{,}5}$. Was passiert damit für große $x$?', erkl: '$\\left[-\\tfrac{2}{\\sqrt{x}}\\right]_1^b=2-\\tfrac{2}{\\sqrt b}\\to2$.' },
    { t: 'Die Graphen von 1/x und 1/x² sehen ähnlich aus. Warum hat nur eine der Flächen einen endlichen Inhalt?', typ: 'wahl', optionen: ['1/x wird nie null, 1/x² schon.', 'ln b wächst über alle Grenzen, 1 − 1/b dagegen nähert sich 1.', 'Die Fläche unter 1/x² hört irgendwann auf.', 'Beide Flächen sind unendlich groß.'], richtig: 1, warum: ['Keine der beiden Funktionen wird null.', '', 'Auch 1/x² bleibt immer positiv. Die Fläche hört nie auf.', 'Schau in die Tabelle für k = 2.'], erkl: 'Entscheidend ist, wie schnell die Funktion gegen null geht. 1/x fällt dafür zu langsam.' },
    { t: 'Bis zu welcher Grenze b musst du bei f(x) = 1/x gehen, damit das Integral den Wert 10 erreicht?', typ: 'zahl', richtig: Math.exp(10), tol: .1, einheit: '', tipp: 'Löse ln b = 10.', erkl: 'b = e¹⁰ ≈ 22026. Das Integral wächst sehr langsam, überschreitet aber jede Zahl.' },
    { t: 'Berechne $\\int_0^{\\infty}e^{-0{,}5x}\\,dx$.', typ: 'zahl', richtig: 2, tol: .005, einheit: '', tipp: 'Eine Stammfunktion ist $-2e^{-0{,}5x}$.', erkl: '$\\left[-2e^{-0{,}5x}\\right]_0^b=2-2e^{-0{,}5b}\\to2$.' }]);
  auftraege($('a2'), [
    { t: 'Welchen Wert hat $\\int_0^1\\frac{1}{\\sqrt x}\\,dx$?', typ: 'zahl', richtig: 2, tol: .005, einheit: '', tipp: 'Stelle k = 0,5 ein. Eine Stammfunktion ist $2\\sqrt x$.', erkl: '$\\left[2\\sqrt x\\right]_a^1=2-2\\sqrt a\\to2$ für $a\\to0$.' },
    { t: 'Für welche Exponenten k hat die Fläche an der Polstelle einen endlichen Inhalt?', typ: 'wahl', optionen: ['für k < 1', 'für k > 1', 'für k = 1', 'für alle k'], richtig: 0, warum: ['', 'Das gilt für die Grenze gegen unendlich. An der Polstelle ist es umgekehrt.', 'Bei k = 1 ist das Integral −ln a und wächst über alle Grenzen.', 'Probiere k = 2 aus.'], erkl: 'Für kleine k steigt der Graph zur Polstelle hin so schmal an, dass wenig Fläche entsteht.' },
    { t: 'Jemand rechnet $\\int_{-1}^{1}\\frac{1}{x^2}\\,dx=\\left[-\\frac1x\\right]_{-1}^{1}=-2$. Woran erkennst du sofort, dass das falsch ist?', typ: 'wahl', optionen: ['Die Stammfunktion ist falsch.', 'Der Integrand ist positiv, das Integral kann also nicht negativ sein.', 'Es muss 0 herauskommen, weil die Grenzen symmetrisch sind.', 'Der Betrag wurde vergessen, richtig ist 2.'], richtig: 1, warum: ['−1/x ist tatsächlich eine Stammfunktion von 1/x², aber nur links oder rechts von 0.', '', 'Das gilt nur für punktsymmetrische Funktionen. 1/x² ist achsensymmetrisch.', 'Auch 2 stimmt nicht. Die Fläche hat keinen endlichen Inhalt.'], erkl: 'Bei x = 0 liegt eine Polstelle. Über sie darf man nicht hinwegintegrieren. Man muss die Teile getrennt untersuchen, und beide haben keinen endlichen Wert.' }]);
  auftraege($('a3'), [
    { t: 'Welchem Wert nähert sich das Volumen des Horns, wenn b immer größer wird?', typ: 'zahl', richtig: Math.PI, tol: .005, einheit: 'VE', tipp: '$V=\\pi\\int_1^b\\frac{1}{x^2}\\,dx$', erkl: '$V=\\pi\\left(1-\\tfrac1b\\right)\\to\\pi$.' },
    { t: 'Die Fläche unter 1/x ist unendlich groß, das Volumen des Horns aber endlich. Wie passt das zusammen?', typ: 'wahl', optionen: ['Das ist ein Rechenfehler.', 'Für das Volumen wird der Radius quadriert. 1/x² geht viel schneller gegen null als 1/x.', 'Das Horn hat ein Ende, die Fläche nicht.', 'π sorgt dafür, dass das Volumen endlich bleibt.'], richtig: 1, warum: ['Beide Rechnungen stimmen. Prüfe sie mit der Tabelle im ersten Versuch.', '', 'Beide gehen unendlich weit.', 'Ein fester Faktor ändert nichts daran, ob ein Grenzwert endlich ist.'], erkl: 'Weit rechts ist das Horn so dünn, dass kaum noch Volumen dazukommt.' }]);
  reiter('reiter', t => { tab = t; zeichne(); }); LernLab.plot.onTheme(zeichne); document.querySelectorAll('.merk').forEach(m => LernLab.mathe(m));
})();
