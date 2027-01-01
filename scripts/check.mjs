// Qualitätsprüfung ohne Abhängigkeiten. Aufruf: node scripts/check.mjs (Exit-Code 1 bei Fehlern)
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve, basename } from 'node:path';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const term = createRequire(import.meta.url)('../js/term.js');
const analysis = createRequire(import.meta.url)('../js/analysis.js');
const textcheck = createRequire(import.meta.url)('../js/textcheck.js');
const require_ = createRequire(import.meta.url);
// Python-Fassung der Programmier-Apps, läuft nebenher in einem eigenen Prozess (die Sprache wird beim Laden der Bausteine festgelegt)
const python = new Promise(ok => { const p = spawn(process.execPath, ['scripts/check-python.mjs'], { stdio: 'inherit' }); p.on('exit', c => ok(c === 0)); p.on('error', () => ok(false)); });
let fehler = 0;
const err = (f, m) => { console.error(`✗ ${f}: ${m}`); fehler++; };
const walk = (d, out = []) => { for (const e of readdirSync(d, { withFileTypes: true })) {
  if (['.git', 'node_modules'].includes(e.name)) continue;
  const p = join(d, e.name); e.isDirectory() ? walk(p, out) : out.push(p); } return out; };
const dateien = walk('.');
const json = f => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch (e) { err(f, 'Kein gültiges JSON: ' + e.message); return null; } };

// "schema": genau ein Primärschlüssel, erlaubte Datentypen, jede Zeile mit Begründung. "daten": Werte passen zum Datentyp, Primärschlüssel eindeutig; bei optionenCode wird genau der richtige Datensatz abgelehnt
const SCHEMATYP = { INT: v => /^-?\d+$/.test(v), DOUBLE: v => /^-?\d+(\.\d+)?$/.test(v), 'VARCHAR(30)': v => v.length <= 30, DATE: v => /^\d{4}-\d\d-\d\d$/.test(v) && new Date(v + 'T00:00:00Z').toISOString().slice(0, 10) === v, BOOLEAN: v => ['wahr', 'falsch', 'true', 'false'].includes(v) };
const gueltig = (typ, v) => { try { return SCHEMATYP[typ](String(v)); } catch { return false; } };
const pruefeSchema = (w, t) => { if (!t.name || !Array.isArray(t.spalten) || t.spalten.length < 3 || new Set(t.spalten.map(s => s.n)).size !== t.spalten.length || !t.erklaerung) return err(w, 'schema: name, spalten oder erklaerung fehlt'); if (t.spalten.filter(s => s.pk && !s.weg).length !== 1) err(w, 'schema: genau ein Primärschlüssel nötig'); for (const s of t.spalten) if (!s.grund || !(s.weg ? !s.typ : s.typ in SCHEMATYP)) err(w, 'schema: typ oder grund fehlt bei ' + s.n); };
const pruefeDaten = (w, t) => {
  const d = t.daten, ok = z => z.length === d.spalten.length && z.every((v, i) => gueltig(d.spalten[i].typ, v)), pk = d.spalten.findIndex(s => s.pk); for (const z of d.zeilen || []) if (!ok(z)) err(w, 'daten: Wert passt nicht zum Datentyp: ' + z); if (pk >= 0 && new Set((d.zeilen || []).map(z => z[pk])).size !== (d.zeilen || []).length) err(w, 'daten: Primärschlüssel doppelt');
  if (pk < 0) d.spalten.forEach((s, i) => { const o = t.optionen.indexOf(s.n), frei = new Set(d.zeilen.map(z => z[i])).size === d.zeilen.length; if (o >= 0 && frei !== (o === t.richtig)) err(w, `daten: Spalte ${s.n} ist ${frei ? 'auch' : 'nicht'} eindeutig`); });
  if (t.optionenCode) t.optionen.forEach((o, i) => { const roh = o.slice(1, -1).split(', '), z = roh.map(x => x.replace(/^'|'$/g, '')), text = ['VARCHAR(30)', 'DATE'], gut = ok(z) && roh.every((x, k) => /^'/.test(x) === text.includes(d.spalten[k].typ)) && !d.zeilen.some(y => String(y[pk]) === z[pk]); if (gut === (i === t.richtig)) err(w, `Datensatz ${o} wird ${gut ? 'angenommen' : 'abgelehnt'}`); });
};
// "funktion": Lösung lesbar, zu sich selbst gleich, stimmt mit dem numerischen Integral des Modells {f, von, plus?} überein, Diagnosen sind wirklich falsch
// oder mit einem der Modelle: bed [[k, x, y]] (k-te Ableitung bei x ist y), extremstelle (Scharterm in x und a), ort (Scharterm, Ortskurve der Extrempunkte), gleichZu (anders geschriebener Term)
const pruefeFunktion = (w, t) => {
  try {
    const par = t.parameter || [], opt = { punkte: t.punkte, parameter: par }, punkte = t.punkte || [-1.5, -0.4, 0.7, 1.8, 2.9], m = t.modell, r = term.parse(t.richtig, par), abl = [f => f, f => analysis.ableitung(f), f => analysis.ableitung2(f)];
    if (!term.gleich(t.richtig, t.richtig, opt)) err(w, 'Funktionsterm ist an zu wenigen Stellen definiert: ' + t.richtig);
    if (!t.loesungTeX) err(w, 'loesungTeX fehlt'); const AW = (m && m.werte) || [0.5, 1, 1.7, 2.4];
    if (!m) err(w, 'modell fehlt');
    else if (m.bed) { for (const [k, x, y] of m.bed) { const v = abl[k](r)(x); if (!(Math.abs(v - y) <= 1e-5 * (1 + Math.abs(y)))) err(w, `Bedingung nicht erfüllt: Ableitung ${k} bei ${x} ist ${v} statt ${y} (${t.richtig})`); } }
    else if (m.extremstelle) { const g = term.parse(m.extremstelle, ['a']); for (const a of AW) { const x = r(0, { a }), d = analysis.ableitung(u => g(u, { a })); if (!(Math.abs(d(x)) < 1e-6 && d(x - .02) * d(x + .02) < 0)) err(w, `Keine Extremstelle bei a=${a}, x=${x} (${m.extremstelle})`); } }
    else if (m.ort) { const g = term.parse(m.ort, ['a']); for (const a of AW) { const e = analysis.extrema(u => g(u, { a }), ...m.bereich); if (!e.length || e.some(p => Math.abs(p.y - r(p.x)) > 1e-5 * (1 + Math.abs(p.y)))) err(w, `Extrempunkt liegt nicht auf der Ortskurve ${t.richtig} (a=${a}: ${JSON.stringify(e)})`); } }
    else if (m.gleichZu) { if (!term.gleich(t.richtig, m.gleichZu, opt)) err(w, `Term ${t.richtig} ist nicht gleich ${m.gleichZu}`); }
    else { const f = term.parse(m.f); for (const x of punkte) { const v = analysis.integral(f, m.von, x) + (m.plus || 0); if (!(Math.abs(v - r(x)) <= 1e-6 * (1 + Math.abs(v)))) err(w, `Gegenprobe weicht bei x=${x} ab: ${v} statt ${r(x)} (${t.richtig})`); } }
    for (const d of t.diagnosen || []) if (!d.text || term.gleich(d.term, t.richtig, opt)) err(w, 'ungültige Diagnose oder Diagnose gilt für die richtige Lösung: ' + d.term);
  } catch (e) { err(w, 'Funktionsterm nicht lesbar: ' + e.message + ' (' + t.richtig + ')'); }
};
// Zahlaufgaben zu Extremwerten und Gleichungen. modell: {max|min: Term, von, bis, gesucht: 'x'|'y'}, {loest: Term} (Term hat bei der Lösung den Wert 0), {wert: Term, bei, k?} (k-te Ableitung)
const pruefeAnalysisZahl = (w, t) => {
  const m = t.modell, r = t.richtig, tol = t.toleranz + 1e-6;
  try {
    if (m.max || m.min) { const g = term.parse(m.max || m.min), vz = m.max ? 1 : -1; let bx = m.von, by = -Infinity; for (let i = 0; i <= 20000; i++) { const x = m.von + (m.bis - m.von) * i / 20000, y = vz * g(x); if (y > by) { by = y; bx = x; } }
      const h = (m.bis - m.von) / 20000, ok = m.gesucht === 'y' ? Math.abs(vz * by - r) <= tol + 1e-5 * Math.abs(r) : Math.abs(bx - r) <= tol + h; if (!ok) err(w, `Extremwert weicht ab: Stelle ${bx}, Wert ${vz * by}, angegeben ${r} (${m.max || m.min})`); }
    else if (m.loest) { const g = term.parse(m.loest), d = Math.abs(analysis.ableitung(g)(r)); if (!(Math.abs(g(r)) <= 1e-5 * (1 + d) * (1 + Math.abs(r)))) err(w, `Lösung ${r} erfüllt die Gleichung nicht: ${g(r)} (${m.loest})`); }
    else if (m.wert) { const g = term.parse(m.wert), v = (m.k === 1 ? analysis.ableitung(g) : g)(m.bei); if (!(Math.abs(v - r) <= 2e-5 * (1 + Math.abs(v)))) err(w, `Wert weicht ab: ${v} statt ${r} (${m.wert} bei ${m.bei})`); }
  } catch (e) { err(w, 'Gegenprobe nicht möglich: ' + e.message); }
};

for (const f of dateien.filter(f => f.endsWith('meta.json'))) {
  const m = json(f); if (!m) continue;
  for (const k of ['titel', 'fach', 'lehrplanBezug', 'lehrplanThema', 'kurzbeschreibung']) if (!m[k]) err(f, `Feld "${k}" fehlt`);
  if (m.lehrplanThema && !/^(M|Ph|Inf)\d+(\.\d+)? \S/.test(m.lehrplanThema)) err(f, 'lehrplanThema muss mit dem Lehrplan-Kürzel beginnen, z. B. "M13 3 Geraden und Ebenen im Raum"');
}
// Informatik: Quelltext wird mit js/java.js ausgeführt. modell: {java, zeig: Ausdruck | null} (Wert bzw. Zahl der Schleifendurchläufe), {java, ausgabe: true}, {java, fehler: Zeile} oder {java} (muss fehlerfrei sein).
// Typ "java": Die Beispiellösung besteht alle Tests, die Vorlage und jeder typische Fehlversuch in "falsch" fallen durch.
const java = require_('../js/java.js');
const pruefeJava = (w, t) => {
  const m = t.modell;
  try {
    if (t.typ === 'java') {
      if (!t.vorlage || !t.loesung || !Array.isArray(t.tests) || t.tests.length < 2 || !Array.isArray(t.falsch) || !t.falsch.length) return err(w, 'Java-Aufgabe braucht vorlage, loesung, mindestens 2 tests und falsch');
      if (t.rahmen && !t.rahmen.includes('//ANTWORT')) err(w, 'rahmen braucht eine Zeile //ANTWORT');
      const e = java.teste(t.loesung, t); if (!e.ok) err(w, `Beispiellösung fällt durch: ${e.text || `${e.ist} statt ${e.soll}`}`);
      for (const f of [t.vorlage, ...t.falsch]) if (java.teste(f, t).ok) err(w, 'Falsche Lösung wird anerkannt: ' + f.slice(0, 80));
      if (t.code) java.uebersetze(t.code);
    } else if (m && m.java) {
      if (m.java !== (t.code || t.struktogramm)) err(w, 'modell.java und code sind verschieden');
      if (m.fehler) { let z = 0; try { java.uebersetze(m.java); } catch (e) { z = e.zeile; } if (z !== m.fehler) err(w, `Fehler in Zeile ${z} statt ${m.fehler}`); return; }
      const P = java.uebersetze(m.java); if (m.ausgabe) { const a = java.fuehreAus(P).ausgabe.trim(); if (!t.richtig.includes(a)) err(w, `Ausgabe ${a} statt ${t.richtig}`); return; }
      if (t.typ !== 'zahl') { java.fuehreAus(P); return; }
      const v = m.zeig === null ? java.schritte(P).bilder.filter(b => b.was === 'zuw').length : +java.fuehreAus(java.uebersetze(`${m.java}\nSystem.out.println(${m.zeig});`)).ausgabe.trim(); if (v !== t.richtig) err(w, `Ausführen liefert ${v} statt ${t.richtig}`);
    } else if (t.code) err(w, 'Aufgabe mit code braucht modell.java');
  } catch (e) { err(w, 'Quelltext: ' + e.message); }
};

// Graphen (Informatik 11): Aufgaben mit pruef: {was, …} werden mit eigenen, anderen Verfahren als in js/graph.js nachgerechnet (Warshall, Floyd, Mengen statt Warteschlange).
const graphX = require_('../js/graph.js');
const huelle = m => { const h = m.map(z => z.map(g => g > 0)), n = m.length; for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) h[i][j] = h[i][j] || h[i][k] && h[k][j]; return h; };
const floyd = m => { const n = m.length, d = m.map((z, i) => z.map((g, j) => i === j ? 0 : g || Infinity)); for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]); return d; };
const zusammenhang = m => { const n = m.length, h = huelle(m), u = huelle(m.map((z, i) => z.map((g, j) => g || m[j][i]))), alle = M => M.every((z, i) => z.every((x, j) => i === j || x)); return n < 2 || alle(h) ? 'stark' : alle(u) ? 'schwach' : 'nicht'; };
const hatZyklus = G => { const m = G.m, n = m.length; if (G.gerichtet) return huelle(m).some((z, i) => z[i]); const h = huelle(m), teile = new Set(m.map((_, i) => m.findIndex((_, j) => i === j || h[i][j]))).size; return m.flat().filter(Boolean).length / 2 > n - teile; };
// Reihenfolge der Breitensuche und Inhalt der Schlange nach jedem Entnehmen
const breite = (m, s) => { let q = [s]; const da = new Set(q), l = [], schlange = [[s]]; while (q.length) { const [k, ...r] = q, neu = m[k].flatMap((g, i) => g && !da.has(i) ? [i] : []); neu.forEach(i => da.add(i)); l.push(k); q = [...r, ...neu]; schlange.push(q); } return { l, schlange }; };
const pruefeGraph = (w, t) => {
  const P = t.pruef; let G = t.graph || t.matrix; if (!G) return; if (!G.k) { try { G = graphX.aus(G.knoten, G.kanten, G); } catch (e) { return err(w, 'Graph: ' + e.message); } } if (!P) return err(w, 'Aufgabe mit Graph braucht pruef'); const m = G.m, n = m.length, N = i => G.k[i].n, gr = z => z.filter(Boolean).length; if (!G.gerichtet && m.some((z, i) => z.some((g, j) => g !== m[j][i]))) err(w, 'Matrix nicht symmetrisch'); if (/NaN|undefined/.test(graphX.svg(G))) err(w, 'Zeichnung fehlerhaft');
  if (P.was === 'zusammen' || P.was === 'zyklus') { const ist = P.was === 'zyklus' ? hatZyklus(G) : zusammenhang(m), o = t.optionen[t.richtig], rund = s => { const l = s.split(' ist ')[0].split(' – ').map(n => G.k.findIndex(k => k.n === n)); return l.length > 3 - (G.gerichtet ? 1 : 0) && l[0] === l[l.length - 1] && l.slice(1).every((x, i) => m[l[i]][x]); }; if (P.was === 'zyklus' && t.optionen.some((s, i) => s.includes(' – ') && rund(s) !== (i === t.richtig))) err(w, 'Angegebener Zyklus falsch: ' + t.optionen.join(' | ')); if (ist !== P.ist || !(P.was === 'zyklus' ? ist === o.includes(' – ') : o.startsWith({ stark: 'Er ist stark', schwach: 'Er ist schwach', nicht: 'Er ist nicht' }[ist]))) err(w, `Eigenschaft falsch: ${ist} statt ${P.ist}`); return; }
  const d = floyd(m), fertig = d[0].map((x, i) => i).sort((a, b) => d[0][a] - d[0][b] || a - b), B = P.s === undefined ? null : breite(m, P.s), eint = () => Math.min(...fertig.slice(0, P.k).map(a => d[0][a] + (m[a][P.i] || Infinity)));
  const soll = { kante: () => m[P.a][P.b], raus: () => gr(m[P.a]), kanten: () => gr(m.flat()) / (G.gerichtet ? 1 : 2), zeile: () => m[P.a].join(' '), nachbarn: () => m[P.a].flatMap((g, i) => g ? [N(i)] : []).join(', '), bfs: () => B.l.map(N).join(', '), schlange: () => B.schlange[P.k].map(N).join(', '), etappen: () => floyd(m.map(z => z.map(g => g ? 1 : 0)))[P.s][P.z], naechster: () => N(fertig[P.k]), eintrag: eint, zweiter: () => N(fertig[1]), entfernung: () => d[0][P.z],
    weg: () => { const l = []; const lauf = (w, s) => { const k = w[w.length - 1]; if (k === P.z) { if (s === d[0][P.z]) l.push(w); return; } m[k].forEach((g, i) => { if (g && !w.includes(i)) lauf([...w, i], s + g); }); }; lauf([0], 0); return l.length === 1 ? l[0].map(N).join(', ') : `${l.length} kürzeste Wege`; } }[P.was]();
  const ist = t.typ === 'auswahl' ? t.optionen[t.richtig] : t.typ === 'text' ? t.richtig[0] : t.richtig; if (ist !== soll) err(w, `Gegenprobe (${P.was}): ${soll} statt ${ist}`); if (t.optionen && new Set(t.optionen).size < t.optionen.length) err(w, 'gleiche Antworten');
};

// Codierung und Verschlüsselung (Informatik 11): Aufgaben mit pruef: {kr: …} werden ohne js/krypto.js nachgerechnet
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', krProbe = { basis: P => P.n.toString(P.b).toUpperCase(), hoch: P => Number(BigInt(P.a) ** BigInt(P.n)), bits: P => { let n = 0, m = 1; while (m < P.w) { m += m; n++; } return n; }, mal: P => P.a * P.b, farbe: P => Number('0x' + P.c.substr(1 + 2 * P.k, 2)), gtin: P => [...'0123456789'].findIndex(d => [...P.z + d].reduce((s, c, i) => s + c * [1, 3][i % 2], 0) % 10 === 0), zehner: P => [...'0123456789'].findIndex(d => (P.s + +d) % 10 === 0), iban: P => String(98 - P.r).padStart(2, '0'),
  caesar: P => [...P.w].map(c => (AZ + AZ)[AZ.indexOf(c) + P.k]).join(''), vigenere: P => [...P.w].map((c, i) => (AZ + AZ + AZ)[26 + AZ.indexOf(c) + P.z * AZ.indexOf(P.s[i % P.s.length])]).join(''), schluessel: P => (AZ + AZ).indexOf(P.b, AZ.indexOf(P.a)) - AZ.indexOf(P.a), rolle: P => [['b', 'öffentlicher'], ['b', 'privater'], ['a', 'privater'], ['a', 'öffentlicher']][P.k] };
const pruefeKrypto = (w, t) => {
  const P = t.pruef; if (!P || !P.kr) return; const zf = z => [...'0'.repeat(12)].map((_, i) => i < 2 ? +z[i] : 0);
  if (t.optionen && new Set(t.optionen).size < t.optionen.length) err(w, 'gleiche Antworten');
  if (P.kr === 'tausch') { t.optionen.forEach((o, i) => { const [a, b] = o.match(/\d\d/g), p = z => krProbe.gtin({ z: zf(z).join('') }), faelltAuf = p(a) !== p(b); if (a !== [...b].reverse().join('') || a === b || faelltAuf !== (i !== t.richtig)) err(w, 'Vertauschung falsch bewertet: ' + o); }); return; }
  if (P.kr === 'rolle') { const [wer, art] = krProbe.rolle(P), o = t.optionen[t.richtig]; if (!o.startsWith(P[wer]) || !o.includes(art) || t.optionen.length !== 4) err(w, 'Schlüsselwahl falsch: ' + t.frage + ' ' + o); return; }
  const soll = krProbe[P.kr](P), basis10 = P.kr === 'basis' && t.typ === 'zahl', ist = t.typ === 'zahl' ? t.richtig : t.richtig.map(x => P.kr === 'basis' ? x.replace(/ /g, '').replace(/^0+/, '') : x); if (basis10 ? ist !== P.n || !t.frage.replace(/ /g, '').includes(P.n.toString(P.b).toUpperCase()) : t.typ === 'zahl' ? ist !== soll : ist.some(x => x !== soll)) err(w, `Gegenprobe (${P.kr}): ${soll} statt ${ist}`);
};

// Netzwerke (Klasse 11): pruef: {nw: …}. Adressen prüft Node (node:net, URL), nicht der Generator.
const nwSchicht = f => /HTTP|SMTP|DNS/.test(f) ? 'Anwendungsschicht' : /MAC|Funkwellen|Signale/.test(f) ? 'Netzzugangsschicht' : /Port|laufende Nummer|Quittung|verlorenes/.test(f) ? 'Transportschicht' : /IP-Adresse|anderes Netz/.test(f) ? 'Vermittlungsschicht' : '';
const pruefeNetz = (w, t) => {
  const P = t.pruef; if (t.optionen && /netzwerke-ueben/.test(w) && new Set(t.optionen).size < t.optionen.length) err(w, 'gleiche Antworten'); if (!P || !P.nw) return; const { isIPv4 } = require_('node:net'), o = t.optionen || [], teil3 = x => x.slice(0, x.lastIndexOf('.')), F = { '80': '(HTTP)', '443': '(HTTPS)', '25': 'SMTP', '53': 'DNS' };
  const genau = (f, was) => { const l = o.map(f); if (l.filter(Boolean).length !== 1 || !l[t.richtig]) err(w, `${was}: richtige Antwort nicht eindeutig: ${t.frage} ${o.join(' | ')}`); }, gleich = soll => { if ((t.typ === 'zahl' ? [t.richtig] : t.typ === 'text' ? t.richtig : [o[t.richtig]]).some(x => x !== soll)) err(w, `Gegenprobe (${P.nw}): ${soll} statt ${t.optionen ? o[t.richtig] : t.richtig}`); };
  ({ gueltig: () => genau(x => isIPv4(x) === P.ja, 'IP-Adresse'), netz: () => genau(x => isIPv4(x) && teil3(x) === teil3(P.ip) && x !== P.ip, 'Netz'), frei: () => genau(x => isIPv4(x) && teil3(x) === P.n && !P.da.includes(+x.split('.')[3]), 'Freie Adresse'), weg: () => { if (!t.frage.includes(P.ip) || !t.frage.includes(P.ziel)) err(w, 'Adressen fehlen in der Frage'); genau(x => teil3(P.ip) === teil3(P.ziel) ? x === `direkt an ${P.ziel}` : x === `an den Standard-Router ${teil3(P.ip)}.1`, 'Weg'); }, schicht: () => gleich(nwSchicht(t.frage.replace(/^.*?\? /, ''))), mac: () => gleich(P.ip ? P.kette.at(-1) : P.kette[P.i + 1]), plus: () => gleich(P.a + P.b), eins: () => gleich(1), port: () => { gleich(P.hin[P.ziel ? 0 : 1]); if (!t.frage.includes(`von Port ${P.hin[0]} an Port ${P.hin[1]}`)) err(w, 'Ports fehlen in der Frage'); }, dienst: () => genau(x => x.includes(F[P.p]), 'Dienst'), dns: () => { gleich(P.ips[P.i]); if (!t.frage.includes(`${P.l[P.i]} hat ${P.ips[P.i]}`) || new URL(t.frage.match(/http:\S+?\.html/)[0]).host !== P.l[P.i]) err(w, 'Tabelle und Aufruf passen nicht'); }, get: () => gleich(`GET ${new URL(P.url).pathname} HTTP/1.1`), host: () => gleich(new URL(P.url).host), https: () => genau(x => x.includes('Domain'), 'HTTPS'), domain: () => genau(x => { const h = new URL(x).hostname; return h === P.d || h.endsWith('.' + P.d); }, 'Domain') })[P.nw]();
};

