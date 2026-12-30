// Datenfluss-Labor: Maschinen (Blackbox), Beispiele für Verteiler und bedingte Funktionen. scripts/check.mjs prüft Regeln, Fehlversuche und Diagramme.
(() => {
  // ein: Eingaben mit Startwert, regel: Formel, hinweise: gestufte Tipps, falsch: naheliegende Vermutungen, die nicht passen
  const MASCHINEN = [
    { t: 'Maschine 1', ein: [{ n: 'x', v: 3 }], regel: '=x*2+5', tipps: ['Gib 0 ein. Was kommt heraus?', 'Erhöhe x um 1. Um wie viel wächst die Ausgabe?'], falsch: ['=x+8', '=x*2+4'] },
    { t: 'Maschine 2', ein: [{ n: 'x', v: 3 }], regel: '=x^2+1', tipps: ['Die Ausgabe wächst nicht gleichmäßig. Vergleiche die Eingaben 1, 2, 3 und 4.', 'Ziehe von jeder Ausgabe 1 ab.'], falsch: ['=x*3+1', '=x^2'] },
    { t: 'Maschine 3', ein: [{ n: 'a', v: 4 }, { n: 'b', v: 3 }], regel: '=a*b-a', tipps: ['Setze b auf 1.', 'Halte a fest und erhöhe b um 1.'], falsch: ['=a+b+1', '=a*b-b'] },
    { t: 'Maschine 4', ein: [{ n: 'a', v: 8 }, { n: 'b', v: 5 }], regel: '=MAX(a;b)', tipps: ['Vertausche die beiden Eingaben.', 'Die Ausgabe ist immer eine der beiden Eingaben.'], falsch: ['=a', '=MIN(a;b)'] },
    { t: 'Maschine 5', ein: [{ n: 'x', v: 12 }], regel: '=WENN(x>10;x-10;0)', tipps: ['Probiere viele Zahlen unter 10 und viele darüber.', 'Bis zu einer Grenze ist die Ausgabe 0.'], falsch: ['=x-10', '=0'] },
    { t: 'Maschine 6', ein: [{ n: 'wort', v: 'Hund' }], regel: '=LÄNGE(wort)', tipps: ['Gib verschieden lange Wörter ein.', 'Vergleiche „Hund“ und „Haus“.'], falsch: ['=4'] },
    { t: 'Maschine 7', ein: [{ n: 'x', v: 17 }], regel: '=REST(x;5)', tipps: ['Gib nacheinander 1, 2, 3, 4, 5 und 6 ein.', 'Denke an das Teilen mit Rest.'], falsch: ['=x-15', '=x/5'] }];
  // Funktionen zum Verketten: b(e) liefert den Formelbaustein für das Argument e
  const FN = [['verdoppeln', '*', 2], ['5 addieren', '+', 5], ['3 subtrahieren', '-', 3], ['quadrieren', '^', 2], ['halbieren', '/', 2], ['auf Ganze runden', 'RUNDEN', 0]];
  const kette = l => l.reduce((e, i) => { const [, f, k] = FN[i]; return f === 'RUNDEN' ? `RUNDEN(${e};${k})` : `(${e})${f}${k}`; }, 'x');
  const VERTEILER = [
    { t: 'Preis mit Mehrwertsteuer', text: 'Zum Nettopreis kommen 19 % Mehrwertsteuer dazu. Der Nettopreis wird zweimal gebraucht: für die Steuer und für die Summe.', ein: [{ n: 'netto', v: 200 }], aus: 'brutto', f: '=netto+netto*0,19' },
    { t: 'Oberfläche einer Dose', text: 'Der Radius geht in die Grundfläche und in die Mantelfläche ein (mit π ≈ 3,14).', ein: [{ n: 'radius', v: 3 }, { n: 'höhe', v: 10 }], aus: 'fläche', f: '=2*3,14*radius^2+2*3,14*radius*höhe' },
    { t: 'Anteil am Gewinn', text: 'Zwei Freunde teilen den Gewinn im Verhältnis ihrer Einsätze. Berechnet wird der Betrag für Mia.', ein: [{ n: 'mia', v: 30 }, { n: 'tom', v: 20 }, { n: 'gewinn', v: 100 }], aus: 'anteilMia', f: '=mia/(mia+tom)*gewinn' }];
  // regler: [von, bis, Schritt], grenze: Stelle, an der sich die Regel ändert
  const BEDINGT = [
    { t: 'Versandkosten', text: 'Ab einem Warenwert von 50 € ist der Versand kostenlos. Sonst kostet er 4,90 €.', ein: [{ n: 'wert', v: 42 }], aus: 'versand', f: '=WENN(wert>=50;0;4,9)', regler: [0, 100, 1], grenze: 50 },
    { t: 'Gruppenpreis', text: 'Eine Karte kostet 9 €. Ab 15 Personen zahlt jeder nur 7 €.', ein: [{ n: 'personen', v: 14 }], aus: 'gesamt', f: '=WENN(personen>=15;personen*7;personen*9)', regler: [1, 30, 1], grenze: 15 },
    { t: 'Überstunden', text: 'Eine Arbeitsstunde bringt 12 €. Für jede Stunde über 38 gibt es zusätzlich 3 €.', ein: [{ n: 'stunden', v: 40 }], aus: 'lohn', f: '=stunden*12+WENN(stunden>38;(stunden-38)*3;0)', regler: [20, 50, 1], grenze: 38 }];
  const D = { MASCHINEN, FN, kette, VERTEILER, BEDINGT }; const G = typeof window !== 'undefined' ? window : globalThis; (G.LernLab = G.LernLab || {}).dfLabor = D; if (typeof module !== 'undefined') module.exports = D;
})();
