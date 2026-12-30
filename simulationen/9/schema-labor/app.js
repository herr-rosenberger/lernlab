// Schema-Labor: Schema lesen, Datentypen testen, schlechte Schemata verbessern. Daten und Rechenteil: daten.js
(() => {
  const { $, reiter, auftraege } = LernLab.labor, S = LernLab.sql, C = LernLab.code, esc = C.esc, D = LernLab.sqlDaten.TAB, L = LernLab.schemaLabor;
  const code = t => `<code>${esc(t)}</code>`, knoepfe = (l, an) => l.map(([k, t]) => `<button type="button" data-k="${esc(k)}" aria-pressed="${k === an}">${t}</button>`).join('');

  // ---------- 1 Schema lesen ----------
  const KL = { mitglied: 'Mitglied', buch: 'Buch', vorstellung: 'Vorstellung' }, JT = t => t === 'INT' ? 'int' : t === 'DOUBLE' ? 'double' : t === 'DATE' ? 'Datum' : t === 'BOOLEAN' ? 'boolean' : 'String';
  const TT = t => t === 'INT' ? 'eine ganze Zahl' : t === 'DOUBLE' ? 'eine Kommazahl' : t === 'DATE' ? 'ein Datum' : t === 'BOOLEAN' ? 'wahr oder falsch' : `ein Text mit höchstens ${t.replace(/\D/g, '')} Zeichen`;
  let tab = 'mitglied', teil = ['name'];
  $('tab').innerHTML = Object.keys(KL).map(k => `<option>${k}</option>`).join(''); $('tab').onchange = () => { tab = $('tab').value; teil = ['name']; lesen(); };
  function lesen(fokus) {
    const T = D[tab], [art, i] = teil, sp = T.spalten[i], zeilen = T.zeilen.slice(0, 5), kn = (a, k, t, x = '') => `<button type="button" class="${x}" data-a="${a}" data-i="${k}" aria-pressed="${a === art && (k === i || a === 'name')}">${esc(t)}</button>`;
    $('schema').innerHTML = `${kn('name', '', T.name)}(${T.spalten.map((s, k) => `<span>${kn('spalte', k, s.n, s.pk ? 'pk' : '')}: ${kn('typ', k, s.typ)}${k < T.spalten.length - 1 ? ',' : ''}</span>`).join(' ')})`;
    $('schema').querySelectorAll('button').forEach(b => { b.onclick = () => { teil = b.dataset.a === 'name' ? ['name'] : [b.dataset.a, +b.dataset.i]; lesen(true); }; }); if (fokus) $('schema').querySelector('[aria-pressed=true]').focus();
    $('was').innerHTML = `<p class="meldung">${art === 'name' ? `<b>Tabellenname.</b> Die Tabelle ${code(T.name)} entsteht aus der Klasse <b>${KL[tab]}</b>. Jede Zeile beschreibt ein Objekt dieser Klasse.` : art === 'typ' ? `<b>Datentyp.</b> ${code(sp.typ)} bedeutet: In der Spalte ${code(sp.n)} steht in jeder Zeile ${TT(sp.typ)}. Andere Werte lehnt die Datenbank ab.` : sp.pk ? `<b>Primärschlüssel.</b> ${code(sp.n)} ist unterstrichen. Jeder Wert kommt nur einmal vor und kennzeichnet genau einen Datensatz. In der Klasse fehlt die Nummer, sie wurde für die Tabelle ergänzt.` : `<b>Spalte.</b> ${code(sp.n)} entsteht aus dem gleichnamigen Attribut der Klasse <b>${KL[tab]}</b>.`}</p>`;
    const attr = T.spalten.filter(s => !s.pk); $('ltab').innerHTML = `<div class="karten${art === 'name' ? ' an' : ''}">${C.klassenkarte({ n: KL[tab], attr: attr.map(s => ({ n: s.n, typ: JT(s.typ) })), meth: [] })}</div>${S.tabelle(T.spalten, zeilen, { titel: `${T.name} (erste ${zeilen.length} Zeilen)`, zelle: (z, k) => art !== 'name' && k === i ? 'hell' : '' })}`;
    if (art !== 'name' && !sp.pk) $('ltab').querySelectorAll('.kk ul:first-of-type li')[attr.indexOf(sp)].classList.add('neu');
  }

  // ---------- 2 Datentypen testen ----------
  let wert = 'plz', typ = 'INT'; const probiert = {};
  function typen(fokus) {
    const W = L.WERTE[wert], v = L.versuch(wert, typ); (probiert[wert] = probiert[wert] || new Set()).add(typ);
    $('werte').innerHTML = knoepfe(Object.entries(L.WERTE).map(([k, x]) => [k, x.t]), wert); $('typen').innerHTML = knoepfe(L.TYP.map(t => [t, t]), typ);
    $('werte').querySelectorAll('button').forEach(b => { b.onclick = () => { wert = b.dataset.k; typen('werte'); }; }); $('typen').querySelectorAll('button').forEach(b => { b.onclick = () => { typ = b.dataset.k; typen('typen'); }; }); if (fokus) $(fokus).querySelector('[aria-pressed=true]').focus();
    const zeig = x => x.f ? `<span class="nok">abgelehnt: ${esc(x.f)}</span>` : `<code>${esc(x.v)}</code>${x.neu ? ` <span class="nok">${esc(x.neu)}</span>` : ''}`, ha = (ok, t) => `<li class="${ok === null ? '' : ok ? 'ok' : 'nok'}"><span aria-hidden="true">${ok === null ? '–' : ok ? '✓' : '✗'}</span> ${t}</li>`;
    $('vers').innerHTML = `<div class="sq-w" tabindex="0" role="region" aria-label="Gespeicherte Werte"><table class="sq-t"><caption>${esc(W.t)} als ${typ}</caption><thead><tr><th scope="col">Eingabe</th><th scope="col">gespeichert</th></tr></thead><tbody>${v.zeilen.map(x => `<tr><td>${esc(x.e)}</td><td>${zeig(x)}</td></tr>`).join('')}</tbody></table></div>
      <p>Sortiert mit ORDER BY: ${v.sort.length ? v.sort.map(x => `<code>${esc(x.v)}</code>`).join(', ') : 'nichts gespeichert'}</p>
      <ul class="sl-pr">${ha(v.alle, v.alle ? 'Alle Werte werden gespeichert.' : 'Nicht alle Werte werden gespeichert.')}${ha(v.alle ? v.gleich : null, !v.alle ? 'Ob Werte verändert werden, spielt hier keine Rolle mehr.' : v.gleich ? 'Kein Wert wird verfälscht.' : 'Mindestens ein Wert wird verfälscht.')}${ha(!W.ordnung || !v.alle ? null : v.folge, !W.ordnung ? 'Die Reihenfolge ist hier nicht wichtig.' : !v.alle ? 'Die Reihenfolge ist unvollständig.' : v.folge ? 'Die Reihenfolge stimmt.' : 'Die Reihenfolge ist falsch.')}</ul>
      <p class="meldung ${v.gut ? 'ok' : v.geht ? '' : 'nok'}">${v.gut ? `<b>Passt.</b> ${W.fazit}` : v.geht ? `<b>Geht, aber es gibt etwas Besseres.</b> ${(W.auch || {})[typ] || 'Prüfe die anderen Datentypen.'}` : '<b>Ungeeignet.</b> Probiere einen anderen Datentyp.'}</p>`;
    const n = Object.entries(probiert).filter(([k, x]) => L.WERTE[k].gut.some(t => x.has(t))).length; $('stand').textContent = `Passender Datentyp gefunden: ${n} von ${Object.keys(L.WERTE).length}`;
  }

  // ---------- 3 Schema verbessern ----------
  let f = 0; const geloest = new Set();
  const lauf = (q, T) => S.fuehreAus(q, { [T.name]: T });
  function fall(fokus) {
    const x = L.FAELLE[f], fertig = geloest.has(f); $('faelle').innerHTML = knoepfe(L.FAELLE.map((y, i) => [String(i), `${i + 1} ${y.titel}${geloest.has(i) ? ' ✓' : ''}`]), String(f)); $('faelle').querySelectorAll('button').forEach(b => { b.onclick = () => { f = +b.dataset.k; fall(true); }; }); if (fokus) $('faelle').querySelector('[aria-pressed=true]').focus();
    const block = (T, q) => `<p>${S.schema(T)}</p>${S.tabelle(T.spalten, T.zeilen, { titel: T.name })}${S.html(q)}${S.ergebnis(lauf(q, T), 'Ergebnistabelle')}`;
    $('fall').innerHTML = `<h2>${x.titel}</h2><p><b>Wunsch:</b> ${x.wunsch}</p>${x.zusatz && fertig ? `<p>${x.zusatz}</p>` : ''}<div class="al-zwei"><div><h3>Bisheriges Schema</h3>${block(x.vorher, x.q)}<p class="meldung nok"><b>Problem:</b> ${x.problem}</p></div><div id="rechts"></div></div>`;
    const r = $('rechts'); if (fertig) { r.innerHTML = `<h3>Verbessertes Schema</h3>${block(x.nachher, x.q2)}<p class="meldung ok"><b>Merke:</b> ${x.regel}</p>${f + 1 < L.FAELLE.length ? '<div class="aktionen"><button class="btn" type="button" id="weiter">Nächstes Schema</button></div>' : ''}`; if ($('weiter')) $('weiter').onclick = () => { f++; fall(true); }; return; }
    const reihe = [0, 1, 2].map(i => (i + f) % 3); r.innerHTML = `<h3>Wie verbesserst du das Schema?</h3><div class="antworten">${reihe.map(i => `<button type="button" class="antwort" data-o="${i}">${x.optionen[i]}</button>`).join('')}</div><div id="omeld" aria-live="polite"></div>`;
    r.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => { if (+b.dataset.o === 0) { geloest.add(f); fall(); $('rechts').querySelector('h3').tabIndex = -1; $('rechts').querySelector('h3').focus(); } else { b.classList.add('nok'); $('omeld').innerHTML = `<p class="meldung nok">${x.warum[+b.dataset.o]}</p>`; } }; });
  }

  auftraege($('a1'), [
    { t: 'Woran erkennst du im Tabellenschema den Primärschlüssel?', typ: 'wahl', optionen: ['Er ist unterstrichen.', 'Er hat immer den Datentyp INT.', 'Er steht in Klammern.', 'Er steht ganz am Ende.'], richtig: 0, warum: ['', 'Auch ein Text wie eine Rahmennummer kann Primärschlüssel sein.', 'In den Klammern stehen alle Spalten.', 'Die Position spielt keine Rolle. Meist steht er vorn.'], erkl: 'Die Reihenfolge und der Datentyp sagen darüber nichts aus.' },
    { t: 'Eine neue Person tritt in den Verein ein. Was ändert sich?', typ: 'wahl', optionen: ['Die Tabelle bekommt eine Zeile mehr, das Schema bleibt gleich.', 'Das Schema bekommt eine Spalte mehr.', 'Das Schema und die Tabelle bleiben gleich.', 'Es entsteht eine zweite Tabelle.'], richtig: 0, warum: ['', 'Spalten beschreiben Eigenschaften, keine einzelnen Personen.', 'Die neue Person muss ja gespeichert werden.', 'Alle Mitglieder stehen in derselben Tabelle.'], erkl: 'Das Schema legt den Aufbau fest. Die Datensätze können sich jederzeit ändern.' }]);
  auftraege($('a2'), [
    { t: 'Sortiere die Punkte im Spiel als <code>VARCHAR(30)</code>. Warum steht 1000 vor 9?', typ: 'wahl', optionen: ['Texte werden Zeichen für Zeichen verglichen.', 'Die Datenbank sortiert Zahlen immer absteigend.', '1000 wurde beim Speichern verändert.', 'Lange Texte stehen immer vorn.'], richtig: 0, warum: ['', 'Als INT stimmt die Reihenfolge, probiere es aus.', 'Der gespeicherte Wert ist unverändert.', 'Es kommt auf das erste Zeichen an, nicht auf die Länge.'], erkl: 'Das Zeichen 1 kommt vor dem Zeichen 9. Der Rest spielt dann keine Rolle mehr.' },
    { t: 'Welche Frage hilft am besten bei der Wahl zwischen Zahl und Text?', typ: 'wahl', optionen: ['Will ich damit rechnen oder der Größe nach sortieren?', 'Besteht der Wert nur aus Ziffern?', 'Ist der Wert kürzer als 5 Zeichen?', 'Kommt der Wert mehrmals vor?'], richtig: 0, warum: ['', 'Eine Postleitzahl besteht nur aus Ziffern und ist trotzdem kein Zahlenwert.', 'Die Länge entscheidet nicht über Zahl oder Text.', 'Das ist beim Primärschlüssel wichtig, nicht beim Datentyp.'], erkl: 'Postleitzahlen und Telefonnummern bestehen aus Ziffern, sind aber Texte.' }]);
  LernLab.sl = { stand: () => ({ tab, teil, wert, typ, f, geloest: [...geloest] }) }; lesen(); typen(); fall(); reiter('reiter', () => {});
})();
