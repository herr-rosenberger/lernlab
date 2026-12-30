// Verbund-Labor: kleiner Ausschnitt der Liga-Datenbank (js/liga-daten.js) und die Stufen einer Abfrage über mehrere Tabellen
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, node = typeof module !== 'undefined', L = node ? require('../../../js/liga-daten.js') : G.LernLab.liga, S = node ? require('../../../js/sql.js') : G.LernLab.sql;
  const nur = (T, nr, n) => { const k = n ? n.map(x => T.spalten.findIndex(s => s.n === x)) : T.spalten.map((_, i) => i); return { name: T.name, spalten: k.map(i => T.spalten[i]), zeilen: T.zeilen.filter(z => nr.includes(z[0])).map(z => k.map(i => z[i])) }; }, D = L.db;
  const F = [[1, 1, 25, 24], [2, 1, 1, 18], [3, 2, 6, 41], [4, 2, 25, 30], [5, 3, 7, 14], [6, 4, 25, 11]];
  const db = { ort: nur(D.ort, [1, 2, 6], ['nr', 'name', 'einwohner']), trainer: nur(D.trainer, [1, 2, 3, 4, 12]), fang: { name: 'fang', spalten: D.fang.spalten.slice(0, 4), zeilen: F }, pokemon: nur(D.pokemon, [1, 6, 7, 25, 130], ['nr', 'name', 'typ']) };
  // Beispiele zum Zusehen: [Titel, Abfrage]
  const BSP = [
    ['Trainer und ihre Orte', 'SELECT trainer.name, ort.name\nFROM trainer, ort\nWHERE trainer.ortNr = ort.nr'],
    ['Verknüpfung vergessen', 'SELECT trainer.name, ort.name\nFROM trainer, ort'],
    ['Zusätzliche Bedingung', "SELECT trainer.name\nFROM trainer, ort\nWHERE trainer.ortNr = ort.nr AND ort.name = 'Sandhafen'"],
    ['Fänge mit Namen des Pokémon', 'SELECT fang.nr, pokemon.name, level\nFROM fang, pokemon\nWHERE fang.pokemonNr = pokemon.nr AND level > 15'],
    ['Drei Tabellen', 'SELECT trainer.name, pokemon.name\nFROM trainer, fang, pokemon\nWHERE trainer.nr = fang.trainerNr\n  AND fang.pokemonNr = pokemon.nr'],
    ['Schreibweise mit JOIN', 'SELECT trainer.name, ort.name\nFROM trainer\nJOIN ort ON trainer.ortNr = ort.nr'],
    ['Zählen je Trainer (Erweiterung)', 'SELECT trainer.name, COUNT(*) AS anzahl\nFROM trainer, fang\nWHERE trainer.nr = fang.trainerNr\nGROUP BY trainer.name']];
  // Zwischenstände: alle Kombinationen, davon verknüpft (paar), davon übrig nach den weiteren Bedingungen (rest)
  function stufen(q, d = db) {
    const R = S.schritte(q, d), P = R.P, k = P.tabs.length > 1 ? S.kombiniere(P, []) : { zeilen: P.tab.zeilen }, roh = e => { while (e.k === 'kl') e = e.a; return e; }, rest = P.und.filter(e => !P.verbund.includes(roh(e))), gilt = (l, z) => l.every(e => S.wert(e, z) === true);
    const paar = k.zeilen.map(z => gilt(P.verbund, z)); return { R, tabs: P.tabs, spalten: P.tab.spalten.map(s => ({ ...s, n: P.tabs.length > 1 ? `${s.tab}.${s.n}` : s.n })), zeilen: k.zeilen, paar, da: k.zeilen.map((z, i) => paar[i] && gilt(rest, z)), verbund: P.verbund.map(S.alsText), rest: rest.map(S.alsText), hell: new Set(P.verbund.flatMap(e => [e.a.i, e.b.i])) };
  }
  // Alle Zeilen, die über Fremdschlüssel mit einer Zeile zusammenhängen, ohne zu einer schon besuchten Tabelle zurückzugehen: {tabelle: Set der Zeilennummern}
  function spur(tab, i) {
    const o = { [tab]: new Set([i]) }, offen = [tab]; while (offen.length) { const n = offen.shift(), T = db[n]; for (const U of Object.values(db)) { if (o[U.name]) continue; const hin = T.spalten.findIndex(s => s.fk === U.name), her = U.spalten.findIndex(s => s.fk === n); if (hin < 0 && her < 0) continue; const z = [...o[n]].map(k => T.zeilen[k]), w = new Set(hin >= 0 ? z.map(x => x[hin]) : z.map(x => x[0])); o[U.name] = new Set(U.zeilen.map((_, k) => k).filter(k => w.has(U.zeilen[k][hin >= 0 ? 0 : her]))); offen.push(U.name); } } return o;
  }
  const E = { db, BSP, stufen, spur }; (G.LernLab = G.LernLab || {}).verbundLabor = E; if (node) module.exports = E;
})();
