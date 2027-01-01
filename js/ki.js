// Künstliche Intelligenz (Informatik 11): Entscheidungsbaum, Konfusionsmatrix, Kennzahlen, künstliches Neuron. Läuft im Browser und in Node.
// Datensatz D: {attr: [{n, w: [Wert, Wert]}], ziel: {n, w: [positiv, negativ]}, z: [[Wert, Wert, Wert, Klasse], …], namen?: [..]}. Werte sind Texte, die erste Klasse in ziel.w ist die positive.
// Auswahlregel: Gewählt wird das Attribut mit den wenigsten Fehlklassifikationen, wenn in jedem Zweig die Mehrheit entscheidet. Bei Gleichstand das Attribut, das in der Tabelle weiter links steht.
// Die Wurzel hat die Tiefe 0. Knoten: {i: [Zeilen], rest: [Attribute], tiefe, klasse, attr?: Nummer, kinder?: [Knoten je Wert], gleich?: true bei Gleichstand}
(() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const klasseVon = (D, i) => D.z[i][D.attr.length], anzahl = (D, l) => D.ziel.w.map(k => l.filter(i => klasseVon(D, i) === k).length);
  // Mehrheit, bei Gleichstand die Klasse aus vor (Klasse des Knotens darüber)
  const mehrheit = (D, l, vor) => { const a = anzahl(D, l); return a[0] === a[1] ? vor || D.ziel.w[0] : D.ziel.w[a[0] > a[1] ? 0 : 1]; };
  const rein = (D, l) => anzahl(D, l).includes(0), alle = D => D.z.map((_, i) => i);
  // Aufteilung nach Attribut a: {summe, teile: [{wert, l, zahl: [pos, neg], klasse, fehler}]}
  function teile(D, l, a, vor) { const t = D.attr[a].w.map(wert => { const m = l.filter(i => D.z[i][a] === wert), zahl = anzahl(D, m); return { wert, l: m, zahl, klasse: mehrheit(D, m, vor), fehler: Math.min(...zahl) }; }); return { summe: t.reduce((s, x) => s + x.fehler, 0), teile: t }; }
  // Bestes Attribut: {attr, summe, gleich: mehrere gleich gut}. Attribute, die nichts trennen, kommen zuletzt.
  function waehle(D, l, rest) { const b = rest.map(a => { const t = teile(D, l, a); return { attr: a, summe: t.summe, leer: t.teile.some(x => !x.l.length) ? 1 : 0 }; }).sort((x, y) => x.leer - y.leer || x.summe - y.summe || x.attr - y.attr); return { ...b[0], gleich: b.length > 1 && b[1].summe === b[0].summe && b[1].leer === b[0].leer }; }
  function baue(D, { tiefe = 99, l = alle(D) } = {}) {
    const k = (l, rest, t, vor) => { const N = { i: l, rest, tiefe: t, klasse: mehrheit(D, l, vor) }; if (t >= tiefe || !rest.length || rein(D, l)) return N; const b = waehle(D, l, rest); if (b.leer) return N; N.attr = b.attr; if (b.gleich) N.gleich = true; N.kinder = teile(D, l, b.attr).teile.map(x => k(x.l, rest.filter(a => a !== b.attr), t + 1, N.klasse)); return N; };
    return k(l, D.attr.map((_, a) => a), 0);
  }
  // → {klasse, weg: [Knoten]}
  function klassifiziere(D, N, zeile) { const weg = [N]; while (N.kinder) { N = N.kinder[D.attr[N.attr].w.indexOf(zeile[N.attr])]; weg.push(N); } return { klasse: N.klasse, weg }; }
  const blaetter = N => N.kinder ? N.kinder.flatMap(blaetter) : [N], knoten = N => [N, ...(N.kinder || []).flatMap(knoten)], tiefe = N => Math.max(...blaetter(N).map(b => b.tiefe));

  // ---------- Konfusionsmatrix ----------
  const ZELLEN = { rp: 'richtig positiv', fn: 'falsch negativ', fp: 'falsch positiv', rn: 'richtig negativ' }, zelle = (D, soll, ist) => (soll === ist ? 'r' : 'f') + (ist === D.ziel.w[0] ? 'p' : 'n');
  function matrix(D, N, zeilen = D.z) { const m = { rp: 0, fn: 0, fp: 0, rn: 0 }; for (const z of zeilen) m[zelle(D, z[D.attr.length], klassifiziere(D, N, z).klasse)]++; return m; }
  const KENN = { genauigkeit: { n: 'Genauigkeit', f: 'alle richtigen : alle Datensätze', w: m => [m.rp + m.rn, m.rp + m.rn + m.fp + m.fn] }, sensitivitaet: { n: 'Sensitivität', f: 'richtig positiv : alle tatsächlich Positiven', w: m => [m.rp, m.rp + m.fn] }, spezifitaet: { n: 'Spezifität', f: 'richtig negativ : alle tatsächlich Negativen', w: m => [m.rn, m.rn + m.fp] } };
  const prozent = ([a, b]) => b ? 100 * a / b : NaN, pz = x => Number.isFinite(x) ? (Math.round(x * 10) / 10).toLocaleString('de-DE') + ' %' : 'nicht bestimmbar';

  // ---------- Neuron ----------
  const summe = (w, x) => w.reduce((s, g, i) => s + g * x[i], 0), rund = x => Math.round(x * 1e9) / 1e9;
  const neuron = (w, s, x) => rund(summe(w, x)) >= rund(s) ? 1 : 0;
  // Delta-Lernregel: Gewicht neu = Gewicht + Lernrate · (soll - ist) · Eingabe, Schwellenwert neu = Schwellenwert - Lernrate · (soll - ist)
  function lerne(w, s, x, soll, a) { const ist = neuron(w, s, x), d = soll - ist; return { ist, d, w: w.map((g, i) => rund(g + a * d * x[i])), s: rund(s - a * d) }; }

  const fehler = (D, w, s) => D.p.filter(p => neuron(w, s, p.x) !== p.soll).length;
  // Teil des Quadrats [a; b]², in dem w1 x1 + w2 x2 >= s gilt: [[x, y], …]
  function gebiet(w, s, a, b) { const f = p => w[0] * p[0] + w[1] * p[1] - s, e = [[a, a], [b, a], [b, b], [a, b]], r = []; e.forEach((p, i) => { const q = e[(i + 1) % 4], u = f(p), v = f(q); if (u >= 0) r.push(p); if ((u >= 0) !== (v >= 0)) { const t = u / (u - v); r.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } }); return r; }
  // Strecke der Trenngeraden im Quadrat oder null
  function gerade(w, s, a, b) { const l = []; if (w[1]) for (const x of [a, b]) { const y = (s - w[0] * x) / w[1]; if (y >= a && y <= b) l.push([x, y]); } if (w[0]) for (const y of [a, b]) { const x = (s - w[1] * y) / w[0]; if (x > a && x < b) l.push([x, y]); } return l.length >= 2 ? [l[0], l[l.length - 1]] : null; }
  // Ebene mit Punkten, Gebiet und Trenngerade. D: {max: 1 | größte Koordinate, achse?, p: [{x: [x1, x2], soll: 0 | 1, name?}]}. o: {dran: Index, zellen: Funktion}
  function ebene(D, w, s, o = {}) {
    const eins = D.max === 1, a = eins ? -.5 : 0, b = eins ? 1.5 : D.max, B = 340, R = 40, px = x => R + (x - a) / (b - a) * B, py = y => 12 + B - (y - a) / (b - a) * B, ti = eins ? [0, 1] : [0, 5, 10, 15, 20, 25].filter(t => t <= D.max), g = w && gerade(w, s, a, b), poly = w ? gebiet(w, s, a, b) : [], ach = D.achse || ['x₁', 'x₂'];
    let zellen = ''; if (o.netz) { const n = 40, d = (b - a) / n; for (let i = 0; i < n; i++) for (let j = 0, v = -1; j <= n; j++) { const an = j < n && o.netz([a + (j + .5) * d, a + (i + .5) * d]); if (an && v < 0) v = j; if (!an && v >= 0) { zellen += `<rect class="ein" x="${px(a + v * d).toFixed(1)}" y="${py(a + (i + 1) * d).toFixed(1)}" width="${((j - v) * B / n).toFixed(1)}" height="${(B / n + .4).toFixed(1)}"/>`; v = -1; } } }
    return `<svg class="ne-e" viewBox="0 0 ${B + R + 12} ${B + 54}" role="img" aria-label="Punkte in der Ebene. Die gefüllte Fläche hat die Ausgabe 1.${w ? ` Falsch eingeordnet: ${fehler(D, w, s)} von ${D.p.length}.` : ''}"><rect class="rand" x="${R}" y="12" width="${B}" height="${B}"/>${zellen}${poly.length > 2 ? `<polygon class="ein" points="${poly.map(p => `${px(p[0]).toFixed(1)},${py(p[1]).toFixed(1)}`).join(' ')}"/>` : ''}${ti.map(t => `<line class="gi" x1="${px(t)}" x2="${px(t)}" y1="12" y2="${12 + B}"/><line class="gi" x1="${R}" x2="${R + B}" y1="${py(t)}" y2="${py(t)}"/><text x="${px(t)}" y="${B + 30}" text-anchor="middle">${t}</text><text x="${R - 8}" y="${py(t) + 4}" text-anchor="end">${t}</text>`).join('')}<text x="${R + B / 2}" y="${B + 48}" text-anchor="middle">${ach[0]}</text><text transform="translate(12 ${12 + B / 2}) rotate(-90)" text-anchor="middle">${ach[1]}</text>${g ? `<line class="tg" x1="${px(g[0][0])}" y1="${py(g[0][1])}" x2="${px(g[1][0])}" y2="${py(g[1][1])}"/>` : ''}${D.p.map((p, i) => { const ist = o.stumm ? p.soll : o.netz ? o.netz(p.x) : neuron(w, s, p.x), x = px(p.x[0]), y = py(p.x[1]); return `<g>${o.dran === i ? `<circle class="dran" cx="${x}" cy="${y}" r="15"/>` : ''}${p.soll ? `<circle class="p1" cx="${x}" cy="${y}" r="8"/>` : `<rect class="p0" x="${x - 7}" y="${y - 7}" width="14" height="14"/>`}${ist !== p.soll && !o.stumm ? `<path class="x" d="M${x - 12} ${y - 12}L${x + 12} ${y + 12}M${x + 12} ${y - 12}L${x - 12} ${y + 12}"/>` : ''}<title>${p.name ? esc(p.name) + ', ' : ''}soll ${p.soll}</title></g>`; }).join('')}</svg>`;
  }

  // ---------- Zufällige Datensätze mit eindeutigem Baum: auf einer Seite Blätter in Tiefe 2, auf der anderen bis Tiefe 3 ----------
  const THEMEN = [
    { t: 'Ist eine E-Mail Spam?', ding: 'E-Mail', attr: [['Link', 'ja', 'nein'], ['Absender', 'bekannt', 'fremd'], ['Anrede', 'persönlich', 'allgemein']], ziel: ['Spam', 'ja', 'nein'] },
    { t: 'Ist ein Pilz aus dem Zauberwald giftig?', ding: 'Pilz', attr: [['Hut', 'rot', 'braun'], ['Punkte', 'ja', 'nein'], ['Geruch', 'süß', 'scharf']], ziel: ['giftig', 'ja', 'nein'] },
    { t: 'Kommt Mia mit ins Freibad?', ding: 'Tag', attr: [['Wetter', 'sonnig', 'bewölkt'], ['Ferien', 'ja', 'nein'], ['Freunde', 'dabei', 'verreist']], ziel: ['Freibad', 'ja', 'nein'] },
    { t: 'Fällt die Maschine bald aus?', ding: 'Maschine', attr: [['Geräusch', 'laut', 'leise'], ['Temperatur', 'heiß', 'normal'], ['Alter', 'alt', 'neu']], ziel: ['Ausfall', 'ja', 'nein'] },
    { t: 'Ist das unbekannte Tier ein Nachttier?', ding: 'Tier', attr: [['Augen', 'groß', 'klein'], ['Fell', 'dunkel', 'hell'], ['Ohren', 'lang', 'kurz']], ziel: ['Nachttier', 'ja', 'nein'] },
    { t: 'Gefällt Ben das Lied?', ding: 'Lied', attr: [['Tempo', 'schnell', 'langsam'], ['Gesang', 'ja', 'nein'], ['Länge', 'lang', 'kurz']], ziel: ['gefällt', 'ja', 'nein'] }];
  // Seiten der Wurzel: größte Tiefe der Blätter je Zweig, aufsteigend, zum Beispiel [2, 3]
  const form = N => N.kinder ? N.kinder.map(tiefe).sort() : [], passt = (D, N) => form(N).join() === '2,3' && knoten(N).every(k => !k.gleich) && blaetter(N).every(b => b.i.length && rein(D, b.i));
  // Alle passenden Muster für n Zeilen bis auf Vertauschen von Attributen, Werten und Klassen: [[Nummer der Zeile 0 bis 7, Klasse 0 | 1], …]. Einmal auszählen, danach nur noch abwandeln.
  const MUSTER = {}, BIT = { attr: ['a', 'b', 'c'].map(n => ({ n, w: ['0', '1'] })), ziel: { n: 'z', w: ['0', '1'] } };
  function muster(n) {
    if (MUSTER[n]) return MUSTER[n]; const l = [], w = (c, a) => c >> a & 1;
    for (let k = 0; k < 8; k++) { const p = k & 1 ? 1 : 2, f = Array.from({ length: 8 }, (_, c) => w(c, 0) ? w(c, 2) ? w(c, 1) ^ (k >> 1 & 1) : 0 : w(c, p) ^ (k >> 2 & 1));
      (function geh(c, offen, da) { if (c === 8) { if (offen || new Set(da).size < 6) return; const D = { ...BIT, z: da.map(x => [w(x, 0), w(x, 1), w(x, 2), f[x]].map(String)) }; if (passt(D, baue(D))) l.push(da.map(x => [x, f[x]])); return; } for (let m = 0; m <= Math.min(offen, n - 5); m++) geh(c + 1, offen - m, [...da, ...Array(m).fill(c)]); })(0, n, []); }
    return MUSTER[n] = l;
  }
  function zufall(rnd, { n = 8, thema = null } = {}) {
    const T = thema || rnd.pick(THEMEN), ord = rnd.mische([0, 1, 2]), dreh = [0, 0, 0, 0].map(() => rnd.int(0, 1));
    const D = { t: T.t, ding: T.ding, attr: T.attr.map(([n, ...w]) => ({ n, w })), ziel: { n: T.ziel[0], w: T.ziel.slice(1) } }; D.z = rnd.mische(rnd.pick(muster(n))).map(([c, k]) => [...T.attr.map((a, i) => a[1 + ((c >> ord[i] & 1) ^ dreh[i])]), T.ziel[1 + (k ^ dreh[3])]]); return { D, N: baue(D) };
  }
  // Testdaten zu einem Baum mit beiden Arten von Fehlern
  function zufallTest(rnd, D, N, n = 8) { for (;;) { const z = Array.from({ length: n }, () => { const x = D.attr.map(a => rnd.pick(a.w)), k = klassifiziere(D, N, x).klasse; return [...x, rnd.int(1, 10) <= 3 ? D.ziel.w.find(w => w !== k) : k]; }), m = matrix(D, N, z); if (m.fp && m.fn && m.rp && m.rn && m.fp !== m.fn && m.fp + m.fn < n / 2) return { z, m }; } }

  // ---------- Darstellung ----------
  // o: {wahl: Menge gewählter Zeilen (andere blass), ohne: true (Zielspalte mit ?), zusatz: [Überschrift, [Zelle …]], kl}
  function tabelle(D, zeilen = D.z, o = {}) { const namen = o.namen || D.namen; return `<div class="ki-tw"><table class="ki-t"><thead><tr><th scope="col">${namen ? esc(D.ding || 'Name') : 'Nr.'}</th>${D.attr.map(a => `<th scope="col">${esc(a.n)}</th>`).join('')}<th scope="col" class="z">${esc(D.ziel.n)}</th>${o.zusatz ? `<th scope="col">${esc(o.zusatz[0])}</th>` : ''}</tr></thead><tbody>${zeilen.map((z, i) => `<tr${o.wahl && !o.wahl.has(i) ? ' class="blass"' : o.dran === i ? ' class="dran"' : ''}><th scope="row">${namen ? esc(namen[i]) : i + 1}</th>${D.attr.map((_, a) => `<td>${esc(z[a])}</td>`).join('')}<td class="z k${D.ziel.w.indexOf(z[D.attr.length])}">${o.ohne ? '?' : esc(z[D.attr.length])}</td>${o.zusatz ? `<td>${o.zusatz[1][i] || ''}</td>` : ''}</tr>`).join('')}</tbody></table></div>`; }
  // Baum zeichnen. Knoten mit offen: true erscheinen als Fragezeichen. o: {weg: [Knoten], dran: Knoten, knopf: true (offene Knoten anklickbar, data-k = Pfad wie "01"), zahlen: true (Anzahl je Klasse im Blatt), leer: true (nur die Form)}
  function svg(D, N, o = {}) {
    const B = o.b || 104, H = 84, l = blaetter(N), weg = new Set(o.weg || []), pos = new Map(); l.forEach((b, i) => pos.set(b, B / 2 + i * B)); const x = k => pos.has(k) ? pos.get(k) : (pos.set(k, (x(k.kinder[0]) + x(k.kinder.at(-1))) / 2), pos.get(k)); x(N);
    const breit = l.length * B, hoch = 52 + tiefe(N) * H, y = k => 26 + (k.tiefe - N.tiefe) * H, kanten = [], ks = [];
    (function geh(k, pfad) {
      if (k.kinder) k.kinder.forEach((c, i) => { const an = weg.has(k) && weg.has(c), mx = (x(k) + x(c)) / 2, my = (y(k) + y(c)) / 2; kanten.push(`<path class="ki-e${an ? ' an' : ''}" d="M${x(k)} ${y(k) + 17}L${x(c)} ${y(c) - 17}"/><text class="ki-w${an ? ' an' : ''}" x="${mx + (x(c) < x(k) ? -9 : 9)}" y="${my - 2}" text-anchor="${x(c) < x(k) ? 'end' : 'start'}">${o.leer ? '' : esc(D.attr[k.attr].w[i])}</text>`); geh(c, pfad + i); });
      const t = k.offen ? '?' : k.kinder ? D.attr[k.attr].n : k.klasse, w = o.leer ? k.kinder ? 84 : 62 : Math.min(B - 8, Math.max(46, String(t).length * 9 + 22)), kl = k.offen ? 'offen' : k.kinder ? 'kn' : 'bl k' + D.ziel.w.indexOf(k.klasse);
      ks.push(`<g class="ki-k ${o.leer ? 'leer' : kl}${weg.has(k) ? ' an' : ''}${o.dran === k ? ' dran' : ''}"${o.knopf && k.offen ? ` data-k="${pfad}" tabindex="0" role="button" aria-label="Offener Knoten, ${k.i.length} Datensätze"` : ''}><rect x="${x(k) - w / 2}" y="${y(k) - 17}" width="${w}" height="34" rx="${k.kinder || k.offen ? 8 : 17}"/>${o.leer ? '' : `<text x="${x(k)}" y="${y(k) + 5}">${esc(t)}</text>`}${o.zahlen && !k.kinder && !o.leer ? `<text class="ki-z" x="${x(k)}" y="${y(k) + 33}">${anzahl(D, k.i).join(' : ')}</text>` : ''}</g>`);
    })(N, '');
    return `<svg class="ki-baum" viewBox="0 0 ${breit} ${hoch + (o.zahlen ? 12 : 0)}" style="max-width:${breit * 1.15}px" role="${o.knopf ? 'group' : 'img'}" aria-label="${esc(o.leer ? 'Leerer Entscheidungsbaum zum Ausfüllen' : 'Entscheidungsbaum: ' + satz(D, N))}">${kanten.join('')}${ks.join('')}</svg>`;
  }
  // Baum als Text für Screenreader
  const satz = (D, N) => N.offen ? 'noch offen' : N.kinder ? N.kinder.map((c, i) => `${D.attr[N.attr].n} ${D.attr[N.attr].w[i]}: ${c.kinder ? '(' + satz(D, c) + ')' : satz(D, c)}`).join('; ') : N.klasse;
  // Konfusionsmatrix. o: {knopf: true (Zellen sind Knöpfe data-z), an: Zelle, leer: true, namen: false (ohne Fachwörter)}
  function matrixHtml(D, m, o = {}) { const [p, n] = D.ziel.w.map(w => `${esc(D.ziel.n)}: ${esc(w)}`), c = k => { const t = `<b>${o.leer ? '&nbsp;' : m[k]}</b>${o.namen === false ? '' : `<span>${ZELLEN[k]}</span>`}`; return `<td class="ki-m-${k[0]}${o.an === k ? ' an' : ''}">${o.knopf ? `<button type="button" data-z="${k}">${t}</button>` : t}</td>`; }; return `<div class="ki-tw"><table class="ki-m"><thead><tr><td></td><th scope="colgroup" colspan="2">Vorhersage</th></tr><tr><th scope="col">tatsächlich</th><th scope="col">${p}</th><th scope="col">${n}</th></tr></thead><tbody><tr><th scope="row">${p}</th>${c('rp')}${c('fn')}</tr><tr><th scope="row">${n}</th>${c('fp')}${c('rn')}</tr></tbody></table></div>`; }
  // Abbildung zu einer Aufgabe der Üben-App: {D, tab: true, baum: true, ohne: true (neue Zeilen ohne Klasse), test: [Zeilen], m: Konfusionsmatrix, wahl: [Zeilen]}
  const teil = q => { const D = q.D; return (q.tab ? tabelle(D, D.z, { wahl: q.wahl ? new Set(q.wahl) : null }) : '') + (q.baum ? svg(D, baue(D)) : '') + (q.test ? tabelle(D, q.test, { ohne: q.ohne }) : '') + (q.m ? matrixHtml(D, q.m, { namen: false }) : ''); };

  const K = { esc, anzahl, mehrheit, rein, alle, teile, waehle, baue, klassifiziere, blaetter, knoten, tiefe, ZELLEN, zelle, matrix, KENN, prozent, pz, summe, neuron, lerne, rund, fehler, gebiet, gerade, ebene, THEMEN, form, passt, zufall, zufallTest, tabelle, svg, satz, matrixHtml, teil };
  const W = typeof window !== 'undefined' ? window : globalThis; (W.LernLab = W.LernLab || {}).ki = K; if (typeof module !== 'undefined') module.exports = K;
})();
