// Aufgabengenerator für „Flächen, Volumen und Bestand“ (Klasse 13): Flächen zwischen Graphen, Rotationsvolumen, uneigentliche Integrale, Bestände, Integralfunktionen.
// Gerechnet wird mit Brüchen [Zähler, Nenner]. Jede Zahlaufgabe trägt ein „modell“, mit dem scripts/check.mjs die Lösung numerisch nachrechnet.
(() => {
  const { rnd, rund, sauber, tx, bereinige } = LernLab.gen;
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a), fr = (p, q = 1) => { const g = gcd(p, q) || 1, s = q < 0 ? -1 : 1; return [s * p / g, s * q / g]; };
  const mul = (a, b) => fr(a[0] * b[0], a[1] * b[1]), add = (a, b) => fr(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), neg = a => [-a[0], a[1]], wert = a => a[0] / a[1];
  const qt = c => (c[0] < 0 ? '-' : '') + (c[1] === 1 ? Math.abs(c[0]) : `\\frac{${Math.abs(c[0])}}{${c[1]}}`);
  // Polynome: Liste von Brüchen, Index = Exponent
  const P = l => l.map(k => Array.isArray(k) ? k : fr(k));
  const tex = (p, x = 'x') => { let s = ''; for (let n = p.length - 1; n >= 0; n--) { const c = p[n]; if (!c[0]) continue; const eins = n && Math.abs(c[0]) === 1 && c[1] === 1; s += (c[0] < 0 ? '-' : s ? '+' : '') + (eins ? '' : qt([Math.abs(c[0]), c[1]])) + (n ? x + (n > 1 ? `^{${n}}` : '') : ''); } return s || '0'; };
  const str = p => p.map((c, n) => `(${c[0]}/${c[1]})*x^${n}`).join('+');
  const pplus = (p, q) => Array.from({ length: Math.max(p.length, q.length) }, (_, i) => add(p[i] || [0, 1], q[i] || [0, 1])), pneg = p => p.map(neg), pmal = (p, q) => { const r = Array.from({ length: p.length + q.length - 1 }, () => [0, 1]); p.forEach((a, i) => q.forEach((b, k) => { r[i + k] = add(r[i + k], mul(a, b)); })); return r; };
  const stamm = p => [[0, 1], ...p.map((c, i) => mul(c, fr(1, i + 1)))], bei = (p, x) => p.reduceRight((s, c) => add(mul(s, fr(x)), c), [0, 1]), int = (p, a, b) => add(bei(stamm(p), b), neg(bei(stamm(p), a)));
  const dez = q => sauber(wert(q), 2) ? '' : `\\approx${tx(rund(wert(q), 2))}`, exaktTeX = q => q[1] === 1 ? qt(q) : sauber(wert(q), 2) ? `${qt(q)}=${tx(wert(q))}` : qt(q) + dez(q);
  const vz = () => rnd.pick([-1, 1]);
  // Zahlaufgabe mit Bruch als Lösung (Faktor pi möglich)
  const zahl = (o, q, pi = false) => { const v = wert(q) * (pi ? Math.PI : 1), ganz = !pi && q[1] === 1; return { typ: 'zahl', richtig: rund(v, 6), toleranz: ganz ? .001 : .0061, ...(ganz ? {} : { exakt: true, loesungTeX: pi ? piTeX(q) : exaktTeX(q) }), ...o }; };
  const piTeX = q => `${q[0] === 1 && q[1] === 1 ? '' : qt(q)}\\pi\\approx${tx(rund(wert(q) * Math.PI, 2))}`;
  const FLAECHE = 'Bestimme die Schnittstellen durch Gleichsetzen. Integriere dann obere minus untere Funktion.';

  // Fläche zwischen f und g = f minus k(x-p)(q-x)
  function zwischen(g, p, q, k) {
    const d = P([-k * p * q, k * (p + q), -k]), f = pplus(g, d), A = int(d, p, q), oben = vz() > 0 ? ['f', f, 'g', g] : ['g', f, 'f', g], [no, o, nu, u] = oben, F = no === 'f' ? o : u, Gg = no === 'f' ? u : o;
    if ([...F, ...Gg].some(c => Math.abs(wert(c)) > 20)) return null;
    return zahl({ frage: `Berechne den Inhalt der Fläche, die die Graphen von $f(x)=${tex(F)}$ und $g(x)=${tex(Gg)}$ einschließen.`, einheit: 'FE', hinweis: FLAECHE,
      erklaerung: `Schnittstellen aus $f(x)=g(x)$: $x=${p}$ und $x=${q}$. Dazwischen liegt der Graph von $${no}$ oben. $\\int_{${p}}^{${q}}(${no}(x)-${nu}(x))\\,dx=\\int_{${p}}^{${q}}(${tex(d)})\\,dx=${exaktTeX(A)}$.`,
      diagnosen: [{ wert: -wert(A), text: 'Du hast untere minus obere Funktion gerechnet. Ein Flächeninhalt ist nie negativ.' }, { wert: wert(int(o, p, q)), text: `Du hast nur $${no}$ integriert. Es fehlt der Graph von $${nu}$ als untere Begrenzung.` }], modell: { f: `abs((${str(F)})-(${str(Gg)}))`, von: p, bis: q } }, A);
  }

  const G = [
    { id: 'flaeche_gerade_parabel', erzeuge() { const p = rnd.int(-3, 1), q = p + rnd.int(2, 4); return zwischen(P([rnd.int(-3, 4), rnd.pick([-2, -1, 0, 1, 2])]), p, q, rnd.pick([1, 1, 2, 3])); } },
    { id: 'flaeche_zwei_parabeln', erzeuge() { const p = rnd.int(-3, 1), q = p + rnd.int(1, 4), a = rnd.pick([-1, 1, 2]), k = rnd.pick([1, 2, 3]); if (a - k === 0) return null; return zwischen(P([rnd.int(-3, 4), rnd.int(-2, 2), a]), p, q, k); } },
    { id: 'flaeche_vorzeichenwechsel', erzeuge() {
      const k = rnd.pick([1, 2, 3]) * vz(), sym = rnd.zufall() < .5, q = sym ? rnd.pick([1, 2, 3]) : rnd.pick([2, 4, 5]), p = sym ? -q : rnd.int(1, q - 1), ns = sym ? [-q, 0, q] : [0, p, q];
      const f = ns.reduce((s, n) => pmal(s, P([-n, 1])), P([k])), I1 = int(f, ns[0], ns[1]), I2 = int(f, ns[1], ns[2]), b = x => [Math.abs(x[0]), x[1]], A = add(b(I1), b(I2)); if (A[1] > 12) return null;
      return zahl({ frage: `Berechne den Inhalt der Fläche, die der Graph von $f(x)=${tex(f)}$ mit der $x$-Achse einschließt.`, einheit: 'FE', hinweis: 'Klammere $x$ aus, um die Nullstellen zu finden. Integriere von Nullstelle zu Nullstelle.',
        erklaerung: `Nullstellen: $${ns.join(',\\ ')}$. $\\int_{${ns[0]}}^{${ns[1]}}f(x)\\,dx=${qt(I1)}$ und $\\int_{${ns[1]}}^{${ns[2]}}f(x)\\,dx=${qt(I2)}$. Die Beträge ergeben zusammen $${exaktTeX(A)}$.`,
        diagnosen: [{ wert: wert(add(I1, I2)), text: 'Das ist die Flächenbilanz. Für den Flächeninhalt musst du an den Nullstellen trennen und die Beträge addieren.' }, { wert: wert(b(I1)), text: 'Das ist nur die erste Teilfläche.' }, { wert: wert(b(I2)), text: 'Das ist nur die zweite Teilfläche.' }], modell: { f: `abs(${str(f)})`, von: ns[0], bis: ns[2] } }, A);
    } },
    { id: 'flaechenbilanz', erzeuge() {
      const A = [rnd.int(2, 9), rnd.int(1, 9), rnd.int(1, 8)], s = vz(), sg = [s, -s, s], I = A.reduce((x, a, i) => x + sg[i] * a, 0), ges = A[0] + A[1] + A[2], g = [0, rnd.int(1, 3)]; g.push(g[1] + rnd.int(1, 3)); g.push(g[2] + rnd.int(1, 3)); const inhalt = rnd.zufall() < .4, r = inhalt ? ges : I, wo = v => v > 0 ? 'über' : 'unter';
      return { typ: 'zahl', frage: `Der Graph von $f$ schneidet die $x$-Achse bei $x=${g[1]}$ und $x=${g[2]}$. Über $[0;${g[1]}]$ liegt eine Fläche mit ${A[0]} FE ${wo(s)} der $x$-Achse, über $[${g[1]};${g[2]}]$ eine mit ${A[1]} FE ${wo(-s)} ihr und über $[${g[2]};${g[3]}]$ eine mit ${A[2]} FE ${wo(s)} ihr. ${inhalt ? `Wie groß ist der gesamte Flächeninhalt zwischen Graph und $x$-Achse?` : `Bestimme $\\int_0^{${g[3]}}f(x)\\,dx$.`}`, richtig: r, toleranz: .001, ...(inhalt ? { einheit: 'FE' } : {}),
        hinweis: inhalt ? 'Für den Flächeninhalt zählen alle Teilflächen positiv.' : 'Flächen unter der $x$-Achse zählen im Integral negativ.', erklaerung: inhalt ? `$${A.join('+')}=${ges}$. Der Flächeninhalt addiert alle Teilflächen.` : `$${A.map((a, i) => (sg[i] < 0 ? '-' : i ? '+' : '') + a).join('')}=${I}$. Das Integral ist die Flächenbilanz.`,
        diagnosen: [{ wert: inhalt ? I : ges, text: inhalt ? 'Das ist die Flächenbilanz, also das Integral. Gefragt ist der Flächeninhalt.' : 'Das ist der gesamte Flächeninhalt. Im Integral zählen Flächen unter der $x$-Achse negativ.' }, { wert: -I, text: 'Die Vorzeichen sind vertauscht: Flächen über der Achse zählen positiv.' }], modell: { f: A.map((a, i) => `(${inhalt ? a : sg[i] * a})`).join('+'), von: 0, bis: 1 } };
    } },
    { id: 'rotation_polynom', erzeuge() {
      const lin = rnd.zufall() < .6, f = lin ? P([rnd.pick([0, 1, 2, 3]), rnd.pick([fr(1, 2), fr(1), fr(2), fr(1, 3)])]) : P([rnd.pick([0, 0, 1]), 0, rnd.pick([fr(1), fr(1, 2)])]), a = rnd.pick([0, 0, 1]), b = a + rnd.int(1, 4), f2 = pmal(f, f), I = int(f2, a, b); if (I[1] > 60 || wert(I) > 250) return null;
      return zahl({ frage: `Der Graph von $f(x)=${tex(f)}$ rotiert für $${a}\\le x\\le ${b}$ um die $x$-Achse. Berechne das Volumen des Körpers.`, einheit: 'VE', hinweis: 'Quadriere zuerst den Funktionsterm, dann integriere. Vergiss den Faktor $\\pi$ nicht.',
        erklaerung: `$(f(x))^2=${tex(f2)}$. $V=\\pi\\int_{${a}}^{${b}}(${tex(f2)})\\,dx=${piTeX(I)}$.`, diagnosen: [{ wert: wert(I), text: 'Der Faktor $\\pi$ fehlt.' }, { wert: Math.PI * wert(int(f, a, b)) ** 2, text: 'Du hast erst integriert und dann quadriert. Quadriere zuerst den Funktionsterm.' }, { wert: Math.PI * wert(int(f, a, b)), text: 'Du hast vergessen, den Funktionsterm zu quadrieren.' }], modell: { f: `pi*(${str(f)})^2`, von: a, bis: b } }, I, true);
    } },
    { id: 'rotation_wurzel_exp', erzeuge() {
      if (rnd.zufall() < .6) { const k = rnd.int(1, 4), c = rnd.int(0, 4), a = 0, b = rnd.int(1, 6), f2 = P([k * k * c, k * k]), I = int(f2, a, b), inn = c ? `x+${c}` : 'x';
        return zahl({ frage: `Der Graph von $f(x)=${k === 1 ? '' : k}\\sqrt{${inn}}$ rotiert für $0\\le x\\le ${b}$ um die $x$-Achse. Berechne das Volumen des Körpers.`, einheit: 'VE', hinweis: 'Beim Quadrieren verschwindet die Wurzel. Der Vorfaktor wird mit quadriert.', erklaerung: `$(f(x))^2=${tex(f2)}$. $V=\\pi\\int_0^{${b}}(${tex(f2)})\\,dx=${piTeX(I)}$.`,
          diagnosen: [{ wert: wert(I), text: 'Der Faktor $\\pi$ fehlt.' }, { wert: Math.PI * wert(I) / k, text: `Der Vorfaktor ${k} muss auch quadriert werden.` }], modell: { f: `pi*${k * k}*(x+${c})`, von: 0, bis: b } }, I, true); }
      const [kt, ks, zwei] = rnd.pick([['x', 'x', 2], ['-x', '-x', -2], ['\\frac12x', 'x/2', 1], ['-\\frac12x', '-x/2', -1]]), c = rnd.int(1, 3), b = rnd.int(1, 2), v = Math.PI * c * c / zwei * (Math.exp(zwei * b) - 1), e2 = zwei === 1 ? 'x' : zwei === -1 ? '-x' : `${zwei}x`, fak = fr(c * c, Math.abs(zwei)), ft = wert(fak) === 1 ? '' : qt(fak);
      return { typ: 'zahl', frage: `Der Graph von $f(x)=${c === 1 ? '' : c}e^{${kt}}$ rotiert für $0\\le x\\le ${b}$ um die $x$-Achse. Berechne das Volumen des Körpers.`, richtig: rund(v, 6), toleranz: .0061, einheit: 'VE', exakt: true, loesungTeX: `${zwei > 0 ? `${ft}\\pi(e^{${zwei * b}}-1)` : `${ft}\\pi(1-e^{${zwei * b}})`}\\approx${tx(rund(v, 2))}`, hinweis: 'Es gilt $(e^{u})^2=e^{2u}$. Danach hilft die lineare Verkettung.',
        erklaerung: `$(f(x))^2=${c === 1 ? '' : c * c}e^{${e2}}$. $V=\\pi\\int_0^{${b}}${c === 1 ? '' : c * c}e^{${e2}}\\,dx\\approx${tx(rund(v, 2))}$.`, diagnosen: [{ wert: v / Math.PI, text: 'Der Faktor $\\pi$ fehlt.' }, { wert: Math.PI * Math.abs((Math.exp(zwei / 2 * b) - 1) * c * 2 / zwei), text: 'Du hast vergessen, den Funktionsterm zu quadrieren.' }], modell: { f: `pi*(${c}*e^(${ks}))^2`, von: 0, bis: b } };
    } },
    { id: 'uneigentlich_potenz', erzeuge() {
      const n = rnd.pick([2, 3, 4]), a = rnd.int(1, 4), c = rnd.int(1, 12), I = fr(c, (n - 1) * a ** (n - 1)); if (I[1] > 40) return null; const m = fr(c, n - 1), nx = e => e === 1 ? 'x' : `x^{${e}}`, F = `${m[0]}`, N = `${m[1] === 1 ? '' : m[1]}${nx(n - 1)}`;
      return zahl({ frage: `Berechne $\\int_{${a}}^{\\infty}\\frac{${c}}{x^{${n}}}\\,dx$.`, hinweis: 'Rechne mit einer festen oberen Grenze $b$ und lasse dann $b\\to\\infty$ gehen.', erklaerung: `$\\int_{${a}}^{b}\\frac{${c}}{x^{${n}}}\\,dx=\\left[-\\frac{${F}}{${N}}\\right]_{${a}}^{b}\\to${exaktTeX(I)}$ für $b\\to\\infty$, denn der Term mit $b$ geht gegen $0$.`,
        diagnosen: [{ wert: -wert(I), text: 'Achte auf die Vorzeichen: Obere Grenze minus untere Grenze, und die Stammfunktion ist negativ.' }, { wert: wert(I) * (n - 1), text: `Beim Integrieren von $x^{-${n}}$ musst du durch den neuen Exponenten $-${n - 1}$ teilen.` }], modell: { f: `${c}/x^${n}`, von: a, uneigentlich: 'unendlich' } }, I);
    } },
    { id: 'uneigentlich_exp', erzeuge() {
      const gl = rnd.zufall() < .4, c = rnd.int(1, 12), k = rnd.pick(gl ? [1, 2, 3] : [1, 2, 3, 4, 5]), I = fr(c, gl ? 2 * k : k), kt = k === 1 ? '' : k; if (c === 1 && k === 1 && !gl) return null;
      return zahl({ frage: `Berechne $\\int_0^{\\infty}${c === 1 ? '' : c}${gl ? 'x\\,' : ''}e^{-${kt}x${gl ? '^{2}' : ''}}\\,dx$.`, hinweis: gl ? 'Der Faktor $x$ ist bis auf eine Zahl die Ableitung des Exponenten (Exponentialregel).' : 'Lineare Verkettung: durch die Zahl vor dem $x$ teilen.', erklaerung: `Eine Stammfunktion ist $F(x)=${tex([neg(I)])}\\,e^{-${kt}x${gl ? '^{2}' : ''}}$. Für $b\\to\\infty$ geht $F(b)$ gegen $0$, also ist das Integral $0-F(0)=${exaktTeX(I)}$.`,
        diagnosen: [{ wert: -wert(I), text: 'Es gilt $\\lim F(b)-F(0)$. Weil $F(0)$ negativ ist, wird das Ergebnis positiv.' }, { wert: c, text: 'Der Faktor aus der inneren Ableitung fehlt.' }], modell: { f: `${c}*${gl ? 'x*' : ''}e^(-${k}*x${gl ? '^2' : ''})`, von: 0, uneigentlich: 'unendlich' } }, I);
    } },
    { id: 'uneigentlich_polstelle', erzeuge() {
      const w = rnd.int(1, 6), c = rnd.int(1, 6), I = fr(2 * c * w);
      return zahl({ frage: `Berechne $\\int_0^{${w * w}}\\frac{${c}}{\\sqrt{x}}\\,dx$. Der Integrand ist bei $x=0$ nicht definiert.`, hinweis: 'Rechne mit der unteren Grenze $a>0$ und lasse $a$ gegen $0$ gehen.', erklaerung: `$\\int_a^{${w * w}}\\frac{${c}}{\\sqrt x}\\,dx=\\left[${2 * c}\\sqrt x\\right]_a^{${w * w}}=${2 * c * w}-${2 * c}\\sqrt a\\to${2 * c * w}$ für $a\\to0$.`,
        diagnosen: [{ wert: c * w, text: 'Eine Stammfunktion von $\\frac{1}{\\sqrt x}$ ist $2\\sqrt x$. Der Faktor 2 fehlt.' }, { wert: c * w / 2, text: 'Beim Integrieren teilst du durch den neuen Exponenten $\\frac12$, das heißt: mal 2.' }], modell: { f: `${c}/sqrt(x)`, von: 0, bis: w * w, uneigentlich: 'polstelle' } }, I);
    } },
    { id: 'uneigentlich_entscheiden', erzeuge() {
      const c = () => rnd.int(1, 9), a = rnd.int(1, 5), endl = rnd.pick([() => [`\\int_{${a}}^{\\infty}\\frac{${c()}}{x^{${rnd.pick([2, 3, 4])}}}\\,dx`, 'Der Nenner wächst schnell genug: Die Stammfunktion hat für $b\\to\\infty$ den Grenzwert $0$.'], () => [`\\int_{0}^{\\infty}${rnd.int(2, 9)}e^{-${rnd.int(2, 5)}x}\\,dx`, 'Die Funktion $e^{-kx}$ fällt sehr schnell, die Stammfunktion geht für $b\\to\\infty$ gegen $0$.'], () => [`\\int_{0}^{${a}}\\frac{${c()}}{\\sqrt{x}}\\,dx`, 'Die Stammfunktion $2\\sqrt x$ hat auch bei $x=0$ einen endlichen Wert.']])();
      const falsch = rnd.mische([[`\\int_{${a}}^{\\infty}\\frac{${c()}}{x}\\,dx`, 'Eine Stammfunktion enthält $\\ln x$. Der Wert wächst für $b\\to\\infty$ über alle Grenzen.'], [`\\int_{${a}}^{\\infty}\\frac{${c()}}{\\sqrt{x}}\\,dx`, 'Eine Stammfunktion enthält $\\sqrt x$. Sie wächst für $b\\to\\infty$ über alle Grenzen.'], [`\\int_{0}^{${a}}\\frac{${c()}}{x^{2}}\\,dx`, 'Bei $x=0$ liegt eine Polstelle. Die Stammfunktion $-\\frac1x$ hat dort keinen endlichen Grenzwert.'], [`\\int_{0}^{\\infty}${rnd.int(2, 5)}e^{x}\\,dx`, 'Die Funktion wächst selbst über alle Grenzen.'], [`\\int_{0}^{${a}}\\frac{${c()}}{x}\\,dx`, '$\\ln a$ geht für $a\\to0$ gegen $-\\infty$. Der Wert wächst über alle Grenzen.']]).slice(0, 3);
      return { typ: 'auswahl', frage: 'Welches uneigentliche Integral hat einen endlichen Wert?', optionen: [endl[0], ...falsch.map(x => x[0])].map(x => `$${x}$`), optionHinweise: ['', ...falsch.map(x => x[1])], richtig: 0, erklaerung: endl[1] };
    } },
    { id: 'bestand', erzeuge() {
      const K = rnd.pick([{ s: 'In einem Tank sind zu Beginn $B0$ Liter Wasser. Die Zuflussrate beträgt $r(t)=TERM$ (in Liter pro Minute, $t$ in Minuten).', f: 'Wie viel Wasser ist nach $T$ Minuten im Tank?', e: 'Liter' }, { s: 'Eine Pflanze ist zu Beginn der Beobachtung $B0$ mm hoch. Sie wächst mit der Geschwindigkeit $r(t)=TERM$ (in mm pro Tag, $t$ in Tagen).', f: 'Wie hoch ist sie nach $T$ Tagen?', e: 'mm' }, { s: 'Ein Speicher enthält zu Beginn $B0$ kWh. Eine Solaranlage lädt ihn mit der Leistung $r(t)=TERM$ (in kW, $t$ in Stunden).', f: 'Wie viel Energie ist nach $T$ Stunden gespeichert?', e: 'kWh' }]);
      const T = rnd.int(3, 8), m = rnd.pick([2, 3]), quad = rnd.zufall() < .4, r = quad ? P([rnd.int(4, 12), 0, fr(rnd.pick([3, 6]), rnd.pick([1, 2, 10]))]) : P([rnd.int(8, 20), rnd.pick([-1, 1, 2, fr(1, 2), fr(-1, 2)])]), B0 = 10 * m * rnd.int(1, 5), I = int(r, 0, T), E = add(I, fr(B0)); if (!sauber(wert(E), 2) || wert(bei(r, T)) <= 0) return null;
      const rt = tex(r, 't'), B = wert(E);
      return { typ: 'zahl', frage: `${K.s.replace('B0', B0).replace('TERM', () => rt)} ${K.f.replace('$T$', () => T)}`, richtig: rund(B, 6), toleranz: .011, einheit: K.e, hinweis: 'Das Integral der Änderungsrate ist die Gesamtänderung. Der Anfangsbestand kommt dazu.', erklaerung: `Gesamtänderung: $\\int_0^{${T}}(${rt})\\,dt=${tx(wert(I))}$. Bestand: $${B0}+${tx(wert(I))}=${tx(B)}$.`,
        diagnosen: [{ wert: wert(I), text: 'Das ist nur die Gesamtänderung. Der Anfangsbestand fehlt noch.' }, { wert: wert(bei(r, T)), text: 'Du hast die Änderungsrate am Ende berechnet, nicht den Bestand.' }, { wert: B0 + wert(bei(r, T)), text: 'Du hast die Rate zum Anfangsbestand addiert. Du musst sie erst über die Zeit integrieren.' }], modell: { f: str(r), von: 0, bis: T, plus: B0 } };
    } },
    { id: 'weg_geschwindigkeit', erzeuge() {
      const a = rnd.pick([1, 2, 3, 4]), t0 = rnd.int(2, 6), v0 = a * t0, T = t0 + rnd.pick([t0, t0 / 4, t0 / 1.5]), str_ = rnd.zufall() < .5; if (!Number.isInteger(T)) return null;
      const hin = a * t0 * t0 / 2, rueck = a * (T - t0) ** 2 / 2, weg = hin + rueck, ort = hin - rueck, v = str_ ? weg : ort; if (!sauber(v, 2)) return null; const term = `${v0}-${a === 1 ? '' : a}t`;
      return { typ: 'zahl', frage: `Eine Kugel rollt einen Hang hinauf und wieder herunter. Für ihre Geschwindigkeit gilt $v(t)=${term}$ (in m/s, $t$ in s). ${str_ ? `Welche Strecke legt sie in den ersten ${T} Sekunden insgesamt zurück?` : `Wie weit ist sie nach ${T} Sekunden vom Startpunkt entfernt?`}`, richtig: rund(v, 6), toleranz: .011, einheit: 'm', hinweis: `Wann kehrt die Kugel um? Dort ist $v(t)=0$.`,
        erklaerung: `Umkehr bei $t=${t0}$. Hinauf: $\\int_0^{${t0}}v(t)\\,dt=${tx(hin)}$, zurück: $\\int_{${t0}}^{${T}}v(t)\\,dt=${rueck ? '-' : ''}${tx(rueck)}$. ${str_ ? `Strecke: $${tx(hin)}+${tx(rueck)}=${tx(weg)}$.` : `Entfernung: $${tx(hin)}-${tx(rueck)}=${tx(ort)}$.`}`,
        diagnosen: [{ wert: str_ ? ort : weg, text: str_ ? 'Das ist die Entfernung vom Start. Für die Strecke zählen Hin- und Rückweg positiv.' : 'Das ist die gesamte Strecke. Für die Entfernung vom Start zählt der Rückweg negativ.' }, { wert: hin, text: 'Das ist nur der Weg bis zum Umkehrpunkt.' }], modell: { f: str_ ? `abs(${v0}-${a}x)` : `${v0}-${a}x`, von: 0, bis: T } };
    } },
    { id: 'integralfunktion_term', erzeuge() {
      const a = rnd.int(-2, 3), f = rnd.zufall() < .5 ? P([rnd.int(-5, 5), 2 * rnd.int(1, 3) * vz()]) : P([rnd.int(-4, 4), 2 * rnd.int(-2, 2), 3 * rnd.pick([1, 2]) * vz()]), F = stamm(f), c = bei(F, a), J = pplus(F, [neg(c)]);
      return { typ: 'funktion', links: 'J(x)', frage: `Gib einen integralfreien Term an: $J(x)=\\int_{${a}}^{x}(${tex(f, 't')})\\,dt$.`, richtig: str(J), loesungTeX: `J(x)=${tex(J)}`, hinweis: 'Setze in die Stammfunktion die Grenzen $x$ und $a$ ein. Zur Kontrolle muss $J(a)=0$ sein.', erklaerung: `$J(x)=\\left[${tex(F, 't')}\\right]_{${a}}^{x}=${tex(J)}$. Probe: $J(${a})=0$.`,
        diagnosen: [...(c[0] ? [{ term: str(F), text: `Das ist eine Stammfunktion, aber $J(${a})$ muss $0$ sein. Ziehe den Wert an der unteren Grenze ab.` }, { term: str(pplus(F, [c])), text: 'Das Vorzeichen beim Einsetzen der unteren Grenze ist falsch.' }] : []), { term: str(f), text: 'Das ist der Integrand. Bilde zuerst eine Stammfunktion.' }], modell: { f: str(f), von: a } };
    } },
    { id: 'integralfunktion_stellen', erzeuge() {
      const p = rnd.int(-4, 1), q = p + rnd.pick([2, 4]), k = rnd.pick([1, 2, 3]) * vz(), a = rnd.pick([q + 1, q + 2, p - 1, p - 2]), m = (p + q) / 2, was = rnd.pick(['Hochpunkt', 'Tiefpunkt', 'Wendestelle', 'Nullstelle']), hoch = k > 0 ? p : q, tief = k > 0 ? q : p, r = { Hochpunkt: hoch, Tiefpunkt: tief, Wendestelle: m, Nullstelle: a }[was];
      const kl = n => n === 0 ? 'x' : `(x${n > 0 ? '-' : '+'}${Math.abs(n)})`, warum = { [hoch]: `Bei $x=${hoch}$ wechselt $f$ von plus nach minus: $J$ hat dort einen Hochpunkt.`, [tief]: `Bei $x=${tief}$ wechselt $f$ von minus nach plus: $J$ hat dort einen Tiefpunkt.`, [m]: `Bei $x=${m}$ hat $f$ eine Extremstelle: $J$ hat dort eine Wendestelle.`, [a]: `$x=${a}$ ist die untere Grenze: $J$ hat dort sicher eine Nullstelle.` }, st = [r, ...[hoch, tief, m, a].filter(x => x !== r)];
      return { typ: 'auswahl', frage: `Gegeben ist $f(x)=${k === 1 ? '' : k === -1 ? '-' : k}${kl(p)}${kl(q) === 'x' ? '\\cdot x' : kl(q)}$ und $J(x)=\\int_{${a}}^{x}f(t)\\,dt$. An welcher Stelle hat $J$ ${was === 'Hochpunkt' ? 'einen Hochpunkt' : was === 'Tiefpunkt' ? 'einen Tiefpunkt' : was === 'Wendestelle' ? 'eine Wendestelle' : 'sicher eine Nullstelle, ohne dass man rechnen muss'}?`, optionen: st.map(x => `$x=${x}$`), optionHinweise: ['', ...st.slice(1).map(x => warum[x])], richtig: 0, hinweis: 'Es gilt $J\'=f$. Untersuche das Vorzeichen von $f$.', erklaerung: warum[r] };
    } },
    { id: 'obere_grenze', erzeuge() {
      const n = rnd.pick([1, 2, 3]), b = rnd.int(2, n === 3 ? 4 : 7), k = rnd.int(1, 4), a = rnd.pick([0, 0, 1]), c = k * (n + 1), I = k * (b ** (n + 1) - a ** (n + 1)), xn = n === 1 ? 'x' : `x^{${n}}`; if (a && b === 1) return null;
      return { typ: 'zahl', frage: `Für welche Zahl $b>${a}$ gilt $\\int_{${a}}^{b}${c}${xn}\\,dx=${I}$?`, richtig: b, toleranz: .001, hinweis: 'Berechne das Integral mit $b$ als oberer Grenze und löse die Gleichung nach $b$ auf.', erklaerung: `$\\int_{${a}}^{b}${c}${xn}\\,dx=${k === 1 ? '' : k}b^{${n + 1}}${a ? `-${k}` : ''}=${I}$, also $b^{${n + 1}}=${b ** (n + 1)}$ und $b=${b}$.`,
        diagnosen: [{ wert: b ** (n + 1), text: `Das ist $b^{${n + 1}}$. Ziehe noch die Wurzel.` }], modell: { f: `${c}*x^${n}`, von: a, ziel: I } };
    } }
  ];
  G.forEach(g => { const e = g.erzeuge; g.erzeuge = () => { const t = e(); if (t && t.typ === 'zahl') t.diagnosen = bereinige(t.richtig, t.toleranz, (t.diagnosen || []).map(d => ({ ...d, wert: rund(d.wert, 6) }))); return t; }; });   // Diagnosen nie bei der richtigen Lösung
  LernLab.generatoren = G;
})();
