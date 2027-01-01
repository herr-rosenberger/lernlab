// Projekt Ziffernerkenner (Informatik 11, Vertiefung): k-nächste-Nachbarn-Algorithmus. Aufbau der Angaben: siehe js/etappen.js
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, etappen = (G.LernLab && G.LernLab.etappen) || require('../../../js/etappen.js');
  const methoden = {
    Erkenner: {
      zaehleUnterschiede: `  public int zaehleUnterschiede(int[] a, int[] b) {
    int anzahl = 0;
    for (int i = 0; i < a.length; i++) {
      if (a[i] != b[i]) {
        anzahl = anzahl + 1;
      }
    }
    return anzahl;
  }`,
      findeAehnlichstes: `  public int findeAehnlichstes(int[] bild) {
    int bestes = 0;
    int kleinster = zaehleUnterschiede(bild, bilder[0]);
    for (int i = 1; i < bilder.length; i++) {
      int abstand = zaehleUnterschiede(bild, bilder[i]);
      if (abstand < kleinster) {
        kleinster = abstand;
        bestes = i;
      }
    }
    return bestes;
  }`,
      erkenneEinfach: `  public int erkenneEinfach(int[] bild) {
    return ziffern[findeAehnlichstes(bild)];
  }`,
      sucheNachbarn: `  public int[] sucheNachbarn(int[] bild, int k) {
    int[] abstand = new int[bilder.length];
    for (int i = 0; i < bilder.length; i++) {
      abstand[i] = zaehleUnterschiede(bild, bilder[i]);
    }
    boolean[] vergeben = new boolean[bilder.length];
    int[] nachbarn = new int[k];
    for (int n = 0; n < k; n++) {
      int bester = -1;
      for (int i = 0; i < bilder.length; i++) {
        if (!vergeben[i]) {
          if (bester == -1 || abstand[i] < abstand[bester]) {
            bester = i;
          }
        }
      }
      nachbarn[n] = bester;
      vergeben[bester] = true;
    }
    return nachbarn;
  }`,
      stimmeAb: `  public int stimmeAb(int[] nachbarn) {
    int[] stimmen = new int[10];
    for (int i = 0; i < nachbarn.length; i++) {
      int ziffer = ziffern[nachbarn[i]];
      stimmen[ziffer] = stimmen[ziffer] + 1;
    }
    int sieger = 0;
    for (int z = 1; z < 10; z++) {
      if (stimmen[z] > stimmen[sieger]) {
        sieger = z;
      }
    }
    return sieger;
  }`,
      erkenne: `  public int erkenne(int[] bild, int k) {
    return stimmeAb(sucheNachbarn(bild, k));
  }` },
    Auswertung: {
      zaehle: `  public void zaehle(int soll, int ist) {
    matrix[soll][ist] = matrix[soll][ist] + 1;
  }`,
      teste: `  public void teste(Erkenner erkenner, int[][] bilder, int[] soll, int k) {
    for (int i = 0; i < bilder.length; i++) {
      zaehle(soll[i], erkenner.erkenne(bilder[i], k));
    }
  }`,
      gibGenauigkeit: `  public double gibGenauigkeit() {
    int richtig = 0;
    int alle = 0;
    for (int soll = 0; soll < 10; soll++) {
      for (int ist = 0; ist < 10; ist++) {
        alle = alle + matrix[soll][ist];
      }
      richtig = richtig + matrix[soll][soll];
    }
    return 100.0 * richtig / alle;
  }`,
      gibSensitivitaet: `  public double gibSensitivitaet(int ziffer) {
    int alle = 0;
    for (int ist = 0; ist < 10; ist++) {
      alle = alle + matrix[ziffer][ist];
    }
    return 100.0 * matrix[ziffer][ziffer] / alle;
  }`,
      sucheBestesK: `  public int sucheBestesK(Erkenner erkenner, int[][] bilder, int[] soll, int maxK) {
    int bestes = 1;
    double beste = -1.0;
    for (int k = 1; k <= maxK; k = k + 2) {
      leere();
      teste(erkenner, bilder, soll, k);
      if (gibGenauigkeit() > beste) {
        beste = gibGenauigkeit();
        bestes = k;
      }
    }
    return bestes;
  }` } };
  const kopf = {
    Erkenner: '  private int[][] bilder;\n  private int[] ziffern;\n\n  public Erkenner(int[][] bilder, int[] ziffern) {\n    this.bilder = bilder;\n    this.ziffern = ziffern;\n  }\n\n',
    Auswertung: '  private int[][] matrix;\n\n  public Auswertung() {\n    matrix = new int[10][10];\n  }\n\n  public void leere() {\n    matrix = new int[10][10];\n  }\n\n  public int gibAnzahl(int soll, int ist) {\n    return matrix[soll][ist];\n  }\n\n' };

  const aus = s => `System.out.println(${s});`, feld = (n, l) => `int[] ${n} = {${l.join(', ')}};\n`, matrix = (n, l) => `int[][] ${n} = {${l.map(z => `{${z.join(', ')}}`).join(', ')}};\n`, daten = (b, z) => matrix('bilder', b) + feld('ziffern', z) + 'Erkenner e = new Erkenner(bilder, ziffern);\n';
  const B6 = [[1, 1, 1, 1, 1], [0, 0, 1, 0, 0], [0, 1, 1, 0, 0], [1, 1, 0, 1, 1], [1, 1, 1, 1, 0], [0, 0, 1, 1, 0]], Z6 = [8, 1, 1, 0, 8, 7], D6 = daten(B6, Z6), LISTE = (v, ruf) => `int[] ${v} = ${ruf};\nfor (int i = 0; i < ${v}.length; i++) {\n  ${aus(v + '[i]')}\n}`;
  // Datensätze, bei denen genau ein k am besten ist (1, 3 oder 5)
  const K1 = [[[0, 1, 1, 0, 1], [0, 1, 1, 1, 1], [0, 0, 1, 1, 1], [0, 0, 0, 1, 0], [0, 1, 0, 1, 0], [1, 0, 1, 1, 0], [0, 1, 0, 1, 0], [0, 0, 1, 1, 0]], [1, 2, 0, 0, 0, 2, 1, 1], [[1, 1, 0, 1, 1], [1, 0, 0, 1, 1], [0, 0, 0, 0, 0], [0, 1, 0, 1, 1], [1, 1, 0, 0, 1]], [0, 0, 0, 2, 1]];
  const K3 = [[[1, 1, 0, 0, 0], [0, 1, 1, 0, 0], [1, 0, 1, 1, 1], [0, 0, 0, 1, 1], [1, 1, 1, 0, 1], [1, 1, 1, 0, 1], [0, 1, 1, 0, 1], [0, 1, 0, 0, 0]], [2, 0, 0, 2, 2, 1, 1, 1], [[0, 1, 1, 0, 1], [1, 0, 1, 1, 1], [1, 0, 1, 0, 0], [1, 0, 0, 1, 0], [1, 1, 1, 0, 1]], [0, 2, 1, 2, 1]];
  const K5 = [[[0, 0, 1, 0, 0], [0, 0, 1, 0, 0], [1, 0, 1, 0, 1], [1, 0, 1, 1, 0], [1, 0, 1, 0, 1], [0, 0, 1, 0, 0], [1, 1, 1, 0, 1], [0, 1, 1, 1, 1]], [1, 0, 1, 2, 1, 1, 2, 1], [[0, 0, 1, 1, 0], [1, 0, 0, 1, 0], [0, 0, 0, 0, 1], [0, 0, 0, 0, 0], [0, 1, 1, 1, 0]], [1, 1, 2, 1, 0]];
  const KG = [[[0, 1, 0, 1, 0], [1, 0, 0, 1, 1], [1, 1, 0, 1, 0], [0, 1, 1, 1, 0], [1, 1, 1, 0, 1], [0, 0, 0, 1, 1], [1, 1, 1, 0, 1], [0, 1, 0, 1, 0]], [2, 0, 2, 2, 0, 2, 0, 0], [[1, 1, 1, 1, 1], [0, 1, 1, 0, 0], [0, 0, 0, 1, 0], [0, 1, 1, 0, 1], [1, 1, 0, 1, 0]], [0, 1, 2, 2, 2]];
  // Hier wäre k = 2 noch besser als jedes ungerade k
  const KU = [[[0, 0, 1, 0, 1], [0, 1, 0, 1, 0], [1, 0, 0, 0, 1], [0, 0, 0, 1, 0], [1, 0, 1, 1, 1], [0, 0, 0, 1, 1], [0, 1, 1, 1, 0], [1, 0, 0, 1, 0]], [1, 2, 0, 1, 2, 2, 2, 0], [[1, 1, 1, 0, 0], [1, 0, 0, 0, 1], [1, 1, 1, 0, 1], [0, 0, 1, 0, 0], [1, 1, 0, 0, 1]], [1, 0, 0, 0, 1]];
  const SATZ = ([b, z, t, s]) => daten(b, z) + matrix('test', t) + feld('soll', s) + 'Auswertung a = new Auswertung();\n', Z10 = l => 'Auswertung a = new Auswertung();\n' + l.map(([s, i]) => `a.zaehle(${s}, ${i});`).join('\n') + '\n', NEUN = Z10([[3, 3], [3, 3], [3, 3], [3, 8], [8, 8], [8, 3], [8, 3], [1, 7], [7, 7], [0, 0]]);

  const E = [
    { titel: 'Bilder vergleichen', datei: 'Erkenner', braucht: [], methoden: ['zaehleUnterschiede'], lernt: 'messen, wie ähnlich sich zwei Bilder sind',
      text: '<p>Ein Bild ist hier eine lange Reihe aus Nullen und Einsen: 1 bedeutet ausgemalt, 0 leer. Zeile für Zeile stehen alle Kästchen hintereinander.</p>@BILDER@<p>Zwei Bilder sind sich ähnlich, wenn sie sich an wenigen Stellen unterscheiden. Diese Anzahl heißt Abstand.</p><ul><li><code>zaehleUnterschiede(int[] a, int[] b)</code> gibt zurück, an wie vielen Stellen sich die beiden Bilder unterscheiden. Beide sind gleich lang.</li></ul>',
      punkte: [{ t: 'Gleiche Bilder haben den Abstand 0', code: D6 + feld('x', [1, 0, 1, 1]) + feld('y', [1, 0, 1, 1]) + aus('e.zaehleUnterschiede(x, y)'), soll: '0' }, { t: 'Beide Arten von Unterschieden zählen', code: D6 + feld('x', [1, 0, 1, 1, 0]) + feld('y', [0, 1, 1, 1, 0]) + aus('e.zaehleUnterschiede(x, y)'), soll: '2' }, { t: 'Auch die erste und die letzte Stelle zählen', code: D6 + feld('x', [1, 0, 0]) + feld('y', [0, 0, 1]) + aus('e.zaehleUnterschiede(x, y)'), soll: '2' }, { t: 'Völlig verschiedene Bilder haben den größten Abstand', code: D6 + feld('x', [1, 0, 1, 0, 1, 0]) + feld('y', [0, 1, 0, 1, 0, 1]) + aus('e.zaehleUnterschiede(x, y)'), soll: '6' }],
      tipps: ['Gehe mit einer Wiederholung alle Stellen durch und vergleiche <code>a[i]</code> mit <code>b[i]</code>.', 'Du brauchst einen Zähler, der bei 0 beginnt. Zurückgegeben wird er erst nach der Wiederholung.'],
      falsch: [['zaehleUnterschiede', '!=', '=='], ['zaehleUnterschiede', 'a[i] != b[i]', 'a[i] > b[i]'], ['zaehleUnterschiede', 'int i = 0', 'int i = 1'], ['zaehleUnterschiede', 'i < a.length', 'i < a.length - 1']] },
    { titel: 'Das ähnlichste Bild', datei: 'Erkenner', braucht: [0], methoden: ['findeAehnlichstes', 'erkenneEinfach'], lernt: 'mit gespeicherten Beispielen etwas Neues erkennen',
      text: '<p>Im Attribut <code>bilder</code> stehen die Trainingsdaten: In <code>bilder[i]</code> steht ein ganzes Bild, in <code>ziffern[i]</code> die Ziffer, die es zeigt.</p><ul><li><code>findeAehnlichstes(int[] bild)</code> sucht das Trainingsbild mit dem kleinsten Abstand und gibt seine Nummer zurück. Bei gleichem Abstand gilt das mit der kleineren Nummer.</li><li><code>erkenneEinfach(int[] bild)</code> gibt die Ziffer zurück, die dieses Trainingsbild zeigt.</li></ul><p>Damit kann dein Programm schon Ziffern erkennen. Im Bereich „Malen“ probierst du es aus.</p>',
      punkte: [{ t: 'Ein bekanntes Bild wird gefunden', code: D6 + feld('x', B6[3]) + aus('e.findeAehnlichstes(x)'), soll: '3' }, { t: 'Das erste Bild kann das ähnlichste sein', code: D6 + feld('x', [1, 0, 1, 1, 1]) + aus('e.findeAehnlichstes(x)'), soll: '0' }, { t: 'Das letzte Bild kann das ähnlichste sein', code: D6 + feld('x', [0, 0, 0, 1, 0]) + aus('e.findeAehnlichstes(x)'), soll: '5' }, { t: 'Ein leeres Bild ist der 1 am ähnlichsten', code: D6 + feld('x', [0, 0, 0, 0, 0]) + aus('e.findeAehnlichstes(x)'), soll: '1' }, { t: 'Sind mehrere Bilder gleich ähnlich, gilt die kleinere Nummer', code: D6 + feld('x', [0, 1, 1, 1, 0]) + aus('e.findeAehnlichstes(x)'), soll: '2' }, { t: 'erkenneEinfach gibt die Ziffer zurück', code: D6 + feld('x', [0, 0, 0, 1, 0]) + feld('y', [1, 1, 0, 1, 1]) + aus('e.erkenneEinfach(x)') + '\n' + aus('e.erkenneEinfach(y)'), soll: '7\n0' }],
      tipps: ['Du suchst ein Minimum. Merke dir zwei Dinge: den kleinsten Abstand bisher und die Nummer des Bildes, zu dem er gehört.', 'Nimm zuerst an, dass das Bild 0 das ähnlichste ist. Die Wiederholung beginnt dann bei 1.', '<code>erkenneEinfach</code> besteht nur aus einer Zeile: Die Nummer aus <code>findeAehnlichstes</code> ist der Index in <code>ziffern</code>.'],
      falsch: [['findeAehnlichstes', 'abstand < kleinster', 'abstand > kleinster'], ['findeAehnlichstes', 'abstand < kleinster', 'abstand <= kleinster'], ['findeAehnlichstes', '        kleinster = abstand;\n', ''], ['findeAehnlichstes', 'return bestes;', 'return kleinster;'], ['erkenneEinfach', 'ziffern[findeAehnlichstes(bild)]', 'findeAehnlichstes(bild)']] },
    { titel: 'Nachbarn abstimmen lassen', datei: 'Erkenner', braucht: [0], methoden: ['sucheNachbarn', 'stimmeAb', 'erkenne'], lernt: 'den k-nächste-Nachbarn-Algorithmus programmieren',
      text: '<p>Ein einziges Trainingsbild kann täuschen, zum Beispiel wenn es falsch beschriftet ist. Sicherer ist es, mehrere zu fragen. Beim <b>k-nächste-Nachbarn-Algorithmus</b> stimmen die k ähnlichsten Trainingsbilder ab.</p><ul><li><code>sucheNachbarn(int[] bild, int k)</code> gibt die Nummern der k ähnlichsten Trainingsbilder zurück, das ähnlichste zuerst. Bei gleichem Abstand kommt die kleinere Nummer zuerst.</li><li><code>stimmeAb(int[] nachbarn)</code> zählt, welche Ziffer diese Trainingsbilder am häufigsten zeigen. Bei Gleichstand gewinnt die kleinere Ziffer.</li><li><code>erkenne(int[] bild, int k)</code> verbindet beides und gibt die Ziffer zurück.</li></ul><p>Berechne in <code>sucheNachbarn</code> jeden Abstand nur einmal und merke ihn dir. Sonst dauert das Testen später sehr lange.</p>',
      punkte: [{ t: 'sucheNachbarn findet die drei ähnlichsten in der richtigen Reihenfolge', code: D6 + feld('x', [0, 0, 1, 1, 0]) + LISTE('n', 'e.sucheNachbarn(x, 3)'), soll: '5\n1\n2' }, { t: 'sucheNachbarn beachtet k', code: D6 + feld('x', [1, 1, 1, 1, 1]) + LISTE('n', 'e.sucheNachbarn(x, 5)'), soll: '0\n3\n4\n2\n5' }, { t: 'stimmeAb findet die häufigste Ziffer', code: D6 + feld('n', [5, 1, 2]) + aus('e.stimmeAb(n)'), soll: '1' }, { t: 'stimmeAb erkennt auch die 8', code: D6 + feld('n', [3, 0, 4]) + aus('e.stimmeAb(n)'), soll: '8' }, { t: 'Bei Gleichstand gewinnt die kleinere Ziffer', code: D6 + feld('n', [5, 3]) + aus('e.stimmeAb(n)'), soll: '0' }, { t: 'erkenne hängt von k ab', code: D6 + feld('x', [0, 0, 1, 1, 0]) + aus('e.erkenne(x, 1)') + '\n' + aus('e.erkenne(x, 3)'), soll: '7\n1' }],
      tipps: ['Berechne in <code>sucheNachbarn</code> zuerst alle Abstände und speichere sie in einem Feld.', 'Suche dann k-mal hintereinander das Minimum. In einem zweiten Feld mit Wahrheitswerten merkst du dir, welche Bilder schon vergeben sind.', 'In <code>stimmeAb</code> hilft ein Feld mit 10 Zählern, einer für jede Ziffer. Danach suchst du die Ziffer mit den meisten Stimmen.', '<code>erkenne</code> besteht nur aus einer Zeile: Das Ergebnis von <code>sucheNachbarn</code> kommt in <code>stimmeAb</code>.'],
      py: { tipps: ['Berechne in <code>sucheNachbarn</code> zuerst alle Abstände und speichere sie in einer Liste.', 'Suche dann k-mal hintereinander das Minimum. In einer zweiten Liste mit Wahrheitswerten merkst du dir, welche Bilder schon vergeben sind.', 'In <code>stimmeAb</code> hilft eine Liste mit 10 Zählern, einer für jede Ziffer. Danach suchst du die Ziffer mit den meisten Stimmen.'] },
      falsch: [['sucheNachbarn', '      vergeben[bester] = true;\n', ''], ['sucheNachbarn', 'abstand[i] < abstand[bester]', 'abstand[i] > abstand[bester]'], ['sucheNachbarn', 'abstand[i] < abstand[bester]', 'abstand[i] <= abstand[bester]'], ['stimmeAb', 'ziffern[nachbarn[i]]', 'ziffern[i]'], ['stimmeAb', 'stimmen[z] > stimmen[sieger]', 'stimmen[z] >= stimmen[sieger]'], ['stimmeAb', 'z < 10', 'z < 8'], ['erkenne', 'sucheNachbarn(bild, k)', 'sucheNachbarn(bild, 1)']] },
    { titel: 'Mit Testdaten prüfen', datei: 'Auswertung', braucht: [0, 2], methoden: ['zaehle', 'teste', 'gibGenauigkeit', 'gibSensitivitaet'], lernt: 'eine Konfusionsmatrix mit zehn Klassen auswerten',
      text: '<p>Bei zehn Ziffern hat die Konfusionsmatrix zehn Zeilen und zehn Spalten. In <code>matrix[3][8]</code> steht, wie oft eine 3 für eine 8 gehalten wurde. Die Zeile ist die richtige Ziffer, die Spalte die erkannte. Auf der Diagonalen stehen die richtigen Antworten.</p><ul><li><code>zaehle(int soll, int ist)</code> erhöht den passenden Eintrag um 1.</li><li><code>teste(Erkenner erkenner, int[][] bilder, int[] soll, int k)</code> lässt jedes Testbild erkennen und zählt das Ergebnis.</li><li><code>gibGenauigkeit()</code> gibt zurück, wie viel Prozent aller Testbilder richtig erkannt wurden.</li><li><code>gibSensitivitaet(int ziffer)</code> gibt zurück, wie viel Prozent der Testbilder mit dieser Ziffer richtig erkannt wurden.</li></ul><p>Du darfst davon ausgehen, dass es Testbilder gibt und dass die gefragte Ziffer vorkommt.</p>',
      punkte: [{ t: 'zaehle trifft den richtigen Eintrag', code: Z10([[3, 8], [3, 8], [8, 3]]) + aus('a.gibAnzahl(3, 8)') + '\n' + aus('a.gibAnzahl(8, 3)') + '\n' + aus('a.gibAnzahl(3, 3)'), soll: '2\n1\n0' }, { t: 'teste beurteilt alle Testbilder mit dem richtigen k', code: SATZ(K3) + 'a.teste(e, test, soll, 3);\n' + [[0, 0], [1, 1], [1, 0], [2, 2], [2, 1]].map(([s, i]) => aus(`a.gibAnzahl(${s}, ${i})`)).join('\n'), soll: '@K3@' }, { t: 'Die Genauigkeit stimmt', code: NEUN + aus('a.gibGenauigkeit()'), soll: '60.0', nah: true }, { t: 'Die Genauigkeit beachtet auch die Ziffern 0 und 9', code: Z10([[0, 0], [9, 9], [9, 0], [0, 9]]) + aus('a.gibGenauigkeit()'), soll: '50.0', nah: true }, { t: 'Die Sensitivität stimmt für die 3', code: NEUN + aus('a.gibSensitivitaet(3)'), soll: '75.0', nah: true }, { t: 'Die Sensitivität stimmt für die 7', code: NEUN + aus('a.gibSensitivitaet(7)'), soll: '100.0', nah: true }],
      tipps: ['<code>zaehle</code> braucht nur eine Zeile. Zuerst kommt der Index der Zeile, dann der Index der Spalte.', 'In <code>teste</code> genügt für jedes Testbild ein Aufruf von <code>zaehle</code>. Die erkannte Ziffer liefert <code>erkenner.erkenne(bilder[i], k)</code>.', 'Für die Genauigkeit brauchst du die Summe aller 100 Einträge und die Summe der Diagonalen, also aller Einträge <code>matrix[z][z]</code>.', 'Für die Sensitivität genügt eine einzige Zeile der Matrix. Multipliziere zuerst mit <code>100.0</code> und teile danach.'],
      py: { tipps: [null, null, null, 'Für die Sensitivität genügt eine einzige Zeile der Matrix. Das Ergebnis ist ein Anteil in Prozent.'] },
      falsch: [['zaehle', 'matrix[soll][ist] = matrix[soll][ist] + 1;', 'matrix[ist][soll] = matrix[ist][soll] + 1;'], ['teste', 'erkenner.erkenne(bilder[i], k)', 'erkenner.erkenne(bilder[i], 1)'], ['gibGenauigkeit', 'ist < 10', 'ist < 9'], ['gibGenauigkeit', '100.0 * richtig / alle', '100 * (richtig / alle)', true], ['gibSensitivitaet', 'alle + matrix[ziffer][ist]', 'alle + matrix[ist][ziffer]']] },
    { titel: 'Das beste k finden', datei: 'Auswertung', braucht: [0, 2, 3], methoden: ['sucheBestesK'], lernt: 'einen Parameter systematisch auswählen',
      text: '<p>Wie viele Nachbarn sollen abstimmen? Das muss man ausprobieren. Üblich sind ungerade Zahlen, dann gibt es seltener Gleichstand.</p><ul><li><code>sucheBestesK(Erkenner erkenner, int[][] bilder, int[] soll, int maxK)</code> testet den Erkenner mit k = 1, 3, 5 und so weiter bis höchstens <code>maxK</code>. Zurückgegeben wird das k mit der höchsten Genauigkeit. Erreichen mehrere dieselbe Genauigkeit, gilt das kleinste.</li></ul><p>Vor jedem Durchgang muss die Matrix leer sein. Dafür gibt es schon die Methode <code>leere()</code>.</p>',
      punkte: [{ t: 'k = 1 wird gefunden', code: SATZ(K1) + aus('a.sucheBestesK(e, test, soll, 5)'), soll: '1' }, { t: 'k = 3 wird gefunden', code: SATZ(K3) + aus('a.sucheBestesK(e, test, soll, 5)'), soll: '3' }, { t: 'k = 5 wird gefunden', code: SATZ(K5) + aus('a.sucheBestesK(e, test, soll, 5)'), soll: '5' }, { t: 'Bei gleicher Genauigkeit gilt das kleinere k', code: SATZ(KG) + aus('a.sucheBestesK(e, test, soll, 3)'), soll: '1' }, { t: 'Nur ungerade k werden geprüft', code: SATZ(KU) + aus('a.sucheBestesK(e, test, soll, 5)'), soll: '3' }, { t: 'maxK wird eingehalten', code: SATZ(K5) + aus('a.sucheBestesK(e, test, soll, 4)'), soll: '1' }],
      tipps: ['Die Wiederholung beginnt bei <code>k = 1</code> und erhöht <code>k</code> jedes Mal um 2.', 'In jedem Durchgang: leeren, testen, Genauigkeit mit der bisher besten vergleichen.', 'Beginne mit einer besten Genauigkeit, die jeder Durchgang übertrifft, zum Beispiel <code>-1.0</code>.'],
      falsch: [['sucheBestesK', '      leere();\n', ''], ['sucheBestesK', 'k <= maxK', 'k < maxK'], ['sucheBestesK', 'gibGenauigkeit() > beste', 'gibGenauigkeit() >= beste'], ['sucheBestesK', 'k = k + 2', 'k = k + 1'], ['sucheBestesK', '        beste = gibGenauigkeit();\n', '']] }];
  // Erwartung für „teste“ aus den Daten berechnen, nicht von Hand
  { const [b, z, t, s] = K3, d = (x, y) => x.reduce((n, v, i) => n + (v !== y[i]), 0), rat = x => { const o = b.map((y, i) => [d(x, y), i]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).slice(0, 3).map(p => z[p[1]]), n = Array(10).fill(0); o.forEach(v => n[v]++); return n.indexOf(Math.max(...n)); }; const p = E[3].punkte[1]; p.soll = [[0, 0], [1, 1], [1, 0], [2, 2], [2, 1]].map(([so, is]) => t.filter((x, i) => s[i] === so && rat(x) === is).length).join('\n'); }

  const R = etappen({ dateien: ['Erkenner', 'Auswertung'], braucht: { Erkenner: ['Erkenner'], Auswertung: ['Erkenner', 'Auswertung'] }, kopf, methoden, leer: { sucheNachbarn: 'new int[k]' }, etappen: E });
  (G.LernLab = G.LernLab || {}).ziffernerkenner = R; if (typeof module !== 'undefined') module.exports = R;
})();
