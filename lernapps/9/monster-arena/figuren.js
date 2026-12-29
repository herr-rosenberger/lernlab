// Bilder der Pokémon: Nr. 1 bis 386 als Sprite aus ../pokedex/sprites/ (Copyright The Pokémon Company, siehe ../pokedex/daten-lizenz.txt).
// Eigene Monster der Schüler (ab Nr. 1001) bekommen eine selbst entworfene Fantasiefigur als SVG, deren Aussehen nur aus Nummer und Typ folgt.
(() => {
  const FARBE = { Feuer: ['#e2703a', '#ffd3a8'], Wasser: ['#3f86c9', '#c9e6fb'], Pflanze: ['#4f9d5b', '#d5efc4'], Normal: ['#8b7bb5', '#e6dcf5'] };
  const KOERPER = ['M50 26C72 26 82 44 82 62S68 90 50 90 18 80 18 62 28 26 50 26Z', 'M50 22C64 22 68 36 72 52S84 90 50 90 24 70 28 52 36 22 50 22Z', 'M26 34Q50 20 74 34 86 60 76 84 50 94 24 84 14 60 26 34Z', 'M50 34C80 34 90 52 86 70S70 90 50 90 18 88 14 70 20 34 50 34Z', 'M50 22L78 44 80 74 62 90H38L20 74 22 44Z'];
  const OHREN = ['<circle cx="29" cy="30" r="9"/><circle cx="71" cy="30" r="9"/>', '<path d="M38 32Q30 10 18 12M62 32Q70 10 82 12" fill="none" stroke-width="4"/><circle cx="18" cy="12" r="5"/><circle cx="82" cy="12" r="5"/>', '<path d="M40 30L50 8 60 30Z"/>', '<path d="M24 42Q4 34 8 58 20 60 26 54ZM76 42Q96 34 92 58 80 60 74 54Z"/>', '<path d="M30 34L34 14 44 28 50 10 56 28 66 14 70 34Z"/>', '<path d="M34 30Q26 18 32 8 42 16 42 28ZM66 30Q74 18 68 8 58 16 58 28Z"/>'];
  const AUGEN = [d => `<circle cx="39" cy="52" r="7" fill="#fff"/><circle cx="61" cy="52" r="7" fill="#fff"/><circle cx="${39 + d}" cy="53" r="3.4"/><circle cx="${61 + d}" cy="53" r="3.4"/>`, d => `<circle cx="50" cy="50" r="11" fill="#fff"/><circle cx="${50 + d * 1.6}" cy="51" r="5"/>`, d => `<ellipse cx="40" cy="52" rx="4" ry="6"/><ellipse cx="60" cy="52" rx="4" ry="6"/><circle cx="${41 + d / 2}" cy="50" r="1.5" fill="#fff"/><circle cx="${61 + d / 2}" cy="50" r="1.5" fill="#fff"/>`, d => `<circle cx="33" cy="54" r="5" fill="#fff"/><circle cx="50" cy="46" r="6" fill="#fff"/><circle cx="67" cy="54" r="5" fill="#fff"/><circle cx="${33 + d}" cy="54" r="2.4"/><circle cx="${50 + d}" cy="46" r="3"/><circle cx="${67 + d}" cy="54" r="2.4"/>`];
  const MUND = ['M42 66Q50 74 58 66', 'M40 68H60', 'M42 66Q50 78 58 66Z', 'M43 70Q50 63 57 70'];
  const MUSTER = [b => `<ellipse cx="50" cy="80" rx="17" ry="9" fill="${b}"/>`, b => `<circle cx="28" cy="66" r="4" fill="${b}"/><circle cx="72" cy="66" r="4" fill="${b}"/><circle cx="50" cy="82" r="4" fill="${b}"/>`, b => `<path d="M30 78Q50 88 70 78M34 84Q50 92 66 84" fill="none" stroke="${b}" stroke-width="3"/>`];
  const ORT = new URL('../pokedex/sprites/', document.currentScript.src).href;
  // o: {nr, typ, besiegt?, links? (steht links und schaut nach rechts)}
  function figur(o) {
    if (o.nr >= 1 && o.nr <= 386) return `<img class="ma-fig sprite${o.besiegt ? ' aus' : ''}${o.links ? ' links' : ''}" src="${ORT}${o.nr}.png" width="96" height="96" alt="">`;
    const [f, b] = FARBE[o.typ] || FARBE.Normal, n = o.nr, w = (k, l) => l[(n * k + (n >> 2)) % l.length], d = o.links ? 2 : -2, rand = `stroke="#1f2937" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
    const auge = o.besiegt ? '<path d="M34 47l10 10M44 47l-10 10M56 47l10 10M66 47l-10 10" fill="none" stroke-width="3"/>' : w(3, AUGEN)(d);
    return `<svg class="ma-fig${o.besiegt ? ' aus' : ''}" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="94" rx="32" ry="4" fill="#0003"/><g ${rand}><g fill="${f}">${w(5, OHREN)}<path d="M30 84v10h12v-8M58 86v8h12v-10"/><path d="${w(1, KOERPER)}"/></g></g>${w(7, MUSTER)(b)}<g fill="#1f2937" stroke="#1f2937" stroke-width="1.5" stroke-linecap="round">${auge}<path d="${w(11, MUND)}" fill="none" stroke-width="2.5"/></g></svg>`;
  }
  LernLab.figur = figur;
})();
