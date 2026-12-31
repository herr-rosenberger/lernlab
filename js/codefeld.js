// Darstellung für Informatik: Quelltext mit Zeilennummern, Eingabefeld für Code, Struktogramm, Pseudocode, Klassen- und Objektkarten. Braucht js/java.js (bei Seiten mit Sprachwahl auch js/prog.js), das Eingabefeld außerdem js/vorschlag.js und js/vorschlag-python.js.
// LernLab.code.html(quelle, {an: Zeile, nok: Zeile}) · .editor(textarea, {umfeld, sprache: LernLab.sql.sprache für SQL, sonst die gewählte Programmiersprache}) → {wert(), setze(q), marke(zeile, 'nok'|'an')} · .struktogramm(anweisungen, {an}) · .klassenkarte(k) · .objektkarte(o)
(() => {
  const py = !!(LernLab.prog && LernLab.prog.py), J = py ? LernLab.python : LernLab.java, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const farbigPy = z => { let o = '', i = 0; const R = /(#.*)|([fF]?(?:"(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?))|(\d+(?:\.\d+)?)|([A-Za-zÄÖÜäöüß_][\wÄÖÜäöüß]*)/g;
    for (const m of z.matchAll(R)) { o += esc(z.slice(i, m.index)); i = m.index + m[0].length; const k = m[1] ? 'k' : m[2] ? 's' : m[3] ? 'n' : J.WORT.has(m[4]) || m[4] === 'self' || m[4] === 'super' ? 'w' : J.PRIM.includes(m[4]) || /^[A-ZÄÖÜ]/.test(m[4]) ? 't' : ''; o += k ? `<span class="c-${k}">${esc(m[0])}</span>` : esc(m[0]); } return o + esc(z.slice(i)); };
  const farbig = z => { if (py) return farbigPy(z); let o = '', i = 0; const R = /(\/\/.*|\/\*.*?\*\/)|("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?)|(\d+(?:\.\d+)?)|([A-Za-zÄÖÜäöüß_][\wÄÖÜäöüß]*)/g;
    for (const m of z.matchAll(R)) { o += esc(z.slice(i, m.index)); i = m.index + m[0].length; const k = m[1] ? 'k' : m[2] ? 's' : m[3] ? 'n' : J.PRIM.includes(m[4]) || /^[A-ZÄÖÜ]/.test(m[4]) || m[4] === 'void' ? 't' : J.WORT.has(m[4]) ? 'w' : ''; o += k ? `<span class="c-${k}">${esc(m[0])}</span>` : esc(m[0]); } return o + esc(z.slice(i)); };
  const html = (q, o = {}) => `<pre class="quelltext" tabindex="0" role="region" aria-label="Quelltext"><code>${String(q).replace(/\n+$/, '').split('\n').map((z, i) => `<span class="z${o.an === i + 1 ? ' an' : ''}${o.nok === i + 1 ? ' nok' : ''}"${o.an === i + 1 ? ' aria-current="step"' : ''}>${farbig(z) || ' '}</span>`).join('')}</code></pre>`;

  // Eingabefeld für Code. Tab rückt ein, Umschalt+Tab rückt aus, Klammern und Anführungszeichen schließen sich selbst, Vorschläge kommen aus js/vorschlag.js.
  // Damit die Tastatur nicht gefangen ist: Nach Esc verlässt Tab das Feld wie gewohnt. o.umfeld: () => {davor, danach, nativ, global}
  let nummer = 0;
  function editor(ta, o = {}) {
    const box = document.createElement('div'), nr = document.createElement('div'), S = o.sprache || (py ? LernLab.vorschlagPython : LernLab.vorschlag), E = S && S.einzug || 2, EIN = ' '.repeat(E), id = 'cf' + (++nummer); box.className = 'cf'; nr.className = 'cf-nr'; nr.setAttribute('aria-hidden', 'true'); ta.before(box); box.append(nr, ta); ta.wrap = 'off';
    const hilfe = document.createElement('p'); hilfe.className = 'cf-hilfe'; hilfe.id = id + 'h'; hilfe.innerHTML = '<kbd>Tab</kbd> rückt ein, <kbd>Umschalt</kbd>+<kbd>Tab</kbd> rückt aus. <kbd>Strg</kbd>+<kbd>Leertaste</kbd> zeigt Vorschläge. Mit <kbd>Esc</kbd> und dann <kbd>Tab</kbd> verlässt du das Feld.'; box.after(hilfe);
    for (const [k, v] of [['spellcheck', 'false'], ['autocapitalize', 'off'], ['autocomplete', 'off'], ['autocorrect', 'off'], ['aria-describedby', hilfe.id], ['aria-autocomplete', 'list']]) ta.setAttribute(k, v); let mz = 0, mk = '';
    const zeichne = () => { const n = ta.value.split('\n').length; ta.style.tabSize = E; nr.innerHTML = Array.from({ length: n }, (_, i) => i + 1 === mz ? `<span class="${mk}">${i + 1}</span>` : i + 1).join('\n') + '\n '; nr.style.height = ta.offsetHeight + 'px'; nr.scrollTop = ta.scrollTop; };
    // Über insertText bleibt Strg+Z erhalten. setRangeText ist nur der Ersatz, falls der Browser das nicht kann.
    let intern = false, frei = false;
    const fuege = (t, a, b, m = a + t.length, n = m) => { intern = true; const alt = ta.value, soll = alt.slice(0, a) + t + alt.slice(b); ta.focus(); ta.setSelectionRange(a, b); if (soll !== alt) { try { document.execCommand(t ? 'insertText' : 'delete', false, t); } catch { /* Ersatz folgt */ } if (ta.value !== soll) { ta.value = alt; ta.setRangeText(t, a, b, 'end'); ta.dispatchEvent(new Event('input', { bubbles: true })); } } ta.setSelectionRange(m, n); intern = false; };

    // ---------- Vorschläge ----------
    const L = document.createElement('ul'); L.className = 'cf-vor'; L.id = id + 'v'; L.setAttribute('role', 'listbox'); L.setAttribute('aria-label', 'Vorschläge'); L.hidden = true; document.body.append(L); ta.setAttribute('aria-controls', L.id); let vor = null, wahl = 0;
    const zu = () => { if (vor) { vor = null; L.hidden = true; ta.removeAttribute('aria-activedescendant'); } };
    const waehle = i => { wahl = (i + vor.liste.length) % vor.liste.length; [...L.children].forEach((x, k) => x.setAttribute('aria-selected', k === wahl)); const x = L.children[wahl]; ta.setAttribute('aria-activedescendant', x.id); if (x.offsetTop < L.scrollTop) L.scrollTop = x.offsetTop; else if (x.offsetTop + x.offsetHeight > L.scrollTop + L.clientHeight) L.scrollTop = x.offsetTop + x.offsetHeight - L.clientHeight; };
    function stelle() {
      const c = getComputedStyle(ta), m = document.createElement('span'), z = ta.value.slice(0, vor.von).split('\n'); m.style.cssText = `position:absolute;visibility:hidden;white-space:pre;tab-size:2;font:${c.font}`; m.textContent = z[z.length - 1]; document.body.append(m); const w = m.getBoundingClientRect().width; m.remove();
      const r = ta.getBoundingClientRect(), h = parseFloat(c.lineHeight), y = r.top + parseFloat(c.paddingTop) + z.length * h - ta.scrollTop, x = r.left + parseFloat(c.paddingLeft) + w - ta.scrollLeft, unten = y + L.offsetHeight + 4 <= innerHeight || y - h < L.offsetHeight;
      L.style.left = scrollX + Math.max(8, Math.min(x, document.documentElement.clientWidth - L.offsetWidth - 8)) + 'px'; L.style.top = scrollY + (unten ? y + 2 : y - h - L.offsetHeight - 2) + 'px';
    }
    function schlage(immer) {
      if (!S || ta.readOnly || ta.selectionStart !== ta.selectionEnd) return zu(); const p = ta.selectionStart, v = S.liste(ta.value, p, o.umfeld ? o.umfeld() : {}); if (!v.liste.length || !immer && p === v.von && ta.value[p - 1] !== '.') return zu();
      vor = v; L.innerHTML = v.liste.slice(0, 40).map((e, i) => `<li role="option" id="${id}v${i}"><code>${esc(e.zeig)}</code><small>${esc([e.typ, e.art].filter(Boolean).join(' · '))}</small></li>`).join(''); vor.liste = v.liste.slice(0, 40); L.hidden = false; L.scrollTop = 0; waehle(0); stelle();
    }
    function nimm() { const e = vor.liste[wahl], a = vor.von, b = a + new RegExp('^[\\wÄÖÜäöüß]*').exec(ta.value.slice(a))[0].length, klammer = e.params && !/^\s*\(/.test(ta.value.slice(b)); zu(); const t = e.ein + (klammer ? '()' : ''); fuege(t, a, b, a + t.length - (klammer && e.params.length ? 1 : 0)); }
    L.addEventListener('pointerdown', e => e.preventDefault()); L.addEventListener('click', e => { const li = e.target.closest('li'); if (li && vor) { wahl = [...L.children].indexOf(li); nimm(); } });
    ta.addEventListener('blur', () => { zu(); frei = false; }); ta.addEventListener('click', zu); window.addEventListener('resize', zu); ta.addEventListener('scroll', () => { nr.scrollTop = ta.scrollTop; zu(); });
    ta.addEventListener('input', e => { mz = 0; zeichne(); if (intern) return; if (e.inputType && /^(insert(Text|CompositionText)|deleteContentBackward)$/.test(e.inputType) && (e.inputType !== 'deleteContentBackward' || vor)) schlage(); else zu(); }); if (window.ResizeObserver) new ResizeObserver(() => { nr.style.height = ta.offsetHeight + 'px'; }).observe(ta);

    // ---------- Einrücken ----------
    function ruecke(raus) {
      const a = ta.selectionStart, b = ta.selectionEnd, v = ta.value, z0 = v.lastIndexOf('\n', a - 1) + 1; if (a === b && !raus) return fuege(' '.repeat(E - (a - z0) % E), a, b);
      const letzte = b > a && v[b - 1] === '\n' ? b - 1 : b, e = v.indexOf('\n', letzte) < 0 ? v.length : v.indexOf('\n', letzte), alt = v.slice(z0, e).split('\n'), neu = alt.map(z => raus ? z.replace(new RegExp(`^( {1,${E}}|\\t)`), '') : z.trim() ? EIN + z : z), t = neu.join('\n'), d = neu[0].length - alt[0].length;
      if (t !== v.slice(z0, e)) fuege(t, z0, e, Math.max(z0, a + d), Math.max(z0, b + t.length - (e - z0)));
    }
    ta.addEventListener('keydown', e => {
      if (ta.readOnly || e.isComposing) return; const a = ta.selectionStart, b = ta.selectionEnd, v = ta.value, z = v.slice(v.lastIndexOf('\n', a - 1) + 1, a), ohne = !e.ctrlKey && !e.metaKey && !e.altKey;
      if ((e.ctrlKey || e.metaKey) && e.code === 'Space') { e.preventDefault(); return schlage(true); }
      if (vor && ohne) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); return waehle(wahl + (e.key === 'ArrowDown' ? 1 : -1)); } const w = vor.liste[wahl], fertig = e.key === 'Enter' && !w.params && v.slice(vor.von, a).toLowerCase() === w.n.toLowerCase(); if ((e.key === 'Enter' || e.key === 'Tab') && !e.shiftKey && !fertig) { e.preventDefault(); return nimm(); } if (e.key === 'Escape') { e.preventDefault(); return zu(); } }
      if (e.key === 'Escape') { frei = true; return; }
      if (e.key === 'Tab' && ohne) { if (frei) { frei = false; return; } e.preventDefault(); zu(); return ruecke(e.shiftKey); }
      if (e.key !== 'Shift') frei = false; if (/^(Arrow(Left|Right)|Home|End|Page)/.test(e.key)) zu();
      if (e.key === 'Enter' && ohne) { e.preventDefault(); zu(); if (S && S.naechste) return fuege('\n' + ' '.repeat(S.naechste(z)), a, b); const ein = /^ */.exec(z)[0], auf = /\{\s*$/.test(z); if (auf && v[b] === '}') fuege(`\n${ein}  \n${ein}`, a, b, a + ein.length + 3); else fuege('\n' + ein + (auf ? '  ' : ''), a, b); }
      else if (e.key === 'Backspace' && ohne && a === b && a) { if (['()', '[]', '{}', '""', "''"].includes(v.slice(a - 1, a + 1)) && (!S || !/["']/.test(v[a]) || S.lage(v, a) !== 'code')) { e.preventDefault(); fuege('', a - 1, a + 1, a - 1); schlage(); } else if (z && !z.trim() && !z.includes('\t') && z.length % E === 0) { e.preventDefault(); fuege('', a - E, a, a - E); } } });

    // ---------- Klammern ---------- (beforeinput statt keydown, damit es auch mit Bildschirmtastaturen klappt)
    const PAAR = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
    ta.addEventListener('beforeinput', e => {
      const c = e.data; if (S && S.klammern && !S.klammern.includes(c)) return; if (intern || ta.readOnly || e.isComposing || e.inputType !== 'insertText' || !c || c.length !== 1 || !'()[]{}"\''.includes(c) || !S) return;
      const a = ta.selectionStart, b = ta.selectionEnd, v = ta.value, wo = S.lage(v, a), n = v[b] || '', mach = f => { e.preventDefault(); zu(); f(); }; if (wo === 'kommentar') return;
      const q = c === '"' || c === "'"; if (q ? wo !== 'code' : wo === 'text' || wo === 'zeichen') { if (q && a === b && n === c && wo === (c === '"' ? 'text' : 'zeichen') && v[a - 1] !== '\\') mach(() => ta.setSelectionRange(a + 1, a + 1)); return; }
      if (a !== b) { if (PAAR[c]) mach(() => fuege(c + v.slice(a, b) + PAAR[c], a, b, a + 1, b + 1)); return; }
      if (PAAR[c]) { if ((!n || /[\s)\]};,.]/.test(n)) && !(q && /[\wÄÖÜäöüß]/.test(v[a - 1] || ''))) mach(() => fuege(c + PAAR[c], a, a, a + 1)); return; }
      const auf = { ')': '(', ']': '[', '}': '{' }[c], genug = S.bilanz(v, auf, c) <= 0; if (n === c && genug) return mach(() => ta.setSelectionRange(a + 1, a + 1));
      if (c !== '}') return; const z0 = v.lastIndexOf('\n', a - 1) + 1, z = v.slice(z0, a), rest = /^[ \t]*\n\s*\}/.exec(v.slice(a)); if (z.trim()) return;
      // Leere Zeile vor der schon vorhandenen schließenden Klammer: hinter diese Klammer springen statt eine zweite zu setzen
      if (genug && rest) { const e1 = a + rest[0].length, zeile = v.slice(v.lastIndexOf('\n', e1 - 1) + 1, e1); return mach(() => fuege(zeile, z0, e1)); }
      if (z.length > 1) mach(() => fuege('}', a - 2, a));
    });
    zeichne(); return { wert: () => ta.value, setze: q => { ta.value = q; mz = 0; zu(); zeichne(); ta.scrollTop = 0; }, marke: (z, k = 'nok') => { mz = z || 0; mk = k; zeichne(); } };
  }

  // Struktogramm aus gelesenen Anweisungen: LernLab.java.lies(quelle).haupt oder der Rumpf einer Methode (m.r.l)
  function struktogramm(l, o = {}) {
    const an = z => z && z === o.an ? ' an' : '', als = s => !s ? [] : s.k === 'block' ? s.l : [s], liste = l => l.length ? `<div class="st-l">${l.map(eins).join('')}</div>` : '<div class="st-l"><div class="st-leer">∅</div></div>';
    const eins = s => { switch (s.k) {
      case 'block': return liste(s.l);
      case 'if': return `<div class="st-if"><div class="st-kopf${an(s.z)}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="0" x2="50" y2="100"/><line x1="100" y1="0" x2="50" y2="100"/></svg>${esc(J.aus(s.b))}<i>ja</i><i>nein</i></div><div class="st-zw">${liste(als(s.d))}${liste(als(s.s))}</div></div>`;
      case 'while': return `<div class="st-r"><div class="st-kopf${an(s.z)}">wiederhole solange ${esc(J.aus(s.b))}</div>${liste(als(s.r))}</div>`;
      case 'for': return `<div class="st-r"><div class="st-kopf${an(s.z)}">${esc(zaehl(s))}</div>${liste(als(s.r))}</div>`;
      case 'do': return `<div class="st-r st-do">${liste(als(s.r))}<div class="st-kopf${an(s.zb)}">wiederhole solange ${esc(J.aus(s.b))}</div></div>`;
      default: return `<div class="st-a${an(s.z)}">${esc(J.anText(s))}</div>`; } };
    return `<div class="st" role="group" aria-label="Struktogramm">${liste(l)}</div>`;
  }
  // „wiederhole für i von 0 bis 4“, wenn die Zählschleife die übliche Form mit festen Grenzen hat
  const zaehl = s => { if (py) return J.zaehl(s); const v = s.a && s.a.k === 'dekl' && s.a.vs.length === 1 && s.a.vs[0], b = s.b; if (v && v.w && b && b.k === 'bin' && ['<', '<='].includes(b.op) && b.a.k === 'var' && b.a.n === v.n && s.c && s.c.k === 'zuw' && s.c.op === '++' && s.c.ziel.n === v.n) return `wiederhole für ${v.n} von ${J.aus(v.w)} bis ${b.op === '<=' ? J.aus(b.b) : b.b.k === 'lit' ? b.b.v - 1 : J.aus(b.b) + ' - 1'}`; return `wiederhole für ${J.forText(s)}`; };
  function pseudocode(l, e = '') {
    const als = s => !s ? [] : s.k === 'block' ? s.l : [s]; return l.map(s => s.k === 'block' ? pseudocode(s.l, e) : s.k === 'if' ? `${e}wenn ${J.aus(s.b)}\n${e}dann\n${pseudocode(als(s.d), e + '  ')}${s.s ? `${e}sonst\n${pseudocode(als(s.s), e + '  ')}` : ''}${e}endewenn\n`
      : s.k === 'while' || s.k === 'for' ? `${e}${s.k === 'for' ? zaehl(s) : 'wiederhole solange ' + J.aus(s.b)}\n${pseudocode(als(s.r), e + '  ')}${e}endewiederhole\n` : s.k === 'do' ? `${e}wiederhole\n${pseudocode(als(s.r), e + '  ')}${e}solange ${J.aus(s.b)}\n` : `${e}${J.anText(s)}\n`).join('');
  }

  // k: {n, attr: [{n, typ, erbe?}], meth: [{n, typ, ps, erbe?, ueber?}]}
  const methText = m => py ? `${m.n}(${(m.ps || []).map(p => p.n + (p.typ ? ': ' + J.typname(p.typ) : '')).join(', ')})${m.typ && m.typ !== 'void' ? ': ' + J.typname(m.typ) : ''}` : `${m.typ === 'void' ? '' : m.typ + ' '}${m.n}(${(m.ps || []).map(p => `${p.typ} ${p.n}`).join(', ')})`;
  const attrText = a => py ? a.n + (a.typ ? ': ' + J.typname(a.typ) : '') : `${a.typ} ${a.n}`;
  const klassenkarte = (k, o = {}) => `<div class="kk ${o.klasse || ''}"><h4>${esc(k.n)}</h4><ul>${k.attr.map(a => `<li class="${a.erbe ? 'erbe' : ''}"><code>${esc(attrText(a))}</code>${a.erbe ? ` <small>von ${esc(a.erbe)}</small>` : ''}</li>`).join('')}</ul><ul>${k.meth.map(m => `<li class="${m.erbe ? 'erbe' : ''}"><code>${esc(methText(m))}</code>${m.erbe ? ` <small>von ${esc(m.erbe)}</small>` : m.ueber ? ' <small>überschrieben</small>' : ''}</li>`).join('')}</ul></div>`;
  // o: {name?, klasse, attr: [{n, text, neu?}]}
  const objektkarte = (o, p = {}) => `<div class="kk ok-karte ${p.klasse || ''}"><h4>${esc(o.name || 'Objekt ' + o.id)}: ${esc(o.klasse)}</h4><ul>${o.attr.map(a => `<li class="${a.neu ? 'neu' : ''}"><code>${esc(a.n)} = ${esc(a.text)}</code>${a.von && a.von !== o.klasse && p.herkunft ? ` <small>von ${esc(a.von)}</small>` : ''}</li>`).join('')}</ul></div>`;
  if (py) document.querySelectorAll('[data-java] pre.quelltext').forEach(p => { p.outerHTML = html(LernLab.prog.q([...p.querySelectorAll('.z')].map(z => z.textContent.trimEnd()).join('\n'), { ohneImport: true })); });
  LernLab.code = { html, editor, struktogramm, pseudocode, klassenkarte, objektkarte, methText, attrText, esc };
})();
