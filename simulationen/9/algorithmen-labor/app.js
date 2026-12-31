// Algorithmen-Labor: Roboter auf einem Raster mit Java- oder Python-Anweisungen steuern, dazu Struktogramm und Pseudocode; Struktogramme lesen
(() => {
  const { $, reiter, auftraege } = LernLab.labor, PG = LernLab.prog, { J, w: spr } = PG, C = LernLab.code, esc = C.esc;
  // Welt als Text: # Wand · . frei · 1–9 Münzen · Z Ziel · ^ > v < Roboter (Start)
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  function lese(t) { const z = t.trim().split('\n').map(x => x.trim()), W = { b: z[0].length, h: z.length, wand: {}, m: {}, ziel: null, x: 0, y: 0, r: 0 }; z.forEach((l, y) => [...l].forEach((c, x) => { const k = x + ',' + y; if (c === '#') W.wand[k] = 1; else if (/\d/.test(c)) W.m[k] = +c; else if (c === 'Z') W.ziel = k; else if ('^>v<'.includes(c)) { W.x = x; W.y = y; W.r = '^>v<'.indexOf(c); } })); return W; }
  const ort = w => w.x + ',' + w.y, frei = (w, r = w.r) => { const x = w.x + DX[r], y = w.y + DY[r]; return x >= 0 && y >= 0 && x < w.b && y < w.h && !w.wand[x + ',' + y]; };
  const NATIV = { Roboter: { methoden: { vor: ['void', []], dreheLinks: ['void', []], dreheRechts: ['void', []], nimm: ['void', []], lege: ['void', []], istVorneFrei: ['boolean', []], istHierMuenze: ['boolean', []], istAmZiel: ['boolean', []], gibMuenzen: ['int', []] } } }, OPT = { nativ: NATIV, global: { robo: 'Roboter' } };
  const BEF = [['vor()', 'geht ein Feld nach vorne'], ['dreheLinks()', 'dreht sich um 90° nach links'], ['dreheRechts()', 'dreht sich um 90° nach rechts'], ['nimm()', 'hebt eine Münze auf'], ['lege()', 'legt eine Münze ab'], ['istVorneFrei()', spr('true', 'True') + ', wenn vorne weder Wand noch Rand ist'], ['istHierMuenze()', spr('true', 'True') + ', wenn auf dem Feld eine Münze liegt'], ['istAmZiel()', spr('true', 'True') + ', wenn er auf dem Zielfeld steht'], ['gibMuenzen()', 'Zahl der Münzen, die er bei sich hat']];
  $('bef').innerHTML = BEF.map(([a, b]) => `<tr><th scope="row"><code>robo.${a}</code></th><td>${b}</td></tr>`).join('');
  function lauf(P, w0, max = 3000) {   // führt das Programm in einer Kopie der Welt aus und zeichnet jeden Schritt auf
    const w = { ...structuredClone(w0), tasche: 0 };
    const rufe = (o, n, a, stopp) => { const k = ort(w); switch (n) {
      case 'vor': if (!frei(w)) stopp('Der Roboter stößt vorne an eine Wand oder an den Rand.'); w.x += DX[w.r]; w.y += DY[w.r]; return;
      case 'dreheLinks': w.r = (w.r + 3) % 4; return; case 'dreheRechts': w.r = (w.r + 1) % 4; return;
      case 'nimm': if (!w.m[k]) stopp('Auf diesem Feld liegt keine Münze.'); w.m[k]--; if (!w.m[k]) delete w.m[k]; w.tasche++; return;
      case 'lege': if (!w.tasche) stopp('Der Roboter hat keine Münze mehr dabei.'); w.tasche--; w.m[k] = (w.m[k] || 0) + 1; return;
      case 'istVorneFrei': return frei(w); case 'istHierMuenze': return !!w.m[k]; case 'istAmZiel': return w.ziel === k; case 'gibMuenzen': return w.tasche; } };
    const r = J.schritte(P, { rufe, maxBilder: max, zusatz: () => ({ x: w.x, y: w.y, r: w.r, m: { ...w.m }, tasche: w.tasche }) }); return { ...r, ende: w };
  }
  const NAMR = ['oben', 'rechts', 'unten', 'links'];
  function male(w, o = {}) {   // o.klick: Felder wählbar; o.ohne: Roboter nur am Start zeigen
    let s = ''; for (let y = 0; y < w.h; y++) for (let x = 0; x < w.b; x++) { const k = x + ',' + y, wand = w.wand[k], n = w.m[k]; s += `<g${o.klick && !wand ? ` class="kl${o.gut === k ? ' gut' : o.schl === k ? ' schl' : ''}" data-k="${k}" tabindex="0" role="button" aria-label="Spalte ${x + 1}, Zeile ${y + 1}"` : ''}><rect class="${wand ? 'w' : w.ziel === k ? 'zf f' : 'f'}" x="${x + .03}" y="${y + .03}" width=".94" height=".94" rx=".08" stroke-width=".03"/>${w.ziel === k ? `<text class="zt" x="${x + .5}" y="${y + .93}" style="font-size:.24px">Ziel</text>` : ''}${n ? `<circle class="m" cx="${x + .5}" cy="${y + .5}" r=".24"/>${n > 1 ? `<text x="${x + .5}" y="${y + .63}">${n}</text>` : ''}` : ''}</g>`; }
    s += `<path class="r" transform="translate(${w.x + .5} ${w.y + .5}) rotate(${w.r * 90})" d="M0 -.38L.29 .3L0 .14L-.29 .3Z" pointer-events="none"/>`;
    return `<svg class="al-welt" viewBox="-.02 -.02 ${w.b + .04} ${w.h + .04}" ${o.klick ? 'role="group"' : 'role="img"'} aria-label="Raster mit ${w.b} Spalten und ${w.h} Zeilen. Der Roboter steht in Spalte ${w.x + 1}, Zeile ${w.y + 1} und blickt nach ${NAMR[w.r]}. Münzen: ${Object.entries(w.m).map(([k, n]) => { const [x, y] = k.split(','); return `${n} in Spalte ${+x + 1}, Zeile ${+y + 1}`; }).join('; ') || 'keine'}.">${s}</svg>`;
  }

  const keine = e => !Object.keys(e.m).length, amZiel = e => ort(e) === e.ziel;
  const LV = [
    { n: 'Zum Ziel', t: 'Bringe den Roboter auf das Zielfeld.', w: ['######\n#>..##\n###..#\n####Z#\n######'], ok: e => amZiel(e), s: 'robo.vor();\nrobo.vor();\n', m: 'robo.vor();\nrobo.vor();\nrobo.dreheRechts();\nrobo.vor();\nrobo.dreheLinks();\nrobo.vor();\nrobo.dreheRechts();\nrobo.vor();', tipp: 'Anweisungen werden von oben nach unten ausgeführt. Das heißt Sequenz.' },
    { n: 'Münzen einsammeln', t: 'Sammle beide Münzen ein und gehe zum Ziel.', w: ['######\n#>1.##\n###1Z#\n######'], ok: e => amZiel(e) && keine(e), s: 'robo.vor();\nrobo.nimm();\n', m: 'robo.vor();\nrobo.nimm();\nrobo.vor();\nrobo.dreheRechts();\nrobo.vor();\nrobo.nimm();\nrobo.dreheLinks();\nrobo.vor();', tipp: 'Zum Aufheben muss der Roboter auf dem Feld mit der Münze stehen.' },
    { n: 'Acht gleiche Schritte', t: 'Gehe acht Felder bis zum Ziel. Benutze höchstens 3 Anweisungen, also eine Wiederholung mit fester Anzahl.', w: ['###########\n#>.......Z#\n###########'], ok: e => amZiel(e), max: 3, s: 'for (int i = 0; i < 3; i++) {\n  robo.vor();\n}\n', m: 'for (int i = 0; i < 8; i++) {\n  robo.vor();\n}', tipp: spr('Die Schleife mit i &lt; 3 läuft dreimal: für i = 0, 1 und 2.', 'range(3) liefert drei Werte. Die Schleife läuft also dreimal: für i = 0, 1 und 2.') },
    { n: 'Bis zur Wand', t: 'Gehe bis zur Wand. Dein Programm muss in allen Welten funktionieren, auch wenn der Gang unterschiedlich lang ist.', w: ['########\n#>....Z#\n########', '#####\n#>.Z#\n#####', '##########\n#>......Z#\n##########'], ok: e => amZiel(e), s: 'while (robo.istVorneFrei()) {\n\n}\n', m: 'while (robo.istVorneFrei()) {\n  robo.vor();\n}', tipp: 'Die bedingte Wiederholung prüft vor jedem Durchlauf, ob vorne frei ist.' },
    { n: 'Nur wenn etwas da liegt', t: 'Gehe bis zur Wand und hebe unterwegs jede Münze auf. Am Startfeld liegt nie eine.', w: ['########\n#>1.11Z#\n########', '######\n#>.1Z#\n######', '########\n#>1...Z#\n########'], ok: e => amZiel(e) && keine(e), s: 'while (robo.istVorneFrei()) {\n  robo.vor();\n  robo.nimm();\n}\n', m: 'while (robo.istVorneFrei()) {\n  robo.vor();\n  if (robo.istHierMuenze()) {\n    robo.nimm();\n  }\n}', tipp: 'nimm() auf einem leeren Feld führt zu einem Fehler. Prüfe vorher mit if.' },
    { n: 'Um die Ecken', t: 'Der Gang biegt immer nur nach rechts ab. Gehe zum Ziel.', w: ['#######\n#>....#\n#####.#\n#Z....#\n#######', '#####\n#>..#\n###.#\n###Z#\n#####', '#######\n#>....#\n#####.#\n#.Z##.#\n#.###.#\n#.....#\n#######'], ok: e => amZiel(e), s: 'while (!robo.istAmZiel()) {\n  if (robo.istVorneFrei()) {\n\n  } else {\n\n  }\n}\n', m: 'while (!robo.istAmZiel()) {\n  if (robo.istVorneFrei()) {\n    robo.vor();\n  } else {\n    robo.dreheRechts();\n  }\n}', tipp: 'In jedem Durchlauf passiert genau eines: vorgehen oder drehen.' },
    { n: 'Treppe', t: 'Steige die Treppe hinunter. Sie ist unterschiedlich lang.', w: ['######\n#>.###\n##..##\n###..#\n####Z#\n######', '####\n#>.#\n##Z#\n####', '#######\n#>.####\n##..###\n###..##\n####..#\n#####Z#\n#######'], ok: e => amZiel(e), s: '', m: 'while (!robo.istAmZiel()) {\n  robo.vor();\n  robo.dreheRechts();\n  robo.vor();\n  robo.dreheLinks();\n}', tipp: 'Welche vier Anweisungen wiederholen sich auf jeder Stufe?' },
    { n: 'Zählen mit einer Variablen', t: 'Zähle mit einer Variablen, wie viele Schritte der Gang lang ist. Gib die Zahl am Ende mit ' + spr('System.out.println', 'print') + ' aus.', w: ['########\n#>....Z#\n########', '#####\n#>.Z#\n#####', '##########\n#>......Z#\n##########'], ok: (e, a, w) => amZiel(e) && a.trim() === String(+w.ziel.split(',')[0] - w.x), s: 'int schritte = 0;\nwhile (robo.istVorneFrei()) {\n  robo.vor();\n}\nSystem.out.println(schritte);\n', m: 'int schritte = 0;\nwhile (robo.istVorneFrei()) {\n  robo.vor();\n  schritte = schritte + 1;\n}\nSystem.out.println(schritte);', tipp: 'Erhöhe die Variable in jedem Durchlauf um 1.' },
    { n: 'Ein ganzes Feld', t: 'Sammle alle 16 Münzen ein. Verschachtele zwei Wiederholungen.', w: ['1111.\n1111.\n1111.\n1111.\n^....'], ok: e => keine(e), max: 14, s: '', m: 'for (int spalte = 0; spalte < 4; spalte++) {\n  for (int i = 0; i < 4; i++) {\n    robo.vor();\n    robo.nimm();\n  }\n  robo.dreheRechts();\n  robo.dreheRechts();\n  for (int i = 0; i < 4; i++) {\n    robo.vor();\n  }\n  robo.dreheLinks();\n  robo.vor();\n  robo.dreheLinks();\n}', tipp: 'Löse zuerst eine Spalte: vier Münzen aufheben, zurückgehen, zur nächsten Spalte wechseln. Wiederhole das viermal.' },
    { n: 'Labyrinth', t: 'Finde aus jedem Labyrinth zum Ziel.', w: ['#######\n#>..#.#\n#.#.#.#\n#.#...#\n#.###.#\n#...#Z#\n#######', '#######\n#>#...#\n#.#.#.#\n#...#.#\n###.#.#\n#...#Z#\n#######', '#########\n#>....#.#\n#####.#.#\n#...#...#\n#.#.###.#\n#.#.....#\n#Z#######\n#########'], ok: e => amZiel(e), s: 'while (!robo.istAmZiel()) {\n  robo.dreheRechts();\n  while (!robo.istVorneFrei()) {\n\n  }\n  robo.vor();\n}\n', m: 'while (!robo.istAmZiel()) {\n  robo.dreheRechts();\n  while (!robo.istVorneFrei()) {\n    robo.dreheLinks();\n  }\n  robo.vor();\n}', tipp: 'Bleib mit der rechten Hand immer an der Wand: erst rechts versuchen, dann der Reihe nach weiter links.' }];
  for (const l of LV) { l.s = PG.q(l.s) + (PG.py && l.s ? '\n' : ''); l.m = PG.q(l.m); }
  LernLab.algo = { LV, OPT, lese, lauf, J };

  let lv = 0, wi = 0, welt = null, P = null, R = null, pos = 0, uhr = null, geloest = new Set(), texte = {};
  $('lv').innerHTML = LV.map((l, i) => `<option value="${i}">${i + 1}. ${l.n}</option>`).join(''); const ed = C.editor($('code'), { umfeld: () => OPT });
  const zaehle = l => l.reduce((n, s) => n + (s.k === 'pass' ? 0 : s.k === 'block' ? zaehle(s.l) : 1 + (s.r ? zaehle([s.r]) : 0) + (s.d ? zaehle([s.d]) : 0) + (s.s ? zaehle([s.s]) : 0)), 0);
  const meld = (t, k = '') => { $('meld').innerHTML = t ? `<p class="meldung ${k}">${t}</p>` : ''; };
  function halt() { clearInterval(uhr); uhr = null; $('los').textContent = 'Start'; }
  function anfang() { halt(); R = null; pos = 0; welt = lese(LV[lv].w[wi]); $('welt').innerHTML = male(welt); ed.marke(0); $('info').textContent = ' '; }
  function lies() { try { const r = J.lies(ed.wert()); $('stg').innerHTML = C.struktogramm(r.haupt); $('pseudo').textContent = C.pseudocode(r.haupt) || ' '; return true; } catch (e) { if (!(e instanceof J.JavaFehler)) throw e; $('stg').innerHTML = `<p class="muted">Das Struktogramm erscheint, sobald das Programm lesbar ist. Zeile ${e.zeile}: ${esc(e.message)}</p>`; $('pseudo').textContent = ' '; return false; } }
  function welten() { $('welten').hidden = LV[lv].w.length < 2; $('welten').innerHTML = LV[lv].w.map((_, i) => `<button type="button" data-i="${i}" aria-pressed="${i === wi}">Welt ${i + 1}</button>`).join(''); }
  function level() { wi = 0; $('ziel').textContent = LV[lv].t; ed.setze(texte[lv] ?? LV[lv].s); welten(); meld(''); anfang(); lies(); }
  $('lv').addEventListener('change', () => { lv = +$('lv').value; level(); });
  $('welten').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; wi = +b.dataset.i; welten(); meld(''); anfang(); });
  $('code').addEventListener('input', () => { texte[lv] = ed.wert(); if (R) anfang(); meld(''); lies(); });
  function bereit() { try { P = J.uebersetze(ed.wert(), OPT); } catch (e) { if (!(e instanceof J.JavaFehler)) throw e; ed.marke(e.zeile); meld(`<b>Zeile ${e.zeile}:</b> ${esc(e.message)}`, 'nok'); return false; } if (!P.haupt.length) { meld('Schreibe zuerst Anweisungen in das Feld.', 'nok'); return false; } meld(''); R = lauf(P, welt); pos = 0; return true; }
  function zeig() {
    const b = R.bilder[pos]; $('welt').innerHTML = male({ ...welt, ...b.zusatz }); ed.marke(b.zeile, 'an'); $('stg').innerHTML = C.struktogramm(P.haupt, { an: b.zeile });
    const v = b.stapel.flatMap(s => s.vars).filter(x => x.art !== 'vorgegeben').map(x => `${x.n} = ${x.text}`).join(', '); $('info').textContent = `Schritt ${pos} von ${R.bilder.length - 1}${R.fehler ? '+' : ''}. Münzen dabei: ${b.zusatz.tasche}${v ? '. ' + v : ''}${b.ausgabe ? '. Ausgabe: ' + b.ausgabe.trim().replace(/\n/g, ' ') : ''}`;
  }
  function fertig() {
    halt(); if (R.fehler) { ed.marke(R.fehler.zeile); return meld(`<b>Angehalten in Zeile ${R.fehler.zeile}:</b> ${esc(R.fehler.message)}`, 'nok'); }
    const L = LV[lv], ok = (r, w) => !r.fehler && L.ok(r.ende, r.bilder[r.bilder.length - 1].ausgabe, w); if (!ok(R, welt)) return meld(`Das Programm ist zu Ende, aber die Aufgabe ist noch nicht gelöst. ${L.tipp}`, 'nok');
    const schlecht = L.w.findIndex(t => { const w = lese(t); return !ok(lauf(P, w), w); }); if (schlecht >= 0) return meld(`In dieser Welt klappt es. In <b>Welt ${schlecht + 1}</b> noch nicht. Wähle sie aus und probiere es dort.`, 'nok');
    const n = zaehle(P.haupt); if (L.max && n > L.max) return meld(`Das Ziel ist erreicht, aber mit ${n} Anweisungen. Erlaubt sind hier ${L.max}. Nutze Wiederholungen.`, 'nok');
    geloest.add(lv); $('lv').options[lv].textContent = `${lv + 1}. ${L.n} ✓`; meld(`<b>Geschafft${L.w.length > 1 ? ', in allen Welten' : ''}.</b> ${geloest.size} von ${LV.length} Aufgaben gelöst.${lv < LV.length - 1 ? ' <button class="btn kl" type="button" id="next">Nächste Aufgabe</button>' : ''}<details><summary>Beispiellösung vergleichen</summary>${C.html(L.m)}</details>`, 'ok');
    const x = $('next'); if (x) x.onclick = () => { lv++; $('lv').value = lv; level(); $('code').focus(); };
  }
  const weiter = () => { if (pos < R.bilder.length - 1) { pos++; zeig(); } if (pos >= R.bilder.length - 1) { fertig(); return false; } return true; };
  const takt = () => { clearInterval(uhr); uhr = setInterval(() => { if (!weiter()) halt(); }, 900 / 1.45 ** (+$('tempo').value - 1)); };
  $('los').onclick = () => { if (uhr) return halt(); if (!R || pos >= R.bilder.length - 1) { anfang(); if (!bereit()) return; zeig(); } $('los').textContent = 'Pause'; meld(''); takt(); };
  $('schritt').onclick = () => { halt(); if (!R || pos >= R.bilder.length - 1) { anfang(); if (bereit()) { zeig(); if (R.bilder.length < 2) fertig(); } return; } meld(''); weiter(); };
  $('reset').onclick = () => { anfang(); meld(''); lies(); }; $('tipp').onclick = () => meld('<b>Tipp:</b> ' + LV[lv].tipp); $('tempo').addEventListener('input', () => { $('tempoO').textContent = $('tempo').value; if (uhr) takt(); }); $('tempoO').textContent = $('tempo').value;

  // ---------- 2 Struktogramm lesen ----------
  const z = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), d = () => Math.random() < .5 ? 'dreheLinks' : 'dreheRechts';
  const VOR = [
    () => { const x = d(); return `for (int i = 0; i < ${z(2, 4)}; i++) {\n  robo.vor();\n}\nrobo.${x}();\nfor (int i = 0; i < ${z(1, 3)}; i++) {\n  robo.vor();\n}`; },
    () => { const x = d(); return `for (int i = 0; i < ${z(2, 4)}; i++) {\n  robo.vor();\n  robo.${x}();\n  robo.vor();\n  robo.${x === 'dreheLinks' ? 'dreheRechts' : 'dreheLinks'}();\n}`; },
    () => `while (robo.istVorneFrei()) {\n  robo.vor();\n}\nrobo.${d()}();\nfor (int i = 0; i < ${z(1, 2)}; i++) {\n  robo.vor();\n}`,
    () => `for (int i = 1; i <= ${z(3, 6)}; i++) {\n  if (robo.istVorneFrei()) {\n    robo.vor();\n  } else {\n    robo.${d()}();\n  }\n}`,
    () => `for (int i = 0; i < ${z(4, 6)}; i++) {\n  if (i % 2 == 0) {\n    robo.vor();\n  } else {\n    robo.${d()}();\n  }\n}`,
    () => `int n = ${z(1, 2)};\nwhile (n < ${z(4, 7)}) {\n  robo.vor();\n  n = n + ${z(1, 2)};\n}\nrobo.${d()}();\nrobo.vor();`,
    () => `while (!robo.istHierMuenze()) {\n  robo.vor();\n}\nrobo.nimm();\nrobo.${d()}();\nrobo.vor();`];
  let L = null, lGut = 0, lGes = 0, alt = '';
  function lneu() {
    for (let k = 0; k < 500; k++) { const q = PG.q(VOR[z(0, VOR.length - 1)]()), w = { b: 7, h: 6, wand: {}, m: {}, ziel: null, x: z(0, 6), y: z(0, 5), r: z(0, 3) }; if (/Muenze/.test(q)) { const n = z(2, 4); w.m[(w.x + n * DX[w.r]) + ',' + (w.y + n * DY[w.r])] = 1; } else if (Math.random() < .3) { const e = z(0, 6) + ',' + z(0, 5); if (e !== ort(w)) w.wand[e] = 1; }
      const p = J.uebersetze(q, OPT), r = lauf(p, w, 200); if (r.fehler || ort(r.ende) === ort(w) || q === alt) continue; alt = q; L = { q, w, p, r, soll: ort(r.ende), erst: true, fertig: false }; break; }
    lzeig(); $('lmeld').innerHTML = ''; $('ljava').innerHTML = ''; $('lcode').textContent = `Als ${PG.name} zeigen`;
  }
  function lzeig(o = {}) { $('lstg').innerHTML = C.struktogramm(L.p.haupt); $('lwelt').innerHTML = male(o.ende ? { ...L.w, ...L.r.bilder.at(-1).zusatz } : L.w, { klick: !L.fertig, ...o }); }
  function tippe(k) {
    if (!L || L.fertig) return; const ok = k === L.soll; if (L.erst) { lGes++; if (ok) lGut++; } L.erst = false; if (ok) { L.fertig = true; lzeig({ klick: true, gut: k, ende: true }); $('lwelt').querySelectorAll('.kl').forEach(g => { g.removeAttribute('tabindex'); }); } else { lzeig({ schl: k }); const g = $('lwelt').querySelector(`[data-k="${k}"]`); if (g) g.focus(); }
    $('lmeld').innerHTML = ok ? `<p class="meldung ok"><b>Richtig.</b> Das Programm führt ${L.r.bilder.filter(b => b.was === 'aus').length} Anweisungen aus.</p>` : '<p class="meldung nok">Dort steht er nicht. Achte auf die Blickrichtung am Anfang und zähle die Durchläufe.</p>'; $('lstand').textContent = `${lGut} von ${lGes} beim ersten Versuch richtig`;
  }
  $('lwelt').addEventListener('click', e => { const g = e.target.closest('[data-k]'); if (g) tippe(g.dataset.k); }); $('lwelt').addEventListener('keydown', e => { const g = e.target.closest('[data-k]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tippe(g.dataset.k); } });
  $('lneu').onclick = lneu; $('lcode').onclick = () => { const zu = !$('ljava').innerHTML; $('ljava').innerHTML = zu ? C.html(L.q) : ''; $('lcode').textContent = zu ? PG.name + ' ausblenden' : `Als ${PG.name} zeigen`; };
  LernLab.algo.lesen = () => L;

  auftraege($('a1'), PG.auf([
    { t: 'Aufgabe 3: Wie oft wird <code>robo.vor()</code> bei <code>for (int i = 2; i &lt;= 6; i++)</code> ausgeführt?', typ: 'zahl', richtig: 5, tol: .001, tipp: 'Zähle die Werte von i auf.', erkl: 'i nimmt die Werte 2, 3, 4, 5 und 6 an. Das sind fünf Durchläufe.' },
    { t: 'Aufgabe 4: Der Roboter steht schon vor der Wand. Wie oft läuft <code>while (robo.istVorneFrei())</code>?', typ: 'wahl', optionen: ['gar nicht', 'einmal', 'endlos', 'Das Programm meldet einen Fehler.'], richtig: 0, warum: ['', 'Die Bedingung wird vor dem ersten Durchlauf geprüft.', 'Endlos liefe die Schleife, wenn die Bedingung immer true wäre.', 'Die Methode istVorneFrei() darf man immer aufrufen.'], erkl: 'Die Bedingung ist sofort false. Der Rumpf der Schleife wird übersprungen.' },
    { t: 'Aufgabe 5: Lösche im Rumpf von while die Anweisung <code>robo.vor();</code>. Was passiert?', py: { t: 'Aufgabe 5: Ersetze im Rumpf von while die Anweisung <code>robo.vor()</code> durch <code>pass</code>. Was passiert?' }, typ: 'wahl', optionen: ['Die Schleife endet nie.', 'Die Schleife läuft genau einmal.', 'Das Programm lässt sich nicht starten.', 'Der Roboter läuft gegen die Wand.'], richtig: 0, erkl: 'Ohne vor() ändert sich an der Bedingung nichts. Das Labor bricht nach sehr vielen Schritten ab.' },
    { t: 'Wann nimmst du for und wann while?', typ: 'wahl', optionen: ['for bei bekannter Anzahl, while bei einer Bedingung', 'while bei bekannter Anzahl, for bei einer Bedingung', 'for nur zum Zählen von Münzen', 'Es ist immer egal, was besser lesbar ist.'], richtig: 0, warum: ['', 'Es ist genau umgekehrt üblich.', 'for eignet sich für jede Wiederholung mit bekannter Anzahl.', 'Ein passender Schleifentyp macht das Programm verständlicher.'], erkl: 'Steht die Anzahl vorher fest, passt die Wiederholung mit fester Anzahl. Sonst entscheidet eine Bedingung.' }]));
  level(); reiter('reiter', t => { if (t === 'lesen') { halt(); if (!L) lneu(); } });
})();
