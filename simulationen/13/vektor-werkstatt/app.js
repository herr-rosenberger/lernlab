(() => {
  const $ = id => document.getElementById(id), X = LernLab.vektor, Q = X.q, V = X.V, tv = X.vTex, qt = X.qTex, qx = X.qTxt;
  const MAX = 50, MODI = ['add', 'skalar', 'kreuz'];
  const kl = x => x[0] < 0 ? `(${qt(x)})` : qt(x), num = x => x[0] / x[1], nv = v => v.map(num), fmt = (v, d = 2) => String(+v.toFixed(d)).replace('.', ',');
  const S = { a: V(2, 1, 0), b: V(1, 3, 1), c: V(0, 1, 3), lam: Q(2), mu: Q(-1), modus: 'add', spat: true, lk: false, hide: false };
  const szene = LernLab.raum3d.erzeuge($('szene'));
  const BSP = {
    add: [['Beispiel', { a: [2, 1, 0], b: [1, 3, 1], lam: 2, mu: -1 }], ['a und b kollinear', { a: [1, 2, 3], b: [-2, -4, -6], lam: 1, mu: 1 }], ['b = −a', { a: [2, 1, 1], b: [-2, -1, -1], lam: 2, mu: 1 }]],
    skalar: [['Rechter Winkel', { a: [2, 1, -2], b: [1, 0, 1] }], ['Spitzer Winkel', { a: [3, 0, 1], b: [2, 2, 1] }], ['Stumpfer Winkel', { a: [1, 2, 0], b: [-2, 0, 1] }], ['Parallel', { a: [1, 2, 2], b: [2, 4, 4] }]],
    kreuz: [['Allgemein', { a: [3, 0, 1], b: [1, 4, 0], c: [1, 1, 3] }], ['Einheitswürfel', { a: [1, 0, 0], b: [0, 1, 0], c: [0, 0, 1] }], ['c in der Ebene von a und b', { a: [3, 0, 1], b: [1, 4, 0], c: [4, 4, 1] }], ['a parallel zu b', { a: [1, 2, 3], b: [2, 4, 6], c: [1, 1, 3] }]]
  };

  // ---------- Szene ----------
  function objekte() {
    const { a, b, c } = S, A = nv(a), B = nv(b), C = nv(c), O = [0, 0, 0], o = [];
    if (S.modus === 'add') {
      const s = X.vAdd(a, b);
      o.push({ t: 'parallelogramm', p: O, a: A, b: B, farbe: 3 }, { t: 'vektor', v: a, name: 'a', farbe: 0 }, { t: 'vektor', v: b, name: 'b', farbe: 1 }, { t: 'vektor', von: a, nach: s, farbe: 1, gestrichelt: true }, { t: 'vektor', von: b, nach: s, farbe: 0, gestrichelt: true }, { t: 'vektor', v: s, name: 'a+b', farbe: 3, dick: true });
      if (S.lk) { const la = X.vMul(S.lam, a), mb = X.vMul(S.mu, b), t = X.vAdd(la, mb); o.push({ t: 'vektor', v: la, name: 'λa', farbe: 2, gestrichelt: true }, { t: 'vektor', von: la, nach: t, name: 'μb', farbe: 4, gestrichelt: true }, { t: 'vektor', v: t, name: 'λa+μb', farbe: 4, dick: true }); }
    } else if (S.modus === 'skalar') {
      o.push({ t: 'vektor', v: a, name: 'a', farbe: 0 }, { t: 'vektor', v: b, name: 'b', farbe: 1 });
      if (!X.vNull(a)) { const p = X.vMul(X.qDiv(X.dot(a, b), X.dot(a, a)), a); if (!X.vNull(p)) o.push({ t: 'vektor', v: p, name: 'p', farbe: 3, dick: true }, { t: 'strecke', a: p, b: b, farbe: 4, gestrichelt: true }); }
      if (!X.vNull(a) && !X.vNull(b)) { const ea = X.sVal(X.betrag(a)), eb = X.sVal(X.betrag(b)), m = 0.7 * Math.min(ea, eb, 2.5); o.push({ t: 'text', p: [0, 1, 2].map(i => m * (A[i] / ea + B[i] / eb)), text: `φ = ${fmt(X.winkelGrad(a, b), 1)}°`, farbe: 2 }); }
    } else {
      const n = X.cross(a, b), ln = X.sVal(X.betrag(n)), lab = Math.max(X.sVal(X.betrag(a)), X.sVal(X.betrag(b))), k = ln > 2 * lab && ln > 0 ? 2 * lab / ln : 1;
      if (S.spat) o.push({ t: 'spat', p: O, a: A, b: B, c: C, farbe: 2 });
      o.push({ t: 'parallelogramm', p: O, a: A, b: B, farbe: 3 }, { t: 'vektor', v: a, name: 'a', farbe: 0 }, { t: 'vektor', v: b, name: 'b', farbe: 1 }, { t: 'vektor', v: c, name: 'c', farbe: 2 });
      if (!X.vNull(n)) o.push({ t: 'vektor', v: nv(n).map(x => x * k), name: 'a×b' + (k < 1 ? ' (verkürzt)' : ''), farbe: 4, dick: true });
    }
    return o;
  }

  // ---------- Rechnung ----------
  const betragZeile = (v, nm) => { const n2 = X.betrag2(v), s = X.betrag(v), roh = `\\sqrt{${qt(n2)}}`; return `|\\vec{${nm}}|=\\sqrt{${v.map(x => kl(x) + '^2').join('+')}}=${roh}${X.sTex(s) !== roh ? '=' + X.sTex(s) : ''}\\approx${fmt(X.sVal(s))}`; };
  const zeile = t => `<p class="rz">$\\displaystyle ${t}$</p>`, hinweis = (t, ok) => `<p class="feedback ${ok ? 'ok' : ''}">${t}</p>`;
  function rechnung() {
    const { a, b, c } = S, L = [], H = [];
    if (S.modus === 'add') {
      const s = X.vAdd(a, b), d = X.vSub(a, b);
      L.push(`\\vec{a}+\\vec{b}=${tv(a)}+${tv(b)}=${tv(s)}`, `\\vec{a}-\\vec{b}=${tv(a)}-${tv(b)}=${tv(d)}`);
      if (S.lk) { const la = X.vMul(S.lam, a), mb = X.vMul(S.mu, b); L.push(`\\lambda\\cdot\\vec{a}=${kl(S.lam)}\\cdot${tv(a)}=${tv(la)}`, `\\mu\\cdot\\vec{b}=${kl(S.mu)}\\cdot${tv(b)}=${tv(mb)}`, `\\lambda\\vec{a}+\\mu\\vec{b}=${tv(la)}+${tv(mb)}=${tv(X.vAdd(la, mb))}`); }
      L.push(betragZeile(a, 'a'), betragZeile(b, 'b'));
      if (X.vNull(a) || X.vNull(b)) H.push(hinweis('Ein Nullvektor ist zu jedem Vektor kollinear.', false));
      else if (X.kollinear(a, b)) { const i = a.findIndex(x => !X.qNull(x)); H.push(hinweis(`$\\vec{a}$ und $\\vec{b}$ sind <strong>kollinear</strong> (linear abhängig): $\\vec{b}=${kl(X.qDiv(b[i], a[i]))}\\cdot\\vec{a}$. Sie spannen keine Ebene auf.`, true)); }
      else H.push(hinweis('$\\vec{a}$ und $\\vec{b}$ sind <strong>nicht kollinear</strong> (linear unabhängig): Sie spannen eine Ebene auf. Das Parallelogramm in der Zeichnung liegt in dieser Ebene.', false));
    } else if (S.modus === 'skalar') {
      const d = X.dot(a, b);
      L.push(`\\vec{a}\\circ\\vec{b}=${[0, 1, 2].map(i => `${kl(a[i])}\\cdot${kl(b[i])}`).join('+')}=${qt(d)}`, betragZeile(a, 'a'), betragZeile(b, 'b'));
      if (!X.vNull(a) && !X.vNull(b)) { const cs = X.winkelCos(a, b); L.push(`\\cos\\varphi=\\dfrac{\\vec{a}\\circ\\vec{b}}{|\\vec{a}|\\cdot|\\vec{b}|}=\\dfrac{${qt(d)}}{${X.sTex(X.betrag(a))}\\cdot${X.sTex(X.betrag(b))}}=${X.sTex(cs)}\\approx${fmt(X.sVal(cs), 4)}`, `\\varphi\\approx${fmt(X.winkelGrad(a, b), 1)}^\\circ`); }
      if (!X.vNull(a)) L.push(`\\vec{p}=\\dfrac{\\vec{a}\\circ\\vec{b}}{\\vec{a}\\circ\\vec{a}}\\cdot\\vec{a}=\\dfrac{${qt(d)}}{${qt(X.dot(a, a))}}\\cdot${tv(a)}=${tv(X.vMul(X.qDiv(d, X.dot(a, a)), a))}`);
      if (X.vNull(a) || X.vNull(b)) H.push(hinweis('Mit dem Nullvektor ist das Skalarprodukt 0, ein Winkel ist nicht definiert.', false));
      else if (X.qNull(d)) H.push(hinweis('$\\vec{a}\\circ\\vec{b}=0$: Die Vektoren stehen <strong>senkrecht</strong> aufeinander (orthogonal), $\\varphi=90^\\circ$. Die Projektion $\\vec{p}$ ist der Nullvektor.', true));
      else if (X.kollinear(a, b)) H.push(hinweis(`Die Vektoren sind kollinear: Der Winkel ist ${X.qCmp(d, [0, 1]) > 0 ? '$0^\\circ$ (gleiche Richtung)' : '$180^\\circ$ (entgegengesetzte Richtung)'}.`, true));
      else H.push(hinweis(X.qCmp(d, [0, 1]) > 0 ? '$\\vec{a}\\circ\\vec{b}>0$: Der Winkel ist <strong>spitz</strong> ($\\varphi<90^\\circ$).' : '$\\vec{a}\\circ\\vec{b}<0$: Der Winkel ist <strong>stumpf</strong> ($\\varphi>90^\\circ$).', false));
    } else {
      const n = X.cross(a, b), sp = X.dot(n, c), spA = X.qAbs(sp);
      L.push(`\\vec{a}\\times\\vec{b}=\\begin{pmatrix}${[[1, 2], [2, 0], [0, 1]].map(([i, j]) => `${kl(a[i])}\\cdot${kl(b[j])}-${kl(a[j])}\\cdot${kl(b[i])}`).join('\\\\')}\\end{pmatrix}=${tv(n)}`,
        `\\text{Probe: }(\\vec{a}\\times\\vec{b})\\circ\\vec{a}=${qt(X.dot(n, a))},\\quad(\\vec{a}\\times\\vec{b})\\circ\\vec{b}=${qt(X.dot(n, b))}`);
      const fl = X.betrag(n), roh = `\\sqrt{${qt(X.betrag2(n))}}`;
      L.push(`A_{\\text{Parallelogramm}}=|\\vec{a}\\times\\vec{b}|=\\sqrt{${n.map(x => kl(x) + '^2').join('+')}}=${roh}${X.sTex(fl) !== roh ? '=' + X.sTex(fl) : ''}\\approx${fmt(X.sVal(fl))}`, `A_{\\text{Dreieck}}=\\tfrac12\\,|\\vec{a}\\times\\vec{b}|=${X.sTex(X.dreiecksflaeche(a, b))}\\approx${fmt(X.sVal(X.dreiecksflaeche(a, b)))}`,
        `V_{\\text{Spat}}=\\left|(\\vec{a}\\times\\vec{b})\\circ\\vec{c}\\right|=\\left|${[0, 1, 2].map(i => `${kl(n[i])}\\cdot${kl(c[i])}`).join('+')}\\right|=\\left|${qt(sp)}\\right|=${qt(spA)}`, `V_{\\text{Tetraeder}}=\\tfrac16\\,V_{\\text{Spat}}=${qt(X.qMul([1, 6], spA))}`);
      if (X.vNull(n)) H.push(hinweis('$\\vec{a}\\times\\vec{b}=\\vec{0}$: Die Vektoren sind kollinear, das Parallelogramm hat den Flächeninhalt 0 und der Spat das Volumen 0.', true));
      else if (X.qNull(sp)) H.push(hinweis('Das Spatprodukt ist 0: $\\vec{a}$, $\\vec{b}$ und $\\vec{c}$ sind <strong>komplanar</strong> (linear abhängig). Der Spat ist flach, sein Volumen ist 0.', true));
      else H.push(hinweis(`Das Spatprodukt ist ${X.qCmp(sp, [0, 1]) > 0 ? 'positiv: $\\vec{a}$, $\\vec{b}$, $\\vec{c}$ bilden in dieser Reihenfolge ein Rechtssystem.' : 'negativ: $\\vec{a}$, $\\vec{b}$, $\\vec{c}$ bilden in dieser Reihenfolge ein Linkssystem.'} Das Volumen ist der Betrag.`, false));
    }
    const inhalt = L.map(zeile).join('') + H.join('');
    $('rechnung').innerHTML = S.hide ? `<p class="muted">Rechne zuerst selbst und klappe dann die Lösung auf.</p><details><summary>Rechnung und Ergebnis anzeigen</summary>${inhalt}</details>` : inhalt;
    if (LernLab.mathe) LernLab.mathe($('rechnung'));
  }

  // ---------- GeoGebra (Weg C) ----------
  const gz = x => x[0] < 0 || x[1] !== 1 ? `(${qx(x)})` : String(x[0]);
  function ggbBefehle() {
    const G = X.ggb('de'), { a, b, c } = S, L = [G.vektor('a', a), G.vektor('b', b)];
    if (S.modus === 'add') { L.push('s = a + b', 'd = a - b'); if (S.lk) L.push(`t = ${gz(S.lam)} a + ${gz(S.mu)} b`); L.push('abs(a)', 'abs(b)'); }
    else if (S.modus === 'skalar') L.push('w = a * b', `phi = ${G.cmd('winkel', 'a', 'b')}`, 'p = ((a * b) / (a * a)) a');
    else L.push(G.vektor('c', c), `n = ${G.cmd('kreuzprodukt', 'a', 'b')}`, 'fl = abs(n)', 'vol = abs(n * c)');
    $('ggb').textContent = L.join('\n');
  }

  // ---------- Adresse (Konfiguration teilen) ----------
  const vecP = s => { const t = String(s || '').split(','); if (t.length !== 3) return null; const v = t.map(X.parseZahl); return v.every(x => x && Math.abs(num(x)) <= MAX) ? v : null; };
  function speichern() {
    const u = new URL(location.href), p = u.searchParams;
    ['modus', 'a', 'b', 'c', 'l', 'm', 'spat', 'lk'].forEach(k => p.delete(k));
    p.set('modus', S.modus); p.set('a', S.a.map(qx).join(',')); p.set('b', S.b.map(qx).join(',')); if (S.modus === 'kreuz') p.set('c', S.c.map(qx).join(','));
    if (S.modus === 'add' && S.lk) { p.set('lk', '1'); p.set('l', qx(S.lam)); p.set('m', qx(S.mu)); } if (!S.spat) p.set('spat', '0');
    try { history.replaceState(null, '', u.pathname + '?' + p.toString().replace(/%2C/g, ',').replace(/%2F/g, '/') + u.hash); } catch (e) { /* z. B. bei file:// */ }
    document.querySelectorAll('.app-head').forEach(e => { e.dataset.url = location.href.split('#')[0]; });
  }
  LernLab.teilenUrl = () => location.href.split('#')[0];

  // ---------- Oberfläche ----------
  const feld = k => [...document.querySelectorAll(`#f-${k} input`)];
  const felderSchreiben = () => ['a', 'b', 'c'].forEach(k => feld(k).forEach((e, i) => { e.value = qx(S[k][i]); e.removeAttribute('aria-invalid'); }));
  const slider = () => { $('lamR').value = num(S.lam); $('muR').value = num(S.mu); $('lamW').textContent = fmt(num(S.lam), 1); $('muW').textContent = fmt(num(S.mu), 1); };
  function sichtbar() {
    document.querySelectorAll('#modi [data-modus]').forEach(b => b.setAttribute('aria-pressed', b.dataset.modus === S.modus));
    $('szenenHinweis').hidden = S.modus === 'add'; $('f-c').hidden = S.modus !== 'kreuz'; $('o-spat').hidden = S.modus !== 'kreuz'; $('o-lk').hidden = S.modus !== 'add'; $('faktoren').hidden = !(S.modus === 'add' && S.lk);
    $('beispiele').innerHTML = BSP[S.modus].map(([n], i) => `<button class="btn ghost" type="button" data-bsp="${i}">${n}</button>`).join('');
    document.querySelectorAll('[data-bsp]').forEach(b => { b.onclick = () => { const w = BSP[S.modus][+b.dataset.bsp][1]; ['a', 'b', 'c'].forEach(k => { if (w[k]) S[k] = V(...w[k]); }); if (w.lam != null) { S.lam = Q(w.lam); S.mu = Q(w.mu); } felderSchreiben(); slider(); aktual(); }; });
  }
  function aktual() { szene.setze(objekte()); rechnung(); ggbBefehle(); speichern(); }
  ['a', 'b', 'c'].forEach(k => feld(k).forEach((e, i) => { e.oninput = () => { const r = X.parseZahl(e.value); if (r && Math.abs(num(r)) <= MAX) { S[k][i] = r; e.removeAttribute('aria-invalid'); $('feldFehler').textContent = 'Erlaubt sind ganze Zahlen, Brüche wie 3/4 und Dezimalzahlen wie −1,5 (Betrag höchstens 50).'; aktual(); } else { e.setAttribute('aria-invalid', 'true'); $('feldFehler').textContent = 'Das ist keine gültige Zahl. Beispiele: 2, −1,5, 3/4 (Betrag höchstens 50).'; } }; }));
  $('lamR').oninput = e => { S.lam = Q(e.target.value); slider(); aktual(); }; $('muR').oninput = e => { S.mu = Q(e.target.value); slider(); aktual(); };
  document.querySelectorAll('#modi [data-modus]').forEach(b => { b.onclick = () => { S.modus = b.dataset.modus; sichtbar(); aktual(); }; });
  $('lk').onchange = e => { S.lk = e.target.checked; sichtbar(); aktual(); }; $('spat').onchange = e => { S.spat = e.target.checked; aktual(); }; $('hide').onchange = e => { S.hide = e.target.checked; rechnung(); };
  $('kopieren').onclick = async () => { try { await navigator.clipboard.writeText($('ggb').textContent); $('kopiert').textContent = 'Kopiert.'; } catch (e) { $('kopiert').textContent = 'Kopieren nicht möglich. Markiere die Befehle und kopiere sie von Hand.'; } };

  // Start: Werte aus der Adresse, sonst Beispiel
  { const p = new URLSearchParams(location.search); if (MODI.includes(p.get('modus'))) S.modus = p.get('modus'); ['a', 'b', 'c'].forEach(k => { const v = vecP(p.get(k)); if (v) S[k] = v; });
    const l = X.parseZahl(p.get('l')), m = X.parseZahl(p.get('m')); if (l && m && Math.abs(num(l)) <= 4 && Math.abs(num(m)) <= 4) { S.lam = l; S.mu = m; } S.lk = p.get('lk') === '1'; S.spat = p.get('spat') !== '0'; $('lk').checked = S.lk; $('spat').checked = S.spat; }
  felderSchreiben(); slider(); sichtbar(); aktual();
})();
