// Rechnernetze (Informatik 11): Modell, Paketwege, DNS, Webseitenaufruf und Zeichnung. Läuft im Browser und in Node.
// Netz N = {g: [Gerät], k: [Kabel], nr}. Gerät {id, art: 'pc'|'server'|'dns'|'switch'|'router', n, x, y, aus?, ip, gw, dns, titel, text, namen: [[Domain, IP]]}. Kabel {id, a, b, ia, ib}: ia und ib sind die IP-Adressen an Router-Anschlüssen.
// Vereinfachungen: Die ersten drei Zahlen der IP-Adresse benennen das Netz. Router tauschen ihre Wege von selbst aus (kürzester Weg). Es gibt keine Adressumsetzung zwischen Heimnetz und Internet.
//   bau(geräte, kabel) Kurzschreibweise · sende(N, id, ip) ein Paket → {ok, teile, fehler} · hinUndZurueck(N, id, ip) · frage(N, id, domain) DNS · rufe(N, id, adresse) Webseite → {ok, schritte, seite, fehler} · svg(N, o)
(() => {
  const ART = { pc: { n: 'Computer', kurz: 'PC', max: 1 }, switch: { n: 'Switch', kurz: 'Switch', max: 8 }, router: { n: 'Router', kurz: 'Router', max: 4 }, server: { n: 'Webserver', kurz: 'Web', max: 1 }, dns: { n: 'DNS-Server', kurz: 'DNS', max: 1 } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), kopie = N => JSON.parse(JSON.stringify(N));
  const ipOk = s => /^(0|[1-9]\d{0,2})(\.(0|[1-9]\d{0,2})){3}$/.test(s || '') && s.split('.').every(z => +z <= 255), netz = ip => ip.split('.').slice(0, 3).join('.'), domainOk = s => /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(s || '') && !/^[\d.]+$/.test(s);
  // Gültig für ein einzelnes Gerät: letzte Zahl 1 bis 254
  const geraetIp = s => ipOk(s) && +s.split('.')[3] > 0 && +s.split('.')[3] < 255;
  const G = (N, id) => N.g.find(g => g.id === id), kabelVon = (N, id) => N.k.filter(k => k.a === id || k.b === id), ende = (k, id) => k.a === id ? k.b : k.a, kIp = (k, id) => k.a === id ? k.ia : k.ib, setzeKIp = (k, id, ip) => { if (k.a === id) k.ia = ip; else k.ib = ip; };
  const hex = n => n.toString(16).toUpperCase().padStart(2, '0'), HERSTELLER = { pc: '3C:52:82', server: 'A0:36:9F', dns: 'A0:36:9F', router: 'E8:DF:70', switch: '00:1B:54' };
  // Jeder Netzwerkanschluss hat eine eigene MAC-Adresse, ein Router also mehrere
  const mac = (N, id, k) => { const g = G(N, id), nr = +/\d+$/.exec(id)[0]; return `${HERSTELLER[g.art]}:${hex(nr * 37 % 256)}:${hex(nr * 91 % 256)}:${hex(g.art === 'router' && k ? +/\d+$/.exec(k.id)[0] : 1)}`; };

  const leer = () => ({ g: [], k: [], nr: 0 });
  function neu(N, art, n, x, y, o = {}) { const g = { id: art + ++N.nr, art, n, x, y, ...(art === 'switch' || art === 'router' ? {} : { ip: '', gw: '', dns: '' }), ...(art === 'server' ? { titel: 'Meine Webseite', text: 'Herzlich willkommen!' } : art === 'dns' ? { namen: [] } : {}), ...o }; N.g.push(g); return g; }
  const verbinde = (N, a, b, ia = '', ib = '') => { const k = { id: 'k' + ++N.nr, a, b, ia, ib }; N.k.push(k); return k; };
  function bau(ge, ka) { const N = leer(), id = {}; for (const [art, n, x, y, o] of ge) id[n] = neu(N, art, n, x, y, o).id; for (const [a, b, ia, ib] of ka) { if (!id[a] || !id[b]) throw new Error(`Gerät fehlt: ${a}, ${b}`); verbinde(N, id[a], id[b], ia, ib); } return N; }

  // ---------- Ein Netz aus Kabeln und Switches ----------
  // Alle Anschlüsse, die Gerät id über Kabel k ohne Router erreicht: [{g, k, ip, kabel: [Ids], ueber: [Geräte-Ids]}]
  function lan(N, id, k) {
    const aus = [], da = new Set([id]), q = [[id, k, [], []]]; while (q.length) {
      const [von, ka, kabel, ueber] = q.shift(), z = G(N, ende(ka, von)), kk = [...kabel, ka.id]; if (z.art === 'switch') { if (z.aus || da.has(z.id)) continue; da.add(z.id); for (const w of kabelVon(N, z.id)) if (w !== ka) q.push([z.id, w, kk, [...ueber, z.id]]); }
      else if (!z.aus && !(z.id === id && ka === k)) aus.push({ g: z, k: ka, ip: z.art === 'router' ? kIp(ka, z.id) : z.ip, kabel: kk, ueber }); } return aus;
  }
  // Kürzester Weg von Router r zu einem Netz: nächste IP-Adresse oder null
  function route(N, r, ziel) {
    const da = new Set([r.id]), q = [[r, null]]; while (q.length) { const [x, erst] = q.shift(); for (const k of kabelVon(N, x.id)) { const ip = kIp(k, x.id); if (!geraetIp(ip)) continue; for (const s of lan(N, x.id, k)) { if (s.g.art !== 'router' || da.has(s.g.id) || !geraetIp(s.ip) || netz(s.ip) !== netz(ip)) continue; da.add(s.g.id); const e = erst || { ip: s.ip, k }; if (kabelVon(N, s.g.id).some(w => geraetIp(kIp(w, s.g.id)) && netz(kIp(w, s.g.id)) === ziel)) return e; q.push([s.g, e]); } } } return null;
  }

  // ---------- Ein Paket verschicken ----------
  // teile: Abschnitte von Anschluss zu Anschluss {von, zu, macVon, macZu, kabel, ueber}. fehler: {g: Gerät, wo, warum}
  function sende(N, id, ziel) {
    let g = G(N, id); const teile = [], fehler = (warum, x = g) => ({ ok: false, teile, fehler: { g: x.id, wo: teile.length ? `Das Paket kam bis ${x.n}.` : `Das Paket hat ${x.n} nicht verlassen.`, warum } });
    if (g.aus) return fehler(`${g.n} ist ausgeschaltet.`); if (!ipOk(ziel)) return fehler(`„${ziel || ''}“ ist keine gültige IP-Adresse. Sie besteht aus vier Zahlen von 0 bis 255, getrennt durch Punkte.`);
    if (!geraetIp(g.ip)) return fehler(g.ip ? `Die IP-Adresse ${g.ip} ist für ein Gerät nicht gültig.` : `${g.n} hat keine IP-Adresse.`); if (g.ip === ziel) return { ok: true, teile, ziel: g.id };
    for (let n = 0; n < 24; n++) {
      let k, hop; if (g.art === 'router') {
        const an = kabelVon(N, g.id).filter(w => geraetIp(kIp(w, g.id))); if (an.some(w => kIp(w, g.id) === ziel)) return { ok: true, teile, ziel: g.id }; const dir = an.filter(w => netz(kIp(w, g.id)) === netz(ziel)); k = dir.find(w => lan(N, g.id, w).some(s => s.ip === ziel)) || dir[0]; hop = ziel;
        if (!k) { const r = route(N, g, netz(ziel)); if (!r) return fehler(`${g.n} kennt keinen Weg in das Netz ${netz(ziel)}.`); k = r.k; hop = r.ip; }
      } else {
        if (n) return fehler(`${g.n} ist kein Router. Nur Router leiten Pakete in andere Netze weiter.`); k = kabelVon(N, g.id)[0]; if (!k) return fehler(`${g.n} ist mit keinem Kabel angeschlossen.`);
        if (netz(g.ip) === netz(ziel)) hop = ziel; else if (!g.gw) return fehler(`Die Adresse ${ziel} liegt in einem anderen Netz. Bei ${g.n} ist kein Standard-Router eingetragen.`); else if (!geraetIp(g.gw)) return fehler(`Der Standard-Router „${g.gw}“ ist keine gültige IP-Adresse.`); else if (netz(g.gw) !== netz(g.ip)) return fehler(`${g.n} gehört zum Netz ${netz(g.ip)}, der eingetragene Standard-Router ${g.gw} aber nicht.`); else hop = g.gw;
      }
      const alle = lan(N, g.id, k), da = alle.filter(s => s.ip === hop), eigen = g.art === 'router' ? kIp(k, g.id) : g.ip; if (!da.length) return fehler(`Im Netz von ${g.n} antwortet niemand auf die Adresse ${hop}${hop === ziel ? '' : g.art === 'router' ? ' des nächsten Routers' : ' des Standard-Routers'}.`);
      if (da.length > 1) return fehler(`Die Adresse ${hop} ist doppelt vergeben: ${da.map(s => s.g.n).join(' und ')}.`); const dopp = alle.find(s => s.ip === eigen); if (dopp) return fehler(`Die Adresse ${eigen} ist doppelt vergeben: ${g.n} und ${dopp.g.n}.`);
      const s = da[0]; teile.push({ von: g.id, zu: s.g.id, macVon: mac(N, g.id, k), macZu: mac(N, s.g.id, s.k), kabel: s.kabel, ueber: s.ueber }); g = s.g; if (g.art !== 'router' && g.ip === ziel) return { ok: true, teile, ziel: g.id };
    } return fehler('Das Paket war zu lange unterwegs.');
  }
  function hinUndZurueck(N, id, ziel) { const hin = sende(N, id, ziel); if (!hin.ok) return { ok: false, hin, fehler: hin.fehler }; const z = G(N, hin.ziel), rueck = z.art === 'router' || z.id === id ? { ok: true, teile: [...hin.teile].reverse().map(t => ({ von: t.zu, zu: t.von, macVon: t.macZu, macZu: t.macVon, kabel: [...t.kabel].reverse(), ueber: [...t.ueber].reverse() })) } : sende(N, z.id, G(N, id).ip); return rueck.ok ? { ok: true, hin, rueck, ziel: z.id } : { ok: false, hin, rueck, ziel: z.id, fehler: { ...rueck.fehler, wo: `Die Anfrage kam bei ${z.n} an, aber die Antwort fand nicht zurück. ` + rueck.fehler.wo } }; }

  // ---------- DNS und Webseite ----------
  function frage(N, id, name) {
    const g = G(N, id), d = String(name).toLowerCase(); if (!g.dns) return { ok: false, fehler: { g: id, wo: `${g.n} kann die Domain ${d} nicht in eine IP-Adresse umwandeln.`, warum: 'Es ist kein DNS-Server eingetragen.' } }; const w = hinUndZurueck(N, id, g.dns); if (!w.ok) return { ok: false, w, fehler: { ...w.fehler, wo: 'Der DNS-Server war nicht erreichbar. ' + w.fehler.wo } };
    const s = G(N, w.ziel); if (s.art !== 'dns') return { ok: false, w, fehler: { g: s.id, wo: `${s.n} beantwortet keine DNS-Anfragen.`, warum: `Unter der Adresse ${g.dns} läuft kein DNS-Server.` } }; const e = s.namen.find(x => x[0].toLowerCase() === d); return e ? { ok: true, w, ip: e[1] } : { ok: false, w, fehler: { g: s.id, wo: `${s.n} kennt die Domain ${d} nicht.`, warum: `In der Tabelle des DNS-Servers fehlt ein Eintrag für ${d}.` } };
  }
  function rufe(N, id, adresse) {
    const a = String(adresse).trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, ''), schritte = []; let ip = a; if (!a) return { ok: false, schritte, fehler: { g: id, wo: 'Es wurde keine Adresse eingegeben.', warum: 'Gib eine IP-Adresse oder eine Domain ein.' } };
    if (!/^[\d.]+$/.test(a)) { const f = frage(N, id, a); schritte.push({ art: 'dns', t: f.ok ? `Der DNS-Server antwortet: ${a.toLowerCase()} hat die IP-Adresse ${f.ip}.` : f.fehler.wo, w: f.w, ok: f.ok }); if (!f.ok) return { ok: false, schritte, fehler: f.fehler }; ip = f.ip; }
    const w = hinUndZurueck(N, id, ip); if (!w.ok) { schritte.push({ art: 'web', t: w.fehler.wo, w, ok: false }); return { ok: false, schritte, ip, fehler: w.fehler }; } const s = G(N, w.ziel);
    if (s.art !== 'server') { const fehler = { g: s.id, wo: `${s.n} liefert keine Webseite.`, warum: `Unter der Adresse ${ip} läuft kein Webserver.` }; schritte.push({ art: 'web', t: fehler.wo, w, ok: false }); return { ok: false, schritte, ip, fehler }; } schritte.push({ art: 'web', t: `${s.n} schickt die Webseite.`, w, ok: true }); return { ok: true, schritte, ip, server: s.id, seite: { titel: s.titel, text: s.text } };
  }

  // ---------- Zeichnung ----------
  const BILD = { pc: '<rect x="-25" y="-21" width="50" height="33" rx="4"/><path d="M-9 20H9M0 12V20"/><path class="d" d="M-17 -12H6M-17 -4H-2"/>', server: '<rect x="-18" y="-24" width="36" height="46" rx="4"/><path d="M-18 -9H18M-18 7H18"/><path class="d" d="M-10 -17H0M-10 -1H0M-10 14H0"/><circle class="p" cx="10" cy="-17" r="2.4"/><circle class="p" cx="10" cy="-1" r="2.4"/><circle class="p" cx="10" cy="14" r="2.4"/>', dns: '<path d="M0 -17C-8 -23 -20 -22 -25 -19V17C-20 14 -8 14 0 20C8 14 20 14 25 17V-19C20 -22 8 -23 0 -17Z"/><path d="M0 -17V20"/><path class="d" d="M-18 -9H-7M-18 -1H-7M7 -9H18M7 -1H18"/>', switch: '<rect x="-29" y="-14" width="58" height="28" rx="5"/><path class="d" d="M-19 -5H13M8 -9L13 -5L8 -1M19 5H-13M-8 1L-13 5L-8 9"/>', router: '<rect x="-28" y="-4" width="56" height="25" rx="6"/><path d="M-16 -4V-24M16 -4V-24"/><path class="d" d="M-5 -13A8 8 0 0 1 5 -13M-10 -19A15 15 0 0 1 10 -19"/><circle class="p" cx="-15" cy="9" r="2.6"/><circle class="p" cx="-5" cy="9" r="2.6"/><path class="d" d="M6 9H18"/>' };
  // o: {b, h, wahl: Id, von: Id, an: Set der Kabel-Ids, fehler: Geräte-Id, kl: {Id: Klasse}, knopf: true, ohneIp, unten: {Id: Text}}
  function svg(N, o = {}) {
    const b = o.b || 620, h = o.h || 420, an = new Set(o.an || []), kn = o.knopf ? ' tabindex="0" role="button"' : '', rand = (x, t) => { const r = t.length * 5.2 + 3; return Math.round(Math.max(0, r - x) + Math.min(0, b - r - x)); }; // Beschriftung nicht über den Rand ragen lassen
    const ka = N.k.map(k => { const a = G(N, k.a), z = G(N, k.b), l = Math.hypot(z.x - a.x, z.y - a.y) || 1, ux = (z.x - a.x) / l, uy = (z.y - a.y) / l, sch = (g, ip, s) => g.art === 'router' && !o.ohneIp && l > 110 ? `<text class="nz-ki" x="${(g.x + s * ux * Math.min(74, l / 2)).toFixed(0)}" y="${(g.y + s * uy * Math.min(50, l / 2) - 5).toFixed(0)}">${ip ? '.' + esc(ip.split('.')[3] || '?') : '?'}</text>` : ''; return `<g class="nz-k${an.has(k.id) ? ' an' : ''}${o.wahl === k.id ? ' wahl' : ''}" data-k="${k.id}"${kn ? `${kn} aria-label="Kabel zwischen ${esc(a.n)} und ${esc(z.n)}"` : ''}><path class="tr" d="M${a.x} ${a.y}L${z.x} ${z.y}"/><path d="M${a.x} ${a.y}L${z.x} ${z.y}"/>${sch(a, k.ia, 1)}${sch(z, k.ib, -1)}</g>`; }).join('');
    const ge = N.g.map(g => { const u = o.unten && o.unten[g.id] !== undefined ? o.unten[g.id] : o.ohneIp ? '' : g.ip !== undefined ? g.ip || 'ohne IP' : ''; return `<g class="nz-g ${g.art}${g.aus ? ' aus' : ''}${o.wahl === g.id ? ' wahl' : ''}${o.von === g.id ? ' von' : ''}${o.fehler === g.id ? ' nok' : ''}${o.kl && o.kl[g.id] ? ' ' + o.kl[g.id] : ''}" data-g="${g.id}" transform="translate(${g.x} ${g.y})"${kn ? `${kn} aria-label="${esc(ART[g.art].n)} ${esc(g.n)}${g.ip ? ', ' + esc(g.ip) : ''}${g.aus ? ', ausgeschaltet' : ''}"` : ''}><rect class="hg" x="-36" y="-31" width="72" height="60" rx="12"/><g class="bi">${BILD[g.art]}</g><text class="nz-n" y="44">${esc(g.n)}</text>${u ? `<text class="nz-ip" x="${rand(g.x, u)}" y="60">${esc(u)}</text>` : ''}${g.aus ? '<path class="x" d="M-22 -22L22 22M22 -22L-22 22"/>' : ''}</g>`; }).join('');
    return `<svg class="nz" viewBox="0 0 ${b} ${h}" role="${o.knopf ? 'group' : 'img'}" aria-label="${esc(o.titel || 'Netzwerk mit ' + N.g.map(g => g.n).join(', '))}">${ka}${ge}<g class="nz-pk" hidden><rect x="-13" y="-9" width="26" height="18" rx="3"/><path d="M-13 -7L0 3L13 -7"/></g></svg>`;
  }
  // Weg eines Pakets als Folge von Punkten, auch durch Switches
  const punkte = (N, teile) => teile.flatMap((t, i) => [...(i ? [] : [t.von]), ...t.ueber, t.zu]).map(id => { const g = G(N, id); return [g.x, g.y, id]; });
  const kabelAus = teile => teile.flatMap(t => t.kabel);

  // Eigenes Netz aus einer Datei: nur gültige Angaben übernehmen, sonst null
  function lies(d) {
    try { const t = (s, n) => typeof s === 'string' ? s.slice(0, n) : '', N = { g: [], k: [], nr: 0 }; if (!Array.isArray(d.g) || !Array.isArray(d.k) || d.g.length > 24 || d.k.length > 60) return null;
      for (const g of d.g) { if (!Object.hasOwn(ART, g.art) || g.id !== g.art + Number(String(g.id).replace(/^\D+/, '')) || G(N, g.id) || !Number.isFinite(g.x) || !Number.isFinite(g.y)) return null; const o = { id: g.id, art: g.art, n: t(g.n, 16) || ART[g.art].n, x: g.x, y: g.y }; if (g.aus === true) o.aus = true; if (g.art !== 'switch' && g.art !== 'router') Object.assign(o, { ip: t(g.ip, 15), gw: t(g.gw, 15), dns: t(g.dns, 15) }); if (g.art === 'server') Object.assign(o, { titel: t(g.titel, 60), text: t(g.text, 400) }); if (g.art === 'dns') o.namen = (Array.isArray(g.namen) ? g.namen : []).slice(0, 20).map(e => [t(e[0], 60), t(e[1], 15)]); N.g.push(o); N.nr = Math.max(N.nr, +/\d+$/.exec(g.id)[0]); }
      for (const k of d.k) { if (!/^k\d{1,6}$/.test(k.id) || N.k.some(x => x.id === k.id) || k.a === k.b || !G(N, k.a) || !G(N, k.b)) return null; N.k.push({ id: k.id, a: k.a, b: k.b, ia: t(k.ia, 15), ib: t(k.ib, 15) }); N.nr = Math.max(N.nr, +k.id.slice(1)); } if (N.g.some(g => kabelVon(N, g.id).length > ART[g.art].max)) return null; return N;
    } catch { return null; }
  }

  const X = { ART, esc, kopie, ipOk, geraetIp, netz, domainOk, G, kabelVon, ende, kIp, setzeKIp, mac, leer, neu, verbinde, bau, lan, route, sende, hinUndZurueck, frage, rufe, svg, punkte, kabelAus, lies };
  const W = typeof window !== 'undefined' ? window : globalThis; (W.LernLab = W.LernLab || {}).netz = X; if (typeof module !== 'undefined') module.exports = X;
})();
