// Zeichenfläche für Graphen (Informatik 11). Braucht js/graph.js.
// LernLab.graphEditor(element, {G, b, h, fest: true (Knoten sind vorgegeben), schalter: true (gerichtet und gewichtet umschaltbar), stern: 'Pokémon-Center' (Knoten lassen sich markieren), lang, max, knoten: G => Klassen, aendern: G => …})
//   → {G(), setze(G), sag(text, art), zeige({knoten, kanten, unten}), kante(a, b)}
// Bedienung: zwei Knoten nacheinander antippen verbindet sie, Knoten lassen sich ziehen. Mit der Tastatur: Tab zum Knoten, Eingabetaste, Pfeiltasten verschieben, Entf löscht.
(() => {
  const X = LernLab.graph, esc = X.esc; let nummer = 0;
  LernLab.graphEditor = (el, o) => {
    const id = 'ge' + (++nummer), B = o.b || 440, H = o.h || 330, MAX = o.max || 10; let G = X.kopie(o.G), von = null, an = null, alt = [], zug = null, mark = {};
    el.innerHTML = `<div class="ge"><div class="ge-leiste">${o.fest ? '' : '<button type="button" class="btn kl" data-neu>Knoten einfügen</button>'}${o.schalter ? `<label><input type="checkbox" data-ger> gerichtet</label><label><input type="checkbox" data-gew> gewichtet</label>` : ''}</div><div class="ge-feld"></div><div class="ge-meld" aria-live="polite"></div><div class="aktionen"><button type="button" class="btn ghost kl" data-weg>Löschen</button><button type="button" class="btn ghost kl" data-zur>Rückgängig</button></div></div>`;
    const q = s => el.querySelector(s), feld = q('.ge-feld'), HILFE = `Tippe nacheinander auf zwei Knoten, um sie zu verbinden. Knoten kannst du verschieben.`, sag = (t, a = '') => { q('.ge-meld').className = 'ge-meld ' + a; q('.ge-meld').innerHTML = t || HILFE; }, merke = () => { alt.push(X.kopie(G)); if (alt.length > 60) alt.shift(); }, melde = () => { mark = {}; if (o.aendern) o.aendern(G); };
    function male(fokus) {
      const kl = { ...(mark.knoten || {}) }; if (von !== null) kl[von] = 'von'; feld.innerHTML = X.svg(G, { b: B, h: H, lang: o.lang, knoten: kl, kanten: mark.kanten, unten: mark.unten, an, kantenKnopf: true, knopf: i => `Knoten ${G.k[i].n}${G.k[i].z && o.stern ? ', ' + o.stern : ''}${von === i ? ', ausgewählt' : ''}` });
      q('[data-weg]').disabled = von === null && !an || o.fest && von !== null; q('[data-zur]').disabled = !alt.length; if (o.schalter) { q('[data-ger]').checked = G.gerichtet; q('[data-gew]').checked = G.gewichtet; } if (q('[data-neu]')) q('[data-neu]').disabled = G.k.length >= MAX; if (fokus) { const f = feld.querySelector(fokus); if (f) f.focus({ preventScroll: true }); }
    }
    const K = i => `.gr-k[data-i="${i}"]`, kaSel = ([a, b]) => `[data-ka="${a}"][data-kb="${b}"]`;
    function kanteWahl(a, b) {
      if (!G.gerichtet && a > b) [a, b] = [b, a]; an = [a, b]; von = null; const t = `Kante von <b>${esc(G.k[a].n)}</b> ${G.gerichtet ? 'nach' : 'zu'} <b>${esc(G.k[b].n)}</b>.`; sag(G.gewichtet ? `<label for="${id}g">${t} Gewicht:</label> <input id="${id}g" type="text" inputmode="numeric" autocomplete="off" value="${G.m[a][b]}">` : t); male(kaSel(an));
      const g = q(`#${id}g`); if (g) { let gemerkt = false; g.oninput = () => { const v = +g.value; if (!/^\d+$/.test(g.value.trim()) || v < 1 || v > 999) return; if (!gemerkt) { merke(); gemerkt = true; } G.m[a][b] = v; if (!G.gerichtet) G.m[b][a] = v; male(); melde(); }; g.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); an = null; sag(); male(kaSel([a, b])); } }; }
    }
    function verbinde(a, b) { if (G.m[a][b]) return kanteWahl(a, b); merke(); G.m[a][b] = 1; if (!G.gerichtet) G.m[b][a] = 1; kanteWahl(a, b); melde(); if (G.gewichtet) { const g = q(`#${id}g`); g.focus(); g.select(); } }
    function knotenWahl(i) {
      if (von === i) { von = null; sag(); return male(K(i)); } if (von !== null) return verbinde(von, i); von = i; an = null; const n = G.k[i];
      sag(`<b>${esc(n.n)}</b> ist ausgewählt. Tippe auf einen zweiten Knoten, dann entsteht eine Kante${G.gerichtet ? ' dorthin' : ''}.${o.fest ? '' : ` <span class="ge-n"><label for="${id}n">Name:</label> <input id="${id}n" type="text" maxlength="${o.lang ? 14 : 3}" autocomplete="off" spellcheck="false" value="${esc(n.n)}"></span>`}${o.stern ? ` <label><input type="checkbox" id="${id}s"${n.z ? ' checked' : ''}> ${esc(o.stern)}</label>` : ''}`); male(K(i));
      const e = q(`#${id}n`); if (e) e.onchange = () => { const v = e.value.trim(); if (!/^[A-Za-zÄÖÜäöüß0-9 -]+$/.test(v) || G.k.some((x, k) => k !== i && x.n === v)) { e.value = G.k[i].n; return sag(v ? 'Dieser Name ist schon vergeben oder enthält ein Zeichen, das hier nicht geht.' : 'Ein Knoten braucht einen Namen.', 'nok'); } merke(); G.k[i].n = v; male(); melde(); }; const s = q(`#${id}s`); if (s) s.onchange = () => { merke(); if (s.checked) G.k[i].z = true; else delete G.k[i].z; male(); melde(); };
    }
    function loesche() {
      if (an) { merke(); const [a, b] = an; G.m[a][b] = 0; if (!G.gerichtet) G.m[b][a] = 0; } else if (von !== null && !o.fest) { if (G.k.length <= 2) return sag('Mindestens zwei Knoten bleiben stehen.', 'nok'); merke(); G.k.splice(von, 1); G.m.splice(von, 1); G.m.forEach(z => z.splice(von, 1)); } else return;
      an = von = null; sag(); male(); melde(); (q('[data-neu]') || q('[data-zur]')).focus({ preventScroll: true });
    }
    function neu() {
      let ort = null; for (let y = 45; y < H - 40 && !ort; y += 26) for (let x = 45; x < B - 40; x += 26) if (G.k.every(k => Math.hypot(k.x - x, k.y - y) > (o.lang ? 95 : 72))) { ort = [x, y]; break; } if (!ort) ort = [B / 2 + G.k.length * 5, H / 2]; let n = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find(c => !G.k.some(k => k.n === c)); if (o.lang) { let z = 1; while (G.k.some(k => k.n === 'Ort ' + z)) z++; n = 'Ort ' + z; }
      merke(); G.k.push({ n, x: ort[0], y: ort[1] }); G.m.forEach(z => z.push(0)); G.m.push(Array(G.k.length).fill(0)); von = an = null; sag(); male(K(G.k.length - 1)); melde();
    }

    // ---------- Zeiger und Tastatur ----------
    const ort = e => { const s = feld.querySelector('svg'), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM().inverse()); return [p.x, p.y]; }, grenz = (v, m, r) => Math.round(Math.max(r, Math.min(m - r, v)));
    feld.addEventListener('pointerdown', e => { if (e.button) return; const n = e.target.closest('.gr-k'); if (!n) return; const k = G.k[+n.dataset.i]; zug = { i: +n.dataset.i, s: ort(e), a: [k.x, k.y], vor: X.kopie(G) }; e.preventDefault(); try { feld.setPointerCapture(e.pointerId); } catch { /* ohne Zeigerbindung geht Ziehen trotzdem */ } });
    feld.addEventListener('pointermove', e => { if (!zug) return; const [x, y] = ort(e); if (!zug.los && Math.hypot(x - zug.s[0], y - zug.s[1]) < 7) return; zug.los = true; const k = G.k[zug.i]; k.x = grenz(zug.a[0] + x - zug.s[0], B, 28); k.y = grenz(zug.a[1] + y - zug.s[1], H, o.lang ? 44 : 28); male(); });
    const ende = () => { if (!zug) return; const z = zug; zug = null; if (!z.los) return knotenWahl(z.i); alt.push(z.vor); male(); if (o.verschoben) o.verschoben(G); }; feld.addEventListener('pointerup', ende); feld.addEventListener('pointercancel', () => { if (zug) { G = zug.vor; zug = null; male(); } });
    feld.addEventListener('click', e => { if (e.target.closest('.gr-k')) return; const k = e.target.closest('[data-ka]'); if (k) kanteWahl(+k.dataset.ka, +k.dataset.kb); else if (von !== null || an) { von = an = null; sag(); male(); } });
    feld.addEventListener('keydown', e => {
      const n = e.target.closest('.gr-k'), k = e.target.closest('[data-ka]'); if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (n) knotenWahl(+n.dataset.i); else if (k) kanteWahl(+k.dataset.ka, +k.dataset.kb); } else if (e.key === 'Escape') { von = an = null; sag(); male(); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); if (n) { von = +n.dataset.i; an = null; } else if (k) { an = [+k.dataset.ka, +k.dataset.kb]; von = null; } loesche(); }
      else if (n && /^Arrow/.test(e.key)) { e.preventDefault(); merke(); const i = +n.dataset.i, p = G.k[i], d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]; p.x = grenz(p.x + d[0], B, 28); p.y = grenz(p.y + d[1], H, o.lang ? 44 : 28); male(K(i)); if (o.verschoben) o.verschoben(G); } });
    if (q('[data-neu]')) q('[data-neu]').onclick = neu; q('[data-weg]').onclick = loesche; q('[data-zur]').onclick = () => { if (!alt.length) return; G = alt.pop(); von = an = null; sag(); male(); melde(); };
    if (o.schalter) { q('[data-ger]').onchange = e => { merke(); G.gerichtet = e.target.checked; if (!G.gerichtet) G.m = G.m.map((z, i) => z.map((g, j) => g || G.m[j][i])).map((z, i, M) => z.map((g, j) => i > j ? M[j][i] : g)); von = an = null; sag(); male(); melde(); }; q('[data-gew]').onchange = e => { merke(); G.gewichtet = e.target.checked; if (!G.gewichtet) G.m = G.m.map(z => z.map(g => g ? 1 : 0)); von = an = null; sag(); male(); melde(); }; }
    sag(); male();
    return { G: () => G, setze: (N, still) => { if (!still) merke(); else alt = []; G = X.kopie(N); von = an = null; mark = {}; sag(); male(); if (!still) melde(); }, sag, zeige: m => { mark = m || {}; male(); }, kante: (a, b) => { merke(); const w = G.m[a][b] ? 0 : 1; G.m[a][b] = w; if (!G.gerichtet) G.m[b][a] = w; von = an = null; if (w) kanteWahl(a, b); else sag(); male(); melde(); } };
  };
})();
