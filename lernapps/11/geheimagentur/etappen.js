// Projekt Geheimagentur (Informatik 11): Etappen, Vorlagen, Prüfpunkte, Musterlösungen, Funksprüche und Karte. Läuft im Browser und in Node.
// Zwei Umfänge: 'alles' (Klassen Alphabet, Caesar, Vigenere) und 'caesar' (Alphabet ist fertig vorgegeben und nur über seine Klassenkarte bekannt, Vigenère entfällt).
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, PG = (G.LernLab && G.LernLab.prog) || require('../../../js/prog.js'), X = (G.LernLab && G.LernLab.graph) || require('../../../js/graph.js'), K = (G.LernLab && G.LernLab.krypto) || require('../../../js/krypto.js'), { J, py } = PG, DATEIEN = ['Alphabet', 'Caesar', 'Vigenere', 'Pruefziffer'];
  // Dateien, die eine Klasse zum Laufen braucht
  const BRAUCHT = { Alphabet: ['Alphabet'], Caesar: ['Alphabet', 'Caesar'], Vigenere: ['Alphabet', 'Caesar', 'Vigenere'], Pruefziffer: ['Pruefziffer'] };

  // ---------- Methoden ----------
  const M = {
    Alphabet: {
      istBuchstabe: `  public boolean istBuchstabe(char c) {\n    return c >= 'A' && c <= 'Z';\n  }`,
      gibNummer: `  public int gibNummer(char c) {\n    return c - 'A';\n  }`,
      gibZeichen: `  public char gibZeichen(int nummer) {\n    return (char) ('A' + nummer);\n  }` },
    Caesar: {
      verschiebe: `  public char verschiebe(char c, int schluessel) {
    if (alphabet.istBuchstabe(c)) {
      int nummer = (alphabet.gibNummer(c) + schluessel) % 26;
      return alphabet.gibZeichen(nummer);
    }
    return c;
  }`,
      verschluessle: `  public String verschluessle(String text, int schluessel) {
    String ergebnis = "";
    for (int i = 0; i < text.length(); i++) {
      ergebnis = ergebnis + verschiebe(text.charAt(i), schluessel);
    }
    return ergebnis;
  }`,
      entschluessle: `  public String entschluessle(String geheim, int schluessel) {\n    return verschluessle(geheim, 26 - schluessel);\n  }`,
      druckeAlle: `  public void druckeAlle(String geheim) {
    for (int k = 0; k < 26; k++) {
      System.out.println(k + ": " + entschluessle(geheim, k));
    }
  }`,
      beginntMit: `  private boolean beginntMit(String text, String anfang) {
    if (text.length() < anfang.length()) {
      return false;
    }
    for (int i = 0; i < anfang.length(); i++) {
      if (text.charAt(i) != anfang.charAt(i)) {
        return false;
      }
    }
    return true;
  }`,
      findeSchluessel: `  public int findeSchluessel(String geheim, String anfang) {
    for (int k = 0; k < 26; k++) {
      if (beginntMit(entschluessle(geheim, k), anfang)) {
        return k;
      }
    }
    return -1;
  }`,
      zaehle: `  public int zaehle(String text, char zeichen) {
    int anzahl = 0;
    for (int i = 0; i < text.length(); i++) {
      if (text.charAt(i) == zeichen) {
        anzahl = anzahl + 1;
      }
    }
    return anzahl;
  }`,
      haeufigster: `  public char haeufigster(String text) {
    char bester = 'A';
    for (int n = 1; n < 26; n++) {
      char c = alphabet.gibZeichen(n);
      if (zaehle(text, c) > zaehle(text, bester)) {
        bester = c;
      }
    }
    return bester;
  }`,
      errateSchluessel: `  public int errateSchluessel(String geheim) {\n    return (alphabet.gibNummer(haeufigster(geheim)) - 4 + 26) % 26;\n  }` },
    Vigenere: Object.fromEntries([['verschluessle', 'text', 'k'], ['entschluessle', 'geheim', '26 - k']].map(([n, t, k]) => [n, `  public String ${n}(String ${t}, String wort) {
    String ergebnis = "";
    int j = 0;
    for (int i = 0; i < ${t}.length(); i++) {
      char c = ${t}.charAt(i);
      if (alphabet.istBuchstabe(c)) {
        int k = alphabet.gibNummer(wort.charAt(j % wort.length()));
        ergebnis = ergebnis + caesar.verschiebe(c, ${k});
        j = j + 1;
      } else {
        ergebnis = ergebnis + c;
      }
    }
    return ergebnis;
  }`])),
    Pruefziffer: {
      berechne: `  public int berechne(String ziffern) {
    int summe = 0;
    for (int i = 0; i < 12; i++) {
      int z = ziffern.charAt(i) - '0';
      if (i % 2 == 0) {
        summe = summe + z;
      } else {
        summe = summe + 3 * z;
      }
    }
    return (10 - summe % 10) % 10;
  }`,
      istGueltig: `  public boolean istGueltig(String gtin) {\n    return berechne(gtin) == gtin.charAt(12) - '0';\n  }` } };
  const KOPF = { Alphabet: '', Caesar: '  private Alphabet alphabet;\n\n  public Caesar(Alphabet alphabet) {\n    this.alphabet = alphabet;\n  }\n\n', Vigenere: '  private Alphabet alphabet;\n  private Caesar caesar;\n\n  public Vigenere(Alphabet alphabet) {\n    this.alphabet = alphabet;\n    caesar = new Caesar(alphabet);\n  }\n\n', Pruefziffer: '' };
  const klasse = (n, l) => `public class ${n} {\n${KOPF[n]}${l.join('\n\n')}\n}`, leer = (kopf, was, r) => `  public ${kopf} {\n    // ${was}${r ? `\n    return ${r};` : ''}\n  }`;
  const VORLAGE = {
    Alphabet: klasse('Alphabet', [leer('boolean istBuchstabe(char c)', 'Liegt c zwischen A und Z?', 'false'), leer('int gibNummer(char c)', 'A hat die Nummer 0, Z die Nummer 25.', '0'), leer('char gibZeichen(int nummer)', 'Umkehrung von gibNummer', "'?'")]),
    Caesar: klasse('Caesar', [leer('char verschiebe(char c, int schluessel)', 'Etappe Caesar', 'c'), leer('String verschluessle(String text, int schluessel)', 'Etappe Caesar', '""'), leer('String entschluessle(String geheim, int schluessel)', 'Etappe Caesar', '""'), leer('void druckeAlle(String geheim)', 'Etappe Brute Force'), leer('int findeSchluessel(String geheim, String anfang)', 'Etappe Brute Force', '-1')]),
    Vigenere: klasse('Vigenere', [leer('String verschluessle(String text, String wort)', 'Etappe Vigenère', '""'), leer('String entschluessle(String geheim, String wort)', 'Etappe Vigenère', '""')]),
    Pruefziffer: klasse('Pruefziffer', [leer('int berechne(String ziffern)', 'Zusatz Prüfziffer', '0'), leer('boolean istGueltig(String gtin)', 'Zusatz Prüfziffer', 'false')]) };
  const VOLL = Object.fromEntries(DATEIEN.map(d => [d, klasse(d, Object.values(M[d]))]));

  // ---------- Klassenkarte von Alphabet ----------
  const KLASSE = { n: 'Alphabet', attr: [], kon: ['Alphabet()', 'erzeugt ein Alphabet mit den Großbuchstaben A bis Z'], meth: [{ n: 'istBuchstabe', typ: 'boolean', ps: [{ n: 'c', typ: 'char' }], t: 'Ist dieses Zeichen ein Großbuchstabe von A bis Z? Leerzeichen, Ziffern und Satzzeichen sind keine.' }, { n: 'gibNummer', typ: 'int', ps: [{ n: 'c', typ: 'char' }], t: 'Nummer eines Buchstabens: A hat 0, B hat 1, Z hat 25' }, { n: 'gibZeichen', typ: 'char', ps: [{ n: 'nummer', typ: 'int' }], t: 'Buchstabe zu einer Nummer von 0 bis 25' }] };

  // ---------- Etappen ----------
  const aus = s => `System.out.println(${s});`, AA = 'Alphabet a = new Alphabet();\n', CC = 'Alphabet a = new Alphabet();\nCaesar c = new Caesar(a);\n', VV = 'Alphabet a = new Alphabet();\nVigenere v = new Vigenere(a);\n', PP = 'Pruefziffer p = new Pruefziffer();\n';
  const LANG = 'DER CHEF ERWARTET EUCH ALLE HEUTE NACHT BEIM LEUCHTTURM DER PERLENINSEL. NEHMT DIE SCHNELLEN BOOTE UND REDET MIT KEINEM MENSCHEN.';
  const E = [
    { titel: 'Alphabet', datei: 'Alphabet', braucht: [], methoden: ['istBuchstabe', 'gibNummer', 'gibZeichen'], lernt: 'Codierung von Zeichen, Rechnen mit Zeichen',
      text: "<p>Zum Verschlüsseln muss man mit Buchstaben rechnen. Das geht, weil der Computer jedes Zeichen als Nummer speichert. Im Alphabet liegen diese Nummern direkt hintereinander: <code>'A'</code> hat 65, <code>'B'</code> hat 66.</p><p>Ziehst du zwei Zeichen voneinander ab, rechnet Java mit ihren Nummern: <code>'D' - 'A'</code> ergibt 3. Umgekehrt macht <code>(char)</code> aus einer Nummer wieder ein Zeichen: <code>(char) ('A' + 3)</code> ist <code>'D'</code>.</p><ul><li><code>istBuchstabe(char c)</code> gibt zurück, ob <code>c</code> ein Großbuchstabe von A bis Z ist.</li><li><code>gibNummer(char c)</code> gibt die Nummer im Alphabet zurück. A hat die Nummer 0, Z die Nummer 25.</li><li><code>gibZeichen(int nummer)</code> gibt den Buchstaben zu einer Nummer von 0 bis 25 zurück.</li></ul>",
      punkte: [{ t: 'istBuchstabe erkennt A, M und Z', code: AA + aus("a.istBuchstabe('A') + \" \" + a.istBuchstabe('M') + \" \" + a.istBuchstabe('Z')"), soll: 'true true true' }, { t: 'Leerzeichen, Ziffern und Kleinbuchstaben sind keine Großbuchstaben', code: AA + aus("a.istBuchstabe(' ') + \" \" + a.istBuchstabe('7') + \" \" + a.istBuchstabe('k') + \" \" + a.istBuchstabe('[')"), soll: 'false false false false' }, { t: 'gibNummer zählt von 0 bis 25', code: AA + aus("a.gibNummer('A') + \" \" + a.gibNummer('D') + \" \" + a.gibNummer('Z')"), soll: '0 3 25' }, { t: 'gibZeichen liefert den Buchstaben zur Nummer', code: AA + aus('a.gibZeichen(0)') + '\n' + aus('a.gibZeichen(10)') + '\n' + aus('a.gibZeichen(25)'), soll: 'A\nK\nZ' }, { t: 'gibZeichen macht gibNummer rückgängig', code: AA + aus("a.gibZeichen(a.gibNummer('Q'))"), soll: 'Q' }],
      tipps: ["Zeichen lassen sich mit <code>&lt;=</code> und <code>&gt;=</code> vergleichen. Verbinde zwei Vergleiche mit <code>&amp;&amp;</code>.", "Wie weit ist <code>c</code> von <code>'A'</code> entfernt? Das ist eine einfache Differenz.", "Zähle die Nummer zu <code>'A'</code> dazu. Vergiss die Klammern nicht: <code>(char) ('A' + nummer)</code>"],
      py: { text: "<p>Zum Verschlüsseln muss man mit Buchstaben rechnen. Das geht, weil der Computer jedes Zeichen als Nummer speichert. Im Alphabet liegen diese Nummern direkt hintereinander.</p><p>In Python liefert <code>ord</code> die Nummer eines Zeichens: <code>ord(\"A\")</code> ist 65, <code>ord(\"B\")</code> ist 66. Die Differenz <code>ord(\"D\") - ord(\"A\")</code> ergibt also 3. Umgekehrt macht <code>chr</code> aus einer Nummer wieder ein Zeichen: <code>chr(ord(\"A\") + 3)</code> ist <code>\"D\"</code>.</p><ul><li><code>istBuchstabe(c)</code> gibt zurück, ob <code>c</code> ein Großbuchstabe von A bis Z ist.</li><li><code>gibNummer(c)</code> gibt die Nummer im Alphabet zurück. A hat die Nummer 0, Z die Nummer 25.</li><li><code>gibZeichen(nummer)</code> gibt den Buchstaben zu einer Nummer von 0 bis 25 zurück.</li></ul>",
        tipps: ['Zeichen lassen sich mit <code>&lt;=</code> und <code>&gt;=</code> vergleichen. Verbinde zwei Vergleiche mit <code>and</code>.', 'Wie weit ist <code>c</code> von <code>"A"</code> entfernt? Bilde die Differenz der beiden Nummern mit <code>ord</code>.', 'Zähle die Nummer zu <code>ord("A")</code> dazu und wandle das Ergebnis mit <code>chr</code> um.'] },
      falsch: [['istBuchstabe', "c >= 'A' && c <= 'Z'", "c >= 'A'"], ['istBuchstabe', "c <= 'Z'", "c < 'Z'"], ['gibNummer', "c - 'A'", "c - 'A' + 1"], ['gibZeichen', "'A' + nummer", "'B' + nummer"]] },
    { titel: 'Caesar', datei: 'Caesar', braucht: [0], methoden: ['verschiebe', 'verschluessle', 'entschluessle'], lernt: 'ein symmetrisches Verfahren implementieren',
      text: '<p>Beim Caesar-Verfahren wird jeder Buchstabe um den Schlüssel verschoben. Nach Z geht es bei A weiter. Der Schlüssel ist eine Zahl von 0 bis 25. Die Klasse <code>Caesar</code> kennt ein Objekt <code>alphabet</code> und benutzt dessen Methoden aus der Klassenkarte.</p><ul><li><code>verschiebe(char c, int schluessel)</code> gibt den verschobenen Buchstaben zurück. Alle anderen Zeichen, zum Beispiel Leerzeichen, kommen unverändert zurück.</li><li><code>verschluessle(String text, int schluessel)</code> verschiebt jedes Zeichen des Textes und gibt den Geheimtext zurück.</li><li><code>entschluessle(String geheim, int schluessel)</code> macht das Verschlüsseln rückgängig. Der Schlüssel ist derselbe.</li></ul><p>Der Rest bei Division durch 26 bringt dich zurück an den Anfang des Alphabets: 27 % 26 ist 1.</p>',
      punkte: [{ t: 'verschiebe verschiebt um den Schlüssel', code: CC + aus("c.verschiebe('A', 3)") + '\n' + aus("c.verschiebe('M', 5)"), soll: 'D\nR' }, { t: 'Nach Z geht es bei A weiter', code: CC + aus("c.verschiebe('Z', 1)") + '\n' + aus("c.verschiebe('X', 5)"), soll: 'A\nC' }, { t: 'Andere Zeichen bleiben, wie sie sind', code: CC + aus("c.verschiebe('!', 4)") + '\n' + aus("c.verschiebe('7', 4)"), soll: '!\n7' }, { t: 'verschluessle bearbeitet den ganzen Text', code: CC + aus('c.verschluessle("PIKACHU", 3)'), soll: 'SLNDFKX' }, { t: 'Leerzeichen und Satzzeichen bleiben erhalten', code: CC + aus('c.verschluessle("ZUM ZOO!", 2)'), soll: 'BWO BQQ!' }, { t: 'entschluessle macht das Verschlüsseln rückgängig', code: CC + aus('c.entschluessle("SLNDFKX", 3)') + '\n' + aus('c.entschluessle("BWO BQQ!", 2)'), soll: 'PIKACHU\nZUM ZOO!' }, { t: 'Auch die Schlüssel 0 und 25 funktionieren', code: CC + aus('c.entschluessle(c.verschluessle("GLUMANDA", 0), 0) + " " + c.entschluessle(c.verschluessle("SCHIGGY", 25), 25)'), soll: 'GLUMANDA SCHIGGY' }],
      tipps: ['Drei Schritte für einen Buchstaben: Nummer holen, Schlüssel addieren und Rest bei Division durch 26 bilden, Zeichen zur neuen Nummer holen.', 'Beginne in <code>verschluessle</code> mit einem leeren Text und hänge in einer Schleife ein Zeichen nach dem anderen an. Das Zeichen an der Stelle i ist <code>text.charAt(i)</code>.', 'Beim Entschlüsseln musst du zurück. Um 3 zurück ist dasselbe wie um 23 vor. Welchen Schlüssel kannst du also an <code>verschluessle</code> übergeben?'],
      falsch: [['verschiebe', '(alphabet.gibNummer(c) + schluessel) % 26', 'alphabet.gibNummer(c) + schluessel'], ['verschiebe', M.Caesar.verschiebe, '  public char verschiebe(char c, int schluessel) {\n    int nummer = (alphabet.gibNummer(c) + schluessel + 260) % 26;\n    return alphabet.gibZeichen(nummer);\n  }'], ['verschluessle', 'int i = 0', 'int i = 1'], ['entschluessle', '26 - schluessel', 'schluessel']] },
    { titel: 'Brute Force', datei: 'Caesar', braucht: [0, 1], methoden: ['druckeAlle', 'beginntMit', 'findeSchluessel'], lernt: 'alle Schlüssel ausprobieren',
      text: '<p>Team Rocket kennt den Schlüssel, du nicht. Es gibt aber nur 26 Möglichkeiten, und die probiert dein Programm einfach alle aus.</p><ul><li><code>druckeAlle(String geheim)</code> gibt für jeden Schlüssel von 0 bis 25 eine Zeile aus: den Schlüssel, einen Doppelpunkt, ein Leerzeichen und den damit entschlüsselten Text, zum Beispiel <code>3: PIKACHU</code>.</li><li><code>findeSchluessel(String geheim, String anfang)</code> findet den Schlüssel selbst. Die Agentur weiß nämlich, dass viele Funksprüche mit demselben Wort beginnen. Zurückgegeben wird der erste Schlüssel, bei dem der entschlüsselte Text mit <code>anfang</code> beginnt, oder -1, wenn es keinen gibt.</li></ul>',
      punkte: [{ t: 'druckeAlle gibt 26 Zeilen aus', code: CC + 'c.druckeAlle("SLN");', soll: Array.from({ length: 26 }, (_, k) => `${k}: ${K.caesar('SLN', -k)}`).join('\n') }, { t: 'findeSchluessel findet den Schlüssel', code: CC + aus('c.findeSchluessel("SLNDFKX LVW GD", "PIKACHU")'), soll: '3' }, { t: 'Auch der Schlüssel 25 wird gefunden', code: CC + aus('c.findeSchluessel("' + K.caesar('ROCKET AN ALLE', 25) + '", "ROCKET")'), soll: '25' }, { t: 'Der ganze Anfang muss passen, nicht nur der erste Buchstabe', code: CC + aus('c.findeSchluessel("ABC", "BCE")'), soll: '-1' }, { t: 'Ist der Text kürzer als der gesuchte Anfang, ist die Rückgabe -1', code: CC + aus('c.findeSchluessel("SLN", "PIKACHU")'), soll: '-1' }],
      tipps: ['Eine Zählschleife mit <code>k</code> von 0 bis 25 reicht. In jedem Durchlauf rufst du <code>entschluessle(geheim, k)</code> auf.', 'Schreibe eine eigene private Methode <code>beginntMit(String text, String anfang)</code>. Sie vergleicht Zeichen für Zeichen und gibt beim ersten Unterschied <code>false</code> zurück.', 'Prüfe zuerst, ob der Text überhaupt lang genug ist. Sonst greifst du auf ein Zeichen zu, das es nicht gibt.', 'Sobald ein Schlüssel passt, kannst du die Methode mit <code>return</code> beenden. Erst nach der Schleife steht fest, dass keiner passt.'],
      falsch: [['druckeAlle', 'k < 26', 'k < 25'], ['druckeAlle', 'entschluessle(geheim, k)', 'verschluessle(geheim, k)'], ['beginntMit', '    if (text.length() < anfang.length()) {\n      return false;\n    }\n', ''], ['beginntMit', 'i < anfang.length()', 'i < 1'], ['findeSchluessel', 'k < 26', 'k < 25'], ['findeSchluessel', 'return -1', 'return 0']] },
    { titel: 'Vigenère', datei: 'Vigenere', braucht: [0, 1], methoden: ['verschluessle', 'entschluessle'], lernt: 'ein Verfahren mit Schlüsselwort implementieren',
      text: '<p>Bei Vigenère gibt jeder Buchstabe des Schlüsselworts eine eigene Verschiebung an. Das Wort BAD verschiebt den ersten Buchstaben um 1, den zweiten um 0, den dritten um 3, den vierten wieder um 1. Die Klasse <code>Vigenere</code> hat zwei Hilfsobjekte: <code>alphabet</code> und <code>caesar</code>. Zum Verschieben kannst du <code>caesar.verschiebe</code> benutzen.</p><ul><li><code>verschluessle(String text, String wort)</code> gibt den Geheimtext zurück.</li><li><code>entschluessle(String geheim, String wort)</code> macht das rückgängig.</li></ul><p>Leerzeichen und Satzzeichen bleiben stehen und verbrauchen keinen Buchstaben des Schlüsselworts. Das Schlüsselwort besteht nur aus Großbuchstaben.</p>',
      punkte: [{ t: 'Jeder Buchstabe wird passend verschoben', code: VV + aus('v.verschluessle("AAA", "BAD")'), soll: 'BAD' }, { t: 'Das Schlüsselwort beginnt wieder von vorne', code: VV + aus('v.verschluessle("PIKACHU", "BAD")'), soll: K.vigenere('PIKACHU', 'BAD') }, { t: 'Leerzeichen verbrauchen keinen Schlüsselbuchstaben', code: VV + aus('v.verschluessle("ZUM ZOO, BITTE!", "ROCKET")'), soll: K.vigenere('ZUM ZOO, BITTE!', 'ROCKET') }, { t: 'entschluessle macht das Verschlüsseln rückgängig', code: VV + aus(`v.entschluessle("${K.vigenere('TREFFEN AM SEE', 'MOND')}", "MOND")`), soll: 'TREFFEN AM SEE' }, { t: 'Ein Schlüsselwort aus einem Buchstaben wirkt wie Caesar', code: VV + aus('v.verschluessle("SCHIGGY", "D")'), soll: K.caesar('SCHIGGY', 3) }],
      tipps: ['Du brauchst zwei Zähler: <code>i</code> für die Stelle im Text und <code>j</code> für die Anzahl der schon benutzten Schlüsselbuchstaben.', 'Der passende Schlüsselbuchstabe steht an der Stelle <code>j % wort.length()</code>. Seine Nummer ist die Verschiebung.', 'Erhöhe <code>j</code> nur, wenn das Zeichen im Text ein Buchstabe ist.', 'Zum Entschlüsseln verschiebst du um <code>26 - k</code> statt um <code>k</code>.'],
      falsch: [['verschluessle', '        j = j + 1;\n', ''], ['verschluessle', '        j = j + 1;\n      } else {\n        ergebnis = ergebnis + c;\n      }', '      } else {\n        ergebnis = ergebnis + c;\n      }\n      j = j + 1;'], ['entschluessle', 'caesar.verschiebe(c, 26 - k)', 'caesar.verschiebe(c, k)']] },
    { titel: 'Schlüssel erraten', zusatz: true, datei: 'Caesar', braucht: [0, 1], methoden: ['zaehle', 'haeufigster', 'errateSchluessel'], lernt: 'Häufigkeitsanalyse',
      text: '<p>Was tun, wenn du den Anfang des Funkspruchs nicht kennst? In langen deutschen Texten ist E der häufigste Buchstabe. Der häufigste Buchstabe im Geheimtext steht also vermutlich für E.</p><ul><li><code>zaehle(String text, char zeichen)</code> gibt zurück, wie oft das Zeichen im Text vorkommt.</li><li><code>haeufigster(String text)</code> gibt den Buchstaben zurück, der am häufigsten vorkommt. Leerzeichen zählen nicht. Bei Gleichstand gilt der, der im Alphabet zuerst kommt.</li><li><code>errateSchluessel(String geheim)</code> gibt den Schlüssel zurück, bei dem aus E dieser häufigste Buchstabe wird. Das Ergebnis liegt zwischen 0 und 25.</li></ul>',
      punkte: [{ t: 'zaehle zählt ein Zeichen', code: CC + aus("c.zaehle(\"ANANAS\", 'A') + \" \" + c.zaehle(\"ANANAS\", 'X')"), soll: '3 0' }, { t: 'haeufigster findet den häufigsten Buchstaben', code: CC + aus('c.haeufigster("BANANENBROT MIT NUESSEN")'), soll: 'N' }, { t: 'Leerzeichen werden nicht mitgezählt', code: CC + aus('c.haeufigster("X Y Z Y")'), soll: 'Y' }, { t: 'Bei Gleichstand gilt der erste im Alphabet', code: CC + aus('c.haeufigster("ZZBBMM")'), soll: 'B' }, { t: 'errateSchluessel findet den Schlüssel eines längeren Textes', code: CC + aus(`c.errateSchluessel("${K.caesar(LANG, 11)}")`), soll: '11' }, { t: 'Es klappt auch, wenn der häufigste Buchstabe vor E liegt', code: CC + aus(`c.errateSchluessel("${K.caesar(LANG, 23)}")`), soll: '23' }],
      tipps: ['Merke dir den bisher besten Buchstaben und vergleiche ihn in einer Schleife mit allen anderen. Den Buchstaben zur Nummer n liefert dein Objekt <code>alphabet</code>.', 'E hat die Nummer 4. Ziehe also 4 von der Nummer des häufigsten Buchstabens ab.', 'Das Ergebnis könnte negativ sein. Addiere 26 und bilde dann den Rest bei Division durch 26.'],
      falsch: [['zaehle', 'anzahl = anzahl + 1', 'anzahl = 1'], ['haeufigster', '>', '>='], ['haeufigster', '>', '<'], ['errateSchluessel', ' - 4 + 26', ' + 26'], ['errateSchluessel', ' - 4 + 26', ' - 4', 'nurJava']] },
    { titel: 'Prüfziffer', zusatz: true, datei: 'Pruefziffer', braucht: [], methoden: ['berechne', 'istGueltig'], lernt: 'Prüfsumme berechnen',
      text: "<p>Team Rocket klebt gefälschte Strichcodes auf Kisten. Die Prüfziffer der GTIN verrät sie. So wird sie berechnet: Multipliziere die ersten 12 Ziffern abwechselnd mit 1 und 3 und addiere alles. Die Prüfziffer ergänzt diese Summe zur nächsten Zehnerzahl. Ist die Summe schon eine Zehnerzahl, ist die Prüfziffer 0.</p><ul><li><code>berechne(String ziffern)</code> gibt die Prüfziffer zu den ersten 12 Ziffern zurück.</li><li><code>istGueltig(String gtin)</code> gibt zurück, ob bei einer GTIN mit 13 Ziffern die letzte Ziffer stimmt.</li></ul><p>Den Zahlenwert einer Ziffer bekommst du wie beim Alphabet: <code>'7' - '0'</code> ergibt 7.</p>",
      punkte: [{ t: 'Die Prüfziffer stimmt', code: PP + aus('p.berechne("978312345678")') + '\n' + aus('p.berechne("400638133393")'), soll: `${K.gtin('978312345678').pruef}\n${K.gtin('400638133393').pruef}` }, { t: 'Ist die Summe eine Zehnerzahl, ist die Prüfziffer 0', code: PP + aus('p.berechne("700000000001")'), soll: '0' }, { t: 'istGueltig erkennt eine richtige GTIN', code: PP + aus('p.istGueltig("4006381333931")'), soll: 'true' }, { t: 'istGueltig erkennt eine falsche Ziffer', code: PP + aus('p.istGueltig("4006381333932") + " " + p.istGueltig("4006881333931")'), soll: 'false false' }],
      tipps: ["Die Ziffer an der Stelle i als Zahl: <code>int z = ziffern.charAt(i) - '0';</code>", 'Bei geraden Stellen (0, 2, 4 …) zählt die Ziffer einfach, bei ungeraden dreifach. Mit <code>i % 2</code> unterscheidest du die beiden Fälle.', 'Bis zur nächsten Zehnerzahl fehlt <code>10 - summe % 10</code>. Welchen Wert liefert das, wenn die Summe schon eine Zehnerzahl ist?'],
      py: { tipps: ['Die Ziffer an der Stelle i als Zahl: <code>z = int(ziffern[i])</code>', 'Bei geraden Stellen (0, 2, 4 …) zählt die Ziffer einfach, bei ungeraden dreifach. Mit <code>i % 2</code> unterscheidest du die beiden Fälle.', 'Bis zur nächsten Zehnerzahl fehlt <code>10 - summe % 10</code>. Welchen Wert liefert das, wenn die Summe schon eine Zehnerzahl ist?'], zusatz: '<p>Den Zahlenwert einer Ziffer liefert <code>int("7")</code>, das ergibt 7.</p>' },
      falsch: [['berechne', '3 * z', 'z'], ['berechne', '(10 - summe % 10) % 10', '10 - summe % 10'], ['berechne', 'i % 2 == 0', 'i % 2 == 1'], ['istGueltig', 'charAt(12)', 'charAt(11)']] }];

  // Lösungen, Fehlerbeispiele und Texte in der gewählten Sprache. falsch: [Datei, ganzer Text, Text mit Fehler]
  const UMFELD = DATEIEN.map(d => VOLL[d]).join('\n'), q = s => PG.q(s, { umfeld: UMFELD });
  E.forEach((e, i) => {
    const d = e.datei, bis = E.filter((x, k) => x.datei === d && (k <= i)).flatMap(x => x.methoden), mit = ers => klasse(d, bis.map(n => ers && ers[0] === n ? ers[1] : M[d][n])); e.loesung = { [d]: q(mit()) };
    e.falsch = e.falsch.filter(f => !(py && f[3])).map(([n, a, b]) => { if (!M[d][n].includes(a)) throw new Error(`Fehlerbeispiel passt nicht: ${n}, ${a}`); return [d, q(mit()), q(mit([n, M[d][n].replace(a, () => b)]))]; });
    if (!py) return; const o = { umfeld: UMFELD, in: d }, p = e.py || {}; e.text = p.text || (p.zusatz ? PG.html(e.text.replace(/<p>Den Zahlenwert.*$/, ''), o) + p.zusatz : PG.html(e.text, o)); e.tipps = p.tipps || e.tipps.map(t => PG.html(t, o)); for (const x of e.punkte) { x.t = PG.text(x.t); x.code = q(x.code); x.soll = PG.text(x.soll); }
  });
  if (py) for (const d of DATEIEN) { VORLAGE[d] = q(VORLAGE[d]); VOLL[d] = q(VOLL[d]); }

  // ---------- Methoden im Quelltext finden und austauschen ----------
  // → [erste Zeile, Zeile nach der letzten] oder null
  function stelle(quelle, n) {
    const l = quelle.split('\n'), a = l.findIndex(z => (py ? new RegExp(`^\\s+def (?:__)?${n}\\s*\\(`) : new RegExp(`^\\s*(?:(?:public|private|protected)\\s+)?[\\w\\[\\]]+\\s+${n}\\s*\\([^;]*$`)).test(z)); if (a < 0) return null; let b = a + 1;
    if (py) { const t = /^\s*/.exec(l[a])[0].length; while (b < l.length && (!l[b].trim() || /^\s*/.exec(l[b])[0].length > t)) b++; while (b > a + 1 && !l[b - 1].trim()) b--; return [a, b]; }
    let k = 0, auf = false; for (b = a; b < l.length; b++) { for (const c of l[b].replace(/\/\/.*|"[^"]*"|'[^']'/g, '')) { if (c === '{') { k++; auf = true; } if (c === '}') k--; } if (auf && k <= 0) return [a, b + 1]; } return null;
  }
  function setzeEin(d, quelle, n) { const v = stelle(VOLL[d], n), neu = VOLL[d].split('\n').slice(...v), s = stelle(quelle, n), l = quelle.trimEnd().split('\n'); if (s) l.splice(s[0], s[1] - s[0], ...neu); else if (py) l.push('', ...neu); else l.splice(l.length - 1, 0, '', ...neu); return l.join('\n'); }

  // ---------- Projekt übersetzen und prüfen ----------
  function fehlerAus(x, teile) { let s = 0; for (const [d, t] of teile) { const n = t.split('\n').length; if (x.zeile <= s + n) return { datei: d, zeile: x.zeile - s, text: x.message }; s += n; } const [d, t] = teile[teile.length - 1]; return { datei: d, zeile: t.split('\n').length, text: x.message }; }
  function baue(dateien, fuer = 'Vigenere') { const teile = []; let P = null; for (const d of BRAUCHT[fuer]) { const neu = [...teile, [d, dateien[d]]]; try { P = J.uebersetze(neu.map(t => t[1]).join('\n')); } catch (e) { if (!(e instanceof J.JavaFehler)) throw e; return { P, teile, fehler: fehlerAus(e, neu) }; } teile.push([d, dateien[d]]); } return { P, teile, fehler: null }; }
  // → {ok, fehler: {datei, zeile, text} | null, punkte: [{t, ok, text, code}]}
  function pruefe(i, dateien) {
    const e = E[i], b = baue(dateien, e.datei); if (b.fehler) return { ok: false, fehler: b.fehler, punkte: e.punkte.map(p => ({ t: p.t, ok: false })) }; const kurz = s => { const z = s.split('\n'); return z.length > 6 ? `${z.slice(0, 4).join(' | ')} | … (${z.length} Zeilen)` : z.join(' | '); };
    const punkte = e.punkte.map(p => { try {
      const ist = J.fuehreAus(J.uebersetze(b.P.quelle + '\n' + p.code), { max: 200000 }).ausgabe.trim(), ok = ist === p.soll, a = ist.split('\n'), s = p.soll.split('\n'), k = s.findIndex((z, n) => z !== a[n]); return { t: p.t, ok, code: p.code, text: ok ? '' : s.length > 6 && ist && k >= 0 ? `Zeile ${k + 1} der Ausgabe stimmt nicht. Erwartet: ${s[k]}. Dein Ergebnis: ${a[k] === undefined ? '(fehlt)' : a[k]}.` : `Erwartet: ${kurz(p.soll)}. Dein Ergebnis: ${kurz(ist) || '(keine Ausgabe)'}.` };
    } catch (x) { if (!(x instanceof J.JavaFehler)) throw x; const o = fehlerAus(x, [...b.teile, ['Test', p.code]]); return { t: p.t, ok: false, code: p.code, text: `${o.datei !== 'Test' ? `${o.datei}, Zeile ${o.zeile}: ` : ''}${x.message}` }; } });
    return { ok: punkte.every(p => p.ok), fehler: null, punkte };
  }
  // Musterlösung für Etappe i eintragen, dazu alles, was sie braucht. Eigene Methoden bleiben stehen, solange sie die Lösung nicht stören.
  function loese(i, dateien) { const d = { ...dateien }; for (const k of [...E[i].braucht, i]) { if (pruefe(k, d).ok) continue; const f = E[k].datei, neu = { ...d, [f]: E[k].methoden.reduce((s, n) => setzeEin(f, s, n), d[f]) }; d[f] = pruefe(k, neu).ok ? neu[f] : E.filter((x, m) => x.datei === f && (m <= k)).flatMap(x => x.methoden).reduce((s, n) => setzeEin(f, s, n), VORLAGE[f]); } return d; }

  // ---------- Karte (dieselbe Region wie im Routenplaner) und Funksprüche ----------
  const KARTE = X.aus('Ahornfurt* 200 165, Kieselbach 65 160, Glutstein 390 80, Nebelkoog 395 285, Donnerkuppe 235 50, Sandhafen* 245 290, Moosgrund 80 280, Kaltquell* 75 50, Windau 335 180, Silbertal 150 385, Perleninsel* 285 430, Korallenriff 400 400',
    'Kaltquell-Donnerkuppe 14, Kaltquell-Kieselbach 8, Donnerkuppe-Ahornfurt 12, Donnerkuppe-Glutstein 10, Glutstein-Windau 7, Ahornfurt-Kieselbach 6, Ahornfurt-Windau 15, Kieselbach-Moosgrund 9, Ahornfurt-Sandhafen 30, Windau-Nebelkoog 8, Sandhafen-Nebelkoog 9, Moosgrund-Sandhafen 11, Moosgrund-Silbertal 7, Silbertal-Sandhafen 5, Perleninsel-Korallenriff 6', { gewichtet: true });
  // et: Etappe, die das Programm dafür können muss · art: wie geknackt wird
  const FUNK = [
    { et: 2, art: 'caesar', klar: 'ROCKET AN ALLE. WIR TREFFEN UNS HEUTE IN KALTQUELL.', k: 3, ort: 'Kaltquell', lage: 'Der erste Funkspruch. Die Agentur weiß: Team Rocket benutzt Caesar, und jeder Funkspruch beginnt mit dem Wort ROCKET.' },
    { et: 2, art: 'caesar', klar: 'ROCKET MELDET. DIE BEUTE LIEGT JETZT IN DONNERKUPPE.', k: 17, ort: 'Donnerkuppe', lage: 'In Kaltquell war niemand mehr. Der nächste Funkspruch benutzt einen anderen Schlüssel.' },
    { et: 2, art: 'caesar', klar: 'ROCKET WARNT. DIE AGENTEN SIND NAH. ALLE NACH GLUTSTEIN.', k: 24, ort: 'Glutstein', lage: 'Sie haben dich bemerkt und wechseln den Schlüssel schon wieder.' },
    { et: 3, art: 'vigenere', klar: 'ROCKET FLIEHT UEBER WINDAU NACH NEBELKOOG.', wort: 'PIKACHU', ort: 'Nebelkoog', lage: 'Jetzt benutzen sie Vigenère. Ein Agent hat das Schlüsselwort belauscht: Es ist der Name eines gelben Pokémon.' },
    { et: 4, art: 'erraten', klar: LANG, k: 8, ort: 'Perleninsel', lage: 'Dieser Funkspruch beginnt nicht mit ROCKET, denn er kommt vom Chef selbst. Er ist aber lang genug für eine Häufigkeitsanalyse.' },
    { et: 5, art: 'gtin', codes: ['4012345678907', '4098765432101', '4055555555559'], gut: '4098765432101', ort: 'Perleninsel', lage: 'Am Leuchtturm stehen drei Kisten. Nur eine hat einen gültigen Strichcode, in den anderen beiden sind Attrappen.' }];
  for (const f of FUNK) if (f.klar) f.geheim = f.art === 'vigenere' ? K.vigenere(f.klar, f.wort) : K.caesar(f.klar, f.k);

  const R = { DATEIEN, BRAUCHT, VORLAGE, FERTIG: VOLL.Alphabet, VOLL, UMFELD, ETAPPEN: E, KLASSE, KARTE, FUNK, OFFEN: { alles: [0, 1, 2, 3, 4, 5], caesar: [1, 2, 4, 5] }, baue, pruefe, loese, fehlerAus }; (G.LernLab = G.LernLab || {}).agentur = R; if (typeof module !== 'undefined') module.exports = R;
})();
