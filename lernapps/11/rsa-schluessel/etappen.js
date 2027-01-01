// Projekt RSA-Schlüssel (Informatik 11, Vertiefung): Schlüsselpaar erzeugen, verschlüsseln, signieren, knacken. Aufbau der Angaben: siehe js/etappen.js
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, etappen = (G.LernLab && G.LernLab.etappen) || require('../../../js/etappen.js'), X = (G.LernLab && G.LernLab.rsadaten) || require('./daten.js');
  const methoden = {
    Schluesselmacher: {
      istPrimzahl: `  public boolean istPrimzahl(int zahl) {
    if (zahl < 2) {
      return false;
    }
    for (int t = 2; t * t <= zahl; t++) {
      if (zahl % t == 0) {
        return false;
      }
    }
    return true;
  }`,
      suchePrimzahl: `  public int suchePrimzahl(int ab) {
    int zahl = ab;
    while (!istPrimzahl(zahl)) {
      zahl = zahl + 1;
    }
    return zahl;
  }`,
      ggT: `  public int ggT(int a, int b) {
    while (b != 0) {
      int rest = a % b;
      a = b;
      b = rest;
    }
    return a;
  }`,
      sucheE: `  public int sucheE(int m) {
    int e = 3;
    while (ggT(e, m) != 1) {
      e = e + 1;
    }
    return e;
  }`,
      sucheD: `  public int sucheD(int e, int m) {
    int d = 1;
    while (e * d % m != 1) {
      d = d + 1;
    }
    return d;
  }` },
    Post: {
      rechne: `  public int rechne(int zahl, int hoch, int n) {
    int ergebnis = 1;
    for (int i = 0; i < hoch; i++) {
      ergebnis = ergebnis * zahl % n;
    }
    return ergebnis;
  }`,
      verschluessele: `  public int[] verschluessele(String text, int e, int n) {
    int[] geheim = new int[text.length()];
    for (int i = 0; i < text.length(); i++) {
      geheim[i] = rechne((int) text.charAt(i), e, n);
    }
    return geheim;
  }`,
      entschluessele: `  public String entschluessele(int[] geheim, int d, int n) {
    String text = "";
    for (int i = 0; i < geheim.length; i++) {
      int zahl = rechne(geheim[i], d, n);
      text = text + (char) zahl;
    }
    return text;
  }`,
      gibHashwert: `  public int gibHashwert(String text, int n) {
    int hashwert = 7;
    for (int i = 0; i < text.length(); i++) {
      int nummer = (int) text.charAt(i);
      hashwert = (hashwert * 31 + nummer) % n;
    }
    return hashwert;
  }`,
      signiere: `  public int signiere(String text, int d, int n) {
    return rechne(gibHashwert(text, n), d, n);
  }`,
      istEcht: `  public boolean istEcht(String text, int signatur, int e, int n) {
    return rechne(signatur, e, n) == gibHashwert(text, n);
  }` },
    Knacker: {
      findeTeiler: `  public int findeTeiler(int n) {
    int t = 2;
    while (n % t != 0) {
      t = t + 1;
    }
    return t;
  }`,
      knacke: `  public int knacke(int e, int n) {
    int p = findeTeiler(n);
    int q = n / p;
    return macher.sucheD(e, (p - 1) * (q - 1));
  }` } };
  const kopf = { Schluesselmacher: '', Post: '', Knacker: '  private Schluesselmacher macher;\n\n  public Knacker(Schluesselmacher macher) {\n    this.macher = macher;\n  }\n\n' };

  const aus = s => `System.out.println(${s});`, feld = (n, l) => `int[] ${n} = {${l.join(', ')}};\n`, zeige = n => `for (int i = 0; i < ${n}.length; i++) {\n  ${aus(n + '[i]')}\n}`, M = 'Schluesselmacher m = new Schluesselmacher();\n', P = 'Post p = new Post();\n', KN = 'Knacker k = new Knacker(new Schluesselmacher());\n', viele = (l, f) => l.map(x => aus(f(x))).join('\n'), zeilen = l => l.join('\n');
  const K = X.paar(61, 53), L = X.paar(17, 19), T = 'Hallo', H = X.hash('Kino um 8', K.n), SIG = X.rechne(H, K.d, K.n);
  const E = [
    { titel: 'Primzahlen prüfen', datei: 'Schluesselmacher', braucht: [], methoden: ['istPrimzahl', 'suchePrimzahl'], lernt: 'Primzahlen mit einem Programm erkennen und finden',
      text: '<p>Jedes Schlüsselpaar beginnt mit zwei Primzahlen. Eine Primzahl hat genau zwei Teiler: 1 und sich selbst. Die Zahlen 0 und 1 sind keine Primzahlen.</p><ul><li><code>istPrimzahl(int zahl)</code> gibt zurück, ob die Zahl eine Primzahl ist.</li><li><code>suchePrimzahl(int ab)</code> gibt die kleinste Primzahl zurück, die mindestens so groß ist wie <code>ab</code>. Ist <code>ab</code> selbst eine Primzahl, ist sie das Ergebnis.</li></ul>',
      punkte: [{ t: 'Kleine Primzahlen werden erkannt', code: M + viele([2, 3, 5, 7], z => `m.istPrimzahl(${z})`), soll: 'true\ntrue\ntrue\ntrue' }, { t: '0 und 1 sind keine Primzahlen', code: M + viele([0, 1], z => `m.istPrimzahl(${z})`), soll: 'false\nfalse' }, { t: 'Zusammengesetzte Zahlen werden erkannt', code: M + viele([4, 9, 91, 169], z => `m.istPrimzahl(${z})`), soll: 'false\nfalse\nfalse\nfalse' }, { t: 'Auch größere Primzahlen werden erkannt', code: M + viele([97, 211], z => `m.istPrimzahl(${z})`), soll: 'true\ntrue' }, { t: 'suchePrimzahl findet die nächste Primzahl', code: M + viele([90, 200], z => `m.suchePrimzahl(${z})`), soll: '97\n211' }, { t: 'Eine Primzahl bleibt, wie sie ist', code: M + aus('m.suchePrimzahl(53)'), soll: '53' }],
      tipps: ['Probiere alle Teiler ab 2 aus. Ein Teiler passt, wenn beim Teilen kein Rest bleibt: <code>zahl % t == 0</code>', 'Sobald ein Teiler passt, steht das Ergebnis fest. Dass es keinen gibt, weißt du erst nach der Wiederholung.', 'Du musst nicht alle Teiler bis zur Zahl probieren. Es reicht, solange <code>t * t</code> höchstens so groß ist wie die Zahl.', 'In <code>suchePrimzahl</code> zählst du so lange weiter, bis <code>istPrimzahl</code> zustimmt.'],
      falsch: [['istPrimzahl', 'zahl < 2', 'zahl < 1'], ['istPrimzahl', 't * t <= zahl', 't * t < zahl'], ['istPrimzahl', 'int t = 2', 'int t = 3'], ['istPrimzahl', 'zahl % t == 0', 'zahl % t == 1'], ['suchePrimzahl', 'int zahl = ab;', 'int zahl = ab + 1;']] },
    { titel: 'Schlüssel erzeugen', datei: 'Schluesselmacher', braucht: [], methoden: ['ggT', 'sucheE', 'sucheD'], lernt: 'aus zwei Primzahlen einen öffentlichen und einen privaten Schlüssel berechnen',
      text: '<p>Aus den Primzahlen p und q entstehen zwei Zahlen: <b>n = p · q</b> und <b>m = (p − 1) · (q − 1)</b>. Bei p = 61 und q = 53 ist n = 3233 und m = 3120.</p><p>Dazu kommen e und d. Öffentlich sind n und e, privat ist d. Die Primzahlen und m müssen geheim bleiben, denn mit ihnen lässt sich d berechnen.</p><ul><li><code>ggT(int a, int b)</code> gibt den größten gemeinsamen Teiler von zwei positiven Zahlen zurück.</li><li><code>sucheE(int m)</code> gibt die kleinste Zahl ab 3 zurück, die mit m nur den Teiler 1 gemeinsam hat.</li><li><code>sucheD(int e, int m)</code> gibt die kleinste positive Zahl d zurück, für die e · d beim Teilen durch m den Rest 1 lässt.</li></ul><p>Im Beispiel ist e = 7 und d = 1783, denn 7 · 1783 = 12481 = 4 · 3120 + 1.</p>',
      punkte: [{ t: 'ggT findet den größten gemeinsamen Teiler', code: M + aus('m.ggT(12, 18)') + '\n' + aus('m.ggT(35, 14)') + '\n' + aus('m.ggT(8, 8)'), soll: '6\n7\n8' }, { t: 'ggT ist 1, wenn es keinen anderen gibt', code: M + aus('m.ggT(7, 3120)') + '\n' + aus('m.ggT(9, 20)'), soll: '1\n1' }, { t: 'sucheE findet die kleinste passende Zahl', code: M + viele([3120, 288, 30], z => `m.sucheE(${z})`), soll: zeilen([3120, 288, 30].map(z => { let e = 3; while (X.ggT(e, z) !== 1) e++; return e; })) }, { t: 'sucheD findet den privaten Schlüssel', code: M + aus(`m.sucheD(${K.e}, ${K.m})`) + '\n' + aus(`m.sucheD(${L.e}, ${L.m})`), soll: `${K.d}\n${L.d}` }, { t: 'sucheD beginnt bei 1', code: M + aus('m.sucheD(1, 20)') + '\n' + aus('m.sucheD(3, 2)'), soll: '1\n1' }],
      tipps: ['Für den ggT kannst du alle Zahlen durchprobieren und dir die größte merken, die beide teilt.', 'Schneller geht es mit dem Rest: Ersetze a durch b und b durch den Rest von a geteilt durch b. Ist b gleich 0, steht das Ergebnis in a.', '<code>sucheE</code> zählt ab 3 hoch, bis <code>ggT(e, m)</code> gleich 1 ist.', '<code>sucheD</code> zählt ab 1 hoch, bis <code>e * d % m</code> gleich 1 ist.'],
      py: { tipps: [null, null, '<code>sucheE</code> zählt ab 3 hoch, bis <code>self.ggT(e, m)</code> gleich 1 ist.'] },
      falsch: [['ggT', 'return a;', 'return b;'], ['ggT', '      a = b;\n      b = rest;', '      b = rest;'], ['sucheE', 'int e = 3;', 'int e = 1;'], ['sucheE', 'ggT(e, m) != 1', 'm % e == 0'], ['sucheD', 'e * d % m != 1', 'e * d % m != 0'], ['sucheD', 'int d = 1;', 'int d = 2;']] },
    { titel: 'Verschlüsseln und entschlüsseln', datei: 'Post', braucht: [], methoden: ['rechne', 'verschluessele', 'entschluessele'], lernt: 'mit dem öffentlichen Schlüssel verschlüsseln und mit dem privaten entschlüsseln',
      text: '<p>RSA rechnet mit Potenzen und nimmt davon den Rest beim Teilen durch n. Jedes Zeichen wird über seine Nummer im Zeichensatz zu einer Zahl. Das A hat zum Beispiel die Nummer 65.</p><p class="su-formel"><b>geheime Zahl = Rest von Nummer<sup>e</sup> geteilt durch n</b><br><b>Nummer = Rest von geheime Zahl<sup>d</sup> geteilt durch n</b></p><ul><li><code>rechne(int zahl, int hoch, int n)</code> gibt den Rest zurück, den zahl<sup>hoch</sup> beim Teilen durch n lässt.</li><li><code>verschluessele(String text, int e, int n)</code> gibt für jedes Zeichen die geheime Zahl zurück.</li><li><code>entschluessele(int[] geheim, int d, int n)</code> macht daraus wieder den Text.</li></ul><p>Achtung: Potenzen werden riesig. 72<sup>1783</sup> hat über 3000 Stellen. Nimm deshalb nach jeder Multiplikation sofort den Rest.</p>',
      punkte: [{ t: 'rechne stimmt bei kleinen Zahlen', code: P + aus('p.rechne(4, 3, 33)') + '\n' + aus('p.rechne(31, 7, 33)'), soll: '31\n4' }, { t: 'rechne stimmt für die Hochzahlen 0 und 1', code: P + aus('p.rechne(5, 0, 33)') + '\n' + aus('p.rechne(5, 1, 33)'), soll: '1\n5' }, { t: 'rechne kommt mit großen Hochzahlen zurecht', code: P + aus(`p.rechne(2000, ${K.d}, ${K.n})`), soll: String(X.rechne(2000, K.d, K.n)) }, { t: 'verschluessele liefert für jedes Zeichen eine Zahl', code: P + `int[] g = p.verschluessele("${T}", ${K.e}, ${K.n});\n` + zeige('g'), soll: zeilen(X.geheim(T, K)) }, { t: 'entschluessele liefert wieder den Text', code: P + feld('g', X.geheim(T, K)) + aus(`p.entschluessele(g, ${K.d}, ${K.n})`), soll: T }, { t: 'Beides zusammen hebt sich auf', code: P + aus(`p.entschluessele(p.verschluessele("Um 8!", ${L.e}, ${L.n}), ${L.d}, ${L.n})`), soll: 'Um 8!' }],
      tipps: ['<code>rechne</code> beginnt mit dem Ergebnis 1. Dann multiplizierst du so oft mit der Zahl, wie die Hochzahl angibt.', 'Der Rest gehört in die Wiederholung: <code>ergebnis = ergebnis * zahl % n;</code>', 'Die Nummer eines Zeichens bekommst du mit <code>(int) text.charAt(i)</code>.', 'Aus einer Zahl wird mit <code>(char) zahl</code> wieder ein Zeichen.'],
      py: { tipps: [null, 'Der Rest gehört in die Wiederholung: <code>ergebnis = ergebnis * zahl % n</code>', 'Die Nummer eines Zeichens bekommst du mit <code>ord(text[i])</code>.', 'Aus einer Zahl wird mit <code>chr(zahl)</code> wieder ein Zeichen.'] },
      falsch: [['rechne', 'int ergebnis = 1;', 'int ergebnis = zahl;'], ['rechne', 'ergebnis * zahl % n', 'ergebnis * zahl', true], ['rechne', 'i < hoch', 'i <= hoch'], ['verschluessele', 'e, n)', 'n, e)'], ['entschluessele', 'text = text + (char) zahl;', 'text = (char) zahl + text;', true]] },
    { titel: 'Signieren', datei: 'Post', braucht: [2], methoden: ['gibHashwert', 'signiere', 'istEcht'], lernt: 'eine Nachricht signieren und die Signatur prüfen',
      text: '<p>Verschlüsseln kann jeder, denn der Schlüssel dafür ist öffentlich. Woran erkennt man also, von wem eine Nachricht stammt? Beim Signieren werden die Schlüssel umgekehrt benutzt: Nur die absendende Person kennt d, prüfen kann jeder mit e.</p><p>Signiert wird nicht der ganze Text, sondern sein Hashwert:</p><ol><li>Beginne mit dem Hashwert 7.</li><li>Rechne für jedes Zeichen: alter Hashwert · 31 + Nummer des Zeichens, davon der Rest beim Teilen durch n.</li></ol><ul><li><code>gibHashwert(String text, int n)</code> gibt den Hashwert zurück.</li><li><code>signiere(String text, int d, int n)</code> berechnet den Hashwert und wendet darauf den privaten Schlüssel an.</li><li><code>istEcht(String text, int signatur, int e, int n)</code> wendet den öffentlichen Schlüssel auf die Signatur an und gibt zurück, ob der Hashwert des Textes herauskommt.</li></ul>',
      punkte: [{ t: 'gibHashwert stimmt für ein Zeichen', code: P + aus('p.gibHashwert("A", 3233)'), soll: String(X.hash('A', 3233)) }, { t: 'gibHashwert stimmt für ganze Texte', code: P + aus('p.gibHashwert("Kino um 8", 3233)') + '\n' + aus('p.gibHashwert("", 3233)'), soll: `${H}\n7` }, { t: 'Vertauschte Zeichen ergeben einen anderen Hashwert', code: P + aus('p.gibHashwert("AB", 3233)') + '\n' + aus('p.gibHashwert("BA", 3233)'), soll: `${X.hash('AB', 3233)}\n${X.hash('BA', 3233)}` }, { t: 'signiere benutzt den privaten Schlüssel', code: P + aus(`p.signiere("Kino um 8", ${K.d}, ${K.n})`), soll: String(SIG) }, { t: 'istEcht erkennt eine gültige Signatur', code: P + aus(`p.istEcht("Kino um 8", ${SIG}, ${K.e}, ${K.n})`), soll: 'true' }, { t: 'istEcht bemerkt einen veränderten Text', code: P + aus(`p.istEcht("Kino um 9", ${SIG}, ${K.e}, ${K.n})`), soll: 'false' }, { t: 'istEcht bemerkt eine falsche Signatur', code: P + aus(`p.istEcht("Kino um 8", ${SIG + 1}, ${K.e}, ${K.n})`), soll: 'false' }],
      tipps: ['Der Hashwert verändert sich mit jedem Zeichen. Du brauchst also eine Variable, die vor der Wiederholung den Wert 7 bekommt.', 'Setze Klammern: Zuerst wird multipliziert und addiert, dann der Rest berechnet.', '<code>signiere</code> besteht nur aus einer Zeile: Der Hashwert kommt als Zahl in <code>rechne</code>, die Hochzahl ist d.', 'In <code>istEcht</code> berechnest du beide Werte und vergleichst sie.'],
      falsch: [['gibHashwert', 'int hashwert = 7;', 'int hashwert = 0;'], ['gibHashwert', 'hashwert * 31 + nummer', 'hashwert + nummer'], ['signiere', 'gibHashwert(text, n), d, n', 'd, gibHashwert(text, n), n'], ['istEcht', 'rechne(signatur, e, n) == gibHashwert(text, n)', 'signatur == gibHashwert(text, n)'], ['istEcht', '==', '!=']] },
    { titel: 'Schlüssel knacken', datei: 'Knacker', braucht: [1], methoden: ['findeTeiler', 'knacke'], lernt: 'verstehen, warum echte Schlüssel so lang sind',
      text: '<p>Carl kennt nur den öffentlichen Schlüssel, also n und e. Findet er heraus, aus welchen Primzahlen n entstanden ist, kann er d genauso berechnen wie du. Das Attribut <code>macher</code> enthält ein Objekt deiner Klasse <code>Schluesselmacher</code>.</p><ul><li><code>findeTeiler(int n)</code> gibt den kleinsten Teiler von n zurück, der größer als 1 ist.</li><li><code>knacke(int e, int n)</code> zerlegt n in die beiden Primzahlen, berechnet m = (p − 1) · (q − 1) und gibt den privaten Schlüssel d zurück.</li></ul>',
      punkte: [{ t: 'findeTeiler findet den kleinsten Teiler', code: KN + viele([15, 3233, 41989], z => `k.findeTeiler(${z})`), soll: '3\n53\n199' }, { t: 'findeTeiler beginnt bei 2', code: KN + viele([24, 7], z => `k.findeTeiler(${z})`), soll: '2\n7' }, { t: 'knacke findet den privaten Schlüssel', code: KN + aus(`k.knacke(${K.e}, ${K.n})`), soll: String(K.d) }, { t: 'knacke funktioniert auch bei anderen Schlüsseln', code: KN + aus(`k.knacke(${L.e}, ${L.n})`) + '\n' + aus('k.knacke(3, 33)'), soll: `${L.d}\n7` }],
      tipps: ['Probiere ab 2 alle Zahlen aus, bis beim Teilen von n kein Rest bleibt.', 'Kennst du p, bekommst du q durch eine Division.', 'Den Schlüssel d hast du schon einmal berechnet: <code>macher.sucheD(...)</code>'],
      py: { tipps: [null, 'Kennst du p, bekommst du q durch eine Division. In Python brauchst du <code>//</code>, damit das Ergebnis eine ganze Zahl ist.', 'Den Schlüssel d hast du schon einmal berechnet: <code>self.__macher.sucheD(...)</code>'] },
      falsch: [['findeTeiler', 'int t = 2;', 'int t = 3;'], ['findeTeiler', 'int t = 2;', 'int t = 1;'], ['findeTeiler', 'return t;', 'return n / t;'], ['knacke', '(p - 1) * (q - 1)', 'p * q'], ['knacke', '(p - 1) * (q - 1)', '(p - 1) * q']] }];

  const R = etappen({ dateien: ['Schluesselmacher', 'Post', 'Knacker'], braucht: { Schluesselmacher: ['Schluesselmacher'], Post: ['Post'], Knacker: ['Schluesselmacher', 'Knacker'] }, kopf, methoden, leer: { verschluessele: 'new int[text.length()]' }, etappen: E });
  (G.LernLab = G.LernLab || {}).rsa = R; if (typeof module !== 'undefined') module.exports = R;
})();
