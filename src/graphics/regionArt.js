// Chão, parede e água de cada região dos sinos (puro). Cada chave é [largura, altura, pintura].
import { mix, paintAll, shade } from './artKit.js';
import { hash, vnoise } from './sculpt.js';
import { DETAIL } from './regionDetail.js';

const noisy = (c, x, y, seed, amount = 0.3) => mix(c, shade(c, 0.6), vnoise(x / 6, y / 6, seed) * amount + (hash(x, y, seed) < 0.04 ? 0.2 : 0));

// ladrilho ou laje de `w` x `h`, com rejunte e um fio de luz em cima
const slab = (color, w, h, seed, offset = 0) => (s) => paintAll(s, (x, y) => {
  const u = (x + (Math.floor(y / h) % 2) * offset) % w;
  const v = y % h;
  if (u === w - 1 || v === h - 1) return shade(color, 0.55);
  if (v === 0) return mix(noisy(color, x, y, seed), 0xffffff, 0.16);
  return noisy(color, x, y, seed);
});

const rail = (s) => paintAll(s, (x, y) => {
  if (y === 6 || y === 25) return 0xaab0bc;
  if (y === 7 || y === 8 || y === 26 || y === 27) return 0x565c6a;
  if (x % 16 >= 5 && x % 16 <= 10 && y >= 3 && y <= 29) return noisy(0x4a3428, x, y, 5);
  return noisy(0x35303a, x, y, 6, 0.7);
});

const water = (base, glint) => (s) => paintAll(s, (x, y) => {
  const wave = Math.sin((x / 32) * Math.PI * 4 + Math.sin((y / 32) * Math.PI * 2) * 2 + y * 0.6);
  if (wave > 0.93 && y % 8 < 2) return glint;
  return noisy(base, x, y, 7, 0.5);
});

// parede vista de frente: tijolo ou azulejo, faixa de rodapé e sombra no pé
const face = (color, w, h, band, seed) => (s) => {
  slab(color, w, h, seed, w / 2)(s);
  paintAll(s, (x, y) => {
    const c = s.px[y * s.w + x];
    if (y < 3) return shade(color, 0.4);
    if (y >= 22 && y < 26) return noisy(band, x, y, seed);
    return y >= 28 ? shade(c, 0.45) : c;
  });
};

// topo da parede: escuro, com borda clara para ler onde não se passa
const top = (color, seed) => (s) => paintAll(s, (x, y) => {
  if (hash(x, y, seed + 1) < 0.02) return mix(color, 0xffffff, 0.14);
  return noisy(shade(color, (x + y * 3) % 16 < 2 ? 0.85 : 1), x, y, seed, 0.6);
});

// beira de pedra entre o chão e a água
const edge = (stone, liquid) => (s) => paintAll(s, (x, y) => {
  if (y < 6) return noisy(stone, x, y, 8);
  if (y < 14) return shade(noisy(stone, x, y, 9), 0.5);
  return y < 16 ? mix(liquid, 0xffffff, 0.25) : noisy(liquid, x, y, 7, 0.5);
});

const THEMES = {
  hospital: {
    floor: slab(0xc4d2cc, 16, 16, 1), alt: slab(0x9a8f86, 32, 16, 2, 16),
    face: face(0x7fa8a4, 16, 10, 0x3f6a70, 3), top: top(0x2a3a46, 4),
  },
  metro: {
    floor: slab(0x5a5660, 32, 32, 11), alt: slab(0x8a8478, 16, 16, 12), rail,
    face: face(0x6e4a3e, 16, 8, 0xc9a23c, 13), top: top(0x1c161e, 14),
  },
  dam: {
    floor: slab(0x7c7a6e, 32, 16, 21, 16), alt: slab(0x8c6a48, 32, 8, 22, 12),
    face: face(0x55645e, 32, 12, 0x2e4a40, 23), top: top(0x1e2a28, 24),
    water: water(0x123c46, 0x4f9aa0), edge: edge(0x7c7a6e, 0x123c46),
  },
  drowned: {
    floor: slab(0x45455c, 16, 8, 31, 8), alt: slab(0x6a6478, 16, 16, 32),
    face: face(0x4c4668, 16, 8, 0x332e50, 33), top: top(0x181430, 34),
    water: water(0x191a48, 0x6a70c0), edge: edge(0x6a6478, 0x191a48),
  },
};

