(() => {
  const $ = id => document.getElementById(id), X = LernLab.vektor, Q = X.q, qt = X.qTex, qx = X.qTxt, tv = X.vTex;
  const MAX = 50, ROM = ['I', 'II', 'III', 'IV'], PAR = ['t', 's', 'r'], num = x => x[0] / x[1];
  const S = { m: 3, n: 3, A: [], hist: [], modus: 'selbst', hide: false };
  const szene = LernLab.raum3d.erzeuge($('szene'));
  const BSP = [
    ['Genau eine Lösung', [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]]], ['Zeilentausch nötig', [[0, 2, 1, 7], [1, 1, 1, 6], [1, -1, 2, 5]]],
    ['Keine Lösung', [[1, 1, 1, 1], [1, 1, 1, 2], [1, -1, 0, 0]]], ['Unendlich viele (Gerade)', [[1, 1, 1, 3], [1, -1, 0, 0], [2, 0, 1, 3]]],
    ['Zwei Ebenen', [[1, 2, -1, 3], [2, -1, 1, 1]]], ['Dieselbe Ebene', [[1, 1, 1, 3], [2, 2, 2, 6]]], ['Zwei Geraden', [[1, 1, 5], [1, -1, 1]]],
    ['Vier Unbekannte', [[1, 1, 1, 1, 10], [1, -1, 1, -1, -2], [1, 1, -1, -1, 0]]]
  ];
  const mTex = (M, n) => `\\left(\\begin{array}{${'c'.repeat(n)}|c}${M.map(r => r.map(qt).join('&')).join('\\\\')}\\end{array}\\right)`;
  const kopie = M => M.map(r => r.map(x => x.slice()));
  const eqTex = (r, n) => { let s = ''; for (let j = 0; j < n; j++) { if (X.qNull(r[j])) continue; const a = X.qAbs(r[j]), eins = a[0] === 1 && a[1] === 1; s += (r[j][0] < 0 ? '-' : (s ? '+' : '')) + (eins ? '' : qt(a)) + `x_{${j + 1}}`; } return `${s || '0'}=${qt(r[n])}`; };
  const sysTex = (M, n) => `\\begin{array}{rl}${M.map((r, i) => `\\text{${ROM[i]}}&\\ ${eqTex(r, n)}`).join('\\\\')}\\end{array}`;
  const aktuell = () => S.hist.length ? S.hist[S.hist.length - 1].m : S.A;
  const zeile = t => `<p class="rz">$\\displaystyle ${t}$</p>`, hinweis = (t, ok) => `<p class="feedback ${ok ? 'ok' : ''}">${t}</p>`;

  function loesung(M, n) {
    const r = X.gauss(kopie(M), n), L = [];
    if (r.typ === 'keine') { const i = r.m.findIndex(z => z.slice(0, n).every(X.qNull) && !X.qNull(z[n])); L.push(hinweis(`Zeile ${ROM[i]} lautet $0=${qt(r.m[i][n])}$. Das ist ein Widerspruch: Das System hat <strong>keine Lösung</strong>.`, true)); }
    else if (r.typ === 'eindeutig') L.push(hinweis('Jede Unbekannte hat eine Stufe (Pivot): Das System hat <strong>genau eine Lösung</strong>.', true), zeile(r.loesung.map((v, j) => `x_{${j + 1}}=${qt(v)}`).join(',\\quad ')), zeile(`\\vec{x}=${tv(r.loesung)}`));
    else {
      const k = r.frei.length; L.push(hinweis(`Es gibt ${k === 1 ? 'eine freie Unbekannte' : k + ' freie Unbekannte'} (${r.frei.map(f => `$x_{${f + 1}}$`).join(', ')}). Das System hat <strong>unendlich viele Lösungen</strong>. Setze ${r.frei.map((f, i) => `$x_{${f + 1}}=${PAR[i]}$`).join(', ')} und löse nach den übrigen Unbekannten auf.`, true),
        zeile(`\\vec{x}=${tv(r.partikulaer)}${r.richtungen.map((d, i) => `+${PAR[i]}\\cdot${tv(d)}`).join('')}\\quad(${r.frei.map((_, i) => PAR[i]).join(',\\ ')}\\in\\mathbb{R})`));
    }
    return { r, html: L.join('') };
  }
  function deutung(r, M, n) {
    if (n < 2 || n > 3) return '';
    const obj = n === 3 ? 'Ebenen' : 'Geraden', m = M.length;
    if (r.typ === 'keine') return `Die ${m} ${obj} haben keinen gemeinsamen Punkt.`;
    if (r.typ === 'eindeutig') return `Die ${obj} schneiden sich in genau einem Punkt.`;
    const k = r.frei.length; return n === 3 ? (k === 1 ? 'Die Ebenen haben eine gemeinsame Gerade (Schnittgerade).' : 'Alle Gleichungen beschreiben dieselbe Ebene.') : 'Alle Gleichungen beschreiben dieselbe Gerade.';
  }
  function objekte(r, M) {
    if (S.n !== 3) return []; const o = [];
    M.forEach((z, i) => { if (!X.vNull(z.slice(0, 3))) o.push({ t: 'ebene', n: z.slice(0, 3), d: z[3], name: ROM[i], farbe: i % 4 }); });
    if (r.typ === 'eindeutig') o.push({ t: 'punkt', p: r.loesung, name: 'S', farbe: 3 });
    else if (r.typ === 'unendlich' && r.frei.length === 1) o.push({ t: 'gerade', p: r.partikulaer, u: X.kuerze(r.richtungen[0]), name: 's', farbe: 3, dick: true });
    return o;
  }
  function ggb() {
    if (S.n !== 3) { $('ggbBox').hidden = true; return; } $('ggbBox').hidden = false; const G = X.ggb('de'), L = [];
    S.A.forEach((z, i) => { if (!X.vNull(z.slice(0, 3))) L.push(G.ebene('E' + (i + 1), { n: z.slice(0, 3), d: z[3] })); });
    if (S.A.length >= 2) L.push(`S = ${G.cmd('schneide', 'E1', 'E2')}`); if (S.A.length >= 3) L.push(`T = ${G.cmd('schneide', 'S', 'E3')}`);
    $('ggb').textContent = L.join('\n');
  }

  function render() {
    const M = aktuell(), n = S.n, ausgabe = [];
    $('system').innerHTML = zeile(sysTex(S.A, n)) + (S.hist.length ? `<p class="muted">Aktueller Stand:</p>${zeile(sysTex(M, n))}` : '');
    const { r, html } = loesung(M, n), fertig = X.gauss(kopie(M), n).schritte.length === 0;
    if (S.modus === 'auto') {
      const a = X.gauss(kopie(S.A), n);
      ausgabe.push(zeile(mTex(S.A, n)), a.schritte.length ? `<ol>${a.schritte.map(s => `<li>${s.text}: $\\displaystyle ${mTex(s.m, n)}$</li>`).join('')}</ol>` : '<p class="muted">Die Matrix hat schon die reduzierte Stufenform, es ist keine Umformung nötig.</p>', '<p class="muted">Die Umformungen führen auf die reduzierte Stufenform: Jede Pivot-Spalte hat eine 1 und sonst nur Nullen.</p>', loesung(S.A, n).html);
      $('rechnung').innerHTML = S.hide ? `<p class="muted">Rechne zuerst selbst und klappe dann die Lösung auf.</p><details><summary>Rechnung und Lösung anzeigen</summary>${ausgabe.join('')}</details>` : ausgabe.join('');
    } else {
      ausgabe.push(zeile(mTex(M, n)), S.hist.length ? `<details><summary>Bisherige Umformungen (${S.hist.length})</summary><ol>${S.hist.map(s => `<li>${s.text}: $\\displaystyle ${mTex(s.m, n)}$</li>`).join('')}</ol></details>` : '');
      if (fertig) ausgabe.push(hinweis('Die Matrix hat die reduzierte Stufenform erreicht. Du kannst die Lösung ablesen.', true), S.hide ? '' : html);
      $('rechnung').innerHTML = ausgabe.join('');
    }
    const rr = X.gauss(kopie(S.A), n); $('deutung').textContent = S.hide ? '' : deutung(rr, S.A, n); szene.setze(objekte(rr, S.A)); $('szeneBox').hidden = n !== 3 && (S.hide || !deutung(rr, S.A, n));
    $('selbst').hidden = S.modus !== 'selbst'; $('kopfRechnung').textContent = S.modus === 'selbst' ? 'Umformen' : 'Rechnung'; ggb(); speichern();
    if (LernLab.mathe) { LernLab.mathe($('system')); LernLab.mathe($('rechnung')); LernLab.mathe($('deutung')); }
  }

  // ---------- Umformungen ----------
  const parse = id => { const v = X.parseZahl($(id).value); return v && Math.abs(num(v)) <= MAX ? v : null; };
  const meld = (t, ok) => { $('meldung').textContent = t; $('meldung').className = 'feedback' + (ok ? ' ok' : ''); };
  function push(text, M) { S.hist.push({ text, m: M }); meld('', true); render(); }
  const sel = id => +$(id).value;
  $('b-tausch').onclick = () => { const i = sel('t-i'), j = sel('t-j'); if (i === j) return meld('Wähle zwei verschiedene Zeilen.', false); const M = kopie(aktuell()); [M[i], M[j]] = [M[j], M[i]]; push(`${ROM[i]} ↔ ${ROM[j]}`, M); };
  $('b-mal').onclick = () => { const i = sel('m-i'), k = parse('m-k'); if (!k) return meld('Der Faktor ist keine gültige Zahl.', false); if (X.qNull(k)) return meld('Mit 0 darfst du nicht multiplizieren, sonst geht die Gleichung verloren.', false); const M = kopie(aktuell()); M[i] = M[i].map(x => X.qMul(x, k)); push(`${ROM[i]} → (${qx(k)})·${ROM[i]}`, M); };
  $('b-add').onclick = () => { const i = sel('a-i'), j = sel('a-j'), k = parse('a-k'); if (i === j) return meld('Addiere ein Vielfaches einer anderen Zeile.', false); if (!k) return meld('Der Faktor ist keine gültige Zahl.', false); if (X.qNull(k)) return meld('Mit dem Faktor 0 ändert sich nichts.', false); const M = kopie(aktuell()); M[i] = M[i].map((x, c) => X.qAdd(x, X.qMul(k, M[j][c]))); push(`${ROM[i]} → ${ROM[i]} + (${qx(k)})·${ROM[j]}`, M); };
  $('b-zurueck').onclick = () => { S.hist.pop(); meld('', true); render(); };
  $('b-reset').onclick = () => { S.hist = []; meld('', true); render(); };
  $('b-tipp').onclick = () => { const g = X.gauss(kopie(aktuell()), S.n); if (!g.schritte.length) return meld('Du bist fertig: Die Matrix hat schon die reduzierte Stufenform.', true); const t = g.schritte[0].text; meld(`Tipp: ${t}. Das erzeugt die nächste Null unter oder über einem Pivot (oder eine 1 als Pivot).`, true); };

  // ---------- Eingabe ----------
  function gitter() {
    const g = $('matrix'); g.style.gridTemplateColumns = `repeat(${S.n + 1}, minmax(0, 1fr))`; let h = '';
    for (let j = 0; j < S.n; j++) h += `<span class="lgs-kopf">x${'₁₂₃₄'[j]}</span>`; h += '<span class="lgs-kopf">rechts</span>';
    for (let i = 0; i < S.m; i++) for (let j = 0; j <= S.n; j++) h += `<input type="text" inputmode="decimal" autocomplete="off" data-i="${i}" data-j="${j}" aria-label="Zeile ${ROM[i]}, ${j < S.n ? 'Koeffizient von x' + (j + 1) : 'rechte Seite'}">`;
    g.innerHTML = h; g.querySelectorAll('input').forEach(e => { e.value = qx(S.A[+e.dataset.i][+e.dataset.j]); e.oninput = () => { const r = X.parseZahl(e.value); if (r && Math.abs(num(r)) <= MAX) { S.A[+e.dataset.i][+e.dataset.j] = r; S.hist = []; e.removeAttribute('aria-invalid'); $('feldFehler').textContent = 'Erlaubt sind ganze Zahlen, Brüche wie 3/4 und Dezimalzahlen wie −1,5 (Betrag höchstens 50).'; meld('', true); render(); } else { e.setAttribute('aria-invalid', 'true'); $('feldFehler').textContent = 'Das ist keine gültige Zahl (oder zu groß). Erlaubt: ganze Zahlen, Brüche wie 3/4, Dezimalzahlen wie −1,5.'; } }; });
    const opt = c => Array.from({ length: S.m }, (_, i) => `<option value="${i}">${ROM[i]}</option>`).join(''); ['t-i', 't-j', 'm-i', 'a-i', 'a-j'].forEach(id => { $(id).innerHTML = opt(); });
    $('t-j').value = '1'; $('a-j').value = '0'; $('a-i').value = '1'; $('zm').value = S.m; $('zn').value = S.n;
  }
  function setze(Z) { S.m = Z.length; S.n = Z[0].length - 1; S.A = Z.map(r => r.map(x => Q(x))); S.hist = []; gitter(); meld('', true); render(); }
  $('zm').onchange = $('zn').onchange = () => { const m = +$('zm').value, n = +$('zn').value; S.A = Array.from({ length: m }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (S.A[i] && S.A[i][j]) || Q(i === j ? 1 : 0))); S.m = m; S.n = n; S.hist = []; gitter(); meld('', true); render(); };
  $('beispiele').innerHTML = BSP.map(([t], i) => `<button type="button" class="btn ghost" data-b="${i}">${t}</button>`).join('');
  document.querySelectorAll('[data-b]').forEach(b => { b.onclick = () => setze(BSP[+b.dataset.b][1]); });
  document.querySelectorAll('#modi [data-modus]').forEach(b => { b.onclick = () => { S.modus = b.dataset.modus; document.querySelectorAll('#modi [data-modus]').forEach(x => x.setAttribute('aria-pressed', x.dataset.modus === S.modus)); render(); }; });
  $('hide').onchange = e => { S.hide = e.target.checked; render(); };

  function speichern() {
    const u = new URL(location.href), p = u.searchParams; ['modus', 'lgs'].forEach(k => p.delete(k)); p.set('modus', S.modus); p.set('lgs', S.A.map(r => r.map(qx).join(',')).join(';'));
    try { history.replaceState(null, '', u.pathname + '?' + p.toString().replace(/%2C/g, ',').replace(/%2F/g, '/').replace(/%3B/g, ';') + u.hash); } catch (e) { /* z. B. bei file:// */ }
    document.querySelectorAll('.app-head').forEach(e => { e.dataset.url = location.href.split('#')[0]; });
  }
  LernLab.teilenUrl = () => location.href.split('#')[0];
  { const p = new URLSearchParams(location.search); let Z = null;
    if (p.get('lgs')) { const z = p.get('lgs').split(';').map(r => r.split(',').map(X.parseZahl)); if (z.length >= 2 && z.length <= 4 && z.every(r => r.length === z[0].length && r.length >= 3 && r.length <= 5 && r.every(x => x && Math.abs(num(x)) <= MAX))) Z = z; }
    if (['selbst', 'auto'].includes(p.get('modus'))) { S.modus = p.get('modus'); document.querySelectorAll('#modi [data-modus]').forEach(x => x.setAttribute('aria-pressed', x.dataset.modus === S.modus)); }
    setze(Z ? Z : BSP[0][1]); }
})();
