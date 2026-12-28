// Aufgabengenerator für „Standardmodell üben“. Rechnet mit den Teilchendaten und Erhaltungssätzen aus js/teilchen.js.
(() => {
  const { rnd, bereinige } = LernLab.gen, X = LernLab.teilchen, { T, QUARKS } = X;
  const wahl = (frage, richtig, falsch, erklaerung, hinweis) => { const o = rnd.mische([richtig, ...falsch]); return { typ: 'auswahl', frage, optionen: o, richtig: o.indexOf(richtig), erklaerung, ...(hinweis ? { hinweis } : {}) }; };
  const inhalt = k => [...k].sort((a, b) => X.istAnti(a) - X.istAnti(b) || 'uctdsb'.indexOf(a.toLowerCase()) - 'uctdsb'.indexOf(b.toLowerCase())).map(X.zeichen).join('');
  const vz = n => n > 0 ? '+' + n : String(n).replace('-', '−'), br = q3 => (q3 < 0 ? '-' : '+') + `\\tfrac{${Math.abs(q3)}}{3}`;
  const HAD = Object.entries(X.HADRONEN).filter(([k]) => !['Uu', 'Dd', 'ddu', 'duu'].includes(k) || k.length === 3);
  const NAMEN = { Q: 'elektrische Ladung', B: 'Baryonenzahl', Le: 'Elektron-Leptonenzahl', Lm: 'Myon-Leptonenzahl', Lt: 'Tau-Leptonenzahl' };
  const bilanz = (a, b) => { const r = X.pruefe(a, b); return r.zeilen.filter(x => !x.ok).map(x => `${x.name}: vorher ${vz(x.vor)}, nachher ${vz(x.nach)}.`).join(' '); };
  // Bausteine für zufällige Hadronen ohne Top-Quark
  const zufall = () => { const q = () => rnd.pick([...'uuddscb']); return rnd.int(0, 2) ? [q(), q(), q()] : [q(), q().toUpperCase()]; };

  LernLab.generatoren = [
    { id: 'ladung', titel: 'Ladung eines Hadrons', erzeuge() {
      const l = zufall(), h = X.hadron(l), r = h.Q3 / 3, falsch = l.reduce((s, x) => s + QUARKS[x.toLowerCase()].Q3, 0) / 3;
      return { typ: 'zahl', frage: `Ein Hadron hat den Quarkinhalt ${inhalt(l.join(''))}. Wie groß ist seine Ladung in Vielfachen der Elementarladung?`, richtig: r, toleranz: 0.01, einheit: 'e', hinweis: 'u, c, t: $+\\tfrac23$. d, s, b: $-\\tfrac13$. Ein Strich über dem Buchstaben bedeutet Antiquark mit entgegengesetzter Ladung.',
        diagnosen: bereinige(r, 0.01, [{ wert: falsch, text: 'Du hast die entgegengesetzte Ladung des Antiquarks nicht beachtet.' }, { wert: -r, text: 'Prüfe das Vorzeichen.' }]).filter(d => Math.abs(d.wert - r) > 0.02), erklaerung: `$${l.map(x => br(X.q3(x))).join('')}=${r}$. Das Teilchen ist ein ${h.typ}.` };
    } },
    { id: 'inhalt', titel: 'Quarkinhalt erkennen', erzeuge() {
      const [k, [s, n]] = rnd.pick(HAD), typ = X.hadron([...k]), and = rnd.mische(HAD.filter(([j, v]) => j !== k && v[0] !== s)).slice(0, 3);
      return wahl(`Welcher Quarkinhalt gehört zum Teilchen ${s} (${n})?`, inhalt(k), and.map(x => inhalt(x[0])), `${s} ist ein ${typ.typ} mit dem Inhalt ${inhalt(k)} und der Ladung ${vz(typ.Q3 / 3)}.`, 'Vergleiche zuerst die Ladung, dann die Art: drei Quarks oder Quark und Antiquark.');
    } },
    { id: 'gibtes', titel: 'Gibt es dieses Teilchen?', erzeuge() {
      const q = () => rnd.pick([...'udscb']), Q = () => q().toUpperCase(), art = rnd.int(0, 3);
      const l = [[q(), q(), q()], [q(), Q()], [q(), q()], [q(), q(), Q()]][art], O = ['Ja, das ist ein Baryon.', 'Ja, das ist ein Meson.', 'Nein, das ist nicht farbneutral.'], i = Math.min(art, 2);
      return wahl(`Kann die Kombination ${inhalt(l.join(''))} als freies Teilchen vorkommen?`, O[i], O.filter((_, j) => j !== i), ['Drei Quarks mit drei verschiedenen Farben sind farbneutral.', 'Quark und Antiquark mit passender Antifarbe sind farbneutral.', 'Zwei Quarks tragen zwei Farben, das ergibt keine neutrale Farbe.', 'Quark, Quark und Antiquark lassen sich nicht zu einer neutralen Farbe verbinden. Auch die Ladung wäre keine ganze Zahl.'][art], 'Farbneutral sind drei Quarks oder ein Quark mit einem Antiquark.');
    } },
    { id: 'reaktion', titel: 'Ist die Reaktion möglich?', erzeuge() {
      const O = ['Ja, alle Erhaltungssätze sind erfüllt.', 'Nein, die elektrische Ladung ist nicht erhalten.', 'Nein, die Baryonenzahl ist nicht erhalten.', 'Nein, eine Leptonenzahl ist nicht erhalten.'];
      if (rnd.int(0, 1)) { const [a, b, t] = rnd.pick(X.REAKTIONEN); return wahl(`Ist diese Reaktion nach den Erhaltungssätzen möglich? ${X.text(a, b)}`, O[0], O.slice(1), `Ladung, Baryonenzahl und Leptonenzahlen stimmen überein. ${t}`, 'Stelle die Bilanz für Ladung, Baryonenzahl und jede Leptonenzahl auf.'); }
      const [a, b] = rnd.pick(X.VERBOTEN), v = [...new Set(X.pruefe(a, b).verletzt.map(k => k[0]))]; if (v.length !== 1) return null;   // nur eindeutige Fälle
      const i = { Q: 1, B: 2, L: 3 }[v[0]]; return wahl(`Ist diese Reaktion nach den Erhaltungssätzen möglich? ${X.text(a, b)}`, O[i], O.filter((_, j) => j !== i), bilanz(a, b), 'Stelle die Bilanz für Ladung, Baryonenzahl und jede Leptonenzahl auf.');
    } },
    { id: 'fehlt', titel: 'Fehlendes Teilchen', erzeuge() {
      const [a, b, t] = rnd.pick(X.REAKTIONEN), i = rnd.int(0, b.length - 1), weg = b[i], rest = b.filter((_, j) => j !== i);
      const falsch = rnd.mische(Object.keys(T).filter(k => k !== weg && !X.pruefe(a, [...rest, k]).zeilen.every(z => z.ok))).slice(0, 3);
      return wahl(`Welches Teilchen fehlt? ${a.map(x => T[x].sym).join(' + ')} → ${rest.map(x => T[x].sym).join(' + ')} + ?`, `${T[weg].sym} (${T[weg].n})`, falsch.map(k => `${T[k].sym} (${T[k].n})`), `Vollständig lautet die Reaktion: ${X.text(a, b)}. ${t}`, 'Bestimme Ladung, Baryonenzahl und Leptonenzahlen, die auf der rechten Seite noch fehlen.');
    } },
    { id: 'zahl', titel: 'Ladungszahlen bilanzieren', erzeuge() {
      const [a, b] = rnd.pick([...X.REAKTIONEN, ...X.VERBOTEN]), k = rnd.pick(['B', 'Q', 'Le', 'Lm']), seite = rnd.int(0, 1), l = seite ? b : a, r = X.summe(l, k), wert = i => X.summe([i], k);
      if (l.length < 2) return null;
      return { typ: 'zahl', frage: `Wie groß ist die gesamte ${NAMEN[k]} der Teilchen ${l.map(i => T[i].sym).join(' + ')}?`, richtig: r, toleranz: 0.01, einheit: k === 'Q' ? 'e' : ' ', hinweis: 'Antiteilchen haben das entgegengesetzte Vorzeichen.', diagnosen: bereinige(r, 0.01, [{ wert: l.reduce((s, i) => s + Math.abs(wert(i)), 0), text: 'Antiteilchen zählen negativ.' }]), erklaerung: l.map(i => `${T[i].sym}: ${vz(wert(i))}`).join(', ') + `. Summe: ${vz(r)}.` };
    } },
    { id: 'wechselwirkung', titel: 'Beteiligte Wechselwirkung', erzeuge() {
      const O = { stark: 'die starke Wechselwirkung', elektromagnetisch: 'die elektromagnetische Wechselwirkung', schwach: 'die schwache Wechselwirkung' }, [a, b, t] = rnd.pick(X.REAKTIONEN), w = X.pruefe(a, b).ww;
      return wahl(`Welche Wechselwirkung ist für diese Reaktion verantwortlich? ${X.text(a, b)}`, O[w], Object.values(O).filter(x => x !== O[w]), ({ stark: 'Alle beteiligten Teilchen sind Hadronen, und keine Quarksorte wandelt sich um. ', elektromagnetisch: 'Photonen oder geladene Leptonen sind beteiligt, aber keine Neutrinos. Keine Quarksorte wandelt sich um. ', schwach: 'Neutrinos sind beteiligt oder eine Quarksorte wandelt sich um. Das ist nur mit W- oder Z-Bosonen möglich. ' }[w]) + t, 'Neutrinos oder umgewandelte Quarks deuten auf die schwache Wechselwirkung hin.');
    } },
    { id: 'gruppe', titel: 'Teilchen einordnen', erzeuge() {
      const G = { Quark: ['Up-Quark', 'Down-Quark', 'Charm-Quark', 'Strange-Quark', 'Top-Quark', 'Bottom-Quark'], Lepton: ['Elektron', 'Myon', 'Tauon', 'Elektron-Neutrino', 'Myon-Neutrino', 'Positron'], Baryon: ['Proton', 'Neutron', 'Λ-Teilchen', 'Ω⁻-Teilchen', 'Δ⁺⁺-Teilchen'], Meson: ['π⁺-Teilchen', 'K⁻-Teilchen', 'J/ψ-Teilchen', 'B⁰-Teilchen'], Austauschteilchen: ['Photon', 'Gluon', 'W⁺-Boson', 'Z⁰-Boson'] };
      const g = rnd.pick(Object.keys(G)), n = rnd.pick(G[g]);
      return wahl(`Zu welcher Gruppe gehört dieses Teilchen: ${n}?`, g, rnd.mische(Object.keys(G).filter(x => x !== g)).slice(0, 3), { Quark: 'Quarks tragen Farbladung und bilden Hadronen.', Lepton: 'Leptonen sind elementar und spüren die starke Wechselwirkung nicht.', Baryon: 'Baryonen bestehen aus drei Quarks.', Meson: 'Mesonen bestehen aus einem Quark und einem Antiquark.', Austauschteilchen: 'Austauschteilchen vermitteln die Wechselwirkungen.' }[g]);
    } }
  ];
})();
