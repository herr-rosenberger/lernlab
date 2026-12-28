(() => {
  const $ = id => document.getElementById(id), r = String.raw;
  // Eintrag: [Titel, TeX-Formeln (Array), Hinweis]
  const A = [
    ['vek', 'Vektoren', [
      ['Verbindungsvektor', [r`\overrightarrow{AB}=\overrightarrow{OB}-\overrightarrow{OA}`], 'Spitze minus Fuß: Ortsvektor des Endpunkts minus Ortsvektor des Anfangspunkts.'],
      ['Betrag (Länge)', [r`|\vec{v}|=\sqrt{v_1^2+v_2^2+v_3^2}`], r`Abstand zweier Punkte: $|\overrightarrow{AB}|$. Einheitsvektor: $\vec{v}/|\vec{v}|$.`],
      ['Mittelpunkt einer Strecke', [r`\overrightarrow{OM}=\tfrac12(\overrightarrow{OA}+\overrightarrow{OB})`], ''],
      ['Skalarprodukt', [r`\vec{a}\circ\vec{b}=a_1b_1+a_2b_2+a_3b_3=|\vec{a}|\,|\vec{b}|\cos\varphi`], r`Ergebnis ist eine Zahl. $\vec{a}\perp\vec{b}\iff\vec{a}\circ\vec{b}=0$.`],
      ['Kreuzprodukt', [r`\vec{a}\times\vec{b}=\begin{pmatrix}a_2b_3-a_3b_2\\ a_3b_1-a_1b_3\\ a_1b_2-a_2b_1\end{pmatrix}`], r`Ergebnis ist ein Vektor, der auf $\vec{a}$ und $\vec{b}$ senkrecht steht.`],
      ['Kollinear und komplanar', [r`\vec{a}=k\,\vec{b}\qquad (\vec{a}\times\vec{b})\circ\vec{c}=0`], 'Kollinear: Vielfaches voneinander. Komplanar: drei Vektoren liegen in einer Ebene (Spatprodukt gleich 0).']
    ]],
    ['ger', 'Geraden', [
      ['Parameterform', [r`g:\ \vec{x}=\overrightarrow{OA}+\lambda\,\vec{u}\qquad\lambda\in\mathbb{R}`], r`$A$ Stützpunkt (Aufpunkt) mit Ortsvektor $\overrightarrow{OA}$, $\vec{u}$ Richtungsvektor.`],
      ['Gerade durch zwei Punkte', [r`g:\ \vec{x}=\overrightarrow{OA}+\lambda\,\overrightarrow{AB}`], ''],
      ['Punktprobe (Gerade)', [r`X\in g\iff \overrightarrow{OX}=\overrightarrow{OA}+\lambda\vec{u}\ \text{ist für ein }\lambda\text{ lösbar}`], r`Alle drei Koordinatengleichungen müssen mit demselben $\lambda$ stimmen. $\overrightarrow{OX}$ ist der Ortsvektor des geprüften Punktes $X$, $\overrightarrow{OA}$ der Ortsvektor des Stützpunkts $A$ von $g$.`]
    ]],
    ['eb', 'Ebenen', [
      ['Parameterform', [r`E:\ \vec{x}=\overrightarrow{OA}+\lambda\,\vec{u}+\mu\,\vec{v}`], r`$A$ Stützpunkt, $\vec{u}$ und $\vec{v}$ Spannvektoren, nicht kollinear.`],
      ['Normalenform', [r`E:\ \vec{n}\circ(\vec{x}-\overrightarrow{OA})=0`], r`Normalenvektor $\vec{n}$ steht senkrecht auf der Ebene.`],
      ['Koordinatenform', [r`E:\ ax_1+bx_2+cx_3=d\qquad\vec{n}=\begin{pmatrix}a\\b\\c\end{pmatrix}`], r`Aus der Normalenform durch Ausmultiplizieren: $d=\vec{n}\circ\overrightarrow{OA}$.`],
      ['Punktprobe (Ebene)', [r`X\in E\iff ax_1+bx_2+cx_3=d\ \text{gilt für die Koordinaten von }X`], 'Die Koordinaten von $X$ in die linke Seite der Koordinatenform einsetzen und mit $d$ vergleichen.'],
      ['Normalenvektor aus Spannvektoren', [r`\vec{n}=\vec{u}\times\vec{v}`], r`Jedes Vielfache ($\ne\vec{0}$) ist ebenfalls ein Normalenvektor.`],
      ['Spurpunkte', [r`x_2=x_3=0,\quad x_1=x_3=0,\quad x_1=x_2=0`], 'Schnittpunkte der Ebene mit den Koordinatenachsen.'],
      ['Besondere Lage', [r`d=0:\ \text{enthält }O\qquad x_i\text{ fehlt}:\ \parallel x_i\text{-Achse}`], 'Zum Beispiel $x_1+x_3=2$: parallel zur $x_2$-Achse.']
    ]],
    ['lage', 'Lage und Schnitt', [
      ['Gerade und Gerade', [r`\vec{u}=k\vec{v}\ \Rightarrow\ \text{identisch oder parallel}`, r`\vec{u}\ne k\vec{v}\ \Rightarrow\ \text{Schnittpunkt oder windschief}`], 'Bei kollinearen Richtungsvektoren entscheidet die Punktprobe. Sonst setzt man gleich und löst das LGS: lösbar gleich Schnittpunkt, nicht lösbar gleich windschief.'],
      ['Gerade und Ebene', [r`\vec{n}\circ\vec{u}=0\ \Rightarrow\ \text{parallel oder enthalten}`, r`\vec{n}\circ\vec{u}\ne0\ \Rightarrow\ \text{ein Schnittpunkt}`], r`Schnittpunkt: Geradengleichung in die Koordinatenform einsetzen und nach $\lambda$ auflösen.`],
      ['Ebene und Ebene', [r`\vec{n}_1=k\vec{n}_2\ \Rightarrow\ \text{parallel oder identisch}`, r`\text{sonst: Schnittgerade}`], 'Schnittgerade: Gleichungssystem mit zwei Gleichungen und drei Unbekannten, ein Parameter bleibt frei.']
    ]],
    ['abst', 'Abstände', [
      ['Punkt und Ebene', [r`d(P,E)=\dfrac{|\vec{n}\circ\overrightarrow{OP}-d|}{|\vec{n}|}`], r`Hessesche Normalenform mit $E:\ \vec{n}\circ\vec{x}=d$. Man setzt die Koordinaten von $P$ in die linke Seite der Koordinatenform ein. Das Vorzeichen ohne Betrag zeigt die Seite der Ebene.`],
      ['Punkt und Gerade', [r`d(P,g)=\dfrac{|\overrightarrow{AP}\times\vec{u}|}{|\vec{u}|}`], r`$A$ ist ein beliebiger Punkt von $g$ (zum Beispiel der Aufpunkt). Alternativ: Hilfsebene durch $P$ senkrecht zu $g$, Lotfußpunkt $F$ bestimmen, $d=|\overrightarrow{PF}|$.`],
      ['Windschiefe Geraden', [r`d(g,h)=\dfrac{|\overrightarrow{AB}\circ(\vec{u}\times\vec{v})|}{|\vec{u}\times\vec{v}|}`], r`$A$ Stützpunkt von $g$, $B$ Stützpunkt von $h$, $\vec{u}$ und $\vec{v}$ Richtungsvektoren.`],
      ['Parallele Objekte', [r`d(E_1,E_2)=d(P,E_2)\ \text{mit}\ P\in E_1`], 'Auch für Gerade und parallele Ebene: einen Punkt wählen und dessen Abstand berechnen.'],
      ['Spiegelung am Lotfuß', [r`\overrightarrow{OP'}=2\cdot\overrightarrow{OF}-\overrightarrow{OP}`], '$F$ ist Lotfußpunkt von $P$ auf Ebene oder Gerade.']
    ]],
    ['wink', 'Winkel', [
      ['Gerade und Gerade', [r`\cos\varphi=\dfrac{|\vec{u}\circ\vec{v}|}{|\vec{u}|\,|\vec{v}|}`], r`Schnittwinkel liegt zwischen $0^\circ$ und $90^\circ$ (Betrag im Zähler).`],
      ['Gerade und Ebene', [r`\sin\varphi=\dfrac{|\vec{u}\circ\vec{n}|}{|\vec{u}|\,|\vec{n}|}`], 'Sinus, nicht Kosinus: der Normalenvektor steht senkrecht zur Ebene.'],
      ['Ebene und Ebene', [r`\cos\varphi=\dfrac{|\vec{n}_1\circ\vec{n}_2|}{|\vec{n}_1|\,|\vec{n}_2|}`], ''],
      ['Winkel im Dreieck', [r`\cos\alpha=\dfrac{\overrightarrow{AB}\circ\overrightarrow{AC}}{|\overrightarrow{AB}|\,|\overrightarrow{AC}|}`], 'Ohne Betrag im Zähler, denn Dreieckswinkel können stumpf sein.']
    ]],
    ['fl', 'Flächen und Volumen', [
      ['Parallelogramm', [r`A=|\vec{u}\times\vec{v}|`], ''],
      ['Dreieck', [r`A=\tfrac12\,|\overrightarrow{AB}\times\overrightarrow{AC}|`], ''],
      ['Spat (Parallelepiped)', [r`V=|(\vec{a}\times\vec{b})\circ\vec{c}|`], 'Spatprodukt.'],
      ['Pyramide und Tetraeder', [r`V=\tfrac13\,G\,h`, r`V_{\text{Tetraeder}}=\tfrac16\,|(\vec{a}\times\vec{b})\circ\vec{c}|`], '$G$ Grundfläche, $h$ Höhe, zum Beispiel $h=d(S,E)$.']
    ]],
    ['kug', 'Kugeln', [
      ['Kugelgleichung', [r`K:\ |\vec{x}-\overrightarrow{OM}|^2=r^2`, r`(x_1-m_1)^2+(x_2-m_2)^2+(x_3-m_3)^2=r^2`], 'Mittelpunkt $M$, Radius $r$.'],
      ['Punkt und Kugel', [r`|\overrightarrow{MP}|<r,\ =r,\ >r`], 'Innerhalb, auf der Kugel, außerhalb.'],
      ['Gerade und Kugel', [r`\text{Einsetzen: }\ a\lambda^2+b\lambda+c=0`], 'Diskriminante $D>0$: Sekante (zwei Punkte), $D=0$: Tangente, $D<0$: Passante.'],
      ['Ebene und Kugel', [r`d=d(M,E)`, r`\rho=\sqrt{r^2-d^2}`], r`$d<r$: Schnittkreis mit Radius $\rho$ um den Lotfußpunkt von $M$. $d=r$: Berührpunkt. $d>r$: kein Schnitt.`],
      ['Tangentialebene', [r`\overrightarrow{MP}\circ(\vec{x}-\overrightarrow{OP})=0`], r`Im Punkt $P$ der Kugel: Normalenvektor ist $\overrightarrow{MP}$.`]
    ]],
    ['lgs', 'Gleichungssysteme (Gauß)', [
      ['Zeilenumformungen', [r`Z_i\leftrightarrow Z_j\qquad Z_i\to c\cdot Z_i\ (c\ne0)\qquad Z_i\to Z_i+c\cdot Z_j`], 'Ziel: Stufenform, dann von unten nach oben auflösen.'],
      ['Lösungsfälle', [r`\text{eindeutig}\quad\text{keine}\ (0=c\ne0)\quad\text{unendlich viele}\ (0=0)`], 'Bei unendlich vielen Lösungen bleibt ein Parameter frei.']
    ]]
  ];
  // Fachbegriffe: [Begriff, Erklärung]
  const F = [
    ['Aufpunkt, Stützvektor', r`Ortsvektor eines Punktes, von dem aus eine Gerade oder Ebene beschrieben wird.`],
    ['Richtungsvektor', r`Vektor $\vec{u}$, der die Richtung einer Geraden angibt.`],
    ['Spannvektoren', r`Zwei nicht kollineare Vektoren $\vec{u}$, $\vec{v}$, die eine Ebene aufspannen.`],
    ['Normalenvektor', r`Vektor $\vec{n}\ne\vec{0}$, der auf einer Ebene senkrecht steht.`],
    ['Parameter', r`Variable ($\lambda$, $\mu$), die alle Punkte einer Geraden oder Ebene durchläuft.`],
    ['Parameterform', r`Darstellung mit Stützvektor, Richtungs- bzw. Spannvektoren und Parametern.`],
    ['Normalenform', r`Darstellung $\vec{n}\circ(\vec{x}-\overrightarrow{OA})=0$.`],
    ['Koordinatenform', r`Darstellung $ax_1+bx_2+cx_3=d$ einer Ebene.`],
    ['Ortsvektor', r`Vektor vom Ursprung $O$ zu einem Punkt.`],
    ['Linearkombination', r`Summe von Vielfachen von Vektoren, zum Beispiel $\lambda\vec{u}+\mu\vec{v}$.`],
    ['kollinear', r`Zwei Vektoren sind Vielfache voneinander (parallel).`],
    ['komplanar', r`Drei Vektoren liegen in einer gemeinsamen Ebene (linear abhängig).`],
    ['orthogonal', r`Senkrecht zueinander, Skalarprodukt gleich 0.`],
    ['Einheitsvektor', r`Vektor der Länge 1.`],
    ['windschief', r`Zwei Geraden, die weder parallel sind noch einen Schnittpunkt haben.`],
    ['Schnittwinkel', r`Winkel zwischen zwei Objekten, immer zwischen $0^\circ$ und $90^\circ$.`],
    ['Spurpunkt', r`Schnittpunkt einer Geraden oder Ebene mit einer Koordinatenachse oder -ebene.`],
    ['Spurgerade', r`Schnittgerade einer Ebene mit einer Koordinatenebene.`],
    ['Lot', r`Gerade durch einen Punkt, die senkrecht auf einer Ebene oder Geraden steht.`],
    ['Lotfußpunkt', r`Schnittpunkt des Lots mit der Ebene bzw. Geraden; kürzeste Entfernung zum Punkt.`],
    ['Hilfsebene', r`Ebene durch einen Punkt senkrecht zu einer Geraden, zum Bestimmen des Lotfußpunkts.`],
    ['Spiegelpunkt', r`Punkt $P'$ mit $\overrightarrow{OP'}=2\cdot\overrightarrow{OF}-\overrightarrow{OP}$ ($F$ Lotfußpunkt).`],
    ['Spatprodukt', r`Zahl $(\vec{a}\times\vec{b})\circ\vec{c}$; Betrag ist das Volumen des Spats.`],
    ['Spat', r`Von drei Vektoren aufgespannter Körper (Parallelepiped).`],
    ['Sekante, Tangente, Passante', r`Gerade mit zwei, einem bzw. keinem gemeinsamen Punkt mit der Kugel.`],
    ['Tangentialebene', r`Ebene, die die Kugel in genau einem Punkt berührt.`],
    ['Schnittkreis', r`Schnittmenge von Kugel und Ebene mit $d<r$.`],
    ['Diskriminante', r`Ausdruck $D=b^2-4ac$ unter der Wurzel der Lösungsformel; entscheidet über die Anzahl der Lösungen.`],
    ['Stufenform', r`Gleichungssystem nach dem Gauß-Verfahren, in dem von Zeile zu Zeile mehr Variablen fehlen.`]
  ];
  let abfrage = false, filter = '', kompakt = false;
  const KOMPAKT = new Set(['vek:Verbindungsvektor', 'vek:Betrag (Länge)', 'vek:Skalarprodukt', 'vek:Kreuzprodukt', 'ger:Parameterform', 'eb:Parameterform', 'eb:Normalenform', 'eb:Koordinatenform', 'eb:Normalenvektor aus Spannvektoren', 'lage:Gerade und Ebene', 'lage:Ebene und Ebene', 'abst:Punkt und Ebene', 'abst:Punkt und Gerade', 'abst:Windschiefe Geraden', 'abst:Spiegelung am Lotfuß', 'wink:Gerade und Gerade', 'wink:Gerade und Ebene', 'wink:Ebene und Ebene', 'fl:Parallelogramm', 'fl:Dreieck', 'fl:Spat (Parallelepiped)', 'fl:Pyramide und Tetraeder', 'kug:Kugelgleichung', 'kug:Gerade und Kugel', 'kug:Ebene und Kugel', 'kug:Tangentialebene']);
  const norm = s => s.toLowerCase().replace(/\$[^$]*\$/g, ' ').replace(/\\[a-z]+/g, ' ');
  const lt = s => String(s).replace(/</g, '&lt;');
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  function bau() {
    const blatt = $('blatt'); blatt.innerHTML = ''; blatt.classList.toggle('kompakt', kompakt); let n = 0;
    const q = filter.trim().toLowerCase();
    A.forEach(([id, titel, eintraege]) => {
      const hit = eintraege.filter(e => (!kompakt || KOMPAKT.has(id + ':' + e[0])) && (!q || (titel + ' ' + e[0] + ' ' + e[2]).toLowerCase().includes(q)));
      if (!hit.length) return;
      const sec = el('section', 'ms'); sec.id = 'ab-' + id; sec.appendChild(el('h2', '', titel));
      hit.forEach(([t, fs, h]) => {
        n++; const box = el('div', 'regel me'); box.appendChild(el('p', '', '<strong>' + t + '</strong>'));
        const fb = el('div', 'me-formel'); fs.forEach(f => fb.appendChild(el('p', 'me-f', '$$' + lt(f) + '$$')));
        if (h) fb.appendChild(el('p', 'me-h muted', lt(h)));
        if (abfrage) { fb.hidden = true; const b = el('button', 'btn ghost noprint', 'Aufdecken'); b.type = 'button'; b.onclick = () => { fb.hidden = !fb.hidden; b.textContent = fb.hidden ? 'Aufdecken' : 'Verdecken'; if (!fb.hidden && LernLab.mathe) LernLab.mathe(fb); }; box.appendChild(b); }
        box.appendChild(fb); sec.appendChild(box);
      });
      blatt.appendChild(sec);
    });
    const fh = kompakt ? [] : F.filter(([b, d]) => !q || (b + ' ' + norm(d)).toLowerCase().includes(q));
    if (fh.length) {
      const sec = el('section', 'ms'); sec.id = 'ab-begr'; sec.appendChild(el('h2', '', 'Fachbegriffe'));
      const dl = el('dl', 'me-dl');
      fh.forEach(([b, d]) => { n++; dl.appendChild(el('dt', '', b)); const dd = el('dd', '', lt(d)); if (abfrage) { dd.hidden = true; const bt = el('button', 'btn ghost noprint', 'Aufdecken'); bt.type = 'button'; bt.onclick = () => { dd.hidden = !dd.hidden; bt.textContent = dd.hidden ? 'Aufdecken' : 'Verdecken'; if (!dd.hidden && LernLab.mathe) LernLab.mathe(dd); }; dl.lastChild.appendChild(document.createTextNode(' ')); dl.lastChild.appendChild(bt); } dl.appendChild(dd); });
      sec.appendChild(dl); blatt.appendChild(sec);
    }
    $('treffer').textContent = n ? n + (n === 1 ? ' Eintrag' : ' Einträge') : 'Kein Eintrag gefunden. Versuche einen anderen Suchbegriff.';
    if (LernLab.mathe) LernLab.mathe(blatt);
  }
  function inhalt() {
    const nav = $('blatt-nav'); nav.innerHTML = '';
    [...A.map(a => [a[0], a[1]]), ['begr', 'Fachbegriffe']].forEach(([id, t]) => { const a = el('a', 'btn ghost', t); a.href = '#ab-' + id; nav.appendChild(a); nav.appendChild(document.createTextNode(' ')); });
  }
  $('suche').addEventListener('input', e => { filter = e.target.value; bau(); });
  $('abfrage').addEventListener('click', e => { abfrage = !abfrage; e.target.setAttribute('aria-pressed', abfrage); e.target.textContent = abfrage ? 'Abfragemodus beenden' : 'Abfragemodus: Formeln verdecken'; bau(); });
  $('druck').addEventListener('click', () => { if (abfrage) { abfrage = false; $('abfrage').setAttribute('aria-pressed', false); $('abfrage').textContent = 'Abfragemodus: Formeln verdecken'; bau(); } window.print(); });
  $('kompakt').addEventListener('click', e => { kompakt = !kompakt; e.target.setAttribute('aria-pressed', kompakt); e.target.textContent = kompakt ? 'Vollständiges Merkblatt zeigen' : 'Kompaktansicht (zum Drucken)'; $('blatt-nav').hidden = kompakt; bau(); });
  inhalt(); bau();
})();
