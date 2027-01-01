// LernLab Mini-Framework für Lern-Apps. Aufgaben stehen in aufgaben.json neben der index.html.
// Typen: "auswahl" {optionen[], richtig:Index} · "zahl" {richtig:Zahl, toleranz?, einheit?, exakt?} · "text" {richtig:[Strings]}
// · "term" {richtig:"x^2/2", f:"x", punkte?[]}: Stammfunktion eintippen, geprüft bis auf +C (braucht js/term.js). loesungTeX? überschreibt die angezeigte Lösung.
// · "funktion" {richtig:"x^2-4", links?:"J(x)", punkte?[], parameter?:['a'], diagnosen?:[{term, text}]}: Funktionsterm eintippen, jeder gleichwertige Term zählt, eine Konstante ist nicht frei (braucht js/term.js).
// · "vektor" {richtig:[x,y,z], toleranz?, diagnosen?:[{vektor:[x,y,z], text}]}: drei Koordinaten eintippen. Mit senkrecht:[[x,y,z],…] zählt jeder Vektor ≠ 0, der auf allen angegebenen senkrecht steht (richtig = Beispiel).
//   Mit ebene:{n,d} zählt jeder Ortsvektor eines Punktes dieser Ebene (richtig = Beispiel).
//   Auch mit parallel:true: jeder Vektor ≠ 0, der zu richtig parallel ist (Vielfache zählen).
// · "gerade" {richtig:{p:[x,y,z], u:[x,y,z]}, diagnosen?:[{richtung:[…]|stuetz:[…]|gerade:{p,u}, text}]}: Stütz- und Richtungsvektor eintippen. Jede Darstellung derselben Geraden zählt (braucht js/vektor.js nicht, rechnet mit Gleitkommazahlen).
// · "ebene" {richtig:{n:[x,y,z], d}, spann?:[[…],[…]], spannNamen?:[TeX,TeX], punkte?:[{name,p}], diagnosen?:[{normale:[…]|ebene:{n,d}, text}]}: Koordinatengleichung wie 2x1 - x2 + 3x3 = 4 eintippen (braucht js/vektor.js). Jede gleichwertige Gleichung zählt.
//   Beide Typen brauchen loesungTeX. Bei „ebene“ erkennt die App typische Fehler selbst: richtiger Normalenvektor mit falschem d, Normalenvektor nicht senkrecht zu den Spannvektoren, Punkte der Ebene erfüllen die Gleichung nicht.
// · "java" (in der gewählten Programmiersprache, siehe js/prog.js) {vorlage, rahmen?, tests:[{code, soll, text?}], muss?:[[Muster, Hinweis]], loesung}: Java-Quelltext schreiben, geprüft mit Testaufrufen (braucht js/java.js und js/codefeld.js). Bei Fehlern darf man es noch einmal versuchen.
// · "sql" {tabelle, loesung, vorlage?, muss?:[[Muster, Hinweis]], nicht?:[…], namen?}: SQL-Abfrage schreiben, geprüft wird die Ergebnistabelle, auch mit veränderten Daten (braucht js/sql.js, js/sql-daten.js, js/vorschlag.js und js/codefeld.js).
// SQL, bei jedem Typ: tabelle (Name einer Tabelle oder einer Gruppe verknüpfter Tabellen aus js/sql-daten.js, wird angezeigt), sql (Abfrage anzeigen), ergebnis (Abfrage, deren Ergebnistabelle angezeigt wird).
// · "formel" {blatt, ziel, loesung, var?:[{Zelle: Inhalt}], diag?:[[Formel, Hinweis]], falsch:[…], genau?}: Formel für die Zelle ziel schreiben, geprüft mit veränderten Eingaben (braucht js/tabelle.js). genau: Die Formel selbst zählt, zum Beispiel nach dem Kopieren.
// Tabellenkalkulation, bei jedem Typ: dfd {f, ein:[{n, v}], aus, ohne?} (Datenflussdiagramm, braucht js/datenfluss.js), blatt {A1: Inhalt} mit blattFormeln:true (Formeln statt Werte), formel {zelle?, f}. Dollarzeichen nur in diesen Feldern und in Antworten mit optionenCode, sonst werden sie als Mathe-Formel gelesen.
// · "schema" {name, spalten:[{n, typ, pk?, weg?: true, grund}]}: Tabellenschema zusammenstellen (braucht js/sql.js). weg: Angabe gehört nicht in die Tabelle, grund: Begründung bei einem Fehler.
// Informatik, bei jedem Typ: klasse {n, attr:[{n, typ}]} (Klassenkarte), daten {name, spalten, zeilen?} (Tabellenschema, mit zeilen auch die Tabelle), optionenSchema:true (Antworten als Schema, _nr_ wird unterstrichen), code (Quelltext unter der Frage), struktogramm (Quelltext, als Struktogramm gezeigt), optionenCode:true (Antworten als Code). Bei "text" mit genau:true zählt Groß- und Kleinschreibung.
// Graphen, bei jedem Typ: graph {knoten:'A 60 60, B 200 60', kanten:'A-B 4, B>A', gerichtet?, gewichtet?} (Zeichnung), matrix (gleiche Angaben, als Adjazenzmatrix gezeigt); braucht js/graph.js.
// Optional je Aufgabe: hinweis, erklaerung, bild + bildAlt (Alternativtext Pflicht), optional bildText (Werte der Grafik als Text, aufklappbar für Screenreader). Formeln: $…$ (KaTeX). Arbeitsblatt: ?arbeitsblatt bzw. ?arbeitsblatt&loesung.
// Falsch beantwortete Aufgaben kommen in der nächsten Runde bevorzugt wieder (nur im Speicher, es wird nichts gespeichert).
// Aufgabengenerator (optional): "generator": {"skript": "generator.js", "module": ["schaltung.js"], "anteil": 0.5} in aufgaben.json. Das Skript setzt LernLab.generatoren = [{id, erzeuge()}];
//   erzeuge() liefert eine Aufgabe im selben Format, dazu optional diagnosen: [{wert, text}] (typische Fehler bei Zahlenaufgaben)
//   oder optionHinweise: [Text je Antwortoption]. Erzeugte Aufgaben werden unter die festen gemischt; nichts davon wird gespeichert.
(() => {
  const SRC = document.currentScript && document.currentScript.src;
  const root = document.getElementById('quiz');
  let RUNDE = 10;   // aufgaben.json: "runde" legt eine andere Rundenlänge fest (bei Aufgabenketten sinnvoll)
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ');
  const num = s => (window.LernLab && LernLab.term) ? LernLab.term.zahl(s) : parseFloat(String(s).replace(/\s/g, '').replace(',', '.'));
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const mathe = el => (window.LernLab && LernLab.mathe) ? LernLab.mathe(el) : null;
  const bild = t => t.bild ? `<figure class="fig"><img src="${esc(t.bild)}" alt="${esc(t.bildAlt || '')}">${t.bildText ? `<details class="bildtext"><summary>Grafik als Text beschreiben</summary><p>${esc(t.bildText)}</p></details>` : ''}</figure>` : '';
  const CO = () => window.LernLab && LernLab.code, PG = () => window.LernLab && LernLab.prog, inSprache = l => PG() ? l.map(PG().aufgabe).filter(Boolean) : l;   // Aufgaben mit Quelltext in Java oder Python (js/prog.js)
  const TB = () => LernLab.tabelle, formelTeil = t => (t.dfd ? (X => { const d = X.ausFormel(t.dfd.f, t.dfd.ein, t.dfd.aus); return X.svg(d, t.dfd.ohne ? {} : { werte: new Map(d.k.filter(n => n.art === 'ein').map(n => [n.id, n.v])) }); })(LernLab.datenfluss) : '') + (t.blatt ? TB().html(t.blatt, { formeln: t.blattFormeln, an: t.ziel ? [t.ziel] : [] }) : '') + (t.formel ? `<p>${t.formel.zelle ? `In ${esc(t.formel.zelle)}: ` : ''}<code class="oc">${esc(t.formel.f)}</code></p>` : '');
  // Graphen (js/graph.js): Beschreibung aus aufgaben.json {knoten, kanten, gerichtet?, gewichtet?} oder fertiger Graph aus einem Generator
  const GR = x => x.k ? x : LernLab.graph.aus(x.knoten, x.kanten, x), graphTeil = t => (t.graph ? `<div class="qu-gr">${LernLab.graph.svg(GR(t.graph))}</div>` : '') + (t.matrix ? LernLab.graph.matrix(GR(t.matrix)) : '');
  // Arbeitsblatt: gleiche KI-Abbildung nur einmal drucken
  const kiWie = (l, i) => { const k = l[i].ki && l.findIndex(x => JSON.stringify(x.ki) === JSON.stringify(l[i].ki)); return l[i].ki && k < i ? `<p class="muted">Die Angaben stehen bei Aufgabe ${k + 1}.</p>` : ''; };
  const quell = t => (t.ki ? `<div class="qu-ki">${LernLab.ki.teil(t.ki)}</div>` : '') + graphTeil(t) + formelTeil(t) + (t.code ? CO().html(t.code) : '') + (t.struktogramm ? CO().struktogramm(PG().J.lies(t.struktogramm).haupt) : '') + sqlTeil(t) + (t.klasse ? `<div class="karten">${CO().klassenkarte({ meth: [], ...t.klasse })}</div>` : '') + (t.daten ? `${t.daten.ohneSchema ? '' : `<p>${SQ().schema(t.daten)}</p>`}${t.daten.zeilen ? SQ().tabelle(t.daten.spalten, t.daten.zeilen, { titel: 'Tabelle ' + t.daten.name }) : ''}` : '');
  const SQ = () => LernLab.sql, db = t => LernLab.sqlDaten.db(t.tabelle), selbst = t => ['java', 'sql', 'schema', 'formel'].includes(t.typ), schemaVon = t => ({ name: t.name, spalten: t.spalten.filter(s => !s.weg) }), beispiel = t => t.typ === 'formel' ? `<p><code class="oc">${esc(t.loesung)}</code></p>` : t.typ === 'schema' ? `<p>${SQ().schema(schemaVon(t))}</p>` : t.typ === 'sql' ? SQ().html(t.loesung) : CO().html(t.loesung);
  const ergebnisTab = (e, titel) => SQ().ergebnis(e, titel);
  const sqlTeil = t => (t.tabelle ? (l => l.length > 1 ? `<div class="vl-vier">${l.map(T => SQ().tabelle(T.spalten, T.zeilen, { titel: 'Tabelle ' + T.name })).join('')}</div>` : l.map(T => SQ().tabelle(T.spalten, T.zeilen, { titel: 'Tabelle ' + T.name })).join(''))(LernLab.sqlDaten.tabellen(t.tabelle)) : '') + (t.sql ? SQ().html(t.sql) : '') + (t.ergebnis ? ergebnisTab(SQ().fuehreAus(t.ergebnis, db(t)), 'Ergebnistabelle') : '');
  const opt = (t, o) => t.optionenSchema ? `<code class="oc">${esc(o).replace(/_(\w+)_/g, '<u>$1</u>')}</code>` : t.optionenCode ? `<code class="oc">${esc(o)}</code>` : esc(o);
  const hilfe = t => t.typ === 'funktion' ? '<p class="muted">Schreibweise: x^2, e^(2x), ln(x), sin(3x), Brüche mit /. Setze Klammern, wenn der Nenner oder Exponent aus mehreren Zeichen besteht. Jeder gleichwertige Term zählt.</p>'
    : t.typ === 'term' ? '<p class="muted">Schreibweise: x^2, e^(2x), ln|x|, sin(3x), Brüche mit /. Setze Klammern, wenn der Nenner oder Exponent aus mehreren Zeichen besteht. Ein +C darfst du anhängen.</p>'
    : t.typ === 'vektor' ? '<p class="muted">Trage die drei Koordinaten ein. Erlaubt sind ganze Zahlen, Brüche wie 3/5 und Dezimalzahlen wie 0,6.' + (t.parallel ? ' Jeder Vektor mit der gesuchten Richtung ist richtig, auch ein Vielfaches.' : t.ebene ? ' Jeder Punkt der Ebene ist richtig.' : '') + '</p>'
    : t.typ === 'gerade' ? '<p class="muted">Trage Stützvektor und Richtungsvektor ein. Jede richtige Darstellung der Geraden zählt, auch mit einem anderen Punkt oder einem Vielfachen als Richtungsvektor. Erlaubt sind ganze Zahlen, Brüche wie 3/5 und Dezimalzahlen wie 0,6.</p>'
    : t.typ === 'ebene' ? '<p class="muted">Schreibe die Gleichung in Koordinatenform, zum Beispiel <code>2x1 - x2 + 3x3 = 4</code>. Gleichwertige Gleichungen (auch umgestellt oder mit anderem Faktor) zählen. Brüche schreibst du mit /.</p>'
    : t.typ === 'zahl' && t.exakt ? '<p class="muted">Gib den exakten Wert (z. B. ln(2), e-1, pi/2) oder eine Dezimalzahl mit zwei Nachkommastellen ein.</p>' : '';
  const q = new URLSearchParams(location.search);
  let tasks = [], schwach = new Set(), run = null, gen = [], genAnteil = 0.5, schwachGen = new Set(), genZaehler = 0;
  const skript = url => new Promise((ok, fehler) => { const s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = fehler; document.head.append(s); });

  const skalar3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], laenge3 = a => Math.hypot(a[0], a[1], a[2]);
  const vektorOk = (t, v) => {   // senkrecht: [Vektoren] = jede nicht verschwindende Lösung senkrecht dazu zählt, sonst Koordinaten vergleichen
    if (t.senkrecht) { const n = laenge3(v); return n > 1e-9 && t.senkrecht.every(w => Math.abs(skalar3(v, w)) <= 1e-9 * (1 + n * laenge3(w))); }
    if (t.parallel) return par3(v, t.richtig);
    if (t.ebene) return Math.abs(skalar3(t.ebene.n, v) - t.ebene.d) <= 1e-9 * (1 + Math.abs(t.ebene.d) + laenge3(t.ebene.n) * laenge3(v));   // Ortsvektor eines Punktes der Ebene
    return t.richtig.every((x, i) => Math.abs(v[i] - x) <= (t.toleranz || 0.005) + 1e-9);
  };
  // Geraden und Ebenen mit Gleitkommazahlen (Eingaben sind Brüche oder Dezimalzahlen; die Toleranz fängt Rundung ab)
  const kreuz3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], diff3 = (a, b) => a.map((x, i) => x - b[i]);
  const par3 = (a, b) => laenge3(a) > 1e-9 && laenge3(b) > 1e-9 && laenge3(kreuz3(a, b)) <= 1e-9 * (1 + laenge3(a) * laenge3(b));
  const aufGerade = (P, g) => { const d = diff3(P, g.p); return laenge3(d) <= 1e-9 * (1 + laenge3(P)) || par3(d, g.u); };
  const geradeOk = (g, h) => par3(g.u, h.u) && aufGerade(h.p, g);
  const ebeneFaktor = (E, F) => { const i = E.n.reduce((m, x, k) => Math.abs(x) > Math.abs(E.n[m]) ? k : m, 0); return F.n[i] / E.n[i]; };   // F.n = k·E.n ?
  const ebeneOk = (E, F) => par3(E.n, F.n) && Math.abs(F.d - ebeneFaktor(E, F) * E.d) <= 1e-9 * (1 + Math.abs(F.d));
  const liegtIn = (P, E) => Math.abs(skalar3(E.n, P) - E.d) <= 1e-9 * (1 + Math.abs(E.d) + laenge3(E.n) * laenge3(P));
  const qf = x => x[0] / x[1];
  const leseEbene = text => { const X = window.LernLab && LernLab.vektor, r = X && X.parseGleichung(text); return r ? { n: r.n.map(qf), d: qf(r.d) } : null; };
  const korrekt = (t, v) => t.typ === 'auswahl' ? +v === t.richtig
    : t.typ === 'vektor' ? vektorOk(t, v)
    : t.typ === 'gerade' ? geradeOk(t.richtig, v)
    : t.typ === 'ebene' ? ebeneOk(t.richtig, v)
    : t.typ === 'funktion' ? LernLab.term.gleich(v, t.richtig, { punkte: t.punkte, parameter: ['c', ...(t.parameter || [])] })   // c als Parameter: „+ C“ zählt hier nicht
    : t.typ === 'term' ? LernLab.term.istStammfunktion(v, t.richtig, t.punkte)
    : t.typ === 'zahl' ? Math.abs(num(v) - t.richtig) <= (t.toleranz || 0) + 1e-9
    : t.genau ? t.richtig.some(x => x.replace(/\s+/g, '') === String(v).replace(/\s+/g, '')) : t.richtig.map(norm).includes(norm(v));
  const loesung = t => selbst(t) ?  'siehe Beispiellösung' : t.loesungTeX ? '$' + t.loesungTeX + '$' : t.typ === 'auswahl' ? t.optionen[t.richtig]
    : t.typ === 'term' || t.typ === 'funktion' ? t.richtig
    : t.typ === 'zahl' ? String(t.richtig).replace('.', ',') + (t.einheit ? ' ' + t.einheit : '')
    : t.typ === 'gerade' || t.typ === 'ebene' ? '(Lösung fehlt)'
    : t.typ === 'vektor' ? '(' + t.richtig.map(x => String(x).replace('.', ',')).join(' | ') + ')' : t.richtig[0];

  // Erzeugte Aufgaben: Familien, in denen zuletzt Fehler passiert sind, kommen zuerst; doppelte Fragetexte werden vermieden.
  const schluessel = t => t.frage + (t.code || t.sql || '') + (t.dfd || t.blatt || t.formel ? JSON.stringify([t.dfd, t.blatt, t.formel]) : '');
  function erzeugeAufgaben(n) {
    const reihe = shuffle(gen).sort((a, b) => schwachGen.has(b.id) - schwachGen.has(a.id)), out = [], gesehen = new Set();
    for (let i = 0, versuche = 0; out.length < n && versuche < n * 12; versuche++) {
      const f = reihe[i++ % reihe.length]; let t = null;
      try { t = f.erzeuge(); if (t && PG()) t = PG().aufgabe(t); } catch (e) { t = null; }
      if (!t || !t.frage || gesehen.has(schluessel(t))) continue;
      gesehen.add(schluessel(t)); t.id = 'gen:' + f.id + ':' + (++genZaehler); t.familie = f.id; t.erzeugt = true; out.push(t);
    }
    return out;
  }
  // Aufgabenkette {typ:'kette', kontext, teile:[…]}: Die Teilaufgaben a), b), … stehen direkt hintereinander und zeigen jeweils den Aufgabentext (kontext).
  const aufteilen = l => l.flatMap(t => t.typ === 'kette' ? t.teile.map((p, k) => ({ ...p, id: t.id + '.' + 'abcdef'[k], kontext: t.kontext, teil: 'abcdef'[k], familie: t.familie, erzeugt: t.erzeugt, kette: t.id })) : [t]);
  function neueRunde() {
    const nG = gen.length ? Math.min(RUNDE, Math.round(RUNDE * genAnteil)) : 0;
    const fest = shuffle(tasks).sort((a, b) => schwach.has(b.id) - schwach.has(a.id)).slice(0, RUNDE - nG);
    const erzeugt = nG ? erzeugeAufgaben(nG) : [];
    const rest = shuffle(tasks).filter(t => !fest.includes(t)).slice(0, RUNDE - fest.length - erzeugt.length);   // falls zu wenig erzeugt wurde
    run = { liste: aufteilen(shuffle([...fest, ...erzeugt, ...rest])), i: 0, punkte: 0, falsch: [], beantwortet: false };
    frage();
  }

  function frage() {
    const t = run.liste[run.i], n = run.liste.length; run.beantwortet = false;
    let eingabe;
    if (t.typ === 'auswahl') {
      eingabe = '<fieldset class="opts"><legend class="visually-hidden">Antworten</legend>' +
        shuffle(t.optionen.map((o, k) => [o, k])).map(([o, k]) =>
          `<label class="opt"><input type="radio" name="a" value="${k}"><span>${opt(t, o)}</span></label>`).join('') + '</fieldset>';
    } else if (t.typ === 'vektor') {
      eingabe = `<fieldset class="vekt"><legend class="visually-hidden">Antwort als Vektor mit drei Koordinaten</legend><div class="vspalte">${['₁', '₂', '₃'].map((u, i) => `<input id="a${i + 1}" name="a${i + 1}" type="text" aria-label="Koordinate x${u}" spellcheck="false" autocapitalize="off" autocomplete="off">`).join('')}</div></fieldset>${hilfe(t)}`;
    } else if (t.typ === 'gerade') {
      const feld = (pre, titel) => `<fieldset class="vekt"><legend>${titel}</legend><div class="vspalte">${['₁', '₂', '₃'].map((u, i) => `<input name="${pre}${i + 1}" type="text" aria-label="${titel}, Koordinate x${u}" spellcheck="false" autocapitalize="off" autocomplete="off">`).join('')}</div></fieldset>`;
      eingabe = `<div class="gerade-eingabe"><span class="gname">g:&nbsp;$\\vec{x}=$</span>${feld('p', 'Stützvektor')}<span class="gname">$+\\;\\lambda\\cdot$</span>${feld('u', 'Richtungsvektor')}</div>${hilfe(t)}`;
    } else if (t.typ === 'ebene') {
      eingabe = `<label class="visually-hidden" for="a">Ebenengleichung in Koordinatenform</label><div class="row"><span>E:</span><input id="a" name="a" type="text" class="ebene" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="2x1 - x2 + 3x3 = 4"></div>${hilfe(t)}`;
    } else if (t.typ === 'java') {
      eingabe = `<label class="visually-hidden" for="a">Dein Quelltext</label><textarea id="a" name="a" rows="${Math.max(8, t.vorlage.split('\n').length + 2)}">${esc(t.vorlage)}</textarea><p class="muted">Dein Quelltext wird mit mehreren Testaufrufen geprüft. Du kannst es beliebig oft versuchen.</p>`;
    } else if (t.typ === 'schema') {
      eingabe = `<p><code>${esc(t.name)}( … )</code></p><div class="sq-bau sch">${t.spalten.map((s, i) => `<div><code>${esc(s.n)}</code><select name="t${i}" aria-label="Datentyp für ${esc(s.n)}"><option value="">wählen</option><option value="weg">nicht aufnehmen</option>${STYP.map(x => `<option>${x}</option>`).join('')}</select><label class="pk"><input type="radio" name="pk" value="${i}"> Primärschlüssel</label></div>`).join('')}</div>`;
    } else if (t.typ === 'sql') {
      eingabe = `<label class="visually-hidden" for="a">Deine SQL-Abfrage</label><textarea id="a" name="a" rows="5">${esc(t.vorlage || '')}</textarea>`;
    } else {
      eingabe = `<label class="visually-hidden" for="a">Deine Antwort</label><div class="row">${t.typ === 'formel' && t.ziel ? `<span>${esc(t.ziel)}:</span>` : t.typ === 'term' ? '<span>F(x) =</span>' : t.typ === 'funktion' ? `<span>${esc(t.links || 'f(x)')} =</span>` : ''}<input id="a" name="a" type="text" class="${t.typ === 'funktion' || t.typ === 'formel' ? 'term' : t.typ}" ${t.typ === 'zahl' && !t.exakt ? 'inputmode="decimal"' : ''} spellcheck="false" autocapitalize="off" autocomplete="off">${t.einheit ? `<span>${esc(t.einheit)}</span>` : ''}</div>${hilfe(t)}`;
    }
    root.innerHTML = `<p class="muted">Aufgabe ${run.i + 1} von ${n}${t.teil ? ' · Teilaufgabe ' + t.teil + ')' : ''}</p>${t.kontext ? `<div class="kontext">${esc(t.kontext)}</div>` : ''}<h2 id="f-titel" tabindex="-1">${t.teil ? esc(t.teil) + ') ' : ''}${esc(t.frage)}</h2>${quell(t)}${bild(t)}
      <form id="f" novalidate>${eingabe}<div class="row"><button class="btn" id="ok" type="submit">Prüfen</button>
      ${t.hinweis ? '<button class="btn ghost" id="hint" type="button">Hinweis</button>' : ''}</div></form>
      <p class="hint" id="hinweis" hidden>${esc(t.hinweis || '')}</p><div id="fb" aria-live="polite"></div>`;
    if (t.typ === 'java') { t.feld = CO().editor(document.getElementById('a'), { umfeld: () => PG().umfeld(t.rahmen) }); }
    if (t.typ === 'sql') t.feld = CO().editor(document.getElementById('a'), { sprache: SQ().sprache, umfeld: () => ({ db: db(t) }) });
    document.getElementById('f-titel').focus(); mathe(root);
    if (t.hinweis) document.getElementById('hint').onclick = () => document.getElementById('hinweis').hidden = false;
    document.getElementById('f').onsubmit = e => { e.preventDefault(); run.beantwortet ? weiter() : pruefen(t); };
  }

  const STYP = ['INT', 'DOUBLE', 'VARCHAR(30)', 'DATE', 'BOOLEAN'];
  function pruefen(t) {
    if (t.typ === 'schema') return pruefeSchema(t, document.getElementById('f'), document.getElementById('fb'));
    const f = document.getElementById('f'), el = f.elements.a;
    const v = t.typ === 'auswahl' ? (f.querySelector('input:checked') || {}).value : t.typ === 'vektor' ? [1, 2, 3].map(i => f.elements['a' + i].value) : t.typ === 'gerade' ? { p: [1, 2, 3].map(i => f.elements['p' + i].value), u: [1, 2, 3].map(i => f.elements['u' + i].value) } : el.value;
    const fb = document.getElementById('fb');
    if (t.typ === 'java') return pruefeJava(t, el.value, fb);
    if (t.typ === 'sql') return pruefeSql(t, el.value, fb);
    if (t.typ === 'formel') { const e = TB().pruefeAufgabe(t, el.value); if (e.ok) return abschluss(t, fb, true, t.genau ? '' : 'Deine Formel liefert auch bei anderen Eingaben das richtige Ergebnis.'); if (el.value.trim()) t.patzer = true; fb.innerHTML = `<div class="feedback nok"><strong>Noch nicht ganz.</strong> ${esc(e.text)}</div>${ZEIGEN}`; document.getElementById('zeig').onclick = () => abschluss(t, fb, false, ''); return; }
    if (t.typ === 'vektor') {
      if (v.some(x => String(x).trim() === '')) { fb.innerHTML = '<p class="feedback nok">Fülle alle drei Koordinaten aus.</p>'; return; }
      if (v.some(x => isNaN(num(x)))) { fb.innerHTML = '<p class="feedback nok">Eine Koordinate ist keine Zahl. Schreibe zum Beispiel 3, -1,5 oder 3/5.</p>'; return; }
    }
    if (t.typ === 'gerade') {
      const alle = [...v.p, ...v.u];
      if (alle.some(x => String(x).trim() === '')) { fb.innerHTML = '<p class="feedback nok">Fülle alle sechs Koordinaten aus.</p>'; return; }
      if (alle.some(x => isNaN(num(x)))) { fb.innerHTML = '<p class="feedback nok">Eine Koordinate ist keine Zahl. Schreibe zum Beispiel 3, -1,5 oder 3/5.</p>'; return; }
      if (v.u.every(x => Math.abs(num(x)) < 1e-12)) { fb.innerHTML = '<p class="feedback nok">Der Richtungsvektor darf nicht der Nullvektor sein. Er gibt ja die Richtung der Geraden an.</p>'; return; }
    }
    let E = null;
    if (t.typ === 'ebene') {
      if (String(v).trim() === '') { fb.innerHTML = '<p class="feedback nok">Gib zuerst eine Gleichung ein.</p>'; return; }
      E = leseEbene(v);
      if (!E) { fb.innerHTML = '<p class="feedback nok">Das kann ich nicht als Ebenengleichung lesen. Schreibe zum Beispiel <code>2x1 - x2 + 3x3 = 4</code> mit genau einem Gleichheitszeichen und mindestens einer Variablen x1, x2 oder x3.</p>'; return; }
    }
    if (v === undefined || String(v).trim() === '') { fb.innerHTML = '<p class="feedback nok">Gib zuerst eine Antwort ein.</p>'; return; }
    if (t.typ === 'zahl' && isNaN(num(v))) { fb.innerHTML = '<p class="feedback nok">Das ist keine Zahl. Schreibe zum Beispiel 3,5.</p>'; return; }
    if (t.typ === 'term' || t.typ === 'funktion') { try { LernLab.term.parse(v, t.parameter); } catch (e) { fb.innerHTML = `<p class="feedback nok">Das kann ich nicht lesen: ${esc(e.message)}. Prüfe Klammern und Schreibweise.</p>`; return; } }
    const vz = t.typ === 'vektor' ? v.map(num) : t.typ === 'gerade' ? { p: v.p.map(num), u: v.u.map(num) } : t.typ === 'ebene' ? E : v, ok = korrekt(t, vz);
    if (t.erzeugt) ok ? schwachGen.delete(t.familie) : schwachGen.add(t.familie); else ok ? schwach.delete(t.id) : schwach.add(t.id);
    if (ok) run.punkte++; else run.falsch.push(t);
    f.querySelectorAll('input').forEach(i => i.disabled = true);
    let diag = '';   // typischer Fehler erkannt?
    if (!ok && t.typ === 'zahl' && t.diagnosen) { const w = num(v), h = t.diagnosen.find(x => Math.abs(w - x.wert) <= Math.max(1e-9, Math.abs(x.wert) * 0.01)); if (h) diag = `<p class="muted"><strong>Möglicher Fehler:</strong> ${esc(h.text)}</p>`; }
    else if (!ok && t.typ === 'funktion') { const h = (t.diagnosen || []).find(x => LernLab.term.gleich(v, x.term, { punkte: t.punkte, parameter: t.parameter })); if (h) diag = `<p class="muted"><strong>Möglicher Fehler:</strong> ${esc(h.text)}</p>`; }
    else if (!ok && t.typ === 'vektor' && t.diagnosen) { const h = t.diagnosen.find(x => x.vektor.every((c, i) => Math.abs(vz[i] - c) <= Math.max(1e-9, Math.abs(c) * 0.01, t.toleranz || 0.005))); if (h) diag = `<p class="muted"><strong>Möglicher Fehler:</strong> ${esc(h.text)}</p>`; }
    else if (!ok && t.typ === 'gerade') { const t1 = diagGerade(t, vz); if (t1) diag = `<p class="muted"><strong>Möglicher Fehler:</strong> ${esc(t1)}</p>`; }
    else if (!ok && t.typ === 'ebene') { const t1 = diagEbene(t, vz); if (t1) diag = `<p class="muted"><strong>Möglicher Fehler:</strong> ${esc(t1)}</p>`; }
    else if (!ok && t.typ === 'auswahl' && t.optionHinweise && t.optionHinweise[+v]) diag = `<p class="muted"><strong>Zu deiner Antwort:</strong> ${esc(t.optionHinweise[+v])}</p>`;
    fb.innerHTML = `<p class="feedback ${ok ? 'ok' : 'nok'}"><strong>${ok ? 'Richtig.' : 'Nicht ganz.'}</strong>${ok ? '' : ' Richtig ist: ' + (t.optionenSchema || t.optionenCode ? opt(t, loesung(t)) : esc(loesung(t))) + (/[.!?]$/.test(loesung(t)) ? '' : '.')}</p>${diag}${t.erklaerung ? `<p class="muted">${esc(t.erklaerung)}</p>` : ''}`;
    const b = document.getElementById('ok'); b.textContent = run.i + 1 < run.liste.length ? 'Weiter' : 'Ergebnis'; b.focus();
    run.beantwortet = true; mathe(fb);
  }

  // Java und SQL: Nach einem Fehler bleibt die Aufgabe offen; „Lösung zeigen“ wertet sie als nicht gelöst.
  function abschluss(t, fb, ok, lob, dazu = '') {
    if (t.erzeugt) ok && !t.patzer ? schwachGen.delete(t.familie) : schwachGen.add(t.familie); else ok && !t.patzer ? schwach.delete(t.id) : schwach.add(t.id); if (ok) run.punkte++; else run.falsch.push(t); { const a = document.getElementById('a'); if (a) a.readOnly = true; else document.querySelectorAll('#f select, #f input').forEach(x => { x.disabled = true; }); } run.beantwortet = true;
    fb.innerHTML = `<p class="feedback ${ok ? 'ok' : 'nok'}"><strong>${ok ? 'Richtig.' : 'Beispiellösung'}</strong>${ok ? ' ' + lob : ''}</p>${dazu}${t.erklaerung ? `<p class="muted">${esc(t.erklaerung)}</p>` : ''}${ok ? '<details><summary>Beispiellösung vergleichen</summary>' : ''}${beispiel(t)}${ok ? '</details>' : ''}`;
    const b = document.getElementById('ok'); b.textContent = run.i + 1 < run.liste.length ? 'Weiter' : 'Ergebnis'; b.focus();
  }
  const ZEIGEN = '<div class="row"><button class="btn ghost" type="button" id="zeig">Lösung zeigen</button></div>';
  // Rückmeldungen zu einem zusammengestellten Schema: wahl = gewählter Typ je Zeile ('' offen, 'weg' nicht aufnehmen), pk = Index oder -1
  function pruefeSchema(t, f, fb) {
    const wahl = t.spalten.map((_, i) => f.elements['t' + i].value), r = f.querySelector('input[name=pk]:checked'), pk = r ? +r.value : -1, soll = t.spalten.findIndex(s => s.pk), m = [];
    if (wahl.includes('') || pk < 0) { fb.innerHTML = '<p class="feedback nok">Wähle für jede Zeile einen Datentyp oder „nicht aufnehmen“ und lege einen Primärschlüssel fest.</p>'; return; }
    t.spalten.forEach((s, i) => { if (wahl[i] !== (s.weg ? 'weg' : s.typ)) m.push(`<li><code>${esc(s.n)}</code>: ${wahl[i] === 'weg' ? 'Diese Angabe wird gebraucht.' : esc(s.grund)}</li>`); });
    if (pk !== soll) m.push(`<li>Primärschlüssel <code>${esc(t.spalten[pk].n)}</code>: ${wahl[pk] === 'weg' ? 'Diese Spalte willst du gar nicht aufnehmen.' : 'Dieser Wert kann bei mehreren Datensätzen gleich sein.'}</li>`);
    if (!m.length) return abschluss(t, fb, true, 'Dein Tabellenschema passt.'); t.patzer = true;
    fb.innerHTML = `<div class="feedback nok"><strong>Noch nicht ganz.</strong><ul>${m.join('')}</ul></div>${ZEIGEN}`; document.getElementById('zeig').onclick = () => abschluss(t, fb, false, '');
  }
  function pruefeSql(t, v, fb) {
    if (!v.trim() || v.trim() === (t.vorlage || '').trim()) { fb.innerHTML = '<p class="feedback nok">Schreibe zuerst eine Abfrage.</p>'; return; }
    const e = SQ().pruefe(v, { ...t, db: db(t) }); t.feld.marke(e.ok ? 0 : e.zeile || 0); const h = (e.hinweise || []).map(x => `<p class="muted">${esc(x)}</p>`).join('');
    if (e.ok) return abschluss(t, fb, true, 'Deine Abfrage liefert die gesuchte Ergebnistabelle.', ergebnisTab(e.ist, 'Dein Ergebnis')); t.patzer = true;
    fb.innerHTML = `<div class="feedback nok">${e.art === 'fehler' ? `<strong>Zeile ${e.zeile}:</strong> ` : '<strong>Noch nicht ganz.</strong> '}${esc(e.text)}</div>${h}${e.ist ? ergebnisTab(e.ist, 'Dein Ergebnis') : ''}${ZEIGEN}`;
    document.getElementById('zeig').onclick = () => abschluss(t, fb, false, '', ergebnisTab(SQ().fuehreAus(t.loesung, db(t)), 'Gesuchte Ergebnistabelle'));
  }
  function pruefeJava(t, v, fb) {
    if (!v.trim() || v.trim() === t.vorlage.trim()) { fb.innerHTML = '<p class="feedback nok">Ergänze zuerst den Quelltext.</p>'; return; }
    const e = PG().J.teste(v, t); t.feld.marke(e.ok ? 0 : e.zeile || 0);
    const ende = ok => abschluss(t, fb, ok, `Alle ${t.tests.length} Testaufrufe liefern das erwartete Ergebnis.`);
    if (e.ok) return ende(true); t.patzer = true;
    fb.innerHTML = `<div class="feedback nok">${e.art === 'fehler' ? `<strong>${e.zeile ? `Zeile ${e.zeile}:` : e.test ? 'Beim Testaufruf:' : 'Fehler:'}</strong> ${esc(e.text)}${e.test ? CO().html(e.test.code) : ''}` : `<strong>Ein Testaufruf liefert noch nicht das erwartete Ergebnis.</strong>${CO().html(e.test.code)}<p>Erwartet: <code>${esc(e.soll)}</code><br>Dein Ergebnis: <code>${esc(e.ist || '(keine Ausgabe)')}</code></p>${e.test.text ? `<p>${esc(e.test.text)}</p>` : ''}`}</div>${ZEIGEN}`;
    document.getElementById('zeig').onclick = () => ende(false);
  }

  function diagGerade(t, g) {
    for (const h of t.diagnosen || []) {
      if (h.gerade && geradeOk(h.gerade, g)) return h.text;
      if (h.richtung && par3(h.richtung, g.u)) return h.text;
      if (h.stuetz && laenge3(diff3(h.stuetz, g.p)) <= 1e-6) return h.text;
    }
    if (par3(g.u, t.richtig.u)) return 'Die Richtung stimmt, aber dein Stützvektor gehört nicht zu einem Punkt der gesuchten Geraden. Prüfe: Setze den Stützvektor als Punkt in die Gerade ein.';
    if (aufGerade(g.p, t.richtig)) return 'Dein Stützpunkt liegt auf der Geraden, aber der Richtungsvektor hat die falsche Richtung. Er ist ein Verbindungsvektor „Spitze minus Fuß“ zweier Punkte der Geraden.';
    return '';
  }
  function diagEbene(t, E) {
    for (const h of t.diagnosen || []) {
      if (h.ebene && ebeneOk(h.ebene, E)) return h.text;
      if (h.normale && par3(h.normale, E.n)) return h.text;
    }
    const R = t.richtig;
    if (par3(E.n, R.n)) { const k = ebeneFaktor(R, E); return Math.abs(E.d + k * R.d) <= 1e-9 * (1 + Math.abs(E.d)) && Math.abs(R.d) > 1e-9 ? 'Der Normalenvektor stimmt, aber das Vorzeichen von d ist verkehrt. Es gilt n∘P = d mit einem Punkt P der Ebene, nicht −d.' : 'Der Normalenvektor stimmt, aber d passt nicht. Berechne d, indem du die Koordinaten eines Punktes der Ebene in n₁x₁ + n₂x₂ + n₃x₃ einsetzt.'; }
    const nr = (t.spann || []).map((s, i) => [s, (t.spannNamen || [])[i]]).filter(([s]) => Math.abs(skalar3(E.n, s)) > 1e-9 * (1 + laenge3(E.n) * laenge3(s)));
    if (nr.length) { const nm = nr.map(([, n]) => n).filter(Boolean); return 'Dein Normalenvektor (' + E.n.map(x => String(Math.round(x * 1000) / 1000).replace('.', ',')).join('|') + ') steht nicht senkrecht auf ' + (nm.length ? nm.join(' und ') : nr.length > 1 ? 'beiden Spannvektoren' : 'einem der Spannvektoren') + '. Kontrolliere das Kreuzprodukt oder das Skalarprodukt.'; }
    const aus = (t.punkte || []).filter(P => !liegtIn(P.p, E));
    if (aus.length) return 'Der Punkt ' + aus.map(P => P.name).join(' und ') + ' erfüllt deine Gleichung nicht. Mache die Punktprobe: Setze die Koordinaten in die linke Seite ein.';
    return '';
  }

  function weiter() { run.i++; run.i < run.liste.length ? frage() : ergebnis(); }

  function ergebnis() {
    const n = run.liste.length;
    root.innerHTML = `<h2 id="f-titel" tabindex="-1">Runde geschafft</h2><p class="readout">${run.punkte} von ${n} richtig</p>
      ${run.falsch.length ? '<h3>Das üben wir weiter</h3><ul>' + run.falsch.map(t => `<li>${esc(t.frage)} ${selbst(t) ? `<details><summary>Beispiellösung</summary>${beispiel(t)}</details>` : `${quell(t)}<span class="muted">Lösung: ${t.optionenSchema || t.optionenCode ? opt(t, loesung(t)) : esc(loesung(t))}</span>`}</li>`).join('') + '</ul>' : '<p>Alles richtig. Stark!</p>'}
      <button class="btn" id="neu" type="button">Neue Runde</button>`;
    document.getElementById('f-titel').focus(); document.getElementById('neu').onclick = neueRunde; mathe(root);
  }

  let MAXAB = 0;
  function arbeitsblatt(mitLoesung) {
    const alle = tasks; if (MAXAB > 0 && tasks.length > MAXAB && !q.has('alle')) tasks = Array.from({ length: MAXAB }, (_, i) => alle[Math.floor(i * alle.length / MAXAB)]);
    document.querySelector('.app-layout').classList.add('einspaltig');
    root.innerHTML = `<div class="row noprint"><button class="btn" type="button" onclick="print()">Drucken</button></div>
      <h2>${mitLoesung ? 'Lösungen' : 'Arbeitsblatt'}</h2><p>Name: ______________________ Datum: ____________</p>
      <ol class="ab">${tasks.map((t, i) => `<li>${esc(t.frage)}${kiWie(tasks, i) || quell(t)}${bild(t)}${t.typ === 'formel' ? `<br>${esc(t.ziel || '')}: <span class="ab-line" style="min-width:18rem"></span>` : t.typ === 'schema' ? `<p>Angaben: ${t.spalten.map(s => `<code>${esc(s.n)}</code>`).join(', ')}</p><span class="ab-line" style="min-width:100%"></span><br><span class="ab-line" style="min-width:100%"></span>` : t.typ === 'sql' ? '<br><span class="ab-line" style="min-width:100%"></span>'.repeat(3) : t.typ === 'java' ? CO().html(t.vorlage) + '<br><span class="ab-line" style="min-width:100%"></span>'.repeat(4) : t.typ === 'auswahl' ? '<ul class="ab-opt">' + t.optionen.map(o => `<li>${opt(t, o)}</li>`).join('') + '</ul>' : t.typ === 'gerade' ? '<br>g: x = (&nbsp;' + '<span class="ab-line" style="min-width:2.5rem"></span>&nbsp;|&nbsp;'.repeat(2) + '<span class="ab-line" style="min-width:2.5rem"></span>&nbsp;) + λ · (&nbsp;' + '<span class="ab-line" style="min-width:2.5rem"></span>&nbsp;|&nbsp;'.repeat(2) + '<span class="ab-line" style="min-width:2.5rem"></span>&nbsp;)' : t.typ === 'ebene' ? '<br>E: <span class="ab-line" style="min-width:12rem"></span>' : t.typ === 'vektor' ? '<br>(&nbsp;<span class="ab-line" style="min-width:3.5rem"></span>&nbsp;|&nbsp;<span class="ab-line" style="min-width:3.5rem"></span>&nbsp;|&nbsp;<span class="ab-line" style="min-width:3.5rem"></span>&nbsp;)' : '<br>' + (t.typ === 'term' ? 'F(x) = ' : t.typ === 'funktion' ? esc(t.links || 'f(x)') + ' = ' : '') + '<span class="ab-line"></span> ' + esc(t.einheit || '')}${mitLoesung ? `<div class="ab-lsg">Lösung: ${t.typ === 'schema' ? beispiel(t) : t.typ === 'java' ? CO().html(t.loesung) : t.optionenSchema || t.optionenCode ? opt(t, loesung(t)) : esc(loesung(t))}</div>` : ''}</li>`).join('')}</ol>`;
    mathe(root);
  }

  fetch('aufgaben.json').then(r => r.json()).then(d => { tasks = inSprache(d.aufgaben); if (d.runde > 0) RUNDE = d.runde; MAXAB = d.arbeitsblattMax || 0; const merk = document.querySelector(PG() ? `.merk[data-spr=${PG().akt}]` : '.merk'); if (q.has('arbeitsblatt')) { document.querySelectorAll('.merk').forEach(m => m.remove()); return arbeitsblatt(q.has('loesung')); } if (merk) mathe(merk);
      return (async () => {
        const geladen = new Set(); if (tasks.some(t => t.typ === 'ebene') && !(window.LernLab && LernLab.vektor)) { try { await skript(new URL('vektor.js', SRC)); geladen.add('vektor.js'); } catch (e) { /* Ebenen-Aufgaben melden den Fehler beim Prüfen */ } }
        if (d.generator) { try { if (!(window.LernLab && LernLab.gen)) await skript(new URL('generator.js', SRC)); for (const m of d.generator.module || []) if (!geladen.has(m)) await skript(new URL(m, SRC)); await skript(new URL(d.generator.skript, location.href)); gen = LernLab.generatoren || []; genAnteil = d.generator.anteil == null ? 0.5 : d.generator.anteil; } catch (e) { gen = []; } }
        start(); })();
    function start() {
      const spr = PG() && PG().py ? '&amp;sprache=python' : ''; root.insertAdjacentHTML('afterend', `<p class="muted noprint">Für den Unterricht: <a href="?arbeitsblatt${spr}">Arbeitsblatt drucken</a> oder <a href="?arbeitsblatt&amp;loesung${spr}">Arbeitsblatt mit Lösungen</a>.</p>`);
      neueRunde(); }
    })
    .catch(() => { root.innerHTML = '<p class="feedback nok">Die Aufgaben konnten nicht geladen werden. Lade die Seite neu.</p>'; });
})();
