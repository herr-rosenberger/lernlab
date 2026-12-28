(() => {
  const $ = id => document.getElementById(id);
  const fmt = (v, d = 2) => Number.isFinite(v) ? (+v.toFixed(d)).toLocaleString('de-DE') : '–';
  const NS = 'http://www.w3.org/2000/svg';
  const S = { q: 'wechsel', U: 6, f: 50, R: 30, z: 0.01 };
  const TAU = 0.1;          // Trägheit des Glühfadens in Simulationszeit (s)
  const IREF = 1.2, ADISP = 0.035, NE = 28;
  let t = 0, g = 0, laeuft = true, last = null, fenster = 0.04, el = {};

  const omega = () => 2 * Math.PI * S.f;
  const u = tt => S.q === 'gleich' ? S.U : S.U * Math.sin(omega() * tt);
  const i = tt => u(tt) / S.R;
  // Verschiebung der Ladung im Uhrzeigersinn (Anteil am Umfang); Elektronen gehen entgegengesetzt
  const D = tt => S.q === 'gleich' ? 5 * (S.U / S.R / IREF) * tt : ADISP * (S.U / S.R / IREF) * (1 - Math.cos(omega() * tt)) * 6;
  const pref = () => S.U * S.U / S.R;
  const glowAt = tt => { let gg = 0; const dt = 0.001; for (let s = Math.max(0, tt - 0.6); s < tt; s += dt) { const p = u(s) * i(s); gg += (p - gg) * dt / TAU; } return gg; };

  const mk = (tag, a, p) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; };

  // ---------- Stromkreis ----------
  const X0 = 110, X1 = 670, Y0 = 50, Y1 = 190, UMF = 2 * (X1 - X0) + 2 * (Y1 - Y0);
  function pos(th) {   // th in [0,1): im Uhrzeigersinn ab links oben
    let d = ((th % 1) + 1) % 1 * UMF; const a = X1 - X0, b = Y1 - Y0;
    if (d < a) return [X0 + d, Y0]; d -= a;
    if (d < b) return [X1, Y0 + d]; d -= b;
    if (d < a) return [X1 - d, Y1]; d -= a;
    return [X0, Y1 - d];
  }
  function baueKreis() {
    const svg = mk('svg', { viewBox: '0 0 780 250', role: 'img', 'aria-label': 'Stromkreis mit Quelle links und Lampe rechts. Punkte stellen Elektronen dar.' });
    const w = { fill: 'none', stroke: 'var(--text)', 'stroke-width': 3, 'stroke-linecap': 'round' };
    mk('path', { ...w, d: `M${X0} ${Y0}H${X1}V${Y1}H${X0}` }, svg);
    // Quelle links
    const qy = (Y0 + Y1) / 2;
    mk('rect', { x: X0 - 36, y: qy - 30, width: 72, height: 60, fill: 'var(--surface)', stroke: 'none' }, svg);
    if (S.q === 'gleich') {
      mk('line', { x1: X0 - 22, y1: qy - 10, x2: X0 + 22, y2: qy - 10, stroke: 'var(--text)', 'stroke-width': 3.5 }, svg);
      mk('line', { x1: X0 - 12, y1: qy + 10, x2: X0 + 12, y2: qy + 10, stroke: 'var(--text)', 'stroke-width': 3.5 }, svg);
      const p = mk('text', { x: X0 - 30, y: qy - 6, 'text-anchor': 'end', 'font-size': 18, 'font-weight': 700, fill: 'var(--text)' }, svg); p.textContent = '+';
      const m = mk('text', { x: X0 - 30, y: qy + 18, 'text-anchor': 'end', 'font-size': 20, 'font-weight': 700, fill: 'var(--text)' }, svg); m.textContent = '−';
    } else {
      mk('circle', { cx: X0, cy: qy, r: 26, fill: 'var(--surface)', stroke: 'var(--text)', 'stroke-width': 3 }, svg);
      mk('path', { d: `M${X0 - 16} ${qy}C${X0 - 10} ${qy - 16} ${X0 - 4} ${qy - 16} ${X0} ${qy}S${X0 + 10} ${qy + 16} ${X0 + 16} ${qy}`, fill: 'none', stroke: 'var(--text)', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
    }
    // Lampe rechts
    const ly = qy;
    mk('rect', { x: X1 - 40, y: ly - 36, width: 80, height: 72, fill: 'var(--surface)', stroke: 'none' }, svg);
    el.halo = mk('circle', { cx: X1, cy: ly, r: 46, fill: '#facc15', opacity: 0 }, svg);
    mk('circle', { cx: X1, cy: ly, r: 26, fill: 'var(--surface)', 'fill-opacity': 0.6, stroke: 'var(--text)', 'stroke-width': 3 }, svg);
    mk('path', { d: `M${X1 - 18} ${ly - 18}L${X1 + 18} ${ly + 18}M${X1 + 18} ${ly - 18}L${X1 - 18} ${ly + 18}`, stroke: 'var(--text)', 'stroke-width': 2.5, fill: 'none' }, svg);
    el.glut = mk('circle', { cx: X1, cy: ly, r: 21, fill: '#fde047', opacity: 0 }, svg);
    const tl = mk('text', { x: X1 + 38, y: ly + 5, 'font-size': 15, fill: 'var(--text)', 'font-weight': 700 }, svg); tl.textContent = `R = ${S.R} Ω`;
    // Pfeil technische Stromrichtung (obere Leitung)
    el.pfeil = mk('g', { opacity: 0 }, svg);
    mk('path', { d: 'M-18 -14L18 0L-18 14Z', fill: 'var(--accent)' }, el.pfeil);
    el.pfeilT = mk('text', { x: 390, y: 28, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: 'var(--accent)' }, svg);
    // Elektronen
    el.e = [];
    for (let k = 0; k < NE; k++) {
      const c = mk('circle', { r: 6, fill: 'var(--accent)', 'fill-opacity': 0.9, stroke: 'var(--surface)', 'stroke-width': 1.5 }, svg);
      const mn = mk('text', { 'font-size': 9, 'text-anchor': 'middle', fill: '#fff', 'font-weight': 700, 'pointer-events': 'none' }, svg); mn.textContent = '−';
      el.e.push([c, mn]);
    }
    const info = mk('text', { x: 390, y: 236, 'text-anchor': 'middle', 'font-size': 14, fill: 'var(--muted)' }, svg);
    info.textContent = 'Punkte: Elektronen · Pfeil: technische Stromrichtung';
    $('kreis').replaceChildren(svg);
  }

  // ---------- Diagramme ----------
  const PX0 = 70, PX1 = 750;
  function baueDiagramm() {
    const T = S.q === 'gleich' ? 0.02 : 1 / S.f;
    fenster = S.q === 'gleich' ? 0.04 : 2 * T;
    const svg = mk('svg', { viewBox: '0 0 780 360', role: 'img', 'aria-label': S.q === 'gleich' ? 'Diagramme: Spannung und Stromstärke sind bei Gleichstrom zeitlich konstant.' : `Diagramme: Spannung und Stromstärke schwanken sinusförmig mit der Periodendauer ${fmt(T * 1000, 1)} Millisekunden.` });
    const U0 = S.U, I0 = S.U / S.R;
    const tpl = (yc, hgt, max, lab, einh, farbe, f) => {
      mk('line', { x1: PX0, y1: yc, x2: PX1, y2: yc, stroke: 'var(--line)', 'stroke-width': 1.5 }, svg);
      mk('line', { x1: PX0, y1: yc - hgt, x2: PX0, y2: yc + hgt, stroke: 'var(--text)', 'stroke-width': 2 }, svg);
      for (const s of [1, -1]) {
        const tk = mk('text', { x: PX0 - 8, y: yc - s * hgt + 5, 'text-anchor': 'end', 'font-size': 13, fill: 'var(--muted)' }, svg); tk.textContent = (s > 0 ? '' : '−') + fmt(max, 2);
        mk('line', { x1: PX0 - 4, y1: yc - s * hgt, x2: PX0 + 4, y2: yc - s * hgt, stroke: 'var(--text)' }, svg);
      }
      const z0 = mk('text', { x: PX0 - 8, y: yc + 5, 'text-anchor': 'end', 'font-size': 13, fill: 'var(--muted)' }, svg); z0.textContent = '0';
      const yl = mk('text', { x: 12, y: yc - hgt - 8, 'font-size': 14, 'font-weight': 700, fill: farbe }, svg); yl.textContent = `${lab} in ${einh}`;
      let d = ''; const N = 240;
      for (let k = 0; k <= N; k++) { const tt = fenster * k / N, x = PX0 + (PX1 - PX0) * k / N, y = yc - hgt * f(tt) / max; d += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
      mk('path', { d, fill: 'none', stroke: farbe, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, svg);
    };
    tpl(100, 55, U0, 'Spannung u', 'V', 'var(--accent)', u);
    tpl(255, 55, I0, 'Stromstärke i', 'A', 'light-dark(#c2410c,#fb923c)', i);
    // Zeitachse
    mk('line', { x1: PX0, y1: 330, x2: PX1, y2: 330, stroke: 'var(--text)', 'stroke-width': 2 }, svg);
    const ms = fenster * 1000, schritt = ms <= 6 ? 1 : ms <= 12 ? 2 : ms <= 30 ? 5 : ms <= 60 ? 10 : ms <= 120 ? 20 : ms <= 300 ? 50 : 100;
    for (let v = 0; v <= ms + 1e-9; v += schritt) {
      const x = PX0 + (PX1 - PX0) * v / ms;
      mk('line', { x1: x, y1: 326, x2: x, y2: 334, stroke: 'var(--text)' }, svg);
      const tk = mk('text', { x, y: 349, 'text-anchor': 'middle', 'font-size': 13, fill: 'var(--muted)' }, svg); tk.textContent = fmt(v, 0);
    }
    const zl = mk('text', { x: PX1, y: 320, 'text-anchor': 'end', 'font-size': 14, 'font-weight': 700, fill: 'var(--text)' }, svg); zl.textContent = 't in ms';
    if (S.q === 'wechsel') {   // Periodendauer markieren
      const x1 = PX0 + (PX1 - PX0) / 2;
      mk('path', { d: `M${PX0} 14H${x1}M${PX0} 8V20M${x1} 8V20`, stroke: 'var(--text)', 'stroke-width': 1.5, fill: 'none' }, svg);
      const tt = mk('text', { x: (PX0 + x1) / 2, y: 10, 'text-anchor': 'middle', 'font-size': 13, fill: 'var(--text)' }, svg); tt.textContent = `Periodendauer T = ${fmt(T * 1000, 1)} ms`;
    }
    el.marke = mk('line', { x1: PX0, y1: 34, x2: PX0, y2: 330, stroke: 'var(--text)', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, svg);
    el.pu = mk('circle', { r: 6, fill: 'var(--accent)', stroke: 'var(--surface)', 'stroke-width': 2 }, svg);
    el.pi = mk('circle', { r: 6, fill: 'light-dark(#c2410c,#fb923c)', stroke: 'var(--surface)', 'stroke-width': 2 }, svg);
    $('diag').replaceChildren(svg);
    el.tick = { U0, I0 };
  }

  // ---------- Anzeige ----------
  function zeichne() {
    const tl = S.q === 'gleich' ? t % fenster : t % fenster;
    const x = PX0 + (PX1 - PX0) * tl / fenster, uu = u(t), ii = i(t), { U0, I0 } = el.tick;
    el.marke.setAttribute('x1', x); el.marke.setAttribute('x2', x);
    el.pu.setAttribute('cx', x); el.pu.setAttribute('cy', 100 - 55 * uu / U0);
    el.pi.setAttribute('cx', x); el.pi.setAttribute('cy', 255 - 55 * ii / I0);
    const d = D(t);
    el.e.forEach(([c, m], k) => { const [px, py] = pos(k / NE - d); c.setAttribute('cx', px); c.setAttribute('cy', py); m.setAttribute('x', px); m.setAttribute('y', py + 3); });
    const ai = Math.abs(ii) / I0;
    if (ai > 0.06) {
      const tg = ii > 0 ? 1 : -1;
      el.pfeil.setAttribute('transform', `translate(390 ${Y0}) scale(${tg} 1)`); el.pfeil.setAttribute('opacity', Math.min(1, ai + 0.2));
      el.pfeilT.textContent = tg > 0 ? 'technische Stromrichtung →' : '← technische Stromrichtung';
    } else { el.pfeil.setAttribute('opacity', 0); el.pfeilT.textContent = 'gerade kein Strom'; }
    const hell = Math.min(1, Math.max(0, g / pref()));
    el.glut.setAttribute('opacity', Math.sqrt(hell)); el.halo.setAttribute('opacity', 0.55 * hell);
    $('oT').textContent = `${fmt(tl * 1000, 1)} ms`;
    if (laeuft) $('t').value = Math.round(1000 * tl / fenster);
    $('werte').innerHTML = `Jetzt: <b>u = ${fmt(uu, 2)} V</b>, <b>i = ${fmt(ii, 3)} A</b>, ${ai > 0.06 ? (ii > 0 ? 'Strom fließt in der Zeichnung im Uhrzeigersinn, die Elektronen gegen den Uhrzeigersinn.' : 'Strom fließt in der Zeichnung gegen den Uhrzeigersinn, die Elektronen im Uhrzeigersinn.') : 'gerade fließt kein Strom.'}`;
  }
  function fakten() {
    const T = 1 / S.f;
    $('fakten').textContent = S.q === 'gleich'
      ? 'Gleichstrom: Spannung und Stromrichtung bleiben immer gleich. Die Elektronen wandern dauerhaft in dieselbe Richtung durch den Kreis. Die Lampe leuchtet gleichmäßig.'
      : `Wechselstrom: Die Spannung wechselt ständig ihr Vorzeichen. Periodendauer T = 1/f = ${fmt(T * 1000, 1)} ms, die Stromrichtung wechselt ${fmt(2 * S.f, 0)}-mal pro Sekunde. Die Elektronen schwingen nur hin und her. ${S.f >= 25 ? 'Der Glühfaden ist zu träge für diese Wechsel: Die Lampe leuchtet gleichmäßig, nur halb so hell wie mit Gleichstrom derselben Höchstspannung.' : 'Bei dieser kleinen Frequenz folgt der Glühfaden den Wechseln: Die Lampe flackert.'}`;
    $('ueberblick').innerHTML = `<p><b>Einstellung:</b> ${S.q === 'gleich' ? `Gleichspannung ${fmt(S.U, 1)} V` : `Wechselspannung mit Höchstwert ${fmt(S.U, 1)} V und Frequenz ${S.f} Hz (Periodendauer ${fmt(T * 1000, 1)} ms)`}, Lampenwiderstand ${S.R} Ω, größte Stromstärke ${fmt(S.U / S.R, 3)} A.</p>`;
  }

  function neu() {
    $('lU').textContent = S.q === 'gleich' ? 'Spannung U' : 'Höchstwert der Spannung';
    $('oU').textContent = `${fmt(S.U, 1)} V`; $('oF').textContent = `${S.f} Hz`; $('oR').textContent = `${S.R} Ω`;
    $('fF').hidden = S.q === 'gleich';
    document.querySelectorAll('[data-q]').forEach(b => b.setAttribute('aria-pressed', b.dataset.q === S.q));
    document.querySelectorAll('[data-z]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.z === S.z));
    baueKreis(); baueDiagramm(); fakten();
    t = t % fenster; g = glowAt(t); zeichne();
  }
  function pause(an) {
    laeuft = !an; $('pause').textContent = laeuft ? 'Pause' : 'Weiter'; $('t').disabled = laeuft; last = null;
    if (laeuft) requestAnimationFrame(loop);
  }
  function loop(ts) {
    if (!laeuft) return;
    if (last == null) last = ts;
    const dt = Math.min(0.05, (ts - last) / 1000) * S.z; last = ts;
    const n = Math.max(1, Math.ceil(dt / 0.001)), h = dt / n;
    for (let k = 0; k < n; k++) { t += h; const p = u(t) * i(t); g += (p - g) * h / TAU; }
    zeichne(); requestAnimationFrame(loop);
  }

  // ---------- Bedienung ----------
  const lies = (id, key, num = true) => $(id).addEventListener('input', e => { S[key] = num ? +e.target.value : e.target.value; neu(); });
  lies('U', 'U'); lies('f', 'f'); lies('R', 'R');
  document.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { S.q = b.dataset.q; S.z = S.q === 'gleich' || S.f < 20 ? 1 : 0.01; neu(); }));
  document.querySelectorAll('[data-z]').forEach(b => b.addEventListener('click', () => { S.z = +b.dataset.z; neu(); }));
  $('pause').addEventListener('click', () => pause(laeuft));
  $('t').addEventListener('input', e => { t = fenster * (+e.target.value) / 1000; g = glowAt(t); zeichne(); });
  const BSP = { batterie: { q: 'gleich', U: 6, R: 30, z: 1 }, steckdose: { q: 'wechsel', U: 6, f: 50, R: 30, z: 0.01 }, langsam: { q: 'wechsel', U: 6, f: 2, R: 30, z: 1 } };
  document.querySelectorAll('[data-bsp]').forEach(b => b.addEventListener('click', () => { Object.assign(S, BSP[b.dataset.bsp]); $('U').value = S.U; $('f').value = S.f; $('R').value = S.R; t = 0; neu(); }));

  // Adresse mit Einstellungen teilen und laden
  const p = new URLSearchParams(location.search);
  if (p.has('q')) S.q = p.get('q') === 'g' ? 'gleich' : 'wechsel';
  for (const [k, key, lo, hi] of [['U', 'U', 1, 12], ['f', 'f', 1, 50], ['R', 'R', 10, 100], ['z', 'z', 0.01, 1]]) if (p.has(k)) { const v = +p.get(k); if (Number.isFinite(v)) S[key] = Math.min(hi, Math.max(lo, v)); }
  window.LernLab = window.LernLab || {};
  LernLab.teilenUrl = () => location.href.split(/[?#]/)[0].replace(/index\.html$/, '') + `?q=${S.q === 'gleich' ? 'g' : 'w'}&U=${S.U}&f=${S.f}&R=${S.R}&z=${S.z}`;
  $('U').value = S.U; $('f').value = S.f; $('R').value = S.R;
  neu();
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) pause(true); else requestAnimationFrame(loop);
})();
