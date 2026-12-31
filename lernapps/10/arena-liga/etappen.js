// Projekt Arena-Liga (Informatik 10): Etappen, Vorlagen, Prüfpunkte und Musterlösungen. Läuft im Browser und in Node.
// Pokemon und Typen kommen aus der Monster-Arena der 9. Klasse (lernapps/9/monster-arena/etappen.js, Etappen 1 bis 4) und bleiben hier unverändert.
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, PG = (G.LernLab && G.LernLab.prog) || require('../../../js/prog.js'), { J, py, w } = PG, A9 = (G.LernLab && G.LernLab.arena) || require('../../9/monster-arena/etappen.js');
  const DATEIEN = ['Pokemon', 'Typen', 'Team', 'Attacken', 'Trainer', 'Turnier'], FEST = ['Pokemon', 'Typen'], basis = A9.loese(3, A9.VORLAGE);
  const zu = (q, m) => q.replace(/\n}$/, '\n\n' + m + '\n}');
  // Methode an eine schon übertragene Klasse anhängen
  const dazu = (q, m) => py ? q.trimEnd() + '\n\n' + m : zu(q, m);

  // ---------- Team ----------
  const team = (auf, gib) => `public class Team {
  private Pokemon[] mitglieder;
  private int anzahl;

  public Team(int plaetze) {
    mitglieder = new Pokemon[plaetze];
    anzahl = 0;
  }

  public int gibAnzahl() {
    return anzahl;
  }

  public boolean nimmAuf(Pokemon p) {
${auf}
  }

  public Pokemon gibPokemon(int stelle) {
${gib}
  }
}`;
  const T1 = team(`    if (anzahl == mitglieder.length) {
      return false;
    }
    mitglieder[anzahl] = p;
    anzahl = anzahl + 1;
    return true;`, `    if (stelle >= 0 && stelle < anzahl) {
      return mitglieder[stelle];
    }
    return null;`);
  const T2 = zu(T1, `  public int gesamtKp() {
    int summe = 0;
    for (int i = 0; i < anzahl; i++) {
      summe = summe + mitglieder[i].gibKp();
    }
    return summe;
  }

  public void heileAlle() {
    for (int i = 0; i < anzahl; i++) {
      mitglieder[i].heile(1000);
    }
  }

  public boolean istGeschlagen() {
    for (int i = 0; i < anzahl; i++) {
      if (!mitglieder[i].istBesiegt()) {
        return false;
      }
    }
    return true;
  }`);
  const T3 = zu(T2, `  public int suche(String name) {
    for (int i = 0; i < anzahl; i++) {
      if (mitglieder[i].gibName().equals(name)) {
        return i;
      }
    }
    return -1;
  }

  public int sucheKampfbereit() {
    for (int i = 0; i < anzahl; i++) {
      if (!mitglieder[i].istBesiegt()) {
        return i;
      }
    }
    return -1;
  }

  public void entferne(int stelle) {
    if (stelle >= 0 && stelle < anzahl) {
      for (int i = stelle; i < anzahl - 1; i++) {
        mitglieder[i] = mitglieder[i + 1];
      }
      anzahl = anzahl - 1;
      mitglieder[anzahl] = null;
    }
  }`);
  let TAUSCH = `  public void tausche(int a, int b) {
    if (a >= 0 && a < anzahl && b >= 0 && b < anzahl) {
      Pokemon hilf = mitglieder[a];
      mitglieder[a] = mitglieder[b];
      mitglieder[b] = hilf;
    }
  }`;

  // ---------- Attacken ----------
  const ATT = `public class Attacke {
  protected String name;

  public Attacke(String name) {
    this.name = name;
  }

  public String gibName() {
    return name;
  }

  public void wirke(Pokemon von, Pokemon auf) {
    von.greifeAn(auf);
  }
}`;
  const heil = r => `public class HeilAttacke extends Attacke {
  private int punkte;

  public HeilAttacke(String name, int punkte) {
    super(name);
    this.punkte = punkte;
  }

${r}
}`;
  const RISIKO = `public class RisikoAttacke extends Attacke {
  public RisikoAttacke(String name) {
    super(name);
  }

  public void wirke(Pokemon von, Pokemon auf) {
    super.wirke(von, auf);
    super.wirke(von, auf);
    von.nimmSchaden(8);
  }
}`;
  let SAUG = `public class SaugAttacke extends Attacke {
  public SaugAttacke(String name) {
    super(name);
  }

  public void wirke(Pokemon von, Pokemon auf) {
    int vorher = auf.gibKp();
    super.wirke(von, auf);
    von.heile(vorher - auf.gibKp());
  }
}`;
  const A4 = [ATT, heil(`  public void wirke(Pokemon von, Pokemon auf) {
    von.heile(punkte);
  }`), RISIKO].join('\n\n');

  // ---------- Trainer ----------
  const trainer = (f, w, s, g) => `public class Trainer {
  private String name;
  private Team team;
  private Pokemon aktiv;
  private Attacke[] attacken;

  public Trainer(String name) {
    this.name = name;
    team = new Team(4);
    aktiv = null;
    attacken = new Attacke[3];
    attacken[0] = new Attacke("Tackle");
    attacken[1] = new HeilAttacke("Genesung", 15);
    attacken[2] = new RisikoAttacke("Risikotackle");
  }

  public String gibName() {
    return name;
  }

  public Team gibTeam() {
    return team;
  }

  public Pokemon gibAktiv() {
    return aktiv;
  }

  public boolean fange(Pokemon p) {
${f}
  }

  public void wechsle(int stelle) {
${w}
  }

  public void setzeEin(int nr, Pokemon ziel) {
${s}
  }

  public boolean istGeschlagen() {
${g}
  }
}`;
  const R5 = trainer(`    if (aktiv == null) {
      aktiv = p;
    }
    return team.nimmAuf(p);`, `    Pokemon p = team.gibPokemon(stelle);
    if (p != null && !p.istBesiegt()) {
      aktiv = p;
    }`, `    if (nr >= 0 && nr < attacken.length) {
      attacken[nr].wirke(aktiv, ziel);
    }`, '    return team.istGeschlagen();');

  // ---------- Turnier ----------
  const turnier = (a, s) => `public class Turnier {
  private Trainer[] teilnehmer;
  private int[] punkte;

  public Turnier(Trainer[] teilnehmer) {
    this.teilnehmer = teilnehmer;
    punkte = new int[teilnehmer.length];
  }

  public int gibPunkte(int nr) {
    return punkte[nr];
  }

  private void zug(Trainer angreifer, Trainer gegner) {
    angreifer.setzeEin(0, gegner.gibAktiv());
    if (gegner.gibAktiv().istBesiegt() && !gegner.istGeschlagen()) {
      gegner.wechsle(gegner.gibTeam().sucheKampfbereit());
    }
  }

  // true, wenn a gewinnt. Nach 500 Runden ohne Entscheidung gewinnt b.
  public boolean gewinnt(Trainer a, Trainer b) {
    a.gibTeam().heileAlle();
    b.gibTeam().heileAlle();
    a.wechsle(0);
    b.wechsle(0);
    int runde = 0;
    while (runde < 500 && !a.istGeschlagen() && !b.istGeschlagen()) {
      zug(a, b);
      if (!b.istGeschlagen()) {
        zug(b, a);
      }
      runde++;
    }
    return b.istGeschlagen();
  }

  public void spieleAlle() {
${a}
  }

  public Trainer gibSieger() {
${s}
  }
}`;
  const U6 = turnier(`    for (int i = 0; i < teilnehmer.length; i++) {
      for (int j = i + 1; j < teilnehmer.length; j++) {
        if (gewinnt(teilnehmer[i], teilnehmer[j])) {
          punkte[i] = punkte[i] + 3;
        } else {
          punkte[j] = punkte[j] + 3;
        }
      }
    }`, `    int beste = 0;
    for (int i = 1; i < teilnehmer.length; i++) {
      if (punkte[i] > punkte[beste]) {
        beste = i;
      }
    }
    return teilnehmer[beste];`);
  const VORLAGE = { Pokemon: basis.Pokemon, Typen: basis.Typen,
    Team: team('    // Ist noch ein Platz frei? Dann kommt p an die nächste freie Stelle.\n    return false;', '    // Gib das Pokémon an der Stelle zurück oder null, wenn dort keines ist.\n    return null;'),
    Attacken: `${ATT}\n\n${heil('  // Überschreibe hier wirke.')}\n\n// Schreibe darunter die Klasse RisikoAttacke.\n`,
    Trainer: trainer('    // Nimm p ins Team auf. Das erste gefangene Pokémon wird aktiv.\n    return false;', '    // Das Pokémon an dieser Stelle im Team wird aktiv, wenn es kämpfen kann.', '    // Die Attacke mit dem Index nr wirkt vom aktiven Pokémon auf das Ziel.', '    // Frage das Team.\n    return false;'),
    Turnier: turnier('    // Jeder spielt einmal gegen jeden. Ein Sieg bringt 3 Punkte.', '    // Suche den Index mit den meisten Punkten.\n    return null;') };

  // ---------- Prüfpunkte ----------
  const aus = s => `System.out.println(${s});`, neu = (v, kp, a, k = 'Pokemon') => `Pokemon ${v} = new ${k}("${v.toUpperCase()}", ${kp}, ${a});\n`, DREI = neu('a', 40, 50) + neu('b', 60, 30) + neu('c', 30, 80), TM = (n = 4) => DREI + `Team t = new Team(${n});\nt.nimmAuf(a);\nt.nimmAuf(b);\nt.nimmAuf(c);\n`;
  const NAMEN = 't.gibPokemon(0).gibName() + t.gibPokemon(1).gibName()', TR = DREI + 'Trainer r = new Trainer("Mia");\nr.fange(a);\nr.fange(b);\n', erbt = k => ({ t: `${k} ist Unterklasse von Attacke`, fn: P => !P.klassen[k] ? `Die Klasse ${k} fehlt noch.` : P.klassen[k].ober === 'Attacke' || w(`Ergänze extends Attacke hinter ${k}.`, `Schreibe (Attacke) hinter ${k}.`) });
  const TURN = werte => `Trainer[] l = new Trainer[${werte.length}];\nfor (int i = 0; i < l.length; i++) {\n  l[i] = new Trainer("T" + i);\n}\n${werte.map((w, i) => `l[${i}].fange(new Pokemon("P${i}", 60, ${w}));`).join('\n')}\nTurnier t = new Turnier(l);\nt.spieleAlle();\n`, PKT = n => aus([...Array(n).keys()].map(i => `t.gibPunkte(${i})`).join(' + " " + '));

  const E = [
    { titel: 'Das Team als Feld', datei: 'Team', lernt: 'Feld, Index, Länge',
      text: '<p>In der 9. Klasse hatte ein Trainer nur zwei Pokémon. Jetzt bekommt er ein Team mit beliebig vielen Plätzen. Die Pokémon stehen im Feld <code>mitglieder</code>, das Attribut <code>anzahl</code> zählt die belegten Plätze.</p><ul><li><code>nimmAuf(Pokemon p)</code> speichert <code>p</code> an der nächsten freien Stelle und gibt <code>true</code> zurück. Ist das Team voll, passiert nichts, und die Rückgabe ist <code>false</code>.</li><li><code>gibPokemon(int stelle)</code> gibt das Pokémon an dieser Stelle zurück oder <code>null</code>, wenn dort keines ist.</li></ul>',
      punkte: [{ t: 'nimmAuf gibt true zurück, wenn Platz ist', code: DREI + 'Team t = new Team(4);\n' + aus('t.nimmAuf(a)'), soll: 'true' }, { t: 'Die Anzahl steigt mit jedem Pokémon', code: TM() + aus('t.gibAnzahl()'), soll: '3' }, { t: 'Das erste Pokémon hat den Index 0, das zweite den Index 1', code: TM() + aus(NAMEN), soll: 'AB' }, { t: 'Ein volles Team nimmt niemanden mehr auf', code: DREI + 'Team t = new Team(2);\nt.nimmAuf(a);\nt.nimmAuf(b);\n' + aus('t.nimmAuf(c) + " " + t.gibAnzahl()'), soll: 'false 2' }, { t: 'Leere Plätze und falsche Stellen liefern null', code: TM() + 'boolean x = t.gibPokemon(3) == null;\nboolean y = t.gibPokemon(-1) == null;\nboolean z = t.gibPokemon(9) == null;\n' + aus('x + " " + y + " " + z'), soll: 'true true true' }],
      tipps: ['Sind schon zwei Plätze belegt (Index 0 und 1), ist die nächste freie Stelle 2. Das ist genau der Wert von <code>anzahl</code>.', 'Das Team ist voll, wenn <code>anzahl == mitglieder.length</code>.', 'Prüfe in <code>gibPokemon</code> zuerst, ob die Stelle mindestens 0 und kleiner als <code>anzahl</code> ist.'],
      py: { text: '<p>In der 9. Klasse hatte ein Trainer nur zwei Pokémon. Jetzt bekommt er ein Team mit beliebig vielen Plätzen. Die Pokémon stehen im Feld <code>self.__mitglieder</code>. In Python ist das eine Liste mit fester Länge, freie Plätze enthalten <code>None</code>. Das Attribut <code>self.__anzahl</code> zählt die belegten Plätze.</p><ul><li><code>nimmAuf(p)</code> speichert das Pokémon <code>p</code> an der nächsten freien Stelle und gibt <code>True</code> zurück. Ist das Team voll, passiert nichts, und die Rückgabe ist <code>False</code>.</li><li><code>gibPokemon(stelle)</code> gibt das Pokémon an dieser Stelle zurück oder <code>None</code>, wenn dort keines ist.</li></ul>',
        tipps: ['Sind schon zwei Plätze belegt (Index 0 und 1), ist die nächste freie Stelle 2. Das ist genau der Wert von <code>self.__anzahl</code>.', 'Das Team ist voll, wenn <code>self.__anzahl == len(self.__mitglieder)</code>.', 'Prüfe in <code>gibPokemon</code> zuerst, ob die Stelle mindestens 0 und kleiner als <code>self.__anzahl</code> ist. Ein negativer Index zählt in Python von hinten, das ist hier nicht gewollt.'] },
      loesung: { Team: T1 }, falsch: [['Team', '    anzahl = anzahl + 1;\n', ''], ['Team', 'mitglieder[anzahl] = p', 'mitglieder[anzahl + 1] = p'], ['Team', '    if (anzahl == mitglieder.length) {\n      return false;\n    }\n', ''], ['Team', 'stelle >= 0 && stelle < anzahl', 'stelle >= 0']] },
    { titel: 'Das ganze Team', datei: 'Team', lernt: 'Feld mit einer Zählschleife durchlaufen',
      text: '<p>Ergänze drei Methoden, die alle Mitglieder durchgehen:</p><ul><li><code>gesamtKp()</code> gibt die Summe aller KP zurück (int).</li><li><code>heileAlle()</code> heilt jedes Pokémon vollständig. <code>heile(1000)</code> genügt, denn mehr als <code>maxKp</code> geht nicht.</li><li><code>istGeschlagen()</code> gibt <code>true</code> zurück, wenn kein Pokémon mehr kämpfen kann, sonst <code>false</code>.</li></ul><p>Achtung: Nur die ersten <code>anzahl</code> Plätze sind belegt. Dahinter steht <code>null</code>.</p>',
      punkte: [{ t: 'gesamtKp() addiert alle KP', code: TM() + aus('t.gesamtKp()'), soll: '130' }, { t: 'gesamtKp() eines leeren Teams ist 0', code: 'Team t = new Team(3);\n' + aus('t.gesamtKp()'), soll: '0' }, { t: 'heileAlle() heilt jedes Pokémon', code: TM() + 'a.nimmSchaden(25);\nc.nimmSchaden(30);\nt.heileAlle();\n' + aus('a.gibKp() + " " + b.gibKp() + " " + c.gibKp()'), soll: '40 60 30' }, { t: 'istGeschlagen() ist false, solange einer kämpfen kann', code: TM() + 'a.nimmSchaden(99);\nb.nimmSchaden(99);\n' + aus('t.istGeschlagen()'), soll: 'false' }, { t: 'Auch das erste Pokémon zählt', code: TM() + 'b.nimmSchaden(99);\nc.nimmSchaden(99);\n' + aus('t.istGeschlagen()'), soll: 'false' }, { t: 'istGeschlagen() ist true, wenn alle besiegt sind', code: TM() + 'a.nimmSchaden(99);\nb.nimmSchaden(99);\nc.nimmSchaden(99);\n' + aus('t.istGeschlagen()'), soll: 'true' }],
      tipps: ['Die Schleife geht über alle belegten Plätze: <code>for (int i = 0; i &lt; anzahl; i++) { … }</code>', 'Vereinbare die Summe vor der Schleife: <code>int summe = 0;</code>', 'Sobald du ein Pokémon findest, das nicht besiegt ist, steht das Ergebnis fest: <code>return false;</code>. Erst nach der Schleife kommt <code>return true;</code>.'],
      py: { tipps: ['Die Schleife geht über alle belegten Plätze: <code>for i in range(self.__anzahl):</code>', 'Lege die Summe vor der Schleife an: <code>summe = 0</code>', 'Sobald du ein Pokémon findest, das nicht besiegt ist, steht das Ergebnis fest: <code>return False</code>. Erst nach der Schleife kommt <code>return True</code>.'] },
      loesung: { Team: T2 }, falsch: [['Team', 'i < anzahl; i++) {\n      summe', 'i < mitglieder.length; i++) {\n      summe'], ['Team', 'summe = summe + mitglieder[i]', 'summe = mitglieder[i]'], ['Team', '    for (int i = 0; i < anzahl; i++) {\n      if (!mitglieder[i].istBesiegt()) {\n        return false;\n      }\n    }\n    return true;', '    return mitglieder[0].istBesiegt();'], ['Team', 'for (int i = 0; i < anzahl; i++) {\n      mitglieder', 'for (int i = 1; i < anzahl; i++) {\n      mitglieder']] },
    { titel: 'Suchen und Entfernen', datei: 'Team', lernt: 'Element suchen, Lücke schließen',
      text: '<p>Eine Verwaltung muss Objekte finden und wieder entfernen können:</p><ul><li><code>suche(String name)</code> gibt den Index des Pokémon mit diesem Namen zurück oder -1, wenn es nicht im Team ist.</li><li><code>sucheKampfbereit()</code> gibt den Index des ersten Pokémon zurück, das nicht besiegt ist, sonst -1.</li><li><code>entferne(int stelle)</code> nimmt das Pokémon an dieser Stelle aus dem Team. Alle dahinter rücken einen Platz nach vorn. Bei einer falschen Stelle passiert nichts.</li></ul>',
      punkte: [{ t: 'suche findet die richtige Stelle', code: TM() + aus('t.suche("A") + " " + t.suche("C")'), soll: '0 2' }, { t: 'suche liefert -1, wenn der Name fehlt', code: TM() + aus('t.suche("X")'), soll: '-1' }, { t: 'sucheKampfbereit überspringt besiegte Pokémon', code: TM() + 'a.nimmSchaden(99);\n' + aus('t.sucheKampfbereit()'), soll: '1' }, { t: 'sucheKampfbereit liefert -1, wenn alle besiegt sind', code: TM() + 'a.nimmSchaden(99);\nb.nimmSchaden(99);\nc.nimmSchaden(99);\n' + aus('t.sucheKampfbereit()'), soll: '-1' }, { t: 'entferne schließt die Lücke', code: TM() + 't.entferne(0);\n' + aus(NAMEN + ' + t.gibAnzahl()'), soll: 'BC2' }, { t: 'entferne klappt auch beim letzten Platz eines vollen Teams', code: TM(3) + 't.entferne(2);\n' + aus(NAMEN + ' + t.gibAnzahl()'), soll: 'AB2' }, { t: 'Eine falsche Stelle ändert nichts', code: TM() + 't.entferne(3);\nt.entferne(-1);\n' + aus('t.gibAnzahl()'), soll: '3' }, { t: 'Danach ist wieder Platz', code: TM(3) + 't.entferne(1);\n' + aus('t.nimmAuf(b) + " " + t.suche("B")'), soll: 'true 2' }],
      tipps: ['Namen vergleichst du mit <code>equals</code>: <code>mitglieder[i].gibName().equals(name)</code>', 'Aufrücken: <code>mitglieder[i] = mitglieder[i + 1];</code>. Beginne bei der Stelle, die frei wird.', 'Der letzte Schritt ist <code>i = anzahl - 2</code>, denn <code>i + 1</code> muss noch belegt sein. Verringere danach <code>anzahl</code>.'],
      py: { tipps: ['Namen vergleichst du mit <code>==</code>: <code>self.__mitglieder[i].gibName() == name</code>', 'Aufrücken: <code>self.__mitglieder[i] = self.__mitglieder[i + 1]</code>. Beginne bei der Stelle, die frei wird.', 'Im letzten Durchlauf ist i gleich <code>self.__anzahl - 2</code>, denn <code>i + 1</code> muss noch belegt sein. Verringere danach <code>self.__anzahl</code>.'] },
      loesung: { Team: T3 }, falsch: [['Team', '      anzahl = anzahl - 1;\n', ''], ['Team', 'mitglieder[i] = mitglieder[i + 1]', 'mitglieder[i + 1] = mitglieder[i]'], ['Team', 'i < anzahl - 1; i++', 'i < anzahl; i++'], ['Team', '    return -1;\n  }\n\n  public int sucheK', '    return 0;\n  }\n\n  public int sucheK']] },
    { titel: 'Attacken', datei: 'Attacken', lernt: 'Polymorphismus, Überschreiben von Methoden',
      text: '<p>Alle Attacken haben die Methode <code>wirke(Pokemon von, Pokemon auf)</code>, aber jede Art wirkt anders. Die Klasse <code>Attacke</code> ist fertig: Sie löst einen normalen Angriff aus.</p><ul><li><code>HeilAttacke</code>: heilt das eigene Pokémon (<code>von</code>) um <code>punkte</code>. Der Gegner verliert nichts.</li><li><code>RisikoAttacke</code>: wirkt zweimal wie eine normale Attacke. Danach verliert das eigene Pokémon 8 KP. Der Konstruktor hat nur den Parameter <code>name</code>.</li></ul><p>Am Ende stehen alle zusammen in einem Feld vom Typ <code>Attacke[]</code>. Welche Fassung von <code>wirke</code> läuft, entscheidet jedes Objekt selbst.</p>',
      punkte: [erbt('HeilAttacke'), { t: 'HeilAttacke heilt das eigene Pokémon', code: DREI + 'a.nimmSchaden(30);\nAttacke x = new HeilAttacke("H", 12);\nx.wirke(a, b);\n' + aus('a.gibKp() + " " + b.gibKp()'), soll: '22 60' }, erbt('RisikoAttacke'), { t: 'RisikoAttacke trifft doppelt und kostet 8 KP', code: DREI + 'Attacke x = new RisikoAttacke("R");\nx.wirke(a, b);\n' + aus('b.gibKp() + " " + a.gibKp()'), soll: '40 32' }, { t: 'gibName() funktioniert bei allen drei Klassen', code: 'Attacke x = new Attacke("N");\nAttacke y = new HeilAttacke("H", 5);\nAttacke z = new RisikoAttacke("R");\n' + aus('x.gibName() + y.gibName() + z.gibName()'), soll: 'NHR' }, { t: 'Im Feld wirkt jede Attacke auf ihre Weise', code: DREI + 'a.nimmSchaden(20);\nAttacke[] l = {new Attacke("N"), new HeilAttacke("H", 5), new RisikoAttacke("R")};\nfor (int i = 0; i < l.length; i++) {\n  l[i].wirke(a, b);\n  System.out.println(a.gibKp() + " " + b.gibKp());\n}', soll: '20 50\n25 50\n17 30' }],
      tipps: ['Der Kopf der Methode muss genau gleich sein: <code>public void wirke(Pokemon von, Pokemon auf)</code>', 'Das eigene Pokémon heilen: <code>von.heile(punkte);</code>', '<code>super.wirke(von, auf);</code> führt die normale Attacke aus. Das geht auch zweimal nacheinander.'],
      py: { text: '<p>Alle Attacken haben die Methode <code>wirke(von, auf)</code>, aber jede Art wirkt anders. Beide Parameter sind Pokémon. Die Klasse <code>Attacke</code> ist fertig: Sie löst einen normalen Angriff aus.</p><ul><li><code>HeilAttacke</code>: heilt das eigene Pokémon (<code>von</code>) um <code>self.__punkte</code>. Der Gegner verliert nichts.</li><li><code>RisikoAttacke</code>: wirkt zweimal wie eine normale Attacke. Danach verliert das eigene Pokémon 8 KP. Der Konstruktor hat neben <code>self</code> nur den Parameter <code>name</code>.</li></ul><p>Am Ende stehen alle zusammen in einem Feld. Welche Fassung von <code>wirke</code> läuft, entscheidet jedes Objekt selbst.</p>',
        tipps: ['Der Kopf der Methode muss genau gleich sein: <code>def wirke(self, von, auf):</code>', 'Das eigene Pokémon heilen: <code>von.heile(self.__punkte)</code>', '<code>super().wirke(von, auf)</code> führt die normale Attacke aus. Das geht auch zweimal nacheinander.'] },
      loesung: { Attacken: A4 }, falsch: [['Attacken', 'von.heile(punkte)', 'auf.heile(punkte)'], ['Attacken', '    super.wirke(von, auf);\n    super.wirke(von, auf);', '    super.wirke(von, auf);'], ['Attacken', 'von.nimmSchaden(8)', 'auf.nimmSchaden(8)'], ['Attacken', 'RisikoAttacke extends Attacke {\n  public RisikoAttacke(String name) {\n    super(name);', 'RisikoAttacke {\n  protected String name;\n  public RisikoAttacke(String name) {\n    this.name = name;']] },
    { titel: 'Der Trainer', datei: 'Trainer', lernt: 'Referenzen, Kommunikation zwischen Objekten, Datenkapselung',
      text: '<p>Ein Trainer kennt sein Team, sein aktives Pokémon und drei Attacken. Er greift nie direkt auf das Feld im Team zu, denn es ist ' + w('<code>private</code>', 'privat') + '. Stattdessen ruft er Methoden des Teams auf. Du brauchst die Etappen 1 bis 4.</p><ul><li><code>fange(Pokemon p)</code> nimmt <code>p</code> ins Team auf und gibt zurück, ob das geklappt hat. Das erste gefangene Pokémon wird aktiv.</li><li><code>wechsle(int stelle)</code> macht das Pokémon an dieser Stelle aktiv. Gibt es dort keines oder ist es besiegt, passiert nichts.</li><li><code>setzeEin(int nr, Pokemon ziel)</code> lässt die Attacke mit dem Index <code>nr</code> vom aktiven Pokémon auf das Ziel wirken. Bei einem falschen Index passiert nichts.</li><li><code>istGeschlagen()</code> fragt das Team.</li></ul>',
      punkte: [{ t: 'fange nimmt ins Team auf', code: TR + aus('r.gibTeam().gibAnzahl()'), soll: '2' }, { t: 'fange gibt zurück, ob noch Platz war', code: TR + 'r.fange(c);\n' + aus('r.fange(new Pokemon("D", 9, 9)) + " " + r.fange(new Pokemon("E", 9, 9))'), soll: 'true false' }, { t: 'Das erste Pokémon ist aktiv', code: TR + aus('r.gibAktiv().gibName()'), soll: 'A' }, { t: 'wechsle aktiviert das gewählte Pokémon', code: TR + 'r.wechsle(1);\n' + aus('r.gibAktiv().gibName()'), soll: 'B' }, { t: 'Leere Plätze und besiegte Pokémon werden nicht aktiv', code: TR + 'b.nimmSchaden(99);\nr.wechsle(1);\nr.wechsle(3);\n' + aus('r.gibAktiv().gibName()'), soll: 'A' }, { t: 'setzeEin(0, …) greift an', code: TR + 'r.setzeEin(0, c);\n' + aus('c.gibKp()'), soll: '20' }, { t: 'setzeEin(1, …) heilt das aktive Pokémon', code: TR + 'r.wechsle(1);\nb.nimmSchaden(50);\nr.setzeEin(1, c);\n' + aus('b.gibKp() + " " + c.gibKp()'), soll: '25 30' }, { t: 'Ein falscher Index ändert nichts', code: TR + 'r.setzeEin(3, c);\nr.setzeEin(-1, c);\n' + aus('c.gibKp()'), soll: '30' }, { t: 'istGeschlagen() fragt das ganze Team', code: TR + 'a.nimmSchaden(99);\nSystem.out.println(r.istGeschlagen());\nb.nimmSchaden(99);\n' + aus('r.istGeschlagen()'), soll: 'false\ntrue' }],
      tipps: ['„Noch kein aktives Pokémon“ erkennst du an <code>aktiv == null</code>.', 'Hole das Pokémon zuerst in eine lokale Variable: <code>Pokemon p = team.gibPokemon(stelle);</code>. Prüfe dann <code>p != null &amp;&amp; !p.istBesiegt()</code>.', 'Du brauchst keine Fallunterscheidung nach der Art der Attacke: <code>attacken[nr].wirke(aktiv, ziel);</code>'],
      py: { tipps: ['„Noch kein aktives Pokémon“ erkennst du an <code>self.__aktiv is None</code>.', 'Hole das Pokémon zuerst in eine lokale Variable: <code>p = self.__team.gibPokemon(stelle)</code>. Prüfe dann <code>p is not None and not p.istBesiegt()</code>.', 'Du brauchst keine Fallunterscheidung nach der Art der Attacke: <code>self.__attacken[nr].wirke(self.__aktiv, ziel)</code>'] },
      loesung: { Trainer: R5 }, falsch: [['Trainer', '    if (aktiv == null) {\n      aktiv = p;\n    }', '    aktiv = p;'], ['Trainer', 'p != null && !p.istBesiegt()', 'p != null'], ['Trainer', 'wirke(aktiv, ziel)', 'wirke(ziel, aktiv)'], ['Trainer', 'team.istGeschlagen()', 'aktiv.istBesiegt()'], ['Trainer', 'nr < attacken.length', 'nr <= attacken.length']] },
    { titel: 'Das Turnier', datei: 'Turnier', lernt: 'Zwei Felder, geschachtelte Schleifen, Maximum',
      text: '<p>Im Turnier spielt jeder Trainer einmal gegen jeden anderen. <code>teilnehmer</code> und <code>punkte</code> gehören zusammen: <code>punkte[2]</code> sind die Punkte von <code>teilnehmer[2]</code>. Die Methode <code>gewinnt(a, b)</code> führt einen Kampf aus und ist schon fertig.</p><ul><li><code>spieleAlle()</code> lässt jeden einmal gegen jeden antreten. Der Trainer mit dem kleineren Index steht bei <code>gewinnt</code> vorn und fängt damit an. Wer gewinnt, bekommt 3 Punkte.</li><li><code>gibSieger()</code> gibt den Trainer mit den meisten Punkten zurück. Bei Gleichstand gewinnt der mit dem kleineren Index.</li></ul>',
      punkte: [{ t: 'Zwei Trainer: Der Sieger bekommt 3 Punkte', code: TURN([20, 90]) + PKT(2), soll: '0 3' }, { t: 'Drei Trainer: Jeder spielt gegen jeden', code: TURN([50, 90, 20]) + PKT(3), soll: '3 6 0' }, { t: 'Vier Trainer: Insgesamt gibt es 6 Kämpfe', code: TURN([30, 60, 90, 45]) + PKT(4), soll: '0 6 9 3' }, { t: 'gibSieger() liefert den Trainer mit den meisten Punkten', code: TURN([30, 60, 90, 45]) + aus('t.gibSieger().gibName()'), soll: 'T2' }, { t: 'Auch der erste und der letzte Trainer können gewinnen', code: TURN([90, 60, 30]) + aus('t.gibSieger().gibName()') + '\nl[2].fange(new Pokemon("X", 400, 200));\nTurnier u = new Turnier(l);\nu.spieleAlle();\n' + aus('u.gibSieger().gibName()'), soll: 'T0\nT2' }, { t: 'Bei Gleichstand gewinnt der kleinere Index', code: 'Trainer[] l = {new Trainer("T0"), new Trainer("T1")};\nTurnier t = new Turnier(l);\n' + aus('t.gibSieger().gibName()'), soll: 'T0' }],
      tipps: ['Zwei Schleifen ineinander: außen <code>i</code>, innen <code>j</code>. Damit jedes Paar nur einmal vorkommt, beginnt <code>j</code> bei <code>i + 1</code>.', '<code>if (gewinnt(teilnehmer[i], teilnehmer[j])) { … } else { … }</code>', 'Merke dir in <code>beste</code> den Index mit den bisher meisten Punkten, nicht die Punkte selbst.'],
      py: { text: '<p>Im Turnier spielt jeder Trainer einmal gegen jeden anderen. Die Felder <code>self.__teilnehmer</code> und <code>self.__punkte</code> gehören zusammen: Die Punkte mit dem Index 2 gehören zum Teilnehmer mit dem Index 2. Die Methode <code>gewinnt(a, b)</code> führt einen Kampf aus und ist schon fertig.</p><ul><li><code>spieleAlle()</code> lässt jeden einmal gegen jeden antreten. Der Trainer mit dem kleineren Index steht bei <code>gewinnt</code> vorn und fängt damit an. Wer gewinnt, bekommt 3 Punkte.</li><li><code>gibSieger()</code> gibt den Trainer mit den meisten Punkten zurück. Bei Gleichstand gewinnt der mit dem kleineren Index.</li></ul>',
        tipps: ['Zwei Schleifen ineinander: außen <code>i</code>, innen <code>j</code>. Damit jedes Paar nur einmal vorkommt, beginnt <code>j</code> bei <code>i + 1</code>: <code>for j in range(i + 1, len(self.__teilnehmer)):</code>', '<code>if self.gewinnt(self.__teilnehmer[i], self.__teilnehmer[j]):</code> und danach ein <code>else:</code>', 'Merke dir in <code>beste</code> den Index mit den bisher meisten Punkten, nicht die Punkte selbst.'] },
      loesung: { Turnier: U6 }, falsch: [['Turnier', 'int j = i + 1', 'int j = 0'], ['Turnier', 'punkte[j] = punkte[j] + 3', 'punkte[i] = punkte[i] + 3'], ['Turnier', 'punkte[i] > punkte[beste]', 'punkte[i] >= punkte[beste]'], ['Turnier', 'return teilnehmer[beste]', 'return teilnehmer[0]']] },
    { titel: 'Reihenfolge ändern', zusatz: true, datei: 'Team', lernt: 'Elemente vertauschen',
      text: '<p>Ergänze in der Klasse <code>Team</code> die Methode <code>tausche(int a, int b)</code>. Sie vertauscht die Pokémon an den beiden Stellen. Ist eine der Stellen nicht belegt, passiert nichts.</p>',
      punkte: [{ t: 'Die Pokémon tauschen ihre Plätze', code: TM() + 't.tausche(0, 2);\n' + aus('t.suche("A") + " " + t.suche("B") + " " + t.suche("C")'), soll: '2 1 0' }, { t: 'Eine falsche Stelle ändert nichts', code: TM() + 't.tausche(0, 3);\nt.tausche(-1, 0);\n' + aus('t.suche("A") + " " + t.gibAnzahl()'), soll: '0 3' }],
      tipps: ['Wie beim Tauschen zweier Variablen brauchst du eine Hilfsvariable' + w(' vom Typ <code>Pokemon</code>', '') + '.', 'Prüfe beide Stellen, bevor du tauschst.'], loesung: { Team: zu(T3, TAUSCH) }, falsch: [['Team', '      mitglieder[b] = hilf;', '      mitglieder[b] = mitglieder[a];'], ['Team', 'a >= 0 && a < anzahl && b >= 0 && b < anzahl', 'a >= 0 && b >= 0']] },
    { titel: 'Kraft absaugen', zusatz: true, datei: 'Attacken', lernt: 'Eigene Unterklasse, Polymorphismus',
      text: '<p>Schreibe die Klasse <code>SaugAttacke</code> als Unterklasse von <code>Attacke</code> mit dem Parameter <code>name</code>. Sie greift normal an. Danach heilt sich das eigene Pokémon um so viele KP, wie der Gegner wirklich verloren hat.</p><p>Willst du sie im Kampf benutzen, ersetze im Konstruktor von <code>Trainer</code> eine der drei Attacken oder mach das Feld länger. An den übrigen Klassen musst du nichts ändern.</p>',
      punkte: [erbt('SaugAttacke'), { t: 'Der Gegner verliert KP, das eigene Pokémon gewinnt sie', code: DREI + 'a.nimmSchaden(30);\nAttacke x = new SaugAttacke("S");\nx.wirke(a, b);\n' + aus('a.gibKp() + " " + b.gibKp()'), soll: '20 50' }, { t: 'Es zählt nur der wirkliche Verlust', code: DREI + 'a.nimmSchaden(30);\nb.nimmSchaden(56);\nAttacke x = new SaugAttacke("S");\nx.wirke(a, b);\n' + aus('a.gibKp() + " " + b.gibKp()'), soll: '14 0' }],
      tipps: ['Merke dir die KP des Gegners vor dem Angriff in einer lokalen Variablen.', 'Der Verlust ist <code>vorher - auf.gibKp()</code>.'], loesung: { Attacken: A4 + '\n\n' + SAUG }, falsch: [['Attacken', 'vorher - auf.gibKp()', 'vorher'], ['Attacken', '    int vorher = auf.gibKp();\n    super.wirke(von, auf);', '    super.wirke(von, auf);\n    int vorher = auf.gibKp();']] }];
  // ---------- Python: alles aus der Java-Fassung übertragen, Texte unter py ersetzen die übertragenen ----------
  if (py) {
    const umfeld = [A9.JAVA.Pokemon, A9.JAVA.Typen, zu(T3, TAUSCH), A4, SAUG, R5, U6].join('\n'), q = s => PG.q(s, { umfeld }), IN = { Team: 'Team', Attacken: 'HeilAttacke', Trainer: 'Trainer', Turnier: 'Turnier' };
    const einzeln = m => { const v = q(T3), n = q(zu(T3, m)); return n.slice(v.trimEnd().length).replace(/^\n+/, ''); }; TAUSCH = einzeln(TAUSCH); SAUG = q(SAUG); for (const d of DATEIEN) if (!FEST.includes(d)) VORLAGE[d] = q(VORLAGE[d]) + (d === 'Attacken' ? '\n' : '');
    for (const e of E) {
      const o = { umfeld, in: IN[e.datei] }, L = e.loesung, p = e.py || {}; e.text = p.text || PG.html(e.text, o); e.tipps = p.tipps || e.tipps.map(t => PG.html(t, o)); e.loesung = Object.fromEntries(Object.entries(L).map(([d, s]) => [d, q(s)]));
      e.falsch = e.falsch.map(([d, a, b]) => { if (!L[d].includes(a)) throw new Error('Fehlerbeispiel passt nicht: ' + a); return [d, e.loesung[d], q(L[d].replace(a, () => b))]; }); for (const x of e.punkte) { x.t = PG.text(x.t); if (x.code) x.code = q(x.code); if (x.soll) x.soll = PG.text(x.soll); }
    }
  }
  const DIAGRAMM = { klassen: [{ n: 'Turnier', attr: ['punkte'], x: 0, y: 0 }, { n: 'Trainer', attr: ['name'], x: 1, y: 0 }, { n: 'Team', attr: ['anzahl'], x: 2, y: 0 }, { n: 'Attacke', attr: ['name'], x: 1, y: 1 }, { n: 'Pokemon', attr: ['name', 'kp', 'maxKp', 'angriff'], x: 2, y: 1 }, { n: 'HeilAttacke', attr: ['punkte'], x: 0, y: 2 }, { n: 'RisikoAttacke', attr: [], x: 1, y: 2 }],
    bez: [{ a: 'Turnier', b: 'Trainer', name: 'hat', ka: '1', kb: 'n' }, { a: 'Trainer', b: 'Team', name: 'hat', ka: '1', kb: '1' }, { a: 'Trainer', b: 'Attacke', name: 'beherrscht', ka: '1', kb: 'n' }, { a: 'Team', b: 'Pokemon', name: 'enthält', ka: '1', kb: 'n' }, { a: 'HeilAttacke', b: 'Attacke', erbt: true }, { a: 'RisikoAttacke', b: 'Attacke', erbt: true }] };

  // ---------- Projekt übersetzen und prüfen ----------
  function baue(dateien, bis = 'Turnier') {
    const teile = []; let P = null;
    for (const d of DATEIEN) { const neuT = [...teile, [d, dateien[d]]]; try { P = J.uebersetze(neuT.map(t => t[1]).join('\n')); } catch (e) { return { P, teile, fehler: A9.fehlerAus(e, neuT) }; } teile.push([d, dateien[d]]); if (d === bis) break; }
    return { P, teile, fehler: null };
  }
  // → {ok, fehler: {datei, zeile, text} | null, punkte: [{t, ok, text, code}]}
  function pruefe(i, dateien) {
    const e = E[i], b = baue(dateien, e.datei); if (b.fehler) return { ok: false, fehler: b.fehler, punkte: e.punkte.map(p => ({ t: p.t, ok: false })) };
    const zeilen = s => s.replace(/\n/g, ' | '), punkte = e.punkte.map(p => { try {
      if (p.fn) { const r = p.fn(b.P); return { t: p.t, ok: r === true, text: r === true ? '' : r }; }
      const ist = J.fuehreAus(J.uebersetze(b.P.quelle + '\n' + p.code)).ausgabe.trim(); return { t: p.t, ok: ist === p.soll, code: p.code, text: ist === p.soll ? '' : `Erwartet: ${zeilen(p.soll)}. Dein Ergebnis: ${zeilen(ist) || '(keine Ausgabe)'}.` };
    } catch (x) { if (!(x instanceof J.JavaFehler)) throw x; const o = p.fn ? null : A9.fehlerAus(x, [...b.teile, ['Test', p.code]]); return { t: p.t, ok: false, code: p.code, text: `${o && o.datei !== 'Test' ? `${o.datei}, Zeile ${o.zeile}: ` : ''}${x.message}` }; } });
    return { ok: punkte.every(p => p.ok), fehler: null, punkte };
  }
  // Musterlösung bis Etappe i eintragen. Was schon stimmt, bleibt unverändert, eine gelöste Zusatzaufgabe geht nicht verloren.
  function loese(i, dateien) {
    const d = { ...dateien }, vor = i === 6 ? [0, 1, 2] : i === 7 ? [3] : [...Array(i).keys()];
    for (const k of [...vor, i]) if (!pruefe(k, d).ok) { const tausch = k < 3 && /\btausche\s*\(/.test(d.Team), saug = k === 3 && /\bSaugAttacke\b/.test(d.Attacken); Object.assign(d, E[k].loesung); if (tausch) d.Team = dazu(d.Team, TAUSCH); if (saug) d.Attacken += '\n\n' + SAUG; }
    return d;
  }
  // Übernimmt Pokemon und Typen aus einem Projekt der 9. Klasse, wenn die Etappen 1 bis 4 dort bestanden sind
  function basisAus(d) { const offen = [0, 1, 2, 3].find(k => !A9.pruefe(k, { ...A9.VORLAGE, ...d }).ok); return offen === undefined ? { Pokemon: d.Pokemon, Typen: d.Typen } : { offen: offen + 1 }; }

  const X = { DATEIEN, FEST, VORLAGE, ETAPPEN: E, DIAGRAMM, baue, pruefe, loese, basisAus, fehlerAus: A9.fehlerAus };
  (G.LernLab = G.LernLab || {}).liga10 = X; if (typeof module !== 'undefined') module.exports = X;
})();