// o vazio sob as Ruínas e a Catedral: escuro com pontos de luz que não são estrelas
const abyss = (base, star) => (s) => paintAll(s, (x, y) => (hash(x, y, 41) < 0.012 ? star : noisy(base, x, y, 42, 0.45)));
// chão de vidro: cacos claros num fundo frio
const shards = (color, seed) => (s) => paintAll(s, (x, y) => {
  const c = noisy(color, x, y, seed, 0.35);
  const vein = Math.abs(Math.sin((x + y * 0.7) / 5 + vnoise(x / 9, y / 9, seed) * 4)) < 0.06;
  return vein ? mix(color, 0xffffff, 0.45) : c;
});
// cinza solta com brasa aqui e ali
const ashes = (color, seed) => (s) => paintAll(s, (x, y) => (hash(x, y, seed) < 0.006 ? 0xff8a40 : noisy(color, x, y, seed, 0.35)));

Object.assign(THEMES, {
  glass: {
    floor: shards(0x5c7c8c, 51), alt: slab(0x6c8a98, 32, 32, 52, 16),
    face: face(0x8ac0d4, 16, 16, 0x4a7a98, 53), top: top(0x2a4656, 54),
    water: water(0x1a4a66, 0xc8f0ff), edge: edge(0x6c8a98, 0x1a4a66),
  },
  ruins: {
    floor: slab(0x8a8076, 32, 16, 61, 16), alt: slab(0x6a7a56, 16, 16, 62),
    face: face(0x6a6058, 32, 16, 0x4a3a30, 63), top: abyss(0x1a1430, 0xb48cff),
    water: abyss(0x0a0818, 0xb48cff), edge: edge(0x7a7068, 0x0a0818),
  },
  ash: {
    floor: ashes(0x6e6668, 71), alt: slab(0x5c5054, 32, 16, 72, 8),
    face: face(0x3e383c, 16, 8, 0x6a2a1a, 73), top: abyss(0x2a1610, 0xff7a3a),
    water: abyss(0x1a0a08, 0xff7a3a), edge: edge(0x5a5458, 0x1a0a08),
  },
  cathedral: {
    floor: slab(0x544872, 16, 16, 81, 8), alt: slab(0x6c5a86, 32, 32, 82),
    face: face(0x4a3e66, 16, 16, 0xc9a23c, 83), top: abyss(0x1c1238, 0xe9d2ff),
    water: abyss(0x08041a, 0xe9d2ff), edge: edge(0x3e3456, 0x08041a),
  },
});

export const REGION_ART = Object.fromEntries(Object.entries(THEMES).flatMap(([theme, tiles]) => Object.entries({
  ...Object.fromEntries(Object.entries(tiles).map(([name, paint]) => [name, [32, 32, paint]])),
  ...DETAIL[theme], // chão em várias versões, o que há caído e o que há nas paredes
}).map(([name, art]) => [`rg-${theme}-${name}`, art])));

// Qual imagem vai no tile (x, y) de uma região.
export function regionTile(map, x, y) {
  const tile = map.rows[y][x];
  const below = map.rows[y + 1]?.[x];
  const above = map.rows[y - 1]?.[x];
  let name = { '.': 'floor', ',': 'alt', '=': 'rail' }[tile];
  if (tile === '#') name = below !== undefined && below !== '#' ? 'face' : 'top';
  if (tile === '~') name = above !== undefined && above !== '~' ? 'edge' : 'water';
  return `rg-${map.theme}-${name}`;
}
