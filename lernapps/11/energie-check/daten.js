// Energie-Check zu Hause: erfundene Haushalte, Rechenmodell für ein Jahr und Sparmaßnahmen. Alle Kennwerte sind gerundete Richtwerte.
(() => {
  const E = typeof window !== 'undefined' ? window.LernLab.energie : require('../../../js/energie.js');
  // kenn: Heizwärme in kWh je m² und Jahr bei 20 °C. heiz: wie geheizt wird. eta: kWh Wärme je kWh Energieträger (Wärmepumpe: Jahresarbeitszahl)
  const BAU = [['unsanierter Altbau', 180], ['teilweise saniert', 120], ['gut gedämmt', 70], ['Neubau', 40]], HEIZ = { gas: ['Gasheizung', .93, 'w'], fern: ['Fernwärme', 1, 'w'], wp: ['Wärmepumpe', 3.5, 's'] }, AUTO = { ben: ['Benzin', .65, 'k'], el: ['Strom', .2, 's'] }; // kWh je km
  const HAUS = [
    { id: 'baumer', n: 'Familie Baumer', t: 'Vier Personen wohnen in einem alten Haus auf dem Land. Beide Eltern fahren mit dem Auto zur Arbeit.', p: 4, m2: 140, kenn: 180, temp: 22, heiz: 'gas', du: 5, min: 8, l: 14, kuehl: 320, tv: 5, sb: 35, gl: 8, led: 6, trock: 4, km: 420, auto: 'ben' },
    { id: 'wg', n: 'WG in der Stadt', t: 'Drei Auszubildende teilen sich eine Wohnung. Ein Auto haben sie nicht, aber sie duschen lange und spielen viel am PC.', p: 3, m2: 85, kenn: 120, temp: 21, heiz: 'fern', du: 7, min: 14, l: 12, kuehl: 250, tv: 11, sb: 25, gl: 3, led: 7, trock: 0, km: 0, auto: 'ben' },
    { id: 'theres', n: 'Oma Theres', t: 'Sie lebt allein im gut gedämmten Haus, das früher für fünf Personen gedacht war. Sie hat es gern warm.', p: 1, m2: 130, kenn: 70, temp: 23, heiz: 'gas', du: 4, min: 5, l: 10, kuehl: 380, tv: 5, sb: 12, gl: 10, led: 2, trock: 1, km: 60, auto: 'ben' },
    { id: 'eigen', n: 'eigene Werte', t: 'Freiwillig: Stelle Werte ein, die zu deinem Zuhause oder zu einem ausgedachten Haushalt passen. Niemand außer dir sieht sie.', p: 3, m2: 110, kenn: 120, temp: 21, heiz: 'gas', du: 5, min: 7, l: 12, kuehl: 250, tv: 5, sb: 25, gl: 2, led: 10, trock: 2, km: 200, auto: 'ben' }];
  const GRUPPEN = [['heizen', 'Heizen'], ['wasser', 'Warmwasser'], ['geraete', 'Elektrogeräte'], ['licht', 'Licht'], ['kochen', 'Kochen'], ['auto', 'Auto']];
  // Energie je Jahr in kWh, nach Gruppen und nach Energieträgern (w Wärme, s Strom, k Kraftstoff)
  function bilanz(h) {
    const [, ew, aw] = HEIZ[h.heiz], ea = h.heiz === 'wp' ? 2.8 : ew, v = {
      heizen: [E.heiz(h.m2, h.kenn, h.temp) / ew, aw], wasser: [E.wasser(h.p * h.du * 52 * h.min * h.l) / ea, aw],
      geraete: [h.kuehl + h.tv * .15 * 365 + h.sb * 8.76 + h.p * 100 + h.trock * 52 * 2 + (h.lad ?? h.p * .1 * 8.76), 's'], licht: [(h.gl * 50 + h.led * 7) * 2.5 * 365 / 1000, 's'], kochen: [h.p * 130 + 90, 's'], auto: [h.km * 52 * AUTO[h.auto][1], AUTO[h.auto][2]] };
    const r = { w: 0, s: 0, k: 0, sum: 0, teile: {} }; for (const [k] of GRUPPEN) { r.teile[k] = v[k][0]; r[v[k][1]] += v[k][0]; r.sum += v[k][0]; } return r;
  }
  // Maßnahmen: f ändert den Haushalt, geht prüft, ob sie passt. a: Art (v Verhalten, t Technik, u Umbau)
  const MASS = [
    { id: 'temp', n: 'Räume 1 °C weniger heizen', a: 'v', f: h => ({ ...h, temp: h.temp - 1 }), geht: h => h.temp > 19 },
    { id: 'kurz', n: 'nur halb so lange duschen', a: 'v', f: h => ({ ...h, min: h.min / 2 }), geht: h => h.min > 4 },
    { id: 'rad', n: 'jede vierte Autofahrt durch Rad, Bus oder Mitfahren ersetzen', a: 'v', f: h => ({ ...h, km: h.km * .75 }), geht: h => h.km > 0 },
    { id: 'leine', n: 'Wäsche auf der Leine trocknen', a: 'v', f: h => ({ ...h, trock: 0 }), geht: h => h.trock > 0 },
    { id: 'standby', n: 'Steckdosenleisten abschalten (kein Stand-by)', a: 'v', f: h => ({ ...h, sb: 3 }), geht: h => h.sb > 5 },
    { id: 'lad', n: 'Handyladegeräte immer ausstecken', a: 'v', f: h => ({ ...h, lad: 0 }), geht: () => true },
    { id: 'kopf', n: 'Sparduschkopf einbauen (7 Liter je Minute)', a: 't', f: h => ({ ...h, l: 7 }), geht: h => h.l > 8 },
    { id: 'led', n: 'alle Glühlampen und Halogenlampen durch LED ersetzen', a: 't', f: h => ({ ...h, led: h.led + h.gl, gl: 0 }), geht: h => h.gl > 0 },
    { id: 'kuehl', n: 'alten Kühlschrank durch einen sparsamen ersetzen', a: 't', f: h => ({ ...h, kuehl: 120 }), geht: h => h.kuehl > 180 },
    { id: 'daemm', n: 'Haus gut dämmen, neue Fenster', a: 'u', f: h => ({ ...h, kenn: Math.min(h.kenn, 70) }), geht: h => h.kenn > 90 },
    { id: 'wp', n: 'Gasheizung durch eine Wärmepumpe ersetzen', a: 'u', f: h => ({ ...h, heiz: 'wp' }), geht: h => h.heiz === 'gas' },
    { id: 'eauto', n: 'Benzinauto durch ein E-Auto ersetzen', a: 'u', f: h => ({ ...h, auto: 'el' }), geht: h => h.km > 0 && h.auto === 'ben' }];
  const ART = { v: 'Verhalten', t: 'Gerät', u: 'Umbau oder Kauf' }, passend = h => MASS.filter(m => m.geht(h)), spart = (h, m) => bilanz(h).sum - bilanz(m.f(h)).sum, alle = (h, ids) => MASS.filter(m => ids.includes(m.id)).reduce((x, m) => m.f(x), h);
  // Heimversuch: Wirkungsgrad beim Erwärmen von Wasser. liter, Temperaturen in °C, Leistung in W, Zeit in s
  const eta = (liter, t1, t2, P, t) => 4190 * liter * (t2 - t1) / (P * t);
  const X = { BAU, HEIZ, AUTO, HAUS, GRUPPEN, MASS, ART, bilanz, passend, spart, alle, eta }, W = typeof window !== 'undefined' ? window : globalThis; (W.LernLab = W.LernLab || {}).haushalt = X; if (typeof module !== 'undefined') module.exports = X;
})();
