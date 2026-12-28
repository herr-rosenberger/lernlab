(() => {
  const $ = id => document.getElementById(id), X = LernLab.vektor, Q = X.q, V = X.V, tv = X.vTex, qt = X.qTex, qx = X.qTxt;
  const MAX = 50, MODI = ['kg', 'ke', 'tp'], VEC = ['M', 'p', 'u', 'n', 'a'], SKAL = ['r', 'd'], SICHT = { kg: ['M', 'r', 'p', 'u'], ke: ['M', 'r', 'n', 'd'], tp: ['M', 'r', 'a'] };
  const kl = x => x[0] < 0 ? `(${qt(x)})` : qt(x), num = x => x[0] / x[1], nv = v => v.map(num), fmt = (v, d = 2) => String(+v.toFixed(d)).replace('.', ',');
  const S = { M: V(0, 0, 0), r: Q(3), p: V(0, 0, 0), u: V(1, 2, 2), n: V(0, 0, 1), d: Q(2), a: V(3, 4, 4), modus: 'kg', hide: false };
  const szene = LernLab.raum3d.erzeuge($('szene'));
  const BSP = {
    kg: [['Sekante durch M', { M: [0, 0, 0], r: 3, p: [0, 0, 0], u: [1, 2, 2] }], ['Sekante mit Wurzel', { M: [0, 0, 0], r: 3, p: [0, 0, 0], u: [1, 1, 1] }], ['Tangente', { M: [0, 0, 0], r: 5, p: [3, 4, 0], u: [-4, 3, 5] }], ['Passante', { M: [0, 0, 0], r: 3, p: [5, 0, 0], u: [0, 1, 1] }], ['Allgemeine Sekante', { M: [1, 2, 3], r: 4, p: [0, 1, 0], u: [1, 1, 2] }]],
    ke: [['Schnittkreis ganzzahlig', { M: [0, 0, 0], r: 5, n: [0, 0, 1], d: 3 }], ['Schräge Ebene', { M: [0, 0, 0], r: 5, n: [1, 2, 2], d: 6 }], ['Berührung', { M: [0, 0, 0], r: 5, n: [0, 0, 1], d: 5 }], ['Ebene außerhalb', { M: [0, 0, 0], r: 5, n: [0, 0, 1], d: 7 }]],
    tp: [['P auf der Kugel', { M: [1, 2, 3], r: 3, a: [3, 4, 4] }], ['Einfacher Fall', { M: [0, 0, 0], r: 5, a: [3, 4, 0] }], ['P innerhalb', { M: [0, 0, 0], r: 5, a: [1, 1, 1] }], ['P außerhalb', { M: [0, 0, 0], r: 5, a: [5, 5, 0] }]]
  };
  const K_ = () => X.Kugel(S.M, S.r), g_ = () => ({ p: S.p, u: S.u }), E_ = () => ({ n: S.n, d: S.d });
  const koord = v => `(${nv(v).map(x => fmt(x, 2).replace(',', '{,}')).join('\\,|\\,')})`;
  const koordN = v => `(${v.map(x => fmt(x, 2).replace(',', '{,}')).join('\\,|\\,')})`;
  const koordQ = v => `(${v.map(qt).join('\\,|\\,')})`;
  const fehlt = () => { if (qx(S.r)[0] === '-' || S.r[0] <= 0) return 'Der Radius muss größer als 0 sein.'; if (S.modus === 'kg' && X.vNull(S.u)) return 'Der Richtungsvektor darf nicht der Nullvektor sein, sonst gibt es keine Gerade.'; if (S.modus === 'ke' && X.vNull(S.n)) return 'Der Normalenvektor darf nicht der Nullvektor sein, sonst gibt es keine Ebene.'; return ''; };
  const dTex = s => { const w = X.sVal(s), ganz = Math.abs(w - Math.round(w)) < 1e-9; return ganz ? `${Math.round(w)}` : `${X.sTex(s)}\\approx${fmt(w, 2).replace(',', '{,}')}`; };

  function kreis(F, n, rho) {
    const f = nv(F), nn = nv(n), l = Math.hypot(...nn), e = nn.map(c => c / l), ax = e.map(Math.abs).indexOf(Math.min(...e.map(Math.abs))), h = [0, 0, 0]; h[ax] = 1;
    let a = [e[1] * h[2] - e[2] * h[1], e[2] * h[0] - e[0] * h[2], e[0] * h[1] - e[1] * h[0]]; const la = Math.hypot(...a); a = a.map(c => c / la);
    const b = [e[1] * a[2] - e[2] * a[1], e[2] * a[0] - e[0] * a[2], e[0] * a[1] - e[1] * a[0]];
    return Array.from({ length: 64 }, (_, i) => { const t = 2 * Math.PI * i / 64; return f.map((c, k) => c + rho * (Math.cos(t) * a[k] + Math.sin(t) * b[k])); });
  }

  function objekte() {
    if (fehlt()) return [];
    const K = K_(), o = [{ t: 'kugel', m: S.M, r: S.r, name: 'K', farbe: 0 }, { t: 'punkt', p: S.M, name: 'M', farbe: 0 }];
    if (S.modus === 'kg') {
      const g = g_(), r = X.kugelGerade(K, g); o.push({ t: 'gerade', p: S.p, u: S.u, name: 'g', farbe: 1 });
      if (r.typ !== 'keine') { const pk = r.exakt ? r.punkte : r.lamNum.map(l => nv(S.p).map((c, k) => c + l * num(S.u[k]))); pk.forEach((P, i) => o.push({ t: 'punkt', p: P, name: r.typ === 'beruehrt' ? 'B' : 'S' + (i + 1), farbe: 3 })); }
    } else if (S.modus === 'ke') {
      const E = E_(), r = X.kugelEbene(K, E); o.push({ t: 'ebene', n: S.n, d: S.d, name: 'E', farbe: 1 });
      if (r.typ === 'schnitt') { o.push({ t: 'polygon', punkte: kreis(r.F, S.n, Math.sqrt(num(r.rho2))), farbe: 3 }, { t: 'punkt', p: r.F, name: 'F', farbe: 3 }, { t: 'strecke', a: S.M, b: r.F, farbe: 3, gestrichelt: true }); }
      else if (r.typ === 'beruehrt') o.push({ t: 'punkt', p: r.F, name: 'B', farbe: 3 });
    } else {
      o.push({ t: 'punkt', p: S.a, name: 'P', farbe: 1 }); const l = X.lageKugelPunkt(K, S.a);
      if (l === 'auf') { const T = X.tangentialebene(K, S.a); o.push({ t: 'strecke', a: S.M, b: S.a, farbe: 3, gestrichelt: true }, { t: 'ebene', n: T.n, d: T.d, name: 'T', farbe: 1 }); }
      else o.push({ t: 'strecke', a: S.M, b: S.a, farbe: 3, gestrichelt: true });
    }
    return o;
  }

  const zeile = t => `<p class="rz">$\\displaystyle ${t}$</p>`, hinweis = (t, ok) => `<p class="feedback ${ok ? 'ok' : ''}">${t}</p>`, ueb = t => `<h3>${t}</h3>`;
  function rechnung() {
    const A = [], L = { push: (...t) => t.forEach(x => A.push(zeile(x))) }, H = { push: (...t) => A.push(...t.filter(Boolean)) }; let fazit = ''; const f = fehlt();
    if (f) H.push(hinweis(f, false));
    else {
      const K = K_(); L.push(`${X.kugelTex(K)}\\qquad M${koordQ(S.M)},\\ r=${qt(S.r)}`);
      if (S.modus === 'kg') {
        const g = g_(), r = X.kugelGerade(K, g), pm = X.vSub(S.p, S.M); L.push(`g:\\ \\vec{x}=${tv(S.p)}+\\lambda\\cdot${tv(S.u)}`);
        H.push(ueb('Schritt 1: Gerade in die Kugelgleichung einsetzen'), '<p class="muted">Der Punkt $X$ der Geraden liegt auf der Kugel, wenn $|\\overrightarrow{MX}|^2=r^2$ gilt. Mit $\\overrightarrow{MX}=\\overrightarrow{MP}+\\lambda\\vec{u}$ entsteht eine quadratische Gleichung in $\\lambda$.</p>');
        L.push(`\\overrightarrow{MP}=${tv(pm)}`, `\\left|\\overrightarrow{MP}+\\lambda\\vec{u}\\right|^2=r^2\\ \\Rightarrow\\ (\\vec{u}\\circ\\vec{u})\\,\\lambda^2+2\\,\\vec{u}\\circ\\overrightarrow{MP}\\,\\lambda+|\\overrightarrow{MP}|^2-r^2=0`, `${qt(r.a)}\\,\\lambda^2+${kl(r.b)}\\,\\lambda+${kl(r.c)}=0`);
        H.push(ueb('Schritt 2: Diskriminante'));
        L.push(`D=b^2-4ac=${kl(r.b)}^2-4\\cdot${kl(r.a)}\\cdot${kl(r.c)}=${qt(r.D)}`);
        if (r.typ === 'keine') { H.push(hinweis('$D<0$: Es gibt keine Lösung. Die Gerade verfehlt die Kugel (<strong>Passante</strong>).', true)); L.push(`\\text{Abstand von }M\\text{ und }g:\\ d=${dTex(r.d)}>r=${qt(S.r)}`); fazit = 'Die Gerade ist eine Passante: kein Schnittpunkt.'; }
        else if (r.typ === 'beruehrt') { H.push(hinweis('$D=0$: Genau eine Lösung. Die Gerade berührt die Kugel (<strong>Tangente</strong>).', true)); L.push(`\\lambda=-\\dfrac{b}{2a}=${qt(r.mitte)}`, `B${koordQ(r.punkte[0])}`); H.push(hinweis('Kontrolle: Der Radius $\\overrightarrow{MB}$ steht senkrecht auf $\\vec{u}$.', true)); fazit = `Die Gerade ist eine Tangente mit dem Berührpunkt $B${koordQ(r.punkte[0])}$.`; }
        else {
          H.push(hinweis('$D>0$: Zwei Lösungen. Die Gerade schneidet die Kugel in zwei Punkten (<strong>Sekante</strong>).', true));
          L.push(`\\lambda_{1,2}=\\dfrac{-b\\pm\\sqrt{D}}{2a}=${qt(r.mitte)}\\pm${X.sTex(r.off)}`);
          if (r.exakt) { L.push(`\\lambda_1=${qt(r.lambdas[0])},\\quad\\lambda_2=${qt(r.lambdas[1])}`, `S_1${koordQ(r.punkte[0])},\\quad S_2${koordQ(r.punkte[1])}`); fazit = `Die Gerade ist eine Sekante mit den Schnittpunkten $S_1${koordQ(r.punkte[0])}$ und $S_2${koordQ(r.punkte[1])}$.`; }
          else { const pk = r.lamNum.map(l => nv(S.p).map((c, k) => c + l * num(S.u[k]))); L.push(`\\lambda_1\\approx${fmt(r.lamNum[0]).replace(',', '{,}')},\\quad\\lambda_2\\approx${fmt(r.lamNum[1]).replace(',', '{,}')}`, `S_1\\approx${koordN(pk[0])},\\quad S_2\\approx${koordN(pk[1])}`); fazit = `Die Gerade ist eine Sekante, die Schnittpunkte haben Wurzelwerte: $S_1\\approx${koordN(pk[0])}$, $S_2\\approx${koordN(pk[1])}$.`; }
          L.push(`\\text{Länge der Sehne: }|\\overrightarrow{S_1S_2}|=|\\lambda_2-\\lambda_1|\\cdot|\\vec{u}|=${dTex(X.sMul(X.sMul(r.off, X.sQ(Q(2))), X.betrag(S.u)))}`);
        }
      } else if (S.modus === 'ke') {
        const E = E_(), r = X.kugelEbene(K, E); L.push(`E:\\ ${X.ebeneKoordTex(E)}`);
        H.push(ueb('Schritt 1: Abstand des Mittelpunkts von der Ebene'));
        L.push(`d=\\dfrac{|\\vec{n}\\circ\\overrightarrow{OM}-d_E|}{|\\vec{n}|}=\\dfrac{|${qt(X.dot(S.n, S.M))}-${kl(S.d)}|}{\\sqrt{${qt(X.betrag2(S.n))}}}=${dTex(r.d)}`);
        H.push(ueb('Schritt 2: Vergleich mit dem Radius'));
        if (r.typ === 'keine') { L.push(`d=${dTex(r.d)}>r=${qt(S.r)}`); H.push(hinweis('$d>r$: Die Ebene hat keinen Punkt mit der Kugel gemeinsam.', true)); fazit = 'Ebene und Kugel haben keinen gemeinsamen Punkt.'; }
        else if (r.typ === 'beruehrt') { L.push(`d=${dTex(r.d)}=r`); H.push(hinweis('$d=r$: Die Ebene berührt die Kugel. Der Berührpunkt ist der Lotfußpunkt von $M$.', true)); L.push(`B${koordQ(r.F)}`); fazit = `Die Ebene ist eine Tangentialebene mit dem Berührpunkt $B${koordQ(r.F)}$.`; }
        else {
          const rho = X.sqrtQ(r.rho2); L.push(`d=${dTex(r.d)}\\lt r=${qt(S.r)}`); H.push(hinweis('$d\\lt r$: Die Ebene schneidet die Kugel in einem <strong>Schnittkreis</strong>. Sein Mittelpunkt ist der Lotfußpunkt $F$ von $M$ auf $E$.', true));
          H.push(ueb('Schritt 3: Mittelpunkt und Radius des Schnittkreises'));
          L.push(`F=M+t\\,\\vec{n}:\\quad F${koordQ(r.F)}`, `\\rho=\\sqrt{r^2-d^2}=\\sqrt{${qt(K.r2)}-${qt(r.d2)}}=\\sqrt{${qt(r.rho2)}}=${dTex(rho)}`);
          fazit = `Schnittkreis mit dem Mittelpunkt $F${koordQ(r.F)}$ und dem Radius $\\rho=${dTex(rho)}$ LE.`;
        }
      } else {
        const l = X.lageKugelPunkt(K, S.a), pm = X.vSub(S.a, S.M); L.push(`P${koordQ(S.a)}`, `\\overrightarrow{MP}=${tv(pm)},\\quad |\\overrightarrow{MP}|^2=${qt(X.betrag2(pm))}\\quad\\text{(zum Vergleich: }r^2=${qt(K.r2)}\\text{)}`);
        if (l === 'auf') {
          const T = X.tangentialebene(K, S.a); H.push(hinweis('$P$ liegt <strong>auf der Kugel</strong>. Der Radius $\\overrightarrow{MP}$ steht senkrecht auf der Tangentialebene und ist deshalb ihr Normalenvektor.', true), ueb('Tangentialebene in P'));
          L.push(`T:\\ ${tv(pm)}\\circ\\left[\\vec{x}-${tv(S.a)}\\right]=0`, `T:\\ ${X.ebeneKoordTex(T)}`); fazit = `Die Tangentialebene in $P$ lautet $T:\\ ${X.ebeneKoordTex(T)}$.`;
        } else if (l === 'innen') { H.push(hinweis('$|\\overrightarrow{MP}|\\lt r$: $P$ liegt <strong>innerhalb</strong> der Kugel. Dort gibt es keine Tangentialebene.', true)); fazit = 'P liegt innerhalb der Kugel, es gibt keine Tangentialebene durch P.'; }
        else { H.push(hinweis('$|\\overrightarrow{MP}|>r$: $P$ liegt <strong>außerhalb</strong> der Kugel. Eine Tangentialebene in $P$ gibt es nicht, weil $P$ nicht auf der Kugel liegt. (Man kann aber Tangentialebenen durch $P$ an die Kugel legen.)', true)); fazit = 'P liegt außerhalb der Kugel, es gibt keine Tangentialebene in P.'; }
      }
    }
    $('ergebnis').innerHTML = S.hide ? '' : fazit; const inhalt = A.join('');
    $('rechnung').innerHTML = S.hide ? `<p class="muted">Rechne zuerst selbst und klappe dann die Lösung auf.</p><details><summary>Rechnung und Ergebnis anzeigen</summary><p class="readout">${fazit}</p>${inhalt}</details>` : inhalt;
    if (LernLab.mathe) { LernLab.mathe($('rechnung')); LernLab.mathe($('ergebnis')); }
  }

  function ggbBefehle() {
    if (fehlt()) { $('ggb').textContent = ''; return; }
    const G = X.ggb('de'), K = K_(), L = [G.punkt('M', S.M), G.kugel('K', S.M, K.r2)];
    if (S.modus === 'kg') L.push(G.gerade('g', g_()), `S = ${G.cmd('schneide', 'g', 'K')}`);
    else if (S.modus === 'ke') L.push(G.ebene('E', E_()), `k = ${G.cmd('schneide', 'E', 'K')}`);
    else { L.push(G.punkt('P', S.a)); if (X.lageKugelPunkt(K, S.a) === 'auf') L.push(`T = ${G.cmd('tangente', 'P', 'K')}`); }
    $('ggb').textContent = L.join('\n');
  }

  const vecP = s => { const t = String(s || '').split(','); if (t.length !== 3) return null; const v = t.map(X.parseZahl); return v.every(x => x && Math.abs(num(x)) <= MAX) ? v : null; };
  function speichern() {
    const u = new URL(location.href), p = u.searchParams; ['modus', ...VEC, ...SKAL].forEach(k => p.delete(k)); p.set('modus', S.modus);
    SICHT[S.modus].forEach(k => p.set(k, VEC.includes(k) ? S[k].map(qx).join(',') : qx(S[k])));
    try { history.replaceState(null, '', u.pathname + '?' + p.toString().replace(/%2C/g, ',').replace(/%2F/g, '/') + u.hash); } catch (e) { /* z. B. bei file:// */ }
    document.querySelectorAll('.app-head').forEach(e => { e.dataset.url = location.href.split('#')[0]; });
  }
  LernLab.teilenUrl = () => location.href.split('#')[0];

  const feld = k => [...document.querySelectorAll(`#f-${k} input`)];
  const felderSchreiben = () => { VEC.forEach(k => feld(k).forEach((e, i) => { e.value = qx(S[k][i]); e.removeAttribute('aria-invalid'); })); SKAL.forEach(k => { feld(k)[0].value = qx(S[k]); feld(k)[0].removeAttribute('aria-invalid'); }); };
  function sichtbar() {
    const z = SICHT[S.modus]; document.querySelectorAll('#modi [data-modus]').forEach(b => b.setAttribute('aria-pressed', b.dataset.modus === S.modus));
    $('blockG').hidden = !z.includes('p'); $('blockE').hidden = !z.includes('n'); $('blockP').hidden = !z.includes('a');
    $('beispiele').innerHTML = BSP[S.modus].map(([n], i) => `<button class="btn ghost" type="button" data-bsp="${i}">${n}</button>`).join('');
    document.querySelectorAll('[data-bsp]').forEach(b => { b.onclick = () => { const w = BSP[S.modus][+b.dataset.bsp][1]; VEC.forEach(k => { if (w[k]) S[k] = V(...w[k]); }); SKAL.forEach(k => { if (w[k] != null) S[k] = Q(w[k]); }); felderSchreiben(); aktual(); }; });
  }
  function aktual() { szene.setze(objekte()); rechnung(); ggbBefehle(); speichern(); }
  const pruefe = (e, setze) => { const r = X.parseZahl(e.value); if (r && Math.abs(num(r)) <= MAX) { setze(r); e.removeAttribute('aria-invalid'); $('feldFehler').textContent = 'Erlaubt sind ganze Zahlen, Brüche wie 3/4 und Dezimalzahlen wie −1,5 (Betrag höchstens 50).'; aktual(); } else { e.setAttribute('aria-invalid', 'true'); $('feldFehler').textContent = 'Das ist keine gültige Zahl (oder zu groß). Erlaubt: ganze Zahlen, Brüche wie 3/4, Dezimalzahlen wie −1,5.'; } };
  VEC.forEach(k => feld(k).forEach((e, i) => { e.oninput = () => pruefe(e, r => { S[k][i] = r; }); }));
  SKAL.forEach(k => { const e = feld(k)[0]; e.oninput = () => pruefe(e, r => { S[k] = r; }); });
  document.querySelectorAll('#modi [data-modus]').forEach(b => { b.onclick = () => { S.modus = b.dataset.modus; sichtbar(); aktual(); }; });
  $('hide').onchange = e => { S.hide = e.target.checked; rechnung(); };
  { const p = new URLSearchParams(location.search); if (MODI.includes(p.get('modus'))) S.modus = p.get('modus'); VEC.forEach(k => { const v = vecP(p.get(k)); if (v) S[k] = v; }); SKAL.forEach(k => { const v = X.parseZahl(p.get(k)); if (v && Math.abs(num(v)) <= MAX) S[k] = v; }); }
  felderSchreiben(); sichtbar(); aktual();
})();
