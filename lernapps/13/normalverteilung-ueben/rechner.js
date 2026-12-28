// Kleiner Rechner für die Normalverteilung neben den Aufgaben: Wahrscheinlichkeit für ein Intervall und Umkehrung
(() => {
  const { $, fmt, zahl } = LernLab.labor, St = LernLab.stochastik; if (new URLSearchParams(location.search).has('arbeitsblatt')) return $('rechner').remove();
  function rechne() {
    const m = zahl($('nm').value), s = zahl($('ns').value), p = zahl($('np').value), a = $('na').value.trim() ? zahl($('na').value) : -Infinity, b = $('nb').value.trim() ? zahl($('nb').value) : Infinity, ok = Number.isFinite(m) && s > 0;
    $('nP').textContent = !ok ? 'Gib μ und eine positive Standardabweichung σ ein.' : Number.isNaN(a) || Number.isNaN(b) ? 'Eine Grenze ist keine Zahl.' : a > b ? 'Die untere Grenze muss kleiner als die obere sein.' : `Wahrscheinlichkeit: ${fmt(St.zwischen(a, b, m, s), 6)}`;
    $('nC').textContent = $('np').value.trim() === '' ? 'Gib eine Wahrscheinlichkeit zwischen 0 und 1 ein, zum Beispiel 0,95.' : !(p > 0 && p < 1) ? 'Die Wahrscheinlichkeit muss zwischen 0 und 1 liegen.' : ok ? `c = ${fmt(St.grenze(p, m, s), 5).replace('-', '−')}` : 'Gib oben μ und σ ein.';
  }
  ['nm', 'ns', 'na', 'nb', 'np'].forEach(i => $(i).addEventListener('input', rechne)); $('nm').value = '0'; $('ns').value = '1'; rechne();
})();
