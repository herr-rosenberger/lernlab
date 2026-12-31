// Vorschläge beim Schreiben von Java (vereinfachte Fassung aus js/java.js). Liest auch unfertigen Quelltext, deshalb ohne den strengen Übersetzer.
// LernLab.vorschlag.liste(text, pos, umfeld) → {von, liste: [{n, ein, zeig, typ, art, params}]}: von = Anfang des Wortteils, ein = einzufügender Text (ohne Klammern bei Methoden)
// umfeld: {davor, danach (Quelltext um das Feld herum), nativ, global (wie bei uebersetze)}   ·   .lage(text, pos) → 'code' | 'text' | 'zeichen' | 'kommentar'   ·   .bilanz(text, auf, zu)
(() => {
  const PRIM = ['int', 'double', 'boolean', 'char'], WORT = ['if', 'else', 'while', 'for', 'return', 'new', 'this', 'super', 'true', 'false', 'null', 'public', 'private', 'protected', 'class', 'extends', 'void', 'do', 'int', 'double', 'boolean', 'char'];
  const ID = 'A-Za-zÄÖÜäöüß_0-9', M = (typ, ...ps) => ({ typ, ps: ps.map(p => { const [t, n] = p.split(' '); return { typ: t, n }; }), s: 'public' });
  const EINGEBAUT = { String: { meth: { equals: M('boolean', 'String text'), length: M('int'), charAt: M('char', 'int stelle') } }, Math: { meth: { abs: M('int', 'int x'), max: M('int', 'int a', 'int b'), min: M('int', 'int a', 'int b'), sqrt: M('double', 'double x'), pow: M('double', 'double basis', 'double exponent'), random: M('double') } }, '.out': { meth: { println: M('void', 'String text'), print: M('void', 'String text') } }, '.System': { attr: { out: { typ: '.out', s: 'public' } }, meth: {} } };

  // Text in Zeichenketten und Kommentaren durch Leerzeichen ersetzen, Länge bleibt gleich. art[i]: Lage vor dem Zeichen i
  function maske(q) {
    let o = '', z = 'code'; const art = [];
    for (let i = 0; i < q.length; i++) { const c = q[i]; art.push(z === 'zeile' || z === 'block' ? 'kommentar' : z);
      if (z === 'code') { if (q.startsWith('//', i)) { z = 'zeile'; o += ' '; } else if (q.startsWith('/*', i)) { z = 'block'; o += '  '; art.push('kommentar'); i++; } else if (c === '"') { z = 'text'; o += '"'; } else if (c === "'") { z = 'zeichen'; o += "'"; } else o += c; }
      else if (z === 'zeile') { if (c === '\n') z = 'code'; o += c === '\n' ? c : ' '; }
      else if (z === 'block') { if (q.startsWith('*/', i)) { z = 'code'; o += '  '; art.push('kommentar'); i++; } else o += c === '\n' ? c : ' '; }
      else if (c === '\\' && i + 1 < q.length && q[i + 1] !== '\n') { o += '  '; art.push(z); i++; } else if (c === '\n') { z = 'code'; o += c; } else if (c === (z === 'text' ? '"' : "'")) { z = 'code'; o += c; } else o += ' '; }
    art.push(z === 'zeile' || z === 'block' ? 'kommentar' : z); return { o, art };
  }
  const lage = (q, pos) => maske(q).art[pos];
  const bilanz = (q, auf, zu) => { let n = 0; for (const c of maske(q).o) n += c === auf ? 1 : c === zu ? -1 : 0; return n; };
  const woerter = s => [...s.matchAll(new RegExp(`[A-Za-zÄÖÜäöüß_][${ID}]*(?:\\[\\])*|\\d+(?:\\.\\d+)?|"[^"\\n]*"?|'[^'\\n]*'?|\\S`, 'g'))].map(m => ({ v: m[0], i: m.index }));
  const istWort = t => !!t && /^[A-Za-zÄÖÜäöüß_]/.test(t.v), istTyp = t => istWort(t) && (PRIM.includes(t.v.replace(/\[\]/g, '')) || /^[A-ZÄÖÜ]/.test(t.v));

  // Klassen sammeln und an der Stelle pos festhalten, welche Klasse, Methode und Variablen gelten
  function sammle(T, pos) {
    const K = {}; let st = [{ art: 'top', v: {} }], hier = null, warte = null; const oben = () => st[st.length - 1];
    const parameter = i => { const ps = []; let k = i + 1; for (; k < T.length && T[k].v !== ')' && T[k].v !== '{' && T[k].v !== ';'; k++) if (istTyp(T[k]) && istWort(T[k + 1])) { ps.push({ typ: T[k].v, n: T[k + 1].v }); k++; } return { ps, ende: k }; };
    const merke = () => { hier = { klasse: (st.find(s => s.art === 'klasse') || {}).k || null, methode: st.some(s => s.art === 'methode'), v: Object.assign(Object.create(null), ...st.map(s => s.v)) }; };
    for (let i = 0; i < T.length; i++) {
      const t = T[i]; if (!hier && t.i >= pos) merke(); const s = oben();
      if (t.v === 'class' && istWort(T[i + 1])) { const n = T[i + 1].v, k = K[n] = { n, attr: Object.create(null), meth: Object.create(null), kon: [], ober: T[i + 2] && T[i + 2].v === 'extends' && istWort(T[i + 3]) ? T[i + 3].v : null }; st = [st[0]]; warte = { art: 'klasse', k: n, v: {} }; i += k.ober ? 3 : 1; continue; }
      if (['public', 'private', 'protected'].includes(t.v)) { const c = st.findIndex(x => x.art === 'klasse'); if (c >= 0 && T[i + 1] && T[i + 1].v !== 'class') st = st.slice(0, c + 1); warte = null; continue; }
      if (t.v === '{') { st.push(warte || { art: 'block', v: {} }); warte = null; continue; } if (t.v === '}') { if (st.length > 1) st.pop(); warte = null; continue; } if (t.v === ';' && warte && !warte.fuer) warte = null;
      if (s.art === 'klasse') {
        const sicht = T[i - 1] && ['public', 'private', 'protected'].includes(T[i - 1].v) ? T[i - 1].v : '';
        if (t.v === s.k && T[i + 1] && T[i + 1].v === '(') { const { ps, ende } = parameter(i + 1); K[s.k].kon.push(ps); warte = { art: 'methode', v: Object.fromEntries(ps.map(p => [p.n, { typ: p.typ, art: 'Parameter' }])) }; if (!hier && T[ende] && T[ende].i >= pos && T[i + 1].i < pos) merke(); i = ende; continue; }
        if ((istTyp(t) || t.v === 'void') && istWort(T[i + 1])) { const n = T[i + 1].v;
          if (T[i + 2] && T[i + 2].v === '(') { const { ps, ende } = parameter(i + 2); K[s.k].meth[n] = { typ: t.v, ps, s: sicht }; warte = { art: 'methode', v: Object.fromEntries(ps.map(p => [p.n, { typ: p.typ, art: 'Parameter' }])) }; if (!hier && T[ende] && T[ende].i >= pos && T[i + 1].i < pos) merke(); i = ende; } else { K[s.k].attr[n] = { typ: t.v, s: sicht }; i++; } continue; }
      } else if (istTyp(t) && istWort(T[i + 1]) && !WORT.includes(T[i + 1].v) && !(T[i - 1] && ['new', 'extends', '.'].includes(T[i - 1].v)) && T[i + 1].i < (hier ? Infinity : pos)) {
        const fuer = T[i - 1] && T[i - 1].v === '(' && T[i - 2] && T[i - 2].v === 'for', x = { typ: t.v, art: 'Variable' }; if (fuer) warte = { art: 'block', fuer: true, v: { [T[i + 1].v]: x } }; else s.v[T[i + 1].v] = x;
        if (fuer && !hier) { const e = T.findIndex((y, k) => k > i && y.v === '{'); if (pos <= (e < 0 ? Infinity : T[e].i)) { st.push(warte); merke(); st.pop(); } } i++; }
    }
    if (!hier) merke(); return { K, hier };
  }

  function liste(text, pos, u = {}) {
    const davor = u.davor || '', ganz = davor + text + (u.danach || ''), p = davor.length + pos, { o, art } = maske(ganz); if (art[p] !== 'code') return { von: pos, liste: [] };
    const teil = new RegExp(`[${ID}]*$`).exec(o.slice(0, p))[0], a = p - teil.length; if (/^\d/.test(teil)) return { von: pos, liste: [] };
    const T = woerter(o), { K, hier } = sammle(T, a), V = T.filter(t => t.i < a), l = V[V.length - 1], hol = (x, n) => x && Object.prototype.hasOwnProperty.call(x, n) ? x[n] : undefined;
    for (const [n, k] of Object.entries(u.nativ || {})) if (!hol(K, n)) K[n] = { n, attr: {}, kon: [], ober: null, meth: Object.fromEntries(Object.entries(k.methoden).map(([m, [t, ps]]) => [m, { typ: t, ps: ps.map(([ty, na]) => ({ typ: ty, n: na })), s: 'public' }])) };
    for (const [n, k] of Object.entries(u.global || {})) if (!hier.klasse && !hier.v[n]) hier.v[n] = { typ: k, art: 'vorgegeben' };
    const FELD = { attr: { length: { typ: 'int', s: 'public' } }, meth: {} }, klasse = n => String(n).endsWith('[]') ? FELD : hol(K, n) || hol(EINGEBAUT, n), kette = n => { const r = []; for (let k = n; k && klasse(k) && !r.includes(k); k = klasse(k).ober) r.push(k); return r; };
    const sieht = (von, s) => von === hier.klasse || s !== 'private';
    const glied = (typ, art_, n) => { for (const k of kette(typ)) { const x = hol(klasse(k)[art_] || {}, n); if (x) return x; } };
    // Typ des Ausdrucks, der mit dem Wort V[i] endet → {typ, von: Index des ersten Worts}
    function typ(i) {
      const t = V[i]; if (!t) return null; if (t.v[0] === '"') return 'String';
      if (t.v === ']') { let n = 0, k = i; for (; k >= 0; k--) { if (V[k].v === ']') n++; else if (V[k].v === '[' && !--n) break; } const e = typ(k - 1); return e && e.endsWith('[]') ? e.slice(0, -2) : null; }
      if (t.v === ')') { let n = 0, k = i; for (; k >= 0; k--) { if (V[k].v === ')') n++; else if (V[k].v === '(' && !--n) break; } const m = V[k - 1]; if (!istWort(m) || ['if', 'while', 'return', 'for'].includes(m.v)) return null; if (V[k - 2] && V[k - 2].v === 'new') return m.v;
        const e = V[k - 2] && V[k - 2].v === '.' ? typ(k - 3) : hier.klasse, x = e && glied(e, 'meth', m.v); return x ? x.typ : null; }
      if (!istWort(t)) return null; if (V[i - 1] && V[i - 1].v === '.') { const e = typ(i - 2), x = e && glied(e, 'attr', t.v); return x ? x.typ : null; }
      if (t.v === 'this') return hier.klasse; if (t.v === 'super') return hier.klasse && klasse(hier.klasse).ober; if (hier.v[t.v]) return hier.v[t.v].typ; const x = hier.klasse && glied(hier.klasse, 'attr', t.v); return x ? x.typ : t.v === 'System' ? '.System' : t.v === 'Math' ? 'Math' : null;
    }
    const L = [], gibt = new Set(), dazu = e => { const s = e.n + (e.params ? '(' + e.params.length : ''); if (!gibt.has(s)) { gibt.add(s); L.push({ ein: e.n, zeig: e.params ? `${e.n}(${e.params.map(x => `${x.typ} ${x.n}`).join(', ')})` : e.n, typ: '', ...e }); } };
    const glieder = (k0, nurOber) => { for (const k of kette(k0)) { const c = klasse(k); for (const [n, x] of Object.entries(c.meth || {})) if (sieht(k, x.s)) dazu({ n, typ: x.typ, params: x.ps, art: 'Methode' }); if (!nurOber) for (const [n, x] of Object.entries(c.attr || {})) if (sieht(k, x.s)) dazu({ n, typ: x.typ[0] === '.' ? '' : x.typ, art: 'Attribut' }); } };
    const klassen = f => { for (const k of Object.values(K)) if (!u.nativ || !hol(u.nativ, k.n)) f(k); };
    if (l && l.v === '.') { const t = typ(V.length - 2); if (t) glieder(t, V[V.length - 2].v === 'super'); }
    else if (l && l.v === 'new') klassen(k => (k.kon.length ? k.kon : [[]]).forEach(ps => dazu({ n: k.n, params: ps, art: 'Konstruktor' })));
    else if (l && l.v === 'extends') klassen(k => { if (k.n !== (V[V.length - 2] || {}).v) dazu({ n: k.n, art: 'Klasse' }); });
    else if (l && (istTyp(l) || ['void', 'class'].includes(l.v))) { /* Hier entsteht ein neuer Name */ }
    else {
      const rumpf = !hier.klasse || hier.methode; if (rumpf) { for (const [n, x] of Object.entries(hier.v)) dazu({ n, typ: x.typ, art: x.art }); if (hier.klasse) glieder(hier.klasse); }
      for (const w of WORT) if (hier.klasse && !hier.methode ? ['public', 'private', 'protected', 'void', ...PRIM].includes(w) : hier.klasse ? !['public', 'private', 'protected', 'class', 'extends', 'void'].includes(w) : !['this', 'super', 'private', 'protected', 'void'].includes(w)) dazu({ n: w, art: 'Schlüsselwort' });
      dazu({ n: 'String', art: 'Datentyp' }); klassen(k => dazu({ n: k.n, art: 'Klasse' }));
      if (rumpf) { dazu({ n: 'System.out.println', typ: 'void', params: [{ typ: 'String', n: 'text' }], art: 'Ausgabe' }); dazu({ n: 'Math', art: 'Klasse' }); }
    }
    const kl = teil.toLowerCase(), r = L.filter(e => e.n.toLowerCase().startsWith(kl)).sort((x, y) => (y.n === teil) - (x.n === teil) || y.n.startsWith(teil) - x.n.startsWith(teil));
    return { von: pos - Math.min(teil.length, pos), liste: r.length === 1 && r[0].n === teil && !r[0].params ? [] : r };
  }
  const G = typeof window !== 'undefined' ? window : globalThis; (G.LernLab = G.LernLab || {}).vorschlag = { liste, lage, bilanz }; if (typeof module !== 'undefined') module.exports = G.LernLab.vorschlag;
})();
