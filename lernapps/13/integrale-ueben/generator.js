// Aufgabengenerator für „Integrale üben“: Stammfunktionen (Potenz-, Verkettungs-, Logarithmus- und Exponentialregel), bestimmte Integrale, Flächen und Regelfragen.
// Anzeige (TeX) und Lösung (Text für den Formelparser) entstehen aus denselben Bausteinen. Zahlaufgaben tragen ein „modell“ (f, Grenzen),
// mit dem scripts/check.mjs sie numerisch nachintegriert; Term-Aufgaben werden dort durch Ableiten der Lösung geprüft.
(() => {
  const { rnd, rund, sauber, z, tx, bereinige } = LernLab.gen;
  // ---------- Brüche und Terme ----------
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const fr = (p, q = 1) => { const g = gcd(p, q) || 1, s = q < 0 ? -1 : 1; return [s * p / g, s * q / g]; };
  const fMul = (a, b) => fr(a[0] * b[0], a[1] * b[1]), fAdd = (a, b) => fr(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), fVal = a => a[0] / a[1];
  const absTex = c => c[1] === 1 ? String(Math.abs(c[0])) : `\\frac{${Math.abs(c[0])}}{${c[1]}}`;
  const bruchTex = c => (c[0] < 0 ? '-' : '') + absTex(c);                        // Bruch als TeX (mit Vorzeichen)
  const summand = (c, K) => {                                                        // c·K, K = {tex, str} oder null (Konstante)
    const neg = c[0] < 0, a = [Math.abs(c[0]), c[1]], eins = a[0] === 1 && a[1] === 1, s = neg ? '-' : '';
    if (!K) return { tex: s + absTex(a), str: s + (a[1] === 1 ? a[0] : `${a[0]}/${a[1]}`) };
    if (eins) return { tex: s + K.tex, str: s + K.str };
    return { tex: s + absTex(a) + K.tex, str: s + (a[1] === 1 ? `${a[0]}*` : `${a[0]}/${a[1]}*`) + K.str };
  };
  const summe = ts => ts.reduce((acc, t, i) => ({ tex: acc.tex + (i && !t.tex.startsWith('-') ? '+' : '') + t.tex, str: acc.str + (i && !t.str.startsWith('-') ? '+' : '') + t.str }), { tex: '', str: '' });
  const mono = n => n === 0 ? null : n === 1 ? { tex: 'x', str: 'x' } : { tex: `x^{${n}}`, str: `x^${n}` };
  const lin = (a, b) => ({ tex: (a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`) + (b ? (b > 0 ? '+' : '-') + Math.abs(b) : ''), str: (a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`) + (b ? (b > 0 ? '+' : '-') + Math.abs(b) : '') });
  const punkteWo = (cond, n = 6) => { const xs = []; for (let i = -35; i <= 35; i++) { const x = i / 10; if (cond(x)) xs.push(x); } return xs.length < n ? null : Array.from({ length: n }, (_, i) => xs[Math.round(i * (xs.length - 1) / (n - 1))]); };
  const POS = [0.4, 0.9, 1.5, 2.1, 2.8, 3.5];
  const term = o => ({ typ: 'term', frage: `Bestimme eine Stammfunktion von $f(x)=${o.ftex}$.`, f: o.fstr, richtig: o.Fstr, loesungTeX: `F(x)=${o.Ftex}`, hinweis: o.hint, erklaerung: o.erk, ...(o.punkte ? { punkte: o.punkte } : {}) });
  const HINT_LIN = 'Lineare Verkettung: $\\int f(ax+b)\\,dx=\\frac1a F(ax+b)+C$. Bilde zuerst die Stammfunktion $F$ und teile dann durch $a$.';
  const HINT_LN = 'Logarithmusregel: $\\int\\frac{f\'(x)}{f(x)}\\,dx=\\ln|f(x)|+C$. Ist der Zähler die Ableitung des Nenners, oder ein Vielfaches davon?';
  const HINT_EXP = 'Exponentialregel: $\\int u\'(x)\\,e^{u(x)}\\,dx=e^{u(x)}+C$. Ist der Faktor vor $e^{u}$ die Ableitung des Exponenten, oder ein Vielfaches davon?';
  const plusminus = k => (k > 0 ? '+' : '-') + Math.abs(k);
  const abl = n => n === 2 ? '2x' : `${n}x^{${n - 1}}`;   // Ableitung von x^n als TeX
  const intTex = (p, q, ftex) => `\\int_{${p}}^{${q}} ${ftex}\\,dx`;

  // ---------- Bausteine für Regelfragen: Integranden zu den vier Regeln ----------
  const beispiel = {
    pot: () => { const n = rnd.pick([2, 3, 4]); return `${rnd.pick([2, 3, 4, 6])}x^{${n}}-${rnd.pick([2, 5, 7])}x+${rnd.pick([1, 3, 4])}`; },
    lin: () => { const a = rnd.pick([2, 3, 4, 5]), b = rnd.pick([-3, -2, -1, 1, 2, 3]), u = lin(a, b).tex, w = rnd.pick(['sin', 'cos', 'pot', 'sqrt']);
      return w === 'sin' ? `\\sin(${u})` : w === 'cos' ? `\\cos(${u})` : w === 'pot' ? `(${u})^{${rnd.pick([2, 3, 4])}}` : `\\sqrt{${u}}`; },
    ln: () => { const n = rnd.pick([2, 3]), k = rnd.pick([1, 2, 3, 4, 5]); return rnd.zufall() < 0.7 ? `\\frac{${n === 2 ? '2x' : '3x^{2}'}}{x^{${n}}+${k}}` : `\\frac{e^{x}}{e^{x}+${k}}`; },
    exp: () => { const n = rnd.pick([2, 3]); return rnd.zufall() < 0.7 ? `${n === 2 ? '2x' : '3x^{2}'}\\,e^{x^{${n}}}` : `\\cos x\\cdot e^{\\sin x}`; }
  };
  const REGEL = { pot: 'Potenzregel für jeden Summanden einzeln', lin: 'Lineare Verkettung $f(ax+b)$', ln: 'Logarithmusregel: Der Zähler ist die Ableitung des Nenners', exp: 'Exponentialregel: Der Faktor vor $e^{u}$ ist die Ableitung von $u$' };
  const WARUM = { pot: 'Es ist eine Summe von Potenzen: Jeder Summand wird einzeln mit $x^n\\to\\frac{x^{n+1}}{n+1}$ integriert.', lin: 'Die Funktion hängt nur von $ax+b$ ab. Man bildet die Stammfunktion der äußeren Funktion und teilt durch die Zahl $a$.',
    ln: 'Im Zähler steht die Ableitung des Nenners. Daher gilt $\\int\\frac{f\'}{f}\\,dx=\\ln|f|+C$.', exp: 'Der Faktor vor $e^{u}$ ist die Ableitung des Exponenten $u$. Daher ist $e^{u}$ eine Stammfunktion.' };
  const NICHT = {
    pot: { lin: 'Hier steht keine Funktion von $ax+b$, sondern eine Summe von Potenzen.', ln: 'Es gibt keinen Bruch, dessen Zähler die Ableitung des Nenners ist.', exp: 'Es kommt kein $e^{u}$ vor.' },
    lin: { pot: 'Das ist keine Summe von Potenzen von $x$: Die innere Funktion $ax+b$ muss durch $a$ geteilt werden.', ln: 'Es gibt keinen Bruch, dessen Zähler die Ableitung des Nenners ist.', exp: 'Es kommt kein $e^{u}$ mit nichtlinearem Exponenten vor.' },
    ln: { pot: 'Das ist keine Summe von Potenzen, sondern ein Bruch.', lin: 'Der Nenner ist nicht von der Form $ax+b$.', exp: 'Der Zähler ist nicht der Faktor vor einem $e^{u}$.' },
    exp: { pot: 'Das ist keine Summe von Potenzen, es kommt $e^{u}$ vor.', lin: 'Der Exponent ist nicht von der Form $ax+b$.', ln: 'Es gibt keinen Bruch, dessen Zähler die Ableitung des Nenners ist.' }
  };

  const G = [
    { id: 'polynom', erzeuge() {
      const pot = rnd.mische([0, 1, 2, 3, 4]).slice(0, rnd.pick([2, 3])).sort((a, b) => b - a); if (pot[0] < 2) return null;
      const bruch = rnd.zufall() < 0.25, koef = pot.map(n => fr((bruch ? rnd.pick([1, 2, 3, 4, 5]) : (n + 1) * rnd.pick(n >= 3 ? [1, 2] : [1, 2, 3])) * rnd.pick([-1, 1])));
      const f = summe(pot.map((n, i) => summand(koef[i], mono(n)))), F = summe(pot.map((n, i) => summand(fMul(koef[i], fr(1, n + 1)), mono(n + 1))));
      return term({ ftex: f.tex, fstr: f.str, Fstr: F.str, Ftex: F.tex, hint: 'Integriere jeden Summanden einzeln mit der Potenzregel $\\int x^n\\,dx=\\frac{x^{n+1}}{n+1}$.', erk: `Potenzregel für jeden Summanden: $x^n\\to\\frac{x^{n+1}}{n+1}$. Ergebnis: $F(x)=${F.tex}$.` });
    } },
    { id: 'potenz_wurzel', erzeuge() {
      const art = rnd.pick(['bruch', 'wurzel', 'wurzelnenner']), s = rnd.pick([-1, 1]);
      if (art === 'bruch') { const k = rnd.pick([2, 3, 4]), m = rnd.int(1, 4) * s, c = m * (k - 1), nx = e => e === 1 ? 'x' : `x^{${e}}`;
        return term({ ftex: `${c < 0 ? '-' : ''}\\frac{${Math.abs(c)}}{${nx(k)}}`, fstr: `${c}/x^${k}`, Fstr: `${-m}/x^${k - 1}`, Ftex: `${m > 0 ? '-' : ''}\\frac{${Math.abs(m)}}{${nx(k - 1)}}`, hint: `$\\frac{1}{x^${k}}=x^{-${k}}$. Dann gilt die Potenzregel $\\int x^n\\,dx=\\frac{x^{n+1}}{n+1}$ auch für negative $n\\ne-1$.`, erk: `$${c}x^{-${k}}\\to ${c}\\cdot\\frac{x^{-${k - 1}}}{-${k - 1}}=${bruchTex(fr(-m))}\\cdot x^{-${k - 1}}$` }); }
      if (art === 'wurzel') { const m = rnd.int(1, 3) * s, c = 3 * m;
        return term({ ftex: `${c}\\sqrt{x}`, fstr: `${c}*sqrt(x)`, Fstr: `${2 * m}*x^(3/2)`, Ftex: `${2 * m}x^{3/2}=${2 * m}x\\sqrt{x}`, hint: '$\\sqrt{x}=x^{1/2}$', erk: `$${c}x^{1/2}\\to ${c}\\cdot\\frac{x^{3/2}}{3/2}=${2 * m}x^{3/2}$`, punkte: POS }); }
      const c = rnd.int(1, 3) * s;
      return term({ ftex: `\\frac{${c < 0 ? '-' : ''}${Math.abs(c)}}{\\sqrt{x}}`.replace('{-', '{-'), fstr: `${c}/sqrt(x)`, Fstr: `${2 * c}*sqrt(x)`, Ftex: `${2 * c}\\sqrt{x}`, hint: '$\\frac{1}{\\sqrt{x}}=x^{-1/2}$', erk: `$${c}x^{-1/2}\\to ${c}\\cdot\\frac{x^{1/2}}{1/2}=${2 * c}x^{1/2}=${2 * c}\\sqrt{x}$`, punkte: POS });
    } },
    { id: 'grundfunktionen', erzeuge() {
      const W = { e: c => [summand(fr(c), { tex: 'e^{x}', str: 'e^x' }), summand(fr(c), { tex: 'e^{x}', str: 'e^x' })], sin: c => [summand(fr(c), { tex: '\\sin x', str: 'sin(x)' }), summand(fr(-c), { tex: '\\cos x', str: 'cos(x)' })],
        cos: c => [summand(fr(c), { tex: '\\cos x', str: 'cos(x)' }), summand(fr(c), { tex: '\\sin x', str: 'sin(x)' })], ln: c => [{ tex: `${c < 0 ? '-' : ''}\\frac{${Math.abs(c)}}{x}`, str: `${c}/x` }, summand(fr(c), { tex: '\\ln|x|', str: 'ln|x|' })] };
      const arten = rnd.mische(Object.keys(W)).slice(0, 2), t = arten.map(a => W[a](rnd.int(1, 5) * rnd.pick([-1, 1]))), f = summe(t.map(x => x[0])), F = summe(t.map(x => x[1]));
      return term({ ftex: f.tex, fstr: f.str, Fstr: F.str, Ftex: F.tex, hint: 'Grundstammfunktionen: $e^x\\to e^x$, $\\sin x\\to-\\cos x$, $\\cos x\\to\\sin x$, $\\frac1x\\to\\ln|x|$.', erk: `Summand für Summand: $F(x)=${F.tex}$.` });
    } },
    { id: 'verkettung', erzeuge() {
      const a = rnd.pick([2, 3, 4, 5, -1, -2, -3]), b = rnd.pick([-3, -2, -1, 0, 1, 2, 3]), u = lin(a, b), art = rnd.pick(['sin', 'cos', 'exp', 'pot', 'inv', 'sqrt']), eins = rnd.zufall() < 0.5;
      const mk = (c, Kf, cF, KF, extra = {}) => { const f = summand(fr(c), Kf), F = summand(cF, KF); return term({ ftex: f.tex, fstr: f.str, Fstr: F.str, Ftex: F.tex, hint: HINT_LIN, erk: `Äußere Funktion integrieren, durch $a=${a}$ teilen: $F(x)=${F.tex}$.`, ...extra }); };
      if (art === 'sin') { const c = eins ? 1 : a * rnd.pick([1, 2, -1]); return mk(c, { tex: `\\sin(${u.tex})`, str: `sin(${u.str})` }, fr(-c, a), { tex: `\\cos(${u.tex})`, str: `cos(${u.str})` }); }
      if (art === 'cos') { const c = eins ? 1 : a * rnd.pick([1, 2, -1]); return mk(c, { tex: `\\cos(${u.tex})`, str: `cos(${u.str})` }, fr(c, a), { tex: `\\sin(${u.tex})`, str: `sin(${u.str})` }); }
      if (art === 'exp') { const c = eins ? 1 : a * rnd.pick([1, 2, -1]); return mk(c, { tex: `e^{${u.tex}}`, str: `e^(${u.str})` }, fr(c, a), { tex: `e^{${u.tex}}`, str: `e^(${u.str})` }); }
      if (art === 'pot') { const n = rnd.pick([2, 3, 4]), c = rnd.pick([1, a]); return mk(c, { tex: `(${u.tex})^{${n}}`, str: `(${u.str})^${n}` }, fr(c, a * (n + 1)), { tex: `(${u.tex})^{${n + 1}}`, str: `(${u.str})^${n + 1}` }); }
      if (art === 'inv') { if (b === 0) return null; const c = rnd.pick([1, a, 2 * a]), p = punkteWo(x => Math.abs(a * x + b) > 0.35); if (!p) return null; const F = summand(fr(c, a), { tex: `\\ln|${u.tex}|`, str: `ln|${u.str}|` });
        return term({ ftex: `${c < 0 ? '-' : ''}\\frac{${Math.abs(c)}}{${u.tex}}`, fstr: `${c}/(${u.str})`, Fstr: F.str, Ftex: F.tex, hint: HINT_LIN, erk: `$\\int\\frac1u\\,du=\\ln|u|$ und $a=${a}$. Der Betrag ist nötig, da $${u.tex}$ negativ werden kann.`, punkte: p }); }
      const c = rnd.pick([1, 3 * a]), p = punkteWo(x => a * x + b > 0.3); if (!p) return null; const f = summand(fr(c), { tex: `\\sqrt{${u.tex}}`, str: `sqrt(${u.str})` }), F = summand(fr(2 * c, 3 * a), { tex: `(${u.tex})^{3/2}`, str: `(${u.str})^(3/2)` });
      return term({ ftex: f.tex, fstr: f.str, Fstr: F.str, Ftex: F.tex, hint: HINT_LIN + ' Es gilt $\\sqrt{u}=u^{1/2}$.', erk: `$u^{1/2}\\to\\frac{u^{3/2}}{3/2}$, dann durch $a=${a}$ teilen: $F(x)=${F.tex}$.`, punkte: p });
    } },
    { id: 'logarithmusregel', erzeuge() {
      const art = rnd.pick(['potenz', 'quadrat', 'trig', 'exp']);
      if (art === 'potenz') { const n = rnd.pick([2, 3, 4]), k = rnd.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), m = rnd.pick([n, 2 * n, 1, n]), u = { tex: `x^{${n}}${plusminus(k)}`, str: `x^${n}${plusminus(k)}` }, brauchtBetrag = !(n === 2 && k > 0);
        const p = brauchtBetrag ? punkteWo(x => Math.abs(x ** n + k) > 0.4) : null; if (brauchtBetrag && !p) return null; const num = summand(fr(m), mono(n - 1)), F = summand(fr(m, n), { tex: brauchtBetrag ? `\\ln|${u.tex}|` : `\\ln(${u.tex})`, str: brauchtBetrag ? `ln|${u.str}|` : `ln(${u.str})` });
        return term({ ftex: `\\frac{${num.tex}}{${u.tex}}`, fstr: `(${num.str})/(${u.str})`, Fstr: F.str, Ftex: F.tex, hint: HINT_LN, erk: `$(${u.tex})'=${abl(n)}$${m === n ? ', der Zähler ist genau die Ableitung' : `, der Zähler ist das ${tx(m / n)}-fache davon`}.${brauchtBetrag ? ' Der Nenner wird auch negativ, daher die Betragsstriche.' : ''}`, ...(p ? { punkte: p } : {}) }); }
      if (art === 'quadrat') { const pp = rnd.pick([2, 4, -2, -4, 6]), q = rnd.pick([-2, -1, 1, 2, 3, 5, 6]), m = rnd.pick([1, 1, 2]), disc = pp * pp - 4 * q, u = { tex: `x^{2}${pp > 0 ? '+' : '-'}${Math.abs(pp)}x${plusminus(q)}`, str: `x^2${pp > 0 ? '+' : '-'}${Math.abs(pp)}x${plusminus(q)}` };
        const p = disc > 0 ? punkteWo(x => Math.abs(x * x + pp * x + q) > 0.4) : null; if (disc > 0 && !p) return null; const num = summand(fr(m), null), z1 = `2x${plusminus(pp)}`, Fk = { tex: disc > 0 ? `\\ln|${u.tex}|` : `\\ln(${u.tex})`, str: disc > 0 ? `ln|${u.str}|` : `ln(${u.str})` }, F = summand(fr(m), Fk);
        return term({ ftex: m === 1 ? `\\frac{${z1}}{${u.tex}}` : `\\frac{${m}(${z1})}{${u.tex}}`, fstr: `${m}*(${z1})/(${u.str})`, Fstr: F.str, Ftex: F.tex, hint: HINT_LN, erk: `$(${u.tex})'=${z1}$, der Zähler ist ${m === 1 ? 'genau die Ableitung' : `das ${m}-fache der Ableitung`} des Nenners.${disc > 0 ? ' Der Nenner kann negativ werden, daher die Betragsstriche.' : ''}`, ...(p ? { punkte: p } : {}) }); }
      if (art === 'trig') { const m = rnd.pick([1, 1, 2, 3]), cosSin = rnd.zufall() < 0.5, p = punkteWo(x => Math.abs(cosSin ? Math.sin(x) : Math.cos(x)) > 0.3); if (!p) return null;
        const f = summand(fr(m), { tex: cosSin ? '\\frac{\\cos x}{\\sin x}' : '\\frac{\\sin x}{\\cos x}', str: cosSin ? 'cos(x)/sin(x)' : 'sin(x)/cos(x)' }), F = summand(fr(cosSin ? m : -m), { tex: cosSin ? '\\ln|\\sin x|' : '\\ln|\\cos x|', str: cosSin ? 'ln|sin(x)|' : 'ln|cos(x)|' });
        return term({ ftex: f.tex, fstr: f.str, Fstr: F.str, Ftex: F.tex, hint: HINT_LN, erk: cosSin ? '$(\\sin x)\'=\\cos x$: Der Zähler ist die Ableitung des Nenners.' : '$(\\cos x)\'=-\\sin x$: Der Zähler ist die Ableitung des Nenners bis auf das Vorzeichen.', punkte: p }); }
      const k = rnd.pick([1, 2, 3, 4]), m = rnd.pick([1, 1, 2]), f = summand(fr(m), { tex: `\\frac{e^{x}}{e^{x}+${k}}`, str: `e^x/(e^x+${k})` }), F = summand(fr(m), { tex: `\\ln(e^{x}+${k})`, str: `ln(e^x+${k})` });
      return term({ ftex: f.tex, fstr: f.str, Fstr: F.str, Ftex: F.tex, hint: HINT_LN, erk: `$(e^{x}+${k})'=e^{x}$: Der Zähler ist die Ableitung des Nenners. Der Nenner ist immer positiv, Betragsstriche sind nicht nötig.` });
    } },
    { id: 'exponentialregel', erzeuge() {
      if (rnd.zufall() < 0.75) { const n = rnd.pick([2, 3, 4]), s = rnd.pick([1, -1]), m = rnd.pick([n, 2 * n, 3 * n, 1, 2]) * rnd.pick([1, 1, -1]), ex = s < 0 ? `-x^{${n}}` : `x^{${n}}`, exs = s < 0 ? `-x^${n}` : `x^${n}`, c = summand(fr(m), mono(n - 1)), F = summand(fr(m, s * n), { tex: `e^{${ex}}`, str: `e^(${exs})` });
        return term({ ftex: `${c.tex}\\,e^{${ex}}`, fstr: `${c.str}*e^(${exs})`, Fstr: F.str, Ftex: F.tex, hint: HINT_EXP, erk: `Der Exponent $u=${ex}$ hat die Ableitung $u'=${s < 0 ? '-' : ''}${abl(n)}$. Der Faktor vor $e^{u}$ ist ${Math.abs(m) === n ? 'bis auf das Vorzeichen' : 'ein Vielfaches davon'}, daher $F(x)=${F.tex}$.` }); }
      const m = rnd.pick([1, 2, 3]), sinus = rnd.zufall() < 0.5, f = summand(fr(m), { tex: sinus ? '\\cos x\\cdot e^{\\sin x}' : '\\sin x\\cdot e^{\\cos x}', str: sinus ? 'cos(x)*e^(sin(x))' : 'sin(x)*e^(cos(x))' }), F = summand(fr(sinus ? m : -m), { tex: sinus ? 'e^{\\sin x}' : 'e^{\\cos x}', str: sinus ? 'e^(sin(x))' : 'e^(cos(x))' });
      return term({ ftex: f.tex, fstr: f.str, Fstr: F.str, Ftex: F.tex, hint: HINT_EXP, erk: sinus ? '$(\\sin x)\'=\\cos x$: Der Faktor vor $e^{u}$ ist die Ableitung des Exponenten.' : '$(\\cos x)\'=-\\sin x$: Der Faktor vor $e^{u}$ ist die Ableitung des Exponenten bis auf das Vorzeichen.' });
    } },
    // ---------- bestimmte Integrale (Zahlen) ----------
    { id: 'bestimmt_polynom', erzeuge() {
      const pot = rnd.mische([0, 1, 2, 3]).slice(0, rnd.pick([2, 3])).sort((a, b) => b - a), koef = pot.map(n => fr((n + 1) * rnd.pick([1, 2]) * rnd.pick([-1, 1]) / (rnd.zufall() < 0.3 ? 2 : 1) * (rnd.zufall() < 0.3 ? 1 : 1))); if (pot[0] < 1) return null;
      const p = rnd.int(-2, 1), q = p + rnd.int(1, 3), Fk = pot.map((n, i) => fMul(koef[i], fr(1, n + 1))), at = x => Fk.reduce((s, c, i) => fAdd(s, fMul(c, fr(x ** (pot[i] + 1)))), fr(0)), w = fAdd(at(q), fMul(at(p), fr(-1))), v = fVal(w);
      if (Math.abs(v) > 120 || w[1] > 6) return null; const f = summe(pot.map((n, i) => summand(koef[i], mono(n)))), F = summe(pot.map((n, i) => summand(Fk[i], mono(n + 1)))), ganz = w[1] === 1;
      return { typ: 'zahl', frage: `Berechne $${intTex(p, q, `(${f.tex})`)}$.`, richtig: rund(v, 5), toleranz: ganz ? 0.001 : 0.005, ...(ganz ? {} : { exakt: true, loesungTeX: `${bruchTex(w)}\\approx${tx(rund(v, 2))}` }),
        hinweis: 'Bilde eine Stammfunktion $F$ und berechne $F(b)-F(a)$.', erklaerung: `$F(x)=${F.tex}$, also $F(${q})-F(${p})=${bruchTex(at(q))}-(${bruchTex(at(p))})=${bruchTex(w)}$.`,
        diagnosen: bereinige(rund(v, 5), ganz ? 0.001 : 0.005, [{ wert: -v, text: 'Obere Grenze minus untere Grenze: $F(b)-F(a)$, nicht umgekehrt.' }, { wert: rund(fVal(at(q)), 5), text: 'Du hast nur $F$ an der oberen Grenze berechnet. Es gilt $F(b)-F(a)$.' }]), modell: { f: f.str, von: p, bis: q } };
    } },
    { id: 'bestimmt_verkettung', erzeuge() {
      if (rnd.zufall() < 0.5) { const a = rnd.pick([1, 2, 3, -1, -2]), b = rnd.pick([-2, -1, 0, 1, 2]), n = rnd.pick([2, 3, 4]), p = rnd.int(-1, 1), q = p + rnd.int(1, 2), u = lin(a, b), W = x => fr((a * x + b) ** (n + 1), a * (n + 1)), w = fAdd(W(q), fMul(W(p), fr(-1))), v = fVal(w);
        if (Math.abs(v) > 150 || w[1] > 12 || (a === 1 && b === 0)) return null; const ganz = w[1] === 1;
        return { typ: 'zahl', frage: `Berechne $${intTex(p, q, `(${u.tex})^{${n}}`)}$.`, richtig: rund(v, 5), toleranz: ganz ? 0.001 : 0.005, ...(ganz ? {} : { exakt: true, loesungTeX: `${bruchTex(w)}\\approx${tx(rund(v, 2))}` }), hinweis: HINT_LIN,
          erklaerung: `$F(x)=\\frac{(${u.tex})^{${n + 1}}}{${a * (n + 1)}}$, also $F(${q})-F(${p})=${bruchTex(W(q))}-(${bruchTex(W(p))})=${bruchTex(w)}$.`,
          diagnosen: bereinige(rund(v, 5), ganz ? 0.001 : 0.005, [{ wert: -v, text: 'Obere Grenze minus untere Grenze: $F(b)-F(a)$.' }, { wert: rund(v * a, 5), text: `Der Faktor $\\frac1a$ mit $a=${a}$ der linearen Verkettung wurde vergessen.` }]), modell: { f: `(${u.str})^${n}`, von: p, bis: q } }; }
      const a = rnd.pick([2, 3, 4]), sin = rnd.zufall() < 0.5, halb = sin ? rnd.zufall() < 0.5 : true, c = rnd.pick([1, a, 1]), obere = halb ? Math.PI / (2 * a) : Math.PI / a, v = (halb ? 1 : 2) * c / a;
      return { typ: 'zahl', frage: `Berechne $${intTex(0, `\\frac{\\pi}{${halb ? 2 * a : a}}`, `${c === 1 ? '' : c}\\${sin ? 'sin' : 'cos'}(${a}x)`)}$.`, richtig: rund(v, 5), toleranz: 0.005, exakt: true, loesungTeX: `${bruchTex(fr(halb ? c : 2 * c, a))}${sauber(v, 0) ? '' : `\\approx${tx(rund(v, 2))}`}`, hinweis: HINT_LIN,
        erklaerung: sin ? `$F(x)=-\\frac{${c}}{${a}}\\cos(${a}x)$, also $F(b)-F(0)=-\\frac{${c}}{${a}}(${halb ? '0' : '-1'}-1)=${bruchTex(fr(halb ? c : 2 * c, a))}$.` : `$F(x)=\\frac{${c}}{${a}}\\sin(${a}x)$, also $F(b)-F(0)=\\frac{${c}}{${a}}\\cdot 1=${bruchTex(fr(c, a))}$.`,
        diagnosen: bereinige(rund(v, 5), 0.005, [{ wert: rund(v * a, 5), text: `Der Faktor $\\frac1a$ mit $a=${a}$ der linearen Verkettung wurde vergessen.` }]), modell: { f: `${c}*${sin ? 'sin' : 'cos'}(${a}x)`, von: 0, bis: obere } };
    } },
    { id: 'bestimmt_ln_exp', erzeuge() {
      const art = rnd.pick(['ln', 'expln', 'xex', 'bruch']);
      if (art === 'ln') { const c = rnd.int(2, 5);
        return { typ: 'zahl', frage: `Berechne $${intTex(1, 'e', `\\frac{${c}}{x}`)}$.`, richtig: c, toleranz: 0.005, hinweis: 'Stammfunktion von $\\frac1x$ ist $\\ln|x|$. Beachte $\\ln e=1$ und $\\ln 1=0$.', erklaerung: `$F(x)=${c}\\ln|x|$, also $F(e)-F(1)=${c}\\cdot1-${c}\\cdot0=${c}$.`, diagnosen: [], modell: { f: `${c}/x`, von: 1, bis: Math.E } }; }
      if (art === 'expln') { const k = rnd.int(3, 9);
        return { typ: 'zahl', frage: `Berechne $${intTex(0, `\\ln ${k}`, 'e^{x}')}$.`, richtig: k - 1, toleranz: 0.005, hinweis: 'Stammfunktion von $e^x$ ist $e^x$. Beachte $e^{\\ln k}=k$.', erklaerung: `$F(x)=e^{x}$, also $F(\\ln ${k})-F(0)=${k}-1=${k - 1}$.`, diagnosen: [{ wert: k, text: 'Du hast die untere Grenze vergessen: $F(0)=e^0=1$ wird abgezogen.' }], modell: { f: 'e^x', von: 0, bis: Math.log(k) } }; }
      if (art === 'xex') { const c = rnd.pick([1, 2, 3]), m = 2 * c, v = c * (Math.E - 1);
        return { typ: 'zahl', frage: `Berechne $${intTex(0, 1, `${m}x\\,e^{x^{2}}`)}$.`, richtig: rund(v, 5), toleranz: 0.005, exakt: true, loesungTeX: `${c === 1 ? '' : c}(e-1)\\approx${tx(rund(v, 2))}`, hinweis: HINT_EXP, erklaerung: `$F(x)=${c === 1 ? '' : c}e^{x^{2}}$, also $F(1)-F(0)=${c === 1 ? '' : c}(e-1)\\approx${tx(rund(v, 2))}$.`, diagnosen: [{ wert: rund(c * Math.E, 5), text: 'Du hast die untere Grenze vergessen: $F(0)$ wird abgezogen.' }], modell: { f: `${m}*x*e^(x^2)`, von: 0, bis: 1 } }; }
      const k = rnd.int(1, 3), q = rnd.int(1, 3), v = Math.log((q * q + k) / k);
      return { typ: 'zahl', frage: `Berechne $${intTex(0, q, `\\frac{2x}{x^{2}+${k}}`)}$.`, richtig: rund(v, 5), toleranz: 0.005, exakt: true, loesungTeX: `\\ln\\frac{${q * q + k}}{${k}}\\approx${tx(rund(v, 2))}`, hinweis: HINT_LN, erklaerung: `$F(x)=\\ln(x^{2}+${k})$, also $F(${q})-F(0)=\\ln ${q * q + k}-\\ln ${k}=\\ln\\frac{${q * q + k}}{${k}}\\approx${tx(rund(v, 2))}$.`, diagnosen: [{ wert: rund(Math.log(q * q + k), 5), text: 'Du hast die untere Grenze vergessen: $F(0)=\\ln k$ wird abgezogen.' }], modell: { f: `2x/(x^2+${k})`, von: 0, bis: q } };
    } },
    { id: 'flaeche', erzeuge() {
      if (rnd.zufall() < 0.4) {   // Parabel durch den Ursprung: f(x) = a(cx - x²), Fläche zwischen 0 und c
        const a = rnd.pick([1, 2, 3, 4, 6]), c = rnd.pick([2, 3, 4, 5, 6]), A = a * c ** 3 / 6; if (!sauber(A, 2)) return null; const f = `${a === 1 ? '' : a}(${c}x-x^{2})`;
        return { typ: 'zahl', frage: `Berechne den Inhalt der Fläche, die der Graph von $f(x)=${f}$ mit der $x$-Achse einschließt.`, richtig: rund(A, 5), toleranz: 0.01, einheit: 'FE', hinweis: `Bestimme die Nullstellen $0$ und $${c}$ als Grenzen.`,
          erklaerung: `Nullstellen: $x=0$ und $x=${c}$. $\\int_{0}^{${c}} ${f}\\,dx=${a === 1 ? '' : a}\\left[\\frac{${c}}{2}x^{2}-\\frac{x^{3}}{3}\\right]_0^{${c}}=${tx(A)}$, also $${tx(A)}$ FE.`, diagnosen: [], modell: { f: `abs(${a}*(${c}*x-x^2))`, von: 0, bis: c } }; }
      const a = rnd.pick([1, 2, 3, 4, 6]), c = rnd.pick([1, 2, 3, 4]), nach = rnd.zufall() < 0.5, A = a * 4 * c ** 3 / 3; if (!sauber(A, 2)) return null;
      const f = nach ? `${a === 1 ? '' : a}(x^{2}-${c * c})` : `${a === 1 ? '' : a}(${c * c}-x^{2})`, fs = nach ? `${a}*(x^2-${c * c})` : `${a}*(${c * c}-x^2)`, I = nach ? -A : A;
      return { typ: 'zahl', frage: `Berechne den Inhalt der Fläche, die der Graph von $f(x)=${f}$ mit der $x$-Achse einschließt.`, richtig: rund(A, 5), toleranz: 0.01, einheit: 'FE', hinweis: `Bestimme die Nullstellen $\\pm${c}$ als Grenzen. Ein Flächeninhalt ist nie negativ.`,
        erklaerung: `Nullstellen: $x=\\pm${c}$. $\\int_{-${c}}^{${c}} ${f}\\,dx=${tx(I)}$, der Flächeninhalt ist der Betrag: $${tx(A)}$ FE.`, diagnosen: bereinige(rund(A, 5), 0.01, [{ wert: -A, text: 'Ein Flächeninhalt ist nie negativ. Bei einem Integral unterhalb der $x$-Achse nimmt man den Betrag.' }, { wert: rund(A / 2, 5), text: `Die Fläche reicht von $-${c}$ bis $${c}$. Du hast wohl nur von $0$ bis $${c}$ gerechnet.` }]), modell: { f: `abs(${fs})`, von: -c, bis: c } };
    } },
    { id: 'anfangswert', erzeuge() {
      const pot = rnd.pick([[1, 0], [2, 1], [2, 1, 0], [2, 0]]), koef = pot.map(n => (n + 1) * rnd.pick([1, 2, 3]) * rnd.pick([-1, 1])), p = rnd.int(0, 2), r = p + rnd.int(1, 2), q = rnd.int(-3, 6);
      const F0 = x => pot.reduce((s, n, i) => s + koef[i] / (n + 1) * x ** (n + 1), 0), v = q + F0(r) - F0(p), f = summe(pot.map((n, i) => summand(fr(koef[i]), mono(n)))), F = summe(pot.map((n, i) => summand(fr(koef[i], n + 1), mono(n + 1))));
      return { typ: 'zahl', frage: `$F$ ist eine Stammfunktion von $f(x)=${f.tex}$ mit $F(${p})=${q}$. Berechne $F(${r})$.`, richtig: v, toleranz: 0.001, hinweis: 'Bilde die Stammfunktion mit $+C$ und bestimme $C$ aus der Bedingung.',
        erklaerung: `$F(x)=${F.tex}+C$. Aus $F(${p})=${F0(p)}+C=${q}$ folgt $C=${q - F0(p)}$. Also $F(${r})=${F0(r)}+${q - F0(p)}=${v}$.`, diagnosen: bereinige(v, 0.001, [{ wert: F0(r), text: 'Die Konstante $C$ wurde vergessen. Bestimme sie aus der Bedingung.' }]), modell: { f: f.str, von: p, bis: r, plus: q } };
    } },
    // ---------- Regelfragen ----------
    { id: 'regel_erkennen', erzeuge() {
      const art = rnd.pick(['pot', 'lin', 'ln', 'exp']), falsch = Object.keys(REGEL).filter(k => k !== art), fa = `f(x)=${beispiel[art]()}`;
      return { typ: 'auswahl', frage: `Welche Regel passt am besten zu $\\int ${fa.slice(5)}\\,dx$?`, optionen: [art, ...falsch].map(k => REGEL[k]), optionHinweise: ['', ...falsch.map(k => NICHT[art][k])], richtig: 0, erklaerung: WARUM[art] };
    } },
    { id: 'stammfunktion_waehlen', erzeuge() {
      const art = rnd.pick(['exp', 'sin', 'cos', 'pot']), a = rnd.pick([2, 3, 4, 5, -2, -3]), b = rnd.pick([0, 0, 1, -1, 2]), u = lin(a, b), n = rnd.pick([2, 3]), O = (c, tex) => summand(c, { tex }).tex;
      const T = {
        exp: { f: `e^{${u.tex}}`, o: [O(fr(1, a), `e^{${u.tex}}`), `e^{${u.tex}}`, O(fr(a), `e^{${u.tex}}`), `\\frac{e^{${u.tex}}}{${u.tex}}`], h: ['', 'Beim Ableiten von $e^{ax+b}$ entsteht der Faktor $a$ (Kettenregel). Deshalb muss man bei der Stammfunktion durch $a$ teilen.', 'Das ist keine Stammfunktion: Ableiten ergibt einen zusätzlichen Faktor $a$. Man muss durch $a$ teilen, nicht mit $a$ multiplizieren.', 'Man teilt nur durch die Zahl $a$ vor dem $x$, nicht durch den ganzen Ausdruck $ax+b$.'], e: `Stammfunktion von $e^{u}$ ist $e^{u}$, geteilt durch $a=${a}$ wegen der linearen Verkettung. Probe: Ableiten ergibt $e^{${u.tex}}$.` },
        sin: { f: `\\sin(${u.tex})`, o: [O(fr(-1, a), `\\cos(${u.tex})`), O(fr(1, a), `\\cos(${u.tex})`), O(fr(-a), `\\cos(${u.tex})`), `-\\cos(${u.tex})`], h: ['', 'Vorzeichen: Die Ableitung von $\\cos$ ist $-\\sin$. Die Stammfunktion von $\\sin$ ist $-\\cos$.', 'Man muss durch $a$ teilen, nicht mit $a$ multiplizieren.', 'Der Faktor $\\frac1a$ der linearen Verkettung fehlt: Ableiten von $-\\cos(ax+b)$ ergibt $a\\sin(ax+b)$.'], e: `Stammfunktion von $\\sin u$ ist $-\\cos u$, geteilt durch $a=${a}$. Probe: Ableiten ergibt $\\sin(${u.tex})$.` },
        cos: { f: `\\cos(${u.tex})`, o: [O(fr(1, a), `\\sin(${u.tex})`), O(fr(-1, a), `\\sin(${u.tex})`), O(fr(a), `\\sin(${u.tex})`), `\\sin(${u.tex})`], h: ['', 'Vorzeichen: Die Ableitung von $\\sin$ ist $+\\cos$. Die Stammfunktion von $\\cos$ ist $+\\sin$.', 'Man muss durch $a$ teilen, nicht mit $a$ multiplizieren.', 'Der Faktor $\\frac1a$ der linearen Verkettung fehlt: Ableiten von $\\sin(ax+b)$ ergibt $a\\cos(ax+b)$.'], e: `Stammfunktion von $\\cos u$ ist $\\sin u$, geteilt durch $a=${a}$. Probe: Ableiten ergibt $\\cos(${u.tex})$.` },
        pot: { f: `(${u.tex})^{${n}}`, o: [`\\frac{(${u.tex})^{${n + 1}}}{${a * (n + 1)}}`, `\\frac{(${u.tex})^{${n + 1}}}{${n + 1}}`, `\\frac{(${u.tex})^{${n + 1}}}{${a}}`, summand(fr(a * n), { tex: `(${u.tex})^{${n - 1}}` }).tex], h: ['', `Der Faktor $\\frac1a$ mit $a=${a}$ der linearen Verkettung fehlt.`, `Es fehlt das Teilen durch den neuen Exponenten $${n + 1}$ (Potenzregel).`, 'Das ist die Ableitung, nicht die Stammfunktion.'], e: `Potenzregel $\\frac{u^{${n + 1}}}{${n + 1}}$ und zusätzlich durch $a=${a}$ teilen: $\\frac{(${u.tex})^{${n + 1}}}{${a * (n + 1)}}$.` }
      }[art];
      if (new Set(T.o).size !== 4) return null;
      return { typ: 'auswahl', frage: `Welche Stammfunktion hat $f(x)=${T.f}$?`, optionen: T.o.map(o => `$${o}$`), optionHinweise: T.h, richtig: 0, erklaerung: T.e };
    } }
  ];
  G.forEach(g => { const e = g.erzeuge; g.erzeuge = () => { const t = e(); if (t && t.typ === 'zahl' && t.diagnosen) t.diagnosen = bereinige(t.richtig, t.toleranz, t.diagnosen); return t; }; });   // Diagnosen nie bei der richtigen Lösung
  LernLab.generatoren = G;
})();
