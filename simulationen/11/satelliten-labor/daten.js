// Satelliten-Labor: Himmelskörper und Aufgaben zur Massenbestimmung. Mittlere Werte, gerundet.
(() => {
  const KOERPER = { erde: { n: 'Erde', GM: 3.986e14, R: 6.371e6, max: 4e8 }, mond: { n: 'Mond', GM: 4.905e12, R: 1.737e6, max: 1e7 }, mars: { n: 'Mars', GM: 4.283e13, R: 3.390e6, max: 2e7 } };
  const MARKEN = [['ISS', 4e5], ['Navigationssatellit', 2.02e7], ['geostationärer Satellit', 3.5786e7], ['Mond', 3.78e8]];
  // wer: kreisender Körper, um: Zentralkörper (Dativ für „Masse …“), r in km, T in Tagen, e: Zehnerpotenz der Antwort, lit: Literaturwert in kg
  const SYSTEME = [
    { t: 'Mond um die Erde', um: 'der Erde', r: 384400, T: 27.32, e: 24, lit: 5.972e24, notiz: 'Der Wert ist etwas größer als der Tabellenwert 5,97·10²⁴ kg. Genau genommen kreisen Erde und Mond um einen gemeinsamen Schwerpunkt, deshalb steckt auch die Masse des Mondes im Ergebnis.' },
    { t: 'Erde um die Sonne', um: 'der Sonne', r: 149600000, T: 365.25, e: 30, lit: 1.989e30, notiz: 'Die Sonne hat etwa 330 000-mal so viel Masse wie die Erde.' },
    { t: 'Io um den Jupiter', um: 'des Jupiters', r: 421800, T: 1.769, e: 27, lit: 1.898e27, notiz: 'Io ist fast genauso weit vom Jupiter entfernt wie der Mond von der Erde, braucht aber nur 1,8 Tage. Jupiter zieht also viel stärker.' },
    { t: 'Phobos um den Mars', um: 'des Mars', r: 9376, T: .3189, e: 23, lit: 6.417e23, notiz: 'Phobos umrundet den Mars schneller, als dieser sich dreht.' }];
  const X = { KOERPER, MARKEN, SYSTEME }, W = typeof window !== 'undefined' ? window : globalThis; (W.LernLab = W.LernLab || {}).satdaten = X; if (typeof module !== 'undefined') module.exports = X;
})();
