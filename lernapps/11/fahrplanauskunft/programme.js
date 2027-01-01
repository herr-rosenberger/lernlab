// Fahrplanauskunft: Programme zum Herunterladen, in Java und Python. Damit spricht der Client der Schüler mit einem echten Server, entweder mit dem mitgelieferten Fahrplanserver oder mit einem anderen Webserver.
// verbindung(s) echte Klasse Verbindung · client(s, dateien, mitAuskunft) alles in einer Datei · server(s) Fahrplanserver. s: 'java' | 'python'
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, R = (G.LernLab && G.LernLab.fahrplan) || require('./etappen.js');
  const IMPORT = 'import java.io.*;\nimport java.net.Socket;\nimport java.nio.charset.StandardCharsets;';
  const VJ = `public class Verbindung {
  private Socket socket;
  private BufferedReader eingang;
  private OutputStream ausgang;

  public Verbindung(String host, int port) {
    try {
      socket = new Socket(host, port);
      socket.setSoTimeout(10000);
      eingang = new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
      ausgang = socket.getOutputStream();
    } catch (IOException e) {
      throw new RuntimeException("Keine Verbindung zu " + host + ", Port " + port + ": " + e.getMessage());
    }
  }

  public void sende(String zeile) {
    try {
      // HTTP beendet jede Zeile mit zwei Zeichen: \\r und \\n
      ausgang.write((zeile + "\\r\\n").getBytes(StandardCharsets.UTF_8));
      ausgang.flush();
    } catch (IOException e) {
      throw new RuntimeException("Senden nicht möglich: " + e.getMessage());
    }
  }

  public String empfange() {
    try {
      return eingang.readLine();
    } catch (IOException e) {
      throw new RuntimeException("Der Server hat nicht geantwortet: " + e.getMessage());
    }
  }

  public void schliesse() {
    try {
      socket.close();
    } catch (IOException e) {
      // Die Verbindung war schon beendet
    }
  }
}`;
  const VP = `class Verbindung:
    def __init__(self, host, port):
        self.__socket = socket.create_connection((host, port), timeout=10)
        self.__eingang = self.__socket.makefile("r", encoding="utf-8", errors="replace", newline="\\n")

    def sende(self, zeile):
        # HTTP beendet jede Zeile mit zwei Zeichen: \\r und \\n
        self.__socket.sendall((zeile + "\\r\\n").encode("utf-8"))

    def empfange(self):
        zeile = self.__eingang.readline()
        if zeile == "":
            return None
        return zeile.rstrip("\\r\\n")

    def schliesse(self):
        self.__eingang.close()
        self.__socket.close()`;
  const ohne = t => t.replace(/^public class /gm, 'class ').trimEnd();
  const verbindung = s => s === 'python' ? `import socket\n\n\n${VP}\n` : `${IMPORT}\n\n${VJ}\n`;
  // Ohne die Klasse Auskunft oder wenn sie noch nicht fertig ist, fordert das Programm nur eine Seite an
  function client(s, d, mitAuskunft) {
    if (s === 'python') return `# Mein Client: spricht mit einem echten Server.
# Starten: python3 mein_client.py
import socket

HOST = "localhost"   # Name oder IP-Adresse des Servers
PORT = 8080          # Port des Fahrplanservers, sonst meist 80


${VP}


${d.Client.trimEnd()}
${mitAuskunft ? `\n\n${d.Auskunft.trimEnd()}\n` : ''}

client = Client(HOST, PORT)
client.druckeAntwort("/index.html")
${mitAuskunft ? 'auskunft = Auskunft(client)\nauskunft.druckeWeg("Kaltquell", "Nebelkoog")\n' : ''}`;
    return `// Mein Client: spricht mit einem echten Server.
// Starten: java MeinClient.java
${IMPORT}

class MeinClient {
  static String host = "localhost";   // Name oder IP-Adresse des Servers
  static int port = 8080;             // Port des Fahrplanservers, sonst meist 80

  public static void main(String[] args) {
    Client client = new Client(host, port);
    client.druckeAntwort("/index.html");
${mitAuskunft ? '    Auskunft auskunft = new Auskunft(client);\n    auskunft.druckeWeg("Kaltquell", "Nebelkoog");\n' : ''}  }
}

${ohne(VJ)}

${ohne(d.Client)}
${mitAuskunft ? `\n${ohne(d.Auskunft)}\n` : ''}`;
  }
  const str = JSON.stringify, seiten = Object.entries(R.SEITEN).map(([p, z]) => [p, z.join('\n') + '\n']);
  function server(s) {
    if (s === 'python') return `# Fahrplanserver: ein kleiner Webserver für das Projekt Fahrplanauskunft.
# Starten: python3 fahrplanserver.py    Beenden: Strg und C
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlparse

PORT = 8080
# True: nur Programme auf diesem Rechner. False: auch andere Rechner im selben Netz dürfen anfragen.
NUR_DIESER_RECHNER = True

ORTE = [${R.ORTE.map(str).join(', ')}]
DAUER = [
${R.DAUER.map(z => `    [${z.join(', ')}],`).join('\n')}
]
NAECHSTER = [
${R.NAECHSTER.map(z => `    [${z.join(', ')}],`).join('\n')}
]
SEITEN = {
${seiten.map(([p, t]) => `    ${str(p)}: ${str(t)},`).join('\n')}
}


def suche_fahrt(von, nach):
    if von not in ORTE or nach not in ORTE:
        return None
    i, j = ORTE.index(von), ORTE.index(nach)
    if DAUER[i][j] < 0:
        return None
    zeilen = [str(DAUER[i][j]), ORTE[i]]
    while i != j:
        i = NAECHSTER[i][j]
        zeilen.append(ORTE[i])
    return "\\n".join(zeilen) + "\\n"


class Fahrplanserver(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_GET(self):
        adresse = urlparse(self.path)
        angaben = parse_qs(adresse.query)
        pfad = "/index.html" if adresse.path == "/" else adresse.path
        if pfad in SEITEN:
            self.antworte(200, "text/html", SEITEN[pfad])
            return
        fahrt = None
        if pfad == "/fahrplan":
            fahrt = suche_fahrt(angaben.get("von", [""])[0], angaben.get("nach", [""])[0])
        if fahrt is not None:
            self.antworte(200, "text/plain", fahrt)
        else:
            self.antworte(404, "text/html", "<h1>Nicht gefunden</h1>\\n")

    def antworte(self, status, typ, text):
        daten = text.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", typ + "; charset=utf-8")
        self.send_header("Content-Length", str(len(daten)))
        self.end_headers()
        self.wfile.write(daten)


if __name__ == "__main__":
    print("Der Fahrplanserver wartet an Port", PORT, "auf Anfragen.")
    try:
        HTTPServer(("127.0.0.1" if NUR_DIESER_RECHNER else "", PORT), Fahrplanserver).serve_forever()
    except KeyboardInterrupt:
        print("Beendet.")
`;
    return `// Fahrplanserver: ein kleiner Webserver für das Projekt Fahrplanauskunft.
// Starten: java Fahrplanserver.java    Beenden: Strg und C
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;

public class Fahrplanserver {
  static int port = 8080;
  // true: nur Programme auf diesem Rechner. false: auch andere Rechner im selben Netz dürfen anfragen.
  static boolean nurDieserRechner = true;

  static String[] orte = {${R.ORTE.map(str).join(', ')}};
  static int[][] dauer = {
${R.DAUER.map(z => `    {${z.join(', ')}}`).join(',\n')}
  };
  static int[][] naechster = {
${R.NAECHSTER.map(z => `    {${z.join(', ')}}`).join(',\n')}
  };
  static String[] pfade = {${seiten.map(([p]) => str(p)).join(', ')}};
  static String[] seiten = {
${seiten.map(([, t]) => `    ${str(t)}`).join(',\n')}
  };

  public static void main(String[] args) throws IOException {
    InetSocketAddress adresse = nurDieserRechner ? new InetSocketAddress("127.0.0.1", port) : new InetSocketAddress(port);
    HttpServer server = HttpServer.create(adresse, 0);
    server.createContext("/", anfrage -> bearbeite(anfrage));
    server.start();
    System.out.println("Der Fahrplanserver wartet an Port " + port + " auf Anfragen.");
  }

  static void bearbeite(HttpExchange anfrage) throws IOException {
    String pfad = anfrage.getRequestURI().getPath();
    String angaben = anfrage.getRequestURI().getQuery();
    System.out.println(anfrage.getRemoteAddress().getAddress().getHostAddress() + " fragt nach " + anfrage.getRequestURI());
    if (pfad.equals("/")) {
      pfad = "/index.html";
    }
    for (int i = 0; i < pfade.length; i++) {
      if (pfad.equals(pfade[i])) {
        antworte(anfrage, 200, "text/html", seiten[i]);
        return;
      }
    }
    String fahrt = pfad.equals("/fahrplan") && angaben != null ? sucheFahrt(angaben) : null;
    if (fahrt != null) {
      antworte(anfrage, 200, "text/plain", fahrt);
    } else {
      antworte(anfrage, 404, "text/html", "<h1>Nicht gefunden</h1>\\n");
    }
  }

  static String sucheFahrt(String angaben) {
    for (int i = 0; i < orte.length; i++) {
      for (int j = 0; j < orte.length; j++) {
        if (dauer[i][j] >= 0 && angaben.equals("von=" + orte[i] + "&nach=" + orte[j])) {
          String text = dauer[i][j] + "\\n" + orte[i] + "\\n";
          int ort = i;
          while (ort != j) {
            ort = naechster[ort][j];
            text = text + orte[ort] + "\\n";
          }
          return text;
        }
      }
    }
    return null;
  }

  static void antworte(HttpExchange anfrage, int status, String typ, String text) throws IOException {
    byte[] daten = text.getBytes(StandardCharsets.UTF_8);
    anfrage.getResponseHeaders().set("Content-Type", typ + "; charset=utf-8");
    anfrage.sendResponseHeaders(status, daten.length);
    anfrage.getResponseBody().write(daten);
    anfrage.close();
  }
}
`;
  }
  const P = { verbindung, client, server, NAMEN: { java: { client: 'MeinClient.java', server: 'Fahrplanserver.java', verbindung: 'Verbindung.java' }, python: { client: 'mein_client.py', server: 'fahrplanserver.py', verbindung: 'verbindung.py' } } }; (G.LernLab = G.LernLab || {}).fahrplanProgramme = P; if (typeof module !== 'undefined') module.exports = P;
})();
