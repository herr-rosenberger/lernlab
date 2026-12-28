// Φ-Tabelle der Standardnormalverteilung (z von 0,00 bis 3,49) mit Ablesehilfe in beide Richtungen
(() => {
  const { $, zahl } = LernLab.labor, St = LernLab.stochastik; if (new URLSearchParams(location.search).has('arbeitsblatt')) return $('tafel').remove();
  const de = (v, n) => v.toFixed(n).replace('.', ',').replace('-', '−'), W = Array.from({ length: 350 }, (_, i) => St.Phi(i / 100, 0, 1).toFixed(4));
  $('phi').innerHTML = `<thead><tr><th scope="col">z</th>${[...'0123456789'].map(j => `<th scope="col">0,0${j}</th>`).join('')}</tr></thead><tbody>${Array.from({ length: 35 }, (_, r) => `<tr><th scope="row">${de(r / 10, 1)}</th>${W.slice(10 * r, 10 * r + 10).map((w, j) => `<td data-i="${10 * r + j}">${w.replace('.', ',')}</td>`).join('')}</tr>`).join('')}</tbody>`;
  function markiere(i) {
    $('phi').querySelectorAll('.an,.spur').forEach(e => e.classList.remove('an', 'spur')); if (i === null) return;
    const td = $('phi').querySelector(`[data-i="${i}"]`), box = $('phi').parentElement; td.classList.add('an'); td.parentElement.firstElementChild.classList.add('spur'); $('phi').tHead.rows[0].cells[i % 10 + 1].classList.add('spur');
    box.scrollTop = td.offsetTop - box.clientHeight / 2; box.scrollLeft = td.offsetLeft - box.clientWidth / 2;
  }
  const ms = () => { const m = zahl($('tm').value), s = zahl($('ts').value); return Number.isFinite(m) && s > 0 ? [m, s] : null; }, stelle = i => `Zeile ${de(Math.floor(i / 10) / 10, 1)}, Spalte 0,0${i % 10}`;
  function vor() {
    const k = ms(), x = zahl($('tx').value); markiere(null);
    if (!k) return $('tZ').textContent = 'Gib μ und eine positive Standardabweichung σ ein.'; if (!Number.isFinite(x)) return $('tZ').textContent = 'Gib eine Grenze x ein.';
    const z = (x - k[0]) / k[1], i = Math.round(+(Math.abs(z) * 100).toFixed(6)), neg = z < 0 && i > 0, kopf = `z ${Math.abs(Math.abs(z) * 100 - i) < 1e-6 ? '=' : '≈'} ${de((neg ? -i : i) / 100, 2)}.`;
    if (i >= 350) return $('tZ').textContent = `${kopf} Das liegt außerhalb der Tabelle. Φ(x) ist fast ${neg ? '0' : '1'}.`;
    markiere(i); $('tZ').textContent = `${kopf} ${stelle(i)}: ${W[i].replace('.', ',')}. ${neg ? `z ist negativ, also Φ(x) ≈ 1 − ${W[i].replace('.', ',')} = ${de(1 - W[i], 4)}.` : `Also Φ(x) ≈ ${W[i].replace('.', ',')}.`}`;
  }
  function rueck() {
    const k = ms(), p = zahl($('tp').value); markiere(null); if (!$('tp').value.trim()) return $('tP').textContent = 'Gib eine Wahrscheinlichkeit zwischen 0 und 1 ein, zum Beispiel 0,975.';
    if (!(p > 0 && p < 1)) return $('tP').textContent = 'Die Wahrscheinlichkeit muss zwischen 0 und 1 liegen.';
    const neg = p < .5, q = neg ? 1 - p : p; if (q > +W[349]) return $('tP').textContent = 'Dieser Wert liegt außerhalb der Tabelle.';
    let i = 0; W.forEach((w, j) => { const d = Math.abs(w - q) - Math.abs(W[i] - q); if (d < -1e-9 || (d < 1e-9 && Math.abs(St.Phi(j / 100, 0, 1) - q) < Math.abs(St.Phi(i / 100, 0, 1) - q))) i = j; }); const z = (neg ? -i : i) / 100; markiere(i);
    const kurz = v => String(+v.toFixed(4)).replace('.', ',').replace('-', '−'); $('tP').textContent = `${neg ? `Der Wert ist kleiner als 0,5. Suche 1 − ${kurz(p)} = ${kurz(q)} und nimm z negativ. ` : ''}Der nächste Tabellenwert ist ${W[i].replace('.', ',')} (${stelle(i)}). Also z ≈ ${de(z, 2)}${k ? ` und x = μ + z · σ ≈ ${kurz(k[0] + z * k[1])}` : ''}.`;
  }
  ['tm', 'ts'].forEach(i => $(i).addEventListener('input', () => { rueck(); vor(); })); $('tx').addEventListener('input', vor); $('tp').addEventListener('input', rueck);
  LernLab.mathe($('tafel')); $('tm').value = '0'; $('ts').value = '1'; $('tx').value = '1'; rueck(); vor();
  $('tafel').addEventListener('toggle', () => { const a = $('phi').querySelector('.an'); if ($('tafel').open && a) markiere(+a.dataset.i); });
})();