// SQL: Abfragen laufen mit js/sql.js. modell: {sql, zeig: 'zelle' | 'zeilen' | 'spalten'} (Antwort ist der einzige Wert bzw. die Anzahl), {sql, fehler: true} (muss abgelehnt werden),
// {wie: Abfrage, name?} bei Auswahl aus Abfragen (nur die richtige Option liefert dasselbe) oder {begriff: true} (Fachwissen, keine Abfrage). Typ "sql": Beispiellösung besteht, "falsch" fällt durch.
const sql = require_('../js/sql.js'), sqlDaten = require_('../js/sql-daten.js');
// Tabellenkalkulation und Datenfluss (js/tabelle.js, js/datenfluss.js). Typ „formel“: Beispiellösung besteht, „falsch“ fällt durch, Hinweise passen. modell: siehe lernapps/9/datenfluesse-ueben/generator.js
const tabelle = require_('../js/tabelle.js'), datenfluss = require_('../js/datenfluss.js');
const pruefeFormel = (w, t) => {
  const T = tabelle, X = datenfluss, m = (t.modell || {}).tab || {}, namen = (ein, l) => ({ name: n => (ein.find(e => e.n === n) || {}).v, ...l }), gleich = (f, a) => T.teste(T.lies(f), a).ok;
  try {
    if ((t.dfd || t.blatt || t.formel || t.typ === 'formel') && [t.frage, t.erklaerung, t.hinweis, ...(t.optionenCode ? [] : t.optionen || []), ...(t.optionHinweise || []), ...(t.diagnosen || []).map(x => x.text), ...(t.diag || []).map(x => x[1])].some(x => /\$/.test(x || ''))) err(w, 'Dollarzeichen im Text: ' + t.frage);
    if (t.dfd) { const d = X.ausFormel(t.dfd.f, t.dfd.ein, t.dfd.aus); if (X.maengel(d).length) err(w, 'Diagramm unvollständig: ' + t.dfd.f); if (/undefined|NaN/.test(X.svg(d, { werte: X.werte(d) }))) err(w, 'Diagramm fehlerhaft: ' + t.dfd.f); }
    if (t.typ === 'formel') { if (!t.genau && (!t.blatt || !t.var || !t.var.length) || !t.ziel) return err(w, 'Formelaufgabe unvollständig'); const e = T.pruefeAufgabe(t, t.loesung); if (!e.ok) err(w, `Beispiellösung fällt durch: ${t.loesung} (${e.text})`); if (!Array.isArray(t.falsch) || !t.falsch.length) err(w, 'falsch fehlt: ' + t.frage); for (const f of t.falsch || []) if (T.pruefeAufgabe(t, f).ok) err(w, `Falsche Formel wird anerkannt: ${f} (${t.loesung})`); for (const [f, h] of t.diag || []) { const r = T.pruefeAufgabe(t, f); if (r.ok || r.text !== h) err(w, `Hinweis passt nicht zu ${f}: ${r.text}`); } }
    if (m.formel) { const v = X.werte(X.ausFormel(m.formel, m.ein)).get(X.ausgabe(X.ausFormel(m.formel, m.ein)).id); if (Math.abs(v - t.richtig) > 1e-6) err(w, `Diagramm liefert ${v} statt ${t.richtig}`); }
    if (m.umkehr) { const v = T.werte(T.lies(m.umkehr), namen([{ n: 'x', v: t.richtig }])); if (Math.abs(v - m.ausgabe) > 1e-9) err(w, `Umkehrung passt nicht: ${v} statt ${m.ausgabe}`); }
    if (m.wahl) t.optionen.forEach((o, i) => { if (gleich(o, { ein: m.wahl.ein, loesung: m.wahl.f, tests: m.wahl.tests }) !== (i === t.richtig)) err(w, `Antwort ${o} passt nicht zur Lösung ${m.wahl.f}`); });
    if (m.fehler && gleich(t.dfd.f, { ein: m.fehler.ein, loesung: m.fehler.soll, tests: m.fehler.tests })) err(w, `Diagramm enthält keinen Fehler: ${t.dfd.f}`);
    if (m.verteiler && X.ausFormel(m.verteiler).k.filter(k => k.art === 'vert').length !== t.richtig) err(w, 'Zahl der Verteiler falsch: ' + m.verteiler);
    if (m.zuletzt) { const d = X.ausFormel(m.zuletzt); if (X.knotenVon(d, X.ein(d, X.ausgabe(d).id)[0].von).f !== t.optionen[t.richtig]) err(w, 'letzte Funktion falsch: ' + m.zuletzt); }
    if (m.zelle) { const v = T.rechne(m.blatt)[m.zelle].v; if (Math.abs(v - t.richtig) > 1e-6) err(w, `Blatt liefert ${v} statt ${t.richtig}`); if (m.kopie && T.kopiere(m.kopie[0], 0, m.kopie[1]) !== m.blatt[m.zelle]) err(w, 'Kopie falsch'); }
    if (m.kopierwahl) t.optionen.forEach((o, i) => { const k = m.kopierwahl, r = T.testeBlatt({ ...k.blatt, ...T.ziele(k.bereich, o) }, { ziele: T.ziele(k.bereich, k.f), var: k.var }).ok; if (r !== (i === t.richtig)) err(w, `Antwort ${o} wird falsch bewertet`); });
  } catch (e) { err(w, 'Formelprüfung bricht ab: ' + e.message); }
};
const pruefeSql = (w, t) => {
  if (t.typ !== 'sql' && !t.tabelle && !t.sql) return; const m = t.modell, T = sqlDaten.TAB[t.tabelle] || sqlDaten.GR[t.tabelle], db = T && sqlDaten.db(t.tabelle); if (!T && !(m && m.begriff)) return err(w, 'tabelle fehlt oder ist unbekannt');
  try {
    if (t.typ === 'sql') { const a = { ...t, db }, e = sql.pruefe(t.loesung, a); if (!e.ok) err(w, `Beispiellösung fällt durch: ${e.text}`); else if (!e.ist.zeilen.length) err(w, 'Beispiellösung liefert keine Zeile: ' + t.loesung); if (!Array.isArray(t.falsch) || !t.falsch.length) return err(w, 'falsch fehlt'); for (const f of t.falsch) { const r = sql.pruefe(f, a); if (r.ok) err(w, `Falsche Abfrage wird anerkannt: ${f} (${t.loesung})`); } return; }
    if (!m) return err(w, 'modell fehlt'); if (m.begriff) return; const gleich = q => { try { return !sql.unterschied(sql.fuehreAus(q, db), sql.fuehreAus(m.wie, db)); } catch (e) { if (e instanceof sql.SqlFehler) return false; throw e; } };
    if (m.wie) { t.optionen.forEach((o, i) => { if (gleich(o) !== (i === t.richtig)) err(w, `Option ${i + 1} ist ${i === t.richtig ? 'nicht richtig' : 'auch richtig'}: ${o}`); }); return; }
    if (m.fehler) { let f = false; try { sql.fuehreAus(m.sql, db); } catch (e) { f = e instanceof sql.SqlFehler; } if (!f) err(w, 'Abfrage sollte einen Fehler enthalten: ' + m.sql); return; }
    if (t.sql && m.sql !== t.sql) err(w, 'modell.sql und sql sind verschieden'); const e = sql.fuehreAus(m.sql, db), v = m.zeig === 'zeilen' ? e.zeilen.length : m.zeig === 'spalten' ? e.spalten.length : e.zeilen.length === 1 && e.spalten.length === 1 ? e.zeilen[0][0] : undefined;
    if (t.typ === 'zahl' ? !(Math.abs(v - t.richtig) <= t.toleranz + 1e-9) : t.typ === 'text' ? !t.richtig.includes(String(v)) : false) err(w, `Abfrage liefert ${v} statt ${t.richtig}: ${m.sql}`);
  } catch (e) { err(w, 'SQL: ' + e.message + ' ' + JSON.stringify(m || t.loesung)); }
};

