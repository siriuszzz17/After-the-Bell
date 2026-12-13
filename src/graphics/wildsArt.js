// Os Campos em resolução cheia: trilha e corrupção de borda redonda, a casa do velho, pedras, a fenda,
// os Ecos e o Arco do Sino. Mesma forma dos outros: [largura, altura, pintura].
import { block, dot, ellipse, form, ground, hash, INK, line, mat, mix, poly, rect, TEX, tube, vnoise } from './artKit.js';
import { crack, crystals, MATERIALS, vine } from './sculpt.js';

const TAU = Math.PI * 2;
const STONE = mat(0x8a8290, TEX.stone);
const DARKSTONE = mat(0x5a5268, TEX.stone);
const WOOD = mat(0x7a4a30, TEX.upright);
const DARKWOOD = mat(0x4a2c24, TEX.grain);
const MOSS = mat(0x55753e, TEX.leaf);
const GOLD = mat(0xd4a040, TEX.metal);
const GLOW = 0xb47aff;
const HOT = 0xe9d2ff;

// ---------- terreno ----------
function dirt(x, y) {
  const n = vnoise(x / 13, y / 13, 21) * 0.65 + vnoise(x / 3, y / 3, 23) * 0.2 + hash(x, y, 22) * 0.15;
  return [0x84653f, 0x917049, 0x9c7b52, 0xa6855b, 0xb29066][Math.max(0, Math.min(4, Math.floor((n - 0.18) * 8)))];
}
function blight(x, y) {
  const n = vnoise(x / 17, y / 17, 31) * 0.65 + vnoise(x / 4, y / 4, 33) * 0.25 + hash(x, y, 32) * 0.1;
  return [0x2a2234, 0x342a3e, 0x3d3246, 0x463a4e, 0x4f4356][Math.max(0, Math.min(4, Math.floor((n - 0.2) * 8)))];
}

function pebbles(s, x, y, seed) {
  for (let i = 0; i < 2; i++) {
    if (hash(seed, i, 71) > 0.45) continue;
    const [px, py] = [x + hash(seed, i) * 26 - 13, y + hash(seed, i, 1) * 26 - 13];
    form(s, ellipse(px, py, 1.4 + hash(seed, i, 3) * 2, 1.2 + hash(seed, i, 4) * 1.2), mat(seed % 2 ? 0xb8a284 : 0x8d7a66, TEX.stone), { bevel: 2, outline: false });
  }
}
// veios que se ramificam, com o miolo aceso, e um ou outro cristal brotando
function veins(s, x, y, seed, fits) {
  if (hash(seed, 0, 72) < 0.55) {
    let [cx, cy] = [x, y];
    let a = hash(seed, 0, 2) * TAU;
    for (let i = 0; i < 22; i++) {
      a += (hash(i, seed, 3) - 0.5) * 1.1;
      const [nx, ny] = [cx + Math.cos(a) * 2.6, cy + Math.sin(a) * 2.6];
      if (!fits(nx, ny)) break;
      line(s, [[cx, cy + 1], [nx, ny + 1]], 0x170d24);
      line(s, [[cx, cy], [nx, ny]], i < 12 ? 0x8a52d0 : 0x5e3690);
      [cx, cy] = [nx, ny];
    }
  }
  if (hash(seed, 0, 73) < 0.07 && fits(x, y)) {
    crystals(s, x, y + 4, -Math.PI / 2, 3, 10, MATERIALS.corrupt, seed);
    dot(s, x, y - 3, HOT);
  }
}

function water(x, y) {
  const n = vnoise(x / 22, y / 9, 41) * 0.7 + vnoise(x / 6, y / 4, 43) * 0.3;
  if (n > 0.62 && hash(x >> 2, y, 44) < 0.35) return 0x9fd0e8; // reflexos
  return [0x1c3a5c, 0x23486c, 0x2b567c, 0x33658c, 0x3c749a][Math.max(0, Math.min(4, Math.floor((n - 0.2) * 8)))];
}
function ice(x, y) {
  const n = vnoise(x / 15, y / 15, 51) * 0.75 + hash(x, y, 52) * 0.1;
  if (Math.abs(vnoise(x / 11, y / 11, 53) - 0.5) < 0.018) return 0xf4fcff; // trincas
  return [0x8fbcd8, 0xa4cde4, 0xb8dcec, 0xcbe8f4, 0xdcf2fa][Math.max(0, Math.min(4, Math.floor((n - 0.15) * 7)))];
}

