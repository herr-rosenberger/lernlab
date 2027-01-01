// Projekt Geheime Bilder (Informatik 11, Vertiefung): Nachrichten in den letzten Bits der Farbwerte. Aufbau der Angaben: siehe js/etappen.js
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, etappen = (G.LernLab && G.LernLab.etappen) || require('../../../js/etappen.js');
  const methoden = {
    Bits: {
      zerlege: `  public int[] zerlege(int zahl) {
    int[] bits = new int[8];
    for (int i = 7; i >= 0; i--) {
      bits[i] = zahl % 2;
      zahl = zahl / 2;
    }
    return bits;
  }`,
      setzeZusammen: `  public int setzeZusammen(int[] bits) {
    int zahl = 0;
    for (int i = 0; i < 8; i++) {
      zahl = zahl * 2 + bits[i];
    }
    return zahl;
  }`,
      gibLetztesBit: `  public int gibLetztesBit(int wert) {
    return wert % 2;
  }`,
      setzeLetztesBit: `  public int setzeLetztesBit(int wert, int bit) {
    return wert - wert % 2 + bit;
  }` },
    Versteck: {
      schreibeZahl: `  public void schreibeZahl(int[] farben, int start, int zahl) {
    int[] b = bits.zerlege(zahl);
    for (int i = 0; i < 8; i++) {
      farben[start + i] = bits.setzeLetztesBit(farben[start + i], b[i]);
    }
  }`,
      verstecke: `  public void verstecke(int[] farben, String text) {
    for (int i = 0; i < text.length(); i++) {
      schreibeZahl(farben, 8 * i, (int) text.charAt(i));
    }
    schreibeZahl(farben, 8 * text.length(), 0);
  }`,
      liesZahl: `  public int liesZahl(int[] farben, int start) {
    int[] b = new int[8];
    for (int i = 0; i < 8; i++) {
      b[i] = bits.gibLetztesBit(farben[start + i]);
    }
    return bits.setzeZusammen(b);
  }`,
      lies: `  public String lies(int[] farben) {
    String text = "";
    int start = 0;
    boolean ende = false;
    while (!ende && start + 8 <= farben.length) {
      int zahl = liesZahl(farben, start);
      if (zahl == 0) {
        ende = true;
      } else {
        text = text + (char) zahl;
      }
      start = start + 8;
    }
    return text;
  }` },
    Vigenere: {
      verschiebe: `  public char verschiebe(char zeichen, int um) {
    if (zeichen >= 'A' && zeichen <= 'Z') {
      int nummer = (zeichen - 'A' + um + 26) % 26;
      return (char) ('A' + nummer);
    }
    return zeichen;
  }`,
      verschluessele: `  public String verschluessele(String text, String schluessel) {
    String geheim = "";
    for (int i = 0; i < text.length(); i++) {
      int um = schluessel.charAt(i % schluessel.length()) - 'A';
      geheim = geheim + verschiebe(text.charAt(i), um);
    }
    return geheim;
  }`,
      entschluessele: `  public String entschluessele(String text, String schluessel) {
    String klar = "";
    for (int i = 0; i < text.length(); i++) {
      int um = schluessel.charAt(i % schluessel.length()) - 'A';
      klar = klar + verschiebe(text.charAt(i), -um);
    }
    return klar;
  }` } };
  const kopf = { Bits: '', Versteck: '  private Bits bits;\n\n  public Versteck(Bits bits) {\n    this.bits = bits;\n  }\n\n', Vigenere: '' };

  const aus = s => `System.out.println(${s});`, feld = (n, l) => `int[] ${n} = {${l.join(', ')}};\n`, zeige = n => `for (int i = 0; i < ${n}.length; i++) {\n  ${aus(n + '[i]')}\n}`, B = 'Bits b = new Bits();\n', V = B + 'Versteck v = new Versteck(b);\n', G0 = 'Vigenere g = new Vigenere();\n';
  const bit8 = z => [...Array(8).keys()].map(i => z >> (7 - i) & 1), setze = (f, text) => { const o = [...f]; [...[...text].map(c => c.charCodeAt(0)), 0].forEach((z, k) => bit8(z).forEach((b, i) => { o[8 * k + i] = o[8 * k + i] & ~1 | b; })); return o; };
  const F8 = [200, 201, 90, 91, 0, 255, 17, 18], F32 = Array.from({ length: 32 }, (_, i) => (i * 37 + 120) % 256), F10 = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  const mitZ = (f, s, z) => f.map((w, i) => i >= s && i < s + 8 ? w & ~1 | bit8(z)[i - s] : w), zeilen = l => l.join('\n'), LANG = [...F32, ...F32.map(x => (x + 51) % 256)];

  const E = [
    { titel: 'Zahlen in Bits zerlegen', datei: 'Bits', braucht: [], methoden: ['zerlege', 'setzeZusammen'], lernt: 'zwischen Dezimalzahl und Binärzahl umrechnen',
      text: '<p>Eine Nachricht besteht aus Zeichen, und jedes Zeichen hat im Zeichensatz eine Nummer. Das A hat zum Beispiel die Nummer 65. Diese Nummer zerlegst du in acht Bits.</p><p class="gb-bits">65 = <b>0 1 0 0 0 0 0 1</b></p><ul><li><code>zerlege(int zahl)</code> gibt die acht Bits einer Zahl von 0 bis 255 zurück. An der Stelle 0 steht das Bit ganz links.</li><li><code>setzeZusammen(int[] bits)</code> macht daraus wieder die Zahl.</li></ul>',
      punkte: [{ t: 'zerlege liefert die Bits von 65', code: B + 'int[] x = b.zerlege(65);\n' + zeige('x'), soll: zeilen(bit8(65)) }, { t: 'zerlege klappt auch mit der 0 und der 255', code: B + 'int[] x = b.zerlege(0);\nint[] y = b.zerlege(255);\n' + aus('x.length') + '\n' + aus('x[0] + x[7]') + '\n' + aus('y[0] + y[3] + y[7]'), soll: '8\n0\n3' }, { t: 'Die Reihenfolge stimmt', code: B + 'int[] x = b.zerlege(6);\n' + zeige('x'), soll: zeilen(bit8(6)) }, { t: 'setzeZusammen liefert die Zahl', code: B + feld('x', bit8(202)) + aus('b.setzeZusammen(x)'), soll: '202' }, { t: 'Zerlegen und Zusammensetzen heben sich auf', code: B + aus('b.setzeZusammen(b.zerlege(171))') + '\n' + aus('b.setzeZusammen(b.zerlege(8))'), soll: '171\n8' }],
      tipps: ['Teile die Zahl immer wieder durch 2. Der Rest (<code>zahl % 2</code>) ist jedes Mal ein Bit. Das erste gehört ganz nach rechts.', 'Beginne in <code>zerlege</code> deshalb bei der Stelle 7 und gehe rückwärts bis 0.', 'In <code>setzeZusammen</code> gehst du von links nach rechts: Verdopple die bisherige Zahl und addiere das nächste Bit.'],
      falsch: [['zerlege', 'bits[i] = zahl % 2;', 'bits[7 - i] = zahl % 2;'], ['zerlege', 'i >= 0', 'i > 0'], ['setzeZusammen', 'zahl * 2 + bits[i]', 'zahl + 2 * bits[i]'], ['setzeZusammen', 'i < 8', 'i < 7']] },
    { titel: 'Das letzte Bit ändern', datei: 'Bits', braucht: [], methoden: ['gibLetztesBit', 'setzeLetztesBit'], lernt: 'einen Farbwert so ändern, dass es niemand sieht',
      text: '<p>Jeder Bildpunkt hat drei Farbwerte von 0 bis 255: Rot, Grün und Blau. Das letzte Bit eines Farbwerts entscheidet nur darüber, ob er gerade oder ungerade ist. Ändert es sich, sieht die Farbe für uns gleich aus:</p>@FARBEN@<ul><li><code>gibLetztesBit(int wert)</code> gibt das letzte Bit zurück, also 0 oder 1.</li><li><code>setzeLetztesBit(int wert, int bit)</code> gibt den Farbwert zurück, bei dem nur das letzte Bit ersetzt ist. Aus 200 und dem Bit 1 wird 201.</li></ul>',
      punkte: [{ t: 'gibLetztesBit erkennt gerade und ungerade Werte', code: B + aus('b.gibLetztesBit(200)') + '\n' + aus('b.gibLetztesBit(37)'), soll: '0\n1' }, { t: 'setzeLetztesBit macht aus 200 die 201', code: B + aus('b.setzeLetztesBit(200, 1)'), soll: '201' }, { t: 'setzeLetztesBit macht aus 37 die 36', code: B + aus('b.setzeLetztesBit(37, 0)'), soll: '36' }, { t: 'Steht das Bit schon richtig, bleibt der Wert gleich', code: B + aus('b.setzeLetztesBit(200, 0)') + '\n' + aus('b.setzeLetztesBit(37, 1)'), soll: '200\n37' }, { t: 'Der Wert bleibt zwischen 0 und 255', code: B + aus('b.setzeLetztesBit(255, 1)') + '\n' + aus('b.setzeLetztesBit(0, 0)'), soll: '255\n0' }],
      tipps: ['Eine gerade Zahl endet binär auf 0, eine ungerade auf 1. Das prüfst du mit <code>wert % 2</code>.', 'Ziehe in <code>setzeLetztesBit</code> zuerst das alte letzte Bit ab. Dann addierst du das neue.'],
      falsch: [['gibLetztesBit', 'wert % 2', 'wert / 128'], ['setzeLetztesBit', 'wert - wert % 2 + bit', 'wert + bit'], ['setzeLetztesBit', 'wert - wert % 2 + bit', 'wert - wert % 2'], ['setzeLetztesBit', 'wert - wert % 2 + bit', 'wert - bit']] },
    { titel: 'Text verstecken', datei: 'Versteck', braucht: [0, 1], methoden: ['schreibeZahl', 'verstecke'], lernt: 'eine Nachricht auf viele Farbwerte verteilen',
      text: '<p>Alle Farbwerte des Bilds stehen hintereinander im Parameter <code>farben</code>. Für ein Zeichen brauchst du acht Farbwerte, in jeden kommt ein Bit. Das Attribut <code>bits</code> enthält ein Objekt deiner Klasse <code>Bits</code>.</p><ul><li><code>schreibeZahl(int[] farben, int start, int zahl)</code> schreibt die acht Bits der Zahl in die letzten Bits der acht Farbwerte ab der Stelle <code>start</code>.</li><li><code>verstecke(int[] farben, String text)</code> schreibt alle Zeichen hintereinander, das erste ab der Stelle 0, das zweite ab der Stelle 8. Nach dem letzten Zeichen folgt die Zahl 0. Sie markiert das Ende.</li></ul><p>Verändert werden die Farbwerte direkt in <code>farben</code>. Du darfst davon ausgehen, dass es genug Farbwerte gibt.</p>',
      punkte: [{ t: 'schreibeZahl versteckt eine Zahl in acht Farbwerten', code: V + feld('farben', F8) + 'v.schreibeZahl(farben, 0, 65);\n' + zeige('farben'), soll: zeilen(mitZ(F8, 0, 65)) }, { t: 'schreibeZahl beginnt an der richtigen Stelle und lässt den Rest in Ruhe', code: V + feld('farben', F10) + 'v.schreibeZahl(farben, 2, 178);\n' + zeige('farben'), soll: zeilen(mitZ(F10, 2, 178)) }, { t: 'verstecke schreibt alle Zeichen und danach das Ende', code: V + feld('farben', F32) + 'v.verstecke(farben, "Ja");\n' + zeige('farben'), soll: zeilen(setze(F32, 'Ja')) }, { t: 'Ein leerer Text besteht nur aus dem Ende', code: V + feld('farben', F10) + 'v.verstecke(farben, "");\n' + zeige('farben'), soll: zeilen(setze(F10, '')) }],
      tipps: ['Zerlege die Zahl in <code>schreibeZahl</code> mit <code>bits.zerlege(zahl)</code>. Dann gehst du die acht Bits durch.', 'Das Bit mit der Nummer i gehört in den Farbwert an der Stelle <code>start + i</code>. Den neuen Wert liefert <code>bits.setzeLetztesBit(...)</code>.', 'In <code>verstecke</code> beginnt das Zeichen mit der Nummer i bei der Stelle <code>8 * i</code>. Die Nummer des Zeichens im Zeichensatz bekommst du mit <code>(int) text.charAt(i)</code>.'],
      py: { tipps: ['Zerlege die Zahl in <code>schreibeZahl</code> mit <code>self.__bits.zerlege(zahl)</code>. Dann gehst du die acht Bits durch.', 'Das Bit mit der Nummer i gehört in den Farbwert an der Stelle <code>start + i</code>. Den neuen Wert liefert <code>self.__bits.setzeLetztesBit(...)</code>.', 'In <code>verstecke</code> beginnt das Zeichen mit der Nummer i bei der Stelle <code>8 * i</code>. Die Nummer des Zeichens im Zeichensatz bekommst du mit <code>ord(text[i])</code>.'] },
      falsch: [['schreibeZahl', 'farben[start + i] = bits.setzeLetztesBit(farben[start + i], b[i]);', 'farben[i] = bits.setzeLetztesBit(farben[i], b[i]);'], ['schreibeZahl', 'i < 8', 'i < 7'], ['schreibeZahl', 'bits.setzeLetztesBit(farben[start + i], b[i])', 'b[i]'], ['verstecke', '    schreibeZahl(farben, 8 * text.length(), 0);\n', ''], ['verstecke', '8 * i', 'i']] },
    { titel: 'Text auslesen', datei: 'Versteck', braucht: [0, 1], methoden: ['liesZahl', 'lies'], lernt: 'die Nachricht aus den Farbwerten zurückholen',
      text: '<p>Jetzt der umgekehrte Weg. Auch hier hilft dir das Attribut <code>bits</code>.</p><ul><li><code>liesZahl(int[] farben, int start)</code> sammelt die letzten Bits von acht Farbwerten ab der Stelle <code>start</code> und gibt die Zahl zurück, die sie ergeben.</li><li><code>lies(int[] farben)</code> liest Zeichen für Zeichen, bis die Zahl 0 kommt, und gibt den Text zurück. Die 0 gehört nicht zum Text.</li></ul><p>Achtung: In einem Bild ohne Nachricht kommt vielleicht nie eine 0. Dann muss deine Methode aufhören, sobald weniger als acht Farbwerte übrig sind.</p>',
      punkte: [{ t: 'liesZahl setzt die Zahl zusammen', code: V + feld('farben', mitZ(F8, 0, 77)) + aus('v.liesZahl(farben, 0)'), soll: '77' }, { t: 'liesZahl beginnt an der richtigen Stelle', code: V + feld('farben', mitZ(F10, 2, 178)) + aus('v.liesZahl(farben, 2)'), soll: '178' }, { t: 'lies findet die Nachricht und hört am Ende auf', code: V + feld('farben', setze(LANG, 'Hallo')) + aus('v.lies(farben)') + '\n' + aus('v.lies(farben).length()'), soll: 'Hallo\n5' }, { t: 'lies erkennt eine leere Nachricht', code: V + feld('farben', setze(F32, '')) + aus('v.lies(farben).length()'), soll: '0' }, { t: 'lies hört auch ohne Endezeichen auf', code: V + feld('farben', mitZ(mitZ(F32, 0, 79), 8, 75).slice(0, 19)) + aus('v.lies(farben)'), soll: 'OK' }],
      tipps: ['Sammle in <code>liesZahl</code> acht Bits und gib sie an <code>bits.setzeZusammen(...)</code> weiter.', 'In <code>lies</code> weißt du vorher nicht, wie viele Zeichen kommen. Hier passt eine bedingte Wiederholung.', 'Die Wiederholung läuft, solange noch kein Ende kam und noch acht Farbwerte übrig sind. Merke dir das Ende in einer Variablen.', 'Aus der Zahl wird mit <code>(char) zahl</code> wieder ein Zeichen.'],
      py: { tipps: ['Sammle in <code>liesZahl</code> acht Bits und gib sie an <code>self.__bits.setzeZusammen(...)</code> weiter.', null, null, 'Aus der Zahl wird mit <code>chr(zahl)</code> wieder ein Zeichen.'] },
      falsch: [['liesZahl', 'farben[start + i]', 'farben[i]'], ['liesZahl', 'bits.gibLetztesBit(farben[start + i])', 'farben[start + i]'], ['lies', 'start + 8 <= farben.length', 'start < farben.length'], ['lies', 'start + 8 <= farben.length', 'start + 16 <= farben.length'], ['lies', '(char) zahl', 'zahl']] },
    { titel: 'Vorher verschlüsseln', datei: 'Vigenere', braucht: [], methoden: ['verschiebe', 'verschluessele', 'entschluessele'], lernt: 'Verstecken und Verschlüsseln verbinden',
      text: '<p>Wer von dem Versteck weiß, kann die Nachricht lesen. Sicherer wird es, wenn du sie vorher mit Vigenère verschlüsselst. Der Schlüssel besteht nur aus Großbuchstaben: A verschiebt um 0, B um 1, C um 2.</p><ul><li><code>verschiebe(char zeichen, int um)</code> verschiebt einen Großbuchstaben im Alphabet, nach Z geht es bei A weiter. Auch negative Verschiebungen bis −25 sind möglich. Alle anderen Zeichen bleiben gleich.</li><li><code>verschluessele(String text, String schluessel)</code> und <code>entschluessele(String text, String schluessel)</code> wandeln einen ganzen Text um. Zum Zeichen an der Stelle i gehört der Schlüsselbuchstabe an der Stelle i, nach dem letzten geht es wieder von vorn los. Auch Leerzeichen zählen dabei mit.</li></ul>',
      punkte: [{ t: 'verschiebe geht im Alphabet weiter', code: G0 + aus("g.verschiebe('D', 3)") + '\n' + aus("g.verschiebe('Y', 4)"), soll: 'G\nC' }, { t: 'verschiebe kann auch rückwärts', code: G0 + aus("g.verschiebe('G', -3)") + '\n' + aus("g.verschiebe('B', -25)"), soll: 'D\nC' }, { t: 'Andere Zeichen bleiben gleich', code: G0 + aus("g.verschiebe('!', 5)") + '\n' + aus("g.verschiebe('a', 5)"), soll: '!\na' }, { t: 'verschluessele benutzt den Schlüssel reihum', code: G0 + aus('g.verschluessele("HALLO", "BAC")'), soll: 'IANMO' }, { t: 'Leerzeichen zählen beim Schlüssel mit', code: G0 + aus('g.verschluessele("UM 8 UHR", "ABC")'), soll: '@VIG@' }, { t: 'entschluessele macht alles rückgängig', code: G0 + aus('g.entschluessele("IANMO", "BAC")') + '\n' + aus('g.entschluessele(g.verschluessele("TREFFEN UM 9", "ZEBRA"), "ZEBRA")'), soll: 'HALLO\nTREFFEN UM 9' }],
      tipps: ["Der Abstand eines Buchstabens vom A ist <code>zeichen - 'A'</code>. Addiere die Verschiebung und nimm den Rest beim Teilen durch 26.", 'Bei negativen Zahlen macht der Rest Ärger. Addiere vorher 26, dann ist die Zahl nie negativ.', 'Den passenden Schlüsselbuchstaben findest du mit dem Rest: <code>i % schluessel.length()</code>.', '<code>entschluessele</code> ist fast gleich wie <code>verschluessele</code>. Nur die Verschiebung ist negativ.'],
      py: { tipps: ['Der Abstand eines Buchstabens vom A ist <code>ord(zeichen) - ord("A")</code>. Addiere die Verschiebung und nimm den Rest beim Teilen durch 26.', 'In Python ist der Rest beim Teilen durch 26 nie negativ. Deshalb klappt <code>% 26</code> auch rückwärts.'] },
      falsch: [['verschiebe', ' % 26;', ';'], ['verschiebe', "zeichen >= 'A' && zeichen <= 'Z'", "zeichen >= 'A'"], ['verschiebe', ' + um + 26)', ' + um)', true], ['verschluessele', 'i % schluessel.length()', '0'], ['entschluessele', '-um', 'um']] }];
  { const vig = (t, k) => [...t].map((c, i) => c >= 'A' && c <= 'Z' ? String.fromCharCode(65 + (c.charCodeAt(0) - 65 + k.charCodeAt(i % k.length) - 65) % 26) : c).join(''); E[4].punkte[4].soll = vig('UM 8 UHR', 'ABC'); }

  const R = etappen({ dateien: ['Bits', 'Versteck', 'Vigenere'], braucht: { Bits: ['Bits'], Versteck: ['Bits', 'Versteck'], Vigenere: ['Vigenere'] }, kopf, methoden, leer: { zerlege: 'new int[8]', verschiebe: 'zeichen' }, etappen: E });
  (G.LernLab = G.LernLab || {}).geheimebilder = R; if (typeof module !== 'undefined') module.exports = R;
})();