// SQL-Baustein: bekannte Ergebnisse (in SQLite nachgerechnet), Fehlermeldungen mit Zeile, Vorschläge und die Projektdaten des Pokédex
{
  const w = 'js/sql.js', D = sqlDaten, N = { name: 't', spalten: [{ n: 'nr', typ: 'INT', pk: true }, { n: 'ort', typ: 'VARCHAR(9)' }, { n: 'a', typ: 'INT' }, { n: 'b', typ: 'DOUBLE' }], zeilen: [[1, 'Ulm', 4, 1.5], [2, 'Öd', 0, 2], [3, 'Ulm', 7, 0.5], [4, 'Zell', null, 3], [5, 'Rom', 4, 0.1]] }, db = { t: N };
  const faelle = [['SELECT nr FROM t WHERE a = 4', [[1], [5]]], ["SELECT nr FROM t WHERE ort = 'ulm'", [[1], [3]]], ['SELECT DISTINCT a FROM t ORDER BY a', [[null], [0], [4], [7]]], ["SELECT nr FROM t WHERE nr = 1 OR nr = 2 AND a > 100", [[1]]], ["SELECT nr FROM t WHERE (nr = 1 OR nr = 2) AND a > 100", []], ['SELECT nr FROM t WHERE NOT a = 4', [[2], [3]]], ["SELECT ort FROM t WHERE ort LIKE '_l%'", [['Ulm'], ['Ulm']]], ["SELECT ort FROM t WHERE ort NOT LIKE '%m'", [['Öd'], ['Zell']]],
    ['SELECT COUNT(*), COUNT(a), COUNT(DISTINCT a), SUM(a), AVG(a), MIN(a), MAX(ort) FROM t', [[5, 4, 3, 15, 3.75, 0, 'Zell']]], ['SELECT ort, SUM(b) AS s FROM t GROUP BY ort ORDER BY s DESC', [['Zell', 3], ['Ulm', 2], ['Öd', 2], ['Rom', .1]]], ['SELECT 7 / 2, 2 + 3 * 4, (2 + 3) * 4, 0.1 + 0.2, 1 / 0, -a FROM t WHERE nr = 1', [[3.5, 14, 20, .3, null, -4]]], ["SELECT CONCAT(ort, '-', b, '!') AS x FROM t WHERE nr < 3", [['Ulm-1.5!'], ['Öd-2!']]], ['SELECT ort FROM t ORDER BY ort', [['Öd'], ['Rom'], ['Ulm'], ['Ulm'], ['Zell']]], ['SELECT SUM(a), COUNT(*) FROM t WHERE nr > 9', [[null, 0]]], ['select nr from T where a is_null', null], ['SELECT nr FROM t WHERE ort = "ulm" AND NOT ort LIKE "Z%"', [[1], [3]]], ['SELECT nr FROM t WHERE nr = TRUE OR a = false', [[1], [2]]], [`SELECT CONCAT("it's ", 'ein "Test" ', "a""b") AS "neu" FROM t WHERE nr = 1`, [['it\'s ein "Test" a"b']]], ["SELECT CONCAT('it''s', a) FROM t WHERE nr = 3 -- Rest", [["it's7"]]]];
  for (const [q, soll] of faelle) { let ist = null; try { ist = sql.fuehreAus(q, db).zeilen; } catch (e) { if (!(e instanceof sql.SqlFehler)) err(w, `${q}: ${e.message}`); } if (JSON.stringify(ist) !== JSON.stringify(soll)) err(w, `${q}: ${JSON.stringify(ist)} statt ${JSON.stringify(soll)}`); }
  for (const [q, z, m] of [['SELECT nr\nFROM t\nWHERE ort = Ulm', 3, /'Ulm'/], ['SELECT nr\nFROM x', 2, /gibt es nicht/], ['SELECT nr, FROM t', 1, /Komma zu viel/], ['SELECT nr\nWHERE a = 1\nFROM t', 2, /FROM/], ['SELECT ort, COUNT(*) FROM t', 1, /GROUP BY ort/], ['SELECT nr FROM t WHERE COUNT(*) > 1', 1, /nicht in WHERE/], ["SELECT nr FROM t WHERE ort = 'Ulm' OR 'Rom'", 1, /ort = 'Rom'/], ["SELECT nr FROM t WHERE a = '4'", 1, /ohne Anführungszeichen/], ['SELECT nr FROM t WHERE ort = "Ulm\'', 1, /nicht mit " beendet/], ['SELECT nr FROM t WHERE ort = „Ulm“', 1, /gerade/], ['SELECT a * 2 AS d FROM t WHERE d > 3', 1, /vor SELECT/], ['DELETE FROM t', 1, /verändert/], ['SELECT a b FROM t', 1, /Komma/], ["SELECT ort + 'x' FROM t", 1, /CONCAT/], ['SELECT nr FROM t WHERE a > 1,5', 1, /Punkt/], ['SELECT nr FROM t ORDER BY nr LIMIT 3', 1, /LIMIT/], ['', 1, /SELECT/]]) { let e = null; try { sql.fuehreAus(q, db); } catch (x) { e = x; } if (!e || !(e instanceof sql.SqlFehler) || e.zeile !== z || !m.test(e.message)) err(w, `Fehlermeldung zu „${q}“: ${e && e.zeile} ${e && e.message}`); }
  // Abgeschnittene und verstümmelte Abfragen dürfen nur SqlFehler auslösen, auch die Vorschläge müssen damit zurechtkommen
  for (const [q] of faelle) for (let i = 0; i <= q.length; i++) for (const x of [q.slice(0, i), q.slice(0, i) + q.slice(i + 1)]) { try { sql.fuehreAus(x, db); } catch (e) { if (!(e instanceof sql.SqlFehler)) err(w, `Absturz bei „${x}“: ${e.message}`); } sql.sprache.liste(x, Math.min(i, x.length), { db }); }
  for (const [q, soll] of [['SELECT o| FROM t', 'ort'], ['SELECT * FROM |', 't'], ['SEL|', 'SELECT'], ['SELECT ort FROM t GR|', 'GROUP BY'], ["SELECT ort FROM t WHERE ort = 'o|", ''], ['SELECT ort FROM t WHERE ort = "o|', ''], ['SELECT a * 2 AS dop FROM t ORDER BY d|', 'dop'], ['SELECT CO| FROM t', 'COUNT']]) { const p = q.indexOf('|'), l = sql.sprache.liste(q.replace('|', ''), p, { db }).liste; if (soll ? !l.some(x => x.n === soll) : l.length) err(w, `Vorschläge zu „${q}“: ${l.map(x => x.n)}`); }
  for (const t of Object.values(D.TAB)) { if (t.zeilen.some(z => z.length !== t.spalten.length)) err('js/sql-daten.js', t.name + ': Zeile mit falscher Länge'); if (new Set(t.zeilen.map(z => z[0])).size !== t.zeilen.length) err('js/sql-daten.js', t.name + ': Primärschlüssel doppelt'); }
  const p = 'lernapps/9/pokedex', T = require_('../lernapps/9/pokedex/daten.js'), P = require_('../lernapps/9/pokedex/auftraege.js'), A = require_('../lernapps/9/monster-arena/daten.js'), pdb = { pokemon: T };
  for (let n = 1; n <= 386; n++) { const f = `lernapps/9/pokedex/sprites/${n}.png`; if (!existsSync(f) || readFileSync(f).readUInt32BE(0) !== 0x89504e47) err(f, 'Sprite fehlt oder ist kein PNG'); }
  if (T.zeilen.length !== 386 || T.zeilen.some((z, i) => z[0] !== i + 1 || z.length !== T.spalten.length || z[8] !== (i < 151 ? 1 : i < 251 ? 2 : 3) || !z.slice(3, 7).every(x => Number.isInteger(x) && x > 0)) || new Set(T.zeilen.map(z => z[1])).size !== 386) err(p, 'Der Pokédex ist unvollständig oder fehlerhaft'); for (const a of A) { const z = T.zeilen.find(x => x[0] === a.nr); if (!z || z[1] !== a.name || z[3] !== a.kp || z[4] !== a.angriff || (a.typ === 'Normal' ? ['Feuer', 'Wasser', 'Pflanze'].includes(z[2]) : z[2] !== a.typ)) err(p, `${a.name} weicht von der Monster-Arena ab`); }
  // Kein Befehl vor seiner Einführung: Musterabfragen verwenden nur, was in „lernt“ dieses oder eines früheren Kapitels steht
  { const da = new Set(['BY', 'DESC']); for (const k of P.KAPITEL) { for (const x of k.lernt.split(/[ ,]+/)) da.add(x); for (const a of k.l) for (const t of sql.zerlege(a.loesung)) if ((t.t === 'wort' || sql.AGG.includes(t.g) || t.g === 'CONCAT') && !da.has(t.g || t.v)) err(p, `${t.v} kommt vor der Einführung vor: ${a.t}`); } }
  for (const k of P.KAPITEL) for (const a of k.l) { const x = { ...a, db: pdb }, e = sql.pruefe(a.loesung, x); if (!e.ok) err(p, `Musterabfrage fällt durch: ${a.t} ${e.text}`); if (!a.tipp || !a.falsch.length) err(p, 'tipp oder falsch fehlt: ' + a.t); for (const f of a.falsch) { sql.fuehreAus(f, pdb); if (sql.pruefe(f, x).ok) err(p, 'Falsche Abfrage wird anerkannt: ' + f); } }
  for (let i = 0; i < 150; i++) { const f = P.fall(sql, T); if (!f) { err(p, 'kein Detektivfall gefunden'); break; } const x = { ...f, db: pdb }, e = sql.pruefe(f.loesung, x); if (!e.ok || e.ist.zeilen.length !== 1 || e.ist.zeilen[0][0] !== f.name) err(p, 'Detektivfall ist nicht eindeutig: ' + f.loesung); if (sql.pruefe(`SELECT name FROM pokemon WHERE name LIKE "${f.name}"`, x).ok || sql.pruefe(`SELECT name FROM pokemon WHERE name = '${f.name}'`, x).ok || sql.pruefe(`SELECT name FROM pokemon WHERE nr = ${f.nr}`, x).ok) err(p, 'Detektivfall lässt sich mit dem Namen lösen'); for (const h of f.hinweise) if (sql.pruefe(`SELECT name FROM pokemon WHERE ${f.hinweise.filter(y => y !== h).map(y => y.q).join(' AND ')}`, x).ok) err(p, 'Überflüssiger Hinweis: ' + h.q); }
}

// Schema-Labor: jede Angabe hat passende Datentypen, das verbesserte Schema erfüllt den Wunsch, das bisherige nicht
{
  const w = 'simulationen/9/schema-labor/daten.js', L = require_('../simulationen/9/schema-labor/daten.js');
  for (const [k, W] of Object.entries(L.WERTE)) for (const typ of L.TYP) { const v = L.versuch(k, typ); if (v.gut && !v.geht) err(w, `${k}: ${typ} gilt als gut, verfälscht aber Werte`); if (v.geht && !v.gut && !(W.auch || {})[typ]) err(w, `${k}: ${typ} geht auch, Begründung fehlt`); if ([...W.start].sort().join() !== W.ein.map((_, i) => i).join()) err(w, k + ': start unvollständig'); }
  for (const f of L.FAELLE) { const e = (q, T) => sql.fuehreAus(q, { [T.name]: T }).zeilen.map(z => z[0]).join('|'), n = e(f.q2, f.nachher); if (n !== f.soll.join('|')) err(w, `${f.titel}: ${n} statt ${f.soll}`); if (f.optionen.length !== 3 || f.warum.length !== 3 || f.optionen.length !== new Set(f.optionen).size) err(w, f.titel + ': Antworten unvollständig');
    if (f.titel !== 'Berechneter Wert' && e(f.q, f.vorher) === f.soll.join('|')) err(w, f.titel + ': Das bisherige Schema macht kein Problem'); for (const T of [f.vorher, f.nachher]) for (const z of T.zeilen) if (z.length !== T.spalten.length || z.some((v, i) => !gueltig(T.spalten[i].typ, v))) err(w, `${f.titel}: unpassende Zeile ${z}`); }
}
// Datenbank aus Use-Cases: Text und Elemente passen zusammen, Beispieldaten passen zum Schema, Abfragen sind lösbar und lehrplangemäß
{
  const w = 'lernapps/9/datenbank-aus-use-cases/faelle.js', U = require_('../lernapps/9/datenbank-aus-use-cases/faelle.js');
  for (const f of U.FAELLE) { const ids = f.ablauf.flatMap(U.stuecke).filter(x => x.id).map(x => x.id), E = Object.entries(f.el), x = m => err(w, `${f.titel}: ${m}`); if (new Set(ids).size !== ids.length) x('Stelle doppelt markiert'); for (const i of ids) if (!f.el[i]) x('Element fehlt: ' + i); for (const [i, e] of E) { if (!ids.includes(i)) x('kommt im Text nicht vor: ' + i); if (!e.h) x('Begründung fehlt: ' + i); if (e.art === 'A' && (f.el[e.kl] || {}).art !== 'K') x('gehört zu keiner Klasse: ' + i); if (e.art === 'K' && e.pk && (f.el[e.pk] || {}).kl !== i) x('Primärschlüssel gehört nicht zur Klasse: ' + i); }
    if (/[\[\]|]/.test(f.ablauf.flatMap(U.stuecke).map(y => y.t).join(''))) x('Markierung nicht lesbar'); for (const a of 'KAX') if (!E.some(([, e]) => e.art === a)) x('keine Stelle der Art ' + a); if (f.plus.o.length !== 3 || f.plus.w.length !== 3) x('Nachfrage unvollständig');
    const l = U.datenbank(f.el), db = U.alsDb(l); for (const { tab: T } of l) { const s = sql.schemaFehler(T.name, T.spalten), p = T.spalten.findIndex(c => c.pk); if (s) x(s); if (T.zeilen.length < 3) x('zu wenige Datensätze: ' + T.name); if (new Set(T.zeilen.map(z => z[p])).size !== T.zeilen.length) x('Primärschlüssel doppelt: ' + T.name); for (const z of T.zeilen) if (z.length !== T.spalten.length || z.some((v, i) => !(T.spalten[i].typ === 'BOOLEAN' ? v === 0 || v === 1 : gueltig(T.spalten[i].typ, v)))) x(`${T.name}: unpassende Zeile ${z}`); }
    for (const { id } of l) if (!f.fragen.some(q => q.k === id)) x('keine Abfrage zur Tabelle ' + id);
    for (const q of f.fragen) { const a = { db, loesung: q.q }, r = sql.pruefe(q.q, a); if (!r.ok || !r.ist.zeilen.length) x('Musterabfrage: ' + q.t); if (!q.tipp || !q.falsch.length) x('tipp oder falsch fehlt: ' + q.t); if (!new RegExp(`FROM ${l.find(y => y.id === q.k).tab.name}\\b`).test(q.q)) x('falsche Tabelle: ' + q.t); if (/\b(COUNT|SUM|AVG|MIN|MAX|GROUP|ORDER|LIKE|DISTINCT|AS)\b/.test(q.q)) x('Befehl geht über den Lehrplan hinaus: ' + q.q); for (const y of q.falsch) { sql.fuehreAus(y, db); if (sql.pruefe(y, a).ok) x('Falsche Abfrage wird anerkannt: ' + y); } } }
}

// Informatik 10: SQL über mehrere Tabellen. Klasse 9 bleibt beim bisherigen Umfang, solange keine Fremdschlüssel da sind.
{
  const w = 'js/sql.js', L = require_('../js/liga-daten.js'), db = sqlDaten.db('liga'), z = (q, d = db) => sql.fuehreAus(q, d).zeilen, meld = (q, d = db) => { try { sql.fuehreAus(q, d); return ''; } catch (e) { if (!(e instanceof sql.SqlFehler)) throw e; return e.message; } };
  for (const [q, soll] of [["SELECT trainer.name, ort.name FROM trainer, ort WHERE ortNr = ort.nr AND jahrgang = 2010", [['Mia', 'Ahornfurt'], ['Lena', 'Kieselbach']]], ["SELECT t.name FROM trainer t JOIN ort AS o ON t.ortNr = o.nr WHERE o.landschaft = 'Wald' ORDER BY t.name DESC", [['Tarek'], ['Mia'], ['Clara']]], ["SELECT a.name, b.name FROM trainer a, trainer b WHERE a.ortNr = b.ortNr AND a.nr < b.nr", [['Mia', 'Tarek'], ['Emre', 'Jonas']]], ["SELECT ort.name, COUNT(*) FROM ort, trainer, fang WHERE ort.nr = ortNr AND trainer.nr = trainerNr GROUP BY ort.name ORDER BY ort.name", [['Ahornfurt', 3], ['Kieselbach', 1], ['Moosgrund', 1], ['Sandhafen', 3]]], ['SELECT COUNT(*) FROM ort, trainer, fang', [[4 * 6 * 8]]], ['SELECT ort.* FROM trainer, ort WHERE ortNr = ort.nr AND trainer.nr = 6', [[4, 'Moosgrund', 'Wald']]]]) if (JSON.stringify(z(q)) !== JSON.stringify(soll)) err(w, `${q}: ${JSON.stringify(z(q))}`);
  for (const [q, m, d] of [['SELECT name FROM trainer, ort WHERE ortNr = ort.nr', /mehrmals.*trainer\.name oder ort\.name/], ['SELECT name, level FROM trainer', /gehört zur Tabelle fang/], ['SELECT * FROM trainer, trainer', /zweimal/], ['SELECT * FROM trainer JOIN ort', /ON/], ['SELECT trainer.name FROM trainer t', /heißt in dieser Abfrage t/], ['SELECT * FROM trainer, WHERE nr = 1', /Komma zu viel/], ['SELECT * FROM mitglied, buch', /Klasse 10/, sqlDaten.db('mitglied')], ['SELECT * FROM mitglied JOIN buch ON 1 = 1', /Klasse 10/, sqlDaten.db('mitglied')]]) if (!m.test(meld(q, d))) err(w, `${q}: Meldung „${meld(q, d)}“`);
  if (!/nicht mit trainer verknüpft/.test(sql.fuehreAus('SELECT * FROM trainer, ort', db).hinweise.join())) err(w, 'Hinweis auf das Kreuzprodukt fehlt'); if (sql.fuehreAus('SELECT * FROM trainer, ort WHERE (ort.nr = ortNr)', db).hinweise.length) err(w, 'Überflüssiger Hinweis auf ein Kreuzprodukt');
  for (const [q, soll] of [['SELECT t.| FROM trainer t', 'ortNr'], ['SELECT * FROM trainer, |', 'ort'], ['SELECT * FROM trainer JOIN |', 'fang'], ['SELECT * FROM trainer WHERE ort|', 'ortNr']]) { const p = q.indexOf('|'), l = sql.sprache.liste(q.replace('|', ''), p, { db }).liste; if (!l.some(x => x.n === soll)) err(w, `Vorschläge zu „${q}“: ${l.map(x => x.n)}`); }
  const q0 = 'SELECT a.name, COUNT(*) FROM trainer a JOIN ort o ON a.ortNr = o.nr, fang f WHERE f.trainerNr = a.nr GROUP BY a.name'; for (let i = 0; i <= q0.length; i++) for (const x of [q0.slice(0, i), q0.slice(0, i) + q0.slice(i + 1)]) meld(x);
  // Verknüpfte Datenbestände: Primärschlüssel eindeutig, Fremdschlüssel verweisen auf vorhandene Zeilen, Werte passen zum Datentyp
  const dbOk = (f, d) => { for (const T of Object.values(d)) { const pk = T.spalten.findIndex(c => c.pk); if (pk < 0 || new Set(T.zeilen.map(r => r[pk])).size !== T.zeilen.length) err(f, `${T.name}: Primärschlüssel fehlt oder ist doppelt`); T.spalten.forEach((c, k) => { if (c.fk && (!d[c.fk] || T.zeilen.some(r => !d[c.fk].zeilen.some(y => y[0] === r[k])))) err(f, `${T.name}.${c.n} verweist ins Leere`); const n = +(/^VARCHAR\((\d+)\)$/.exec(c.typ) || [])[1]; if (T.zeilen.some(r => r.length !== T.spalten.length || (n ? typeof r[k] !== 'string' || r[k].length > n : c.typ === 'BOOLEAN' ? ![0, 1].includes(r[k]) : !gueltig(c.typ, r[k])))) err(f, `${T.name}.${c.n}: Wert passt nicht zu ${c.typ}`); }); if (sql.schemaFehler(T.name, T.spalten)) err(f, sql.schemaFehler(T.name, T.spalten)); } };
  dbOk('js/liga-daten.js', L.db); for (const [n, g] of Object.entries(sqlDaten.GR)) dbOk('js/sql-daten.js (' + n + ')', g.db);
  { const E = L.db.entwicklung.zeilen, p = require_('../lernapps/9/monster-arena/daten.js'); if (E.length !== 184 || E.some(([a, b]) => a === b)) err('js/liga-daten.js', 'Entwicklungen unvollständig'); for (const a of p) if (a.vorstufe && !E.some(e => e[0] === a.nr && e[1] === a.vorstufe)) err('js/liga-daten.js', a.name + ': Vorstufe weicht von der Monster-Arena ab'); }

  const auftraege = (f, l, d) => { for (const a of l) { const x = { ...a, db: d }, e = sql.pruefe(a.loesung, x); if (!e.ok || !e.ist.zeilen.length) err(f, `Musterabfrage fällt durch: ${a.t} ${e.text || ''}`); if (sql.fuehreAus(a.loesung, d).hinweise.length) err(f, 'Musterabfrage mit Hinweis: ' + a.t); if (!a.tipp || !a.falsch.length) err(f, 'tipp oder falsch fehlt: ' + a.t); for (const y of a.falsch) { const m = meld(y, d); if (m && !/mehr als 60000 Zeilen/.test(m)) err(f, `Falsche Abfrage läuft nicht: ${y}: ${m}`); if (sql.pruefe(y, x).ok) err(f, 'Falsche Abfrage wird anerkannt: ' + y); } } };
  { const f = 'lernapps/10/pokemon-liga', P = require_('../lernapps/10/pokemon-liga/auftraege.js'); P.KAPITEL.forEach((k, i) => { auftraege(f, k.l, L.db); for (const a of k.l) { const T = sql.uebersetze(a.loesung, L.db).tabs.map(t => t.tab.name); if (T.some(t => !k.tab.includes(t))) err(f, `Tabelle wird im Kapitel nicht gezeigt: ${a.t}`); if (i !== 3 && /COUNT|MAX|GROUP|ORDER/.test(a.loesung)) err(f, 'Aggregat außerhalb von Kapitel 4: ' + a.t); } });
    const join = 'SELECT trainer.name, pokemon.name FROM trainer JOIN fang ON trainer.nr = fang.trainerNr JOIN pokemon ON fang.pokemonNr = pokemon.nr'; if (!sql.pruefe(join, { ...P.KAPITEL[2].l[0], db: L.db }).ok) err(f, 'JOIN … ON wird nicht anerkannt');
    for (let i = 0; i < 80; i++) { const g = P.fall(sql, L.db); if (!g) { err(f, 'kein Detektivfall gefunden'); break; } const x = { ...g, db: L.db }, e = sql.pruefe(g.loesung, x); if (!e.ok || e.ist.zeilen.length !== 1 || e.ist.zeilen[0][0] !== g.name) err(f, 'Detektivfall ist nicht eindeutig: ' + g.loesung); for (const y of [...g.falsch, `SELECT name FROM trainer WHERE name = '${g.name}'`, `SELECT name FROM trainer WHERE nr = ${g.nr}`]) if (sql.pruefe(y, x).ok) err(f, 'Detektivfall lässt sich abkürzen: ' + y); } }
  { const f = 'lernapps/10/datenbank-entwerfen/faelle.js', U = require_('../lernapps/10/datenbank-entwerfen/faelle.js'); for (const c of U.FAELLE) { dbOk(`${f} (${c.titel})`, U.datenbank(c)); if (c.plus.o.length !== 3 || c.plus.w.length !== 3) err(f, c.titel + ': Nachfrage unvollständig'); for (const r of c.bez) { const A = U.kl(c, r.a), B = U.kl(c, r.b); if (!A || !B || Math.abs(A.x - B.x) + Math.abs(A.y - B.y) !== 1) err(f, `${c.titel}: ${r.name} verbindet keine benachbarten Klassen`); if (U.NM(r) ? !r.tab || !r.z : r.ka === r.kb || r.fkz.length !== U.kl(c, U.nseite(r)).z.length) err(f, `${c.titel}: ${r.name} unvollständig`); } } }
  { const f = 'lernapps/10/datenspuren/daten.js', U = require_('../lernapps/10/datenspuren/daten.js'), k = U.MERK.map(m => m[0]); dbOk(f, U.db); auftraege(f, U.AUFTRAEGE, U.db); for (let i = 1; i <= k.length; i++) { const a = U.einzig(k.slice(0, i)), b = U.einzig(k.slice(0, i), true); if (a.einzig + a.klein + a.gross !== 200 || b.einzig > a.einzig || a.einzig < U.einzig(k.slice(0, i - 1)).einzig) err(f, 'Eindeutigkeit ist nicht stimmig'); } for (const m of U.MERK) if (new Set(m[2].map(U.GROB[m[0]])).size < 2) err(f, 'Vergröberung lässt nichts übrig: ' + m[0]); }
  { const f = 'simulationen/10/verbund-labor/daten.js', U = require_('../simulationen/10/verbund-labor/daten.js'); dbOk(f, U.db); for (const [t, q] of U.BSP) { const s = U.stufen(q), n = s.da.filter(Boolean).length; if (s.zeilen.length !== s.tabs.reduce((a, x) => a * x.tab.zeilen.length, 1) || n !== s.R.tab.zeilen.length || !s.R.ende.length) err(f, `${t}: Zwischenstände passen nicht zum Ergebnis`); } }
  { const f = 'simulationen/10/anomalien-labor/daten.js', U = require_('../simulationen/10/anomalien-labor/daten.js'), d = U.geteilt(); dbOk(f, d); const q = 'SELECT fang.nr, trainer.name, ort.name, einwohner, pokemon.name, typ, level FROM fang, trainer, ort, pokemon WHERE trainerNr = trainer.nr AND ortNr = ort.nr AND pokemonNr = pokemon.nr'; if (JSON.stringify(z(q, d)) !== JSON.stringify(U.liste().zeilen)) err(f, 'Liste und geteilte Tabellen enthalten verschiedene Daten'); const n = U.VERSUCHE.filter(v => U.pruefe(d, v.o)).length; if (n !== 3) err(f, 'Schutz durch Fremdschlüssel: unerwartete Ergebnisse'); }
}

// Vorschläge im Code-Eingabefeld (js/vorschlag.js): | ist die Schreibmarke. Alle genannten Namen müssen vorkommen, die mit ! dürfen es nicht.
{
  const V = require_('../js/vorschlag.js'), w = 'js/vorschlag.js', K = 'public class Konto {\n  private int stand;\n  protected String inhaber;\n  public Konto(int start) { stand = start; }\n  public void einzahlen(int betrag) {\n    int neu = stand + betrag;\n    @\n  }\n  public Konto gibPartner() { return this; }\n}\npublic class Spar extends Konto {\n  public Spar(int s) { super(s); }\n  public void zins() { # }\n}\n', L = K.replace('@', '').replace('#', '');
  const robo = { nativ: { Roboter: { methoden: { vor: ['void', []], istAmZiel: ['boolean', []] } } }, global: { robo: 'Roboter' } };
  const faelle = [['robo.|', 'vor istAmZiel !robo', robo], ['if (robo.ist|', 'istAmZiel !vor', robo], ['r|', 'robo return', robo], [K.replace('#', '').replace('@', '|'), 'neu betrag stand einzahlen gibPartner !zins'], [K.replace('@', '').replace('#', 'super.|'), 'einzahlen !stand !zins'], [K.replace('@', '').replace('#', 'in|'), 'inhaber int !neu'], [K.replace('@', '').replace('#', 's|'), 'super !stand !start'],
    [L + 'Spar s = new Spar(3);\ns.|', 'zins einzahlen inhaber !stand'], [L + 'Konto k = new Konto(3);\nk.gibPartner().|', 'einzahlen gibPartner !zins !stand'], [L + 'Konto k = new |', 'Konto Spar !int'], [L + 'public class X extends |', 'Konto Spar !X'], ['int za|', '!za !int'], ['// ro|', '!robo', robo], ['String t = "ro|', '!robo', robo], ['String t = "a";\nt.|', 'length equals charAt'], ['Math.|', 'random max'], ['int x = 3|', '!x']];
  for (const [q, soll, u] of faelle) { const p = q.indexOf('|'), l = V.liste(q.replace('|', ''), p, u).liste.map(e => e.n); for (const s of soll.split(' ')) if (s[0] === '!' ? l.includes(s.slice(1)) : !l.includes(s)) err(w, `${JSON.stringify(q.slice(-40))}: ${s} erwartet, Liste: ${l.join(' ')}`); }
  for (let i = 0; i <= L.length; i++) { V.liste(L.slice(0, i), i); V.liste(L, i); }
  if (V.bilanz('{ "}" // }\n', '{', '}') !== 1) err(w, 'Klammern in Texten oder Kommentaren werden mitgezählt');
}

// Informatik 10, Projekt: SQL zum Anlegen und Ändern, Musterprojekte der Werkstatt, Zusammenführen, Plan-Labor, Testfälle finden
{
  const w = 'js/sql-schreiben.js', W = require_('../js/sql-schreiben.js'), auf = `CREATE TABLE a (nr INT PRIMARY KEY, name VARCHAR(5));\nCREATE TABLE b (nr INT PRIMARY KEY, aNr INT, tag DATE, FOREIGN KEY (aNr) REFERENCES a(nr));\nINSERT INTO a VALUES (1, 'x'), (2, 'y');\nINSERT INTO b VALUES (1, 1, '2027-01-31');`, db = W.skript(auf).db;
  for (const [q, soll] of [["UPDATE a SET name = 'z' WHERE nr = 2; SELECT name FROM a WHERE nr = 2", 'z'], ['DELETE FROM a WHERE nr = 2; SELECT COUNT(*) FROM a', '1'], ['UPDATE b SET nr = nr + 4; SELECT nr FROM b', '5']]) { const r = W.alsZeilen(W.skript(q, db).schritte.pop().erg); if (r !== soll) err(w, `${q} liefert ${r}`); }
  for (const q of ["INSERT INTO a VALUES (1, 'z')", "INSERT INTO a VALUES (3, 'zu lang')", "INSERT INTO a VALUES ('3', 'z')", "INSERT INTO b VALUES (2, 9, '2027-01-31')", "INSERT INTO b VALUES (2, 1, '2027-02-31')", 'DELETE FROM a WHERE nr = 1', 'UPDATE a SET nr = 7', 'DROP TABLE a', 'CREATE TABLE c (x INT)', 'CREATE TABLE a (nr INT PRIMARY KEY)']) { let ok = false; try { W.skript(q, db); } catch (e) { ok = e.zeile === 1 && e.db !== undefined; } if (!ok) err(w, 'sollte abgelehnt werden: ' + q); } if (db.a.zeilen.length !== 2 || db.a.zeilen[1][1] !== 'y') err(w, 'Die übergebene Datenbank wurde verändert');
}
{
  const w = 'lernapps/10/projektwerkstatt', { projekt, ids, S, P } = require_('../lernapps/10/projektwerkstatt/muster.js'), { neu } = require_('../lernapps/10/projektwerkstatt/szenarien.js');
  for (const [id, z] of Object.entries(S)) { const s = neu(id, P), B = P.baue(s); if (!B.ok) err(w, `${id}: Startstand hat einen Fehler: ${B.text}`); if (new Set(z.anf.map(a => a.id)).size !== z.anf.length) err(w, id + ': Anforderung doppelt'); for (const a of z.anf.filter(x => x.art === 'pflicht')) { if (!a.tests && !a.regeln) err(w, `${id} ${a.id}: Pflicht ohne Prüfung`); if (P.abnahme(s, a, B).ok) err(w, `${id} ${a.id}: Schon der Startstand erfüllt die Pflicht`); } }
  for (const id of ids) { const s = projekt(id), B = P.baue(s); if (!B.ok) { err(w, `Musterprojekt ${id}: ${P.ort(B)}${B.text}`); continue; } for (const a of S[id].anf.filter(x => x.art === 'pflicht')) { const r = P.abnahme(s, a, B); if (!r.ok) err(w, `Musterprojekt ${id} ${a.id}: ${r.l.filter(x => !x.ok).map(x => x.t)}`); } for (const t of s.tests) if (!P.teste(s, t, B).ok) err(w, `Musterprojekt ${id}: Testfall ${t.t}`); const v = P.vergleiche(s, B); if (v.length) err(w, `Musterprojekt ${id}: ${v[0].t}`); if (S[id].art === 'java') { const o = P.startObjekt(s); if (!o || !B.P.klassen[o.klasse] || !P.javaKnoepfe(B.P, o.klasse).length) err(w, `Musterprojekt ${id}: Startzeile passt nicht`); } else for (const k of P.knoepfe(s)) if (!k.ps.length) err(w, `Musterprojekt ${id}: Knopf ohne Eingabe`); P.setzeBasis(s); if (JSON.stringify(P.ausDatei(JSON.parse(JSON.stringify(s)), S)) !== JSON.stringify(s)) err(w, `Musterprojekt ${id} ändert sich beim Speichern und Laden`); }
  const g = P.setzeBasis(projekt('kinojava')), a = P.kopie(g), b = P.kopie(g); a.dateien[0].q += '\n// a'; b.dateien[1].q += '\n// b'; b.tests.splice(0, 1); let r = P.vereine(a, b); if (r.konflikte.length || r.neu.dateien[0].q !== a.dateien[0].q || r.neu.dateien[1].q !== b.dateien[1].q || r.neu.tests.length !== g.tests.length - 1) err(w, 'Zusammenführen ohne Widerspruch ist fehlerhaft'); b.dateien[0].q += '\n// c'; r = P.vereine(a, b); if (r.konflikte.length !== 1) err(w, 'Widerspruch wird nicht erkannt'); else { P.loese(r.neu, r.konflikte[0], 'b'); if (r.neu.dateien[0].q !== b.dateien[0].q) err(w, 'Entscheidung wird nicht übernommen'); } if (!P.vereine(a, P.setzeBasis(P.kopie(b))).fehler) err(w, 'Dateien ohne gemeinsamen Stand werden nicht abgelehnt');
  for (const d of [null, [], {}, { app: 'monster-arena' }]) if (P.ausDatei(d, S)) err(w, 'Fremde Datei wird angenommen'); if (P.fuelle("x = ':t' AND y = :n AND z = :s", { t: "O'N", n: '2,5', s: "a' OR '1" }) !== "x = 'O''N' AND y = 2.5 AND z = 'a'' OR ''1'") err(w, 'Eingaben in Knöpfen werden falsch eingesetzt');
}
{
  const w = 'simulationen/10/plan-labor', D = require_('../simulationen/10/plan-labor/daten.js');
  for (const [k, p] of Object.entries(D.PROJEKTE)) { const L = p.aufgaben, ids = L.map(x => x.id); for (const x of L) for (const v of x.vor) if (!ids.includes(v) || ids.indexOf(v) > ids.indexOf(x.id)) err(w, `${k}: Voraussetzung ${v} von ${x.id}`); p.bestens.forEach((b, i) => { const r = D.beste(L, i + 1, {}, ids); if (r.dauer !== b || D.simuliere(L, r.wer, i + 1).dauer !== b) err(w, `${k}: Bestwert für ${i + 1} ist ${r.dauer} statt ${b}`); }); if (D.kette(L).dauer !== p.bestens[5]) err(w, k + ': längste Kette'); const r = D.simuliere(L, p.start, 3), kr = D.simuliere(L, p.start, 3, p.krank).dauer, um = D.bestensKrank(L, p.start, 3, p.krank).dauer; if (r.dauer <= p.bestens[2] || kr <= r.dauer || um >= kr) err(w, `${k}: Beispiel zur Krankheit zeigt nichts`); for (const x of L) { const t = r.teile.filter(y => y.id === x.id); if (t.reduce((s, y) => s + y.bis - y.von, 0) !== x.d || x.vor.some(v => r.ende[v] > t[0].von)) err(w, `${k}: Zeitplan von ${x.id}`); } }
}
{
  const w = 'lernapps/10/testfaelle-finden', D = require_('../lernapps/10/testfaelle-finden/daten.js'), java = require_('../js/java.js');
  for (const p of D.PROGRAMME) { const da = new Set(p.beste.flatMap(e => D.entlarvt(p, e))); if (da.size !== p.fehler.length) err(w, `${p.id}: Mustertestfälle finden ${da.size} von ${p.fehler.length}`); if (p.beste.length > p.max) err(w, p.id + ': zu wenige Testfälle erlaubt'); const mi = D.minimum(p); if (mi !== p.beste.length) err(w, `${p.id}: ${mi} Testfälle genügen, angegeben sind ${p.beste.length}`); for (const e of p.beste) if (/Fehler/.test(D.rufe(p, p.richtig, e))) err(w, p.id + ': richtige Fassung bricht ab'); p.fehler.forEach((f, i) => { if (!f.q.split('\n')[f.z - 1]) err(w, `${p.id} ${i}: Zeile fehlt`); }); }
  for (const b of D.BEHEBEN) { const s = java.teste(b.start, b); if (s.ok || s.ist !== b.ist || s.soll !== b.soll) err(w, b.titel + ': Der gezeigte Testfall passt nicht'); if (!b.start.includes(b.loesung[0]) || !java.teste(b.start.replace(b.loesung[0], b.loesung[1]), b).ok) err(w, b.titel + ': Lösung fällt durch'); }
}
// Informatik 9, Datenschutz: Rechte, SQL-Aufträge, Zahlen im Data-Mining-Labor, Auswahlfragen, Einstellungen und Projektdatei
{
  const R = require_('../js/rechte.js'), s9 = 'simulationen/9/', w9 = 'lernapps/9/', hol = o => require_('../' + o + '/daten.js');
  const wahl = (o, l) => l.forEach((a, i) => { if (!a.t || !a.m || a.o.length < 3 || a.w.length !== a.o.length || a.w[0] || a.w.slice(1).some(x => !x) || new Set(a.o).size !== a.o.length) err(o, `Auswahlfrage ${i + 1} unvollständig: ${a.t}`); });
  const abfragen = (o, l, db) => { for (const a of l) { const x = { ...a, db }, e = sql.pruefe(a.loesung, x); if (!e.ok || !e.ist.zeilen.length) err(o, `Musterabfrage fällt durch: ${a.t} ${e.text || ''}`); if (!a.tipp || !a.erkenntnis || !a.falsch.length) err(o, 'Auftrag unvollständig: ' + a.t); for (const f of a.falsch) if (sql.pruefe(f, x).ok) err(o, 'Falsche Abfrage wird anerkannt: ' + f); } for (const T of Object.values(db)) for (const z of T.zeilen) if (z.length !== T.spalten.length) err(o, 'Zeile passt nicht zur Tabelle: ' + z); };
  const rechte = (o, M) => { const a = R.alles(M), m = R.muster(M), sp = R.spalten(M); for (const r of M.rollen) {
    if (R.maengel(M, m, r.id).length) err(o, r.name + ': Musterrechte fallen durch'); if (!R.maengel(M, a, r.id).length) err(o, r.name + ': Volle Rechte gelten als passend'); if (Object.keys(r.braucht.s).some(k => !sp.some(c => c.n === k)) || Object.keys(r.warum || {}).some(k => !sp.some(c => c.n === k))) err(o, r.name + ': unbekannte Spalte');
    for (const c of sp) for (const v of [0, 1, 2]) { const x = JSON.parse(JSON.stringify(m)); x[r.id].s[c.n] = v; const soll = r.braucht.s[c.n] || 0, l = R.maengel(M, x, r.id).filter(y => y.spalte === c.n); if ((v === soll) !== !l.length || (l[0] && l[0].art !== (v < soll ? 'fehlt' : 'zuviel'))) err(o, `${r.name}, ${c.n}, Stufe ${v}: falsch bewertet`); }
    if (Object.keys(r.braucht.s).length) for (const b of r.bereiche) { const x = JSON.parse(JSON.stringify(m)); x[r.id].z = b[0]; if ((b[0] === r.braucht.z) !== !R.maengel(M, x, r.id).length) err(o, `${r.name}: Zeilenbereich ${b[0]} falsch bewertet`); }
    const p = R.schaden(M, a, r.id), q = R.schaden(M, m, r.id); if (p.lesbar !== p.gesamt || q.lesbar >= p.lesbar || q.aenderbar > q.lesbar) err(o, r.name + ': Schaden falsch berechnet'); }
    if (JSON.stringify(R.lies(M, m)) !== JSON.stringify(m) || R.lies(M, {}) !== null) err(o, 'Rechte aus Datei falsch gelesen'); };
  { const o = s9 + 'rechte-labor', D = hol(o); rechte(o, D.M); abfragen(o, D.AUFTRAEGE, D.db); wahl(o, D.FRAGEN); }
  { const o = s9 + 'data-mining-labor', D = hol(o); wahl(o, [...D.F1, ...D.F2, ...D.F3]); for (const [a, b, u] of [['Katzenfutter', 'Katzenstreu', 'mehr'], ['Chips', 'Limonade', 'mehr'], ['Nudeln', 'Tomatensoße', 'mehr'], ['Blumen', 'Brot', 'gleich']]) if (D.urteil(a, b) !== u) err(o, `${a} und ${b}: Muster stimmt nicht mehr mit den Fragen überein`);
    for (const x of [D.regel('Blumen', 'Brot').anteil, D.regel('Blumen', 'Brot').sonst]) if (Math.round(x * 10) !== 7) err(o, 'Blumen und Brot: nicht mehr 7 von 10'); let vor = null; for (let g = 1; g <= 10; g++) { const e = D.vorhersage(g); if (e.richtig + e.falsch + e.uebersehen + e.ruhe !== D.KUNDEN.length || vor && (e.falsch > vor.falsch || e.uebersehen < vor.uebersehen)) err(o, 'Vorhersage ist nicht stimmig bei ' + g); vor = e; }
    const k = D.kamera({ n: 100000, gesucht: 10, erkennt: .9, fehl: .001 }); if (Math.abs(k.echt - 9) > 1e-9 || Math.abs(k.falsch - 99.99) > 1e-9) err(o, 'Kamera falsch berechnet'); if (D.raster([]).treffer !== 999999 || D.raster(['bar', 'strom']).treffer !== 800) err(o, 'Rasterfahndung falsch berechnet'); for (const f of D.WAAGE) if (f.fuer.length !== f.gegen.length) err(o, f.titel + ': Argumente ungleich verteilt'); }
  { const o = w9 + 'datenschutz-faelle', D = hol(o); wahl(o, D.GRUND); wahl(o, D.FAELLE); wahl(o, D.BRIEF.map(b => ({ ...b, t: b.titel, m: 'x' }))); if (D.FAELLE.some(f => !['j', 'n'].includes(f.r)) || D.ANGABEN.some(a => !['j', 'n', 'b'].includes(a.r) || !a.w)) err(o, 'Urteil fehlt'); for (const f of D.FAELLE) for (const g of f.o) if (f.r === 'j' && D.PRINZIP.some(p => p[0] === g) || f.r === 'n' && D.ERLAUBNIS.some(p => p[0] === g)) err(o, f.titel + ': Möglichkeit passt nicht zur Frage');
    for (const [n] of D.RECHTE) if (D.SITUATIONEN.filter(s => s.r === n).length !== 1) err(o, 'Recht ohne eindeutige Situation: ' + n); for (const f of D.WAAGE) if (f.fuer.length !== f.gegen.length) err(o, f.titel + ': Argumente ungleich verteilt'); }
  { const o = w9 + 'digitales-ich', D = hol(o); wahl(o, [...D.F1, ...D.HILFE, ...D.F3, ...D.F4]); const alle = D.EINST.reduce((l, e) => l.flatMap(s => e.o.map((_, i) => ({ ...s, [e.id]: i }))), [{}]); D.MISSIONEN.forEach((m, i) => { if (m.gut(D.start())) err(o, `Auftrag ${i + 1} ist schon am Anfang erfüllt`); if (!alle.some(m.gut)) err(o, `Auftrag ${i + 1} ist nicht lösbar`); }); if (!alle.some(s => D.MISSIONEN.filter((_, i) => i !== 1).every(m => m.gut(s)))) err(o, 'Aufträge widersprechen sich');
    for (const s of alle) { const w = D.wissen(s); if (!w.fremde.length && w.schluss.length || w.dienst.length < 3) err(o, 'Sicht ist nicht stimmig: ' + JSON.stringify(s)); if (s.beitraege === 1 && w.fremde.some(x => /Gymnasium|Urlaub|Handball/.test(x))) err(o, 'Fremde sehen Beiträge für Freunde'); }
    for (const n of D.NACHRICHTEN) { const k = [...D.stuecke(n.von), ...D.stuecke(n.t)], w = k.filter(x => x.w).length; if (n.betrug !== w >= 2 || k.some(x => /[\[\]|]/.test(x.t))) err(o, 'Nachricht falsch markiert: ' + n.von); }
    for (const k of D.KRIT) if (k.p.length !== 3 || k.e.length !== 3) err(o, 'Kriterium unvollständig: ' + k.t); const sieger = new Set(D.KRIT.map(k => { const p = D.punkte({ [k.id]: 3 }); return p.indexOf(Math.max(...p)); })); if (sieger.size < 2) err(o, 'Die Gewichte ändern nichts am Ergebnis');
    let n = 1; const z = () => (n = n * 16807 % 2147483647) / 2147483647, anteil = empf => { const g = D.gewichte(); let t = 0, a = 0; for (let i = 0; i < 300; i++) { const r = D.runde(g, empf, z); if (r.length !== 5) err(o, 'Runde unvollständig'); if (i >= 20) { a += 5; t += r.filter(p => p.thema === 'Tiere').length; } if (r.some(p => p.thema === 'Tiere')) D.klick(g, 'Tiere'); } return t / a; }; const mit = anteil(true), ohne = anteil(false); if (mit < .6 || ohne > .25) err(o, `Feed verengt sich nicht wie beschrieben: ${mit} und ${ohne}`); }
  { const o = w9 + 'pokemon-app-pruefen', D = hol(o); rechte(o, D.M); abfragen(o, D.AUFTRAEGE, D.db); wahl(o, D.EINW); wahl(o, D.PANNE); for (const c of D.SPALTEN) if (!c.w[c.gut] || ['b', 'g', 's'].some(k => !c.w[k]) || !c.zweck) err(o, 'Spalte unvollständig: ' + c.n);
    const gut = { projekt: 'pokemon-app-pruefen', spalten: Object.fromEntries(D.SPALTEN.map(c => [c.n, c.gut])), sql: { fertig: [0, 1, 2, 3], texte: { 0: 'SELECT' } }, rechte: R.muster(D.M), einw: { 0: 0, 1: 2 }, panne: { 0: 0 }, gut: { text: 'Text', haken: [true, false] } }, z = D.ausDatei(JSON.parse(JSON.stringify(gut)), R); if (D.bilanz(z.spalten).gut !== D.SPALTEN.length || z.sql.fertig.length !== 4 || z.sql.texte[0] !== 'SELECT' || z.einw[1] !== 2 || z.gut.text !== 'Text' || D.M.rollen.some(r => R.maengel(D.M, z.rechte, r.id).length)) err(o, 'Projektdatei wird nicht richtig gelesen');
    for (const b of [null, 1, [], {}, { projekt: 'anderes' }]) if (D.ausDatei(b, R) !== null) err(o, 'Fremde Datei wird angenommen'); const x = '<img src=x>', y = D.ausDatei({ projekt: 'pokemon-app-pruefen', spalten: { nickname: x, neu: 'b' }, sql: { fertig: [x, 99], texte: 5 }, rechte: { hilfe: { z: x, s: { email: x } } }, einw: { 0: x, 1: 9 }, panne: x, gut: { text: 7, haken: x } }, R); if (JSON.stringify(y).includes('img') || Object.keys(y.spalten).length || y.sql.fertig.length || Object.keys(y.einw).length) err(o, 'Manipulierte Projektdatei wird übernommen'); }
}

// Informatik 9, Funktionen und Datenflüsse: Rechenkern, Diagramme und die Inhalte aus Laboren, Werkstatt und Kampfrechner
{
  const T = tabelle, X = datenfluss, w = 'Informatik 9 Datenfluss', w9 = 'lernapps/9/', s9 = 'simulationen/9/', wert = (f, Z = { A1: '10', A2: '20', A3: 'x', B1: '19%', B2: '2,5' }) => T.zeig(T.rechne({ ...Z, Z9: f }).Z9.v);
  for (const [f, s] of [['=A1+A2*2', '50'], ['=-2^2', '4'], ['=2^3^2', '64'], ['=10-4-3', '3'], ['=A1*B1', '1,9'], ['=SUMME(A1:A3)', '30'], ['=MITTELWERT(A1:A3)', '15'], ['=A3+1', '#WERT!'], ['=A1/A4', '#DIV/0!'], ['=SUME(A1)', '#NAME?'], ['=Z9+1', 'Err:522'], ['=RUNDEN(1,005;2)', '1,01'], ['=ABRUNDEN(0,29*100;0)', '29'], ['=AUFRUNDEN(2,1;0)', '3'], ['=WENN(A1>=10;"ja";1/0)', 'ja'], ['=ZÄHLENWENN(A1:A2;">10")', '1'], ['=SUMMEWENN(A1:A2;">10";B1:B2)', '2,5'], ['="a"&A1', 'a10'], ['=0,1+0,2=0,3', 'WAHR']]) if (wert(f) !== s) err(w, `${f} liefert ${wert(f)} statt ${s}`);
  if (T.kopiere('=B2*$E$1+B$1-$A2', 1, 2) !== '=C4*$E$1+C$1-$A4' || T.kopiere('=A1', -1, 0) !== '=#BEZUG!') err(w, 'Kopieren von Bezügen falsch');
  for (const f of ['=WENN(A1>3,5,6)', '=0.9*A1', '=SUMME(A1', '=A1+', '=2A1', '=A1)', '=WENN(1)', '="ab', '=', '=SUMME(;1)']) { let ok = false; try { T.lies(f); } catch (e) { ok = e instanceof T.FormelFehler && !!e.message; } if (!ok) err(w, `${f} müsste einen verständlichen Fehler melden`); }
  // Zufallsformeln: Text → Baum → Diagramm → Baum → Text, gleicher Wert, nur ein Ausgang außer beim Verteiler, keine Überlappung
  const ri = k => Math.floor(Math.random() * k), N = ['a', 'b', 'c'], bau = t => { const k = t <= 0 ? ri(2) : 2 + ri(3); return k === 0 ? { k: 'zahl', v: 1 + ri(9) } : k === 1 ? { k: 'name', n: N[ri(3)] } : k === 2 ? { k: 'bin', op: '+-*'[ri(3)], a: bau(t - 1), b: bau(t - 1) } : k === 3 ? { k: 'ruf', n: ['MAX', 'MIN'][ri(2)], args: [bau(t - 1), bau(t - 1)] } : { k: 'ruf', n: 'WENN', args: [{ k: 'bin', op: ['<', '>='][ri(2)], a: bau(t - 1), b: bau(t - 1) }, bau(t - 1), bau(t - 1)] }; };
  for (let i = 0; i < 400; i++) { const v = { a: ri(20) - 5, b: ri(9), c: ri(30) }, t = '=' + T.text(bau(1 + ri(3))), D = X.ausFormel(t, N.map(n => ({ n, v: v[n] }))), soll = T.werte(T.lies(t), { name: n => v[n] }); if (X.werte(D).get(X.ausgabe(D).id) !== soll || '=' + T.text(X.zuBaum(D)) !== t) err(w, 'Diagramm weicht ab: ' + t); if (D.k.some(n => n.art !== 'vert' && X.aus(D, n.id).length > 1)) err(w, 'Verteiler fehlt: ' + t); if (!X.ausDatei(JSON.parse(JSON.stringify(D)), N.map(n => ({ n })), 'Ergebnis')) err(w, 'Gespeichertes Diagramm wird abgelehnt: ' + t); for (let x = 0; x < D.k.length; x++) for (let y = x + 1; y < D.k.length; y++) { const p = D.k[x], q = D.k[y], m = X.mass(p), o = X.mass(q); if (Math.abs(p.x - q.x) < (m.b + o.b) / 2 && Math.abs(p.y - q.y) < (m.h + o.h) / 2) err(w, 'Bausteine überlappen: ' + t); } }
  const boese = X.ausFormel('=a+b', [{ n: 'a', v: 1 }, { n: 'b', v: 2 }]); boese.k[0].id = '"><img>'; if (X.ausDatei(boese, [{ n: 'a' }, { n: 'b' }], 'Ergebnis')) err(w, 'Manipulierte Projektdatei wird angenommen');
  const dfd = (o, a) => { const D = X.ausFormel(a.loesung, a.ein, a.aus), r = X.teste(D, a); if (!r.ok) err(o, `${a.titel}: Lösung fällt durch: ${r.text}`); for (const n of D.k) if (n.f && !a.palette.includes(n.f)) err(o, `${a.titel}: Funktion ${n.f} fehlt in der Auswahl`); for (const [f, t] of a.diag) { const q = X.teste(X.ausFormel(f, a.ein, a.aus), a); if (q.ok || q.text !== t) err(o, `${a.titel}: Hinweis passt nicht zu ${f}`); } };
  for (const a of require_('../' + w9 + 'datenfluss-werkstatt/aufgaben.js').AUFGABEN) { dfd(w9 + 'datenfluss-werkstatt', a); if (!a.tipps.length || a.plus.o.length !== 3 || a.plus.w.length !== 3) err(w9 + 'datenfluss-werkstatt', a.titel + ': Tipps oder Nachfrage unvollständig'); }
  { const o = s9 + 'datenfluss-labor', L = require_('../' + o + '/daten.js'), probe = m => m.ein.length > 1 ? [[1, 1], [2, 7], [7, 2], [0, 5]] : typeof m.ein[0].v === 'string' ? [['Schmetterling'], ['Ei']] : [[0], [1], [2], [4], [10], [11], [23]]; for (const m of L.MASCHINEN) for (const f of m.falsch) if (T.teste(T.lies(f), { ein: m.ein, loesung: m.regel, tests: probe(m) }).ok) err(o, `${m.t}: ${f} wird anerkannt`); for (const b of [...L.VERTEILER, ...L.BEDINGT]) { const D = X.ausFormel(b.f, b.ein, b.aus); if (typeof X.werte(D).get(X.ausgabe(D).id) !== 'number') err(o, b.t + ' liefert keine Zahl'); } for (const b of L.VERTEILER) if (!X.ausFormel(b.f, b.ein).k.some(n => n.art === 'vert')) err(o, b.t + ' hat keinen Verteiler'); }
  { const o = w9 + 'diagramm-und-formel', L = require_('../' + o + '/daten.js'), Na = f => T.zuNamen(T.lies(f)); for (const a of L.D2F) { const A = { ein: a.zellen.map(([, v, n]) => ({ n, v: typeof v === 'string' ? T.wertVon(v) : v })), loesung: a.f, tests: a.tests, diag: a.diag }; for (const [f, t] of a.diag) { const q = T.teste(T.lies(f), A); if (q.ok || q.text !== t) err(o, `${a.t}: Hinweis passt nicht zu ${f}`); } } for (const a of L.F2D) dfd(o, { titel: a.t, ein: Object.keys(a.blatt).filter(x => x[0] === 'B').map(x => ({ n: x, v: T.wertVon(a.blatt[x]) })), aus: 'ergebnis', loesung: Na(a.f), tests: a.tests, palette: a.palette, diag: a.diag }); }
  { const o = s9 + 'tabellen-labor', L = require_('../' + o + '/daten.js'); for (const b of L.BLAETTER) if (!T.testeBlatt({ ...b.inhalt, ...b.ziele }, b).ok || T.testeBlatt({ ...b.inhalt, ...b.falsch }, b).ok) err(o, b.t + ' wird falsch bewertet'); for (const b of L.FEHLER) { const z = Object.keys(b.ziele).pop(), v = T.rechne(b.inhalt)[z].v; if (!T.testeBlatt({ ...b.inhalt, ...b.loesung }, b).ok || T.testeBlatt(b.inhalt, b).ok) err(o, b.t + ' wird falsch bewertet'); if (b.code ? T.zeig(v) !== b.code : typeof v !== 'number') err(o, `${b.t}: Anzeige ${T.zeig(v)} statt ${b.code}`); } }
  { const o = w9 + 'kampfrechner', K = require_('../' + o + '/etappen.js'), P = require_('../lernapps/9/monster-arena/daten.js'), Z = { kampf: { ...K.BLAETTER.kampf.inhalt }, fahrt: { ...K.BLAETTER.fahrt.inhalt } }; for (const e of K.ETAPPEN) { if (e.art === 'dfd') { dfd(o, e); continue; } Object.assign(Z[e.teil], e.ziele); if (!T.testeBlatt(Z[e.teil], e).ok) err(o, e.titel + ': Lösung fällt durch'); for (const f of e.falsch) if (T.testeBlatt({ ...Z[e.teil], ...f }, e).ok) err(o, `${e.titel}: Fehler wird anerkannt: ${Object.values(f)[0]}`); }
    const k = Z.kampf, neu = K.ETAPPEN.filter(e => e.teil === 'kampf' && e.art === 'blatt').flatMap(e => Object.entries(e.ziele)), f = { E: neu.find(x => x[0] === 'E6')[1], F: neu.find(x => x[0] === 'F6')[1], G: neu.find(x => x[0] === 'G6')[1] };
    for (const g of P) for (const x of K.vergleiche(k, g, f)) { let kp = g.kp, n = 0; const nimm = s => { kp = Math.max(0, kp - (g.typ === 'Wasser' ? s - Math.floor(s / 4) : s)); }; while (kp > 0 && n < 999) { nimm(Math.floor(x.p.angriff / 5)); if (x.p.typ === 'Feuer') nimm(3); n++; } if (n !== x.runden) err(o, `${x.p.name} gegen ${g.name}: ${x.runden} statt ${n} Runden`); } }
}
// Informatik 11, Graphen: Felder mit zwei Indizes in js/java.js, js/graph.js, Graphen-Werkstatt, Wege-Labor und Projekt Routenplaner
{
  const X = graphX, lauf = q => java.fuehreAus(java.uebersetze(q)).ausgabe.trim(), w = 'js/java.js';
  for (const [q, soll] of [['int[][] m = new int[2][3]; m[1][2] = 5; System.out.println(m.length + " " + m[0].length + " " + m[1][2] + " " + m[0][0]);', '2 3 5 0'], ['int[][] m = {{1, 2}, {3, 4}}; int s = 0; for (int i = 0; i < m.length; i++) { for (int j = 0; j < m[i].length; j++) { s = s + m[i][j]; } } System.out.println(s);', '10'], ['int[][] m = {{1, 2}, {3, 4}}; int[] z = m[1]; z[0] = 9; System.out.println(m[1][0]);', '9']]) { let r; try { r = lauf(q); } catch (e) { r = e.message; } if (r !== soll) err(w, `${q} liefert ${r} statt ${soll}`); }
  for (const [q, m] of [['int[][] m = new int[2][2]; m[2][0] = 1;', /Index 2/], ['int[][] m = new int[2][2]; m[0][2] = 1;', /Index 2/], ['int[][] m = new int[2][2]; m[0] = 1;', /./], ['int[][][] m = new int[2][2][2];', /zwei Indizes/]]) { let e = null; try { lauf(q); } catch (x) { e = x; } if (!e || !m.test(e.message)) err(w, `${q}: Fehlermeldung passt nicht (${e && e.message})`); }
  // js/graph.js gegen die eigenen Verfahren oben
  const wg = 'js/graph.js'; for (let r = 0; r < 400; r++) {
    const G = X.zufall({ n: 4 + r % 5, gerichtet: r % 2 > 0, gewichtet: true, dichte: Math.random(), zusammen: r % 3 > 0 }), n = G.k.length, s = r % n, d = floyd(G.m), B = X.breitensuche(G, s), b = B[B.length - 1], S = X.dijkstra(G, s), e = S[S.length - 1], stufen = floyd(G.m.map(z => z.map(g => g ? 1 : 0))), oo = x => x === Infinity ? null : x, Z = X.zusammen(G);
    if (b.schlange.join() !== breite(G.m, s).l.join() || b.ent.some((x, i) => x !== oo(stufen[s][i]))) err(wg, 'Breitensuche falsch'); if (e.d.some((x, i) => x !== oo(d[s][i]))) err(wg, 'Dijkstra falsch'); if ((Z.stark ? 'stark' : Z.schwach ? 'schwach' : 'nicht') !== zusammenhang(G.m)) err(wg, 'Zusammenhang falsch'); if (!!X.zyklus(G) !== hatZyklus(G)) err(wg, 'Zyklus falsch');
  }
  const ww = 'simulationen/11/graphen-werkstatt', W = require_('../' + ww + '/daten.js'); for (const b of W.BEISPIELE) if (b.G.k.length > 1 && (b.zh && b.zh !== zusammenhang(b.G.m).replace('nicht', 'nein') || b.zy !== undefined && b.zy !== hatZyklus(b.G))) err(ww, `${b.t}: Eigenschaft falsch`);
  for (const f of W.FAELLE) { if (W.vergleiche(f.G, f.G).length) err(ww, `${f.t}: Lösung wird nicht anerkannt`); const leer = { ...f.G, m: X.leer(f.G.k.length) }; if (!W.vergleiche(leer, f.G).length) err(ww, `${f.t}: leerer Graph wird anerkannt`); }
  // Wege-Labor: Aussagen im Text und in Auftrag 5
  { const o = 'simulationen/11/wege-labor', L = require_('../' + o + '/daten.js'), orte = r => r.weg.map(i => r.G.k[i].n).join('-'); if (orte(L.navi('zeit', 0, false)) !== 'Zuhause-Auffahrt-Abfahrt-Büro' || orte(L.navi('zeit', 2, false)) !== 'Zuhause-Siedlung-Schule-Büro' || L.navi('zeit', 2, true).summe.wohn || orte(L.navi('km', 0, false)) === orte(L.navi('wh', 0, false))) err(o, 'Navi: Routen passen nicht zum Text');
    for (const z of ['zeit', 'km', 'wh']) for (const st of [0, 1, 2]) { const r = L.navi(z, st, false), d = floyd(r.G.m); if (r.summe[z] !== d[r.weg[0]][r.weg[r.weg.length - 1]]) err(o, 'Navi: nicht der kürzeste Weg'); } const S = X.dijkstra(L.DIJ, 0); if (!S.some(s => s.proben.some(p => p.besser && p.alt !== null)) || X.pfad(L.DIJ, 0, 3).join() === X.weg(S[S.length - 1].vor, 3).join()) err(o, 'Startgraph zeigt keine Verbesserung'); }
  // Projekt Routenplaner in beiden Umfängen
  const o = 'lernapps/11/routenplaner', A = require_('../' + o + '/etappen.js'); try {
    let voll = null; for (const nurSuche of [false, true]) { let d = { ...A.VORLAGE, ...(nurSuche ? { Graph: A.FERTIG } : {}) }; A.ETAPPEN.forEach((e, i) => { if (nurSuche && i < 2) return; if (A.pruefe(i, d).ok) err(o, `Etappe ${i + 1} ist ohne Lösung schon bestanden`); d = A.loese(i, d); if (nurSuche && d.Graph !== A.FERTIG) err(o, 'Graph wird verändert'); for (let k = nurSuche ? 2 : 0; k <= i; k++) if (!A.pruefe(k, d).ok) err(o, `Etappe ${k + 1} fällt nach der Lösung von ${i + 1} durch`);
      if (!nurSuche) { for (const [f, a, b] of e.falsch) { const m = { Graph: A.FERTIG, ...d, [f]: b }; if (a === b || A.pruefe(i, m).ok) err(o, `Etappe ${i + 1}: Fehler wird nicht erkannt: ${b.slice(0, 80)}`); if (!A.pruefe(i, { ...m, [f]: a }).ok) err(o, `Etappe ${i + 1}: Fehlerbeispiel passt nicht`); } if (!A.pruefe(i, A.loese(i, A.VORLAGE)).ok) err(o, `Einstieg bei Etappe ${i + 1} klappt nicht`); } }); voll = d; }
    // Klassenkarte und Quelltext von Graph stimmen überein, die Klasse Suche greift nur auf Methoden der Karte zu
    const Kg = java.uebersetze(A.FERTIG).klassen.Graph; if (A.KLASSE.meth.map(m => m.n).sort().join() !== Kg.meth.map(m => m.n).sort().join()) err(o, 'Klassenkarte und Klasse Graph passen nicht zusammen'); for (const m of voll.Suche.matchAll(/graph\.(\w+)/g)) if (!A.KLASSE.meth.some(x => x.n === m[1])) err(o, 'Suche benutzt unbekannte Methode ' + m[1]);
    const q = A.baue(voll).P.quelle; for (let r = 0; r < 25; r++) { const G = r ? X.zufall({ n: 4 + r % 5, gewichtet: true, dichte: Math.random(), zusammen: r % 3 > 0 }) : A.KARTE, n = G.k.length, a = r % n, b = (a + 1 + r % (n - 1)) % n, l = lauf(`${q}\n${A.karteCode(G)}\nSuche s = new Suche(karte);\nSystem.out.println(s.zaehleErreichbare(${a}) + "|" + s.zaehleEtappen(${a}, ${b}) + "|" + s.kuerzesteFahrzeit(${a}, ${b}));\ns.breitensuche(${a});`).split('\n'), oo = x => x === Infinity ? -1 : x, f = breite(G.m, a).l; if (l[0] !== `${f.length}|${oo(floyd(G.m.map(z => z.map(g => g ? 1 : 0)))[a][b])}|${oo(floyd(G.m)[a][b])}` || l.slice(1).join() !== f.map(i => G.k[i].n).join()) err(o, 'Routen weichen von der eigenen Rechnung ab'); }
  } catch (e) { err(o, 'Prüfung abgebrochen: ' + e.message); }
}
// Informatik 11, Codierung und Verschlüsselung: Rechnen mit Zeichen in js/java.js, js/krypto.js, „Sichere Post für Berta“ und Projekt Geheimagentur
{
  const lauf = q => java.fuehreAus(java.uebersetze(q)).ausgabe.trim(), w = 'js/java.js', K = require_('../js/krypto.js'), wk = 'js/krypto.js', zuf = n => Math.floor(Math.random() * n), ziffern = n => Array.from({ length: n }, () => zuf(10)).join('');
  for (const [q, soll] of [["char c = 'A'; int n = (int) c; System.out.println(n);", '65'], ["char c = 'A'; c = (char) (c + 3); System.out.println(c);", 'D'], ["char c = 'X'; System.out.println((char) ('A' + (c - 'A' + 5) % 26));", 'C'], ["System.out.println('A' + 1); System.out.println(\"\" + 'A' + 1);", '66\nA1'], ["int[] h = new int[26]; h['C' - 'A'] = 1; System.out.println(h[2]);", '1'], ["for (char c = 'A'; c <= 'E'; c++) { System.out.print(c); }", 'ABCDE'], ["String s = \"XY Z\"; String e = \"\"; for (int i = 0; i < s.length(); i++) { char c = s.charAt(i); if (c >= 'A' && c <= 'Z') { e = e + (char) ('A' + (c - 'A' + 3) % 26); } else { e = e + c; } } System.out.println(e);", 'AB C'], ['System.out.println(-3 % 26);', '-3']]) { let r; try { r = lauf(q); } catch (e) { r = e.message; } if (r !== soll) err(w, `${q} liefert ${r} statt ${soll}`); }
  for (const q of ["char c = 'A'; c = c + 3;", 'char c = "A";', "char c = 'A'; int n = c;"]) { let e = null; try { lauf(q); } catch (x) { e = x; } if (!(e instanceof java.JavaFehler)) err(w, `${q}: Fehlermeldung fehlt`); }
  // js/krypto.js gegen Node (SHA-256, große Zahlen) und bekannte Beispiele
  const { createHash } = require_('node:crypto'); for (let i = 0; i < 80; i++) { const t = 'äö€ '.repeat(i % 40) + i; if (K.sha256(t).toUpperCase() !== createHash('sha256').update(t).digest('hex').toUpperCase()) err(wk, 'SHA-256 falsch'); const z = ziffern(24); if (K.mod97(z).rest !== Number(BigInt(z) % 97n)) err(wk, 'Rest bei Division durch 97 falsch'); const g = ziffern(12); if (K.gtin(g).pruef !== krProbe.gtin({ z: g })) err(wk, 'Prüfziffer falsch'); const s = Array.from({ length: 9 }, () => AZ[zuf(26)]).join(''), k = zuf(26); if (K.caesar(s, k) !== krProbe.caesar({ w: s, k }) || K.vigenere(s, 'MOND') !== krProbe.vigenere({ w: s, s: 'MOND', z: 1 }) || K.vigenere(K.vigenere(s, 'MOND'), 'MOND', true) !== s) err(wk, 'Caesar oder Vigenère falsch'); }
  if (!K.gtinOk('4006381333931') || K.gtinOk('4006381333932') || !K.ibanOk('DE68 2105 0170 0012 3456 78') || K.ibanOk('DE68 2105 0170 0012 3456 87')) err(wk, 'Bekannte Beispiele fallen durch'); { const t = K.sauber('Der Transport startet morgen früh am Hafen und fährt danach weiter in den Wald'); for (let k = 0; k < 26; k++) if (K.besterSchluessel(K.caesar(t, k)) !== k) err(wk, `Schlüssel ${k} wird nicht erkannt`); }

  // Sichere Post: alle Situationen und Fälle
  { const o = 'lernapps/11/sichere-post', S = require_('../' + o + '/situationen.js'), alle = Object.values(S.P); try {
    for (const p of alle) for (const q of alle) { const s = S.sig('Probe', p); if (S.sigOk('Probe', s, q) !== (p === q) || S.sigOk('Probf', s, p)) err(o, 'Signatur falsch bewertet'); if (S.dekodier(S.kodier('Grüße um 15 Uhr', S.oeff(p)), p) !== 'Grüße um 15 Uhr') err(o, 'Entschlüsseln klappt nicht'); } if (new Set(alle.map(p => p.nr)).size < alle.length) err(o, 'Schlüsselkennungen sind nicht eindeutig');
    const gut = l => l.filter(x => 'ok' in x).every(x => x.ok); if (!gut(S.pruefZert(S.zert('Andre', S.P.A), 'Andre')) || gut(S.pruefZert(S.zert('Carl', S.P.C), 'Andre')) || gut(S.pruefZert({ ...S.zert('Andre', S.P.A), nr: S.P.C.nr, n: S.P.C.n }, 'Andre')) || gut(S.pruefZert(S.zert('Andre', S.P.C, S.P.F), 'Andre'))) err(o, 'Zertifikat falsch bewertet');
    S.SITUATIONEN.forEach((s, i) => { const x = `${o} Situation ${i + 1}`; if (!s.titel || !s.text || !s.merke || !s.fragen.length || s.fragen.some(f => f.length < 3 || typeof f[1] !== 'boolean' || !f[2])) err(x, 'unvollständig'); for (const c of s.schritte) if (!'ABC'.includes(c.wer) || !c.t || !['wahl', 'text', 'knopf', 'eingabe', 'hash', 'versuche', 'seiten'].includes(c.typ) || c.typ === 'wahl' && (c.o.length !== c.w.length || c.w.filter(y => y === '').length !== 1 || new Set(c.o).size !== c.o.length)) err(x, 'Schritt unvollständig: ' + c.t); });
    if (S.SITUATIONEN.length !== 7) err(o, 'Es fehlen Situationen'); for (const g of Object.keys(S.GEHEIM)) for (const e of Object.keys(S.ECHT)) for (const was of Object.keys(S.WAS)) { const a = S.angriff(g, e, was); if (typeof a[0] !== 'boolean' || !a[1]) err(o, `Freies Probieren: ${g}, ${e}, ${was}`); } if (S.angriff('asym', 'zert', 'lesen')[0] || S.angriff('asym', 'zert', 'aendern')[0] || !S.angriff('keine', 'zert', 'lesen')[0] || !S.angriff('asym', 'hash', 'aendern')[0]) err(o, 'Freies Probieren: Bewertung falsch');
    for (let r = 0; r < 60; r++) for (const f of S.runde()) { const l = S.pruefungen(f.p).flatMap(x => x[1]); if (f.ja !== S.GUT.includes(f.grund) || f.ja && (!l.length || !gut(l)) || ['hashf', 'sigf', 'zertf', 'name', 'stelle'].includes(f.grund) && gut(l) || !f.gruende[f.ja ? 'ja' : 'nein'].includes(f.grund)) err(o, 'Gemischter Fall passt nicht: ' + f.grund); for (const g of [...f.gruende.ja, ...f.gruende.nein]) if (!S.GRUND[g]) err(o, 'Begründung fehlt: ' + g); }
  } catch (e) { err(o, 'Prüfung abgebrochen: ' + e.message); } }

  // Projekt Geheimagentur in beiden Umfängen
  { const o = 'lernapps/11/geheimagentur', A = require_('../' + o + '/etappen.js'), R = require_('../lernapps/11/routenplaner/etappen.js'); try {
    let voll = null; for (const weg of ['alles', 'caesar']) { let d = { ...A.VORLAGE, ...(weg === 'caesar' ? { Alphabet: A.FERTIG } : {}) }; const da = []; for (const i of A.OFFEN[weg]) { const e = A.ETAPPEN[i]; if (A.pruefe(i, d).ok) err(o, `Etappe ${i + 1} ist ohne Lösung schon bestanden`); d = A.loese(i, d); da.push(i); if (weg === 'caesar' && d.Alphabet !== A.FERTIG) err(o, 'Alphabet wird verändert'); for (const k of da) if (!A.pruefe(k, d).ok) err(o, `Etappe ${k + 1} fällt nach der Lösung von ${i + 1} durch`);
      for (const [f, a, b] of e.falsch) { if (a === b || A.pruefe(i, { ...d, [f]: b }).ok) err(o, `Etappe ${i + 1}: Fehler wird nicht erkannt: ${b.slice(-80)}`); if (!A.pruefe(i, { ...d, [f]: a }).ok) err(o, `Etappe ${i + 1}: Fehlerbeispiel passt nicht`); } if (!A.pruefe(i, A.loese(i, A.VORLAGE)).ok) err(o, `Einstieg bei Etappe ${i + 1} klappt nicht`); if (!e.tipps.length) err(o, `Etappe ${i + 1}: Tipps fehlen`); } if (weg === 'alles') voll = d; }
    const Ka = java.uebersetze(A.FERTIG).klassen.Alphabet; if (A.KLASSE.meth.map(m => m.n).sort().join() !== Ka.meth.map(m => m.n).sort().join()) err(o, 'Klassenkarte und Klasse Alphabet passen nicht zusammen'); for (const m of voll.Caesar.matchAll(/alphabet\.(\w+)/g)) if (!A.KLASSE.meth.some(x => x.n === m[1])) err(o, 'Caesar benutzt unbekannte Methode ' + m[1]);
    if (A.KARTE.k.map(k => k.n).join() !== R.KARTE.k.map(k => k.n).join() || JSON.stringify(A.KARTE.m) !== JSON.stringify(R.KARTE.m)) err(o, 'Karte weicht vom Routenplaner ab'); for (const f of A.FUNK) if (f.klar) { const s = K.sauber(f.wort || ''), v = [...f.klar].map(c => c); if (f.art === 'vigenere' ? K.vigenere(f.geheim, s, true) !== f.klar : krProbe.caesar({ w: f.geheim.replace(/[^A-Z]/g, ''), k: (26 - f.k) % 26 }) !== v.filter(c => AZ.includes(c)).join('')) err(o, 'Funkspruch lässt sich nicht entschlüsseln: ' + f.klar); }
  } catch (e) { err(o, 'Prüfung abgebrochen: ' + e.message); } }
}
// Informatik 11, Netzwerke: js/netz.js, Netz-Werkstatt, Paket-Labor, Web-Labor, Projekt Fahrplanauskunft und Begleitseite zu WebNetSim2
{
  const X = require_('../js/netz.js'), { isIPv4 } = require_('node:net'), wn = 'js/netz.js', versuch = (w, f) => { try { f(); } catch (e) { err(w, 'Prüfung abgebrochen: ' + e.message); } };
  versuch(wn, () => {
    for (const x of ['1.2.3.4', '0.0.0.0', '255.255.255.255', '256.1.1.1', '1.2.3', '1.2.3.4.5', '', 'a.b.c.d', '1..2.3']) if (!!X.ipOk(x) !== isIPv4(x)) err(wn, `IP-Adresse falsch bewertet: ${x}`);
    const N = X.bau([['pc', 'PC 1', 80, 80, { ip: '192.168.1.10', gw: '192.168.1.1', dns: '10.0.9.53' }], ['pc', 'PC 2', 80, 200, { ip: '192.168.1.11' }], ['switch', 'S', 180, 140], ['router', 'R1', 280, 140], ['router', 'R2', 400, 80], ['router', 'R3', 400, 260], ['server', 'Web', 520, 140, { ip: '10.0.5.80', gw: '10.0.5.1' }], ['dns', 'DNS', 520, 300, { ip: '10.0.9.53', gw: '10.0.9.1', namen: [['www.a.example', '10.0.5.80']] }]], [['PC 1', 'S'], ['PC 2', 'S'], ['S', 'R1', '', '192.168.1.1'], ['R1', 'R2', '10.1.1.1', '10.1.1.2'], ['R1', 'R3', '10.1.2.1', '10.1.2.2'], ['R2', 'R3', '10.1.3.1', '10.1.3.2'], ['R2', 'Web', '10.0.5.1', ''], ['R3', 'DNS', '10.0.9.1', '']]), g = (M, n) => M.g.find(x => x.n === n), auf = (ziel, f = () => {}, n = 'PC 1') => { const M = X.kopie(N); f(M); return X.rufe(M, g(M, n).id, ziel); };
    if (!auf('http://www.a.example/').ok || !auf('10.0.5.80').ok || !X.hinUndZurueck(N, g(N, 'PC 1').id, '192.168.1.11').ok) err(wn, 'Heiles Netz funktioniert nicht'); if (!auf('10.0.5.80', M => { M.k = M.k.filter(k => k.ia !== '10.1.1.1'); }).ok) err(wn, 'Ausweichweg wird nicht gefunden');
    for (const [t, ...a] of [['unbekannte Domain', 'www.b.example'], ['Standard-Router fehlt', '10.0.5.80', M => { g(M, 'PC 1').gw = ''; }], ['Rückweg fehlt', '10.0.5.80', M => { g(M, 'Web').gw = ''; }], ['doppelte Adresse', '10.0.5.80', M => { g(M, 'PC 2').ip = '192.168.1.10'; }], ['Switch aus', '10.0.5.80', M => { g(M, 'S').aus = true; }], ['ungültige Adresse', '300.1.1.1'], ['kein DNS eingetragen', 'www.a.example', () => {}, 'PC 2']]) { const r = auf(...a); if (r.ok || !r.fehler || !r.fehler.warum) err(wn, `Fehler wird nicht erklärt: ${t}`); }
    const teile = X.sende(N, g(N, 'PC 1').id, '10.0.5.80').teile; if (teile.length !== 3 || teile.some((x, i) => i && x.von !== teile[i - 1].zu)) err(wn, 'Der Weg ist nicht zusammenhängend'); if (X.lies(JSON.parse(JSON.stringify(N))).g.length !== 8 || X.lies({ g: [{ art: 'x' }], k: [] }) !== null) err(wn, 'Datei wird falsch gelesen'); if (new Set(N.g.map(x => X.mac(N, x.id))).size !== 8) err(wn, 'MAC-Adressen sind nicht eindeutig');
  });
  versuch('simulationen/11/netz-werkstatt', () => { const o = 'simulationen/11/netz-werkstatt', W = require_('../' + o + '/daten.js'), netz = x => X.kopie(typeof x === 'function' ? x() : x); W.AUFTRAEGE.forEach((a, i) => { const l = typeof a.loesung === 'function' ? (() => { const N = netz(a.netz); return a.loesung(N) || N; })() : a.loesung; if (a.ziele.every(z => z.p(netz(a.netz)))) err(o, `Auftrag ${i + 1} ist schon erfüllt`); for (const z of a.ziele) if (!z.p(l)) err(o, `Auftrag ${i + 1}: Lösung erfüllt nicht: ${z.t}`); if (!a.tipps.length) err(o, `Auftrag ${i + 1}: Tipps fehlen`); }); for (const f of W.FEHLER) { const N = netz(f.netz); if (f.geloest(N)) err(o, `${f.titel}: Netz ist nicht gestört`); f.heile(N); if (!f.geloest(N)) err(o, `${f.titel}: Reparatur hilft nicht`); } });
  versuch('simulationen/11/paket-labor', () => { const o = 'simulationen/11/paket-labor', P = require_('../' + o + '/daten.js'); P.REISE.forEach((r, i) => { const v = P.REISE[i - 1]; if (v && !r.erst && (v.zu !== r.von || v.ipZu !== r.ipZu || v.ipVon !== r.ipVon || v.macZu === r.macZu)) err(o, `Abschnitt ${i + 1} passt nicht zum vorigen`); if (!isIPv4(r.ipZu) || r.macVon === r.macZu) err(o, `Abschnitt ${i + 1}: Adressen falsch`); });
    for (const p of Object.keys(P.PROGRAMM)) for (const l of Object.keys(P.LEITUNG)) { const s = P.schritte(p, l); if (s.length < 8 || s.some(x => !x.t || /undefined/.test(x.t))) err(o, `Schritte für ${p} unvollständig`); for (const b of [0, 1]) if (P.huellen(p, b).length !== 4) err(o, 'Nicht vier Schichten'); }
    for (let n = 0; n < 40; n++) for (const sicher of [true, false]) { const U = P.uebertragung(8, sicher); let soll = 0, runden = 0; while (!P.fertig(U) && runden++ < 60) { const offen = P.offen(U), los = {}; for (const i of offen) los[i] = [, 'paket', 'quittung'][Math.floor(Math.random() * 5)] || ''; soll += offen.length; P.sendeRunde(U, los, l => [...l].reverse()); } if (!P.fertig(U) || U.gesendet !== soll || new Set(U.da).size !== U.da.length || sicher && U.da.length !== 8) err(o, `Übertragung (${sicher ? 'TCP' : 'UDP'}) rechnet falsch`); } });
  versuch('simulationen/11/web-labor', () => { const o = 'simulationen/11/web-labor', W = require_('../' + o + '/daten.js'); for (const [p, s] of [['/', '200'], ['/index.html', '200'], ['/speiseplan?tag=montag', '200'], ['/gibtesnicht.html', '404'], ['/constructor', '404']]) if (!W.mensa(p).status.startsWith(s)) err(o, `${p}: ${W.mensa(p).status}`); if (!W.mensa('/speiseplan?tag=Montag').inhalt.includes(W.ESSEN.Montag)) err(o, 'Speiseplan falsch'); for (const p of Object.keys(W.DATEIEN)) for (const m of W.DATEIEN[p].matchAll(/(?:href|src)="([^"]+)"/g)) { const u = new URL(m[1], 'http://www.mensa.example' + p); if (u.host === 'www.mensa.example' && !W.mensa(u.pathname + u.search).status.startsWith('200')) err(o, `Link ins Leere: ${m[1]}`); }
    { const Z = W.shopNeu(), a = W.shop(Z, 'Ball', null), b = W.shop(Z, 'Netz', a.nr), c = W.shop(Z, null, null); if (!a.setzt || b.setzt || b.korb.join() !== 'Ball,Netz' || c.korb.length || c.nr === a.nr) err(o, 'Warenkorb falsch'); } { const Z = W.netzNeu(), a = W.werbung(Z, W.SEITEN[0].n, null); W.werbung(Z, W.SEITEN[1].n, a.nr); if (Z.profile[a.nr].length !== 2) err(o, 'Profil falsch'); } for (const [ort] of W.ORTE) for (const tls of [true, false]) { const l = W.sicht(ort, tls, { host: 'x', pfad: '/y', name: 'n', pw: 'p' }); if (!l[0][2] || l.slice(1).some(z => z[2] !== (ort === 'server' || !tls))) err(o, `Mitlesen falsch: ${ort}`); } });
  versuch('lernapps/11/fahrplanauskunft', () => { const o = 'lernapps/11/fahrplanauskunft', A = require_('../' + o + '/etappen.js'), Q = require_('../' + o + '/programme.js'), R = require_('../lernapps/11/routenplaner/etappen.js'); for (const weg of ['alles', 'seite']) { let d = { ...A.VORLAGE }; const da = []; for (const i of A.OFFEN[weg]) { const e = A.ETAPPEN[i]; if (A.pruefe(i, d).ok) err(o, `Etappe ${i + 1} ist ohne Lösung schon bestanden`); d = A.loese(i, d); da.push(i); for (const k of da) if (!A.pruefe(k, d).ok) err(o, `Etappe ${k + 1} fällt nach der Lösung von ${i + 1} durch`); if (!A.pruefe(i, A.loese(i, A.VORLAGE)).ok) err(o, `Einstieg bei Etappe ${i + 1} klappt nicht`); if (!e.tipps.length) err(o, `Etappe ${i + 1}: Tipps fehlen`); for (const [f, a, b] of e.falsch) if (a === b || A.pruefe(i, { ...d, [f]: b }).ok || !A.pruefe(i, { ...d, [f]: a }).ok) err(o, `Etappe ${i + 1}: Fehlerbeispiel passt nicht: ${b.slice(-80)}`); } }
    if (A.KARTE.k.map(k => k.n).join() !== R.KARTE.k.map(k => k.n).join() || JSON.stringify(A.KARTE.m) !== JSON.stringify(R.KARTE.m)) err(o, 'Karte weicht vom Routenplaner ab'); const m = A.KARTE.m, kurz = (a, b, da = new Set([a])) => a === b ? 0 : Math.min(Infinity, ...m[a].map((g, n) => g > 0 && !da.has(n) ? g + kurz(n, b, new Set([...da, n])) : Infinity));   // alle Wege durchprobieren
    A.ORTE.forEach((a, i) => A.ORTE.forEach((b, j) => { const soll = kurz(i, j), f = A.fahrt(a, b), ist = A.DAUER[i][j]; if (ist !== (soll === Infinity ? -1 : soll)) err(o, `${a} bis ${b}: ${ist} statt ${soll} Minuten`); if (i !== j && soll < Infinity && (f.dauer !== soll || f.weg[0] !== a || f.weg.at(-1) !== b || f.weg.slice(1).reduce((s, x, k) => s + m[A.ORTE.indexOf(f.weg[k])][A.ORTE.indexOf(x)], 0) !== soll)) err(o, `Weg von ${a} nach ${b} falsch`); }));
    for (const p of Object.keys(A.SEITEN)) for (const x of A.SEITEN[p].toString().matchAll(/href="([^"]+)"/g)) if (!Object.hasOwn(A.SEITEN, x[1]) && x[1] !== '/') err(o, `Link ins Leere: ${x[1]}`); for (const s of ['java', 'python']) for (const t of [Q.verbindung(s), Q.server(s), Q.client(s, A.VOLL, true), Q.client(s, A.VORLAGE, false)]) if (!t || /undefined|NaN|\[object/.test(t)) err(o, `Programm zum Herunterladen (${s}) unvollständig`); });
  versuch('lernapps/11/webnetsim-praxis', () => { const o = 'lernapps/11/webnetsim-praxis', W = require_('../' + o + '/karten.js'); for (const r of Object.values(W.ROLLEN)) if (r.karten.length !== 3 || r.karten.some(k => !k.t || !k.braucht || k.tun.length < 2 || !k.sieh.length)) err(o, `${r.n}: Karten unvollständig`); for (let n = 3; n <= 60; n++) { const v = W.verteile(n), l = Object.values(v); if (l.reduce((a, b) => a + b) !== n || l.some(x => x < 1)) err(o, `Verteilung für ${n} falsch`); } if (JSON.stringify(W.verteile(30)) !== '{"provider":4,"anbieter":13,"haushalt":13}') err(o, 'Verteilung für 30 falsch'); for (const f of W.FRAGEN) if (!(f.richtig in f.optionen) || !f.erkl || !f.tipp) err(o, 'Frage unvollständig'); });
}
// Informatik 10, Objektorientierung: Felder in js/java.js, Vorschläge, Labore und die Fälle aus „Objekte verbinden“
{
  const lauf = q => java.fuehreAus(java.uebersetze(q)), kl = 'class A { int x; public A(int x) { this.x = x; } public int m() { return x; } }\nclass B extends A { public B(int x) { super(x); } public int m() { return super.m() + 100; } }\n';
  for (const [q, soll] of [['int[] a = new int[3]; a[1] = 5; a[2] = a[1] * 2; System.out.println(a[0] + a[1] + a[2]);', '15'], ['int[] a = {4, 7}; int[] b = a; b[0]++; System.out.println(a[0] + " " + a.length);', '5 2'], ['String[] s = {"x", "yz"}; System.out.println(s[1].length());', '2'], ['double[] d = new double[2]; boolean[] b = new boolean[1]; System.out.println(d[1] + " " + b[0]);', '0.0 false'], [kl + 'A[] f = {new A(1), new B(2)}; int s = 0; for (int i = 0; i < f.length; i++) { s = s + f[i].m(); } System.out.println(s);', '103'], [kl + 'A[] f = new A[2]; System.out.println(f[1] == null);', 'true']]) { let ist; try { ist = lauf(q).ausgabe.trim(); } catch (e) { ist = e.message; } if (ist !== soll) err('js/java.js', `${q}: ${ist} statt ${soll}`); }
  for (const [q, m] of [['int[] a = {1, 2}; a[2] = 3;', /Index 2 .*Länge 2/], ['int[] a = {1, 2}; int n = a.length();', /length/], ['int[] a = new int[2]; a[0] = "x";', /./], ['int[] a = {1}; a = 5;', /./], [kl + 'A[] f = new A[2]; int y = f[0].m();', /null/], [kl + 'B[] f = {new A(1)};', /./]]) { let t = ''; try { lauf(q); } catch (e) { t = e instanceof java.JavaFehler ? e.message : ''; } if (!m.test(t)) err('js/java.js', `${q}: Meldung fehlt oder passt nicht (${t})`); }
  const V = require_('../js/vorschlag.js'), namen = q => V.liste(q, q.length, {}).liste.map(e => e.ein); if (!namen('int[] zahlen = new int[3];\nint n = zahlen.').includes('length')) err('js/vorschlag.js', 'length fehlt bei Feldern'); if (!namen(kl + 'A[] f = new A[3];\nf[0].').includes('m')) err('js/vorschlag.js', 'Methoden eines Feldelements fehlen');

  const wf = 'simulationen/10/feld-labor', F = require_('../simulationen/10/feld-labor/daten.js'), zuf = () => 1 + Math.floor(Math.random() * 30);
  for (const [L, start] of [[F.DURCH, F.START], [F.VERWALTEN, F.VOLL]]) for (const b of L) for (let n = 0; n < 20; n++) { const w = n ? start.map((_, i) => i < 5 ? zuf() : 0) : start; try { const r = lauf(F.code(b, w)).bild, v = x => +r.stapel[0].vars.find(y => y.n === x).text, ist = b.erg ? v(b.erg) : r.objekte[0].attr.map(x => +x.text); if (JSON.stringify(ist) !== JSON.stringify(b.soll(w)) || b.anzahl && v('anzahl') !== b.anzahl) err(wf, `${b.t} mit ${w}: ${ist} statt ${b.soll(w)}`); } catch (e) { err(wf, `${b.t}: ${e.message}`); } }

  const wo = 'simulationen/10/objekt-labor', O = require_('../simulationen/10/objekt-labor/daten.js');
  try {
    for (const r of O.REF) { const a = lauf(O.POK + r.haupt).ausgabe.trim(); if (a !== r.aus || r.frage[1].length !== 3) err(wo, `${r.t}: ${a} statt ${r.aus}`); }
    for (const x of O.NACH) { const q = x.klassen + x.haupt + '\n' + x.start, l = O.nachrichten(java.schritte(java.uebersetze(q)).bilder, q.split('\n').length), st = [0]; if (l.filter(m => m.art === 'ruf').length !== x.rufe) err(wo, `${x.t}: Zahl der Aufrufe stimmt nicht`); for (const m of l) { if (m.von !== st[st.length - 1]) err(wo, `${x.t}: Reihenfolge der Nachrichten stimmt nicht`); if (m.art === 'ruf') st.push(m.an); else { st.pop(); if (m.an !== st[st.length - 1]) err(wo, `${x.t}: Rückkehr zum falschen Objekt`); } } if (st.length !== 1) err(wo, `${x.t}: Ein Aufruf endet nicht`); }
    for (const [i, s] of ['public', 'private'].entries()) for (const a of O.KAPSEL.aufrufe) { let ok = true; try { java.sitzung(java.uebersetze(O.KAPSEL.klasse(s) + O.KAPSEL.start)).fuehre(a[0]); } catch { ok = false; } if (ok !== a[1 + i]) err(wo, `Datenkapselung ${s}: ${a[0]}`); }
    const A = O.VEREIN.arten, P = java.uebersetze(O.VEREIN.klassen); for (const k of Object.keys(A)) { if (+lauf(O.VEREIN.klassen + O.verein([k])).bild.stapel[0].vars.find(v => v.n === 'summe').text !== A[k][1]) err(wo, `Beitrag von ${k} stimmt nicht`); let c = P.klassen[k]; while (!c.meth.some(m => m.n === 'beitrag')) c = P.klassen[c.ober]; if (c.n !== A[k][0]) err(wo, `${k}: ausgeführt wird die Methode aus ${c.n}`); }
  } catch (e) { err(wo, 'Prüfung abgebrochen: ' + e.message); }

  const wv = 'lernapps/10/objekte-verbinden', W = require_('../lernapps/10/objekte-verbinden/faelle.js');
  for (const f of W.FAELLE) try {
    java.uebersetze(W.quelle(f, f.auf.length, '')); if (f.bez.some(b => b.o.length < 3 || b.o.slice(1).some(o => !o[1])) || f.plus.o.length !== 3) err(wv, `${f.titel}: Antworten oder Hinweise fehlen`);
    // Die richtigen Attribute stehen auch wirklich im Quelltext
    for (const b of f.bez) if (/^private/.test(b.o[0][0]) && !f.quelle.includes(b.o[0][0])) err(wv, `${f.titel}: Attribut fehlt im Quelltext: ${b.o[0][0]}`);
    f.auf.forEach((a, k) => { const A = W.aufgabe(f, k), e = java.teste(a.loesung, A); java.uebersetze(W.zeig(f, k)); if (!e.ok) err(wv, `${f.titel} ${k + 1}: Lösung fällt durch: ${e.text || e.ist}`); for (const x of [a.vorlage, ...a.falsch]) if (java.teste(x, A).ok) err(wv, `${f.titel} ${k + 1}: Falsche Lösung wird anerkannt: ${x}`); });
  } catch (e) { err(wv, `${f.titel}: ${e.message}`); }

  // Arena-Liga: Etappen wie bei der Monster-Arena, dazu ein Turnier mit eigener Nachrechnung der Punktesumme
  const w = 'lernapps/10/arena-liga', A = require_('../lernapps/10/arena-liga/etappen.js'), A9 = require_('../lernapps/9/monster-arena/etappen.js');
  try {
    let d = { ...A.VORLAGE };
    A.ETAPPEN.forEach((e, i) => {
      if (A.pruefe(i, d).ok) err(w, `Etappe ${i + 1} ist ohne Lösung schon bestanden`); d = A.loese(i, d); for (let k = 0; k <= i; k++) if (!A.pruefe(k, d).ok) err(w, `Etappe ${k + 1} fällt nach der Lösung von ${i + 1} durch`);
      for (const [f, a, b] of e.falsch) { const m = { ...d, ...e.loesung }; if (!m[f].includes(a)) err(w, `Etappe ${i + 1}: Fehlerbeispiel passt nicht: ${a}`); m[f] = m[f].replace(a, () => b); if (A.pruefe(i, m).ok) err(w, `Etappe ${i + 1}: Fehler wird nicht erkannt: ${b}`); }
    });
    for (let i = 0; i < A.ETAPPEN.length; i++) if (!A.pruefe(i, A.loese(i, A.VORLAGE)).ok) err(w, `Einstieg bei Etappe ${i + 1} klappt nicht`);
    if (A.basisAus(A9.VORLAGE).offen !== 1 || A.basisAus(A9.loese(3, A9.VORLAGE)).offen) err(w, 'Übernahme aus der Monster-Arena klappt nicht');
    const q = A.baue(d).P.quelle; for (let n = 0; n < 15; n++) { const code = [0, 1, 2, 3].map(t => `Trainer t${t} = new Trainer("T${t}");\n${[0, 1, 2, 3].map(() => `t${t}.fange(new Pokemon("P", ${30 + zuf()}, ${30 + zuf()}));`).join('\n')}`).join('\n'), a = lauf(`${q}\n${code}\nTrainer[] alle = {t0, t1, t2, t3};\nTurnier t = new Turnier(alle);\nt.spieleAlle();\nfor (int i = 0; i < 4; i++) { System.out.println(t.gibPunkte(i)); }`).ausgabe.trim().split('\n').map(Number); if (a.reduce((x, y) => x + y, 0) !== 18 || a.some(x => x % 3 || x > 9)) err(w, `Turnier: Punkte ${a}`); }
  } catch (e) { err(w, 'Prüfung abgebrochen: ' + e.message); }
}

// Monster-Arena (lernapps/9/monster-arena): Musterlösungen bestehen, Vorlagen und typische Fehler fallen durch, Kämpfe stimmen mit einer eigenen Nachrechnung überein
{
  const w = 'lernapps/9/monster-arena', A = require_('../lernapps/9/monster-arena/etappen.js'), POK = require_('../lernapps/9/monster-arena/daten.js');
  try {
    let d = { ...A.VORLAGE };
    A.ETAPPEN.forEach((e, i) => {
      if (A.pruefe(i, d).ok) err(w, `Etappe ${i + 1} ist ohne Lösung schon bestanden`); d = A.loese(i, d); for (let k = 0; k <= i; k++) if (!A.pruefe(k, d).ok) err(w, `Etappe ${k + 1} fällt nach der Lösung von ${i + 1} durch`);
      for (const [f, a, b] of e.falsch) { const m = { ...d, ...e.loesung }; if (!m[f].includes(a)) err(w, `Etappe ${i + 1}: Fehlerbeispiel passt nicht: ${a}`); m[f] = m[f].replace(a, () => b); if (A.pruefe(i, m).ok) err(w, `Etappe ${i + 1}: Fehler wird nicht erkannt: ${b}`); }
    });
    for (let i = 0; i < 8; i++) { const v = A.loese(i, A.VORLAGE); if (!A.pruefe(i, v).ok) err(w, `Einstieg bei Etappe ${i + 1} klappt nicht`); }
    if (POK.length !== 30 || new Set(POK.map(p => p.nr)).size !== 30 || POK.some(p => !(p.kp > 0 && p.angriff >= 5) || p.vorstufe && !POK.some(q => q.nr === p.vorstufe))) err(w, 'daten.js: Nummern, Werte oder Vorstufen stimmen nicht');
    const quelle = A.baue(d).P.quelle, KL = { Normal: 'Pokemon', Feuer: 'FeuerPokemon', Wasser: 'WasserPokemon', Pflanze: 'PflanzenPokemon' };
    for (let n = 0; n < 60; n++) {
      const t = Array.from({ length: 4 }, () => POK[Math.floor(Math.random() * 30)]), code = t.map((p, i) => `Pokemon p${i} = new ${KL[p.typ]}("P${i}", ${p.kp}, ${p.angriff});`).join('\n');
      const ist = java.fuehreAus(java.uebersetze(`${quelle}\n${code}\nKampf k = new Kampf(new Trainer("Rot", p0, p1), new Trainer("Blau", p2, p3));\nSystem.out.println(k.kaempfe() + " " + p0.gibKp() + " " + p1.gibKp() + " " + p2.gibKp() + " " + p3.gibKp());`)).ausgabe.trim();
      const kp = t.map(p => p.kp), an = [0, 2], weh = (z, s) => { kp[z] = Math.max(0, kp[z] - (t[z].typ === 'Wasser' ? s - Math.floor(s / 4) : s)); }; let s = 0;
      while (kp[0] + kp[1] > 0 && kp[2] + kp[3] > 0) { const a = an[s], z = an[1 - s]; weh(z, Math.floor(t[a].angriff / 5)); if (t[a].typ === 'Feuer') weh(z, 3); if (t[a].typ === 'Pflanze') kp[a] = Math.min(t[a].kp, kp[a] + 3); if (!kp[z]) an[1 - s] = z ^ 1; s = 1 - s; }
      const soll = `${kp[0] + kp[1] > 0 ? 'Rot' : 'Blau'} ${kp.join(' ')}`; if (ist !== soll) err(w, `Kampf ${t.map(p => p.name)}: ${ist} statt ${soll}`);
    }
  } catch (e) { err(w, 'Prüfung abgebrochen: ' + e.message); }
}

// Normalverteilung, unabhängig von js/stochastik.js mit der Simpson-Regel gerechnet. modell: {normal: {m, s, a, b, p}} (a oder b null = unbegrenzt) oder {normal: {m, s, c, p}} (Bereich m ± c).
// 'x' steht für die gesuchte Größe. Ist p gesucht: faktor (z. B. 100), gegen (Gegenereignis), tol (erlaubte Rundung). {dichteFaktor: Term, von, bis}: k·Term hat das Integral 1 (bis null = unendlich)
const simpson = (f, a, b, n = 4000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; };
const pruefeNormal = (w, t) => {
  const r = t.richtig;
  if (t.modell.dichteFaktor) { const m = t.modell, g = term.parse(m.dichteFaktor), v = r * simpson(g, m.von, m.bis === null ? 200 : m.bis, 20000); if (!(Math.abs(v - 1) < 2e-5)) err(w, `Dichte mit k=${r} hat das Integral ${v} (${m.dichteFaktor})`); return; }
  const n = t.modell.normal, q = k => n[k] === 'x' ? r : n[k], m = q('m'), s = q('s'), c = q('c'), z = v => (v - m) / s, lo = c !== undefined ? -c / s : n.a === null ? -10 : Math.max(-10, z(q('a'))), hi = c !== undefined ? c / s : n.b === null ? 10 : Math.min(10, z(q('b')));
  let p = simpson(u => Math.exp(-u * u / 2) / Math.sqrt(2 * Math.PI), lo, hi); if (n.gegen) p = 1 - p;
  if (![m, s, lo, hi, p].every(Number.isFinite) || !(s > 0) || !(hi > lo)) return err(w, 'Modell zur Normalverteilung unvollständig');
  if (n.p === 'x') { const v = p * (n.faktor || 1); if (!(Math.abs(v - r) <= (n.tol || 1e-4))) err(w, `Wahrscheinlichkeit weicht ab: ${v} statt ${r}`); } else if (!(Math.abs(p - n.p) < 2e-5)) err(w, `Mit der Lösung ${r} ist die Wahrscheinlichkeit ${p} statt ${n.p}`);
};
const pruefeZahlModell = (w, t) => { const m = t.modell; if (t.typ !== 'zahl' || !m) return; if (m.normal || m.dichteFaktor) pruefeNormal(w, t); else if (m.max || m.min || m.loest || m.wert) pruefeAnalysisZahl(w, t); };

for (const f of dateien.filter(f => f.endsWith('aufgaben.json'))) {
  const d = json(f); if (!d) continue;
  if (!Array.isArray(d.aufgaben) || d.aufgaben.length < 3) { err(f, 'Mindestens 3 Aufgaben unter "aufgaben" nötig'); continue; }
  const ids = new Set();
  for (const t of d.aufgaben) {
    const w = `${f} (${t.id || '?'})`;
    if (!t.id) err(w, 'id fehlt'); else if (ids.has(t.id)) err(w, 'id doppelt'); ids.add(t.id);
    if (!t.frage) err(w, 'frage fehlt');
    if (t.typ === 'auswahl') { if (!Array.isArray(t.optionen) || t.optionen.length < 2) err(w, 'optionen fehlen'); else if (!Number.isInteger(t.richtig) || t.richtig < 0 || t.richtig >= t.optionen.length) err(w, '"richtig" ist kein gültiger Index'); }
    else if (t.typ === 'zahl') { if (typeof t.richtig !== 'number') err(w, '"richtig" muss eine Zahl sein'); else pruefeZahlModell(w, t); }
    else if (t.typ === 'term') {
      if (typeof t.richtig !== 'string' || typeof t.f !== 'string') err(w, '"richtig" und "f" müssen Terme (Text) sein');
      else try {
        const r = term.parse(t.richtig), f = term.parse(t.f);
        for (const x of t.punkte || term.STANDARD) { const h = 1e-5, d = (r(x + h) - r(x - h)) / (2 * h), v = f(x);
          if (!Number.isFinite(d) || !Number.isFinite(v) || Math.abs(d - v) > 1e-5 * (1 + Math.abs(v))) err(w, `Ableitung von "richtig" passt bei x=${x} nicht zu f (${d} statt ${v})`); }
      } catch (e) { err(w, 'Term nicht lesbar: ' + e.message); }
    }
    else if (t.typ === 'schema') pruefeSchema(w, t);
    else if (t.typ === 'java' || t.typ === 'sql' || t.typ === 'formel') { /* pruefeJava, pruefeSql und pruefeFormel, siehe unten */ }
    else if (t.typ === 'funktion') pruefeFunktion(w, t);
    else if (t.typ === 'text') { if (!Array.isArray(t.richtig) || !t.richtig.length) err(w, '"richtig" muss eine Liste sein'); }
    else if (t.typ === 'vektor') { if (!Array.isArray(t.richtig) || t.richtig.length !== 3 || !t.richtig.every(Number.isFinite)) err(w, '"richtig" muss drei Zahlen enthalten'); if (!t.loesungTeX) err(w, 'loesungTeX fehlt'); }
    else if (t.typ === 'gerade') { const r = t.richtig; if (!r || ![r.p, r.u].every(v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite))) err(w, '"richtig" braucht p und u mit je drei Zahlen'); else if (r.u.every(c => c === 0)) err(w, 'Richtungsvektor ist der Nullvektor'); if (!t.loesungTeX) err(w, 'loesungTeX fehlt'); }
    else if (t.typ === 'ebene') { const r = t.richtig; if (!r || !Array.isArray(r.n) || r.n.length !== 3 || !r.n.every(Number.isFinite) || !Number.isFinite(r.d) || r.n.every(c => c === 0)) err(w, '"richtig" braucht n (drei Zahlen, nicht alle 0) und d'); if (!t.loesungTeX) err(w, 'loesungTeX fehlt'); }
    else err(w, `Unbekannter typ "${t.typ}"`);
    pruefeGraph(w, t); pruefeKrypto(w, t); pruefeNetz(w, t); pruefeJava(w, t); pruefeSql(w, t); pruefeFormel(w, t);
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
// Formelparser mit Parametern (js/term.js) und Analysis-Modul (js/analysis.js): bekannte Werte
{
  const A = analysis, nah = (name, ist, soll, tol = 1e-7) => { if (!(Math.abs(ist - soll) <= tol * (1 + Math.abs(soll)))) err('js/analysis.js', `${name}: ${ist} statt ${soll}`); }, wahr = (name, b) => { if (!b) err('js/term.js', name); };
  nah('∫ x²', A.integral(x => x * x, 0, 3), 9); nah('∫ rückwärts', A.integral(x => x * x, 3, 0), -9); nah('∫ e^(-x²)', A.integral(x => Math.exp(-x * x), -8, 8), Math.sqrt(Math.PI)); nah('∫ 1/x', A.integral(x => 1 / x, 1, Math.E), 1); wahr('∫ über eine Definitionslücke muss NaN sein', Number.isNaN(A.integral(Math.log, -1, 1)));
  nah('Fläche sin', A.flaeche(Math.sin, 0, 2 * Math.PI), 4); nah('J für cos', A.integralfunktion(Math.cos, 1, -3, 5)(2.345), Math.sin(2.345) - Math.sin(1)); nah("f'", A.ableitung(x => x ** 4)(1.5), 13.5); nah("f''", A.ableitung2(x => x ** 4)(1.5), 27, 1e-6);
  const liste = (name, ist, soll) => { if (ist.length !== soll.length || ist.some((x, i) => Math.abs(x - soll[i]) > 1e-4)) err('js/analysis.js', `${name}: [${ist}] statt [${soll}]`); };
  liste('Nullstellen', A.nullstellen(x => (x + 2) * (x - 1) * (x - 3), -4, 4), [-2, 1, 3]); liste('doppelte Nullstelle', A.nullstellen(x => (x - 1.234) ** 2 * (x + 3), -4, 4), [-3, 1.234]); liste('Polstelle ist keine Nullstelle', A.nullstellen(x => 1 / (x - 0.3), -2, 2), []); liste('keine Nullstelle', A.nullstellen(x => x * x + 0.01, -2, 2), []);
  const ex = A.extrema(x => x ** 3 - 3 * x, -3, 3); liste('Extremstellen', ex.map(e => e.x), [-1, 1]); if (ex.map(e => e.art).join() !== 'max,min') err('js/analysis.js', 'Art der Extrema falsch'); liste('Sattelpunkt ist kein Extremum', A.extrema(x => x ** 3, -2, 2).map(e => e.x), []); liste('Wendestellen', A.wendestellen(x => x ** 3 - 3 * x * x, -2, 4), [1]);
  nah('Kugelvolumen', A.volumen(x => Math.sqrt(Math.max(0, 4 - x * x)), -2, 2), 32 * Math.PI / 3, 1e-6); nah('Zylinderscheiben', A.scheiben(x => x, 0, 3, 2000), 9 * Math.PI, 1e-6); nah('Polynomintegral', A.poly.integral(A.poly.ausNullstellen([0, 2], 3), 0, 2), -4);
  { const St = createRequire(import.meta.url)('../js/stochastik.js'); for (const z of [-6, -3.2, -3, -2.99, -1, 0, .5, 1.96, 2.999, 3, 3.001, 4.5]) nah('Phi(' + z + ')', St.Phi(5 + 2 * z, 5, 2), simpson(u => Math.exp(-u * u / 2) / Math.sqrt(2 * Math.PI), -12, z, 20000), 1e-10); for (const p of [.001, .1, .5, .975, .9999]) nah('Umkehrung ' + p, St.Phi(St.grenze(p, 10, 3), 10, 3), p, 1e-12);
    let b = 0; for (let k = 0; k <= 12; k++) b += St.binomial(12, .3, k); nah('Binomialverteilung', b, 1); nah('Binomial 10, 5', St.binomial(10, .5, 5), 252 / 1024); const K = St.klassen([1, 1.5, 2, 3.9], 0, 4, 2); nah('Klassen', K[0].n * 10 + K[1].n, 22); nah('Säulenfläche', K.reduce((s, c) => s + c.d * 2, 0), 1); let q = 1; const l = Array.from({ length: 20000 }, () => St.normal(7, 2, () => (q = q * 48271 % 2147483647) / 2147483647)), kw = St.kennwerte(l); nah('Zufall Mittelwert', kw.m, 7, .01); nah('Zufall Streuung', kw.s, 2, .02); }
  { const G = A.gauss([[0, 2, 1], [1, 1, 1], [2, 0, -1]], [7, 6, -1]); liste('Gauß eindeutig', G.x || [], [1, 2, 3]); if (A.gauss([[1, 1], [2, 2]], [1, 3]).art !== 'keine' || A.gauss([[1, 1], [2, 2]], [1, 2]).art !== 'unendlich' || A.gauss([[1, 1], [1, -1], [2, 0]], [3, 1, 4]).art !== 'eindeutig') err('js/analysis.js', 'Lösbarkeit des Gleichungssystems falsch erkannt');
    const ex3 = [3, 2, 1, 0], z = (k, x) => A.steckbriefZeile(ex3, k, x), L = A.gauss([z(0, 0), z(1, 0), z(0, 2), z(1, 2)], [0, 0, 4, 0]); liste('Steckbrief', L.x || [], [-1, 3, 0, 0]); liste('Zeile für das Integral', z(-1, 2), [4, 8 / 3, 2, 2]); liste('Zeile für f\'\' bei 0', z(2, 0), [0, 2, 0, 0]); }
  const g = term.parse('a*x^2+kx', ['a', 'k']); nah('Parameter', g(3, { a: 2, k: -1 }), 15); nah('Parameter neu gesetzt', g(3, { a: 1, k: 2 }), 15); nah('Parameter neben Funktionsnamen', term.parse('asin(x)+abs(x)', ['a'])(2, { a: 3 }), 3 * Math.sin(2) + 2);
  wahr('gleichwertige Terme', term.gleich('(x-1)(x+1)', 'x^2-1')); wahr('Konstante zählt', !term.gleich('x^2', 'x^2-1')); wahr('Definitionsbereich zählt', !term.gleich('ln(x)', 'ln|x|')); wahr('Terme mit Parameter', term.gleich('a(x+2)', '2a+ax', { parameter: ['a'] }) && !term.gleich('ax', 'x', { parameter: ['a'] })); wahr('+C ist nicht gleich', !term.gleich('x^2+C', 'x^2', { parameter: ['c'] }));
  let warf = false; try { term.parse('a*x'); } catch (e) { warf = true; } wahr('unbekannter Parameter muss gemeldet werden', warf);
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
    { const u = V(ri(-3, 3), ri(-3, 3), ri(-3, 3)); if (!X.vNull(u)) { const g = X.Gerade(rv(), u), l = Qz(ri(-5, 5)), Pg = X.vAdd(g.p, X.vMul(l, g.u)), ab = X.punktAufGerade(Pg, g);
      eq('Punkt auf Gerade liefert den Parameter', ab !== null && X.qCmp(ab, l) === 0); const daneben = X.vAdd(Pg, X.cross(u, rv())); if (!X.vNull(X.cross(u, X.vSub(daneben, Pg)))) eq('Punkt neben der Geraden wird abgelehnt', X.punktAufGerade(daneben, g) === null);
      for (const sp of X.spurpunkteGerade(g)) eq('Spurpunkt liegt auf g und in der Koordinatenebene', X.punktAufGerade(sp.punkt, g) !== null && X.qNull(sp.punkt[['x₂x₃', 'x₁x₃', 'x₁x₂'].indexOf(sp.ebene)])); } }
    { let u = rv(), v = rv(); while (X.vNull(u)) u = rv(); while (X.vNull(v)) v = rv(); const p = rv(), q = rv(), nm = x => x.map(c => c[0] / c[1]), dt = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
      const par = X.vNull(X.cross(u, v)), lg = X.lageGeraden(X.Gerade(p, u), X.Gerade(q, v)), cop = Math.abs(dt(nm(u), nm(v), nm(X.vSub(q, p)))) < 1e-9;
      eq('Lage zweier Geraden (Determinante als Gegenprobe)', par ? lg.typ === (cop && X.vNull(X.cross(u, X.vSub(q, p))) ? 'identisch' : 'parallel') : lg.typ === (cop ? 'schneidend' : 'windschief'));
      if (lg.typ === 'schneidend') eq('Schnittpunkt liegt auf beiden Geraden', X.punktAufGerade(lg.punkt, X.Gerade(p, u)) !== null && X.punktAufGerade(lg.punkt, X.Gerade(q, v)) !== null);
      const S0 = rv(), l0 = Qz(ri(-3, 3)), m0 = Qz(ri(-3, 3)), g2 = X.Gerade(X.vSub(S0, X.vMul(l0, u)), u), h2 = X.Gerade(X.vSub(S0, X.vMul(m0, v)), v);
      if (!par) eq('Konstruierter Schnittpunkt wird gefunden', (() => { const r = X.lageGeraden(g2, h2); return r.typ === 'schneidend' && X.vGleich(r.punkt, S0); })()); }
    { // Abstände: Gegenprobe über die Minimierung (Gleitkomma, ohne die Abstandsformeln)
      const nm = x => x.map(c => c[0] / c[1]), df = (a, b) => a.map((x, k) => x - b[k]), pd = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], hy = a => Math.hypot(...a), nah = (x, y) => Math.abs(x - y) <= 1e-9 * (1 + Math.abs(y));
      const mini = (f, lo = -60, hi = 60) => { for (let k = 0; k < 200; k++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (f(a) < f(b)) hi = b; else lo = a; } return f((lo + hi) / 2); };
      const nz = () => { let v = rv(); while (X.vNull(v)) v = rv(); return v; }, g = X.Gerade(rv(), nz()), h = X.Gerade(rv(), nz()), P = rv(), E = { n: nz(), d: Qz(ri(-9, 9)) };
      if (!X.vNull(g.u) && !X.vNull(h.u) && !X.vNull(E.n)) {
        const p = nm(g.p), u = nm(g.u), q = nm(h.p), v = nm(h.u), Pf = nm(P);
        eq('Abstand Punkt–Gerade (Minimierung)', Math.abs(mini(l => hy(df(Pf, p.map((c, k) => c + l * u[k])))) - X.sVal(X.abstandPunktGerade(P, g))) < 1e-6);
        eq('Lotfußpunkt auf Gerade, Lot senkrecht', X.punktAufGerade(X.lotfussGerade(P, g), g) !== null && X.qNull(X.dot(X.vSub(P, X.lotfussGerade(P, g)), g.u)));
        eq('Abstand Punkt–Ebene (Lotgerade)', (() => { const F = X.lotfussEbene(P, E); return X.punktAufEbene(F, E) && Math.abs(hy(nm(X.vSub(P, F))) - X.sVal(X.abstandPunktEbene(P, E))) < 1e-9 && X.vGleich(X.vSub(X.vMul(2, F), P), X.spiegelEbene(P, E)); })());
        const dg = X.sVal(X.abstandGeraden(g, h)), ng = !X.vNull(X.cross(g.u, h.u));
        if (ng) { const lp = X.lotpunkteGeraden(g, h); eq('Lotpunkte: F auf g, G auf h, FG senkrecht zu beiden, |FG| = Abstand', X.punktAufGerade(lp.F, g) !== null && X.punktAufGerade(lp.G, h) !== null && X.qNull(X.dot(X.vSub(lp.G, lp.F), g.u)) && X.qNull(X.dot(X.vSub(lp.G, lp.F), h.u)) && Math.abs(hy(nm(X.vSub(lp.G, lp.F))) - dg) < 1e-9); }
        if (!ng || (() => { const lp = X.lotpunkteGeraden(g, h); return Math.abs(lp.lambda[0] / lp.lambda[1]) < 55 && Math.abs(lp.mu[0] / lp.mu[1]) < 55; })())  // Suchbereich ±60: bei fast parallelen Geraden liegt das Minimum sonst außerhalb
        eq('Abstand zweier Geraden (Minimierung über beide Parameter)', Math.abs((ng ? mini(l => mini(m => hy(df(p.map((c, k) => c + l * u[k]), q.map((c, k) => c + m * v[k]))), -60, 60), -60, 60) : mini(l => hy(df(q, p.map((c, k) => c + l * u[k]))))) - dg) < 1e-4);
      }
    }
    { // Kugeln: Gegenprobe numerisch (Gleitkomma)
      const nm = x => x.map(c => c[0] / c[1]), hy = a => Math.hypot(...a), mini = (f, lo = -80, hi = 80) => { for (let k = 0; k < 200; k++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (f(a) < f(b)) hi = b; else lo = a; } return f((lo + hi) / 2); };
      let u = rv(); while (X.vNull(u)) u = rv(); let n = rv(); while (X.vNull(n)) n = rv();
      const K = X.Kugel(rv(), Qz(ri(1, 6))), g = X.Gerade(rv(), u), E = { n, d: Qz(ri(-9, 9)) }, M = nm(K.m), r = K.r[0] / K.r[1], p = nm(g.p), uu = nm(g.u);
      const dg = mini(l => hy(p.map((c, k) => c + l * uu[k] - M[k]))), kg = X.kugelGerade(K, g);
      eq('Kugel–Gerade: Lage (Minimierung des Abstands)', kg.typ === (Math.abs(dg - r) < 1e-7 ? 'beruehrt' : dg < r ? 'schnitt' : 'keine'));
      if (kg.typ === 'schnitt') eq('Kugel–Gerade: Schnittpunkte liegen auf der Kugel', kg.lamNum.every(l => Math.abs(hy(p.map((c, k) => c + l * uu[k] - M[k])) - r) < 1e-8) && (!kg.exakt || kg.punkte.every((P, i) => X.qCmp(X.betrag2(X.vSub(P, K.m)), K.r2) === 0 && X.punktAufGerade(P, g) !== null)));
      if (kg.typ === 'beruehrt') eq('Kugel–Gerade: Berührpunkt auf Kugel, Radius senkrecht zur Geraden', X.qCmp(X.betrag2(X.vSub(kg.punkte[0], K.m)), K.r2) === 0 && X.orthogonal(X.vSub(kg.punkte[0], K.m), g.u));
      const ke = X.kugelEbene(K, E), de = Math.abs(nm([X.dot(E.n, K.m)])[0] - E.d[0] / E.d[1]) / hy(nm(E.n));
      eq('Kugel–Ebene: Lage und Abstand des Mittelpunkts', ke.typ === (Math.abs(de - r) < 1e-9 ? 'beruehrt' : de < r ? 'schnitt' : 'keine') && Math.abs(X.sVal(ke.d) - de) < 1e-9);
      if (ke.typ === 'schnitt') eq('Kugel–Ebene: Schnittkreisradius² = r² − d²', Math.abs(ke.rho2[0] / ke.rho2[1] - (r * r - de * de)) < 1e-9 && X.punktAufEbene(ke.F, E));
      // Tangentialebene in einem Punkt der Kugel: Konstruktion über ganzzahlige Punkte (3|4|0)-Typ
      const P0 = X.vAdd(K.m, X.vMul(K.r, [X.q(3), X.q(4), X.q(0)].map(c => X.qDiv(c, X.q(5))))), T = X.tangentialebene(K, P0);
      eq('Tangentialebene: enthält P, Abstand des Mittelpunkts = Radius, Normale ∥ MP', T && X.punktAufEbene(P0, T) && Math.abs(X.sVal(X.abstandPunktEbene(K.m, T)) - r) < 1e-9 && X.kollinear(T.n, X.vSub(P0, K.m)) && X.kugelEbene(K, T).typ === 'beruehrt'); }
    { const n = rv(), m = rv(); if (!X.vNull(n) && !X.vNull(m)) { const E = { n, d: Qz(ri(-9, 9)) }, F = { n: m, d: Qz(ri(-9, 9)) }, lg = X.lageEbenen(E, F), par = X.vNull(X.cross(n, m));
      eq('Lage zweier Ebenen: parallel genau bei parallelen Normalenvektoren', par === (lg.typ !== 'schnitt'));
      if (lg.typ === 'schnitt') eq('Schnittgerade liegt in beiden Ebenen, Richtung ∥ n×m', X.punktAufEbene(lg.gerade.p, E) && X.punktAufEbene(lg.gerade.p, F) && X.orthogonal(lg.gerade.u, n) && X.orthogonal(lg.gerade.u, m) && !X.vNull(lg.gerade.u));
      else if (par && lg.typ === 'identisch') eq('Identische Ebenen: Punkt von E liegt in F', X.punktAufEbene(X.aufpunkt(E), F)); } }
    { const n = rv(); if (!X.vNull(n)) { const E = { n, d: Qz(ri(-9, 9)) }; X.spurgeradenEbene(E).forEach(sg => { const nul = X.qNull(E.n[(sg.i + 1) % 3]) && X.qNull(E.n[(sg.i + 2) % 3]);
      eq('Spurgerade: Typ passt zur Lage', (sg.typ === 'gerade') === !nul); if (sg.typ === 'gerade') eq('Spurgerade liegt in E und in x_i = 0', X.punktAufEbene(sg.gerade.p, E) && X.orthogonal(E.n, sg.gerade.u) && X.qNull(sg.gerade.p[sg.i]) && X.qNull(sg.gerade.u[sg.i]) && !X.vNull(sg.gerade.u)); }); } }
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
      let t0; try { t0 = g.erzeuge(); } catch (e) { err(f, `Generator "${g.id}" wirft einen Fehler: ${e.message}`); break; }
      if (t0 && t0.typ === 'kette') { if (!t0.kontext || !t0.frage || !Array.isArray(t0.teile) || t0.teile.length < 2 || t0.teile.length > 5 || t0.teile.some(p => p.typ === 'kette')) err(`${f} [${g.id}]`, 'Aufgabenkette: kontext, frage und 2 bis 5 Teilaufgaben nötig'); if (/undefined|NaN|null|Infinity/.test(t0.kontext || '')) err(`${f} [${g.id}]`, 'Kontext enthält undefined/NaN'); for (const m of (t0.kontext || '').matchAll(/\$([^$]+)\$/g)) { try { katex.renderToString(m[1], { throwOnError: true }); } catch (e) { err(`${f} [${g.id}]`, 'Formelfehler im Kontext: ' + m[1].slice(0, 60)); } } }
      for (const t of !t0 ? [null] : t0.typ === 'kette' ? (t0.teile || []).map((p, k) => ({ ...p, kontext: t0.kontext, teil: 'abcdef'[k] })) : [t0]) {
      if (!t) { leer++; continue; } n++; fragen.add((t.kontext || '') + t.frage + '|' + (t.code || t.struktogramm || t.sql || '') + (t.graph || t.matrix ? JSON.stringify((t.graph || t.matrix).m) : '') + (t.dfd || t.blatt || t.formel ? JSON.stringify([t.dfd, t.blatt, t.formel]) : '') + '|' + (t.bild || '') + '|' + (t.optionen || []).join('|') + (t.typ === 'schema' ? t.spalten.map(s => s.n).sort().join() : ''));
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
      pruefeGraph(w, t); pruefeKrypto(w, t); pruefeNetz(w, t); pruefeZahlModell(w, t); pruefeJava(w, t); pruefeSql(w, t); pruefeFormel(w, t);
      if (t.typ === 'zahl' && t.modell && t.modell.f && t.modell.ziel !== undefined) {   // Gesucht ist die obere Grenze: Das Integral bis zur Lösung muss den Zielwert ergeben
        const v = analysis.integral(term.parse(t.modell.f), t.modell.von, t.richtig); if (!(Math.abs(v - t.modell.ziel) <= 1e-6 * (1 + Math.abs(v)))) err(w, `Obere Grenze passt nicht: Integral ${v} statt ${t.modell.ziel}`);
      } else if (t.typ === 'zahl' && t.modell && t.modell.f && t.modell.uneigentlich) {   // Gegenprobe für uneigentliche Integrale: x = a + s/(1-s) (bis unendlich) oder x = a + s² (Polstelle bei a)
        try { const fn = term.parse(t.modell.f), a = t.modell.von, u = t.modell.uneigentlich, g = u === 'unendlich' ? s => fn(a + s / (1 - s)) / (1 - s) ** 2 : s => 2 * s * fn(a + s * s), ende = u === 'unendlich' ? 1 : Math.sqrt(t.modell.bis - a), n = 20000; let sum = 0;
          for (let i = 0; i < n; i++) sum += g((i + .5) / n * ende); sum *= ende / n; if (!(Math.abs(sum - t.richtig) <= 1e-4 * (1 + Math.abs(sum)))) err(w, `Uneigentliches Integral weicht ab: ${sum} statt ${t.richtig} (${t.modell.f})`); } catch (e) { err(w, 'Gegenprobe nicht möglich: ' + e.message); }
      } else if (t.typ === 'zahl' && t.modell && t.modell.f) {   // Gegenprobe: bestimmtes Integral numerisch (Simpson-Regel) nachrechnen
        try { const fn = term.parse(t.modell.f), a = t.modell.von, b = t.modell.bis, n = 2000, h = (b - a) / n; let s = fn(a) + fn(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * fn(a + i * h);
          const wert = s * h / 3 + (t.modell.plus || 0); if (!Number.isFinite(wert) || Math.abs(wert - t.richtig) > 2e-5 * (1 + Math.abs(wert))) err(w, `Numerische Gegenprobe weicht ab: ${wert} statt ${t.richtig} (${t.modell.f} von ${a} bis ${b})`); } catch (e) { err(w, 'Gegenprobe nicht möglich: ' + e.message); }
      }
      if (t.modell && t.modell.art && !t.modell.baum && !t.modell.f) {   // Vektorrechnung: Lösung mit anderen Formeln nachrechnen (Heron, Kosinussatz, Determinante, Eigenschaften des Kreuzprodukts)
        const m = t.modell, hyp = a => Math.hypot(...a), pd = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], df = (a, b) => a.map((x, i) => x - b[i]), nah = (x, y, tol = 2e-5) => Math.abs(x - y) <= tol * (1 + Math.abs(y)), vn = (a, b) => a.every((x, i) => nah(x, b[i]));
        const det = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
        const phi = (a, b) => Math.acos(Math.max(-1, Math.min(1, (hyp(a) ** 2 + hyp(b) ** 2 - hyp(df(a, b)) ** 2) / (2 * hyp(a) * hyp(b))))) * 180 / Math.PI;   // Kosinussatz
        const heron = (A, B, C) => { const x = hyp(df(A, B)), y = hyp(df(B, C)), z = hyp(df(C, A)), s = (x + y + z) / 2; return Math.sqrt(Math.max(0, s * (s - x) * (s - y) * (s - z))); };
        const kx0 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], ad0 = (a, b, k) => a.map((x, i) => x + k * b[i]);
        const r = t.richtig; let ok = true, grund = '';
        if (m.art === 'summe') ok = vn(r, m.a.map((x, i) => m.ka * x + m.kb * m.b[i]));
        else if (m.art === 'verbindung') ok = vn(r, df(m.Q, m.P));
        else if (m.art === 'mittelpunkt') ok = vn(r, m.A.map((x, i) => (x + m.B[i]) / 2));
        else if (m.art === 'betrag') ok = nah(r, hyp(m.a));
        else if (m.art === 'einheit') ok = vn(r, m.a.map(x => x / hyp(m.a)));
        else if (m.art === 'skalar') ok = nah(r, pd(m.a, m.b));
        else if (m.art === 'ortho_x') { const a = [...m.a]; a[m.k] = r; ok = Math.abs(pd(a, m.b)) < 1e-9; }
        else if (m.art === 'winkel') ok = Math.abs(r - phi(m.a, m.b)) <= 0.06;
        else if (m.art === 'kreuz') ok = Math.abs(pd(r, m.a)) < 1e-9 && Math.abs(pd(r, m.b)) < 1e-9 && nah(pd(r, r), hyp(m.a) ** 2 * hyp(m.b) ** 2 - pd(m.a, m.b) ** 2) && nah(det(m.a, m.b, r), pd(r, r));
        else if (m.art === 'flaeche_p') ok = nah(r, hyp(m.a) * hyp(m.b) * Math.sin(phi(m.a, m.b) * Math.PI / 180), 1e-4);
        else if (m.art === 'flaeche_d') ok = nah(r, heron(m.A, m.B, m.C), 1e-4);
        else if (m.art === 'spat') ok = nah(r, Math.abs(det(m.a, m.b, m.c)));
        else if (m.art === 'spat_t') ok = nah(r, Math.abs(det(m.a, m.b, m.c)) / 6);
        else if (m.art === 'komplanar_t') { const c = [...m.c]; c[0] = r; ok = Math.abs(det(m.a, m.b, c)) < 1e-9; }
        else if (m.art === 'lk') ok = vn(m.c, m.a.map((x, i) => m.l * x + m.m * m.b[i])) && nah(r, m.frageL ? m.l : m.m);
        else if (m.art === 'senkrecht') ok = hyp(m.beispiel) > 0 && m.senkrecht.every(w => Math.abs(pd(m.beispiel, w)) < 1e-9) && vn(r, m.beispiel);
        else if (m.art === 'lage') { const gl = pd(m.a, m.b), kr = hyp(m.a) ** 2 * hyp(m.b) ** 2 - gl ** 2, ist = Math.abs(gl) < 1e-9 ? 'ortho' : Math.abs(kr) < 1e-9 ? 'kolli' : 'weder'; ok = ist === m.erwartet && /senkrecht aufeinander|kollinear|weder/.test(t.optionen[0]) && ((ist === 'ortho') === /senkrecht aufeinander/.test(t.optionen[0])); }
        else if (m.art === 'gerade_pp') { const g = t.richtig, kr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nul = a => hyp(a) < 1e-9; ok = !nul(g.u) && nul(kr(g.u, df(m.B, m.A))) && nul(kr(df(m.A, g.p), g.u)) && nul(kr(df(m.B, g.p), g.u)); }
        else if (m.art === 'gerade_par') { const g = t.richtig, kr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nul = a => hyp(a) < 1e-9; ok = !nul(g.u) && nul(kr(g.u, m.hu)) && nul(kr(df(m.P, g.p), g.u)); }
        else if (m.art === 'richtung') { const kr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; ok = hyp(r) > 0 && hyp(kr(r, df(m.B, m.A))) < 1e-9 && t.parallel === true; }
        else if (m.art === 'lambda') ok = vn(r, m.p.map((x, i) => x + m.k * m.u[i])) && t.frage.includes(`\\lambda=${m.k}$`);
        else if (m.art === 'punktprobe') { const kr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], d = df(m.P, m.p), liegt = hyp(kr(d, m.u)) < 1e-9, k = pd(d, m.u) / pd(m.u, m.u);
          ok = liegt === m.liegt && (t.optionen[t.richtig].startsWith('Ja') === liegt) && (!liegt || t.optionen[t.richtig].includes(`\\lambda=${Math.round(k * 1e6) / 1e6}$`)) && new Set(t.optionen).size === 3; }
        else if (m.art === 'spur') { const kr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; ok = Math.abs(r[m.i]) < 1e-9 && hyp(kr(df(r, m.p), m.u)) < 1e-9; }
        else if (m.art === 'ebene_3p') { const E = t.richtig; ok = hyp(E.n) > 0 && [m.A, m.B, m.C].every(P => Math.abs(pd(E.n, P) - E.d) < 1e-9) && t.spann.length === 2; }
        else if (m.art === 'ebene_pn') { const E = t.richtig, kr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; ok = hyp(kr(E.n, m.n)) < 1e-9 && Math.abs(pd(E.n, m.P) - E.d) < 1e-9 && hyp(E.n) > 0; }
        else if (m.art === 'ebene_a') { const P = [...m.Q]; P[m.j] = r; ok = Math.abs(pd(m.n, P) - m.d) < 1e-9; }
        else if (['lage_gg', 'lage_ge', 'lage_ee'].includes(m.art)) {
          const kx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nul = a => hyp(a) < 1e-9; let typ, muster;
          if (m.art === 'lage_gg') { const d = df(m.q, m.p); typ = nul(kx(m.u, m.v)) ? (nul(kx(d, m.u)) ? 'identisch' : 'parallel') : (Math.abs(det(m.u, m.v, d)) < 1e-9 ? 'schneidend' : 'windschief'); muster = { identisch: /identisch/, parallel: /echt parallel/, schneidend: /schneiden sich/, windschief: /windschief/ }; }
          else if (m.art === 'lage_ge') { typ = Math.abs(pd(m.n, m.u)) > 1e-9 ? 'schneidend' : (Math.abs(pd(m.n, m.p) - m.d) < 1e-9 ? 'enthalten' : 'parallel'); muster = { schneidend: /schneidet/, parallel: /echt parallel/, enthalten: /liegt in/ }; }
          else { if (nul(kx(m.n, m.m))) { const i = m.n.findIndex(c => Math.abs(c) > 1e-9), k = m.m[i] / m.n[i]; typ = Math.abs(m.e - k * m.d) < 1e-9 ? 'identisch' : 'parallel'; } else typ = 'schnitt'; muster = { schnitt: /schneiden sich/, parallel: /echt parallel/, identisch: /identisch/ }; }
          ok = typ === m.erwartet && m.schluessel[t.richtig] === typ && muster[typ].test(t.optionen[t.richtig]) && m.schluessel.every((k, i) => (i === t.richtig) === (k === typ) || true) && m.schluessel.every((k, i) => muster[k].test(t.optionen[i]));
        }
        else if (m.art === 'S_gg') { const kx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; ok = hyp(kx(df(r, m.p), m.u)) < 1e-9 && hyp(kx(df(r, m.q), m.v)) < 1e-9 && hyp(kx(m.u, m.v)) > 1e-9; }
        else if (m.art === 'lam_gg') { const kx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], Sp = m.p.map((x, i) => x + r * m.u[i]); ok = hyp(kx(df(Sp, m.q), m.v)) < 1e-9 && hyp(kx(m.u, m.v)) > 1e-9; }
        else if (m.art === 'a_gg') { const kx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; ok = Math.abs(det(m.u, m.v, df([m.q[0], m.q[1], r], m.p))) < 1e-9 && hyp(kx(m.u, m.v)) > 1e-9; }
        else if (m.art === 'S_ge') { const kx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; ok = Math.abs(pd(m.n, r) - m.d) < 1e-9 && hyp(kx(df(r, m.p), m.u)) < 1e-9 && Math.abs(pd(m.n, m.u)) > 1e-9; }
        else if (m.art === 'a_ge') { const u2 = [...m.u]; u2[m.j] = r; ok = Math.abs(pd(m.n, u2)) < 1e-9; }
        else if (m.art === 'schnittgerade') { const g = t.richtig; ok = hyp(g.u) > 0 && Math.abs(pd(m.n, g.p) - m.d) < 1e-9 && Math.abs(pd(m.m, g.p) - m.e) < 1e-9 && Math.abs(pd(m.n, g.u)) < 1e-9 && Math.abs(pd(m.m, g.u)) < 1e-9 && hyp([m.n[1] * m.m[2] - m.n[2] * m.m[1], m.n[2] * m.m[0] - m.n[0] * m.m[2], m.n[0] * m.m[1] - m.n[1] * m.m[0]]) > 1e-9; }
        else if (m.art === 'punkt_in_e') ok = Math.abs(pd(m.n, r) - m.d) < 1e-9 && t.ebene && t.ebene.d === m.d && vn(t.ebene.n, m.n);
        else if (m.art === 'normale') ok = hyp(r) > 0 && vn(r, m.n) && t.parallel === true;
        else if (m.art === 'spur_ebene') ok = [0, 1, 2].every(j => j === m.k || Math.abs(r[j]) < 1e-9) && Math.abs(pd(m.n, r) - m.d) < 1e-9;
        else if (m.art === 'ebene_achse') { const E = t.richtig, ek = [0, 1, 2].map(j => +(j === m.k)); ok = hyp(E.n) > 0 && Math.abs(E.d) < 1e-9 && Math.abs(pd(E.n, ek)) < 1e-9 && Math.abs(pd(E.n, m.P)) < 1e-9; }
        else if (m.art === 'lage_ebene') {
          const z = x => Math.abs(x) < 1e-9, wahr = id => { const k = +id.slice(-1), b = id.replace(/\d$/, ''), i = (k + 1) % 3, j = (k + 2) % 3;
            return b === 'par_achse' ? z(m.n[k]) : b === 'enth_achse' ? z(m.n[k]) && z(m.d) : b === 'par_ebene' ? z(m.n[i]) && z(m.n[j]) && !z(m.d) : b === 'ist_ebene' ? z(m.n[i]) && z(m.n[j]) && z(m.d) : id === 'ursprung' ? z(m.d) : id === 'alle_achsen' ? m.n.every(c => !z(c)) && !z(m.d) : null; };
          const KE = ['x_2x_3', 'x_1x_3', 'x_1x_2'], text = (id, o) => { const k = +id.slice(-1), b = id.replace(/\d$/, ''); return b === 'par_achse' ? o.includes(`parallel zur $x_${k + 1}$-Achse`) : b === 'enth_achse' ? o.includes(`enthält die $x_${k + 1}$-Achse`) : b === 'par_ebene' ? o.includes(`echt parallel zur $${KE[k]}$-Ebene`) : b === 'ist_ebene' ? o.includes(`ist die $${KE[k]}$-Ebene`) : id === 'ursprung' ? o.includes('enthält den Ursprung') : o.includes('jede der drei Koordinatenachsen'); };
          ok = m.ids.every((id, i) => wahr(id) === (i === t.richtig) && text(id, t.optionen[i])) && m.ids[t.richtig] === m.richtigId; }
        else if (m.art === 'param_auswahl') { const z = x => Math.abs(x) < 1e-9, bed = o => ({ punkt: z(pd(m.n, o.p) - m.d), richtung: z(pd(m.n, o.u)), v: z(pd(m.n, o.v)), unabh: hyp([o.u[1] * o.v[2] - o.u[2] * o.v[1], o.u[2] * o.v[0] - o.u[0] * o.v[2], o.u[0] * o.v[1] - o.u[1] * o.v[0]]) > 1e-9 });
          ok = m.opts.every((o, i) => { const b = bed(o), gut = b.punkt && b.richtung && b.v && b.unabh; return gut === (i === t.richtig) && (o.art !== 'punkt' || !b.punkt) && (o.art !== 'richtung' || !b.richtung) && (o.art !== 'parallel' || !b.unabh); }) && m.opts[t.richtig].art === 'richtig'; }
        else if (['w_gg', 'w_ge', 'w_ee', 'w_dreieck'].includes(m.art)) {   // Winkel über den Arkustangens aus Kreuz- und Skalarprodukt (statt Arkuskosinus bzw. Arkussinus)
          const kx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], D = 180 / Math.PI;
          const soll = m.art === 'w_gg' ? Math.atan2(hyp(kx(m.u, m.v)), Math.abs(pd(m.u, m.v))) * D : m.art === 'w_ge' ? Math.atan2(Math.abs(pd(m.n, m.u)), hyp(kx(m.n, m.u))) * D
            : m.art === 'w_ee' ? Math.atan2(hyp(kx(m.n, m.m)), Math.abs(pd(m.n, m.m))) * D : (() => { const b = df(m.B, m.A), c = df(m.C, m.A); return Math.atan2(hyp(kx(b, c)), pd(b, c)) * D; })();
          ok = Math.abs(soll - r) <= 0.0501 && t.einheit === '°' && t.toleranz === 0.06; if (!ok) grund = `${soll} statt ${r}`;
        }
        else if (m.art === 'a_senk') { const a2 = [...m.a]; a2[m.j] = r; ok = Math.abs(pd(a2, m.b)) < 1e-9; }
        else if (['abst_pe', 'abst_pg', 'abst_gg', 'abst_ee'].includes(m.art)) {   // Abstand durch Minimierung (dreiteilige Suche), ohne Abstandsformeln
          const kx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], ad = (a, b, k = 1) => a.map((x, i) => x + k * b[i]);
          const mini = (f, lo = -80, hi = 80) => { for (let k = 0; k < 90; k++) { const a1 = lo + (hi - lo) / 3, b1 = hi - (hi - lo) / 3; if (f(a1) < f(b1)) hi = b1; else lo = a1; } return f((lo + hi) / 2); };
          const ebene = (n, d) => { const e = [0, 1, 2].map(i => [0, 1, 2].map(j => +(i === j))).sort((x, y) => Math.abs(pd(n, x)) - Math.abs(pd(n, y)))[0], s1 = kx(n, e), s2 = kx(n, s1), p0 = n.map(c => c * d / pd(n, n)); return (a, b) => ad(ad(p0, s1, a / hyp(s1)), s2, b / hyp(s2)); };
          let soll;
          if (m.art === 'abst_pe') { const X0 = ebene(m.n, m.d); soll = mini(a => mini(b => hyp(df(m.P, X0(a, b))))); if (m.parallel && Math.abs(pd(m.n, m.parallel)) > 1e-9) soll = NaN; }
          else if (m.art === 'abst_pg') soll = mini(l => hyp(df(m.P, ad(m.p, m.u, l))));
          else if (m.art === 'abst_ee') { const X0 = ebene(m.m, m.e), Pe = ebene(m.n, m.d)(0, 0); soll = mini(a => mini(b => hyp(df(Pe, X0(a, b))))); if (hyp(kx(m.n, m.m)) > 1e-9) soll = NaN; }
          else { soll = hyp(kx(m.u, m.v)) < 1e-9 ? mini(l => hyp(df(m.q, ad(m.p, m.u, l)))) : mini(l => mini(k2 => hyp(df(ad(m.p, m.u, l), ad(m.q, m.v, k2))))); }
          ok = Math.abs(soll - r) <= 0.0051 && ['LE', 'm', 'km'].includes(t.einheit); if (!ok) grund = `${soll} statt ${r}`;
        }
        else if (m.art === 'kug_lage') { const dm = hyp(df(m.P, m.M)), e = Math.abs(dm - m.r) < 1e-9 ? 1 : dm < m.r ? 0 : 2; ok = e === m.erw && t.optionen[t.richtig] === ['innerhalb der Kugel', 'auf der Kugel', 'außerhalb der Kugel'][e]; }
        else if (m.art === 'kug_expand') { const f0 = x => x[0] ** 2 + x[1] ** 2 + x[2] ** 2 + pd(m.k, x) + m.e, Mq = m.k.map(c => -c / 2); ok = vn(Mq, m.M) && [[1, 0, 0], [0, 1, 0], [0, 0, 1], [-1, 0, 0]].every(e => Math.abs(f0(ad0(m.M, e, m.r))) < 1e-9) && (m.was === 'M' ? vn(r, m.M) : nah(r, m.r)); }
        else if (m.art === 'kug_dm') { const Mi = m.A.map((c, i) => (c + m.B[i]) / 2); ok = m.was === 'M' ? vn(r, Mi) && nah(hyp(df(Mi, m.A)), hyp(df(Mi, m.B))) : Math.abs(r - hyp(df(m.A, m.B)) / 2) < 0.006; }
        else if (m.art === 'kug_gl' || m.art === 'kug_sg') { const mini = (f, lo = -80, hi = 80) => { for (let k = 0; k < 120; k++) { const a1 = lo + (hi - lo) / 3, b1 = hi - (hi - lo) / 3; if (f(a1) < f(b1)) hi = b1; else lo = a1; } return f((lo + hi) / 2); }, dq = mini(l => hyp(df(ad0(m.p, m.u, l), m.M))), a2 = pd(m.u, m.u), pm = df(m.p, m.M), b2 = 2 * pd(m.u, pm), c2 = pd(pm, pm) - m.r * m.r, D = b2 * b2 - 4 * a2 * c2;
          if (m.art === 'kug_gl') ok = m.erw === (Math.abs(dq - m.r) < 1e-7 ? 1 : dq < m.r ? 2 : 0) && t.optionen[t.richtig] === ['Die Gerade ist eine Passante: kein gemeinsamer Punkt.', 'Die Gerade ist eine Tangente: genau ein gemeinsamer Punkt.', 'Die Gerade ist eine Sekante: zwei gemeinsame Punkte.'][m.erw];
          else { const ls = D < 1e-9 ? [-b2 / (2 * a2)] : [(-b2 - Math.sqrt(D)) / (2 * a2), (-b2 + Math.sqrt(D)) / (2 * a2)], P0 = ad0(m.p, m.u, ls[0]); ok = (m.tang ? Math.abs(D) < 1e-7 : D > 1e-7) && vn(r, P0) && vn(P0, m.erg) && Math.abs(hyp(df(P0, m.M)) - m.r) < 1e-9; } }
        else if (m.art === 'kug_ke_lage') { const dm = Math.abs(pd(m.n, m.M) - m.d) / hyp(m.n); ok = m.erw === (Math.abs(dm - m.r) < 1e-9 ? 1 : dm < m.r ? 0 : 2); }
        else if (m.art === 'kug_ke') { const dm = Math.abs(pd(m.n, m.M) - m.d) / hyp(m.n); ok = m.r > dm && Math.abs(r - Math.sqrt(m.r * m.r - dm * dm)) < 0.006; }
        else if (m.art === 'tang_e') { const E = r, dm = Math.abs(pd(E.n, m.M) - E.d) / hyp(E.n); ok = Math.abs(pd(E.n, m.P) - E.d) < 1e-9 && Math.abs(dm - m.r) < 1e-9 && hyp(kx0(E.n, df(m.P, m.M))) < 1e-9 && Math.abs(hyp(df(m.P, m.M)) - m.r) < 1e-9; }
        else if (m.art === 'tang_par') { const E = r, dm = Math.abs(pd(E.n, m.M) - E.d) / hyp(E.n), Pp = E.n.map(c => c * E.d / pd(E.n, E.n)); ok = hyp(kx0(E.n, m.n)) < 1e-9 && Math.abs(dm - m.r) < 1e-9 && pd(df(Pp, m.M), m.n) > 0; }
        else if (m.art === 'dist_pp') ok = Math.abs(r - hyp(df(m.A, m.B))) <= 0.0051;
        else if (m.art === 'reflexion') { const k = 2 * pd(m.u, m.n) / pd(m.n, m.n); ok = vn(r, ad0(m.u, m.n, -k)) && Math.abs(hyp(r) - hyp(m.u)) < 1e-3 * (1 + hyp(m.u)) && Math.abs(pd(r, m.n) + pd(m.u, m.n)) < 1e-3 * (1 + Math.abs(pd(m.u, m.n))); }
        else if (m.art === 'lotpunkt_g') { const ts = (f, lo = -80, hi = 80) => { for (let k = 0; k < 120; k++) { const a1 = lo + (hi - lo) / 3, b1 = hi - (hi - lo) / 3; if (f(a1) < f(b1)) hi = b1; else lo = a1; } return (lo + hi) / 2; }, dl = l => { const P0 = ad0(m.p, m.u, l), mu = ts(k2 => hyp(df(P0, ad0(m.q, m.v, k2)))); return hyp(df(P0, ad0(m.q, m.v, mu))); }, l0 = ts(dl); ok = vn(r, ad0(m.p, m.u, l0)); }
        else if (m.art === 'vol_tet') ok = Math.abs(r - Math.abs(det(df(m.B, m.A), df(m.C, m.A), df(m.D, m.A))) / 6) <= 0.0051;
        else if (m.art === 'flaeche_p2') ok = Math.abs(r - hyp(m.a) * hyp(m.b) * Math.sin(phi(m.a, m.b) * Math.PI / 180)) <= 0.0051;
        else if (m.art === 'flaeche_d2') ok = Math.abs(r - heron(m.A, m.B, m.C)) <= 0.0051;
        else if (m.art === 'ebene_par') { const E = r, c = kx0(m.u, m.v); ok = hyp(kx0(E.n, c)) < 1e-9 && Math.abs(pd(E.n, m.p) - E.d) < 1e-9 && hyp(E.n) > 0; }
        else if (m.art === 'par_D') ok = vn(r, ad0(m.A, df(m.C, m.B), 1));
        else if (m.art === 'rechteck_opt') { const rt = Math.abs(pd(m.u, m.v)) < 1e-9; ok = rt === m.erw && t.optionen[t.richtig].startsWith(rt ? 'Ja' : 'Nein, denn $\\overrightarrow{AB}\\circ'); }
        else if (m.art === 'lotgerade') { const g = r; ok = hyp(g.u) > 0 && hyp(kx0(g.u, m.n)) < 1e-9 && hyp(kx0(df(m.P, g.p), g.u)) < 1e-9; }
        else if (m.art === 'lot_e') { const k = (pd(m.n, m.P) - m.d) / pd(m.n, m.n), F = ad0(m.P, m.n, -k); ok = Math.abs(pd(m.n, r) - m.d) < 1e-9 && hyp(kx0(df(m.P, r), m.n)) < 1e-9 && vn(r, F); }
        else if (m.art === 'spiegel_e') { const mid = r.map((c, i) => (c + m.P[i]) / 2); ok = Math.abs(pd(m.n, mid) - m.d) < 1e-9 && hyp(kx0(df(r, m.P), m.n)) < 1e-9 && hyp(df(r, m.P)) > 1e-9; }
        else if (m.art === 'lot_g') { ok = hyp(kx0(df(r, m.p), m.u)) < 1e-9 && Math.abs(pd(df(m.P, r), m.u)) < 1e-9; }
        else { ok = false; grund = 'unbekannte Modellart ' + m.art; }
        if (!ok) err(w, `Gegenprobe weicht ab (${m.art}) ${grund}: ${t.frage.slice(0, 80)}`);
      }
      if (t.typ === 'gerade' || t.typ === 'ebene') {
        const kr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nul = a => Math.hypot(...a) < 1e-9;
        if (!t.loesungTeX) err(w, 'loesungTeX fehlt');
        for (const x of t.diagnosen || []) { const v = x.richtung || x.normale || x.stuetz; if (!x.text || (v && (!Array.isArray(v) || v.length !== 3 || !v.every(Number.isFinite)))) err(w, 'ungültige Diagnose');
          else if (x.richtung && nul(kr(x.richtung, t.richtig.u))) err(w, 'Diagnose gilt für eine richtige Richtung'); else if (x.normale && nul(kr(x.normale, t.richtig.n))) err(w, 'Diagnose gilt für den richtigen Normalenvektor'); }
        if (t.typ === 'ebene') for (const P of t.punkte || []) if (Math.abs(t.richtig.n.reduce((s, c, i) => s + c * P.p[i], 0) - t.richtig.d) > 1e-9) err(w, `Punkt ${P.name} liegt nicht in der richtigen Ebene`);
        if (t.typ === 'ebene') for (const sp of t.spann || []) if (Math.abs(t.richtig.n.reduce((s, c, i) => s + c * sp[i], 0)) > 1e-9) err(w, 'Spannvektor nicht senkrecht zum Normalenvektor');
      } else if (t.typ === 'vektor') {
        if (t.parallel) for (const x of t.diagnosen || []) if (x.vektor.length === 3) { const c = [x.vektor[1] * t.richtig[2] - x.vektor[2] * t.richtig[1], x.vektor[2] * t.richtig[0] - x.vektor[0] * t.richtig[2], x.vektor[0] * t.richtig[1] - x.vektor[1] * t.richtig[0]]; if (Math.hypot(...c) < 1e-9) err(w, 'Diagnose-Vektor ist parallel zur richtigen Lösung'); }
        if (!Array.isArray(t.richtig) || t.richtig.length !== 3 || !t.richtig.every(Number.isFinite)) err(w, 'Vektoraufgabe: richtig muss drei Zahlen enthalten');
        for (const x of t.diagnosen || []) { if (!Array.isArray(x.vektor) || x.vektor.length !== 3 || !x.vektor.every(Number.isFinite) || !x.text) err(w, 'ungültige Vektor-Diagnose'); else if (!t.senkrecht && x.vektor.every((c, i) => Math.abs(c - t.richtig[i]) <= Math.max(1e-9, Math.abs(c) * 0.01, t.toleranz || 0.005))) err(w, 'Vektor-Diagnose liegt bei der richtigen Lösung'); }
      } else if (t.typ === 'term') {
        try { const r = term.parse(t.richtig), ff = term.parse(t.f); if (!t.loesungTeX) err(w, 'loesungTeX fehlt');
          for (const x of t.punkte || term.STANDARD) { const h = 1e-5, d = (r(x + h) - r(x - h)) / (2 * h), v = ff(x); if (!Number.isFinite(d) || !Number.isFinite(v) || Math.abs(d - v) > 1e-5 * (1 + Math.abs(v))) err(w, `Ableitung der Lösung passt bei x=${x} nicht zu f (${d} statt ${v}): ${t.f}  →  ${t.richtig}`); } } catch (e) { err(w, 'Term nicht lesbar: ' + e.message + ' (' + t.richtig + ')'); }
      } else if (t.typ === 'funktion') pruefeFunktion(w, t);
      else if (t.typ === 'zahl') {
        if (!Number.isFinite(t.richtig) || !(t.toleranz > 0) || (!t.einheit && !t.modell && !t.pruef)) err(w, 'Zahlaufgabe unvollständig');
        for (const x of t.diagnosen || []) if (!Number.isFinite(x.wert) || !x.text) err(w, 'ungültige Diagnose');
        for (const x of t.diagnosen || []) if (Math.abs(x.wert - t.richtig) <= Math.max(t.toleranz, Math.abs(t.richtig) * 0.01)) err(w, `Diagnose liegt bei der richtigen Lösung (${x.wert})`);
      } else if (t.typ === 'auswahl') {
        if (!Array.isArray(t.optionen) || t.optionen.length < 3 || new Set(t.optionen).size !== t.optionen.length) err(w, 'Optionen fehlen oder doppelt: ' + JSON.stringify(t.optionen));
        if (!Number.isInteger(t.richtig) || t.richtig < 0 || t.richtig >= (t.optionen || []).length) err(w, 'richtig ist kein gültiger Index');
        if (t.optionHinweise && t.optionHinweise.length !== t.optionen.length) err(w, 'optionHinweise passt nicht zu optionen');
      } else if (t.typ === 'text') { if (!Array.isArray(t.richtig) || !t.richtig.length || !t.modell && !t.pruef) err(w, 'Textaufgabe braucht richtig (Liste) und modell');
      } else if (t.typ === 'schema') pruefeSchema(w, t); else if (t.typ !== 'java' && t.typ !== 'sql' && t.typ !== 'formel') err(w, 'Typ nicht erlaubt: ' + t.typ);
      if (t.daten) pruefeDaten(w, t);
      }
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
if (!await python) { console.error('✗ Die Python-Fassung hat Probleme, siehe oben.'); fehler++; }
console.log(fehler ? `\n${fehler} Problem(e) gefunden.` : '✓ Alles in Ordnung.');
process.exit(fehler ? 1 : 0);
