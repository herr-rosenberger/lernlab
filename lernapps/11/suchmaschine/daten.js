// Suchmaschine: ein kleines erfundenes Web. Läuft im Browser und in Node. Seiten: [Adresse, Wörter, x, y], Links: [von, nach]
(() => {
  const SEITEN = [
    ['start.example', 'nachrichten wetter sport eis schule', 380, 40], ['eisdiele-luna.example', 'eis eisdiele vanille schokolade', 160, 225], ['eis-selber-machen.example', 'eis rezept vanille sahne', 320, 345], ['zoo-nordstadt.example', 'zoo tiere eisbär ausflug', 70, 350],
    ['schule-am-see.example', 'schule termine mensa sport', 650, 225], ['sportverein.example', 'sport schwimmen training verein', 735, 335], ['rezepte-tipps.example', 'rezept kuchen eis sahne', 270, 490], ['wetter-heute.example', 'wetter regen glatt eis', 120, 105],
    ['nachrichten.example', 'nachrichten wetter sport schule', 630, 105], ['schuelerzeitung.example', 'schule nachrichten test eis', 480, 300], ['billig-eis.example', 'eis angebot billig', 460, 450], ['insel-urlaub.example', 'urlaub insel strand eis', 135, 500]];
  const LINKS = [[0, 1], [0, 4], [0, 7], [0, 8], [1, 2], [1, 3], [2, 1], [2, 6], [3, 1], [4, 5], [4, 8], [4, 9], [5, 4], [6, 2], [6, 10], [7, 0], [8, 0], [8, 7], [8, 4], [9, 1], [9, 4], [10, 2], [11, 1]];
  const ZIEL = 10, FARM = [1, 2, 3, 4, 5].map((n, i) => [`link-tipp-${n}.example`, 'angebot links', [605, 648, 660, 643, 600][i], [335, 394, 460, 525, 580][i]]);   // Linkfarm: verlinkt nur billig-eis.example
  const netz = farm => { const s = farm ? [...SEITEN, ...FARM] : SEITEN; return { seiten: s.map(([adr, w, x, y]) => ({ adr, woerter: w.split(' '), x, y })), links: farm ? [...LINKS, ...FARM.flatMap((_, i) => [[ZIEL, 12 + i], [12 + i, ZIEL]])] : LINKS }; };
  const W = { netz, SEITEN, LINKS, FARM, ZIEL }, G = typeof window !== 'undefined' ? window : globalThis; (G.LernLab = G.LernLab || {}).miniweb = W; if (typeof module !== 'undefined') module.exports = W;
})();
