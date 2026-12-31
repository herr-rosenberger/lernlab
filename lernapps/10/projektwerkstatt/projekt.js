// Projektwerkstatt (Informatik 10): Projektstand, Prüfung geladener Dateien, Zusammenführen, Vergleich von Modell und Code, Tests, Hinweise zum Plan. Läuft im Browser und in Node.
// Stand S: {app, version, szenario, art: 'java'|'sql' (java: Programm in der Sprache aus sprache), sprache: 'java'|'python', titel, start, team: [Name], anf: [{id, t, art, plan}], aufgaben: [{id, t, wer, block, st, anf, datei}], klassen: [{id, n, attr, meth, x, y}], bez: [{id, von, nach, art, k1, k2, name}],
//   dateien: [{id, n, q, wer}], tests: [{id, t, code, soll, anf}], doku: [{id, t}], basis: {id, teile} | null}   ·   attr und meth sind Text mit einer Angabe je Zeile, z. B. „int kp“ und „void gehe(int nr)“
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, B = G.LernLab || {}, PG = B.prog || require('../../../js/prog.js'), { J, py, w } = PG, S0 = B.sql || require('../../../js/sql.js'), W = B.sqlDb || require('../../../js/sql-schreiben.js');
  const STATUS = [['offen', 'Offen'], ['arbeit', 'In Arbeit'], ['test', 'Im Test'], ['fertig', 'Fertig']], BLOECKE = 6;
  const DOKU = [['ziel', 'Ziel und Zielgruppe', 'Worum geht es, und für wen ist das Ergebnis gedacht?'], ['modell', 'Entscheidungen beim Modell', 'Warum habt ihr diese Klassen und Beziehungen gewählt? Welche Alternative gab es?'], ['bedienung', 'Anleitung', 'Wie startet und bedient man das Ergebnis?'], ['fehler', 'Bekannte Fehler und offene Punkte', 'Was funktioniert noch nicht? Was fehlt?'], ['rueck', 'Rückblick auf die Teamarbeit', 'Was lief gut? Was würdet ihr beim nächsten Mal anders planen?']];
  const neueId = () => Math.random().toString(36).slice(2, 10).padEnd(8, '0'), kopie = x => JSON.parse(JSON.stringify(x));
  const LISTEN = { anf: 'Anforderung', aufgaben: 'Aufgabe', klassen: 'Klasse im Modell', bez: 'Beziehung im Modell', dateien: 'Datei', tests: 'Testfall', doku: 'Text der Dokumentation' }, MAXN = 80;
  const leer = (art = 'java') => ({ app: 'projektwerkstatt', version: 1, szenario: 'eigen', art, sprache: PG.akt, titel: '', start: '', team: ['', '', ''], anf: [], aufgaben: [], klassen: [], bez: [], dateien: [], tests: [], doku: DOKU.map(([id]) => ({ id, t: '' })), basis: null });

  // ---------- Datei lesen: nur bekannte Felder mit erlaubten Werten ----------
  const FORM = { anf: { t: 400, art: ['pflicht', 'wunsch'], plan: 'bool' }, aufgaben: { t: 200, wer: 'wer', block: 'block', st: STATUS.map(s => s[0]), anf: 'id', datei: 'id' }, klassen: { n: 40, attr: 2000, meth: 3000, x: 'zahl', y: 'zahl' }, bez: { von: 'id', nach: 'id', art: ['kennt', 'erbt'], k1: 6, k2: 6, name: 40 }, dateien: { n: 40, q: 40000, wer: 'wer' }, tests: { t: 200, code: 6000, soll: 4000, anf: 'id' }, doku: { t: 8000 } };
  const ID = /^[a-z0-9]{1,16}$/i, NAME = /^[A-Za-zÄÖÜäöüß][\wÄÖÜäöüß-]{0,39}$/;
  const feld = (f, v) => f === 'bool' ? v === true : f === 'wer' ? Number.isInteger(v) && v >= 0 && v < 6 ? v : -1 : f === 'block' ? Number.isInteger(v) && v >= 1 && v <= BLOECKE ? v : 0 : f === 'zahl' ? Number.isFinite(v) ? Math.max(0, Math.min(3000, Math.round(v))) : 0 : f === 'id' ? typeof v === 'string' && ID.test(v) ? v : '' : Array.isArray(f) ? f.includes(v) ? v : f[0] : typeof v === 'string' ? v.slice(0, f) : '';
  const teil = (liste, x) => { const o = { id: x.id }; for (const [k, f] of Object.entries(FORM[liste])) o[k] = feld(f, x[k]); return o; };
  const liste = (n, l) => { const da = new Set(); return (Array.isArray(l) ? l : []).slice(0, MAXN).filter(x => x && typeof x === 'object' && typeof x.id === 'string' && ID.test(x.id) && !da.has(x.id) && da.add(x.id) && (n !== 'dateien' || NAME.test(x.n))).map(x => teil(n, x)); };
  function ausDatei(d, SZ) {
    if (!d || typeof d !== 'object' || d.app !== 'projektwerkstatt') return null; const s = leer(d.art === 'sql' ? 'sql' : 'java'), txt = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
    s.sprache = d.sprache === 'python' ? 'python' : 'java'; s.szenario = SZ && Object.hasOwn(SZ, d.szenario) ? d.szenario : 'eigen'; s.titel = txt(d.titel, 80); s.start = txt(d.start, 300); if (Array.isArray(d.team)) s.team = d.team.slice(0, 6).map(x => txt(x, 30)); while (s.team.length < 2) s.team.push('');
    for (const n of Object.keys(LISTEN)) s[n] = liste(n, d[n]); s.doku = DOKU.map(([id]) => s.doku.find(x => x.id === id) || { id, t: '' });
    const b = d.basis; if (b && typeof b === 'object' && typeof b.id === 'string' && ID.test(b.id) && b.teile && typeof b.teile === 'object') { const t = { kopf: b.teile.kopf && typeof b.teile.kopf === 'object' ? { titel: txt(b.teile.kopf.titel, 80), start: txt(b.teile.kopf.start, 300), team: (Array.isArray(b.teile.kopf.team) ? b.teile.kopf.team : []).slice(0, 6).map(x => txt(x, 30)) } : { titel: '', start: '', team: [] } }; for (const n of Object.keys(LISTEN)) t[n] = liste(n, b.teile[n]); s.basis = { id: b.id, teile: t }; }
    return s;
  }

  // Programm für die gewählte Sprache vorbereiten: Java wird nach Python übertragen, umgekehrt geht es nicht → {s, hinweis?} oder {fehler}
  function fuerSprache(s) {
    if (s.art === 'sql') { s.sprache = PG.akt; return { s }; } if (s.sprache === PG.akt) return { s };
    const Q = Object.fromEntries(s.dateien.map(d => [d.id, d.q])), u = PG.projekt(Q, s.sprache); if (u.fehler) return u; const n = kopie(s), umfeld = Object.values(Q).join('\n'), uebe = t => { try { return PG.q(t, { umfeld }); } catch (e) { if (!(e instanceof J.JavaFehler)) throw e; return t.replace(/^/gm, '# '); } };
    n.sprache = PG.akt; for (const d of n.dateien) d.q = u.dateien[d.id]; if (s.start.trim()) n.start = uebe(s.start).trim(); for (const t of n.tests) { if (t.code.trim()) t.code = uebe(t.code); t.soll = t.soll.replace(/^(true|false|null)$/gm, x => PG.text(x)); }
    const typ = t => PG.typ(t.trim()), ps = l => l.split(',').map(p => p.trim().replace(/^(\S+)\s+(\S+)$/, (m, a, b) => `${typ(a)} ${b}`)).join(', '); for (const k of n.klassen) { k.attr = k.attr.split('\n').map(z => ps(z)).join('\n'); k.meth = k.meth.split('\n').map(z => z.replace(/^\s*(?:(\S+)\s+)?([\wÄÖÜäöüß]+)\s*\((.*)\)\s*$/, (m, a, b, c) => `${a && a !== 'void' ? typ(a) + ' ' : ''}${b}(${ps(c)})`)).join('\n'); }
    const b = !!n.basis; n.basis = null; return { s: n, hinweis: u.hinweis + (b ? ' Legt im Bereich „Start“ einen neuen gemeinsamen Stand fest.' : '') };
  }

  // ---------- Gemeinsamer Stand und Zusammenführen ----------
  const teile = s => kopie({ kopf: { titel: s.titel, start: s.start, team: s.team }, ...Object.fromEntries(Object.keys(LISTEN).map(n => [n, s[n]])) });
  const setzeBasis = s => { s.basis = { id: neueId(), teile: teile(s) }; return s; };
  const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // Lage in der Zeichnung ist Nebensache: Verschobene Kästen allein sind kein Widerspruch
  const inhalt = (n, x) => { if (!x || n !== 'klassen') return x; const { x: _, y: __, ...r } = x; return r; };
  const benenne = (n, x) => n === 'kopf' ? 'Titel, Team und Startzeile' : `${LISTEN[n]}: ${n === 'doku' ? (DOKU.find(d => d[0] === x.id) || [])[1] : x.n || x.t || x.name || 'ohne Namen'}`;
  // Dreiseitiger Vergleich je Eintrag: Hat nur eine Seite geändert, zählt diese. Haben beide verschieden geändert, entsteht eine Frage. a: hier geöffnet, b: Datei des anderen
  function vereine(a, b) {
    if (a.art !== b.art || a.szenario !== b.szenario) return { fehler: 'Die Dateien gehören zu verschiedenen Projekten.' }; if (a.art === 'java' && a.sprache !== b.sprache) return { fehler: 'Die Dateien sind in verschiedenen Programmiersprachen geschrieben. Einigt euch auf Java oder Python.' }; if (!a.basis || !b.basis || a.basis.id !== b.basis.id) return { fehler: 'Die Dateien haben keinen gemeinsamen Stand. Legt im Bereich „Start“ einen gemeinsamen Stand fest und verteilt genau diese Datei, bevor ihr getrennt weiterarbeitet.' };
    const o = a.basis.teile, neu = kopie(a), konflikte = [], neuVonB = [], A = teile(a), C = teile(b);
    const nimm = (n, id, x, y, z, setze) => { const X = inhalt(n, x), Y = inhalt(n, y), Z = inhalt(n, z); if (gleich(X, Y) || gleich(Y, Z)) return; if (gleich(X, Z)) { setze(y); neuVonB.push(`${benenne(n, y || z)}${!y ? ' (gelöscht)' : !z ? ' (neu)' : ''}`); return; } konflikte.push({ n, id, titel: benenne(n, x || y), a: x || null, b: y || null }); };
    nimm('kopf', 'kopf', A.kopf, C.kopf, o.kopf, y => Object.assign(neu, kopie(y)));
    for (const n of Object.keys(LISTEN)) { const f = (l, id) => l.find(x => x.id === id); for (const id of new Set([...A[n], ...C[n]].map(x => x.id))) nimm(n, id, f(A[n], id), f(C[n], id), f(o[n], id), y => setze(neu, n, id, y)); }
    return { neu, konflikte, neuVonB };
  }
  function setze(s, n, id, y) { if (n === 'kopf') return Object.assign(s, kopie(y)); const i = s[n].findIndex(x => x.id === id); if (!y) { if (i >= 0) s[n].splice(i, 1); } else if (i >= 0) s[n][i] = kopie(y); else s[n].push(kopie(y)); }
  const loese = (neu, k, seite) => setze(neu, k.n, k.id, k[seite]);
  // Gleichnamige Dateien aus zwei verschiedenen Köpfen fallen nach dem Zusammenführen auf
  const doppelt = s => { const l = s.dateien.map(d => d.n.toLowerCase()); return [...new Set(l.filter((x, i) => l.indexOf(x) !== i))].map(x => s.dateien.find(d => d.n.toLowerCase() === x).n); };

  // ---------- Übersetzen und ausführen ----------
  // Alle Dateien hintereinander; stelle() rechnet eine Zeile in Datei und Zeile um
  // In Python muss eine Oberklasse vor ihren Unterklassen stehen. Die Dateien werden dafür umsortiert, wie beim Einbinden mit import
  function folge(s) {
    if (!py || s.art !== 'java') return s.dateien; const def = new Map(), aus = [], da = new Set(), muster = /^class\s+([\wÄÖÜäöüß]+)\s*(?:\(\s*([\wÄÖÜäöüß]+)\s*\))?/gm; for (const d of s.dateien) for (const m of d.q.matchAll(muster)) if (!def.has(m[1])) def.set(m[1], d);
    const nimm = d => { if (da.has(d)) return; da.add(d); for (const m of d.q.matchAll(muster)) if (m[2] && def.has(m[2])) nimm(def.get(m[2])); aus.push(d); }; s.dateien.forEach(nimm); return aus;
  }
  function quelle(s) { let q = '', z = 1; const L = []; for (const d of folge(s)) { const n = d.q.split('\n').length; L.push({ d, von: z, bis: z + n - 1 }); q += d.q + '\n'; z += n; } return { q, stelle: zeile => { const x = L.find(l => zeile >= l.von && zeile <= l.bis); return x ? { datei: x.d.n, id: x.d.id, zeile: zeile - x.von + 1 } : null; } }; }
  const ort = f => f.datei ? `${f.datei}, Zeile ${f.zeile}: ` : '';
  function baue(s) {
    const Q = quelle(s), f = e => { if (!(e instanceof J.JavaFehler) && !(e instanceof S0.SqlFehler)) throw e; return { ok: false, text: e.message, ...(Q.stelle(e.zeile) || {}) }; };
    if (s.art === 'java') { try { return { ok: true, P: J.uebersetze(Q.q), Q }; } catch (e) { return f(e); } }
    let db = {}, schritte = []; for (const d of s.dateien) { if (istKnopfdatei(d)) continue; try { const r = W.skript(d.q, db); db = r.db; schritte.push(...r.schritte.map(x => ({ ...x, datei: d.n }))); } catch (e) { if (!(e instanceof S0.SqlFehler)) throw e; return { ok: false, text: e.message, datei: d.n, id: d.id, zeile: e.zeile, db: e.db, schritte: [...schritte, ...e.schritte.map(x => ({ ...x, datei: d.n }))] }; } } return { ok: true, db, schritte, Q };
  }
  // ---------- Bedienung mit Knöpfen ----------
  // SQL: Die Datei Knoepfe wird nicht mit ausgeführt. Jeder Abschnitt „-- Knopf: Titel“ wird zu einem Knopf, :name zu einem Eingabefeld
  const istKnopfdatei = d => /^kn(ö|oe)pfe$/i.test(d.n);
  function knoepfe(s) { const L = []; for (const d of s.dateien.filter(istKnopfdatei)) { let k = null; d.q.split('\n').forEach((z, i) => { const m = /^\s*--\s*Knopf\s*:\s*(.+?)\s*$/i.exec(z); if (m) L.push(k = { t: m[1].slice(0, 60), q: '', z: i + 2, datei: d.n }); else if (k) k.q += z + '\n'; }); } for (const k of L) k.ps = [...new Set([...k.q.replace(/--.*/g, '').matchAll(/:([A-Za-zÄÖÜäöüß][\wÄÖÜäöüß]*)/g)].map(m => m[1]))]; return L; }
  // Eingaben einsetzen: In Anführungszeichen ist :name immer Text, sonst bleiben Zahlen und TRUE/FALSE ohne Anführungszeichen. Anführungszeichen in der Eingabe werden verdoppelt.
  function fuelle(q, w) {
    let o = '', z = ''; for (let i = 0; i < q.length; i++) { const c = q[i], m = c === ':' && /^:([A-Za-zÄÖÜäöüß][\wÄÖÜäöüß]*)/.exec(q.slice(i, i + 60)); if (m && Object.hasOwn(w, m[1])) { const v = String(w[m[1]]).replace(/[\r\n]+/g, ' ').trim(); o += z ? v.split(z).join(z + z) : /^-?\d+([.,]\d+)?$/.test(v) ? v.replace(',', '.') : /^(true|false)$/i.test(v) ? v : `'${v.replace(/'/g, "''")}'`; i += m[0].length - 1; continue; } if (!z && q.startsWith('--', i)) { while (i < q.length && q[i] !== '\n') i++; o += '\n'; continue; } if (z ? c === z : c === "'" || c === '"') z = z ? '' : c; o += c; } return o;
  }
  // Java: Startzeile wie „Spiel spiel = new Spiel();“ → Name und Klasse des Objekts, dessen public-Methoden zu Knöpfen werden
  // Python: „spiel = Spiel()“, zu Knöpfen werden die Methoden ohne __ am Anfang
  const startObjekt = s => { if (py) { const p = /(?:^|\n)\s*([A-Za-zÄÖÜäöüß][\wÄÖÜäöüß]*)\s*=\s*([A-ZÄÖÜ][\wÄÖÜäöüß]*)\s*\(.*\)\s*$/.exec(s.start); return p && { klasse: p[2], n: p[1] }; } const m = /([A-Za-zÄÖÜäöüß][\wÄÖÜäöüß]*)\s+([A-Za-zÄÖÜäöüß][\wÄÖÜäöüß]*)\s*=\s*new\s+[^;]*;\s*$/.exec(s.start); return m && { klasse: m[1], n: m[2] }; };
  const EINFACH = ['int', 'double', 'boolean', 'char', 'String'];
  const javaKnoepfe = (P, k) => P.alleMethoden(k).filter(m => m.s === 'public' && m.n !== 'anzeige' && m.ps.every(p => py && !p.typ || EINFACH.includes(p.typ)));
  function argument(typ, v) { v = String(v).trim(); if (py && !typ) typ = /^-?\d{1,9}$/.test(v) ? 'int' : /^-?\d{1,9}[.,]\d+$/.test(v) ? 'double' : /^(true|false)$/i.test(v) ? 'boolean' : 'String'; if (typ === 'String') return '"' + v.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"'; if (typ === 'int' && /^-?\d{1,9}$/.test(v)) return v; if (typ === 'double' && /^-?\d{1,9}([.,]\d+)?$/.test(v)) return v.replace(',', '.').replace(/^(-?\d+)$/, '$1.0'); if (typ === 'boolean' && /^(true|false)$/i.test(v)) return PG.text(v.toLowerCase()); if (typ === 'char' && v.length === 1 && !/['\\]/.test(v)) return `'${v}'`; return null; }
  const norm = t => String(t).replace(/\r/g, '').split('\n').map(z => z.trimEnd()).join('\n').trim();
  // Testfall ausführen. Java: Ausgabe des Testcodes. SQL: Ergebnis der letzten Abfrage, eine Zeile je Datensatz, Werte mit | getrennt. soll === null: irgendeine Ausgabe genügt
  function teste(s, t, B = baue(s)) {
    if (!B.ok) return { ok: false, fehler: ort(B) + B.text }; let ist;
    if (s.art === 'java') { const n = B.Q.q.split('\n').length; try { const vor = J.fuehreAus(B.P, { max: 200000 }).ausgabe; ist = J.fuehreAus(J.uebersetze(B.Q.q + t.code), { max: 200000 }).ausgabe.slice(vor.length); } catch (e) { if (!(e instanceof J.JavaFehler)) throw e; const x = e.zeile < n && B.Q.stelle(e.zeile); return { ok: false, fehler: `${x ? ort(x) : `Testfall, Zeile ${e.zeile - n + 1}: `}${e.message}` }; } }
    else { try { const r = W.skript(t.code, B.db), l = r.schritte.filter(x => x.erg).pop(); if (!l) return { ok: false, fehler: 'Der Testfall braucht am Ende eine Abfrage mit SELECT.' }; ist = W.alsZeilen(l.erg); } catch (e) { if (!(e instanceof S0.SqlFehler)) throw e; return { ok: false, fehler: `Testfall, Zeile ${e.zeile}: ${e.message}` }; } }
    ist = norm(ist); if (t.soll === null) return { ok: !!ist, ist, soll: 'irgendeine Ausgabe' }; const soll = norm(t.soll), z = x => s.art === 'sql' ? x.split('\n').map(l => l.split('|').map(w => w.trim()).join(' | ')).join('\n') : x; return { ok: z(ist) === z(soll), ist, soll };
  }

  // ---------- Pflichtanforderungen: Testfälle des Szenarios oder Regeln zum Aufbau ----------
  const ohneKommentar = q => q.replace(/--.*|\/\/.*|\/\*[^]*?\*\//g, '');
  const REGEL = {
    tabellen: (s, B, n) => { const T = Object.values(B.db); return [T.length >= n[0] && T.reduce((k, t) => k + t.spalten.filter(c => c.fk).length, 0) >= n[1], `mindestens ${n[0]} Tabellen und ${n[1]} Fremdschlüssel`]; },
    verbindung: (s, B) => [Object.values(B.db).some(t => new Set(t.spalten.filter(c => c.fk).map(c => c.fk)).size >= 2), 'eine Tabelle, die zwei andere Tabellen verbindet'],
    zeilen: (s, B, n) => { const T = Object.values(B.db), k = T.find(t => t.zeilen.length < n); return [T.length > 0 && !k, `in jeder Tabelle mindestens ${n} Datensätze${k ? `, in ${k.name} sind es ${k.zeilen.length}` : ''}`]; },
    abfragen: (s, B, n) => { const A = B.schritte.filter(x => x.erg), l = A.filter(x => x.erg.zeilen.length), v = l.filter(x => /\bJOIN\b|\bFROM\b[^;]*,[^;]*\bWHERE\b/i.test(ohneKommentar(x.q))), g = l.filter(x => /\bGROUP\b/i.test(ohneKommentar(x.q))); return [l.length >= n && v.length >= 2 && g.length >= 1, `mindestens ${n} Abfragen mit Ergebnis, davon zwei über mehrere Tabellen und eine mit GROUP BY (bisher ${l.length}, ${v.length} und ${g.length})`]; },
    aenderung: s => [s.tests.some(t => /\b(UPDATE|DELETE)\b/i.test(ohneKommentar(t.code))) && s.tests.some(t => /\bINSERT\b/i.test(ohneKommentar(t.code))), 'eigene Testfälle, die mit INSERT einfügen und mit UPDATE oder DELETE ändern'],
    klassen: (s, B, n) => { const k = Object.keys(B.P.klassen).length; return [k >= n, `mindestens ${n} Klassen (bisher ${k})`]; },
    feld: (s, B) => [Object.values(B.P.klassen).some(k => k.attr.some(a => /\[\]$/.test(a.typ || ''))), 'ein Feld als Attribut'],
    vererbung: (s, B) => [Object.values(B.P.klassen).some(k => k.meth.some(m => m.ueberschreibt)), 'eine Unterklasse, die eine Methode überschreibt'],
    tests: (s, B, n) => [s.tests.length >= n, `mindestens ${n} eigene Testfälle (bisher ${s.tests.length})`]
  };
  function abnahme(s, a, B = baue(s)) { if (!B.ok) return { ok: false, l: [{ t: 'Das Projekt lässt sich ausführen', ok: false, fehler: ort(B) + B.text }] }; const l = [...(a.tests || []).map(t => ({ t: t.t, code: t.code, ...teste(s, t, B) })), ...Object.entries(a.regeln || {}).map(([k, n]) => { const [ok, t] = REGEL[k](s, B, n); return { t, ok }; })]; return { ok: l.every(x => x.ok), l }; }

  // ---------- Modell und Umsetzung vergleichen ----------
  const zeilen = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean), TYP = '[A-Za-zÄÖÜäöüß][\\wÄÖÜäöüß]*(?:\\(\\d+\\))?(?:\\[\\])?' + (py ? '(?:\\[[\\wÄÖÜäöüß]+\\])?' : '');
  // Python kennt keine Pflicht zu Datentypen: Im Modell darf der Typ dort fehlen. intern() vergleicht list[int] und int[] als gleich
  const ALT = { str: 'String', float: 'double', bool: 'boolean', None: 'void' }, intern = t => py ? (m => m ? intern(m[1]) + '[]' : ALT[t] || t)(/^list\[(.*)\]$/.exec(t)) : t;
  const liesAttr = z => { const m = new RegExp(`^(?:(${TYP})\\s+)${py ? '?' : ''}(${py ? '_*' : ''}[A-Za-zÄÖÜäöüß][\\wÄÖÜäöüß]*)$`).exec(z); return m && { typ: m[1] || '', n: m[2] }; };
  const liesMeth = z => { const m = new RegExp(`^(?:(${TYP})\\s+)?(${py ? '_*' : ''}[A-Za-zÄÖÜäöüß][\\wÄÖÜäöüß]*)\\s*\\(([^)]*)\\)$`).exec(z); if (!m) return null; const ps = m[3].trim() ? m[3].split(',').map(x => liesAttr(x.trim())) : []; return ps.includes(null) ? null : { typ: m[1] || '', n: m[2], ps }; };
  const gl = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
  function vergleiche(s, B = baue(s)) {
    const L = [], dazu = (art, t) => L.push({ art, t }), K = id => s.klassen.find(k => k.id === id); if (!s.klassen.length) return [{ art: 'fehlt', t: 'Das Modell enthält noch keine Klasse.' }];
    for (const k of s.klassen) { for (const z of zeilen(k.attr)) if (!liesAttr(z)) dazu('form', `${k.n || 'Klasse ohne Namen'}: „${z}“ ist nicht lesbar. Schreibe Datentyp und Name, zum Beispiel ${s.art === 'java' ? w('int kp', 'int kp oder nur kp') : 'VARCHAR(30) name'}.`); for (const z of zeilen(k.meth)) if (!liesMeth(z)) dazu('form', `${k.n}: „${z}“ ist nicht lesbar. Schreibe zum Beispiel ${w('void gehe(int nr)', 'gehe(int nr) oder bool gehe(int nr)')}.`); if (!NAME.test(k.n)) dazu('form', `Der Klassenname „${k.n}“ ist nicht erlaubt.`); }
    if (!B.ok) { dazu('form', `Der Vergleich braucht ein fehlerfreies Projekt. ${ort(B)}${B.text}`); return L; }
    if (s.art === 'java') {
      const P = B.P, ohneStrich = n => py && !/__$/.test(n) ? n.replace(/^_+/, '') : n, ahnen = n => { const l = []; while (P.klassen[n] && !l.includes(n)) { l.push(n); n = P.klassen[n].ober; } return l; }, art = t => /\[\]$/.test(t) ? 1 : 0, verwandt = (x, y) => ahnen(x).includes(y) || ahnen(y).includes(x),
        passtNicht = (a, b) => { if (!a || !b || b === '[]' || a === 'list') return false; a = intern(a); return a !== b && !(py && art(a) === art(b) && verwandt(a.replace('[]', ''), b.replace('[]', ''))); }, offen = k => py && k.attr.some(a => !a.typ || a.typ === '[]'); for (const k of s.klassen) { const c = P.klassen[k.n]; if (!c) { dazu('fehlt', `Die Klasse ${k.n} steht im Modell, aber nicht im Code.`); continue; } for (const a of zeilen(k.attr).map(liesAttr).filter(Boolean)) { const x = c.attr.find(y => ohneStrich(y.n) === ohneStrich(a.n)); if (!x) dazu('fehlt', `${k.n}: Das Attribut ${a.n} fehlt im Code.`); else if (passtNicht(a.typ, x.typ)) dazu('anders', `${k.n}.${a.n}: im Modell ${a.typ}, im Code ${PG.typ(x.typ)}.`); } for (const m of zeilen(k.meth).map(liesMeth).filter(Boolean)) { const x = [...c.meth, ...(m.typ ? [] : c.kon.map(y => ({ ...y, n: k.n, ist: 'kon' })))].find(y => ohneStrich(y.n) === ohneStrich(m.n) && y.ps.length === m.ps.length); if (!x) dazu('fehlt', `${k.n}: Die Methode ${m.n} mit ${m.ps.length} ${m.ps.length === 1 ? 'Parameter' : 'Parametern'} fehlt im Code.`); else if (passtNicht(m.typ, x.typ)) dazu('anders', `${k.n}.${m.n}: im Modell ${m.typ}, im Code ${PG.typ(x.typ)}.`); } }
      for (const n of Object.keys(P.klassen)) if (!s.klassen.some(k => k.n === n)) dazu('zusatz', `Die Klasse ${n} steht im Code, aber nicht im Modell.`);
      for (const b of s.bez) { const v = K(b.von), n = K(b.nach); if (!v || !n || !P.klassen[v.n] || !P.klassen[n.n]) continue; const kennt = (x, y) => P.klassen[x.n].attr.some(a => { const t = (a.typ || '').replace('[]', ''); return t === y.n || py && verwandt(t, y.n); }); if (b.art === 'erbt' ? P.klassen[v.n].ober !== n.n : !kennt(v, n) && !kennt(n, v) && !offen(P.klassen[v.n]) && !offen(P.klassen[n.n])) dazu('fehlt', b.art === 'erbt' ? `${v.n} erbt im Code nicht von ${n.n}.` : `Die Beziehung zwischen ${v.n} und ${n.n} fehlt im Code. Eine der Klassen braucht eine Referenz auf die andere.`); }
    } else {
      const T = Object.values(B.db), tab = n => T.find(t => gl(t.name, n)); for (const k of s.klassen) { const t = tab(k.n); if (!t) { dazu('fehlt', `Zur Klasse ${k.n} gibt es keine Tabelle.`); continue; } for (const a of zeilen(k.attr).map(liesAttr).filter(Boolean)) { const x = t.spalten.find(c => gl(c.n, a.n)); if (!x) dazu('fehlt', `${t.name}: Die Spalte ${a.n} fehlt.`); else if (!gl(x.typ, a.typ)) dazu('anders', `${t.name}.${x.n}: im Modell ${a.typ}, in der Tabelle ${x.typ}.`); } }
      const hat = (t, n) => t.spalten.some(c => c.fk && gl(c.fk, n)); for (const t of T) if (!s.klassen.some(k => gl(k.n, t.name)) && t.spalten.filter(c => c.fk).length < 2) dazu('zusatz', `Die Tabelle ${t.name} hat keine Klasse im Modell.`);
      for (const b of s.bez) { const v = K(b.von), n = K(b.nach); if (!v || !n || b.art === 'erbt') continue; const x = tab(v.n), y = tab(n.n); if (x && y && !hat(x, n.n) && !hat(y, v.n) && !T.some(t => hat(t, v.n) && hat(t, n.n))) dazu('fehlt', `Die Beziehung zwischen ${v.n} und ${n.n} fehlt. Es braucht einen Fremdschlüssel oder eine Beziehungstabelle.`); }
    }
    return L;
  }
  // Modell aus dem vorhandenen Code ergänzen (nur Klassen, die noch fehlen)
  function modellAus(s, B = baue(s)) {
    if (!B.ok) return 0; const mit = x => `${x.typ ? PG.typ(x.typ) + ' ' : ''}${py ? x.n.replace(/^_+/, '') : x.n}`; let n = 0; const neu = new Map(), finde = x => s.klassen.find(k => gl(k.n, x)), bez = (v, z, art, k1, k2) => { const a = finde(v), b = finde(z); if (a && b && !s.bez.some(y => y.von === a.id && y.nach === b.id && y.art === art)) s.bez.push({ id: neueId(), von: a.id, nach: b.id, art, k1, k2, name: '' }); };
    const dazu = (name, attr, meth) => { if (finde(name) || s.klassen.length >= MAXN) return; const k = { id: neueId(), n: name, attr, meth, x: 0, y: 0 }; s.klassen.push(k); neu.set(name, k); n++; };
    if (s.art === 'java') { for (const k of Object.values(B.P.klassen)) dazu(k.n, k.attr.map(mit).join('\n'), k.meth.map(m => `${mit(py && m.typ === 'void' ? { n: m.n } : m)}(${m.ps.map(mit).join(', ')})`).join('\n')); for (const k of Object.values(B.P.klassen)) if (neu.has(k.n) || k.attr.some(a => neu.has((a.typ || '').replace('[]', '')))) { if (k.ober && B.P.klassen[k.ober]) bez(k.n, k.ober, 'erbt', '', ''); for (const a of k.attr) if (B.P.klassen[(a.typ || '').replace('[]', '')]) bez(k.n, a.typ.replace('[]', ''), 'kennt', '', /\[\]/.test(a.typ) ? 'n' : '1'); } }
    else { for (const t of Object.values(B.db)) dazu(t.name, t.spalten.map(c => `${c.typ} ${c.n}`).join('\n'), ''); for (const t of Object.values(B.db)) for (const c of t.spalten) if (c.fk && (neu.has(t.name) || neu.has(c.fk))) bez(t.name, c.fk, 'kennt', 'n', '1'); }
    if (n) ordne(s, new Set([...neu.values()].map(k => k.id))); return n;
  }
  // Code-Gerüst zu einer Klasse des Modells
  function geruest(s, k) {
    const A = zeilen(k.attr).map(liesAttr).filter(Boolean), K = id => s.klassen.find(x => x.id === id), viele = x => /n|\*/i.test(x);
    if (s.art === 'java' && py) {
      const e = s.bez.find(b => b.art === 'erbt' && b.von === k.id), ober = e && K(e.nach), W0 = t => { t = intern(t); return t === 'int' ? '0' : t === 'double' ? '0.0' : t === 'boolean' ? 'False' : t === 'String' ? '""' : /\[\]$|^list$/.test(t) ? '[]' : 'None'; }, name = n => n.replace(/^_+/, '');
      const M = zeilen(k.meth).map(liesMeth).filter(m => m && m.n !== k.n && m.n !== '__init__'); return `class ${k.n}${ober ? `(${ober.n})` : ''}:\n    def __init__(self):\n        # Anfangswerte setzen${ober ? `, vorher mit super().__init__(…) den Konstruktor von ${ober.n} aufrufen` : ''}\n${A.map(a => `        self.__${name(a.n)} = ${W0(a.typ)}\n`).join('') || '        pass\n'}${M.map(m => `\n    def ${m.n}(${['self', ...m.ps.map(p => p.n)].join(', ')}):\n        # noch zu schreiben\n        ${m.typ && m.typ !== 'None' ? `return ${W0(m.typ)}` : 'pass'}\n`).join('')}`.trimEnd();
    }
    if (s.art === 'java') { const e = s.bez.find(b => b.art === 'erbt' && b.von === k.id), ober = e && K(e.nach), W0 = t => t === 'int' ? '0' : t === 'double' ? '0.0' : t === 'boolean' ? 'false' : t === 'char' ? "' '" : t === 'String' ? '""' : 'null'; return `public class ${k.n}${ober ? ` extends ${ober.n}` : ''} {\n${A.map(a => `  private ${a.typ} ${a.n};\n`).join('')}${A.length ? '\n' : ''}  public ${k.n}() {\n    // Anfangswerte setzen${ober ? `, vorher mit super(…) den Konstruktor von ${ober.n} aufrufen` : ''}\n  }\n${zeilen(k.meth).map(liesMeth).filter(m => m && m.typ).map(m => `\n  public ${m.typ} ${m.n}(${m.ps.map(p => `${p.typ} ${p.n}`).join(', ')}) {\n    // noch zu schreiben\n${m.typ === 'void' ? '' : `    return ${W0(m.typ)};\n`}  }\n`).join('')}}`; }
    const L = A.map((a, i) => `  ${a.n} ${a.typ}${i ? '' : ' PRIMARY KEY'}`), F = []; for (const b of s.bez) if (b.art === 'kennt') { const [ich, du, ki, kd] = b.von === k.id ? [b.von, b.nach, b.k1, b.k2] : b.nach === k.id ? [b.nach, b.von, b.k2, b.k1] : []; const z = du && K(du); if (!z || viele(kd) || !viele(ki)) continue; const p = zeilen(z.attr).map(liesAttr).filter(Boolean)[0] || { n: 'nr', typ: 'INT' }, schon = A.find(a => gl(a.n, z.n + p.n)), n = schon ? schon.n : z.n[0].toLowerCase() + z.n.slice(1) + p.n[0].toUpperCase() + p.n.slice(1); if (!schon) L.push(`  ${n} ${p.typ}`); F.push(`  FOREIGN KEY (${n}) REFERENCES ${z.n}(${p.n})`); }
    return `CREATE TABLE ${k.n} (\n${[...L, ...F].join(',\n')}\n);`;
  }

  // ---------- Anordnung des Klassendiagramms ----------
  // ohne: Kasten ohne Methodenfeld, für Datenbanken
  const masse = (k, ohne) => { const l = [...zeilen(k.attr), ...(ohne ? [] : zeilen(k.meth))], b = Math.ceil(Math.max(120, Math.min(380, Math.max(k.n.length * 9.5, ...l.map(x => x.length * 7.9)) + 22))); return { b, h: 34 + Math.max(1, zeilen(k.attr).length) * 18 + 10 + (ohne ? 0 : Math.max(1, zeilen(k.meth).length) * 18 + 10) }; };
  function ordne(s, nur) {
    const K = s.klassen, ohne = s.art === 'sql', eltern = k => s.bez.filter(b => b.art === 'erbt' && b.von === k.id).map(b => K.find(x => x.id === b.nach)).filter(Boolean), tiefe = (k, n = 0) => n > 6 ? n : Math.max(0, ...eltern(k).map(e => 1 + tiefe(e, n + 1))), reihen = []; let y0 = 20; if (nur) for (const k of K) if (!nur.has(k.id)) y0 = Math.max(y0, k.y + masse(k, ohne).h + 50);
    for (const k of K.filter(x => !nur || nur.has(x.id))) (reihen[tiefe(k)] = reihen[tiefe(k)] || []).push(k); let y = y0; for (const r of reihen.filter(Boolean)) { let x = 20, h = 0; for (const k of r) { const m = masse(k, ohne); if (x > 20 && x + m.b > 900) { x = 20; y += h + 50; h = 0; } k.x = Math.round(x); k.y = Math.round(y); x += m.b + 70; h = Math.max(h, m.h); } y += h + 60; } return s;
  }

  // ---------- Hinweise zum Plan ----------
  function planHinweise(s) {
    const L = [], A = s.aufgaben, name = i => s.team[i] || `Person ${i + 1}`, n = A.filter(a => a.wer < 0).length; if (!A.length) return ['Der Plan ist noch leer. Zerlegt jede Anforderung in kleine Aufgaben.'];
    if (n) L.push(`${n} ${n === 1 ? 'Aufgabe hat' : 'Aufgaben haben'} noch keine zuständige Person.`); const o = A.filter(a => !a.block).length; if (o) L.push(`${o} ${o === 1 ? 'Aufgabe hat' : 'Aufgaben haben'} noch keine Doppelstunde.`);
    for (const a of s.anf) if (a.art === 'pflicht' && !A.some(x => x.anf === a.id)) L.push(`Zur Pflichtanforderung „${a.t.split(/[.:]/)[0]}“ gibt es noch keine Aufgabe.`);
    const da = s.team.map((_, i) => i).filter(i => s.team[i] || A.some(a => a.wer === i)), z = da.map(i => A.filter(a => a.wer === i).length); if (da.length > 1 && Math.max(...z) - Math.min(...z) > 2) L.push(`Die Arbeit ist ungleich verteilt: ${da.map((i, k) => `${name(i)} ${z[k]}`).join(', ')}.`);
    for (const d of s.dateien) for (let b = 1; b <= BLOECKE; b++) { const w = [...new Set(A.filter(a => a.datei === d.id && a.block === b && a.wer >= 0).map(a => a.wer))]; if (w.length > 1) L.push(`In Doppelstunde ${b} arbeiten ${w.map(name).join(' und ')} an derselben Datei ${d.n}. Beim Zusammenführen müsst ihr euch entscheiden.`); }
    if (!A.some(a => /test/i.test(a.t))) L.push('Plant auch Zeit zum Testen ein.'); if (!A.some(a => /doku|anleitung|beschreib/i.test(a.t))) L.push('Plant auch Zeit für die Dokumentation ein.'); return L;
  }
  const P = { istKnopfdatei, knoepfe, fuelle, startObjekt, javaKnoepfe, argument, STATUS, BLOECKE, DOKU, LISTEN, NAME, neueId, kopie, leer, ausDatei, fuerSprache, teile, setzeBasis, vereine, loese, doppelt, baue, quelle, ort, teste, abnahme, vergleiche, modellAus, geruest, masse, ordne, planHinweise, zeilen, liesAttr, liesMeth, benenne }; (G.LernLab = G.LernLab || {}).projekt = P; if (typeof module !== 'undefined') module.exports = P;
})();
