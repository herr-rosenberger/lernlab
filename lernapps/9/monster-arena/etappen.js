// Etappen der Monster-Arena: Aufträge, Vorlagen, Prüfpunkte und Musterlösungen. Läuft im Browser und in Node (scripts/check.mjs prüft Lösungen und typische Fehler).
// Ein Projekt besteht aus vier Dateien. Der Quelltext ist ihre Aneinanderreihung in der Reihenfolge von DATEIEN.
// Alles steht hier in Java. Für Python überträgt der Abschnitt „Python“ weiter unten Lösungen, Vorlagen, Tests und typische Fehler; Texte unter py ersetzen die übertragenen Texte.
// Klassen- und Methodennamen sind mit Klasse 10 abgestimmt (Team als Feld, Beziehungen, Polymorphismus, Datenbank) und sollten sich nicht ändern.
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, PG = (G.LernLab && G.LernLab.prog) || require('../../../js/prog.js'), { J, py, w } = PG;
  const DATEIEN = ['Pokemon', 'Typen', 'Trainer', 'Kampf'];

  // ---------- Musterlösungen ----------
  const P1 = `public class Pokemon {
  protected String name;
  protected int kp;
  protected int angriff;

  public Pokemon(String name, int kp, int angriff) {
    this.name = name;
    this.kp = kp;
    this.angriff = angriff;
  }
}`;
  const zu = (q, m) => q.replace(/\n}$/, '\n\n' + m + '\n}');
  const P2 = zu(P1.replace('  protected int kp;', '  protected int kp;\n  protected int maxKp;').replace('    this.kp = kp;', '    this.kp = kp;\n    maxKp = kp;'), `  public String gibName() {
    return name;
  }

  public int gibKp() {
    return kp;
  }

  public void nimmSchaden(int schaden) {
    kp = kp - schaden;
    if (kp < 0) {
      kp = 0;
    }
  }

  public void heile(int punkte) {
    kp = kp + punkte;
    if (kp > maxKp) {
      kp = maxKp;
    }
  }`);
  const P3 = zu(P2, `  public boolean istBesiegt() {
    return kp == 0;
  }

  public void greifeAn(Pokemon gegner) {
    gegner.nimmSchaden(angriff / 5);
  }`);
  const Z1 = zu(P3, `  public void gluecksangriff(Pokemon gegner) {
    int schaden = angriff / 5;
    if (Math.random() < 0.2) {
      schaden = schaden * 2;
    }
    gegner.nimmSchaden(schaden);
  }`);
  const TYP = `  public String gibTyp() {
    return "Normal";
  }

  public int gibFaktor(Pokemon gegner) {
    return 1;
  }

  public void spezialangriff(Pokemon gegner) {
    gegner.nimmSchaden(angriff / 5 * gibFaktor(gegner));
  }`;
  const unter = (k, rumpf) => `public class ${k} extends Pokemon {
  public ${k}(String name, int kp, int angriff) {
    super(name, kp, angriff);
  }

${rumpf}
}`;
  const FEUER = `  public void greifeAn(Pokemon gegner) {
    super.greifeAn(gegner);
    gegner.nimmSchaden(3);
  }`, WASSER = `  public void nimmSchaden(int schaden) {
    super.nimmSchaden(schaden - schaden / 4);
  }`, PFLANZE = `  public void greifeAn(Pokemon gegner) {
    super.greifeAn(gegner);
    heile(3);
  }`;
  const T4 = [unter('FeuerPokemon', FEUER), unter('WasserPokemon', WASSER), unter('PflanzenPokemon', PFLANZE)].join('\n\n');
  const typ = (t, gegen) => `

  public String gibTyp() {
    return "${t}";
  }

  public int gibFaktor(Pokemon gegner) {
    if (gegner.gibTyp().equals("${gegen}")) {
      return 2;
    }
    return 1;
  }`;
  const T8 = [unter('FeuerPokemon', FEUER + typ('Feuer', 'Pflanze')), unter('WasserPokemon', WASSER + typ('Wasser', 'Feuer')), unter('PflanzenPokemon', PFLANZE + typ('Pflanze', 'Wasser'))].join('\n\n');
  const trainer = (w, t, g) => `public class Trainer {
  private String name;
  private Pokemon aktiv;
  private Pokemon reserve;
  private int traenke;

  public Trainer(String name, Pokemon aktiv, Pokemon reserve) {
    this.name = name;
    this.aktiv = aktiv;
    this.reserve = reserve;
    traenke = 2;
  }

  public String gibName() {
    return name;
  }

  public Pokemon gibAktiv() {
    return aktiv;
  }

  public Pokemon gibReserve() {
    return reserve;
  }

  public int gibTraenke() {
    return traenke;
  }

  public void wechsle() {
${w}
  }

  public void benutzeTrank() {
${t}
  }

  public boolean istGeschlagen() {
${g}
  }
}`;
  const T5 = trainer(`    if (!reserve.istBesiegt()) {
      Pokemon hilf = aktiv;
      aktiv = reserve;
      reserve = hilf;
    }`, `    if (traenke > 0) {
      aktiv.heile(20);
      traenke = traenke - 1;
    }`, '    return aktiv.istBesiegt() && reserve.istBesiegt();');
  const kampf = (r, k) => `public class Kampf {
  private Trainer trainer1;
  private Trainer trainer2;

  public Kampf(Trainer trainer1, Trainer trainer2) {
    this.trainer1 = trainer1;
    this.trainer2 = trainer2;
  }

  public void runde(Trainer angreifer, Trainer gegner) {
${r}
  }

  public String kaempfe() {
${k}
  }
}`;
  const K6 = kampf(`    angreifer.gibAktiv().greifeAn(gegner.gibAktiv());
    if (gegner.gibAktiv().istBesiegt()) {
      gegner.wechsle();
    }`, `    while (!trainer1.istGeschlagen() && !trainer2.istGeschlagen()) {
      runde(trainer1, trainer2);
      if (!trainer2.istGeschlagen()) {
        runde(trainer2, trainer1);
      }
    }
    if (trainer1.istGeschlagen()) {
      return trainer2.gibName();
    } else {
      return trainer1.gibName();
    }`);
  const VORLAGE = {
    Pokemon: 'public class Pokemon {\n  // Attribute\n\n  // Konstruktor\n\n}',
    Typen: `${unter('FeuerPokemon', '  // Überschreibe hier greifeAn.')}\n\n// Schreibe darunter die Klassen WasserPokemon und PflanzenPokemon.\n`,
    Trainer: trainer('    // Vertausche aktiv und reserve, aber nur, wenn die Reserve nicht besiegt ist.', '    // Heile das aktive Pokémon um 20 und zähle die Tränke herunter, solange noch einer da ist.', `    // ${w('true', 'True')}, wenn beide Pokémon besiegt sind\n    return false;`),
    Kampf: kampf('    // Das aktive Pokémon des Angreifers greift an.\n    // Ist das Ziel danach besiegt, wechselt der Gegner.', '    // Wiederhole, solange keiner geschlagen ist: trainer1 greift an, dann trainer2.\n    // Gib am Ende den Namen des Siegers zurück.\n    return "";') };

  // ---------- Prüfpunkte: {t, code, soll} (Ausgabe vergleichen) oder {t, fn: P => true | Hinweis} ----------
  const aus = s => `System.out.println(${s});`, neu = (v, kp, a, k = 'Pokemon') => `Pokemon ${v} = new ${k}("${v.toUpperCase()}", ${kp}, ${a});\n`;
  const attribut = (n, t) => ({ t: `Attribut ${n} (${PG.typ(t)})`, fn: P => { if (py) { const a = P.klassen.Pokemon && P.klassen.Pokemon.attr.find(x => x.n === n); return !P.klassen.Pokemon ? 'Die Klasse Pokemon fehlt.' : !a ? `Lege das Attribut in __init__ an: self._${n} = …` : a.s !== 'protected' ? `Schreibe genau einen Unterstrich vor ${n}, also self._${n}. Er bedeutet: Nur diese Klasse und ihre Unterklassen sollen das Attribut benutzen.` : true; } const a = P.klassen.Pokemon && P.klassen.Pokemon.attr.find(x => x.n === n); return !P.klassen.Pokemon ? 'Die Klasse Pokemon fehlt.' : !a ? `Vereinbare das Attribut mit protected ${t} ${n};` : a.typ !== t ? `${n} braucht den Datentyp ${t}.` : a.s !== 'protected' ? `Schreibe protected vor ${n}. Dann können später auch die Unterklassen das Attribut benutzen.` : true; } });
  const TEAM = (a, b, c, d) => `Pokemon a = ${a};\nPokemon b = ${b};\nPokemon c = ${c};\nPokemon d = ${d};\nTrainer t1 = new Trainer("Rot", a, b);\nTrainer t2 = new Trainer("Blau", c, d);\n`, pk = (kp, a, n = 'X') => `new Pokemon("${n}", ${kp}, ${a})`;
  const T = TEAM(pk(40, 50, 'A'), pk(60, 50, 'B'), pk(30, 50, 'C'), pk(30, 50, 'D'));
  const ober = k => ({ t: `${k} ist Unterklasse von Pokemon`, fn: P => !P.klassen[k] ? `Die Klasse ${k} fehlt noch.` : P.klassen[k].ober === 'Pokemon' || w(`Ergänze extends Pokemon hinter ${k}.`, `Schreibe (Pokemon) hinter ${k}.`) });

  const E = [
    { titel: 'Die Klasse Pokemon', datei: 'Pokemon', lernt: 'Klasse, Attribut, Konstruktor',
      text: '<p>Jedes Pokémon hat einen Namen, Kraftpunkte (KP) und einen Angriffswert. Lege den Bauplan an:</p><ul><li>die Attribute <code>name</code> (String), <code>kp</code> (int) und <code>angriff</code> (int), jeweils mit <code>protected</code></li><li>einen Konstruktor mit drei Parametern in dieser Reihenfolge</li></ul>',
      punkte: [attribut('name', 'String'), attribut('kp', 'int'), attribut('angriff', 'int'),
        { t: 'Der Konstruktor setzt alle drei Werte', fn: P => { const o = J.fuehreAus(J.uebersetze(P.quelle + '\n' + PG.q('Pokemon p = new Pokemon("Evoli", 55, 60);'))).objekte[0].attr; return o.name === 'Evoli' && o.kp === 55 && o.angriff === 60 || `${w('new ', '')}Pokemon("Evoli", 55, 60) ergibt name = ${o.name}, kp = ${o.kp}, angriff = ${o.angriff}. ${w('Heißen Parameter und Attribut gleich, brauchst du this.', 'Das Attribut erkennst du an self und dem Punkt davor.')}`; } }],
      tipps: ['Ein Attribut vereinbarst du so: <code>protected int kp;</code>', 'Der Konstruktor heißt wie die Klasse und hat keinen Rückgabetyp: <code>public Pokemon(String name, int kp, int angriff) { … }</code>', '<code>this.kp = kp;</code> speichert den Parameter im Attribut.'],
      py: { text: '<p>Jedes Pokémon hat einen Namen, Kraftpunkte (KP) und einen Angriffswert. Lege den Bauplan an:</p><ul><li>einen Konstruktor <code>__init__</code> mit <code>self</code> und den drei Parametern <code>name</code>, <code>kp</code> und <code>angriff</code> in dieser Reihenfolge</li><li>darin die Attribute <code>self._name</code>, <code>self._kp</code> und <code>self._angriff</code></li></ul><p>Der Unterstrich bedeutet: Das Attribut ist nur für diese Klasse und ihre Unterklassen gedacht.</p>',
        tipps: ['Der Konstruktor beginnt so: <code>def __init__(self, name, kp, angriff):</code>', 'Die Zeilen im Konstruktor sind acht Leerzeichen weit eingerückt. Die Zeile mit <code>pass</code> kannst du danach löschen.', '<code>self._kp = kp</code> speichert den Parameter im Attribut.'] },
      loesung: { Pokemon: P1 }, falsch: [['Pokemon', '    this.kp = kp;', '    kp = kp;'], ['Pokemon', 'protected int kp', 'private int kp'], ['Pokemon', 'String name, int kp', 'int kp, String name']] },
    { titel: 'KP verändern', datei: 'Pokemon', lernt: 'Parameter, Rückgabewert, bedingte Anweisung',
      text: `<p>Ergänze die Klasse:</p><ul><li>Attribut <code>maxKp</code> (${PG.typ('int')}). Es bekommt im Konstruktor denselben Startwert wie <code>kp</code>.</li><li><code>gibName()</code> und <code>gibKp()</code> geben die Attributwerte zurück.</li><li><code>nimmSchaden(int schaden)</code> verringert die KP. Sie werden nie kleiner als 0.</li><li><code>heile(int punkte)</code> erhöht die KP. Sie werden nie größer als <code>maxKp</code>.</li></ul>`,
      punkte: [attribut('maxKp', 'int'), { t: 'gibName() liefert den Namen', code: neu('a', 40, 50) + aus('a.gibName()'), soll: 'A' }, { t: 'gibKp() liefert die KP', code: neu('a', 40, 50) + aus('a.gibKp()'), soll: '40' },
        { t: 'nimmSchaden zieht den Schaden ab', code: neu('a', 40, 50) + 'a.nimmSchaden(15);\na.nimmSchaden(5);\n' + aus('a.gibKp()'), soll: '20' }, { t: 'Die KP werden nie negativ', code: neu('a', 40, 50) + 'a.nimmSchaden(55);\n' + aus('a.gibKp()'), soll: '0' },
        { t: 'heile erhöht die KP', code: neu('a', 40, 50) + 'a.nimmSchaden(30);\na.heile(12);\n' + aus('a.gibKp()'), soll: '22' }, { t: 'Die KP werden nie größer als maxKp', code: neu('a', 40, 50) + 'a.nimmSchaden(5);\na.heile(20);\n' + aus('a.gibKp()'), soll: '40' }],
      tipps: ['Eine Methode mit Rückgabewert: <code>public int gibKp() { return kp; }</code>', 'Rechne zuerst <code>kp = kp - schaden;</code> und prüfe danach mit <code>if</code>, ob das Ergebnis unter 0 liegt.', 'Bei <code>heile</code> geht es genauso, nur mit der Obergrenze <code>maxKp</code>.'],
      py: { tipps: ['Eine Methode mit Rückgabewert: <code>def gibKp(self):</code> und darunter eingerückt <code>return self._kp</code>', 'Rechne zuerst <code>self._kp = self._kp - schaden</code> und prüfe danach mit <code>if</code>, ob das Ergebnis unter 0 liegt.', 'Bei <code>heile</code> geht es genauso, nur mit der Obergrenze <code>self._maxKp</code>.'] },
      loesung: { Pokemon: P2 }, falsch: [['Pokemon', '    maxKp = kp;\n', ''], ['Pokemon', 'if (kp < 0)', 'if (kp < -100)'], ['Pokemon', 'if (kp > maxKp)', 'if (kp < maxKp)'], ['Pokemon', 'kp = kp - schaden', 'kp = schaden']] },
    { titel: 'Angreifen', datei: 'Pokemon', lernt: 'Objekte rufen Methoden anderer Objekte auf',
      text: '<p>Jetzt treffen zwei Objekte aufeinander. Ergänze:</p><ul><li><code>istBesiegt()</code> gibt <code>true</code> zurück, wenn die KP 0 sind, sonst <code>false</code>.</li><li><code>greifeAn(Pokemon gegner)</code> fügt dem Gegner Schaden zu. Der Schaden ist ein Fünftel des eigenen Angriffswerts (<code>angriff / 5</code>).</li></ul><p>Der Parameter <code>gegner</code> ist hier ein Objekt. Du kannst also seine Methoden aufrufen.</p>',
      punkte: [{ t: 'istBesiegt() ist am Anfang false', code: neu('a', 40, 50) + aus('a.istBesiegt()'), soll: 'false' }, { t: 'istBesiegt() ist bei 0 KP true', code: neu('a', 40, 50) + 'a.nimmSchaden(40);\n' + aus('a.istBesiegt()'), soll: 'true' },
        { t: 'greifeAn verringert die KP des Gegners', code: neu('a', 40, 52) + neu('b', 60, 30) + 'a.greifeAn(b);\n' + aus('b.gibKp()'), soll: '50' }, { t: 'Der Angreifer verliert selbst keine KP', code: neu('a', 40, 52) + neu('b', 60, 30) + 'a.greifeAn(b);\n' + aus('a.gibKp()'), soll: '40' }, { t: 'Der Schaden hängt vom Angreifer ab', code: neu('a', 40, 50) + neu('b', 60, 30) + 'b.greifeAn(a);\n' + aus('a.gibKp()'), soll: '34' }],
      tipps: ['Der Rückgabetyp von <code>istBesiegt</code> ist <code>boolean</code>. Der Vergleich <code>kp == 0</code> liefert schon true oder false.', 'Punktschreibweise: <code>gegner.nimmSchaden(…);</code>'],
      py: { text: '<p>Jetzt treffen zwei Objekte aufeinander. Ergänze:</p><ul><li><code>istBesiegt()</code> gibt <code>True</code> zurück, wenn die KP 0 sind, sonst <code>False</code>.</li><li><code>greifeAn(gegner)</code> fügt dem Gegner Schaden zu. Der Schaden ist ein Fünftel des eigenen Angriffswerts (<code>self._angriff // 5</code>). Mit <code>//</code> bleibt das Ergebnis eine ganze Zahl.</li></ul><p>Der Parameter <code>gegner</code> ist hier ein Objekt der Klasse <code>Pokemon</code>. Du kannst also seine Methoden aufrufen.</p>',
        tipps: ['Der Vergleich <code>self._kp == 0</code> liefert schon True oder False. Du kannst ihn direkt mit <code>return</code> zurückgeben.', 'Punktschreibweise: <code>gegner.nimmSchaden(…)</code>'] },
      loesung: { Pokemon: P3 }, falsch: [['Pokemon', 'gegner.nimmSchaden(angriff / 5)', 'nimmSchaden(angriff / 5)'], ['Pokemon', 'return kp == 0', 'return kp > 0'], ['Pokemon', 'angriff / 5)', 'angriff)'], ['Pokemon', 'angriff / 5)', 'gegner.angriff / 5)']] },
    { titel: 'Feuer, Wasser, Pflanze', datei: 'Typen', lernt: 'Vererbung, Überschreiben, super',
      text: '<p>Drei Unterklassen erben alles von <code>Pokemon</code> und verhalten sich in einem Punkt anders:</p><ul><li><code>FeuerPokemon</code>: <code>greifeAn</code> macht zusätzlich 3 Schaden, denn das Feuer brennt nach.</li><li><code>WasserPokemon</code>: <code>nimmSchaden</code> zieht ein Viertel weniger ab, also <code>schaden - schaden / 4</code>.</li><li><code>PflanzenPokemon</code>: Bei <code>greifeAn</code> heilt es sich danach selbst um 3.</li></ul><p>Benutze mit <code>super</code> die Methode der Oberklasse, statt sie abzuschreiben.</p>',
      punkte: [ober('FeuerPokemon'), { t: 'Feuer: greifeAn macht 3 Schaden mehr', code: neu('a', 40, 50, 'FeuerPokemon') + neu('b', 60, 30) + 'a.greifeAn(b);\n' + aus('b.gibKp()'), soll: '47' }, ober('WasserPokemon'), { t: 'Wasser: ein Viertel weniger Schaden', code: neu('a', 60, 50, 'WasserPokemon') + 'a.nimmSchaden(20);\n' + aus('a.gibKp()'), soll: '45' }, { t: 'Wasser: Die KP werden nie negativ', code: neu('a', 60, 50, 'WasserPokemon') + 'a.nimmSchaden(200);\n' + aus('a.gibKp()'), soll: '0' },
        ober('PflanzenPokemon'), { t: 'Pflanze: greifeAn wirkt auf den Gegner', code: neu('a', 60, 50, 'PflanzenPokemon') + neu('b', 60, 30) + 'a.greifeAn(b);\n' + aus('b.gibKp()'), soll: '50' }, { t: 'Pflanze: heilt sich beim Angriff um 3', code: neu('a', 60, 50, 'PflanzenPokemon') + neu('b', 60, 30) + 'a.nimmSchaden(20);\na.greifeAn(b);\n' + aus('a.gibKp()'), soll: '43' }],
      tipps: ['Jede Unterklasse braucht einen Konstruktor, der mit <code>super(name, kp, angriff);</code> beginnt.', '<code>super.greifeAn(gegner);</code> führt den Angriff der Oberklasse aus. Danach kommt das Besondere.', 'Beim Wasser gibst du der Oberklasse einen kleineren Wert: <code>super.nimmSchaden(schaden - schaden / 4);</code>'],
      py: { tipps: ['Jede Unterklasse braucht einen Konstruktor, der mit <code>super().__init__(name, kp, angriff)</code> beginnt.', '<code>super().greifeAn(gegner)</code> führt den Angriff der Oberklasse aus. Danach kommt das Besondere.', 'Beim Wasser gibst du der Oberklasse einen kleineren Wert: <code>super().nimmSchaden(schaden - schaden // 4)</code>'] },
      loesung: { Typen: T4 }, falsch: [['Typen', '    super.greifeAn(gegner);\n    heile(3)', '    heile(3)'], ['Typen', 'gegner.nimmSchaden(3)', 'nimmSchaden(3)'], ['Typen', 'schaden - schaden / 4', 'schaden / 4'], ['Typen', '    super.greifeAn(gegner);\n    gegner', '    gegner']] },
    { titel: 'Trainer und Wechsel', datei: 'Trainer', lernt: 'Objekte als Attribute, Tauschen',
      text: '<p>Ein Trainer hat ein aktives Pokémon, eines in Reserve und zwei Heiltränke. Ein Teil der Klasse ist schon fertig. Ergänze:</p><ul><li><code>wechsle()</code> vertauscht <code>aktiv</code> und <code>reserve</code>, aber nur, wenn die Reserve nicht besiegt ist.</li><li><code>benutzeTrank()</code> heilt das aktive Pokémon um 20 und verbraucht einen Trank. Ohne Trank passiert nichts.</li><li><code>istGeschlagen()</code> liefert <code>true</code>, wenn beide Pokémon besiegt sind.</li></ul>',
      punkte: [{ t: 'wechsle() bringt die Reserve nach vorn', code: T + 't1.wechsle();\n' + aus('t1.gibAktiv().gibName()'), soll: 'B' }, { t: 'Das andere Pokémon ist danach in Reserve', code: T + 't1.wechsle();\n' + aus('t1.gibReserve().gibName()'), soll: 'A' }, { t: 'Zu einem besiegten Pokémon wird nicht gewechselt', code: T + 'b.nimmSchaden(60);\nt1.wechsle();\n' + aus('t1.gibAktiv().gibName()'), soll: 'A' },
        { t: 'benutzeTrank() heilt um 20', code: T + 'a.nimmSchaden(30);\nt1.benutzeTrank();\n' + aus('a.gibKp()'), soll: '30' }, { t: 'Es gibt nur zwei Tränke', code: T + 't1.wechsle();\nb.nimmSchaden(59);\nt1.benutzeTrank();\nt1.benutzeTrank();\nt1.benutzeTrank();\n' + aus('b.gibKp() + " " + t1.gibTraenke()'), soll: '41 0' },
        { t: 'istGeschlagen() ist false, solange noch eines kämpfen kann', code: T + 'a.nimmSchaden(40);\n' + aus('t1.istGeschlagen()'), soll: 'false' }, { t: 'istGeschlagen() ist true, wenn beide besiegt sind', code: T + 'a.nimmSchaden(40);\nb.nimmSchaden(60);\n' + aus('t1.istGeschlagen()'), soll: 'true' }],
      tipps: ['Zum Tauschen brauchst du eine lokale Hilfsvariable: <code>Pokemon hilf = aktiv;</code>', '„Nicht besiegt“ schreibst du mit <code>!</code>: <code>if (!reserve.istBesiegt()) { … }</code>', 'Zwei Bedingungen, die beide gelten sollen, verbindest du mit <code>&amp;&amp;</code>.'],
      py: { tipps: ['Zum Tauschen brauchst du eine lokale Hilfsvariable: <code>hilf = self.__aktiv</code>', '„Nicht besiegt“ schreibst du mit <code>not</code>: <code>if not self.__reserve.istBesiegt():</code>', 'Zwei Bedingungen, die beide gelten sollen, verbindest du mit <code>and</code>.'] },
      loesung: { Trainer: T5 }, falsch: [['Trainer', '      reserve = hilf;', '      reserve = aktiv;'], ['Trainer', 'if (!reserve.istBesiegt())', 'if (!aktiv.istBesiegt())'], ['Trainer', '&&', '||'], ['Trainer', '      traenke = traenke - 1;\n', '']] },
    { titel: 'Automatischer Kampf', datei: 'Kampf', lernt: 'Bedingte Wiederholung, Algorithmus',
      text: '<p>Zum Schluss steuert dein Programm den ganzen Kampf. Ergänze in der Klasse <code>Kampf</code>:</p><ul><li><code>runde(Trainer angreifer, Trainer gegner)</code>: Das aktive Pokémon des Angreifers greift das aktive Pokémon des Gegners an. Ist dieses danach besiegt, wechselt der Gegner.</li><li><code>kaempfe()</code>: Solange kein Trainer geschlagen ist, greift erst <code>trainer1</code> an, dann <code>trainer2</code> (falls er noch nicht geschlagen ist). Zurückgegeben wird der Name des Siegers.</li></ul>',
      punkte: [{ t: 'runde: Das Ziel verliert KP', code: T + 'Kampf k = new Kampf(t1, t2);\nk.runde(t1, t2);\n' + aus('c.gibKp() + " " + a.gibKp()'), soll: '20 40' }, { t: 'runde: Nach einer Niederlage wird gewechselt', code: T + 'Kampf k = new Kampf(t1, t2);\nc.nimmSchaden(25);\nk.runde(t1, t2);\n' + aus('t2.gibAktiv().gibName()'), soll: 'D' }, { t: 'runde: Vorher wird nicht gewechselt', code: T + 'Kampf k = new Kampf(t1, t2);\nk.runde(t1, t2);\n' + aus('t2.gibAktiv().gibName()'), soll: 'C' },
        { t: 'kaempfe: Das stärkere Team gewinnt', code: T + 'Kampf k = new Kampf(t1, t2);\n' + aus('k.kaempfe()'), soll: 'Rot' }, { t: 'kaempfe: Auch trainer2 kann gewinnen', code: T + 'Kampf k = new Kampf(t2, t1);\n' + aus('k.kaempfe()'), soll: 'Rot' }, { t: 'kaempfe: Bei gleichen Teams gewinnt, wer anfängt', code: TEAM(pk(40, 50), pk(40, 50), pk(40, 50), pk(40, 50)) + 'Kampf k = new Kampf(t1, t2);\n' + aus('k.kaempfe() + " " + t2.istGeschlagen() + " " + b.gibKp()'), soll: 'Rot true 10' }],
      tipps: ['Das aktive Pokémon bekommst du mit <code>angreifer.gibAktiv()</code>. Daran kannst du gleich weiter aufrufen: <code>angreifer.gibAktiv().greifeAn(…);</code>', 'Die Zahl der Runden steht vorher nicht fest. Nimm eine Wiederholung mit <code>while</code>.', 'Nach der Wiederholung ist genau ein Trainer geschlagen. Gib den Namen des anderen zurück.'],
      loesung: { Kampf: K6 }, falsch: [['Kampf', 'return trainer2.gibName();\n    } else {\n      return trainer1', 'return trainer1.gibName();\n    } else {\n      return trainer2'], ['Kampf', '      if (!trainer2.istGeschlagen()) {\n        runde(trainer2, trainer1);\n      }\n', ''], ['Kampf', 'gegner.gibAktiv().istBesiegt()', '!gegner.gibAktiv().istBesiegt()']] },
    { titel: 'Glücksangriff', zusatz: true, datei: 'Pokemon', lernt: 'Zufall',
      text: '<p>Ergänze in der Klasse <code>Pokemon</code> die Methode <code>gluecksangriff(Pokemon gegner)</code>. Sie wirkt wie <code>greifeAn</code>, aber mit 20 % Wahrscheinlichkeit ist der Schaden doppelt so groß.</p><p><code>Math.random()</code> liefert eine Zufallszahl ab 0 und kleiner als 1.</p>',
      punkte: [{ t: 'Der Schaden ist einfach oder doppelt', code: 'WUERFELN', fn2: (d, e) => d + e === 1000 || `Bei ${1000 - d - e} von 1000 Angriffen war der Schaden weder einfach noch doppelt.` }, { t: 'Etwa 20 % der Angriffe treffen doppelt', code: 'WUERFELN', fn2: d => d >= 140 && d <= 260 || `Von 1000 Angriffen trafen ${d} doppelt. Erwartet sind etwa 200.` }],
      tipps: ['<code>Math.random() &lt; 0.2</code> ist in etwa 20 % der Fälle wahr.', 'Berechne den Schaden zuerst in einer lokalen Variablen und verdopple ihn, wenn das Glück es will.'],
      py: { text: '<p>Ergänze in der Klasse <code>Pokemon</code> die Methode <code>gluecksangriff(gegner)</code>. Sie wirkt wie <code>greifeAn</code>, aber mit 20 % Wahrscheinlichkeit ist der Schaden doppelt so groß.</p><p><code>random.random()</code> liefert eine Zufallszahl ab 0 und kleiner als 1. Dafür muss ganz oben in der Datei <code>import random</code> stehen.</p>' },
      loesung: { Pokemon: Z1 }, falsch: [['Pokemon', '< 0.2', '> 0.2'], ['Pokemon', 'schaden * 2', 'schaden * 3']] },
    { titel: 'Typvorteile', zusatz: true, datei: 'Typen', lernt: 'Überschreiben mit Fallunterscheidung',
      text: '<p>Feuer ist stark gegen Pflanze, Pflanze gegen Wasser, Wasser gegen Feuer. Ergänze in <b>Pokemon</b>:</p><ul><li><code>gibTyp()</code> liefert <code>"Normal"</code>.</li><li><code>gibFaktor(Pokemon gegner)</code> liefert 1.</li><li><code>spezialangriff(Pokemon gegner)</code> macht den Schaden <code>angriff / 5 * gibFaktor(gegner)</code>.</li></ul><p>Überschreibe in den drei Unterklassen <code>gibTyp()</code> (<code>"Feuer"</code>, <code>"Wasser"</code>, <code>"Pflanze"</code>) und <code>gibFaktor</code>: Es liefert 2, wenn der Gegner den unterlegenen Typ hat, sonst 1. Du arbeitest hier in zwei Dateien.</p>',
      punkte: [{ t: 'gibTyp() passt in allen vier Klassen', code: neu('a', 9, 9) + neu('b', 9, 9, 'FeuerPokemon') + neu('c', 9, 9, 'WasserPokemon') + neu('d', 9, 9, 'PflanzenPokemon') + aus('a.gibTyp() + " " + b.gibTyp() + " " + c.gibTyp() + " " + d.gibTyp()'), soll: 'Normal Feuer Wasser Pflanze' },
        ...[['FeuerPokemon', 'PflanzenPokemon', 'WasserPokemon'], ['WasserPokemon', 'FeuerPokemon', 'PflanzenPokemon'], ['PflanzenPokemon', 'WasserPokemon', 'FeuerPokemon']].map(([k, s, n]) => ({ t: `${k}: Faktor 2 gegen ${s}, sonst 1`, code: neu('a', 9, 9, k) + neu('b', 9, 9, s) + neu('c', 9, 9, n) + neu('d', 9, 9) + aus('a.gibFaktor(b) + " " + a.gibFaktor(c) + " " + a.gibFaktor(a) + " " + a.gibFaktor(d)'), soll: '2 1 1 1' })),
        { t: 'spezialangriff benutzt den Faktor', code: neu('a', 60, 52, 'FeuerPokemon') + neu('b', 60, 30, 'PflanzenPokemon') + neu('c', 60, 30) + 'a.spezialangriff(b);\na.spezialangriff(c);\n' + aus('b.gibKp() + " " + c.gibKp()'), soll: '40 50' }],
      tipps: ['Zeichenketten vergleichst du mit <code>equals</code>: <code>gegner.gibTyp().equals("Pflanze")</code>', '<code>spezialangriff</code> schreibst du nur einmal in <code>Pokemon</code>. Welches <code>gibFaktor</code> läuft, entscheidet die Klasse des Objekts.'],
      py: { tipps: ['Zeichenketten vergleichst du mit <code>==</code>: <code>gegner.gibTyp() == "Pflanze"</code>', '<code>spezialangriff</code> schreibst du nur einmal in <code>Pokemon</code>. Welches <code>gibFaktor</code> läuft, entscheidet die Klasse des Objekts.'] },
      loesung: { Pokemon: zu(P3, TYP), Typen: T8 }, falsch: [['Typen', 'equals("Pflanze")', 'equals("Wasser")'], ['Pokemon', ' * gibFaktor(gegner)', '']] }];
  // Zusatzaufgaben ergänzen die eigene Klasse, statt sie zu ersetzen: Musterlösung enthält dann auch die andere Zusatzaufgabe, wenn sie schon da ist.
  let mitGlueck = zu(Z1, TYP);

  // ---------- Projekt übersetzen und prüfen ----------
  const lage = (teile, z) => { let n = 0; for (const [d, q] of teile) { const l = q.split('\n').length; if (z <= n + l) return { datei: d, zeile: Math.max(1, z - n) }; n += l; } const [d, q] = teile[teile.length - 1]; return { datei: d, zeile: q.split('\n').length }; };
  // Fehler im Quelltext einer Datei zuordnen
  const fehlerAus = (e, teile) => { if (!(e instanceof J.JavaFehler)) throw e; return { ...lage(teile, e.zeile || 1), text: e.message }; };
  // Übersetzt so viele Dateien wie möglich, höchstens bis „bis“. → {P, teile, fehler}
  function baue(dateien, bis = 'Kampf') {
    const teile = []; let P = null;
    for (const d of DATEIEN) { const neuT = [...teile, [d, dateien[d]]]; try { P = J.uebersetze(neuT.map(t => t[1]).join('\n')); } catch (e) { return { P, teile, fehler: fehlerAus(e, neuT) }; } teile.push([d, dateien[d]]); if (d === bis) break; }
    return { P, teile, fehler: null };
  }
  // Rechnet der Fehler im eigenen Quelltext, wird die Stelle mit angegeben
  const wo = (x, b) => x.zeile && x.zeile <= b.P.quelle.split('\n').length ? (o => `${o.datei}, Zeile ${o.zeile}: `)(lage(b.teile, x.zeile)) : '';
  const reihe = (s = 7) => () => { s = (s * 48271) % 2147483647; return s / 2147483647; };   // fester Zufall, damit die Prüfung immer gleich ausfällt
  let WUERFELN = 'Pokemon a = new Pokemon("A", 50, 50);\nint d = 0;\nint e = 0;\nfor (int i = 0; i < 1000; i++) {\n  Pokemon b = new Pokemon("B", 100, 10);\n  a.gluecksangriff(b);\n  if (b.gibKp() == 80) {\n    d++;\n  } else if (b.gibKp() == 90) {\n    e++;\n  }\n}\nSystem.out.println(d + " " + e);';
  // → {ok, fehler: {datei, zeile, text} | null, punkte: [{t, ok, text, code}]}
  function pruefe(i, dateien) {
    const e = E[i], b = baue(dateien, e.datei); if (b.fehler) return { ok: false, fehler: b.fehler, punkte: e.punkte.map(p => ({ t: p.t, ok: false })) };
    const punkte = e.punkte.map(p => {
      const code = p.code === 'WUERFELN' ? WUERFELN : p.code;
      try {
        if (p.fn) { const r = p.fn(b.P); return { t: p.t, ok: r === true, text: r === true ? '' : r }; }
        const ist = J.fuehreAus(J.uebersetze(b.P.quelle + '\n' + code), { max: 200000, zufall: reihe() }).ausgabe.trim();
        if (p.fn2) { const r = p.fn2(...ist.split(' ').map(Number)); return { t: p.t, ok: r === true, text: r === true ? '' : r }; }
        return { t: p.t, ok: ist === p.soll, code, text: ist === p.soll ? '' : `Erwartet: ${p.soll}. Dein Ergebnis: ${ist || '(keine Ausgabe)'}.` };
      } catch (x) { if (!(x instanceof J.JavaFehler)) throw x; return { t: p.t, ok: false, code: p.fn2 ? '' : code, text: wo(x, b) + x.message }; } });
    return { ok: punkte.every(p => p.ok), fehler: null, punkte };
  }
  // Musterlösung bis Etappe i eintragen. Was schon stimmt, bleibt unverändert.
  function loese(i, dateien) {
    const d = { ...dateien }, vor = E[i].zusatz ? [0, 1, 2, ...(i === 7 ? [3] : [])] : [...Array(i).keys()];
    for (const k of [...vor, i]) if (!pruefe(k, d).ok) { const glueck = k === 7 ? pruefe(6, d).ok : k === 6 && /\bspezialangriff\b/.test(d.Pokemon); Object.assign(d, E[k].loesung); if (glueck) d.Pokemon = mitGlueck; }
    return d;
  }

  const JAVA = { Pokemon: mitGlueck, Typen: T8 };   // Java-Fassung für die Übertragung in anderen Projekten
  // ---------- Python ----------
  if (py) {
    const umfeld = [mitGlueck, T8, T5, K6].join('\n'), q = s => PG.q(s, { umfeld }), IN = { Pokemon: 'Pokemon', Typen: 'FeuerPokemon', Trainer: 'Trainer', Kampf: 'Kampf' };
    mitGlueck = q(mitGlueck); WUERFELN = q(WUERFELN); for (const d of DATEIEN) VORLAGE[d] = q(VORLAGE[d]); VORLAGE.Pokemon = 'class Pokemon:\n    # Schreibe hier den Konstruktor. Er legt die Attribute an.\n    pass'; VORLAGE.Typen += '\n';
    for (const e of E) {
      const o = { umfeld, in: IN[e.datei], vars: { schaden: 'int', gegner: e.datei === 'Kampf' ? 'Trainer' : 'Pokemon', angreifer: 'Trainer' } }, L = e.loesung, p = e.py || {}; e.text = p.text || PG.html(e.text, o); e.tipps = p.tipps || e.tipps.map(t => PG.html(t, o)); e.loesung = Object.fromEntries(Object.entries(L).map(([d, s]) => [d, q(s)]));
      e.falsch = e.falsch.map(([d, a, b]) => { if (!L[d].includes(a)) throw new Error('Fehlerbeispiel passt nicht: ' + a); return [d, e.loesung[d], q(L[d].replace(a, () => b))]; }); for (const x of e.punkte) { x.t = PG.text(x.t); if (x.code && x.code !== 'WUERFELN') x.code = q(x.code); if (x.soll) x.soll = PG.text(x.soll); }
    }
  }

  const A = { JAVA, DATEIEN, VORLAGE, ETAPPEN: E, WUERFELN, baue, pruefe, loese, fehlerAus };
  (G.LernLab = G.LernLab || {}).arena = A; if (typeof module !== 'undefined') module.exports = A;
})();
