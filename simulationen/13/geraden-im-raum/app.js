(() => {
  const $ = id => document.getElementById(id), X = LernLab.vektor, Q = X.q, V = X.V, tv = X.vTex, qt = X.qTex, qx = X.qTxt;
  const MAX = 50, MODI = ['param', 'punkt', 'zwei', 'spur'], FELDER = { param: ['p', 'u'], punkt: ['p', 'u', 'q'], zwei: ['a', 'b'], spur: ['p', 'u'] };
  const kl = x => x[0] < 0 ? `(${qt(x)})` : qt(x), num = x => x[0] / x[1], nv = v => v.map(num), fmt = (v, d = 2) => String(+v.toFixed(d)).replace('.', ',');
  const S = { p: V(1, -1, 2), u: V(2, 3, -1), q: V(3, 2, 1), a: V(1, 0, 0), b: V(3, 2, 4), lam: Q(1), modus: 'param', eb: false, hide: false };
  const szene = LernLab.raum3d.erzeuge($('szene'));
  const SUB = ['₁', '₂', '₃'], EB = [['x₂x₃', [1, 0, 0]], ['x₁x₃', [0, 1, 0]], ['x₁x₂', [0, 0, 1]]];
  const BSP = {
    param: [['Allgemein', { p: [1, -1, 2], u: [2, 3, -1], lam: 1 }], ['Durch den Ursprung', { p: [0, 0, 0], u: [1, 2, 1], lam: 1 }], ['Parallel zur x₃-Achse', { p: [2, 1, 0], u: [0, 0, 1], lam: 2 }], ['In der x₁x₂-Ebene', { p: [1, 0, 0], u: [1, 1, 0], lam: 1 }]],
    punkt: [['X liegt auf g', { p: [1, 2, 0], u: [2, 3, 2], q: [5, 8, 4] }], ['X liegt nicht auf g', { p: [1, 2, 0], u: [2, 3, 2], q: [5, 8, 5] }], ['Gerade mit u₂ = 0', { p: [1, 2, 3], u: [1, 0, 2], q: [3, 2, 7] }], ['u₂ = 0, Q daneben', { p: [1, 2, 3], u: [1, 0, 2], q: [3, 3, 7] }]],
    zwei: [['Beispiel', { a: [1, 0, 0], b: [3, 2, 4], lam: 0.5 }], ['Durch den Ursprung', { a: [0, 0, 0], b: [2, 3, 2], lam: 1.5 }], ['Parallel zur x₁-Achse', { a: [0, 1, 2], b: [3, 1, 2], lam: 0.25 }]],
    spur: [['Drei verschiedene Spurpunkte', { p: [2, 1, 4], u: [1, 1, -2] }], ['Parallel zur x₂x₃-Ebene', { p: [2, 0, 1], u: [0, 1, 1] }], ['Durch den Ursprung', { p: [0, 0, 0], u: [1, 2, 3] }], ['Parallel zur x₁-Achse', { p: [0, 1, 2], u: [1, 0, 0] }]]
  };
  const gerade = () => S.modus === 'zwei' ? { p: S.a, u: X.vSub(S.b, S.a) } : { p: S.p, u: S.u };
  const punktL = (g, l) => X.vAdd(g.p, X.vMul(l, g.u));
  const koord = v => `(${nv(v).map(x => fmt(x, 2).replace(',', '{,}')).join('\\,|\\,')})`;   // Punkt als TeX, Dezimalkomma geschützt

  // ---------- Szene ----------
  function objekte() {
    const g = gerade(), o = [], P = g.p, nullU = X.vNull(g.u);
    if (S.modus === 'spur' && S.eb) EB.forEach(([n, e], i) => o.push({ t: 'ebene', n: e, d: 0, farbe: 'var(--muted)' }));
    if (nullU) { o.push({ t: 'punkt', p: P, name: S.modus === 'zwei' ? 'A' : 'P', farbe: 1 }); return o; }
    o.push({ t: 'gerade', p: g.p, u: g.u, name: 'g', farbe: 0 });
    if (S.modus === 'param') { const x = punktL(g, S.lam); o.push({ t: 'punkt', p: P, name: 'P', farbe: 1 }, { t: 'vektor', von: P, nach: X.vAdd(P, g.u), name: 'u', farbe: 1, gestrichelt: true }, { t: 'punkt', p: x, name: 'X', farbe: 2 }); if (!X.qNull(S.lam)) o.push({ t: 'vektor', von: P, nach: x, farbe: 2, dick: true }); }
    else if (S.modus === 'punkt') { const l = X.punktAufGerade(S.q, g); o.push({ t: 'punkt', p: P, name: 'P', farbe: 1 }, { t: 'vektor', von: P, nach: X.vAdd(P, g.u), name: 'u', farbe: 1, gestrichelt: true }, { t: 'punkt', p: S.q, name: 'X', farbe: l !== null ? 3 : 4 }); }
    else if (S.modus === 'zwei') { const x = punktL(g, S.lam), m = punktL(g, [1, 2]); o.push({ t: 'strecke', a: S.a, b: S.b, farbe: 3, dick: true }, { t: 'punkt', p: S.a, name: 'A', farbe: 1 }, { t: 'punkt', p: S.b, name: 'B', farbe: 2 }, { t: 'punkt', p: m, name: 'M', farbe: 3 }, { t: 'punkt', p: x, name: 'X', farbe: 4 }); }
    else { o.push({ t: 'punkt', p: P, name: 'P', farbe: 1 }); X.spurpunkteGerade(g).forEach(s => o.push({ t: 'punkt', p: s.punkt, name: 'S' + s.ebene.replace('x', '').replace('x', ''), farbe: 3 })); }
    return o;
  }

  // ---------- Rechnung ----------
  const zeile = t => `<p class="rz">$\\displaystyle ${t}$</p>`, hinweis = (t, ok) => `<p class="feedback ${ok ? 'ok' : ''}">${t}</p>`;
  const gl = (v, nm, par) => `\\begin{aligned}${[0, 1, 2].map(i => `x_${i + 1}&=${qt(v.p[i])}+${par}\\cdot${kl(v.u[i])}`).join('\\\\')}\\end{aligned}`;
  function rechnung() {
    const g = gerade(), L = [], H = [], Pn = S.modus === 'zwei' ? 'a' : 'p';
    if (X.vNull(g.u)) H.push(hinweis(S.modus === 'zwei' ? 'A und B müssen verschiedene Punkte sein, sonst gibt es keine Gerade.' : 'Der Richtungsvektor darf nicht der Nullvektor sein, sonst gibt es keine Gerade.', false));
    else if (S.modus === 'param') {
      const x = punktL(g, S.lam), nz = g.u.map(X.qNull), z = nz.filter(Boolean).length;
      L.push(`g:\\ \\vec{x}=${tv(g.p)}+\\lambda\\cdot${tv(g.u)}`, gl(g, 'x', '\\lambda'), `\\lambda=${qt(S.lam)}:\\quad\\vec{x}=${tv(g.p)}+${kl(S.lam)}\\cdot${tv(g.u)}=${tv(x)}\\quad\\Rightarrow\\quad X${koord(x)}`);
      if (z === 2) H.push(hinweis(`Zwei Koordinaten von $\\vec{u}$ sind 0: Die Gerade ist <strong>parallel zur x${SUB[nz.findIndex(b => !b)]}-Achse</strong>.`, true));
      else if (z === 1) H.push(hinweis(`$u_${nz.findIndex(Boolean) + 1}=0$: Die Koordinate $x_${nz.findIndex(Boolean) + 1}$ bleibt konstant, die Gerade ist <strong>parallel zur ${EB[nz.findIndex(Boolean)][0]}-Ebene</strong>.`, true));
      if (X.punktAufGerade([[0, 1], [0, 1], [0, 1]], g) !== null) H.push(hinweis('Der Ursprung liegt auf $g$: Die Gerade verläuft <strong>durch den Ursprung</strong>.', true));
    } else if (S.modus === 'punkt') {
      const q = S.q, ls = g.u.map((c, i) => X.qNull(c) ? null : X.qDiv(X.qSub(q[i], g.p[i]), c)), erste = ls.find(Boolean);
      L.push(`\\overrightarrow{OX}=\\overrightarrow{OP}+\\lambda\\cdot\\vec{u}\\quad\\Rightarrow\\quad${tv(q)}=${tv(g.p)}+\\lambda\\cdot${tv(g.u)}`);
      L.push(`\\begin{aligned}${[0, 1, 2].map(i => `${qt(q[i])}&=${qt(g.p[i])}+\\lambda\\cdot${kl(g.u[i])}\\quad\\Rightarrow\\quad${ls[i] ? `\\lambda=${qt(ls[i])}` : `${qt(q[i])}=${qt(g.p[i])}\\ \\text{(${X.qCmp(q[i], g.p[i]) === 0 ? 'wahr' : 'falsch'})}`}`).join('\\\\')}\\end{aligned}`);
      const lam = X.punktAufGerade(q, g);
      if (lam !== null) { L.push(`\\text{Probe mit }\\lambda=${qt(lam)}:\\ ${tv(g.p)}+${kl(lam)}\\cdot${tv(g.u)}=${tv(q)}`); H.push(hinweis(`$X$ liegt <strong>auf</strong> $g$ (für $\\lambda=${qt(lam)}$).`, true)); }
      else { const versch = ls.filter(Boolean).some(x => X.qCmp(x, erste) !== 0); H.push(hinweis(versch ? `$X$ liegt <strong>nicht auf</strong> $g$: Die Gleichungen liefern verschiedene Werte für $\\lambda$. Es gäbe also keinen Parameter, der alle drei Koordinaten erfüllt.` : `$X$ liegt <strong>nicht auf</strong> $g$: Eine Gleichung ohne $\\lambda$ ist falsch (Widerspruch).`, false)); }
    } else if (S.modus === 'zwei') {
      const x = punktL(g, S.lam), m = punktL(g, [1, 2]);
      L.push(`\\vec{u}=\\overrightarrow{AB}=\\overrightarrow{OB}-\\overrightarrow{OA}=${tv(S.b)}-${tv(S.a)}=${tv(g.u)}`, `g:\\ \\vec{x}=${tv(S.a)}+\\lambda\\cdot${tv(g.u)}`, `\\lambda=0:\\ A,\\qquad\\lambda=1:\\ B,\\qquad\\lambda=\\tfrac12:\\ M${koord(m)}`, `\\lambda=${qt(S.lam)}:\\quad\\vec{x}=${tv(S.a)}+${kl(S.lam)}\\cdot${tv(g.u)}=${tv(x)}`);
      const l = num(S.lam);
      H.push(hinweis(l < 0 ? `$\\lambda<0$: $X$ liegt <strong>vor $A$</strong> auf der Verlängerung der Strecke.` : l === 0 ? '$\\lambda=0$: $X$ ist der Punkt $A$.' : l < 1 ? `$0<\\lambda<1$: $X$ liegt <strong>auf der Strecke $[AB]$</strong> und teilt sie im Verhältnis $\\lambda:(1-\\lambda)=${qt(S.lam)}:${qt(X.qSub([1, 1], S.lam))}$.` : l === 1 ? '$\\lambda=1$: $X$ ist der Punkt $B$.' : `$\\lambda>1$: $X$ liegt <strong>hinter $B$</strong> auf der Verlängerung der Strecke.`, l >= 0 && l <= 1));
    } else {
      for (let i = 0; i < 3; i++) {
        const j = [1, 2, 3].filter(k => k !== i + 1).join(''), c = g.u[i], nm = EB[i][0];
        if (!X.qNull(c)) { const l = X.qDiv(X.qNeg(g.p[i]), c), s = punktL(g, l); L.push(`x_${i + 1}=0:\\ ${qt(g.p[i])}+\\lambda\\cdot${kl(c)}=0\\ \\Rightarrow\\ \\lambda=${qt(l)}\\ \\Rightarrow\\ S_{${j}}${koord(s)}`); }
        else if (X.qNull(g.p[i])) H.push(hinweis(`$u_${i + 1}=0$ und $p_${i + 1}=0$: Die Gerade liegt <strong>ganz in der ${nm}-Ebene</strong> ($x_${i + 1}=0$). Jeder ihrer Punkte ist ein Spurpunkt.`, false));
        else H.push(hinweis(`$u_${i + 1}=0$ und $p_${i + 1}\\ne0$: Die Gerade ist <strong>parallel zur ${nm}-Ebene</strong> und hat dort keinen Spurpunkt.`, false));
      }
      const sp = X.spurpunkteGerade(g); if (sp.length === 3 && sp.every(s => X.vGleich(s.punkt, sp[0].punkt))) H.push(hinweis('Alle drei Spurpunkte fallen im Ursprung zusammen: Die Gerade geht durch den Ursprung.', true));
    }
    const inhalt = L.map(zeile).join('') + H.join('');
    $('rechnung').innerHTML = S.hide ? `<p class="muted">Rechne zuerst selbst und klappe dann die Lösung auf.</p><details><summary>Rechnung und Ergebnis anzeigen</summary>${inhalt}</details>` : inhalt;
    if (LernLab.mathe) LernLab.mathe($('rechnung'));
  }

  // ---------- GeoGebra (Weg C) ----------
  function ggbBefehle() {
    const G = X.ggb('de'), g = gerade(), L = [];
    if (S.modus === 'zwei') L.push(G.punkt('A', S.a), G.punkt('B', S.b), `g = ${G.cmd('gerade', 'A', 'B')}`, `M = ${G.cmd('mittelpunkt', 'A', 'B')}`, G.punkt('X', punktL(g, S.lam)));
    else { L.push(G.gerade('g', g)); if (S.modus === 'param') L.push(G.punkt('P', S.p), G.punkt('X', punktL(g, S.lam))); else if (S.modus === 'punkt') L.push(G.punkt('X', S.q), `d = ${G.cmd('abstand', 'X', 'g')}`); else L.push('E_1: x = 0', 'E_2: y = 0', 'E_3: z = 0', ...[1, 2, 3].map(i => `S_${i} = ${G.cmd('schneide', 'g', 'E_' + i)}`)); }
    $('ggb').textContent = L.join('\n');
  }

  // ---------- Adresse (Konfiguration teilen) ----------
  const vecP = s => { const t = String(s || '').split(','); if (t.length !== 3) return null; const v = t.map(X.parseZahl); return v.every(x => x && Math.abs(num(x)) <= MAX) ? v : null; };
  function speichern() {
    const u = new URL(location.href), p = u.searchParams; ['modus', 'p', 'u', 'q', 'a', 'b', 'l', 'eb'].forEach(k => p.delete(k)); p.set('modus', S.modus);
    FELDER[S.modus].forEach(k => p.set(k, S[k].map(qx).join(','))); if (S.modus === 'param' || S.modus === 'zwei') p.set('l', qx(S.lam)); if (S.modus === 'spur' && S.eb) p.set('eb', '1');
    try { history.replaceState(null, '', u.pathname + '?' + p.toString().replace(/%2C/g, ',').replace(/%2F/g, '/') + u.hash); } catch (e) { /* z. B. bei file:// */ }
    document.querySelectorAll('.app-head').forEach(e => { e.dataset.url = location.href.split('#')[0]; });
  }
  LernLab.teilenUrl = () => location.href.split('#')[0];

  // ---------- Oberfläche ----------
  const feld = k => [...document.querySelectorAll(`#f-${k} input`)];
  const felderSchreiben = () => ['p', 'u', 'q', 'a', 'b'].forEach(k => feld(k).forEach((e, i) => { e.value = qx(S[k][i]); e.removeAttribute('aria-invalid'); }));
  const slider = () => { $('lamR').value = num(S.lam); $('lamW').textContent = fmt(num(S.lam), 2); };
  function sichtbar() {
    document.querySelectorAll('#modi [data-modus]').forEach(b => b.setAttribute('aria-pressed', b.dataset.modus === S.modus));
    ['p', 'u', 'q', 'a', 'b'].forEach(k => { $('f-' + k).hidden = !FELDER[S.modus].includes(k); }); $('faktoren').hidden = !(S.modus === 'param' || S.modus === 'zwei'); $('o-eb').hidden = S.modus !== 'spur'; $('szenenHinweis').hidden = true;
    $('beispiele').innerHTML = BSP[S.modus].map(([n], i) => `<button class="btn ghost" type="button" data-bsp="${i}">${n}</button>`).join('');
    document.querySelectorAll('[data-bsp]').forEach(b => { b.onclick = () => { const w = BSP[S.modus][+b.dataset.bsp][1]; ['p', 'u', 'q', 'a', 'b'].forEach(k => { if (w[k]) S[k] = V(...w[k]); }); if (w.lam != null) S.lam = Q(w.lam); felderSchreiben(); slider(); aktual(); }; });
  }
  function aktual() { szene.setze(objekte()); rechnung(); ggbBefehle(); speichern(); }
  ['p', 'u', 'q', 'a', 'b'].forEach(k => feld(k).forEach((e, i) => { e.oninput = () => { const r = X.parseZahl(e.value); if (r && Math.abs(num(r)) <= MAX) { S[k][i] = r; e.removeAttribute('aria-invalid'); $('feldFehler').textContent = 'Erlaubt sind ganze Zahlen, Brüche wie 3/4 und Dezimalzahlen wie −1,5 (Betrag höchstens 50).'; aktual(); } else { e.setAttribute('aria-invalid', 'true'); $('feldFehler').textContent = 'Das ist keine gültige Zahl. Beispiele: 2, −1,5, 3/4 (Betrag höchstens 50).'; } }; }));
  $('lamR').oninput = e => { S.lam = Q(e.target.value); slider(); aktual(); };
  document.querySelectorAll('#modi [data-modus]').forEach(b => { b.onclick = () => { S.modus = b.dataset.modus; sichtbar(); aktual(); }; });
  $('eb').onchange = e => { S.eb = e.target.checked; aktual(); }; $('hide').onchange = e => { S.hide = e.target.checked; rechnung(); };

  // Start: Werte aus der Adresse, sonst Beispiel
  { const p = new URLSearchParams(location.search); if (MODI.includes(p.get('modus'))) S.modus = p.get('modus'); ['p', 'u', 'q', 'a', 'b'].forEach(k => { const v = vecP(p.get(k)); if (v) S[k] = v; });
    const l = X.parseZahl(p.get('l')); if (l && Math.abs(num(l)) <= 3) S.lam = l; S.eb = p.get('eb') === '1'; $('eb').checked = S.eb; }
  felderSchreiben(); slider(); sichtbar(); aktual();
})();
