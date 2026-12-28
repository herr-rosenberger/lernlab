(() => {
  const { $, fmt, sig, reiter, auftraege, achsen, schrift } = LernLab.labor;
  const HC = 1240;                                   // MeV·fm
  let tab = 'rutherford';

  // ---------- 1 Rutherford ----------
  const FOLIEN = [['Gold', 79, 197], ['Silber', 47, 108], ['Kupfer', 29, 64], ['Aluminium', 13, 27]];
  $('folie').innerHTML = FOLIEN.map((f, i) => `<option value="${i}">${f[0]} (Z = ${f[1]})</option>`).join('');
  const P1 = LernLab.plot($('bahn'), 800, 400), P2 = LernLab.plot($('hist'), 800, 330);
  let zaehl = new Array(17).fill(0), N = 0;           // Klassen 10°–180°
  const par = () => { const f = FOLIEN[+$('folie').value], E = +$('ea').value; return { f, E, d0: 2 * f[1] * 1.44 / E, R: 1.2 * Math.cbrt(f[2]), Ra: 1.9 }; };
  const winkel = (b, d0) => 2 * Math.atan2(d0 / 2, b) * 180 / Math.PI;       // b in fm
  const minAbstand = (b, d0) => d0 / 2 + Math.hypot(d0 / 2, b);
  // Bahn numerisch (Velocity-Verlet), Geschwindigkeit weit weg = 1, Beschleunigung d0/(2r²)
  function bahn(b, d0, stopp) {
    let x = -170, y = b, vx = 1, vy = 0; const v2 = 1 - d0 / Math.hypot(x, y); vx = Math.sqrt(Math.max(0.01, v2));
    const a = () => { const r = Math.hypot(x, y); return [d0 / 2 * x / r ** 3, d0 / 2 * y / r ** 3]; };
    const pts = [[x, y]]; let [ax, ay] = a(), getroffen = false;
    for (let i = 0; i < 20000; i++) { const r = Math.hypot(x, y), dt = Math.min(0.5, 0.01 * r); x += vx * dt + ax * dt * dt / 2; y += vy * dt + ay * dt * dt / 2; const [bx, by] = a(); vx += (ax + bx) * dt / 2; vy += (ay + by) * dt / 2; ax = bx; ay = by; pts.push([x, y]);
      if (Math.hypot(x, y) < stopp) { getroffen = true; break; } if (Math.abs(x) > 175 || Math.abs(y) > 90) break; }
    return { pts, getroffen };
  }
  function rutherford() {
    const { f, E, d0, R, Ra } = par(), kern = $('modell').value === 'kern', b = +$('b').value;
    $('eaO').textContent = fmt(E, 1) + ' MeV'; $('bO').textContent = b + ' fm';
    const s = 800 / 320, X = x => 400 + x * s, Y = y => 200 - y * s, c = P1.ctx; P1.clear();
    if (!kern) { c.fillStyle = P1.farbe('--accent'); c.globalAlpha = .12; c.fillRect(0, 0, 800, 400); c.globalAlpha = 1; }
    const zeichne = (bb, farbe, w) => { const q = kern ? bahn(bb, d0, R + Ra) : { pts: [[-170, bb], [170, bb]] }; c.strokeStyle = farbe; c.lineWidth = w; c.beginPath(); q.pts.forEach((p, i) => i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1]))); c.stroke();
      if (q.getroffen) { const p = q.pts.at(-1); c.fillStyle = P1.farbe('--f-mathematik'); c.beginPath(); c.arc(X(p[0]), Y(p[1]), 6, 0, 7); c.fill(); } return q; };
    for (let k = -5; k <= 5; k++) zeichne(k * 14 + 3, P1.farbe('--muted'), 1.2);
    const q = zeichne(b, P1.farbe('--accent'), 3.5);
    if (kern) { c.fillStyle = P1.farbe('--f-geographie'); c.beginPath(); c.arc(X(0), Y(0), R * s, 0, 7); c.fill(); schrift(P1, `Atomkern, R ≈ ${fmt(R, 1)} fm`, X(0) + 8, Y(0) + R * s + 20); }
    else schrift(P1, 'Positive Ladung gleichmäßig über das ganze Atom verteilt (Ausschnitt)', 400, 28);
    c.fillStyle = P1.farbe('--text'); c.fillRect(30, 375, 50 * s, 3); schrift(P1, '50 fm', 30 + 25 * s, 368);
    // Histogramm
    P2.view(0, 180, 0, 4); P2.clear(); P2.axes();
    if (N) { zaehl.forEach((z, i) => { if (z) P2.rect(10 + i * 10, 20 + i * 10, 0, Math.log10(z) + 0.04, P2.farbe('--accent'), .45); });
      if (N && kern) { const F = u => 1 / Math.tan(u * Math.PI / 360) ** 2; P2.curve(t => t < 12 || t > 178 ? NaN : Math.log10(Math.max(1e-9, N * (F(t - 5) - F(Math.min(180, t + 5))) / F(10))), P2.farbe('--f-mathematik'), 2.5); } }
    achsen(P2, 'Streuwinkel ϑ in Grad', 'log₁₀ der Anzahl je 10°-Klasse', 800, 330);
    const th = kern ? winkel(b, d0) : 0;
    $('aus').innerHTML = `<dl class="werte"><dt>Streuwinkel für b = ${b} fm</dt><dd>${q.getroffen ? '– (Kern getroffen)' : kern ? fmt(th, 1) + '°' : '≈ 0° (unter 0,1°)'}</dd><dt>Kleinster Abstand zum Kernmittelpunkt bei zentralem Stoß</dt><dd>${kern ? fmt(d0, 1) + ' fm' : '–'}</dd><dt>Kleinster Abstand auf dieser Bahn</dt><dd>${kern && !q.getroffen ? fmt(minAbstand(b, d0), 1) + ' fm' : '–'}</dd><dt>Gestreute Teilchen (ϑ &gt; 10°)</dt><dd>${N}</dd></dl>` +
      `<p class="meldung">${!kern ? 'Im Rosinenkuchenmodell ist die Ladung so weit verteilt, dass die abstoßende Kraft überall klein bleibt. Rückwärtsstreuung kann das Modell nicht erklären.' : q.getroffen ? '<b>Der Kern wird berührt.</b> Hier wirkt die starke Wechselwirkung, die Rutherford-Formel gilt nicht mehr. Aus dieser Abweichung lässt sich der Kernradius abschätzen.' : d0 < R + Ra ? 'Bei zentralem Stoß würde das Teilchen den Kern berühren. Für große Winkel weicht die Messung dann von der Rutherford-Formel ab.' : 'Die Bahn ist eine Hyperbel. Orange im unteren Diagramm: Vorhersage für einen punktförmigen Kern.'}</p>`;
  }
  $('viele').onclick = () => { const { d0, R, Ra } = par();
    if ($('modell').value !== 'kern') { rutherford(); $('aus').insertAdjacentHTML('afterbegin', '<p class="meldung nok">Kein Teilchen wird um mehr als 10° abgelenkt. Genau das widerlegte das Modell: Geiger und Marsden fanden auch große Winkel.</p>'); return; }
    const bmax = d0 / 2 / Math.tan(5 * Math.PI / 180);
    for (let i = 0; i < 2000; i++) { const b = bmax * Math.sqrt(Math.random()); N++; if (minAbstand(b, d0) < R + Ra) continue; zaehl[Math.min(16, Math.max(0, Math.floor((winkel(b, d0) - 10) / 10)))]++; } rutherford(); };
  const neu = () => { zaehl.fill(0); N = 0; rutherford(); };
  $('reset').onclick = neu; ['folie', 'ea', 'modell'].forEach(i => $(i).addEventListener('input', neu)); $('b').addEventListener('input', rutherford);

  // ---------- 2 Kernradius ----------
  const KERNE = [['Kohlenstoff-12', 6, 12], ['Sauerstoff-16', 8, 16], ['Calcium-40', 20, 40], ['Blei-208', 82, 208], ['Unbekannter Kern X', 0, 58]];
  $('ziel').innerHTML = KERNE.map((k, i) => `<option value="${i}">${k[0]}</option>`).join('');
  const P3 = LernLab.plot($('kern'), 800, 450);
  const radius = A => 1.2 * Math.cbrt(A), rad = g => g * Math.PI / 180;
  const F = x => x < 1e-3 ? 1 : 3 * (Math.sin(x) - x * Math.cos(x)) / x ** 3;
  const mott = t => Math.cos(rad(t) / 2) ** 2 / Math.sin(rad(t) / 2) ** 4;
  const rate = (t, E, R) => Math.log10(mott(t) * (F(2 * 2 * Math.PI * E / HC * Math.sin(rad(t) / 2) * R) ** 2 + 2e-5));
  const minimum = (E, R) => { const s = 0.3575 * HC / E / R; return s < 1 ? 2 * Math.asin(s) * 180 / Math.PI : null; };
  function kern() {
    const k = KERNE[+$('ziel').value], E = +$('ee').value, t = +$('th').value, R = radius(k[2]), f = x => rate(x, E, R);
    $('eeO').textContent = E + ' MeV'; $('thO').textContent = fmt(t, 1) + '°';
    P3.view(0, 125, -5, 5); P3.clear(); P3.axes(); P3.curve(x => x < 8 ? NaN : Math.log10(mott(x)), P3.farbe('--muted'), 1.5); P3.curve(x => x < 8 ? NaN : f(x), P3.farbe('--accent'), 3);
    P3.line(t, -5, t, 5, P3.farbe('--f-mathematik'), 1.5, [6, 5]); P3.dot(t, f(t), P3.farbe('--f-mathematik'), 7);
    achsen(P3, 'Detektorwinkel ϑ in Grad', 'log₁₀ der Streurate (relativ)'); schrift(P3, 'dünn: punktförmiges Ziel', 780, 52, '--muted', { a: 'right' });
    const lam = HC / E, m = minimum(E, R);
    $('aus').innerHTML = `<dl class="werte"><dt>De-Broglie-Wellenlänge λ</dt><dd>${fmt(lam, 2)} fm</dd><dt>log₁₀ der Streurate bei ${fmt(t, 1)}°</dt><dd>${fmt(f(t), 2)}</dd></dl><p class="meldung">${m === null || m > 120 ? 'Kein Minimum im messbaren Bereich: Die Wellenlänge ist für diesen kleinen Kern zu groß. Erhöhe die Energie.' : 'Die Elektronenwellen werden am Kern gebeugt. Verschiebe den Detektor in das erste Minimum und berechne daraus den Radius.'}</p>`;
  }
  ['ziel', 'ee', 'th'].forEach(i => $(i).addEventListener('input', kern));

  // ---------- 3 Proton ----------
  const P4 = LernLab.plot($('ff'), 800, 380);
  function proton() {
    const E = 10 ** +$('ep').value, lam = 1.24 / E; $('epO').textContent = (E < 1 ? fmt(E * 1000, 0) + ' MeV' : fmt(E, 1) + ' GeV');
    const u = Math.max(0, Math.min(16, lam * 14)), scharf = lam < 0.35;   // Unschärfe im Bild
    const q = [[330, 105, '#dc2626', 'u'], [440, 95, '#16a34a', 'u'], [395, 185, '#2563eb', 'd']];
    $('bild').innerHTML = `<svg viewBox="0 0 780 270" role="img" aria-label="Bild des Protons bei einer Auflösung von ${sig(lam)} fm: ${scharf ? 'drei Quarks erkennbar' : 'unscharfer Fleck'}"><defs><filter id="un" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${lam > 0.84 ? 34 : u * 2}"/></filter></defs><g filter="url(#un)"><circle cx="390" cy="130" r="105" fill="var(--accent)" opacity=".25"/><path d="M330 105Q385 70 440 95Q440 150 395 185Q340 165 330 105" fill="none" stroke="var(--muted)" stroke-width="5" stroke-dasharray="3 7"/>${q.map(k => `<circle cx="${k[0]}" cy="${k[1]}" r="17" fill="${k[2]}"/>`).join('')}</g>${scharf ? q.map(k => `<text x="${k[0]}" y="${k[1] + 6}" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">${k[3]}</text>`).join('') : ''}<text x="390" y="262" text-anchor="middle" font-size="16" fill="var(--text)">Bild des Protons (Radius 0,84 fm) bei λ = ${sig(lam)} fm</text></svg>`;
    const Qm = Math.min(7, 4 * 0.938 * E * E / (0.938 + 2 * E));   // größter Q² bei Rückwärtsstreuung: 4E²/(1+2E/M), gekappt
    P4.view(0, 7, -4, 0.5); P4.clear(); P4.axes(); P4.line(0, 0, 7, 0, P4.farbe('--muted'), 2, [7, 5]);
    if ($('elast').checked) P4.curve(x => x > Qm ? NaN : -4 * Math.log10(1 + x / 0.71), P4.farbe('--accent'), 3.5);
    if ($('tief').checked && E > 4) P4.curve(x => x < 0.6 || x > Qm ? NaN : Math.log10(0.55 * Math.exp(-0.05 * x)), P4.farbe('--f-mathematik'), 3.5);
    achsen(P4, 'Q² in GeV²/c² (Maß für den übertragenen Impuls)', 'log₁₀ (Streurate / Rate bei punktförmigem Ziel)', 800, 380);
    schrift(P4, 'elastisch', 640, 270, '--accent', { fett: 1 }); schrift(P4, 'tief inelastisch', 640, 95, '--f-mathematik', { fett: 1 });
    $('aus').innerHTML = `<dl class="werte"><dt>Wellenlänge λ = hc/E</dt><dd>${sig(lam)} fm</dd><dt>Verhältnis Protonradius zu λ</dt><dd>${sig(0.84 / lam)}</dd></dl><p class="meldung">${lam > 0.84 ? 'Die Wellenlänge ist größer als das Proton. Das Proton erscheint als strukturloser Fleck.' : !scharf ? 'Die Ausdehnung des Protons wird sichtbar: Elastische Streuung mit großem Q² wird selten.' : E <= 4 ? 'Die Auflösung reicht für Bausteine. Für tief inelastische Streuung brauchst du noch mehr Energie (über 4 GeV).' : $('tief').checked ? 'Die inelastische Streurate bleibt fast so groß wie bei punktförmigen Zielen. Die Elektronen treffen auf punktförmige Bausteine im Proton: die Quarks.' : 'Schalte jetzt die tief inelastische Streuung ein und vergleiche beide Kurven.'}</p>`;
  }
  ['ep', 'elast', 'tief'].forEach(i => $(i).addEventListener('input', proton));

  auftraege($('a1'), [
    { t: 'Wähle Gold und 5,5 MeV. Wie nah kommt ein α-Teilchen dem Kernmittelpunkt bei zentralem Stoß?', typ: 'zahl', richtig: 41.4, einheit: 'fm', tipp: 'Bewegungsenergie wird vollständig zu potentieller Energie: $E=\\dfrac{2Ze^2}{4\\pi\\varepsilon_0 d}$, mit $\\dfrac{e^2}{4\\pi\\varepsilon_0}=1{,}44\\,\\mathrm{MeV\\,fm}$.', erkl: '$d=\\dfrac{2\\cdot79\\cdot1{,}44}{5{,}5}\\,\\mathrm{fm}=41{,}4\\,\\mathrm{fm}$. Der Kern muss also kleiner sein.' },
    { t: 'Streue je 2000 Teilchen im Rosinenkuchen- und im Kernmodell. Welche Beobachtung entscheidet zwischen den Modellen?', typ: 'wahl', optionen: ['Die meisten Teilchen fliegen fast gerade durch', 'Einige Teilchen werden um mehr als 90° abgelenkt', 'Die Teilchen verlieren Energie'], richtig: 1, warum: ['Das sagen beide Modelle voraus. Suche eine Beobachtung, die nur ein Modell erklärt.'], erkl: 'Nur ein kleiner, schwerer und positiv geladener Kern übt eine genügend große Kraft aus.' },
    { t: 'Wähle Aluminium und erhöhe die Energie auf 9 MeV. Warum passt die Rutherford-Formel für kleine b nicht mehr?', typ: 'wahl', optionen: ['Das Teilchen erreicht den Kern, die starke Wechselwirkung kommt dazu', 'Aluminium hat keine Elektronen', 'Das Teilchen ist zu langsam'], richtig: 0, erkl: 'Der kleinste Abstand unterschreitet die Summe der Radien von Kern und α-Teilchen. So schätzte man Kernradien ab.' }]);
  auftraege($('a2'), [
    { t: 'Berechne die Wellenlänge von Elektronen mit 420 MeV.', typ: 'zahl', richtig: 2.95, einheit: 'fm', tipp: '$\\lambda=\\dfrac{hc}{E}$ mit $hc=1240\\,\\mathrm{MeV\\,fm}$.', erkl: '$\\lambda=\\dfrac{1240}{420}\\,\\mathrm{fm}=2{,}95\\,\\mathrm{fm}$, also etwa so groß wie der Kern.' },
    { t: 'Kohlenstoff-12, 420 MeV: Bestimme aus dem ersten Minimum den Kernradius.', typ: 'zahl', richtig: radius(12), tol: 0.05, einheit: 'fm', tipp: 'Lies ϑ im Minimum ab (nahe 45°) und löse $\\sin\\tfrac{\\vartheta}{2}=0{,}358\\cdot\\tfrac{\\lambda}{R}$ nach R auf.', erkl: '$R=0{,}358\\cdot\\dfrac{2{,}95\\,\\mathrm{fm}}{\\sin 22{,}6^\\circ}\\approx 2{,}7\\,\\mathrm{fm}$.' },
    { t: 'Bestimme die Massenzahl A des unbekannten Kerns X. Verwende $R=1{,}2\\,\\mathrm{fm}\\cdot\\sqrt[3]{A}$.', typ: 'zahl', richtig: 58, tol: 0.12, einheit: '', tipp: 'Bestimme erst R aus dem ersten Minimum. Dann gilt $A=\\left(\\dfrac{R}{1{,}2\\,\\mathrm{fm}}\\right)^3$.', erkl: '$R\\approx4{,}6\\,\\mathrm{fm}$ ergibt $A\\approx58$. Das passt zum Beispiel zu Nickel-58. Kleine Ablesefehler wirken sich wegen der dritten Potenz stark aus.' },
    { t: 'Wie verschiebt sich das erste Minimum, wenn du die Energie erhöhst?', typ: 'wahl', optionen: ['zu größeren Winkeln', 'gar nicht', 'zu kleineren Winkeln'], richtig: 2, erkl: 'Größere Energie bedeutet kleinere Wellenlänge und damit schwächere Beugung.' }]);
  auftraege($('a3'), [
    { t: 'Ab welcher Elektronenenergie ist die Wellenlänge kleiner als der Protonradius von 0,84 fm?', typ: 'zahl', richtig: 1.48, tol: 0.04, einheit: 'GeV', tipp: '$E=\\dfrac{hc}{\\lambda}$ mit $hc=1{,}24\\,\\mathrm{GeV\\,fm}$.', erkl: '$E=\\dfrac{1{,}24}{0{,}84}\\,\\mathrm{GeV}\\approx1{,}48\\,\\mathrm{GeV}$.' },
    { t: 'Was zeigt der steile Abfall der elastischen Streurate?', typ: 'wahl', optionen: ['Das Proton ist punktförmig', 'Das Proton ist ausgedehnt', 'Das Proton ist ungeladen'], richtig: 1, erkl: 'Bei einem punktförmigen Ziel bliebe das Verhältnis bei 1 (gestrichelte Linie).' },
    { t: 'Was folgt daraus, dass die tief inelastische Streurate kaum abfällt?', typ: 'wahl', optionen: ['Im Proton gibt es punktförmige Bausteine', 'Das Proton hat eine harte Oberfläche', 'Die Elektronen verfehlen das Proton'], richtig: 0, erkl: 'Das ist derselbe Gedanke wie bei Rutherford: Harte Stöße verraten kleine Streuzentren. So wurden die Quarks experimentell belegt.' }]);
  const alle = t => { tab = t; ({ rutherford, kernradius: kern, proton })[t](); };
  reiter('reiter', alle); LernLab.plot.onTheme(() => alle(tab)); LernLab.mathe(document.querySelector('aside'));
})();
