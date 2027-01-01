// Codierung und Verschlüsselung (Informatik 11): Zahlensysteme, Prüfziffern, Strichcode, QR-Code-Fehler, Caesar, Vigenère, Häufigkeiten, SHA-256. Läuft im Browser und in Node, ohne Abhängigkeiten.
// LernLab.krypto: .bin(n, stellen) .hex(n, stellen) .gruppen(text, n)   ·   .gtin(ziffern) → {ziffern, faktoren, produkte, summe, pruef} .gtinOk(13 Ziffern) .ean(13 Ziffern) → '0101…' (95 Module)
//   · .iban(land, bban) → {iban, zahl, rest, pruef} .ibanOk(text) .mod97(ziffern) → {rest, schritte}   ·   .sauber(text) nur Großbuchstaben, Ä wird AE   ·   .caesar(text, k) .vigenere(text, wort, zurueck?) (andere Zeichen bleiben stehen)
//   · .zaehle(text) → 26 Anzahlen, .DEUTSCH Häufigkeiten in Prozent, .passung(text) Abstand zur deutschen Verteilung, .besterSchluessel(text)
//   · .qr(qrcode, text, stufe) Aufbau eines QR-Codes der Version 2 mit Codewörtern, .qrLesbar(Q, kaputt)   ·   .sha256(text) → 64 Hexadezimalziffern, .kurz(text) → die ersten 8
(() => {
  const A = 65, pos = (a, n) => ((a % n) + n) % n;
  const bin = (n, s = 1) => n.toString(2).padStart(s, '0'), hex = (n, s = 1) => n.toString(16).toUpperCase().padStart(s, '0'), gruppen = (t, n) => { const r = []; for (let e = t.length; e > 0; e -= n) r.unshift(t.slice(Math.max(0, e - n), e)); return r.join(' '); };

  // ---------- Prüfziffern ----------
  function gtin(z) { const ziffern = [...String(z)].slice(0, 12).map(Number), faktoren = ziffern.map((_, i) => i % 2 ? 3 : 1), produkte = ziffern.map((x, i) => x * faktoren[i]), summe = produkte.reduce((a, b) => a + b, 0); return { ziffern, faktoren, produkte, summe, pruef: pos(-summe, 10) }; }
  const gtinOk = z => /^\d{13}$/.test(z) && gtin(z).pruef === +z[12];
  // Rest bei Division durch 97, Schritt für Schritt wie beim schriftlichen Teilen: Rest vorne anhängen und mit den nächsten Ziffern weiterrechnen
  function mod97(z) { let rest = '', i = 0; const schritte = []; while (i < z.length) { const n = 9 - rest.length, t = rest + z.slice(i, i + n); i += n; rest = String(+t % 97); schritte.push([t, +rest]); } return { rest: +rest, schritte }; }
  const buchZahl = t => [...t].map(c => /[A-Z]/.test(c) ? String(c.charCodeAt(0) - 55) : c).join('');
  function iban(land, bban) { const zahl = buchZahl(bban + land + '00'), m = mod97(zahl), pruef = String(98 - m.rest).padStart(2, '0'); return { iban: land + pruef + bban, zahl, rest: m.rest, schritte: m.schritte, pruef }; }
  const ibanTeile = t => { const s = String(t).replace(/\s/g, '').toUpperCase(), zahl = buchZahl(s.slice(4) + s.slice(0, 4)); return { s, zahl, ...mod97(zahl) }; }, ibanOk = t => { const s = String(t).replace(/\s/g, '').toUpperCase(); return /^DE\d{20}$/.test(s) && ibanTeile(s).rest === 1; };

  // ---------- Strichcode EAN-13 ----------
  const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'], R = L.map(s => [...s].map(c => c === '0' ? '1' : '0').join('')), GC = R.map(s => [...s].reverse().join('')), MUSTER = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
  const ean = z => { const d = [...z].map(Number), m = MUSTER[d[0]]; return '101' + d.slice(1, 7).map((x, i) => (m[i] === 'L' ? L : GC)[x]).join('') + '01010' + d.slice(7).map(x => R[x]).join('') + '101'; };

  // ---------- Verschlüsselung ----------
  const sauber = t => t.toUpperCase().replace(/Ä/g, 'AE').replace(/Ö/g, 'OE').replace(/Ü/g, 'UE').replace(/ß/g, 'SS'), istB = c => c >= 'A' && c <= 'Z', schieb = (c, k) => String.fromCharCode(A + pos(c.charCodeAt(0) - A + k, 26));
  const caesar = (t, k) => [...t].map(c => istB(c) ? schieb(c, k) : c).join('');
  const vigenere = (t, w, zurueck) => { let i = 0; return [...t].map(c => { if (!istB(c)) return c; const k = w.charCodeAt(i++ % w.length) - A; return schieb(c, zurueck ? -k : k); }).join(''); };
  // Buchstabenhäufigkeit deutscher Texte in Prozent (gerundet, Umlaute als AE, OE, UE)
  const DEUTSCH = [6.5, 1.9, 3.1, 5.1, 17.4, 1.7, 3, 4.8, 7.6, .3, 1.2, 3.4, 2.5, 9.8, 2.5, .8, .02, 7, 7.3, 6.2, 4.4, .7, 1.9, .03, .04, 1.1];
  const zaehle = t => { const n = Array(26).fill(0); for (const c of t) if (istB(c)) n[c.charCodeAt(0) - A]++; return n; }, passung = t => { const n = zaehle(t), s = n.reduce((a, b) => a + b, 0) || 1; return n.reduce((a, x, i) => a + (x / s * 100 - DEUTSCH[i]) ** 2 / (DEUTSCH[i] + .5), 0); };
  const besterSchluessel = t => { let b = 0, w = Infinity; for (let k = 0; k < 26; k++) { const p = passung(caesar(t, -k)); if (p < w) { w = p; b = k; } } return b; };

  // ---------- QR-Code, Version 2 (25 × 25 Felder, 44 Codewörter in einem Block) ----------
  const STUFEN = { L: 10, M: 16, Q: 22, H: 28 };   // Anzahl der Codewörter zur Fehlerkorrektur, die Hälfte davon darf falsch sein
  const feldArt = (r, c) => { const n = 25; if (r < 8 && c < 8 || r < 8 && c >= n - 8 || r >= n - 8 && c < 8) return 'such'; if (r === 8 && (c < 9 && c !== 6 || c >= n - 8) || c === 8 && (r < 9 && r !== 6 || r >= n - 8)) return 'format'; if (r === 6 || c === 6) return 'takt'; if (r >= 16 && r <= 20 && c >= 16 && c <= 20) return 'aus'; return 'daten'; };
  function qr(lib, text, stufe) {
    const q = lib(2, stufe); q.addData(text); q.make(); const n = q.getModuleCount(), feld = [], folge = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) feld.push({ r, c, art: feldArt(r, c), an: q.isDark(r, c), wort: -1 });
    let auf = true; for (let c = n - 1; c > 0; c -= 2) { if (c === 6) c--; for (let k = 0; k < n; k++) { const r = auf ? n - 1 - k : k; for (const s of [c, c - 1]) { const f = feld[r * n + s]; if (f.art === 'daten') { f.wort = folge.length >> 3; folge.push(f); } } } auf = !auf; }
    for (const f of folge) if (f.wort > 43) f.wort = -1; return { n, feld, folge, stufe, ecc: STUFEN[stufe], max: STUFEN[stufe] / 2, text };
  }
  // kaputt: Menge der Feldnummern mit falscher Farbe → {falsch: Anzahl falscher Codewörter, max, such: beschädigte Suchmuster, ok}
  function qrLesbar(Q, kaputt) { const w = new Set(), such = [0, 0, 0]; let form = 0; for (const i of kaputt) { const f = Q.feld[i]; if (f.wort >= 0) w.add(f.wort); if (f.art === 'such') such[f.r > 12 ? 2 : f.c > 12 ? 1 : 0]++; if (f.art === 'format') form++; } const sucht = such.filter(x => x > 4).length; return { falsch: w.size, max: Q.max, such: sucht, form: form > 3, ok: w.size <= Q.max && !sucht && form <= 3 }; }

  // ---------- SHA-256 ----------
  const PRIM = (() => { const l = []; for (let n = 2; l.length < 64; n++) if (l.every(p => n % p)) l.push(n); return l; })(), teil = x => (x - Math.floor(x)) * 4294967296 | 0, K = PRIM.map(p => teil(Math.cbrt(p))), H0 = PRIM.slice(0, 8).map(p => teil(Math.sqrt(p))), dreh = (x, n) => x >>> n | x << 32 - n;
  function sha256(text) {
    const b = [...new TextEncoder().encode(text)], bits = b.length * 8; b.push(128); while (b.length % 64 !== 56) b.push(0); for (let i = 7; i >= 0; i--) b.push(Math.floor(bits / 2 ** (8 * i)) & 255); const h = [...H0];
    for (let o = 0; o < b.length; o += 64) {
      const w = []; for (let i = 0; i < 64; i++) { if (i < 16) w[i] = b[o + 4 * i] << 24 | b[o + 4 * i + 1] << 16 | b[o + 4 * i + 2] << 8 | b[o + 4 * i + 3]; else { const x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + (dreh(x, 7) ^ dreh(x, 18) ^ x >>> 3) + w[i - 7] + (dreh(y, 17) ^ dreh(y, 19) ^ y >>> 10) | 0; } }
      let [a, c, d, e, f, g, i, j] = h; for (let t = 0; t < 64; t++) { const t1 = j + (dreh(f, 6) ^ dreh(f, 11) ^ dreh(f, 25)) + (f & g ^ ~f & i) + K[t] + w[t] | 0, t2 = (dreh(a, 2) ^ dreh(a, 13) ^ dreh(a, 22)) + (a & c ^ a & d ^ c & d) | 0; j = i; i = g; g = f; f = e + t1 | 0; e = d; d = c; c = a; a = t1 + t2 | 0; } [a, c, d, e, f, g, i, j].forEach((x, k) => { h[k] = h[k] + x | 0; });
    } return h.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('').toUpperCase();
  }

  const X = { pos, bin, hex, gruppen, gtin, gtinOk, mod97, iban, ibanTeile, ibanOk, ean, sauber, caesar, vigenere, DEUTSCH, zaehle, passung, besterSchluessel, STUFEN, qr, qrLesbar, sha256, kurz: t => sha256(t).slice(0, 8) }, G = typeof window !== 'undefined' ? window : globalThis;
  (G.LernLab = G.LernLab || {}).krypto = X; if (typeof module !== 'undefined') module.exports = X;
})();
