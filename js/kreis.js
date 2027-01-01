// Kreisbewegung (Ph11 1): Formeln, Kurvenfahrt mit Überhöhung, Gravitation, Bahnberechnung, dazu Kraftpfeile als SVG und eine Animationsschleife. Läuft im Browser und in Node.
// Einheiten: m, s, kg, N. Winkel der Überhöhung in Grad. Mittelpunkt der Kurve liegt in Zeichnungen links.
(() => {
  const g = 9.81, G = 6.674e-11, PI2 = 2 * Math.PI, rad = a => a * Math.PI / 180;
  const omega = T => PI2 / T, kraft = (m, w, r) => m * w * w * r;
  // ---------- Kurvenfahrt: a Überhöhungswinkel, mu Haftreibungszahl ----------
  const vIdeal = (r, a) => Math.sqrt(r * g * Math.tan(rad(a)));
  const vMax = (r, mu, a = 0) => { const t = Math.tan(rad(a)), n = 1 - mu * t; return n <= 0 ? Infinity : Math.sqrt(r * g * (t + mu) / n); };
  const vMin = (r, mu, a = 0) => { const t = Math.tan(rad(a)); return t <= mu ? 0 : Math.sqrt(r * g * (t - mu) / (1 + mu * t)); };
  // Kräfte auf ein Auto in der Kurve. reib > 0: hangabwärts (zur Innenseite), reib < 0: hangaufwärts
  function kurve(m, v, r, a, mu) { const c = Math.cos(rad(a)), s = Math.sin(rad(a)), fz = m * v * v / r, fg = m * g, normal = fg * c + fz * s, reib = fz * c - fg * s, max = mu * normal; return { fz, fg, normal, reib, max, zustand: Math.abs(reib) <= max + 1e-9 ? 'haelt' : reib > 0 ? 'aussen' : 'innen' }; }
  // ---------- Gravitation ----------
  const ERDE = { GM: 3.986e14, R: 6.371e6, M: 5.972e24 }, vKreis = (GM, r) => Math.sqrt(GM / r), umlauf = (GM, r) => PI2 * Math.sqrt(r ** 3 / GM), radiusAus = (GM, T) => Math.cbrt(GM * T * T / (PI2 * PI2)), masse = (r, T) => PI2 * PI2 * r ** 3 / (G * T * T);
  // Waagrechter Abschuss im Abstand r0 mit v0: Bahnpunkte bis zum Aufprall, einen Umlauf lang oder bis zum Abstand weit (dann raus: true). art: 'sturz' | 'kreis' | 'ellipse' | 'weg'
  function bahn(r0, v0, { GM = ERDE.GM, R = ERDE.R, weit = 8 * r0 } = {}) {
    const vk = vKreis(GM, r0), q = v0 / vk, dt0 = umlauf(GM, r0) / 3000; let x = 0, y = r0, u = v0, w = 0, t = 0, win = 0; const P = [[x, y, 0]];
    for (let i = 0; i < 400000; i++) {
      const r = Math.hypot(x, y), dt = dt0 * Math.min(4, (r / r0) ** 1.5), a = -GM / r ** 3; u += a * x * dt / 2; w += a * y * dt / 2; const nx = x + u * dt, ny = y + w * dt, rn = Math.hypot(nx, ny), b = -GM / rn ** 3; u += b * nx * dt / 2; w += b * ny * dt / 2; t += dt;
      win += Math.abs(Math.atan2(x * ny - y * nx, x * nx + y * ny)); x = nx; y = ny; P.push([x, y, t]);
      if (rn <= R) return { P, art: 'sturz', t, q }; if (rn > weit) return { P, art: q * q >= 2 - 1e-9 ? 'weg' : 'ellipse', t, q, raus: true }; if (win >= PI2) return { P, art: Math.abs(q - 1) < .01 ? 'kreis' : 'ellipse', t, q };
    }
    return { P, art: q * q >= 2 ? 'weg' : 'ellipse', t, q };
  }
  // Ursprungsgerade y = k·x nach der Methode der kleinsten Quadrate, abw: mittlere relative Abweichung
  const gerade = l => { const xx = l.reduce((s, p) => s + p[0] * p[0], 0); if (l.length < 2 || !xx) return null; const k = l.reduce((s, p) => s + p[0] * p[1], 0) / xx, mitte = l.reduce((s, p) => s + Math.abs(p[1]), 0) / l.length; return { k, abw: Math.sqrt(l.reduce((s, p) => s + (p[1] - k * p[0]) ** 2, 0) / l.length) / (mitte || 1) }; };
  // ---------- Zeichnen ----------
  // Pfeil von (x, y) um (dx, dy) in Bildpunkten, y nach unten. art: Farbklasse kb-<art>; o.t Beschriftung an der Spitze (o.ab Abstand, o.tx/o.ty Verschiebung) oder mit o.quer neben der Mitte des Pfeils, o.strich gestrichelt
  function pfeil(x, y, dx, dy, art, o = {}) {
    const l = Math.hypot(dx, dy); if (l < 2) return ''; const ex = dx / l, ey = dy / l, k = Math.min(15, l * .6), b = k * .45, X = x + dx, Y = y + dy, f = n => +n.toFixed(1), ab = o.ab || 20, [tx, ty] = o.quer ? [-dx / 2 - ey * o.quer, -dy / 2 + ex * o.quer] : [o.tx ?? ex * ab, o.ty ?? ey * ab];
    return `<g class="kb-pf kb-${art}"><path d="M${f(x)} ${f(y)}L${f(X - ex * k * .8)} ${f(Y - ey * k * .8)}"${o.strich ? ' stroke-dasharray="7 5"' : ''}/><path class="sp" d="M${f(X)} ${f(Y)}L${f(X - ex * k - ey * b)} ${f(Y - ey * k + ex * b)}L${f(X - ex * k + ey * b)} ${f(Y - ey * k - ex * b)}Z"/>${o.t ? `<text x="${f(X + tx)}" y="${f(Y + ty + 6)}">${o.t}</text>` : ''}</g>`;
  }
  // Animation: tu(dt) je Bild, hält an, wenn das Element nicht sichtbar ist. Bei „Bewegung verringern“ startet nichts von selbst.
  function lauf(tu, el) { let id = 0, alt = 0; const bild = t => { const dt = alt ? Math.min(.05, (t - alt) / 1000) : 0; alt = t; if (!el || el.offsetParent !== null) tu(dt); if (id) id = requestAnimationFrame(bild); }; return { an() { if (!id) { alt = 0; id = requestAnimationFrame(bild); } }, aus() { cancelAnimationFrame(id); id = 0; }, get aktiv() { return !!id; } }; }
  const ruhig = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const X = { g, G, ERDE, rad, omega, kraft, vIdeal, vMax, vMin, kurve, vKreis, umlauf, radiusAus, masse, bahn, gerade, pfeil, lauf, ruhig }, W = typeof window !== 'undefined' ? window : globalThis; (W.LernLab = W.LernLab || {}).kreis = X; if (typeof module !== 'undefined') module.exports = X;
})();
