// Übungstabellen für die SQL-Apps (Klasse 9). Alle Personen, Bücher und Filme sind erfunden.
// LernLab.sqlDaten.db('mitglied') → {mitglied: Tabelle} für js/sql.js · .TAB: alle Tabellen · text: Beschreibung für die Auswahl
(() => {
  const T = (name, text, spalten, zeilen) => ({ name, text, spalten: spalten.map(([n, typ, pk]) => ({ n, typ, ...(pk ? { pk: true } : {}) })), zeilen });
  const TAB = {
    mitglied: T('mitglied', 'Sportverein', [['nr', 'INT', 1], ['vorname', 'VARCHAR(20)'], ['name', 'VARCHAR(20)'], ['ort', 'VARCHAR(20)'], ['jahrgang', 'INT'], ['sparte', 'VARCHAR(20)'], ['beitrag', 'INT']], [
      [1, 'Anna', 'Huber', 'Ansbach', 2011, 'Handball', 8], [2, 'Emre', 'Yilmaz', 'Fürth', 2010, 'Fußball', 10], [3, 'Lena', 'Maier', 'Ansbach', 2012, 'Turnen', 6], [4, 'Jonas', 'Huber', 'Ansbach', 2009, 'Fußball', 10],
      [5, 'Mia', 'Schmidt', 'Roth', 2010, 'Tennis', 15], [6, 'Paul', 'Wagner', 'Fürth', 2011, 'Fußball', 10], [7, 'Sofia', 'Rossi', 'Roth', 2012, 'Handball', 8], [8, 'Ben', 'Maier', 'Ansbach', 2010, 'Tennis', 15],
      [9, 'Clara', 'Vogel', 'Schwabach', 2009, 'Turnen', 6], [10, 'Noah', 'Weber', 'Fürth', 2012, 'Handball', 8], [11, 'Anna', 'Schmidt', 'Schwabach', 2011, 'Fußball', 10], [12, 'David', 'Kaya', 'Roth', 2009, 'Tennis', 15],
      [13, 'Ella', 'Fischer', 'Ansbach', 2012, 'Fußball', 10], [14, 'Max', 'Mayer', 'Fürth', 2010, 'Turnen', 6], [15, 'Marie', 'Wagner', 'Schwabach', 2010, 'Handball', 8], [16, 'Tim', 'Braun', 'Ansbach', 2011, 'Fußball', 10]]),
    buch: T('buch', 'Schulbibliothek', [['nr', 'INT', 1], ['titel', 'VARCHAR(40)'], ['autor', 'VARCHAR(30)'], ['genre', 'VARCHAR(20)'], ['jahr', 'INT'], ['seiten', 'INT'], ['ausleihen', 'INT']], [
      [1, 'Der stille Hafen', 'Berger', 'Krimi', 2015, 312, 24], [2, 'Sternenstaub', 'Okafor', 'Fantasy', 2019, 448, 41], [3, 'Die Hafenbande', 'Berger', 'Krimi', 2018, 288, 37], [4, 'Eis und Feuerstein', 'Lindqvist', 'Fantasy', 2012, 512, 19],
      [5, 'Wale im Nebel', 'Torres', 'Sachbuch', 2020, 176, 8], [6, 'Das Turmzimmer', 'Kranz', 'Krimi', 2009, 254, 12], [7, 'Hundert Vulkane', 'Torres', 'Sachbuch', 2016, 208, 15], [8, 'Drachenpost', 'Okafor', 'Fantasy', 2021, 390, 52],
      [9, 'Sommer am Kanal', 'Kranz', 'Roman', 2017, 264, 21], [10, 'Nachtzug nach Oslo', 'Lindqvist', 'Krimi', 2020, 336, 30], [11, 'Der letzte Kiosk', 'Berger', 'Roman', 2013, 220, 9], [12, 'Bienen verstehen', 'Amann', 'Sachbuch', 2018, 144, 17],
      [13, 'Zwei Haltestellen weiter', 'Amann', 'Roman', 2022, 296, 33], [14, 'Sternenwanderer', 'Okafor', 'Fantasy', 2015, 420, 26]]),
    vorstellung: T('vorstellung', 'Kino', [['nr', 'INT', 1], ['film', 'VARCHAR(30)'], ['genre', 'VARCHAR(20)'], ['tag', 'DATE'], ['saal', 'INT'], ['preis', 'DOUBLE'], ['besucher', 'INT']], [
      [1, 'Roboter wider Willen', 'Komödie', '2026-10-02', 1, 8.5, 120], [2, 'Im Tal der Echos', 'Drama', '2026-10-02', 2, 9, 45], [3, 'Tiefsee', 'Doku', '2026-10-02', 3, 7, 30], [4, 'Roboter wider Willen', 'Komödie', '2026-10-03', 1, 8.5, 160],
      [5, 'Mondrennen', 'Action', '2026-10-03', 2, 10.5, 90], [6, 'Tiefsee', 'Doku', '2026-10-04', 3, 7, 52], [7, 'Mondrennen', 'Action', '2026-10-04', 1, 10.5, 140], [8, 'Im Tal der Echos', 'Drama', '2026-10-04', 2, 9, 60],
      [9, 'Die Kuchenbande', 'Komödie', '2026-10-05', 3, 6.5, 75], [10, 'Mondrennen', 'Action', '2026-10-05', 1, 9.5, 85], [11, 'Die Kuchenbande', 'Komödie', '2026-10-06', 3, 6.5, 40], [12, 'Roboter wider Willen', 'Komödie', '2026-10-06', 2, 7.5, 66]])
  };
  const D = { TAB, tabelle: T, db: n => ({ [n]: TAB[n] }) }, G = typeof window !== 'undefined' ? window : globalThis; (G.LernLab = G.LernLab || {}).sqlDaten = D; if (typeof module !== 'undefined') module.exports = D;
})();
