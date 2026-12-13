// Como o chão de uma área funda é montado (puro): que imagem vai em cada lugar, onde a parede faz sombra e
// que cor o chão ganha em manchas largas. Sai sempre igual para o mesmo mapa. `MapScene.drawRegion` assa tudo
// numa textura só.
import { REGION_ART, regionTile } from './regionArt.js';
import { hash, vnoise } from './sculpt.js';

const T = 32;
const FLOOR = new Set(['.', ',']);
const seedOf = (text) => [...text].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);

// as duas cores que mancham o chão de cada lugar
const WASH = {
  hospital: [0x1f5a60, 0x7a5a30], metro: [0x6a3a20, 0x203a5a], dam: [0x0f5050, 0x5a5a20], drowned: [0x20207a, 0x0f5a5a],
  glass: [0x5a30a0, 0x10a0a0], ruins: [0x5030a0, 0x8a5a20], ash: [0xa03a10, 0x2a2040], cathedral: [0x8a2070, 0x2040a0],
};

export function regionLayers(map) {
  const { rows, theme } = map;
  const seed = seedOf(theme + rows.join(''));
  const at = (x, y) => rows[y]?.[x] ?? '#';
  const many = (kind) => Object.keys(REGION_ART).filter((k) => k.startsWith(`rg-${theme}-${kind}-`));
  const [decals, walls, bigs, floats] = [many('decal'), many('wall'), many('big'), many('float')];
  const versions = { floor: many('floor'), alt: many('alt') };
  const images = [];
  const extras = [];
  const shades = [];
  const washes = [];
  const taken = new Set();
  const open = (x, y) => FLOOR.has(at(x, y)) && !taken.has(`${x},${y}`);

  // peças grandes primeiro: pedem um quadrado de chão livre, longe umas das outras
  rows.forEach((row, y) => [...row].forEach((_, x) => {
    const free = [[0, 0], [1, 0], [0, 1], [1, 1]].every(([dx, dy]) => open(x + dx, y + dy));
    if (!free || hash(x, y, seed + 1) > 0.05) return;
    extras.push({ key: bigs[Math.floor(hash(x, y, seed + 2) * bigs.length)], x: x * T, y: y * T });
    for (let dy = -4; dy <= 5; dy++) for (let dx = -4; dx <= 5; dx++) taken.add(`${x + dx},${y + dy}`);
  }));
  taken.clear();
  for (const big of extras) for (const dx of [0, 1]) for (const dy of [0, 1]) taken.add(`${big.x / T + dx},${big.y / T + dy}`);

  let wallCount = 0;
  rows.forEach((row, y) => [...row].forEach((tile, x) => {
    let key = regionTile(map, x, y);
    const name = key.split('-').pop();
    // um tile em três mostra o chão gasto
    if (versions[name] && hash(x, y, seed) < 0.36) key = versions[name][Math.floor(hash(x, y, seed + 3) * versions[name].length)];
    images.push({ key, x: x * T, y: y * T });
    if (open(x, y)) {
      // junto às paredes junta mais coisa
      const crowded = at(x, y - 1) === '#' || at(x - 1, y) === '#' || at(x + 1, y) === '#';
      if (hash(x, y, seed + 4) < (crowded ? 0.26 : 0.11)) extras.push({ key: decals[Math.floor(hash(x, y, seed + 5) * decals.length)], x: x * T, y: y * T });
    }
    if (tile !== '#' && tile !== '~') {
      if (at(x, y - 1) === '#') shades.push({ x: x * T, y: y * T, side: 'top' });
      if (at(x - 1, y) === '#') shades.push({ x: x * T, y: y * T, side: 'left' });
      if (at(x + 1, y) === '#') shades.push({ x: x * T, y: y * T, side: 'right' });
    }
    if (tile === '#') {
      if (key.endsWith('-face')) {
        // enfeite a cada três ou quatro tiles de parede, sem repetir o vizinho
        if ((x + Math.floor(hash(y, 1, seed) * 3)) % 3 === 0 && hash(x, y, seed + 6) < 0.8) {
          extras.push({ key: walls[wallCount++ % walls.length], x: x * T, y: y * T });
        }
      } else {
        // beira do topo da parede virada para onde se anda: é o que dá altura
        for (const [side, dx, dy] of [['north', 0, -1], ['west', -1, 0], ['east', 1, 0]]) {
          if (at(x + dx, y + dy) !== '#') shades.push({ x: x * T, y: y * T, side: `rim-${side}` });
        }
      }
    }
    if (tile === '~') {
      // no meio da água ou do vazio, o que ficou boiando
      if (floats.length && !key.endsWith('-edge') && hash(x, y, seed + 9) < 0.09) extras.push({ key: floats[Math.floor(hash(x, y, seed + 10) * floats.length)], x: x * T, y: y * T });
      for (const [side, dx, dy] of [['west', -1, 0], ['east', 1, 0], ['south', 0, 1]]) {
        if (FLOOR.has(at(x + dx, y + dy))) shades.push({ x: x * T, y: y * T, side: `rim-${side}` });
      }
    }
  }));

  const [first, second] = WASH[theme] ?? [0x301860, 0x604020];
  const CELL = 8;
  for (let y = 0; y < rows.length * T; y += CELL) {
    for (let x = 0; x < rows[0].length * T; x += CELL) {
      // bordas tremidas para a mancha não virar quadrado
      const jitter = (hash(x, y, seed) - 0.5) * 0.12;
      for (const [color, n] of [[first, vnoise(x / 150, y / 150, seed + 7)], [second, vnoise(x / 96, y / 96, seed + 8)]]) {
        const strength = n + jitter - 0.52;
        if (strength > 0) washes.push({ x, y, size: CELL, color, alpha: Math.min(0.34, Math.ceil(strength * 9) * 0.07) });
      }
    }
  }
  return { images: [...images, ...extras], shades, washes, floors: images.length };
}
