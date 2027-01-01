// Paket-Labor: Netz, Schichten, Abschnitte der Reise und Ablauf der gesicherten Übertragung. Läuft im Browser und in Node.
(() => {
  const W = typeof window !== 'undefined' ? window : globalThis, X = (W.LernLab && W.LernLab.netz) || require('../../../js/netz.js');
  const NETZ = X.bau([['pc', 'Mia', 70, 62, { ip: '192.168.1.23', gw: '192.168.1.1', dns: '198.51.100.53' }], ['router', 'Heimrouter', 195, 62], ['router', 'Provider', 335, 62], ['router', 'Router Ulm', 475, 62], ['server', 'Webserver', 600, 62, { ip: '203.0.113.80', gw: '203.0.113.1', titel: 'Mensa', text: 'Heute: Spätzle' }], ['dns', 'DNS-Server', 335, 205, { ip: '198.51.100.53', gw: '198.51.100.1', namen: [['www.mensa.example', '203.0.113.80']] }]],
    [['Mia', 'Heimrouter', '', '192.168.1.1'], ['Heimrouter', 'Provider', '10.0.1.2', '10.0.1.1'], ['Provider', 'Router Ulm', '10.0.2.1', '10.0.2.2'], ['Router Ulm', 'Webserver', '203.0.113.1', ''], ['Provider', 'DNS-Server', '198.51.100.1', '']]), id = n => NETZ.g.find(g => g.n === n).id, MIA = id('Mia'), WEB = id('Webserver'), DNS = id('DNS-Server'), name = i => X.G(NETZ, i).n;

  // ---------- Schichten ----------
  const PROGRAMM = { web: { n: 'Webseite aufrufen', prot: 'HTTP', port: 80, dienst: 'Webserver', zeilen: ['GET /speiseplan.html HTTP/1.1', 'Host: www.mensa.example'], lies: 'Der Webserver liest: Jemand möchte die Seite speiseplan.html.' }, mail: { n: 'E-Mail senden', prot: 'SMTP', port: 25, dienst: 'E-Mail-Server', zeilen: ['MAIL FROM: mia@post.example', 'RCPT TO: kueche@mensa.example'], lies: 'Der E-Mail-Server liest: Mia möchte eine Nachricht an die Küche schicken.' } };
  const LEITUNG = { wlan: { n: 'WLAN', wie: 'als Funkwellen' }, kabel: { n: 'Netzwerkkabel', wie: 'als elektrische Signale' } };
  const SCHICHTEN = [
    { n: 'Anwendungsschicht', frage: 'Was wollen die Programme voneinander?', prot: 'HTTP, SMTP, DNS' }, { n: 'Transportschicht', frage: 'Für welches Programm ist es? Ist alles angekommen?', prot: 'TCP, UDP' },
    { n: 'Vermittlungsschicht', frage: 'Wie kommt das Paket in das richtige Netz?', prot: 'IP' }, { n: 'Netzzugangsschicht', frage: 'Wie kommt es zum nächsten Gerät?', prot: 'Ethernet, WLAN' }];
  const A = X.sende(NETZ, MIA, '203.0.113.80').teile, letzter = A[A.length - 1];
  // Acht Schritte: viermal einpacken bei Mia, viermal auspacken beim Server. huelle: wie viele Schichten das Paket gerade hat
  const schritte = (p, l) => { const P = PROGRAMM[p], L = LEITUNG[l]; return [
    { s: 0, bei: 0, huelle: 1, t: `Das Programm formuliert seine Nachricht so, wie es das Protokoll <b>${P.prot}</b> vorschreibt. Wie die Nachricht zum Ziel kommt, ist ihm egal.` },
    { s: 1, bei: 0, huelle: 2, t: `<b>TCP</b> ergänzt die Ports und eine laufende Nummer. Port ${P.port} gehört zum ${P.dienst}. Der Port 51724 gehört auf Mias Laptop zu dem Programm, das auf die Antwort wartet.` },
    { s: 2, bei: 0, huelle: 3, t: 'Die Vermittlungsschicht schreibt die <b>IP-Adressen</b> von Absender und Empfänger dazu. Sie gelten für die ganze Strecke.' },
    { s: 3, bei: 0, huelle: 4, t: `Die Netzzugangsschicht ergänzt die <b>MAC-Adressen</b> für den ersten Abschnitt: von Mias Laptop zum Heimrouter. Dann geht das Paket ${L.wie} auf die Reise.` },
    { s: 3, bei: 1, huelle: 4, t: 'Nach mehreren Stationen kommt das Paket beim Server an. Die MAC-Adressen gehören jetzt zum letzten Abschnitt. Die Netzzugangsschicht prüft sie und entfernt sie.' },
    { s: 2, bei: 1, huelle: 3, t: 'Die Vermittlungsschicht erkennt: Die Ziel-IP-Adresse ist die eigene. Das Paket ist am Ziel, sie gibt den Inhalt nach oben weiter.' },
    { s: 1, bei: 1, huelle: 2, t: `Die Transportschicht prüft die laufende Nummer und schickt eine Quittung. Am Port ${P.port} erkennt sie, dass der ${P.dienst} zuständig ist.` },
    { s: 0, bei: 1, huelle: 1, t: `${P.lies} Davon, wie das Paket hierherkam, merkt das Programm nichts.` }]; };
  // Zusätze der Schichten, von innen nach außen
  const huellen = (p, bei) => { const P = PROGRAMM[p], t = bei ? letzter : A[0]; return [{ n: P.prot, z: P.zeilen }, { n: 'TCP', z: ['von Port 51724', `an Port ${P.port}`, 'Nummer 1'] }, { n: 'IP', z: ['von 192.168.1.23', 'an 203.0.113.80'] }, { n: 'MAC', z: [`von ${t.macVon}`, `an ${t.macZu}`] }]; };

  // ---------- Reise: DNS-Frage, DNS-Antwort, Anfrage, Antwort ----------
  const TEILE = [{ n: 'DNS-Anfrage', von: MIA, nach: DNS, was: 'Welche IP-Adresse hat www.mensa.example?', p: [50311, 53] }, { n: 'DNS-Antwort', von: DNS, nach: MIA, was: 'www.mensa.example hat die Adresse 203.0.113.80.', p: [53, 50311] }, { n: 'Anfrage', von: MIA, nach: WEB, was: 'GET /speiseplan.html', p: [51724, 80] }, { n: 'Antwort', von: WEB, nach: MIA, was: 'Die Seite speiseplan.html', p: [80, 51724] }];
  const REISE = TEILE.flatMap((t, i) => { const ip = x => X.G(NETZ, x).ip, r = X.sende(NETZ, t.von, ip(t.nach)); if (!r.ok) throw new Error(r.fehler.warum); return r.teile.map((a, k) => ({ teil: i, n: t.n, was: t.was, von: a.von, zu: a.zu, kabel: a.kabel, macVon: a.macVon, macZu: a.macZu, ipVon: ip(t.von), ipZu: ip(t.nach), pVon: t.p[0], pZu: t.p[1], erst: !k, letzt: k === r.teile.length - 1 })); });

  // ---------- Gesicherte Übertragung ----------
  // U: {n, da: [Nummern in Ankunftsreihenfolge], quitt: Set, gesendet, runde}. los: Zustand je gesendetem Paket: 'ok' | 'paket' (Paket verloren) | 'quittung' (nur die Quittung verloren)
  const uebertragung = (n, sicher) => ({ n, sicher, da: [], quitt: [], gesendet: 0, doppelt: 0, runde: 0 });
  const offen = U => Array.from({ length: U.n }, (_, i) => i + 1).filter(i => !U.quitt.includes(i));
  function sendeRunde(U, los, misch) { const jetzt = offen(U), an = misch(jetzt.filter(i => los[i] !== 'paket')); U.gesendet += jetzt.length; U.runde++; const neu = an.filter(i => !U.da.includes(i)), doppelt = an.filter(i => U.da.includes(i)); U.doppelt += doppelt.length; U.da.push(...neu); if (U.sicher) U.quitt.push(...an.filter(i => los[i] !== 'quittung')); return { gesendet: jetzt, an, neu, doppelt, weg: jetzt.filter(i => los[i] === 'paket'), stumm: U.sicher ? an.filter(i => los[i] === 'quittung') : [] }; }
  const fertig = U => U.sicher ? !offen(U).length : U.runde > 0;

  // ---------- Ports ----------
  const DIENSTE = [[80, 'Webserver (HTTP)'], [443, 'Webserver, verschlüsselt (HTTPS)'], [25, 'E-Mail-Server'], [53, 'DNS-Server']];
  const P = { NETZ, MIA, WEB, DNS, name, PROGRAMM, LEITUNG, SCHICHTEN, schritte, huellen, TEILE, REISE, uebertragung, offen, sendeRunde, fertig, DIENSTE }; (W.LernLab = W.LernLab || {}).paket = P; if (typeof module !== 'undefined') module.exports = P;
})();
