// SQL zum Anlegen und Ändern (Informatik 10, Projekt): CREATE TABLE, INSERT INTO, UPDATE, DELETE FROM, DROP TABLE, dazu SELECT über js/sql.js. Läuft im Browser und in Node.
// W.skript(q, db) führt mehrere Anweisungen aus, getrennt durch ; → {db: neue Datenbank, schritte: [{art, zeile, text, erg?, q}]}. Die übergebene Datenbank bleibt unverändert.
//   Bei einem Fehler wirft es SqlFehler {message, zeile, db, schritte}: Stand vor der fehlerhaften Anweisung, wie in MySQL.
// Vereinfacht: Jede Spalte braucht einen Wert (kein NULL). Datentypen INT, DOUBLE, VARCHAR(n), DATE, BOOLEAN. Fremdschlüssel verweisen auf einen einspaltigen Primärschlüssel und werden immer geprüft.
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis, S = (G.LernLab && G.LernLab.sql) || require('./sql.js');
  const stopp = (t, z) => { throw new S.SqlFehler(t, z); };
  // Zerlegen mit Fundstelle, damit WHERE und Ausdrücke im Wortlaut an js/sql.js gehen
  function woerter(q) {
    const T = []; let i = 0, z = 1;
    while (i < q.length) {
      const c = q[i]; if (c === '\n') { z++; i++; continue; } if (/\s/.test(c)) { i++; continue; } if (q.startsWith('--', i)) { while (i < q.length && q[i] !== '\n') i++; continue; }
      if (c === "'" || c === '"') { let s = '', j = i + 1; for (; j < q.length && q[j] !== '\n'; j++) { if (q[j] === c) { if (q[j + 1] === c) { s += c; j++; } else break; } else s += q[j]; } if (q[j] !== c) stopp(`Der Text ist nicht mit ${c} beendet.`, z); T.push({ t: 'text', v: s, z, i, e: j + 1 }); i = j + 1; continue; }
      if (/[„“”‚‘’`´]/.test(c)) stopp("Verwende gerade Anführungszeichen, also ' oder \".", z);
      const m = /^(\d+(\.\d+)?|[A-Za-zÄÖÜäöüß_][\wÄÖÜäöüß]*|<>|!=|<=|>=)/.exec(q.slice(i, i + 80)), v = m ? m[0] : c; T.push({ t: /^\d/.test(v) ? 'zahl' : /^[A-Za-zÄÖÜäöüß_]/.test(v) ? 'name' : 'op', v, g: v.toUpperCase(), z, i, e: i + v.length }); i += v.length;
    }
    return T;
  }
  const kopie = db => Object.fromEntries(Object.entries(db || {}).map(([k, t]) => [k, { ...t, spalten: t.spalten.map(s => ({ ...s })), zeilen: t.zeilen.map(z => [...z]) }]));
  const finde = (db, n) => Object.values(db).find(t => t.name.toLowerCase() === String(n).toLowerCase()), TYPEN = 'INT, DOUBLE, VARCHAR(30), DATE und BOOLEAN';
  const datumOk = x => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(x), d = m && new Date(Date.UTC(+m[1], m[2] - 1, +m[3])); return !!d && d.getUTCMonth() === m[2] - 1 && d.getUTCDate() === +m[3]; };
  // Passt ein Wert zum Datentyp der Spalte? text: stand der Wert in Anführungszeichen?
  function passt(s, v, text, z) {
    const w = `${s.n} hat den Datentyp ${s.typ}.`; if (v === null || v === undefined) stopp(`${s.n} bekommt keinen Wert, zum Beispiel weil durch 0 geteilt wird.`, z);
    if (s.typ === 'INT' || s.typ === 'DOUBLE' || s.typ === 'BOOLEAN') { if (text) stopp(`${w} Schreibe den Wert ohne Anführungszeichen.`, z); if (s.typ === 'INT' && !Number.isInteger(v)) stopp(`${w} ${v} ist keine ganze Zahl.`, z); if (s.typ === 'BOOLEAN' && v !== 0 && v !== 1) stopp(`${w} Möglich sind TRUE und FALSE.`, z); return v; }
    if (!text) stopp(`${w} Setze den Wert in Anführungszeichen.`, z); if (s.typ === 'DATE') { if (!datumOk(v)) stopp(`${w} '${v}' ist kein Datum in der Form '2026-05-31'.`, z); return v; }
    const n = +/\d+/.exec(s.typ)[0]; if (v.length > n) stopp(`${w} '${v}' hat ${v.length} Zeichen.`, z); return v;
  }
  const gleich = (a, b) => typeof a === 'string' && typeof b === 'string' ? a.toLowerCase() === b.toLowerCase() : a === b, zeige = v => typeof v === 'string' ? `'${v}'` : String(v).replace(',', '.');
  // Primär- und Fremdschlüssel einer Tabelle prüfen
  function schluessel(db, t, z) {
    const pk = t.spalten.map((s, k) => s.pk ? k : -1).filter(k => k >= 0), da = new Set(); for (const r of t.zeilen) { const k = JSON.stringify(pk.map(i => typeof r[i] === 'string' ? r[i].toLowerCase() : r[i])); if (da.has(k)) stopp(`In ${t.name} gibt es den Primärschlüssel ${pk.map(i => zeige(r[i])).join(', ')} schon. Er muss eindeutig sein.`, z); da.add(k); }
    t.spalten.forEach((s, k) => { if (!s.fk) return; const f = finde(db, s.fk), j = f.spalten.findIndex(c => c.n === s.ziel); for (const r of t.zeilen) if (!f.zeilen.some(y => gleich(y[j], r[k]))) stopp(`${t.name}.${s.n} verweist auf ${f.name}.${s.ziel}. Dort gibt es den Wert ${zeige(r[k])} nicht.`, z); });
  }
  const verweise = (db, t) => Object.values(db).filter(x => x !== t && x.spalten.some(s => s.fk && s.fk.toLowerCase() === t.name.toLowerCase()));

  function anweisung(q, T, db) {
    let p = 0; const ende = T[T.length - 1], h = () => T[p] || { t: 'ende', v: 'das Ende', g: '', z: ende.z, i: ende.e, e: ende.e }, ist = g => h().t !== 'text' && h().g === g, nimm = g => ist(g) && ++p > 0, erwarte = (g, t) => { if (!nimm(g)) stopp(`${t} Hier steht ${h().v}.`, h().z); };
    const name = was => { if (h().t !== 'name') stopp(`Hier fehlt ${was}.`, h().z); return T[p++]; }, tabelle = () => { const n = name('der Name der Tabelle'), t = finde(db, n.v); if (!t) stopp(`Die Tabelle ${n.v} gibt es nicht.${Object.keys(db).length ? ' Vorhanden: ' + Object.values(db).map(x => x.name).join(', ') + '.' : ' Lege sie zuerst mit CREATE TABLE an.'}`, n.z); return t; };
    const spalte = (t, was) => { const n = name(was), k = t.spalten.findIndex(s => s.n.toLowerCase() === n.v.toLowerCase()); if (k < 0) stopp(`${t.name} hat keine Spalte ${n.v}.`, n.z); return k; }, leer = z => '\n'.repeat(z - 1), fertig = () => { if (p < T.length) stopp(`${h().v} passt hier nicht. Fehlt davor ein Strichpunkt?`, h().z); };
    const z0 = T[0].z, eine = t => ({ [t.name]: { ...t, spalten: t.spalten.map(s => ({ n: s.n, typ: s.typ })), mehr: false } });
    // Bedingung ab WHERE: Zeilennummern, die passen
    const wo = t => { if (p >= T.length) return t.zeilen.map((_, i) => i); if (!ist('WHERE')) stopp(`Hier steht ${h().v}. Erwartet wird WHERE oder das Ende.`, h().z); const P = S.uebersetze(`${leer(h().z)}SELECT * FROM ${t.name} ${q.slice(h().i, ende.e)}`, eine(t)); if (P.gruppe.length || P.ordnung.length) stopp('Nach WHERE steht hier nur eine Bedingung.', h().z); p = T.length; return t.zeilen.map((r, i) => S.wert(P.where, r) ? i : -1).filter(i => i >= 0); };
    if (nimm('SELECT')) { const erg = S.fuehreAus(leer(z0) + q.slice(T[0].i, ende.e), db); return { art: 'SELECT', text: `${erg.zeilen.length} ${erg.zeilen.length === 1 ? 'Zeile' : 'Zeilen'}`, erg }; }
    if (nimm('CREATE')) {
      erwarte('TABLE', 'Nach CREATE steht TABLE.'); const n = name('der Name der Tabelle'); if (finde(db, n.v)) stopp(`Die Tabelle ${n.v} gibt es schon.`, n.z); erwarte('(', 'Nach dem Tabellennamen steht eine Klammer (.'); const L = [], FK = []; let PK = null;
      do {
        if (ist('PRIMARY')) { const z = T[p++].z; erwarte('KEY', 'Nach PRIMARY steht KEY.'); erwarte('(', 'Nach PRIMARY KEY stehen die Spalten in Klammern.'); if (PK || L.some(s => s.pk)) stopp('Der Primärschlüssel ist doppelt festgelegt.', z); PK = []; do PK.push(name('eine Spalte')); while (nimm(',')); erwarte(')', 'Hier fehlt eine schließende Klammer ).'); continue; }
        if (ist('FOREIGN')) { p++; erwarte('KEY', 'Nach FOREIGN steht KEY.'); erwarte('(', 'Nach FOREIGN KEY steht die Spalte in Klammern.'); const s = name('eine Spalte'); if (ist(',')) stopp('Ein Fremdschlüssel besteht hier aus genau einer Spalte.', h().z); erwarte(')', 'Hier fehlt eine schließende Klammer ).'); erwarte('REFERENCES', 'Danach steht REFERENCES mit der anderen Tabelle.'); const t = name('der Name der anderen Tabelle'); erwarte('(', 'Nach dem Tabellennamen steht der Primärschlüssel in Klammern.'); const k = name('der Primärschlüssel'); erwarte(')', 'Hier fehlt eine schließende Klammer ).'); FK.push([s, t, k]); continue; }
        if (ist(')')) stopp(L.length ? 'Vor der schließenden Klammer steht ein Komma zu viel.' : 'Eine Tabelle braucht mindestens eine Spalte.', h().z); const s = name('der Name einer Spalte'), t = name(`der Datentyp von ${s.v}`); let typ = { INTEGER: 'INT', BOOL: 'BOOLEAN' }[t.g] || t.g;
        if (typ === 'VARCHAR') { erwarte('(', 'VARCHAR braucht eine Länge, zum Beispiel VARCHAR(30).'); const m = T[p++]; if (!m || !/^[1-9]\d{0,3}$/.test(m.v) || +m.v > 1000) stopp('Die Länge von VARCHAR ist eine ganze Zahl von 1 bis 1000.', t.z); typ = `VARCHAR(${m.v})`; erwarte(')', 'Nach der Länge fehlt eine schließende Klammer ).'); } else if (!['INT', 'DOUBLE', 'DATE', 'BOOLEAN'].includes(typ)) stopp(`Den Datentyp ${t.v} gibt es hier nicht. Möglich sind ${TYPEN}.`, t.z);
        const c = { n: s.v, typ, z: s.z }; for (;;) { if (nimm('PRIMARY')) { erwarte('KEY', 'Nach PRIMARY steht KEY.'); if (PK || L.some(x => x.pk)) stopp('PRIMARY KEY steht nur bei einer Spalte. Für mehrere schreibst du am Ende PRIMARY KEY (a, b).', s.z); c.pk = true; } else if (nimm('NOT')) erwarte('NULL', 'Nach NOT steht hier NULL.'); else break; } L.push(c);
      } while (nimm(','));
      if (p >= T.length) stopp('Am Ende fehlt die schließende Klammer ).', h().z); if (!nimm(')')) stopp(`Vor ${h().v} fehlt ein Komma.`, h().z); fertig(); if (!L.length) stopp('Eine Tabelle braucht mindestens eine Spalte.', z0);
      const f = S.schemaFehler(n.v, L); if (f) stopp(f, n.z); if (/^(INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|DROP|PRIMARY|FOREIGN|KEY|REFERENCES)$/i.test(n.v)) stopp(`${n.v} ist ein Befehl von SQL. Wähle ein anderes Wort.`, n.z);
      for (const k of PK || []) { const s = L.find(x => x.n.toLowerCase() === k.v.toLowerCase()); if (!s) stopp(`Die Spalte ${k.v} für den Primärschlüssel gibt es nicht.`, k.z); s.pk = true; } if (!L.some(s => s.pk)) stopp(`${n.v} braucht einen Primärschlüssel. Schreibe PRIMARY KEY hinter die passende Spalte.`, n.z);
      for (const [s, t, k] of FK) { const c = L.find(x => x.n.toLowerCase() === s.v.toLowerCase()), g = finde(db, t.v); if (!c) stopp(`Die Spalte ${s.v} für den Fremdschlüssel gibt es nicht.`, s.z); if (!g) stopp(`Die Tabelle ${t.v} gibt es noch nicht. Lege sie vor ${n.v} an.`, t.z); const y = g.spalten.find(x => x.n.toLowerCase() === k.v.toLowerCase()); if (!y || !y.pk || g.spalten.filter(x => x.pk).length > 1) stopp(`${k.v} ist nicht der Primärschlüssel von ${g.name}.`, k.z); if (y.typ !== c.typ) stopp(`${c.n} hat den Datentyp ${c.typ}, ${g.name}.${y.n} aber ${y.typ}. Beide müssen gleich sein.`, s.z); c.fk = g.name; c.ziel = y.n; }
      db[n.v] = { name: n.v, mehr: true, spalten: L.map(({ z, ...s }) => s), zeilen: [] }; return { art: 'CREATE', text: `Tabelle ${n.v} angelegt` };
    }
    if (nimm('INSERT')) {
      erwarte('INTO', 'Nach INSERT steht INTO.'); const t = tabelle(); let sp = t.spalten.map((_, k) => k); if (nimm('(')) { sp = []; do { const z = h().z, k = spalte(t, 'eine Spalte'); if (sp.includes(k)) stopp(`${t.spalten[k].n} steht doppelt.`, z); sp.push(k); } while (nimm(',')); erwarte(')', 'Nach den Spalten fehlt eine schließende Klammer ).'); const f = t.spalten.filter((_, k) => !sp.includes(k)); if (f.length) stopp(`Es fehlt ein Wert für ${f.map(s => s.n).join(', ')}. In dieser Fassung braucht jede Spalte einen Wert.`, z0); }
      erwarte('VALUES', 'Danach steht VALUES.'); let n = 0;
      do { const z = h().z; erwarte('(', 'Die Werte stehen in Klammern.'); const w = []; do { const m = nimm('-'), x = T[p++]; if (!x || !(x.t === 'text' || x.t === 'zahl' || ['TRUE', 'FALSE'].includes(x.g)) || m && x.t !== 'zahl') stopp(x && x.g === 'NULL' ? 'NULL gibt es in dieser Fassung nicht. Jede Spalte braucht einen Wert.' : x && x.t === 'name' ? `Texte stehen in Anführungszeichen: '${x.v}'` : 'Hier fehlt ein Wert.', x ? x.z : z); w.push({ v: x.t === 'text' ? x.v : x.t === 'zahl' ? (m ? -1 : 1) * +x.v : x.g === 'TRUE' ? 1 : 0, text: x.t === 'text', z: x.z }); } while (nimm(',')); if (p >= T.length) stopp('Nach den Werten fehlt eine schließende Klammer ).', h().z); erwarte(')', 'Zwischen den Werten stehen Kommas, am Ende eine Klammer ). Kommazahlen schreibst du mit Punkt.');
        if (w.length !== sp.length) stopp(`${t.name} braucht hier ${sp.length} Werte, angegeben sind ${w.length}.${w.length > sp.length ? ' Kommazahlen schreibst du mit Punkt.' : ''}`, z); const r = []; sp.forEach((k, i) => { r[k] = passt(t.spalten[k], w[i].v, w[i].text, w[i].z); }); t.zeilen.push(r); schluessel(db, t, z); n++; } while (nimm(',')); fertig(); return { art: 'INSERT', text: `${n} ${n === 1 ? 'Datensatz' : 'Datensätze'} in ${t.name} eingefügt` };
    }
    if (nimm('UPDATE')) {
      const t = tabelle(); erwarte('SET', 'Nach dem Tabellennamen steht SET.'); const L = [];
      do { const k = spalte(t, 'eine Spalte'); erwarte('=', 'Nach der Spalte steht = und der neue Wert.'); const a = p; let tief = 0; while (p < T.length && !(tief === 0 && (ist(',') || ist('WHERE')))) { if (ist('(')) tief++; if (ist(')')) tief--; p++; } if (a === p) stopp('Nach = fehlt der neue Wert.', h().z); const x = S.uebersetze(`${leer(T[a].z)}SELECT ${q.slice(T[a].i, T[p - 1].e)} FROM ${t.name}`, eine(t)).items; if (x.length !== 1 || x[0].stern || /COUNT|SUM|AVG|MIN|MAX/.test(x[0].e.f || '')) stopp('Nach = steht genau ein Wert oder eine Rechnung.', T[a].z); L.push({ k, e: x[0].e, z: T[a].z }); } while (nimm(','));
      const ohne = p >= T.length, l = wo(t); for (const i of l) { const alt = t.zeilen[i], neu = [...alt]; for (const { k, e, z } of L) { const v = S.wert(e, alt); neu[k] = passt(t.spalten[k], v, typeof v === 'string', z); } t.zeilen[i] = neu; } schluessel(db, t, z0); for (const x of verweise(db, t)) schluessel(db, x, z0); return { art: 'UPDATE', text: `${l.length} ${l.length === 1 ? 'Datensatz' : 'Datensätze'} in ${t.name} geändert${ohne && l.length > 1 ? '. Achtung: Ohne WHERE ändert UPDATE alle Zeilen' : ''}` };
    }
    if (nimm('DELETE')) {
      erwarte('FROM', 'Nach DELETE steht FROM.'); const t = tabelle(), ohne = p >= T.length, l = new Set(wo(t)), weg = t.zeilen.filter((_, i) => l.has(i)); t.zeilen = t.zeilen.filter((_, i) => !l.has(i)); for (const x of [t, ...verweise(db, t)]) for (const s of x.spalten) if (s.fk && s.fk.toLowerCase() === t.name.toLowerCase()) { const j = t.spalten.findIndex(c => c.n === s.ziel), k = x.spalten.indexOf(s), r = weg.find(w => x.zeilen.some(y => gleich(y[k], w[j]))); if (r) stopp(`${t.name} mit ${s.ziel} ${zeige(r[j])} wird noch in ${x.name}.${s.n} verwendet und kann nicht gelöscht werden.`, z0); }
      return { art: 'DELETE', text: `${weg.length} ${weg.length === 1 ? 'Datensatz' : 'Datensätze'} aus ${t.name} gelöscht${ohne && weg.length > 1 ? '. Achtung: Ohne WHERE löscht DELETE alle Zeilen' : ''}` };
    }
    if (nimm('DROP')) { erwarte('TABLE', 'Nach DROP steht TABLE.'); const t = tabelle(); fertig(); const v = verweise(db, t); if (v.length) stopp(`${v[0].name} verweist noch auf ${t.name}. Lösche zuerst ${v[0].name}.`, z0); for (const k of Object.keys(db)) if (db[k] === t) delete db[k]; return { art: 'DROP', text: `Tabelle ${t.name} gelöscht` }; }
    if (ist('ALTER')) stopp('ALTER gibt es in dieser Fassung nicht. Ändere stattdessen die Anweisung CREATE TABLE.', z0);
    stopp(`Eine Anweisung beginnt mit CREATE TABLE, INSERT INTO, UPDATE, DELETE FROM, DROP TABLE oder SELECT. Hier steht ${T[0].v}.`, z0);
  }

  function skript(q, start = {}) {
    let db = kopie(start); const schritte = [], fehler = e => { if (!(e instanceof S.SqlFehler)) throw e; e.db = db; e.schritte = schritte; throw e; }; let T; try { T = woerter(q); } catch (e) { fehler(e); }
    if (T.length > 60000) fehler(new S.SqlFehler('Das Skript ist zu lang.', 1)); let a = 0; for (let i = 0; i <= T.length; i++) if (i === T.length || T[i].t === 'op' && T[i].v === ';') { const t = T.slice(a, i); a = i + 1; if (!t.length) continue; const neu = t[0].g === 'SELECT' ? db : kopie(db); let r; try { r = anweisung(q, t, neu); } catch (e) { fehler(e); } db = neu; schritte.push({ zeile: t[0].z, q: q.slice(t[0].i, t[t.length - 1].e), ...r }); }
    return { db, schritte };
  }
  const alsZeilen = e => e.zeilen.map(z => z.map(v => v === null ? 'NULL' : S.wieText(v)).join(' | ')).join('\n');
  const NEU = ['CREATE TABLE', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM', 'PRIMARY KEY', 'FOREIGN KEY', 'REFERENCES', 'INT', 'DOUBLE', 'VARCHAR(30)', 'DATE', 'BOOLEAN'];
  const sprache = { ...S.sprache, liste(q, pos, u) { const vor = q.slice(0, pos), anf = vor.slice(vor.lastIndexOf(';') + 1), l = S.sprache.liste(anf + q.slice(pos), anf.length, u), teil = /[\wÄÖÜäöüß]*$/.exec(vor)[0], k = teil.toLowerCase(); if (S.sprache.lage(q, pos) !== 'code' || /\.$/.test(vor.slice(0, -teil.length || undefined))) return { von: pos - teil.length, liste: l.liste }; const tab = /\b(INTO|UPDATE|REFERENCES|DELETE\s+FROM)\s+[\wÄÖÜäöüß]*$/i.test(anf) ? Object.values((u && u.db) || {}).map(t => ({ n: t.name, ein: t.name, zeig: t.name, typ: '', art: 'Tabelle', params: null })).filter(e => e.n.toLowerCase().startsWith(k)) : null; if (tab) return { von: pos - teil.length, liste: tab }; return { von: pos - teil.length, liste: k ? [...NEU.filter(n => n.toLowerCase().startsWith(k) && n.toLowerCase() !== k).map(n => ({ n, ein: n, zeig: n, typ: '', art: 'Schlüsselwort', params: null })), ...l.liste.filter(e => !NEU.includes(e.n))] : l.liste }; } };
  const W = { skript, kopie, alsZeilen, sprache, passt, woerter }; (G.LernLab = G.LernLab || {}).sqlDb = W; if (typeof module !== 'undefined') module.exports = W;
})();