const TERRAIN = {
  w: { paint: water, rim: 0x14263c, lip: 0x6a8a5a, detail: () => {} },
  i: { paint: ice, rim: 0x5a86a8, lip: 0xd8eef8, detail: () => {} },
  d: { paint: dirt, rim: 0x5e4630, lip: 0x4a5a2c, detail: pebbles },
  c: { paint: blight, rim: 0x1e1428, lip: 0x4a3c56, detail: veins },
};
const LIMIT = 0.45;

// Pinta um pedaço do terreno que começa no pixel (ox, oy) do mapa. O resto fica vazio: a grama aparece por baixo.
export function paintTerrain(s, kind, field, ox, oy) {
  const { paint, rim, lip, detail } = TERRAIN[kind];
  const edge = (x, y) => (vnoise(x / 13, y / 13, 11) - 0.5) * 0.24 + (vnoise(x / 4, y / 4, 12) - 0.5) * 0.09;
  const value = (x, y) => field(x, y) + edge(x, y);
  for (let y = 0; y < s.h; y++) {
    for (let x = 0; x < s.w; x++) {
      const [wx, wy] = [x + ox, y + oy];
      // longe da borda o ruído (no máximo ±0,165) não muda o resultado: nem se calcula
      const base = field(wx, wy);
      if (base < LIMIT - 0.256) continue;
      const f = base > LIMIT + 0.256 ? base : base + edge(wx, wy);
      if (f < LIMIT) {
        // franja: fiapos de capim morrendo em volta
        if (f > LIMIT - 0.09 && hash(wx, wy, 40) < 0.3) s.px[y * s.w + x] = lip;
        continue;
      }
      s.px[y * s.w + x] = f < LIMIT + 0.035 ? rim : f < LIMIT + 0.09 ? mix(paint(wx, wy), rim, 0.45) : paint(wx, wy);
    }
  }
  const fits = (x, y) => value(x + ox, y + oy) > LIMIT + 0.1;
  // os detalhes saem da posição no mapa (um por tile), então atravessam as emendas sem cortar
  for (let ty = Math.floor(oy / 32) - 1; ty <= (oy + s.h) / 32; ty++) {
    for (let tx = Math.floor(ox / 32) - 1; tx <= (ox + s.w) / 32; tx++) {
      const seed = tx * 131 + ty * 17 + 977;
      const [x, y] = [tx * 32 + 16 - ox, ty * 32 + 16 - oy];
      if (fits(x, y)) detail(s, x, y, seed, fits);
    }
  }
}

// ---------- pedras ----------
function boulder(s, x, y, rx, ry, seed, m = STONE) {
  form(s, ellipse(x, y, rx, ry, (hash(seed, 2) - 0.5) * 0.5), m, { bevel: Math.min(rx, ry), seed });
}
const rock = [32, 32, (s) => {
  ground(s, 17, 27, 15, 4);
  boulder(s, 14, 19, 11, 9, 3);
  boulder(s, 23, 24, 7, 6, 8, DARKSTONE);
  boulder(s, 7, 25, 5, 4, 5);
  for (const [x, y, r] of [[10, 13, 4], [15, 11, 3], [23, 20, 3]]) form(s, ellipse(x, y, r + 1, r * 0.55), MOSS, { bevel: 3, outline: false, shadow: false, seed: x });
  line(s, [[17, 14], [15, 20], [18, 25]], 0x3a3444, 1, true);
}];

