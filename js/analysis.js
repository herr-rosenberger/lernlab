// Analysis für Simulationen und Aufgaben: Ableitung, Integral, Integralfunktion, Nullstellen, Extrem- und Wendestellen, Polynome.
// Läuft im Browser (LernLab.analysis) und in Node (require). Alle Verfahren sind numerisch; Polynome werden mit Koeffizienten [a0, a1, a2, …] gerechnet.
(() => {
  // Fünfpunktformeln für f' und f''
  const ableitung = (f, h = 1e-3) => x => (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h);
  const ableitung2 = (f, h = 4e-3) => x => (-f(x - 2 * h) + 16 * f(x - h) - 30 * f(x) + 16 * f(x + h) - f(x + 2 * h)) / (12 * h * h);

  // Bestimmtes Integral: adaptive Simpson-Regel. Liefert NaN, wenn f im Intervall nicht überall definiert ist.
  function integral(f, a, b, tol = 1e-10) {
    if (a === b) return 0; if (b < a) return -integral(f, b, a, tol);
    const S = (fa, fm, fb, h) => h / 6 * (fa + 4 * fm + fb);
    const teil = (x0, x1, f0, fm, f1, s, eps, tiefe) => {
      const m = (x0 + x1) / 2, fl = f((x0 + m) / 2), fr = f((m + x1) / 2), l = S(f0, fl, fm, m - x0), r = S(fm, fr, f1, x1 - m), d = l + r - s;
      return !Number.isFinite(d) ? NaN : tiefe <= 0 || Math.abs(d) <= 15 * eps ? l + r + d / 15 : teil(x0, m, f0, fl, fm, l, eps / 2, tiefe - 1) + teil(m, x1, fm, fr, f1, r, eps / 2, tiefe - 1);
    };
    let sum = 0; const N = 16, h = (b - a) / N;   // Startraster, damit schmale Stellen nicht übersehen werden
    for (let i = 0; i < N; i++) { const x0 = a + i * h, x1 = i === N - 1 ? b : x0 + h, f0 = f(x0), fm = f((x0 + x1) / 2), f1 = f(x1); sum += teil(x0, x1, f0, fm, f1, S(f0, fm, f1, x1 - x0), tol / N, 22); }
    return sum;
  }
  const flaeche = (f, a, b) => { const g = [a, ...nullstellen(f, a, b).filter(x => x > a && x < b), b]; let s = 0; for (let i = 1; i < g.length; i++) s += Math.abs(integral(f, g[i - 1], g[i])); return s; };

  // Integralfunktion J(x) = Integral von a bis x als schnelle Tabelle für Zeichnungen auf [x0; x1]
  function integralfunktion(f, a, x0, x1, N = 800) {
    const h = (x1 - x0) / N, C = [0], g = x => { const y = f(x); return Number.isFinite(y) ? y : 0; };
    for (let k = 1; k <= N; k++) { const x = x0 + (k - 1) * h; C[k] = C[k - 1] + h / 6 * (g(x) + 4 * g(x + h / 2) + g(x + h)); }
    const at = x => { const k = Math.max(0, Math.min(N, Math.floor((x - x0) / h))), u = x0 + k * h; return C[k] + (x - u) / 6 * (g(u) + 4 * g((u + x) / 2) + g(x)); };
    const c = at(a); return x => at(x) - c;
  }

  const bisektion = (f, a, b) => { let fa = f(a); for (let i = 0; i < 80; i++) { const m = (a + b) / 2, fm = f(m); if (fm === 0) return m; if (fa * fm < 0) b = m; else { a = m; fa = fm; } } return (a + b) / 2; };
  const eindeutig = (xs, eps) => xs.sort((p, q) => p - q).filter((x, i, l) => !i || x - l[i - 1] > eps);
  // Nullstellen in [a; b], auch solche ohne Vorzeichenwechsel; Polstellen werden aussortiert
  function nullstellen(f, a, b, N = 1200) {
    const h = (b - a) / N, xs = [], y = Array.from({ length: N + 1 }, (_, i) => f(a + i * h)), abs = y.filter(Number.isFinite).map(Math.abs).sort((p, q) => p - q), gr = Math.max(abs[abs.length >> 1] || 0, 1e-12);   // Median als Maßstab, damit Polstellen ihn nicht verzerren
    for (let i = 0; i <= N; i++) {
      const x = a + i * h; if (Math.abs(y[i]) < 1e-12 * gr) { xs.push(x); continue; }
      if (i && y[i - 1] * y[i] < 0) { const z = bisektion(f, x - h, x); if (Math.abs(f(z)) < 1e-6 * gr) xs.push(z); }
      if (i && i < N && Math.abs(y[i]) <= Math.abs(y[i - 1]) && Math.abs(y[i]) <= Math.abs(y[i + 1]) && y[i - 1] * y[i] > 0 && y[i] * y[i + 1] > 0) {   // Berührstelle
        let l = x - h, r = x + h; for (let k = 0; k < 90; k++) { const p = l + (r - l) / 3, q = r - (r - l) / 3; Math.abs(f(p)) < Math.abs(f(q)) ? r = q : l = p; }
        const m = (l + r) / 2; if (Math.abs(f(m)) < 1e-10 * gr) xs.push(m);
      }
    }
    return eindeutig(xs, h / 2);
  }
  // Extremstellen in ]a; b[: [{x, y, art: 'max' | 'min'}]; Wendestellen: [x]
  const wechsel = (g, a, b) => nullstellen(g, a, b).filter(x => { const e = (b - a) / 2000; return x - e > a && x + e < b && g(x - e) * g(x + e) < 0; });
  const extrema = (f, a, b) => { const d = ableitung(f), e = (b - a) / 2000; return wechsel(d, a, b).map(x => ({ x, y: f(x), art: d(x - e) > 0 ? 'max' : 'min' })); };
  const wendestellen = (f, a, b) => wechsel(ableitung2(f), a, b);

  // Polynome
  const poly = {
    wert: (c, x) => c.reduceRight((s, k) => s * x + k, 0),
    mal: (p, q) => { const r = new Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, k) => { r[i + k] += a * b; })); return r; },
    plus: (p, q) => Array.from({ length: Math.max(p.length, q.length) }, (_, i) => (p[i] || 0) + (q[i] || 0)),
    faktor: (p, k) => p.map(a => a * k),
    ausNullstellen: (xs, k = 1) => xs.reduce((p, x) => poly.mal(p, [-x, 1]), [k]),
    ableitung: c => c.length < 2 ? [0] : c.slice(1).map((a, i) => a * (i + 1)),
    stamm: (c, F0 = 0) => [F0, ...c.map((a, i) => a / (i + 1))],
    integral: (c, a, b) => { const F = poly.stamm(c); return poly.wert(F, b) - poly.wert(F, a); }
  };

  // Rotationsvolumen um die x-Achse: exakt und als Summe von n Zylinderscheiben (Radius in der Streifenmitte)
  const volumen = (f, a, b) => Math.PI * integral(x => f(x) ** 2, a, b);
  const scheiben = (f, a, b, n) => { const h = (b - a) / n; let s = 0; for (let i = 0; i < n; i++) s += f(a + (i + .5) * h) ** 2; return Math.PI * h * s; };

  // Lineares Gleichungssystem A·x = b mit dem Gauß-Verfahren (Spaltenpivot): {art: 'eindeutig' | 'keine' | 'unendlich', x, rang}
  function gauss(A, b) {
    const M = A.map((z, i) => [...z, b[i]]), n = A[0].length, piv = []; let r = 0;
    const gr = Math.max(1e-12, ...A.flat().map(Math.abs)), eps = 1e-9 * gr;
    for (let s = 0; s < n && r < M.length; s++) {
      let p = r; for (let i = r + 1; i < M.length; i++) if (Math.abs(M[i][s]) > Math.abs(M[p][s])) p = i;
      if (Math.abs(M[p][s]) < eps) continue; [M[r], M[p]] = [M[p], M[r]]; const d = M[r][s]; M[r] = M[r].map(v => v / d);
      M.forEach((z, i) => { if (i !== r && z[s]) { const k = z[s]; M[i] = z.map((v, j) => v - k * M[r][j]); } }); piv.push(s); r++;
    }
    if (M.slice(r).some(z => Math.abs(z[n]) > 1e-7 * (1 + Math.max(...b.map(Math.abs))))) return { art: 'keine', x: null, rang: r };
    if (r < n) return { art: 'unendlich', x: null, rang: r };
    const x = new Array(n).fill(0); piv.forEach((s, i) => { x[s] = M[i][n]; }); return { art: 'eindeutig', x, rang: r };
  }
  // Zeile des Gleichungssystems für f = Summe c_n·x^n (exps = Exponenten): k-te Ableitung an der Stelle x; k = -1: Integral von 0 bis x
  const steckbriefZeile = (exps, k, x) => exps.map(n => { if (k < 0) return x ** (n + 1) / (n + 1); let c = 1; for (let i = 0; i < k; i++) c *= n - i; return c === 0 ? 0 : c * x ** (n - k); });

  const api = { gauss, steckbriefZeile, ableitung, ableitung2, integral, flaeche, integralfunktion, nullstellen, extrema, wendestellen, poly, volumen, scheiben };
  if (typeof module !== 'undefined') module.exports = api;
  const LL = typeof window !== 'undefined' ? (window.LernLab = window.LernLab || {}) : (globalThis.LernLab = globalThis.LernLab || {}); LL.analysis = api;
})();
