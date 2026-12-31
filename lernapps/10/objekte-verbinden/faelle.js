// Objekte verbinden: Fälle vom Klassendiagramm zum Java-Code. Läuft im Browser und in Node, scripts/check.mjs prüft alle Aufgaben.
// Neuer Fall: diagramm (js/klassendiagramm.js), bez: [{t: Frage, o: [[Code, Hinweis], …]}] (erste Antwort ist richtig), quelle mit den Stellen //A0, //A1 …,
// auf: [{t, vorlage, loesung, tests: [[Aufruf, Ausgabe, Hinweis?]], falsch, tipp, muss?}], plus: Nachfrage {t, o, w} (erste Antwort ist richtig).
(() => {
  const FAELLE = [
    { titel: 'Paketdienst', text: 'Bei einem Paketdienst fährt jeder Fahrer genau einen Transporter. In einen Transporter passen mehrere Pakete.',
      diagramm: { klassen: [{ n: 'Fahrer', attr: ['name'], x: 0, y: 0 }, { n: 'Transporter', attr: ['anzahl'], x: 1, y: 0 }, { n: 'Paket', attr: ['ziel', 'gewicht'], x: 2, y: 0 }], bez: [{ a: 'Fahrer', b: 'Transporter', name: 'fährt', ka: '1', kb: '1' }, { a: 'Transporter', b: 'Paket', name: 'lädt', ka: '1', kb: 'n' }] },
      bez: [
        { t: 'Der Fahrer soll seinen Transporter kennen. Welches Attribut bekommt die Klasse Fahrer?', o: [['private Transporter transporter;', ''], ['private Transporter[] transporter;', 'Ein Fahrer fährt genau einen Transporter. Dafür braucht man kein Feld.'], ['private String transporter;', 'Über einen Text kann der Fahrer keine Methoden des Transporters aufrufen.']] },
        { t: 'Der Transporter soll seine Pakete kennen. Welches Attribut bekommt die Klasse Transporter?', o: [['private Paket[] pakete;', ''], ['private Paket pakete;', 'Diese Variable kann nur auf ein einziges Paket verweisen.'], ['private int pakete;', 'Eine Zahl sagt nur, wie viele Pakete es sind, nicht welche.']] }],
      quelle: `public class Paket {
  private String ziel;
  private int gewicht;

  public Paket(String ziel, int gewicht) {
    this.ziel = ziel;
    this.gewicht = gewicht;
  }

  public int gibGewicht() {
    return gewicht;
  }
}

public class Transporter {
  private Paket[] pakete;
  private int anzahl;

  public Transporter(int plaetze) {
    pakete = new Paket[plaetze];
    anzahl = 0;
  }

  public int gibAnzahl() {
    return anzahl;
  }

//A0

//A1
}

public class Fahrer {
  private String name;
  private Transporter transporter;

  public Fahrer(String name, Transporter transporter) {
    this.name = name;
    this.transporter = transporter;
  }

//A2
}`,
      auf: [
        { t: 'Schreibe für Transporter die Methode <code>lade</code>. Sie legt das Paket auf den nächsten freien Platz und gibt true zurück. Ist kein Platz mehr frei, ändert sich nichts und das Ergebnis ist false.', tipp: 'anzahl ist der Index des nächsten freien Platzes. Voll ist der Transporter, wenn anzahl gleich pakete.length ist.', vorlage: 'public boolean lade(Paket p) {\n\n}', loesung: 'public boolean lade(Paket p) {\n  if (anzahl == pakete.length) {\n    return false;\n  }\n  pakete[anzahl] = p;\n  anzahl++;\n  return true;\n}',
          tests: [['Transporter t = new Transporter(2);\nSystem.out.println(t.lade(new Paket("Ulm", 4)));\nSystem.out.println(t.gibAnzahl());', 'true\n1'], ['Transporter t = new Transporter(1);\nt.lade(new Paket("Ulm", 4));\nSystem.out.println(t.lade(new Paket("Hof", 7)));\nSystem.out.println(t.gibAnzahl());', 'false\n1', 'In diesen Transporter passt nur ein Paket.']], falsch: ['public boolean lade(Paket p) {\n  pakete[anzahl] = p;\n  anzahl++;\n  return true;\n}', 'public boolean lade(Paket p) {\n  if (anzahl == pakete.length) {\n    return false;\n  }\n  pakete[anzahl] = p;\n  return true;\n}'] },
        { t: 'Schreibe für Transporter die Methode <code>gibGesamtgewicht</code>. Sie addiert das Gewicht aller geladenen Pakete.', tipp: 'Laufe nur bis anzahl. Auf den freien Plätzen steht null.', vorlage: 'public int gibGesamtgewicht() {\n  int summe = 0;\n\n  return summe;\n}', loesung: 'public int gibGesamtgewicht() {\n  int summe = 0;\n  for (int i = 0; i < anzahl; i++) {\n    summe = summe + pakete[i].gibGewicht();\n  }\n  return summe;\n}',
          tests: [['Transporter t = new Transporter(3);\nt.lade(new Paket("Ulm", 4));\nt.lade(new Paket("Hof", 7));\nSystem.out.println(t.gibGesamtgewicht());', '11'], ['Transporter t = new Transporter(3);\nSystem.out.println(t.gibGesamtgewicht());', '0', 'Der Transporter ist noch leer.']], falsch: ['public int gibGesamtgewicht() {\n  int summe = 0;\n  for (int i = 0; i < pakete.length; i++) {\n    summe = summe + pakete[i].gibGewicht();\n  }\n  return summe;\n}'] },
        { t: 'Schreibe für Fahrer die Methode <code>gibLadung</code>. Der Fahrer fragt seinen Transporter nach dem Gesamtgewicht und gibt es zurück.', tipp: 'Rufe beim Attribut transporter die Methode gibGesamtgewicht() auf.', vorlage: 'public int gibLadung() {\n\n}', loesung: 'public int gibLadung() {\n  return transporter.gibGesamtgewicht();\n}',
          tests: [['Transporter t = new Transporter(3);\nFahrer f = new Fahrer("Ina", t);\nt.lade(new Paket("Ulm", 4));\nt.lade(new Paket("Hof", 9));\nSystem.out.println(f.gibLadung());', '13'], ['Fahrer f = new Fahrer("Ina", new Transporter(1));\nSystem.out.println(f.gibLadung());', '0']], falsch: ['public int gibLadung() {\n  return transporter.gibAnzahl();\n}'] }],
      plus: { t: 'Im Test wird das Paket erst nach dem Erzeugen des Fahrers geladen. Warum kennt der Fahrer trotzdem das richtige Gewicht?', o: ['Er hat eine Referenz auf denselben Transporter, nicht eine Kopie.', 'Der Transporter schickt ihm bei jedem Paket eine Nachricht.', 'Der Konstruktor von Fahrer wird erneut ausgeführt.'], w: ['', 'In der Methode lade wird der Fahrer nicht erwähnt.', 'Ein Konstruktor läuft nur einmal, beim Erzeugen mit new.'] } },

    { titel: 'Fahrradverleih', text: 'An einer Station stehen mehrere Fahrräder. Ein Kunde kann immer nur ein Fahrrad gleichzeitig ausleihen.',
      diagramm: { klassen: [{ n: 'Station', attr: ['ort'], x: 0, y: 0 }, { n: 'Fahrrad', attr: ['nummer', 'frei'], x: 1, y: 0 }, { n: 'Kunde', attr: ['name'], x: 2, y: 0 }], bez: [{ a: 'Station', b: 'Fahrrad', name: 'verwaltet', ka: '1', kb: 'n' }, { a: 'Kunde', b: 'Fahrrad', name: 'leiht', ka: '1', kb: '1' }] },
      bez: [
        { t: 'Die Station soll ihre Fahrräder kennen. Welches Attribut bekommt die Klasse Station?', o: [['private Fahrrad[] raeder;', ''], ['private Fahrrad rad;', 'Damit kennt die Station nur ein einziges Fahrrad.'], ['private Kunde[] raeder;', 'Hier sollen Fahrräder gespeichert werden, keine Kunden.']] },
        { t: 'Der Kunde soll sein Fahrrad kennen. Welches Attribut bekommt die Klasse Kunde?', o: [['private Fahrrad rad;', ''], ['private Fahrrad[] rad;', 'Ein Kunde leiht immer nur ein Fahrrad gleichzeitig.'], ['private boolean rad;', 'Damit weiß man nur, ob der Kunde ein Rad hat, aber nicht welches.']] },
        { t: 'Welchen Wert hat dieses Attribut, wenn der Kunde gerade kein Fahrrad hat?', o: [['null', ''], ['0', '0 ist eine Zahl. Hier geht es um eine Referenz.'], ['false', 'false gehört zum Datentyp boolean.']] }],
      quelle: `public class Fahrrad {
  private int nummer;
  private boolean frei;

  public Fahrrad(int nummer) {
    this.nummer = nummer;
    frei = true;
  }

  public int gibNummer() {
    return nummer;
  }

  public boolean istFrei() {
    return frei;
  }

  public void setzeFrei(boolean neu) {
    frei = neu;
  }
}

public class Station {
  private String ort;
  private Fahrrad[] raeder;

  public Station(String ort, Fahrrad[] raeder) {
    this.ort = ort;
    this.raeder = raeder;
  }

//A0

//A1
}

public class Kunde {
  private String name;
  private Fahrrad rad;

  public Kunde(String name) {
    this.name = name;
    rad = null;
  }

  public Fahrrad gibRad() {
    return rad;
  }

//A2
}`,
      auf: [
        { t: 'Schreibe für Station die Methode <code>zaehleFreie</code>. Sie gibt zurück, wie viele Fahrräder gerade frei sind.', tipp: 'Frage jedes Fahrrad mit raeder[i].istFrei().', vorlage: 'public int zaehleFreie() {\n\n}', loesung: 'public int zaehleFreie() {\n  int n = 0;\n  for (int i = 0; i < raeder.length; i++) {\n    if (raeder[i].istFrei()) {\n      n++;\n    }\n  }\n  return n;\n}',
          tests: [['Fahrrad[] r = {new Fahrrad(1), new Fahrrad(2), new Fahrrad(3)};\nStation s = new Station("Markt", r);\nr[1].setzeFrei(false);\nSystem.out.println(s.zaehleFreie());', '2'], ['Fahrrad[] r = {new Fahrrad(1), new Fahrrad(2)};\nStation s = new Station("Markt", r);\nSystem.out.println(s.zaehleFreie());', '2']], falsch: ['public int zaehleFreie() {\n  return raeder.length;\n}', 'public int zaehleFreie() {\n  int n = 0;\n  for (int i = 1; i < raeder.length; i++) {\n    if (raeder[i].istFrei()) {\n      n++;\n    }\n  }\n  return n;\n}'] },
        { t: 'Schreibe für Station die Methode <code>gibFreiesRad</code>. Sie gibt das erste freie Fahrrad zurück. Ist keines frei, gibt sie null zurück.', tipp: 'Sobald ein freies Fahrrad gefunden ist, beendet return die Methode. Nach der Schleife steht return null;', vorlage: 'public Fahrrad gibFreiesRad() {\n\n}', loesung: 'public Fahrrad gibFreiesRad() {\n  for (int i = 0; i < raeder.length; i++) {\n    if (raeder[i].istFrei()) {\n      return raeder[i];\n    }\n  }\n  return null;\n}',
          tests: [['Fahrrad[] r = {new Fahrrad(11), new Fahrrad(12), new Fahrrad(13)};\nStation s = new Station("Markt", r);\nr[0].setzeFrei(false);\nSystem.out.println(s.gibFreiesRad().gibNummer());', '12', 'Gesucht ist das erste freie Fahrrad.'], ['Fahrrad[] r = {new Fahrrad(11)};\nStation s = new Station("Markt", r);\nr[0].setzeFrei(false);\nSystem.out.println(s.gibFreiesRad() == null);', 'true', 'Kein Fahrrad ist frei.']], falsch: ['public Fahrrad gibFreiesRad() {\n  return raeder[0];\n}', 'public Fahrrad gibFreiesRad() {\n  Fahrrad f = null;\n  for (int i = 0; i < raeder.length; i++) {\n    if (raeder[i].istFrei()) {\n      f = raeder[i];\n    }\n  }\n  return f;\n}'] },
        { t: 'Schreibe für Kunde die Methode <code>leihe</code>. Der Kunde bittet die Station um ein freies Fahrrad, merkt es sich und setzt es auf nicht frei. Das Ergebnis ist true. Hat er schon ein Fahrrad oder ist keines frei, ändert sich nichts und das Ergebnis ist false.', tipp: 'Prüfe zuerst, ob rad != null ist. Speichere danach das Ergebnis von s.gibFreiesRad() in einer lokalen Variablen.', vorlage: 'public boolean leihe(Station s) {\n\n}', loesung: 'public boolean leihe(Station s) {\n  if (rad != null) {\n    return false;\n  }\n  Fahrrad f = s.gibFreiesRad();\n  if (f == null) {\n    return false;\n  }\n  rad = f;\n  rad.setzeFrei(false);\n  return true;\n}',
          tests: [['Fahrrad[] r = {new Fahrrad(11), new Fahrrad(12)};\nStation s = new Station("Markt", r);\nKunde k = new Kunde("Leo");\nSystem.out.println(k.leihe(s));\nSystem.out.println(k.gibRad().gibNummer());\nSystem.out.println(s.zaehleFreie());', 'true\n11\n1'], ['Fahrrad[] r = {new Fahrrad(11), new Fahrrad(12)};\nStation s = new Station("Markt", r);\nKunde k = new Kunde("Leo");\nk.leihe(s);\nSystem.out.println(k.leihe(s));\nSystem.out.println(s.zaehleFreie());', 'false\n1', 'Der Kunde hat schon ein Fahrrad.'], ['Fahrrad[] r = {new Fahrrad(11)};\nStation s = new Station("Markt", r);\nKunde a = new Kunde("Leo");\nKunde b = new Kunde("Mia");\na.leihe(s);\nSystem.out.println(b.leihe(s));', 'false', 'Es ist kein Fahrrad mehr frei.']], falsch: ['public boolean leihe(Station s) {\n  rad = s.gibFreiesRad();\n  rad.setzeFrei(false);\n  return true;\n}', 'public boolean leihe(Station s) {\n  if (rad != null) {\n    return false;\n  }\n  rad = s.gibFreiesRad();\n  return rad != null;\n}'] }],
      plus: { t: 'Warum setzt der Kunde nicht einfach <code>rad.frei = false;</code>?', o: ['frei ist private. Von außen geht es nur über eine Methode des Fahrrads.', 'Weil frei vom Typ boolean ist.', 'Weil rad nur eine Kopie des Fahrrads ist.'], w: ['', 'Auch einem boolean kann man mit = einen Wert zuweisen.', 'rad verweist auf dasselbe Objekt wie das Feld der Station.'] } },

    { titel: 'Sportverein', text: 'Ein Sportverein verwaltet seine Mitglieder. Alle zahlen den Grundbeitrag von 60 €. Handballer zahlen zusätzlich 24 € für ihre Sparte.',
      diagramm: { klassen: [{ n: 'Verein', attr: ['anzahl'], x: 0, y: 0 }, { n: 'Mitglied', attr: ['name'], x: 1, y: 0 }, { n: 'Handballer', attr: [], x: 1, y: 1 }], bez: [{ a: 'Verein', b: 'Mitglied', name: 'hat', ka: '1', kb: 'n' }, { a: 'Handballer', b: 'Mitglied', erbt: true }] },
      bez: [
        { t: 'Der Verein soll alle Mitglieder kennen, auch die Handballer. Welches Attribut bekommt die Klasse Verein?', o: [['private Mitglied[] mitglieder;', ''], ['private Handballer[] mitglieder;', 'In dieses Feld passen nur Handballer.'], ['private Mitglied mitglieder;', 'Damit kennt der Verein nur ein einziges Mitglied.']] },
        { t: 'Jeder Handballer ist ein Mitglied. Wie beginnt die Klasse Handballer?', o: [['public class Handballer extends Mitglied {', ''], ['public class Mitglied extends Handballer {', 'Dann wäre jedes Mitglied ein Handballer.'], ['public class Handballer {\n  private Mitglied mitglied;', 'Das hieße: Ein Handballer hat ein Mitglied. Er ist aber selbst eines.']] }],
      quelle: `public class Mitglied {
  private String name;

  public Mitglied(String name) {
    this.name = name;
  }

  public String gibName() {
    return name;
  }

  public int beitrag() {
    return 60;
  }
}

//A0

public class Verein {
  private Mitglied[] mitglieder;
  private int anzahl;

  public Verein(int plaetze) {
    mitglieder = new Mitglied[plaetze];
    anzahl = 0;
  }

  public void nimmAuf(Mitglied m) {
    if (anzahl < mitglieder.length) {
      mitglieder[anzahl] = m;
      anzahl++;
    }
  }

  public int gibAnzahl() {
    return anzahl;
  }

//A1

//A2
}`,
      auf: [
        { t: 'Schreibe die Klasse <code>Handballer</code> als Unterklasse von Mitglied. Sie überschreibt <code>beitrag</code>: Zum Beitrag der Oberklasse kommen 24 € dazu.', tipp: 'super.beitrag() liefert den Grundbeitrag. Der Konstruktor beginnt mit super(name);', muss: [['super\\s*\\.\\s*beitrag', 'Rufe die Methode der Oberklasse mit super.beitrag() auf. Dann passt der Beitrag auch, wenn sich der Grundbeitrag ändert.']], vorlage: 'public class Handballer extends Mitglied {\n  public Handballer(String name) {\n    super(name);\n  }\n\n}', loesung: 'public class Handballer extends Mitglied {\n  public Handballer(String name) {\n    super(name);\n  }\n\n  public int beitrag() {\n    return super.beitrag() + 24;\n  }\n}',
          tests: [['Handballer h = new Handballer("Aylin");\nSystem.out.println(h.beitrag());', '84'], ['Mitglied m = new Handballer("Aylin");\nSystem.out.println(m.gibName() + " " + m.beitrag());', 'Aylin 84', 'Auch über eine Variable vom Typ Mitglied gilt der Beitrag für Handballer.']], falsch: ['public class Handballer extends Mitglied {\n  public Handballer(String name) {\n    super(name);\n  }\n\n  public int beitrag() {\n    return 84;\n  }\n}', 'public class Handballer extends Mitglied {\n  public Handballer(String name) {\n    super(name);\n  }\n\n  public int beitragHandball() {\n    return super.beitrag() + 24;\n  }\n}'] },
        { t: 'Schreibe für Verein die Methode <code>gesamtBeitrag</code>. Sie addiert die Beiträge aller Mitglieder.', tipp: 'Du musst nicht unterscheiden, wer Handballer ist. Jedes Objekt kennt seinen eigenen Beitrag.', vorlage: 'public int gesamtBeitrag() {\n\n}', loesung: 'public int gesamtBeitrag() {\n  int summe = 0;\n  for (int i = 0; i < anzahl; i++) {\n    summe = summe + mitglieder[i].beitrag();\n  }\n  return summe;\n}',
          tests: [['Verein v = new Verein(5);\nv.nimmAuf(new Mitglied("Tom"));\nv.nimmAuf(new Handballer("Aylin"));\nv.nimmAuf(new Mitglied("Max"));\nSystem.out.println(v.gesamtBeitrag());', '204'], ['Verein v = new Verein(5);\nSystem.out.println(v.gesamtBeitrag());', '0', 'Der Verein hat noch keine Mitglieder.']], falsch: ['public int gesamtBeitrag() {\n  return anzahl * 60;\n}', 'public int gesamtBeitrag() {\n  int summe = 0;\n  for (int i = 0; i < mitglieder.length; i++) {\n    summe = summe + mitglieder[i].beitrag();\n  }\n  return summe;\n}'] },
        { t: 'Schreibe für Verein die Methode <code>entferne</code>. Sie entfernt das Mitglied an der übergebenen Stelle. Alle dahinter rücken einen Platz nach vorn. Du kannst davon ausgehen, dass es die Stelle gibt.', tipp: 'Beginne bei stelle und kopiere jeweils mitglieder[i + 1] nach mitglieder[i]. Zum Schluss wird anzahl kleiner.', vorlage: 'public void entferne(int stelle) {\n\n}', loesung: 'public void entferne(int stelle) {\n  for (int i = stelle; i < anzahl - 1; i++) {\n    mitglieder[i] = mitglieder[i + 1];\n  }\n  anzahl--;\n  mitglieder[anzahl] = null;\n}',
          tests: [['Verein v = new Verein(3);\nv.nimmAuf(new Handballer("Aylin"));\nv.nimmAuf(new Mitglied("Tom"));\nv.nimmAuf(new Mitglied("Max"));\nv.entferne(0);\nSystem.out.println(v.gibAnzahl());\nSystem.out.println(v.gesamtBeitrag());', '2\n120', 'Nach dem Entfernen von Aylin bleiben Tom und Max.'], ['Verein v = new Verein(3);\nv.nimmAuf(new Mitglied("Tom"));\nv.nimmAuf(new Mitglied("Max"));\nv.nimmAuf(new Handballer("Aylin"));\nv.entferne(2);\nSystem.out.println(v.gesamtBeitrag());', '120', 'Auch das letzte Mitglied lässt sich entfernen.']], falsch: ['public void entferne(int stelle) {\n  mitglieder[stelle] = null;\n  anzahl--;\n}', 'public void entferne(int stelle) {\n  anzahl--;\n}', 'public void entferne(int stelle) {\n  for (int i = stelle; i < mitglieder.length; i++) {\n    mitglieder[i] = mitglieder[i + 1];\n  }\n  anzahl--;\n}'] }],
      plus: { t: 'Der Verein gründet eine Sparte Turnen mit eigenem Beitrag. Was muss man am Programm ändern?', o: ['Nur eine neue Unterklasse Turner schreiben, die beitrag überschreibt.', 'In gesamtBeitrag eine Fallunterscheidung für Turner ergänzen.', 'Ein zweites Feld für die Turner anlegen.'], w: ['', 'Das ist nicht nötig. Der Aufruf mitglieder[i].beitrag() findet die richtige Fassung selbst.', 'Turner sind auch Mitglieder und passen in dasselbe Feld.'] } },

    { titel: 'Playlist', text: 'Eine Playlist enthält mehrere Lieder. Ein Lied kann in mehreren Playlists vorkommen. Das Lied soll selbst angeben können, in welchen Playlists es steht.',
      diagramm: { klassen: [{ n: 'Playlist', attr: ['name', 'anzahl'], x: 0, y: 0 }, { n: 'Lied', attr: ['titel', 'dauer', 'anzahl'], x: 1, y: 0 }], bez: [{ a: 'Playlist', b: 'Lied', name: 'enthält', ka: 'n', kb: 'm' }] },
      bez: [
        { t: 'Welches Attribut bekommt die Klasse Playlist?', o: [['private Lied[] lieder;', ''], ['private Lied lied;', 'Damit enthält die Playlist nur ein Lied.'], ['private String[] lieder;', 'Mit den Titeln allein kommt man nicht an die Dauer der Lieder.']] },
        { t: 'Welches Attribut bekommt die Klasse Lied?', o: [['private Playlist[] listen;', ''], ['private Playlist liste;', 'Ein Lied kann in mehreren Playlists vorkommen.'], ['private Lied[] listen;', 'Hier sollen Playlists gespeichert werden.']] }],
      quelle: `public class Lied {
  private String titel;
  private int dauer;
  private Playlist[] listen;
  private int anzahl;

  public Lied(String titel, int dauer) {
    this.titel = titel;
    this.dauer = dauer;
    listen = new Playlist[10];
    anzahl = 0;
  }

  public String gibTitel() {
    return titel;
  }

  public int gibDauer() {
    return dauer;
  }

  public int gibAnzahl() {
    return anzahl;
  }

  public void merke(Playlist p) {
    if (anzahl < listen.length) {
      listen[anzahl] = p;
      anzahl++;
    }
  }
}

public class Playlist {
  private String name;
  private Lied[] lieder;
  private int anzahl;

  public Playlist(String name) {
    this.name = name;
    lieder = new Lied[50];
    anzahl = 0;
  }

  public int gibAnzahl() {
    return anzahl;
  }

//A0

//A1

//A2
}`,
      auf: [
        { t: 'Schreibe für Playlist die Methode <code>enthaelt</code>. Sie gibt true zurück, wenn genau dieses Lied-Objekt schon in der Playlist steht, sonst false.', tipp: 'Vergleiche mit lieder[i] == l. So prüft man, ob zwei Referenzen auf dasselbe Objekt verweisen.', vorlage: 'public boolean enthaelt(Lied l) {\n\n}', loesung: 'public boolean enthaelt(Lied l) {\n  for (int i = 0; i < anzahl; i++) {\n    if (lieder[i] == l) {\n      return true;\n    }\n  }\n  return false;\n}',
          // Hinzufügen gibt es bei dieser Aufgabe noch nicht. Der Test ergänzt dafür eine eigene Methode.
          hilfe: 'public void lege(Lied l) {\n  lieder[anzahl] = l;\n  anzahl++;\n}', tests: [['Lied a = new Lied("Regen", 180);\nLied b = new Lied("Sonne", 200);\nLied c = new Lied("Wind", 150);\nPlaylist p = new Playlist("Party");\np.lege(a);\np.lege(b);\nSystem.out.println(p.enthaelt(a));\nSystem.out.println(p.enthaelt(b));\nSystem.out.println(p.enthaelt(c));', 'true\ntrue\nfalse', 'In der Playlist stehen a und b.'], ['Playlist p = new Playlist("Party");\nSystem.out.println(p.enthaelt(new Lied("Regen", 180)));', 'false', 'Die Playlist ist noch leer.']], falsch: ['public boolean enthaelt(Lied l) {\n  for (int i = 0; i < anzahl; i++) {\n    if (lieder[i] == l) {\n      return true;\n    } else {\n      return false;\n    }\n  }\n  return false;\n}', 'public boolean enthaelt(Lied l) {\n  return anzahl > 0;\n}'] },
        { t: 'Schreibe für Playlist die Methode <code>fuegeHinzu</code>. Steht das Lied schon in der Playlist oder ist kein Platz mehr, passiert nichts. Sonst wird es hinten angefügt. Damit beide Seiten Bescheid wissen, ruft die Playlist außerdem beim Lied die Methode <code>merke</code> auf und übergibt sich selbst.', tipp: 'Die Playlist selbst heißt in ihren Methoden this: l.merke(this);', vorlage: 'public void fuegeHinzu(Lied l) {\n\n}', loesung: 'public void fuegeHinzu(Lied l) {\n  if (!enthaelt(l) && anzahl < lieder.length) {\n    lieder[anzahl] = l;\n    anzahl++;\n    l.merke(this);\n  }\n}',
          tests: [['Lied a = new Lied("Regen", 180);\nPlaylist p = new Playlist("Party");\np.fuegeHinzu(a);\nSystem.out.println(p.gibAnzahl());\nSystem.out.println(p.enthaelt(a));', '1\ntrue'], ['Lied a = new Lied("Regen", 180);\nPlaylist p = new Playlist("Party");\nPlaylist q = new Playlist("Sport");\np.fuegeHinzu(a);\nq.fuegeHinzu(a);\nSystem.out.println(a.gibAnzahl());', '2', 'Das Lied steht in zwei Playlists und soll das auch wissen.'], ['Lied a = new Lied("Regen", 180);\nPlaylist p = new Playlist("Party");\np.fuegeHinzu(a);\np.fuegeHinzu(a);\nSystem.out.println(p.gibAnzahl());', '1', 'Dasselbe Lied soll nicht zweimal vorkommen.']], falsch: ['public void fuegeHinzu(Lied l) {\n  if (!enthaelt(l) && anzahl < lieder.length) {\n    lieder[anzahl] = l;\n    anzahl++;\n  }\n}', 'public void fuegeHinzu(Lied l) {\n  lieder[anzahl] = l;\n  anzahl++;\n  l.merke(this);\n}'] },
        { t: 'Schreibe für Playlist die Methode <code>gibLaengstes</code>. Sie gibt das Lied mit der größten Dauer zurück. Bei einer leeren Playlist gibt sie null zurück.', tipp: 'Merke dir das bisher längste Lied in einer Variablen vom Typ Lied. Behandle die leere Playlist zuerst.', vorlage: 'public Lied gibLaengstes() {\n\n}', loesung: 'public Lied gibLaengstes() {\n  if (anzahl == 0) {\n    return null;\n  }\n  Lied max = lieder[0];\n  for (int i = 1; i < anzahl; i++) {\n    if (lieder[i].gibDauer() > max.gibDauer()) {\n      max = lieder[i];\n    }\n  }\n  return max;\n}',
          tests: [['Playlist p = new Playlist("Party");\np.fuegeHinzu(new Lied("Regen", 180));\np.fuegeHinzu(new Lied("Sonne", 240));\np.fuegeHinzu(new Lied("Wind", 150));\nSystem.out.println(p.gibLaengstes().gibTitel());', 'Sonne'], ['Playlist p = new Playlist("Party");\np.fuegeHinzu(new Lied("Regen", 180));\np.fuegeHinzu(new Lied("Wind", 250));\nSystem.out.println(p.gibLaengstes().gibTitel());', 'Wind', 'Auch das letzte Lied zählt.'], ['Playlist p = new Playlist("Party");\nSystem.out.println(p.gibLaengstes() == null);', 'true', 'Die Playlist ist leer.']], falsch: ['public Lied gibLaengstes() {\n  return lieder[anzahl - 1];\n}', 'public Lied gibLaengstes() {\n  Lied max = lieder[0];\n  for (int i = 1; i < anzahl; i++) {\n    if (lieder[i].gibDauer() < max.gibDauer()) {\n      max = lieder[i];\n    }\n  }\n  return max;\n}'] }],
      plus: { t: 'Beide Klassen speichern die Beziehung. Welchen Nachteil hat das?', o: ['Beide Seiten müssen immer zusammenpassen, auch beim Entfernen.', 'Jedes Lied wird doppelt gespeichert.', 'Man kann keine zweite Playlist anlegen.'], w: ['', 'Gespeichert werden nur Referenzen. Das Lied-Objekt gibt es einmal.', 'Beliebig viele Playlists sind möglich.'] } }];

  // Python: Attribute stehen im Konstruktor. Statt des Datentyps zeigt ein Kommentar, was gespeichert wird. [Klasse, Antworten, Hinweise] je Fall und Frage
  const PYBEZ = [
    [['Fahrer', ['self.__transporter = transporter  # ein Transporter-Objekt', 'self.__transporter = [None] * 5  # Plätze für Transporter-Objekte', 'self.__transporter = "Transporter 3"']],
      ['Transporter', ['self.__pakete = [None] * plaetze  # Plätze für Paket-Objekte', 'self.__pakete = None  # später ein Paket-Objekt', 'self.__pakete = 0  # Zahl der Pakete']]],
    [['Station', ['self.__raeder = raeder  # Feld mit Fahrrad-Objekten', 'self.__rad = rad  # ein Fahrrad-Objekt', 'self.__raeder = kunden  # Feld mit Kunde-Objekten']],
      ['Kunde', ['self.__rad = None  # später ein Fahrrad-Objekt', 'self.__rad = [None] * 5  # Plätze für Fahrrad-Objekte', 'self.__rad = False  # True, wenn er ein Rad hat']], null],
    [['Verein', ['self.__mitglieder = [None] * plaetze  # Plätze für Mitglied-Objekte', 'self.__handballer = [None] * plaetze  # Plätze nur für Handballer-Objekte', 'self.__mitglied = None  # später ein Mitglied-Objekt'], ['', 'Damit kennt der Verein nur die Handballer.', 'Damit kennt der Verein nur ein einziges Mitglied.']],
      ['', ['class Handballer(Mitglied):', 'class Mitglied(Handballer):', 'class Handballer:\n    def __init__(self, mitglied):\n        self.__mitglied = mitglied']]],
    [['Playlist', ['self.__lieder = [None] * 50  # Plätze für Lied-Objekte', 'self.__lied = None  # später ein Lied-Objekt', 'self.__lieder = [""] * 50  # Plätze für die Titel']],
      ['Lied', ['self.__listen = [None] * 10  # Plätze für Playlist-Objekte', 'self.__liste = None  # später ein Playlist-Objekt', 'self.__listen = [None] * 10  # Plätze für Lied-Objekte']]]];
  const PYTEXT = { 'anzahl ist der Index des nächsten freien Platzes. Voll ist der Transporter, wenn anzahl gleich pakete.length ist.': 'self.__anzahl ist der Index des nächsten freien Platzes. Voll ist der Transporter, wenn self.__anzahl gleich len(self.__pakete) ist.', 'Laufe nur bis anzahl. Auf den freien Plätzen steht null.': 'Zähle i nur bis zum Wert von self.__anzahl. Auf den freien Plätzen steht None.', 'Rufe beim Attribut transporter die Methode gibGesamtgewicht() auf.': 'Rufe bei self.__transporter die Methode gibGesamtgewicht() auf.', 'Frage jedes Fahrrad mit raeder[i].istFrei().': 'Frage jedes Fahrrad mit self.__raeder[i].istFrei().', 'Beginne bei stelle und kopiere jeweils mitglieder[i + 1] nach mitglieder[i]. Zum Schluss wird anzahl kleiner.': 'Beginne bei stelle und kopiere jeweils self.__mitglieder[i + 1] nach self.__mitglieder[i]. Zum Schluss wird self.__anzahl kleiner.', 'Das ist nicht nötig. Der Aufruf mitglieder[i].beitrag() findet die richtige Fassung selbst.': 'Das ist nicht nötig. Der Aufruf self.__mitglieder[i].beitrag() findet die richtige Fassung selbst.', 'Vergleiche mit lieder[i] == l. So prüft man, ob zwei Referenzen auf dasselbe Objekt verweisen.': 'Vergleiche mit self.__lieder[i] == l. So prüft man, ob zwei Referenzen auf dasselbe Objekt verweisen.', 'Warum setzt der Kunde nicht einfach <code>rad.frei = false;</code>?': 'Warum setzt der Kunde nicht einfach <code>self.__rad.__frei = False</code>?', 'Weil rad nur eine Kopie des Fahrrads ist.': 'Weil self.__rad nur eine Kopie des Fahrrads ist.', 'rad verweist auf dasselbe Objekt wie das Feld der Station.': 'self.__rad verweist auf dasselbe Objekt wie das Feld der Station.', 'super.beitrag() liefert den Grundbeitrag. Der Konstruktor beginnt mit super(name);': 'super().beitrag() liefert den Grundbeitrag. Der Konstruktor beginnt mit super().__init__(name).', 'Die Playlist selbst heißt in ihren Methoden this: l.merke(this);': 'Die Playlist selbst heißt in ihren Methoden self: l.merke(self)', 'Sobald ein freies Fahrrad gefunden ist, beendet return die Methode. Nach der Schleife steht return null;': 'Sobald ein freies Fahrrad gefunden ist, beendet return die Methode. Nach der Schleife steht return None.', 'Ein Konstruktor läuft nur einmal, beim Erzeugen mit new.': 'Ein Konstruktor läuft nur einmal, beim Erzeugen des Objekts.', 'Auch über eine Variable vom Typ Mitglied gilt der Beitrag für Handballer.': 'Der Name der Variablen spielt keine Rolle. Für Aylin gilt der Beitrag für Handballer.', 'Merke dir das bisher längste Lied in einer Variablen vom Typ Lied. Behandle die leere Playlist zuerst.': 'Merke dir das bisher längste Lied in einer Variablen. Behandle die leere Playlist zuerst.', 'Weil frei vom Typ boolean ist.': 'Weil frei ein Wahrheitswert ist.', 'Auch einem boolean kann man mit = einen Wert zuweisen.': 'Auch einen Wahrheitswert kann man mit = zuweisen.', 'Prüfe zuerst, ob rad != null ist. Speichere danach das Ergebnis von s.gibFreiesRad() in einer lokalen Variablen.': 'Prüfe zuerst, ob self.__rad schon auf ein Fahrrad verweist, also nicht None ist. Speichere danach das Ergebnis von s.gibFreiesRad() in einer lokalen Variablen.', 'frei ist private. Von außen geht es nur über eine Methode des Fahrrads.': 'Das Attribut ist privat. Von außen geht es nur über eine Methode des Fahrrads.', 'false gehört zum Datentyp boolean.': 'False ist ein Wahrheitswert.' };

  const ein = q => q.split('\n').map(z => z ? '  ' + z : z).join('\n');
  // Stelle //An der Quelle füllen: frühere Aufgaben mit der Musterlösung, spätere gar nicht. ich: Text für die aktuelle Stelle
  function quelle(f, k, ich) { return f.quelle.replace(/^\/\/A(\d)$/gm, (_, n) => +n < k ? (/^public class/.test(f.auf[n].loesung) ? f.auf[n].loesung : ein(f.auf[n].loesung)) : +n === k ? ich : '//weg').replace(/\n*\/\/weg/g, ''); }
  const aufgabe = (f, k) => ({ rahmen: quelle(f, k, (f.auf[k].hilfe ? ein(f.auf[k].hilfe) + '\n\n' : '') + '//ANTWORT'), muss: f.auf[k].muss, tests: f.auf[k].tests.map(([code, soll, text]) => ({ code, soll, text })) });
  const zeig = (f, k) => quelle(f, k, `${/^public class/.test(f.auf[k].loesung) ? '' : '  '}// Hier kommt deine Lösung zu Aufgabe ${k + 1} hin.`);
  const PG = typeof window !== 'undefined' ? window.LernLab.prog : require('../../../js/prog.js');
  if (PG.py) for (const [i, f] of FAELLE.entries()) {
    const txt = s => PYTEXT[s] || PG.text(s);
    f.bez.forEach((b, k) => { const p = PYBEZ[i][k]; b.t = b.t.replace(/Welches Attribut bekommt die Klasse (\w+)\?/, 'Welche Zeile gehört in den Konstruktor der Klasse $1?'); b.o = b.o.map(([c, h], n) => [p ? p[1][n] : PG.text(c), p && p[2] ? p[2][n] : txt(h)]); });
    // Erst alle Aufgaben übertragen, dann die Java-Fassung ersetzen: Der Rahmen braucht die Lösungen der anderen Aufgaben
    f.fertig = f.auf.map((a, k) => PG.aufgabe({ typ: 'java', vorlage: a.vorlage, loesung: a.loesung, falsch: a.falsch, ...aufgabe(f, k) })); f.fertig.forEach((A, k) => A.tests.forEach((t, n) => { const h = f.auf[k].tests[n][2]; if (h) t.text = txt(h); })); f.zeig = f.auf.map((a, k) => PG.q(zeig(f, k))); f.ganz = PG.q(quelle(f, f.auf.length, ''));
    f.auf.forEach((a, k) => { const { vorlage, loesung, falsch } = f.fertig[k]; Object.assign(a, { vorlage, loesung, falsch, t: PG.html(a.t), tipp: txt(a.tipp) }); }); f.plus = { ...f.plus, t: PYTEXT[f.plus.t] || PG.html(f.plus.t), o: f.plus.o.map(txt), w: f.plus.w.map(txt) };
  }
  const D = { FAELLE, quelle: (f, k, ich) => f.ganz || quelle(f, k, ich), aufgabe: (f, k) => f.fertig ? f.fertig[k] : aufgabe(f, k), zeig: (f, k) => f.zeig ? f.zeig[k] : zeig(f, k) }; const G = typeof window !== 'undefined' ? window : globalThis; (G.LernLab = G.LernLab || {}).verbinden = D; if (typeof module !== 'undefined') module.exports = D;
})();