const echoStone = [32, 64, (s) => {
  ground(s, 17, 58, 15, 5);
  form(s, tube([[16, 14], [15, 34], [16, 52]], [8.5, 11]), DARKSTONE, { bevel: 9, seed: 4 });
  for (const [x, y, r] of [[5, 56, 5], [26, 57, 6], [16, 60, 5]]) boulder(s, x, y, r, r * 0.7, x);
  form(s, ellipse(13, 9, 6, 3.5, -0.3), MOSS, { bevel: 3, outline: false, shadow: false });
  // o selo: um círculo quebrado e o risco que desce dele
  for (let a = 0; a < TAU; a += 0.12) if (a < 4.2 || a > 5) dot(s, 16 + Math.cos(a) * 6, 27 + Math.sin(a) * 6, GLOW);
  line(s, [[16, 21], [14, 27], [18, 31], [15, 39], [17, 47]], GLOW, 2, true);
  line(s, [[16, 22], [14, 27], [18, 31]], HOT, 1, true);
  for (const [x, y] of [[10, 41], [22, 36], [21, 46]]) dot(s, x, y, GLOW);
}];

// ---------- a fenda no chão ----------
const fissure = [256, 96, (s) => {
  const mid = (y) => 128 + (vnoise(y / 11, 0, 51) - 0.5) * 44;
  const half = (y) => Math.sin(((y + 0.5) / 96) * Math.PI) ** 0.75 * (84 + (vnoise(y / 7, 3, 52) - 0.5) * 34);
  for (let y = 0; y < 96; y++) {
    for (let x = 0; x < 256; x++) {
      const d = Math.abs(x - mid(y)) - half(y);
      if (d > 20) continue;
      if (d > 8) {
        if (hash(x, y, 53) < 0.5 - (d - 8) / 30) dot(s, x, y, 0x2a1a3c); // o chão apodrece ao redor
      } else if (d > 0) dot(s, x, y, d > 5 ? 0x3a2452 : d > 2 ? 0x55347a : GLOW);
      else {
        const depth = Math.min(1, -d / 36);
        dot(s, x, y, mix(0x2a1048, 0x030108, depth + (vnoise(x / 9, y / 5, 54) - 0.5) * 0.4));
      }
    }
  }
  // línguas que sobem de dentro e rachaduras que fogem pela borda
  for (let i = 0; i < 7; i++) {
    const y = 16 + i * 10;
    const side = i % 2 ? 1 : -1;
    const x = mid(y) + side * half(y);
    form(s, tube([[x - side * 24, y + 6], [x - side * 6, y - 4], [x + side * 12, y - 10 + (i % 3) * 4]], [4, 1]), MATERIALS.corrupt, { bevel: 3, seed: i, shadow: false });
    let [cx, cy] = [x + side * 4, y];
    for (let k = 0; k < 6; k++) {
      const [nx, ny] = [cx + side * (4 + hash(i, k) * 4), cy + (hash(k, i) - 0.5) * 9];
      line(s, [[cx, cy], [nx, ny]], k < 3 ? GLOW : 0x5e3690);
      [cx, cy] = [nx, ny];
    }
  }
  for (const [x, y, n, l] of [[62, 62, 4, 20], [198, 40, 3, 24], [96, 14, 3, 14], [170, 82, 3, 16]]) crystals(s, x, y, -Math.PI / 2, n, l, MATERIALS.corrupt, x);
  for (let i = 0; i < 40; i++) {
    const y = 12 + hash(i, 61) * 72;
    dot(s, mid(y) + (hash(i, 62) - 0.5) * half(y), y, i % 4 ? 0x8a52d0 : HOT);
  }
}];

