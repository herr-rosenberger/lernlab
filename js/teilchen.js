// Teilchendaten und Erhaltungssätze für das Standardmodell (Ph13 3). Läuft im Browser und in Node (Generator, Qualitätsprüfung).
// Ladungen Q und Baryonenzahl B der Quarks sind in Dritteln gespeichert (Q3, B3), damit exakt gerechnet wird. Massen m in MeV/c² (gerundet).
(() => {
  const QUARKS = {
    u: { n: 'Up-Quark', Q3: 2, fam: 1, m: 2.2 }, d: { n: 'Down-Quark', Q3: -1, fam: 1, m: 4.7 },
    c: { n: 'Charm-Quark', Q3: 2, fam: 2, m: 1270 }, s: { n: 'Strange-Quark', Q3: -1, fam: 2, m: 93 },
    t: { n: 'Top-Quark', Q3: 2, fam: 3, m: 172600 }, b: { n: 'Bottom-Quark', Q3: -1, fam: 3, m: 4180 }
  };
  // Hadronen: Schlüssel = sortierter Quarkinhalt, Großbuchstabe = Antiquark
  const HADRONEN = {
    duu: ['p', 'Proton'], ddu: ['n', 'Neutron'], uuu: ['Δ⁺⁺', 'Delta⁺⁺'], ddd: ['Δ⁻', 'Delta⁻'], dsu: ['Λ', 'Lambda'], suu: ['Σ⁺', 'Sigma⁺'], dds: ['Σ⁻', 'Sigma⁻'],
    ssu: ['Ξ⁰', 'Xi⁰'], dss: ['Ξ⁻', 'Xi⁻'], sss: ['Ω⁻', 'Omega⁻'], cdu: ['Λc⁺', 'Lambda-c'], bdu: ['Λb', 'Lambda-b'],
    DUU: ['p̄', 'Antiproton'], DDU: ['n̄', 'Antineutron'], DSU: ['Λ̄', 'Antilambda'], SSS: ['Ω̄⁺', 'Antiomega'],
    Du: ['π⁺', 'Pion⁺'], Ud: ['π⁻', 'Pion⁻'], Uu: ['π⁰', 'Pion⁰ (Mischung aus uū und dd̄)'], Dd: ['π⁰', 'Pion⁰ (Mischung aus uū und dd̄)'], Su: ['K⁺', 'Kaon⁺'], Us: ['K⁻', 'Kaon⁻'], Sd: ['K⁰', 'Kaon⁰'], Ds: ['K̄⁰', 'Antikaon⁰'],
    Ss: ['φ', 'Phi-Meson'], Cc: ['J/ψ', 'J/Psi-Meson'], Bb: ['Υ', 'Ypsilon-Meson'], Dc: ['D⁺', 'D-Meson⁺'], Cd: ['D⁻', 'D-Meson⁻'], Uc: ['D⁰', 'D-Meson⁰'], Bu: ['B⁺', 'B-Meson⁺'], Ub: ['B⁻', 'B-Meson⁻'], Bd: ['B⁰', 'B-Meson⁰'], Sc: ['Ds⁺', 'Ds-Meson⁺']
  };
  const bekannt = Object.create(null); for (const k in HADRONEN) bekannt[[...k].sort().join('')] = HADRONEN[k];
  const anti = x => x === x.toLowerCase() ? x.toUpperCase() : x.toLowerCase();
  const istAnti = x => x !== x.toLowerCase();
  const q3 = x => QUARKS[x.toLowerCase()].Q3 * (istAnti(x) ? -1 : 1);
  const zeichen = x => istAnti(x) ? x.toLowerCase() + '\u0305' : x;
  // Eigenschaften einer Quarkkombination (ohne Farbe)
  function hadron(liste) {
    const l = liste.filter(Boolean), Q3 = l.reduce((s, x) => s + q3(x), 0), B3 = l.reduce((s, x) => s + (istAnti(x) ? -1 : 1), 0);
    const a = l.filter(istAnti).length, typ = l.length === 3 && a === 0 ? 'Baryon' : l.length === 3 && a === 3 ? 'Antibaryon' : l.length === 2 && a === 1 ? 'Meson' : null;
    const h = bekannt[[...l].sort().join('')], top = l.some(x => x.toLowerCase() === 't');
    return { Q3, B3, typ, top, sym: h ? h[0] : null, name: h ? h[1] : null };
  }
  const drittel = n => n % 3 === 0 ? String(n / 3).replace('-', '−') : (n < 0 ? '−' : '') + Math.abs(n) + '/3';

  // Teilchen für Reaktionen: Q Ladung, B Baryonenzahl, L = [Le, Lμ, Lτ], S Seltsamkeit, had: starke Wechselwirkung
  const T = {};
  const neu = (id, sym, n, Q, B, L, S, m, o = {}) => { T[id] = { id, sym, n, Q, B, L, S, m, ...o }; };
  neu('p', 'p', 'Proton', 1, 1, [0, 0, 0], 0, 938.3, { had: 1 }); neu('n', 'n', 'Neutron', 0, 1, [0, 0, 0], 0, 939.6, { had: 1 });
  neu('pq', 'p̄', 'Antiproton', -1, -1, [0, 0, 0], 0, 938.3, { had: 1 }); neu('nq', 'n̄', 'Antineutron', 0, -1, [0, 0, 0], 0, 939.6, { had: 1 });
  neu('L0', 'Λ', 'Lambda', 0, 1, [0, 0, 0], -1, 1115.7, { had: 1 });
  neu('pi+', 'π⁺', 'Pion⁺', 1, 0, [0, 0, 0], 0, 139.6, { had: 1 }); neu('pi-', 'π⁻', 'Pion⁻', -1, 0, [0, 0, 0], 0, 139.6, { had: 1 }); neu('pi0', 'π⁰', 'Pion⁰', 0, 0, [0, 0, 0], 0, 135, { had: 1 });
  neu('K+', 'K⁺', 'Kaon⁺', 1, 0, [0, 0, 0], 1, 493.7, { had: 1 }); neu('K-', 'K⁻', 'Kaon⁻', -1, 0, [0, 0, 0], -1, 493.7, { had: 1 }); neu('K0', 'K⁰', 'Kaon⁰', 0, 0, [0, 0, 0], 1, 497.6, { had: 1 });
  neu('e-', 'e⁻', 'Elektron', -1, 0, [1, 0, 0], 0, 0.511); neu('e+', 'e⁺', 'Positron', 1, 0, [-1, 0, 0], 0, 0.511);
  neu('m-', 'μ⁻', 'Myon', -1, 0, [0, 1, 0], 0, 105.7); neu('m+', 'μ⁺', 'Antimyon', 1, 0, [0, -1, 0], 0, 105.7);
  neu('t-', 'τ⁻', 'Tauon', -1, 0, [0, 0, 1], 0, 1776.9); neu('t+', 'τ⁺', 'Antitauon', 1, 0, [0, 0, -1], 0, 1776.9);
  [['e', 'Elektron', 0], ['m', 'Myon', 1], ['t', 'Tau', 2]].forEach(([k, n, i]) => { const L = [0, 0, 0], M = [0, 0, 0]; L[i] = 1; M[i] = -1; const s = { e: 'ₑ', m: 'μ', t: 'τ' }[k];
    neu('v' + k, 'ν' + s, n + '-Neutrino', 0, 0, L, 0, 0, { nu: 1 }); neu('v' + k + 'q', 'ν̄' + s, 'Anti-' + n + '-Neutrino', 0, 0, M, 0, 0, { nu: 1 }); });
  neu('g', 'γ', 'Photon', 0, 0, [0, 0, 0], 0, 0, { ph: 1 });

  const GROESSEN = [['Q', 'elektrische Ladung'], ['B', 'Baryonenzahl'], ['Le', 'Elektron-Leptonenzahl'], ['Lm', 'Myon-Leptonenzahl'], ['Lt', 'Tau-Leptonenzahl']];
  const wert = (t, k) => k === 'Q' ? t.Q : k === 'B' ? t.B : k === 'S' ? t.S : t.L[{ Le: 0, Lm: 1, Lt: 2 }[k]];
  const summe = (ids, k) => ids.reduce((s, id) => s + wert(T[id], k), 0);
  // Prüft Erhaltungssätze. Zerfall (ein Teilchen links): zusätzlich Ruheenergie. Stöße: Energie kommt als Bewegungsenergie dazu.
  function pruefe(vor, nach) {
    const z = GROESSEN.map(([k, name]) => ({ k, name, vor: summe(vor, k), nach: summe(nach, k) })); z.forEach(x => { x.ok = x.vor === x.nach; });
    const mv = vor.reduce((s, i) => s + T[i].m, 0), mn = nach.reduce((s, i) => s + T[i].m, 0), zerfall = vor.length === 1;
    const energie = !zerfall || mv > mn, impuls = !(vor.length === 1 && nach.length < 2) && !(vor.length === 2 && nach.length === 1 && T[nach[0]].m === 0);
    const erlaubt = z.every(x => x.ok) && energie && impuls, dS = Math.abs(summe(vor, 'S') - summe(nach, 'S')), alle = [...vor, ...nach].map(i => T[i]);
    const ww = !erlaubt ? null : alle.some(t => t.nu) || dS ? 'schwach' : alle.every(t => t.had) ? 'stark' : 'elektromagnetisch';
    return { zeilen: z, energie, impuls, zerfall, mv, mn, erlaubt, ww, verletzt: z.filter(x => !x.ok).map(x => x.k) };
  }
  const text = (vor, nach) => vor.map(i => T[i].sym).join(' + ') + ' → ' + nach.map(i => T[i].sym).join(' + ');
  // Bekannte Reaktionen [vorher, nachher, Bemerkung]
  const REAKTIONEN = [
    [['n'], ['p', 'e-', 'veq'], 'β⁻-Zerfall des freien Neutrons: Ein d-Quark wird durch ein W⁻ zum u-Quark.'],
    [['m-'], ['e-', 'veq', 'vm'], 'Zerfall des Myons, zum Beispiel in der Höhenstrahlung.'],
    [['m+'], ['e+', 've', 'vmq'], 'Zerfall des Antimyons.'],
    [['pi+'], ['m+', 'vm'], 'Häufigster Zerfall des geladenen Pions.'],
    [['pi-'], ['m-', 'vmq'], 'Häufigster Zerfall des negativen Pions.'],
    [['pi0'], ['g', 'g'], 'Das neutrale Pion zerfällt elektromagnetisch in zwei Photonen.'],
    [['L0'], ['p', 'pi-'], 'Ein s-Quark wandelt sich um: Die Seltsamkeit ändert sich, das kann nur die schwache Wechselwirkung.'],
    [['K+'], ['m+', 'vm'], 'Häufigster Zerfall des positiven Kaons.'],
    [['e+', 'e-'], ['g', 'g'], 'Paarvernichtung, genutzt bei PET-Untersuchungen.'],
    [['e+', 'e-'], ['m+', 'm-'], 'Erzeugung eines Myonpaars am Elektron-Positron-Collider.'],
    [['veq', 'p'], ['n', 'e+'], 'Mit dieser Reaktion wurden 1956 Neutrinos nachgewiesen.'],
    [['p', 'p'], ['p', 'p', 'p', 'pq'], 'Entdeckung des Antiprotons 1955.'],
    [['p', 'p'], ['p', 'n', 'pi+'], 'Pionerzeugung im Proton-Proton-Stoß.'],
    [['pi-', 'p'], ['K0', 'L0'], 'Seltsame Teilchen entstehen in der starken Wechselwirkung immer paarweise.'],
    [['p', 'e-'], ['n', 've'], 'Elektroneneinfang: braucht Energie, die im Kern oder in Sternen vorhanden ist.']
  ];
  // Reaktionen, die nicht beobachtet werden
  const VERBOTEN = [
    [['p'], ['e+', 'pi0']], [['n'], ['p', 'e-']], [['m-'], ['e-', 'g']], [['n'], ['p', 'e-', 've']], [['m-'], ['e-', 've', 'vmq']], [['pi+'], ['e+', 'g']], [['pi-'], ['m-', 'vm']],
    [['p', 'p'], ['p', 'p', 'pq']], [['p', 'p'], ['p', 'pi+']], [['n'], ['pi+', 'pi-']], [['L0'], ['pi+', 'pi-']], [['p'], ['n', 'e+', 've']], [['ve', 'p'], ['n', 'e+']], [['e+', 'e-'], ['m-', 'e+']], [['n'], ['p', 'pi-']], [['K+'], ['m+', 'vmq']]
  ];
  const api = { QUARKS, HADRONEN, T, REAKTIONEN, VERBOTEN, GROESSEN, hadron, anti, istAnti, q3, zeichen, drittel, pruefe, text, summe };
  const LL = typeof window !== 'undefined' ? (window.LernLab = window.LernLab || {}) : (globalThis.LernLab = globalThis.LernLab || {});
  LL.teilchen = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
