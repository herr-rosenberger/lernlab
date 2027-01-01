// Neuron-Labor: Datensätze, Trenngerade, Lernprotokoll, kleines Netz aus Schwellenwert-Neuronen. Rechnet mit js/ki.js, läuft im Browser und in Node.
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, K = (G.LernLab && G.LernLab.ki) || require('../../../js/ki.js'), T = (G.LernLab && G.LernLab.pokedexTabelle) || require('../../../lernapps/9/pokedex/daten.js');
  const X4 = [[0, 0], [0, 1], [1, 0], [1, 1]], logik = (n, f, t) => ({ n, t, max: 1, p: X4.map(x => ({ x, soll: f(...x) })) }), sp = T.spalten.map(s => s.n), hole = n => { const z = T.zeilen.find(x => x[1] === n); if (!z) throw new Error('Unbekannt: ' + n); const w = Object.fromEntries(sp.map((s, i) => [s, z[i]])); return { name: n, x: [w.verteidigung / 10, w.tempo / 10], soll: w.typ === 'Psycho' ? 1 : 0 }; };
  const POKE = ['Abra', 'Kleinstein', 'Hypno', 'Onix', 'Pantimos', 'Amonitas', 'Simsala', 'Kabutops', 'Mewtu', 'Georok', 'Xatu', 'Mogelbaum'];
  const DATEN = { und: logik('UND', (a, b) => a & b, 'Ausgabe 1 nur, wenn beide Eingaben 1 sind.'), oder: logik('ODER', (a, b) => a | b, 'Ausgabe 1, wenn mindestens eine Eingabe 1 ist.'), xor: logik('Entweder-oder', (a, b) => a ^ b, 'Ausgabe 1, wenn genau eine Eingabe 1 ist. Man nennt das auch XOR.'),
    poke: { n: 'Pokémon', max: 18, achse: ['Verteidigung : 10', 'Tempo : 10'], t: 'Psycho-Pokémon sollen die Ausgabe 1 bekommen, Gestein-Pokémon die Ausgabe 0.', p: POKE.map(hole) }, aus: { n: 'Pokémon mit Ausreißern', max: 18, achse: ['Verteidigung : 10', 'Tempo : 10'], t: 'Aerodactyl ist ein sehr schnelles Gestein-Pokémon, Isso ein sehr langsames Psycho-Pokémon.', p: [...POKE, 'Aerodactyl', 'Isso'].map(hole) } };
  // Lernen: ein Zustand Z = {w, s, i: Index des nächsten Beispiels, runde, f: Fehler in dieser Runde, fehler: [je Runde]}
  const start = () => ({ w: [0, 0], s: 0, i: 0, runde: 1, f: 0, fehler: [], log: [], fertig: false });
  function schritt(D, Z, a) { const p = D.p[Z.i], sum = K.rund(K.summe(Z.w, p.x)), r = K.lerne(Z.w, Z.s, p.x, p.soll, a), e = { p, i: Z.i, runde: Z.runde, vor: { w: Z.w, s: Z.s }, sum, ...r }; Z.log.push(e); if (Z.log.length > 60) Z.log.shift(); Z.w = r.w; Z.s = r.s; if (r.d) Z.f++; Z.i++; if (Z.i === D.p.length) { Z.fehler.push(Z.f); Z.fertig = Z.f === 0; Z.i = 0; Z.f = 0; Z.runde++; } return e; }
  // Netz mit zwei Eingängen, zwei Neuronen in der Zwischenschicht und einem Ausgabeneuron. N: {a: [w1, w2, s], b: [...], c: [...]}
  const netz = (N, x) => { const a = K.neuron(N.a.slice(0, 2), N.a[2], x), b = K.neuron(N.b.slice(0, 2), N.b[2], x); return { a, b, c: K.neuron(N.c.slice(0, 2), N.c[2], [a, b]) }; };
  const NETZE = { leer: { a: [1, 1, 1], b: [1, 1, 1], c: [1, 1, 1] }, xor: { a: [1, 1, 1], b: [1, 1, 2], c: [1, -1, 1] } };
  // Zahl der Gewichte und Schwellenwerte bei Schichten [n0, n1, …]
  const zaehle = l => ({ gewichte: l.slice(1).reduce((s, n, i) => s + n * l[i], 0), schwellen: l.slice(1).reduce((s, n) => s + n, 0) });
  const L = { DATEN, fehler: K.fehler, start, schritt, netz, NETZE, zaehle, X4 }; (G.LernLab = G.LernLab || {}).neuronLabor = L; if (typeof module !== 'undefined') module.exports = L;
})();
