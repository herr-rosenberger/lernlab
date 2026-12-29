// 30 Pokémon für die Monster-Arena: Nummer, deutscher Name, Klasse im Projekt, KP, Angriff, Nummer der Vorstufe (0 = keine in dieser Auswahl).
// Einmalig abgerufen von der PokéAPI (https://pokeapi.co). Copyright (c) 2013–2023 Paul Hallett and PokéAPI contributors, BSD 3-Clause, Wortlaut in daten-lizenz.txt.
// Pokémon und die Namen der Figuren sind Marken von Nintendo. Die Bilder in ../pokedex/sprites/ sind Copyright The Pokémon Company.
// „Normal“ steht hier für alle Typen ohne eigene Unterklasse. Die Nummern sind die späteren Primär- und Fremdschlüssel (Inf10 1).
(() => {
  const POKEMON = [
    [1, 'Bisasam', 'Pflanze', 45, 49, 0],
    [2, 'Bisaknosp', 'Pflanze', 60, 62, 1],
    [3, 'Bisaflor', 'Pflanze', 80, 82, 2],
    [4, 'Glumanda', 'Feuer', 39, 52, 0],
    [5, 'Glutexo', 'Feuer', 58, 64, 4],
    [6, 'Glurak', 'Feuer', 78, 84, 5],
    [7, 'Schiggy', 'Wasser', 44, 48, 0],
    [8, 'Schillok', 'Wasser', 59, 63, 7],
    [9, 'Turtok', 'Wasser', 79, 83, 8],
    [25, 'Pikachu', 'Normal', 35, 55, 0],
    [26, 'Raichu', 'Normal', 60, 90, 25],
    [37, 'Vulpix', 'Feuer', 38, 41, 0],
    [39, 'Pummeluff', 'Normal', 115, 45, 0],
    [43, 'Myrapla', 'Pflanze', 45, 50, 0],
    [50, 'Digda', 'Normal', 10, 55, 0],
    [52, 'Mauzi', 'Normal', 40, 45, 0],
    [58, 'Fukano', 'Feuer', 55, 70, 0],
    [60, 'Quapsel', 'Wasser', 40, 50, 0],
    [69, 'Knofensa', 'Pflanze', 50, 75, 0],
    [77, 'Ponita', 'Feuer', 50, 85, 0],
    [129, 'Karpador', 'Wasser', 20, 10, 0],
    [130, 'Garados', 'Wasser', 95, 125, 129],
    [131, 'Lapras', 'Wasser', 130, 85, 0],
    [133, 'Evoli', 'Normal', 55, 55, 0],
    [134, 'Aquana', 'Wasser', 130, 65, 133],
    [135, 'Blitza', 'Normal', 65, 65, 133],
    [136, 'Flamara', 'Feuer', 65, 130, 133],
    [143, 'Relaxo', 'Normal', 160, 110, 0],
    [152, 'Endivie', 'Pflanze', 45, 49, 0],
    [155, 'Feurigel', 'Feuer', 39, 52, 0]
  ].map(([nr, name, typ, kp, angriff, vorstufe]) => ({ nr, name, typ, kp, angriff, vorstufe }));
  const G = typeof window !== 'undefined' ? window : globalThis; (G.LernLab = G.LernLab || {}).pokemon = POKEMON; if (typeof module !== 'undefined') module.exports = POKEMON;
})();
