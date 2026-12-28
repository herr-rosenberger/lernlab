// Sicherer Formelparser (ohne eval) für Lern-Apps. Liest Eingaben wie "1/2*e^(2x+1)", "ln|x|", "-x^2/2 + C".
// Funktionen: sin cos tan exp ln sqrt abs arctan · Konstanten: e pi · Variable: x · "C" zählt als 0.
// Parameter: parse("a*x^2+k", ['a', 'k']) liefert eine Funktion g(x, {a: 2, k: -1}); g.parameter nennt die Namen. Ein Parameter c ersetzt die Konstante C.
// gleich(a, b, {punkte, parameter}) prüft, ob zwei Terme denselben Wert haben (an vielen Stellen verglichen).
// ln ist streng: ln(y) gilt nur für y>0. Für negative Werte braucht man Betragsstriche, also ln|y|.
(() => {
  const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, ln: v => v > 0 ? Math.log(v) : NaN, sqrt: Math.sqrt, abs: Math.abs, arctan: Math.atan };
  const KONST = { e: Math.E, pi: Math.PI, c: 0 };
  const NAMEN = ['arctan', 'sqrt', 'sin', 'cos', 'tan', 'exp', 'abs', 'ln', 'pi', 'x', 'e', 'c'];
  const STANDARD = [-3.2, -1.7, -0.6, 0.5, 1.4, 2.6];

  function tokens(s, namen = NAMEN) {
    s = s.replace(/−/g, '-').replace(/[·×]/g, '*').replace(/²/g, '^2').replace(/³/g, '^3').replace(/π/g, 'pi').replace(/\s+/g, '');
    const re = /(\d+(?:[.,]\d+)?)|([A-Za-z]+)|([-+*\/^()|])/y, t = [];
    for (let i = 0; i < s.length;) {
      re.lastIndex = i; const m = re.exec(s);
      if (!m) throw new Error(`Zeichen „${s[i]}“ verstehe ich nicht`);
      i = re.lastIndex;
      if (m[1] !== undefined) t.push({ n: parseFloat(m[1].replace(',', '.')) });
      else if (m[2]) { // "xe" oder "2xsin" in bekannte Namen zerlegen
        let rest = m[2].toLowerCase();
        while (rest) { const n = namen.find(k => rest.startsWith(k)); if (!n) throw new Error(`„${rest}“ verstehe ich nicht`); t.push({ id: n }); rest = rest.slice(n.length); }
      } else t.push({ op: m[3] });
    }
    return t;
  }

  function parse(src, parameter = []) {
    if (parameter.some(p => !/^[a-z]$/.test(p) || p === 'x' || p === 'e')) throw new Error('Parameter müssen einzelne Kleinbuchstaben außer x und e sein');
    const werte = {}, istP = n => parameter.includes(n);
    const t = tokens(String(src).replace(/^\s*[A-Za-z]\s*\(\s*x\s*\)\s*=/, ''), parameter.length ? [...NAMEN.filter(n => !istP(n)), ...parameter] : NAMEN); let i = 0;
    const op = o => t[i] && t[i].op === o;
    const expr = () => { let f = term(); while (op('+') || op('-')) { const m = t[i++].op, g = term(), h = f; f = m === '+' ? x => h(x) + g(x) : x => h(x) - g(x); } return f; };
    const term = () => {
      let f = unary();
      for (;;) {
        if (op('*') || op('/')) { const m = t[i++].op, g = unary(), h = f; f = m === '*' ? x => h(x) * g(x) : x => h(x) / g(x); }
        else if (t[i] && (t[i].id || op('('))) { const g = unary(), h = f; f = x => h(x) * g(x); } // 2x, 3(x+1)
        else return f;
      }
    };
    const unary = () => { if (op('-')) { i++; const f = unary(); return x => -f(x); } if (op('+')) { i++; return unary(); } return power(); };
    const power = () => { const b = primary(); if (op('^')) { i++; const e = unary(); return x => Math.pow(b(x), e(x)); } return b; };
    const primary = () => {
      const k = t[i++]; if (!k) throw new Error('Der Ausdruck ist unvollständig');
      if (k.n !== undefined) return () => k.n;
      if (k.id) { if (istP(k.id)) return () => werte[k.id]; if (FN[k.id]) { const a = primary(), fn = FN[k.id]; return x => fn(a(x)); } return k.id === 'x' ? x => x : () => KONST[k.id]; }
      if (k.op === '(') { const f = expr(); if (!op(')')) throw new Error('Eine Klammer fehlt'); i++; return f; }
      if (k.op === '|') { const f = expr(); if (!op('|')) throw new Error('Ein Betragsstrich fehlt'); i++; return x => Math.abs(f(x)); }
      throw new Error(`Hier steht „${k.op}“ an falscher Stelle`);
    };
    const f = expr(); if (i < t.length) throw new Error('Der Ausdruck ist unvollständig oder hat ein Zeichen zu viel');
    if (!parameter.length) return f;
    const g = (x, p) => { if (p) Object.assign(werte, p); return f(x); }; g.parameter = [...parameter]; return g;
  }

  // Zahl oder konstanter Term (z. B. "0,5", "ln(2)", "e-1"); sonst NaN
  const zahl = s => {
    s = String(s).replace(/\s/g, '');
    if (/^[+-]?\d+([.,]\d+)?$/.test(s)) return parseFloat(s.replace(',', '.'));
    try { const f = parse(s), a = f(0); return a === f(1) && Number.isFinite(a) ? a : NaN; } catch (e) { return NaN; }
  };

  // Ist "eingabe" eine Stammfunktion zu "referenz"? Beide dürfen sich nur um eine Konstante unterscheiden.
  const istStammfunktion = (eingabe, referenz, punkte = STANDARD) => {
    const g = parse(eingabe), r = parse(referenz); let d0 = null;
    for (const x of punkte) {
      const a = g(x), b = r(x); if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
      const d = a - b; if (d0 === null) d0 = d; else if (Math.abs(d - d0) > 1e-6 * (1 + Math.abs(d0) + Math.abs(b))) return false;
    }
    return true;
  };

  // Gleicher Term? Verglichen wird an vielen Stellen; mindestens vier müssen bei beiden definiert sein, der Definitionsbereich muss übereinstimmen.
  const RASTER = [-4.3, -3.2, -2.1, -1.7, -0.6, 0.3, 0.5, 1.4, 2.6, 3.7, 5.2], PWERTE = [-2.3, -0.7, 0.6, 1.9, 3.1];
  const gleich = (a, b, { punkte = RASTER, parameter = [] } = {}) => {
    const g = parse(a, parameter), r = parse(b, parameter); let n = 0;
    for (let k = 0; k < (parameter.length ? PWERTE.length : 1); k++) {
      const p = Object.fromEntries(parameter.map((q, i) => [q, PWERTE[(k + 2 * i) % PWERTE.length]]));
      for (const x of punkte) { const u = g(x, p), v = r(x, p), fu = Number.isFinite(u), fv = Number.isFinite(v); if (fu !== fv) return false; if (!fu) continue; n++; if (Math.abs(u - v) > 1e-7 * (1 + Math.abs(v))) return false; }
    }
    return n >= Math.min(4, punkte.length);
  };

  const api = { parse, zahl, istStammfunktion, gleich, STANDARD };
  if (typeof module !== 'undefined') module.exports = api;
  const W = typeof window !== 'undefined' ? window : globalThis; (W.LernLab = W.LernLab || {}).term = api;   // globalThis: für Generatoren in Node (scripts/check.mjs)
})();
