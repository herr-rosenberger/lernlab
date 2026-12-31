// Projektwerkstatt: Szenarien mit Pflicht- und Wunschanforderungen. Läuft im Browser und in Node.
// LernLab.szenarien[id] = {titel, art, kurz, auftrag (HTML), anf: [{id, t, art, tests?: [{t, code, soll}], regeln?: {Name: Wert}}], fragen: [Text], dateien: [{n, q}], start, vorschlag: [Text]}
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, B = G.LernLab || {}, PG = B.prog || require('../../../js/prog.js'), A9 = B.arena || require('../../9/monster-arena/etappen.js'), basis = A9.loese(3, A9.VORLAGE);
  const p = (id, t, rest) => ({ id, t, art: 'pflicht', ...rest }), w = (id, t) => ({ id, t, art: 'wunsch' }), code = t => `<code>${t}</code>`;
  const aus = (...l) => l.map(x => `System.out.println(${x});`).join('\n');
  const KNOPF = `-- Diese Datei wird nicht automatisch ausgeführt.\n-- Jeder Abschnitt wird im Bereich „Code“ zu einem Knopf, :name zu einem Eingabefeld.\n`;

  const DBREGELN = [
    p('p1', 'Tabellen: Die Datenbank hat passende Tabellen mit Primär- und Fremdschlüsseln.', { regeln: { tabellen: [4, 4] } }),
    p('p2', 'Buchungen: Eine Tabelle verbindet mindestens zwei andere Tabellen, zum Beispiel wer was wann gebucht hat.', { regeln: { verbindung: 1 } }),
    p('p3', 'Beispieldaten: Jede Tabelle enthält mindestens drei sinnvolle Datensätze.', { regeln: { zeilen: 3 } }),
    p('p4', 'Abfragen: Mindestens fünf Abfragen beantworten Fragen aus dem Alltag, zwei davon über mehrere Tabellen und eine mit GROUP BY.', { regeln: { abfragen: 5 } }),
    p('p5', 'Buchen und Ändern: Neue Buchungen lassen sich eintragen, ändern oder löschen. Eigene Testfälle zeigen das.', { regeln: { aenderung: 1, tests: 4 } })];

  const S = {
    arena: {
      titel: 'Arena-Abenteuer', art: 'java', kurz: 'Ein Spiel mit Orten, Rucksack und Levelaufstieg. Es baut auf deiner Monster-Arena auf.',
      auftrag: `<p>Bisher kämpfen die Pokémon nur in der Arena. Jetzt soll daraus ein kleines Abenteuer werden: Eine Figur wandert von Ort zu Ort, sammelt Gegenstände ein und trifft auf wilde Pokémon. Ihr Pokémon wird dabei stärker.</p><p>Die Klassen aus der Monster-Arena sind schon dabei. Du darfst sie erweitern. Haltet euch an die Namen in den Pflichtanforderungen, dann kann die Werkstatt sie testen.</p>`,
      anf: [
        p('p1', 'Levelaufstieg: Jedes Pokémon beginnt mit Level 1. gibLevel() liefert das Level. sammleErfahrung(int punkte) zählt Punkte. Je 100 Punkte steigt das Level um 1, die KP und die maximalen KP wachsen um 10, der Angriff um 5.', { tests: [
          { t: 'Level am Anfang und kurz vor der Grenze', code: `Pokemon p = new Pokemon("Evoli", 50, 40);\n${aus('p.gibLevel()')}\np.sammleErfahrung(99);\n${aus('p.gibLevel()')}`, soll: '1\n1' },
          { t: 'Genau 100 Punkte', code: `Pokemon p = new Pokemon("Evoli", 50, 40);\np.sammleErfahrung(60);\np.sammleErfahrung(40);\n${aus('p.gibLevel()', 'p.gibKp()')}`, soll: '2\n60' },
          { t: 'Zwei Level auf einmal, der Angriff wächst', code: `Pokemon p = new Pokemon("Evoli", 50, 40);\nPokemon ziel = new Pokemon("Mauzi", 90, 10);\np.sammleErfahrung(250);\np.greifeAn(ziel);\n${aus('p.gibLevel()', 'ziel.gibKp()')}`, soll: '3\n80' },
          { t: 'Die maximalen KP wachsen mit', code: `Pokemon p = new Pokemon("Evoli", 50, 40);\np.sammleErfahrung(100);\np.nimmSchaden(30);\np.heile(500);\n${aus('p.gibKp()')}`, soll: '60' }] }),
        p('p2', 'Gegenstände: Gegenstand(String name) hat gibName() und benutze(Pokemon ziel). Heiltrank(String name, int punkte) ist eine Unterklasse und heilt das Ziel.', { regeln: { vererbung: 1 }, tests: [
          { t: 'Ein Heiltrank heilt', code: `Pokemon p = new Pokemon("Evoli", 50, 40);\np.nimmSchaden(30);\nGegenstand g = new Heiltrank("Supertrank", 20);\ng.benutze(p);\n${aus('g.gibName()', 'p.gibKp()')}`, soll: 'Supertrank\n40' },
          { t: 'Nicht über die maximalen KP hinaus', code: `Pokemon p = new Pokemon("Evoli", 50, 40);\np.nimmSchaden(5);\nGegenstand g = new Heiltrank("Trank", 20);\ng.benutze(p);\n${aus('p.gibKp()')}`, soll: '50' }] }),
        p('p3', 'Rucksack: Rucksack(int plaetze) speichert Gegenstände in einem Feld. packeEin(Gegenstand g) liefert false, wenn er voll ist. gibAnzahl() zählt. benutze(int stelle, Pokemon ziel) wendet den Gegenstand an und entfernt ihn, die anderen rücken nach.', { regeln: { feld: 1 }, tests: [
          { t: 'Einpacken, bis der Rucksack voll ist', code: `Rucksack r = new Rucksack(2);\n${aus('r.gibAnzahl()', 'r.packeEin(new Heiltrank("A", 5))', 'r.packeEin(new Heiltrank("B", 5))', 'r.packeEin(new Heiltrank("C", 5))', 'r.gibAnzahl()')}`, soll: '0\ntrue\ntrue\nfalse\n2' },
          { t: 'Benutzen entfernt den Gegenstand, die anderen rücken nach', code: `Pokemon p = new Pokemon("Evoli", 50, 40);\np.nimmSchaden(40);\nRucksack r = new Rucksack(3);\nr.packeEin(new Heiltrank("A", 5));\nr.packeEin(new Heiltrank("B", 20));\nr.benutze(0, p);\n${aus('p.gibKp()', 'r.gibAnzahl()')}\nr.benutze(0, p);\n${aus('p.gibKp()', 'r.gibAnzahl()')}`, soll: '15\n1\n35\n0' },
          { t: 'Eine leere Stelle ändert nichts', code: `Pokemon p = new Pokemon("Evoli", 50, 40);\np.nimmSchaden(10);\nRucksack r = new Rucksack(3);\nr.benutze(0, p);\nr.benutze(7, p);\n${aus('p.gibKp()', 'r.gibAnzahl()')}`, soll: '40\n0' }] }),
        p('p4', 'Orte: Ort(String name) hat gibName(). setzeNachbar(int richtung, Ort ziel) und gibNachbar(int richtung) verbinden Orte. 0 ist Norden, 1 Osten, 2 Süden, 3 Westen. Ohne Nachbarn liefert gibNachbar null.', { tests: [
          { t: 'Nachbarn setzen und finden', code: `Ort a = new Ort("Wald");\nOrt b = new Ort("See");\na.setzeNachbar(1, b);\nb.setzeNachbar(3, a);\n${aus('a.gibNachbar(1).gibName()', 'b.gibNachbar(3).gibName()', 'a.gibNachbar(0) == null')}`, soll: 'See\nWald\ntrue' }] }),
        p('p5', 'Spielfigur: Figur(String name, Pokemon pokemon, Ort start) hat gibOrt(), gibPokemon() und gehe(int richtung). gehe liefert true, wenn es den Weg gibt, sonst bleibt die Figur stehen.', { tests: [
          { t: 'Gehen und an der Grenze stehen bleiben', code: `Ort a = new Ort("Wald");\nOrt b = new Ort("See");\na.setzeNachbar(1, b);\nFigur f = new Figur("Mia", new Pokemon("Evoli", 50, 40), a);\n${aus('f.gibOrt().gibName()', 'f.gehe(1)', 'f.gibOrt().gibName()', 'f.gehe(1)', 'f.gibOrt().gibName()', 'f.gibPokemon().gibName()')}`, soll: 'Wald\ntrue\nSee\nfalse\nSee\nEvoli' }] }),
        p('p6', 'Testen: Das Team hat mindestens fünf eigene Testfälle geschrieben.', { regeln: { tests: 5 } }),
        w('w1', 'Spiel mit Knöpfen: Eine Klasse Spiel baut die Welt auf und lässt sich im Bereich „Code“ mit Knöpfen bedienen.'), w('w2', 'Wilde Pokémon: An manchen Orten wartet ein Gegner. Wer gewinnt, bekommt Erfahrung.'), w('w3', 'Fundstücke: An Orten liegen Gegenstände, die man einsammeln kann.'), w('w4', 'Ziel: Das Spiel erkennt, wann es gewonnen oder verloren ist.')],
      fragen: ['Welche Klassen gibt es schon, und welche kommen neu dazu?', 'Welche Klasse kennt welche andere? Wo braucht ihr ein Feld?', 'Wie sieht eure Welt aus? Zeichnet eine Karte mit vier bis sechs Orten.', 'Wer kann gleichzeitig arbeiten, ohne auf die anderen zu warten?'],
      dateien: [{ n: 'Pokemon', q: basis.Pokemon }, { n: 'Typen', q: basis.Typen }], start: 'Spiel spiel = new Spiel();',
      vorschlag: ['Klassendiagramm zeichnen', 'Welt mit Orten entwerfen', 'Oberfläche und Regeln besprechen'] },

    center: {
      titel: 'Pokémon-Center', art: 'sql', kurz: 'Ein Buchungssystem für Behandlungen, Zimmer und Pflegekräfte als Datenbank.',
      auftrag: `<p>Schwester Joy führt das Pokémon-Center bisher mit Zetteln. Trainer bringen ihre verletzten Pokémon, manche bleiben über Nacht. Pflegekräfte übernehmen die Behandlungen. In letzter Zeit wurden Zimmer doppelt vergeben, und niemand weiß, wer wie viel arbeitet.</p><p>Entwickelt eine Datenbank, mit der das Center arbeiten kann. Welche Tabellen ihr braucht, entscheidet ihr selbst.</p><p><b>Schwester Joy fragt oft:</b> Welche Pokémon sind heute hier? Welches Zimmer ist an einem Tag belegt? Wie viele Behandlungen hatte jede Pflegekraft? Welche Trainer kommen besonders oft?</p>`,
      anf: [...DBREGELN, w('w1', 'Knöpfe: In einer Datei Knoepfe stehen fertige Anweisungen mit Eingabefeldern für den Alltag.'), w('w2', 'Doppelte Buchungen: Der Primärschlüssel verhindert, dass ein Zimmer am selben Tag zweimal vergeben wird.'), w('w3', 'Rechnung: Eine Abfrage berechnet, was ein Trainer bezahlen muss.')],
      fragen: ['Welche Wörter im Auftrag werden zu Klassen, welche zu Attributen?', 'Wo liegt eine n:m-Beziehung vor? Welche Tabelle löst sie auf?', 'Wodurch ist eine Buchung eindeutig? Das ist euer Primärschlüssel.', 'In welcher Reihenfolge müssen die Tabellen angelegt werden?'],
      dateien: [{ n: 'Tabellen', q: '-- Hier legt ihr die Tabellen an.\n' }, { n: 'Daten', q: '-- Hier fügt ihr Beispieldaten ein.\n' }, { n: 'Abfragen', q: '-- Hier stehen eure Abfragen, getrennt durch Strichpunkte.\n' }, { n: 'Knoepfe', q: KNOPF }], start: '',
      vorschlag: ['Klassendiagramm zeichnen', 'Tabellenschema aufschreiben', 'Beispieldaten überlegen'] },

    kinojava: {
      titel: 'Kinokasse als Programm', art: 'java', kurz: 'Plätze buchen, Karten verkaufen und Einnahmen berechnen, in Java.',
      auftrag: `<p>Das kleine Kino „Lichtblick“ hat einen neuen Saal und braucht ein Programm für die Kasse. Es soll Plätze buchen, Karten zum richtigen Preis verkaufen und am Abend die Einnahmen nennen.</p><p>Haltet euch an die Namen in den Pflichtanforderungen, dann kann die Werkstatt sie testen. Reihen und Plätze werden ab 1 gezählt, wie im echten Kino.</p>`,
      anf: [
        p('p1', 'Saal: Saal(int reihen, int plaetze) hat istFrei(int reihe, int platz), buche(int reihe, int platz) und zaehleFrei(). buche liefert false, wenn der Platz belegt ist oder nicht existiert.', { regeln: { feld: 1 }, tests: [
          { t: 'Einen Platz buchen', code: `Saal s = new Saal(3, 4);\n${aus('s.zaehleFrei()', 's.istFrei(2, 3)', 's.buche(2, 3)', 's.istFrei(2, 3)', 's.zaehleFrei()')}`, soll: '12\ntrue\ntrue\nfalse\n11' },
          { t: 'Belegte Plätze', code: `Saal s = new Saal(3, 4);\ns.buche(1, 4);\n${aus('s.buche(1, 4)', 's.buche(2, 1)', 's.zaehleFrei()')}`, soll: 'false\ntrue\n10' },
          { t: 'Plätze am Rand und außerhalb', code: `Saal s = new Saal(3, 4);\n${aus('s.buche(1, 1)', 's.buche(3, 4)', 's.buche(0, 1)', 's.buche(4, 1)', 's.buche(1, 5)', 's.zaehleFrei()')}`, soll: 'true\ntrue\nfalse\nfalse\nfalse\n10' }] }),
        p('p2', 'Karten: Karte(String film, double preis) hat gibFilm() und gibPreis(). KarteErmaessigt ist eine Unterklasse mit denselben Parametern und kostet 25 % weniger.', { regeln: { vererbung: 1 }, tests: [
          { t: 'Beide Preise', code: `Karte a = new Karte("Sternenstaub", 12.0);\nKarte b = new KarteErmaessigt("Sternenstaub", 12.0);\n${aus('a.gibPreis()', 'b.gibPreis()', 'b.gibFilm()')}`, soll: '12.0\n9.0\nSternenstaub' }] }),
        p('p3', 'Vorstellung: Vorstellung(String film, double preis, int reihen, int plaetze) hat gibFilm(), verkaufe(int reihe, int platz, boolean ermaessigt) und gibEinnahmen(). verkaufe liefert die Karte oder null, wenn der Platz nicht frei ist.', { tests: [
          { t: 'Zwei Karten verkaufen', code: `Vorstellung v = new Vorstellung("Sternenstaub", 12.0, 3, 4);\nKarte k = v.verkaufe(1, 1, false);\nv.verkaufe(1, 2, true);\n${aus('k.gibPreis()', 'v.gibEinnahmen()')}`, soll: '12.0\n21.0' },
          { t: 'Ein belegter Platz bringt kein Geld', code: `Vorstellung v = new Vorstellung("Sternenstaub", 8.0, 2, 2);\nv.verkaufe(1, 1, false);\n${aus('v.verkaufe(1, 1, false) == null', 'v.verkaufe(3, 1, false) == null', 'v.gibEinnahmen()')}`, soll: 'true\ntrue\n8.0' }] }),
        p('p4', 'Kasse: Kasse(int plaetze) verwaltet Vorstellungen in einem Feld. nimmAuf(Vorstellung v) liefert false, wenn das Feld voll ist. suche(String film) liefert die Vorstellung oder null. gesamtEinnahmen() addiert alles.', { tests: [
          { t: 'Aufnehmen und suchen', code: `Kasse k = new Kasse(2);\n${aus('k.nimmAuf(new Vorstellung("A", 10.0, 2, 2))', 'k.nimmAuf(new Vorstellung("B", 6.0, 2, 2))', 'k.nimmAuf(new Vorstellung("C", 6.0, 2, 2))', 'k.suche("B").gibFilm()', 'k.suche("X") == null')}`, soll: 'true\ntrue\nfalse\nB\ntrue' },
          { t: 'Einnahmen des Abends', code: `Kasse k = new Kasse(5);\n${aus('k.gesamtEinnahmen()')}\nk.nimmAuf(new Vorstellung("A", 10.0, 2, 2));\nk.nimmAuf(new Vorstellung("B", 6.0, 2, 2));\nk.suche("A").verkaufe(1, 1, false);\nk.suche("B").verkaufe(2, 2, false);\n${aus('k.gesamtEinnahmen()')}`, soll: '0.0\n16.0' }] }),
        p('p5', 'Testen: Das Team hat mindestens fünf eigene Testfälle geschrieben.', { regeln: { tests: 5 } }),
        w('w1', 'Bedienung: Eine Klasse Schalter lässt sich im Bereich „Code“ mit Knöpfen bedienen und zeigt einen Saalplan.'), w('w2', 'Rückgabe: Eine gekaufte Karte kann zurückgegeben werden, der Platz ist dann wieder frei.'), w('w3', 'Gruppen: Das Programm findet nebeneinanderliegende freie Plätze.')],
      fragen: ['Welche Wörter im Auftrag werden zu Klassen?', 'Ein Saal hat Reihen und Plätze, euer Feld aber nur einen Index. Wie rechnet ihr um?', 'Welche Klasse muss fertig sein, bevor die Vorstellung funktioniert?', 'Welche Eingaben könnten falsch sein?'],
      dateien: [], start: 'Schalter schalter = new Schalter();', vorschlag: ['Klassendiagramm zeichnen', 'Umrechnung von Reihe und Platz in den Index klären'] },

    kinosql: {
      titel: 'Kinokasse als Datenbank', art: 'sql', kurz: 'Filme, Säle, Vorstellungen und Buchungen in einer Datenbank verwalten.',
      auftrag: `<p>Das kleine Kino „Lichtblick“ verkauft seine Karten künftig online. Dafür braucht es eine Datenbank mit Filmen, Sälen, Vorstellungen, Kunden und Buchungen. Ein Film läuft oft mehrmals. Ein Kunde kann mehrere Karten buchen.</p><p>Welche Tabellen und Spalten ihr braucht, entscheidet ihr selbst.</p><p><b>Das Kino fragt oft:</b> Welche Filme laufen heute? Welche Plätze einer Vorstellung sind belegt? Wie viele Karten wurden je Film verkauft? Wie hoch sind die Einnahmen?</p>`,
      anf: [...DBREGELN, w('w1', 'Knöpfe: In einer Datei Knoepfe stehen fertige Anweisungen mit Eingabefeldern für die Kasse.'), w('w2', 'Doppelte Buchungen: Der Primärschlüssel verhindert, dass ein Platz in einer Vorstellung zweimal verkauft wird.'), w('w3', 'Bestenliste: Eine Abfrage zeigt die Filme nach Einnahmen sortiert.')],
      fragen: ['Was ist der Unterschied zwischen einem Film und einer Vorstellung?', 'Welche Angaben über Kunden braucht das Kino wirklich?', 'Wodurch ist eine Buchung eindeutig? Das ist euer Primärschlüssel.', 'In welcher Reihenfolge müssen die Tabellen angelegt werden?'],
      dateien: [{ n: 'Tabellen', q: '-- Hier legt ihr die Tabellen an.\n' }, { n: 'Daten', q: '-- Hier fügt ihr Beispieldaten ein.\n' }, { n: 'Abfragen', q: '-- Hier stehen eure Abfragen, getrennt durch Strichpunkte.\n' }, { n: 'Knoepfe', q: KNOPF }], start: '',
      vorschlag: ['Klassendiagramm zeichnen', 'Tabellenschema aufschreiben', 'Beispieldaten überlegen'] },

    eigen: {
      titel: 'Eigene Idee als Programm', art: 'java', kurz: 'Eine leere Werkstatt für euer eigenes Java-Projekt, mit Leitfragen.',
      auftrag: `<p>Ihr entwickelt ein eigenes Programm. Gut geeignet sind ein einfaches Spiel, eine Verwaltung oder ein Automat. Beginnt klein: Was muss am Ende auf jeden Fall funktionieren?</p>`,
      anf: [p('p1', 'Aufbau: Das Programm hat mindestens drei Klassen.', { regeln: { klassen: 3 } }), p('p2', 'Feld: Eine Klasse verwaltet mehrere gleichartige Werte oder Objekte.', { regeln: { feld: 1 } }), p('p3', 'Vererbung: Eine Unterklasse überschreibt eine Methode.', { regeln: { vererbung: 1 } }), p('p4', 'Testen: Das Team hat mindestens fünf eigene Testfälle geschrieben.', { regeln: { tests: 5 } })],
      fragen: ['Beschreibt eure Idee in zwei Sätzen. Für wen ist sie gedacht?', 'Welche drei Dinge muss das Programm auf jeden Fall können?', 'Was wäre schön, ist aber nicht nötig?', 'Welche Klassen erkennt ihr in eurer Beschreibung?', 'Woran merkt ihr, dass das Programm richtig arbeitet?'],
      dateien: [], start: '', vorschlag: ['Idee festlegen', 'Klassendiagramm zeichnen'] },

    eigensql: {
      titel: 'Eigene Idee als Datenbank', art: 'sql', kurz: 'Eine leere Werkstatt für eure eigene Datenbank, mit Leitfragen.',
      auftrag: `<p>Ihr entwickelt eine eigene Datenbank. Gut geeignet ist alles, was man bucht, ausleiht oder verwaltet: ein Sportverein, eine Schulbücherei, ein Fahrradverleih. Verwendet nur erfundene Personen.</p>`,
      anf: [p('p1', 'Tabellen: Die Datenbank hat mindestens drei Tabellen mit Primär- und Fremdschlüsseln.', { regeln: { tabellen: [3, 2] } }), p('p2', 'Beispieldaten: Jede Tabelle enthält mindestens drei sinnvolle Datensätze.', { regeln: { zeilen: 3 } }), p('p3', 'Abfragen: Mindestens vier Abfragen beantworten sinnvolle Fragen, zwei davon über mehrere Tabellen und eine mit GROUP BY.', { regeln: { abfragen: 4 } }), p('p4', 'Eintragen und Ändern: Eigene Testfälle zeigen, dass Einfügen und Ändern oder Löschen funktioniert.', { regeln: { aenderung: 1, tests: 3 } })],
      fragen: ['Beschreibt eure Idee in zwei Sätzen. Wer arbeitet mit der Datenbank?', 'Welche fünf Fragen soll die Datenbank beantworten?', 'Welche Klassen erkennt ihr, und wie hängen sie zusammen?', 'Welche Angaben über Personen sind wirklich nötig?'],
      dateien: [{ n: 'Tabellen', q: '-- Hier legt ihr die Tabellen an.\n' }, { n: 'Daten', q: '-- Hier fügt ihr Beispieldaten ein.\n' }, { n: 'Abfragen', q: '-- Hier stehen eure Abfragen, getrennt durch Strichpunkte.\n' }, { n: 'Knoepfe', q: KNOPF }], start: '',
      vorschlag: ['Idee festlegen', 'Klassendiagramm zeichnen'] }
  };
  // Python: Texte und Testfälle der Programme übertragen. Aus „gehe(int richtung)“ wird „gehe(richtung)“
  if (PG.py) for (const z of Object.values(S)) if (z.art === 'java') {
    const t = x => PG.text(x.replace(/\b(?:int|double|boolean|String|Pokemon|Gegenstand|Ort|Vorstellung) (?=[a-zäöü]\w*[,)])/g, '')); z.kurz = z.kurz.replace(/Java/g, 'Python'); z.start = PG.q(z.start);
    for (const a of z.anf) { a.t = t(a.t); for (const x of a.tests || []) { x.code = PG.q(x.code); x.soll = x.soll.replace(/^(true|false|null)$/gm, y => PG.text(y)); } }
  }
  // Neues Projekt aus einem Szenario. alt: {Pokemon, Typen} aus einer Arena-Datei
  function neu(id, P, alt) { const z = S[id], s = P.leer(z.art); s.szenario = id; s.titel = z.titel; s.start = z.start; s.anf = z.anf.map(a => ({ id: a.id, t: a.t, art: a.art, plan: a.art === 'pflicht' })); s.dateien = z.dateien.map(d => ({ id: P.neueId(), n: d.n, q: alt && alt[d.n] || d.q, wer: -1 })); s.aufgaben = z.vorschlag.map(t => ({ id: P.neueId(), t, wer: -1, block: 1, st: 'offen', anf: '', datei: '' })); if (z.art === 'java' && s.dateien.length) P.modellAus(s); return s; }
  (G.LernLab = G.LernLab || {}).szenarien = S; G.LernLab.szenarioNeu = neu; if (typeof module !== 'undefined') module.exports = { S, neu };
})();
