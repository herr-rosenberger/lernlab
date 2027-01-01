// Projekt Fahrplanauskunft (Informatik 11): Etappen, Vorlagen, Prüfpunkte, Musterlösungen, simulierter Server und Programme zum Herunterladen. Läuft im Browser und in Node.
// Zwei Umfänge: 'alles' (Klassen Client und Auskunft) und 'seite' (nur Client: eine Webseite anfordern). Die Klasse Verbindung ist vorgegeben und über ihre Klassenkarte bekannt.
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, PG = (G.LernLab && G.LernLab.prog) || require('../../../js/prog.js'), X = (G.LernLab && G.LernLab.graph) || require('../../../js/graph.js'), { J, py } = PG, DATEIEN = ['Client', 'Auskunft'], HOST = 'www.fahrplan.example';
  const BRAUCHT = { Client: ['Client'], Auskunft: ['Client', 'Auskunft'] };

  // ---------- Karte (dieselbe Region wie im Routenplaner) und Tabellen des Servers ----------
  const KARTE = X.aus('Ahornfurt 200 165, Kieselbach 65 160, Glutstein 390 80, Nebelkoog 395 285, Donnerkuppe 235 50, Sandhafen 245 290, Moosgrund 80 280, Kaltquell 75 50, Windau 335 180, Silbertal 150 385, Perleninsel 285 430, Korallenriff 400 400',
    'Kaltquell-Donnerkuppe 14, Kaltquell-Kieselbach 8, Donnerkuppe-Ahornfurt 12, Donnerkuppe-Glutstein 10, Glutstein-Windau 7, Ahornfurt-Kieselbach 6, Ahornfurt-Windau 15, Kieselbach-Moosgrund 9, Ahornfurt-Sandhafen 30, Windau-Nebelkoog 8, Sandhafen-Nebelkoog 9, Moosgrund-Sandhafen 11, Moosgrund-Silbertal 7, Silbertal-Sandhafen 5, Perleninsel-Korallenriff 6', { gewichtet: true });
  const ORTE = KARTE.k.map(k => k.n), N = ORTE.length;
  // Alle kürzesten Wege: DAUER[i][j] in Minuten (-1: keine Verbindung), NAECHSTER[i][j] nächster Ort auf dem Weg
  const DAUER = KARTE.m.map((z, i) => z.map((g, j) => i === j ? 0 : g || Infinity)), NAECHSTER = KARTE.m.map((z, i) => z.map((g, j) => i === j || g ? j : -1));
  for (let k = 0; k < N; k++) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (DAUER[i][k] + DAUER[k][j] < DAUER[i][j]) { DAUER[i][j] = DAUER[i][k] + DAUER[k][j]; NAECHSTER[i][j] = NAECHSTER[i][k]; }
  for (const z of DAUER) z.forEach((d, j) => { if (d === Infinity) z[j] = -1; });
  // Weg und Dauer, unabhängig vom Programm der Schüler → {dauer, weg: [Orte]} oder null
  function fahrt(von, nach) { let i = ORTE.indexOf(von); const j = ORTE.indexOf(nach); if (i < 0 || j < 0 || DAUER[i][j] < 0) return null; const weg = [von], dauer = DAUER[i][j]; while (i !== j) { i = NAECHSTER[i][j]; weg.push(ORTE[i]); } return { dauer, weg }; }
  const SEITEN = { '/index.html': ['<h1>Fahrplan der Region</h1>', '<p>Willkommen! Wir kennen alle Verbindungen.</p>', '<a href="/orte.html">Alle Orte</a>', '<a href="/hilfe.html">Hilfe</a>'], '/orte.html': ['<h1>Orte</h1>', '<ul>', ...ORTE.map(o => `  <li>${o}</li>`), '</ul>', '<a href="/index.html">Startseite</a>'], '/hilfe.html': ['<h1>Hilfe</h1>', '<p>So fragst du eine Verbindung ab:</p>', '<p>/fahrplan?von=Ahornfurt&nach=Windau</p>', '<p>Zuerst kommt die Dauer in Minuten, dann jeder Ort in einer eigenen Zeile.</p>', '<a href="/index.html">Startseite</a>'] };

  // ---------- Simulierte Verbindung ----------
  const jstr = s => JSON.stringify(s), feldJ = l => `{${l.map(jstr).join(', ')}}`, matJ = m => `{${m.map(z => `{${z.join(', ')}}`).join(', ')}}`;
  let VERBINDUNG = `public class Verbindung {
  private String host;
  private int port;
  private String anfrage;
  private boolean mitHost;
  private boolean mitEnde;
  private boolean fertig;
  private String[] antwort;
  private int anzahl;
  private int gelesen;

  public Verbindung(String host, int port) {
    this.host = host;
    this.port = port;
    anfrage = "";
    mitHost = false;
    mitEnde = false;
    fertig = false;
    antwort = new String[60];
    anzahl = 0;
    gelesen = 0;
  }

  public void sende(String zeile) {
    if (!fertig && zeile != null) {
      if (zeile.equals("")) {
        fertig = true;
        antworte();
      } else if (anfrage.equals("")) {
        anfrage = zeile;
      } else if (zeile.equals("Host: " + host)) {
        mitHost = true;
      } else if (zeile.equals("Connection: close")) {
        mitEnde = true;
      }
    }
  }

  public String empfange() {
    if (!fertig) {
      fertig = true;
      schreibe("(Der Server wartet noch auf das Ende deiner Anfrage. Eine leere Zeile beendet sie.)");
    }
    if (gelesen >= anzahl) {
      return null;
    }
    gelesen = gelesen + 1;
    return antwort[gelesen - 1];
  }

  public void schliesse() {
    fertig = true;
    gelesen = anzahl;
  }

  private void schreibe(String zeile) {
    antwort[anzahl] = zeile;
    anzahl = anzahl + 1;
  }

  private void kopf(String status, String typ) {
    schreibe("HTTP/1.1 " + status);
    schreibe("Content-Type: " + typ);
    schreibe("");
  }

  private void antworte() {
    if (!host.equals("${HOST}") || port != 80) {
      schreibe("(Unter " + host + " und Port " + port + " antwortet kein Server.)");
      return;
    }
    if (!mitHost) {
      kopf("400 Bad Request", "text/html");
      schreibe("<h1>Die Zeile mit Host fehlt oder ist falsch</h1>");
    } else if (!sucheSeite() && !sucheFahrt()) {
      kopf("404 Not Found", "text/html");
      schreibe("<h1>Nicht gefunden</h1>");
    }
    if (!mitEnde) {
      schreibe("(Der Server wartet auf weitere Anfragen. Mit Connection: close beendet er die Verbindung.)");
    }
  }

  private boolean sucheSeite() {
    String[] pfade = ${feldJ(['/', ...Object.keys(SEITEN)])};
    String[][] seiten = {${[SEITEN['/index.html'], ...Object.values(SEITEN)].map(s => '\n      ' + feldJ(s)).join(',')}
    };
    for (int i = 0; i < pfade.length; i++) {
      if (anfrage.equals("GET " + pfade[i] + " HTTP/1.1")) {
        kopf("200 OK", "text/html");
        for (int k = 0; k < seiten[i].length; k++) {
          schreibe(seiten[i][k]);
        }
        return true;
      }
    }
    return false;
  }

  private boolean sucheFahrt() {
    String[] orte = ${feldJ(ORTE)};
    int[][] dauer = ${matJ(DAUER)};
    int[][] naechster = ${matJ(NAECHSTER)};
    for (int i = 0; i < orte.length; i++) {
      for (int j = 0; j < orte.length; j++) {
        if (dauer[i][j] >= 0 && anfrage.equals("GET /fahrplan?von=" + orte[i] + "&nach=" + orte[j] + " HTTP/1.1")) {
          kopf("200 OK", "text/plain");
          schreibe("" + dauer[i][j]);
          schreibe(orte[i]);
          int ort = i;
          while (ort != j) {
            ort = naechster[ort][j];
            schreibe(orte[ort]);
          }
          return true;
        }
      }
    }
    return false;
  }
}`;

  // ---------- Methoden ----------
  const M = {
    Client: {
      stelleAnfrage: `  public Verbindung stelleAnfrage(String pfad) {
    Verbindung v = new Verbindung(host, port);
    v.sende("GET " + pfad + " HTTP/1.1");
    v.sende("Host: " + host);
    v.sende("Connection: close");
    v.sende("");
    return v;
  }`,
      druckeAntwort: `  public void druckeAntwort(String pfad) {
    Verbindung v = stelleAnfrage(pfad);
    String zeile = v.empfange();
    while (zeile != null) {
      System.out.println(zeile);
      zeile = v.empfange();
    }
    v.schliesse();
  }`,
      pruefeKopf: `  public boolean pruefeKopf(Verbindung v) {
    String status = v.empfange();
    String zeile = v.empfange();
    while (zeile != null && !zeile.equals("")) {
      zeile = v.empfange();
    }
    return status != null && status.charAt(9) == '2';
  }`,
      ladeInhalt: `  public String ladeInhalt(String pfad) {
    Verbindung v = stelleAnfrage(pfad);
    String inhalt = "";
    if (pruefeKopf(v)) {
      String zeile = v.empfange();
      while (zeile != null) {
        inhalt = inhalt + zeile + "\\n";
        zeile = v.empfange();
      }
    }
    v.schliesse();
    return inhalt;
  }`,
      stehtAn: `  private boolean stehtAn(String text, int stelle, String wort) {
    if (stelle + wort.length() > text.length()) {
      return false;
    }
    for (int i = 0; i < wort.length(); i++) {
      if (text.charAt(stelle + i) != wort.charAt(i)) {
        return false;
      }
    }
    return true;
  }`,
      druckeLinks: `  public void druckeLinks(String pfad) {
    String text = ladeInhalt(pfad);
    for (int i = 0; i < text.length(); i++) {
      if (stehtAn(text, i, "href=\\"")) {
        String ziel = "";
        int k = i + 6;
        while (text.charAt(k) != '"') {
          ziel = ziel + text.charAt(k);
          k = k + 1;
        }
        System.out.println(ziel);
      }
    }
  }` },
    Auskunft: {
      bauePfad: `  public String bauePfad(String von, String nach) {\n    return "/fahrplan?von=" + von + "&nach=" + nach;\n  }`,
      alsZahl: `  public int alsZahl(String text) {
    int zahl = 0;
    for (int i = 0; i < text.length(); i++) {
      zahl = zahl * 10 + (text.charAt(i) - '0');
    }
    return zahl;
  }`,
      gibDauer: `  public int gibDauer(String von, String nach) {
    Verbindung v = client.stelleAnfrage(bauePfad(von, nach));
    int dauer = -1;
    if (client.pruefeKopf(v)) {
      dauer = alsZahl(v.empfange());
    }
    v.schliesse();
    return dauer;
  }`,
      druckeWeg: `  public void druckeWeg(String von, String nach) {
    Verbindung v = client.stelleAnfrage(bauePfad(von, nach));
    if (client.pruefeKopf(v)) {
      System.out.println(v.empfange() + " Minuten");
      String ort = v.empfange();
      while (ort != null) {
        System.out.println("- " + ort);
        ort = v.empfange();
      }
    } else {
      System.out.println("Keine Verbindung");
    }
    v.schliesse();
  }`,
      findeNaechstes: `  public String findeNaechstes(String von, String[] ziele) {
    String bestes = "";
    int kuerzeste = -1;
    for (int i = 0; i < ziele.length; i++) {
      int dauer = gibDauer(von, ziele[i]);
      if (dauer >= 0 && (kuerzeste < 0 || dauer < kuerzeste)) {
        bestes = ziele[i];
        kuerzeste = dauer;
      }
    }
    return bestes;
  }` } };
  const KOPF = { Client: '  private String host;\n  private int port;\n\n  public Client(String host, int port) {\n    this.host = host;\n    this.port = port;\n  }\n\n', Auskunft: '  private Client client;\n\n  public Auskunft(Client client) {\n    this.client = client;\n  }\n\n' };
  const klasse = (n, l) => `public class ${n} {\n${KOPF[n]}${l.join('\n\n')}\n}`, leer = (kopf, was, r) => `  public ${kopf} {\n    // ${was}${r ? `\n    return ${r};` : ''}\n  }`;
  const VORLAGE = {
    Client: klasse('Client', ['  public Verbindung stelleAnfrage(String pfad) {\n    Verbindung v = new Verbindung(host, port);\n    // Etappe Webseite anfordern: Anfrage senden\n    return v;\n  }', leer('void druckeAntwort(String pfad)', 'Etappe Webseite anfordern'), leer('boolean pruefeKopf(Verbindung v)', 'Etappe Antwort auswerten', 'false'), leer('String ladeInhalt(String pfad)', 'Etappe Antwort auswerten', '""')]),
    Auskunft: klasse('Auskunft', [leer('String bauePfad(String von, String nach)', 'Etappe Fahrplan abfragen', '""'), leer('int alsZahl(String text)', 'Etappe Fahrplan abfragen', '0'), leer('int gibDauer(String von, String nach)', 'Etappe Fahrplan abfragen', '-1'), leer('void druckeWeg(String von, String nach)', 'Etappe Reise planen'), leer('String findeNaechstes(String von, String[] ziele)', 'Etappe Reise planen', '""')]) };
  const VOLL = Object.fromEntries(DATEIEN.map(d => [d, klasse(d, Object.values(M[d]))]));

  // ---------- Klassenkarte von Verbindung ----------
  const KLASSE = { n: 'Verbindung', kon: ['Verbindung(String host, int port)', 'baut eine Verbindung zu einem Server auf, zum Beispiel zu Port 80 von ' + HOST], meth: [{ n: 'sende', typ: 'void', ps: [{ n: 'zeile', typ: 'String' }], t: 'schickt eine Zeile an den Server' }, { n: 'empfange', typ: 'String', ps: [], t: `liefert die nächste Zeile der Antwort oder ${py ? 'None' : 'null'}, wenn nichts mehr kommt` }, { n: 'schliesse', typ: 'void', ps: [], t: 'beendet die Verbindung' }] };

  // ---------- Etappen ----------
  const aus = s => `System.out.println(${s});`, CC = `Client c = new Client("${HOST}", 80);\n`, AA = CC + 'Auskunft a = new Auskunft(c);\n', antwort = (p, st = '200 OK') => [`HTTP/1.1 ${st}`, 'Content-Type: text/html', '', ...(SEITEN[p] || ['<h1>Nicht gefunden</h1>'])].join('\n'), F = (a, b) => fahrt(a, b), wegText = (a, b) => `${F(a, b).dauer} Minuten\n${F(a, b).weg.map(o => '- ' + o).join('\n')}`, ziele = l => `String[] z = {${l.map(jstr).join(', ')}};\n`;
  const E = [
    { titel: 'Webseite anfordern', datei: 'Client', braucht: [], methoden: ['stelleAnfrage', 'druckeAntwort'], lernt: 'einen einfachen Client programmieren, Protokoll HTTP',
      text: `<p>Ein Browser ist ein Client: Er baut eine Verbindung zum Webserver auf, schickt eine Anfrage und liest die Antwort. Das programmierst du jetzt selbst. Um die Schichten darunter kümmert sich die fertige Klasse <code>Verbindung</code>.</p><p>Das Protokoll HTTP legt genau fest, wie die Anfrage aussieht. Für die Seite <code>/index.html</code> sind es vier Zeilen, die letzte ist leer:</p><pre class="fa-http">GET /index.html HTTP/1.1\nHost: ${HOST}\nConnection: close\n<i>(leere Zeile)</i></pre><ul><li><code>stelleAnfrage(String pfad)</code> baut eine Verbindung auf, schickt diese vier Zeilen mit dem richtigen Pfad und gibt die Verbindung zurück. Der Host steht im Attribut <code>host</code>.</li><li><code>druckeAntwort(String pfad)</code> stellt die Anfrage, gibt jede Zeile der Antwort aus und schließt danach die Verbindung.</li></ul>`,
      punkte: [{ t: 'Die Startseite wird vollständig ausgegeben', code: CC + 'c.druckeAntwort("/index.html");', soll: antwort('/index.html') }, { t: 'Auch eine längere Seite kommt vollständig an', code: CC + 'c.druckeAntwort("/orte.html");', soll: antwort('/orte.html') }, { t: 'Gibt es die Seite nicht, erscheint die Fehlermeldung des Servers', code: CC + 'c.druckeAntwort("/pizza.html");', soll: antwort('/pizza.html', '404 Not Found') }, { t: 'stelleAnfrage gibt die Verbindung zurück, aus der man lesen kann', code: CC + 'Verbindung v = c.stelleAnfrage("/hilfe.html");\n' + aus('v.empfange()'), soll: 'HTTP/1.1 200 OK' }],
      tipps: ['Setze die erste Zeile zusammen: <code>"GET " + pfad + " HTTP/1.1"</code>. Achte auf die Leerzeichen.', 'Vergiss die leere Zeile am Ende nicht. Mit ihr weiß der Server, dass deine Anfrage vollständig ist: <code>v.sende("")</code>', 'Lies zuerst eine Zeile. Wiederhole dann: Solange die Zeile nicht <code>null</code> ist, gib sie aus und lies die nächste.', 'Rufst du <code>empfange()</code> in der Bedingung und noch einmal beim Ausgeben auf, geht jede zweite Zeile verloren. Merke dir die Zeile in einer Variablen.'],
      py: { tipps: ['Setze die erste Zeile zusammen: <code>"GET " + pfad + " HTTP/1.1"</code>. Achte auf die Leerzeichen.'] },
      falsch: [['stelleAnfrage', '    v.sende("");\n', ''], ['stelleAnfrage', '    v.sende("Host: " + host);\n', ''], ['stelleAnfrage', '    v.sende("Connection: close");\n', ''], ['stelleAnfrage', '"GET " + pfad', '"GET" + pfad'], ['druckeAntwort', '    while (zeile != null) {\n      System.out.println(zeile);\n      zeile = v.empfange();\n    }', '    while (zeile != null) {\n      System.out.println(v.empfange());\n      zeile = v.empfange();\n    }'], ['druckeAntwort', 'stelleAnfrage(pfad)', 'stelleAnfrage("/index.html")']] },
    { titel: 'Antwort auswerten', datei: 'Client', braucht: [0], methoden: ['pruefeKopf', 'ladeInhalt'], lernt: 'eine Antwort nach den Regeln des Protokolls zerlegen',
      text: '<p>Ein Browser zeigt nicht die ganze Antwort an. Sie besteht aus einem <b>Kopf</b>, einer leeren Zeile und dem <b>Inhalt</b>:</p><pre class="fa-http">HTTP/1.1 200 OK\nContent-Type: text/html\n<i>(leere Zeile)</i>\n&lt;h1&gt;Hilfe&lt;/h1&gt;\n…</pre><p>In der ersten Zeile steht die Statusnummer. 200 bedeutet „in Ordnung“, 404 „nicht gefunden“. Die Nummer beginnt immer an der Stelle 9 der Zeile, gezählt ab 0. Steht dort eine 2, war die Anfrage erfolgreich.</p><ul><li><code>pruefeKopf(Verbindung v)</code> liest den Kopf bis einschließlich der leeren Zeile und gibt zurück, ob die Anfrage erfolgreich war. Die nächste Zeile aus <code>v</code> ist danach die erste Zeile des Inhalts.</li><li><code>ladeInhalt(String pfad)</code> stellt die Anfrage und gibt den Inhalt als einen Text zurück. Hänge nach jeder Zeile <code>"\\n"</code> an, das ist ein Zeilenumbruch. Bei einem Fehler ist der Text leer.</li></ul>',
      punkte: [{ t: 'pruefeKopf erkennt eine erfolgreiche Anfrage', code: CC + aus('c.pruefeKopf(c.stelleAnfrage("/index.html"))'), soll: 'true' }, { t: 'pruefeKopf erkennt eine fehlende Seite', code: CC + aus('c.pruefeKopf(c.stelleAnfrage("/pizza.html"))'), soll: 'false' }, { t: 'Nach pruefeKopf folgt die erste Zeile des Inhalts', code: CC + 'Verbindung v = c.stelleAnfrage("/hilfe.html");\nc.pruefeKopf(v);\n' + aus('v.empfange()'), soll: '<h1>Hilfe</h1>' }, { t: 'ladeInhalt liefert nur den Inhalt, jede Zeile für sich', code: CC + aus('c.ladeInhalt("/orte.html")'), soll: SEITEN['/orte.html'].join('\n') }, { t: 'Bei einem Fehler ist der Inhalt leer', code: CC + aus('"[" + c.ladeInhalt("/pizza.html") + "]"'), soll: '[]' }],
      tipps: ['Lies zuerst die Zeile mit der Statusnummer und merke sie dir. Lies danach weiter, bis eine leere Zeile kommt.', 'Das Zeichen an der Stelle 9 ist <code>status.charAt(9)</code>. Vergleiche es mit <code>\'2\'</code>.', 'Beginne in <code>ladeInhalt</code> mit einem leeren Text. Nur wenn <code>pruefeKopf(v)</code> wahr ist, hängst du Zeile für Zeile an.'],
      falsch: [['pruefeKopf', "status.charAt(9) == '2'", "status.charAt(9) != '5'"], ['pruefeKopf', ' && !zeile.equals("")', ''], ['pruefeKopf', '    while (zeile != null && !zeile.equals("")) {\n      zeile = v.empfange();\n    }\n', ''], ['ladeInhalt', ' + "\\n"', ''], ['ladeInhalt', 'if (pruefeKopf(v)) {', 'if (pruefeKopf(v) || true) {']] },
    { titel: 'Fahrplan abfragen', datei: 'Auskunft', braucht: [0, 1], methoden: ['bauePfad', 'alsZahl', 'gibDauer'], lernt: 'eine Webanwendung ansprechen, Daten aus der Antwort gewinnen',
      text: '<p>Der Server kann mehr als fertige Seiten verschicken. Gibst du ihm Start und Ziel mit, sucht ein Programm auf dem Server die schnellste Verbindung. Die Angaben stehen hinter einem Fragezeichen im Pfad:</p><pre class="fa-http">/fahrplan?von=Ahornfurt&amp;nach=Windau</pre><p>Die Antwort ist diesmal keine Webseite, sondern schlichter Text, den ein Programm leicht lesen kann: in der ersten Zeile die Dauer in Minuten, dann jeder Ort in einer eigenen Zeile. Kennt der Server keine Verbindung, antwortet er mit 404. Die neue Klasse <code>Auskunft</code> benutzt dein Objekt <code>client</code>.</p><ul><li><code>bauePfad(String von, String nach)</code> gibt den Pfad für diese Anfrage zurück.</li><li><code>alsZahl(String text)</code> wandelt einen Text aus Ziffern in eine Zahl um, zum Beispiel <code>"32"</code> in 32.</li><li><code>gibDauer(String von, String nach)</code> fragt den Server und gibt die Dauer zurück, oder -1, wenn es keine Verbindung gibt.</li></ul>',
      punkte: [{ t: 'bauePfad setzt den Pfad zusammen', code: AA + aus('a.bauePfad("Windau", "Sandhafen")'), soll: '/fahrplan?von=Windau&nach=Sandhafen' }, { t: 'alsZahl wandelt Ziffern in eine Zahl um', code: AA + aus('a.alsZahl("7") + a.alsZahl("32") + a.alsZahl("105")'), soll: '144' }, { t: 'gibDauer fragt benachbarte Orte ab', code: AA + aus('a.gibDauer("Kaltquell", "Kieselbach")'), soll: String(F('Kaltquell', 'Kieselbach').dauer) }, { t: 'gibDauer fragt weite Strecken ab', code: AA + aus('a.gibDauer("Kaltquell", "Nebelkoog") + 1'), soll: String(F('Kaltquell', 'Nebelkoog').dauer + 1) }, { t: 'Gibt es keine Verbindung, ist die Dauer -1', code: AA + aus('a.gibDauer("Ahornfurt", "Perleninsel")') + '\n' + aus('a.gibDauer("Ahornfurt", "Berlin")'), soll: '-1\n-1' }],
      tipps: ['<code>client.stelleAnfrage(…)</code> liefert eine Verbindung. <code>client.pruefeKopf(v)</code> liest den Kopf und sagt dir, ob es geklappt hat.', "Gehe in <code>alsZahl</code> die Ziffern von links nach rechts durch. Mit jeder neuen Ziffer wird die bisherige Zahl mal 10 genommen, dann kommt die Ziffer dazu. Der Wert einer Ziffer ist <code>text.charAt(i) - '0'</code>.", 'Die erste Zeile nach dem Kopf ist die Dauer. Lies sie mit <code>v.empfange()</code> und wandle sie mit <code>alsZahl</code> um.'],
      py: { tipps: [null, 'In Python geht das mit einem einzigen Aufruf: <code>int(text)</code>', null] },
      falsch: [['bauePfad', '"&nach="', '"?nach="'], ['alsZahl', 'zahl * 10 + ', 'zahl + ', 'nurJava'], ['alsZahl', " - '0'", '', 'nurJava'], ['gibDauer', 'int dauer = -1', 'int dauer = 0'], ['gibDauer', 'bauePfad(von, nach)', 'bauePfad(nach, nach)'], ['gibDauer', '    if (client.pruefeKopf(v)) {\n      dauer = alsZahl(v.empfange());\n    }', '    dauer = alsZahl(v.empfange());']] },
    { titel: 'Reise planen', datei: 'Auskunft', braucht: [0, 1, 2], methoden: ['druckeWeg', 'findeNaechstes'], lernt: 'Antworten weiterverarbeiten, mehrere Anfragen kombinieren',
      text: '<p>Jetzt wird aus den Daten eine brauchbare Auskunft.</p><ul><li><code>druckeWeg(String von, String nach)</code> gibt zuerst die Dauer aus, dann jeden Ort der Strecke in einer eigenen Zeile mit einem Strich davor. Gibt es keine Verbindung, erscheint nur die Zeile „Keine Verbindung“. Ein Beispiel:</li></ul><pre class="fa-http">' + wegText('Kaltquell', 'Ahornfurt') + '</pre><ul><li><code>findeNaechstes(String von, String[] ziele)</code> gibt das Ziel aus dem Feld zurück, das am schnellsten zu erreichen ist. Ziele ohne Verbindung zählen nicht. Ist keines erreichbar, ist der Text leer. Bei gleicher Dauer gilt das frühere im Feld.</li></ul>',
      punkte: [{ t: 'druckeWeg gibt Dauer und Orte aus', code: AA + 'a.druckeWeg("Kaltquell", "Ahornfurt");', soll: wegText('Kaltquell', 'Ahornfurt') }, { t: 'Auch lange Wege stimmen', code: AA + 'a.druckeWeg("Glutstein", "Silbertal");', soll: wegText('Glutstein', 'Silbertal') }, { t: 'Ohne Verbindung gibt es eine Meldung', code: AA + 'a.druckeWeg("Windau", "Korallenriff");', soll: 'Keine Verbindung' }, { t: 'findeNaechstes findet das nächste Ziel', code: AA + ziele(['Sandhafen', 'Glutstein', 'Kieselbach', 'Windau']) + aus('a.findeNaechstes("Donnerkuppe", z)'), soll: 'Glutstein' }, { t: 'Ziele ohne Verbindung zählen nicht', code: AA + ziele(['Perleninsel', 'Silbertal', 'Moosgrund']) + aus('a.findeNaechstes("Kieselbach", z)'), soll: 'Moosgrund' }, { t: 'Ist kein Ziel erreichbar, ist das Ergebnis leer', code: AA + ziele(['Perleninsel', 'Korallenriff']) + aus('"[" + a.findeNaechstes("Windau", z) + "]"'), soll: '[]' }, { t: 'Bei gleicher Dauer gilt das frühere Ziel', code: AA + ziele([...GLEICH().z]) + aus(`a.findeNaechstes("${GLEICH().von}", z)`), soll: GLEICH().z[0] }],
      tipps: ['<code>druckeWeg</code> beginnt wie <code>gibDauer</code>. Nach der Dauer kommen die Orte, bis <code>empfange()</code> den Wert <code>null</code> liefert.', 'Für <code>findeNaechstes</code> genügt <code>gibDauer</code>. Merke dir in zwei Variablen das bisher beste Ziel und seine Dauer.', 'Am Anfang gibt es noch kein bestes Ziel. Setze seine Dauer auf -1 und behandle diesen Fall in der Bedingung mit.'],
      falsch: [['druckeWeg', '"- " + ort', 'ort'], ['druckeWeg', '    } else {\n      System.out.println("Keine Verbindung");\n    }', '    }'], ['findeNaechstes', 'dauer >= 0 && ', ''], ['findeNaechstes', 'dauer < kuerzeste', 'dauer > kuerzeste'], ['findeNaechstes', 'dauer < kuerzeste', 'dauer <= kuerzeste'], ['findeNaechstes', '        kuerzeste = dauer;\n', '']] },
    { titel: 'Links finden', zusatz: true, datei: 'Client', braucht: [0, 1], methoden: ['stehtAn', 'druckeLinks'], lernt: 'HTML durchsuchen wie eine Suchmaschine',
      text: '<p>Suchmaschinen finden neue Seiten, indem sie den Links auf bekannten Seiten folgen. In HTML sieht ein Link so aus:</p><pre class="fa-http">&lt;a href="/orte.html"&gt;Alle Orte&lt;/a&gt;</pre><ul><li><code>druckeLinks(String pfad)</code> lädt eine Seite und gibt jede Adresse, die zwischen <code>href="</code> und dem nächsten Anführungszeichen steht, in einer eigenen Zeile aus.</li></ul>',
      punkte: [{ t: 'Beide Links der Startseite werden gefunden', code: CC + 'c.druckeLinks("/index.html");', soll: '/orte.html\n/hilfe.html' }, { t: 'Ein Link am Ende einer langen Seite wird gefunden', code: CC + 'c.druckeLinks("/orte.html");', soll: '/index.html' }, { t: 'Fehlt die Seite, wird nichts ausgegeben', code: CC + 'c.druckeLinks("/pizza.html");\n' + aus('"fertig"'), soll: 'fertig' }],
      tipps: ['Schreibe eine private Methode <code>stehtAn(String text, int stelle, String wort)</code>. Sie prüft, ob das Wort im Text genau an dieser Stelle beginnt.', 'In einem Text schreibst du das Anführungszeichen mit einem Schrägstrich davor: <code>"href=\\""</code>. Diese Zeichenkette ist 6 Zeichen lang.', 'Ab der Stelle <code>i + 6</code> sammelst du Zeichen, bis das nächste Anführungszeichen kommt.'],
      falsch: [['druckeLinks', 'i + 6', 'i + 5'], ['stehtAn', 'i < wort.length()', 'i < 2']] }];
  // Ein Start mit zwei gleich weit entfernten Zielen
  function GLEICH() { for (let i = 0; i < N; i++) for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) if (i !== a && i !== b && DAUER[i][a] > 0 && DAUER[i][a] === DAUER[i][b]) return { von: ORTE[i], z: [ORTE[a], ORTE[b]] }; throw new Error('Keine gleich weiten Ziele'); }

  // Lösungen, Fehlerbeispiele und Texte in der gewählten Sprache. falsch: [Datei, ganzer Text, Text mit Fehler]
  const V_JAVA = VERBINDUNG, UMFELD = [V_JAVA, ...DATEIEN.map(d => VOLL[d])].join('\n'), q = s => PG.q(s, { umfeld: UMFELD });
  E.forEach((e, i) => {
    const d = e.datei, bis = E.filter((x, k) => x.datei === d && (k <= i)).flatMap(x => x.methoden), mit = ers => klasse(d, bis.map(n => ers && ers[0] === n ? ers[1] : M[d][n])); e.loesung = { [d]: q(mit()) };
    e.falsch = e.falsch.filter(f => !(py && f[3])).map(([n, a, b]) => { if (!M[d][n].includes(a)) throw new Error(`Fehlerbeispiel passt nicht: ${n}, ${a}`); return [d, q(mit()), q(mit([n, M[d][n].replace(a, () => b)]))]; });
    if (!py) return; const o = { umfeld: UMFELD, in: d }, p = e.py || {}; e.text = PG.html(e.text, o); e.tipps = e.tipps.map((t, k) => p.tipps && p.tipps[k] || PG.html(t, o)); for (const x of e.punkte) { x.t = PG.text(x.t); x.code = q(x.code); x.soll = PG.text(x.soll); }
  });
  if (py) { for (const d of DATEIEN) { VORLAGE[d] = q(VORLAGE[d]); VOLL[d] = q(VOLL[d]); } VERBINDUNG = q(VERBINDUNG); }

  // ---------- Methoden im Quelltext finden und austauschen ----------
  // → [erste Zeile, Zeile nach der letzten] oder null
  function stelle(quelle, n) {
    const l = quelle.split('\n'), a = l.findIndex(z => (py ? new RegExp(`^\\s+def (?:__)?${n}\\s*\\(`) : new RegExp(`^\\s*(?:(?:public|private|protected)\\s+)?[\\w\\[\\]]+\\s+${n}\\s*\\([^;]*$`)).test(z)); if (a < 0) return null; let b = a + 1;
    if (py) { const t = /^\s*/.exec(l[a])[0].length; while (b < l.length && (!l[b].trim() || /^\s*/.exec(l[b])[0].length > t)) b++; while (b > a + 1 && !l[b - 1].trim()) b--; return [a, b]; }
    let k = 0, auf = false; for (b = a; b < l.length; b++) { for (const c of l[b].replace(/\/\/.*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '')) { if (c === '{') { k++; auf = true; } if (c === '}') k--; } if (auf && k <= 0) return [a, b + 1]; } return null;
  }
  function setzeEin(d, quelle, n) { const v = stelle(VOLL[d], n), neu = VOLL[d].split('\n').slice(...v), s = stelle(quelle, n), l = quelle.trimEnd().split('\n'); if (s) l.splice(s[0], s[1] - s[0], ...neu); else if (py) l.push('', ...neu); else l.splice(l.length - 1, 0, '', ...neu); return l.join('\n'); }

  // ---------- Projekt übersetzen und prüfen ----------
  function fehlerAus(x, teile) { let s = 0; for (const [d, t] of teile) { const n = t.split('\n').length; if (x.zeile <= s + n) return { datei: d, zeile: x.zeile - s, text: x.message }; s += n; } const [d, t] = teile[teile.length - 1]; return { datei: d, zeile: t.split('\n').length, text: x.message }; }
  function baue(dateien, fuer = 'Auskunft') { const teile = [['Verbindung', VERBINDUNG]]; let P = null; for (const d of BRAUCHT[fuer]) { const neu = [...teile, [d, dateien[d]]]; try { P = J.uebersetze(neu.map(t => t[1]).join('\n')); } catch (e) { if (!(e instanceof J.JavaFehler)) throw e; return { P, teile, fehler: fehlerAus(e, neu) }; } teile.push([d, dateien[d]]); } return { P, teile, fehler: null }; }
  // → {ok, fehler: {datei, zeile, text} | null, punkte: [{t, ok, text, code}]}
  function pruefe(i, dateien) {
    const e = E[i], b = baue(dateien, e.datei); if (b.fehler) return { ok: false, fehler: b.fehler, punkte: e.punkte.map(p => ({ t: p.t, ok: false })) }; const kurz = s => { const z = s.split('\n'); return z.length > 6 ? `${z.slice(0, 4).join(' | ')} | … (${z.length} Zeilen)` : z.join(' | '); };
    const punkte = e.punkte.map(p => { try {
      const ist = J.fuehreAus(J.uebersetze(b.P.quelle + '\n' + p.code), { max: 400000 }).ausgabe.trim(), ok = ist === p.soll, a = ist.split('\n'), s = p.soll.split('\n'), k = s.findIndex((z, n) => z !== a[n]), mehr = a.length > s.length && k < 0; return { t: p.t, ok, code: p.code, text: ok ? '' : mehr ? `Nach der letzten erwarteten Zeile kommt noch: ${a[s.length]}` : s.length > 3 && ist && k >= 0 ? `Zeile ${k + 1} der Ausgabe stimmt nicht. Erwartet: ${s[k] || '(leere Zeile)'}. Dein Ergebnis: ${a[k] === undefined ? '(fehlt)' : a[k] || '(leere Zeile)'}.` : `Erwartet: ${kurz(p.soll)}. Dein Ergebnis: ${kurz(ist) || '(keine Ausgabe)'}.` };
    } catch (x) { if (!(x instanceof J.JavaFehler)) throw x; const o = fehlerAus(x, [...b.teile, ['Test', p.code]]); return { t: p.t, ok: false, code: p.code, text: `${o.datei !== 'Test' ? `${o.datei}, Zeile ${o.zeile}: ` : ''}${x.message}` }; } });
    return { ok: punkte.every(p => p.ok), fehler: null, punkte };
  }
  // Musterlösung für Etappe i eintragen, dazu alles, was sie braucht. Eigene Methoden bleiben stehen, solange sie die Lösung nicht stören.
  function loese(i, dateien) { const d = { ...dateien }; for (const k of [...E[i].braucht, i]) { if (pruefe(k, d).ok) continue; const f = E[k].datei, neu = { ...d, [f]: E[k].methoden.reduce((s, n) => setzeEin(f, s, n), d[f]) }; d[f] = pruefe(k, neu).ok ? neu[f] : E.filter((x, m) => x.datei === f && (m <= k)).flatMap(x => x.methoden).reduce((s, n) => setzeEin(f, s, n), VORLAGE[f]); } return d; }

  const R = { DATEIEN, BRAUCHT, VORLAGE, VOLL, VERBINDUNG, UMFELD, ETAPPEN: E, KLASSE, KARTE, ORTE, DAUER, NAECHSTER, SEITEN, HOST, fahrt, OFFEN: { alles: [0, 1, 2, 3, 4], seite: [0, 1, 4] }, baue, pruefe, loese, fehlerAus }; (G.LernLab = G.LernLab || {}).fahrplan = R; if (typeof module !== 'undefined') module.exports = R;
})();
