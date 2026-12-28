(() => {
  const $ = id => document.getElementById(id);
  const fmt = (v, d = 1) => Number.isFinite(v) ? (+v.toFixed(d)).toLocaleString('de-DE') : '–';
  const NS = 'http://www.w3.org/2000/svg';
  const U = 6, RL = 30;                       // Batterie 6 V, Lampe 30 Ω
  // R: Widerstand der Probe in Ω (gerundete Größenordnung), farbe: Darstellung der Probe
  const L = 'Frei bewegliche Elektronen im Metall bilden den Strom. Metalle sind deshalb gute Leiter.';
  const STOFFE = [
    { id: 'kupfer', n: 'Kupfer', R: 0.01, f: '#c2703d', w: L },
    { id: 'glas', n: 'Glas', R: 1e12, f: '#bfe3ee', w: 'Im Glas sind alle Elektronen fest an ihre Atome gebunden. Es gibt keine frei beweglichen Ladungsträger.' },
    { id: 'graphit', n: 'Graphit (Bleistiftmine)', R: 5, f: '#4b5563', w: 'Auch Graphit hat frei bewegliche Elektronen, obwohl es kein Metall ist. Deshalb leitet eine Bleistiftmine.' },
    { id: 'holz', n: 'Holz (trocken)', R: 1e10, f: '#b98b5a', w: 'Trockenes Holz hat kaum bewegliche Ladungsträger. Feuchtes Holz leitet dagegen etwas, weil Wasser mit gelösten Stoffen darin ist.' },
    { id: 'eisen', n: 'Eisen', R: 0.1, f: '#8a94a3', w: L },
    { id: 'kunststoff', n: 'Kunststoff (PVC)', R: 1e13, f: '#e3a8c4', w: 'Kunststoffe haben keine frei beweglichen Ladungsträger. Darum ummantelt man Kabel mit Kunststoff.' },
    { id: 'salzwasser', n: 'Salzwasser', R: 50, f: '#9ec9f0', w: 'Im Wasser gelöstes Salz bildet bewegliche Ladungsträger, die Ionen. Sie wandern durch das Wasser und bilden den Strom. Hier sind es keine Elektronen.' },
    { id: 'aluminium', n: 'Aluminium', R: 0.02, f: '#cbd5e1', w: L },
    { id: 'leitungswasser', n: 'Leitungswasser', R: 5000, f: '#c7e6fb', w: 'Leitungswasser enthält wenig gelöste Stoffe, also nur wenige bewegliche Ionen. Es leitet schwach, aber nicht null. Darum ist Wasser in der Nähe von Strom gefährlich.' },
    { id: 'gummi', n: 'Gummi', R: 1e14, f: '#374151', w: 'Gummi isoliert sehr gut. Gummihandschuhe und Gummisohlen schützen deshalb vor Strom.' },
    { id: 'destilliert', n: 'Destilliertes Wasser', R: 2e6, f: '#e6f4ff', w: 'Reines Wasser enthält fast keine gelösten Stoffe und damit fast keine beweglichen Ladungsträger. Es leitet kaum.' },
    { id: 'keramik', n: 'Keramik (Porzellan)', R: 1e12, f: '#f5f0e6', w: 'Porzellan isoliert. Deshalb trägt man Stromleitungen an Masten an Keramikisolatoren.' },
    { id: 'papier', n: 'Papier (trocken)', R: 1e11, f: '#fffbea', w: 'Trockenes Papier hat keine beweglichen Ladungsträger und ist ein Isolator.' },
    { id: 'luft', n: 'Luft (trocken)', R: 1e15, f: '#f1f5f9', w: 'Luft besteht aus einzelnen Molekülen ohne bewegliche Ladungsträger. Erst bei sehr hohen Spannungen kann ein Blitz oder Funke entstehen.' },
    { id: 'gold', n: 'Gold', R: 0.012, f: '#e8b923', w: L },
    { id: 'zitrone', n: 'Zitronensaft', R: 400, f: '#fde68a', w: 'Im Saft sind Säuren gelöst, die Ionen bilden. Der Saft leitet deshalb mittelmäßig.' }
  ];
  const state = { m: null, tipp: null, geprueft: false, log: [] };
  const mk = (tag, a, p) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; };
  const strom = s => U / (RL + s.R);
  const art = I => I >= 0.05 ? 'guter Leiter' : I >= 0.0003 ? 'schlechter Leiter' : 'Isolator';
  const iText = I => I < 1e-6 ? 'praktisch 0 A' : I < 0.1 ? `${fmt(I * 1000, I < 0.01 ? 2 : 1)} mA` : `${fmt(I, 3)} A`;
  const ist = I => I >= 0.0003 ? 'Leiter' : 'Isolator';

  function kreis() {
    const s = state.m, I = s && state.geprueft ? strom(s) : 0;
    const svg = mk('svg', { viewBox: '0 0 780 285', role: 'img', 'aria-label': s ? `Prüfstromkreis mit Batterie, Lampe, Amperemeter und eingesetzter Probe ${s.n}.` : 'Prüfstromkreis mit Batterie, Lampe und Amperemeter. Zwischen den Klemmen ist noch keine Probe eingesetzt.' });
    const w = { fill: 'none', stroke: 'var(--text)', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    const txt = (x, y, t, o = {}) => { const e = mk('text', { x, y, 'font-size': 15, fill: 'var(--text)', 'text-anchor': 'middle', ...o }, svg); e.textContent = t; return e; };
    mk('path', { ...w, d: 'M110 60H250M370 60H500M600 60H680V210H520M400 210H110V150M110 100V60' }, svg);
    // Batterie
    mk('rect', { x: 78, y: 100, width: 64, height: 50, fill: 'var(--surface)', stroke: 'none' }, svg);
    mk('line', { x1: 88, y1: 108, x2: 132, y2: 108, stroke: 'var(--text)', 'stroke-width': 4 }, svg);
    mk('line', { x1: 98, y1: 134, x2: 122, y2: 134, stroke: 'var(--text)', 'stroke-width': 4 }, svg);
    txt(70, 112, '+', { 'text-anchor': 'end', 'font-weight': 700, 'font-size': 18 }); txt(70, 140, '−', { 'text-anchor': 'end', 'font-weight': 700, 'font-size': 20 });
    txt(150, 128, `${U} V`, { 'text-anchor': 'start', 'font-weight': 700 });
    // Lampe
    mk('circle', { cx: 310, cy: 60, r: 44, fill: '#facc15', opacity: Math.min(1, I / 0.2) * 0.5 }, svg);
    mk('circle', { cx: 310, cy: 60, r: 26, fill: I >= 0.003 ? '#fde047' : 'var(--surface)', 'fill-opacity': I >= 0.003 ? Math.min(1, 0.35 + I / 0.2) : 0.6, stroke: 'var(--text)', 'stroke-width': 3 }, svg);
    mk('path', { d: 'M292 42L328 78M328 42L292 78', stroke: 'var(--text)', 'stroke-width': 2.5, fill: 'none' }, svg);
    txt(310, 112, 'Lampe 30 Ω');
    // Amperemeter
    mk('circle', { cx: 550, cy: 60, r: 28, fill: 'var(--surface)', stroke: 'var(--text)', 'stroke-width': 3 }, svg);
    txt(550, 66, 'A', { 'font-size': 20, 'font-weight': 700 });
    txt(550, 112, s && state.geprueft ? iText(I) : '–', { 'font-weight': 700 });
    // Prüfstrecke unten: Klemmen und Probe
    mk('circle', { cx: 520, cy: 210, r: 7, fill: 'var(--text)' }, svg); mk('circle', { cx: 400, cy: 210, r: 7, fill: 'var(--text)' }, svg);
    txt(520, 178, 'Klemme B'); txt(400, 178, 'Klemme A');
    if (s) {
      mk('rect', { x: 400, y: 190, width: 120, height: 40, rx: 5, fill: s.f, stroke: 'var(--text)', 'stroke-width': 3 }, svg);
      txt(460, 262, s.n, { 'font-weight': 700 });
    } else {
      mk('path', { d: 'M407 210H513', stroke: 'var(--muted)', 'stroke-width': 2.5, 'stroke-dasharray': '6 6', fill: 'none' }, svg);
      txt(460, 262, '(keine Probe eingesetzt)', { fill: 'var(--muted)' });
    }
    // Bewegte Ladungsträger nur bei Strom: kleine Pfeile
    if (I >= 0.0003) { const n = Math.min(4, 1 + Math.floor(I / 0.05)); for (let k = 0; k < n; k++) { const x = 175 + k * 40; mk('path', { d: `M${x} 54l12 6-12 6z`, fill: 'var(--accent)' }, svg); } txt(170, 34, 'technische Stromrichtung', { fill: 'var(--accent)', 'font-weight': 700, 'font-size': 14 }); }
    $('kreis').replaceChildren(svg);
  }

  function stoffe() {
    $('stoffe').innerHTML = STOFFE.map(s => `<button type="button" class="btn ghost" data-id="${s.id}" aria-pressed="${state.m && state.m.id === s.id}"><span class="gw-probe" style="background:${s.f}"></span>${s.n}</button>`).join('');
    $('stoffe').querySelectorAll('button').forEach(b => b.addEventListener('click', () => waehle(STOFFE.find(s => s.id === b.dataset.id))));
  }
  function waehle(s) {
    state.m = s; state.tipp = null;
    state.geprueft = !$('vermuten').checked;
    if (state.geprueft) eintragen();
    anzeigen();
  }
  function eintragen() {
    const s = state.m, I = strom(s);
    state.log = state.log.filter(e => e.id !== s.id);
    state.log.push({ id: s.id, n: s.n, tipp: state.tipp, I, art: art(I) });
    protokoll();
  }
  function anzeigen() {
    const s = state.m; stoffe(); kreis();
    const f = $('frage');
    if (s && !state.geprueft) {
      f.hidden = false;
      f.innerHTML = `<h2>${s.n}: Was vermutest du?</h2><div class="aktionen"><button class="btn" type="button" data-t="Leiter">Leiter</button><button class="btn" type="button" data-t="Isolator">Isolator</button></div>`;
      f.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { state.tipp = b.dataset.t; state.geprueft = true; eintragen(); anzeigen(); }));
      $('ergebnis').textContent = 'Der Stromkreis ist noch offen. Triff zuerst deine Vermutung.'; $('warum').innerHTML = '';
      return;
    }
    f.hidden = true;
    if (!s) { $('ergebnis').textContent = 'Wähle einen Stoff aus der Liste rechts.'; $('warum').innerHTML = ''; return; }
    const I = strom(s), a = art(I), richtig = state.tipp ? (state.tipp === ist(I)) : null;
    $('ergebnis').innerHTML = `<b>${s.n}</b>: Stromstärke <b>${iText(I)}</b> → <b>${a}</b>.` + (richtig === null ? '' : richtig ? ' Deine Vermutung war richtig.' : ` Deine Vermutung (${state.tipp}) war nicht richtig.`);
    $('warum').innerHTML = `<p><b>Warum?</b> ${s.w}</p>`;
  }
  function protokoll() {
    $('protokoll').innerHTML = state.log.length ? `<table class="tabelle"><thead><tr><th scope="col">Stoff</th><th scope="col">Vermutung</th><th scope="col">Stromstärke</th><th scope="col">Ergebnis</th></tr></thead><tbody>` +
      state.log.map(e => `<tr><th scope="row">${e.n}</th><td>${e.tipp ? e.tipp + (e.tipp === ist(e.I) ? ' ✓' : ' ✗') : '–'}</td><td>${iText(e.I)}</td><td>${e.art}</td></tr>`).join('') + '</tbody></table>'
      : '<p class="muted">Noch nichts geprüft.</p>';
  }
  $('leeren').addEventListener('click', () => { state.log = []; protokoll(); });
  $('vermuten').addEventListener('change', () => { if (state.m) { state.tipp = null; state.geprueft = !$('vermuten').checked; if (state.geprueft) eintragen(); anzeigen(); } });
  stoffe(); kreis(); protokoll(); anzeigen();
})();
