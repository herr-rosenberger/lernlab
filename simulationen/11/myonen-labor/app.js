// Myonen-Labor: 1 Zahl der Myonen am Boden klassisch, gemessen und mit Zeitdilatation, 2 Längenkontraktion im System der Myonen, 3 Messung von Frisch und Smith 1963
(() => {
  const { $, fmt, sig, reiter, auftraege, schritte } = LernLab.labor, K = LernLab.kreis, R = LernLab.relativ, f1 = x => x.toFixed(1), gz = n => n < 10 ? fmt(n, 1) : Math.round(n).toLocaleString('de-DE'), ct = b => `${fmt(b, 3)} c`;

  // ---------- 1 Zählen ----------
  const H = 10, N = 1e6, HOEHEN = [10, 8, 6, 4, 2, 0], A = { da: [], m: 'klass', p: 1, P: [], mess: [] }, v1 = () => +$('v1').value, rest = (h, k) => h === H ? 1 : R.myon(H - h, v1())[k];
  // Normalverteilte Zufallszahl für die Zählung; bei kleinen Erwartungswerten wird gewürfelt
  const zieh = n => { if (n > 50) return Math.max(0, Math.round(n + Math.sqrt(n) * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()))); let k = 0, q = Math.exp(-n), s = q, z = Math.random(); while (z > s && k < 200) s += q *= n / ++k; return k; };
  const wuerfle = () => { const g = A.m === 'klass' ? 1 : R.gamma(v1()), T = H / R.myon(H, v1()).zeit; A.P = Array.from({ length: 60 }, (_, i) => ({ x: 150 + (i * 37 % 60) * 9.8 + Math.random() * 6, s: -Math.log2(1 - Math.random()) * R.MYON * g * T })); }; // s: Strecke (km) bis zum Zerfall
  const YO = 40, YU = 330, Y = km => YO + km / H * (YU - YO); // km unter der Entstehungshöhe
  function bild1() {
    const s = A.p * H; let h = `<rect class="re-luft" x="120" y="${YO}" width="650" height="${YU - YO}"/><rect class="re-boden" x="0" y="${YU}" width="800" height="26"/>`;
    for (const k of HOEHEN) h += `<path class="kb-b" d="M120 ${Y(H - k)}H770"/><text x="108" y="${Y(H - k) + 7}" style="text-anchor:end">${k} km</text>`;
    for (const p of A.P) { const y = Y(Math.min(s, p.s)); h += p.s < s ? `<path class="re-tot" d="M${f1(p.x - 5)} ${f1(y - 5)}l10 10m0-10l-10 10"/>` : `<circle class="re-myon" cx="${f1(p.x)}" cy="${f1(y)}" r="7"/>`; }
    $('bild1').innerHTML = `<svg viewBox="0 0 800 360" role="img" aria-label="Myonen auf dem Weg durch die Lufthülle, zerfallene sind durch Kreuze markiert">${h}</svg>`;
  }
  const TX = { klass: 'Berechnet ohne Relativitätstheorie. Die 60 Punkte stehen stellvertretend für alle Myonen, ein Kreuz zeigt einen Zerfall.', mess: 'Die Messung. Vergleiche sie mit der Rechnung.', rel: 'Berechnet mit Zeitdilatation: Die Uhr der Myonen geht langsamer.' };
  function tab1() {
    const sp = [['klass', 'ohne Relativität'], ['mess', 'gemessen'], ['rel', 'mit Zeitdilatation']].filter(x => A.da.includes(x[0])); $('v1O').textContent = ct(v1());
    $('tab1').innerHTML = sp.length ? `<table class="tabelle"><thead><tr><th scope="col">Höhe</th>${sp.map(x => `<td>${x[1]}</td>`).join('')}</tr></thead><tbody>${HOEHEN.map((k, i) => `<tr><th scope="row">${k} km</th>${sp.map(([m]) => `<td>${m === 'mess' ? A.mess[i].toLocaleString('de-DE') : gz(N * rest(k, m))}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '<p class="muted">Hier erscheint, wie viele der 1 Million Myonen in jeder Höhe noch übrig sind.</p>';
    $('h1').textContent = A.da.length ? TX[A.m] : ''; document.querySelectorAll('[data-m]').forEach((b, i) => { b.disabled = i > A.da.length; b.classList.toggle('ghost', A.da.includes(b.dataset.m)); });
  }
  const L1 = K.lauf(dt => { A.p = Math.min(1, A.p + dt * .32); bild1(); if (A.p >= 1) L1.aus(); }, $('bild1'));
  document.querySelector('.re-knopf').onclick = e => { const b = e.target.closest('[data-m]'); if (!b || b.disabled) return; A.m = b.dataset.m; if (A.m === 'mess') A.mess = HOEHEN.map(k => k === H ? N : zieh(N * rest(k, 'rel'))); if (!A.da.includes(A.m)) A.da.push(A.m); wuerfle(); tab1(); if (K.ruhig()) { A.p = 1; bild1(); } else { A.p = 0; L1.an(); } };
  $('v1').addEventListener('input', () => { L1.aus(); A.da = []; A.P = []; tab1(); bild1(); });

  // ---------- 2 Zwei Sichten ----------
  const B = { p: 0 }, v2 = () => +$('v2').value;
  function bild2() {
    const b = v2(), m = R.myon(H, b), k = 25, o = 70, p = B.p, hE = H * k, hM = m.l * k, x = (X, a) => `<g transform="translate(${X} 0)">${a}</g>`, my = y => `<circle class="re-myon" cx="0" cy="${f1(y)}" r="10"/>`;
    const luft = (y, h) => `<rect class="re-luft" x="-100" y="${f1(y)}" width="200" height="${f1(h)}"/><path class="kb-b" d="M-100 ${f1(y)}H100"/><rect class="re-boden" x="-100" y="${f1(y + h)}" width="200" height="16"/>`, mass = (y, h, t) => `<path class="kb-l" d="M118 ${f1(y)}V${f1(y + h)}M110 ${f1(y)}h16M110 ${f1(y + h)}h16"/><text x="132" y="${f1(y + h / 2 + 6)}" style="text-anchor:start">${t}</text>`;
    $('bild2').innerHTML = `<svg viewBox="0 0 800 380" role="img" aria-label="Links die Lufthülle von der Erde aus, rechts verkürzt im System des Myons">${x(130, `<text y="34">Erde ruht</text>${luft(o, hE)}${my(o + p * hE)}${mass(o, hE, '10 km')}`)}${x(530, `<text y="34">Myon ruht</text>${luft(o + 40 - p * hM, hM)}${my(o + 40)}${mass(o + 40 - p * hM, hM, fmt(m.l, 1) + ' km')}`)}</svg>`;
    $('v2O').textContent = ct(b); $('p2').value = p * 100;
    $('tab2').innerHTML = `<table class="tabelle"><thead><tr><th scope="col">γ = ${sig(R.gamma(b), 3)}</th><td>Erde ruht</td><td>Myon ruht</td></tr></thead><tbody><tr><th scope="row">Höhe der Lufthülle</th><td>10 km</td><td>${fmt(m.l, 2)} km</td></tr><tr><th scope="row">Dauer bis zum Boden</th><td>${fmt(m.zeit, 1)} µs</td><td>${fmt(m.eigen, 1)} µs</td></tr><tr><th scope="row">Anteil, der ankommt</th><td colspan="2" style="text-align:center">${m.rel * 100 < .01 ? 'weniger als 0,01' : sig(m.rel * 100, 2)} %</td></tr></tbody></table>`;
  }
  const L2 = K.lauf(dt => { B.p = Math.min(1, B.p + dt * .3); bild2(); if (B.p >= 1) { L2.aus(); knopf(); } }, $('bild2')), knopf = () => { $('pause').textContent = L2.aktiv ? 'Anhalten' : 'Abspielen'; };
  $('pause').onclick = () => { if (L2.aktiv) L2.aus(); else { if (B.p >= 1) B.p = 0; L2.an(); } knopf(); }; $('v2').addEventListener('input', bild2); $('p2').addEventListener('input', () => { L2.aus(); B.p = $('p2').value / 100; bild2(); knopf(); });

  // ---------- 3 Frisch und Smith ----------
  const OBEN = 563, UNTEN = 412, TF = 6.4, rechne = g => OBEN * 2 ** (-TF / (g * R.MYON));
  function bild3() {
    const g = +$('g3').value, r = rechne(g), k = .78, bk = (y, n, t, c) => `<text x="20" y="${y - 12}" style="text-anchor:start">${t}</text><rect class="re-balken ${c}" x="20" y="${y}" width="${f1(n * k)}" height="34" rx="4"/><text x="${f1(20 + n * k + 14)}" y="${y + 25}" style="text-anchor:start">${Math.round(n)}</text>`;
    $('bild3').innerHTML = `<svg viewBox="0 0 800 330" role="img" aria-label="Balken: gezählte und berechnete Myonen je Stunde">${bk(50, OBEN, 'Auf dem Berg gezählt', '')}${bk(150, UNTEN, 'Auf Meereshöhe gezählt', 'm')}${bk(250, r, 'Auf Meereshöhe berechnet', 'r')}<path class="kb-b" d="M${f1(20 + UNTEN * k)} 140V300"/></svg>`; $('g3O').textContent = fmt(g, 1); $('g3').setAttribute('aria-valuetext', fmt(g, 1));
    $('w3').innerHTML = `<dl class="werte"><dt>Im System der Myonen vergehen</dt><dd>${fmt(TF / g, 2)} µs</dd><dt>Das sind Halbwertszeiten</dt><dd>${fmt(TF / g / R.MYON, 2)}</dd></dl>`;
  }
  $('g3').addEventListener('input', bild3);

  auftraege($('a1'), [
    { t: 'Wie lange braucht ein Myon mit 0,995 c für 10 km, von der Erde aus gemessen?', typ: 'zahl', richtig: R.myon(10, .995).zeit, tol: .02, einheit: 'µs', tipp: 'Licht legt in 1 µs rund 300 m zurück. Teile 10 000 m durch die Geschwindigkeit in Metern je µs.', erkl: '$t=\\dfrac{10\\,000\\,\\mathrm m}{0{,}995\\cdot300\\,\\tfrac{\\mathrm m}{\\mu\\mathrm s}}\\approx33{,}5\\,\\mu\\mathrm s$. Das sind etwa 22 Halbwertszeiten.' },
    { t: 'Nach jeder Halbwertszeit ist nur noch die Hälfte übrig. Wie viele der 1 Million Myonen sind nach 22 Halbwertszeiten klassisch zu erwarten?', typ: 'wahl', optionen: ['weniger als eines', 'rund 45 000', 'rund 500 000'], richtig: 0, erkl: '$1\\,000\\,000\\cdot\\left(\\tfrac12\\right)^{22}\\approx0{,}2$. Man müsste im Schnitt rund vier Millionen Myonen starten lassen, damit eines ankommt.', warum: [null, 'Du hast durch 22 geteilt. Es wird aber 22-mal halbiert.', 'So viele sind schon nach einer Halbwertszeit übrig.'] },
    { t: 'Führe die Messung durch. Was folgt daraus?', typ: 'wahl', optionen: ['Die Myonen sind schneller als das Licht.', 'Die klassische Vorhersage ist widerlegt.', 'Die Messung muss falsch sein.'], richtig: 1, erkl: 'Erwartet war praktisch kein Myon, gezählt werden über 200 000. Eine Theorie, deren Vorhersage so deutlich danebenliegt, gilt hier nicht.', warum: ['Selbst mit Lichtgeschwindigkeit wären es noch 22 Halbwertszeiten.', null, 'Die Messung wurde oft und mit verschiedenen Geräten wiederholt. Was muss sich dann ändern, die Messung oder die Theorie?'] },
    { t: 'Bei 0,995 c ist γ = 10. Wie viel Zeit vergeht während des Flugs auf einer Uhr, die mit den Myonen mitfliegt?', typ: 'zahl', richtig: R.myon(10, .995).eigen, tol: .03, einheit: 'µs', tipp: 'Die bewegte Uhr geht um den Faktor γ langsamer.', erkl: '$t_0=\\dfrac{t}{\\gamma}=\\dfrac{33{,}5\\,\\mu\\mathrm s}{10}\\approx3{,}35\\,\\mu\\mathrm s$. Das sind nur gut zwei Halbwertszeiten, also kommt etwa ein Fünftel an. Das passt zur Messung.' }]);
  auftraege($('a2'), [
    { t: 'Ein Myon ruht in seinem eigenen System. Seine Uhr geht dort ganz normal. Warum erreicht es trotzdem den Boden?', typ: 'wahl', optionen: ['Seine Halbwertszeit ist dort länger.', 'Die Lufthülle ist dort viel niedriger.', 'Der Boden kommt schneller als das Licht.'], richtig: 1, erkl: 'Was von der Erde aus wie eine langsamere Uhr aussieht, ist im System des Myons eine kürzere Strecke. Beide Seiten sagen dieselbe Zahl ankommender Myonen voraus.', warum: ['In Ruhe beträgt die Halbwertszeit immer 1,52 µs.', null, 'Der Boden ist genauso schnell wie das Myon von der Erde aus.'] },
    { t: 'Ein Raumschiff ist in Ruhe 100 m lang und fliegt mit 0,8 c an dir vorbei. Welche Länge misst du?', typ: 'zahl', richtig: 60, tol: .01, einheit: 'm', tipp: 'Bei 0,8 c ist γ = 1,67.', erkl: '$L=\\dfrac{L_0}{\\gamma}=100\\,\\mathrm m\\cdot0{,}6=60\\,\\mathrm m$.' },
    { t: 'Das Raumschiff ist in Ruhe 20 m hoch. Welche Höhe misst du beim Vorbeiflug?', typ: 'zahl', richtig: 20, tol: .01, einheit: 'm', tipp: 'In welche Richtung bewegt es sich?', erkl: 'Verkürzt ist nur die Länge in Bewegungsrichtung. Quer dazu ändert sich nichts.' },
    { t: 'Was messen die Menschen im Raumschiff für die Länge ihres eigenen Schiffs?', typ: 'wahl', optionen: ['60 m', '100 m', '167 m'], richtig: 1, erkl: 'Für sie ruht das Schiff. Sie messen die Ruhelänge. Dafür sind für sie alle Längen auf der Erde in Flugrichtung verkürzt.', warum: ['Für die Mitfliegenden bewegt sich das Schiff nicht.', null, 'Eine bewegte Länge ist nie größer als die Ruhelänge.'] }]);
  auftraege($('a3'), [
    { t: 'Bei welchem Faktor γ passt die Rechnung zur Zählung auf Meereshöhe?', typ: 'zahl', richtig: TF / R.MYON / Math.log2(OBEN / UNTEN), tol: .1, einheit: '', tipp: 'Verschiebe γ, bis der unterste Balken an der gestrichelten Linie endet.', erkl: 'Etwa bei 9. Aus der Geschwindigkeit der Myonen berechneten Frisch und Smith im Mittel 8,4, mit einer Unsicherheit von 2. Vorhersage und Messung passen also zusammen.' },
    { t: 'Wie viele Myonen hätten ohne Zeitdilatation in einer Stunde ankommen dürfen?', typ: 'zahl', richtig: rechne(1), tol: .13, einheit: 'Myonen', tipp: 'Stelle γ = 1 ein.', erkl: 'Nur rund 30 statt 412. Frisch und Smith rechneten etwas genauer und kamen auf 27.' },
    { t: 'Welche Aufgabe hatte das Experiment?', typ: 'wahl', optionen: ['Es prüfte eine Vorhersage, die auch hätte falsch sein können.', 'Es bewies die Relativitätstheorie für alle Zeiten.', 'Es lieferte die Formel für γ.'], richtig: 0, erkl: 'Die Formel stand seit 1905 fest. Das Experiment hätte sie widerlegen können, hat sie aber bestätigt. Endgültig bewiesen ist eine Theorie damit nicht, aber mit jeder bestandenen Prüfung wächst das Vertrauen.', warum: [null, 'Schon eine einzige sichere Gegenmessung könnte ihre Grenzen zeigen.', 'Die Formel folgt aus den Postulaten.'] }]);
  schritte($('her'), [
    { t: 'Wie viel Zeit vergeht auf der Uhr des Myons bis zum Boden?', o: ['$\\gamma\\cdot t$', '$\\dfrac{t}{\\gamma}$', '$t$'], r: 1, w: ['Von der Erde aus geht die Uhr des Myons langsamer. Zeigt sie dann mehr oder weniger an?', null, 'Die Uhr des Myons bewegt sich gegenüber der Erde.'], e: 'Die Uhr des Myons zeigt nur $t_0=\\dfrac{t}{\\gamma}$.' },
    { t: 'Wie schnell kommt der Boden auf das Myon zu?', o: ['mit $v$', 'mit $\\gamma\\cdot v$', 'mit $c$'], w: [null, 'Das wäre schneller als das Licht.', 'So schnell ist nur Licht.'], e: 'Beide nähern sich mit derselben Geschwindigkeit $v$, egal von wo aus man misst.' },
    { t: 'Wie hoch ist dann die Lufthülle im System des Myons?', o: ['$L=v\\cdot t=L_0$', '$L=\\gamma\\cdot L_0$', '$L=v\\cdot\\dfrac{t}{\\gamma}=\\dfrac{L_0}{\\gamma}$'], r: 2, w: ['Setze die Zeit ein, die das Myon misst.', 'Weg ist Geschwindigkeit mal Zeit. Wird die Zeit größer oder kleiner?'], e: '$L=v\\cdot t_0=\\dfrac{v\\cdot t}{\\gamma}=\\dfrac{L_0}{\\gamma}$.' }], { ende: '<b>Fertig.</b> Ein bewegter Gegenstand ist in Bewegungsrichtung um den Faktor γ kürzer als in Ruhe. Das heißt <b>Längenkontraktion</b>.' });
  tab1(); bild1(); bild2(); bild3(); reiter('reiter', () => { L1.aus(); L2.aus(); knopf(); }); LernLab.my = { A, B };
})();