// ---------- a casa do velho: pedra redonda, telhado caído no meio, janela em círculo ----------
const houseElder = [160, 128, (s) => {
  ground(s, 82, 123, 78, 7);
  // chaminé torta, atrás do telhado
  form(s, tube([[122, 46], [125, 26], [123, 10]], [9, 7.5]), DARKSTONE, { bevel: 8, seed: 2 });
  form(s, ellipse(123, 9, 10, 4), STONE, { bevel: 3 });
  // paredes: fileiras de pedras de rio
  form(s, poly([[16, 66], [144, 66], [148, 118], [138, 124], [22, 124], [12, 118]]), mat(0x342c3a, TEX.rough), { bevel: 6 });
  for (let row = 0; row < 6; row++) {
    for (let i = 0; i < 10; i++) {
      const x = 20 + i * 14 + (row % 2) * 7 + (hash(i, row) - 0.5) * 4;
      if (x > 142) continue;
      const tone = mix(0x8a8290, hash(row, i) < 0.5 ? 0xa89a8a : 0x5a5268, hash(i, row, 3));
      form(s, ellipse(x, 72 + row * 9.4, 7.6, 5.4, (hash(row, i, 4) - 0.5) * 0.4), mat(tone, TEX.stone), { bevel: 5, seed: i + row * 11 });
    }
  }
  // telhado de palha velha, abaulado, com o beiral em ondas
  const roof = [[4, 70], [10, 50], [28, 28], [52, 16], [80, 22], [108, 13], [134, 30], [150, 52], [156, 70]];
  const eaves = Array.from({ length: 13 }, (_, i) => [152 - i * 12, 72 + (i % 2) * 5]);
  form(s, poly([...roof, ...eaves]), mat(0x5c4a6a, TEX.upright), { bevel: 18, seed: 9 });
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 12 - row; i++) {
      const x = 16 + row * 7 + i * 12 + hash(i, row) * 3;
      const y = 62 - row * 11 + Math.sin(x / 17) * 3;
      form(s, ellipse(x, y, 8, 6), mat(mix(0x5c4a6a, i % 3 ? 0x3a2c4a : 0x8a7260, 0.35 + hash(row, i) * 0.3), TEX.upright), { bevel: 5, seed: i, outline: false });
    }
  }
  form(s, tube([[30, 30], [54, 19], [80, 25], [106, 16], [132, 32]], [4, 4]), DARKWOOD, { bevel: 4 });
  for (const [x, y, r] of [[34, 34, 9], [44, 28, 7], [126, 40, 8], [14, 60, 6]]) form(s, ellipse(x, y, r, r * 0.55), MOSS, { bevel: 4, outline: false, shadow: false, seed: x });
  // janela redonda, acesa por dentro
  for (let a = 0; a < TAU; a += TAU / 12) boulder(s, 36 + Math.cos(a) * 16, 94 + Math.sin(a) * 16, 5.5, 4.5, Math.round(a * 9), DARKSTONE);
  form(s, ellipse(36, 94, 13, 13), mat(0x7a44c0), { bevel: 9, lift: 0.18 });
  form(s, ellipse(33, 91, 6, 6), mat(0xc498f0), { bevel: 5, outline: false, shadow: false, lift: 0.2 });
  line(s, [[36, 81], [36, 107]], INK, 2);
  line(s, [[23, 94], [49, 94]], INK, 2);
  // porta em arco, no tile do meio
  form(s, ellipse(80, 98, 20, 19), DARKSTONE, { bevel: 7, seed: 5 });
  block(s, 60, 98, 40, 26, DARKSTONE, { bevel: 4 });
  form(s, ellipse(80, 99, 15, 14), WOOD, { bevel: 8 });
  block(s, 65, 99, 30, 25, WOOD, { bevel: 4 });
  for (const x of [72, 80, 88]) line(s, [[x, 89], [x, 122]], 0x3a2018, 1, true);
  for (const y of [101, 115]) block(s, 65, y, 30, 3, mat(0x4a4756, TEX.metal), { bevel: 2 });
  form(s, ellipse(89, 109, 2.6, 2.6), GOLD, { bevel: 3 });
  for (const [x, rx] of [[80, 22], [80, 15]]) form(s, ellipse(x, 123, rx, 4), STONE, { bevel: 3, seed: rx });
  // lenha, lampião e o que a fenda já tomou
  for (const [x, y] of [[118, 118], [130, 118], [142, 118], [124, 108], [136, 108]]) {
    form(s, ellipse(x, y, 6.5, 6.5), DARKWOOD, { bevel: 4 });
    form(s, ellipse(x, y, 3.4, 3.4), mat(0xc49a68, TEX.rough), { bevel: 3, outline: false, shadow: false });
  }
  line(s, [[108, 72], [108, 86]], INK);
  form(s, ellipse(108, 91, 5, 6), mat(0xf2c14e), { bevel: 5, lift: 0.25 });
  block(s, 104, 83, 9, 4, DARKWOOD, { bevel: 2 });
  vine(s, [[14, 122], [18, 100], [12, 82], [22, 66]], 3, 2);
  crack(s, 146, 118, -2.1, 46, GLOW, 4);
  crack(s, 130, 92, -1.2, 28, GLOW, 9);
  crystals(s, 148, 120, -1.8, 3, 20, MATERIALS.corrupt, 6);
}];

