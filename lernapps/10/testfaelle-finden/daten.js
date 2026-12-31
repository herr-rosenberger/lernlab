// Testfälle finden: Methoden mit Beschreibung, richtiger Fassung und fehlerhaften Fassungen. Läuft im Browser und in Node.
// PROGRAMME: {id, titel, text (HTML), n: Methodenname, erg: Ergebnistyp, ps: [{n, typ}], richtig, fehler: [{q, z: fehlerhafte Zeile, t: Erklärung}], max: erlaubte Testfälle, beste: [[Eingaben]] (kleinste Zahl von Testfällen, die alles entlarvt), tipp}
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, PG = (G.LernLab && G.LernLab.prog) || require('../../../js/prog.js'), { J, py } = PG;
  const preis = (a = 'alter < 6', b = 'alter < 18', c = 'alter >= 65') => `public int preis(int alter) {
  if (${a}) {
    return 0;
  }
  if (${b}) {
    return 5;
  }
  if (${c}) {
    return 6;
  }
  return 9;
}`;
  const heile = (o = {}) => `public int heile(int kp, int max, int punkte) {
  if (${o.a || 'kp == 0'}) {
    return ${o.r || '0'};
  }
  int neu = kp + punkte;
  if (${o.b || 'neu > max'}) {
    neu = ${o.c || 'max'};
  }
  return neu;
}`;
  const jahr = z => `public boolean istSchaltjahr(int jahr) {\n${z}\n}`, J400 = '  if (jahr % 400 == 0) {\n    return true;\n  }\n', J100 = '  if (jahr % 100 == 0) {\n    return false;\n  }\n';
  const groesste = (a = 'werte[0]', von = '1', bis = 'werte.length', v = 'werte[i] > max') => `public int groessterWert(int[] werte) {
  int max = ${a};
  for (int i = ${von}; i < ${bis}; i++) {
    if (${v}) {
      max = werte[i];
    }
  }
  return max;
}`;
  const suche = (von = '0', bis = 'nummern.length', v = '==', r = '-1') => `public int suche(int[] nummern, int gesucht) {
  for (int i = ${von}; i < ${bis}; i++) {
    if (nummern[i] ${v} gesucht) {
      return i;
    }
  }
  return ${r};
}`;
  const LETZTE = `public int suche(int[] nummern, int gesucht) {
  int ergebnis = -1;
  for (int i = 0; i < nummern.length; i++) {
    if (nummern[i] == gesucht) {
      ergebnis = i;
    }
  }
  return ergebnis;
}`;
  const gruppe = (a = 'personen >= 10', p = 'summe - summe / 5', b = 'personen > 30') => `public int gruppenpreis(int personen) {
  if (${b}) {
    return -1;
  }
  int summe = personen * 10;
  if (${a}) {
    summe = ${p};
  }
  return summe;
}`, _ = undefined;
  const PROGRAMME = [
    { id: 'preis', titel: 'Eintrittspreis', n: 'preis', erg: 'int', ps: [{ n: 'alter', typ: 'int' }], text: 'Die Methode <code>preis(int alter)</code> berechnet den Eintritt in Euro. Kinder unter 6 Jahren zahlen nichts. Von 6 bis 17 Jahren kostet es 5 €. Erwachsene ab 18 Jahren zahlen 9 €. Ab 65 Jahren kostet es 6 €.', richtig: preis(),
      fehler: [{ q: preis('alter <= 6'), z: 2, t: 'Mit <= zahlen auch Sechsjährige nichts. Nur ein Test mit 6 deckt das auf.' }, { q: preis(_, 'alter <= 18'), z: 5, t: 'Mit <= zahlt man mit 18 noch den Kinderpreis.' }, { q: preis(_, _, 'alter > 65'), z: 8, t: 'Mit > gilt der Seniorenpreis erst ab 66.' }, { q: preis('alter < 5'), z: 2, t: 'Die Grenze 5 ist falsch. Fünfjährige müssen schon zahlen.' }, { q: preis(_, 'alter < 17'), z: 5, t: 'Die Grenze 17 ist falsch. Mit 17 zahlt man schon den vollen Preis.' }], max: 6, beste: [[5], [6], [17], [18], [65]], tipp: 'Wo ändert sich der Preis? Teste jeweils den letzten Wert davor und den ersten danach.' },
    { id: 'heile', titel: 'Heiltrank', n: 'heile', erg: 'int', ps: [{ n: 'kp', typ: 'int' }, { n: 'max', typ: 'int' }, { n: 'punkte', typ: 'int' }], text: 'Die Methode <code>heile(int kp, int max, int punkte)</code> liefert die neuen KP nach einem Heiltrank. Die KP steigen um die Punkte, aber nie über <code>max</code>. Ein besiegtes Pokémon mit 0 KP lässt sich nicht heilen und bleibt bei 0.', richtig: heile(),
      fehler: [{ q: heile({ b: 'neu == max' }), z: 6, t: 'Die Begrenzung greift nur bei genau max. Darüber steigen die KP weiter.' }, { q: heile({ a: 'kp == 1' }), z: 2, t: 'Verglichen wird mit 1 statt mit 0. Besiegte Pokémon werden geheilt, solche mit 1 KP verlieren alles.' }, { q: heile({ c: 'kp' }), z: 7, t: 'Statt auf max zu begrenzen, bleiben die alten KP stehen. Der Trank ist verschwendet.' }, { q: heile({ r: 'punkte' }), z: 3, t: 'Besiegte Pokémon werden geheilt.' }, { q: heile({ b: 'neu >= max', c: 'max - 1' }), z: 7, t: 'Die vollen KP werden nie erreicht. Das fällt nur auf, wenn genau max herauskommen soll.' }], max: 4, beste: [[40, 50, 30], [0, 50, 10]], tipp: 'Drei Fälle: Es passt noch, es wäre zu viel, das Pokémon ist besiegt.' },
    { id: 'gruppe', titel: 'Gruppenpreis', n: 'gruppenpreis', erg: 'int', ps: [{ n: 'personen', typ: 'int' }], text: 'Die Methode <code>gruppenpreis(int personen)</code> berechnet den Preis für eine Gruppe in Euro. Jede Karte kostet 10 €. Ab 10 Personen gibt es 20 % Rabatt auf alles. Höchstens 30 Personen passen in den Saal, darüber liefert die Methode -1.', richtig: gruppe(),
      fehler: [{ q: gruppe('personen > 10'), z: 6, t: 'Mit > bekommen genau 10 Personen keinen Rabatt.' }, { q: gruppe('personen >= 9'), z: 6, t: 'Der Rabatt beginnt eine Person zu früh.' }, { q: gruppe(_, 'summe - 20'), z: 7, t: '20 € Rabatt statt 20 %. Bei 10 Personen ist das zufällig dasselbe.' }, { q: gruppe(_, _, 'personen >= 30'), z: 2, t: 'Genau 30 Personen passen noch, werden hier aber abgelehnt.' }, { q: gruppe(_, _, 'personen > 31'), z: 2, t: 'Auch 31 Personen werden noch angenommen.' }], max: 5, beste: [[9], [10], [30], [31]], tipp: 'Achtung: Bei 10 Personen sind 20 % und 20 € gleich viel. Teste auch eine größere Gruppe.' },
    { id: 'jahr', titel: 'Schaltjahr', n: 'istSchaltjahr', erg: 'boolean', ps: [{ n: 'jahr', typ: 'int' }], text: 'Die Methode <code>istSchaltjahr(int jahr)</code> liefert <code>true</code>, wenn das Jahr ein Schaltjahr ist. Das gilt für Jahre, die durch 4 teilbar sind. Ausnahme: Durch 100 teilbare Jahre sind keine Schaltjahre. Ausnahme von der Ausnahme: Durch 400 teilbare Jahre sind doch welche.', richtig: jahr(J400 + J100 + '  return jahr % 4 == 0;'),
      fehler: [{ q: jahr('  return jahr % 4 == 0;'), z: 2, t: 'Die Ausnahme für Jahre wie 1900 fehlt.' }, { q: jahr(J100 + '  return jahr % 4 == 0;'), z: 2, t: 'Die Ausnahme für Jahre wie 2000 fehlt.' }, { q: jahr(J400 + J100 + '  return jahr % 2 == 0;'), z: 8, t: 'Geprüft wird die Teilbarkeit durch 2. Auch 2026 gilt dann als Schaltjahr.' }, { q: jahr(J400 + '  return false;'), z: 5, t: 'Nur Jahre wie 2000 werden erkannt, normale Schaltjahre wie 2024 nicht.' }], max: 4, beste: [[2024], [2026], [1900], [2000]], tipp: 'Suche zu jedem Satz der Beschreibung ein Jahr.' },
    { id: 'max', titel: 'Größter Wert', n: 'groessterWert', erg: 'int', ps: [{ n: 'werte', typ: 'int[]' }], text: 'Die Methode <code>groessterWert(int[] werte)</code> liefert den größten Wert im Feld. Das Feld enthält mindestens einen Wert. Auch negative Zahlen sind erlaubt.', richtig: groesste(),
      fehler: [{ q: groesste('0', '0'), z: 2, t: 'Die Suche beginnt bei 0. Sind alle Werte negativ, kommt trotzdem 0 heraus.' }, { q: groesste(_, _, 'werte.length - 1'), z: 3, t: 'Der letzte Wert wird nie angesehen.' }, { q: groesste(_, '2'), z: 3, t: 'Der Wert mit dem Index 1 wird übersprungen.' }, { q: groesste('0'), z: 2, t: 'Der erste Wert wird übersehen, und die Suche beginnt bei 0.' }, { q: groesste(_, _, _, 'werte[i] > werte[i - 1]'), z: 4, t: 'Verglichen wird nur mit dem Nachbarn, nicht mit dem bisher größten Wert. Bei 5, 1, 3 kommt 3 heraus.' }], max: 5, beste: [[[-1, -5, -3]], [[-9, -1]]], tipp: 'Der größte Wert kann vorne, in der Mitte oder hinten stehen. Und was ist mit negativen Zahlen?' },
    { id: 'suche', titel: 'Suche im Feld', n: 'suche', erg: 'int', ps: [{ n: 'nummern', typ: 'int[]' }, { n: 'gesucht', typ: 'int' }], text: 'Die Methode <code>suche(int[] nummern, int gesucht)</code> liefert den Index, an dem die Zahl zum ersten Mal vorkommt. Der erste Index ist 0. Kommt die Zahl nicht vor, liefert sie -1.', richtig: suche(),
      fehler: [{ q: suche('1'), z: 2, t: 'Der Index 0 wird nicht geprüft.' }, { q: suche(_, 'nummern.length - 1'), z: 2, t: 'Der letzte Index wird nicht geprüft.' }, { q: LETZTE, z: 5, t: 'Kommt die Zahl mehrmals vor, liefert die Methode die letzte Stelle statt der ersten.' }, { q: suche(_, _, _, '0'), z: 7, t: 'Fehlt die Zahl, kommt 0 heraus. Das sieht aus wie ein Treffer an der ersten Stelle.' }, { q: suche(_, _, '>='), z: 3, t: 'Mit >= wird auch eine größere Zahl als Treffer gewertet.' }], max: 5, beste: [[[7, 4, 7], 7], [[4, 7, 9], 9], [[4, 7, 9], 5]], tipp: 'Treffer ganz vorne, ganz hinten, doppelt, gar nicht.' }
  ];
  // ---------- Fehler beheben: fehlgeschlagener Testfall, dazu der Code. Aufbau wie in js/java.js, teste(). loesung: [alt, neu] ----------
  const aus = (...l) => l.map(x => `System.out.println(${x});`).join('\n');
  const BEHEBEN = [
    { titel: 'Rucksack', text: 'Der Rucksack hat Platz für 3 Gegenstände. Dieser Testfall schlägt fehl:', test: `Rucksack r = new Rucksack(3);\nr.packeEin();\nr.packeEin();\nr.packeEin();\nr.packeEin();\n${aus('r.gibAnzahl()')}`, soll: '3', ist: '4', start: 'public class Rucksack {\n  private int plaetze;\n  private int anzahl;\n\n  public Rucksack(int plaetze) {\n    this.plaetze = plaetze;\n    anzahl = 0;\n  }\n\n  public int gibAnzahl() {\n    return anzahl;\n  }\n\n  public void packeEin() {\n    if (anzahl <= plaetze) {\n      anzahl++;\n    }\n  }\n}', loesung: ['anzahl <= plaetze', 'anzahl < plaetze'], tests: [{ code: `Rucksack r = new Rucksack(3);\nr.packeEin();\nr.packeEin();\nr.packeEin();\nr.packeEin();\n${aus('r.gibAnzahl()')}`, soll: '3' }, { code: `Rucksack r = new Rucksack(2);\nr.packeEin();\n${aus('r.gibAnzahl()')}\nr.packeEin();\n${aus('r.gibAnzahl()')}`, soll: '1\n2', text: 'Bis zur Grenze muss das Einpacken weiter funktionieren.' }, { code: `Rucksack r = new Rucksack(0);\nr.packeEin();\n${aus('r.gibAnzahl()')}`, soll: '0' }], tipp: 'Wie viele Gegenstände sind drin, wenn die Bedingung zum letzten Mal erfüllt ist?' },
    { titel: 'Durchschnitt', text: 'Die Methode berechnet den Durchschnitt der Punkte. Ohne Punkte soll sie 0.0 liefern. Dieser Testfall schlägt fehl:', test: `Wertung w = new Wertung();\nw.nimmAuf(4);\nw.nimmAuf(5);\n${aus('w.durchschnitt()')}`, soll: '4.5', ist: '4.0', start: 'public class Wertung {\n  private int summe;\n  private int anzahl;\n\n  public void nimmAuf(int punkte) {\n    summe = summe + punkte;\n    anzahl++;\n  }\n\n  public double durchschnitt() {\n    return summe / anzahl;\n  }\n}', loesung: ['    return summe / anzahl;', '    if (anzahl == 0) {\n      return 0;\n    }\n    return 1.0 * summe / anzahl;'], tests: [{ code: `Wertung w = new Wertung();\nw.nimmAuf(4);\nw.nimmAuf(5);\n${aus('w.durchschnitt()')}`, soll: '4.5' }, { code: `Wertung w = new Wertung();\nw.nimmAuf(7);\n${aus('w.durchschnitt()')}`, soll: '7.0' }, { code: `Wertung w = new Wertung();\n${aus('w.durchschnitt()')}`, soll: '0.0', text: 'Ohne Punkte soll 0.0 herauskommen.' }], tipp: 'Teilt man zwei ganze Zahlen, ist auch das Ergebnis eine ganze Zahl. Und was passiert ohne Punkte?' },
    { titel: 'Bestes Team', text: 'Die Methode soll den Index mit den meisten Punkten liefern. Dieser Testfall schlägt fehl:', test: `int[] punkte = {3, 9, 6};\n${aus('new Tabelle().bester(punkte)')}`, soll: '1', ist: '9', start: 'public class Tabelle {\n  public int bester(int[] punkte) {\n    int max = 0;\n    for (int i = 0; i < punkte.length; i++) {\n      if (punkte[i] > max) {\n        max = punkte[i];\n      }\n    }\n    return max;\n  }\n}', loesung: ['if (punkte[i] > max) {\n        max = punkte[i];', 'if (punkte[i] > punkte[max]) {\n        max = i;'], tests: [{ code: `int[] p = {3, 9, 6};\n${aus('new Tabelle().bester(p)')}`, soll: '1' }, { code: `int[] p = {3, 9, 12};\n${aus('new Tabelle().bester(p)')}`, soll: '2' }, { code: `int[] p = {7, 1};\n${aus('new Tabelle().bester(p)')}`, soll: '0' }, { code: `int[] p = {-7, -1, -4};\n${aus('new Tabelle().bester(p)')}`, soll: '1', text: 'Auch mit negativen Punkten muss es funktionieren.' }], tipp: 'Merke dir die Stelle, nicht den Wert. Verglichen werden trotzdem die Punkte.' }
  ];

  // ---------- Python: Fassungen, Texte und Testfälle übertragen. Die markierte Zeile wandert als Kommentar mit ----------
  if (py) {
    const K = 'public class Programm {\n//ANTWORT\n}', N = G.LernLab.nachPython, m = q => N.stueck(K, q), T = { 'Teilt man zwei ganze Zahlen, ist auch das Ergebnis eine ganze Zahl. Und was passiert ohne Punkte?': 'Der Operator // teilt ganzzahlig, die Nachkommastellen fallen weg. Welcher Operator behält sie? Und was passiert ohne Punkte?' };
    for (const p of PROGRAMME) {
      for (const f of p.fehler) { const l = f.q.split('\n'); l[f.z - 1] += ' //STELLE_'; const e = m(l.join('\n')).split('\n').findIndex(z => z.includes('#STELLE_') || z.includes('# STELLE_')); f.q = m(f.q); f.z = e < 0 ? 0 : e + 1; f.t = PG.text(f.t); }
      p.richtig = m(p.richtig); p.text = PG.html(p.text); p.tipp = PG.text(p.tipp);
    }
    for (const b of BEHEBEN) {
      const ganz = b.start.replace(b.loesung[0], () => b.loesung[1]), a = PG.aufgabe({ typ: 'java', vorlage: b.start, loesung: ganz, falsch: [], tests: b.tests }), umfeld = b.start; b.test = PG.q(b.test, { umfeld }); b.start = a.vorlage; b.loesung = [a.vorlage, a.loesung]; b.tests = a.tests;
      const lauf = q => J.fuehreAus(J.uebersetze(q + '\n' + b.test)).ausgabe.trim(); b.soll = lauf(a.loesung); b.ist = lauf(a.vorlage); b.tipp = T[b.tipp] || PG.text(b.tipp); b.text = PG.text(b.text);
    }
  }

  const liter = (p, v) => p.typ === 'int[]' ? `int[] ${p.n} = {${v.join(', ')}};` : `${p.typ} ${p.n} = ${v};`;
  // Methode q mit Eingaben ausführen → Ergebnis als Text, bei einem Laufzeitfehler „Fehler: …“
  function rufe(p, q, ein) { try { if (py) return J.fuehreAus(J.uebersetze(`class Programm:\n${q.split('\n').map(z => z ? '    ' + z : z).join('\n')}\n${p.ps.map((x, i) => `${x.n} = ${x.typ === 'int[]' ? `[${ein[i].join(', ')}]` : ein[i]}`).join('\n')}\nprint(Programm().${p.n}(${p.ps.map(x => x.n).join(', ')}))`), { max: 20000 }).ausgabe.trim(); return J.fuehreAus(J.uebersetze(`public class Programm {\n${q}\n}\n${p.ps.map((x, i) => liter(x, ein[i])).join('\n')}\nSystem.out.println(new Programm().${p.n}(${p.ps.map(x => x.n).join(', ')}));`), { max: 20000 }).ausgabe.trim(); } catch (e) { if (!(e instanceof J.JavaFehler)) throw e; return 'Fehler: ' + e.message; } }
  // Eingabe lesen → {v} oder {f: Meldung}
  function lies(typ, t) { t = String(t).trim(); if (typ === 'int') return /^-?\d{1,6}$/.test(t) ? { v: +t } : { f: 'Gib eine ganze Zahl ein.' }; const l = t.replace(/^[{[]|[}\]]$/g, '').split(/[,;\s]+/).filter(Boolean); return l.length && l.length <= 12 && l.every(x => /^-?\d{1,6}$/.test(x)) ? { v: l.map(Number) } : { f: 'Gib ganze Zahlen mit Komma getrennt ein, zum Beispiel 3, 8, 5.' }; }
  // Welche fehlerhaften Fassungen entlarvt dieser Testfall? → Liste der Nummern
  const entlarvt = (p, ein, soll = rufe(p, p.richtig, ein)) => p.fehler.map((f, i) => rufe(p, f.q, ein) !== soll ? i : -1).filter(i => i >= 0);
  // Kleinste Zahl von Testfällen, die alle Fassungen entlarven, gesucht unter vielen sinnvollen Eingaben (für scripts/check.mjs)
  function minimum(p) {
    const Z = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i), F = [-3, -1, 0, 2, 5], felder = [...F.map(a => [a]), ...F.flatMap(a => F.map(b => [a, b])), ...F.flatMap(a => F.flatMap(b => F.map(c => [a, b, c])))], E = { preis: () => Z(0, 80).map(a => [a]), gruppe: () => Z(1, 40).map(a => [a]), jahr: () => Z(1896, 2004).map(a => [a]), heile: () => Z(0, 6).flatMap(k => Z(0, 8).map(q => [k, 6, q])), max: () => felder.map(f => [f]), suche: () => felder.flatMap(f => F.map(g => [f, g])) }[p.id]();
    const S = [...new Set(E.map(e => entlarvt(p, e).reduce((m, i) => m | 1 << i, 0)))], voll = (1 << p.fehler.length) - 1; let M = new Set([0]); for (let n = 1; n <= p.fehler.length; n++) { M = new Set([...M].flatMap(m => S.map(x => m | x))); if (M.has(voll)) return n; } return Infinity;
  }
  const D = { minimum, PROGRAMME, BEHEBEN, rufe, lies, entlarvt }; (G.LernLab = G.LernLab || {}).testfaelle = D; if (typeof module !== 'undefined') module.exports = D;
})();
