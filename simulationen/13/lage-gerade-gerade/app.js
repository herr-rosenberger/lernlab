(() => {
  const $ = id => document.getElementById(id), X = LernLab.vektor, Q = X.q, V = X.V, tv = X.vTex, qt = X.qTex, qx = X.qTxt;
  const MAX = 50, MODI = ['lage', 'param'], KEYS = ['p', 'u', 'q', 'v'];
  const kl = x => x[0] < 0 ? `(${qt(x)})` : qt(x), num = x => x[0] / x[1], nv = v => v.map(num), fmt = (v, d = 2) => String(+v.toFixed(d)).replace('.', ',');
  const S = { p: V(1, 0, 2), u: V(1, 2, -1), q: V(0, 1, 1), v: V(3, 3, -1), lam: Q(1), mu: Q(1), modus: 'lage', xy: false, hide: false };
  const szene = LernLab.raum3d.erzeuge($('szene'));
  const BSP = {
    lage: [['Schneidend', { p: [1, 0, 2], u: [1, 2, -1], q: [0, 1, 1], v: [3, 3, -1] }], ['Identisch', { p: [1, 2, 0], u: [2, 3, 2], q: [5, 8, 4], v: [-4, -6, -4] }], ['Echt parallel', { p: [1, 2, 0], u: [2, 3, 2], q: [0, 1, 3], v: [4, 6, 4] }],
      ['Windschief', { p: [1, 0, 1], u: [1, 1, 0], q: [0, 2, 2], v: [1, -1, 1] }], ['Senkrecht schneidend', { p: [0, 1, 2], u: [1, 0, 0], q: [2, 0, 2], v: [0, 1, 0] }]],
    param: [['Beispiel 1', { p: [1, 0, 2], u: [1, 2, -1], q: [0, 1, 0], v: [3, 3, -1] }], ['Beispiel 2', { p: [2, 1, 0], u: [1, 1, 1], q: [0, 3, 0], v: [2, 0, 1] }]]
  };
  const punktL = (g, l) => X.vAdd(g.p, X.vMul(l, g.u));
  const koord = v => `(${nv(v).map(x => fmt(x, 2).replace(',', '{,}')).join('\\,|\\,')})`;
  const gG = () => ({ p: S.p, u: S.u }), nullG = () => X.vNull(S.u) || X.vNull(S.v);

  // Parameter a: Q = (q₁ | q₂ | a). Die ersten beiden Zeilen des Gleichungssystems legen λ und μ fest, die dritte liefert a.
  function paramA() {
    const M = [0, 1].map(i => [S.u[i], X.qNeg(S.v[i]), X.qSub(S.q[i], S.p[i])]), r = X.gauss(M);
    if (r.typ !== 'eindeutig') return { ok: false, typ: r.typ, M, r };
    const [l, m] = r.loesung, a = X.qSub(X.qAdd(S.p[2], X.qMul(l, S.u[2])), X.qMul(m, S.v[2]));
    return { ok: true, lambda: l, mu: m, a, M, r, punkt: punktL(gG(), l) };
  }
  const hG = () => { if (S.modus === 'param') { const r = paramA(); return { p: r.ok ? [S.q[0], S.q[1], r.a] : S.q, u: S.v }; } return { p: S.q, u: S.v }; };

  // ---------- Szene ----------
  function objekte() {
    if (nullG()) return [];
    const g = gG(), h = hG(), lg = S.modus === 'param' ? (paramA().ok ? { typ: 'schneidend', punkt: paramA().punkt } : { typ: '?' }) : X.lageGeraden(g, h), o = [];
    o.push({ t: 'gerade', p: g.p, u: g.u, name: 'g', farbe: 0 }, { t: 'gerade', p: h.p, u: h.u, name: 'h', farbe: 1, gestrichelt: lg.typ === 'identisch' }, { t: 'punkt', p: g.p, name: 'P', farbe: 0 }, { t: 'punkt', p: h.p, name: 'Q', farbe: 1 });
    if (lg.typ === 'schneidend') o.push({ t: 'punkt', p: lg.punkt, name: 'S', farbe: 3 });
    if (S.xy) { const x = punktL(g, S.lam), y = punktL(h, S.mu); o.push({ t: 'strecke', a: x, b: y, farbe: 2, gestrichelt: true }, { t: 'punkt', p: x, name: 'X', farbe: 2 }, { t: 'punkt', p: y, name: 'Y', farbe: 4 }); }
    return o;
  }

  // ---------- Rechnung ----------
  const zeile = t => `<p class="rz">$\\displaystyle ${t}$</p>`, hinweis = (t, ok) => `<p class="feedback ${ok ? 'ok' : ''}">${t}</p>`, ueb = t => `<h3>${t}</h3>`;
  const mTex = m => `\\left(\\begin{array}{cc|c}${m.map(r => r.map(qt).join('&')).join('\\\\')}\\end{array}\\right)`;
  const gleichungen = (g, h, a) => `\\begin{aligned}${[0, 1, 2].map(i => `${qt(g.p[i])}+\\lambda\\cdot${kl(g.u[i])}&=${i === 2 && a ? 'a' : qt(h.p[i])}+\\mu\\cdot${kl(h.u[i])}`).join('\\\\')}\\end{aligned}`;
  const schritteHtml = r => r.schritte.length ? `<details><summary>Umformungsschritte anzeigen</summary><ol>${r.schritte.map(s => `<li>${s.text}: $\\displaystyle ${mTex(s.m)}$</li>`).join('')}</ol></details>` : '';

  function richtungen(L, H) {                                                             // Schritt 1: parallel?
    const u = S.u, v = S.v, i = v.findIndex(x => !X.qNull(x)), k = X.qDiv(u[i], v[i]);
    if (X.kollinear(u, v)) { L.push(`\\vec{u}=${kl(k)}\\cdot\\vec{v}:\\quad${tv(u)}=${kl(k)}\\cdot${tv(v)}`); H.push(hinweis('Die Richtungsvektoren sind <strong>Vielfache</strong> voneinander: Die Geraden sind parallel oder identisch.', true)); return true; }
    const j = [0, 1, 2].find(c => X.qCmp(u[c], X.qMul(k, v[c])) !== 0);
    L.push(`u_${i + 1}=${qt(k)}\\cdot v_${i + 1}\\ \\text{ mit }k=${qt(k)},\\quad\\text{aber}\\quad u_${j + 1}=${qt(u[j])}\\ne${qt(k)}\\cdot${kl(v[j])}=${qt(X.qMul(k, v[j]))}`);
    H.push(hinweis('Es gibt kein $k$ mit $\\vec{u}=k\\cdot\\vec{v}$: Die Richtungsvektoren sind <strong>keine Vielfachen</strong>, die Geraden sind nicht parallel. Sie schneiden sich oder sind windschief.', false)); return false;
  }
  function rechnungLage(L, H) {
    const g = gG(), h = hG(), lg = X.lageGeraden(g, h);
    L.push(`g:\\ \\vec{x}=${tv(g.p)}+\\lambda\\cdot${tv(g.u)}\\qquad h:\\ \\vec{x}=${tv(h.p)}+\\mu\\cdot${tv(h.u)}`);
    H.push(ueb('Schritt 1: Richtungsvektoren vergleichen'));
    if (richtungen(L, H)) {
      H.push(ueb('Schritt 2: Punktprobe mit dem Aufpunkt von h'));
      const ls = g.u.map((c, i) => X.qNull(c) ? null : X.qDiv(X.qSub(h.p[i], g.p[i]), c));
      L.push(`\\overrightarrow{OQ}=\\overrightarrow{OP}+\\lambda\\cdot\\vec{u}\\quad\\Rightarrow\\quad${tv(h.p)}=${tv(g.p)}+\\lambda\\cdot${tv(g.u)}`,
        `\\begin{aligned}${[0, 1, 2].map(i => `${qt(h.p[i])}&=${qt(g.p[i])}+\\lambda\\cdot${kl(g.u[i])}\\quad\\Rightarrow\\quad${ls[i] ? `\\lambda=${qt(ls[i])}` : `${qt(h.p[i])}=${qt(g.p[i])}\\ \\text{(${X.qCmp(h.p[i], g.p[i]) === 0 ? 'wahr' : 'falsch'})}`}`).join('\\\\')}\\end{aligned}`);
      H.push(lg.typ === 'identisch' ? hinweis(`$Q$ liegt auf $g$ (für $\\lambda=${qt(lg.lambda)}$): Die Geraden sind <strong>identisch</strong>.`, true) : hinweis('$Q$ liegt nicht auf $g$ (die Zeilen widersprechen sich): Die Geraden sind <strong>echt parallel</strong>, sie haben keinen gemeinsamen Punkt.', false));
    } else {
      H.push(ueb('Schritt 2: Gleichsetzen'));
      L.push(`\\overrightarrow{OP}+\\lambda\\cdot\\vec{u}=\\overrightarrow{OQ}+\\mu\\cdot\\vec{v}`, gleichungen(g, h), `\\lambda\\cdot\\vec{u}-\\mu\\cdot\\vec{v}=\\overrightarrow{PQ}`);
      H.push(ueb('Schritt 3: Gleichungssystem lösen'));
      L.push(`${mTex(lg.M)}\\ \\longrightarrow\\ ${mTex(lg.gauss.m)}`);
      H.push('<p class="muted">Spalten: $\\lambda$, $\\mu$, rechte Seite.</p>', schritteHtml(lg.gauss));
      if (lg.typ === 'schneidend') {
        L.push(`\\lambda=${qt(lg.lambda)},\\quad\\mu=${qt(lg.mu)}`, `\\text{Probe: }${tv(g.p)}+${kl(lg.lambda)}\\cdot${tv(g.u)}=${tv(lg.punkt)}=${tv(h.p)}+${kl(lg.mu)}\\cdot${tv(h.u)}`, `S${koord(lg.punkt)}`);
        H.push(hinweis('Das System hat <strong>genau eine Lösung</strong>: Die Geraden <strong>schneiden</strong> sich im Punkt $S$. Setze $\\lambda$ in $g$ (oder $\\mu$ in $h$) ein, um den Schnittpunkt zu erhalten.', true));
      } else {
        const w = lg.gauss.m.find(r => r.slice(0, 2).every(X.qNull) && !X.qNull(r[2]));
        L.push(`0\\cdot\\lambda+0\\cdot\\mu=${w ? qt(w[2]) : 'c'}\\ne0`);
        H.push(hinweis('Das System hat <strong>keine Lösung</strong> (Widerspruch). Die Geraden sind nicht parallel und haben keinen gemeinsamen Punkt: Sie sind <strong>windschief</strong>.', false));
      }
    }
    return lg.typ === 'identisch' ? 'Die Geraden sind identisch.' : lg.typ === 'parallel' ? 'Die Geraden sind echt parallel.' : lg.typ === 'schneidend' ? `Die Geraden schneiden sich im Punkt $S${koord(lg.punkt)}$.` : 'Die Geraden sind windschief.';
  }
  function rechnungParam(L, H) {
    const r = paramA(), g = gG(), mitA = { p: S.q, u: S.v };
    L.push(`g:\\ \\vec{x}=${tv(g.p)}+\\lambda\\cdot${tv(g.u)}\\qquad h:\\ \\vec{x}=\\begin{pmatrix}${qt(S.q[0])}\\\\${qt(S.q[1])}\\\\a\\end{pmatrix}+\\mu\\cdot${tv(S.v)}`);
    H.push(ueb('Schritt 1: Gleichsetzen'));
    L.push(`\\overrightarrow{OP}+\\lambda\\cdot\\vec{u}=\\overrightarrow{OQ}+\\mu\\cdot\\vec{v}`, gleichungen(g, mitA, true));
    H.push(ueb('Schritt 2: Die Zeilen I und II liefern λ und μ'));
    L.push(`\\lambda\\cdot\\vec{u}-\\mu\\cdot\\vec{v}=\\overrightarrow{PQ}\\ \\text{ (Zeilen I und II)}:\\quad${mTex(r.M)}${r.ok ? `\\ \\longrightarrow\\ ${mTex(r.r.m)}` : ''}`);
    if (!r.ok) { H.push(hinweis(r.typ === 'keine' ? 'Die ersten beiden Zeilen widersprechen sich: Für kein $a$ schneiden sich die Geraden.' : 'Die ersten beiden Zeilen legen $\\lambda$ und $\\mu$ nicht eindeutig fest (die Projektionen in die $x_1x_2$-Ebene sind parallel). Wähle andere Werte, damit die Aufgabe eindeutig lösbar ist.', false)); return 'Mit diesen Eingaben lässt sich $a$ nicht eindeutig bestimmen.'; }
    H.push(schritteHtml(r.r), ueb('Schritt 3: Die Zeile III liefert a'));
    L.push(`\\lambda=${qt(r.lambda)},\\quad\\mu=${qt(r.mu)}`, `${qt(S.p[2])}+${kl(r.lambda)}\\cdot${kl(S.u[2])}=a+${kl(r.mu)}\\cdot${kl(S.v[2])}\\ \\Rightarrow\\ a=${qt(r.a)}`, `S${koord(r.punkt)}`);
    H.push(hinweis(`Für $a=${qt(r.a)}$ schneiden sich $g$ und $h$ im Punkt $S$. Für jeden anderen Wert von $a$ sind die Geraden windschief, da sie nicht parallel sind.`, true));
    return `Für $a=${qt(r.a)}$ schneiden sich die Geraden im Punkt $S${koord(r.punkt)}$.`;
  }
  function rechnung() {
    const A = [], L = { push: (...t) => t.forEach(x => A.push(zeile(x))) }, H = { push: (...t) => A.push(...t.filter(Boolean)) }; let fazit = '';
    if (nullG()) H.push(hinweis('Ein Richtungsvektor darf nicht der Nullvektor sein, sonst gibt es keine Gerade.', false));
    else fazit = S.modus === 'param' ? rechnungParam(L, H) : rechnungLage(L, H);
    $('ergebnis').innerHTML = S.hide ? '' : fazit; const inhalt = A.join('');
    $('rechnung').innerHTML = S.hide ? `<p class="muted">Rechne zuerst selbst und klappe dann die Lösung auf.</p><details><summary>Rechnung und Ergebnis anzeigen</summary><p class="readout">${fazit}</p>${inhalt}</details>` : inhalt;
    if (LernLab.mathe) { LernLab.mathe($('rechnung')); LernLab.mathe($('ergebnis')); }
    const g = gG(), h = hG(); $('abstandXY').textContent = S.xy && !nullG() ? 'Abstand |XY| ≈ ' + fmt(Math.hypot(...nv(X.vSub(punktL(g, S.lam), punktL(h, S.mu)))), 2) + ' LE' : '';
  }

  // ---------- GeoGebra (Weg C) ----------
  function ggbBefehle() {
    if (nullG()) { $('ggb').textContent = ''; return; }
    const G = X.ggb('de'), g = gG(), h = hG(), L = [G.gerade('g', g), G.gerade('h', h).replace('λ', 'μ')];
    if (S.modus === 'param') { const r = paramA(); if (r.ok) L.push(`S = ${G.cmd('schneide', 'g', 'h')}`); }
    else { const lg = X.lageGeraden(g, h); if (lg.typ === 'schneidend') L.push(`S = ${G.cmd('schneide', 'g', 'h')}`); else L.push(`d = ${G.cmd('abstand', 'g', 'h')}`); }
    $('ggb').textContent = L.join('\n');
  }

  // ---------- Adresse (Konfiguration teilen) ----------
  const vecP = s => { const t = String(s || '').split(','); if (t.length !== 3) return null; const v = t.map(X.parseZahl); return v.every(x => x && Math.abs(num(x)) <= MAX) ? v : null; };
  function speichern() {
    const u = new URL(location.href), p = u.searchParams; ['modus', ...KEYS, 'l', 'm', 'xy'].forEach(k => p.delete(k)); p.set('modus', S.modus);
    KEYS.forEach(k => p.set(k, S[k].map(qx).join(','))); if (S.xy) { p.set('xy', '1'); p.set('l', qx(S.lam)); p.set('m', qx(S.mu)); }
    try { history.replaceState(null, '', u.pathname + '?' + p.toString().replace(/%2C/g, ',').replace(/%2F/g, '/') + u.hash); } catch (e) { /* z. B. bei file:// */ }
    document.querySelectorAll('.app-head').forEach(e => { e.dataset.url = location.href.split('#')[0]; });
  }
  LernLab.teilenUrl = () => location.href.split('#')[0];

  // ---------- Oberfläche ----------
  const feld = k => [...document.querySelectorAll(`#f-${k} input`)];
  function drittes() { const e = feld('q')[2]; if (S.modus === 'param') { e.disabled = true; e.value = 'a'; } else { e.disabled = false; e.value = qx(S.q[2]); } }
  const felderSchreiben = () => { KEYS.forEach(k => feld(k).forEach((e, i) => { e.value = qx(S[k][i]); e.removeAttribute('aria-invalid'); })); drittes(); };
  const slider = () => { $('lamR').value = num(S.lam); $('lamW').textContent = fmt(num(S.lam), 2); $('muR').value = num(S.mu); $('muW').textContent = fmt(num(S.mu), 2); };
  function sichtbar() {
    document.querySelectorAll('#modi [data-modus]').forEach(b => b.setAttribute('aria-pressed', b.dataset.modus === S.modus)); $('faktoren').hidden = !S.xy; drittes();
    $('beispiele').innerHTML = BSP[S.modus].map(([n], i) => `<button class="btn ghost" type="button" data-bsp="${i}">${n}</button>`).join('');
    document.querySelectorAll('[data-bsp]').forEach(b => { b.onclick = () => { const w = BSP[S.modus][+b.dataset.bsp][1]; KEYS.forEach(k => { if (w[k]) S[k] = V(...w[k]); }); felderSchreiben(); aktual(); }; });
  }
  function aktual() { szene.setze(objekte()); rechnung(); ggbBefehle(); speichern(); }
  KEYS.forEach(k => feld(k).forEach((e, i) => { e.oninput = () => { const r = X.parseZahl(e.value); if (r && Math.abs(num(r)) <= MAX) { S[k][i] = r; e.removeAttribute('aria-invalid'); $('feldFehler').textContent = 'Erlaubt sind ganze Zahlen, Brüche wie 3/4 und Dezimalzahlen wie −1,5 (Betrag höchstens 50).'; aktual(); } else { e.setAttribute('aria-invalid', 'true'); $('feldFehler').textContent = 'Das ist keine gültige Zahl (oder zu groß). Erlaubt: ganze Zahlen, Brüche wie 3/4, Dezimalzahlen wie −1,5.'; } }; }));
  $('lamR').oninput = e => { S.lam = Q(e.target.value); slider(); aktual(); }; $('muR').oninput = e => { S.mu = Q(e.target.value); slider(); aktual(); };
  document.querySelectorAll('#modi [data-modus]').forEach(b => { b.onclick = () => { S.modus = b.dataset.modus; sichtbar(); aktual(); }; });
  $('xy').onchange = e => { S.xy = e.target.checked; $('faktoren').hidden = !S.xy; aktual(); }; $('hide').onchange = e => { S.hide = e.target.checked; rechnung(); };

  // Start: Werte aus der Adresse, sonst Beispiel
  { const p = new URLSearchParams(location.search); if (MODI.includes(p.get('modus'))) S.modus = p.get('modus'); KEYS.forEach(k => { const v = vecP(p.get(k)); if (v) S[k] = v; });
    const l = X.parseZahl(p.get('l')), m = X.parseZahl(p.get('m')); if (l && Math.abs(num(l)) <= 3) S.lam = l; if (m && Math.abs(num(m)) <= 3) S.mu = m; S.xy = p.get('xy') === '1'; $('xy').checked = S.xy; }
  felderSchreiben(); slider(); sichtbar(); aktual();
})();
