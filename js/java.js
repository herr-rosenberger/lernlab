// Vereinfachtes Java im Browser (Informatik 9 und 10): Lesen, Prüfen (Typen, Sichtbarkeit, return) und Ausführen, auch Schritt für Schritt. Läuft im Browser und in Node.
// Umfang: Klassen mit Attributen, Konstruktoren, Methoden, Vererbung (extends, super, Überschreiben), Sichtbarkeit; int, double, boolean, char, String;
//   Felder (int[] a = new int[5]; Pokemon[] team = {p, q}; a[i], a.length), auch mit zwei Indizes (int[][] m = new int[3][4]; m[i][j], m.length, m[i].length; {{1, 2}, {3, 4}}); Zuweisungen, if/else, while, do-while, for, return; System.out.println/print; String: equals, length, charAt; Math: abs, max, min, sqrt, pow, random; Rechnen mit Zeichen: 'C' - 'A', (char) ('A' + 2), (int) c, c++.
// Abweichungen von Java: Anweisungen außerhalb der Klassen bilden das Hauptprogramm. Kein static, kein import, keine Felder mit mehr als zwei Indizes. Zeichenketten vergleicht man nur mit equals (== ist hier ein Fehler). Von char nach int muss man mit (int) umwandeln.
// Nutzung: const p = J.uebersetze(quelle)   wirft JavaFehler {message, zeile}
//   Zufall festlegen (für Tests): fuehreAus(p, {zufall: () => 0.5}).
//   J.fuehreAus(p) → {ausgabe, objekte}   ·   J.schritte(p) → {bilder:[{zeile, stapel, objekte, ausgabe, rueck}], fehler}   ·   J.sitzung(p).fuehre('auto1.tanken(5);')
(() => {
  class JavaFehler extends Error { constructor(text, zeile) { super(text); this.zeile = zeile; } }
  const stopp = (text, zeile) => { throw new JavaFehler(text, zeile); };
  const PRIM = ['int', 'double', 'boolean', 'char'], WORT = new Set(['class', 'extends', 'public', 'private', 'protected', 'static', 'final', 'abstract', 'if', 'else', 'while', 'do', 'for', 'return', 'new', 'this', 'super', 'true', 'false', 'null', 'void', 'import', 'package', 'break', 'continue', 'switch', 'interface', 'implements', ...PRIM]);
  const SICHT = { private: 0, '': 1, protected: 2, public: 3 };

  // ---------- Zerlegen in Wörter und Zeichen ----------
  function zerlege(q) {
    const out = []; let i = 0, z = 1;
    const ESC = { n: '\n', t: '\t', '"': '"', "'": "'", '\\': '\\' };
    while (i < q.length) {
      const c = q[i];
      if (c === '\n') { z++; i++; continue; } if (/\s/.test(c)) { i++; continue; }
      if (q.startsWith('//', i)) { while (i < q.length && q[i] !== '\n') i++; continue; }
      if (q.startsWith('/*', i)) { const e = q.indexOf('*/', i + 2); if (e < 0) stopp('Der Kommentar /* wird nicht mit */ beendet.', z); z += q.slice(i, e).split('\n').length - 1; i = e + 2; continue; }
      let m = /^[A-Za-zÄÖÜäöüß_][\wÄÖÜäöüß]*/.exec(q.slice(i, i + 80)); if (m) { out.push({ t: WORT.has(m[0]) ? 'kw' : 'id', v: m[0], z, i }); i += m[0].length; continue; }
      m = /^(\d+\.\d*|\.\d+|\d+)/.exec(q.slice(i, i + 40)); if (m) { i += m[0].length;
        if (/[.,]/.test(q[i] || '') && /\d/.test(q[i + 1] || '') && q[i] === '.') stopp(`Die Zahl ${m[0]}… hat zwei Punkte.`, z); if (/[A-Za-zäöü_]/.test(q[i] || '')) stopp(`Ein Name darf nicht mit einer Ziffer beginnen: ${m[0]}${q[i]}…`, z);
        const g = !m[0].includes('.'); if (g && /^0\d/.test(m[0])) stopp(`Schreibe ganze Zahlen ohne führende Null: ${+m[0]}`, z); if (g && +m[0] > 2147483648) stopp(`${m[0]} ist zu groß für int.`, z); out.push({ t: g ? 'int' : 'double', v: +m[0], z }); continue; }
      if (c === '"' || c === "'") { let s = '', j = i + 1; while (j < q.length && q[j] !== c && q[j] !== '\n') { if (q[j] === '\\') { j++; if (!(q[j] in ESC)) stopp(`Unbekanntes Zeichen nach dem Rückstrich: \\${q[j] || ''}`, z); s += ESC[q[j]]; } else s += q[j]; j++; }
        if (q[j] !== c) stopp(c === '"' ? 'Die Zeichenkette ist nicht mit " beendet.' : "Das Zeichen ist nicht mit ' beendet.", z); if (c === "'" && s.length !== 1) stopp("Zwischen ' ' steht genau ein Zeichen. Für Zeichenketten nimmst du \".", z);
        out.push({ t: c === '"' ? 'str' : 'char', v: s, z }); i = j + 1; continue; }
      if (/[„“”‚’]/.test(c)) stopp('Verwende gerade Anführungszeichen ".', z);
      m = /^(==|!=|<=|>=|&&|\|\||\+\+|--|\+=|-=|\*=|\/=|%=|[-+*/%=<>!(){}\[\];,.])/.exec(q.slice(i, i + 2)); if (!m) stopp(c === '&' || c === '|' ? `Verknüpfe Bedingungen mit ${c}${c}.` : `Das Zeichen ${c} kenne ich hier nicht.`, z);
      out.push({ t: 'op', v: m[0], z, i }); i += m[0].length;
    }
    out.push({ t: 'ende', v: '', z }); return out;
  }

  // ---------- Aufbau lesen ----------
  function lies(q, nurAnweisungen) {
    const T = zerlege(q); let p = 0;
    const ist = (v, k = 0) => T[Math.min(p + k, T.length - 1)].v === v && ['op', 'kw'].includes(T[Math.min(p + k, T.length - 1)].t), art = (t, k = 0) => T[Math.min(p + k, T.length - 1)].t === t, zl = () => T[p].z, vor = () => p ? T[p - 1].z : 1;
    const zeig = () => art('ende') ? 'das Ende des Programms' : art('str') ? 'eine Zeichenkette' : `„${T[p].v}“`;
    const will = (v, wo) => { if (ist(v)) return T[p++]; if (v === ';') stopp(ist('=') ? 'Zuweisungen haben die Form name = Wert;' : ist(')') ? 'Hier steht eine schließende Klammer zu viel.' : 'Am Ende der Anweisung fehlt ein Strichpunkt.', vor());
      if (v === '}') stopp('Eine geschweifte Klammer } fehlt.', zl()); if (v === '{') stopp(`Hier fehlt eine geschweifte Klammer {${wo ? ' ' + wo : ''}.`, vor()); if (v === ')') stopp(ist('=') ? 'Zum Vergleichen brauchst du ==. Ein einzelnes = ist eine Zuweisung.' : `Hier fehlt eine Klammer ) vor ${zeig()}.`, vor()); stopp(`Erwartet wird „${v}“${wo ? ' ' + wo : ''}, gefunden wurde ${zeig()}.`, zl()); };
    const name = wofuer => { if (art('id')) return T[p++].v; stopp(art('kw') ? `„${T[p].v}“ ist ein reserviertes Wort und kein erlaubter Name für ${wofuer}.` : `Hier fehlt ein Name für ${wofuer}. Gefunden wurde ${zeig()}.`, zl()); };
    const istTyp = (k = 0) => art('id', k) || (art('kw', k) && PRIM.includes(T[p + k].v));
    const ZWEI = 'Mehr als zwei Indizes gibt es in dieser vereinfachten Fassung nicht.';
    const typ = (v = false) => { if (v && ist('void')) { p++; return 'void'; } if (!istTyp()) stopp(ist('void') ? 'void ist nur als Rückgabetyp einer Methode erlaubt.' : `Hier wird ein Datentyp erwartet, gefunden wurde ${zeig()}.`, zl()); let t = T[p++].v; if (ist('[')) { if (!ist(']', 1)) stopp(`Die Länge gehört nicht zum Datentyp. So legst du ein Feld an: ${t}[] name = new ${t}[5];`, zl()); p += 2; t += '[]'; if (ist('[')) { if (!ist(']', 1)) stopp(`Die Längen gehören nicht zum Datentyp. So legst du ein Feld mit zwei Indizes an: ${t}[] name = new ${t.slice(0, -2)}[3][4];`, zl()); p += 2; t += '[]'; if (ist('[')) stopp(ZWEI, zl()); } } return t; };
    const klammerHinten = (t, n) => { if (ist('[')) stopp(`Die eckigen Klammern stehen hinter dem Datentyp: ${t}[] ${n}`, zl()); };
    const feldwerte = t => { const z = zl(); if (!t.endsWith('[]')) stopp('Werte in { } gibt es nur bei Feldern, zum Beispiel int[] zahlen = {3, 5, 8};', z); p++; const l = []; if (!ist('}')) do l.push(ist('{') && t.endsWith('[][]') ? feldwerte(t.slice(0, -2)) : ausdruck()); while (ist(',') && ++p); if (!ist('}')) stopp(`Nach den Werten des Feldes fehlt eine geschweifte Klammer } vor ${zeig()}.`, zl()); p++; return { k: 'feldw', et: t.slice(0, -2), l, z }; };
    const startwert = t => ist('{') ? feldwerte(t) : ausdruck();
    const VERBOTEN = { static: 'static brauchst du hier nicht. Das Hauptprogramm schreibst du ohne main direkt unter die Klassen.', import: 'import brauchst du hier nicht.', package: 'package brauchst du hier nicht.', break: 'break gibt es in dieser vereinfachten Fassung nicht. Formuliere die Bedingung der Schleife passend.', continue: 'continue gibt es in dieser vereinfachten Fassung nicht.', switch: 'switch gibt es in dieser vereinfachten Fassung nicht. Nutze if und else.', abstract: 'Abstrakte Klassen gibt es in dieser vereinfachten Fassung nicht.', interface: 'Interfaces gibt es in dieser vereinfachten Fassung nicht.', implements: 'Interfaces gibt es in dieser vereinfachten Fassung nicht.' };
    const verboten = () => { if (art('kw') && VERBOTEN[T[p].v]) stopp(VERBOTEN[T[p].v], zl()); };

    const liste = () => { will('('); const a = []; if (!ist(')')) do a.push(ausdruck()); while (ist(',') && ++p); will(')'); return a; };
    function primaer() {
      const t = T[p], z = t.z;
      if (['int', 'double', 'str', 'char'].includes(t.t)) { p++; return { k: 'lit', typ: t.t === 'str' ? 'String' : t.t, v: t.v, z }; }
      if (ist('true') || ist('false')) { p++; return { k: 'lit', typ: 'boolean', v: t.v === 'true', z }; }
      if (ist('null')) { p++; return { k: 'lit', typ: 'null', v: null, z }; }
      if (ist('this')) { p++; return { k: 'this', z }; }
      if (ist('super')) { p++; if (!ist('.')) stopp('super(…) darf nur als erste Anweisung im Konstruktor stehen.', z); p++; const n = name('die Methode'); if (!ist('(')) stopp('Mit super. rufst du hier nur Methoden der Oberklasse auf, zum Beispiel super.gibText().', z); return { k: 'ruf', o: null, sup: true, n, args: liste(), z }; }
      if (ist('new')) { p++; if (istTyp() && ist('[', 1)) { const et = T[p].v; p += 2; if (ist(']')) { p++; const zwei = ist('[') && ist(']', 1); if (zwei) p += 2; if (!ist('{')) stopp(`Beim Erzeugen gehört die Länge in die Klammern: new ${et}[5]${zwei ? '[5]' : ''}`, z); return feldwerte(et + (zwei ? '[][]' : '[]')); } const n = ausdruck(); will(']'); if (!ist('[')) return { k: 'neuf', et, n, z }; p++; let n2 = null; if (!ist(']')) n2 = ausdruck(); will(']'); if (ist('[')) stopp(ZWEI, zl()); return { k: 'neuf', et: et + '[]', n, n2, z }; } const n = name('die Klasse'); if (!ist('(')) stopp(`Nach new ${n} fehlen runde Klammern: new ${n}()`, z); return { k: 'neu', n, args: liste(), z }; }
      if (ist('(')) { if (art('kw', 1) && PRIM.includes(T[p + 1].v) && ist(')', 2)) { p++; const ty = typ(); p++; return { k: 'cast', typ: ty, a: vorzeichen(), z }; } p++; const e = ausdruck(); will(')'); return { k: 'kl', a: e, z }; }
      if (art('id')) { p++; return ist('(') ? { k: 'ruf', o: null, n: t.v, args: liste(), z } : { k: 'var', n: t.v, z }; }
      if (ist('{')) stopp('Werte in { } sind nur direkt bei der Deklaration eines Feldes erlaubt.', z);
      verboten(); stopp(art('ende') ? 'Das Programm endet mitten in einer Anweisung.' : ist(')') || ist(';') ? `Vor „${t.v}“ fehlt ein Wert oder Ausdruck.` : `Mit ${zeig()} kann hier kein Wert beginnen.`, ist(';') || ist(')') ? z : zl());
    }
    function nachgestellt() { let e = primaer(); while (ist('.') || ist('[') && e.k !== 'neuf') { const z = zl(); if (ist('[')) { p++; if (ist(']')) stopp('Zwischen den eckigen Klammern fehlt der Index.', z); const i = ausdruck(); if (!ist(']')) stopp(`Nach dem Index fehlt eine eckige Klammer ] vor ${zeig()}.`, zl()); p++; e = { k: 'idx', o: e, i, z }; continue; } p++; const n = name('das Attribut oder die Methode'); e = ist('(') ? { k: 'ruf', o: e, n, args: liste(), z } : { k: 'feld', o: e, n, z }; } return e; }
    function vorzeichen() { const z = zl(); if (ist('-') || ist('!') || ist('+')) { const op = T[p++].v; return { k: 'un', op, a: vorzeichen(), z }; } if (ist('++') || ist('--')) stopp(`${T[p].v} steht hier nur als eigene Anweisung hinter der Variablen: i${T[p].v};`, z); return nachgestellt(); }
    const STUFEN = [['||'], ['&&'], ['==', '!='], ['<', '>', '<=', '>='], ['+', '-'], ['*', '/', '%']];
    const stufe = s => { if (s === STUFEN.length) return vorzeichen(); let a = stufe(s + 1); while (T[p].t === 'op' && STUFEN[s].includes(T[p].v)) { const z = zl(), op = T[p++].v; a = { k: 'bin', op, a, b: stufe(s + 1), z }; } return a; };
    const ausdruck = () => stufe(0);

    function einfach() {   // Zuweisung, ++, -- oder Methodenaufruf, ohne Strichpunkt
      const z = zl(), e = nachgestellt();
      if (T[p].t === 'op' && ['=', '+=', '-=', '*=', '/=', '%='].includes(T[p].v)) { if (!['var', 'feld', 'idx'].includes(e.k)) stopp('Links vom = muss eine Variable, ein Attribut oder ein Element eines Feldes stehen.', z); const op = T[p++].v; return { k: 'zuw', ziel: e, op, wert: ausdruck(), z }; }
      if (ist('++') || ist('--')) { if (!['var', 'feld', 'idx'].includes(e.k)) stopp('++ und -- gehören hinter eine Variable.', z); return { k: 'zuw', ziel: e, op: T[p++].v, wert: null, z }; }
      if (e.k === 'ruf' || e.k === 'neu') return { k: 'aus', e, z };
      if (e.k === 'feld' && /^(print(ln)?)$/.test(e.n)) stopp(`Nach ${e.n} fehlen runde Klammern.`, z);
      if (e.k === 'var' && art('id')) stopp(`„${e.n}“ ist hier kein bekannter Beginn einer Anweisung.`, z); if (e.k === 'var' || e.k === 'feld') { if (ist(';')) stopp(`Das ist keine vollständige Anweisung. Beim Methodenaufruf gehören Klammern dazu: ${e.n}()`, z); if (T[p].t === 'op' && STUFEN.some(l => l.includes(T[p].v))) stopp('Diese Rechnung allein ist keine Anweisung. Speichere das Ergebnis mit = in einer Variablen.', z); will(';'); } stopp('Das ist keine vollständige Anweisung.', z);
    }
    const deklaration = () => { const z = zl(), t = typ(), vs = []; do { if (art('id') && T[p + 1].v !== ';' && vs.length && !['=', ','].includes(T[p + 1].v)) stopp('Nach dem Komma wird eine weitere Variable erwartet. Trenne Anweisungen und die Teile der for-Schleife mit Strichpunkten.', zl()); const n = name('die Variable'); klammerHinten(t, n); let w = null; if (ist('=')) { p++; w = startwert(t); } vs.push({ n, w }); } while (ist(',') && ++p); return { k: 'dekl', typ: t, vs, z }; };
    const deklOderEinfach = () => istTyp() && (art('id', 1) || ist('[', 1) && ist(']', 2)) ? deklaration() : (art('kw') && PRIM.includes(T[p].v) ? deklaration() : einfach());
    const bed = wo => { if (!ist('(')) stopp(`Nach ${wo} steht die Bedingung in runden Klammern.`, zl()); p++; const e = ausdruck(); will(')'); if (ist(';') && wo !== 'while am Ende von do') stopp(`Nach der Bedingung von ${wo} steht kein Strichpunkt. Sonst gehört der folgende Block nicht dazu.`, zl()); return e; };
    function anweisung() {
      const z = zl(); verboten();
      if (ist('{')) return block();
      if (ist('if')) { p++; const b = bed('if'), d = anweisung(); let s = null; if (ist('else')) { p++; if (ist('(')) stopp('Nach else steht keine Bedingung. Für eine weitere Bedingung schreibst du else if (…).', zl()); s = anweisung(); } return { k: 'if', b, d, s, z }; }
      if (ist('else')) stopp('Zu diesem else gibt es kein passendes if.', z);
      if (ist('while')) { p++; const b = bed('while'); return { k: 'while', b, r: anweisung(), z }; }
      if (ist('do')) { p++; const r = anweisung(); if (!ist('while')) stopp('Nach dem Block von do fehlt while (Bedingung);', zl()); const zb = zl(); p++; const b = bed('while am Ende von do'); will(';'); return { k: 'do', b, r, z, zb }; }
      if (ist('for')) { p++; will('(', 'nach for'); const a = ist(';') ? null : deklOderEinfach(); if (ist(',') || art('kw')) stopp('Trenne die drei Teile der for-Schleife mit Strichpunkten.', zl()); will(';'); const b = ist(';') ? null : ausdruck(); if (!ist(';')) stopp('Die for-Schleife hat drei Teile, getrennt durch Strichpunkte: for (int i = 0; i < 5; i++)', zl()); p++; const c = ist(')') ? null : einfach(); will(')'); if (ist(';')) stopp('Nach der Klammer von for steht kein Strichpunkt.', zl()); return { k: 'for', a, b, c, r: anweisung(), z }; }
      if (ist('return')) { p++; const w = ist(';') ? null : ausdruck(); will(';'); return { k: 'return', w, z }; }
      if (ist('super') && ist('(', 1) || ist('this') && ist('(', 1)) { if (ist('this')) stopp('this(…) gibt es in dieser vereinfachten Fassung nicht.', z); p++; const args = liste(); will(';'); return { k: 'superk', args, z }; }
      if (ist(';')) stopp('Hier steht ein Strichpunkt ohne Anweisung.', z);
      if (ist('class')) stopp('Eine Klasse darf nicht innerhalb einer Methode stehen. Fehlt davor eine Klammer }?', z);
      if (ist('public') || ist('private') || ist('protected')) stopp(`${T[p].v} steht nur vor Klassen, Attributen und Methoden. Fehlt davor eine Klammer }?`, z);
      const s = deklOderEinfach(); if (ist('(') && s.k === 'dekl') stopp('Eine Methode darf nicht innerhalb einer anderen Methode oder im Hauptprogramm stehen.', z); will(';'); return s;
    }
    function block() { const z = will('{').z, l = []; while (!ist('}')) { if (art('ende')) stopp(`Zur Klammer { in Zeile ${z} fehlt die schließende Klammer }.`, z); l.push(anweisung()); } const ze = zl(); p++; return { k: 'block', l, z, ze }; }
    const sicht = () => { let s = ''; while (ist('public') || ist('private') || ist('protected') || ist('final')) { if (!ist('final')) s = T[p].v; p++; } verboten(); return s; };
    function klasse(von) {
      const z = zl(); p++; const n = name('die Klasse'); let ober = null; if (ist('extends')) { p++; ober = name('die Oberklasse'); if (ist(',')) stopp('Eine Klasse hat in Java nur eine direkte Oberklasse.', zl()); } verboten(); will('{', `nach dem Kopf der Klasse ${n}`);
      const K = { n, ober, attr: [], kon: [], meth: [], z };
      while (!ist('}')) { if (art('ende')) stopp(`Zur Klasse ${n} fehlt die schließende Klammer }.`, z);
        const s = sicht(), zm = zl(); if (ist('class')) stopp('Eine Klasse darf nicht in einer anderen stehen. Fehlt davor eine Klammer }?', zm);
        if (ist('{') || ist('if') || ist('while') || ist('for') || ist('return')) stopp('Anweisungen gehören in eine Methode, nicht direkt in die Klasse.', zm);
        const par = () => { will('('); const l = []; if (!ist(')')) do { if (art('id') && (ist(',', 1) || ist(')', 1))) stopp(`Beim Parameter ${T[p].v} fehlt der Datentyp oder der Name.`, zl()); const t = typ(); const pn = name('den Parameter'); klammerHinten(t, pn); l.push({ typ: t, n: pn }); } while (ist(',') && ++p); will(')'); return l; };
        const rumpf = was => { if (ist(';')) stopp(`Nach dem Kopf ${was} steht kein Strichpunkt, sondern der Rumpf in { }.`, zl()); if (!ist('{')) stopp(`Nach dem Kopf ${was} fehlt der Rumpf in { }.`, vor()); return block(); };
        if (art('id') && ist('(', 1)) { const nm = T[p++].v, ps = par(); if (nm !== n) stopp(`Bei der Methode ${nm} fehlt der Rückgabetyp (zum Beispiel void). Ein Konstruktor müsste genauso heißen wie die Klasse: ${n}.`, zm); K.kon.push({ n, ps, s, r: rumpf('des Konstruktors'), z: zm, konstruktor: true }); continue; }
        if (art('id') && (ist('=', 1) || ist('.', 1) || ist('++', 1))) stopp('Anweisungen gehören in eine Methode, nicht direkt in die Klasse.', zm);
        const t = typ(true), nm = name('das Attribut oder die Methode');
        if (ist('(')) { if (nm === n) stopp('Ein Konstruktor hat keinen Rückgabetyp.', zm); const ps = par(); K.meth.push({ n: nm, typ: t, ps, s, r: rumpf(`der Methode ${nm}`), z: zm }); continue; }
        if (t === 'void') stopp(`Nach dem Namen der Methode ${nm} fehlen die runden Klammern.`, zm);
        let w = null, a = nm; for (;;) { klammerHinten(t, a); if (ist('=')) { p++; w = startwert(t); } K.attr.push({ n: a, typ: t, w, s, z: zm }); if (!ist(',')) break; p++; a = name('das Attribut'); w = null; } will(';'); }
      K.ze = zl(); K.von = von; K.bis = T[p].i + 1; p++; return K;
    }
    const klassen = [], haupt = [];
    while (!art('ende')) {
      if (ist('}')) stopp('Hier steht eine schließende Klammer } zu viel.', zl());
      const k = p, von = T[p].i; const s = ist('public') || ist('final') || ist('abstract') ? (sicht(), true) : false;
      if (ist('class')) { if (nurAnweisungen) stopp('Hier sind nur Anweisungen erlaubt.', zl()); klassen.push(klasse(von)); continue; } if (s) { p = k; }
      if ((istTyp() || ist('void')) && art('id', 1) && ist('(', 2) || s) stopp('Eine Methode muss innerhalb einer Klasse stehen.', zl());
      haupt.push(anweisung());
    }
    return { klassen, haupt };
  }

  // ---------- Prüfen (Typen, Namen, Sichtbarkeit) ----------
  const MATHE = { abs: 1, max: 2, min: 2, sqrt: 1, pow: 2, random: 0 };
  function pruefer(P) {
    const K = P.klassen, num = t => t === 'int' || t === 'double', rz = t => num(t) || t === 'char', istKl = t => t in K;
    const unter = (a, b) => { for (let k = a; k; k = K[k].ober) if (k === b) return true; return false; };
    const passt = (ziel, q) => ziel === q || (ziel === 'double' && q === 'int') || (q === 'null' && !PRIM.includes(ziel)) || (istKl(ziel) && istKl(q) && unter(q, ziel));
    const typOk = (t, z) => { t = t.replace(/(\[\])+$/, ''); if (PRIM.includes(t) || t === 'String' || istKl(t) || t === 'void') return; const h = { string: 'String', Int: 'int', integer: 'int', Integer: 'int', Double: 'double', bool: 'boolean', Boolean: 'boolean', Char: 'char', float: 'double', long: 'int' }[t] || Object.keys(K).find(k => k.toLowerCase() === t.toLowerCase()); stopp(`Den Datentyp oder die Klasse ${t} gibt es nicht.${h ? ` Meinst du ${h}?` : ''}`, z); };
    const attr = (k, n) => { for (; k; k = K[k].ober) { const a = K[k].attr.find(x => x.n === n); if (a) return { a, k }; } return null; };
    const meth = (k, n, z) => { for (; k; k = K[k].ober) { const m = K[k].meth.find(x => x.n === n && x.ps.length === z); if (m) return { m, k }; } return null; };
    const alleM = k => { const l = []; for (; k; k = K[k].ober) l.push(...K[k].meth); return l; };
    const anz = n => n === 0 ? 'keinen Übergabewert' : n === 1 ? 'genau einen Übergabewert' : `genau ${n} Übergabewerte`;
    const zeige = t => t === 'null' ? 'null' : t;
    const falschTyp = (ziel, q, z, was) => stopp(`${was} hat den Datentyp ${ziel}, der Wert aber ${zeige(q)}.${ziel === 'char' && q === 'int' ? ' Zur Nummer gehört ein Zeichen, das liefert (char) (…).' : ziel === 'char' && q === 'String' ? ' Einzelne Zeichen stehen in einfachen Anführungszeichen.' : num(ziel) && q === 'char' ? ' Die Nummer eines Zeichens liefert (int).' : ''}${ziel === 'int' && q === 'double' ? ' Nachkommastellen gingen verloren.' : ziel === 'String' && q !== 'void' ? ' Zeichenketten stehen in " ".' : ''}`, z);
    // C: {klasse, methode, sc:[{name:typ}]}
    const finde = (C, n) => { for (let i = C.sc.length - 1; i >= 0; i--) if (Object.hasOwn(C.sc[i], n)) return C.sc[i][n]; return null; };
    const sichtOk = (C, s, k, was, z, hilfe) => { if (s === 'private' && C.klasse !== k) stopp(`${was} ist in der Klasse ${k} als private vereinbart. Von hier aus ist kein Zugriff möglich.${hilfe}`, z); };
    function args(C, e, ps, was) { if (e.args.length !== ps.length) stopp(`${was} erwartet ${anz(ps.length)}, übergeben ${e.args.length === 1 ? 'wird einer' : `werden ${e.args.length || 'keine'}`}.`, e.z); e.args.forEach((a, i) => { const t = ex(C, a); if (!passt(ps[i].typ, t)) falschTyp(ps[i].typ, t, e.z, `Der Parameter ${ps[i].n} ${was.replace(/^Die /, 'der ').replace(/^Der (Konstruktor)/, 'des $1s')}`); }); }
    function ruf(C, e) {
      if (e.o && e.o.k === 'feld' && e.o.n === 'out' && e.o.o.k === 'var') { if (e.o.o.n !== 'System') stopp(`Die Ausgabe heißt System.out.${e.n}(…) mit großem S.`, e.z); if (!['println', 'print'].includes(e.n)) stopp(`Die Ausgabe heißt System.out.println(…), nicht ${e.n}.`, e.z); if (e.args.length > 1) stopp(`${e.n} gibt nur einen Wert aus. Verbinde mehrere Teile mit +.`, e.z); if (!e.args.length && e.n === 'print') stopp('print braucht einen Wert.', e.z); e.art = 'aus'; e.args.forEach(a => { if (ex(C, a) === 'void') stopp('Diese Methode gibt keinen Wert zurück (void). Man kann sie nicht ausgeben.', e.z); if (a.typ.endsWith('[]')) stopp('Ein Feld gibst du Element für Element aus, zum Beispiel mit einer Zählschleife.', e.z); }); return 'void'; }
      if (e.o && e.o.k === 'var' && e.o.n === 'Math' && !finde(C, 'Math')) { if (!Object.hasOwn(MATHE, e.n)) stopp(`Math.${e.n} gibt es in dieser vereinfachten Fassung nicht. Möglich sind ${Object.keys(MATHE).join(', ')}.`, e.z); if (e.args.length !== MATHE[e.n]) stopp(`Math.${e.n} erwartet ${anz(MATHE[e.n])}.`, e.z); const ts = e.args.map(a => ex(C, a)); if (!ts.every(num)) stopp(`Math.${e.n} rechnet nur mit Zahlen.`, e.z); e.art = 'math'; return ['sqrt', 'pow', 'random'].includes(e.n) || ts.includes('double') ? 'double' : 'int'; }
      let k, was = `Die Methode ${e.n}`;
      if (e.sup) { if (!C.klasse) stopp('super gibt es nur innerhalb einer Klasse.', e.z); k = K[C.klasse].ober; if (!k) stopp(`Die Klasse ${C.klasse} hat keine Oberklasse, deshalb geht super nicht.`, e.z); e.art = 'super'; e.ab = k; }
      else if (!e.o) { if (!C.klasse) { const wo = Object.keys(K).filter(x => K[x].meth.some(m => m.n === e.n)); stopp(wo.length ? `Im Hauptprogramm brauchst du ein Objekt: objektname.${e.n}(…)` : Object.hasOwn(K, e.n) ? `Zum Erzeugen eines Objekts brauchst du new: new ${e.n}(…)` : `Die Methode ${e.n} gibt es nicht.`, e.z); } k = C.klasse; e.art = 'selbst'; }
      else { const t = ex(C, e.o);
        if (t.endsWith('[]')) stopp(e.n === 'length' ? 'Bei einem Feld ist length ein Attribut und steht ohne Klammern: feld.length' : `Ein Feld hat keine Methode ${e.n}. Rufe sie an einem Element auf, zum Beispiel feld[0].${e.n}(…)`, e.z);
        if (t === 'String') { const S = { equals: ['String', 'boolean'], length: [null, 'int'], charAt: ['int', 'char'] }[e.n]; if (!S) stopp(`Die Methode ${e.n} gibt es für Zeichenketten hier nicht. Möglich sind equals, length und charAt.`, e.z); const n = S[0] ? 1 : 0; if (e.args.length !== n) stopp(`${e.n} erwartet ${anz(n)}.`, e.z); if (n) { const a = ex(C, e.args[0]); if (a !== S[0]) falschTyp(S[0], a, e.z, `Der Parameter von ${e.n}`); } e.art = 'string'; return S[1]; }
        if (!istKl(t)) stopp(t === 'void' ? 'Die Methode davor gibt nichts zurück (void).' : `Ein Wert vom Datentyp ${zeige(t)} hat keine Methoden.`, e.z); k = t; e.art = 'objekt'; }
      const f = meth(k, e.n, e.args.length);
      if (!f) { const g = alleM(k).filter(m => m.n === e.n), ae = alleM(k).find(m => m.n.toLowerCase() === e.n.toLowerCase()); if (g.length) stopp(`${was} erwartet ${anz(g[0].ps.length)}, übergeben ${e.args.length === 1 ? 'wird einer' : `werden ${e.args.length || 'keine'}`}.`, e.z); const un = Object.keys(K).filter(x => x !== k && unter(x, k) && K[x].meth.some(m => m.n === e.n)); stopp(`${was} gibt es in der Klasse ${k} nicht.${ae ? ` Meinst du ${ae.n}? Groß- und Kleinschreibung zählt.` : un.length ? ` Nur die Unterklasse ${un[0]} hat sie.` : attr(k, e.n) ? ` ${e.n} ist ein Attribut und hat keine Klammern.` : ''}`, e.z); }
      sichtOk(C, f.m.s, f.k, was, e.z, ''); args(C, e, f.m.ps, was); return f.m.typ;
    }
    function ex(C, e) { return e.typ && e.k !== 'cast' && e.fertig ? e.typ : (e.fertig = true, e.typ = ex1(C, e)); }
    function ex1(C, e) {
      switch (e.k) {
        case 'lit': if (e.typ === 'int' && e.v === 2147483648) stopp('Diese Zahl ist zu groß für int.', e.z); return e.typ;
        case 'kl': return ex(C, e.a);
        case 'this': if (!C.klasse) stopp('this gibt es nur innerhalb einer Klasse.', e.z); return C.klasse;
        case 'var': { const v = finde(C, e.n); if (v) { e.art = 'lokal'; return v; } if (C.klasse) { const f = attr(C.klasse, e.n); if (f) { sichtOk(C, f.a.s, f.k, `Das Attribut ${e.n}`, e.z, ' Nutze eine Methode der Oberklasse oder vereinbare es dort als protected.'); e.art = 'attr'; return f.a.typ; } }
          const alle = [...C.sc.flatMap(s => Object.keys(s)), ...(C.klasse ? P.alleAttribute(C.klasse).map(a => a.n) : [])], ae = alle.find(n => n.toLowerCase() === e.n.toLowerCase()); if (Object.hasOwn(K, e.n)) stopp(`${e.n} ist eine Klasse. Methoden rufst du an einem Objekt auf.`, e.z);
          stopp(`Die Variable ${e.n} gibt es hier nicht.${ae ? ` Meinst du ${ae}? Groß- und Kleinschreibung zählt.` : C.klasse && K[C.klasse].meth.some(m => m.n === e.n) ? ' Beim Methodenaufruf fehlen die Klammern ().' : ' Wurde sie deklariert, und gilt sie an dieser Stelle?'}`, e.z); }
        case 'idx': { const t = ex(C, e.o); if (!t.endsWith('[]')) stopp(t === 'String' ? 'Einzelne Zeichen einer Zeichenkette liefert charAt(…). Eckige Klammern gehören zu Feldern.' : `Eckige Klammern gibt es nur bei Feldern. Der Wert davor hat den Datentyp ${zeige(t)}.`, e.z); const i = ex(C, e.i); if (i !== 'int') stopp(`Der Index muss eine ganze Zahl (int) sein, hier ist er vom Datentyp ${zeige(i)}.`, e.z); return t.slice(0, -2); }
        case 'neuf': { typOk(e.et, e.z); if (e.et.startsWith('void')) stopp('Ein Feld mit void gibt es nicht.', e.z); for (const y of [e.n, e.n2]) if (y) { const i = ex(C, y); if (i !== 'int') stopp(`Die Länge eines Feldes ist eine ganze Zahl (int), hier steht ${zeige(i)}.`, e.z); } return e.et + '[]'; }
        case 'feldw': typOk(e.et, e.z); e.l.forEach(x => { const t = ex(C, x); if (!passt(e.et, t)) falschTyp(e.et, t, x.z || e.z, 'Jedes Element des Feldes'); }); return e.et + '[]';
        case 'feld': { const t = ex(C, e.o); if (t.endsWith('[]')) { if (e.n !== 'length') stopp(`Ein Feld hat kein Attribut ${e.n}. Meinst du ein Element, zum Beispiel feld[0].${e.n}?`, e.z); e.art = 'laenge'; return 'int'; } if (!istKl(t)) stopp(t === 'String' && e.n === 'length' ? 'length ist eine Methode: length()' : `Ein Wert vom Datentyp ${zeige(t)} hat keine Attribute.`, e.z); const f = attr(t, e.n); if (!f) stopp(`Das Attribut ${e.n} gibt es in der Klasse ${t} nicht.${alleM(t).some(m => m.n === e.n) ? ' Beim Methodenaufruf fehlen die Klammern ().' : ''}`, e.z); sichtOk(C, f.a.s, f.k, `Das Attribut ${e.n}`, e.z, ' Rufe stattdessen eine Methode des Objekts auf.'); return f.a.typ; }
        case 'ruf': return ruf(C, e);
        case 'neu': { typOk(e.n, e.z); if (!istKl(e.n)) stopp(`${e.n} ist keine Klasse. Mit new erzeugst du Objekte.`, e.z); const k = K[e.n], c = k.kon.find(x => x.ps.length === e.args.length); if (k.nativ) stopp(`Von der Klasse ${e.n} gibt es hier schon ein Objekt.`, e.z); if (!c) { if (k.kon.length) stopp(`Der Konstruktor von ${e.n} erwartet ${anz(k.kon[0].ps.length)}, übergeben ${e.args.length === 1 ? 'wird einer' : `werden ${e.args.length || 'keine'}`}.`, e.z); if (e.args.length) stopp(`Die Klasse ${e.n} hat keinen Konstruktor mit Parametern.`, e.z); return e.n; } sichtOk(C, c.s, e.n, `Der Konstruktor von ${e.n}`, e.z, ''); args(C, e, c.ps, `Der Konstruktor von ${e.n}`); return e.n; }
        case 'cast': { const t = ex(C, e.a); if (!(rz(t) && rz(e.typ)) || t === 'double' && e.typ === 'char') stopp(e.typ === 'char' && t === 'double' ? 'Umwandeln mit (char) geht nur bei ganzen Zahlen.' : `Umwandeln mit (${e.typ}) geht hier nur bei Zahlen und einzelnen Zeichen.`, e.z); return e.typ; }
        case 'un': { const t = ex(C, e.a); if (e.op === '!') { if (t !== 'boolean') stopp('Das Zeichen ! braucht einen Wahrheitswert (boolean).', e.z); return 'boolean'; } if (!num(t)) stopp(`Das Vorzeichen ${e.op} braucht eine Zahl.`, e.z); return t; }
        case 'bin': { const a = ex(C, e.a), b = ex(C, e.b), op = e.op; if (a === 'void' || b === 'void') stopp('Eine Methode mit void liefert keinen Wert zum Weiterrechnen.', e.z);
          if (op === '&&' || op === '||') { if (a !== 'boolean' || b !== 'boolean') stopp(`Links und rechts von ${op} muss jeweils eine vollständige Bedingung stehen.`, e.z); return 'boolean'; }
          if (op === '==' || op === '!=') { if (a === 'String' && b === 'String') stopp('Zeichenketten vergleichst du mit equals: a.equals(b)', e.z); if (!(a === b || num(a) && num(b) || passt(a, b) || passt(b, a))) stopp(`Die Datentypen ${zeige(a)} und ${zeige(b)} kann man nicht vergleichen.`, e.z); return 'boolean'; }
          if (['<', '>', '<=', '>='].includes(op)) { if (!(num(a) && num(b)) && !(a === 'char' && b === 'char')) stopp(a === 'boolean' ? `Vergleiche kann man nicht aneinanderhängen. Verbinde zwei Bedingungen mit &&.` : `Mit ${op} vergleicht man Zahlen, nicht ${zeige(num(a) ? b : a)}.`, e.z); return 'boolean'; }
          if (op === '+' && (a === 'String' || b === 'String')) { if (a.endsWith('[]') || b.endsWith('[]')) stopp('Ein ganzes Feld kann man nicht an einen Text hängen. Nimm einzelne Elemente.', e.z); return 'String'; }
          if (!rz(a) || !rz(b)) stopp(`Mit ${op} kann man ${zeige(a)} und ${zeige(b)} nicht verrechnen.`, e.z); return a === 'double' || b === 'double' ? 'double' : 'int'; }
      }
    }
    const nullTeiler = e => e.k === 'kl' ? nullTeiler(e.a) : e.k === 'lit' && e.v === 0;
    const bedingung = (C, b, z) => { const t = ex(C, b); if (t !== 'boolean') stopp(`Die Bedingung muss ein Wahrheitswert sein, hier ist sie vom Datentyp ${zeige(t)}.`, z); };
    const neuV = (C, n, t, z) => { if (finde(C, n)) stopp(`Die Variable ${n} gibt es hier schon. Zum Ändern schreibst du ${n} = … ohne Datentyp.`, z); C.sc[C.sc.length - 1][n] = t; };
    const inBlock = (C, f) => { C.sc.push({}); f(); C.sc.pop(); };
    function an(C, s, erste) {
      switch (s.k) {
        case 'block': return inBlock(C, () => folge(C, s.l));
        case 'dekl': typOk(s.typ, s.z); return s.vs.forEach(v => { if (v.w) { const t = ex(C, v.w); if (!passt(s.typ, t)) falschTyp(s.typ, t, s.z, `Die Variable ${v.n}`); } neuV(C, v.n, s.typ, s.z); });
        case 'zuw': { if (s.ziel.k === 'var' && !finde(C, s.ziel.n) && !(C.klasse && attr(C.klasse, s.ziel.n))) { try { ex(C, s.ziel); } catch (f) { if (/Meinst du/.test(f.message)) throw f; stopp(`Die Variable ${s.ziel.n} ist nicht deklariert. Bei der Deklaration steht der Datentyp davor.`, s.z); } } const t = ex(C, s.ziel); if (s.ziel.art === 'laenge') stopp('Die Länge eines Feldes ist fest und lässt sich nicht ändern.', s.z); if (!s.wert) { if (!rz(t)) stopp(`${s.op} geht nur bei Zahlen.`, s.z); return; } const w = ex(C, s.wert);
          if (s.op === '=') { if (!passt(t, w)) falschTyp(t, w, s.z, s.ziel.k === 'var' && s.ziel.art === 'lokal' ? `Die Variable ${s.ziel.n}` : s.ziel.k === 'idx' ? 'Das Element des Feldes' : `Das Attribut ${s.ziel.n}`); return; } if (s.op === '+=' && t === 'String' && w !== 'void') return; if (!rz(t) || !rz(w) || t === 'char' && w === 'double') stopp(`${s.op} rechnet nur mit Zahlen.`, s.z); return; }
        case 'aus': ex(C, s.e); return;
        case 'if': bedingung(C, s.b, s.z); [s.d, s.s].forEach(x => { if (x) { if (x.k === 'dekl') stopp('Eine Deklaration braucht hier einen Block in { }.', x.z); an(C, x); } }); return;
        case 'while': case 'do': bedingung(C, s.b, s.zb || s.z); return inBlock(C, () => an(C, s.r));
        case 'for': return inBlock(C, () => { if (s.a) an(C, s.a); if (s.b) bedingung(C, s.b, s.z); if (s.c) an(C, s.c); an(C, s.r); });
        case 'return': { const m = C.methode; if (!m) stopp('return steht nur in Methoden.', s.z); if (m.konstruktor || m.typ === 'void') { if (s.w) stopp(m.konstruktor ? 'Ein Konstruktor gibt keinen Wert zurück.' : `Die Methode ${m.n} hat den Rückgabetyp void, sie darf keinen Wert zurückgeben.`, s.z); return; } if (!s.w) stopp(`Nach return fehlt der Rückgabewert vom Datentyp ${m.typ}.`, s.z); const t = ex(C, s.w); if (!passt(m.typ, t)) falschTyp(m.typ, t, s.z, `Die Rückgabe der Methode ${m.n}`); return; }
        case 'superk': { if (!C.methode || !C.methode.konstruktor || !erste) stopp('super(…) darf nur als erste Anweisung im Konstruktor stehen.', s.z); const o = K[C.klasse].ober; if (!o) stopp(`Die Klasse ${C.klasse} hat keine Oberklasse.`, s.z); const c = K[o].kon.find(x => x.ps.length === s.args.length); if (!c) stopp(`Der Konstruktor von ${o} erwartet ${anz(K[o].kon.length ? K[o].kon[0].ps.length : 0)}.`, s.z); if (c) args(C, s, c.ps, `Der Konstruktor von ${o}`); return; }
      }
    }
    const wahr = b => b.k === 'kl' ? wahr(b.a) : b.k === 'lit' && b.v === true;
    const endet = s => !s ? false : s.k === 'return' ? true : s.k === 'block' ? s.l.some(endet) : s.k === 'if' ? !!s.s && endet(s.d) && endet(s.s) : s.k === 'while' ? wahr(s.b) : s.k === 'do' ? endet(s.r) || wahr(s.b) : s.k === 'for' ? !s.b || wahr(s.b) : false;
    function folge(C, l, rumpf) { l.forEach((s, i) => { an(C, s, rumpf && i === 0); if (i < l.length - 1 && endet(s)) stopp(s.k === 'return' ? 'Nach return wird diese Anweisung nie erreicht.' : 'Diese Anweisung wird nie erreicht.', l[i + 1].z); }); }

    function klassenPruefen() {
      for (const k of Object.values(K)) {
        if (k.nativ) continue;
        if (k.ober) { if (!Object.hasOwn(K, k.ober)) stopp(`Die Oberklasse ${k.ober} gibt es nicht.`, k.z); const g = new Set([k.n]); for (let o = k.ober; o; o = K[o] && K[o].ober) { if (g.has(o)) stopp(`Die Klasse ${k.n} kann nicht von sich selbst erben.`, k.z); g.add(o); } }
      }
      for (const k of Object.values(K)) {
        if (k.nativ) continue;
        k.attr.forEach((a, i) => { typOk(a.typ, a.z); if (k.attr.findIndex(b => b.n === a.n) < i) stopp(`Das Attribut ${a.n} gibt es in der Klasse ${k.n} doppelt.`, a.z); const o = k.ober && attr(k.ober, a.n); if (o) stopp(`Das Attribut ${a.n} erbt die Klasse ${k.n} schon von ${o.k}. Vereinbare es nicht noch einmal.`, a.z); });
        for (const [l, was] of [[k.kon, 'Konstruktor'], [k.meth, 'Methode']]) l.forEach((m, i) => { m.ps.forEach((q, j) => { typOk(q.typ, m.z); if (m.ps.findIndex(r => r.n === q.n) < j) stopp(`Der Parameter ${q.n} kommt doppelt vor.`, m.z); }); if (l.findIndex(o => o.n === m.n && o.ps.length === m.ps.length) < i) stopp(`${was === 'Methode' ? `Die Methode ${m.n}` : 'Der Konstruktor'} mit dieser Zahl an Parametern gibt es in ${k.n} doppelt.`, m.z); });
        for (const m of k.meth) { typOk(m.typ, m.z); const o = k.ober && meth(k.ober, m.n, m.ps.length); if (o && o.m.s !== 'private') { m.ueberschreibt = o.k; if (m.ps.some((q, i) => q.typ !== o.m.ps[i].typ)) stopp(`${m.n} soll die Methode aus ${o.k} überschreiben, hat aber andere Parametertypen.`, m.z); if (o.m.typ !== m.typ && !(istKl(o.m.typ) && istKl(m.typ) && unter(m.typ, o.m.typ))) stopp(`${m.n} überschreibt die Methode aus ${o.k} und braucht denselben Rückgabetyp ${o.m.typ}.`, m.z); if (SICHT[m.s] < SICHT[o.m.s]) stopp(`${m.n} überschreibt eine Methode, die ${o.m.s} ist. Schreibe auch hier ${o.m.s} davor.`, m.z); } }
        const O = k.ober && K[k.ober]; if (O && O.kon.length && !O.kon.some(c => !c.ps.length)) { if (!k.kon.length) stopp(`Die Klasse ${k.n} braucht einen Konstruktor, der mit super(…) den Konstruktor von ${O.n} aufruft.`, k.z); for (const c of k.kon) if (!c.r.l.length || c.r.l[0].k !== 'superk') stopp(`Der Konstruktor von ${k.n} muss mit super(…) beginnen, denn der Konstruktor von ${O.n} erwartet Übergabewerte.`, c.z); }
      }
      for (const k of Object.values(K)) {
        if (k.nativ) continue; const C0 = () => ({ klasse: k.n, methode: null, sc: [{}] });
        for (const a of k.attr) if (a.w) { const t = ex(C0(), a.w); if (!passt(a.typ, t)) falschTyp(a.typ, t, a.z, `Das Attribut ${a.n}`); }
        for (const m of [...k.kon, ...k.meth]) { const C = C0(); C.methode = m; m.ps.forEach(q => { C.sc[0][q.n] = q.typ; }); folge(C, m.r.l, true); if (!m.konstruktor && m.typ !== 'void' && !endet(m.r)) stopp(`Nicht jeder Weg durch die Methode ${m.n} endet mit return. Sie muss immer einen Wert vom Datentyp ${m.typ} zurückgeben.`, m.z); }
      }
    }
    return { klassenPruefen, folge, attr, meth, unter };
  }

  // nativ: {Klasse: {methoden: {name: [Rückgabetyp, [[typ, name], …]]}}}, global: {name: Klasse} stellt fertige Objekte bereit (z. B. den Roboter)
  function uebersetze(q, opt = {}) {
    const R = lies(q), P = { klassen: {}, haupt: R.haupt, quelle: q, global: opt.global || {} };
    for (const [n, k] of Object.entries(opt.nativ || {})) P.klassen[n] = { n, ober: null, attr: [], kon: [], nativ: true, meth: Object.entries(k.methoden).map(([m, [t, ps]]) => ({ n: m, typ: t, s: 'public', nativ: true, ps: ps.map(([ty, na]) => ({ typ: ty, n: na })) })) };
    for (const k of R.klassen) { if (Object.hasOwn(P.klassen, k.n)) stopp(`Die Klasse ${k.n} gibt es schon.`, k.z); if (['String', 'Math', 'System'].includes(k.n)) stopp(`${k.n} ist in Java schon vergeben.`, k.z); P.klassen[k.n] = k; }
    P.alleAttribute = k => { const l = []; for (; k; k = P.klassen[k].ober) l.unshift(...P.klassen[k].attr.map(a => ({ ...a, von: k }))); return l; };
    P.alleMethoden = k => { const l = []; for (; k; k = P.klassen[k].ober) for (const m of P.klassen[k].meth) if (!l.some(x => x.n === m.n && x.ps.length === m.ps.length)) l.push({ ...m, von: k }); return l; };
    const X = P.pruefer = pruefer(P); X.klassenPruefen(); P.scope = { ...P.global }; X.folge({ klasse: null, methode: null, sc: [P.scope] }, P.haupt); return P;
  }

  // ---------- Ausführen ----------
  const doubleText = v => { if (Number.isNaN(v)) return 'NaN'; if (!Number.isFinite(v)) return v < 0 ? '-Infinity' : 'Infinity'; if (v === 0) return Object.is(v, -0) ? '-0.0' : '0.0'; const a = Math.abs(v); if (a >= 1e-3 && a < 1e7) { const s = String(v); return s.includes('.') ? s : s + '.0'; } let [m, e] = v.toExponential().split('e'); if (!m.includes('.')) m += '.0'; return m + 'E' + +e; };
  const text = (v, t) => v === null || v === undefined ? 'null' : typeof v === 'object' ? `${v.klasse}@${v.id}` : t === 'double' ? doubleText(v) : String(v);
  const START = { int: 0, double: 0, boolean: false, char: '\0' };

  function maschine(P, opt = {}) {
    const K = P.klassen, X = P.pruefer, M = { ausgabe: '', objekte: [], stapel: [], rueck: null, n: 0 }, MAX = opt.max || 200000;
    const objekt = k => { const o = { klasse: k, id: M.objekte.length + 1, attr: {} }; for (const a of P.alleAttribute(k)) o.attr[a.n] = a.typ in START ? START[a.typ] : null; M.objekte.push(o); return o; };
    // Ein Feld ist wie in Java ein Objekt: attr enthält die Elemente, et ist ihr Datentyp
    const feld = (et, l) => { const o = { klasse: et + '[]', id: M.objekte.length + 1, feld: true, et, attr: l }; M.objekte.push(o); return o; };
    const stelle = (o, i, z) => { obj(o, z, 'Der Zugriff auf ein Element'); const n = o.attr.length; if (i < 0 || i >= n) stopp(n ? `Den Index ${i} gibt es nicht. Das Feld hat die Länge ${n}, erlaubt sind 0 bis ${n - 1}.` : `Den Index ${i} gibt es nicht. Das Feld hat die Länge 0.`, z); return i; };
    const rahmen = (n, self, k) => ({ n, self, k, sc: [{}], z: 0 }); M.haupt = rahmen('Hauptprogramm', null, null); for (const [n, k] of Object.entries(P.global)) M.haupt.sc[0][n] = { typ: k, wert: objekt(k), art: 'vorgegeben' };
    const top = () => M.stapel[M.stapel.length - 1], finde = n => { const f = top(); for (let i = f.sc.length - 1; i >= 0; i--) if (Object.hasOwn(f.sc[i], n)) return f.sc[i][n]; return null; };
    const nummer = (v, t) => t === 'char' ? v.charCodeAt(0) : v;   // Nummer eines Zeichens beim Rechnen und Umwandeln
    const passe = (v, t) => t === 'int' ? v | 0 : v;
    const obj = (o, z, was) => { if (o === null || o === undefined) stopp(`Hier ist kein Objekt vorhanden (null). ${was} ist deshalb nicht möglich.`, z); return o; };
    function* takt(z, was) { const f = top(); f.z = z; if (++M.n > MAX) stopp('Das Programm läuft sehr lange. Vermutlich endet eine Schleife nie. Prüfe die Bedingung.', z); yield { z, was }; }
    function* starte(m, self, k, werte, name) {
      if (M.stapel.length > 200) stopp(`Zu viele Aufrufe ineinander. Ruft sich ${m.n} immer wieder selbst auf?`, m.z);
      const f = rahmen(name, self, k); m.ps.forEach((p, i) => { f.sc[0][p.n] = { typ: p.typ, wert: werte[i], art: 'Parameter' }; }); M.stapel.push(f); let r;
      if (m.konstruktor) { const erst = m.r.l[0]; if (!(erst && erst.k === 'superk') && K[k].ober) yield* konstruiere(self, K[k].ober, []); if (!(erst && erst.k === 'superk')) yield* attribute(self, k); r = yield* folge(m.r.l); }
      else r = yield* folge(m.r.l);
      yield* takt(m.r.ze, 'ende'); M.stapel.pop(); const w = r ? r.w : undefined; M.rueck = m.konstruktor || m.typ === 'void' ? null : { n: m.n, text: anzeige(w, m.typ) }; return w;
    }
    function* attribute(self, k) { for (const a of K[k].attr) if (a.w) self.attr[a.n] = yield* ex(a.w); }
    function* konstruiere(o, k, werte) {
      const c = K[k].kon.find(x => x.ps.length === werte.length); if (c) return yield* starte(c, o, k, werte, `Konstruktor ${k}`);
      if (K[k].ober) yield* konstruiere(o, K[k].ober, []); const f = rahmen(`Konstruktor ${k}`, o, k); M.stapel.push(f); yield* attribute(o, k); M.stapel.pop();
    }
    function* alsText(v, t, z) { if (v && typeof v === 'object') { const f = X.meth(v.klasse, 'toString', 0); if (f && f.m.typ === 'String') return yield* starte(f.m, v, f.k, [], 'toString'); } return text(v, t); }
    function* args(l) { const w = []; for (const a of l) w.push(yield* ex(a)); return w; }
    function* ex(e) {
      switch (e.k) {
        case 'lit': return e.v; case 'kl': return yield* ex(e.a); case 'this': return top().self;
        case 'var': { if (e.art === 'attr') return top().self.attr[e.n]; const v = finde(e.n); if (v.wert === undefined) stopp(`Die Variable ${e.n} hat noch keinen Wert.`, e.z); return v.wert; }
        case 'feld': { const o = obj(yield* ex(e.o), e.z, `Der Zugriff auf ${e.n}`); return e.art === 'laenge' ? o.attr.length : o.attr[e.n]; }
        case 'idx': { const o = yield* ex(e.o), i = yield* ex(e.i); return o === null ? stelle(o, i, e.z) : o.attr[stelle(o, i, e.z)]; }
        case 'neuf': { const n = yield* ex(e.n), n2 = e.n2 ? yield* ex(e.n2) : 0; for (const y of [n, n2]) if (y < 0) stopp(`Ein Feld kann nicht die Länge ${y} haben.`, e.z); if (n * Math.max(1, n2) > 5000) stopp('Felder dürfen hier höchstens 5000 Elemente haben.', e.z); M.plaetze = (M.plaetze || 0) + n * Math.max(1, n2); if (M.plaetze > 500000) stopp('Das Programm erzeugt sehr viele Felder. Vermutlich endet eine Schleife nie.', e.z); const leer = (t, k) => Array(k).fill(t in START ? START[t] : null); if (!e.n2) return feld(e.et, leer(e.et, n)); const o = feld(e.et, []), et = e.et.slice(0, -2); for (let i = 0; i < n; i++) o.attr.push(feld(et, leer(et, n2))); return o; }
        case 'feldw': { if (!e.et.endsWith('[]')) return feld(e.et, yield* args(e.l)); const o = feld(e.et, []); o.attr = yield* args(e.l); return o; }
        case 'cast': { const v = nummer(yield* ex(e.a), e.a.typ); return e.typ === 'char' ? String.fromCharCode(v & 65535) : e.typ === 'int' ? Math.max(-2147483648, Math.min(2147483647, Math.trunc(v))) | 0 : v; }
        case 'un': { const v = yield* ex(e.a); return e.op === '!' ? !v : e.op === '-' ? (e.typ === 'int' ? -v | 0 : -v) : v; }
        case 'neu': { const w = yield* args(e.args), o = objekt(e.n); yield* konstruiere(o, e.n, w); return o; }
        case 'bin': { const a = yield* ex(e.a); if (e.op === '&&') return a && (yield* ex(e.b)); if (e.op === '||') return a || (yield* ex(e.b)); const b = yield* ex(e.b); return e.op === '+' && e.typ === 'String' ? (yield* alsText(a, e.a.typ, e.z)) + (yield* alsText(b, e.b.typ, e.z)) : ['+', '-', '*', '/', '%'].includes(e.op) ? rechne(e.op, nummer(a, e.a.typ), nummer(b, e.b.typ), e.typ, e.z) : rechne(e.op, a, b, e.typ, e.z); }
        case 'ruf': {
          if (e.art === 'aus') { M.ausgabe += (e.args.length ? yield* alsText(yield* ex(e.args[0]), e.args[0].typ, e.z) : '') + (e.n === 'println' ? '\n' : ''); if (M.ausgabe.length > 20000) stopp('Das Programm gibt sehr viel aus. Vermutlich endet eine Schleife nie.', e.z); return; }
          if (e.art === 'math') { const w = yield* args(e.args); return e.n === 'random' ? (opt.zufall || Math.random)() : passe(Math[e.n](...w), e.typ); }
          if (e.art === 'string') { const s = obj(yield* ex(e.o), e.z, `Der Aufruf von ${e.n}`), w = yield* args(e.args); if (e.n === 'length') return s.length; if (e.n === 'equals') return s === w[0]; if (w[0] < 0 || w[0] >= s.length) stopp(`An der Stelle ${w[0]} gibt es kein Zeichen. Erlaubt sind 0 bis ${s.length - 1}.`, e.z); return s[w[0]]; }
          const o = e.art === 'objekt' ? obj(yield* ex(e.o), e.z, `Der Aufruf von ${e.n}`) : top().self, w = yield* args(e.args);
          let f = X.meth(e.art === 'super' ? e.ab : o.klasse, e.n, w.length); if (e.art === 'selbst') { const eig = K[top().k].meth.find(m => m.n === e.n && m.ps.length === w.length && m.s === 'private'); if (eig) f = { m: eig, k: top().k }; }
          if (f.m.nativ) { const r = opt.rufe(o, e.n, w, t => stopp(t, e.z)); M.rueck = null; return r; } return yield* starte(f.m, o, f.k, w, e.n); }
      }
    }
    const rechne = (op, a, b, t, z) => {
      switch (op) { case '==': return a === b; case '!=': return a !== b; case '<': return a < b; case '>': return a > b; case '<=': return a <= b; case '>=': return a >= b;
        case '+': return passe(a + b, t); case '-': return passe(a - b, t); case '*': return t === 'int' ? Math.imul(a, b) : a * b; }
      if (t === 'int' && b === 0) stopp('Division durch 0 ist nicht möglich.', z); return op === '/' ? passe(a / b, t) : t === 'int' ? (a % b) | 0 : a % b; };
    function* setze(s) {
      const z = s.ziel, F0 = z.k === 'idx' ? yield* ex(z.o) : null, key = z.k === 'idx' ? stelle(F0, yield* ex(z.i), z.z) : z.n, halter = F0 ? F0.attr : z.k === 'feld' ? obj(yield* ex(z.o), z.z, `Der Zugriff auf ${z.n}`).attr : z.art === 'attr' ? top().self.attr : null, box = halter ? null : finde(z.n), alt = halter ? halter[key] : box.wert; let v;
      if (s.op === '=') v = yield* ex(s.wert); else { if (alt === undefined) stopp(`Die Variable ${z.n} hat noch keinen Wert.`, s.z); const op = s.op[0]; if (z.typ === 'char') { const r = rechne(op, nummer(alt, 'char'), s.wert ? nummer(yield* ex(s.wert), s.wert.typ) : 1, 'int', s.z); v = String.fromCharCode(r & 65535); } else if (!s.wert) v = passe(alt + (op === '+' ? 1 : -1), z.typ); else { const b = yield* ex(s.wert); if (z.typ === 'String') v = (yield* alsText(alt, 'String')) + (yield* alsText(b, s.wert.typ)); else { const t = z.typ === 'double' || s.wert.typ === 'double' ? 'double' : 'int'; v = rechne(op, alt, nummer(b, s.wert.typ), t, s.z); if (z.typ === 'int') v = Math.trunc(v) | 0; } } }
      if (halter) halter[key] = v; else box.wert = v;
    }
    function* folge(l) { for (const s of l) { const r = yield* an(s); if (r) return r; } return null; }
    function* imBlock(f) { const F = top(), t = F.sc.length; F.sc.push({}); const r = yield* f(); F.sc.length = t; return r; }
    function* an(s) {
      if (s.k === 'block') return yield* imBlock(() => folge(s.l));
      if (!['for', 'do'].includes(s.k)) yield* takt(s.z, s.k);
      switch (s.k) {
        case 'dekl': for (const v of s.vs) { const w = v.w ? yield* ex(v.w) : undefined, F = top(); F.sc[F.sc.length - 1][v.n] = { typ: s.typ, wert: w, art: 'lokal' }; } return null;
        case 'zuw': yield* setze(s); return null; case 'aus': yield* ex(s.e); return null;
        case 'if': return (yield* ex(s.b)) ? yield* imBlock(() => an(s.d)) : s.s ? yield* imBlock(() => an(s.s)) : null;
        case 'while': for (;;) { if (!(yield* ex(s.b))) return null; const r = yield* imBlock(() => an(s.r)); if (r) return r; yield* takt(s.z, 'while'); }
        case 'do': for (;;) { const r = yield* imBlock(() => an(s.r)); if (r) return r; yield* takt(s.zb, 'while'); if (!(yield* ex(s.b))) return null; }
        case 'for': return yield* imBlock(function* () { yield* takt(s.z, 'for'); if (s.a) { if (s.a.k === 'dekl') for (const v of s.a.vs) { const w = v.w ? yield* ex(v.w) : undefined, F = top(); F.sc[F.sc.length - 1][v.n] = { typ: s.a.typ, wert: w, art: 'lokal' }; } else if (s.a.k === 'zuw') yield* setze(s.a); else yield* ex(s.a.e); }
          for (;;) { if (s.b && !(yield* ex(s.b))) return null; const r = yield* imBlock(() => an(s.r)); if (r) return r; yield* takt(s.z, 'for'); if (s.c) { if (s.c.k === 'zuw') yield* setze(s.c); else yield* ex(s.c.e); } } });
        case 'return': return { w: s.w ? yield* ex(s.w) : undefined };
        case 'superk': { const w = yield* args(s.args), F = top(); yield* konstruiere(F.self, K[F.k].ober, w); yield* attribute(F.self, F.k); return null; }
      }
    }
    const anzeige = (v, t) => v === undefined ? '?' : v === null ? 'null' : typeof v === 'object' ? (v.feld ? 'Feld ' : 'Objekt ') + v.id : t === 'String' ? `"${v}"` : t === 'char' ? (v === '\0' ? "' '" : `'${v}'`) : text(v, t);
    M.bild = () => ({ ...(opt.zusatz ? { zusatz: opt.zusatz() } : {}), zeile: M.stapel.length ? top().z : 0, ausgabe: M.ausgabe, rueck: M.rueck,
      stapel: (M.stapel.length ? M.stapel : [M.haupt]).map(f => ({ n: f.n, z: f.z, self: f.self ? f.self.id : null, vars: f.sc.flatMap(s => Object.entries(s).map(([n, v]) => ({ n, typ: v.typ, art: v.art, text: anzeige(v.wert, v.typ), obj: v.wert && typeof v.wert === 'object' ? v.wert.id : null }))) })),
      objekte: M.objekte.map(o => o.feld ? { id: o.id, klasse: o.klasse, feld: true, attr: o.attr.map((v, i) => ({ n: `[${i}]`, typ: o.et, von: o.klasse, text: anzeige(v, o.et), obj: v && typeof v === 'object' ? v.id : null })) } : ({ id: o.id, klasse: o.klasse, attr: P.alleAttribute(o.klasse).map(a => ({ n: a.n, typ: a.typ, von: a.von, text: anzeige(o.attr[a.n], a.typ), obj: o.attr[a.n] && typeof o.attr[a.n] === 'object' ? o.attr[a.n].id : null })) })) });
    M.lauf = function* (l) { M.stapel = [M.haupt]; M.rueck = null; yield* folge(l); M.stapel = [M.haupt]; };
    return M;
  }
  const mitZeile = (f, M) => { if (f instanceof JavaFehler) return f; if (f instanceof RangeError) return new JavaFehler('Zu viele Aufrufe ineinander.', M && M.stapel.length ? M.stapel[M.stapel.length - 1].z : 1); throw f; };
  function fuehreAus(P, opt) { const M = maschine(P, opt); try { for (const _ of M.lauf(P.haupt)); } catch (f) { const g = mitZeile(f, M); g.ausgabe = M.ausgabe; throw g; } return { ausgabe: M.ausgabe, objekte: M.objekte, bild: M.bild(), schritte: M.n }; }
  function schritte(P, opt = {}) {   // Zustand vor jeder Anweisung und am Ende; nach maxBilder Schritten bricht die Aufzeichnung mit einem Fehler ab
    const M = maschine(P, opt), bilder = [], max = opt.maxBilder || 1500; let fehler = null;
    try { for (const t of M.lauf(P.haupt)) { if (bilder.length >= max) stopp('Das Programm läuft sehr lange. Vermutlich endet eine Schleife nie. Prüfe die Bedingung.', t.z); bilder.push({ ...M.bild(), was: t.was }); M.rueck = null; } } catch (f) { fehler = mitZeile(f, M); }
    if (!fehler) { M.stapel = [M.haupt]; bilder.push({ ...M.bild(), zeile: 0, was: 'fertig' }); } return { bilder, fehler };
  }
  function sitzung(P, opt) {   // Objekte bleiben zwischen den Aufrufen erhalten: s.fuehre('Auto a = new Auto("rot");')
    const M = maschine(P, opt); for (const _ of M.lauf(P.haupt)); const scope = P.scope;
    return { M, bild: () => { M.stapel = []; return M.bild(); }, fuehre(q, beiSchritt) { const R = lies(q, true), neu = { ...scope }; P.pruefer.folge({ klasse: null, methode: null, sc: [neu] }, R.haupt); const vor = M.ausgabe.length; M.n = 0; try { for (const _ of M.lauf(R.haupt)) if (beiSchritt) beiSchritt(); if (beiSchritt) beiSchritt(); } catch (f) { throw mitZeile(f, M); } finally { Object.assign(scope, neu); for (const n of Object.keys(scope)) if (!M.haupt.sc[0][n]) delete scope[n]; } return { ausgabe: M.ausgabe.slice(vor) }; } };
  }

  // Schülerlösung testen. a = {rahmen?: Quelltext mit einer Zeile //ANTWORT, tests: [{code, soll, text?}], muss?: [[Muster, Hinweis], …]}
  // → {ok} oder {ok: false, art: 'fehler', zeile (in der Antwort, sonst null), text} oder {ok: false, art: 'test', test, soll, ist, text?}
  function teste(antwort, a) {
    const R = a.rahmen || '//ANTWORT', i = R.indexOf('//ANTWORT'), davor = R.slice(0, i), q = davor + antwort + R.slice(i + 9), n0 = davor.split('\n').length - 1, n = antwort.split('\n').length;
    const lage = z => z > n0 && z <= n0 + n ? z - n0 : null, f = e => { if (!(e instanceof JavaFehler)) throw e; return { ok: false, art: 'fehler', zeile: lage(e.zeile), text: e.message }; };
    try { uebersetze(q); } catch (e) { return f(e); }
    for (const [m, text] of a.muss || []) if (!new RegExp(m).test(antwort.replace(/\/\/.*|\/\*[^]*?\*\//g, ''))) return { ok: false, art: 'fehler', zeile: null, text };
    for (const t of a.tests) { let ist; try { ist = fuehreAus(uebersetze(q + '\n' + t.code), { max: 50000 }).ausgabe.trim(); } catch (e) { return { ...f(e), test: t }; } if (ist !== String(t.soll).trim()) return { ok: false, art: 'test', test: t, soll: String(t.soll), ist }; }
    return { ok: true };
  }

  // ---------- Text und Struktogramm aus dem gelesenen Programm ----------
  const lit = e => e.typ === 'String' ? JSON.stringify(e.v) : e.typ === 'char' ? `'${e.v}'` : e.typ === 'double' ? doubleText(e.v) : String(e.v);
  const aus = e => ({ lit: () => lit(e), kl: () => `(${aus(e.a)})`, this: () => 'this', var: () => e.n, feld: () => `${aus(e.o)}.${e.n}`, idx: () => `${aus(e.o)}[${aus(e.i)}]`, neuf: () => e.et.endsWith('[]') ? `new ${e.et.slice(0, -2)}[${aus(e.n)}][${e.n2 ? aus(e.n2) : ''}]` : `new ${e.et}[${aus(e.n)}]`, feldw: () => `{${e.l.map(aus).join(', ')}}`, ruf: () => `${e.sup ? 'super.' : e.o ? aus(e.o) + '.' : ''}${e.n}(${e.args.map(aus).join(', ')})`, neu: () => `new ${e.n}(${e.args.map(aus).join(', ')})`, cast: () => `(${e.typ}) ${aus(e.a)}`, un: () => e.op + aus(e.a), bin: () => `${aus(e.a)} ${e.op} ${aus(e.b)}` })[e.k]();
  const anText = s => s.k === 'dekl' ? `${s.typ} ${s.vs.map(v => v.n + (v.w ? ' = ' + aus(v.w) : '')).join(', ')}` : s.k === 'zuw' ? aus(s.ziel) + (s.wert ? ` ${s.op} ${aus(s.wert)}` : s.op) : s.k === 'aus' ? aus(s.e) : s.k === 'return' ? 'return' + (s.w ? ' ' + aus(s.w) : '') : s.k === 'superk' ? `super(${s.args.map(aus).join(', ')})` : '';
  const forText = s => `${s.a ? anText(s.a) : ''}; ${s.b ? aus(s.b) : ''}; ${s.c ? anText(s.c) : ''}`;

  const G = typeof window !== 'undefined' ? window : globalThis;
  (G.LernLab = G.LernLab || {}).java = { JavaFehler, zerlege, lies, uebersetze, fuehreAus, schritte, sitzung, maschine, teste, aus, anText, forText, WORT, PRIM };
  if (typeof module !== 'undefined') module.exports = G.LernLab.java;
})();
