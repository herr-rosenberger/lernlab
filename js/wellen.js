// Schwingungen und Wellen (Ph11 2): Pendel, Messstatistik, Interferenz, stehende Wellen, Doppelspalt, dazu Lichtfarben und Töne. Läuft im Browser und in Node.
// Einheiten: m, s, kg, Hz. Auslenkungen des Fadenpendels in Grad, Lichtwellenlängen in nm nur bei farbe().
(() => {
  const g = 9.81, PI2 = 2 * Math.PI, rad = a => a * Math.PI / 180;
  // ---------- Schwingungen ----------
  const TFeder = (m, D) => PI2 * Math.sqrt(m / D), TFaden = l => PI2 * Math.sqrt(l / g);
  // genaue Schwingungsdauer des Fadenpendels für beliebige Auslenkung (arithmetisch-geometrisches Mittel)
  const TGenau = (l, phi) => { let a = 1, b = Math.cos(rad(phi) / 2); for (let i = 0; i < 12; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]; return TFaden(l) / a; };
  // ---------- Messwerte ----------
  // mittel: Mittelwert, s: Standardabweichung der Stichprobe (n − 1), u: Unsicherheit des Mittelwerts
  const statistik = l => { const n = l.length, mittel = l.reduce((a, b) => a + b, 0) / n, s = n > 1 ? Math.sqrt(l.reduce((a, b) => a + (b - mittel) ** 2, 0) / (n - 1)) : 0; return { n, mittel, s, u: s / Math.sqrt(n) }; };
  const normal = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(PI2 * Math.random());
  // ---------- Wellen ----------
  const gang = (p, a, b) => Math.abs(Math.hypot(p[0] - a[0], p[1] - a[1]) - Math.hypot(p[0] - b[0], p[1] - b[1]));
  // q = Gangunterschied durch Wellenlänge. Innerhalb von tol um eine ganze Zahl verstärkend, um eine halbe auslöschend
  const art = (q, tol = .08) => { const r = q - Math.floor(q); return Math.min(r, 1 - r) <= tol ? 'max' : Math.abs(r - .5) <= tol ? 'min' : 'mitte'; };
  // Wellenlänge der n-ten Eigenschwingung. gleich: beide Enden gleichartig (Saite, beidseitig offenes Rohr), sonst ein Ende offen und eines geschlossen
  const eigen = (L, n, gleich = true) => gleich ? 2 * L / n : 4 * L / (2 * n - 1);
  // ---------- Doppelspalt: lam Wellenlänge, b Spaltabstand, a Schirmabstand, B Spaltbreite, d Ort auf dem Schirm (alles in m) ----------
  const streifen = (k, lam, b, a) => k * lam * a / b, streifenGenau = (k, lam, b, a) => { const s = k * lam / b; return s >= 1 ? Infinity : a * s / Math.sqrt(1 - s * s); };
  const hell = (d, lam, b, a, B = 0) => { const s = d / Math.hypot(d, a), x = Math.PI * B * s / lam; return Math.cos(Math.PI * b * s / lam) ** 2 * (Math.abs(x) < 1e-9 ? 1 : (Math.sin(x) / x) ** 2); };
  // Näherung für die Farbe von Licht, 380 bis 750 nm, als [r, g, b] von 0 bis 255
  function farbe(nm) { const l = nm; let r = 0, gr = 0, b = 0; if (l < 440) { r = (440 - l) / 60; b = 1; } else if (l < 490) { gr = (l - 440) / 50; b = 1; } else if (l < 510) { gr = 1; b = (510 - l) / 20; } else if (l < 580) { r = (l - 510) / 70; gr = 1; } else if (l < 645) { r = 1; gr = (645 - l) / 65; } else r = 1; const f = l < 420 ? .4 + .6 * (l - 380) / 40 : l > 700 ? .4 + .6 * (750 - l) / 50 : 1; return [r, gr, b].map(x => Math.round(255 * Math.max(0, Math.min(1, x * f)) ** .8)); }
  const farbname = nm => nm < 430 ? 'violett' : nm < 490 ? 'blau' : nm < 565 ? 'grün' : nm < 590 ? 'gelb' : nm < 625 ? 'orange' : 'rot';
  // ---------- Ton: leise, kurz, nur nach einem Klick aufrufen ----------
  let ac; function ton(f, dauer = 1.2, form = 'sine') { const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ac = ac || new A(); ac.resume(); const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime; o.type = form; o.frequency.value = f; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.12, t + .03); v.gain.setValueAtTime(.12, t + dauer * .6); v.gain.linearRampToValueAtTime(0, t + dauer); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + dauer + .05); return true; }
  // ---------- Zeichnen ----------
  // Wellenwanne: A = {re, im} je Bildpunkt (Auslenkung = re·cos ωt + im·sin ωt). zeige(ph) malt den Augenblick, zeige(null) die Stärke der Schwingung
  function wanne(canvas, B, H) {
    canvas.width = B; canvas.height = H; const c = canvas.getContext('2d'), bild = c.createImageData(B, H), re = new Float32Array(B * H), im = new Float32Array(B * H), wand = new Uint8Array(B * H);
    const probe = n => { const e = document.createElement('span'); e.style.color = `var(${n})`; e.hidden = true; document.body.append(e); const x = document.createElement('canvas').getContext('2d'); x.fillStyle = getComputedStyle(e).color; x.fillRect(0, 0, 1, 1); e.remove(); return [...x.getImageData(0, 0, 1, 1).data]; };
    let F; const farben = () => { F = { berg: probe('--accent'), tal: probe('--surface'), mitte: probe('--accent-soft'), wand: probe('--text') }; }; farben();
    function zeige(ph) { const C = ph === null ? 0 : Math.cos(ph), Z = ph === null ? 0 : Math.sin(ph), d = bild.data; for (let i = 0, j = 0; i < re.length; i++, j += 4) { let a, b, t; if (wand[i]) { a = b = F.wand; t = 0; } else { let v = ph === null ? 2 * Math.hypot(re[i], im[i]) - 1 : re[i] * C + im[i] * Z; v = Math.max(-1, Math.min(1, v)); a = F.mitte; b = v > 0 ? F.berg : F.tal; t = Math.abs(v); } d[j] = a[0] + (b[0] - a[0]) * t; d[j + 1] = a[1] + (b[1] - a[1]) * t; d[j + 2] = a[2] + (b[2] - a[2]) * t; d[j + 3] = 255; } c.putImageData(bild, 0, 0); }
    return { re, im, wand, zeige, farben, B, H };
  }
  // Seilkurve als SVG-Pfad: f(x) in Bildpunkten, y nach oben, um y0
  const pfad = (f, x0, x1, y0, n = 160) => { let s = ''; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; s += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (y0 - f(x)).toFixed(1); } return s; };
  const X = { g, PI2, rad, TFeder, TFaden, TGenau, statistik, normal, gang, art, eigen, streifen, streifenGenau, hell, farbe, farbname, ton, wanne, pfad }, W = typeof window !== 'undefined' ? window : globalThis; (W.LernLab = W.LernLab || {}).wellen = X; if (typeof module !== 'undefined') module.exports = X;
})();
