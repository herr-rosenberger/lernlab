// Musterprojekte zu den Szenarien der Projektwerkstatt. Sie dienen der Qualitätsprüfung (scripts/check.mjs) und als Lösung für Lehrkräfte. Die Seite lädt diese Datei nicht.
// In Node: require('./muster.js').projekt('arena') → vollständiger Projektstand
const { S, neu } = require('./szenarien.js'), P = require('./projekt.js'), PG = require('../../../js/prog.js'), A9 = require('../../9/monster-arena/etappen.js');
const aus = (...l) => l.map(x => `System.out.println(${x});`).join('\n');

const POKEMON = q => q.replace('  protected int angriff;\n', '  protected int angriff;\n  protected int level;\n  protected int erfahrung;\n').replace('    this.angriff = angriff;\n', '    this.angriff = angriff;\n    level = 1;\n    erfahrung = 0;\n').replace(/\n}$/, `

  public int gibLevel() {
    return level;
  }

  public void sammleErfahrung(int punkte) {
    erfahrung = erfahrung + punkte;
    while (erfahrung >= 100) {
      erfahrung = erfahrung - 100;
      level++;
      maxKp = maxKp + 10;
      kp = kp + 10;
      angriff = angriff + 5;
    }
  }
}`);

const M = {
  arena: { dateien: q => ({ Pokemon: POKEMON(q.Pokemon), Typen: q.Typen,
    Gegenstaende: `public class Gegenstand {
  protected String name;

  public Gegenstand(String name) {
    this.name = name;
  }

  public String gibName() {
    return name;
  }

  public void benutze(Pokemon ziel) {
  }
}

public class Heiltrank extends Gegenstand {
  private int punkte;

  public Heiltrank(String name, int punkte) {
    super(name);
    this.punkte = punkte;
  }

  public void benutze(Pokemon ziel) {
    ziel.heile(punkte);
  }
}`,
    Rucksack: `public class Rucksack {
  private Gegenstand[] plaetze;
  private int anzahl;

  public Rucksack(int plaetze) {
    this.plaetze = new Gegenstand[plaetze];
    anzahl = 0;
  }

  public int gibAnzahl() {
    return anzahl;
  }

  public boolean packeEin(Gegenstand g) {
    if (anzahl == plaetze.length) {
      return false;
    }
    plaetze[anzahl] = g;
    anzahl++;
    return true;
  }

  public void benutze(int stelle, Pokemon ziel) {
    if (stelle >= 0 && stelle < anzahl) {
      plaetze[stelle].benutze(ziel);
      for (int i = stelle; i < anzahl - 1; i++) {
        plaetze[i] = plaetze[i + 1];
      }
      anzahl--;
      plaetze[anzahl] = null;
    }
  }
}`,
    Welt: `public class Ort {
  private String name;
  private Ort[] nachbarn;
  private Pokemon wildes;

  public Ort(String name) {
    this.name = name;
    nachbarn = new Ort[4];
    wildes = null;
  }

  public String gibName() {
    return name;
  }

  public void setzeNachbar(int richtung, Ort ziel) {
    nachbarn[richtung] = ziel;
  }

  public Ort gibNachbar(int richtung) {
    return nachbarn[richtung];
  }

  public void setzeWildes(Pokemon p) {
    wildes = p;
  }

  public Pokemon gibWildes() {
    return wildes;
  }
}

public class Figur {
  private String name;
  private Pokemon pokemon;
  private Ort ort;

  public Figur(String name, Pokemon pokemon, Ort start) {
    this.name = name;
    this.pokemon = pokemon;
    ort = start;
  }

  public Ort gibOrt() {
    return ort;
  }

  public Pokemon gibPokemon() {
    return pokemon;
  }

  public boolean gehe(int richtung) {
    if (ort.gibNachbar(richtung) == null) {
      return false;
    }
    ort = ort.gibNachbar(richtung);
    return true;
  }
}`,
    Spiel: `public class Spiel {
  private Figur figur;
  private Rucksack rucksack;

  public Spiel() {
    Ort dorf = new Ort("Alabastia");
    Ort wald = new Ort("Vertania-Wald");
    Ort see = new Ort("See");
    dorf.setzeNachbar(0, wald);
    wald.setzeNachbar(2, dorf);
    wald.setzeNachbar(1, see);
    see.setzeNachbar(3, wald);
    wald.setzeWildes(new Pokemon("Raupy", 30, 20));
    figur = new Figur("Mia", new Pokemon("Evoli", 50, 40), dorf);
    rucksack = new Rucksack(3);
    rucksack.packeEin(new Heiltrank("Trank", 20));
  }

  public String anzeige() {
    Pokemon p = figur.gibPokemon();
    return "Ort: " + figur.gibOrt().gibName() + "\\n" + p.gibName() + ": " + p.gibKp() + " KP, Level " + p.gibLevel() + "\\nRucksack: " + rucksack.gibAnzahl();
  }

  public void gehe(int richtung) {
    if (!figur.gehe(richtung)) {
      System.out.println("Dort geht es nicht weiter.");
    }
  }

  public void kaempfe() {
    Pokemon wildes = figur.gibOrt().gibWildes();
    if (wildes == null) {
      System.out.println("Hier ist niemand.");
    } else {
      figur.gibPokemon().greifeAn(wildes);
      if (wildes.istBesiegt()) {
        System.out.println(wildes.gibName() + " ist besiegt.");
        figur.gibOrt().setzeWildes(null);
        figur.gibPokemon().sammleErfahrung(100);
      } else {
        wildes.greifeAn(figur.gibPokemon());
        System.out.println(wildes.gibName() + " hat noch " + wildes.gibKp() + " KP.");
      }
    }
  }

  public void trinke() {
    rucksack.benutze(0, figur.gibPokemon());
  }
}` }),
    tests: [['Neues Pokémon', `Pokemon p = new Pokemon("Glumanda", 39, 52);\n${aus('p.gibLevel()', 'p.gibKp()')}`, '1\n39'], ['Leerer Rucksack', `Rucksack r = new Rucksack(1);\n${aus('r.gibAnzahl()')}`, '0'], ['Rucksack ohne Platz', `Rucksack r = new Rucksack(0);\n${aus('r.packeEin(new Heiltrank("A", 1))')}`, 'false'], ['Kein Nachbar', `Ort o = new Ort("Wald");\n${aus('o.gibNachbar(3) == null')}`, 'true'], ['Kampf im Wald', `Spiel s = new Spiel();\ns.gehe(0);\ns.kaempfe();`, 'Raupy hat noch 22 KP.']] },

  kinojava: { dateien: () => ({
    Saal: `public class Saal {
  private boolean[] belegt;
  private int reihen;
  private int plaetze;

  public Saal(int reihen, int plaetze) {
    this.reihen = reihen;
    this.plaetze = plaetze;
    belegt = new boolean[reihen * plaetze];
  }

  private boolean gibtEs(int reihe, int platz) {
    return reihe >= 1 && reihe <= reihen && platz >= 1 && platz <= plaetze;
  }

  private int index(int reihe, int platz) {
    return (reihe - 1) * plaetze + platz - 1;
  }

  public boolean istFrei(int reihe, int platz) {
    return gibtEs(reihe, platz) && !belegt[index(reihe, platz)];
  }

  public boolean buche(int reihe, int platz) {
    if (!istFrei(reihe, platz)) {
      return false;
    }
    belegt[index(reihe, platz)] = true;
    return true;
  }

  public int zaehleFrei() {
    int frei = 0;
    for (int i = 0; i < belegt.length; i++) {
      if (!belegt[i]) {
        frei++;
      }
    }
    return frei;
  }
}`,
    Karten: `public class Karte {
  protected String film;
  protected double preis;

  public Karte(String film, double preis) {
    this.film = film;
    this.preis = preis;
  }

  public String gibFilm() {
    return film;
  }

  public double gibPreis() {
    return preis;
  }
}

public class KarteErmaessigt extends Karte {
  public KarteErmaessigt(String film, double preis) {
    super(film, preis);
  }

  public double gibPreis() {
    return preis * 0.75;
  }
}`,
    Vorstellung: `public class Vorstellung {
  private String film;
  private double preis;
  private Saal saal;
  private double einnahmen;

  public Vorstellung(String film, double preis, int reihen, int plaetze) {
    this.film = film;
    this.preis = preis;
    saal = new Saal(reihen, plaetze);
    einnahmen = 0.0;
  }

  public String gibFilm() {
    return film;
  }

  public Saal gibSaal() {
    return saal;
  }

  public double gibEinnahmen() {
    return einnahmen;
  }

  public Karte verkaufe(int reihe, int platz, boolean ermaessigt) {
    if (!saal.buche(reihe, platz)) {
      return null;
    }
    Karte karte;
    if (ermaessigt) {
      karte = new KarteErmaessigt(film, preis);
    } else {
      karte = new Karte(film, preis);
    }
    einnahmen = einnahmen + karte.gibPreis();
    return karte;
  }
}`,
    Kasse: `public class Kasse {
  private Vorstellung[] vorstellungen;
  private int anzahl;

  public Kasse(int plaetze) {
    vorstellungen = new Vorstellung[plaetze];
    anzahl = 0;
  }

  public boolean nimmAuf(Vorstellung v) {
    if (anzahl == vorstellungen.length) {
      return false;
    }
    vorstellungen[anzahl] = v;
    anzahl++;
    return true;
  }

  public Vorstellung suche(String film) {
    for (int i = 0; i < anzahl; i++) {
      if (vorstellungen[i].gibFilm().equals(film)) {
        return vorstellungen[i];
      }
    }
    return null;
  }

  public double gesamtEinnahmen() {
    double summe = 0.0;
    for (int i = 0; i < anzahl; i++) {
      summe = summe + vorstellungen[i].gibEinnahmen();
    }
    return summe;
  }
}

public class Schalter {
  private Vorstellung vorstellung;

  public Schalter() {
    vorstellung = new Vorstellung("Sternenstaub", 10.0, 3, 5);
  }

  public String anzeige() {
    String plan = "";
    for (int r = 1; r <= 3; r++) {
      for (int p = 1; p <= 5; p++) {
        if (vorstellung.gibSaal().istFrei(r, p)) {
          plan = plan + "O ";
        } else {
          plan = plan + "X ";
        }
      }
      plan = plan + "\\n";
    }
    return plan + "Einnahmen: " + vorstellung.gibEinnahmen();
  }

  public void verkaufe(int reihe, int platz, boolean ermaessigt) {
    if (vorstellung.verkaufe(reihe, platz, ermaessigt) == null) {
      System.out.println("Der Platz ist nicht frei.");
    } else {
      System.out.println("Verkauft.");
    }
  }
}` }),
    tests: [['Kleiner Saal', `Saal s = new Saal(1, 1);\n${aus('s.buche(1, 1)', 's.zaehleFrei()')}`, 'true\n0'], ['Platz 0', `Saal s = new Saal(2, 2);\n${aus('s.istFrei(1, 0)')}`, 'false'], ['Leere Kasse', `Kasse k = new Kasse(1);\n${aus('k.suche("A") == null')}`, 'true'], ['Ermäßigt', aus('new KarteErmaessigt("A", 10.0).gibPreis()'), '7.5'], ['Ohne Verkauf', aus('new Vorstellung("A", 10.0, 1, 1).gibEinnahmen()'), '0.0']] },

  center: { dateien: () => ({
    Tabellen: `CREATE TABLE trainer (
  nr INT PRIMARY KEY,
  name VARCHAR(30),
  ort VARCHAR(30)
);
CREATE TABLE pokemon (
  nr INT PRIMARY KEY,
  name VARCHAR(30),
  typ VARCHAR(20),
  trainerNr INT,
  FOREIGN KEY (trainerNr) REFERENCES trainer(nr)
);
CREATE TABLE pflegekraft (
  nr INT PRIMARY KEY,
  name VARCHAR(30)
);
CREATE TABLE zimmer (
  nr INT PRIMARY KEY,
  preis DOUBLE
);
CREATE TABLE behandlung (
  nr INT PRIMARY KEY,
  tag DATE,
  grund VARCHAR(40),
  kosten DOUBLE,
  pokemonNr INT,
  pflegekraftNr INT,
  FOREIGN KEY (pokemonNr) REFERENCES pokemon(nr),
  FOREIGN KEY (pflegekraftNr) REFERENCES pflegekraft(nr)
);
CREATE TABLE belegung (
  tag DATE,
  zimmerNr INT,
  pokemonNr INT,
  PRIMARY KEY (tag, zimmerNr),
  FOREIGN KEY (zimmerNr) REFERENCES zimmer(nr),
  FOREIGN KEY (pokemonNr) REFERENCES pokemon(nr)
);`,
    Daten: `INSERT INTO trainer VALUES (1, 'Mia', 'Azuria City'), (2, 'Tarek', 'Saffronia City'), (3, 'Lene', 'Azuria City');
INSERT INTO pokemon VALUES (1, 'Pikachu', 'Elektro', 1), (2, 'Evoli', 'Normal', 1), (3, 'Glumanda', 'Feuer', 2), (4, 'Enton', 'Wasser', 3);
INSERT INTO pflegekraft VALUES (1, 'Joy'), (2, 'Ben'), (3, 'Aylin');
INSERT INTO zimmer VALUES (101, 12.5), (102, 12.5), (103, 20);
INSERT INTO behandlung VALUES (1, '2027-03-01', 'Verbrennung', 30, 3, 1), (2, '2027-03-01', 'Kontrolle', 10, 1, 2), (3, '2027-03-02', 'Kopfschmerzen', 15, 4, 1), (4, '2027-03-02', 'Kontrolle', 10, 1, 1);
INSERT INTO belegung VALUES ('2027-03-01', 101, 3), ('2027-03-02', 101, 3), ('2027-03-02', 103, 4);`,
    Abfragen: `SELECT name, typ FROM pokemon ORDER BY name;
SELECT zimmerNr FROM belegung WHERE tag = '2027-03-02';
SELECT pokemon.name, trainer.name FROM pokemon JOIN trainer ON pokemon.trainerNr = trainer.nr;
SELECT pflegekraft.name, COUNT(*) AS anzahl FROM pflegekraft JOIN behandlung ON behandlung.pflegekraftNr = pflegekraft.nr GROUP BY pflegekraft.name ORDER BY anzahl DESC;
SELECT trainer.name, SUM(behandlung.kosten) AS rechnung FROM trainer JOIN pokemon ON pokemon.trainerNr = trainer.nr JOIN behandlung ON behandlung.pokemonNr = pokemon.nr GROUP BY trainer.name;`,
    Knoepfe: `-- Knopf: Zimmer buchen
INSERT INTO belegung VALUES (':tag', :zimmer, :pokemon);

-- Knopf: Belegung an einem Tag
SELECT belegung.zimmerNr, pokemon.name FROM belegung JOIN pokemon ON belegung.pokemonNr = pokemon.nr WHERE belegung.tag = ':tag';` }),
    tests: [['Rechnung für Mia', "SELECT SUM(behandlung.kosten) FROM behandlung JOIN pokemon ON behandlung.pokemonNr = pokemon.nr WHERE pokemon.trainerNr = 1;", '20'], ['Zimmer buchen', "INSERT INTO belegung VALUES ('2027-03-03', 102, 2);\nSELECT pokemonNr FROM belegung WHERE tag = '2027-03-03';", '2'], ['Umzug in ein anderes Zimmer', "UPDATE belegung SET zimmerNr = 102 WHERE tag = '2027-03-02' AND zimmerNr = 101;\nSELECT zimmerNr FROM belegung WHERE tag = '2027-03-02' ORDER BY zimmerNr;", '102\n103'], ['Absage', "DELETE FROM belegung WHERE pokemonNr = 3;\nSELECT COUNT(*) FROM belegung;", '1']] },

  kinosql: { dateien: () => ({
    Tabellen: `CREATE TABLE film (nr INT PRIMARY KEY, titel VARCHAR(40), dauer INT);
CREATE TABLE saal (nr INT PRIMARY KEY, name VARCHAR(20), plaetze INT);
CREATE TABLE kunde (nr INT PRIMARY KEY, name VARCHAR(30));
CREATE TABLE vorstellung (
  nr INT PRIMARY KEY, tag DATE, uhrzeit VARCHAR(5), preis DOUBLE, filmNr INT, saalNr INT,
  FOREIGN KEY (filmNr) REFERENCES film(nr),
  FOREIGN KEY (saalNr) REFERENCES saal(nr)
);
CREATE TABLE buchung (
  vorstellungNr INT, platz INT, kundeNr INT,
  PRIMARY KEY (vorstellungNr, platz),
  FOREIGN KEY (vorstellungNr) REFERENCES vorstellung(nr),
  FOREIGN KEY (kundeNr) REFERENCES kunde(nr)
);`,
    Daten: `INSERT INTO film VALUES (1, 'Sternenstaub', 112), (2, 'Die Turmuhr', 95), (3, 'Tiefseelicht', 128);
INSERT INTO saal VALUES (1, 'Rot', 80), (2, 'Blau', 40), (3, 'Studio', 20);
INSERT INTO kunde VALUES (1, 'Jonas'), (2, 'Elif'), (3, 'Paula');
INSERT INTO vorstellung VALUES (1, '2027-04-10', '18:00', 9, 1, 1), (2, '2027-04-10', '20:30', 11, 3, 2), (3, '2027-04-11', '18:00', 9, 1, 2);
INSERT INTO buchung VALUES (1, 12, 1), (1, 13, 1), (2, 5, 2), (3, 7, 3);`,
    Abfragen: `SELECT titel FROM film WHERE dauer < 120;
SELECT platz FROM buchung WHERE vorstellungNr = 1;
SELECT film.titel, vorstellung.uhrzeit FROM film JOIN vorstellung ON vorstellung.filmNr = film.nr WHERE vorstellung.tag = '2027-04-10';
SELECT film.titel, COUNT(*) AS karten FROM film JOIN vorstellung ON vorstellung.filmNr = film.nr JOIN buchung ON buchung.vorstellungNr = vorstellung.nr GROUP BY film.titel;
SELECT SUM(vorstellung.preis) AS einnahmen FROM vorstellung JOIN buchung ON buchung.vorstellungNr = vorstellung.nr;`,
    Knoepfe: `-- Knopf: Platz buchen
INSERT INTO buchung VALUES (:vorstellung, :platz, :kunde);` }),
    tests: [['Einnahmen', "SELECT SUM(vorstellung.preis) FROM vorstellung JOIN buchung ON buchung.vorstellungNr = vorstellung.nr;", '38'], ['Karte buchen', "INSERT INTO buchung VALUES (3, 8, 2);\nSELECT COUNT(*) FROM buchung WHERE vorstellungNr = 3;", '2'], ['Karte zurückgeben', "DELETE FROM buchung WHERE vorstellungNr = 1 AND platz = 13;\nSELECT platz FROM buchung WHERE vorstellungNr = 1;", '12'], ['Zwei Spalten', "SELECT nr, name FROM kunde WHERE nr = 2;", '2 | Elif']] }
};

function projekt(id) {
  const s = neu(id, P), m = M[id], q = PG.py && id === 'arena' ? A9.JAVA : Object.fromEntries(s.dateien.map(d => [d.n, d.q])), D = m.dateien(q), umfeld = Object.values(D).join('\n'), py = x => s.art === 'java' ? PG.q(x, { umfeld }) : x; s.klassen = []; s.bez = [];
  for (const [n, x] of Object.entries(D).map(([n, x]) => [n, py(x)])) { const d = s.dateien.find(y => y.n === n); if (d) d.q = x; else s.dateien.push({ id: P.neueId(), n, q: x, wer: -1 }); }
  s.tests = m.tests.map(([t, code, soll]) => ({ id: P.neueId(), t, code: py(code), soll: PG.py && s.art === 'java' ? soll.replace(/^(true|false|null)$/gm, x => PG.text(x)) : soll, anf: '' })); P.modellAus(s); return s;
}
module.exports = { projekt, ids: Object.keys(M), S, P };
