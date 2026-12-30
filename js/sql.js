// SQL für die Schule (Informatik 9 und 10): Abfragen lesen, prüfen und ausführen, auch in Einzelschritten. Läuft im Browser und in Node.
// Umfang: SELECT [DISTINCT] … FROM … WHERE … GROUP BY … ORDER BY … [ASC|DESC]; AS; AND, OR, NOT, LIKE; + - * / %; CONCAT; COUNT, SUM, AVG, MIN, MAX (auch mit DISTINCT).
// Mehrere Tabellen (Klasse 10): FROM a, b WHERE a.x = b.y und FROM a JOIN b ON …, Kurznamen mit FROM trainer t oder AS. Das gilt nur, wenn eine Tabelle der Datenbank Fremdschlüssel hat (fk), sonst bleibt es beim Umfang der Klasse 9.
// Verhalten wie MySQL/MariaDB in der Grundeinstellung: / liefert Kommazahlen, Textvergleiche ohne Groß-/Kleinschreibung, Teilen durch 0 ergibt NULL,
//   neben GROUP BY sind nur Gruppenspalten und Aggregatfunktionen erlaubt. Texte stehen in ' oder " (wie in MySQL). Umlaute sortieren wie a, o, u.
// db: {name: {name, spalten: [{n, typ, pk?, fk?: Name der Tabelle}], zeilen: [[…]]}}   ·   Typen: INT, DOUBLE, VARCHAR(n), DATE, BOOLEAN
// S.fuehreAus(q, db) → {spalten: [{n, zahl}], zeilen, rang (gleiche Zahl = gleichrangig) | null, hinweise}   wirft SqlFehler {message, zeile}
// S.schritte(q, db) → Zwischenstände   ·   S.pruefe(antwort, {db, loesung, muss, nicht}) → {ok} | {ok: false, art, text, zeile?, ist?, soll?}
(() => {
  class SqlFehler extends Error { constructor(t, z) { super(t); this.zeile = z || 1; } }
  const stopp = (t, z) => { throw new SqlFehler(t, z); };
  const AGG = ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX'], WORT = ['SELECT', 'DISTINCT', 'FROM', 'WHERE', 'GROUP', 'ORDER', 'BY', 'ASC', 'DESC', 'AS', 'AND', 'OR', 'NOT', 'LIKE'];
  const FREMD = { HAVING: 'HAVING gehört nicht zu dieser Fassung. Filtere mit WHERE, bevor gruppiert wird.', LIMIT: 'LIMIT gehört nicht zu dieser Fassung. Sortiere mit ORDER BY und lies die ersten Zeilen ab.', BETWEEN: 'BETWEEN gehört nicht zu dieser Fassung. Schreibe spalte >= … AND spalte <= …', IN: 'IN gehört nicht zu dieser Fassung. Verknüpfe die Fälle mit OR.', IS: 'IS gehört nicht zu dieser Fassung.', JOIN: 'Abfragen über mehrere Tabellen kommen erst in Klasse 10.', UNION: 'UNION gehört nicht zu dieser Fassung.', INNER: 'Abfragen über mehrere Tabellen kommen erst in Klasse 10.', ON: 'ON steht nur nach JOIN und einem Tabellennamen.', LEFT: 'LEFT JOIN gehört nicht zu dieser Fassung.', RIGHT: 'RIGHT JOIN gehört nicht zu dieser Fassung.' }, NURLESEN = ['INSERT', 'UPDATE', 'DELETE', 'DROP', 'CREATE', 'ALTER'];
  const text = t => /^(VARCHAR|CHAR|TEXT|DATE)/i.test(t);

  function zerlege(q) {
    const T = []; let i = 0, z = 1;
    while (i < q.length) {
      const c = q[i]; if (c === '\n') { z++; i++; continue; } if (/\s/.test(c)) { i++; continue; }
      if (q.startsWith('--', i)) { while (i < q.length && q[i] !== '\n') i++; continue; }
      if (c === "'" || c === '"') { let s = '', j = i + 1; for (; j < q.length; j++) { if (q[j] === c) { if (q[j + 1] === c) { s += c; j++; } else break; } else if (q[j] === '\n') break; else s += q[j]; } if (q[j] !== c) stopp(`Der Text ist nicht mit ${c} beendet.`, z); T.push({ t: 'text', v: s, z }); i = j + 1; continue; }
      if (/[„“”‚‘’`´]/.test(c)) stopp("Verwende gerade Anführungszeichen, also ' oder \".", z);
      let m = /^\d+(\.\d+)?/.exec(q.slice(i, i + 40)); if (m) { if (/[A-Za-zÄÖÜäöüß_]/.test(q[i + m[0].length] || '')) stopp(`${m[0]}${q[i + m[0].length]}… ist weder Zahl noch Name.`, z); T.push({ t: 'zahl', v: +m[0], r: m[0], z }); i += m[0].length; continue; }
      m = /^[A-Za-zÄÖÜäöüß_][\wÄÖÜäöüß]*/.exec(q.slice(i, i + 80)); if (m) { const g = m[0].toUpperCase(); if (g === 'TRUE' || g === 'FALSE') { T.push({ t: 'zahl', v: g === 'TRUE' ? 1 : 0, r: g, z }); i += m[0].length; continue; } T.push({ t: WORT.includes(g) ? 'wort' : 'name', v: WORT.includes(g) ? g : m[0], g, z }); i += m[0].length; continue; }
      if (q.startsWith('==', i)) stopp('In SQL vergleichst du mit einem einzelnen =.', z); if (q.startsWith('=>', i) || q.startsWith('=<', i)) stopp(`Schreibe ${q[i + 1]}= statt =${q[i + 1]}.`, z); if (q.startsWith('&&', i) || q.startsWith('||', i)) stopp(`Schreibe ${c === '&' ? 'AND' : 'OR'} statt ${c}${c}.`, z);
      m = /^(<>|!=|<=|>=|[-+*\/%=<>(),.;])/.exec(q.slice(i, i + 2)); if (!m) stopp(c === '!' ? 'Verneine in SQL mit NOT.' : `Das Zeichen ${c} kenne ich hier nicht.`, z); T.push({ t: 'op', v: m[0], z }); i += m[0].length;
    }
    T.push({ t: 'ende', v: '', z }); return T;
  }

  // Ausdruck als Text, so wie er in der Kopfzeile steht
  const alsText = e => ({ lit: () => e.text ? `'${e.v.replace(/'/g, "''")}'` : e.r || String(e.v), sp: () => (e.tab && !e.kurz ? e.tab + '.' : '') + e.n, bin: () => `${alsText(e.a)} ${e.op} ${alsText(e.b)}`, kl: () => `(${alsText(e.a)})`, neg: () => '-' + alsText(e.a), nicht: () => 'NOT ' + alsText(e.a), agg: () => `${e.f}(${e.d ? 'DISTINCT ' : ''}${e.a ? alsText(e.a) : '*'})`, concat: () => `CONCAT(${e.l.map(alsText).join(', ')})` })[e.k]();
  // Eindeutige Form zum Vergleichen: Spalten zählen nach ihrer Stelle, damit t.name und name gleich sind, a.name und b.name aber nicht
  const kanon = e => { const l = [], geh = x => { if (!x) return; if (x.k === 'sp') l.push([x, x.n, x.tab, x.kurz]); [x.a, x.b, ...(x.l || [])].forEach(geh); }; geh(e); l.forEach(([x]) => { x.n = '#' + x.i; x.tab = undefined; }); const t = alsText(e).toLowerCase(); l.forEach(([x, n, tab]) => { x.n = n; x.tab = tab; }); return t; };

  function uebersetze(q, db) {
    const T = zerlege(q); let p = 0; const h = () => T[p], ist = v => (h().t === 'wort' || h().t === 'op') && h().v === v, nimm = v => ist(v) && ++p > 0, zeige = t => t.t === 'ende' ? 'das Ende' : t.t === 'text' ? `'${t.v}'` : t.r || t.v;
    const fremd = () => { const g = h().g; if (g && Object.hasOwn(FREMD, g)) stopp(FREMD[g], h().z); };
    if (T.length === 1) stopp('Schreibe eine Abfrage. Sie beginnt mit SELECT.', 1); if (NURLESEN.includes(h().g)) stopp(`${h().g} verändert Daten oder Tabellen. Hier stellst du nur Abfragen mit SELECT.`, h().z); if (!nimm('SELECT')) stopp(`Eine Abfrage beginnt mit SELECT, hier steht ${zeige(h())}.`, h().z);
    const P = { distinct: nimm('DISTINCT'), items: [], where: null, gruppe: [], ordnung: [], hinweise: [] };
    const oder = () => { let a = und(); while (ist('OR')) { const z = T[p++].z; a = { k: 'bin', op: 'OR', a, b: und(), z }; } return a; };
    const und = () => { let a = nicht(); while (ist('AND')) { const z = T[p++].z; a = { k: 'bin', op: 'AND', a, b: nicht(), z }; } return a; };
    const nicht = () => { if (ist('NOT')) { const z = T[p++].z; return { k: 'nicht', a: nicht(), z }; } return vergleich(); };
    const vergleich = () => {
      const a = summe(), z = h().z; if (h().t === 'op' && ['=', '<>', '!=', '<', '>', '<=', '>='].includes(h().v)) { const op = T[p++].v === '!=' ? '<>' : T[p - 1].v; if (ist('LIKE')) stopp(`Schreibe entweder ${op} oder LIKE, nicht beides.`, z); const e = { k: 'bin', op, a, b: summe(), z }; if (h().t === 'op' && ['=', '<>', '!=', '<', '>', '<=', '>='].includes(h().v)) stopp('Eine doppelte Ungleichung geht in SQL nicht. Verknüpfe zwei Vergleiche mit AND.', z); return e; }
      if (ist('NOT') && T[p + 1].v === 'LIKE') { p += 2; return { k: 'nicht', a: { k: 'bin', op: 'LIKE', a, b: summe(), z }, z, vor: true }; } if (nimm('LIKE')) return { k: 'bin', op: 'LIKE', a, b: summe(), z }; if (ist('NOT') && T[p + 1].g && FREMD[T[p + 1].g]) p++; fremd(); return a; };
    const summe = () => { let a = punkt(); while (ist('+') || ist('-')) { const o = T[p++]; a = { k: 'bin', op: o.v, a, b: punkt(), z: o.z }; } return a; };
    const punkt = () => { let a = vorz(); while (ist('*') || ist('/') || ist('%')) { const o = T[p++]; a = { k: 'bin', op: o.v, a, b: vorz(), z: o.z }; } return a; };
    const vorz = () => { if (ist('-')) { const z = T[p++].z; return { k: 'neg', a: vorz(), z }; } return atom(); };
    const atom = () => {
      const t = h(); if (t.t === 'zahl') { p++; return { k: 'lit', v: t.v, r: t.r, z: t.z }; } if (t.t === 'text') { p++; return { k: 'lit', v: t.v, text: true, z: t.z }; }
      if (nimm('(')) { const a = oder(); if (!nimm(')')) stopp('Hier fehlt eine schließende Klammer ).', h().z); return { k: 'kl', a, z: t.z }; }
      if (t.t === 'name') { fremd(); p++;
        if (nimm('(')) {
          if (AGG.includes(t.g)) { const d = nimm('DISTINCT'); let a = null; if (ist('*')) { if (t.g !== 'COUNT' || d) stopp(d ? 'Nach DISTINCT steht hier eine Spalte, kein *.' : `${t.g} braucht eine Spalte in der Klammer. Nur COUNT darf einen * haben.`, t.z); p++; } else { if (ist(')')) stopp(`In der Klammer von ${t.g} fehlt ${t.g === 'COUNT' ? '* oder eine Spalte' : 'eine Spalte'}.`, t.z); a = oder(); } if (ist(',')) stopp(`${t.g} wertet genau eine Spalte aus.`, h().z); if (!nimm(')')) stopp(`Nach ${t.g}(… fehlt die schließende Klammer.`, h().z); return { k: 'agg', f: t.g, a, d, z: t.z }; }
          if (t.g === 'CONCAT') { const l = []; if (!ist(')')) do l.push(oder()); while (nimm(',')); if (!l.length) stopp('CONCAT braucht mindestens einen Wert in der Klammer.', t.z); if (!nimm(')')) stopp('In CONCAT stehen Kommas zwischen den Teilen und am Ende eine schließende Klammer.', h().z); return { k: 'concat', l, z: t.z }; }
          stopp(`Die Funktion ${t.v} gibt es in dieser Fassung nicht. Möglich sind ${AGG.join(', ')} und CONCAT.`, t.z); }
        if (AGG.includes(t.g) || t.g === 'CONCAT') { if (!db || !Object.values(db).some(x => x.spalten.some(s => s.n.toUpperCase() === t.g))) stopp(`Nach ${t.g} folgt eine Klammer, zum Beispiel ${t.g === 'COUNT' ? 'COUNT(*)' : t.g + '(…)'}.`, t.z); }
        if (nimm('.')) { if (h().t !== 'name') stopp('Nach dem Punkt fehlt der Name einer Spalte.', h().z); return { k: 'sp', tab: t.v, n: T[p++].v, z: t.z }; } return { k: 'sp', n: t.v, z: t.z }; }
      if (t.t === 'wort' && t.v === 'DISTINCT') stopp('DISTINCT steht direkt nach SELECT oder in einer Aggregatfunktion.', t.z); stopp(t.t === 'ende' ? 'Die Abfrage ist hier noch nicht vollständig.' : `Hier fehlt eine Spalte oder ein Wert vor ${zeige(t)}.`, t.z); };
    const alias = e => { const o = { e, stern: false }; if (nimm('AS')) { if (h().t === 'name' || h().t === 'text') o.als = T[p++].v; else stopp('Nach AS steht der neue Name der Spalte.', h().z); } else if (h().t === 'name' && !Object.hasOwn(FREMD, h().g) || h().t === 'text') stopp(`Zwischen ${alsText(e)} und ${zeige(h())} fehlt ein Komma. Zum Benennen schreibst du AS.`, h().z); return o; };
    if (ist('FROM')) stopp('Nach SELECT fehlen die Spalten. Für alle Spalten schreibst du *.', h().z);
    do { if (ist('FROM')) stopp('Vor FROM steht ein Komma zu viel.', h().z); if (ist('*')) { p++; P.items.push({ stern: true }); } else if (h().t === 'name' && T[p + 1].v === '.' && T[p + 2].v === '*' && T[p + 2].t === 'op') { P.items.push({ stern: true, tab: h().v, z: h().z }); p += 3; } else P.items.push(alias(oder())); } while (nimm(','));
    if (!nimm('FROM')) stopp(h().t === 'ende' || h().v === ';' ? 'Es fehlt FROM mit dem Namen der Tabelle.' : `Nach den Spalten steht FROM, hier steht ${zeige(h())}.`, h().z); if (h().t !== 'name') stopp('Nach FROM fehlt der Name der Tabelle.', h().z);
    // FROM: eine Tabelle, bei Datenbanken mit Fremdschlüsseln auch mehrere, durch Komma oder JOIN … ON verbunden
    const alle = Object.values(db || {}), mehr = verknuepfbar(alle), Q = P.tabs = [], ons = [];
    const quelle = () => {
      if (h().t !== 'name' || mehr && Object.hasOwn(FREMD, h().g)) stopp('Hier fehlt der Name einer Tabelle.', h().z); const tn = T[p++], tb = alle.find(t => t.name.toLowerCase() === tn.v.toLowerCase()); if (!tb) stopp(`Die Tabelle ${tn.v} gibt es nicht. Vorhanden: ${alle.map(t => t.name).join(', ')}.`, tn.z);
      let als = tb.name; if (mehr) { if (nimm('AS')) { if (h().t !== 'name') stopp('Nach AS steht der Kurzname der Tabelle.', h().z); als = T[p++].v; } else if (h().t === 'name' && !Object.hasOwn(FREMD, h().g)) als = T[p++].v; }
      if (Q.some(x => x.als.toLowerCase() === als.toLowerCase())) stopp(`${als} kommt nach FROM zweimal vor. Gib den Tabellen verschiedene Kurznamen, zum Beispiel ${tb.name} a, ${tb.name} b.`, tn.z); Q.push({ tab: tb, als, von: Q.reduce((n, x) => n + x.tab.spalten.length, 0) }); };
    quelle();
    for (;;) {
      if (ist(',')) { if (!mehr) stopp(FREMD.JOIN, h().z); p++; if (ist('WHERE') || h().t === 'ende') stopp('Vor dieser Stelle steht ein Komma zu viel.', h().z); quelle(); continue; }
      if (mehr && h().t === 'name' && (h().g === 'JOIN' || h().g === 'INNER')) { if (T[p++].g === 'INNER' && T[p++].g !== 'JOIN') stopp('Nach INNER steht JOIN.', T[p - 1].z); quelle(); if (h().g !== 'ON') stopp('Nach JOIN und dem Tabellennamen steht ON mit der Verknüpfung, zum Beispiel ON trainer.ortNr = ort.nr.', h().z); p++; ons.push(oder()); continue; } break; }
    const eine = Q.length === 1, tab = P.tab = eine ? Q[0].tab : { name: Q.map(x => x.als).join(', '), spalten: Q.flatMap(x => x.tab.spalten.map(c => ({ ...c, tab: x.als }))), zeilen: null };
    if (nimm('WHERE')) { P.where = oder(); if (ist(',')) stopp(T[p - 1].t === 'zahl' && T[p + 1].t === 'zahl' ? `Schreibe Kommazahlen mit Punkt: ${T[p - 1].r}.${T[p + 1].r}` : 'Bedingungen verknüpfst du mit AND oder OR, nicht mit einem Komma.', h().z); }
    if (ist('GROUP')) { p++; if (!nimm('BY')) stopp('Nach GROUP fehlt BY.', h().z); do P.gruppe.push(summe()); while (nimm(',')); }
    if (ist('ORDER')) { p++; if (!nimm('BY')) stopp('Nach ORDER fehlt BY.', h().z); do { const e = summe(), ab = nimm('DESC'); if (!ab) nimm('ASC'); P.ordnung.push({ e, ab }); } while (nimm(',')); }
    nimm(';'); fremd(); if (h().t !== 'ende') { const w = h().v; if (['WHERE', 'GROUP', 'ORDER', 'FROM'].includes(w)) stopp(`${w} steht an der falschen Stelle oder doppelt. Die Reihenfolge ist SELECT, FROM, WHERE, GROUP BY, ORDER BY.${w === 'WHERE' && P.where && mehr ? ' Weitere Bedingungen verknüpfst du mit AND.' : ''}`, h().z); if (w === '=' || w === '<' || w === '>') stopp('Dieser Vergleich steht an der falschen Stelle.', h().z); if (h().t === 'op' && w === ')') stopp('Hier ist eine schließende Klammer zu viel.', h().z); if (T[p - 1].v === ';') stopp('Schreibe nur eine Abfrage. Nach dem Strichpunkt darf nichts mehr stehen.', h().z); stopp(`${zeige(h())} passt hier nicht. Fehlt davor AND, OR oder ein Komma?`, h().z); }

    // ---------- Prüfen: Spalten, Typen, Gruppen ----------
    const welche = (n, z) => { const q = Q.find(x => x.als.toLowerCase() === n.toLowerCase()); if (!q) { const k = Q.find(x => x.tab.name.toLowerCase() === n.toLowerCase()); stopp(k ? `${k.tab.name} heißt in dieser Abfrage ${k.als}. Verwende den Kurznamen.` : `Die Tabelle ${n} kommt nach FROM nicht vor.`, z); } return q; };
    const als = n => P.items.find(i => i.als && i.als.toLowerCase() === n.toLowerCase());
    function typ(e, o = {}) {
      switch (e.k) {
        case 'lit': return e.t = e.text ? 'text' : 'zahl'; case 'kl': return e.t = typ(e.a, o);
        case 'sp': { let da = tab.spalten.map((c, i) => i).filter(i => tab.spalten[i].n.toLowerCase() === e.n.toLowerCase()); const q = e.tab && welche(e.tab, e.z);
          if (q) da = da.filter(i => i >= q.von && i < q.von + q.tab.spalten.length); if (da.length > 1) stopp(`Die Spalte ${e.n} gibt es mehrmals. Schreibe die Tabelle davor: ${da.map(i => `${tab.spalten[i].tab}.${tab.spalten[i].n}`).join(' oder ')}.`, e.z); e.i = da.length ? da[0] : -1;
          if (e.i < 0) { if (!q && als(e.n)) stopp(o.wo === 'WHERE' ? `${e.n} ist ein Name aus AS. In WHERE gibt es ihn noch nicht, denn WHERE wird vor SELECT ausgeführt.` : `Den Namen ${e.n} aus AS kannst du hier nicht verwenden. Schreibe den ganzen Ausdruck.`, e.z); const wo = !q && mehr && alle.filter(t => !Q.some(x => x.tab === t) && t.spalten.some(c => c.n.toLowerCase() === e.n.toLowerCase())); if (wo && wo.length) stopp(`Die Spalte ${e.n} gehört zur Tabelle ${wo.map(t => t.name).join(' oder ')}. Sie fehlt nach FROM.`, e.z);
            const vor = q ? q.tab.spalten : tab.spalten; stopp(`Die Spalte ${e.n} gibt es in ${q || eine ? `der Tabelle ${q ? q.als : tab.name}` : `den Tabellen ${tab.name}`} nicht.${o.wert ? ` Ist ${e.n} ein Text? Dann schreibe '${e.n}'.` : ` Vorhanden: ${[...new Set(vor.map(s => s.n))].join(', ')}.`}`, e.z); }
          e.n = tab.spalten[e.i].n; if (q) e.tab = q.als; return e.t = text(tab.spalten[e.i].typ) ? 'text' : 'zahl'; }
        case 'neg': if (typ(e.a, o) !== 'zahl') stopp('Ein Minuszeichen passt nur zu Zahlen.', e.z); return e.t = 'zahl';
        case 'nicht': if (typ(e.a, o) !== 'wahr') stopp('Nach NOT steht eine Bedingung, zum Beispiel NOT ort = \'Ulm\'.', e.z); return e.t = 'wahr';
        case 'concat': e.l.forEach(x => { if (typ(x, o) === 'wahr') stopp('In CONCAT stehen Spalten, Texte oder Zahlen, keine Bedingungen.', e.z); }); return e.t = 'text';
        case 'agg': { if (o.wo === 'WHERE') stopp(`${e.f} geht nicht in WHERE, denn WHERE prüft jede Zeile einzeln.`, e.z); if (o.agg) stopp('Aggregatfunktionen kann man nicht ineinander setzen.', e.z); if (o.wo === 'GROUP BY') stopp('Nach GROUP BY stehen Spalten, keine Aggregatfunktionen.', e.z); if (!e.a) return e.t = 'zahl'; const t = typ(e.a, { ...o, agg: true }); if (t === 'wahr') stopp(`In ${e.f} steht eine Spalte, keine Bedingung.`, e.z); if ((e.f === 'SUM' || e.f === 'AVG') && t !== 'zahl') stopp(`${e.f} rechnet nur mit Zahlen. ${alsText(e.a)} enthält Text.`, e.z); return e.t = e.f === 'COUNT' ? 'zahl' : t; }
        case 'bin': {
          if (e.op === 'AND' || e.op === 'OR') { for (const [x, s, an] of [[e.a, 'Links', e.b], [e.b, 'Rechts', e.a]]) if (typ(x, o) !== 'wahr') { let v = an; while (v && v.k === 'bin' && ['AND', 'OR'].includes(v.op)) v = v.b; stopp(`${s} von ${e.op} steht keine vollständige Bedingung.${v && v.k === 'bin' && v.a.k === 'sp' ? ` Wiederhole die Spalte: ${v.a.n} ${v.op} ${alsText(x)}` : ''}`, e.z); } return e.t = 'wahr'; }
          const a = typ(e.a, { ...o, wert: false }), b = typ(e.b, { ...o, wert: !'+-*/%'.includes(e.op) });
          if ('+-*/%'.includes(e.op)) { if (a !== 'zahl' || b !== 'zahl') stopp(`${e.op} rechnet nur mit Zahlen.${e.op === '+' ? ' Texte verbindest du mit CONCAT.' : ''}`, e.z); return e.t = 'zahl'; }
          if (a === 'wahr' || b === 'wahr') stopp('Eine Bedingung kann man nicht noch einmal vergleichen.', e.z);
          if (e.op === 'LIKE') { if (a !== 'text' || b !== 'text') stopp(`LIKE vergleicht Texte mit einem Muster in Anführungszeichen, zum Beispiel ${e.a.k === 'sp' ? e.a.n : 'name'} LIKE 'A%'.`, e.z); if (e.b.k === 'lit' && !/[%_]/.test(e.b.v)) P.hinweise.push("Das Muster nach LIKE enthält weder % noch _. Es wirkt dann wie =."); return e.t = 'wahr'; }
          if (a !== b) { const [s, w] = e.a.k === 'lit' ? [e.b, e.a] : [e.a, e.b]; stopp(w.k === 'lit' && w.text ? `${alsText(s)} enthält Zahlen. Schreibe die Zahl ohne Anführungszeichen.` : w.k === 'lit' ? `${alsText(s)} enthält Text. Setze den Wert in Anführungszeichen: '${w.r}'` : 'Hier werden ein Text und eine Zahl verglichen.', e.z); }
          if (e.b.k === 'lit' && e.b.text && /%/.test(e.b.v)) P.hinweise.push(`Bei ${e.op} ist % ein gewöhnliches Zeichen. Für Muster brauchst du LIKE.`); return e.t = 'wahr'; } }
    }
    ons.forEach(e => { if (typ(e, { wo: 'WHERE' }) !== 'wahr') stopp('Nach ON steht ein Vergleich, zum Beispiel trainer.ortNr = ort.nr.', e.z); }); P.on = ons;
    if (P.where && typ(P.where, { wo: 'WHERE' }) !== 'wahr') stopp('Nach WHERE steht eine Bedingung mit einem Vergleich, zum Beispiel alter > 14.', P.where.z);
    P.gruppe = P.gruppe.map(e => { if (e.k === 'sp' && !e.tab && !tab.spalten.some(s => s.n.toLowerCase() === e.n.toLowerCase()) && als(e.n)) e = als(e.n).e; if (e.k === 'lit') stopp('Nenne nach GROUP BY eine Spalte.', e.z); typ(e, { wo: 'GROUP BY' }); return e; });
    P.items = P.items.flatMap(i => { if (!i.stern) return [i]; const q = i.tab && welche(i.tab, i.z); return tab.spalten.map((s, k) => ({ e: { k: 'sp', n: s.n, tab: s.tab, i: k, z: 1 }, stern: true })).filter((_, k) => !q || k >= q.von && k < q.von + q.tab.spalten.length); }); P.items.forEach(i => { if (typ(i.e, { wo: 'SELECT' }) === 'wahr') stopp('Bedingungen gehören nach WHERE. Nach SELECT stehen Spalten.', i.e.z); i.n = i.als || (i.e.k === 'sp' ? i.e.n : alsText(i.e)); });
    P.ordnung.forEach(o => { if (o.e.k === 'sp' && !o.e.tab && als(o.e.n)) o.e = als(o.e.n).e; else if (o.e.k === 'lit') stopp('Nenne nach ORDER BY eine Spalte.', o.e.z); else if (typ(o.e, { wo: 'ORDER BY' }) === 'wahr') stopp('Nach ORDER BY stehen Spalten, keine Bedingungen.', o.e.z); });
    const hatAgg = e => e.k === 'agg' || [e.a, e.b, ...(e.l || [])].some(x => x && hatAgg(x)); P.aggregat = P.gruppe.length > 0 || P.items.some(i => hatAgg(i.e)) || P.ordnung.some(o => hatAgg(o.e));
    if (P.aggregat) { const G = P.gruppe.map(kanon), nur = e => { if (G.includes(kanon(e)) || e.k === 'agg') return; if (e.k === 'sp') stopp(P.gruppe.length ? `${alsText(e)} ist in einer Gruppe nicht eindeutig. Nimm ${alsText(e)} in GROUP BY auf oder werte die Spalte mit einer Funktion wie MAX aus.` : `${e.n} hat in jeder Zeile einen anderen Wert, eine Aggregatfunktion liefert aber nur einen. Ergänze GROUP BY ${e.n} oder lass die Spalte weg.`, e.z); [e.a, e.b, ...(e.l || [])].forEach(x => x && nur(x)); }; if (P.items.some(i => i.stern)) stopp('SELECT * passt nicht zu Gruppen. Nenne die Spalten einzeln.', 1); P.items.forEach(i => nur(i.e)); P.ordnung.forEach(o => nur(o.e)); }
    if (P.distinct) { const S = P.items.map(i => kanon(i.e)); P.ordnung.forEach(o => { if (!S.includes(kanon(o.e))) stopp(`Mit DISTINCT kannst du nur nach Spalten sortieren, die nach SELECT stehen. ${alsText(o.e)} fehlt dort.`, o.e.z); }); }
    // Vergleiche spalte = spalte aus zwei Tabellen verbinden sie. Bleibt eine Tabelle übrig, entsteht ein Kreuzprodukt.
    P.und = [...ons, ...(P.where ? [P.where] : [])].flatMap(undTeile); P.verbund = P.und.map(e => { while (e.k === 'kl') e = e.a; return e; }).filter(e => e.k === 'bin' && e.op === '=' && e.a.k === 'sp' && e.b.k === 'sp' && vonTab(Q, e.a.i) !== vonTab(Q, e.b.i));
    if (!eine) { const g = Q.map((_, i) => i); P.verbund.forEach(e => { const a = g[vonTab(Q, e.a.i)], b = g[vonTab(Q, e.b.i)]; g.forEach((x, i) => { if (x === b) g[i] = a; }); }); P.lose = Q.filter((_, i) => g[i] !== g[0]).map(x => x.als); if (P.lose.length) P.hinweise.push(`${P.lose.join(' und ')} ${P.lose.length > 1 ? 'sind' : 'ist'} nicht mit ${Q[0].als} verknüpft. Deshalb wird jede Zeile mit jeder kombiniert. Es fehlt eine Bedingung wie Fremdschlüssel = Primärschlüssel.`); }
    return P;
  }
  // Mehrere Tabellen sind erlaubt, sobald es Fremdschlüssel gibt oder eine Tabelle mit mehr: true dafür freigegeben ist
  const verknuepfbar = l => l.some(t => t.mehr || t.spalten.some(c => c.fk));
  const undTeile = e => e.k === 'kl' ? undTeile(e.a) : e.k === 'bin' && e.op === 'AND' ? [...undTeile(e.a), ...undTeile(e.b)] : [e], vonTab = (Q, i) => Q.findIndex(x => i >= x.von && i < x.von + x.tab.spalten.length), spaltenVon = (e, l = []) => { if (e) { if (e.k === 'sp') l.push(e.i); [e.a, e.b, ...(e.l || [])].forEach(x => spaltenVon(x, l)); } return l; };

  // ---------- Auswerten ----------
  const FALT = { 'ä': 'a', 'ö': 'o', 'ü': 'u', 'ß': 'ss' }, falte = s => String(s).toLowerCase().replace(/[äöüß]/g, c => FALT[c]);
  const vgl = (a, b) => { if (a === null || b === null) return (a === null ? 0 : 1) - (b === null ? 0 : 1); if (typeof a === 'string' || typeof b === 'string') { const x = falte(a), y = falte(b); return x < y ? -1 : x > y ? 1 : 0; } return a - b; };
  const rund = v => Math.abs(v) < 1e15 ? +v.toPrecision(15) : v, wieText = v => typeof v === 'number' ? zahlText(v) : v, zahlText = v => String(Number.isInteger(v) ? v : +v.toFixed(4));
  const muster = m => new RegExp('^' + falte(m).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '[^]*').replace(/_/g, '[^]') + '$');
  function wert(e, z, g) {
    switch (e.k) {
      case 'lit': return e.v; case 'kl': return wert(e.a, z, g); case 'sp': return z[e.i]; case 'neg': { const v = wert(e.a, z, g); return v === null ? null : -v; }
      case 'nicht': { const v = wert(e.a, z, g); return v === null ? null : !v; } case 'concat': { const l = e.l.map(x => wert(x, z, g)); return l.includes(null) ? null : l.map(wieText).join(''); }
      case 'agg': { if (!e.a) return g.length; let l = g.map(x => wert(e.a, x)).filter(v => v !== null); if (e.d) { const s = new Set(); l = l.filter(v => { const k = typeof v === 'string' ? falte(v) : v; return !s.has(k) && s.add(k); }); } if (e.f === 'COUNT') return l.length; if (!l.length) return null; if (e.f === 'MIN' || e.f === 'MAX') return l.reduce((a, b) => (e.f === 'MIN' ? vgl(b, a) < 0 : vgl(b, a) > 0) ? b : a); const s = l.reduce((a, b) => a + b, 0); return e.f === 'SUM' ? rund(s) : s / l.length; }
      case 'bin': { const a = wert(e.a, z, g), b = wert(e.b, z, g); if (e.op === 'AND') return a === false || b === false ? false : a === null || b === null ? null : true; if (e.op === 'OR') return a === true || b === true ? true : a === null || b === null ? null : false; if (a === null || b === null) return null;
        switch (e.op) { case '+': return rund(a + b); case '-': return rund(a - b); case '*': return rund(a * b); case '/': return b === 0 ? null : a / b; case '%': return b === 0 ? null : rund(a % b); case 'LIKE': return muster(b).test(falte(a)); }
        const v = vgl(a, b); return { '=': v === 0, '<>': v !== 0, '<': v < 0, '>': v > 0, '<=': v <= 0, '>=': v >= 0 }[e.op]; } }
  }
  const teile = (e, l = []) => { if (e.k === 'kl') teile(e.a, l); else if (e.k === 'bin' && ['AND', 'OR'].includes(e.op)) { teile(e.a, l); teile(e.b, l); } else if (e.k === 'nicht') teile(e.a, l); else l.push(e); return l; };
  const schluessel = l => JSON.stringify(l.map(v => typeof v === 'string' ? falte(v) : v));

  // Zeilen mehrerer Tabellen kombinieren. bed: Bedingungen, die sofort gelten müssen. Ergebnis {zeilen, von: je Zeile die Zeilennummer in jeder Tabelle}, geordnet wie nach FROM
  const HOECHST = 60000;
  function kombiniere(P, bed) {
    const Q = P.tabs, breite = P.tab.spalten.length, offen = Q.map((_, i) => i), da = new Set(), rest = bed.map(e => ({ e, t: [...new Set(spaltenVon(e).map(i => vonTab(Q, i)))] })); let L = [{ z: new Array(breite).fill(null), v: [] }];
    const gleich = (x, n) => { let e = x.e; while (e.k === 'kl') e = e.a; if (e.k !== 'bin' || e.op !== '=' || e.a.k !== 'sp' || e.b.k !== 'sp' || x.t.length !== 2 || !x.t.includes(n) || !x.t.some(t => da.has(t))) return null; return vonTab(Q, e.a.i) === n ? [e.b.i, e.a.i] : [e.a.i, e.b.i]; }, form = v => typeof v === 'string' ? falte(v) : v;
    while (offen.length) {
      let n = da.size ? offen.find(i => rest.some(x => gleich(x, i))) : offen[0]; if (n === undefined) n = offen[0]; offen.splice(offen.indexOf(n), 1); const q = Q[n], g = rest.map(x => gleich(x, n)).find(Boolean), Z = q.tab.zeilen.map((z, i) => [z, i]); let M = null; if (g) { M = new Map(); for (const x of Z) { const w = form(x[0][g[1] - q.von]); if (w !== null) { if (!M.has(w)) M.set(w, []); M.get(w).push(x); } } }
      da.add(n); const jetzt = rest.filter(x => x.t.every(t => da.has(t))); jetzt.forEach(x => rest.splice(rest.indexOf(x), 1)); const N = [];
      for (const l of L) for (const [z, i] of M ? M.get(form(l.z[g[0]])) || [] : Z) { const y = l.z.slice(); for (let k = 0; k < z.length; k++) y[q.von + k] = z[k]; if (!jetzt.every(x => wert(x.e, y) === true)) continue; const v = l.v.slice(); v[n] = i; N.push({ z: y, v }); if (N.length > HOECHST) stopp(`Das wären mehr als ${HOECHST} Zeilen. Prüfe, ob alle Tabellen verknüpft sind.${P.lose && P.lose.length ? ' ' + P.hinweise[P.hinweise.length - 1] : ''}`, 1); } L = N; }
    L.sort((a, b) => { for (let i = 0; i < Q.length; i++) if (a.v[i] !== b.v[i]) return a.v[i] - b.v[i]; return 0; }); return { zeilen: L.map(x => x.z), von: L.map(x => x.v) };
  }

  // Zwischenstände in der Reihenfolge der Ausführung: FROM, WHERE, GROUP BY, SELECT, DISTINCT, ORDER BY
  function schritte(q, db) {
    const P = uebersetze(q, db); if (P.tabs.length > 1) { const k = kombiniere(P, P.und); P.tab.zeilen = k.zeilen; P.von = k.von; } const t = P.tab, R = { P, tab: t, alle: t.zeilen.map((_, i) => i), hinweise: P.hinweise };
    if (P.where) { const l = teile(P.where); R.where = { text: alsText(P.where), teile: l.map(alsText), zeilen: t.zeilen.map(z => ({ ok: wert(P.where, z) === true, teile: l.map(e => wert(e, z) === true) })) }; }
    const bleibt = R.where ? R.alle.filter(i => R.where.zeilen[i].ok) : R.alle; R.bleibt = bleibt;
    let E; if (P.aggregat) { const M = new Map(); bleibt.forEach(i => { const w = P.gruppe.map(e => wert(e, t.zeilen[i])), k = schluessel(w); if (!M.has(k)) M.set(k, { w, l: [] }); M.get(k).l.push(i); }); if (!P.gruppe.length && !M.size) M.set('', { w: [], l: [] }); R.gruppen = { spalten: P.gruppe.map(alsText), liste: [...M.values()] }; E = R.gruppen.liste.map(g => ({ von: g.l, z: t.zeilen[g.l[0]] || t.spalten.map(() => null), g: g.l.map(i => t.zeilen[i]) })); } else E = bleibt.map(i => ({ von: [i], z: t.zeilen[i], g: null }));
    E = E.map(x => ({ von: x.von, w: P.items.map(i => wert(i.e, x.z, x.g)), o: P.ordnung.map(o => wert(o.e, x.z, x.g)) })); R.spalten = P.items.map(i => ({ n: i.n, zahl: i.e.t === 'zahl' || i.e.k === 'sp' && !text(t.spalten[i.e.i].typ), als: !!i.als })); R.select = E;
    if (P.distinct) { const s = new Set(); R.weg = E.map(x => { const k = schluessel(x.w); return s.has(k) || !s.add(k); }); E = E.filter((_, i) => !R.weg[i]); R.distinct = E; }
    if (P.ordnung.length) { const c = (a, b) => { for (let k = 0; k < P.ordnung.length; k++) { const v = vgl(a.o[k], b.o[k]); if (v) return P.ordnung[k].ab ? -v : v; } return 0; }; E = E.map((x, i) => [x, i]).sort((a, b) => c(a[0], b[0]) || a[1] - b[1]).map(x => x[0]); let r = 0; R.rang = E.map((x, i) => i && c(E[i - 1], x) ? ++r : r); R.ordnung = P.ordnung.map(o => `${alsText(o.e)} ${o.ab ? 'absteigend' : 'aufsteigend'}`); }
    R.ende = E; return R;
  }
  const fuehreAus = (q, db) => { const R = schritte(q, db); return { spalten: R.spalten, zeilen: R.ende.map(x => x.w), rang: R.rang || null, hinweise: R.hinweise, von: R.ende.map(x => x.von) }; };

  // ---------- Schülerabfragen vergleichen ----------
  const nah = (a, b) => typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a)) : typeof a === 'string' && typeof b === 'string' ? a === b : a === b;
  const ordne = l => [...l].sort((a, b) => { for (let i = 0; i < a.length; i++) { const v = vgl(a[i], b[i]); if (v) return v; } return JSON.stringify(a) < JSON.stringify(b) ? -1 : 1; }), wieMenge = (a, b) => { const x = ordne(a), y = ordne(b); return x.length === y.length && x.every((z, i) => z.length === y[i].length && z.every((v, k) => nah(v, y[i][k]))); };
  // Unterschied zwischen ist und soll in Worten, sonst null
  function unterschied(ist, soll, namen) {
    const n = (k, e, m) => `${k} ${k === 1 ? e : m}`; if (ist.spalten.length !== soll.spalten.length) return `Deine Ergebnistabelle hat ${n(ist.spalten.length, 'Spalte', 'Spalten')}, gesucht ${soll.spalten.length === 1 ? 'ist' : 'sind'} ${soll.spalten.length}.`;
    if (!wieMenge(ist.zeilen, soll.zeilen)) { const p = ist.spalten.length, perm = l => l.length < 2 ? [l] : l.flatMap((x, i) => perm([...l.slice(0, i), ...l.slice(i + 1)]).map(r => [x, ...r])); if (p > 1 && p < 6 && perm([...Array(p).keys()]).some(r => wieMenge(ist.zeilen.map(z => r.map(i => z[i])), soll.zeilen))) return 'Die Werte stimmen, aber die Spalten stehen in einer anderen Reihenfolge als verlangt.'; return ist.zeilen.length !== soll.zeilen.length ? `Deine Ergebnistabelle hat ${n(ist.zeilen.length, 'Zeile', 'Zeilen')}, gesucht ${soll.zeilen.length === 1 ? 'ist' : 'sind'} ${soll.zeilen.length}.` : 'Die Zahl der Zeilen stimmt, aber nicht alle Werte.'; }
    if (soll.rang) for (let a = 0; a < soll.zeilen.length;) { let b = a; while (b < soll.zeilen.length && soll.rang[b] === soll.rang[a]) b++; if (!wieMenge(ist.zeilen.slice(a, b), soll.zeilen.slice(a, b))) return ist.rang ? 'Die richtigen Zeilen sind da, aber die Reihenfolge stimmt noch nicht.' : 'Die richtigen Zeilen sind da, sie sollen aber sortiert sein.'; a = b; }
    if (namen !== false) for (let i = 0; i < soll.spalten.length; i++) if (soll.spalten[i].als && ist.spalten[i].n.toLowerCase() !== soll.spalten[i].n.toLowerCase()) return `Die Werte stimmen. Die Spalte ${ist.spalten[i].n} soll ${soll.spalten[i].n} heißen.`; return null;
  }
  // Gleiche Tabelle mit vertauschten Spaltenwerten und weniger Zeilen: Damit fallen Abfragen auf, die nur zufällig passen
  function variiere(db, s) { const r = () => (s = (s * 48271) % 2147483647) / 2147483647, o = {}; for (const [k, t] of Object.entries(db)) { const z = t.zeilen.map(x => [...x]); t.spalten.forEach((sp, c) => { if (sp.pk) return; for (let i = z.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [z[i][c], z[j][c]] = [z[j][c], z[i][c]]; } }); o[k] = { ...t, zeilen: z.filter(() => r() < .8) }; } return o; }
  function pruefe(antwort, a) {
    let ist; try { ist = fuehreAus(antwort, a.db); } catch (e) { if (!(e instanceof SqlFehler)) throw e; return { ok: false, art: 'fehler', zeile: e.zeile, text: e.message }; }
    const soll = fuehreAus(a.loesung, a.db), u = unterschied(ist, soll, a.namen), lose = ist.hinweise.find(x => /nicht mit .* verknüpft/.test(x)); if (u) return { ok: false, art: 'ergebnis', text: lose ? `${u} ${lose}` : u, ist, soll, hinweise: ist.hinweise }; const rein = antwort.replace(/--.*/g, '');
    for (const [m, t] of a.muss || []) if (!new RegExp(m, 'i').test(rein)) return { ok: false, art: 'weg', text: t, ist, soll }; for (const [m, t] of a.nicht || []) if (new RegExp(m, 'i').test(rein)) return { ok: false, art: 'weg', text: t, ist, soll };
    if (a.vari !== false) for (let k = 1; k <= 5; k++) { const d = variiere(a.db, k * 7919); if (unterschied(fuehreAus(antwort, d), fuehreAus(a.loesung, d), a.namen)) return { ok: false, art: 'zufall', text: 'Bei diesen Daten stimmt das Ergebnis, mit anderen Daten in der Tabelle aber nicht mehr. Drücke genau die Bedingung aus der Aufgabe aus.', ist, soll }; }
    return { ok: true, ist, hinweise: ist.hinweise };
  }

  // ---------- Darstellung ----------
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), zeig = v => v === null || v === undefined ? '<i>NULL</i>' : esc(wieText(v));
  // o: {titel, max: höchstens so viele Zeilen zeigen, zeile: i => Klasse, zelle: (i, k) => Klasse, vorn: [Überschrift, i => HTML][], leer}
  function tabelle(spalten, zeilen, o = {}) { const viele = o.max && zeilen.length > o.max ? zeilen.length : 0; if (viele) zeilen = zeilen.slice(0, o.max); const zahl = spalten.map(s => s.zahl !== undefined ? s.zahl : !text(s.typ)), v = o.vorn || []; return `<div class="sq-w" tabindex="0" role="region" aria-label="${esc(o.titel || 'Tabelle')}"><table class="sq-t">${o.titel ? `<caption>${esc(o.titel)}</caption>` : ''}<thead><tr>${v.map(x => `<th scope="col" class="sq-v">${x[0]}</th>`).join('')}${spalten.map((s, k) => `<th scope="col" class="${zahl[k] ? 'r' : ''}${s.pk ? ' pk' : ''}${s.fk ? ' fk' : ''}">${esc(s.n)}</th>`).join('')}</tr></thead><tbody>${zeilen.map((z, i) => `<tr class="${o.zeile ? o.zeile(i) : ''}">${v.map(x => `<td class="sq-v">${x[1](i)}</td>`).join('')}${z.map((w, k) => `<td class="${zahl[k] ? 'r' : ''} ${o.zelle ? o.zelle(i, k) : ''}">${zeig(w)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${spalten.length + v.length}"><i>${o.leer || 'keine Zeilen'}</i></td></tr>`}</tbody></table></div>${viele ? `<p class="muted">Angezeigt werden die ersten ${o.max} von ${viele} Zeilen.</p>` : ''}`; }
  // Ergebnis einer Abfrage mit Angabe der Größe, z. B. „Dein Ergebnis: 26 Zeilen, 2 Spalten“
  const groesse = e => `${e.zeilen.length} ${e.zeilen.length === 1 ? 'Zeile' : 'Zeilen'}, ${e.spalten.length} ${e.spalten.length === 1 ? 'Spalte' : 'Spalten'}`, ergebnis = (e, titel, o = {}) => tabelle(e.spalten, e.zeilen, { ...o, titel: `${titel}: ${groesse(e)}` });
  const schema = t => `<code class="sq-s">${esc(t.name)}(${t.spalten.map(s => `${s.pk ? '<u>' : ''}${s.fk ? `<span class="fk" title="Fremdschlüssel, verweist auf ${esc(s.fk)}">${esc(s.n)}</span>` : esc(s.n)}${s.pk ? '</u>' : ''}: ${esc(s.typ)}`).join(', ')})</code>`;
  const KLASSE10 = new Set(['JOIN', 'INNER', 'ON', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE']), SCHLUESSEL = new Set([...WORT, ...AGG, 'CONCAT', 'TRUE', 'FALSE']), farbig = z => { let o = '', i = 0; for (const m of z.matchAll(/(--.*)|('(?:[^']|'')*'?|"(?:[^"]|"")*"?)|(\d+(?:\.\d+)?)|([A-Za-zÄÖÜäöüß_][\wÄÖÜäöüß]*)/g)) { o += esc(z.slice(i, m.index)); i = m.index + m[0].length; const g = m[4] && m[4].toUpperCase(), k = m[1] ? 'k' : m[2] ? 's' : m[3] ? 'n' : WORT.includes(g) || KLASSE10.has(g) ? 'w' : SCHLUESSEL.has(g) ? 't' : ''; o += k ? `<span class="c-${k}">${esc(m[0])}</span>` : esc(m[0]); } return o + esc(z.slice(i)); };
  const html = (q, o = {}) => `<pre class="quelltext${o.klein ? ' ohne' : ''}" tabindex="0" role="region" aria-label="SQL-Abfrage"><code>${String(q).trim().split('\n').map((z, i) => `<span class="z${o.an === i + 1 ? ' an' : ''}${o.nok === i + 1 ? ' nok' : ''}">${farbig(z) || ' '}</span>`).join('')}</code></pre>`;

  // ---------- Eigene Tabellen: Namen prüfen, Eingaben lesen, CREATE TABLE ----------
  const NAME_OK = /^[A-Za-zÄÖÜäöüß][\wÄÖÜäöüß]*$/, belegt = n => ['SELECT', 'DISTINCT', 'FROM', 'WHERE', 'GROUP', 'ORDER', 'BY', 'ASC', 'DESC', 'AS', 'AND', 'OR', 'NOT', 'LIKE', 'CONCAT', ...Object.keys(FREMD), 'TRUE', 'FALSE', ...AGG].includes(n.toUpperCase());
  function schemaFehler(name, l) { for (const [n, was] of [[name, 'Der Tabellenname'], ...l.map((s, i) => [s.n, `Der Name der Spalte ${i + 1}`])]) { if (!NAME_OK.test(n)) return `${was} braucht einen Buchstaben am Anfang und darf nur Buchstaben, Ziffern und _ enthalten.`; if (belegt(n)) return `${was} ist ein Befehl von SQL (${n}). Wähle ein anderes Wort.`; } const k = l.map(s => s.n.toLowerCase()), d = k.find((x, i) => k.indexOf(x) !== i); return d ? `Die Spalte ${d} gibt es doppelt.` : ''; }
  // Eingabe eines Benutzers → {v: Wert} oder {f: Meldung}
  function leseWert(t, s) {
    const x = String(t).trim(); if (!x) return { f: `In ${s.n} fehlt ein Wert.` }; if (s.typ === 'INT') return /^[+-]?\d{1,12}$/.test(x) ? { v: +x } : { f: `${s.n} hat den Datentyp INT. ${x} ist keine ganze Zahl.` }; if (s.typ === 'DOUBLE') return /^[+-]?\d{1,12}([.,]\d+)?$/.test(x) ? { v: +x.replace(',', '.') } : { f: `${s.n} hat den Datentyp DOUBLE. ${x} ist keine Zahl.` };
    if (s.typ === 'DATE') { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(x), d = m && new Date(Date.UTC(+m[1], m[2] - 1, +m[3])); return d && d.getUTCMonth() === m[2] - 1 && d.getUTCDate() === +m[3] ? { v: x } : { f: `${s.n} ist ein Datum in der Form 2026-05-31. ${x} gibt es so nicht.` }; } if (s.typ === 'BOOLEAN') return { v: +x }; return x.length <= 30 ? { v: x } : { f: `${s.n} darf höchstens 30 Zeichen haben.` };
  }
  const create = T => html(`CREATE TABLE ${T.name} (\n${T.spalten.map(s => `  ${s.n} ${s.typ}${s.pk ? ' PRIMARY KEY' : ''}`).concat(T.spalten.filter(s => s.fk).map(s => `  FOREIGN KEY (${s.n}) REFERENCES ${s.fk}(${s.ziel || 'nr'})`)).join(',\n')}\n)`, { klein: true });

  // ---------- Vorschläge für das Eingabefeld (js/codefeld.js, Option sprache) ----------
  function maske(q) { let o = '', z = 'code'; const art = []; for (let i = 0; i < q.length; i++) { const c = q[i]; art.push(z); if (z === 'code') { if (c === "'" || c === '"') { z = c === '"' ? 'text' : 'zeichen'; o += c; } else if (q.startsWith('--', i)) { z = 'kommentar'; o += ' '; } else o += c; } else if (z !== 'kommentar') { if (c === (z === 'text' ? '"' : "'") || c === '\n') { z = 'code'; o += c; } else o += ' '; } else { if (c === '\n') z = 'code'; o += c === '\n' ? c : ' '; } } art.push(z); return { o, art }; }
  // Tabellen nach FROM, auch in unfertigen Abfragen: [{tab, als}]
  const fromTabellen = (o, db) => { const m = /\bFROM\b([^]*?)(?=\b(?:WHERE|GROUP|ORDER)\b|;|$)/i.exec(o); return !m ? [] : m[1].split(/,|\bJOIN\b/i).map(x => { const w = /^\s*([\wÄÖÜäöüß]+)(?:\s+(?:AS\s+)?([\wÄÖÜäöüß]+))?/i.exec(x), tab = w && db.find(y => y.name.toLowerCase() === w[1].toLowerCase()); return tab && { tab, als: w[2] && !/^(ON|INNER|AS)$/i.test(w[2]) ? w[2] : tab.name }; }).filter(Boolean); };
  const sprache = { klammern: "()'\"", lage: (q, i) => maske(q).art[i], bilanz: (q, a, b) => { let n = 0; for (const c of maske(q).o) n += c === a ? 1 : c === b ? -1 : 0; return n; },
    liste(q, pos, u = {}) {
      const { o, art } = maske(q), leer = { von: pos, liste: [] }; if (art[pos] !== 'code') return leer; const teil = /[\wÄÖÜäöüß]*$/.exec(o.slice(0, pos))[0]; if (/^\d/.test(teil)) return leer; const vor = o.slice(0, pos - teil.length), l = (/(\S+)\s*$/.exec(vor.toUpperCase()) || [])[1] || '', db = Object.values(u.db || {}), F = fromTabellen(o, db), mehr = verknuepfbar(db), t = F.length === 1 && F[0].tab, L = [], dazu = (n, a, typ = '', params) => L.push({ n, ein: n, zeig: params ? `${n}(${params})` : n, typ, art: a, params: params ? [params] : null });
      if (/(^|\W)AS$/.test(l) || /\d\.$/.test(vor)) return leer; const pkt = /([\wÄÖÜäöüß]+)\.$/.exec(vor), pt = pkt && (F.find(x => x.als.toLowerCase() === pkt[1].toLowerCase()) || db.map(tab => ({ tab })).find(x => x.tab.name.toLowerCase() === pkt[1].toLowerCase())); if (pt || t && /\.$/.test(vor)) (pt ? pt.tab : t).spalten.forEach(s => dazu(s.n, 'Spalte', s.typ)); else if (/(^|\W)FROM$/.test(l) || mehr && (/(^|\W)JOIN$/.test(l) || /\bFROM\b[^]*,\s*$/i.test(vor) && !/\b(WHERE|GROUP|ORDER|ON)\b/i.test(vor.slice(vor.toUpperCase().lastIndexOf('FROM'))))) db.forEach(x => dazu(x.name, 'Tabelle'));
      else { (F.length ? F.map(x => x.tab) : db).forEach(x => x.spalten.forEach(s => { if (!L.some(y => y.n === s.n)) dazu(s.n, 'Spalte', s.typ); })); for (const m of o.matchAll(/\bAS\s+([A-Za-zÄÖÜäöüß_][\wÄÖÜäöüß]*)/gi)) if (!L.some(y => y.n === m[1])) dazu(m[1], 'Name aus AS'); ['SELECT', 'DISTINCT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'LIKE', 'GROUP BY', 'ORDER BY', 'ASC', 'DESC', 'AS', 'TRUE', 'FALSE', ...(mehr ? ['JOIN', 'ON'] : [])].forEach(w => dazu(w, 'Schlüsselwort')); if (mehr) F.forEach(x => dazu(x.als, 'Tabelle')); for (const a of AGG) dazu(a, 'Funktion', '', a === 'COUNT' ? '* oder Spalte' : 'Spalte'); dazu('CONCAT', 'Funktion', '', 'Text, Text, …'); if (!F.length) db.forEach(x => dazu(x.name, 'Tabelle')); }
      const k = teil.toLowerCase(), r = L.filter(e => e.n.toLowerCase().startsWith(k)).sort((a, b) => (b.n.toLowerCase() === k) - (a.n.toLowerCase() === k)); return { von: pos - teil.length, liste: r.length === 1 && r[0].n.toLowerCase() === k && !r[0].params ? [] : r }; } };

  const S = { SqlFehler, zerlege, uebersetze, fuehreAus, schritte, pruefe, unterschied, variiere, tabelle, ergebnis, schema, html, sprache, wieText, falte, istText: text, AGG, schemaFehler, leseWert, create, kombiniere, wert, alsText };
  const G = typeof window !== 'undefined' ? window : globalThis; (G.LernLab = G.LernLab || {}).sql = S; if (typeof module !== 'undefined') module.exports = S;
})();
