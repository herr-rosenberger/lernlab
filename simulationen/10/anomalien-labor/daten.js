// Anomalien-Labor: dieselben Daten einmal in einer großen Liste und einmal in vier verknüpften Tabellen. Alle Personen sind erfunden.
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, T = (name, s, zeilen) => ({ name, spalten: s.map(([n, typ, o]) => ({ n, typ, ...(o || {}) })), zeilen }), pk = { pk: true }, V = 'VARCHAR(20)';
  const liste = () => T('liste', [['nr', 'INT', pk], ['trainer', V], ['ort', V], ['einwohner', 'INT'], ['pokemon', V], ['typ', V], ['level', 'INT']], [[1, 'Mia', 'Ahornfurt', 4200, 'Pikachu', 'Elektro', 24], [2, 'Mia', 'Ahornfurt', 4200, 'Bisasam', 'Pflanze', 18], [3, 'Emre', 'Sandhafen', 12400, 'Glurak', 'Feuer', 41], [4, 'Emre', 'Sandhafen', 12400, 'Pikachu', 'Elektro', 30], [5, 'Lena', 'Kieselbach', 1800, 'Schiggy', 'Wasser', 14], [6, 'Tarek', 'Ahornfurt', 4200, 'Bisasam', 'Pflanze', 12], [7, 'Jonas', 'Sandhafen', 12400, 'Pikachu', 'Elektro', 11], [8, 'Tarek', 'Ahornfurt', 4200, 'Myrapla', 'Pflanze', 10]]);
  // Aus der Liste entstehen die vier Tabellen, damit beide Fassungen dieselben Fakten enthalten
  function geteilt() {
    const L = liste().zeilen, eins = f => { const m = new Map(); L.forEach(z => { const w = f(z); m.has(w[0]) || m.set(w[0], w); }); return [...m.values()].map((w, i) => [i + 1, ...w]); }, ort = eins(z => [z[2], z[3]]), nr = (l, n) => l.find(x => x[1] === n)[0], trainer = eins(z => [z[1], nr(ort, z[2])]), pokemon = eins(z => [z[4], z[5]]);
    return { ort: T('ort', [['nr', 'INT', pk], ['name', V], ['einwohner', 'INT']], ort), trainer: T('trainer', [['nr', 'INT', pk], ['name', V], ['ortNr', 'INT', { fk: 'ort' }]], trainer), pokemon: T('pokemon', [['nr', 'INT', pk], ['name', V], ['typ', V]], pokemon), fang: T('fang', [['nr', 'INT', pk], ['trainerNr', 'INT', { fk: 'trainer' }], ['pokemonNr', 'INT', { fk: 'pokemon' }], ['level', 'INT']], L.map(z => [z[0], nr(trainer, z[1]), nr(pokemon, z[4]), z[6]])) };
  }
  // Fakten der Form „a bestimmt b“: Spalte der Ursache, Spalte der Folge, Satz
  const FAKT = [[2, 3, (a, b) => `${a} hat ${b} Einwohner`], [1, 2, (a, b) => `${a} wohnt in ${b}`], [4, 5, (a, b) => `${a} hat den Typ ${b}`]];
  // Fakt zu einer Zelle: {text, zeilen, spalten} oder null (steht nur für diesen einen Fang)
  function fakt(i, k) { const L = liste().zeilen, f = FAKT.find(x => x[1] === k) || FAKT.find(x => x[0] === k && x[0] !== 2); if (!f) return null; const z = L[i], l = L.map((_, j) => j).filter(j => L[j][f[0]] === z[f[0]]); return { text: f[2](z[f[0]], z[f[1]]), zeilen: l, spalten: [f[0], f[1]] }; }
  const mehrfach = () => { const s = new Set(); liste().zeilen.forEach((_, i) => FAKT.forEach(f => { const x = fakt(i, f[1]); if (x.zeilen.length > 1) s.add(x.text); })); return s; };
  // Fremdschlüssel prüfen: '' oder Begründung der Ablehnung. art: 'neu' {tab, zeile}, 'weg' {tab, nr}, 'setze' {tab, nr, spalte, wert}
  function pruefe(db, o) {
    const T = db[o.tab], ziel = (s, v) => db[s.fk].zeilen.some(z => z[0] === v); if (o.art === 'weg') { for (const U of Object.values(db)) { const k = U.spalten.findIndex(s => s.fk === o.tab), n = k < 0 ? 0 : U.zeilen.filter(z => z[k] === o.nr).length; if (n) return `In ${U.name} ${n === 1 ? 'verweist noch 1 Zeile' : `verweisen noch ${n} Zeilen`} mit ${U.spalten[k].n} = ${o.nr} darauf.`; } return ''; }
    if (o.art === 'neu') { if (T.zeilen.some(z => z[0] === o.zeile[0])) return `Der Primärschlüssel ${o.zeile[0]} kommt in ${o.tab} schon vor.`; for (const [i, s] of T.spalten.entries()) if (s.fk && !ziel(s, o.zeile[i])) return `${s.n} = ${o.zeile[i]} verweist auf nichts. In ${s.fk} gibt es diese Nummer nicht.`; return ''; }
    const s = T.spalten.find(x => x.n === o.spalte); return s.fk && !ziel(s, o.wert) ? `${s.n} = ${o.wert} verweist auf nichts. In ${s.fk} gibt es diese Nummer nicht.` : '';
  }
  // Schutz durch Fremdschlüssel: Vorhersagen. ok: Datenbank führt den Befehl aus
  const VERSUCHE = [
    { t: 'Den Ort Ahornfurt löschen', sql: 'DELETE FROM ort\nWHERE nr = 1', o: { art: 'weg', tab: 'ort', nr: 1 }, w: 'Mia und Tarek wohnen dort. Ohne den Ort würde ihr Fremdschlüssel ins Leere zeigen.' },
    { t: 'Einen Fang von Trainer 99 eintragen', sql: 'INSERT INTO fang\nVALUES (9, 99, 1, 5)', o: { art: 'neu', tab: 'fang', zeile: [9, 99, 1, 5] }, w: 'Einen Trainer mit der Nummer 99 gibt es nicht.' },
    { t: 'Den Fang 5 löschen', sql: 'DELETE FROM fang\nWHERE nr = 5', o: { art: 'weg', tab: 'fang', nr: 5 }, w: 'Auf einen Fang verweist keine andere Tabelle. Lena und Schiggy bleiben gespeichert.' },
    { t: 'Mia zieht nach Sandhafen um', sql: "UPDATE trainer\nSET ortNr = 2\nWHERE name = 'Mia'", o: { art: 'setze', tab: 'trainer', nr: 1, spalte: 'ortNr', wert: 2 }, w: 'Den Ort 2 gibt es. Eine einzige Zelle ändert sich.' },
    { t: 'Das Pokémon Glurak löschen', sql: "DELETE FROM pokemon\nWHERE name = 'Glurak'", o: { art: 'weg', tab: 'pokemon', nr: 3 }, w: 'Emre hat ein Glurak gefangen. Zuerst müsste dieser Fang gelöscht werden.' },
    { t: 'Einen neuen Ort ohne Trainer eintragen', sql: "INSERT INTO ort\nVALUES (4, 'Glutstein', 950)", o: { art: 'neu', tab: 'ort', zeile: [4, 'Glutstein', 950] }, w: 'Ein Ort hat keinen Fremdschlüssel. Er darf auch leer stehen.' }];
  const E = { liste, geteilt, fakt, mehrfach, pruefe, VERSUCHE }; (G.LernLab = G.LernLab || {}).anomalien = E; if (typeof module !== 'undefined') module.exports = E;
})();
