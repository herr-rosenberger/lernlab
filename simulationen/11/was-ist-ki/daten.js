// Was ist KI?: Anwendungen, Verfahren, Definitionen und eine lernende Nim-Maschine. Läuft im Browser und in Node.
(() => {
  const SYSTEME = [
    { t: 'Ein Taschenrechner berechnet 17 · 23.', r: 'r', w: 'Die Rechenregeln hat ein Mensch programmiert. Der Taschenrechner wird durch Benutzung nicht besser.' },
    { t: 'Ein Spamfilter sortiert E-Mails. Er wertet aus, welche Nachrichten früher als Spam markiert wurden.', r: 'g', w: 'Niemand schreibt alle Regeln auf. Das Programm findet sie in Beispielen.' },
    { t: 'Ein Navigationssystem sucht auf der Karte den kürzesten Weg.', r: 'r', w: 'Den Algorithmus dafür hat ein Mensch entworfen. Trotzdem zählen viele solche Suchverfahren zur KI. Beim Vorhersagen von Staus wird dagegen oft gelernt.' },
    { t: 'Ein Smartphone erkennt das Gesicht seiner Besitzerin.', r: 'g', w: 'Kein Mensch könnte aufschreiben, welche Bildpunkte ein Gesicht ausmachen. Das System lernt es aus sehr vielen Bildern.' },
    { t: 'Eine Ampel schaltet nach einem festen Zeitplan.', r: 'r', w: 'Der Zeitplan steht fest. Die Ampel reagiert nicht einmal auf den Verkehr.' },
    { t: 'Ein Schachprogramm rechnet viele Züge voraus und bewertet sie mit Regeln, die Schachprofis festgelegt haben.', r: 'r', w: 'So spielten die starken Schachprogramme der 1990er-Jahre. Es ist KI ohne Lernen. Neuere Programme lernen die Bewertung aus Millionen Partien.' },
    { t: 'Ein Musikdienst schlägt Lieder vor, die Leute mit ähnlichem Geschmack gern hören.', r: 'g', w: 'Grundlage sind Daten darüber, wer was gehört hat.' },
    { t: 'Ein Chatbot schreibt ein Gedicht über den Mathetest.', r: 'g', w: 'Er hat aus riesigen Textmengen gelernt, welches Wort wahrscheinlich als Nächstes passt.' }];

  const VERFAHREN = [
    { n: 'Regeln und Suche', t: 'Menschen geben Wissen und Regeln vor. Das Programm zieht daraus Schlüsse oder probiert planvoll Möglichkeiten durch.', b: 'Navigationssystem, klassisches Schachprogramm' },
    { n: 'Überwachtes Lernen', t: 'Das Programm bekommt Beispiele mit der richtigen Antwort. Daraus leitet es ab, wie es neue Fälle beurteilt.', b: 'Entscheidungsbaum, künstliches Neuron, Spamfilter' },
    { n: 'Unüberwachtes Lernen', t: 'Das Programm bekommt Daten ohne richtige Antworten. Es sucht selbst nach Gruppen oder Auffälligkeiten.', b: 'Kundengruppen finden, ungewöhnliche Buchungen melden' },
    { n: 'Bestärkendes Lernen', t: 'Das Programm probiert etwas aus und bekommt eine Belohnung oder eine Strafe. Was sich lohnt, macht es öfter.', b: 'Spiele, Steuerung von Robotern' }];
  const O = ['Regeln und Suche', 'überwachtes Lernen', 'unüberwachtes Lernen', 'bestärkendes Lernen'], TIPP = ['Hier steht nirgends, dass Menschen die Regeln vorgeben.', 'Gibt es hier Beispiele mit einer vorgegebenen richtigen Antwort?', 'Gibt es hier eine Rückmeldung oder eine richtige Antwort? Dann lernt das Programm nicht unüberwacht.', 'Wird hier etwas ausprobiert und danach belohnt oder bestraft?'];
  const fall = (titel, t, r, m, eigen = {}) => ({ titel, t, o: [O[r], ...O.filter((_, i) => i !== r)], w: ['', ...[0, 1, 2, 3].filter(i => i !== r).map(i => eigen[i] || TIPP[i])], m });
  const FAELLE = [
    fall('Hautflecken', 'Ein Programm bekommt 10 000 Fotos von Hautflecken. Zu jedem haben Ärztinnen notiert, ob er harmlos ist.', 1, 'Zu jedem Foto gehört die richtige Antwort.'),
    fall('Laufroboter', 'Ein Roboter probiert Bewegungen aus. Kommt er voran, gibt es Punkte. Fällt er um, werden Punkte abgezogen.', 3, 'Die Punkte sind die Belohnung. Niemand zeigt ihm die richtige Bewegung.'),
    fall('Supermarkt', 'Ein Programm teilt Kundinnen und Kunden nach ihren Einkäufen in Gruppen ein. Niemand hat die Gruppen vorher festgelegt.', 2, 'Es gibt keine richtige Antwort, nur Ähnlichkeiten.'),
    fall('Stundenplan', 'Ein Programm probiert Stundenpläne durch. Es hält sich an Regeln wie „keine Lehrkraft ist zweimal gleichzeitig eingeteilt“.', 0, 'Die Regeln sind vorgegeben, das Programm sucht nur eine passende Lösung.', { 3: 'Das Programm probiert zwar etwas aus. Es lernt daraus aber nichts für den nächsten Stundenplan.' }),
    fall('Hauspreise', 'Ein Programm schätzt den Preis eines Hauses. Es kennt Größe, Lage und Verkaufspreis von 5000 anderen Häusern.', 1, 'Der Verkaufspreis ist bei jedem Beispiel die richtige Antwort.')];

  const DEFINITIONEN = [
    { n: 'Wie ein Mensch', t: 'Ein Programm ist intelligent, wenn man im Gespräch nicht merkt, dass man mit einer Maschine spricht.', q: 'Nach einer Idee von Alan Turing, 1950 (Turing-Test)', f: 'Was ist mit Programmen, die gar nicht sprechen? Und beweist ein gelungenes Gespräch schon, dass jemand etwas versteht?' },
    { n: 'Was sonst Denken braucht', t: 'KI löst Aufgaben, für die Menschen ihre Intelligenz brauchen.', q: 'So oder ähnlich steht es in vielen Lexika', f: 'Auch Kopfrechnen verlangt Nachdenken. Ist dann jeder Taschenrechner eine KI?' },
    { n: 'Lernen aus Daten', t: 'KI sind Programme, deren Verhalten nicht fest programmiert ist, sondern aus Daten gelernt wird.', q: 'So wird der Begriff heute oft verwendet', f: 'Das klassische Schachprogramm lernt nichts. Trotzdem galt es jahrzehntelang als Musterbeispiel für KI.' },
    { n: 'Selbst schlussfolgern', t: 'KI arbeitet teilweise selbstständig und leitet aus Eingaben ab, welche Vorhersagen, Inhalte, Empfehlungen oder Entscheidungen sie ausgibt.', q: 'Vereinfacht nach der KI-Verordnung der EU, 2024', f: 'Ein Gesetz muss klar abgrenzen, was erlaubt ist. Wo würdest du die Grenze bei „teilweise selbstständig“ ziehen?' }];
  const PRUEFLINGE = ['Taschenrechner', 'Klassisches Schachprogramm', 'Spamfilter', 'Chatbot', 'Nim-Maschine'];

  // ---------- Lernende Nim-Maschine: 8 Hölzer, man nimmt 1 bis 3, wer das letzte nimmt, gewinnt. Die Maschine zieht als Zweite. ----------
  // k[n][z - 1]: Kugeln für den Zug z bei n Hölzern
  const H = 8, START = 4, neu = () => Array.from({ length: H }, (_, n) => [1, 2, 3].map(z => n && z <= n ? START : 0)), zieh = (k, n, zf) => { let x = zf() * k[n].reduce((a, b) => a + b, 0); for (let z = 1; z <= 3; z++) { x -= k[n][z - 1]; if (x < 0) return z; } return k[n].findIndex(b => b > 0) + 1; };
  // Nach dem Spiel: gewonnen → eine Kugel dazu, verloren → eine weg, die letzte Kugel einer Schachtel bleibt liegen
  const lerne = (k, zuege, sieg) => { for (const [n, z] of zuege) { if (sieg) k[n][z - 1]++; else if (k[n].reduce((a, b) => a + b, 0) > 1) k[n][z - 1]--; } };
  const zufall = (n, zf) => 1 + Math.floor(zf() * Math.min(3, n)), meister = (n, zf) => n % 4 || zufall(n, zf);
  function spiel(k, gegner, zf) { let n = H; const zuege = []; for (;;) { n -= gegner(n, zf); if (!n) { lerne(k, zuege, false); return false; } const z = zieh(k, n, zf); zuege.push([n, z]); n -= z; if (!n) { lerne(k, zuege, true); return true; } } }
  // Genaue Gewinnwahrscheinlichkeit gegen einen Meister (spielt perfekt, in verlorener Lage zufällig)
  function staerke(k) { const ma = Array(H + 1).fill(0), g = Array(H + 1).fill(0); ma[0] = 0; g[0] = 1; for (let n = 1; n <= H; n++) { if (n < H) { const s = k[n].reduce((a, b) => a + b, 0); ma[n] = [1, 2, 3].reduce((x, z) => x + (z <= n ? k[n][z - 1] / s * g[n - z] : 0), 0); } const m = Math.min(3, n); g[n] = n % 4 ? ma[n - n % 4] : [1, 2, 3].reduce((x, z) => x + (z <= m ? ma[n - z] / m : 0), 0); } return g[H]; }
  const W = { SYSTEME, VERFAHREN, FAELLE, DEFINITIONEN, PRUEFLINGE, nim: { H, START, neu, zieh, lerne, spiel, staerke, zufall, meister } }, G = typeof window !== 'undefined' ? window : globalThis; (G.LernLab = G.LernLab || {}).wasIstKi = W; if (typeof module !== 'undefined') module.exports = W;
})();
