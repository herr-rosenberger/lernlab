// Baum-Labor: Beispiele aus dem Pokédex, Szenen zu Fehlertypen, Spamfilter mit Grenzwert, Versuche zu Trainingsdaten und Tiefe. Rechnet mit js/ki.js.
(() => {
  const W = typeof window !== 'undefined' ? window : globalThis, K = (W.LernLab && W.LernLab.ki) || require('../../../js/ki.js'), T = (W.LernLab && W.LernLab.pokedexTabelle) || require('../../../lernapps/9/pokedex/daten.js');
  const ja = b => b ? 'ja' : 'nein', sp = T.spalten.map(s => s.n), ALLE = T.zeilen.map(z => Object.fromEntries(sp.map((n, i) => [n, z[i]]))), jn = n => ({ n, w: ['ja', 'nein'] });

  // ---------- Kleines Beispiel: 8 Trainingsdaten, 10 Testdaten ----------
  const M3 = [['blau', z => z.farbe === 'blau'], ['schnell', z => z.tempo >= 80], ['gepanzert', z => z.verteidigung >= 70]], hol = n => { const z = ALLE.find(x => x.name === n); if (!z) throw new Error('Unbekannt: ' + n); return [...M3.map(m => ja(m[1](z))), ja(z.typ === 'Wasser')]; };
  const TRAIN = ['Seemon', 'Quapsel', 'Arkani', 'Gallopa', 'Tauboga', 'Kingler', 'Austos', 'Nidoqueen'], TEST = ['Lahmus', 'Kangama', 'Rattfratz', 'Sleimok', 'Starmie', 'Krabby', 'Entoron', 'Schillok', 'Dragonir', 'Pinsir'];
  const pokemon = () => { const D = { t: 'Ist ein Pokémon vom Typ Wasser?', ding: 'Pokémon', attr: M3.map(m => jn(m[0])), ziel: jn('Wasser'), z: TRAIN.map(hol), namen: TRAIN }; return { D, N: K.baue(D), test: TEST.map(hol), testNamen: TEST, hinweis: 'Schnell heißt hier: Tempo mindestens 80. Gepanzert heißt: Verteidigung mindestens 70. Es zählt der erste Typ.' }; };
  const zufall = rnd => { const { D, N } = K.zufall(rnd); return { D, N, test: K.zufallTest(rnd, D, N).z, hinweis: 'Diese Daten sind erfunden.' }; };

  // ---------- Fehlertypen ----------
  const Z4 = ['richtig positiv', 'falsch positiv (Fehler 1. Art)', 'falsch negativ (Fehler 2. Art)', 'richtig negativ'], szene = (titel, pos, t, r, m, w) => ({ titel, t: `Positiv bedeutet hier: ${pos}. ${t}`, o: [Z4[r], ...Z4.filter((_, i) => i !== r)], w: ['', ...Z4.map((_, i) => i).filter(i => i !== r).map(i => w || ((i === 0 || i === 3) ? 'Stimmen Vorhersage und Wirklichkeit überein? Nur dann heißt es „richtig“.' : (r === 0 || r === 3) ? 'Die Vorhersage stimmt hier. Dann heißt es „richtig“.' : 'Das zweite Wort beschreibt die Vorhersage, nicht die Wirklichkeit.'))], m });
  const SZENEN = [
    szene('Rauchmelder', 'Es brennt', 'Beim Toasten wird Alarm ausgelöst, es brennt aber nicht.', 1, 'Der Melder sagt „Feuer“ und irrt sich. Ein Fehlalarm ist falsch positiv.'),
    szene('Spamfilter', 'Die E-Mail ist Spam', 'Eine betrügerische E-Mail landet im normalen Posteingang.', 2, 'Der Filter sagt „kein Spam“ und irrt sich. Der Spam wurde übersehen.'),
    szene('Medizinischer Test', 'Die Person ist krank', 'Eine gesunde Person bekommt das Ergebnis „nicht krank“.', 3, 'Die Vorhersage ist negativ und sie stimmt.'),
    szene('Qualitätskontrolle', 'Das Bauteil ist defekt', 'Eine Kamera sortiert ein Bauteil mit einem Riss aus.', 0, 'Das Bauteil ist defekt und wurde als defekt erkannt.'),
    szene('Gesichtserkennung', 'Die Person wird gesucht', 'Eine unbeteiligte Frau wird am Flughafen festgehalten, weil das System sie für eine Gesuchte hält.', 1, 'Das System sagt „gesucht“ und irrt sich. Für die Betroffene hat dieser Fehler schlimme Folgen.'),
    szene('Pilz-App', 'Der Pilz ist giftig', 'Die App hält einen giftigen Pilz für essbar.', 2, 'Die App sagt „nicht giftig“ und irrt sich. Dieser Fehler kann lebensgefährlich sein.')];
  const FOLGEN = [
    { titel: 'Pilz-App', t: 'Positiv bedeutet: giftig. Welche Kennzahl muss bei dieser App besonders hoch sein?', o: ['die Sensitivität', 'die Spezifität', 'nur die Genauigkeit'], w: ['', 'Die Spezifität sagt, wie viele der ungiftigen Pilze erkannt werden. Ein Fehler dabei kostet nur eine Mahlzeit.', 'Die Genauigkeit unterscheidet nicht, welche Art von Fehler passiert.'], m: 'Die Sensitivität sagt, welcher Anteil der giftigen Pilze erkannt wird. Keiner davon darf übersehen werden.' },
    { titel: 'Spamfilter', t: 'Positiv bedeutet: Spam. Der Filter löscht Spam sofort und endgültig. Welcher Fehler ist schlimmer?', o: ['falsch positiv: eine wichtige E-Mail wird gelöscht', 'falsch negativ: ein Spam kommt durch'], w: ['', 'Das ist ärgerlich, aber du kannst die E-Mail selbst löschen. Was ist mit einer gelöschten Zusage?'], m: 'Deshalb löschen gute Filter nicht, sondern verschieben in einen eigenen Ordner.' },
    { titel: 'Seltene Krankheit', t: 'Von 1000 Personen sind 10 krank. Ein „Test“ sagt immer „gesund“. Was gilt?', o: ['Seine Genauigkeit ist 99 %, seine Sensitivität 0 %.', 'Seine Genauigkeit ist 0 %, denn er erkennt niemanden.', 'Er ist sehr gut, denn er irrt sich nur bei 1 % der Personen.'], w: ['', 'Bei 990 gesunden Personen liegt er richtig.', 'Bei genau den 10 Personen, auf die es ankommt, irrt er sich immer.'], m: 'Bei unausgewogenen Daten täuscht die Genauigkeit. Man braucht die anderen Kennzahlen dazu.' }];
  // Spamfilter: Verdachtspunkte von 20 E-Mails
  const SPAM = { ja: [3, 5, 6, 6, 7, 8, 8, 9, 10], nein: [0, 0, 1, 1, 2, 2, 3, 4, 4, 5, 7] }, spamMatrix = g => { const n = (l, f) => l.filter(f).length; return { rp: n(SPAM.ja, x => x >= g), fn: n(SPAM.ja, x => x < g), fp: n(SPAM.nein, x => x >= g), rn: n(SPAM.nein, x => x < g) }; };

  // ---------- Viele Pokémon: Trainingsdaten und Tiefe ----------
  const M8 = [['blau', z => z.farbe === 'blau'], ['grün', z => z.farbe === 'grün'], ['rot', z => z.farbe === 'rot'], ['braun', z => z.farbe === 'braun'], ['schnell', z => z.tempo >= 80], ['gepanzert', z => z.verteidigung >= 70], ['stark', z => z.angriff >= 80], ['zäh', z => z.kp >= 70]];
  const FRAGEN = { paar: { n: 'Wasser oder Pflanze?', l: ALLE.filter(z => z.typ === 'Wasser' || z.typ === 'Pflanze'), ziel: { n: 'Typ', w: ['Wasser', 'Pflanze'] }, k: z => z.typ }, ja: { n: 'Wasser: ja oder nein?', l: ALLE, ziel: jn('Wasser'), k: z => ja(z.typ === 'Wasser') } };
  const zufallszahl = s => () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648, misch = (l, zf) => l.map(x => [zf(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  // Ein Versuch: n Trainingsdaten, falsch: Anteil vertauschter Klassen in den Trainingsdaten, nr: Nummer der Mischung. Der Rest sind Testdaten.
  function versuch(art, n, falsch, nr) { const F = FRAGEN[art], zf = zufallszahl(nr * 7919 + 17); for (let i = 0; i < 5; i++) zf(); const l = misch(F.l, zf).map(z => [...M8.map(m => ja(m[1](z))), F.k(z)]), zahl = Math.round(n * falsch), tr = l.slice(0, n).map((z, i) => i < zahl ? [...z.slice(0, -1), F.ziel.w.find(w => w !== z[8])] : z); return { D: { attr: M8.map(m => jn(m[0])), ziel: F.ziel, z: tr }, test: l.slice(n) }; }
  const wert = (k, m) => K.prozent(K.KENN[k].w(m));
  // Mittelwerte aus 30 Mischungen für die Tiefen 0 bis 8: [{tr, te, se}]
  const merk = {}; function kurve(art, n, falsch) { const key = [art, n, falsch].join(); if (merk[key]) return merk[key]; const R = 30, l = Array.from({ length: 9 }, () => ({ tr: 0, te: 0, se: 0 })); for (let r = 1; r <= R; r++) { const V = versuch(art, n, falsch, r); l.forEach((x, d) => { const N = K.baue(V.D, { tiefe: d }), m = K.matrix(V.D, N, V.test); x.tr += wert('genauigkeit', K.matrix(V.D, N)) / R; x.te += wert('genauigkeit', m) / R; x.se += wert('sensitivitaet', m) / R; }); } return merk[key] = l; }

  const L = { pokemon, zufall, SZENEN, FOLGEN, Z4, SPAM, spamMatrix, FRAGEN, versuch, kurve, wert, TRAIN, TEST }; (W.LernLab = W.LernLab || {}).baumLabor = L; if (typeof module !== 'undefined') module.exports = L;
})();
