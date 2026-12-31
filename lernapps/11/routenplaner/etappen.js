// Projekt Routenplaner (Informatik 11): Etappen, Vorlagen, Prüfpunkte, Musterlösungen und die Karte. Läuft im Browser und in Node.
// Zwei Umfänge: 'alles' (Klasse Graph und Klasse Suche) und 'suche' (Graph ist fertig vorgegeben und nur über seine Klassenkarte bekannt). Suche benutzt Graph nur über öffentliche Methoden, deshalb gelten für beide Umfänge dieselben Prüfungen.
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, PG = (G.LernLab && G.LernLab.prog) || require('../../../js/prog.js'), X = (G.LernLab && G.LernLab.graph) || require('../../../js/graph.js'), { J, py, w } = PG, DATEIEN = ['Graph', 'Suche'];

  // ---------- Karte: erfundene Orte, z = Pokémon-Center, Gewicht = Fahrzeit in Minuten ----------
  const KARTE = X.aus('Ahornfurt* 200 165, Kieselbach 65 160, Glutstein 390 80, Nebelkoog 395 285, Donnerkuppe 235 50, Sandhafen* 245 290, Moosgrund 80 280, Kaltquell* 75 50, Windau 335 180, Silbertal 150 385, Perleninsel* 285 430, Korallenriff 400 400',
    'Kaltquell-Donnerkuppe 14, Kaltquell-Kieselbach 8, Donnerkuppe-Ahornfurt 12, Donnerkuppe-Glutstein 10, Glutstein-Windau 7, Ahornfurt-Kieselbach 6, Ahornfurt-Windau 15, Kieselbach-Moosgrund 9, Ahornfurt-Sandhafen 30, Windau-Nebelkoog 8, Sandhafen-Nebelkoog 9, Moosgrund-Sandhafen 11, Moosgrund-Silbertal 7, Silbertal-Sandhafen 5, Perleninsel-Korallenriff 6', { gewichtet: true });
  const karteCode = (K, platz = 20) => `Graph karte = new Graph(${platz});\n${K.k.map(k => `karte.neuerKnoten(${JSON.stringify(k.n)}, ${!!k.z});`).join('\n')}\n${X.kanten(K).map(e => `karte.neueKante(${JSON.stringify(K.k[e.a].n)}, ${JSON.stringify(K.k[e.b].n)}, ${e.g});`).join('\n')}`;

  // ---------- Klasse Graph ----------
  const graph = (kon, neu, such, kan, hat, gew, zae) => `public class Graph {
  private String[] namen;
  private boolean[] center;
  private int[][] matrix;
  private int anzahl;

  public Graph(int max) {
${kon}
  }

  public int gibAnzahl() {
    return anzahl;
  }

  public String gibName(int nr) {
    return namen[nr];
  }

  public boolean hatCenter(int nr) {
    return center[nr];
  }

  public void neuerKnoten(String name, boolean mitCenter) {
${neu}
  }

  public int sucheKnoten(String name) {
${such}
  }

  public void neueKante(String a, String b, int gewicht) {
${kan}
  }

  public boolean hatKante(int von, int nach) {
${hat}
  }

  public int gibGewicht(int von, int nach) {
${gew}
  }

  public int zaehleNachbarn(int nr) {
${zae}
  }
}`;
  const L1 = [`    namen = new String[max];
    center = new boolean[max];
    matrix = new int[max][max];
    anzahl = 0;`, `    if (anzahl < namen.length) {
      namen[anzahl] = name;
      center[anzahl] = mitCenter;
      anzahl = anzahl + 1;
    }`, `    for (int i = 0; i < anzahl; i++) {
      if (namen[i].equals(name)) {
        return i;
      }
    }
    return -1;`], V2 = ['    // Suche zuerst die Nummern der beiden Knoten.', '    return false;', '    return 0;', '    return 0;'];
  const L2 = [`    int i = sucheKnoten(a);
    int j = sucheKnoten(b);
    if (i >= 0 && j >= 0) {
      matrix[i][j] = gewicht;
      matrix[j][i] = gewicht;
    }`, '    return matrix[von][nach] > 0;', '    return matrix[von][nach];', `    int summe = 0;
    for (int i = 0; i < anzahl; i++) {
      if (matrix[nr][i] > 0) {
        summe = summe + 1;
      }
    }
    return summe;`];
  const G0 = graph('    // Erzeuge die Felder mit max Plätzen. Die Matrix hat max Zeilen und max Spalten.', '    // Trage den Knoten an der nächsten freien Stelle ein.', '    // Gib die Nummer des Knotens zurück oder -1.\n    return -1;', ...V2), G1 = graph(...L1, ...V2), G2 = graph(...L1, ...L2);

  // ---------- Klasse Suche: Kopf und Methoden je Etappe ----------
  const suche = l => `public class Suche {\n  private Graph graph;\n\n  public Suche(Graph graph) {\n    this.graph = graph;\n  }\n\n${l.join('\n\n')}\n}`;
  // Grundgerüst der Breitensuche. a: zusätzliche Felder, k: nach dem Entnehmen, n: beim Einreihen
  const bfs = ({ a = '', k = '', n = '', vorher = '' }) => `    int n = graph.gibAnzahl();
    boolean[] besucht = new boolean[n];
    int[] schlange = new int[n];
${a}    int vorne = 0;
    int hinten = 1;
    schlange[0] = start;
    besucht[start] = true;
${vorher}    while (vorne < hinten) {
      int k = schlange[vorne];
      vorne = vorne + 1;
${k}      for (int i = 0; i < n; i++) {
        if (graph.hatKante(k, i) && !besucht[i]) {
          besucht[i] = true;
          schlange[hinten] = i;
          hinten = hinten + 1;
${n}        }
      }
    }`;
  const VOR = '    int[] vorgaenger = new int[n];\n    for (int i = 0; i < n; i++) {\n      vorgaenger[i] = -1;\n    }\n', ZURUECK = `    if (!besucht[ziel]) {
      return "";
    }
    String text = graph.gibName(ziel);
    int ort = ziel;
    while (ort != start) {
      ort = vorgaenger[ort];
      text = graph.gibName(ort) + " - " + text;
    }
    return text;`;
  const M = {
    breitensuche: `  public void breitensuche(int start) {\n${bfs({ k: '      System.out.println(graph.gibName(k));\n' })}\n  }`,
    zaehleErreichbare: `  public int zaehleErreichbare(int start) {\n${bfs({})}\n    return hinten;\n  }`,
    druckeCenter: `  public void druckeCenter(int start) {\n${bfs({ k: '      if (graph.hatCenter(k)) {\n        System.out.println(graph.gibName(k));\n      }\n' })}\n  }`,
    naechstesCenter: `  public String naechstesCenter(int start) {\n${bfs({ k: '      if (graph.hatCenter(k)) {\n        return graph.gibName(k);\n      }\n' })}\n    return "";\n  }`,
    zaehleEtappen: `  public int zaehleEtappen(int start, int ziel) {\n${bfs({ a: '    int[] etappen = new int[n];\n', n: '          etappen[i] = etappen[k] + 1;\n' })}\n    if (!besucht[ziel]) {\n      return -1;\n    }\n    return etappen[ziel];\n  }`,
    weg: `  public String weg(int start, int ziel) {\n${bfs({ a: VOR, n: '          vorgaenger[i] = k;\n' })}\n${ZURUECK}\n  }`,
    dijkstra: `  private int[] dijkstra(int start) {
    int n = graph.gibAnzahl();
    int[] entfernung = new int[n];
    int[] vorgaenger = new int[n];
    boolean[] fertig = new boolean[n];
    for (int i = 0; i < n; i++) {
      entfernung[i] = -1;
      vorgaenger[i] = -1;
    }
    entfernung[start] = 0;
    vorgaenger[start] = start;
    int k = start;
    while (k >= 0) {
      fertig[k] = true;
      for (int i = 0; i < n; i++) {
        if (graph.hatKante(k, i) && !fertig[i]) {
          int neu = entfernung[k] + graph.gibGewicht(k, i);
          if (entfernung[i] < 0 || neu < entfernung[i]) {
            entfernung[i] = neu;
            vorgaenger[i] = k;
          }
        }
      }
      k = -1;
      for (int i = 0; i < n; i++) {
        if (!fertig[i] && entfernung[i] >= 0) {
          if (k < 0 || entfernung[i] < entfernung[k]) {
            k = i;
          }
        }
      }
    }
    return vorgaenger;
  }`,
    kuerzesteFahrzeit: `  public int kuerzesteFahrzeit(int start, int ziel) {
    int[] vorgaenger = dijkstra(start);
    if (vorgaenger[ziel] < 0) {
      return -1;
    }
    int summe = 0;
    int ort = ziel;
    while (ort != start) {
      summe = summe + graph.gibGewicht(vorgaenger[ort], ort);
      ort = vorgaenger[ort];
    }
    return summe;
  }`,
    schnellsterWeg: `  public String schnellsterWeg(int start, int ziel) {\n    int[] vorgaenger = dijkstra(start);\n${ZURUECK.replace('!besucht[ziel]', 'vorgaenger[ziel] < 0')}\n  }`,
    umweg: `  public String umweg(int start, int ziel, int gesperrt) {\n${bfs({ a: VOR, n: '          vorgaenger[i] = k;\n', vorher: '    besucht[gesperrt] = true;\n' })}\n    if (ziel == gesperrt) {\n      return "";\n    }\n${ZURUECK}\n  }` };
  const GRUPPE = { 2: ['breitensuche'], 3: ['zaehleErreichbare', 'druckeCenter', 'naechstesCenter'], 4: ['zaehleEtappen', 'weg'], 5: ['dijkstra', 'kuerzesteFahrzeit', 'schnellsterWeg'], 6: ['umweg'] };
  const S0 = suche(['  public void breitensuche(int start) {\n    // Etappe Breitensuche\n  }', '  public int zaehleErreichbare(int start) {\n    // Etappe Suche anpassen\n    return 0;\n  }', '  public void druckeCenter(int start) {\n    // Etappe Suche anpassen\n  }', '  public String naechstesCenter(int start) {\n    // Etappe Suche anpassen\n    return "";\n  }', '  public int zaehleEtappen(int start, int ziel) {\n    // Etappe Wenigste Etappen\n    return 0;\n  }', '  public String weg(int start, int ziel) {\n    // Etappe Wenigste Etappen\n    return "";\n  }']), SVOLL = suche(Object.values(M));
  const VORLAGE = { Graph: G0, Suche: S0 };

  // ---------- Klassenkarte von Graph ----------
  const KLASSE = { n: 'Graph', attr: [{ n: 'namen', typ: 'String[]' }, { n: 'center', typ: 'boolean[]' }, { n: 'matrix', typ: 'int[][]' }, { n: 'anzahl', typ: 'int' }],
    kon: ['Graph(int max)', 'legt einen leeren Graphen mit Platz für max Knoten an'], meth: [
      { n: 'gibAnzahl', typ: 'int', ps: [], t: 'Anzahl der Knoten. Die Knoten haben die Nummern 0 bis Anzahl minus 1.' }, { n: 'gibName', typ: 'String', ps: [{ n: 'nr', typ: 'int' }], t: 'Name des Knotens mit dieser Nummer' }, { n: 'hatCenter', typ: 'boolean', ps: [{ n: 'nr', typ: 'int' }], t: 'Gibt es in diesem Ort ein Pokémon-Center?' },
      { n: 'neuerKnoten', typ: 'void', ps: [{ n: 'name', typ: 'String' }, { n: 'mitCenter', typ: 'boolean' }], t: 'fügt einen Knoten hinzu. Er bekommt die nächste freie Nummer.' }, { n: 'sucheKnoten', typ: 'int', ps: [{ n: 'name', typ: 'String' }], t: 'Nummer des Knotens mit diesem Namen oder -1, wenn es ihn nicht gibt' },
      { n: 'neueKante', typ: 'void', ps: [{ n: 'a', typ: 'String' }, { n: 'b', typ: 'String' }, { n: 'gewicht', typ: 'int' }], t: 'verbindet zwei Knoten in beide Richtungen' }, { n: 'hatKante', typ: 'boolean', ps: [{ n: 'von', typ: 'int' }, { n: 'nach', typ: 'int' }], t: 'Gibt es eine Kante zwischen diesen beiden Nummern?' }, { n: 'gibGewicht', typ: 'int', ps: [{ n: 'von', typ: 'int' }, { n: 'nach', typ: 'int' }], t: 'Gewicht der Kante (Fahrzeit in Minuten), 0 ohne Kante' }, { n: 'zaehleNachbarn', typ: 'int', ps: [{ n: 'nr', typ: 'int' }], t: 'Anzahl der Nachbarn dieses Knotens' }] };

  // ---------- Prüfpunkte ----------
  const aus = s => `System.out.println(${s});`, KN = [['A', false], ['B', true], ['C', false], ['D', false], ['E', true], ['F', false], ['G', true]].map(([n, c]) => `g.neuerKnoten("${n}", ${c});`).join('\n'), KA = [['A', 'C', 4], ['A', 'D', 1], ['C', 'B', 2], ['C', 'E', 10], ['D', 'F', 1], ['F', 'E', 3]].map(([a, b, x]) => `g.neueKante("${a}", "${b}", ${x});`).join('\n'), TG = `Graph g = new Graph(9);\n${KN}\n${KA}\n`, TS = TG + 'Suche s = new Suche(g);\n';
  const matrixDa = P => { const r = J.fuehreAus(J.uebersetze(P.quelle + '\n' + w('Graph g = new Graph(4);', 'g = Graph(4)'))), o = r.objekte.find(x => x.klasse === 'Graph'), l = Object.values(o.attr).filter(x => x && x.feld), m = l.find(x => x.attr.length && x.attr.every(z => z && z.feld)); if (!m) return 'Es gibt noch kein Feld mit zwei Indizes.'; if (m.attr.length !== 4 || m.attr.some(z => z.attr.length !== 4)) return `Mit max = 4 braucht die Matrix 4 Zeilen und 4 Spalten. Deine hat ${m.attr.length} Zeilen und ${m.attr[0].attr.length} Spalten.`; if (new Set(m.attr).size < 4) return 'Alle Zeilen sind dieselbe Liste. Eine Änderung in einer Zeile erscheint dann in jeder. Erzeuge für jede Zeile eine eigene Liste.'; return m.attr.every(z => z.attr.every(v => (v && v.v !== undefined ? v.v : v) === 0)) || 'Am Anfang gibt es keine Kanten, alle Werte müssen 0 sein.'; };

  const E = [
    { titel: 'Knoten verwalten', datei: 'Graph', lernt: 'Feld mit zwei Indizes, Klasse Graph',
      text: '<p>Die Karte der Region ist ein Graph: Orte sind Knoten, Routen sind Kanten. Jeder Knoten hat eine Nummer. Unter dieser Nummer stehen sein Name im Feld <code>namen</code> und die Angabe zum Pokémon-Center im Feld <code>center</code>. Das Attribut <code>matrix</code> ist die Adjazenzmatrix, ein Feld mit zwei Indizes: <code>matrix[i][j]</code> ist der Wert in Zeile i und Spalte j.</p><ul><li>Der <b>Konstruktor</b> erzeugt die drei Felder mit <code>max</code> Plätzen. Die Matrix hat <code>max</code> Zeilen und <code>max</code> Spalten. Es gibt noch keine Knoten.</li><li><code>neuerKnoten(String name, boolean mitCenter)</code> trägt einen Knoten an der nächsten freien Stelle ein. Ist kein Platz mehr, passiert nichts.</li><li><code>sucheKnoten(String name)</code> gibt die Nummer des Knotens zurück oder -1, wenn es ihn nicht gibt.</li></ul>',
      punkte: [{ t: 'Der Konstruktor erzeugt die Adjazenzmatrix', fn: matrixDa }, { t: 'Ein neuer Graph hat keine Knoten', code: 'Graph g = new Graph(5);\n' + aus('g.gibAnzahl()'), soll: '0' }, { t: 'neuerKnoten erhöht die Anzahl', code: 'Graph g = new Graph(5);\ng.neuerKnoten("A", true);\ng.neuerKnoten("B", false);\n' + aus('g.gibAnzahl()'), soll: '2' }, { t: 'Name und Center stehen unter der richtigen Nummer', code: 'Graph g = new Graph(5);\ng.neuerKnoten("A", true);\ng.neuerKnoten("B", false);\n' + aus('g.gibName(0) + g.gibName(1) + " " + g.hatCenter(0) + " " + g.hatCenter(1)'), soll: 'AB true false' }, { t: 'Ist der Graph voll, passiert nichts', code: 'Graph g = new Graph(1);\ng.neuerKnoten("A", true);\ng.neuerKnoten("B", true);\n' + aus('g.gibAnzahl()'), soll: '1' }, { t: 'sucheKnoten findet die Nummer', code: TG.split('\ng.neueK')[0] + '\n' + aus('g.sucheKnoten("A") + " " + g.sucheKnoten("F")'), soll: '0 5' }, { t: 'sucheKnoten liefert -1, wenn es den Namen nicht gibt', code: TG.split('\ng.neueK')[0] + '\n' + aus('g.sucheKnoten("X")'), soll: '-1' }],
      tipps: ['So entsteht ein Feld mit zwei Indizes: <code>matrix = new int[max][max];</code>', 'Die nächste freie Stelle ist <code>anzahl</code>. Vergiss nicht, <code>anzahl</code> danach zu erhöhen.', 'Durchsuche nur die belegten Plätze von 0 bis <code>anzahl - 1</code>.'],
      py: { text: '<p>Die Karte der Region ist ein Graph: Orte sind Knoten, Routen sind Kanten. Jeder Knoten hat eine Nummer. Unter dieser Nummer stehen sein Name im Feld <code>self.__namen</code> und die Angabe zum Pokémon-Center im Feld <code>self.__center</code>. In Python sind diese Felder Listen mit fester Länge. Das Attribut <code>self.__matrix</code> ist die Adjazenzmatrix, eine Liste von Zeilen: <code>self.__matrix[i][j]</code> ist der Wert in Zeile i und Spalte j.</p><ul><li>Der <b>Konstruktor</b> erzeugt die drei Listen mit <code>max</code> Plätzen. Die Matrix hat <code>max</code> Zeilen und <code>max</code> Spalten. Es gibt noch keine Knoten.</li><li><code>neuerKnoten(name, mitCenter)</code> trägt einen Knoten an der nächsten freien Stelle ein. Ist kein Platz mehr, passiert nichts.</li><li><code>sucheKnoten(name)</code> gibt die Nummer des Knotens zurück oder -1, wenn es ihn nicht gibt.</li></ul>',
        tipps: ['Beginne mit einer leeren Liste <code>self.__matrix = []</code>. Hänge dann in einer Schleife <code>max</code> Zeilen an: <code>self.__matrix.append([0] * max)</code>', 'Die nächste freie Stelle ist <code>self.__anzahl</code>. Vergiss nicht, <code>self.__anzahl</code> danach zu erhöhen.', 'Durchsuche nur die belegten Plätze: <code>for i in range(self.__anzahl):</code>'] },
      loesung: { Graph: G1 }, falsch: [['Graph', 'new int[max][max]', 'new int[max][2]'], ['Graph', '      anzahl = anzahl + 1;\n', ''], ['Graph', 'center[anzahl] = mitCenter', 'center[0] = mitCenter'], ['Graph', '    if (anzahl < namen.length) {\n      namen[anzahl] = name;\n      center[anzahl] = mitCenter;\n      anzahl = anzahl + 1;\n    }', '    namen[anzahl] = name;\n    center[anzahl] = mitCenter;\n    anzahl = anzahl + 1;'], ['Graph', '        return i;\n      }\n    }\n    return -1;', '        return i;\n      }\n    }\n    return 0;']] },
    { titel: 'Kanten eintragen', datei: 'Graph', lernt: 'Adjazenzmatrix lesen und schreiben',
      text: '<p>Alle Routen lassen sich in beide Richtungen benutzen, der Graph ist also ungerichtet. Das Gewicht ist die Fahrzeit in Minuten. Eine 0 in der Matrix bedeutet: keine Kante.</p><ul><li><code>neueKante(String a, String b, int gewicht)</code> verbindet die Knoten mit den Namen <code>a</code> und <code>b</code>. Gibt es einen der beiden nicht, passiert nichts.</li><li><code>hatKante(int von, int nach)</code> gibt zurück, ob es eine Kante gibt.</li><li><code>gibGewicht(int von, int nach)</code> gibt den Wert aus der Matrix zurück.</li><li><code>zaehleNachbarn(int nr)</code> gibt zurück, mit wie vielen Knoten dieser Knoten verbunden ist.</li></ul>',
      punkte: [{ t: 'neueKante trägt das Gewicht ein', code: TG + aus('g.gibGewicht(0, 2)'), soll: '4' }, { t: 'Die Kante gilt in beide Richtungen', code: TG + aus('g.gibGewicht(2, 0) + " " + g.gibGewicht(4, 5)'), soll: '4 3' }, { t: 'Nur diese beiden Stellen ändern sich', code: `Graph g = new Graph(3);\ng.neuerKnoten("A", false);\ng.neuerKnoten("B", false);\ng.neuerKnoten("C", false);\ng.neueKante("A", "C", 7);\nint summe = 0;\nfor (int i = 0; i < 3; i++) {\n  for (int j = 0; j < 3; j++) {\n    summe = summe + g.gibGewicht(i, j);\n  }\n}\n${aus('summe')}`, soll: '14' }, { t: 'Unbekannte Namen ändern nichts', code: 'Graph g = new Graph(2);\ng.neuerKnoten("A", false);\ng.neuerKnoten("B", false);\ng.neueKante("A", "X", 5);\ng.neueKante("X", "A", 5);\n' + aus('g.zaehleNachbarn(0) + " " + g.zaehleNachbarn(1)'), soll: '0 0' }, { t: 'hatKante erkennt vorhandene und fehlende Kanten', code: TG + aus('g.hatKante(0, 3) + " " + g.hatKante(0, 1) + " " + g.hatKante(3, 0)'), soll: 'true false true' }, { t: 'zaehleNachbarn zählt die Kanten eines Knotens', code: TG + aus('g.zaehleNachbarn(2) + " " + g.zaehleNachbarn(6)'), soll: '3 0' }],
      tipps: ['Hole dir die Nummern mit deiner Methode: <code>int i = sucheKnoten(a);</code>', 'Ungerichtet heißt: Du musst <code>matrix[i][j]</code> und <code>matrix[j][i]</code> setzen.', 'Die Nachbarn eines Knotens stehen alle in einer Zeile der Matrix. Gehe diese Zeile mit einer Schleife durch.'],
      py: { tipps: ['Hole dir die Nummern mit deiner Methode: <code>i = self.sucheKnoten(a)</code>', 'Ungerichtet heißt: Du musst <code>self.__matrix[i][j]</code> und <code>self.__matrix[j][i]</code> setzen.', 'Die Nachbarn eines Knotens stehen alle in einer Zeile der Matrix. Gehe diese Zeile mit einer Schleife durch.'] },
      loesung: { Graph: G2 }, falsch: [['Graph', '      matrix[j][i] = gewicht;\n', ''], ['Graph', 'i >= 0 && j >= 0', 'i >= 0'], ['Graph', 'summe = summe + 1', 'summe = summe + matrix[nr][i]'], ['Graph', 'return matrix[von][nach] > 0', 'return matrix[von][nach] > 1']] },
    { titel: 'Breitensuche', datei: 'Suche', lernt: 'Breitensuche mit einer Warteschlange implementieren',
      text: '<p>Welche Orte erreichst du von deinem Startort aus? Die Klasse <code>Suche</code> kennt die Karte über das Attribut <code>graph</code>. Sie benutzt nur die Methoden aus der Klassenkarte.</p><ul><li><code>breitensuche(int start)</code> gibt die Namen aller erreichbaren Knoten aus, jeden in einer eigenen Zeile. <code>start</code> ist die Nummer des Startknotens. Er wird zuerst ausgegeben, danach folgen die anderen in der Reihenfolge der Breitensuche. Nachbarn gehst du nach ihrer Nummer durch.</li></ul><p>Die Warteschlange ist ein Feld <code>schlange</code> mit so vielen Plätzen, wie es Knoten gibt. Dazu gehören zwei Zahlen: <code>vorne</code> ist die Stelle, an der entnommen wird, <code>hinten</code> die nächste freie Stelle.</p><details><summary>Der Algorithmus in Worten</summary><ol><li>Reihe den Startknoten ein und markiere ihn als besucht.</li><li>Wiederhole, solange die Warteschlange nicht leer ist: Entnimm den vordersten Knoten k. Reihe alle Nachbarn von k ein, die noch nicht besucht sind, und markiere sie als besucht.</li></ol></details>',
      punkte: [{ t: 'Der Startknoten wird zuerst ausgegeben', code: TS + 's.breitensuche(6);', soll: 'G' }, { t: 'Alle erreichbaren Knoten in der richtigen Reihenfolge (Start A)', code: TS + 's.breitensuche(0);', soll: 'A\nC\nD\nB\nE\nF' }, { t: 'Es klappt auch mit einem anderen Start (D)', code: TS + 's.breitensuche(3);', soll: 'D\nA\nF\nC\nE\nB' }, { t: 'Die Suche lässt sich wiederholen', code: TS + 's.breitensuche(1);\ns.breitensuche(1);', soll: 'B\nC\nA\nE\nD\nF\nB\nC\nA\nE\nD\nF' }],
      tipps: ['Du brauchst zwei Felder: <code>boolean[] besucht = new boolean[n];</code> und <code>int[] schlange = new int[n];</code>. Dabei ist n die Anzahl der Knoten.', 'Einreihen: <code>schlange[hinten] = i;</code> und danach <code>hinten = hinten + 1;</code>. Entnehmen: <code>int k = schlange[vorne];</code> und danach <code>vorne = vorne + 1;</code>', 'Die Warteschlange ist nicht leer, solange <code>vorne &lt; hinten</code> gilt.', 'Eingereiht wird i, wenn beides gilt: <code>graph.hatKante(k, i) &amp;&amp; !besucht[i]</code>. Markiere i sofort beim Einreihen als besucht.'],
      py: { tipps: ['Du brauchst zwei Felder: <code>besucht = [False] * n</code> und <code>schlange = [0] * n</code>. Dabei ist n die Anzahl der Knoten.', 'Einreihen: <code>schlange[hinten] = i</code> und danach <code>hinten = hinten + 1</code>. Entnehmen: <code>k = schlange[vorne]</code> und danach <code>vorne = vorne + 1</code>', 'Die Warteschlange ist nicht leer, solange <code>vorne &lt; hinten</code> gilt.', 'Eingereiht wird i, wenn beides gilt: <code>self.__graph.hatKante(k, i) and not besucht[i]</code>. Markiere i sofort beim Einreihen als besucht.'] },
      falsch: [['breitensuche', '          besucht[i] = true;\n', ''], ['breitensuche', '    besucht[start] = true;\n', ''], ['breitensuche', 'graph.hatKante(k, i) && !besucht[i]', '!besucht[i]'], ['breitensuche', 'int k = schlange[vorne];\n      vorne = vorne + 1;', 'hinten = hinten - 1;\n      int k = schlange[hinten];'], ['breitensuche', '    while (vorne < hinten) {', '    while (vorne < hinten - 1) {']] },
    { titel: 'Suche anpassen', datei: 'Suche', lernt: 'Breitensuche für eine neue Aufgabe verändern',
      text: '<p>Die Breitensuche ist ein Werkzeug für viele Fragen. Du änderst nur, was mit den gefundenen Knoten passiert.</p><ul><li><code>zaehleErreichbare(int start)</code> gibt die Anzahl aller erreichbaren Knoten zurück. Der Start zählt mit.</li><li><code>druckeCenter(int start)</code> gibt nur die Namen der erreichbaren Orte mit Pokémon-Center aus, in der Reihenfolge der Breitensuche.</li><li><code>naechstesCenter(int start)</code> gibt den Namen des Ortes mit Pokémon-Center zurück, der mit den wenigsten Etappen erreichbar ist. Auch der Start kommt infrage. Ist kein Center erreichbar, ist die Rückgabe ein leerer Text <code>""</code>.</li></ul><p>Kopiere dir dafür deine Breitensuche.</p>',
      punkte: [{ t: 'zaehleErreichbare zählt alle erreichbaren Knoten', code: TS + aus('s.zaehleErreichbare(0)'), soll: '6' }, { t: 'Ein Ort ohne Kanten erreicht nur sich selbst', code: TS + aus('s.zaehleErreichbare(6)'), soll: '1' }, { t: 'druckeCenter gibt nur Orte mit Center aus', code: TS + 's.druckeCenter(3);', soll: 'E\nB' }, { t: 'naechstesCenter findet das nächste Center', code: TS + aus('s.naechstesCenter(3)'), soll: 'E' }, { t: 'Hat der Start ein Center, ist er selbst das nächste', code: TS + aus('s.naechstesCenter(4)'), soll: 'E' }, { t: 'Ohne erreichbares Center ist die Rückgabe leer', code: 'Graph g = new Graph(3);\ng.neuerKnoten("A", false);\ng.neuerKnoten("B", false);\ng.neuerKnoten("C", true);\ng.neueKante("A", "B", 1);\nSuche s = new Suche(g);\n' + aus('"[" + s.naechstesCenter(0) + "]"'), soll: '[]' }],
      tipps: ['Jeder erreichbare Knoten wird genau einmal eingereiht. Welche Variable kennt am Ende diese Anzahl?', 'Prüfe nach dem Entnehmen: <code>graph.hatCenter(k)</code>', 'Die Breitensuche findet nahe Knoten zuerst. Beim ersten Center kannst du die Methode sofort mit <code>return</code> beenden.'],
      py: { tipps: ['Jeder erreichbare Knoten wird genau einmal eingereiht. Welche Variable kennt am Ende diese Anzahl?', 'Prüfe nach dem Entnehmen: <code>self.__graph.hatCenter(k)</code>', 'Die Breitensuche findet nahe Knoten zuerst. Beim ersten Center kannst du die Methode sofort mit <code>return</code> beenden.'] },
      falsch: [['zaehleErreichbare', 'return hinten', 'return n'], ['druckeCenter', '      if (graph.hatCenter(k)) {\n        System.out.println(graph.gibName(k));\n      }', '      System.out.println(graph.gibName(k));'], ['naechstesCenter', bfs({ k: '      if (graph.hatCenter(k)) {\n        return graph.gibName(k);\n      }\n' }), '    for (int i = 0; i < graph.gibAnzahl(); i++) {\n      if (graph.hatCenter(i)) {\n        return graph.gibName(i);\n      }\n    }']] },
    { titel: 'Wenigste Etappen', datei: 'Suche', lernt: 'Entfernung und Vorgänger bei der Breitensuche merken',
      text: '<p>Von einem Ort zum nächsten ist es eine Etappe. Die Breitensuche findet immer einen Weg mit möglichst wenigen Etappen.</p><ul><li><code>zaehleEtappen(int start, int ziel)</code> gibt die kleinste Zahl an Etappen zurück. Ist das Ziel nicht erreichbar, ist die Rückgabe -1.</li><li><code>weg(int start, int ziel)</code> gibt einen solchen Weg als Text zurück, zum Beispiel <code>"A - C - E"</code>. Ist das Ziel nicht erreichbar, ist der Text leer.</li></ul>',
      punkte: [{ t: 'zaehleEtappen zählt richtig', code: TS + aus('s.zaehleEtappen(0, 4) + " " + s.zaehleEtappen(3, 1)'), soll: '2 3' }, { t: 'Vom Start zum Start sind es 0 Etappen', code: TS + aus('s.zaehleEtappen(2, 2)'), soll: '0' }, { t: 'Ein nicht erreichbares Ziel liefert -1', code: TS + aus('s.zaehleEtappen(0, 6)'), soll: '-1' }, { t: 'weg nennt alle Orte vom Start zum Ziel', code: TS + aus('s.weg(0, 4)'), soll: 'A - C - E' }, { t: 'Auch ein längerer Weg stimmt', code: TS + aus('s.weg(3, 1)'), soll: 'D - A - C - B' }, { t: 'Start gleich Ziel', code: TS + aus('s.weg(5, 5)'), soll: 'F' }, { t: 'Kein Weg: Der Text ist leer', code: TS + aus('"[" + s.weg(0, 6) + "]"'), soll: '[]' }],
      tipps: ['Lege ein Feld <code>etappen</code> an. Wird i von k aus eingereiht, gilt: <code>etappen[i] = etappen[k] + 1;</code>', 'Für den Weg brauchst du ein Feld <code>vorgaenger</code>. Wird i von k aus eingereiht, merkst du dir: <code>vorgaenger[i] = k;</code>', 'Gehe am Ende vom Ziel aus rückwärts bis zum Start und hänge jeden Namen vorne an: <code>text = graph.gibName(ort) + " - " + text;</code>'],
      py: { tipps: ['Lege ein Feld <code>etappen</code> an. Wird i von k aus eingereiht, gilt: <code>etappen[i] = etappen[k] + 1</code>', 'Für den Weg brauchst du ein Feld <code>vorgaenger</code>. Wird i von k aus eingereiht, merkst du dir: <code>vorgaenger[i] = k</code>', 'Gehe am Ende vom Ziel aus rückwärts bis zum Start und hänge jeden Namen vorne an: <code>text = self.__graph.gibName(ort) + " - " + text</code>'] },
      falsch: [['zaehleEtappen', 'etappen[k] + 1', 'hinten'], ['zaehleEtappen', '    if (!besucht[ziel]) {\n      return -1;\n    }\n', ''], ['weg', 'vorgaenger[i] = k', 'vorgaenger[i] = start'], ['weg', 'graph.gibName(ort) + " - " + text', 'text + " - " + graph.gibName(ort)']] },
    { titel: 'Dijkstra', zusatz: true, datei: 'Suche', lernt: 'Dijkstra-Algorithmus implementieren',
      text: '<p>Wenige Etappen sind nicht immer schnell. Der Dijkstra-Algorithmus berücksichtigt die Fahrzeiten. Schreibe selbst:</p><ul><li><code>kuerzesteFahrzeit(int start, int ziel)</code> gibt die kleinste Fahrzeit in Minuten zurück oder -1, wenn das Ziel nicht erreichbar ist.</li><li><code>schnellsterWeg(int start, int ziel)</code> gibt den zugehörigen Weg als Text zurück, sonst einen leeren Text.</li></ul><p>Statt der Warteschlange suchst du in jedem Durchlauf den unfertigen Knoten mit der kleinsten bekannten Entfernung.</p>',
      punkte: [{ t: 'Die Fahrzeiten stimmen', code: TS + aus('s.kuerzesteFahrzeit(0, 4) + " " + s.kuerzesteFahrzeit(0, 1)'), soll: '5 6' }, { t: 'Der direkte Weg ist nicht immer der schnellste', code: TS + aus('s.kuerzesteFahrzeit(2, 4)'), soll: '9' }, { t: 'Es zählt die ganze Fahrzeit, nicht nur die letzte Kante', code: 'Graph g = new Graph(3);\ng.neuerKnoten("A", false);\ng.neuerKnoten("B", false);\ng.neuerKnoten("C", false);\ng.neueKante("A", "B", 2);\ng.neueKante("B", "C", 2);\ng.neueKante("A", "C", 3);\nSuche s = new Suche(g);\n' + aus('s.kuerzesteFahrzeit(0, 2)'), soll: '3' }, { t: 'Start gleich Ziel und nicht erreichbares Ziel', code: TS + aus('s.kuerzesteFahrzeit(4, 4) + " " + s.kuerzesteFahrzeit(0, 6)'), soll: '0 -1' }, { t: 'schnellsterWeg nennt die Orte', code: TS + aus('s.schnellsterWeg(0, 4)'), soll: 'A - D - F - E' }, { t: 'Auch ein Umweg kann schneller sein', code: TS + aus('s.schnellsterWeg(2, 4)'), soll: 'C - A - D - F - E' }, { t: 'Kein Weg: Der Text ist leer', code: TS + aus('"[" + s.schnellsterWeg(0, 6) + "]"'), soll: '[]' }],
      tipps: ['Du brauchst drei Felder: <code>entfernung</code> (am Anfang überall -1 für „unbekannt“), <code>vorgaenger</code> und <code>fertig</code>.', 'Schreibe eine private Methode, die das Feld <code>vorgaenger</code> berechnet und zurückgibt. Beide Methoden können sie benutzen.', 'Verbessere die Entfernung eines Nachbarn i, wenn sie noch unbekannt ist oder <code>entfernung[k] + graph.gibGewicht(k, i)</code> kleiner ist.'],
      py: { tipps: ['Du brauchst drei Felder: <code>entfernung</code> (am Anfang überall -1 für „unbekannt“), <code>vorgaenger</code> und <code>fertig</code>.', 'Schreibe eine private Methode, die das Feld <code>vorgaenger</code> berechnet und zurückgibt. Beide Methoden können sie benutzen.', 'Verbessere die Entfernung eines Nachbarn i, wenn sie noch unbekannt ist oder <code>entfernung[k] + self.__graph.gibGewicht(k, i)</code> kleiner ist.'] },
      falsch: [['dijkstra', 'entfernung[i] < 0 || neu < entfernung[i]', 'entfernung[i] < 0'], ['dijkstra', 'entfernung[k] + graph.gibGewicht(k, i)', 'graph.gibGewicht(k, i)'], ['dijkstra', 'entfernung[i] < entfernung[k]', 'entfernung[i] > entfernung[k]']] },
    { titel: 'Ort gesperrt', zusatz: true, datei: 'Suche', lernt: 'Breitensuche geschickt verändern',
      text: '<p>Ein Relaxo schläft mitten auf der Straße, ein Ort ist deshalb gesperrt. Schreibe die Methode <code>umweg(int start, int ziel, int gesperrt)</code>. Sie arbeitet wie <code>weg</code>, aber der Weg darf nicht durch den Ort mit der Nummer <code>gesperrt</code> führen. Gibt es keinen solchen Weg, ist die Rückgabe ein leerer Text. Der Start ist nie gesperrt.</p>',
      punkte: [{ t: 'Der gesperrte Ort wird umfahren', code: TS + aus('s.umweg(0, 4, 2)'), soll: 'A - D - F - E' }, { t: 'Liegt der Ort nicht auf dem Weg, ändert sich nichts', code: TS + aus('s.umweg(0, 4, 3)'), soll: 'A - C - E' }, { t: 'Manchmal gibt es keinen Umweg', code: TS + aus('"[" + s.umweg(0, 1, 2) + "]"'), soll: '[]' }, { t: 'Ein gesperrtes Ziel ist nicht erreichbar', code: TS + aus('"[" + s.umweg(0, 4, 4) + "]"'), soll: '[]' }],
      tipps: ['Du musst an der Schleife nichts ändern. Welche Knoten reiht die Breitensuche nie ein?', 'Markiere den gesperrten Ort schon vor der Schleife als besucht. Achte darauf, dass du ihn am Ende nicht für erreichbar hältst.'],
      falsch: [['umweg', '    besucht[gesperrt] = true;\n', ''], ['umweg', '    if (ziel == gesperrt) {\n      return "";\n    }\n', '']] }];
  // Lösungen und Fehlerbeispiele der Klasse Suche entstehen aus den Methoden. FALSCH: [Datei, ganzer Text, Text mit Fehler] in der gewählten Sprache
  const umfeld = [G2, SVOLL].join('\n'), q = s => PG.q(s, { umfeld }), nurMit = (k, ers) => suche((k < 5 ? [2, 3, 4].filter(i => i <= k) : [k]).flatMap(i => GRUPPE[i]).map(n => ers && ers[0] === n ? ers[1] : M[n]));
  E.forEach((e, i) => {
    if (e.datei === 'Suche') { e.loesung = { Suche: nurMit(i) }; e.falsch = e.falsch.map(([n, a, b]) => { if (!M[n].includes(a)) throw new Error(`Fehlerbeispiel passt nicht: ${n}, ${a}`); return ['Suche', q(e.loesung.Suche), q(nurMit(i, [n, M[n].replace(a, () => b)]))]; }); }
    else e.falsch = e.falsch.map(([d, a, b]) => { if (!e.loesung[d].includes(a)) throw new Error('Fehlerbeispiel passt nicht: ' + a); return [d, q(e.loesung[d]), q(e.loesung[d].replace(a, () => b))]; });
    if (!py) return; const o = { umfeld, in: e.datei }, p = e.py || {}; e.text = p.text || PG.html(e.text, o); e.tipps = p.tipps || e.tipps.map(t => PG.html(t, o)); e.loesung = Object.fromEntries(Object.entries(e.loesung).map(([d, s]) => [d, q(s)])); for (const x of e.punkte) { x.t = PG.text(x.t); if (x.code) x.code = q(x.code); if (x.soll) x.soll = PG.text(x.soll); }
  });
  if (py) for (const d of DATEIEN) VORLAGE[d] = q(VORLAGE[d]);
  const FERTIG = q(G2);

  // ---------- Methoden im Quelltext finden und austauschen ----------
  // → [erste Zeile, Zeile nach der letzten] oder null
  function stelle(quelle, n) {
    const l = quelle.split('\n'), a = l.findIndex(z => (py ? new RegExp(`^\\s+def (?:__)?${n}\\s*\\(`) : new RegExp(`^\\s*(?:(?:public|private|protected)\\s+)?[\\w\\[\\]]+\\s+${n}\\s*\\([^;]*$`)).test(z)); if (a < 0) return null; let b = a + 1;
    if (py) { const t = /^\s*/.exec(l[a])[0].length; while (b < l.length && (!l[b].trim() || /^\s*/.exec(l[b])[0].length > t)) b++; while (b > a + 1 && !l[b - 1].trim()) b--; return [a, b]; }
    let k = 0, auf = false; for (b = a; b < l.length; b++) { for (const c of l[b].replace(/\/\/.*|"[^"]*"/g, '')) { if (c === '{') { k++; auf = true; } if (c === '}') k--; } if (auf && k <= 0) return [a, b + 1]; } return null;
  }
  const methode = (quelle, n) => { const s = stelle(quelle, n); return s && quelle.split('\n').slice(...s).join('\n'); }, SUCHE_VOLL = q(SVOLL);
  function setzeEin(quelle, n) { const neu = methode(SUCHE_VOLL, n), s = stelle(quelle, n), l = quelle.trimEnd().split('\n'); if (s) l.splice(s[0], s[1] - s[0], ...neu.split('\n')); else if (py) l.push('', ...neu.split('\n')); else l.splice(l.length - 1, 0, '', ...neu.split('\n')); return l.join('\n'); }

  // ---------- Projekt übersetzen und prüfen ----------
  function fehlerAus(x, teile) { let s = 0; for (const [d, t] of teile) { const n = t.split('\n').length; if (x.zeile <= s + n) return { datei: d, zeile: x.zeile - s, text: x.message }; s += n; } const [d, t] = teile[teile.length - 1]; return { datei: d, zeile: t.split('\n').length, text: x.message }; }
  function baue(dateien, bis = 'Suche') { const teile = []; let P = null; for (const d of DATEIEN) { const neu = [...teile, [d, dateien[d]]]; try { P = J.uebersetze(neu.map(t => t[1]).join('\n')); } catch (e) { if (!(e instanceof J.JavaFehler)) throw e; return { P, teile, fehler: fehlerAus(e, neu) }; } teile.push([d, dateien[d]]); if (d === bis) break; } return { P, teile, fehler: null }; }
  // → {ok, fehler: {datei, zeile, text} | null, punkte: [{t, ok, text, code}]}
  function pruefe(i, dateien) {
    const e = E[i], b = baue(dateien, e.datei); if (b.fehler) return { ok: false, fehler: b.fehler, punkte: e.punkte.map(p => ({ t: p.t, ok: false })) };
    const zeilen = s => s.replace(/\n/g, ' | '), punkte = e.punkte.map(p => { try {
      if (p.fn) { const r = p.fn(b.P); return { t: p.t, ok: r === true, text: r === true ? '' : r }; }
      const ist = J.fuehreAus(J.uebersetze(b.P.quelle + '\n' + p.code), { max: 30000 }).ausgabe.trim(); return { t: p.t, ok: ist === p.soll, code: p.code, text: ist === p.soll ? '' : `Erwartet: ${zeilen(p.soll)}. Dein Ergebnis: ${zeilen(ist) || '(keine Ausgabe)'}.` };
    } catch (x) { if (!(x instanceof J.JavaFehler)) throw x; const o = fehlerAus(x, [...b.teile, ['Test', p.code || w('Graph g = new Graph(4);', 'g = Graph(4)')]]); return { t: p.t, ok: false, code: p.code, text: `${o.datei !== 'Test' ? `${o.datei}, Zeile ${o.zeile}: ` : ''}${x.message}` }; } });
    return { ok: punkte.every(p => p.ok), fehler: null, punkte };
  }
  // Musterlösung für Etappe i eintragen. Eigene Methoden bleiben stehen, solange sie die Lösung nicht stören. Für die Klasse Suche muss auch Graph fertig sein.
  function loese(i, dateien) {
    const d = { ...dateien }; for (const k of i < 2 ? [0, 1].filter(k => k <= i) : [0, 1, i]) { if (pruefe(k, d).ok) continue; if (k < 2) { d.Graph = E[k].loesung.Graph; continue; }
      const neu = { ...d, Suche: GRUPPE[k].reduce(setzeEin, d.Suche) }; d.Suche = pruefe(k, neu).ok ? neu.Suche : GRUPPE[k].reduce(setzeEin, VORLAGE.Suche); } return d;
  }

  const R = { DATEIEN, VORLAGE, FERTIG, UMFELD: umfeld, ETAPPEN: E, KARTE, KLASSE, karteCode, baue, pruefe, loese, fehlerAus, methode }; (G.LernLab = G.LernLab || {}).routen = R; if (typeof module !== 'undefined') module.exports = R;
})();
