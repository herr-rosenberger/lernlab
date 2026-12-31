// Plan-Labor: Aufgaben mit Dauer und Voraussetzungen auf ein Team verteilen. Läuft im Browser und in Node.
// Regel der Simulation: Jede Person nimmt in jeder Stunde die oberste ihrer Aufgaben, deren Voraussetzungen fertig sind, und bleibt dabei, bis sie fertig ist.
(() => {
  const a = (id, n, d, ...vor) => ({ id, n, d, vor });
  const PROJEKTE = {
    arena: { titel: 'Arena-Abenteuer', aufgaben: [a('A', 'Klassendiagramm', 2), a('B', 'Karte entwerfen', 1), a('C', 'Klasse Heiltrank', 1, 'A'), a('D', 'Klasse Rucksack', 2, 'C'), a('E', 'Klasse Ort', 1, 'A'), a('F', 'Klasse Figur', 2, 'E'), a('G', 'Levelaufstieg', 2, 'A'), a('H', 'Welt aufbauen', 1, 'B', 'E'), a('I', 'Spiel aufbauen', 2, 'D', 'F', 'G', 'H'), a('J', 'Testen', 2, 'I'), a('K', 'Dokumentation', 2, 'A')],
      start: { A: 0, B: 0, C: 0, D: 0, E: 1, F: 1, G: 1, H: 1, I: 2, J: 2, K: 2 }, bestens: [18, 11, 9, 9, 9, 9], krank: { p: 1, von: 2, dauer: 3 } },
    center: { titel: 'Pokémon-Center', aufgaben: [a('A', 'Klassendiagramm', 2), a('B', 'Tabellenschema', 1, 'A'), a('C', 'Fragen sammeln', 1), a('D', 'Tabellen anlegen', 1, 'B'), a('E', 'Daten: Trainer', 2, 'D'), a('F', 'Daten: Buchungen', 1, 'E'), a('G', 'Einfache Abfragen', 2, 'C', 'D'), a('H', 'Abfragen mit JOIN', 2, 'F'), a('I', 'Knöpfe', 1, 'D'), a('J', 'Testen', 1, 'G', 'H', 'I'), a('K', 'Dokumentation', 2, 'B')],
      start: { A: 0, B: 1, C: 2, D: 0, E: 1, F: 2, G: 0, H: 1, I: 2, J: 0, K: 1 }, bestens: [16, 10, 10, 10, 10, 10], krank: { p: 0, von: 3, dauer: 3 } }
  };
  // wer: {id: Person}, n: Teamgröße, krank: {p, von, dauer, neu?: {id: Person}} → {dauer, teile: [{id, p, von, bis, verworfen?}], frei: Stunden ohne Arbeit je Person, ende: {id: Stunde}}
  // neu: Verteilung ab Beginn der Krankheit. Übernimmt jemand eine angefangene Aufgabe, beginnt sie von vorn. Fertige Aufgaben bleiben, wo sie sind.
  function simuliere(L, wer, n, krank) {
    const rest = {}, ende = {}, teile = [], dran = Array(n).fill(null), frei = Array(n).fill(0); let W = wer, t = 0; for (const x of L) rest[x.id] = x.d; let offen = L.length;
    while (offen && t < 200) {
      if (krank && t === krank.von && krank.neu) { for (const x of L) if (rest[x.id] > 0 && krank.neu[x.id] !== wer[x.id]) { if (rest[x.id] < x.d) { rest[x.id] = x.d; for (const y of teile) if (y.id === x.id) y.verworfen = true; } if (dran[wer[x.id]] === x.id) dran[wer[x.id]] = null; } W = { ...wer }; for (const x of L) if (rest[x.id] > 0) W[x.id] = krank.neu[x.id]; }
      const tun = []; for (let p = 0; p < n; p++) { if (krank && p === krank.p && t >= krank.von && t < krank.von + krank.dauer) continue; if (!dran[p]) { const x = L.find(y => W[y.id] === p && rest[y.id] > 0 && y.vor.every(v => ende[v] <= t)); dran[p] = x ? x.id : null; } if (dran[p]) tun.push(p); else frei[p]++; }
      for (const p of tun) { const id = dran[p], z = teile[teile.length - 1 - [...teile].reverse().findIndex(y => y.id === id && y.p === p && !y.verworfen)]; if (z && z.id === id && z.p === p && z.bis === t && !z.verworfen) z.bis++; else teile.push({ id, p, von: t, bis: t + 1 }); if (--rest[id] === 0) { ende[id] = t + 1; dran[p] = null; offen--; } } t++;
    }
    return { dauer: t, teile, frei, ende };
  }
  // Längste Kette voneinander abhängiger Aufgaben: {dauer, ids}
  function kette(L) { const m = {}, f = id => m[id] || (m[id] = (() => { const x = L.find(y => y.id === id), b = x.vor.map(f).sort((p, q) => q.dauer - p.dauer)[0]; return { dauer: x.d + (b ? b.dauer : 0), ids: [...(b ? b.ids : []), id] }; })()); return L.map(x => f(x.id)).sort((p, q) => q.dauer - p.dauer)[0]; }
  // Alle Aufgaben, die auf irgendeiner längsten Kette liegen: Verzögert sich eine davon, verzögert sich das Projekt
  function kritisch(L) { const g = kette(L).dauer; return L.filter(x => kette(L.map(y => y.id === x.id ? { ...y, d: y.d + 1 } : y)).dauer > g).map(x => x.id); }
  // Beste Verteilung durch vollständige Suche; nur Aufgaben aus ids sind frei wählbar. Personen, die noch nichts zu tun haben, sind austauschbar, wenn fest leer ist.
  function beste(L, n, basis, ids, sim) {
    let b = Infinity, w = null; const min = kette(L).dauer, wahl = { ...basis }, tausch = ids.length === L.length && !sim; const lauf = (i, bisher) => { if (b === min && !sim) return; if (i === ids.length) { const d = sim ? sim({ ...wahl }) : simuliere(L, wahl, n).dauer; if (d < b) { b = d; w = { ...wahl }; } return; } for (let p = 0; p < (tausch ? Math.min(n, bisher + 1) : n); p++) { wahl[ids[i]] = p; lauf(i + 1, Math.max(bisher, p + 1)); } }; lauf(0, 0); return { dauer: b, wer: w };
  }
  const bestensKrank = (L, wer, n, k) => { const da = simuliere(L, wer, n), ids = L.filter(x => da.ende[x.id] > k.von).map(x => x.id); return beste(L, n, wer, ids, neu => simuliere(L, wer, n, { ...k, neu }).dauer); };
  const D = { PROJEKTE, simuliere, kette, kritisch, beste, bestensKrank }; (G => { (G.LernLab = G.LernLab || {}).planLabor = D; })(typeof window !== 'undefined' ? window : globalThis); if (typeof module !== 'undefined') module.exports = D;
})();
