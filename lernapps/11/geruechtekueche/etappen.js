// Projekt Gerüchteküche (Informatik 11, Vertiefung): Ausbreitung in einem Freundesnetz. Aufbau der Angaben: siehe js/etappen.js
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, etappen = (G.LernLab && G.LernLab.etappen) || require('../../../js/etappen.js'), X = (G.LernLab && G.LernLab.freundesnetz) || require('./daten.js');
  const methoden = {
    Netz: {
      befreunde: `  public void befreunde(int a, int b) {
    if (a != b) {
      freunde[a][b] = true;
      freunde[b][a] = true;
    }
  }`,
      zaehleFreunde: `  public int zaehleFreunde(int person) {
    int zahl = 0;
    for (int i = 0; i < anzahl; i++) {
      if (freunde[person][i]) {
        zahl = zahl + 1;
      }
    }
    return zahl;
  }`,
      findeBeliebteste: `  public int findeBeliebteste() {
    int beste = 0;
    for (int i = 1; i < anzahl; i++) {
      if (zaehleFreunde(i) > zaehleFreunde(beste)) {
        beste = i;
      }
    }
    return beste;
  }` },
    Geruecht: {
      hoertVon: `  public boolean hoertVon(int person, boolean[] weiss) {
    for (int i = 0; i < anzahl; i++) {
      if (weiss[i] && netz.sindFreunde(person, i)) {
        return true;
      }
    }
    return false;
  }`,
      erzaehle: `  public boolean[] erzaehle(boolean[] weiss) {
    boolean[] neu = new boolean[anzahl];
    for (int i = 0; i < anzahl; i++) {
      if (weiss[i]) {
        neu[i] = true;
      } else if (!aufgeklaert[i] && hoertVon(i, weiss)) {
        neu[i] = true;
      }
    }
    return neu;
  }`,
      zaehle: `  public int zaehle(boolean[] weiss) {
    int zahl = 0;
    for (int i = 0; i < anzahl; i++) {
      if (weiss[i]) {
        zahl = zahl + 1;
      }
    }
    return zahl;
  }`,
      zaehleRunden: `  public int zaehleRunden(int start) {
    boolean[] weiss = new boolean[anzahl];
    weiss[start] = true;
    int runden = 0;
    boolean[] neu = erzaehle(weiss);
    while (zaehle(neu) > zaehle(weiss)) {
      runden = runden + 1;
      weiss = neu;
      neu = erzaehle(weiss);
    }
    return runden;
  }`,
      zaehleNach: `  public int zaehleNach(int start, int runden) {
    boolean[] weiss = new boolean[anzahl];
    weiss[start] = true;
    for (int r = 0; r < runden; r++) {
      weiss = erzaehle(weiss);
    }
    return zaehle(weiss);
  }`,
      findeEinflussreichste: `  public int findeEinflussreichste(int runden) {
    int beste = 0;
    for (int i = 1; i < anzahl; i++) {
      if (zaehleNach(i, runden) > zaehleNach(beste, runden)) {
        beste = i;
      }
    }
    return beste;
  }`,
      findeBesteAufklaerung: `  public int findeBesteAufklaerung(int start) {
    int beste = -1;
    int wenigste = anzahl + 1;
    for (int i = 0; i < anzahl; i++) {
      if (i != start && !aufgeklaert[i]) {
        klaereAuf(i);
        int erreicht = zaehleNach(start, anzahl);
        nimmZurueck(i);
        if (erreicht < wenigste) {
          wenigste = erreicht;
          beste = i;
        }
      }
    }
    return beste;
  }` } };
  const kopf = {
    Netz: '  private int anzahl;\n  private boolean[][] freunde;\n\n  public Netz(int anzahl) {\n    this.anzahl = anzahl;\n    freunde = new boolean[anzahl][anzahl];\n  }\n\n  public int gibAnzahl() {\n    return anzahl;\n  }\n\n  public boolean sindFreunde(int a, int b) {\n    return freunde[a][b];\n  }\n\n',
    Geruecht: '  private Netz netz;\n  private int anzahl;\n  private boolean[] aufgeklaert;\n\n  public Geruecht(Netz netz) {\n    this.netz = netz;\n    anzahl = netz.gibAnzahl();\n    aufgeklaert = new boolean[anzahl];\n  }\n\n  public void klaereAuf(int person) {\n    aufgeklaert[person] = true;\n  }\n\n  public void nimmZurueck(int person) {\n    aufgeklaert[person] = false;\n  }\n\n' };

  const aus = s => `System.out.println(${s});`, zeilen = l => l.join('\n'), N = 9, L = [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [3, 6], [4, 5], [7, 8]], netz = (l, n) => `Netz n = new Netz(${n});\n${l.map(([a, b]) => `n.befreunde(${a}, ${b});`).join('\n')}\n`, D = netz(L, N), R1 = D + 'Geruecht g = new Geruecht(n);\n', wissen = l => `boolean[] w = {${Array.from({ length: N }, (_, i) => l.includes(i)).join(', ')}};\n`, LISTE = 'boolean[] x = g.erzaehle(w);\nfor (int i = 0; i < x.length; i++) {\n  System.out.println(x[i]);\n}';
  const Z = [[0, 5], [1, 3], [1, 4], [2, 3], [2, 4]], R2 = netz(Z, 6) + 'Geruecht g = new Geruecht(n);\n';
  const nach = (s, r, weg) => X.runden(N, L, s, weg).filter(x => x >= 0 && x <= r).length, naechste = (l, weg = []) => zeilen(Array.from({ length: N }, (_, i) => l.includes(i) || !weg.includes(i) && L.some(([a, b]) => a === i && l.includes(b) || b === i && l.includes(a)))), viele = (l, f) => l.map(x => aus(f(x))).join('\n');
  const E = [
    { titel: 'Freundschaften eintragen', datei: 'Netz', braucht: [], methoden: ['befreunde', 'zaehleFreunde', 'findeBeliebteste'], lernt: 'ein Freundesnetz als ungerichteten Graphen speichern',
      text: '<p>Im Freundesnetz ist jede Person ein Knoten und jede Freundschaft eine Kante. Die Personen sind ab 0 nummeriert. In der Adjazenzmatrix steht, wer mit wem befreundet ist: <code>freunde[2][0]</code> ist wahr, wenn die Personen 2 und 0 befreundet sind.</p><ul><li><code>befreunde(int a, int b)</code> trägt eine Freundschaft ein. Freundschaft gilt immer in beide Richtungen. Mit sich selbst ist niemand befreundet.</li><li><code>zaehleFreunde(int person)</code> gibt zurück, wie viele Freundschaften die Person hat.</li><li><code>findeBeliebteste()</code> gibt die Nummer der Person mit den meisten Freundschaften zurück. Bei Gleichstand gilt die kleinere Nummer.</li></ul>',
      punkte: [{ t: 'befreunde trägt die Freundschaft in beide Richtungen ein', code: netz([[2, 0]], 3) + aus('n.sindFreunde(2, 0)') + '\n' + aus('n.sindFreunde(0, 2)') + '\n' + aus('n.sindFreunde(1, 2)'), soll: 'true\ntrue\nfalse' }, { t: 'Niemand ist mit sich selbst befreundet', code: netz([[1, 1]], 3) + aus('n.sindFreunde(1, 1)'), soll: 'false' }, { t: 'zaehleFreunde stimmt', code: D + viele([0, 1, 3], p => `n.zaehleFreunde(${p})`), soll: '1\n2\n4' }, { t: 'findeBeliebteste findet die richtige Person', code: D + aus('n.findeBeliebteste()'), soll: '3' }, { t: 'Bei Gleichstand gilt die kleinere Nummer', code: netz([[1, 2], [3, 4]], 5) + aus('n.findeBeliebteste()'), soll: '1' }],
      tipps: ['In <code>befreunde</code> trägst du zwei Werte ein, denn die Adjazenzmatrix eines ungerichteten Graphen ist symmetrisch.', 'Für <code>zaehleFreunde</code> genügt eine einzige Zeile der Matrix.', '<code>findeBeliebteste</code> ist eine Suche nach dem Maximum. Merke dir die Nummer der bisher besten Person.'],
      falsch: [['befreunde', '      freunde[b][a] = true;\n', ''], ['befreunde', 'a != b', 'a >= 0'], ['zaehleFreunde', 'int i = 0', 'int i = 1'], ['findeBeliebteste', '>', '>='], ['findeBeliebteste', 'return beste;', 'return zaehleFreunde(beste);']] },
    { titel: 'Eine Runde erzählen', datei: 'Geruecht', braucht: [0], methoden: ['hoertVon', 'erzaehle'], lernt: 'die Ausbreitung in einem Graphen schrittweise simulieren',
      text: '<p>Wer das Gerücht kennt, erzählt es in jeder Runde allen Freunden weiter. Wer Bescheid weiß, steht im Parameter <code>weiss</code>: <code>weiss[3]</code> ist wahr, wenn die Person 3 das Gerücht kennt. Das Attribut <code>netz</code> enthält das Freundesnetz, <code>anzahl</code> die Zahl der Personen.</p><ul><li><code>hoertVon(int person, boolean[] weiss)</code> gibt zurück, ob mindestens ein Freund dieser Person das Gerücht kennt.</li><li><code>erzaehle(boolean[] weiss)</code> rechnet eine Runde und gibt zurück, wer danach Bescheid weiß. Das sind alle, die es schon wussten, und alle, die es gerade gehört haben. <code>weiss</code> selbst bleibt unverändert.</li></ul><p>Manche Personen sind aufgeklärt: Sie glauben das Gerücht nicht und erzählen es nicht weiter. Ist <code>aufgeklaert[i]</code> wahr, erfährt die Person i in dieser Runde nichts Neues.</p>',
      punkte: [{ t: 'hoertVon erkennt einen Freund, der es weiß', code: R1 + wissen([3]) + aus('g.hoertVon(6, w)') + '\n' + aus('g.hoertVon(2, w)'), soll: 'true\ntrue' }, { t: 'hoertVon achtet auf Freundschaften', code: R1 + wissen([3]) + aus('g.hoertVon(1, w)') + '\n' + aus('g.hoertVon(8, w)'), soll: 'false\nfalse' }, { t: 'Nach einer Runde wissen es auch die Freunde', code: R1 + wissen([3]) + LISTE, soll: naechste([3]) }, { t: 'In einer Runde geht es nur einen Schritt weiter', code: R1 + wissen([0]) + LISTE, soll: naechste([0]) }, { t: 'Mehrere Personen erzählen gleichzeitig', code: R1 + wissen([1, 7]) + LISTE, soll: naechste([1, 7]) }, { t: 'weiss bleibt unverändert', code: R1 + wissen([0]) + 'boolean[] x = g.erzaehle(w);\n' + aus('w[1]') + '\n' + aus('x[1]'), soll: 'false\ntrue' }, { t: 'Aufgeklärte erfahren nichts Neues', code: R1 + 'g.klaereAuf(4);\n' + wissen([3]) + LISTE, soll: naechste([3], [4]) }],
      tipps: ['In <code>hoertVon</code> gehst du alle Personen durch. Zwei Bedingungen müssen gelten: Die andere Person weiß Bescheid, und die beiden sind befreundet.', 'Ob zwei Personen befreundet sind, sagt <code>netz.sindFreunde(a, b)</code>.', 'Lege in <code>erzaehle</code> ein neues Feld für das Ergebnis an. Schreibst du direkt in <code>weiss</code>, läuft das Gerücht in einer Runde zu weit.', 'Wer es schon wusste, weiß es weiterhin. Alle anderen müssen es hören und dürfen nicht aufgeklärt sein.'],
      py: { tipps: [null, 'Ob zwei Personen befreundet sind, sagt <code>self.__netz.sindFreunde(a, b)</code>.', 'Lege in <code>erzaehle</code> eine neue Liste für das Ergebnis an. Schreibst du direkt in <code>weiss</code>, läuft das Gerücht in einer Runde zu weit.'] },
      falsch: [['hoertVon', 'weiss[i] && ', ''], ['hoertVon', ' && netz.sindFreunde(person, i)', ''], ['erzaehle', 'hoertVon(i, weiss)', 'hoertVon(i, neu)'], ['erzaehle', '!aufgeklaert[i] && ', ''], ['erzaehle', '      if (weiss[i]) {\n        neu[i] = true;\n      } else if', '      if']] },
    { titel: 'Runden zählen', datei: 'Geruecht', braucht: [0, 1], methoden: ['zaehle', 'zaehleRunden'], lernt: 'eine Simulation laufen lassen, bis sich nichts mehr ändert',
      text: '<p>Am Anfang kennt nur eine Person das Gerücht. Wie viele Runden dauert es, bis niemand mehr etwas Neues erfährt?</p><ul><li><code>zaehle(boolean[] weiss)</code> gibt zurück, wie viele Personen das Gerücht kennen.</li><li><code>zaehleRunden(int start)</code> beginnt mit der Person <code>start</code> und gibt zurück, in wie vielen Runden mindestens eine Person etwas Neues erfahren hat.</li></ul><p>Nicht immer erreicht das Gerücht alle. Hat die Startperson keine Freunde, ist das Ergebnis 0.</p>',
      punkte: [{ t: 'zaehle stimmt', code: R1 + wissen([0, 4, 8]) + aus('g.zaehle(w)'), soll: '3' }, { t: 'zaehle liefert 0, wenn es niemand weiß', code: R1 + wissen([]) + aus('g.zaehle(w)'), soll: '0' }, { t: 'zaehleRunden stimmt für verschiedene Startpersonen', code: R1 + viele([0, 3, 7], s => `g.zaehleRunden(${s})`), soll: zeilen([0, 3, 7].map(s => Math.max(...X.runden(N, L, s)))) }, { t: 'Ohne Freunde endet das Gerücht sofort', code: netz([[0, 1]], 3) + 'Geruecht g = new Geruecht(n);\n' + aus('g.zaehleRunden(2)'), soll: '0' }, { t: 'Aufgeklärte können das Gerücht stoppen', code: R1 + 'g.klaereAuf(3);\n' + aus('g.zaehleRunden(0)'), soll: String(Math.max(...X.runden(N, L, 0, [3]))) }],
      tipps: ['Lege ein Feld mit Wahrheitswerten an und setze nur die Startperson auf wahr.', 'Du weißt vorher nicht, wie viele Runden es werden. Hier passt eine bedingte Wiederholung.', 'Rechne eine Runde und vergleiche: Wissen es danach mehr Personen als davor? Nur dann zählt die Runde, und es geht weiter.'],
      py: { tipps: ['Lege eine Liste mit Wahrheitswerten an und setze nur die Startperson auf wahr.'] },
      falsch: [['zaehle', 'int i = 0', 'int i = 1'], ['zaehleRunden', 'int runden = 0;', 'int runden = 1;'], ['zaehleRunden', '    weiss[start] = true;\n', ''], ['zaehleRunden', 'zaehle(neu) > zaehle(weiss)', 'zaehle(neu) < anzahl']] },
    { titel: 'Die einflussreichste Person', datei: 'Geruecht', braucht: [0, 1, 2], methoden: ['zaehleNach', 'findeEinflussreichste'], lernt: 'Knoten eines Graphen mit einer Simulation vergleichen',
      text: '<p>Wer bringt ein Gerücht am schnellsten unter die Leute? Viele Freunde helfen, aber nicht immer. Das findest du mit deiner Simulation heraus.</p><ul><li><code>zaehleNach(int start, int runden)</code> gibt zurück, wie viele Personen das Gerücht nach so vielen Runden kennen. Die Startperson zählt mit.</li><li><code>findeEinflussreichste(int runden)</code> gibt die Nummer der Startperson zurück, mit der nach so vielen Runden die meisten Bescheid wissen. Bei Gleichstand gilt die kleinere Nummer.</li></ul>',
      punkte: [{ t: 'Nach null Runden weiß es nur die Startperson', code: R1 + aus('g.zaehleNach(3, 0)'), soll: '1' }, { t: 'zaehleNach beachtet die Zahl der Runden', code: R1 + viele([1, 2, 3], r => `g.zaehleNach(0, ${r})`), soll: zeilen([1, 2, 3].map(r => nach(0, r))) }, { t: 'Zu viele Runden schaden nicht', code: R1 + aus('g.zaehleNach(7, 20)'), soll: '2' }, { t: 'findeEinflussreichste nach einer Runde', code: R1 + aus('g.findeEinflussreichste(1)'), soll: '3' }, { t: 'findeEinflussreichste nach zwei Runden', code: R1 + aus('g.findeEinflussreichste(2)'), soll: '2' }, { t: 'Bei Gleichstand gilt die kleinere Nummer', code: R2 + aus('g.findeEinflussreichste(2)'), soll: '1' }],
      tipps: ['In <code>zaehleNach</code> steht die Zahl der Runden fest. Hier passt eine Zählwiederholung.', 'Ersetze in jeder Runde <code>weiss</code> durch das Ergebnis von <code>erzaehle(weiss)</code>.', '<code>findeEinflussreichste</code> ist wieder eine Suche nach dem Maximum, genau wie <code>findeBeliebteste</code>.'],
      py: { tipps: [null, 'Ersetze in jeder Runde <code>weiss</code> durch das Ergebnis von <code>self.erzaehle(weiss)</code>.'] },
      falsch: [['zaehleNach', 'r < runden', 'r <= runden'], ['zaehleNach', 'weiss = erzaehle(weiss);', 'erzaehle(weiss);'], ['findeEinflussreichste', 'zaehleNach(i, runden) > zaehleNach(beste, runden)', 'netz.zaehleFreunde(i) > netz.zaehleFreunde(beste)'], ['findeEinflussreichste', '>', '>=']] },
    { titel: 'Gezielt aufklären', datei: 'Geruecht', braucht: [0, 1, 2, 3], methoden: ['findeBesteAufklaerung'], lernt: 'alle Möglichkeiten ausprobieren und die beste auswählen',
      text: '<p>Ein Gerücht lässt sich stoppen, wenn die richtigen Personen Bescheid wissen, dass es nicht stimmt. Wen solltest du zuerst aufklären?</p><ul><li><code>findeBesteAufklaerung(int start)</code> probiert der Reihe nach jede Person aus und gibt die Nummer derjenigen zurück, bei der das Gerücht am Ende die wenigsten Personen erreicht. Bei Gleichstand gilt die kleinere Nummer.</li></ul><p>Die Startperson kommt nicht infrage, und wer schon aufgeklärt ist, auch nicht. Nach dem Ausprobieren muss alles wieder sein wie vorher. Dafür gibt es schon die Methoden <code>klaereAuf(int person)</code> und <code>nimmZurueck(int person)</code>.</p>',
      punkte: [{ t: 'Die beste Person wird gefunden (Start 0)', code: R1 + aus('g.findeBesteAufklaerung(0)'), soll: '1' }, { t: 'Die beste Person wird gefunden (Start 5)', code: R1 + aus('g.findeBesteAufklaerung(5)'), soll: '3' }, { t: 'Gezählt wird, wen das Gerücht am Ende erreicht', code: R2 + aus('g.findeBesteAufklaerung(1)'), soll: '2' }, { t: 'Die Startperson kommt nicht infrage', code: netz([[1, 2]], 3) + 'Geruecht g = new Geruecht(n);\n' + aus('g.findeBesteAufklaerung(0)'), soll: '1' }, { t: 'Nach dem Ausprobieren ist niemand aufgeklärt', code: R1 + 'int p = g.findeBesteAufklaerung(0);\n' + aus('g.zaehleNach(0, 9)'), soll: String(nach(0, 9)) }, { t: 'Wer schon aufgeklärt ist, kommt nicht infrage', code: R1 + 'g.klaereAuf(3);\n' + aus('g.findeBesteAufklaerung(5)'), soll: '4' }, { t: 'Wer schon aufgeklärt ist, bleibt es', code: R1 + 'g.klaereAuf(3);\nint p = g.findeBesteAufklaerung(5);\n' + aus('g.zaehleNach(5, 9)'), soll: String(nach(5, 9, [3])) }],
      tipps: ['Du suchst ein Minimum. Merke dir die kleinste Zahl an Erreichten und die Person, die dazu gehört.', 'Für jede Person: aufklären, zählen, zurücknehmen, vergleichen.', 'Nach <code>anzahl</code> Runden ist das Gerücht sicher zu Ende. Damit liefert <code>zaehleNach</code>, wie viele es am Ende erreicht.'],
      py: { tipps: [null, null, 'Nach so vielen Runden, wie es Personen gibt, ist das Gerücht sicher zu Ende. Damit liefert <code>zaehleNach</code>, wie viele es am Ende erreicht.'] },
      falsch: [['findeBesteAufklaerung', '        nimmZurueck(i);\n', ''], ['findeBesteAufklaerung', 'i != start && ', ''], ['findeBesteAufklaerung', ' && !aufgeklaert[i]', ''], ['findeBesteAufklaerung', 'erreicht < wenigste', 'erreicht <= wenigste'], ['findeBesteAufklaerung', 'zaehleNach(start, anzahl)', 'zaehleNach(start, 1)']] }];

  const R = etappen({ dateien: ['Netz', 'Geruecht'], braucht: { Netz: ['Netz'], Geruecht: ['Netz', 'Geruecht'] }, kopf, methoden, leer: { erzaehle: 'new boolean[anzahl]', findeBesteAufklaerung: '-1' }, etappen: E });
  (G.LernLab = G.LernLab || {}).geruecht = R; if (typeof module !== 'undefined') module.exports = R;
})();
