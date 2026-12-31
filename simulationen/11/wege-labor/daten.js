// Wege-Labor: Startgraphen, Algorithmen in Worten und das Straßennetz für das Navi. scripts/check.mjs prüft die Aussagen mit js/graph.js.
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, X = (G.LernLab && G.LernLab.graph) || require('../../../js/graph.js');
  const BFS = X.aus('A 60 60, B 205 45, C 85 210, D 330 80, E 215 175, F 355 215', 'A-B, A-C, B-D, B-E, C-E, D-F'), DIJ = X.aus('A 60 120, B 200 45, C 160 230, D 330 60, E 300 200, F 415 140', 'A-B 7, A-C 3, B-C 2, B-D 4, C-E 8, D-E 1, D-F 6, E-F 3', { gewichtet: true });
  // Algorithmen: [Einrückung, Text]
  const ALG_BFS = [[0, 'Reihe den Startknoten in die Warteschlange ein und markiere ihn als besucht.'], [0, 'Wiederhole, solange die Warteschlange nicht leer ist:'], [1, 'Entnimm den vordersten Knoten k.'], [1, 'Gehe alle Nachbarn n von k durch:'], [2, 'Wenn n noch nicht besucht ist, markiere n als besucht und reihe n hinten ein.']];
  const ALG_DIJ = [[0, 'Der Startknoten hat die Entfernung 0. Alle anderen Entfernungen sind noch unbekannt.'], [0, 'Wiederhole, solange es unfertige Knoten mit bekannter Entfernung gibt:'], [1, 'Wähle davon den Knoten k mit der kleinsten Entfernung. Er ist jetzt fertig.'], [1, 'Gehe alle unfertigen Nachbarn n von k durch:'], [2, 'Berechne: Entfernung von k plus Gewicht der Kante von k nach n.'], [2, 'Ist das kleiner als die bisherige Entfernung von n oder ist diese unbekannt, trage den neuen Wert ein und k als Vorgänger.']];

  // ---------- Navi: Straßen mit Zeit (min), Länge (km) und Energie (Wh). wohn: führt durch ein Wohngebiet ----------
  const ORTE = X.aus('Zuhause 70 190, Auffahrt 150 55, Abfahrt 345 55, Markt 200 175, Brücke 335 175, Siedlung 150 300, Schule 335 300, Büro 460 180', '', { gewichtet: true });
  const STRASSEN = [['Zuhause', 'Auffahrt', 4, 3, 500], ['Auffahrt', 'Abfahrt', 7, 14, 3100, 'autobahn'], ['Abfahrt', 'Büro', 4, 3, 500], ['Zuhause', 'Markt', 6, 4, 600], ['Markt', 'Brücke', 7, 4, 600, 'bruecke'], ['Brücke', 'Büro', 6, 4, 600], ['Zuhause', 'Siedlung', 6, 2, 650, 'wohn'], ['Siedlung', 'Schule', 8, 2, 650, 'wohn'], ['Schule', 'Büro', 7, 3, 700, 'wohn'], ['Markt', 'Siedlung', 4, 1, 250, 'wohn'], ['Brücke', 'Schule', 4, 1, 250, 'wohn']];
  const nr = n => ORTE.k.findIndex(k => k.n === n), STAU = [{ autobahn: 0, bruecke: 0 }, { autobahn: 12, bruecke: 0 }, { autobahn: 12, bruecke: 6 }];
  // ziel: 'zeit' | 'km' | 'wh', stau: 0 bis 2, meiden: Wohngebiete zählen dreifach
  function navi(ziel, stau, meiden) {
    const N = { ...ORTE, m: X.leer(ORTE.k.length) }, K = { ...ORTE, m: X.leer(ORTE.k.length) }, summe = { zeit: 0, km: 0, wh: 0, wohn: 0 }, S = STRASSEN.map(([a, b, zeit, km, wh, art]) => ({ a: nr(a), b: nr(b), zeit: zeit + ((art && STAU[stau][art]) || 0), km, wh, art }));
    for (const s of S) { N.m[s.a][s.b] = N.m[s.b][s.a] = s[ziel]; K.m[s.a][s.b] = K.m[s.b][s.a] = s[ziel] * (meiden && s.art === 'wohn' ? 3 : 1); }
    const T = X.dijkstra(K, nr('Zuhause')), w = X.weg(T[T.length - 1].vor, nr('Büro')); w.slice(1).forEach((b, i) => { const s = S.find(s => s.a === w[i] && s.b === b || s.b === w[i] && s.a === b); summe.zeit += s.zeit; summe.km += s.km; summe.wh += s.wh; if (s.art === 'wohn') summe.wohn++; }); return { G: N, weg: w, summe };
  }
  const D = { BFS, DIJ, ALG_BFS, ALG_DIJ, navi, STAU }; (G.LernLab = G.LernLab || {}).wegeLabor = D; if (typeof module !== 'undefined') module.exports = D;
})();
