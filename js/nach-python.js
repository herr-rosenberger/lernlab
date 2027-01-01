// Überträgt Quelltext aus der vereinfachten Java-Fassung (js/java.js) nach Python (js/python.js). Damit gibt es alle Beispiele und Aufgaben in beiden Sprachen.
// LernLab.nachPython(quelle, {umfeld: Java-Quelltext mit weiteren Klassen, in: Klasse, zu der einzelne Methoden oder Anweisungen gehören}) → Python-Quelltext. Wirft JavaFehler, wenn die Quelle nicht lesbar ist.
// .stueck(rahmen, teil): teil steht im Rahmen an der Stelle //ANTWORT → Python-Fassung dieses Teils ohne äußere Einrückung   ·   .rahmen(rahmen, teil) → Rahmen mit der Marke #ANTWORT   ·   .html(text, opt): überträgt jedes <code>…</code>
// Regeln: private → __name, protected → _name, Attribute ohne Startwert bekommen ihn in __init__, int / int → //, Text + Zahl → str(…), Zählschleifen → range, (int) (Math.random() * n) → random.randrange(n).
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, JV = (G.LernLab && G.LernLab.java) || require('./java.js'), { JavaFehler } = JV, PRIM = JV.PRIM;
  const stopp = (t, z) => { throw new JavaFehler(t, z); }, VOR = { private: '__', protected: '_', '': '', public: '' }, START = { int: '0', double: '0.0', boolean: 'False', char: '""' };

  function kommentare(q) { const l = []; let i = 0, z = 1, voll = false; while (i < q.length) { const c = q[i]; if (c === '\n') { z++; voll = false; i++; continue; } if (c === '"' || c === "'") { let j = i + 1; while (j < q.length && q[j] !== c && q[j] !== '\n') j += q[j] === '\\' ? 2 : 1; i = j + 1; voll = true; continue; } if (q.startsWith('//', i)) { let j = q.indexOf('\n', i); if (j < 0) j = q.length; l.push({ z, t: q.slice(i + 2, j).trimEnd(), eigen: !voll }); i = j; continue; } if (q.startsWith('/*', i)) { let j = q.indexOf('*/', i); if (j < 0) j = q.length; q.slice(i + 2, j).split('\n').forEach((t, k) => { l.push({ z: z + k, t: ' ' + t.replace(/^\s*\*?\s?/, '').trimEnd(), eigen: !voll }); }); z += q.slice(i, j).split('\n').length - 1; i = j + 2; continue; } if (!/\s/.test(c)) voll = true; i++; } return l; }

  function nachPython(q, o = {}) {
    let R; q = q.replace(/\t/g, '  '); const KL = {}; if (o.umfeld) for (const k of JV.lies(o.umfeld).klassen) KL[k.n] = k;
    // Einzelne Methoden oder Attribute ohne Klasse drumherum
    let glied = false; try { R = JV.lies(q); } catch (e) { if (!(e instanceof JavaFehler)) throw e; const n = o.in || 'Klasse_'; try { R = JV.lies(`class ${n} {\n${q}\n}`); } catch (f) { try { const k = /\b(\w+)\s*\(/.exec(q.replace(/\b(public|private|protected)\b/g, '')); if (!k) throw f; R = JV.lies(`class ${k[1]} {\n${q}\n}`); } catch (g) { throw e; } } glied = true; q = '\n' + q + '\n'; }
    const zq = q.split('\n'), K0 = kommentare(q), aus = [], bibl = new Set(); let ki = 0, letzte = 0, frisch = true;
    if (glied && KL[R.klassen[0].n]) { const a = KL[R.klassen[0].n]; R.klassen[0].ober = a.ober; R.klassen[0].mehr = a; } R.klassen.forEach(k => { if (!glied || !KL[k.n]) KL[k.n] = k; });
    const kette = k => { const l = []; for (; k && KL[k] && !l.includes(k); k = KL[k].ober) l.push(k); return l; };
    const attr = (k, n) => { for (const c of kette(k)) { const a = KL[c].attr.find(x => x.n === n) || (glied && c === R.klassen[0].n && R.klassen[0].attr.find(x => x.n === n)); if (a) return a; } return null; }, meth = (k, n) => { for (const c of kette(k)) { const m = KL[c].meth.find(x => x.n === n) || (glied && c === R.klassen[0].n && R.klassen[0].meth.find(x => x.n === n)); if (m) return m; } return null; };
    const mname = (k, n) => { const m = k ? meth(k, n) : Object.keys(KL).map(x => meth(x, n)).find(Boolean); return n === 'toString' ? '__str__' : m && m.s === 'private' ? '__' + n : n; };
    const aname = (k, n) => { const a = (k && attr(k, n)) || (!k && Object.keys(KL).map(x => attr(x, n)).find(Boolean)); return (a ? VOR[a.s] : '') + n; };

    // ---------- Datentypen, soweit sie für die Übertragung nötig sind ----------
    const lok = (C, n) => { for (let i = C.v.length - 1; i >= 0; i--) if (Object.hasOwn(C.v[i], n)) return C.v[i][n]; return null; };
    function typ(e, C) {
      switch (e.k) {
        case 'lit': return e.typ; case 'kl': return typ(e.a, C); case 'this': return C.k; case 'cast': return e.typ; case 'neu': return e.n; case 'neuf': case 'feldw': return e.et + '[]';
        case 'var': { const t = lok(C, e.n); if (t) return t; const a = C.k && attr(C.k, e.n); return a ? a.typ : null; } case 'idx': { const t = typ(e.o, C); return t && t.endsWith('[]') ? t.slice(0, -2) : null; }
        case 'feld': { const t = typ(e.o, C); if (t && t.endsWith('[]')) return 'int'; const a = t && attr(t, e.n); return a ? a.typ : null; }
        case 'ruf': { if (e.o && e.o.k === 'var' && e.o.n === 'Math') { const t = e.args.map(a => typ(a, C)); return ['sqrt', 'pow', 'random'].includes(e.n) || t.includes('double') ? 'double' : 'int'; } const t = e.sup ? KL[C.k] && KL[C.k].ober : e.o ? typ(e.o, C) : C.k; if (e.o && ['equals', 'length', 'charAt'].includes(e.n) && (!t || t === 'String')) return { equals: 'boolean', length: 'int', charAt: 'char' }[e.n]; const m = t ? meth(t, e.n) : Object.keys(KL).map(x => meth(x, e.n)).find(Boolean); return m ? m.typ : null; }
        case 'un': return e.op === '!' ? 'boolean' : typ(e.a, C);
        case 'bin': { if (!['+', '-', '*', '/', '%'].includes(e.op)) return 'boolean'; const a = typ(e.a, C), b = typ(e.b, C); if (e.op === '+' && (a === 'String' || b === 'String')) return 'String'; return a === 'double' || b === 'double' ? 'double' : a === 'int' && b === 'int' ? 'int' : a && b ? 'int' : null; }
      } return null;
    }

    // ---------- Ausdrücke: liefert [Text, Rang]; Rang 1 or … 9 einzelner Wert ----------
    const RANG = { '||': 1, '&&': 2, '==': 4, '!=': 4, '<': 4, '>': 4, '<=': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6 }, ZEI = { '||': 'or', '&&': 'and' };
    const kl = ([t, r], min) => r < min ? `(${t})` : t, ohneKl = e => e.k === 'kl' ? ohneKl(e.a) : e, x = (e, C) => aus1(ohneKl(e), C)[0];
    const zahlw = (e, C) => typ(e, C) === 'char' ? { k: 'cast', typ: 'int', a: e, z: e.z } : e;   // Mit Zeichen rechnen heißt in Python ord(…)
    const komma = (e, z, C) => { const u = ohneKl(e); if (z === 'double' && (u.k === 'lit' && u.typ === 'int' || u.k === 'un' && u.a.k === 'lit' && u.a.typ === 'int')) return x(e, C) + '.0'; return x(e, C); };
    const zufall = (e, C) => { const u = ohneKl(e); if (u.k !== 'bin' || u.op !== '*') return null; const ist = y => { const w = ohneKl(y); return w.k === 'ruf' && w.o && w.o.k === 'var' && w.o.n === 'Math' && w.n === 'random'; }; return ist(u.a) ? u.b : ist(u.b) ? u.a : null; }, wuerfel = (e, C) => { const u = ohneKl(e); return u.k === 'cast' && u.typ === 'int' ? zufall(u.a, C) : null; };
    const args = (l, ps, C) => l.map((a, i) => komma(a, ps && ps[i] && ps[i].typ, C)).join(', ');
    const text = (e, C) => { const u = ohneKl(e), t = typ(u, C); if (t === 'String' || t === 'char') return aus1(e, C); if (u.k === 'lit') return [JSON.stringify(x(u, C)), 9]; return [`str(${x(e, C)})`, 9]; };
    function aus1(e, C) {
      switch (e.k) {
        case 'lit': return [e.typ === 'String' || e.typ === 'char' ? JSON.stringify(e.v) : e.typ === 'null' ? 'None' : e.typ === 'boolean' ? (e.v ? 'True' : 'False') : e.typ === 'double' ? (Number.isInteger(e.v) ? e.v + '.0' : String(e.v)) : String(e.v), 9];
        case 'kl': { const u = aus1(e.a, C); return u[1] === 9 ? u : [`(${u[0]})`, 9]; } case 'this': return ['self', 9];
        case 'var': if (e.n === 'PUNKTE_') return ['…', 9]; if (!lok(C, e.n) && C.k && attr(C.k, e.n)) return ['self.' + aname(C.k, e.n), 9]; return [e.n, 9];
        case 'feld': { const t = typ(e.o, C); if (t && t.endsWith('[]') || !t && e.n === 'length') return [`len(${x(e.o, C)})`, 9]; return [`${kl(aus1(e.o, C), 9)}.${aname(t, e.n)}`, 9]; } case 'idx': return [`${kl(aus1(e.o, C), 9)}[${x(e.i, C)}]`, 9];
        case 'neuf': if (e.n2) stopp('Ein neues Feld mit zwei Indizes lässt sich nur übertragen, wenn es direkt einer Variablen oder einem Attribut zugewiesen wird.', e.z); return [`[${START[e.et] || 'None'}] * ${kl(aus1(ohneKl(e.n), C), 7)}`, 6]; case 'feldw': return [`[${e.l.map(a => komma(a, e.et, C)).join(', ')}]`, 9];
        case 'neu': { const k = kette(e.n).map(n => KL[n]).find(k => k.kon.length); return [`${e.n}(${args(e.args, k && k.kon[0].ps, C)})`, 9]; }
        case 'cast': { const zt = typ(e.a, C) === 'char'; if (e.typ === 'char') return zt ? aus1(e.a, C) : [`chr(${x(e.a, C)})`, 9]; if (zt) return [e.typ === 'int' ? `ord(${x(e.a, C)})` : `float(ord(${x(e.a, C)}))`, 9]; if (e.typ === 'int') { const n = zufall(e.a, C); if (n) { bibl.add('random'); return [`random.randrange(${x(n, C)})`, 9]; } return [`int(${x(e.a, C)})`, 9]; } return [`float(${x(e.a, C)})`, 9]; }
        case 'un': { if (e.op !== '!') return [e.op + kl(aus1(e.a, C), 7), 7]; const u = ohneKl(e.a); if (u.k === 'ruf' && u.n === 'equals') return [`${kl(aus1(u.o, C), 5)} != ${kl(aus1(u.args[0], C), 5)}`, 4]; if (u.k === 'un' && u.op === '!') return aus1(ohneKl(u.a), C); return ['not ' + kl(aus1(e.a, C), 3), 3]; }
        case 'bin': { const r = RANG[e.op], ta = typ(e.a, C), tb = typ(e.b, C), nul = y => ohneKl(y).k === 'lit' && ohneKl(y).typ === 'null'; if (e.op === '-' && ta === 'char' && tb === 'char' && ohneKl(e.b).v === '0') return [`int(${x(e.a, C)})`, 9];   // Ziffer als Zahl
          if (e.op === '==' || e.op === '!=') { if (nul(e.b) || nul(e.a)) return [`${kl(aus1(nul(e.b) ? e.a : e.b, C), 5)} is ${e.op === '!=' ? 'not ' : ''}None`, 4]; }
          if (e.op === '+' && (ta === 'String' || tb === 'String')) { const links = ta === 'String' && ohneKl(e.a).k === 'bin' ? aus1(e.a, C) : text(e.a, C); return [`${kl(links, 5)} + ${kl(text(e.b, C), 6)}`, 5]; }
          if (e.op === '+') { const [w, k] = wuerfel(e.a, C) ? [wuerfel(e.a, C), e.b] : wuerfel(e.b, C) ? [wuerfel(e.b, C), e.a] : [], a = w && ohneKl(w), b = k && ohneKl(k); if (w && b.k === 'lit' && b.typ === 'int') { bibl.add('random'); return [`random.randint(${b.v}, ${a.k === 'lit' ? a.v + b.v - 1 : b.v === 1 ? x(a, C) : `${kl(aus1(a, C), 5)} + ${b.v - 1}`})`, 9]; } }
          let op = ZEI[e.op] || e.op, A = r > 4 ? zahlw(e.a, C) : e.a, B = r > 4 ? zahlw(e.b, C) : e.b; if (op === '/') { op = ta === 'double' || tb === 'double' ? '/' : '//'; const ab = y => { const u = ohneKl(y); return u.k === 'cast' && u.typ === 'double' ? ohneKl(u.a) : y; }; if (op === '/') { A = ab(A); B = ab(B); } }
          return [`${kl(aus1(A, C), r === 4 ? 5 : r)} ${op} ${kl(aus1(B, C), r <= 2 ? r : r + 1)}`, r]; }
        case 'ruf': {
          if (e.o && e.o.k === 'feld' && e.o.n === 'out' && e.o.o.n === 'System') return [`print(${e.args.map(a => x(a, C)).join('')}${e.n === 'print' ? ', end=""' : ''})`, 9];
          if (e.o && e.o.k === 'var' && e.o.n === 'Math') { if (e.n === 'random') { bibl.add('random'); return ['random.random()', 9]; } if (e.n === 'sqrt') { bibl.add('math'); return [`math.sqrt(${x(e.args[0], C)})`, 9]; } if (e.n === 'pow') return [`${kl(aus1(e.args[0], C), 9)} ** ${kl(aus1(e.args[1], C), 7)}`, 8]; return [`${e.n}(${args(e.args, null, C)})`, 9]; }
          if (e.sup) { const m = KL[C.k] && KL[C.k].ober && meth(KL[C.k].ober, e.n); return [`super().${mname(C.k && KL[C.k] && KL[C.k].ober, e.n)}(${args(e.args, m && m.ps, C)})`, 9]; }
          const t = e.o ? typ(e.o, C) : C.k; if (e.o && (!t || t === 'String')) { if (e.n === 'equals') return [`${kl(aus1(e.o, C), 5)} == ${kl(aus1(e.args[0], C), 5)}`, 4]; if (e.n === 'length') return [`len(${x(e.o, C)})`, 9]; if (e.n === 'charAt') return [`${kl(aus1(e.o, C), 9)}[${x(e.args[0], C)}]`, 9]; }
          if (!e.o && e.n === 'PUNKTE_') return ['…', 9]; const m = t && meth(t, e.n); return [`${e.o ? kl(aus1(e.o, C), 9) + '.' : C.k ? 'self.' : ''}${mname(t, e.n)}(${args(e.args, m && m.ps, C)})`, 9]; }
      }
      return stopp('Dieser Ausdruck lässt sich nicht übertragen.', e.z);
    }
    const NEIN = { '==': '!=', '!=': '==', '<': '>=', '>': '<=', '<=': '>', '>=': '<' }, nicht = e => { const u = ohneKl(e); return u.k === 'un' && u.op === '!' ? ohneKl(u.a) : u.k === 'bin' && NEIN[u.op] ? { ...u, op: NEIN[u.op] } : { k: 'un', op: '!', a: e, z: e.z }; };

    // ---------- Zeilen ausgeben ----------
    const zeile = (n, t) => { aus.push(t ? '    '.repeat(n) + t : ''); frisch = false; };
    const leerDavor = z => { if (!frisch && aus.length && aus[aus.length - 1] !== '') for (let i = Math.max(letzte, 1); i < z - 1; i++) if (zq[i] !== undefined && !zq[i].trim()) { aus.push(''); break; } };
    const komm = (z, n) => { while (ki < K0.length && K0[ki].z < z) { const k = K0[ki++]; if (k.fertig) continue; leerDavor(k.z); zeile(n, '#' + k.t.replace(/\b(true|false|null)\b/g, m => WORT[m])); letzte = k.z; } };
    const setze = (n, t, z) => { if (z) { komm(z, n); leerDavor(z); } const erste = aus.length; t.split('\n').forEach(y => zeile(n, y)); if (z) { letzte = z; const k = K0.find(y => y.z === z && !y.eigen && !y.fertig); if (k) { k.fertig = true; aus[erste] += '  #' + k.t; } } };
    const PUNKT = l => l.length === 1 && l[0].k === 'aus' && l[0].e.n === 'PUNKTE_';
    function rumpf(s, n, C) { const l = !s ? [] : s.k === 'block' ? s.l : [s], v = aus.length; C.v.push({}); frisch = true; if (s) letzte = s.k === 'block' ? s.z : letzte; l.forEach(y => an(y, n, C)); if (s && s.k === 'block') { komm(s.ze, n); letzte = s.ze; } C.v.pop(); if (!aus.slice(v).some(y => y.trim() && !y.trim().startsWith('#'))) zeile(n, 'pass'); frisch = false; }
    const vars = (y, l = new Set()) => { if (y && typeof y === 'object') { if (Array.isArray(y)) y.forEach(w => vars(w, l)); else { if (y.k === 'zuw') { let g = y.ziel; while (g.k === 'idx') g = g.o; l.add(g.n); } Object.values(y).forEach(w => vars(w, l)); } } return l; };
    const nutzt = (e, s) => { let r = false; const geh = y => { if (y && typeof y === 'object') { if (Array.isArray(y)) y.forEach(geh); else { if ((y.k === 'var' || y.k === 'feld') && s.has(y.n)) r = true; Object.values(y).forEach(geh); } } }; geh(e); return r; };
    const plus = (e, d, C) => { const u = ohneKl(e); if (u.k === 'lit') return String(u.v + d); if (u.k === 'bin' && (u.op === '-' || u.op === '+') && ohneKl(u.b).k === 'lit') { const w = (u.op === '+' ? 1 : -1) * ohneKl(u.b).v + d; return w === 0 ? x(u.a, C) : `${kl(aus1(u.a, C), 5)} ${w > 0 ? '+' : '-'} ${Math.abs(w)}`; } return `${kl(aus1(u, C), 5)} ${d > 0 ? '+' : '-'} ${Math.abs(d)}`; };
    // Grenze ohne die Längen von Feldern, die in der Schleife nur elementweise geändert werden: Dabei bleibt die Länge gleich
    const laenge = (e, r) => { const neu = new Set(), geh = y => { if (y && typeof y === 'object') { if (y.k === 'zuw' && y.ziel.k !== 'idx') neu.add(y.ziel.n); Object.values(y).forEach(geh); } }; geh(r); const ohne = y => !y || typeof y !== 'object' ? y : Array.isArray(y) ? y.map(ohne) : y.k === 'feld' && y.n === 'length' && !neu.has(ohneKl(y.o).n) ? (ohneKl(y.o).k === 'idx' ? ohne(ohneKl(y.o).i) : null) : Object.fromEntries(Object.entries(y).map(([k, w]) => [k, ohne(w)])); return ohne(e); };
    function bereich(s, C) {   // übliche Zählschleife → range(…), sonst null
      const v = s.a && s.a.k === 'dekl' && s.a.vs.length === 1 && s.a.vs[0], b = s.b && ohneKl(s.b), c = s.c; if (!v || !v.w || s.a.typ === 'char' || !b || b.k !== 'bin' || !c || c.k !== 'zuw' || c.ziel.k !== 'var' || c.ziel.n !== v.n || ohneKl(b.a).k !== 'var' || ohneKl(b.a).n !== v.n) return null;
      let d = c.op === '++' ? 1 : c.op === '--' ? -1 : null; if (d === null) { const w = c.op === '=' ? ohneKl(c.wert) : null; if (['+=', '-='].includes(c.op) && ohneKl(c.wert).k === 'lit') d = (c.op === '+=' ? 1 : -1) * ohneKl(c.wert).v; else if (w && w.k === 'bin' && ['+', '-'].includes(w.op) && w.a.k === 'var' && w.a.n === v.n && w.b.k === 'lit') d = (w.op === '+' ? 1 : -1) * w.b.v; } if (!d) return null;
      if (d > 0 ? !['<', '<='].includes(b.op) : !['>', '>='].includes(b.op)) return null; const veraendert = vars(s.r), feste = laenge(b.b, s.r); if (veraendert.has(v.n) || nutzt(feste, veraendert) || nutzt(b.b, new Set([v.n]))) return null;
      const von = x(v.w, C), bis = b.op === '<=' ? plus(b.b, 1, C) : b.op === '>=' ? plus(b.b, -1, C) : x(b.b, C); return d === 1 ? von === '0' ? `range(${bis})` : `range(${von}, ${bis})` : `range(${von}, ${bis}, ${d})`;
    }
    // new int[n][m] wird zu einer Schleife, die Zeile für Zeile anhängt. [[0] * m] * n wäre falsch, weil dann alle Zeilen dieselbe Liste sind.
    const matrix = (ziel, w, C) => { const u = w && ohneKl(w); if (!u || u.k !== 'neuf' || !u.n2) return null; if (ziel === 'x_') stopp('Kein einzelner Ausdruck.', u.z); const et = u.et.slice(0, -2); return `${ziel} = []\nfor zeile in range(${x(u.n, C)}):\n    ${ziel}.append([${START[et] || 'None'}] * ${kl(aus1(ohneKl(u.n2), C), 7)})`; };
    const zuweisung = (s, C) => { const z = x(s.ziel, C), mx = s.op === '=' && matrix(z, s.wert, C); if (mx) return mx; const t = typ(s.ziel, C); if (t === 'char' && s.op !== '=') return `${z} = chr(ord(${z}) ${s.op[0]} ${s.wert ? kl(aus1(zahlw(s.wert, C), C), 6) : 1})`; if (!s.wert) return `${z} ${s.op[0]}= 1`; if (s.op === '+=' && t === 'String') return `${z} += ${text(s.wert, C)[0]}`; if (s.op === '/=' && t === 'int') return `${z} //= ${x(s.wert, C)}`; return `${z} ${s.op} ${komma(s.op === '=' ? s.wert : zahlw(s.wert, C), s.op === '=' ? t : null, C)}`; };
    function an(s, n, C) {
      switch (s.k) {
        case 'block': return s.l.forEach(y => an(y, n, C));
        case 'dekl': return s.vs.forEach((v, i) => { const mx = matrix(v.n, v.w, C), t = mx || !v.w ? null : komma(v.w, s.typ, C); C.v[C.v.length - 1][v.n] = s.typ; if (mx || t !== null) setze(n, mx || `${v.n} = ${t}`, i ? 0 : s.z); });
        case 'zuw': return setze(n, zuweisung(s, C), s.z); case 'aus': return setze(n, x(s.e, C), s.z);
        case 'return': return setze(n, s.w ? `return ${komma(s.w, C.m && C.m.typ, C)}` : 'return', s.z);
        case 'superk': return setze(n, `super().__init__(${args(s.args, (kette(KL[C.k] && KL[C.k].ober).map(k => KL[k]).find(k => k.kon.length) || { kon: [{}] }).kon[0].ps, C)})`, s.z);
        case 'if': { let w = 'if', y = s; for (;;) { setze(n, `${w} ${x(y.b, C)}:`, y.z); rumpf(y.d, n + 1, C); if (!y.s) return; if (y.s.k === 'if') { y = y.s; w = 'elif'; continue; } komm(y.s.z, n + 1); setze(n, 'else:'); rumpf(y.s, n + 1, C); return; } }
        case 'while': setze(n, `while ${x(s.b, C)}:`, s.z); return rumpf(s.r, n + 1, C);
        case 'do': setze(n, 'while True:', s.z); rumpf(s.r, n + 1, C); setze(n + 1, `if ${x(nicht(s.b), C)}:`); return setze(n + 2, 'break');
        case 'for': { C.v.push({}); const b = bereich(s, C); if (b) { C.v[C.v.length - 1][s.a.vs[0].n] = s.a.typ; setze(n, `for ${s.a.vs[0].n} in ${b}:`, s.z); rumpf(s.r, n + 1, C); } else { if (s.a) an({ ...s.a, z: s.z }, n, C); setze(n, `while ${s.b ? x(s.b, C) : 'True'}:`, s.a ? 0 : s.z); rumpf(s.r, n + 1, C); if (aus[aus.length - 1].trim() === 'pass') aus.pop(); if (s.c) an({ ...s.c, z: 0 }, n + 1, C); } C.v.pop(); return; }
      }
    }
    const hatInit = k => kette(k).some(c => KL[c].kon.length || KL[c].attr.length);
    function methode(m, n, k) {
      const C = { k: k.n, m, v: [Object.fromEntries(m.ps.map(q => [q.n, q.typ]))] }, ps = ['self', ...m.ps.map(q => q.n)].join(', '); if (m.konstruktor) {
        const erst = m.r.l[0] && m.r.l[0].k === 'superk' ? m.r.l[0] : null, gesetzt = new Set(); for (const s of m.r.l) { if (s.k === 'zuw' && s.op === '=' && (s.ziel.k === 'var' && !lok(C, s.ziel.n) || s.ziel.k === 'feld' && s.ziel.o.k === 'this') && !nutzt(s.wert, new Set([s.ziel.n].filter(y => !lok(C, y))))) gesetzt.add(s.ziel.n); else if (s.k !== 'superk' && s.k !== 'dekl' && s.k !== 'zuw') break; }
        setze(n, `def __init__(${ps}):`, m.z); C.v.push({}); frisch = true; letzte = m.r.z; const v = aus.length; if (erst) an(erst, n + 1, C); else if (k.ober && hatInit(k.ober)) setze(n + 1, 'super().__init__()'); start(k, n + 1, gesetzt); m.r.l.forEach(s => { if (s !== erst) an(s, n + 1, C); }); komm(m.r.ze, n + 1); letzte = m.r.ze; if (!aus.slice(v).some(y => y.trim() && !y.trim().startsWith('#'))) zeile(n + 1, 'pass'); return;
      }
      setze(n, `def ${mname(k.n, m.n)}(${ps}):`, m.z); if (PUNKT(m.r.l)) { aus[aus.length - 1] += ' …'; return; } rumpf(m.r, n + 1, C);
    }
    const start = (k, n, ohne) => k.attr.forEach(a => { if (!ohne.has(a.n) || a.w) setze(n, matrix(`self.${VOR[a.s]}${a.n}`, a.w, { k: k.n, v: [{}] }) || `self.${VOR[a.s]}${a.n} = ${a.w ? komma(a.w, a.typ, { k: k.n, v: [{}] }) : START[a.typ] || 'None'}`); });
    function klasse(k, n) {
      setze(n, `class ${k.n}${k.ober ? `(${k.ober})` : ''}:`, k.z); frisch = true; letzte = k.z; const v = aus.length; let init = k.kon.length > 0; glieder(k, n + 1, init); komm(k.ze, n + 1); letzte = k.ze; if (!aus.slice(v).some(y => y.trim() && !y.trim().startsWith('#'))) zeile(n + 1, 'pass'); frisch = false;
    }
    function glieder(k, n, init) {
      if (k.kon.length > 1) stopp(`Die Klasse ${k.n} hat mehrere Konstruktoren. Das lässt sich nicht nach Python übertragen.`, k.z); const l = [...k.attr.map(a => ({ a, z: a.z })), ...k.kon.map(m => ({ m, z: m.z })), ...k.meth.map(m => ({ m, z: m.z }))].sort((a, b) => a.z - b.z); let da = init;
      for (const { a, m, z } of l) { if (a) { if (!da) { da = true; setze(n, 'def __init__(self):', z); if (k.ober && hatInit(k.ober)) setze(n + 1, 'super().__init__()'); start(k, n + 1, new Set()); } const c = K0.find(y => y.z === z && !y.eigen && !y.fertig); if (c) c.fertig = true; komm(z, n); letzte = Math.max(letzte, z); continue; } methode(m, n, k); }
    }

    const C = { k: o.in && !glied ? o.in : null, v: [{ ...(o.vars || {}) }] }, teile = [...R.klassen.map(k => ({ kl: k, z: k.z })), ...R.haupt.map(s => ({ s, z: s.z }))].sort((a, b) => a.z - b.z);
    if (glied) { const k = R.klassen[0]; letzte = 1; glieder(k, 0, k.kon.length > 0 || !o.mitInit && k.attr.length > 0); komm(Infinity, 0); } else { teile.forEach(t => { if (t.kl) klasse(t.kl, 0); else an(t.s, 0, C); }); komm(Infinity, 0); }
    let r = aus.join('\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+/, ''); if (!o.ohneImport && bibl.size) r = [...bibl].map(b => 'import ' + b).join('\n') + '\n\n' + r; return r;
  }

  // ---------- Bruchstücke ----------
  const raus = t => { const l = t.split('\n'), e = Math.min(...l.filter(z => z.trim()).map(z => /^ */.exec(z)[0].length)); return Number.isFinite(e) ? l.map(z => z.slice(e)).join('\n') : t; };
  const teilen = (rahmen, teil) => { const R = rahmen || '//ANTWORT', r = nachPython(R.replace('//ANTWORT', () => `//ANFANG_\n${teil}\n//ENDE_`), {}).split('\n'), a = r.findIndex(z => z.trim() === '#ANFANG_'), b = r.findIndex(z => z.trim() === '#ENDE_'); return { r, a, b }; };
  nachPython.stueck = (rahmen, teil) => { const { r, a, b } = teilen(rahmen, teil); return raus(r.slice(a + 1, b).join('\n')).replace(/^\n+|\s+$/g, ''); };
  nachPython.rahmen = (rahmen, teil) => { const { r, a, b } = teilen(rahmen, teil), ein = /^ */.exec(r[a])[0]; return [...r.slice(0, a), ein + '#ANTWORT', ...r.slice(b + 1)].join('\n'); };
  const auf = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'), zu = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // Kurzes Stück Code aus einem Text: Anweisung, Ausdruck, Methode, Methodenkopf oder Datentyp. Was sich nicht übertragen lässt, bleibt stehen.
  const WORT = { void: 'None', 'System.out.println': 'print', 'System.out.print': 'print', String: 'str', boolean: 'bool', double: 'float', char: 'str', true: 'True', false: 'False', null: 'None', this: 'self', equals: '==', '&&': 'and', '||': 'or', '!': 'not', extends: 'class Unterklasse(Oberklasse)', super: 'super()', length: 'len', 'else if': 'elif', 'length()': 'len(…)', 'charAt(…)': 'text[…]', '//': '#' };
  nachPython.kurz = (s, o = {}) => {
    const t = s.trim(); if (Object.hasOwn(WORT, t)) return WORT[t]; const p = t.replace(/\{\s*(…|\.\.\.)\s*\}/g, '{ PUNKTE_(); }').replace(/…|\.\.\./g, 'PUNKTE_'), O = { ohneImport: true, ...o }, f = q => { try { return nachPython(q, O); } catch (e) { if (!(e instanceof JavaFehler)) throw e; return null; } };
    const eng = r => { const l = r.split('\n'); return l.length === 2 && /:$/.test(l[0]) ? `${l[0]} ${l[1].trim()}` : r; };
    if (/^[\wÄÖÜäöüß]+(\([\wÄÖÜäöüß, …[\]]*\))?$/.test(t)) return nachPython.text(s.replace(/([(,]\s*)[A-Za-zÄÖÜäöüß]+(?:\[\])* (?=[\wÄÖÜäöüß]+\s*[,)])/g, '$1')); let r;
    if (/;$|\}$/.test(p) && (r = f(p)) !== null) return eng(r); if ((r = f(`x_ = ${p};`)) !== null) return r.replace(/^x_ = /, '');
    if (/^(for|while|if)\s*\(.*\)$/.test(p) && (r = f(p + ' { }')) !== null) return r.split('\n')[0]; if ((r = f(p + ';')) !== null) return eng(r); const kopf = /^((?:public|private|protected)\s+)?(?:([\wÄÖÜäöüß]+(?:\[\])*)\s+)?([\wÄÖÜäöüß]+)\(((?:\s*[\wÄÖÜäöüß]+(?:\[\])*\s+[\wÄÖÜäöüß]+\s*,?)*)\)$/.exec(t); if (kopf) { const ps = kopf[4].split(',').map(x => x.trim().split(/\s+/)[1]).filter(Boolean); return kopf[1] || kopf[2] ? `def ${kopf[1] && /private/.test(kopf[1]) ? '__' : ''}${kopf[3]}(${['self', ...ps].join(', ')})` : `${kopf[3]}(${ps.join(', ')})`; } return s;
  };
  // Einzelne Wörter in Texten: true, false, null, Namen der Datentypen, System.out.println
  nachPython.text = t => { t = String(t); return Object.hasOwn(WORT, t) ? WORT[t] : t.replace(/\bSystem\.out\.println\b/g, 'print').replace(/\b([a-zäöüß]\w*)\.length\b/g, 'len($1)').replace(/\bsuper\((?!\))([^)]*)\);?/g, 'super().__init__($1)').replace(/\bsuper\.(?=\w)/g, 'super().').replace(/\b(true|false|null|String|boolean|double)\b/g, m => WORT[m]); };
  nachPython.html = (t, o) => String(t).split(/(<code>[^]*?<\/code>)/).map(s => s.startsWith('<code>') ? `<code>${zu(nachPython.kurz(auf(s.slice(6, -7)), o))}</code>` : nachPython.text(s)).join('');
  // ---------- Aufgaben der Lern-Apps ----------
  // Überträgt eine Aufgabe (code, struktogramm, vorlage, loesung, rahmen, tests, falsch, modell, Antworten mit optionenCode). Alles unter t.python ersetzt danach die übertragenen Angaben, zum Beispiel Texte oder ein Python-Programm mit einem typischen Fehler.
  // t.nur = 'java' oder 'python': Aufgabe gibt es nur in dieser Sprache (sonst null). Das Ergebnis der Tests (soll) kommt aus der übertragenen Beispiellösung.
  const mussPy = m => m.replace(/super(\\s\*)?\\\.(\\s\*)?/g, 'super\\s*\\(\\s*\\)\\s*\\.\\s*').replace(/this\\\./g, 'self\\.');
  nachPython.aufgabe = t => {
    const { python: p = {}, nur, ...a } = t; if (nur === 'java') return null; if (nur === 'python') return { ...a, ...p }; const f = (k, g) => { if (a[k] !== undefined && p[k] === undefined) a[k] = g(a[k]); };
    if (a.teile) return { ...a, ...p, teile: a.teile.map(nachPython.aufgabe) }; f('code', x => nachPython(x)); f('struktogramm', x => nachPython(x));
    if (a.typ === 'java') {
      const R = t.rahmen || '//ANTWORT', L = t.loesung, um = R.replace('//ANTWORT', () => L); f('vorlage', x => nachPython.stueck(R, x)); f('loesung', x => nachPython.stueck(R, x)); f('falsch', l => l.map(x => nachPython.stueck(R, x))); a.rahmen = p.rahmen || nachPython.rahmen(R, L); f('muss', l => l.map(([m, h]) => [mussPy(m), nachPython.text(h)]));
      const Y = G.LernLab.python, lsg = p.loesung || a.loesung, RP = a.rahmen, m = /^([ \t]*)#ANTWORT.*$/m.exec(RP), voll = RP.slice(0, m.index) + lsg.split('\n').map(z => z.trim() ? m[1] + z : z).join('\n') + RP.slice(m.index + m[0].length);
      f('tests', l => l.map(y => { const code = nachPython(y.code, { umfeld: um }); return { ...y, code, soll: Y.fuehreAus(Y.uebersetze(voll + '\n' + code)).ausgabe.trim() }; }));
    }
    if (a.optionenCode) f('optionen', l => l.map(x => nachPython.kurz(x))); if (a.modell && a.modell.java && !p.modell) { const { java, zeig, ...r } = a.modell; a.modell = { ...r, java: p.code || nachPython(java), ...(zeig === undefined ? {} : { zeig: zeig === null ? null : nachPython.kurz(zeig, { umfeld: java.includes('class ') ? java.slice(0, java.lastIndexOf('\n}') + 2) : undefined }) }) }; }
    const wort = x => typeof x === 'string' ? nachPython.text(x) : Array.isArray(x) ? x.map(wort) : x; for (const k of ['frage', 'kontext', 'hinweis', 'erklaerung', 'optionHinweise', ...(a.optionenCode ? [] : ['optionen'])]) f(k, wort); f('diagnosen', l => l.map(d => ({ ...d, text: wort(d.text) }))); if (a.tests && !p.tests) a.tests = a.tests.map(y => y.text ? { ...y, text: wort(y.text) } : y);
    return { ...a, ...p };
  };
  nachPython.nurJava = t => { if (t.nur === 'python') return null; if (!t.python && !t.teile && !t.nur) return t; const { python, nur, ...a } = t; if (a.teile) a.teile = a.teile.map(nachPython.nurJava); return a; };
  (G.LernLab = G.LernLab || {}).nachPython = nachPython; if (typeof module !== 'undefined') module.exports = nachPython;
})();
