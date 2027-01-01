// Projekt Pokémon-Erkenner (Informatik 11): Etappen, Vorlagen, Prüfpunkte und Musterlösungen. Läuft im Browser und in Node.
// Zwei Umfänge: 'alles' (Klassen Neuron, Auswertung und Baum) und 'neuron' (nur das künstliche Neuron, wie es der Lehrplan verlangt).
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, PG = (G.LernLab && G.LernLab.prog) || require('../../../js/prog.js'), { J, py } = PG, DATEIEN = ['Neuron', 'Auswertung', 'Baum'];
  const BRAUCHT = { Neuron: ['Neuron'], Auswertung: ['Neuron', 'Auswertung'], Baum: ['Baum'] };
  // Dieselben acht Trainingsdaten wie im Baum-Labor: blau, schnell, gepanzert, Wasser
  const TRAIN = [['Seemon', 1, 1, 1, 1], ['Quapsel', 1, 1, 0, 1], ['Arkani', 0, 1, 1, 0], ['Gallopa', 0, 1, 1, 0], ['Tauboga', 0, 0, 0, 0], ['Kingler', 0, 0, 1, 1], ['Austos', 0, 0, 1, 1], ['Nidoqueen', 1, 0, 1, 0]];

  // ---------- Methoden ----------
  const M = {
    Neuron: {
      berechneSumme: `  public double berechneSumme(double[] eingabe) {
    double summe = 0.0;
    for (int i = 0; i < gewichte.length; i++) {
      summe = summe + gewichte[i] * eingabe[i];
    }
    return summe;
  }`,
      berechneAusgabe: `  public int berechneAusgabe(double[] eingabe) {
    if (berechneSumme(eingabe) >= schwelle) {
      return 1;
    }
    return 0;
  }`,
      lerne: `  public void lerne(double[] eingabe, int soll) {
    int fehler = soll - berechneAusgabe(eingabe);
    for (int i = 0; i < gewichte.length; i++) {
      gewichte[i] = gewichte[i] + lernrate * fehler * eingabe[i];
    }
    schwelle = schwelle - lernrate * fehler;
  }`,
      trainiereRunde: `  public int trainiereRunde(double[][] eingaben, int[] soll) {
    int fehler = 0;
    for (int i = 0; i < eingaben.length; i++) {
      if (berechneAusgabe(eingaben[i]) != soll[i]) {
        fehler = fehler + 1;
        lerne(eingaben[i], soll[i]);
      }
    }
    return fehler;
  }`,
      trainiere: `  public int trainiere(double[][] eingaben, int[] soll, int maxRunden) {
    int runden = 0;
    int fehler = 1;
    while (fehler > 0 && runden < maxRunden) {
      fehler = trainiereRunde(eingaben, soll);
      runden = runden + 1;
    }
    return runden;
  }` },
    Auswertung: {
      zaehle: `  public void zaehle(int soll, int ist) {
    if (ist == 1) {
      if (soll == 1) {
        richtigPositiv = richtigPositiv + 1;
      } else {
        falschPositiv = falschPositiv + 1;
      }
    } else {
      if (soll == 1) {
        falschNegativ = falschNegativ + 1;
      } else {
        richtigNegativ = richtigNegativ + 1;
      }
    }
  }`,
      teste: `  public void teste(Neuron neuron, double[][] eingaben, int[] soll) {
    for (int i = 0; i < eingaben.length; i++) {
      zaehle(soll[i], neuron.berechneAusgabe(eingaben[i]));
    }
  }`,
      gibGenauigkeit: `  public double gibGenauigkeit() {
    int richtig = richtigPositiv + richtigNegativ;
    int alle = richtig + falschPositiv + falschNegativ;
    return 100.0 * richtig / alle;
  }`,
      gibSensitivitaet: `  public double gibSensitivitaet() {
    return 100.0 * richtigPositiv / (richtigPositiv + falschNegativ);
  }`,
      gibSpezifitaet: `  public double gibSpezifitaet() {
    return 100.0 * richtigNegativ / (richtigNegativ + falschPositiv);
  }` },
    Baum: {
      istWasser: `  public boolean istWasser(boolean blau, boolean schnell, boolean gepanzert) {
    if (blau) {
      if (schnell) {
        return true;
      } else {
        return false;
      }
    } else {
      if (schnell) {
        return false;
      } else {
        if (gepanzert) {
          return true;
        } else {
          return false;
        }
      }
    }
  }`,
      zaehleFehler: `  public int zaehleFehler(int[][] daten, int attribut) {
    int fehler = 0;
    for (int wert = 0; wert <= 1; wert++) {
      int ja = 0;
      int nein = 0;
      for (int i = 0; i < daten.length; i++) {
        if (daten[i][attribut] == wert) {
          if (daten[i][3] == 1) {
            ja = ja + 1;
          } else {
            nein = nein + 1;
          }
        }
      }
      if (ja < nein) {
        fehler = fehler + ja;
      } else {
        fehler = fehler + nein;
      }
    }
    return fehler;
  }`,
      waehleAttribut: `  public int waehleAttribut(int[][] daten) {
    int bestes = 0;
    for (int a = 1; a <= 2; a++) {
      if (zaehleFehler(daten, a) < zaehleFehler(daten, bestes)) {
        bestes = a;
      }
    }
    return bestes;
  }` } };
  const KOPF = {
    Neuron: '  private double[] gewichte;\n  private double schwelle;\n  private double lernrate;\n\n  public Neuron(int anzahl, double lernrate) {\n    gewichte = new double[anzahl];\n    schwelle = 0.0;\n    this.lernrate = lernrate;\n  }\n\n  public void stelleEin(double[] neueGewichte, double neueSchwelle) {\n    gewichte = neueGewichte;\n    schwelle = neueSchwelle;\n  }\n\n  public double gibGewicht(int i) {\n    return gewichte[i];\n  }\n\n  public double gibSchwelle() {\n    return schwelle;\n  }\n\n',
    Auswertung: '  private int richtigPositiv;\n  private int falschPositiv;\n  private int falschNegativ;\n  private int richtigNegativ;\n\n  public Auswertung() {\n    richtigPositiv = 0;\n    falschPositiv = 0;\n    falschNegativ = 0;\n    richtigNegativ = 0;\n  }\n\n  public void drucke() {\n    System.out.println("richtig positiv: " + richtigPositiv);\n    System.out.println("falsch positiv: " + falschPositiv);\n    System.out.println("falsch negativ: " + falschNegativ);\n    System.out.println("richtig negativ: " + richtigNegativ);\n  }\n\n', Baum: '  public Baum() {\n  }\n\n' };
  const klasse = (n, l) => `public class ${n} {\n${KOPF[n]}${l.join('\n\n')}\n}`, leer = (kopf, was, r) => `  public ${kopf} {\n    // ${was}${r ? `\n    return ${r};` : ''}\n  }`;
  const VORLAGE = {
    Neuron: klasse('Neuron', [leer('double berechneSumme(double[] eingabe)', 'Etappe Ausgabe berechnen', '0.0'), leer('int berechneAusgabe(double[] eingabe)', 'Etappe Ausgabe berechnen', '0'), leer('void lerne(double[] eingabe, int soll)', 'Etappe Aus Fehlern lernen'), leer('int trainiereRunde(double[][] eingaben, int[] soll)', 'Etappe Trainieren', '0'), leer('int trainiere(double[][] eingaben, int[] soll, int maxRunden)', 'Etappe Trainieren', '0')]),
    Auswertung: klasse('Auswertung', [leer('void zaehle(int soll, int ist)', 'Etappe Mit Testdaten prüfen'), leer('void teste(Neuron neuron, double[][] eingaben, int[] soll)', 'Etappe Mit Testdaten prüfen'), leer('double gibGenauigkeit()', 'Etappe Mit Testdaten prüfen', '0.0'), leer('double gibSensitivitaet()', 'Etappe Mit Testdaten prüfen', '0.0'), leer('double gibSpezifitaet()', 'Etappe Mit Testdaten prüfen', '0.0')]),
    Baum: klasse('Baum', [leer('boolean istWasser(boolean blau, boolean schnell, boolean gepanzert)', 'Etappe Entscheidungsbaum', 'false'), leer('int zaehleFehler(int[][] daten, int attribut)', 'Etappe Entscheidungsbaum', '0'), leer('int waehleAttribut(int[][] daten)', 'Etappe Entscheidungsbaum', '0')]) };
  const VOLL = Object.fromEntries(DATEIEN.map(d => [d, klasse(d, Object.values(M[d]))]));

  // ---------- Etappen ----------
  const aus = s => `System.out.println(${s});`, NE = 'Neuron n = new Neuron(2, 0.5);\n', GEW = (a, b, s) => `double[] w = {${a}, ${b}};\nn.stelleEin(w, ${s});\n`, EIN = (a, b, n = 'x') => `double[] ${n} = {${a}, ${b}};\n`, UND = 'double[][] x = {{0.0, 0.0}, {0.0, 1.0}, {1.0, 0.0}, {1.0, 1.0}};\n', GW = ['n.gibGewicht(0)', 'n.gibGewicht(1)', 'n.gibSchwelle()'].map(aus).join('\n');
  const AU = 'Auswertung a = new Auswertung();\n', FAELLE = l => l.map(([s, i]) => `a.zaehle(${s}, ${i});`).join('\n') + '\n', LISTE = (rp, fp, fn, rn) => `richtig positiv: ${rp}\nfalsch positiv: ${fp}\nfalsch negativ: ${fn}\nrichtig negativ: ${rn}`, ZEHN = FAELLE([[1, 1], [1, 1], [1, 1], [1, 0], [0, 1], [0, 1], [0, 0], [0, 0], [0, 0], [0, 0]]), DAT = l => `int[][] d = {${l.map(z => `{${z.join(', ')}}`).join(', ')}};\nBaum b = new Baum();\n`, POKE = TRAIN.map(z => z.slice(1)), ANDERE = [[0, 1, 1, 1], [1, 1, 0, 0], [0, 0, 1, 1], [1, 0, 0, 0], [1, 1, 1, 1], [0, 1, 0, 0]], ZWEI = [[0, 1, 0, 1], [1, 1, 0, 1], [0, 0, 1, 0], [1, 0, 0, 0], [1, 1, 1, 1]];
  const ALLE8 = 'for (int k = 0; k < 8; k++) {\n  if (b.istWasser(k >= 4, k % 4 >= 2, k % 2 == 1)) {\n    System.out.println(k);\n  }\n}';
  const E = [
    { titel: 'Ausgabe berechnen', datei: 'Neuron', braucht: [], methoden: ['berechneSumme', 'berechneAusgabe'], lernt: 'ein künstliches Neuron als Klasse umsetzen',
      text: '<p>Ein künstliches Neuron bekommt mehrere Eingaben. Jede hat ihr eigenes Gewicht. Die Gewichte stehen im Attribut <code>gewichte</code>, der Schwellenwert in <code>schwelle</code>.</p><ul><li><code>berechneSumme(double[] eingabe)</code> multipliziert jede Eingabe mit dem Gewicht an derselben Stelle und gibt die Summe zurück.</li><li><code>berechneAusgabe(double[] eingabe)</code> gibt 1 zurück, wenn die Summe mindestens so groß ist wie der Schwellenwert, sonst 0.</li></ul><p>Mit <code>stelleEin</code> kannst du Gewichte und Schwellenwert zum Testen von Hand setzen.</p>',
      punkte: [{ t: 'Die Summe stimmt bei zwei Eingaben', code: NE + GEW('2.0', '0.5', '1.0') + EIN('3.0', '4.0') + aus('n.berechneSumme(x)'), soll: '8.0' }, { t: 'Negative Gewichte werden beachtet', code: NE + GEW('1.5', '-1.0', '1.0') + EIN('2.0', '4.0') + aus('n.berechneSumme(x)'), soll: '-1.0' }, { t: 'Die Summe stimmt auch bei vier Eingaben', code: 'Neuron n = new Neuron(4, 0.5);\ndouble[] w = {1.0, 2.0, 3.0, 4.0};\nn.stelleEin(w, 1.0);\ndouble[] x = {1.0, 0.0, 1.0, 0.5};\n' + aus('n.berechneSumme(x)'), soll: '6.0' }, { t: 'Über dem Schwellenwert ist die Ausgabe 1, darunter 0', code: NE + GEW('1.0', '1.0', '1.5') + EIN('1.0', '1.0', 'x') + EIN('1.0', '0.0', 'y') + aus('n.berechneAusgabe(x)') + '\n' + aus('n.berechneAusgabe(y)'), soll: '1\n0' }, { t: 'Genau beim Schwellenwert ist die Ausgabe 1', code: NE + GEW('1.0', '1.0', '2.0') + EIN('1.0', '1.0') + aus('n.berechneAusgabe(x)'), soll: '1' }],
      tipps: ['Beginne in <code>berechneSumme</code> mit der Summe 0.0. Eine Wiederholung addiert für jedes Gewicht einen Summanden.', 'Im Durchgang <code>i</code> brauchst du <code>gewichte[i] * eingabe[i]</code>.', 'In <code>berechneAusgabe</code> rufst du <code>berechneSumme(eingabe)</code> auf und vergleichst mit <code>&gt;=</code>.'],
      falsch: [['berechneSumme', 'summe + gewichte[i] * eingabe[i]', 'gewichte[i] * eingabe[i]'], ['berechneSumme', 'i < gewichte.length', 'i < 2'], ['berechneAusgabe', '>= schwelle', '> schwelle'], ['berechneAusgabe', '>= schwelle', '>= 0']] },
    { titel: 'Aus Fehlern lernen', datei: 'Neuron', braucht: [0], methoden: ['lerne'], lernt: 'die Delta-Lernregel programmieren',
      text: '<p>Zu jeder Eingabe im Training ist bekannt, welche Ausgabe richtig wäre: der Wert <code>soll</code>. Die Delta-Lernregel vergleicht ihn mit der tatsächlichen Ausgabe:</p><pre class="fa-http">Fehler = soll − ist\nGewicht neu = Gewicht + Lernrate · Fehler · Eingabe\nSchwellenwert neu = Schwellenwert − Lernrate · Fehler</pre><ul><li><code>lerne(double[] eingabe, int soll)</code> wendet die Regel einmal an und verändert dabei alle Gewichte und den Schwellenwert.</li></ul><p>War die Ausgabe richtig, ist der Fehler 0 und alles bleibt gleich.</p>',
      punkte: [{ t: 'War die Ausgabe zu klein, steigen die Gewichte', code: NE + GEW('0.0', '0.0', '1.0') + EIN('2.0', '1.0') + 'n.lerne(x, 1);\n' + GW, soll: '1.0\n0.5\n0.5' }, { t: 'War die Ausgabe zu groß, sinken die Gewichte', code: NE + GEW('1.0', '1.0', '0.0') + EIN('1.0', '3.0') + 'n.lerne(x, 0);\n' + GW, soll: '0.5\n-0.5\n0.5' }, { t: 'War die Ausgabe richtig, bleibt alles gleich', code: NE + GEW('1.0', '1.0', '1.5') + EIN('1.0', '1.0') + 'n.lerne(x, 1);\n' + GW, soll: '1.0\n1.0\n1.5' }, { t: 'Die Lernrate wird benutzt', code: 'Neuron n = new Neuron(2, 2.0);\n' + GEW('0.0', '0.0', '1.0') + EIN('1.0', '0.0') + 'n.lerne(x, 1);\n' + GW, soll: '2.0\n0.0\n-1.0' }],
      tipps: ['Berechne zuerst den Fehler und merke ihn dir in einer Variablen: <code>soll - berechneAusgabe(eingabe)</code>.', 'Danach ändert eine Wiederholung jedes Gewicht. Erst nach der Wiederholung kommt der Schwellenwert an die Reihe.', 'Berechne den Fehler nicht in der Wiederholung. Nach der ersten Änderung könnte sonst schon ein anderer Wert herauskommen.'],
      falsch: [['lerne', 'soll - berechneAusgabe(eingabe)', 'berechneAusgabe(eingabe) - soll'], ['lerne', '    schwelle = schwelle - lernrate * fehler;\n', ''], ['lerne', 'schwelle - lernrate', 'schwelle + lernrate'], ['lerne', 'lernrate * fehler * eingabe[i]', 'fehler * eingabe[i]'], ['lerne', ' * eingabe[i]', '']] },
    { titel: 'Trainieren', datei: 'Neuron', braucht: [0, 1], methoden: ['trainiereRunde', 'trainiere'], lernt: 'mit vielen Trainingsdaten lernen',
      text: '<p>Ein einzelnes Beispiel genügt nicht. In jeder Zeile von <code>eingaben</code> steht ein Beispiel, in <code>soll</code> an derselben Stelle die richtige Ausgabe. Eine Runde bedeutet: Jedes Beispiel kommt einmal an die Reihe.</p><ul><li><code>trainiereRunde(double[][] eingaben, int[] soll)</code> lernt aus jedem Beispiel einmal und gibt zurück, wie viele Ausgaben vor dem Lernen falsch waren.</li><li><code>trainiere(double[][] eingaben, int[] soll, int maxRunden)</code> wiederholt Runden, bis eine davon fehlerfrei ist. Spätestens nach <code>maxRunden</code> Runden ist Schluss. Zurückgegeben wird die Anzahl der Runden.</li></ul>',
      punkte: [{ t: 'trainiereRunde zählt die Fehler', code: 'Neuron n = new Neuron(2, 1.0);\n' + UND + 'int[] soll = {0, 0, 0, 1};\n' + aus('n.trainiereRunde(x, soll)') + '\n' + aus('n.trainiereRunde(x, soll)'), soll: '2\n3' }, { t: 'trainiere hört nach der ersten fehlerfreien Runde auf', code: 'Neuron n = new Neuron(2, 1.0);\n' + UND + 'int[] soll = {0, 0, 0, 1};\n' + aus('n.trainiere(x, soll, 100)') + '\n' + GW, soll: '6\n2.0\n1.0\n3.0' }, { t: 'Danach berechnet das Neuron die Funktion ODER richtig', code: NE + UND + 'int[] soll = {0, 1, 1, 1};\nn.trainiere(x, soll, 100);\nfor (int i = 0; i < 4; i++) {\n  ' + aus('n.berechneAusgabe(x[i])') + '\n}', soll: '0\n1\n1\n1' }, { t: 'Ohne fehlerfreie Runde ist nach maxRunden Schluss', code: NE + UND + 'int[] soll = {0, 1, 1, 0};\n' + aus('n.trainiere(x, soll, 20)'), soll: '20' }],
      tipps: ['In <code>trainiereRunde</code> ist <code>eingaben[i]</code> ein ganzes Beispiel mit allen Zahlen. Du kannst es an <code>berechneAusgabe</code> und <code>lerne</code> weitergeben.', 'Zähle den Fehler, bevor du <code>lerne</code> aufrufst. Danach hat sich das Neuron schon verändert.', 'In <code>trainiere</code> brauchst du eine bedingte Wiederholung mit zwei Bedingungen: Es gab noch Fehler und die Höchstzahl ist nicht erreicht. Setze die Fehlerzahl am Anfang auf 1, damit die erste Runde stattfindet.'],
      falsch: [['trainiereRunde', '        fehler = fehler + 1;\n        lerne(eingaben[i], soll[i]);\n      }', '        fehler = fehler + 1;\n      }'], ['trainiereRunde', '!= soll[i]', '== soll[i]'], ['trainiere', 'fehler > 0 && ', ''], ['trainiere', ' && runden < maxRunden', ' && runden < 1000'], ['trainiere', 'int runden = 0;', 'int runden = 1;']] },
    { titel: 'Mit Testdaten prüfen', datei: 'Auswertung', braucht: [0, 1, 2], methoden: ['zaehle', 'teste', 'gibGenauigkeit', 'gibSensitivitaet', 'gibSpezifitaet'], lernt: 'Konfusionsmatrix und Kennzahlen berechnen',
      text: '<p>Wie gut ist das Neuron bei Daten, die es nicht kennt? Die neue Klasse <code>Auswertung</code> zählt die vier Fälle der Konfusionsmatrix. Positiv bedeutet: Die Ausgabe ist 1.</p><ul><li><code>zaehle(int soll, int ist)</code> erhöht genau einen der vier Zähler.</li><li><code>teste(Neuron neuron, double[][] eingaben, int[] soll)</code> lässt das Neuron jedes Beispiel beurteilen und zählt das Ergebnis.</li><li><code>gibGenauigkeit()</code>, <code>gibSensitivitaet()</code> und <code>gibSpezifitaet()</code> geben die Kennzahlen in Prozent zurück.</li></ul><p>Du darfst davon ausgehen, dass positive und negative Fälle vorkommen. Beim Testen wird nicht gelernt.</p>',
      punkte: [{ t: 'zaehle erkennt einen Fehlalarm', code: AU + FAELLE([[0, 1]]) + 'a.drucke();', soll: LISTE(0, 1, 0, 0) }, { t: 'zaehle erkennt einen übersehenen Fall', code: AU + FAELLE([[1, 0]]) + 'a.drucke();', soll: LISTE(0, 0, 1, 0) }, { t: 'Alle vier Fälle werden richtig gezählt', code: AU + ZEHN + 'a.drucke();', soll: LISTE(3, 2, 1, 4) }, { t: 'teste beurteilt alle Beispiele', code: NE + GEW('1.0', '1.0', '1.0') + UND + 'int[] soll = {0, 1, 0, 1};\n' + AU + 'a.teste(n, x, soll);\na.drucke();', soll: LISTE(2, 1, 0, 1) }, { t: 'teste verändert das Neuron nicht', code: NE + GEW('1.0', '1.0', '1.0') + UND + 'int[] soll = {0, 1, 0, 1};\n' + AU + 'a.teste(n, x, soll);\n' + GW, soll: '1.0\n1.0\n1.0' }, { t: 'Die Genauigkeit stimmt', code: AU + ZEHN + aus('a.gibGenauigkeit()'), soll: '70.0' }, { t: 'Die Sensitivität stimmt', code: AU + ZEHN + aus('a.gibSensitivitaet()'), soll: '75.0' }, { t: 'Die Spezifität stimmt', code: AU + FAELLE([[1, 1], [0, 1], [0, 0], [0, 0], [0, 0]]) + aus('a.gibSpezifitaet()'), soll: '75.0' }],
      tipps: ['Das zweite Wort richtet sich nach der Ausgabe: Ist <code>ist</code> gleich 1, geht es um „positiv“. Das erste Wort sagt, ob <code>soll</code> und <code>ist</code> übereinstimmen.', 'In <code>teste</code> genügt für jedes Beispiel ein Aufruf von <code>zaehle</code>. Die Ausgabe liefert <code>neuron.berechneAusgabe(eingaben[i])</code>.', 'Multipliziere bei den Kennzahlen zuerst mit <code>100.0</code> und teile danach.'],
      py: { tipps: [null, null, 'Die Kennzahlen sind Anteile in Prozent: 100.0 mal Anzahl der passenden Fälle, geteilt durch die Anzahl aller Fälle dieser Art.'] },
      falsch: [['zaehle', 'if (ist == 1) {', 'if (soll == 1 || ist == 1) {'], ['teste', 'zaehle(soll[i], neuron.berechneAusgabe(eingaben[i]));', 'zaehle(neuron.berechneAusgabe(eingaben[i]), soll[i]);'], ['teste', '      zaehle(', '      neuron.lerne(eingaben[i], soll[i]);\n      zaehle('], ['gibGenauigkeit', '100.0 * richtig / alle', '100 * (richtig / alle)', true], ['gibSensitivitaet', '(richtigPositiv + falschNegativ)', '(richtigPositiv + falschPositiv)'], ['gibSpezifitaet', '(richtigNegativ + falschPositiv)', '(richtigNegativ + falschNegativ)']] },
    { titel: 'Entscheidungsbaum', datei: 'Baum', braucht: [], methoden: ['istWasser', 'zaehleFehler', 'waehleAttribut'], lernt: 'einen Entscheidungsbaum als verschachtelte Bedingung schreiben, das beste Attribut berechnen',
      text: '<p>Im Baum-Labor ist aus acht Pokémon ein Entscheidungsbaum entstanden. Im Programm wird aus jedem Knoten eine bedingte Anweisung.</p>@BAUM@<ul><li><code>istWasser(boolean blau, boolean schnell, boolean gepanzert)</code> durchläuft diesen Baum und gibt zurück, ob er „ja“ sagt.</li></ul><p>Der Computer kann auch das Attribut für die Wurzel selbst finden. In jeder Zeile von <code>daten</code> stehen vier Zahlen: blau, schnell, gepanzert, Wasser. 1 bedeutet „ja“, 0 bedeutet „nein“.</p><ul><li><code>zaehleFehler(int[][] daten, int attribut)</code> teilt nach dem Attribut mit dieser Nummer auf (0, 1 oder 2). Für beide Werte zählt es die Zeilen mit und ohne Wasser. Die kleinere Anzahl sind die Fehler. Zurückgegeben wird ihre Summe.</li><li><code>waehleAttribut(int[][] daten)</code> gibt die Nummer des Attributs mit den wenigsten Fehlern zurück.</li></ul>',
      punkte: [{ t: 'istWasser stimmt für alle acht Möglichkeiten', code: 'Baum b = new Baum();\n' + ALLE8, soll: '1\n6\n7' }, { t: 'zaehleFehler stimmt für die Pokémon aus dem Baum-Labor', code: DAT(POKE) + [0, 1, 2].map(a => aus(`b.zaehleFehler(d, ${a})`)).join('\n'), soll: '3\n4\n4' }, { t: 'zaehleFehler stimmt für andere Daten', code: DAT(ANDERE) + [0, 1, 2].map(a => aus(`b.zaehleFehler(d, ${a})`)).join('\n'), soll: '2\n3\n0' }, { t: 'waehleAttribut findet „blau“ für die Wurzel', code: DAT(POKE) + aus('b.waehleAttribut(d)'), soll: '0' }, { t: 'waehleAttribut findet auch das letzte Attribut', code: DAT(ANDERE) + aus('b.waehleAttribut(d)'), soll: '2' }, { t: 'waehleAttribut findet auch das mittlere Attribut', code: DAT(ZWEI) + aus('b.waehleAttribut(d)'), soll: '1' }],
      tipps: ['Beginne in <code>istWasser</code> mit <code>if (blau)</code>. In beiden Zweigen steht die nächste Frage.', 'In <code>zaehleFehler</code> helfen zwei ineinander geschachtelte Wiederholungen: außen die Werte 0 und 1, innen alle Zeilen. Die Zähler <code>ja</code> und <code>nein</code> beginnen für jeden Wert neu bei 0.', 'Ob eine Zeile zum Typ Wasser gehört, steht in <code>daten[i][3]</code>.', '<code>waehleAttribut</code> sucht ein Minimum: Merke dir die Nummer des bisher besten Attributs.'],
      falsch: [['istWasser', '      if (schnell) {\n        return true;', '      if (gepanzert) {\n        return true;'], ['zaehleFehler', 'if (ja < nein) {', 'if (ja > nein) {'], ['zaehleFehler', 'wert <= 1', 'wert < 1'], ['zaehleFehler', 'daten[i][attribut]', 'daten[i][0]'], ['waehleAttribut', 'a <= 2', 'a < 2'], ['waehleAttribut', ') < zaehle', ') > zaehle'], ['waehleAttribut', 'bestes = a;', 'bestes = 2;']] }];

  // Lösungen, Fehlerbeispiele und Texte in der gewählten Sprache. falsch: [Datei, ganzer Text, Text mit Fehler]
  const UMFELD = DATEIEN.map(d => VOLL[d]).join('\n'), q = s => PG.q(s, { umfeld: UMFELD });
  E.forEach((e, i) => {
    const d = e.datei, bis = E.filter((x, k) => x.datei === d && (k <= i)).flatMap(x => x.methoden), mit = ers => klasse(d, bis.map(n => ers && ers[0] === n ? ers[1] : M[d][n])); e.loesung = { [d]: q(mit()) };
    e.falsch = e.falsch.filter(f => !(py && f[3])).map(([n, a, b]) => { if (!M[d][n].includes(a)) throw new Error(`Fehlerbeispiel passt nicht: ${n}, ${a}`); return [d, q(mit()), q(mit([n, M[d][n].replace(a, () => b)]))]; });
    if (!py) return; const o = { umfeld: UMFELD, in: d }, p = e.py || {}; e.text = PG.html(e.text, o); e.tipps = e.tipps.map((t, k) => p.tipps && p.tipps[k] || PG.html(t, o)); for (const x of e.punkte) { x.t = PG.text(x.t); x.code = q(x.code); x.soll = PG.text(x.soll); }
  });
  if (py) { for (const d of DATEIEN) { VORLAGE[d] = q(VORLAGE[d]); VOLL[d] = q(VOLL[d]); } }

  // ---------- Methoden im Quelltext finden und austauschen ----------
  // → [erste Zeile, Zeile nach der letzten] oder null
  function stelle(quelle, n) {
    const l = quelle.split('\n'), a = l.findIndex(z => (py ? new RegExp(`^\\s+def (?:__)?${n}\\s*\\(`) : new RegExp(`^\\s*(?:(?:public|private|protected)\\s+)?[\\w\\[\\]]+\\s+${n}\\s*\\([^;]*$`)).test(z)); if (a < 0) return null; let b = a + 1;
    if (py) { const t = /^\s*/.exec(l[a])[0].length; while (b < l.length && (!l[b].trim() || /^\s*/.exec(l[b])[0].length > t)) b++; while (b > a + 1 && !l[b - 1].trim()) b--; return [a, b]; }
    let k = 0, auf = false; for (b = a; b < l.length; b++) { for (const c of l[b].replace(/\/\/.*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '')) { if (c === '{') { k++; auf = true; } if (c === '}') k--; } if (auf && k <= 0) return [a, b + 1]; } return null;
  }
  function setzeEin(d, quelle, n) { const v = stelle(VOLL[d], n), neu = VOLL[d].split('\n').slice(...v), s = stelle(quelle, n), l = quelle.trimEnd().split('\n'); if (s) l.splice(s[0], s[1] - s[0], ...neu); else if (py) l.push('', ...neu); else l.splice(l.length - 1, 0, '', ...neu); return l.join('\n'); }

  // ---------- Projekt übersetzen und prüfen ----------
  function fehlerAus(x, teile) { let s = 0; for (const [d, t] of teile) { const n = t.split('\n').length; if (x.zeile <= s + n) return { datei: d, zeile: x.zeile - s, text: x.message }; s += n; } const [d, t] = teile[teile.length - 1]; return { datei: d, zeile: t.split('\n').length, text: x.message }; }
  function baue(dateien, fuer = 'Auswertung') { const teile = []; let P = null; for (const d of BRAUCHT[fuer]) { const neu = [...teile, [d, dateien[d]]]; try { P = J.uebersetze(neu.map(t => t[1]).join('\n')); } catch (e) { if (!(e instanceof J.JavaFehler)) throw e; return { P, teile, fehler: fehlerAus(e, neu) }; } teile.push([d, dateien[d]]); } return { P, teile, fehler: null }; }
  // → {ok, fehler: {datei, zeile, text} | null, punkte: [{t, ok, text, code}]}
  function pruefe(i, dateien) {
    const e = E[i], b = baue(dateien, e.datei); if (b.fehler) return { ok: false, fehler: b.fehler, punkte: e.punkte.map(p => ({ t: p.t, ok: false })) }; const kurz = s => { const z = s.split('\n'); return z.length > 6 ? `${z.slice(0, 4).join(' | ')} | … (${z.length} Zeilen)` : z.join(' | '); };
    const punkte = e.punkte.map(p => { try {
      const ist = J.fuehreAus(J.uebersetze(b.P.quelle + '\n' + p.code), { max: 400000 }).ausgabe.trim(), ok = ist === p.soll, a = ist.split('\n'), s = p.soll.split('\n'), k = s.findIndex((z, n) => z !== a[n]), mehr = a.length > s.length && k < 0; return { t: p.t, ok, code: p.code, text: ok ? '' : mehr ? `Nach der letzten erwarteten Zeile kommt noch: ${a[s.length]}` : s.length > 3 && ist && k >= 0 ? `Zeile ${k + 1} der Ausgabe stimmt nicht. Erwartet: ${s[k] || '(leere Zeile)'}. Dein Ergebnis: ${a[k] === undefined ? '(fehlt)' : a[k] || '(leere Zeile)'}.` : `Erwartet: ${kurz(p.soll)}. Dein Ergebnis: ${kurz(ist) || '(keine Ausgabe)'}.` };
    } catch (x) { if (!(x instanceof J.JavaFehler)) throw x; const o = fehlerAus(x, [...b.teile, ['Test', p.code]]); return { t: p.t, ok: false, code: p.code, text: `${o.datei !== 'Test' ? `${o.datei}, Zeile ${o.zeile}: ` : ''}${x.message}` }; } });
    return { ok: punkte.every(p => p.ok), fehler: null, punkte };
  }
  // Musterlösung für Etappe i eintragen, dazu alles, was sie braucht. Eigene Methoden bleiben stehen, solange sie die Lösung nicht stören.
  function loese(i, dateien) { const d = { ...dateien }; for (const k of [...E[i].braucht, i]) { if (pruefe(k, d).ok) continue; const f = E[k].datei, neu = { ...d, [f]: E[k].methoden.reduce((s, n) => setzeEin(f, s, n), d[f]) }; d[f] = pruefe(k, neu).ok ? neu[f] : E.filter((x, m) => x.datei === f && (m <= k)).flatMap(x => x.methoden).reduce((s, n) => setzeEin(f, s, n), VORLAGE[f]); } return d; }

  const R = { DATEIEN, BRAUCHT, VORLAGE, VOLL, UMFELD, ETAPPEN: E, TRAIN, OFFEN: { alles: [0, 1, 2, 3, 4], neuron: [0, 1, 2] }, baue, pruefe, loese, fehlerAus }; (G.LernLab = G.LernLab || {}).erkenner = R; if (typeof module !== 'undefined') module.exports = R;
})();
