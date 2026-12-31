// Graphen (Informatik 11): Datenmodell mit Adjazenzmatrix, Eigenschaften, Breitensuche und Dijkstra-Algorithmus in Einzelschritten, Zeichnung als SVG. Läuft im Browser und in Node.
// Graph: {k: [{n: 'A', x, y, z?: true}], m: [[0, 4], [4, 0]], gerichtet, gewichtet}. m[i][j] ist das Gewicht der Kante von i nach j, 0 bedeutet: keine Kante. Ohne Gewichte steht 1. z: besonderer Knoten (doppelter Rand).
// LernLab.graph: .aus('A 60 60, B 200 60', 'A-B 4, B>C', {gerichtet, gewichtet}) · .kanten(G) · .nachbarn(G, i) · .grad · .pfad(G, a, b) mit den wenigsten Kanten · .zusammen(G) → {schwach, stark, ohne: [a, b]} · .zyklus(G) → [i, …, i] | null
//   · .breitensuche(G, start) und .dijkstra(G, start) → Liste von Zuständen · .weg(vor, ziel) · .svg(G, o) · .matrix(G, o) · .zufall(o) · .satz(G)
(() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), leer = n => Array.from({ length: n }, () => Array(n).fill(0));

  function aus(knoten, kanten, o = {}) {
    const k = knoten.split(',').map(t => { const w = t.trim().split(/\s+/), y = +w.pop(), x = +w.pop(), n = w.join(' '); return n.endsWith('*') ? { n: n.slice(0, -1), x, y, z: true } : { n, x, y }; }), nr = n => { const i = k.findIndex(x => x.n === n.trim()); if (i < 0) throw new Error('Knoten fehlt: ' + n); return i; }, G = { k, m: leer(k.length), gerichtet: !!o.gerichtet, gewichtet: !!o.gewichtet };
    for (const t of kanten.split(',').map(s => s.trim()).filter(Boolean)) { const r = /^(.+?)([->])(.+?)(?:\s+(\d+))?$/.exec(t), a = nr(r[1]), b = nr(r[3]), g = r[4] ? +r[4] : 1; G.m[a][b] = g; if (!G.gerichtet) G.m[b][a] = g; } return G;
  }
  const kopie = G => ({ ...G, k: G.k.map(x => ({ ...x })), m: G.m.map(z => [...z]) });
  const kanten = G => { const l = []; G.m.forEach((z, a) => z.forEach((g, b) => { if (g && (G.gerichtet || a < b)) l.push({ a, b, g }); })); return l; };
  const nachbarn = (G, i) => G.m[i].flatMap((g, j) => g ? [j] : []), grad = (G, i) => nachbarn(G, i).length;
  const weg = (vor, z) => { const l = [z]; while (vor[l[0]] !== null && vor[l[0]] !== undefined && vor[l[0]] >= 0) l.unshift(vor[l[0]]); return l; };
  function pfad(G, a, b) { const S = breitensuche(G, a), e = S[S.length - 1]; return e.besucht[b] ? weg(e.vor, b) : null; }
  const erreichbar = (G, a) => { const S = breitensuche(G, a); return S[S.length - 1].besucht; };
  function zusammen(G) {
    const n = G.k.length, U = { ...G, m: G.m.map((z, i) => z.map((g, j) => g || G.m[j][i])) }, fehlt = H => { for (let a = 0; a < n; a++) { const b = erreichbar(H, a).indexOf(false); if (b >= 0) return [a, b]; } return null; };
    const s = n ? fehlt(U) : null, t = n ? fehlt(G) : null; return { schwach: !s, stark: !t, ohne: s || t };
  }
  // Zyklus: Pfad, der zum Ausgangsknoten zurückführt und jede Kante höchstens einmal benutzt. Ungerichtet braucht er deshalb mindestens drei Knoten. Geliefert wird ein kürzester.
  function zyklus(G) {
    let best = null; for (const { a, b } of kanten(G)) { const H = kopie(G); if (!G.gerichtet) H.m[a][b] = H.m[b][a] = 0; const p = pfad(H, b, a); if (p && (!best || p.length + 1 < best.length)) best = [a, ...p]; } return best;
  }

  // ---------- Algorithmen: Liste von Zuständen, der erste ist der Zustand nach der Vorbereitung ----------
  // dran: Knoten, der gerade bearbeitet wird · neu: dabei eingereihte Knoten · schlange: alle je eingereihten Knoten, vorne: Zahl der schon entnommenen
  function breitensuche(G, s) {
    const n = G.k.length, besucht = Array(n).fill(false), vor = Array(n).fill(null), ent = Array(n).fill(null), schlange = [s]; besucht[s] = true; ent[s] = 0; let vorne = 0;
    const l = [{ dran: null, neu: [s], besucht: [...besucht], vor: [...vor], ent: [...ent], schlange: [...schlange], vorne }];
    while (vorne < schlange.length) { const k = schlange[vorne++], neu = []; for (const i of nachbarn(G, k)) if (!besucht[i]) { besucht[i] = true; vor[i] = k; ent[i] = ent[k] + 1; schlange.push(i); neu.push(i); } l.push({ dran: k, neu, besucht: [...besucht], vor: [...vor], ent: [...ent], schlange: [...schlange], vorne }); }
    return l;
  }
  // d: vorläufige Entfernung (null = noch unbekannt) · fertig: endgültig · proben: Nachbarn mit alter und neuer Entfernung. Bei gleicher Entfernung kommt der Knoten mit der kleineren Nummer zuerst.
  function dijkstra(G, s) {
    const n = G.k.length, d = Array(n).fill(null), vor = Array(n).fill(null), fertig = Array(n).fill(false); d[s] = 0; const l = [{ dran: null, proben: [], d: [...d], vor: [...vor], fertig: [...fertig] }];
    for (;;) { let k = -1; for (let i = 0; i < n; i++) if (!fertig[i] && d[i] !== null && (k < 0 || d[i] < d[k])) k = i; if (k < 0) return l; fertig[k] = true; const proben = [];
      for (const i of nachbarn(G, k)) if (!fertig[i]) { const neu = d[k] + G.m[k][i], alt = d[i], besser = alt === null || neu < alt; proben.push({ i, alt, neu, besser }); if (besser) { d[i] = neu; vor[i] = k; } } l.push({ dran: k, proben, d: [...d], vor: [...vor], fertig: [...fertig] }); }
  }

  // ---------- Darstellung ----------
  const name = (G, i) => G.k[i].n, pfeil = G => G.gerichtet ? ' → ' : ' – ', wegText = (G, l) => l.map(i => name(G, i)).join(pfeil(G));
  const satz = G => { const l = kanten(G), g = e => G.gewichtet ? ` (${e.g})` : ''; return `${G.gerichtet ? 'Gerichteter' : 'Ungerichteter'} Graph mit ${G.k.length} Knoten: ${G.k.map(x => x.n).join(', ')}. ${l.length ? `Kanten: ${l.map(e => `${name(G, e.a)}${G.gerichtet ? ' nach ' : ' und '}${name(G, e.b)}${g(e)}`).join(', ')}.` : 'Noch keine Kanten.'}`; };
  const R = 21;
  // Linie von a nach b, am Rand der Kreise abgeschnitten. Gibt es in einem gerichteten Graphen auch die Gegenrichtung, sind beide Kanten gebogen.
  function linie(G, a, b) {
    const A = G.k[a], B = G.k[b], dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, bogen = G.gerichtet && G.m[b][a] && G.m[a][b] ? 20 : 0, nx = -dy / L, ny = dx / L, cx = (A.x + B.x) / 2 + nx * bogen * 2, cy = (A.y + B.y) / 2 + ny * bogen * 2, r = (P, z) => { const l = Math.hypot(cx - P.x, cy - P.y) || 1; return [P.x + (cx - P.x) / l * z, P.y + (cy - P.y) / l * z]; };
    const [x1, y1] = r(A, R + 1), [x2, y2] = r(B, R + (G.gerichtet ? 11 : 1)), rund = v => Math.round(v * 10) / 10; const mx = (A.x + B.x) / 2 + nx * bogen, my = (A.y + B.y) / 2 + ny * bogen;
    const w = Math.atan2(y2 - cy, x2 - cx), sp = [[11, 0], [-1, 5.5], [-1, -5.5]].map(([u, v]) => `${rund(x2 + u * Math.cos(w) - v * Math.sin(w))} ${rund(y2 + u * Math.sin(w) + v * Math.cos(w))}`); return { d: bogen ? `M${rund(x1)} ${rund(y1)}Q${rund(cx)} ${rund(cy)} ${rund(x2)} ${rund(y2)}` : `M${rund(x1)} ${rund(y1)}L${rund(x2)} ${rund(y2)}`, sp: `M${sp.join('L')}Z`, mx: rund(mx), my: rund(my) };
  }
  // Platz für eine Zahl neben dem Knoten: unten, oben, rechts oder links, wo keine Kante stört
  function neben(G, i) { const A = G.k[i], w = G.k.flatMap((B, j) => G.m[i][j] || G.m[j][i] ? [[(B.x - A.x) / Math.hypot(B.x - A.x, B.y - A.y), (B.y - A.y) / Math.hypot(B.x - A.x, B.y - A.y)]] : []), S = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([u, v]) => ({ u, v, w: Math.max(-1, ...w.map(([a, b]) => a * u + b * v)) })), s = S.find(x => x.w < .75) || S.sort((a, b) => a.w - b.w)[0]; return [A.x + s.u * (R + 15), A.y + s.v * (R + 13) + 5]; }
  // o: {knoten: {i: Klasse}, kanten: [[a, b], …] hervorgehoben, unten: {i: Text unter dem Knoten}, knopf: i => aria-label (Knoten bedienbar), an: [a, b] ausgewählte Kante, kantenKnopf, b, h, lang: Namen stehen unter den Knoten, im Kreis steht die Nummer}
  function svg(G, o = {}) {
    const lang = o.lang !== undefined ? o.lang : G.k.some(x => x.n.length > 3), an = new Set((o.kanten || []).flatMap(([a, b]) => G.gerichtet ? [`${a},${b}`] : [`${a},${b}`, `${b},${a}`])), B = o.b || Math.max(200, ...G.k.map(x => x.x + (lang ? 56 : o.unten ? 50 : 34))), H = o.h || Math.max(120, ...G.k.map(x => x.y + (lang ? 48 : o.unten ? 52 : 34)));
    const E = kanten(G).map(e => { const l = linie(G, e.a, e.b), w = o.an && (o.an[0] === e.a && o.an[1] === e.b); return `<g class="gr-e${an.has(`${e.a},${e.b}`) ? ' an' : ''}${w ? ' wahl' : ''}"${o.kantenKnopf ? ` data-ka="${e.a}" data-kb="${e.b}" tabindex="0" role="button" aria-label="Kante ${esc(name(G, e.a))}${G.gerichtet ? ' nach ' : ' und '}${esc(name(G, e.b))}${G.gewichtet ? ', Gewicht ' + e.g : ''}"` : ''}>${o.kantenKnopf ? `<path class="tr" d="${l.d}"/>` : ''}<path d="${l.d}"/>${G.gerichtet ? `<path class="sp" d="${l.sp}"/>` : ''}${G.gewichtet ? `<text class="gr-g" x="${l.mx}" y="${l.my + 5.5}">${e.g}</text>` : ''}</g>`; }).join('');
    const K = G.k.map((x, i) => `<g class="gr-k ${(o.knoten && o.knoten[i]) || ''}${x.z ? ' z' : ''}" data-i="${i}"${o.knopf ? ` tabindex="0" role="button" aria-label="${esc(o.knopf(i))}"` : ''}><circle cx="${x.x}" cy="${x.y}" r="${R}"/>${x.z ? `<circle class="innen" cx="${x.x}" cy="${x.y}" r="${R - 4}"/>` : ''}<text x="${x.x}" y="${x.y + 6}">${esc(lang ? i : x.n)}</text>${lang ? `<text class="gr-n" x="${x.x}" y="${x.y + R + 17}">${esc(x.n)}</text>` : ''}${o.unten && o.unten[i] !== undefined ? (([u, v]) => `<text class="gr-u" x="${u}" y="${v}">${esc(o.unten[i])}</text>`)(lang ? [x.x + R + 7, x.y - R + 5] : neben(G, i)) : ''}</g>`).join('');
    return `<svg class="gr" viewBox="0 0 ${B} ${H}" style="max-width:${B * 1.25}px" ${o.knopf ? 'role="group"' : 'role="img"'} aria-label="${esc(satz(G))}">${E}${K}</svg>`;
  }
  // Adjazenzmatrix als Tabelle. o: {an: [a, b], zeile: i, klick: true (Zellen sind Knöpfe mit data-a, data-b), nummern: true, aendern: Menge von "a,b"}
  function matrix(G, o = {}) {
    const kopf = i => `${esc(name(G, i))}${o.nummern ? `<small>${i}</small>` : ''}`, z = o.neu || new Set(); return `<div class="gr-mw" tabindex="0" role="region" aria-label="Adjazenzmatrix"><table class="gr-m"><thead><tr><th scope="col"><span class="visually-hidden">von / nach</span></th>${G.k.map((_, j) => `<th scope="col"${o.an && o.an[1] === j ? ' class="an"' : ''}>${kopf(j)}</th>`).join('')}</tr></thead><tbody>${G.k.map((_, i) => `<tr${o.zeile === i ? ' class="an"' : ''}><th scope="row"${o.an && o.an[0] === i ? ' class="an"' : ''}>${kopf(i)}</th>${G.m[i].map((g, j) => { const k = [i === j ? 'dia' : '', g ? 'ja' : '', o.an && o.an[0] === i && o.an[1] === j ? 'an' : '', z.has(`${i},${j}`) ? 'neu' : ''].filter(Boolean).join(' '); return `<td class="${k}">${o.klick && i !== j ? `<button type="button" data-a="${i}" data-b="${j}" aria-label="Zeile ${esc(name(G, i))}, Spalte ${esc(name(G, j))}: ${g}">${g}</button>` : g}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
  }

  // ---------- Zufällige Graphen ----------
  // o: {n, gerichtet, gewichtet, dichte: Anteil der möglichen Kanten zwischen nahen Knoten, zusammen: true erzwingt schwachen Zusammenhang, zufall}. Die Knoten liegen auf einem versetzten Gitter, Kanten kreuzen sich nicht und laufen nicht durch andere Knoten.
  const ORTE = { 4: [[60, 60], [240, 50], [80, 210], [260, 200]], 5: [[60, 70], [200, 45], [330, 110], [110, 210], [260, 220]], 6: [[60, 60], [200, 45], [340, 70], [75, 210], [215, 195], [345, 215]], 7: [[55, 110], [165, 45], [305, 50], [190, 150], [385, 130], [90, 235], [290, 235]], 8: [[55, 60], [185, 45], [320, 60], [115, 150], [255, 145], [390, 160], [60, 250], [210, 250]] };
  const schneidet = (p, q, r, s) => { const o = (a, b, c) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)); return p !== r && p !== s && q !== r && q !== s && o(p, q, r) !== o(p, q, s) && o(r, s, p) !== o(r, s, q); };
  const abstand = (P, A, B) => { const dx = B.x - A.x, dy = B.y - A.y, t = Math.max(0, Math.min(1, ((P.x - A.x) * dx + (P.y - A.y) * dy) / (dx * dx + dy * dy))); return Math.hypot(P.x - A.x - t * dx, P.y - A.y - t * dy); };
  function zufall(o = {}) {
    const n = o.n || 6, z = o.zufall || Math.random, k = ORTE[n].map(([x, y], i) => ({ n: 'ABCDEFGH'[i], x, y })), mischen = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, ns = mischen(k.map(x => x.n)); k.forEach((x, i) => { x.n = ns[i]; }); k.sort((a, b) => a.n < b.n ? -1 : 1);
    const G = { k, m: leer(n), gerichtet: !!o.gerichtet, gewichtet: !!o.gewichtet }, paare = mischen(k.flatMap((_, a) => k.slice(a + 1).map((_, i) => [a, a + 1 + i]))), da = [], frei = ([a, b]) => !k.some((P, i) => i !== a && i !== b && abstand(P, k[a], k[b]) < 34) && !da.some(([c, d]) => schneidet(k[a], k[b], k[c], k[d])), gew = () => o.gewichtet ? 1 + Math.floor(z() * (o.max || 9)) : 1;
    const setze = ([a, b]) => { da.push([a, b]); if (!G.gerichtet) { G.m[a][b] = G.m[b][a] = gew(); return; } const r = z(); if (r < .45) G.m[a][b] = gew(); else if (r < .9) G.m[b][a] = gew(); else { G.m[a][b] = gew(); G.m[b][a] = gew(); } };
    const gruppe = k.map((_, i) => i), rest = []; for (const p of paare) { if (!frei(p)) continue; if (o.zusammen !== false && gruppe[p[0]] !== gruppe[p[1]]) { const [x, y] = [gruppe[p[0]], gruppe[p[1]]]; gruppe.forEach((g, i) => { if (g === y) gruppe[i] = x; }); setze(p); } else rest.push(p); }
    for (const p of rest) if (z() < (o.dichte === undefined ? .4 : o.dichte) && frei(p)) setze(p); return G;
  }

  const X = { aus, leer, kopie, kanten, nachbarn, grad, pfad, erreichbar, zusammen, zyklus, breitensuche, dijkstra, weg, wegText, svg, linie, matrix, zufall, satz, esc, R }, W = typeof window !== 'undefined' ? window : globalThis;
  (W.LernLab = W.LernLab || {}).graph = X; if (typeof module !== 'undefined') module.exports = X;
})();