// ---------- Arco do Sino: o portal sob a fenda ----------
const bellArch = [128, 128, (s) => {
  ground(s, 66, 122, 62, 6);
  // o vão: círculos cada vez mais fundos
  const hole = (r, color) => {
    form(s, ellipse(64, 58, r, r), mat(color), { bevel: 3, shadow: false, outline: false });
    block(s, 64 - r, 58, r * 2, 64, mat(color), { bevel: 2, outline: false });
  };
  hole(36, 0x2a1548);
  hole(29, 0x1a0c30);
  hole(20, 0x0c0518);
  // pilares de pedras redondas
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) form(s, ellipse(64 + side * (44 + (i % 2)), 70 + i * 14, 13 - (i % 2), 9), mat(i % 2 ? 0x5a5070 : 0x6a6080, TEX.stone), { bevel: 8, seed: i * 3 + side });
    form(s, ellipse(64 + side * 45, 119, 17, 7), DARKSTONE, { bevel: 5, seed: side });
  }
  // aduelas: o arco inteiro, encaixado
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    form(s, ellipse(64 + Math.cos(a) * 45, 58 + Math.sin(a) * 45, 9.5, 11.5, a), mat(i % 2 ? 0x5a5070 : 0x6a6080, TEX.stone), { bevel: 8, seed: i });
  }
  boulder(s, 64, 11, 12, 11, 30, STONE);
  form(s, ellipse(64, 11, 5, 5), mat(0x7a44c0), { bevel: 4, lift: 0.2 });
  // o sino, pendurado dentro do vão
  line(s, [[64, 16], [64, 32]], 0x2a2230, 3);
  form(s, ellipse(64, 34, 5, 4), GOLD, { bevel: 3 });
  form(s, poly([[54, 37], [59, 34], [69, 34], [74, 37], [76, 52], [83, 62], [45, 62], [52, 52]]), GOLD, { bevel: 10 });
  form(s, ellipse(64, 63, 19, 4), GOLD, { bevel: 3 });
  form(s, ellipse(64, 68, 4, 4), mat(0x6a4a20, TEX.metal), { bevel: 3 });
  line(s, [[68, 35], [62, 44], [69, 50], [61, 62]], 0x14081e, 2, true);
  line(s, [[68, 36], [63, 44], [69, 50]], GLOW, 1, true);
  // musgo, hera e o Ícor que mina das juntas
  for (const [x, y, r] of [[38, 18, 8], [96, 30, 7], [14, 70, 6]]) form(s, ellipse(x, y, r, r * 0.55), MOSS, { bevel: 3, outline: false, shadow: false, seed: x });
  vine(s, [[108, 120], [114, 90], [104, 64], [110, 40]], 7, 2);
  for (const [x, y, a, l] of [[22, 96, -1.4, 30], [106, 82, -2, 24], [34, 30, 0.9, 20]]) crack(s, x, y, a, l, GLOW, x);
  crystals(s, 12, 120, -1.9, 3, 18, MATERIALS.corrupt, 3);
  crystals(s, 116, 122, -1.2, 3, 16, MATERIALS.corrupt, 8);
  // brasas paradas no escuro
  for (let i = 0; i < 16; i++) dot(s, 44 + hash(i, 2) * 40, 72 + hash(i, 6) * 46, i % 5 ? 0x6a3aa8 : HOT);
}];

export const WILDS_ART = {
  rock,
  fissure,
  'house-elder': houseElder,
  'echo-stone': echoStone,
  'bell-arch': bellArch,
};
