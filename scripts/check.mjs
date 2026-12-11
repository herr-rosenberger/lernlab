// Qualitätsprüfung ohne Abhängigkeiten. Aufruf: node scripts/check.mjs (Exit-Code 1 bei Fehlern)
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve, basename } from 'node:path';
import { createRequire } from 'node:module';
const term = createRequire(import.meta.url)('../js/term.js');
const textcheck = createRequire(import.meta.url)('../js/textcheck.js');
const require_ = createRequire(import.meta.url);
let fehler = 0;
const err = (f, m) => { console.error(`✗ ${f}: ${m}`); fehler++; };
const walk = (d, out = []) => { for (const e of readdirSync(d, { withFileTypes: true })) {
  if (['.git', 'node_modules'].includes(e.name)) continue;
  const p = join(d, e.name); e.isDirectory() ? walk(p, out) : out.push(p); } return out; };
const dateien = walk('.');
const json = f => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch (e) { err(f, 'Kein gültiges JSON: ' + e.message); return null; } };

for (const f of dateien.filter(f => f.endsWith('meta.json'))) {
  const m = json(f); if (!m) continue;
  for (const k of ['titel', 'fach', 'lehrplanBezug', 'kurzbeschreibung']) if (!m[k]) err(f, `Feld "${k}" fehlt`);
}
for (const f of dateien.filter(f => f.endsWith('aufgaben.json'))) {
  const d = json(f); if (!d) continue;
  if (!Array.isArray(d.aufgaben) || d.aufgaben.length < 3) { err(f, 'Mindestens 3 Aufgaben unter "aufgaben" nötig'); continue; }
  const ids = new Set();
  for (const t of d.aufgaben) {
    const w = `${f} (${t.id || '?'})`;
    if (!t.id) err(w, 'id fehlt'); else if (ids.has(t.id)) err(w, 'id doppelt'); ids.add(t.id);
    if (!t.frage) err(w, 'frage fehlt');
    if (t.typ === 'auswahl') { if (!Array.isArray(t.optionen) || t.optionen.length < 2) err(w, 'optionen fehlen'); else if (!Number.isInteger(t.richtig) || t.richtig < 0 || t.richtig >= t.optionen.length) err(w, '"richtig" ist kein gültiger Index'); }
    else if (t.typ === 'zahl') { if (typeof t.richtig !== 'number') err(w, '"richtig" muss eine Zahl sein'); }
    else if (t.typ === 'term') {
      if (typeof t.richtig !== 'string' || typeof t.f !== 'string') err(w, '"richtig" und "f" müssen Terme (Text) sein');
      else try {
        const r = term.parse(t.richtig), f = term.parse(t.f);
        for (const x of t.punkte || term.STANDARD) { const h = 1e-5, d = (r(x + h) - r(x - h)) / (2 * h), v = f(x);
          if (!Number.isFinite(d) || !Number.isFinite(v) || Math.abs(d - v) > 1e-5 * (1 + Math.abs(v))) err(w, `Ableitung von "richtig" passt bei x=${x} nicht zu f (${d} statt ${v})`); }
      } catch (e) { err(w, 'Term nicht lesbar: ' + e.message); }
    }
    else if (t.typ === 'text') { if (!Array.isArray(t.richtig) || !t.richtig.length) err(w, '"richtig" muss eine Liste sein'); }
    else err(w, `Unbekannter typ "${t.typ}"`);
    if (t.bild) { if (!t.bildAlt) err(w, 'bildAlt (Alternativtext) fehlt'); if (!existsSync(join(dirname(f), t.bild))) err(w, `Bild fehlt: ${t.bild}`); }
  }
}
// Rechenkern für Schaltungen: Beispiele mit bekannten Ergebnissen
{
  const sch = require_('../js/schaltung.js'), B = { key: 'B1', t: 'B', v: 6, rev: false, a: 'T1', b: 'T2', seq: 1 }, R = (key, v, a, b) => ({ key, t: 'R', v, a, b });
  const faelle = [['Reihe 100+220 Ω', [B, R('R1', 100, 'T1', 'x'), R('R2', 220, 'x', 'T2')], 320], ['Parallel 200∥300 Ω', [B, R('R1', 200, 'T1', 'T2'), R('R2', 300, 'T1', 'T2')], 120],
    ['Gemischt 100+(300∥600) Ω', [B, R('R1', 100, 'T1', 'x'), R('R2', 300, 'x', 'T2'), R('R3', 600, 'x', 'T2')], 300]];
  for (const [name, netz, soll] of faelle) { const e = sch.analysiereNetz(netz); if (!e.baum || Math.abs(e.rges - soll) > 1e-9 || Math.abs(e.iges - 6 / soll) > 1e-9) err('js/schaltung.js', `Beispiel "${name}": R_ges=${e.rges}, I_ges=${e.iges}, erwartet ${soll}`); }
}
// Vektorrechnung (js/vektor.js): bekannte Werte und exakte Identitäten mit Zufallswerten
{
  const X = require_('../js/vektor.js'), { V, q: Qz } = X, kx = require_('../assets/katex/katex.min.js'), w = 'js/vektor.js', ri = (a = -6, b = 6) => a + Math.floor(Math.random() * (b - a + 1)), rv = () => V(ri(), ri(), ri()), gl = (a, b) => X.vGleich(a, b);
  const eq = (name, ok) => { if (!ok) err(w, 'Selbsttest fehlgeschlagen: ' + name); };
  const a0 = V(1, 2, 3), b0 = V(4, 5, 6), c0 = V(7, 8, 10);
  eq('Kreuzprodukt', gl(X.cross(a0, b0), V(-3, 6, -3))); eq('Skalarprodukt', X.qTxt(X.dot(a0, b0)) === '32'); eq('Spatprodukt', X.qTxt(X.spat(a0, b0, c0)) === '-3'); eq('Betrag', X.sTxt(X.betrag(a0)) === '√14'); eq('Parallelogrammfläche', X.sTxt(X.flaeche(a0, b0)) === '3√6');
  const ebenen = [];
  for (let i = 0; i < 300; i++) {
    const a = rv(), b = rv(), c = rv();
    eq('Lagrange-Identität', X.qCmp(X.betrag2(X.cross(a, b)), X.qSub(X.qMul(X.betrag2(a), X.betrag2(b)), X.qMul(X.dot(a, b), X.dot(a, b)))) === 0);
    eq('a×b senkrecht zu a und b', X.orthogonal(X.cross(a, b), a) && X.orthogonal(X.cross(a, b), b)); eq('Antikommutativität', gl(X.cross(a, b), X.vNeg(X.cross(b, a))));
    eq('Spatprodukt zyklisch', X.qCmp(X.spat(a, b, c), X.spat(b, c, a)) === 0 && X.qCmp(X.spat(a, b, c), X.qNeg(X.spat(b, a, c))) === 0);
    eq('Vektor-Parser', gl(X.parseVektor(X.vTxt(a)), a));
    const s = X.sDiv(X.sQ(ri(1, 9)), X.betrag(V(ri(1, 5), ri(0, 5), ri(0, 5)))); eq('Wurzelwert quadriert', Math.abs(X.sVal(X.sMul(s, s)) - X.sVal(s) ** 2) < 1e-9);
    if (X.spat(a, b, c)[0] !== 0) { const x = rv(), rhs = [0, 1, 2].map(k => X.dot([a[k], b[k], c[k]], x)), r = X.gauss([0, 1, 2].map(k => [a[k], b[k], c[k], rhs[k]])); eq('Gauß eindeutig', r.typ === 'eindeutig' && gl(r.loesung, x)); }
    const n = rv(); if (!X.vNull(n)) {
      const E = { n, d: Qz(ri(-9, 9)) }, P = X.ebeneZuParameter(E), l = Qz(ri()), m = Qz(ri()), pt = X.vAdd(X.vAdd(P.p, X.vMul(l, P.u)), X.vMul(m, P.v));
      eq('Ebene → Parameterform: Punkte liegen in E', X.punktAufEbene(pt, E)); eq('Parameterform → Koordinatenform', X.gleicheEbene(X.ebeneAusParameter(P.p, P.u, P.v), E));
      const t = X.parseGleichung(X.ebeneKoordTxt(E)); eq('Gleichung lesen und schreiben', t && X.gleicheEbene(t, E));
      const g = X.Gerade(rv(), V(ri(1, 4), ri(), ri())), sc = X.schnittGeradeEbene(g, E); if (sc.typ === 'schnitt') eq('Schnittpunkt liegt auf g und E', X.punktAufEbene(sc.punkt, E) && X.punktAufGerade(sc.punkt, g) !== null);
      if (i < 40) ebenen.push(E);
    }
    const r1 = rv(), r2 = rv(), x1 = ri(), x2 = ri(), rr = [r1, r2, X.vAdd(r1, r2)].map(v => [...v, Qz(0)]); rr[0][3] = Qz(x1); rr[1][3] = Qz(x2); rr[2][3] = Qz(x1 + x2);
    const gs = X.gauss(rr); if (gs.typ === 'unendlich') eq('Gauß unendlich: Lösungen erfüllen alle Gleichungen', [gs.partikulaer, ...gs.richtungen.map(d => X.vAdd(gs.partikulaer, d))].every(sol => rr.every(z => X.qCmp(X.dot(z.slice(0, 3), sol), z[3]) === 0)));
  }
  for (const E of ebenen) for (const t of [X.ebeneKoordTex(E), X.vTex(E.n), X.sTex(X.sDiv(X.sQ(3), X.betrag(E.n))), X.ebeneNormalenTex(E)]) { try { kx.renderToString(t, { throwOnError: true }); } catch (e) { err(w, 'Formelfehler in TeX-Ausgabe: ' + t.slice(0, 60)); } }
}
// Aufgabengeneratoren: viele Zufallsaufgaben erzeugen und prüfen (Aufbau, Zahlen, Formeln, Fehlerdiagnosen)
for (const f of dateien.filter(f => f.endsWith('aufgaben.json'))) {
  const d = json(f); if (!d || !d.generator) continue;
  const gp = resolve(dirname(f), d.generator.skript), katex = require_('../assets/katex/katex.min.js');
  globalThis.LernLab = {}; delete require_.cache[require_.resolve('../js/generator.js')]; delete require_.cache[gp];
  require_('../js/generator.js'); for (const m of d.generator.module || []) { const mp = require_.resolve('../js/' + m); delete require_.cache[mp]; require_(mp); } require_(gp);
  const fam = globalThis.LernLab.generatoren || []; if (!fam.length) { err(f, 'Generator liefert keine Aufgabenfamilien'); continue; }
  for (const g of fam) {
    let n = 0, leer = 0; const fragen = new Set();
    for (let i = 0; i < 400; i++) {
      let t; try { t = g.erzeuge(); } catch (e) { err(f, `Generator "${g.id}" wirft einen Fehler: ${e.message}`); break; }
      if (!t) { leer++; continue; } n++; fragen.add(t.frage + '|' + (t.bild || '') + '|' + (t.optionen || []).join('|'));
      const w = `${f} [${g.id}]`, texte = [t.frage, t.erklaerung, t.hinweis || '', ...(t.optionen || []), ...(t.optionHinweise || []), ...(t.diagnosen || []).map(x => x.text)];
      if (!t.frage || !t.erklaerung) err(w, 'frage oder erklaerung fehlt');
      for (const x of texte) { if (/undefined|NaN|null|Infinity/.test(x)) { err(w, 'Text enthält undefined/NaN: ' + x.slice(0, 80)); break; }
        for (const m of x.matchAll(/\$([^$]+)\$/g)) { try { katex.renderToString(m[1], { throwOnError: true }); } catch (e) { err(w, 'Formelfehler: ' + m[1].slice(0, 60) + ' (' + e.message.slice(0, 50) + ')'); } } }
      if (t.bild) { if (!t.bildAlt) err(w, 'bildAlt fehlt'); if (t.bild.startsWith('data:image/svg+xml')) { const svg = decodeURIComponent(t.bild.split(',')[1]); if (!svg.startsWith('<svg') || !svg.endsWith('</svg>') || /NaN|undefined/.test(svg)) err(w, 'Schaltbild (SVG) fehlerhaft'); } }
      if (t.modell && t.modell.baum) {   // Gegenprobe: Lösung mit dem Netzwerk-Löser (unabhängig von den Formeln des Generators) nachrechnen
        const sch = globalThis.LernLab.schaltung, m = t.modell, erg = sch.analysiereNetz(sch.netzAusBaum(m.baum, m.E)), el = id => erg.el.find(e => e.key === id);
        const soll = m.art === 'Rges' ? erg.rges : m.art === 'Iges' ? Math.abs(erg.iges) : m.art === 'I' ? Math.abs(el(m.id).I) : m.art === 'U' ? Math.abs(el(m.id).U) : null, einh = { mA: 1000 }[t.einheit] || 1;
        if (soll === null || !(Math.abs(soll * einh - t.richtig) <= Math.max(1e-6, Math.abs(t.richtig) * 5e-4))) err(w, `Gegenprobe mit dem Netzwerk-Löser weicht ab: ${soll} statt ${t.richtig} (${m.art} ${m.id || ''})`);
      }
      if (t.loesungTeX) { try { katex.renderToString(t.loesungTeX, { throwOnError: true }); } catch (e) { err(w, 'Formelfehler in loesungTeX: ' + t.loesungTeX.slice(0, 60)); } }
      if (t.modell && t.modell.f) {   // Gegenprobe: bestimmtes Integral numerisch (Simpson-Regel) nachrechnen
        try { const fn = term.parse(t.modell.f), a = t.modell.von, b = t.modell.bis, n = 2000, h = (b - a) / n; let s = fn(a) + fn(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * fn(a + i * h);
          const wert = s * h / 3 + (t.modell.plus || 0); if (!Number.isFinite(wert) || Math.abs(wert - t.richtig) > 2e-5 * (1 + Math.abs(wert))) err(w, `Numerische Gegenprobe weicht ab: ${wert} statt ${t.richtig} (${t.modell.f} von ${a} bis ${b})`); } catch (e) { err(w, 'Gegenprobe nicht möglich: ' + e.message); }
      }
      if (t.typ === 'term') {
        try { const r = term.parse(t.richtig), ff = term.parse(t.f); if (!t.loesungTeX) err(w, 'loesungTeX fehlt');
          for (const x of t.punkte || term.STANDARD) { const h = 1e-5, d = (r(x + h) - r(x - h)) / (2 * h), v = ff(x); if (!Number.isFinite(d) || !Number.isFinite(v) || Math.abs(d - v) > 1e-5 * (1 + Math.abs(v))) err(w, `Ableitung der Lösung passt bei x=${x} nicht zu f (${d} statt ${v}): ${t.f}  →  ${t.richtig}`); } } catch (e) { err(w, 'Term nicht lesbar: ' + e.message + ' (' + t.richtig + ')'); }
      } else if (t.typ === 'zahl') {
        if (!Number.isFinite(t.richtig) || !(t.toleranz > 0) || (!t.einheit && !(t.modell && t.modell.f))) err(w, 'Zahlaufgabe unvollständig');
        for (const x of t.diagnosen || []) if (!Number.isFinite(x.wert) || !x.text) err(w, 'ungültige Diagnose');
        for (const x of t.diagnosen || []) if (Math.abs(x.wert - t.richtig) <= Math.max(t.toleranz, Math.abs(t.richtig) * 0.01)) err(w, `Diagnose liegt bei der richtigen Lösung (${x.wert})`);
      } else if (t.typ === 'auswahl') {
        if (!Array.isArray(t.optionen) || t.optionen.length < 3 || new Set(t.optionen).size !== t.optionen.length) err(w, 'Optionen fehlen oder doppelt: ' + JSON.stringify(t.optionen));
        if (!Number.isInteger(t.richtig) || t.richtig < 0 || t.richtig >= (t.optionen || []).length) err(w, 'richtig ist kein gültiger Index');
        if (t.optionHinweise && t.optionHinweise.length !== t.optionen.length) err(w, 'optionHinweise passt nicht zu optionen');
      } else err(w, 'Typ nicht erlaubt: ' + t.typ);
    }
    if (n < 100) err(f, `Generator "${g.id}" liefert zu selten eine Aufgabe (${n} von 400)`);
    if (fragen.size < 12) err(f, `Generator "${g.id}" erzeugt zu wenig verschiedene Aufgaben (${fragen.size})`);
  }
}
// Erwartungshorizont (Aussagen-Check): Aufbau prüfen, Musterantwort muss alles erfüllen, leerer Text nichts
for (const f of dateien.filter(f => f.endsWith('daten.json'))) {
  const d = json(f); if (!d || !d.aussagen) continue;
  d.aussagen.forEach(a => {
    if (!a.titel || !Number.isInteger(a.leitfrage) || a.leitfrage < 0 || a.leitfrage >= (d.fragen || []).length) err(f, `Aussage "${a.id}": titel oder leitfrage fehlt/ungültig`);
    (a.teile || []).forEach((t, i) => { if (!t.frage || !t.lob) err(f, `Aussage "${a.id}", Teil ${i + 1}: lob oder frage fehlt`); if (!t.gruppen && !t.varianten) err(f, `Aussage "${a.id}", Teil ${i + 1}: gruppen oder varianten fehlen`); });
  });
  const mf = join('tests', basename(dirname(f)) + '-musterantwort.txt');
  if (!existsSync(mf)) { err(f, 'Musterantwort fehlt: ' + mf); continue; }
  textcheck.pruefe(readFileSync(mf, 'utf8'), d).aussagen.filter(a => a.status !== 'ok').forEach(a => err(f, `Die Musterantwort erfüllt "${a.titel}" nicht (Status: ${a.status})`));
  if (textcheck.pruefe('', d).aussagen.some(a => a.status !== 'fehlt')) err(f, 'Ein leerer Text darf keine Aussage erfüllen');
}
for (const f of dateien.filter(f => f.endsWith('.html'))) {
  const h = readFileSync(f, 'utf8');
  if (!/<html[^>]*lang=/.test(h)) err(f, 'lang-Attribut fehlt');
  if (!/<title>[^<]+<\/title>/.test(h)) err(f, 'title fehlt');
  for (const m of h.matchAll(/<img\b(?![^>]*\balt=)[^>]*>/g)) err(f, 'img ohne alt: ' + m[0].slice(0, 60));
  for (const m of h.matchAll(/(?:href|src)="([^"#?]+)[^"]*"/g)) {
    if (/^(https?:|mailto:|data:)/.test(m[1])) continue;
    if (!existsSync(resolve(dirname(f), m[1]))) err(f, `Verweis ins Leere: ${m[1]}`);
  }
}
console.log(fehler ? `\n${fehler} Problem(e) gefunden.` : '✓ Alles in Ordnung.');
process.exit(fehler ? 1 : 0);
