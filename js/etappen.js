// Etappenprojekte (Java oder Python): Vorlagen, Prüfpunkte, Musterlösungen. Läuft im Browser und in Node. Die Oberfläche dazu steht in js/projekt.js.
// LernLab.etappen({dateien, braucht, kopf, methoden, leer, etappen}) → {DATEIEN, BRAUCHT, VORLAGE, VOLL, UMFELD, ETAPPEN, baue, pruefe, loese, fehlerAus, q}
//   dateien: Klassennamen · braucht: {Klasse: [Klassen in der Reihenfolge des Übersetzens, sie selbst zuletzt]} · kopf: {Klasse: fertiger Anfang des Klassenrumpfs}
//   methoden: {Klasse: {name: Java-Text der Musterlösung}} · leer: {name: Rückgabewert in der Vorlage}, sonst passend zum Typ (0, 0.0, false, "")
//   etappen: [{titel, datei, braucht: [Nummern], methoden: [Namen], lernt, text, punkte: [{t, code, soll, nah?}], tipps, falsch: [[Methode, richtig, falsch, nurJava?]], py?: {tipps}}]
//   nah: true vergleicht Zahlen zeilenweise mit kleiner Toleranz (Rundung bei Kommazahlen)
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, PG = (G.LernLab && G.LernLab.prog) || require('./prog.js'), { J, py } = PG;
  function etappen({ dateien: DATEIEN, braucht: BRAUCHT, kopf: KOPF, methoden: M, leer: LEER = {}, etappen: E }) {
    const klasse = (n, l) => `public class ${n} {\n${KOPF[n]}${l.join('\n\n')}\n}`, STANDARD = { void: '', int: '0', double: '0.0', boolean: 'false', String: '""' };
    const stumm = (d, n) => { const k = M[d][n].split('\n')[0], typ = /public (\S+) /.exec(k)[1], r = n in LEER ? LEER[n] : STANDARD[typ], e = E.find(x => x.datei === d && x.methoden.includes(n)); if (r === undefined || !e) throw new Error(`Vorlage für ${d}.${n} fehlt`); return `${k}\n    // Etappe ${e.titel}${r ? `\n    return ${r};` : ''}\n  }`; };
    const VORLAGE = Object.fromEntries(DATEIEN.map(d => [d, klasse(d, Object.keys(M[d]).map(n => stumm(d, n)))])), VOLL = Object.fromEntries(DATEIEN.map(d => [d, klasse(d, Object.values(M[d]))]));
    const UMFELD = DATEIEN.map(d => VOLL[d]).join('\n'), q = s => PG.q(s, { umfeld: UMFELD });
    // Lösungen, Fehlerbeispiele und Texte in der gewählten Sprache. falsch wird zu [Datei, ganzer Text, Text mit Fehler]
    E.forEach((e, i) => {
      const d = e.datei, bis = E.filter((x, k) => x.datei === d && k <= i).flatMap(x => x.methoden), mit = ers => klasse(d, bis.map(n => ers && ers[0] === n ? ers[1] : M[d][n]));
      e.falsch = e.falsch.filter(f => !(py && f[3])).map(([n, a, b]) => { if (!M[d][n].includes(a)) throw new Error(`Fehlerbeispiel passt nicht: ${n}, ${a}`); return [d, q(mit()), q(mit([n, M[d][n].replace(a, () => b)]))]; });
      if (!py) return; const o = { umfeld: UMFELD, in: d }, p = e.py || {}; e.text = PG.html(e.text, o); e.tipps = e.tipps.map((t, k) => p.tipps && p.tipps[k] || PG.html(t, o)); for (const x of e.punkte) { x.t = PG.text(x.t); x.code = q(x.code); x.soll = PG.text(x.soll); }
    });
    if (py) for (const d of DATEIEN) { VORLAGE[d] = q(VORLAGE[d]); VOLL[d] = q(VOLL[d]); }

    // ---------- Methoden im Quelltext finden und austauschen: → [erste Zeile, Zeile nach der letzten] oder null ----------
    function stelle(quelle, n) {
      const l = quelle.split('\n'), a = l.findIndex(z => (py ? new RegExp(`^\\s+def (?:__)?${n}\\s*\\(`) : new RegExp(`^\\s*(?:(?:public|private|protected)\\s+)?[\\w\\[\\]]+\\s+${n}\\s*\\([^;]*$`)).test(z)); if (a < 0) return null; let b = a + 1;
      if (py) { const t = /^\s*/.exec(l[a])[0].length; while (b < l.length && (!l[b].trim() || /^\s*/.exec(l[b])[0].length > t)) b++; while (b > a + 1 && !l[b - 1].trim()) b--; return [a, b]; }
      let k = 0, auf = false; for (b = a; b < l.length; b++) { for (const c of l[b].replace(/\/\/.*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '')) { if (c === '{') { k++; auf = true; } if (c === '}') k--; } if (auf && k <= 0) return [a, b + 1]; } return null;
    }
    function setzeEin(d, quelle, n) { const v = stelle(VOLL[d], n), neu = VOLL[d].split('\n').slice(...v), s = stelle(quelle, n), l = quelle.trimEnd().split('\n'); if (s) l.splice(s[0], s[1] - s[0], ...neu); else if (py) l.push('', ...neu); else l.splice(l.length - 1, 0, '', ...neu); return l.join('\n'); }

    // ---------- Projekt übersetzen und prüfen ----------
    function fehlerAus(x, teile) { let s = 0; for (const [d, t] of teile) { const n = t.split('\n').length; if (x.zeile <= s + n) return { datei: d, zeile: x.zeile - s, text: x.message }; s += n; } const [d, t] = teile[teile.length - 1]; return { datei: d, zeile: t.split('\n').length, text: x.message }; }
    function baue(dateien, fuer) { const teile = []; let P = null; for (const d of BRAUCHT[fuer]) { const neu = [...teile, [d, dateien[d]]]; try { P = J.uebersetze(neu.map(t => t[1]).join('\n')); } catch (e) { if (!(e instanceof J.JavaFehler)) throw e; return { P, teile, fehler: fehlerAus(e, neu) }; } teile.push([d, dateien[d]]); } return { P, teile, fehler: null }; }
    const gleich = (a, b, nah) => a === b || nah && a !== undefined && a !== '' && Math.abs(Number(a) - Number(b)) < 1e-6;
    // → {ok, fehler: {datei, zeile, text} | null, punkte: [{t, ok, text, code}]}
    function pruefe(i, dateien) {
      const e = E[i], b = baue(dateien, e.datei); if (b.fehler) return { ok: false, fehler: b.fehler, punkte: e.punkte.map(p => ({ t: p.t, ok: false })) }; const kurz = s => { const z = s.split('\n'); return z.length > 8 ? `${z.slice(0, 5).join(' | ')} | … (${z.length} Zeilen)` : z.join(' | '); };
      const punkte = e.punkte.map(p => { try {
        const ist = J.fuehreAus(J.uebersetze(b.P.quelle + '\n' + p.code), { max: 400000 }).ausgabe.trim(), a = ist.split('\n'), s = p.soll.split('\n'), k = s.findIndex((z, n) => !gleich(a[n], z, p.nah)), ok = k < 0 && a.length === s.length; return { t: p.t, ok, code: p.code, text: ok ? '' : k < 0 ? `Nach der letzten erwarteten Zeile kommt noch: ${a[s.length]}` : s.length > 3 && ist ? `Zeile ${k + 1} der Ausgabe stimmt nicht. Erwartet: ${s[k] || '(leere Zeile)'}. Dein Ergebnis: ${a[k] === undefined ? '(fehlt)' : a[k] || '(leere Zeile)'}.` : `Erwartet: ${kurz(p.soll)}. Dein Ergebnis: ${kurz(ist) || '(keine Ausgabe)'}.` };
      } catch (x) { if (!(x instanceof J.JavaFehler)) throw x; const o = fehlerAus(x, [...b.teile, ['Test', p.code]]); return { t: p.t, ok: false, code: p.code, text: `${o.datei !== 'Test' ? `${o.datei}, Zeile ${o.zeile}: ` : ''}${x.message}` }; } });
      return { ok: punkte.every(p => p.ok), fehler: null, punkte };
    }
    // Musterlösung für Etappe i eintragen, dazu alles, was sie braucht. Eigene Methoden bleiben stehen, solange sie die Lösung nicht stören.
    function loese(i, dateien) { const d = { ...dateien }; for (const k of [...E[i].braucht, i]) { if (pruefe(k, d).ok) continue; const f = E[k].datei, neu = { ...d, [f]: E[k].methoden.reduce((s, n) => setzeEin(f, s, n), d[f]) }; d[f] = pruefe(k, neu).ok ? neu[f] : E.filter((x, m) => x.datei === f && m <= k).flatMap(x => x.methoden).reduce((s, n) => setzeEin(f, s, n), VORLAGE[f]); } return d; }
    return { DATEIEN, BRAUCHT, VORLAGE, VOLL, UMFELD, ETAPPEN: E, baue, pruefe, loese, fehlerAus, q };
  }
  (G.LernLab = G.LernLab || {}).etappen = etappen; if (typeof module !== 'undefined') module.exports = etappen;
})();
