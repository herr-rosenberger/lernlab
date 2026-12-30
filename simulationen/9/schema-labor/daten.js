// Schema-Labor: Versuchsdaten und Rechenteil (läuft im Browser und in Node, scripts/check.mjs prüft ihn)
(() => {
  // ---------- 2 Datentypen testen ----------
  const TYP = ['INT', 'DOUBLE', 'VARCHAR(5)', 'VARCHAR(30)', 'DATE', 'BOOLEAN'];
  // ein: Eingaben in sinnvoller Reihenfolge, ordnung: Reihenfolge ist wichtig, gut: beste Datentypen, fazit: Begründung dazu
  const WERTE = {
    plz: { t: 'Postleitzahl', ein: ['01067', '10115', '90762', '91522'], start: [2, 0, 3, 1], ordnung: true, gut: ['VARCHAR(5)', 'VARCHAR(30)'], fazit: 'Postleitzahlen sind keine Zahlen zum Rechnen. Als Text bleibt die 0 am Anfang erhalten. Genau fünf Zeichen reichen.' },
    punkte: { t: 'Punkte im Spiel', ein: ['9', '85', '120', '1000'], start: [2, 0, 3, 1], ordnung: true, gut: ['INT'], fazit: 'Punkte sind ganze Zahlen. Mit INT kann man rechnen und richtig sortieren.', auch: { DOUBLE: 'Auch hier bleibt alles erhalten. INT ist aber genauer gewählt, denn dann lehnt die Datenbank Angaben wie „acht“ ab und 7,5 Punkte kommen nicht vor.' } },
    preis: { t: 'Preis in Euro', ein: ['0,99', '3,50', '12,00', '104,95'], start: [1, 3, 0, 2], ordnung: true, gut: ['DOUBLE'], fazit: 'Preise haben Nachkommastellen, also DOUBLE. In der Datenbank steht ein Punkt statt des Kommas.' },
    datum: { t: 'Geburtstag', ein: ['14.03.2010', '02.11.2010', '30.06.2011', '01.12.2012'], start: [3, 0, 2, 1], ordnung: true, gut: ['DATE'], fazit: 'DATE speichert Tage in der Form Jahr-Monat-Tag. So stimmt die Reihenfolge, und unmögliche Tage werden abgelehnt.' },
    haus: { t: 'Hausnummer', ein: ['3', '7b', '12', '12a'], start: [2, 1, 3, 0], ordnung: false, gut: ['VARCHAR(5)', 'VARCHAR(30)'], fazit: 'Hausnummern können Buchstaben enthalten. Deshalb passt nur Text, obwohl der Name nach einer Zahl klingt.' },
    telefon: { t: 'Telefonnummer', ein: ['0911 4455', '089 120340', '0170 5550123', '09122 8871'], start: [0, 1, 2, 3], ordnung: false, gut: ['VARCHAR(30)'], fazit: 'Telefonnummern beginnen mit 0 und enthalten Leerzeichen. Man rechnet nicht mit ihnen, also Text mit genügend Platz.' },
    bezahlt: { t: 'bezahlt?', ein: ['wahr', 'falsch', 'wahr', 'wahr'], start: [0, 1, 2, 3], ordnung: false, gut: ['BOOLEAN'], fazit: 'Es gibt nur zwei Möglichkeiten. BOOLEAN verhindert Angaben wie „vielleicht“.', auch: { 'VARCHAR(30)': 'Gespeichert wird alles, aber auch „ja“, „bezahlt“ oder „vielleicht“ wären erlaubt. BOOLEAN lässt nur zwei Werte zu.' } } };
  // Eingabe speichern: {v: gespeicherter Wert, neu: Hinweis, falls verändert} oder {f: Grund der Ablehnung}
  function speichere(ein, typ) {
    const zahl = /^[+-]?\d+(,\d+)?$/.test(ein), n = zahl ? +ein.replace(',', '.') : NaN, m = /^VARCHAR\((\d+)\)$/.exec(typ);
    if (m) return ein.length <= +m[1] ? { v: ein } : { f: `zu lang, erlaubt sind ${m[1]} Zeichen` };
    if (typ === 'INT' || typ === 'DOUBLE') { if (!zahl) return { f: 'keine Zahl' }; const v = typ === 'INT' ? Math.round(n) : n; return { v, neu: v !== n ? 'gerundet' : /^0\d/.test(ein) ? 'führende 0 verloren' : '' }; }
    if (typ === 'DATE') { const d = /^(\d\d)\.(\d\d)\.(\d{4})$/.exec(ein), x = d && new Date(Date.UTC(+d[3], d[2] - 1, +d[1])); return x && x.getUTCMonth() === d[2] - 1 && x.getUTCDate() === +d[1] ? { v: `${d[3]}-${d[2]}-${d[1]}` } : { f: 'kein Datum' }; }
    return ein === 'wahr' || ein === 'falsch' ? { v: ein === 'wahr' ? 1 : 0 } : { f: 'kein Wahrheitswert' };
  }
  function versuch(k, typ) {
    const W = WERTE[k], l = W.ein.map((e, i) => ({ e, i, ...speichere(e, typ) })), da = l.filter(x => !x.f), sort = [...da].sort((a, b) => a.v < b.v ? -1 : a.v > b.v ? 1 : 0);
    const alle = da.length === l.length, gleich = alle && !l.some(x => x.neu), folge = alle && sort.every((x, i) => x.i === i);
    return { zeilen: W.start.map(i => l[i]), sort, alle, gleich, folge, gut: W.gut.includes(typ), geht: gleich && (folge || !W.ordnung) };
  }

  // ---------- 3 Schema verbessern ----------
  // vorher/nachher: Tabelle, q: Abfrage zum Wunsch, soll: richtige Antwort auf den Wunsch (eine Zeile je Eintrag), problem: was schiefgeht
  const s = (n, typ, pk) => ({ n, typ, ...(pk ? { pk: true } : {}) }), NR = s('nr', 'INT', true), V = 'VARCHAR(30)';
  const FAELLE = [
    { titel: 'Zwei Angaben in einer Spalte', wunsch: 'Wer wohnt in Roth?', soll: ['Mia Schmidt', 'David Kaya'],
      vorher: { name: 'kunde', spalten: [NR, s('person', V)], zeilen: [[1, 'Mia Schmidt, Roth'], [2, 'Tom Rothmann, Fürth'], [3, 'David Kaya, Roth'], [4, 'Lena Vogt, Ansbach']] }, q: "SELECT person\nFROM kunde\nWHERE person LIKE '%Roth%'",
      problem: 'Auch Tom Rothmann aus Fürth wird gefunden. Die Datenbank kann Name und Ort nicht unterscheiden.',
      optionen: ['Eine Spalte für den Namen und eine für den Ort anlegen', 'Den Datentyp der Spalte person auf INT ändern', 'Die Spalte person zum Primärschlüssel machen'], warum: ['', 'Namen und Orte sind Texte. INT würde sie ablehnen.', 'Dann dürfte jede Angabe nur einmal vorkommen. Name und Ort wären trotzdem vermischt.'],
      nachher: { name: 'kunde', spalten: [NR, s('name', V), s('ort', V)], zeilen: [[1, 'Mia Schmidt', 'Roth'], [2, 'Tom Rothmann', 'Fürth'], [3, 'David Kaya', 'Roth'], [4, 'Lena Vogt', 'Ansbach']] }, q2: "SELECT name\nFROM kunde\nWHERE ort = 'Roth'", regel: 'In jeder Spalte steht nur eine Angabe.' },
    { titel: 'Zahlen als Text', wunsch: 'Wer war am schnellsten? Sortiere nach der Zeit.', soll: ['Emre', 'Jana', 'Paul', 'Mia'],
      vorher: { name: 'lauf', spalten: [NR, s('name', V), s('sekunden', V)], zeilen: [[1, 'Paul', '61.5'], [2, 'Mia', '104.2'], [3, 'Emre', '9.8'], [4, 'Jana', '58.3']] }, q: 'SELECT name, sekunden\nFROM lauf\nORDER BY sekunden',
      problem: 'Texte werden Zeichen für Zeichen verglichen. 104.2 beginnt mit 1 und steht deshalb vor 9.8.',
      optionen: ['Die Spalte sekunden als DOUBLE anlegen', 'Die Spalte sekunden als VARCHAR(5) anlegen', 'Die Spalte sekunden löschen'], warum: ['', 'Auch ein kürzerer Text bleibt ein Text und wird falsch sortiert.', 'Dann fehlt die Angabe, nach der sortiert werden soll.'],
      nachher: { name: 'lauf', spalten: [NR, s('name', V), s('sekunden', 'DOUBLE')], zeilen: [[1, 'Paul', 61.5], [2, 'Mia', 104.2], [3, 'Emre', 9.8], [4, 'Jana', 58.3]] }, q2: 'SELECT name, sekunden\nFROM lauf\nORDER BY sekunden', regel: 'Werte zum Rechnen und Sortieren brauchen einen passenden Zahlentyp.' },
    { titel: 'Veraltete Angabe', wunsch: 'Wer ist am 1. September 2026 mindestens 14 Jahre alt?', soll: ['Ben', 'Aylin', 'Noah'],
      vorher: { name: 'teilnehmer', spalten: [NR, s('name', V), s('jahre', 'INT')], zeilen: [[1, 'Ben', 13], [2, 'Aylin', 14], [3, 'Noah', 13], [4, 'Ida', 12]] }, q: 'SELECT name\nFROM teilnehmer\nWHERE jahre >= 14',
      problem: 'Die Tabelle wurde ein Jahr vorher ausgefüllt. Ben und Noah sind inzwischen 14, in der Tabelle steht aber noch 13.',
      optionen: ['Statt des Alters den Geburtstag als DATE speichern', 'Das Alter als Text speichern', 'Eine zweite Spalte mit dem Alter anlegen'], warum: ['', 'Auch als Text veraltet das Alter.', 'Dann müsste man zwei Spalten ständig ändern.'],
      nachher: { name: 'teilnehmer', spalten: [NR, s('name', V), s('geburtstag', 'DATE')], zeilen: [[1, 'Ben', '2012-05-04'], [2, 'Aylin', '2011-02-17'], [3, 'Noah', '2012-08-23'], [4, 'Ida', '2013-01-09']] }, q2: "SELECT name\nFROM teilnehmer\nWHERE geburtstag <= '2012-09-01'", regel: 'Speichere Werte, die gleich bleiben. Was sich daraus ergibt, wird abgefragt.' },
    { titel: 'Berechneter Wert', wunsch: 'Was kosten die Bestellungen? Der Stift kostet seit heute 1,50 Euro statt 1,20 Euro.', soll: ['Stift', 'Heft', 'Mappe'],
      vorher: { name: 'bestellung', spalten: [NR, s('artikel', V), s('preis', 'DOUBLE'), s('menge', 'INT'), s('gesamt', 'DOUBLE')], zeilen: [[1, 'Stift', 1.5, 10, 12], [2, 'Heft', 0.9, 20, 18], [3, 'Mappe', 2.5, 4, 10]] }, q: 'SELECT artikel, gesamt\nFROM bestellung',
      problem: 'Der Preis wurde geändert, die Spalte gesamt nicht. 10 Stifte zu 1,50 Euro kosten 15 Euro, nicht 12 Euro.',
      optionen: ['Die Spalte gesamt weglassen und in der Abfrage rechnen', 'Die Spalte gesamt zum Primärschlüssel machen', 'Die Spalte preis weglassen'], warum: ['', 'Der Primärschlüssel verhindert doppelte Werte, aber keine falschen.', 'Dann weiß niemand mehr, was ein einzelner Artikel kostet.'],
      nachher: { name: 'bestellung', spalten: [NR, s('artikel', V), s('preis', 'DOUBLE'), s('menge', 'INT')], zeilen: [[1, 'Stift', 1.5, 10], [2, 'Heft', 0.9, 20], [3, 'Mappe', 2.5, 4]] }, q2: 'SELECT artikel, preis * menge AS gesamt\nFROM bestellung', regel: 'Was man berechnen kann, speichert man nicht zusätzlich. Sonst können sich die Angaben widersprechen.' },
    { titel: 'Kein Primärschlüssel', wunsch: 'Welche Sportart hat Anna Huber aus der 9b gewählt?', soll: ['Klettern'],
      vorher: { name: 'wahl', spalten: [s('name', V), s('sport', V)], zeilen: [['Anna Huber', 'Tennis'], ['Tom Richter', 'Fußball'], ['Anna Huber', 'Klettern'], ['Lina Beck', 'Tennis']] }, q: "SELECT sport\nFROM wahl\nWHERE name = 'Anna Huber'",
      problem: 'Es gibt zwei Schülerinnen mit diesem Namen. Welche Zeile zu welcher gehört, lässt sich nicht sagen.',
      optionen: ['Eine Spalte nr als Primärschlüssel ergänzen', 'Die Spalte name zum Primärschlüssel machen', 'Die Spalte sport zum Primärschlüssel machen'], warum: ['', 'Dann könnte sich die zweite Anna Huber gar nicht anmelden.', 'Dann könnte jede Sportart nur einmal gewählt werden.'],
      nachher: { name: 'wahl', spalten: [NR, s('name', V), s('sport', V)], zeilen: [[1, 'Anna Huber', 'Tennis'], [2, 'Tom Richter', 'Fußball'], [3, 'Anna Huber', 'Klettern'], [4, 'Lina Beck', 'Tennis']] }, q2: 'SELECT sport\nFROM wahl\nWHERE nr = 3', zusatz: 'Anna Huber aus der 9b hat bei der Anmeldung die Nummer 3 bekommen.', regel: 'Jede Tabelle braucht einen Primärschlüssel, der jeden Datensatz eindeutig kennzeichnet.' }];
  const E = { TYP, WERTE, speichere, versuch, FAELLE }, G = typeof window !== 'undefined' ? window : globalThis; (G.LernLab = G.LernLab || {}).schemaLabor = E; if (typeof module !== 'undefined') module.exports = E;
})();
