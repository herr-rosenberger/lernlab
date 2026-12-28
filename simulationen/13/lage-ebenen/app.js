(() => {
  const $ = id => document.getElementById(id), X = LernLab.vektor, Q = X.q, V = X.V, tv = X.vTex, qt = X.qTex, qx = X.qTxt;
  const MAX = 50, MODI = ['ge', 'ee'], KEYS = ['p', 'u', 'n', 'm'], SKAL = ['d', 'e'], SICHT = { ge: ['p', 'u', 'n', 'd'], ee: ['n', 'd', 'm', 'e'] };
  const kl = x => x[0] < 0 ? `(${qt(x)})` : qt(x), num = x => x[0] / x[1], nv = v => v.map(num), fmt = (v, d = 2) => String(+v.toFixed(d)).replace('.', ',');
  const S = { p: V(1, 1, 0), u: V(1, 0, 2), n: V(1, 2, 1), d: Q(6), m: V(1, -1, 0), e: Q(0), modus: 'ge', hide: false };
  const szene = LernLab.raum3d.erzeuge($('szene'));
  const BSP = {
    ge: [['Schneidend', { p: [1, 1, 0], u: [1, 0, 2], n: [1, 2, 1], d: 6 }], ['Parallel', { p: [1, 1, 0], u: [1, 0, -1], n: [1, 2, 1], d: 6 }], ['Gerade liegt in E', { p: [2, 2, 0], u: [1, 0, -1], n: [1, 2, 1], d: 6 }], ['Senkrecht', { p: [1, 1, 0], u: [0, 0, 1], n: [0, 0, 1], d: 2 }], ['Gerade mit Bruch als Lösung', { p: [0, 1, 2], u: [2, 1, 1], n: [1, 1, 3], d: 4 }]],
    ee: [['Schneidend', { n: [1, 1, 1], d: 4, m: [1, -1, 0], e: 0 }], ['Allgemein', { n: [2, -1, 1], d: 4, m: [1, 1, -1], e: 2 }], ['Echt parallel', { n: [1, 2, -1], d: 2, m: [2, 4, -2], e: 8 }], ['Identisch', { n: [1, 2, -1], d: 2, m: [2, 4, -2], e: 4 }], ['Mit Koordinatenebene', { n: [0, 0, 1], d: 0, m: [1, 1, 0], e: 2 }]]
  };
  const punktL = (g, l) => X.vAdd(g.p, X.vMul(l, g.u));
  const koord = v => `(${nv(v).map(x => fmt(x, 2).replace(',', '{,}')).join('\\,|\\,')})`;
  const gG = () => ({ p: S.p, u: S.u }), EE = () => ({ n: S.n, d: S.d }), FF = () => ({ n: S.m, d: S.e });
  const fehlt = () => S.modus === 'ge' ? (X.vNull(S.u) ? 'Der Richtungsvektor darf nicht der Nullvektor sein, sonst gibt es keine Gerade.' : X.vNull(S.n) ? 'Der Normalenvektor n darf nicht der Nullvektor sein, sonst gibt es keine Ebene.' : '')
    : (X.vNull(S.n) || X.vNull(S.m) ? 'Die Normalenvektoren dürfen nicht der Nullvektor sein, sonst gibt es keine Ebene.' : '');

  // ---------- Szene ----------
  function objekte() {
    if (fehlt()) return [];
    const o = [], E = EE();
    if (S.modus === 'ge') {
      const g = gG(), r = X.schnittGeradeEbene(g, E);
      o.push({ t: 'ebene', n: E.n, d: E.d, name: 'E', farbe: 0 }, { t: 'gerade', p: g.p, u: g.u, name: 'g', farbe: 1, dick: r.typ === 'enthalten' }, { t: 'punkt', p: g.p, name: 'P', farbe: 1 });
      if (r.typ === 'schnitt') o.push({ t: 'punkt', p: r.punkt, name: 'S', farbe: 3 });
    } else {
      const F = FF(), r = X.lageEbenen(E, F);
      o.push({ t: 'ebene', n: E.n, d: E.d, name: 'E', farbe: 0 }, { t: 'ebene', n: F.n, d: F.d, name: 'F', farbe: 1 });
      if (r.typ === 'schnitt') o.push({ t: 'gerade', p: r.gerade.p, u: r.gerade.u, name: 's', farbe: 3, dick: true });
    }
    return o;
  }

  // ---------- Rechnung ----------
  const zeile = t => `<p class="rz">$\\displaystyle ${t}$</p>`, hinweis = (t, ok) => `<p class="feedback ${ok ? 'ok' : ''}">${t}</p>`, ueb = t => `<h3>${t}</h3>`;
  const mTex = m => `\\left(\\begin{array}{${'c'.repeat(m[0].length - 1)}|c}${m.map(r => r.map(qt).join('&')).join('\\\\')}\\end{array}\\right)`;
  const schritteHtml = r => r.schritte.length ? `<details><summary>Umformungsschritte anzeigen</summary><ol>${r.schritte.map(s => `<li>${s.text}: $\\displaystyle ${mTex(s.m)}$</li>`).join('')}</ol></details>` : '';
  const eT = E => X.ebeneKoordTex(E);

  function rechnungGE(L, H) {
    const g = gG(), E = EE(), r = X.schnittGeradeEbene(g, E), a = X.dot(E.n, g.p), b = X.dot(E.n, g.u);
    L.push(`g:\\ \\vec{x}=${tv(g.p)}+\\lambda\\cdot${tv(g.u)}\\qquad E:\\ ${eT(E)}`);
    H.push(ueb('Schritt 1: Die Gerade in die Ebenengleichung einsetzen'));
    L.push(`\\begin{aligned}${[0, 1, 2].map(i => `x_${i + 1}&=${qt(g.p[i])}+\\lambda\\cdot${kl(g.u[i])}`).join('\\\\')}\\end{aligned}`,
      [0, 1, 2].filter(i => !X.qNull(E.n[i])).map(i => `${kl(E.n[i])}\\cdot\\left(${qt(g.p[i])}+\\lambda\\cdot${kl(g.u[i])}\\right)`).join('+') + `=${qt(E.d)}`);
    H.push(ueb('Schritt 2: Zusammenfassen'));
    L.push(`\\underbrace{${qt(a)}}_{\\vec{n}\\circ\\overrightarrow{OP}}+\\lambda\\cdot\\underbrace{${kl(b)}}_{\\vec{n}\\circ\\vec{u}}=${qt(E.d)}`);
    if (r.typ === 'schnitt') {
      H.push(ueb('Schritt 3: Nach λ auflösen und einsetzen'));
      L.push(`\\lambda=\\frac{${qt(E.d)}-${kl(a)}}{${qt(b)}}=${qt(r.lambda)}`, `\\vec{s}=${tv(g.p)}+${kl(r.lambda)}\\cdot${tv(g.u)}=${tv(r.punkt)}\\quad\\Rightarrow\\quad S${koord(r.punkt)}`);
      H.push(hinweis('Die Gleichung hat <strong>genau eine Lösung</strong> für $\\lambda$: Die Gerade <strong>schneidet</strong> die Ebene im Punkt $S$.' + (X.kollinear(g.u, E.n) ? ' Weil $\\vec{u}$ ein Vielfaches von $\\vec{n}$ ist, steht $g$ sogar <strong>senkrecht</strong> auf $E$.' : ''), true));
    } else {
      H.push(ueb('Schritt 3: Die Gleichung ohne λ prüfen'));
      L.push(`${qt(a)}+\\lambda\\cdot0=${qt(E.d)}\\quad\\Rightarrow\\quad${qt(a)}=${qt(E.d)}\\ \\text{(${r.typ === 'enthalten' ? 'wahr' : 'falsch'})}`);
      H.push(r.typ === 'enthalten' ? hinweis('Die Gleichung ist für <strong>jedes</strong> $\\lambda$ erfüllt: Die Gerade <strong>liegt in der Ebene</strong>.', true) : hinweis('Die Gleichung ist ein <strong>Widerspruch</strong>: Die Gerade ist <strong>echt parallel</strong> zur Ebene, es gibt keinen gemeinsamen Punkt.', false));
      H.push('<p class="muted">Merke: $\\vec{n}\\circ\\vec{u}=0$ heißt, dass $\\vec{u}$ senkrecht auf dem Normalenvektor steht, also in der Ebene (oder parallel dazu) verläuft.</p>');
    }
    return r.typ === 'schnitt' ? `Die Gerade schneidet die Ebene im Punkt $S${koord(r.punkt)}$.` : r.typ === 'enthalten' ? 'Die Gerade liegt in der Ebene.' : 'Die Gerade ist echt parallel zur Ebene.';
  }
  function rechnungEE(L, H) {
    const E = EE(), F = FF(), r = X.lageEbenen(E, F);
    L.push(`E:\\ ${eT(E)}\\qquad F:\\ ${eT(F)}`);
    H.push(ueb('Schritt 1: Normalenvektoren vergleichen'));
    const i = E.n.findIndex(x => !X.qNull(x)), k = X.qDiv(F.n[i], E.n[i]);
    if (r.typ !== 'schnitt') {
      L.push(`\\vec{m}=${kl(k)}\\cdot\\vec{n}:\\quad${tv(F.n)}=${kl(k)}\\cdot${tv(E.n)}`);
      H.push(hinweis('Die Normalenvektoren sind <strong>Vielfache</strong> voneinander: Die Ebenen sind parallel oder identisch.', true), ueb('Schritt 2: Rechte Seiten vergleichen'));
      L.push(`${kl(k)}\\cdot d=${kl(k)}\\cdot${qt(E.d)}=${qt(X.qMul(k, E.d))}\\quad\\text{und}\\quad e=${qt(F.d)}`);
      H.push(r.typ === 'identisch' ? hinweis('Es gilt $k\\cdot d=e$: Die Gleichung von $F$ entsteht aus der von $E$ durch Multiplikation mit $k$. Die Ebenen sind <strong>identisch</strong>.', true) : hinweis('Es gilt $k\\cdot d\\ne e$: Die Ebenen haben denselben Normalenvektor, aber verschiedene Abstände vom Ursprung. Sie sind <strong>echt parallel</strong>.', false));
    } else {
      const j = [0, 1, 2].find(c => X.qCmp(F.n[c], X.qMul(k, E.n[c])) !== 0);
      L.push(`m_${i + 1}=${qt(k)}\\cdot n_${i + 1}\\ \\text{ mit }k=${qt(k)},\\quad\\text{aber}\\quad m_${j + 1}=${qt(F.n[j])}\\ne${qt(k)}\\cdot${kl(E.n[j])}=${qt(X.qMul(k, E.n[j]))}`);
      H.push(hinweis('Die Normalenvektoren sind <strong>keine Vielfachen</strong>: Die Ebenen sind nicht parallel und schneiden sich in einer Geraden.', false), ueb('Schritt 2: Gleichungssystem lösen'));
      L.push(`\\begin{aligned}${eT(E).replace('=', '&=')}\\\\${eT(F).replace('=', '&=')}\\end{aligned}`, `${mTex(r.M)}\\ \\longrightarrow\\ ${mTex(r.gauss.m)}`);
      H.push('<p class="muted">Zwei Gleichungen, drei Unbekannte: Eine Unbekannte bleibt frei. Sie wird als Parameter gewählt.</p>', schritteHtml(r.gauss), ueb('Schritt 3: Schnittgerade angeben'));
      const t = r.frei + 1, rch = r.gauss.richtungen[0];
      L.push(`x_${t}=t\\quad\\Rightarrow\\quad\\vec{x}=${tv(r.gauss.partikulaer)}+t\\cdot${tv(rch)}`);
      if (!X.vGleich(rch, r.gerade.u)) L.push(`\\text{mit gekürztem Richtungsvektor:}\\quad s:\\ \\vec{x}=${tv(r.gerade.p)}+\\lambda\\cdot${tv(r.gerade.u)}`);
      L.push(`\\text{Kontrolle: }\\vec{n}\\times\\vec{m}=${tv(X.cross(E.n, F.n))}\\ \\text{ist ein Vielfaches von }\\ ${tv(r.gerade.u)}`);
      H.push(hinweis('Die <strong>Schnittgerade</strong> $s$ liegt in beiden Ebenen. Ihr Richtungsvektor steht senkrecht auf $\\vec{n}$ und $\\vec{m}$, ist also ein Vielfaches von $\\vec{n}\\times\\vec{m}$.', true));
    }
    return r.typ === 'identisch' ? 'Die Ebenen sind identisch.' : r.typ === 'parallel' ? 'Die Ebenen sind echt parallel.' : `Die Ebenen schneiden sich in der Geraden $s:\\ \\vec{x}=${tv(r.gerade.p)}+\\lambda\\cdot${tv(r.gerade.u)}$.`;
  }
  function rechnung() {
    const A = [], L = { push: (...t) => t.forEach(x => A.push(zeile(x))) }, H = { push: (...t) => A.push(...t.filter(Boolean)) }; let fazit = '';
    const f = fehlt(); if (f) H.push(hinweis(f, false)); else fazit = S.modus === 'ge' ? rechnungGE(L, H) : rechnungEE(L, H);
    $('ergebnis').innerHTML = S.hide ? '' : fazit; const inhalt = A.join('');
    $('rechnung').innerHTML = S.hide ? `<p class="muted">Rechne zuerst selbst und klappe dann die Lösung auf.</p><details><summary>Rechnung und Ergebnis anzeigen</summary><p class="readout">${fazit}</p>${inhalt}</details>` : inhalt;
    if (LernLab.mathe) { LernLab.mathe($('rechnung')); LernLab.mathe($('ergebnis')); }
  }

  // ---------- GeoGebra (Weg C) ----------
  function ggbBefehle() {
    if (fehlt()) { $('ggb').textContent = ''; return; }
    const G = X.ggb('de'), L = [];
    if (S.modus === 'ge') { L.push(G.gerade('g', gG()), G.ebene('E', EE())); if (X.schnittGeradeEbene(gG(), EE()).typ === 'schnitt') L.push(`S = ${G.cmd('schneide', 'g', 'E')}`); }
    else { L.push(G.ebene('E', EE()), G.ebene('F', FF())); if (X.lageEbenen(EE(), FF()).typ === 'schnitt') L.push(`s = ${G.cmd('schneide', 'E', 'F')}`); }
    $('ggb').textContent = L.join('\n');
  }

  // ---------- Adresse (Konfiguration teilen) ----------
  const vecP = s => { const t = String(s || '').split(','); if (t.length !== 3) return null; const v = t.map(X.parseZahl); return v.every(x => x && Math.abs(num(x)) <= MAX) ? v : null; };
  function speichern() {
    const u = new URL(location.href), p = u.searchParams; ['modus', ...KEYS, ...SKAL].forEach(k => p.delete(k)); p.set('modus', S.modus);
    SICHT[S.modus].forEach(k => p.set(k, KEYS.includes(k) ? S[k].map(qx).join(',') : qx(S[k])));
    try { history.replaceState(null, '', u.pathname + '?' + p.toString().replace(/%2C/g, ',').replace(/%2F/g, '/') + u.hash); } catch (e) { /* z. B. bei file:// */ }
    document.querySelectorAll('.app-head').forEach(e => { e.dataset.url = location.href.split('#')[0]; });
  }
  LernLab.teilenUrl = () => location.href.split('#')[0];

  // ---------- Oberfläche ----------
  const feld = k => [...document.querySelectorAll(`#f-${k} input`)];
  const felderSchreiben = () => { KEYS.forEach(k => feld(k).forEach((e, i) => { e.value = qx(S[k][i]); e.removeAttribute('aria-invalid'); })); SKAL.forEach(k => { feld(k)[0].value = qx(S[k]); feld(k)[0].removeAttribute('aria-invalid'); }); };
  function sichtbar() {
    document.querySelectorAll('#modi [data-modus]').forEach(b => b.setAttribute('aria-pressed', b.dataset.modus === S.modus));
    $('blockG').hidden = S.modus !== 'ge'; $('blockF').hidden = S.modus !== 'ee';
    $('beispiele').innerHTML = BSP[S.modus].map(([n], i) => `<button class="btn ghost" type="button" data-bsp="${i}">${n}</button>`).join('');
    document.querySelectorAll('[data-bsp]').forEach(b => { b.onclick = () => { const w = BSP[S.modus][+b.dataset.bsp][1]; KEYS.forEach(k => { if (w[k]) S[k] = V(...w[k]); }); SKAL.forEach(k => { if (w[k] != null) S[k] = Q(w[k]); }); felderSchreiben(); aktual(); }; });
  }
  function aktual() { szene.setze(objekte()); rechnung(); ggbBefehle(); speichern(); }
  const pruefe = (e, setze) => { const r = X.parseZahl(e.value); if (r && Math.abs(num(r)) <= MAX) { setze(r); e.removeAttribute('aria-invalid'); $('feldFehler').textContent = 'Erlaubt sind ganze Zahlen, Brüche wie 3/4 und Dezimalzahlen wie −1,5 (Betrag höchstens 50).'; aktual(); } else { e.setAttribute('aria-invalid', 'true'); $('feldFehler').textContent = 'Das ist keine gültige Zahl (oder zu groß). Erlaubt: ganze Zahlen, Brüche wie 3/4, Dezimalzahlen wie −1,5.'; } };
  KEYS.forEach(k => feld(k).forEach((e, i) => { e.oninput = () => pruefe(e, r => { S[k][i] = r; }); }));
  SKAL.forEach(k => { const e = feld(k)[0]; e.oninput = () => pruefe(e, r => { S[k] = r; }); });
  document.querySelectorAll('#modi [data-modus]').forEach(b => { b.onclick = () => { S.modus = b.dataset.modus; sichtbar(); aktual(); }; });
  $('hide').onchange = e => { S.hide = e.target.checked; rechnung(); };

  // Start: Werte aus der Adresse, sonst Beispiel
  { const p = new URLSearchParams(location.search); if (MODI.includes(p.get('modus'))) S.modus = p.get('modus'); KEYS.forEach(k => { const v = vecP(p.get(k)); if (v) S[k] = v; }); SKAL.forEach(k => { const v = X.parseZahl(p.get(k)); if (v && Math.abs(num(v)) <= MAX) S[k] = v; }); }
  felderSchreiben(); sichtbar(); aktual();
})();
