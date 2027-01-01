// Projekt Suchmaschine (Informatik 11, Vertiefung): Seiten sammeln, durchsuchen und nach Links ordnen. Aufbau der Angaben: siehe js/etappen.js
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, etappen = (G.LernLab && G.LernLab.etappen) || require('../../../js/etappen.js');
  const methoden = {
    Netz: {
      verlinke: `  public void verlinke(int von, int nach) {
    if (von != nach) {
      links[von][nach] = true;
    }
  }`,
      zaehleAusgehende: `  public int zaehleAusgehende(int seite) {
    int zahl = 0;
    for (int i = 0; i < anzahl; i++) {
      if (links[seite][i]) {
        zahl = zahl + 1;
      }
    }
    return zahl;
  }`,
      zaehleEingehende: `  public int zaehleEingehende(int seite) {
    int zahl = 0;
    for (int i = 0; i < anzahl; i++) {
      if (links[i][seite]) {
        zahl = zahl + 1;
      }
    }
    return zahl;
  }`,
      sammle: `  public boolean[] sammle(int start) {
    boolean[] gefunden = new boolean[anzahl];
    int[] schlange = new int[anzahl];
    int vorne = 0;
    int hinten = 1;
    schlange[0] = start;
    gefunden[start] = true;
    while (vorne < hinten) {
      int seite = schlange[vorne];
      vorne = vorne + 1;
      for (int i = 0; i < anzahl; i++) {
        if (links[seite][i] && !gefunden[i]) {
          gefunden[i] = true;
          schlange[hinten] = i;
          hinten = hinten + 1;
        }
      }
    }
    return gefunden;
  }`,
      verteile: `  public double[] verteile(double[] punkte) {
    double[] neu = new double[anzahl];
    for (int nach = 0; nach < anzahl; nach++) {
      double summe = 0.0;
      for (int von = 0; von < anzahl; von++) {
        if (links[von][nach]) {
          summe = summe + punkte[von] / zaehleAusgehende(von);
        }
      }
      neu[nach] = 0.15 + 0.85 * summe;
    }
    return neu;
  }`,
      berechnePunkte: `  public double[] berechnePunkte(int runden) {
    double[] punkte = new double[anzahl];
    for (int i = 0; i < anzahl; i++) {
      punkte[i] = 1.0;
    }
    for (int r = 0; r < runden; r++) {
      punkte = verteile(punkte);
    }
    return punkte;
  }` },
    Suchmaschine: {
      enthaelt: `  public boolean enthaelt(int seite, String wort) {
    for (int i = 0; i < woerter[seite].length; i++) {
      if (woerter[seite][i].equals(wort)) {
        return true;
      }
    }
    return false;
  }`,
      zaehleTreffer: `  public int zaehleTreffer(String wort) {
    int zahl = 0;
    for (int s = 0; s < adressen.length; s++) {
      if (gefunden[s] && enthaelt(s, wort)) {
        zahl = zahl + 1;
      }
    }
    return zahl;
  }`,
      gibBeste: `  public int gibBeste(String wort, double[] punkte, boolean[] gezeigt) {
    int beste = -1;
    for (int s = 0; s < adressen.length; s++) {
      if (gefunden[s] && !gezeigt[s] && enthaelt(s, wort)) {
        if (beste == -1 || punkte[s] > punkte[beste]) {
          beste = s;
        }
      }
    }
    return beste;
  }`,
      zeigeTreffer: `  public void zeigeTreffer(String wort, double[] punkte) {
    boolean[] gezeigt = new boolean[adressen.length];
    int seite = gibBeste(wort, punkte, gezeigt);
    if (seite == -1) {
      System.out.println("Keine Treffer");
    }
    while (seite != -1) {
      System.out.println(adressen[seite]);
      gezeigt[seite] = true;
      seite = gibBeste(wort, punkte, gezeigt);
    }
  }` } };
  const kopf = {
    Netz: '  private int anzahl;\n  private boolean[][] links;\n\n  public Netz(int anzahl) {\n    this.anzahl = anzahl;\n    links = new boolean[anzahl][anzahl];\n  }\n\n  public boolean hatLink(int von, int nach) {\n    return links[von][nach];\n  }\n\n',
    Suchmaschine: '  private String[] adressen;\n  private String[][] woerter;\n  private boolean[] gefunden;\n\n  public Suchmaschine(String[] adressen, String[][] woerter, boolean[] gefunden) {\n    this.adressen = adressen;\n    this.woerter = woerter;\n    this.gefunden = gefunden;\n  }\n\n' };

  const aus = s => `System.out.println(${s});`, L = [[0, 1], [0, 2], [1, 2], [2, 0], [3, 2], [2, 4], [4, 5]], N = 7, netz = (l, n = N) => `Netz n = new Netz(${n});\n${l.map(([a, b]) => `n.verlinke(${a}, ${b});`).join('\n')}\n`, D = netz(L), LISTE = (typ, v, ruf) => `${typ}[] ${v} = ${ruf};\nfor (int i = 0; i < ${v}.length; i++) {\n  ${aus(v + '[i]')}\n}`;
  const bfs = (l, n, s) => { const g = Array(n).fill(false), q = [s]; g[s] = true; while (q.length) { const k = q.shift(); for (const [a, b] of l) if (a === k && !g[b]) { g[b] = true; q.push(b); } } return g; }, zeilen = x => x.join('\n');
  const punkteNach = (l, n, r, p = Array(n).fill(1)) => { for (let i = 0; i < r; i++) p = p.map((_, k) => .15 + .85 * l.filter(x => x[1] === k).reduce((s, [a]) => s + p[a] / l.filter(x => x[0] === a).length, 0)); return p; };
  const S = `String[] adressen = {"luna.example", "rezepte.example", "zoo.example", "billig.example", "insel.example", "kuchen.example"};\nString[][] woerter = {{"eis", "vanille"}, {"kuchen", "sahne", "eis"}, {"eisbär", "zoo"}, {"eis", "billig"}, {"strand", "eis"}, {"kuchen"}};\nboolean[] gefunden = {true, true, true, true, false, true};\nSuchmaschine s = new Suchmaschine(adressen, woerter, gefunden);\n`, PKT = 'double[] punkte = {0.9, 1.7, 2.0, 0.4, 3.0, 1.7};\n', KEINE = 'boolean[] gezeigt = new boolean[6];\n';

  const E = [
    { titel: 'Links eintragen', datei: 'Netz', braucht: [], methoden: ['verlinke', 'zaehleAusgehende', 'zaehleEingehende'], lernt: 'Webseiten und Links als gerichteten Graphen speichern',
      text: '<p>Für eine Suchmaschine ist das Web ein Graph: Jede Seite ist ein Knoten, jeder Link eine gerichtete Kante. Die Links stehen in der Adjazenzmatrix. <code>links[2][0]</code> ist wahr, wenn die Seite 2 einen Link auf die Seite 0 enthält.</p><ul><li><code>verlinke(int von, int nach)</code> trägt einen Link ein. Ein Link einer Seite auf sich selbst wird nicht eingetragen.</li><li><code>zaehleAusgehende(int seite)</code> gibt zurück, wie viele Links auf dieser Seite stehen.</li><li><code>zaehleEingehende(int seite)</code> gibt zurück, wie viele Seiten auf diese Seite verlinken.</li></ul>',
      punkte: [{ t: 'verlinke trägt den Link in der richtigen Richtung ein', code: netz([[2, 0]]) + aus('n.hatLink(2, 0)') + '\n' + aus('n.hatLink(0, 2)'), soll: 'true\nfalse' }, { t: 'Eine Seite verlinkt nicht auf sich selbst', code: netz([[3, 3], [3, 1]]) + aus('n.hatLink(3, 3)') + '\n' + aus('n.hatLink(3, 1)'), soll: 'false\ntrue' }, { t: 'zaehleAusgehende stimmt', code: D + aus('n.zaehleAusgehende(0)') + '\n' + aus('n.zaehleAusgehende(6)'), soll: '2\n0' }, { t: 'zaehleEingehende stimmt', code: D + aus('n.zaehleEingehende(2)') + '\n' + aus('n.zaehleEingehende(3)'), soll: '3\n0' }, { t: 'Derselbe Link zählt nur einmal', code: netz([[0, 1], [0, 1]]) + aus('n.zaehleAusgehende(0)'), soll: '1' }],
      tipps: ['Die Zeile der Matrix gehört zur Seite, auf der der Link steht. Die Spalte gehört zum Ziel.', 'Für die ausgehenden Links gehst du eine Zeile durch, für die eingehenden eine Spalte.'],
      falsch: [['verlinke', 'links[von][nach] = true;', 'links[nach][von] = true;'], ['verlinke', 'von != nach', 'von >= 0'], ['zaehleAusgehende', 'links[seite][i]', 'links[i][seite]'], ['zaehleEingehende', 'links[i][seite]', 'links[seite][i]'], ['zaehleAusgehende', 'int i = 0', 'int i = 2']] },
    { titel: 'Seiten sammeln', datei: 'Netz', braucht: [0], methoden: ['sammle'], lernt: 'die Breitensuche für eine neue Aufgabe einsetzen',
      text: '<p>Eine Suchmaschine kennt am Anfang nur eine Startseite. Dort folgt sie allen Links, auf den neuen Seiten wieder und so weiter. Ein Programm, das so Seiten sammelt, heißt <b>Crawler</b>. Dahinter steckt die Breitensuche.</p><ul><li><code>sammle(int start)</code> gibt für jede Seite zurück, ob sie von der Startseite aus über Links zu erreichen ist. Die Startseite selbst gehört dazu.</li></ul><p>Die Warteschlange heißt <code>schlange</code> und hat so viele Plätze, wie es Seiten gibt. <code>vorne</code> ist die Stelle, an der entnommen wird, <code>hinten</code> die nächste freie Stelle.</p>',
      punkte: [{ t: 'Die Startseite wird gefunden', code: netz([], 3) + LISTE('boolean', 'g', 'n.sammle(1)'), soll: 'false\ntrue\nfalse' }, { t: 'Auch Seiten über mehrere Links werden gefunden', code: D + LISTE('boolean', 'g', 'n.sammle(0)'), soll: zeilen(bfs(L, N, 0)) }, { t: 'Links gelten nur in einer Richtung', code: D + LISTE('boolean', 'g', 'n.sammle(4)'), soll: zeilen(bfs(L, N, 4)) }, { t: 'Seiten, auf die niemand verlinkt, bleiben unentdeckt', code: D + 'boolean[] g = n.sammle(0);\n' + aus('g[3]') + '\n' + aus('g[6]'), soll: 'false\nfalse' }, { t: 'Alle Seiten können erreichbar sein', code: netz([[0, 3], [3, 1], [1, 2], [2, 0]], 4) + LISTE('boolean', 'g', 'n.sammle(0)'), soll: 'true\ntrue\ntrue\ntrue' }],
      tipps: ['Du brauchst zwei Felder: <code>gefunden</code> mit Wahrheitswerten und <code>schlange</code> mit Seitennummern. Beide haben <code>anzahl</code> Plätze.', 'Zu Beginn steht nur die Startseite in der Schlange und ist als gefunden markiert.', 'Solange <code>vorne</code> kleiner als <code>hinten</code> ist: Entnimm eine Seite. Reihe alle Seiten ein, auf die sie verlinkt und die noch nicht gefunden sind.', 'Markiere eine Seite schon beim Einreihen als gefunden. Sonst steht sie mehrmals in der Schlange.'],
      py: { tipps: ['Du brauchst zwei Listen: <code>gefunden</code> mit Wahrheitswerten und <code>schlange</code> mit Seitennummern. Beide haben so viele Plätze, wie es Seiten gibt.'] },
      falsch: [['sammle', '    gefunden[start] = true;\n', ''], ['sammle', 'links[seite][i] && ', ''], ['sammle', 'links[seite][i]', 'links[i][seite]'], ['sammle', 'links[seite][i]', 'links[start][i]'], ['sammle', '          gefunden[i] = true;\n', '']] },
    { titel: 'Seiten durchsuchen', datei: 'Suchmaschine', braucht: [], methoden: ['enthaelt', 'zaehleTreffer'], lernt: 'ein Wort in vielen Texten finden',
      text: '<p>Die Suchmaschine kennt zu jeder Seite die Adresse und die Wörter, die darauf stehen. Alle Wörter sind kleingeschrieben. In <code>woerter[s]</code> stehen alle Wörter der Seite s. Das Attribut <code>gefunden</code> enthält das Ergebnis des Crawlers.</p><ul><li><code>enthaelt(int seite, String wort)</code> gibt zurück, ob das Wort auf der Seite steht. Es zählen nur ganze Wörter: Bei der Suche nach „eis“ passt „eisbär“ nicht.</li><li><code>zaehleTreffer(String wort)</code> gibt zurück, wie viele Seiten das Wort enthalten. Seiten, die der Crawler nicht gefunden hat, zählen nicht.</li></ul><p>Nicht jede Seite hat gleich viele Wörter.</p>',
      punkte: [{ t: 'enthaelt findet das erste und das letzte Wort', code: S + aus('s.enthaelt(1, "kuchen")') + '\n' + aus('s.enthaelt(1, "eis")'), soll: 'true\ntrue' }, { t: 'Nur ganze Wörter zählen', code: S + aus('s.enthaelt(2, "eis")') + '\n' + aus('s.enthaelt(2, "zoo")'), soll: 'false\ntrue' }, { t: 'Nach dem ersten Wort ist noch nicht Schluss', code: S + aus('s.enthaelt(0, "vanille")') + '\n' + aus('s.enthaelt(0, "strand")'), soll: 'true\nfalse' }, { t: 'zaehleTreffer lässt unentdeckte Seiten weg', code: S + aus('s.zaehleTreffer("eis")') + '\n' + aus('s.zaehleTreffer("strand")'), soll: '3\n0' }, { t: 'zaehleTreffer stimmt auch für andere Wörter', code: S + aus('s.zaehleTreffer("kuchen")') + '\n' + aus('s.zaehleTreffer("zug")'), soll: '2\n0' }],
      tipps: ['Gehe die Wörter der Seite durch. Sobald eines passt, kannst du <code>true</code> zurückgeben.', 'Erst nach der Wiederholung steht fest, dass das Wort fehlt. <code>return false;</code> gehört deshalb hinter die Wiederholung.', 'Texte vergleichst du mit <code>equals</code>: <code>woerter[seite][i].equals(wort)</code>', 'In <code>zaehleTreffer</code> müssen zwei Bedingungen gelten: gefunden und enthalten. Nutze dafür deine erste Methode.'],
      py: { tipps: ['Gehe die Wörter der Seite durch. Sobald eines passt, kannst du <code>True</code> zurückgeben.', 'Erst nach der Wiederholung steht fest, dass das Wort fehlt. <code>return False</code> gehört deshalb hinter die Wiederholung.', 'Texte vergleichst du mit zwei Gleichheitszeichen: <code>self.__woerter[seite][i] == wort</code>'] },
      falsch: [['enthaelt', 'int i = 0', 'int i = 1'], ['enthaelt', '        return true;\n      }\n', '        return true;\n      } else {\n        return false;\n      }\n'], ['enthaelt', 'i < woerter[seite].length', 'i < woerter[seite].length - 1'], ['zaehleTreffer', 'gefunden[s] && ', '']] },
    { titel: 'Wichtigkeit berechnen', datei: 'Netz', braucht: [0], methoden: ['verteile', 'berechnePunkte'], lernt: 'aus der Verlinkung eine Reihenfolge ableiten',
      text: '<p>Viele Seiten enthalten das gesuchte Wort. Welche soll oben stehen? Die Idee von Google aus dem Jahr 1998: Ein Link ist eine Empfehlung, und die Empfehlung einer wichtigen Seite zählt mehr.</p><p>Jede Seite hat Punkte. In jeder Runde gibt sie ihre Punkte zu gleichen Teilen an die Seiten weiter, auf die sie verlinkt. Die neue Punktzahl einer Seite ist</p><p class="su-formel"><b>0,15 + 0,85 · Summe aller erhaltenen Anteile</b></p><p>Hat eine Seite 1,2 Punkte und drei Links, bekommt jedes Ziel von ihr einen Anteil von 0,4.</p><ul><li><code>verteile(double[] punkte)</code> rechnet eine Runde und gibt die neuen Punkte aller Seiten zurück. Die alten Punkte bleiben unverändert.</li><li><code>berechnePunkte(int runden)</code> beginnt bei jeder Seite mit 1 Punkt, rechnet so viele Runden wie angegeben und gibt die Punkte zurück.</li></ul>',
      punkte: [{ t: 'Ein Link gibt alle Punkte weiter', code: netz([[0, 1]], 3) + 'double[] alt = {2.0, 1.0, 1.0};\n' + LISTE('double', 'p', 'n.verteile(alt)'), soll: zeilen(punkteNach([[0, 1]], 3, 1, [2, 1, 1])), nah: true }, { t: 'Mehrere Links teilen sich die Punkte', code: netz([[0, 1], [0, 2], [1, 2]], 3) + 'double[] alt = {1.0, 3.0, 1.0};\n' + LISTE('double', 'p', 'n.verteile(alt)'), soll: zeilen(punkteNach([[0, 1], [0, 2], [1, 2]], 3, 1, [1, 3, 1])), nah: true }, { t: 'Die alten Punkte bleiben unverändert', code: netz([[0, 1], [1, 0]], 2) + 'double[] alt = {1.0, 3.0};\ndouble[] neu = n.verteile(alt);\n' + aus('alt[0]') + '\n' + aus('alt[1]') + '\n' + aus('neu[1]'), soll: '1\n3\n1', nah: true }, { t: 'Nach null Runden hat jede Seite 1 Punkt', code: D + LISTE('double', 'p', 'n.berechnePunkte(0)'), soll: zeilen(Array(N).fill(1)), nah: true }, { t: 'Nach zehn Runden stimmen alle Punkte', code: D + LISTE('double', 'p', 'n.berechnePunkte(10)'), soll: zeilen(punkteNach(L, N, 10)), nah: true }],
      tipps: ['Lege in <code>verteile</code> ein neues Feld für die neuen Punkte an. Betrachte dann jede Seite einzeln als Ziel.', 'Für ein Ziel gehst du alle Seiten durch. Verlinkt die Seite <code>von</code> auf das Ziel, kommt <code>punkte[von] / zaehleAusgehende(von)</code> zur Summe dazu.', 'Die Summe muss für jedes Ziel wieder bei 0 beginnen.', 'In <code>berechnePunkte</code> ersetzt du in jeder Runde die alten Punkte durch das Ergebnis von <code>verteile</code>.'],
      py: { tipps: ['Lege in <code>verteile</code> eine neue Liste für die neuen Punkte an. Betrachte dann jede Seite einzeln als Ziel.', 'Für ein Ziel gehst du alle Seiten durch. Verlinkt die Seite <code>von</code> auf das Ziel, kommt <code>punkte[von] / self.zaehleAusgehende(von)</code> zur Summe dazu.'] },
      falsch: [['verteile', 'punkte[von] / zaehleAusgehende(von)', 'punkte[von]'], ['verteile', 'punkte[von] / zaehleAusgehende(von)', 'punkte[von] / zaehleEingehende(nach)'], ['verteile', '0.15 + 0.85 * summe', '0.85 * summe'], ['verteile', 'links[von][nach]', 'links[nach][von]'], ['verteile', 'neu[nach] = 0.15', 'punkte[nach] = neu[nach];\n      neu[nach] = 0.15'], ['berechnePunkte', 'punkte[i] = 1.0', 'punkte[i] = 0.0'], ['berechnePunkte', 'punkte = verteile(punkte);', 'verteile(punkte);']] },
    { titel: 'Trefferliste ausgeben', datei: 'Suchmaschine', braucht: [2], methoden: ['gibBeste', 'zeigeTreffer'], lernt: 'Ergebnisse geordnet ausgeben',
      text: '<p>Jetzt kommt alles zusammen: Die wichtigste passende Seite steht oben.</p><ul><li><code>gibBeste(String wort, double[] punkte, boolean[] gezeigt)</code> gibt die Nummer der Seite mit den meisten Punkten zurück. Infrage kommen nur Seiten, die der Crawler gefunden hat, die das Wort enthalten und die noch nicht gezeigt wurden. Bei gleicher Punktzahl gilt die kleinere Nummer. Gibt es keine solche Seite, ist die Rückgabe <code>-1</code>.</li><li><code>zeigeTreffer(String wort, double[] punkte)</code> gibt die Adressen aller Treffer aus, jede in einer eigenen Zeile, die wichtigste zuerst. Ohne Treffer erscheint der Text „Keine Treffer“.</li></ul>',
      punkte: [{ t: 'gibBeste findet die wichtigste passende Seite', code: S + PKT + KEINE + aus('s.gibBeste("eis", punkte, gezeigt)'), soll: '1' }, { t: 'Schon gezeigte Seiten werden übersprungen', code: S + PKT + KEINE + 'gezeigt[1] = true;\n' + aus('s.gibBeste("eis", punkte, gezeigt)'), soll: '0' }, { t: 'Bei gleicher Punktzahl gilt die kleinere Nummer', code: S + PKT + KEINE + aus('s.gibBeste("kuchen", punkte, gezeigt)'), soll: '1' }, { t: 'Ohne passende Seite ist die Rückgabe -1', code: S + PKT + KEINE + aus('s.gibBeste("zug", punkte, gezeigt)'), soll: '-1' }, { t: 'zeigeTreffer gibt alle Treffer in der richtigen Reihenfolge aus', code: S + PKT + 's.zeigeTreffer("eis", punkte);', soll: 'rezepte.example\nluna.example\nbillig.example' }, { t: 'zeigeTreffer meldet, wenn es nichts gibt', code: S + PKT + 's.zeigeTreffer("strand", punkte);', soll: 'Keine Treffer' }],
      tipps: ['<code>gibBeste</code> ist eine Suche nach dem Maximum. Beginne mit <code>beste = -1</code>, denn am Anfang kennst du noch keinen Treffer.', 'Eine Seite wird zur neuen besten, wenn es noch keine gibt oder wenn sie mehr Punkte hat.', 'In <code>zeigeTreffer</code> holst du immer wieder die beste Seite, gibst sie aus und merkst dir in <code>gezeigt</code>, dass sie schon dran war. Bei -1 ist Schluss.'],
      falsch: [['gibBeste', 'punkte[s] > punkte[beste]', 'punkte[s] < punkte[beste]'], ['gibBeste', 'punkte[s] > punkte[beste]', 'punkte[s] >= punkte[beste]'], ['gibBeste', 'gefunden[s] && ', ''], ['gibBeste', '!gezeigt[s] && ', ''], ['gibBeste', ' && enthaelt(s, wort)', ''], ['zeigeTreffer', '      gezeigt[seite] = true;\n', ''], ['zeigeTreffer', 'adressen[seite]', 'seite'], ['zeigeTreffer', '    if (seite == -1) {\n      System.out.println("Keine Treffer");\n    }\n', '']] }];
  const R = etappen({ dateien: ['Netz', 'Suchmaschine'], braucht: { Netz: ['Netz'], Suchmaschine: ['Suchmaschine'] }, kopf, methoden, leer: { sammle: 'new boolean[anzahl]', verteile: 'new double[anzahl]', berechnePunkte: 'new double[anzahl]', gibBeste: '-1' }, etappen: E });
  (G.LernLab = G.LernLab || {}).suchmaschine = R; if (typeof module !== 'undefined') module.exports = R;
})();
