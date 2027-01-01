// Web-Labor: simulierte Webserver (Mensa, Schreibwaren-Shop, Werbenetz) und Mitlese-Ansichten. Läuft im Browser und in Node. Es wird nichts wirklich gesendet.
(() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // ---------- Webserver der Mensa: Dateien und ein Programm ----------
  const ESSEN = { Montag: 'Linsen mit Spätzle', Dienstag: 'Gemüsecurry mit Reis', Mittwoch: 'Kartoffelsuppe', Donnerstag: 'Lasagne', Freitag: 'Fischfilet mit Kartoffeln' };
  const BILD = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60">\n  <ellipse cx="60" cy="42" rx="44" ry="10" fill="#9fb4c8"/>\n  <path d="M28 36a32 24 0 0 1 64 0z" fill="#e9743a"/>\n  <circle cx="60" cy="11" r="4" fill="#5b4a12"/>\n</svg>';
  const DATEIEN = {
    '/index.html': '<h1>Mensa am Park</h1>\n<img src="/teller.svg" alt="Teller mit Haube">\n<p>Jeden Tag frisch gekocht.</p>\n<a href="/preise.html">Preise</a>',
    '/preise.html': '<h1>Preise</h1>\n<ul>\n  <li>Hauptgericht: 4,20 €</li>\n  <li>Salat: 1,80 €</li>\n</ul>\n<a href="/index.html">Startseite</a>', '/teller.svg': BILD };
  // Anfrage auf einen Pfad → {status, typ, inhalt, art: 'datei'|'programm'|'fehler', wie}
  function mensa(pfad) {
    const [p, f = ''] = pfad.split('?'), d = p === '/' ? '/index.html' : p; if (Object.hasOwn(DATEIEN, d)) return { status: '200 OK', typ: d.endsWith('.svg') ? 'image/svg+xml' : 'text/html', inhalt: DATEIEN[d], art: 'datei', wie: `Der Server liest die fertige Datei ${d.slice(1)} und schickt sie.` };
    if (d === '/speiseplan') { let tag = new URLSearchParams(f).get('tag') || ''; tag = Object.keys(ESSEN).find(t => t.toLowerCase() === tag.toLowerCase()); return { status: '200 OK', typ: 'text/html', inhalt: tag ? `<h1>${tag}</h1>\n<p>${ESSEN[tag]}</p>\n<a href="/index.html">Startseite</a>` : '<h1>Speiseplan</h1>\n<p>Für diesen Tag gibt es keinen Plan.</p>\n<a href="/index.html">Startseite</a>', art: 'programm', wie: `Ein Programm auf dem Server ${tag ? `sucht das Essen für ${tag} heraus` : 'findet den gewünschten Tag nicht'} und baut daraus eine neue Seite.` }; }
    return { status: '404 Not Found', typ: 'text/html', inhalt: '<h1>Fehler 404</h1>\n<p>Diese Seite gibt es hier nicht.</p>', art: 'fehler', wie: 'Der Server findet unter diesem Pfad nichts und meldet das mit der Nummer 404.' };
  }
  const anfrageText = (host, pfad, extra = []) => [`GET ${pfad} HTTP/1.1`, `Host: ${host}`, ...extra].join('\n'), antwortText = (a, extra = []) => [`HTTP/1.1 ${a.status}`, `Content-Type: ${a.typ}`, ...extra, '', a.inhalt].join('\n');
  // Adresse aus der Adressleiste in Host und Pfad zerlegen. Leerzeichen und Umlaute werden wie im echten Browser umgeschrieben
  function zerlege(adr) { const m = /^(?:https?:\/\/)?([^/?#\s]*)([^#]*)/i.exec(String(adr).trim()); let p = m[2] || '/'; if (!p.startsWith('/')) p = '/' + p; try { p = encodeURI(decodeURI(p)); } catch { p = encodeURI(p); } return { host: m[1].toLowerCase(), pfad: p }; }

  // ---------- Shop: Server mit Kundentabelle ----------
  // Z = {naechste, kunden: {nr: [Ware]}}. cookie: Nummer, die der Browser mitschickt, oder null
  const shopNeu = () => ({ naechste: 501, kunden: {} });
  function shop(Z, ware, cookie) { const bekannt = cookie !== null && Object.hasOwn(Z.kunden, cookie), nr = bekannt ? cookie : Z.naechste++; if (!bekannt) Z.kunden[nr] = []; if (ware) Z.kunden[nr].push(ware); return { nr, bekannt, korb: [...Z.kunden[nr]], setzt: bekannt ? null : nr }; }

  // ---------- Werbenetz ----------
  const SEITEN = [{ n: 'laufsport.example', t: 'Der richtige Laufschuh', w: 'Sport' }, { n: 'kochideen.example', t: 'Schnelle Nudelgerichte', w: 'Kochen' }, { n: 'bergtouren.example', t: 'Wandern im Allgäu', w: 'Sport' }, { n: 'pickelhilfe.example', t: 'Was hilft gegen Akne?', w: 'Gesundheit' }, { n: 'radladen.example', t: 'Gebrauchte Räder', w: 'Sport' }];
  const WERBUNG = { Sport: 'Turnschuhe, heute 20 % günstiger!', Kochen: 'Die Pfanne, die alles kann!', Gesundheit: 'Reine Haut in 7 Tagen!', '': 'Jetzt Lotterielose kaufen!' };
  const netzNeu = () => ({ naechste: 88001, profile: {} });
  function werbung(Z, seite, cookie) { const bekannt = cookie !== null && Object.hasOwn(Z.profile, cookie), nr = bekannt ? cookie : Z.naechste++, P = Z.profile[nr] = Z.profile[nr] || [], zahl = {}; P.push(seite); for (const s of P) { const w = SEITEN.find(x => x.n === s).w; zahl[w] = (zahl[w] || 0) + 1; } const top = P.length > 1 ? Object.keys(zahl).sort((a, b) => zahl[b] - zahl[a])[0] : ''; return { nr, bekannt, setzt: bekannt ? null : nr, anzeige: WERBUNG[top], thema: top }; }

  // ---------- Mitlesen ----------
  const ORTE = [['wlan', 'Betreiber des offenen WLANs'], ['provider', 'Provider'], ['server', 'Webserver des Forums']];
  // Was eine Stelle auf dem Weg erfährt: [Angabe, Wert, sichtbar]
  const sicht = (ort, tls, d) => { const auf = ort === 'server' || !tls; return [['Domain', d.host, true], ['Seite', d.pfad, auf], ['Benutzername', d.name, auf], ['Passwort', d.pw, auf], ['Antwort des Servers', `Hallo ${d.name}! Du hast 2 neue Nachrichten.`, auf]]; };
  // Nur zur Anschauung: gleich lange, unlesbare Zeichenfolge
  const unlesbar = t => Array.from({ length: Math.min(90, t.length) }, (_, i) => ((t.charCodeAt(i) * 73 + i * 151 + 29) % 256).toString(16).padStart(2, '0')).join(' ');

  // ---------- Aufgaben zu HTML. p bekommt ein Dokument ----------
  const HTML = { start: '<h1>Meine Seite</h1>\n<p>Hier entsteht etwas.</p>', aufgaben: [
    { t: 'Ändere die Überschrift. Sie soll den Namen deines Lieblingstiers enthalten.', tipp: 'Der Text zwischen <code>&lt;h1&gt;</code> und <code>&lt;/h1&gt;</code> ist die Überschrift.', p: d => { const h = d.querySelector('h1'); return !!h && h.textContent.trim() !== '' && !/^meine seite$/i.test(h.textContent.trim()); } },
    { t: 'Ergänze eine Liste mit mindestens drei Punkten.', tipp: 'Die Liste steht zwischen <code>&lt;ul&gt;</code> und <code>&lt;/ul&gt;</code>, jeder Punkt zwischen <code>&lt;li&gt;</code> und <code>&lt;/li&gt;</code>.', p: d => [...d.querySelectorAll('ul,ol')].some(l => [...l.children].filter(x => x.localName === 'li' && x.textContent.trim()).length >= 3) },
    { t: 'Hebe im Absatz ein Wort hervor.', tipp: 'Setze das Wort zwischen <code>&lt;strong&gt;</code> und <code>&lt;/strong&gt;</code>.', p: d => [...d.querySelectorAll('p strong,p b,p em')].some(x => x.textContent.trim()) },
    { t: 'Baue einen Link zur Seite preise.html der Mensa ein. Die Adresse ist http://www.mensa.example/preise.html.', tipp: 'So sieht ein Link aus: <code>&lt;a href="Adresse"&gt;Text&lt;/a&gt;</code>', p: d => [...d.querySelectorAll('a[href]')].some(a => /^https?:\/\/www\.mensa\.example\/preise\.html$/i.test(a.getAttribute('href').trim()) && a.textContent.trim()) }],
    loesung: '<h1>Der Igel</h1>\n<p>Igel sind <strong>nachts</strong> unterwegs.</p>\n<ul>\n  <li>Käfer</li>\n  <li>Regenwürmer</li>\n  <li>Schnecken</li>\n</ul>\n<a href="http://www.mensa.example/preise.html">Zu den Preisen</a>' };
  const D = { esc, ESSEN, DATEIEN, mensa, anfrageText, antwortText, zerlege, shopNeu, shop, SEITEN, netzNeu, werbung, ORTE, sicht, unlesbar, HTML }; const W = typeof window !== 'undefined' ? window : globalThis; (W.LernLab = W.LernLab || {}).web = D; if (typeof module !== 'undefined') module.exports = D;
})();
