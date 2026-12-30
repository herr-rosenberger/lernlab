// Feld-Labor: Beispiele mit Feldern. Der Quelltext läuft mit js/java.js, scripts/check.mjs prüft die Ergebnisse. FELD steht für die Startwerte.
(() => {
  // zeiger: Variablen, die als Index unter dem Feld erscheinen. soll(werte): erwarteter Wert von erg (Variable) bzw. des Feldes a
  const DURCH = [
    { t: 'Summe berechnen', q: 'int[] a = FELD;\nint summe = 0;\nfor (int i = 0; i < a.length; i++) {\n  summe = summe + a[i];\n}', erg: 'summe', soll: w => w.reduce((s, x) => s + x, 0), text: 'summe wächst mit jedem Element. Vor der Schleife muss sie 0 sein.' },
    { t: 'Größten Wert suchen', q: 'int[] a = FELD;\nint max = a[0];\nfor (int i = 1; i < a.length; i++) {\n  if (a[i] > max) {\n    max = a[i];\n  }\n}', erg: 'max', soll: w => Math.max(...w), text: 'Das erste Element ist der vorläufig größte Wert. Danach wird er mit allen anderen verglichen.' },
    { t: 'Stelle des größten Werts', q: 'int[] a = FELD;\nint stelle = 0;\nfor (int i = 1; i < a.length; i++) {\n  if (a[i] > a[stelle]) {\n    stelle = i;\n  }\n}', erg: 'stelle', soll: w => w.indexOf(Math.max(...w)), text: 'Hier merkt sich das Programm den Index, nicht den Wert.' },
    { t: 'Werte zählen, die größer als 10 sind', q: 'int[] a = FELD;\nint anzahl = 0;\nfor (int i = 0; i < a.length; i++) {\n  if (a[i] > 10) {\n    anzahl++;\n  }\n}', erg: 'anzahl', soll: w => w.filter(x => x > 10).length, text: 'Der Zähler steigt nur, wenn die Bedingung erfüllt ist.' },
    { t: 'Reihenfolge umkehren', q: 'int[] a = FELD;\nfor (int i = 0; i < a.length / 2; i++) {\n  int j = a.length - 1 - i;\n  int hilf = a[i];\n  a[i] = a[j];\n  a[j] = hilf;\n}', soll: w => [...w].reverse(), text: 'Von beiden Enden aus wird getauscht. Deshalb endet die Schleife in der Mitte.' }];
  // Teilweise gefülltes Feld mit 7 Plätzen, davon 5 belegt. Die leeren Plätze enthalten 0.
  const VERWALTEN = [
    { t: 'Am Ende anfügen', q: 'int[] a = FELD;\nint anzahl = 5;\nint neu = 99;\nif (anzahl < a.length) {\n  a[anzahl] = neu;\n  anzahl++;\n}', soll: w => [...w.slice(0, 5), 99, 0], anzahl: 6, text: 'anzahl ist zugleich der Index des ersten freien Platzes.' },
    { t: 'An der Stelle 1 entfernen', q: 'int[] a = FELD;\nint anzahl = 5;\nint stelle = 1;\nfor (int i = stelle; i < anzahl - 1; i++) {\n  a[i] = a[i + 1];\n}\nanzahl--;\na[anzahl] = 0;', soll: w => [w[0], w[2], w[3], w[4], 0, 0, 0], anzahl: 4, text: 'Alle Elemente dahinter rücken einen Platz nach links. Man beginnt an der Lücke.' },
    { t: 'An der Stelle 1 einfügen', q: 'int[] a = FELD;\nint anzahl = 5;\nint stelle = 1;\nint neu = 99;\nfor (int i = anzahl; i > stelle; i--) {\n  a[i] = a[i - 1];\n}\na[stelle] = neu;\nanzahl++;', soll: w => [w[0], 99, w[1], w[2], w[3], w[4], 0], anzahl: 6, text: 'Beim Einfügen rückt man von hinten nach rechts. So geht kein Wert verloren.' },
    { t: 'Einfügen mit einem Denkfehler', q: 'int[] a = FELD;\nint anzahl = 5;\nint stelle = 1;\nint neu = 99;\nfor (int i = stelle; i < anzahl; i++) {\n  a[i + 1] = a[i];\n}\na[stelle] = neu;\nanzahl++;', soll: w => [w[0], 99, w[1], w[1], w[1], w[1], 0], anzahl: 6, text: 'Die Schleife beginnt vorn. Jeder Schritt überschreibt den Wert, der als Nächstes gebraucht würde. Am Ende steht viermal derselbe Wert im Feld.' }];
  const code = (b, w) => b.q.replace('FELD', `{${w.join(', ')}}`);
  const D = { DURCH, VERWALTEN, code, START: [12, 7, 19, 4, 15], VOLL: [12, 7, 19, 4, 15, 0, 0] }; const G = typeof window !== 'undefined' ? window : globalThis; (G.LernLab = G.LernLab || {}).feldLabor = D; if (typeof module !== 'undefined') module.exports = D;
})();
