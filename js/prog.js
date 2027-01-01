// Wahl der Programmiersprache auf allen Programmier-Seiten (Informatik 9 bis 11). Java ist die Voreinstellung, Python kommt über ?sprache=python in der Adresse.
// Es wird nichts im Browser gespeichert: Beim Wechsel lädt die Seite neu, der geteilte Link und der QR-Code enthalten die Sprache.
// LernLab.prog: .py (true bei Python) · .name · .J (Sprachbaustein: js/java.js oder js/python.js) · .q(java, opt) Quelltext in der gewählten Sprache · .w(java, python) wählt einen Text · .html(text, opt) überträgt <code>…</code>
//   · .auf(liste) dasselbe für Forschungsaufträge, py: {…} ersetzt einzelne Angaben · data-java an einem Element der Seite: <code>…</code> darin wird übertragen
//   · .aufgabe(t) Aufgabe einer Lern-App in der gewählten Sprache · .umfeld(rahmen) für die Vorschläge im Editor · .typ(t) Name eines Datentyps · .marke Platzhalter für die Antwort im Rahmen · .vorWechsel = () => Rückfrage | ''
// Läuft auch in Node: globalThis.LERNLAB_SPRACHE = 'python' vor dem Laden wählt dort die Sprache.
(() => {
  const B = typeof window !== 'undefined', G = B ? window : globalThis; if (!B) { require('./java.js'); require('./python.js'); require('./nach-python.js'); } const L = G.LernLab, N = L.nachPython;
  const py = (B ? new URLSearchParams(location.search).get('sprache') : G.LERNLAB_SPRACHE) === 'python', J = py ? L.python : L.java, merk = new Map();
  const q = (j, o) => { if (!py || j == null) return j; const s = JSON.stringify([j, o]); if (!merk.has(s)) merk.set(s, N(j, o)); return merk.get(s); };
  const P = { akt: py ? 'python' : 'java', py, name: py ? 'Python' : 'Java', J, q, w: (j, p) => py ? p : j, text: t => py ? N.text(t) : t, html: (t, o) => py ? N.html(t, o) : t, auf: (l, o) => py ? l.map(a => ({ ...Object.fromEntries(Object.entries(a).map(([k, v]) => [k, typeof v === 'string' && k !== 'typ' ? N.html(v, o) : Array.isArray(v) ? v.map(x => typeof x === 'string' ? N.html(x, o) : x) : v])), ...a.py })) : l, kurz: (t, o) => py ? N.kurz(t, o) : t, aufgabe: t => py ? N.aufgabe(t) : N.nurJava(t), typ: t => py ? L.python.typname(t) : t, marke: py ? '#ANTWORT' : '//ANTWORT', vorWechsel: null,
    // Projektdatei: Quelltexte {name: text} in der Sprache „sprache“ für die gewählte Sprache vorbereiten → {dateien, hinweis?} oder {fehler}. Java wird nach Python übertragen, umgekehrt geht es nicht.
    projekt(dateien, sprache, namen = Object.keys(dateien)) {
      if ((sprache === 'python') === py) return { dateien }; if (!py) return { fehler: 'Dieses Projekt ist in Python geschrieben. Wähle oben Python und lade die Datei dann noch einmal.' };
      try { const umfeld = namen.map(n => dateien[n]).join('\n'); return { dateien: { ...dateien, ...Object.fromEntries(namen.map(n => [n, N(dateien[n], { umfeld })])) }, hinweis: 'Das Projekt war in Java geschrieben und wurde nach Python übertragen.' }; } catch (e) { if (!(e instanceof J.JavaFehler)) throw e; return { fehler: 'Dieses Projekt ist in Java geschrieben und lässt sich noch nicht übertragen, weil der Quelltext Fehler enthält. Wähle oben Java, behebe die Fehler und speichere es neu.' }; }
    },
    wechselFrage: 'Beim Wechsel der Programmiersprache beginnt die Seite neu, ungespeicherte Änderungen gehen verloren. ' + (py ? 'Ein Python-Projekt lässt sich nicht nach Java übertragen.' : 'Speichere dein Projekt vorher als Datei. Wenn du sie danach lädst, wird sie nach Python übertragen.') + ' Trotzdem jetzt wechseln?',
    umfeld(rahmen) { const m = /^([ \t]*)#ANTWORT.*$/m.exec(rahmen || ''); if (!py || !m) { const [davor, danach] = (rahmen || P.marke).split(P.marke); return { davor, danach: danach || '' }; } return { davor: rahmen.slice(0, m.index), ein: m[1], danach: rahmen.slice(m.index + m[0].length) }; } };
  L.prog = P; if (!B) { module.exports = P; return; }

  if (py) document.querySelectorAll('[data-java] code').forEach(c => { if (!c.closest('pre')) c.textContent = N.kurz(c.textContent); });

  // ---------- Umschalter und Links ----------
  document.documentElement.dataset.prog = P.akt; let offen = false; document.addEventListener('input', e => { if (e.target.closest('textarea, #quiz')) offen = true; });
  const ziel = s => { const u = new URL(location.href); if (s === 'python') u.searchParams.set('sprache', 'python'); else u.searchParams.delete('sprache'); return u.href; };
  const APPS = /\/(simulationen\/(9\/(variablen-labor|algorithmen-labor|klassen-werkstatt|vererbungs-labor)|10\/(feld-labor|objekt-labor))|lernapps\/(9\/(programmieren-ueben|monster-arena)|10\/(objekte-verbinden|felder-und-objekte-ueben|arena-liga|projektwerkstatt|testfaelle-finden)|11\/(routenplaner|graphen-ueben|geheimagentur|verschluesselung-ueben|fahrplanauskunft|netzwerke-ueben|pokemon-erkenner|ki-ueben|ziffernerkenner|geheime-bilder|suchmaschine|rsa-schluessel|geruechtekueche)))\/(index\.html)?$/;
  const kopf = document.querySelector('.app-head'); if (kopf) {
    const d = document.createElement('div'); d.className = 'sprachwahl'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Programmiersprache'); d.innerHTML = ['java', 'python'].map(s => `<a href="${ziel(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}" data-sprache="${s}"${s === P.akt ? ' aria-current="true"' : ''}>${s === 'java' ? 'Java' : 'Python'}</a>`).join(''); kopf.append(d);
    d.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; if (a.dataset.sprache === P.akt) return e.preventDefault(); a.href = ziel(a.dataset.sprache); if (e.ctrlKey || e.metaKey || e.shiftKey) return; const f = P.vorWechsel ? P.vorWechsel() : offen ? 'Beim Wechsel der Programmiersprache beginnt die Seite neu. Deine Eingaben gehen dabei verloren. Trotzdem wechseln?' : ''; if (f && !confirm(f)) return e.preventDefault(); P.wechselt = true; });
  }
  // Links zu anderen Programmier-Seiten behalten die Sprache
  if (py) for (const art of ['click', 'auxclick', 'contextmenu']) document.addEventListener(art, e => { const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.dataset.sprache || a.origin !== location.origin || !APPS.test(a.pathname)) return; const u = new URL(a.href); u.searchParams.set('sprache', 'python'); a.href = u.href; }, true);
})();
