// Abfrage-Labor: SQL-Abfragen in Zwischenschritten verfolgen, Bedingungen verknüpfen, Zeilen selbst auswählen
(() => {
  const { $, reiter, auftraege } = LernLab.labor, S = LernLab.sql, C = LernLab.code, esc = C.esc, D = LernLab.sqlDaten, pick = l => l[Math.floor(Math.random() * l.length)];
  const wahlTab = () => Object.values(D.TAB).map(t => `<option value="${t.name}">${t.name} (${t.text})</option>`).join('');

  // ---------- 1 Schritt für Schritt ----------
  const BSP = {
    mitglied: [['Bedingung', "SELECT vorname, name, ort\nFROM mitglied\nWHERE sparte = 'Fußball' AND jahrgang < 2011"], ['Ohne Wiederholung und sortiert', 'SELECT DISTINCT ort\nFROM mitglied\nORDER BY ort'], ['Zählen je Gruppe', 'SELECT sparte, COUNT(*) AS anzahl\nFROM mitglied\nGROUP BY sparte\nORDER BY anzahl DESC'], ['Texte verbinden', "SELECT CONCAT(vorname, ' ', name) AS mitglied, beitrag * 12 AS jahresbeitrag\nFROM mitglied\nWHERE ort = 'Roth'"], ['Muster mit LIKE', "SELECT vorname, name\nFROM mitglied\nWHERE name LIKE 'Ma%'"]],
    buch: [['Bedingung', "SELECT titel, seiten\nFROM buch\nWHERE genre = 'Krimi' OR seiten < 200"], ['Verneinung', "SELECT titel, genre\nFROM buch\nWHERE NOT genre = 'Fantasy' AND jahr >= 2018\nORDER BY titel"], ['Durchschnitt je Gruppe', 'SELECT genre, AVG(seiten) AS mittel, MAX(seiten) AS dickstes\nFROM buch\nGROUP BY genre'], ['Alles auf einmal', "SELECT autor, COUNT(*) AS buecher, SUM(ausleihen) AS ausgeliehen\nFROM buch\nWHERE jahr >= 2012\nGROUP BY autor\nORDER BY ausgeliehen DESC"]],
    vorstellung: [['Rechnen mit Spalten', 'SELECT film, tag, preis * besucher AS einnahmen\nFROM vorstellung\nWHERE saal = 1\nORDER BY einnahmen DESC'], ['Summe über alles', 'SELECT SUM(besucher) AS besucher, SUM(preis * besucher) AS einnahmen\nFROM vorstellung'], ['Summe je Film', 'SELECT film, SUM(besucher) AS besucher\nFROM vorstellung\nWHERE tag >= \'2026-10-03\'\nGROUP BY film\nORDER BY besucher DESC']]
  };
  let tn = 'mitglied', R = null, st = 0; $('tab').innerHTML = $('btab').innerHTML = $('ztab').innerHTML = wahlTab();
  const ed = C.editor($('code'), { sprache: S.sprache, umfeld: () => ({ db: D.db(tn) }) });
  const plural = (n, e, m) => `${n} ${n === 1 ? e : m}`, ja = b => b ? '<b aria-label="erfüllt">✓</b>' : '<span aria-label="nicht erfüllt">–</span>';
  function stufen(R) {
    const T = R.tab, l = [], nr = i => i + 1, sp = R.spalten;
    l.push({ n: 'FROM', t: `Zuerst wird die Tabelle ${T.name} geholt. Sie hat ${plural(T.zeilen.length, 'Zeile', 'Zeilen')}.`, h: () => S.tabelle(T.spalten, T.zeilen, { titel: T.name }) });
    if (R.where) l.push({ n: 'WHERE', t: `Jede Zeile wird einzeln geprüft: ${R.where.text}. Es bleiben ${plural(R.bleibt.length, 'Zeile', 'Zeilen')}.`, h: () => S.tabelle(T.spalten, T.zeilen, { titel: 'Prüfung jeder Zeile', zeile: i => R.where.zeilen[i].ok ? 'da' : 'weg', vorn: [...(R.where.teile.length > 1 ? R.where.teile.map((x, k) => [`<code>${esc(x)}</code>`, i => ja(R.where.zeilen[i].teile[k])]) : []), ['bleibt', i => ja(R.where.zeilen[i].ok)]] }) });
    if (R.gruppen) { const g = R.gruppen, z = g.liste.flatMap((x, k) => x.l.map((i, j) => ({ i, k, j }))); l.push({ n: 'GROUP BY', t: g.spalten.length ? `Zeilen mit gleichem Wert in ${g.spalten.join(' und ')} kommen in dieselbe Gruppe. So entstehen ${plural(g.liste.length, 'Gruppe', 'Gruppen')}.` : 'Ohne GROUP BY bilden alle Zeilen zusammen eine einzige Gruppe.', h: () => S.tabelle(T.spalten, z.map(x => T.zeilen[x.i]), { titel: 'Gruppen', vorn: [['Gruppe', i => z[i].j ? nr(z[i].k) : `<b>${nr(z[i].k)}</b>`]], zeile: i => `${z[i].j ? '' : 'gr'} ${z[i].k % 2 ? 'neu' : ''}`, zelle: (i, k) => g.spalten.includes(T.spalten[k].n) ? 'hell' : '' }) }); }
    l.push({ n: 'SELECT', t: R.gruppen ? `Aus jeder Gruppe wird eine Zeile mit ${plural(sp.length, 'Spalte', 'Spalten')} berechnet.` : `Von jeder Zeile ${sp.length === 1 ? 'bleibt die Spalte' : 'bleiben die Spalten'} ${sp.map(x => x.n).join(', ')}.`, h: () => S.tabelle(sp, R.select.map(x => x.w), { titel: 'Nach SELECT', vorn: R.gruppen ? [['aus Gruppe', i => nr(i)]] : [] }) });
    if (R.distinct) l.push({ n: 'DISTINCT', t: `Doppelte Zeilen fallen weg. Es bleiben ${plural(R.distinct.length, 'Zeile', 'Zeilen')}.`, h: () => S.tabelle(sp, R.select.map(x => x.w), { titel: 'Doppelte Zeilen', zeile: i => R.weg[i] ? 'weg' : 'da' }) });
    if (R.ordnung) l.push({ n: 'ORDER BY', t: `Zum Schluss wird sortiert: ${R.ordnung.join(', dann ')}.`, h: () => S.tabelle(sp, R.ende.map(x => x.w), { titel: 'Sortiert' }) });
    l.push({ n: 'Ergebnis', t: `Die Ergebnistabelle hat ${plural(R.ende.length, 'Zeile', 'Zeilen')} und ${plural(sp.length, 'Spalte', 'Spalten')}.`, h: () => S.ergebnis({ spalten: sp, zeilen: R.ende.map(x => x.w) }, 'Ergebnistabelle', { leer: 'Keine Zeile erfüllt die Bedingung.' }) }); return l;
  }
  function zeig() { const l = stufen(R); st = Math.min(st, l.length - 1); $('stufen').innerHTML = l.map((s, i) => `<li><button type="button" data-i="${i}" aria-pressed="${i === st}">${i + 1}. ${s.n}</button></li>`).join(''); $('satz').textContent = l[st].t; $('bild').innerHTML = l[st].h(); $('vor').disabled = st === l.length - 1; $('rueck').disabled = st === 0; }
  function lauf(stufe) {
    try { R = S.schritte(ed.wert(), D.db(tn)); ed.marke(0); $('meld').innerHTML = R.hinweise.map(h => `<p class="meldung">${esc(h)}</p>`).join(''); $('ablauf').hidden = false; st = stufe; zeig(); }
    catch (e) { if (!(e instanceof S.SqlFehler)) throw e; R = null; ed.marke(e.zeile); $('ablauf').hidden = true; $('meld').innerHTML = `<p class="meldung nok"><b>Zeile ${e.zeile}:</b> ${esc(e.message)}</p>`; }
  }
  const bsp = i => { ed.setze(BSP[tn][i][1]); lauf(99); };
  function tabelle() { tn = $('tab').value; $('bsp').innerHTML = BSP[tn].map((b, i) => `<option value="${i}">${b[0]}</option>`).join(''); $('schema').innerHTML = S.schema(D.TAB[tn]); bsp(0); }
  $('tab').onchange = tabelle; $('bsp').onchange = () => bsp(+$('bsp').value); $('los').onclick = () => lauf(99); $('einzeln').onclick = () => lauf(0); $('code').addEventListener('input', () => { $('ablauf').hidden = true; $('meld').innerHTML = ''; });
  $('code').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); lauf(99); } });
  $('stufen').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { st = +b.dataset.i; zeig(); $('stufen').querySelector('[aria-pressed=true]').focus(); } }); $('vor').onclick = () => { st++; zeig(); }; $('rueck').onclick = () => { st--; zeig(); };

  // ---------- 2 Bedingungen verknüpfen ----------
  const BED = { mitglied: ["sparte = 'Fußball'", "ort = 'Ansbach'", 'jahrgang >= 2011', 'beitrag > 8', "name LIKE 'M%'"], buch: ["genre = 'Krimi'", "autor = 'Berger'", 'seiten > 300', 'jahr >= 2018', "titel LIKE '%Stern%'"], vorstellung: ["genre = 'Komödie'", 'saal = 1', 'besucher >= 80', 'preis < 8', "tag = '2026-10-04'"] };
  const VERK = [['A AND B', (a, b) => `${a} AND ${b}`, 'beide Bedingungen sind erfüllt'], ['A OR B', (a, b) => `${a} OR ${b}`, 'mindestens eine Bedingung ist erfüllt, auch beide'], ['A AND NOT B', (a, b) => `${a} AND NOT ${b}`, 'A ist erfüllt, B aber nicht'], ['NOT A', a => `NOT ${a}`, 'A ist nicht erfüllt'], ['NOT (A OR B)', (a, b) => `NOT (${a} OR ${b})`, 'keine der beiden Bedingungen ist erfüllt'], ['NOT A OR B', (a, b) => `NOT ${a} OR ${b}`, 'A ist nicht erfüllt oder B ist erfüllt. NOT gehört hier nur zu A.']];
  $('bv').innerHTML = VERK.map((v, i) => `<option value="${i}">${v[0]}</option>`).join('');
  function bTab() { const l = BED[$('btab').value]; $('ba').innerHTML = $('bb').innerHTML = l.map((b, i) => `<option value="${i}">${esc(b)}</option>`).join(''); $('bb').value = 1; verk(); }
  function verk() {
    const n = $('btab').value, T = D.TAB[n], a = BED[n][+$('ba').value], b = BED[n][+$('bb').value], v = VERK[+$('bv').value], nurA = !/B/.test(v[0]), q = `SELECT *\nFROM ${n}\nWHERE ${v[1](a, b)}`, w = x => S.schritte(`SELECT * FROM ${n} WHERE ${x}`, D.db(n)).where.zeilen.map(z => z.ok), A = w(a), B = w(b), E = w(v[1](a, b)); $('bb').disabled = nurA;
    const zahl = f => T.zeilen.filter((_, i) => f(i)).length, feld = (x, y, t) => { const i0 = A.findIndex((_, i) => A[i] === x && (nurA || B[i] === y)), da = i0 >= 0 ? E[i0] : null, k = zahl(i => A[i] === x && B[i] === y); return `<td class="${da ? 'hell' : ''}">${t}: <b>${k}</b></td>`; };
    $('bsql').innerHTML = S.html(q, { klein: true }); $('bsatz').innerHTML = `Eine Zeile bleibt, wenn gilt: ${v[2]} Das trifft auf <b>${zahl(i => E[i])}</b> von ${T.zeilen.length} Zeilen zu.`.replace(/([a-zßt]) Das/, '$1. Das');
    $('bvier').innerHTML = `<div class="sq-w"><table class="sq-t"><caption>Verteilung der Zeilen, farbig: bleibt übrig</caption><thead><tr><th scope="col"></th><th scope="col">B erfüllt</th><th scope="col">B nicht erfüllt</th></tr></thead><tbody><tr><th scope="row">A erfüllt</th>${feld(true, true, 'beide')}${feld(true, false, 'nur A')}</tr><tr><th scope="row">A nicht erfüllt</th>${feld(false, true, 'nur B')}${feld(false, false, 'keine')}</tr></tbody></table></div>`;
    $('btabelle').innerHTML = S.tabelle(T.spalten, T.zeilen, { titel: n, zeile: i => E[i] ? 'da' : 'weg', vorn: [['A', i => ja(A[i])], ['B', i => ja(B[i])], ['bleibt', i => ja(E[i])]] });
  }
  $('btab').onchange = bTab; for (const i of ['ba', 'bb', 'bv']) $(i).onchange = verk;

  // ---------- 3 Welche Zeilen bleiben? ----------
  let Z = null, gut = 0, ges = 0, alt = '';
  function zufall(n) {
    const T = D.TAB[n], ks = T.spalten.map((s, i) => i).filter(i => i && !(n === 'mitglied' && i === 1) && !(n === 'buch' && i === 1)), einfach = c => { const s = T.spalten[c], v = pick(T.zeilen)[c]; return S.istText(s.typ) && s.typ !== 'DATE' ? Math.random() < .25 ? `${s.n} LIKE '${pick([v[0] + '%', '%' + v.slice(-1), '%' + v.slice(1, 3) + '%'])}'` : `${s.n} ${pick(['=', '=', '<>'])} '${v}'` : `${s.n} ${pick(['<', '>', '<=', '>=', '='])} ${s.typ === 'DATE' ? `'${v}'` : v}`; };
    const [a, b, c] = [0, 0, 0].map(() => pick(ks)), A = einfach(a), B = einfach(b), E = einfach(c); return pick([A, `${A} AND ${B}`, `${A} OR ${B}`, `${A} AND NOT ${B}`, `NOT (${A} OR ${B})`, `(${A} OR ${B}) AND ${E}`, `${A} OR ${B} AND ${E}`]);
  }
  function zNeu() {
    const n = $('ztab').value; for (let k = 0; k < 500; k++) { const b = zufall(n), r = S.schritte(`SELECT * FROM ${n} WHERE ${b}`, D.db(n)), g = r.bleibt.length; if (g < 2 || g > 9 || b === alt || new Set(r.where.teile).size !== r.where.teile.length || r.where.teile.some((_, i) => new Set(r.where.zeilen.map(z => z.teile[i])).size < 2)) continue; alt = b; Z = { n, b, soll: r.where.zeilen.map(z => z.ok), wahl: new Set(), erst: true }; break; }
    $('zmeld').innerHTML = ''; $('zsql').innerHTML = S.html(`SELECT *\nFROM ${n}\nWHERE ${Z.b}`, { klein: true }); zMale();
  }
  function zMale(f) { const T = D.TAB[Z.n]; $('ztabelle').innerHTML = S.tabelle(T.spalten, T.zeilen, { titel: 'Kreuze alle Zeilen an, die übrig bleiben', vorn: [['bleibt', i => `<input type="checkbox" data-i="${i}" aria-label="Zeile ${i + 1} bleibt"${Z.wahl.has(i) ? ' checked' : ''}${Z.fertig ? ' disabled' : ''}>`]], zeile: i => f && f.has(i) ? 'falsch' : Z.wahl.has(i) ? 'da' : '' }); }
  $('ztabelle').addEventListener('click', e => { const tr = e.target.closest('tbody tr'); if (!tr || Z.fertig) return; const c = tr.querySelector('input'); if (e.target !== c) c.checked = !c.checked; const i = +c.dataset.i; c.checked ? Z.wahl.add(i) : Z.wahl.delete(i); tr.className = c.checked ? 'da' : ''; });
  $('zok').onclick = () => {
    if (Z.fertig) return zNeu(); const f = new Set(Z.soll.map((s, i) => i).filter(i => Z.soll[i] !== Z.wahl.has(i))), zuviel = [...f].filter(i => !Z.soll[i]).length, fehlt = f.size - zuviel; if (Z.erst) { ges++; if (!f.size) gut++; } Z.erst = false; if (!f.size) Z.fertig = true; zMale(new Set([...f].filter(i => !Z.soll[i])));
    $('zmeld').innerHTML = f.size ? `<p class="meldung nok">Noch nicht ganz.${zuviel ? ` ${plural(zuviel, 'markierte Zeile erfüllt', 'markierte Zeilen erfüllen')} die Bedingung nicht (rot).` : ''}${fehlt ? ` Es ${fehlt === 1 ? 'fehlt noch 1 Zeile' : `fehlen noch ${fehlt} Zeilen`}.` : ''}${/\bOR\b.*\bAND\b/.test(Z.b) && !/\(/.test(Z.b) ? ' Beachte: AND bindet stärker als OR.' : ''}</p>` : '<p class="meldung ok"><b>Richtig.</b> Genau diese Zeilen stehen in der Ergebnistabelle.</p>';
    $('zok').textContent = Z.fertig ? 'Nächste Bedingung' : 'Prüfen'; $('zstand').textContent = `${gut} von ${ges} beim ersten Versuch richtig`; };
  const zReset = () => { zNeu(); $('zok').textContent = 'Prüfen'; }; $('zneu').onclick = zReset; $('ztab').onchange = zReset; $('zok').addEventListener('click', () => { if (!Z.fertig) $('zok').textContent = 'Prüfen'; });
  LernLab.al = { Z: () => Z, BSP, BED, VERK, stufen };

  auftraege($('a1'), [
    { t: 'Tabelle <code>mitglied</code>, Beispiel „Zählen je Gruppe“: Wie viele Mitglieder spielen Fußball?', typ: 'zahl', richtig: 6, tol: .001, tipp: 'Lies in der Ergebnistabelle die Spalte anzahl ab.', erkl: 'COUNT(*) zählt die Zeilen jeder Gruppe.' },
    { t: 'In welcher Reihenfolge arbeitet die Datenbank?', typ: 'wahl', optionen: ['FROM, WHERE, SELECT, ORDER BY', 'SELECT, FROM, WHERE, ORDER BY', 'WHERE, FROM, ORDER BY, SELECT', 'ORDER BY, SELECT, FROM, WHERE'], richtig: 0, warum: ['', 'So wird die Abfrage geschrieben, aber nicht ausgeführt.', 'Ohne Tabelle gibt es noch nichts zu prüfen.', 'Sortiert wird erst ganz am Ende.'], erkl: 'Erst die Tabelle, dann die passenden Zeilen, dann die Spalten, zuletzt die Reihenfolge.' },
    { t: 'Warum darf ein Name aus <code>AS</code> nicht in <code>WHERE</code> stehen?', typ: 'wahl', optionen: ['WHERE wird vor SELECT ausgeführt, dort gibt es den Namen noch nicht.', 'Namen aus AS gelten nur für Zahlen.', 'AS ändert die Spalte in der Datenbank dauerhaft.', 'Er darf dort stehen.'], richtig: 0, erkl: 'Schreibe in WHERE den ganzen Ausdruck, zum Beispiel <code>preis * besucher &gt; 900</code>.' },
    { t: 'Tabelle <code>vorstellung</code>: Schreibe eine Abfrage für die Einnahmen aller Vorstellungen von „Tiefsee“ zusammen. Wie viele Euro sind es?', typ: 'zahl', einheit: '€', richtig: 574, tol: .001, tipp: 'Rechne in SUM mit preis * besucher und filtere mit WHERE.', erkl: "<code>SELECT SUM(preis * besucher) FROM vorstellung WHERE film = 'Tiefsee'</code>" }]);
  auftraege($('a2'), [
    { t: 'Stelle bei <code>mitglied</code> A auf Fußball und B auf Ansbach. Wie viele Zeilen bleiben bei <code>A OR B</code>?', typ: 'zahl', richtig: 9, tol: .001, tipp: 'Zähle die Felder „beide“, „nur A“ und „nur B“ zusammen.', erkl: 'OR schließt den Fall ein, dass beide Bedingungen erfüllt sind.' },
    { t: 'Jemand sagt: „Zeig mir alle aus Ansbach und alle aus Roth.“ Welche Bedingung passt?', typ: 'wahl', optionen: ["ort = 'Ansbach' OR ort = 'Roth'", "ort = 'Ansbach' AND ort = 'Roth'", "ort = 'Ansbach' OR 'Roth'", "NOT ort = 'Ansbach' AND ort = 'Roth'"], richtig: 0, warum: ['', 'Kein Mitglied wohnt in beiden Orten. Die Ergebnistabelle wäre leer.', 'Rechts von OR fehlt eine vollständige Bedingung.', 'So bleibt nur Roth.'], erkl: 'Geprüft wird jede Zeile einzeln. Eine Person wohnt in Ansbach oder in Roth.' },
    { t: 'Was ist gleichbedeutend mit <code>NOT (A OR B)</code>?', typ: 'wahl', optionen: ['NOT A AND NOT B', 'NOT A OR NOT B', 'NOT A OR B', 'A AND B'], richtig: 0, warum: ['', 'Dabei bleiben auch Zeilen, die nur eine der Bedingungen erfüllen.', 'NOT gehört ohne Klammer nur zu A.', 'Das ist fast das Gegenteil.'], erkl: 'Weder A noch B darf erfüllt sein.' }]);
  tabelle(); bTab(); zNeu(); reiter('reiter', () => {});
})();
