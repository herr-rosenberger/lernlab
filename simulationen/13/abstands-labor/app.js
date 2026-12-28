(() => {
  const $ = id => document.getElementById(id), X = LernLab.vektor, Q = X.q, V = X.V, tv = X.vTex, qt = X.qTex, qx = X.qTxt;
  const MAX = 50, MODI = ['pe', 'pg', 'gg', 'ee'], KEYS = ['a', 'p', 'u', 'q', 'v', 'n', 'm'], SKAL = ['d', 'e'], SICHT = { pe: ['a', 'n', 'd'], pg: ['a', 'p', 'u'], gg: ['p', 'u', 'q', 'v'], ee: ['n', 'd', 'm', 'e'] };
  const kl = x => x[0] < 0 ? `(${qt(x)})` : qt(x), num = x => x[0] / x[1], nv = v => v.map(num), fmt = (v, d = 2) => String(+v.toFixed(d)).replace('.', ',');
  const S = { a: V(2, 1, 3), p: V(0, 0, 0), u: V(1, 1, 1), q: V(1, 0, 2), v: V(0, 1, 0), n: V(1, 2, 2), d: Q(3), m: V(2, 4, -2), e: Q(8), modus: 'pe', sp: false, hide: false };
  const szene = LernLab.raum3d.erzeuge($('szene'));
  const BSP = {
    pe: [['Beispiel', { a: [2, 1, 3], n: [1, 2, 2], d: 3 }], ['Koordinatenebene', { a: [1, 2, 3], n: [0, 0, 1], d: 0 }], ['Punkt liegt in E', { a: [1, 2, 3], n: [1, 1, 1], d: 6 }], ['Wurzel im Ergebnis', { a: [3, 3, 3], n: [1, 1, 1], d: 3 }]],
    pg: [['Abstand von der x₁-Achse', { a: [3, 4, 0], p: [0, 0, 0], u: [1, 0, 0] }], ['Allgemein', { a: [2, 3, 1], p: [0, 1, 0], u: [1, 1, 2] }], ['Punkt liegt auf g', { a: [2, 3, 4], p: [0, 1, 2], u: [1, 1, 1] }]],
    gg: [['Windschief', { p: [0, 0, 0], u: [1, 0, 0], q: [1, 0, 2], v: [0, 1, 0] }], ['Windschief (allgemein)', { p: [1, 0, 1], u: [1, 1, 0], q: [0, 2, 2], v: [1, -1, 1] }], ['Parallel', { p: [1, 2, 0], u: [2, 3, 2], q: [0, 1, 3], v: [4, 6, 4] }], ['Schneidend (Abstand 0)', { p: [1, 0, 2], u: [1, 2, -1], q: [0, 1, 1], v: [3, 3, -1] }]],
    ee: [['Parallel', { n: [1, 2, -1], d: 2, m: [2, 4, -2], e: 8 }], ['Zur x₁x₂-Ebene parallel', { n: [0, 0, 1], d: 1, m: [0, 0, 2], e: 8 }], ['Schneidend (Abstand 0)', { n: [1, 1, 1], d: 4, m: [1, -1, 0], e: 0 }]]
  };
  const E_ = () => ({ n: S.n, d: S.d }), F_ = () => ({ n: S.m, d: S.e }), g_ = () => ({ p: S.p, u: S.u }), h_ = () => ({ p: S.q, u: S.v });
  const koord = v => `(${nv(v).map(x => fmt(x, 2).replace(',', '{,}')).join('\\,|\\,')})`;
  const fehlt = () => { const m = S.modus; if ((m === 'pe' && X.vNull(S.n)) || (m === 'ee' && (X.vNull(S.n) || X.vNull(S.m)))) return 'Der Normalenvektor darf nicht der Nullvektor sein, sonst gibt es keine Ebene.'; if ((m === 'pg' && X.vNull(S.u)) || (m === 'gg' && (X.vNull(S.u) || X.vNull(S.v)))) return 'Ein Richtungsvektor darf nicht der Nullvektor sein, sonst gibt es keine Gerade.'; return ''; };
  const dTex = s => { const w = X.sVal(s), ganz = Math.abs(w - Math.round(w)) < 1e-9; return ganz ? `${Math.round(w)}` : `${X.sTex(s)}\\approx${fmt(w, 2).replace(',', '{,}')}`; };
  const dText = s => fmt(X.sVal(s), 2) + ' LE';

  // ---------- Ergebnis berechnen: Abstand, Fußpunkte ----------
  function modell() {
    const m = S.modus;
    if (m === 'pe') { const E = E_(), F = X.lotfussEbene(S.a, E); return { s: X.abstandPunktEbene(S.a, E), von: S.a, nach: F, F }; }
    if (m === 'pg') { const g = g_(), F = X.lotfussGerade(S.a, g); return { s: X.abstandPunktGerade(S.a, g), von: S.a, nach: F, F }; }
    if (m === 'gg') {
      const g = g_(), h = h_(), lg = X.lageGeraden(g, h);
      if (lg.typ === 'windschief') { const lp = X.lotpunkteGeraden(g, h); return { typ: 'windschief', s: X.abstandGeraden(g, h), von: lp.F, nach: lp.G, lp }; }
      if (lg.typ === 'schneidend') return { typ: 'schneidend', s: X.sQ(Q(0)), punkt: lg.punkt };
      return { typ: lg.typ, s: X.abstandGeraden(g, h), von: S.q, nach: X.lotfussGerade(S.q, g) };
    }
    const E = E_(), F = F_(), r = X.lageEbenen(E, F); if (r.typ === 'schnitt') return { typ: 'schnitt', s: X.sQ(Q(0)), gerade: r.gerade };
    const A = X.aufpunkt(E); return { typ: r.typ, s: X.abstandPunktEbene(A, F), von: A, nach: X.lotfussEbene(A, F), A };
  }

  // ---------- Szene ----------
  function objekte() {
    if (fehlt()) return [];
    const o = [], r = modell();
    const lot = (a, b) => o.push({ t: 'strecke', a, b, farbe: 3, dick: true });
    if (S.modus === 'pe') { o.push({ t: 'ebene', n: S.n, d: S.d, name: 'E', farbe: 0 }, { t: 'punkt', p: S.a, name: 'P', farbe: 1 }); if (X.sVal(r.s) > 1e-9) { lot(r.von, r.nach); o.push({ t: 'punkt', p: r.F, name: 'F', farbe: 3 }); if (S.sp) o.push({ t: 'punkt', p: X.spiegelEbene(S.a, E_()), name: "P'", farbe: 4 }, { t: 'strecke', a: S.a, b: X.spiegelEbene(S.a, E_()), farbe: 4, gestrichelt: true }); } }
    else if (S.modus === 'pg') { o.push({ t: 'gerade', p: S.p, u: S.u, name: 'g', farbe: 0 }, { t: 'punkt', p: S.a, name: 'P', farbe: 1 }); if (X.sVal(r.s) > 1e-9) { lot(r.von, r.nach); o.push({ t: 'punkt', p: r.F, name: 'F', farbe: 3 }); } }
    else if (S.modus === 'gg') {
      o.push({ t: 'gerade', p: S.p, u: S.u, name: 'g', farbe: 0 }, { t: 'gerade', p: S.q, u: S.v, name: 'h', farbe: 1 });
      if (r.typ === 'windschief') { lot(r.von, r.nach); o.push({ t: 'punkt', p: r.von, name: 'F', farbe: 3 }, { t: 'punkt', p: r.nach, name: 'G', farbe: 3 }); }
      else if (r.typ === 'schneidend') o.push({ t: 'punkt', p: r.punkt, name: 'S', farbe: 3 });
      else if (r.typ === 'parallel') { lot(r.von, r.nach); o.push({ t: 'punkt', p: r.von, name: 'B', farbe: 1 }, { t: 'punkt', p: r.nach, name: 'F', farbe: 3 }); }
    } else {
      o.push({ t: 'ebene', n: S.n, d: S.d, name: 'E', farbe: 0 }, { t: 'ebene', n: S.m, d: S.e, name: 'F', farbe: 1 });
      if (r.typ === 'parallel') { lot(r.von, r.nach); o.push({ t: 'punkt', p: r.von, name: 'A', farbe: 0 }, { t: 'punkt', p: r.nach, name: 'B', farbe: 3 }); }
      else if (r.typ === 'schnitt') o.push({ t: 'gerade', p: r.gerade.p, u: r.gerade.u, name: 's', farbe: 3 });
    }
    return o;
  }

  // ---------- Rechnung ----------
  const zeile = t => `<p class="rz">$\\displaystyle ${t}$</p>`, hinweis = (t, ok) => `<p class="feedback ${ok ? 'ok' : ''}">${t}</p>`, ueb = t => `<h3>${t}</h3>`;
  const sq = v => `\\sqrt{${qt(X.betrag2(v))}}`, eT = E => X.ebeneKoordTex(E), ptx = (nm, v) => `${nm}${koord(v)}`;
  const mTex = m => `\\left(\\begin{array}{${'c'.repeat(m[0].length - 1)}|c}${m.map(r => r.map(qt).join('&')).join('\\\\')}\\end{array}\\right)`;
  function abstPE(L, H, P, E, nm = 'P', ebNm = 'E') {
    const z = X.qSub(X.dot(E.n, P), E.d), k = X.qDiv(z, X.dot(E.n, E.n)), F = X.lotfussEbene(P, E);
    H.push(ueb('Schritt 1: Abstandsformel (Hessesche Normalenform)'));
    L.push(`d=\\dfrac{|\\vec{n}\\circ\\overrightarrow{OP}-d_E|}{|\\vec{n}|}=\\dfrac{|${X.qTex(X.dot(E.n, P))}-${kl(E.d)}|}{${sq(E.n)}}=\\dfrac{${qt(X.qAbs(z))}}{${sq(E.n)}}=${dTex(X.abstandPunktEbene(P, E))}`);
    if (X.qNull(z)) { H.push(hinweis(`Der Punkt $${nm}$ erfüllt die Gleichung von $${ebNm}$: Er liegt <strong>in der Ebene</strong>, der Abstand ist 0.`, true)); return; }
    H.push(ueb('Schritt 2: Lotfußpunkt über die Lotgerade'));
    L.push(`l:\\ \\vec{x}=${tv(P)}+t\\cdot${tv(E.n)}`, `\\text{In }${ebNm}\\text{ einsetzen: }${X.qTex(X.dot(E.n, P))}+t\\cdot${X.qTex(X.dot(E.n, E.n))}=${qt(E.d)}\\ \\Rightarrow\\ t=${qt(X.qNeg(k))}`, `\\overrightarrow{OF}=${tv(P)}+${kl(X.qNeg(k))}\\cdot${tv(E.n)}=${tv(F)}\\quad\\Rightarrow\\quad F${koord(F)}`);
    H.push(hinweis(`Kontrolle: $|\\overrightarrow{${nm}F}|=|t|\\cdot|\\vec{n}|$ ergibt wieder denselben Abstand.`, true));
  }
  function abstPG(L, H, P, g, nm = 'P') {
    const pp = X.vSub(P, g.p), c = X.cross(g.u, pp), l = X.qDiv(X.dot(g.u, pp), X.dot(g.u, g.u)), F = X.lotfussGerade(P, g);
    H.push(ueb('Schritt 1: Abstand über das Kreuzprodukt'));
    L.push(`\\overrightarrow{OA}_${nm}-\\overrightarrow{OA}=${tv(pp)}`, `\\vec{u}\\times(\\overrightarrow{OA}_${nm}-\\overrightarrow{OA})=${tv(c)}`, `d=\\dfrac{|\\vec{u}\\times(\\overrightarrow{OA}_${nm}-\\overrightarrow{OA})|}{|\\vec{u}|}=\\dfrac{${sq(c)}}{${sq(g.u)}}=${dTex(X.abstandPunktGerade(P, g))}`);
    if (X.vNull(c)) { H.push(hinweis(`Das Kreuzprodukt ist der Nullvektor: Der Punkt liegt <strong>auf der Geraden</strong>, der Abstand ist 0.`, true)); return; }
    H.push(ueb('Schritt 2: Lotfußpunkt'));
    L.push(`\\lambda=\\dfrac{\\vec{u}\\circ(\\overrightarrow{OA}_${nm}-\\overrightarrow{OA})}{\\vec{u}\\circ\\vec{u}}=\\dfrac{${qt(X.dot(g.u, pp))}}{${qt(X.dot(g.u, g.u))}}=${qt(l)}`, `\\overrightarrow{OF}=${tv(g.p)}+${kl(l)}\\cdot${tv(g.u)}=${tv(F)}\\quad\\Rightarrow\\quad F${koord(F)}`);
    H.push(hinweis('Der Lotfußpunkt ist der Punkt der Geraden, für den der Verbindungsvektor zu $P$ senkrecht auf $\\vec{u}$ steht.', true));
  }
  function rechnung() {
    const A = [], L = { push: (...t) => t.forEach(x => A.push(zeile(x))) }, H = { push: (...t) => A.push(...t.filter(Boolean)) }; let fazit = ''; const f = fehlt();
    if (f) H.push(hinweis(f, false));
    else {
      const r = modell(), m = S.modus;
      if (m === 'pe') { L.push(`P${koord(S.a)},\\quad E:\\ ${eT(E_())}`); abstPE(L, H, S.a, E_()); if (S.sp && X.sVal(r.s) > 1e-9) { const sp = X.spiegelEbene(S.a, E_()); H.push(ueb('Spiegelpunkt')); L.push(`\\overrightarrow{OP'}=2\\cdot\\overrightarrow{OF}-\\overrightarrow{OP}=2\\cdot${tv(r.F)}-${tv(S.a)}=${tv(sp)}`); } fazit = `Der Abstand von $P$ und $E$ beträgt $d=${dTex(r.s)}$ LE.`; }
      else if (m === 'pg') { L.push(`P${koord(S.a)},\\quad g:\\ \\vec{x}=${tv(S.p)}+\\lambda\\cdot${tv(S.u)}`); abstPG(L, H, S.a, g_()); fazit = `Der Abstand von $P$ und $g$ beträgt $d=${dTex(r.s)}$ LE.`; }
      else if (m === 'gg') {
        const g = g_(), h = h_(); L.push(`g:\\ \\vec{x}=${tv(g.p)}+\\lambda\\cdot${tv(g.u)}\\qquad h:\\ \\vec{x}=${tv(h.p)}+\\mu\\cdot${tv(h.u)}`);
        if (r.typ === 'schneidend') { H.push(hinweis(`Die Geraden schneiden sich im Punkt $S${koord(r.punkt)}$. Der Abstand ist <strong>0</strong>. (Die Lage untersuchst du genauer in der Simulation „Lage zweier Geraden“.)`, true)); fazit = 'Die Geraden schneiden sich, der Abstand ist 0.'; }
        else if (r.typ === 'identisch') { H.push(hinweis('Die Geraden sind identisch, der Abstand ist 0.', true)); fazit = 'Die Geraden sind identisch, der Abstand ist 0.'; }
        else if (r.typ === 'parallel') { H.push(hinweis('Die Richtungsvektoren sind Vielfache: Die Geraden sind <strong>parallel</strong>. Der Abstand ist der Abstand des Aufpunkts $B$ von h zu $g$.', true)); abstPG(L, H, S.q, g, 'B'); fazit = `Die Geraden sind parallel mit dem Abstand $d=${dTex(r.s)}$ LE.`; }
        else {
          const c = X.cross(g.u, h.u), qp = X.vSub(h.p, g.p), lp = r.lp;
          H.push(hinweis('Die Richtungsvektoren sind keine Vielfachen und die Geraden schneiden sich nicht: Die Geraden sind <strong>windschief</strong>.', true), ueb('Schritt 1: Gemeinsame Senkrechte'));
          L.push(`\\vec{n}=\\vec{u}\\times\\vec{v}=${tv(c)}`, `\\overrightarrow{AB}=${tv(qp)}`, `d=\\dfrac{|\\overrightarrow{AB}\\circ\\vec{n}|}{|\\vec{n}|}=\\dfrac{|${qt(X.dot(qp, c))}|}{${sq(c)}}=${dTex(r.s)}`);
          H.push(ueb('Schritt 2: Fußpunkte der kürzesten Verbindung'), '<p class="muted">Die Verbindung $\\overrightarrow{FG}$ mit $F\\in g$, $G\\in h$ steht senkrecht auf $\\vec{u}$ und $\\vec{v}$. Das ergibt ein Gleichungssystem für $\\lambda$ und $\\mu$.</p>');
          L.push(`\\begin{aligned}\\vec{u}\\circ\\overrightarrow{FG}&=0\\\\\\vec{v}\\circ\\overrightarrow{FG}&=0\\end{aligned}\\quad\\Rightarrow\\quad${mTex(lp.M)}\\ \\longrightarrow\\ ${mTex(lp.gauss.m)}`, `\\lambda=${qt(lp.lambda)},\\ \\mu=${qt(lp.mu)}\\quad\\Rightarrow\\quad F${koord(lp.F)},\\ G${koord(lp.G)}`);
          H.push(hinweis('Kontrolle: $|\\overrightarrow{FG}|$ ergibt denselben Abstand wie die Formel.', true)); fazit = `Die Geraden sind windschief mit dem Abstand $d=${dTex(r.s)}$ LE.`;
        }
      } else {
        const E = E_(), F = F_(); L.push(`E:\\ ${eT(E)}\\qquad F:\\ ${eT(F)}`);
        if (r.typ === 'schnitt') { H.push(hinweis('Die Normalenvektoren sind keine Vielfachen: Die Ebenen schneiden sich in einer Geraden, der Abstand ist <strong>0</strong>.', true)); fazit = 'Die Ebenen schneiden sich, der Abstand ist 0.'; }
        else if (r.typ === 'identisch') { H.push(hinweis('Die Ebenen sind identisch, der Abstand ist 0.', true)); fazit = 'Die Ebenen sind identisch, der Abstand ist 0.'; }
        else { H.push(hinweis('Die Normalenvektoren sind Vielfache: Die Ebenen sind <strong>parallel</strong>. Wähle einen Punkt $A$ von $E$ und berechne seinen Abstand von $F$.', true)); L.push(`A${koord(r.A)}\\ \\text{liegt in }E`); abstPE(L, H, r.A, F, 'A', 'F'); fazit = `Die Ebenen sind parallel mit dem Abstand $d=${dTex(r.s)}$ LE.`; }
      }
    }
    $('ergebnis').innerHTML = S.hide ? '' : fazit; const inhalt = A.join('');
    $('rechnung').innerHTML = S.hide ? `<p class="muted">Rechne zuerst selbst und klappe dann die Lösung auf.</p><details><summary>Rechnung und Ergebnis anzeigen</summary><p class="readout">${fazit}</p>${inhalt}</details>` : inhalt;
    if (LernLab.mathe) { LernLab.mathe($('rechnung')); LernLab.mathe($('ergebnis')); }
  }

  // ---------- GeoGebra (Weg C) ----------
  function ggbBefehle() {
    if (fehlt()) { $('ggb').textContent = ''; return; }
    const G = X.ggb('de'), L = [], m = S.modus;
    if (m === 'pe') L.push(G.punkt('P', S.a), G.ebene('E', E_()), `d = ${G.cmd('abstand', 'P', 'E')}`);
    else if (m === 'pg') L.push(G.punkt('P', S.a), G.gerade('g', g_()), `d = ${G.cmd('abstand', 'P', 'g')}`);
    else if (m === 'gg') L.push(G.gerade('g', g_()), G.gerade('h', h_()).replace('λ', 'μ'), `d = ${G.cmd('abstand', 'g', 'h')}`);
    else L.push(G.ebene('E', E_()), G.ebene('F', F_()), `d = ${G.cmd('abstand', 'E', 'F')}`);
    $('ggb').textContent = L.join('\n');
  }

  // ---------- Adresse (Konfiguration teilen) ----------
  const vecP = s => { const t = String(s || '').split(','); if (t.length !== 3) return null; const v = t.map(X.parseZahl); return v.every(x => x && Math.abs(num(x)) <= MAX) ? v : null; };
  function speichern() {
    const u = new URL(location.href), p = u.searchParams; ['modus', ...KEYS, ...SKAL, 'sp'].forEach(k => p.delete(k)); p.set('modus', S.modus);
    SICHT[S.modus].forEach(k => p.set(k, KEYS.includes(k) ? S[k].map(qx).join(',') : qx(S[k]))); if (S.modus === 'pe' && S.sp) p.set('sp', '1');
    try { history.replaceState(null, '', u.pathname + '?' + p.toString().replace(/%2C/g, ',').replace(/%2F/g, '/') + u.hash); } catch (e) { /* z. B. bei file:// */ }
    document.querySelectorAll('.app-head').forEach(e => { e.dataset.url = location.href.split('#')[0]; });
  }
  LernLab.teilenUrl = () => location.href.split('#')[0];

  // ---------- Oberfläche ----------
  const feld = k => [...document.querySelectorAll(`#f-${k} input`)];
  const felderSchreiben = () => { KEYS.forEach(k => feld(k).forEach((e, i) => { e.value = qx(S[k][i]); e.removeAttribute('aria-invalid'); })); SKAL.forEach(k => { feld(k)[0].value = qx(S[k]); feld(k)[0].removeAttribute('aria-invalid'); }); };
  function sichtbar() {
    const z = SICHT[S.modus]; document.querySelectorAll('#modi [data-modus]').forEach(b => b.setAttribute('aria-pressed', b.dataset.modus === S.modus));
    $('f-a').hidden = !z.includes('a'); $('blockG').hidden = !z.includes('p'); $('blockH').hidden = !z.includes('q'); $('blockE').hidden = !z.includes('n'); $('blockF').hidden = !z.includes('m'); $('o-sp').hidden = S.modus !== 'pe';
    $('beispiele').innerHTML = BSP[S.modus].map(([n], i) => `<button class="btn ghost" type="button" data-bsp="${i}">${n}</button>`).join('');
    document.querySelectorAll('[data-bsp]').forEach(b => { b.onclick = () => { const w = BSP[S.modus][+b.dataset.bsp][1]; KEYS.forEach(k => { if (w[k]) S[k] = V(...w[k]); }); SKAL.forEach(k => { if (w[k] != null) S[k] = Q(w[k]); }); felderSchreiben(); aktual(); }; });
  }
  function aktual() { szene.setze(objekte()); rechnung(); ggbBefehle(); speichern(); }
  const pruefe = (e, setze) => { const r = X.parseZahl(e.value); if (r && Math.abs(num(r)) <= MAX) { setze(r); e.removeAttribute('aria-invalid'); $('feldFehler').textContent = 'Erlaubt sind ganze Zahlen, Brüche wie 3/4 und Dezimalzahlen wie −1,5 (Betrag höchstens 50).'; aktual(); } else { e.setAttribute('aria-invalid', 'true'); $('feldFehler').textContent = 'Das ist keine gültige Zahl (oder zu groß). Erlaubt: ganze Zahlen, Brüche wie 3/4, Dezimalzahlen wie −1,5.'; } };
  KEYS.forEach(k => feld(k).forEach((e, i) => { e.oninput = () => pruefe(e, r => { S[k][i] = r; }); }));
  SKAL.forEach(k => { const e = feld(k)[0]; e.oninput = () => pruefe(e, r => { S[k] = r; }); });
  document.querySelectorAll('#modi [data-modus]').forEach(b => { b.onclick = () => { S.modus = b.dataset.modus; sichtbar(); aktual(); }; });
  $('sp').onchange = e => { S.sp = e.target.checked; aktual(); }; $('hide').onchange = e => { S.hide = e.target.checked; rechnung(); };

  // Start: Werte aus der Adresse, sonst Beispiel
  { const p = new URLSearchParams(location.search); if (MODI.includes(p.get('modus'))) S.modus = p.get('modus'); KEYS.forEach(k => { const v = vecP(p.get(k)); if (v) S[k] = v; }); SKAL.forEach(k => { const v = X.parseZahl(p.get(k)); if (v && Math.abs(num(v)) <= MAX) S[k] = v; }); S.sp = p.get('sp') === '1'; $('sp').checked = S.sp; }
  felderSchreiben(); sichtbar(); aktual();
})();
