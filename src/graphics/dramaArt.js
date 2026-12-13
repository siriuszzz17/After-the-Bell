// Quadros das viradas da história (a corrupção do Zack e o cativeiro), pintados em 320x240 sem Phaser.
// Cada pintura é `(frame, t, calm)`: peças esculpidas uma vez, compostas e animadas a cada quadro.
// A faixa visível vai de y=16 a y=197; o resto fica debaixo das barras e da legenda.
import { BOSS_ART, paintPart, RES } from './bossArt.js';
import { blend, clamp01, easeInOut, easeOut, glow, H, stroke, W } from './cinemaArt.js';
import { chain, crack, crystals, ellipse, form, hash, INK, line, MATERIALS as M, poly, studs, surface, teeth, tube, tufts, vnoise } from './sculpt.js';

const VIOLET = 0xb46cff;
const PALE = 0xf0ddff;
const EMBER = 0xffa02e;
const RED = 0xe0222f;

const cache = new Map();
const once = (key, make) => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
};
// Uma peça do tamanho pedido, pintada na primeira vez.
export const piece = (key, w, h, paint) => once(key, () => {
  const s = surface(w, h);
  paint(s);
  return s;
});

// Cola uma peça com a âncora (ax, ay) dela em (x, y). `tone(cor)` recolore; `alpha` mistura.
export function put(f, s, x, y, { scale = 1, ax = 0, ay = 0, flip = false, tone = null, alpha = 1 } = {}) {
  const left = x - (flip ? s.w - ax : ax) * scale;
  const top = y - ay * scale;
  for (let py = Math.max(0, Math.floor(top)); py < Math.min(H, top + s.h * scale); py++) {
    const sy = Math.floor((py + 0.5 - top) / scale);
    if (sy < 0 || sy >= s.h) continue;
    for (let px = Math.max(0, Math.floor(left)); px < Math.min(W, left + s.w * scale); px++) {
      let sx = Math.floor((px + 0.5 - left) / scale);
      if (flip) sx = s.w - 1 - sx;
      if (sx < 0 || sx >= s.w) continue;
      let c = s.px[sy * s.w + sx];
      if (c < 0) continue;
      if (tone) c = tone(c, px, py);
      if (alpha < 1) blend(f, px, py, c, alpha);
      else {
        const i = (py * W + px) * 4;
        f.data[i] = c >> 16;
        f.data[i + 1] = (c >> 8) & 255;
        f.data[i + 2] = c & 255;
        f.data[i + 3] = 255;
      }
    }
  }
}

const mixc = (a, b, k) => {
  const at = (s) => ((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * k;
  return (at(16) << 16) | (at(8) << 8) | at(0);
};
const shade = (color, k) => (c) => mixc(c, color, k);

function fill(f, top, bottom) {
  for (let y = 0; y < H; y++) {
    const c = mixc(top, bottom, y / H);
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      f.data[i] = c >> 16;
      f.data[i + 1] = (c >> 8) & 255;
      f.data[i + 2] = c & 255;
      f.data[i + 3] = 255;
    }
  }
}

function vignette(f, strength = 0.75) {
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const d = ((x - 160) / 175) ** 2 + ((y - 110) / 125) ** 2;
      if (d > 0.45) blend(f, x, y, 0x040208, strength * clamp01(d - 0.45));
    }
  }
}

// Partículas subindo (cinza, brasa, Ícor). `dir` -1 sobe, 1 desce.
function motes(f, t, count, color, { calm = false, speed = 14, seed = 1, dir = -1, size = 1, alpha = 0.7 } = {}) {
  for (let i = 0; i < (calm ? count >> 2 : count); i++) {
    const v = speed * (0.5 + hash(i, seed, 2));
    const y = ((((hash(i, seed) * H + dir * t * v) % H) + H) % H);
    const x = hash(i, seed, 1) * W + Math.sin(t * 0.8 + i) * 5;
    for (let k = 0; k < size; k++) blend(f, x + k, y, color, alpha * (0.4 + 0.6 * hash(i, seed, 3)));
  }
}

const shake = (t, amount, calm) => (calm || amount <= 0 ? [0, 0] : [(hash(Math.floor(t * 30), 3) - 0.5) * amount, (hash(Math.floor(t * 30), 4) - 0.5) * amount]);

// Uma veia que cresce ao longo do caminho: `grow` 0..1. Galhos curtos saem dela.
function vein(f, path, grow, width = 2, color = 0x6a2aa8, core = VIOLET, seed = 1) {
  const total = path.length - 1;
  for (let i = 0; i < total; i++) {
    const k = clamp01(grow * total - i);
    if (k <= 0) return;
    const [[ax, ay], [bx, by]] = [path[i], path[i + 1]];
    const [ex, ey] = [ax + (bx - ax) * k, ay + (by - ay) * k];
    const w = Math.max(1, width - Math.floor((i / total) * width));
    stroke(f, ax, ay, ex, ey, color, 0.9, w + 1);
    stroke(f, ax, ay, ex, ey, core, 0.75, 1);
    if (k === 1 && i < total - 1) {
      const a = Math.atan2(by - ay, bx - ax) + (hash(i, seed) < 0.5 ? 1.1 : -1.1);
      stroke(f, bx, by, bx + Math.cos(a) * 7, by + Math.sin(a) * 7, color, 0.8, 1);
    }
  }
}

// Fios de Ícor que se torcem de um ponto a outro.
function tendril(f, t, from, to, reach, seed, color = 0x3a1060, core = VIOLET) {
  if (reach <= 0) return;
  let [px, py] = from;
  const n = 26;
  for (let i = 1; i <= n * clamp01(reach); i++) {
    const k = i / n;
    const wave = Math.sin(k * 9 - t * 4 + seed) * 9 * Math.sin(k * Math.PI);
    const x = from[0] + (to[0] - from[0]) * k + wave * 0.6;
    const y = from[1] + (to[1] - from[1]) * k + wave;
    const w = Math.max(1, Math.round(4 * (1 - k)) + 1);
    stroke(f, px, py, x, y, color, 0.92, w);
    stroke(f, px, py, x, y, core, 0.5, 1);
    [px, py] = [x, y];
  }
}

// ---------- cenários ----------
const square = () => piece('square', W, H, (s) => {
  // prédios ao fundo, janelas apagadas
  for (const [x, w, top] of [[0, 52, 70], [44, 40, 92], [236, 46, 82], [276, 44, 58]]) {
    form(s, poly([[x, top], [x + w / 2, top - 12], [x + w, top], [x + w, 172], [x, 172]]), M.navy, { bevel: 8, seed: x, lift: -0.22 });
    for (let j = top + 10; j < 160; j += 18) for (let i = x + 6; i < x + w - 8; i += 14) form(s, poly([[i, j], [i + 7, j], [i + 7, j + 10], [i, j + 10]]), M.black, { bevel: 2, seed: i + j });
  }
  // torre do relógio
  form(s, poly([[138, 30], [160, 8], [182, 30], [178, 172], [142, 172]]), M.stone, { bevel: 14, seed: 3, lift: -0.2 });
  form(s, ellipse(160, 56, 15, 15), M.gold, { bevel: 4, lift: -0.25 });
  form(s, ellipse(160, 56, 11, 11), M.pale, { bevel: 8, lift: -0.3 });
  line(s, [[160, 56], [160, 48]], INK, 1);
  line(s, [[160, 56], [166, 59]], INK, 1);
  // barricada com o portão aberto no meio
  for (let i = 0; i < 8; i++) {
    const x = i < 4 ? 6 + i * 24 : 218 + (i - 4) * 24;
    form(s, poly([[x, 130 + hash(i, 1) * 16], [x + 8, 122 + hash(i, 2) * 12], [x + 16, 132], [x + 15, 178], [x + 1, 178]]), M.fur, { bevel: 5, seed: i, lift: -0.1 });
    studs(s, [[x + 8, 140], [x + 8, 164]], M.iron, 1.6);
  }
  for (const y of [146, 164]) {
    form(s, tube([[0, y], [104, y - 6]], [3, 3]), M.fur, { bevel: 3 });
    form(s, tube([[216, y - 6], [320, y]], [3, 3]), M.fur, { bevel: 3 });
  }
  // o portão escancarado
  form(s, poly([[106, 126], [128, 140], [126, 196], [102, 182]]), M.iron, { bevel: 5, seed: 9, lift: -0.15 });
  for (let i = 1; i < 4; i++) line(s, [[106 + i * 6, 130 + i * 4], [102 + i * 6, 184 + i * 3]], INK, 1, true);
  // calçamento
  form(s, poly([[0, 176], [320, 176], [320, 240], [0, 240]]), M.stone, { bevel: 3, seed: 11, lift: -0.24, shadow: false });
  for (let j = 0, y = 180; y < 240; j++, y += 6 + j * 2) {
    line(s, [[0, y], [320, y]], M.stone.ramp[0], 1, true);
    for (let x = (j % 2) * 16; x < 320; x += 32) line(s, [[x, y], [x - 4 + (x - 160) * 0.04, y + 6 + j * 2]], M.stone.ramp[0], 1, true);
  }
});

const barrel = () => piece('barrel', 30, 38, (s) => {
  form(s, tube([[15, 12], [15, 30]], [11, 11]), M.iron, { bevel: 9 });
  form(s, ellipse(15, 9, 11, 4), M.black, { bevel: 2 });
  for (const y of [16, 30]) form(s, tube([[4, y], [26, y]], [1.4, 1.4]), M.gold, { bevel: 1, lift: -0.2 });
});

function fire(f, t, x, y, calm) {
  glow(f, x, y, 62, EMBER, 0.24 + (calm ? 0 : Math.sin(t * 9) * 0.04));
  for (let i = 0; i < 9; i++) {
    const h = 8 + 12 * vnoise(i, t * 5, 3);
    const bx = x - 9 + i * 2.2;
    stroke(f, bx, y, bx + Math.sin(t * 6 + i) * 3, y - h, i % 3 ? 0xd8481c : 0xf9a23c, 0.9, 2);
    stroke(f, bx, y, bx, y - h * 0.45, 0xfff0b0, 0.8, 1);
  }
  for (let i = 0; i < 7; i++) {
    const life = (t * 0.6 + hash(i, 9)) % 1;
    blend(f, x + Math.sin(life * 8 + i) * 8, y - 10 - life * 50, 0xf9a23c, 1 - life);
  }
}

function plaza(f, t, calm) {
  fill(f, 0x0a0616, 0x1c1030);
  // a fenda no céu
  const rift = [[26, 8], [52, 22], [61, 18], [88, 36], [96, 52], [118, 58]];
  glow(f, 70, 34, 60, VIOLET, 0.22 + 0.05 * Math.sin(t * 1.4));
  for (let i = 0; i < rift.length - 1; i++) {
    stroke(f, ...rift[i], ...rift[i + 1], 0x6a2aa8, 0.9, 3);
    stroke(f, ...rift[i], ...rift[i + 1], PALE, 0.9, 1);
  }
  put(f, square(), 0, 0);
  put(f, barrel(), 36, 160);
  fire(f, t, 51, 166, calm);
  motes(f, t, 34, 0x8d7ab0, { calm, speed: 7, seed: 4 });
}

const wall = () => piece('wall', W, H, (s) => {
  form(s, poly([[0, 0], [320, 0], [320, 240], [0, 240]]), M.black, { bevel: 2, outline: false, shadow: false });
  for (let j = 0; j < 9; j++) {
    for (let x = -((j % 2) * 24); x < 320; x += 48) {
      const y = j * 20;
      form(s, poly([[x + 2, y + 2], [x + 45, y + 2 + hash(x, j) * 2], [x + 46, y + 17], [x + 2, y + 18]]), M.stone, { bevel: 4, seed: x + j * 7, lift: -0.34 + hash(j, x) * 0.08 });
    }
  }
  for (let i = 0; i < 9; i++) crack(s, hash(i, 1) * 320, hash(i, 2) * 150, 1.2 + hash(i, 3), 24, 0x2c1248, i);
  form(s, poly([[0, 178], [320, 178], [320, 240], [0, 240]]), M.stone, { bevel: 4, seed: 40, lift: -0.3 });
  for (let x = -40; x < 360; x += 44) line(s, [[x, 178], [160 + (x - 160) * 1.7, 240]], INK, 1, true);
});

function cell(f, t, calm) {
  fill(f, 0x05030a, 0x0b0714);
  put(f, wall(), 0, 0);
  // um filete de luz vindo do alto
  for (let y = 0; y < 186; y++) {
    const half = 8 + y * 0.28;
    for (let x = 160 - half; x < 160 + half; x++) blend(f, x, y, 0x9aa8d8, 0.11 * (1 - Math.abs(x - 160) / half));
  }
  for (const x of [26, 294]) {
    put(f, torch(), x - 8, 96);
    fire(f, t + x, x, 98, calm);
  }
  motes(f, t, 26, 0xbfc8e8, { calm, speed: 4, seed: 7, dir: 1, alpha: 0.4 });
}

const torch = () => piece('torch', 16, 40, (s) => {
  form(s, tube([[8, 4], [8, 34]], [3.4, 2]), M.fur, { bevel: 3, lift: 0.1 });
  form(s, poly([[2, 2], [14, 2], [11, 10], [5, 10]]), M.iron, { bevel: 4, lift: 0.1 });
  form(s, tube([[2, 30], [14, 30]], [1.6, 1.6]), M.iron, { bevel: 2 });
});

// ---------- o Zack inteiro (antes de virar) ----------
const zackStanding = () => piece('zack-full', 90, 150, (s) => {
  for (const side of [-1, 1]) {
    form(s, tube([[45 + side * 9, 88], [45 + side * 12, 118], [45 + side * 13, 140]], [8.5, 6, 5]), M.navy, { bevel: 6, seed: side + 3 });
    form(s, ellipse(45 + side * 14, 143, 9, 5), M.white, { bevel: 4, lift: -0.2 });
  }
  form(s, poly([[30, 44], [60, 44], [63, 68], [57, 94], [33, 94], [27, 68]]), M.black, { bevel: 10, seed: 5, lift: 0.14 });
  // jaqueta aberta com listra laranja
  form(s, poly([[29, 44], [40, 43], [38, 92], [26, 90], [24, 62]]), M.navy, { bevel: 7, seed: 6, lift: 0.2 });
  form(s, poly([[61, 44], [50, 43], [52, 92], [64, 90], [66, 62]]), M.navy, { bevel: 7, seed: 7, lift: 0.08 });
  for (const x of [27, 61]) form(s, tube([[x, 58], [x + 2, 60]], [2, 2]), M.gold, { bevel: 2 });
  line(s, [[39, 46], [37, 90]], M.gold.ramp[4], 1, true);
  line(s, [[51, 46], [53, 90]], M.gold.ramp[3], 1, true);
  for (const side of [-1, 1]) {
    form(s, tube([[45 + side * 17, 49], [45 + side * 23, 72], [45 + side * 21, 90]], [6.5, 4.6, 3.6]), M.navy, { bevel: 5, seed: side + 9 });
    form(s, ellipse(45 + side * 21, 95, 4, 5), M.skin, { bevel: 3 });
  }
  form(s, tube([[45, 36], [45, 46]], [5, 5]), M.skin, { bevel: 4, lift: -0.15 });
  form(s, ellipse(45, 27, 11, 13), M.skin, { bevel: 8, seed: 2 });
  tufts(s, [[34, 26], [35, 19], [40, 15], [46, 14], [52, 17], [56, 24]], -1.7, 13, M.redfur, 4, 4);
  tufts(s, [[38, 18], [45, 17], [51, 19]], 2, 9, M.redfur, 8, 3);
  for (const x of [40, 50]) line(s, [[x - 2, 27], [x + 2, 27]], INK, 1);
  line(s, [[42, 34], [48, 34]], M.skin.ramp[1], 1);
});

// ---------- Nobilis inteiro: máscara branca, casaco vinho e ouro ----------
const nobilisStanding = () => piece('nobilis-full', 110, 190, (s) => {
  for (const side of [-1, 1]) {
    form(s, tube([[55 + side * 8, 120], [55 + side * 10, 176]], [7, 4.5]), M.black, { bevel: 5, seed: side });
    form(s, poly([[55 + side * 5, 172], [55 + side * 16, 174], [55 + side * 19, 183], [55 + side * 3, 183]]), M.black, { bevel: 3, lift: 0.18 });
  }
  // o casaco longo, aberto na frente
  form(s, poly([[38, 48], [72, 48], [80, 96], [94, 168], [74, 158], [66, 172], [59, 130], [51, 130], [44, 172], [36, 158], [16, 168], [30, 96]]), M.wine, { bevel: 16, seed: 3 });
  form(s, poly([[48, 50], [62, 50], [60, 122], [50, 122]]), M.black, { bevel: 5, seed: 4 });
  for (const side of [-1, 1]) {
    form(s, tube([[55 + side * 9, 52], [55 + side * 7, 100], [55 + side * 14, 134], [55 + side * 34, 164]], [1.8, 1.2]), M.gold, { bevel: 2 });
    form(s, poly([[55 + side * 7, 46], [55 + side * 21, 54], [55 + side * 9, 82], [55 + side * 4, 64]]), M.wine, { bevel: 5, lift: 0.18 });
    form(s, ellipse(55 + side * 20, 52, 9, 6, side * 0.4), M.gold, { bevel: 5 });
  }
  for (let y = 70; y < 118; y += 12) studs(s, [[50, y], [60, y]], M.gold, 1.6);
  form(s, poly([[50, 48], [60, 48], [62, 58], [55, 68], [48, 58]]), M.white, { bevel: 4 });
  form(s, ellipse(55, 58, 2.6, 3), M.red, { bevel: 2, lift: 0.2 });
  // braços para trás das costas
  for (const side of [-1, 1]) form(s, tube([[55 + side * 20, 54], [55 + side * 27, 82], [55 + side * 16, 100]], [7, 5, 3.5]), M.wine, { bevel: 5, seed: side + 7, lift: -0.08 });
  tufts(s, [[42, 26], [40, 34], [70, 34], [68, 26], [44, 40], [66, 40]], Math.PI / 2, 26, M.black, 6, 4);
  form(s, ellipse(55, 27, 15, 18), M.black, { bevel: 9, seed: 5, lift: 0.1 });
  form(s, poly([[45, 18], [55, 13], [65, 18], [66, 31], [60, 42], [55, 45], [50, 42], [44, 31]]), M.porcelain, { bevel: 8, seed: 8 });
  for (const x of [50, 60]) form(s, ellipse(x, 26, 3.2, 1.7), M.black, { bevel: 1, shadow: false });
  line(s, [[48, 35], [52, 38], [55, 39], [58, 38], [62, 35]], M.red.ramp[2], 1);
  line(s, [[55, 14], [55, 23]], M.gold.ramp[4], 1, true);
});

// ---------- closes ----------
// A máscara de Nobilis: porcelana branca, sorriso pintado, filete de ouro.
const maskClose = () => piece('mask', 180, 220, (s) => {
  tufts(s, [[40, 50], [34, 76], [34, 104], [38, 130], [146, 50], [152, 78], [152, 106], [146, 132]], Math.PI / 2, 80, M.black, 3, 11);
  form(s, ellipse(90, 92, 66, 82), M.black, { bevel: 26, seed: 4 });
  // gola alta e gravata
  form(s, poly([[40, 176], [74, 160], [106, 160], [140, 176], [176, 220], [4, 220]]), M.wine, { bevel: 16, seed: 6 });
  for (const side of [-1, 1]) {
    form(s, poly([[90 + side * 18, 162], [90 + side * 52, 178], [90 + side * 30, 220], [90 + side * 12, 190]]), M.wine, { bevel: 9, lift: 0.16 });
    form(s, tube([[90 + side * 20, 164], [90 + side * 50, 178], [90 + side * 30, 219]], [2.4, 2]), M.gold, { bevel: 2 });
  }
  form(s, poly([[74, 164], [106, 164], [100, 188], [90, 212], [80, 188]]), M.white, { bevel: 8 });
  form(s, ellipse(90, 176, 6, 8), M.red, { bevel: 5, lift: 0.25 });
  // o rosto de porcelana
  form(s, poly([[44, 62], [56, 34], [90, 22], [124, 34], [136, 62], [134, 104], [120, 138], [102, 160], [90, 166], [78, 160], [60, 138], [46, 104]]), M.porcelain, { bevel: 38, seed: 2, lift: 0.05 });
  for (const side of [-1, 1]) {
    // cavidade do olho com a borda dourada
    const eye = (grow) => poly([[90 + side * (12 - grow), 80], [90 + side * 24, 70 - grow], [90 + side * (38 + grow), 76 - grow], [90 + side * 26, 87 + grow]]);
    form(s, eye(2.4), M.gold, { bevel: 2 });
    form(s, eye(0), M.black, { bevel: 3 });
    // filigrana
    line(s, [[90 + side * 10, 60], [90 + side * 22, 52], [90 + side * 36, 55], [90 + side * 42, 64], [90 + side * 38, 68]], M.gold.ramp[4], 1, true);
    line(s, [[90 + side * 30, 54], [90 + side * 34, 44], [90 + side * 28, 40]], M.gold.ramp[3], 1, true);
    line(s, [[90 + side * 26, 90], [90 + side * 24, 112], [90 + side * 28, 120]], M.gold.ramp[4], 1, true);
    for (let i = 0; i < 4; i++) studs(s, [[90 + side * (44 - i * 6), 100 + i * 14]], M.gold, 1.4);
  }
  form(s, poly([[86, 40], [90, 30], [94, 40], [90, 56]]), M.gold, { bevel: 4 });
  form(s, poly([[90, 82], [97, 108], [90, 114], [83, 108]]), M.porcelain, { bevel: 7, lift: 0.08 });
  // o sorriso pintado, largo demais
  line(s, [[62, 120], [70, 130], [80, 136], [90, 138], [100, 136], [110, 130], [118, 120]], M.red.ramp[2], 3, true);
  line(s, [[70, 132], [90, 142], [110, 132]], M.red.ramp[1], 1, true);
  for (const side of [-1, 1]) line(s, [[90 + side * 28, 120], [90 + side * 33, 114]], M.red.ramp[2], 2, true);
  crack(s, 118, 46, 2.1, 30, M.porcelain.ramp[1], 7);
});

// O rosto do Zack. `stage` 0 chora; 1 o Ícor entra (olho roxo); 2 metade já é lobo.
const zackClose = (stage) => piece(`zack-face${stage}`, 180, 220, (s) => {
  form(s, poly([[46, 168], [74, 156], [106, 156], [134, 168], [180, 196], [180, 220], [0, 220], [0, 196]]), M.navy, { bevel: 16, seed: 2, lift: 0.14 });
  for (const side of [-1, 1]) {
    form(s, poly([[90 + side * 14, 164], [90 + side * 46, 170], [90 + side * 28, 220], [90 + side * 10, 200]]), M.navy, { bevel: 8, lift: 0.24 });
    line(s, [[90 + side * 46, 171], [90 + side * 30, 218]], M.gold.ramp[4], 2, true);
  }
  form(s, poly([[76, 166], [104, 166], [100, 220], [80, 220]]), M.black, { bevel: 6, lift: 0.2 });
  form(s, tube([[90, 130], [90, 170]], [22, 24]), M.skin, { bevel: 14, seed: 3, lift: -0.16 });
  for (const x of [44, 136]) form(s, ellipse(x, 102, 9, 14), M.skin, { bevel: 7 });
  form(s, poly([[46, 72], [58, 46], [90, 36], [122, 46], [134, 72], [132, 112], [118, 142], [100, 160], [90, 163], [80, 160], [62, 142], [48, 112]]), M.skin, { bevel: 32, seed: 5, lift: 0.08 });
  const wolf = stage >= 2;
  for (const side of [-1, 1]) {
    const bestial = wolf && side < 0;
    const x = 90 + side * 23;
    if (!bestial) {
      form(s, poly([[x - 14, 97], [x - 5, 90], [x + 7, 90], [x + 15, 96], [x + 6, 104], [x - 6, 104]]), M.porcelain, { bevel: 4, lift: 0.1, shadow: false });
      const iris = stage ? M.corrupt : M.fur;
      form(s, ellipse(x, 97, 6.5, 7), iris, { bevel: 5, lift: stage ? 0.4 : 0.1, outline: false, shadow: false });
      form(s, ellipse(x, 97, 2.4, stage ? 5 : 3), M.black, { bevel: 1, shadow: false });
      line(s, [[x - 2, 94], [x - 1, 94]], 0xffffff, 2);
      line(s, [[x - 15, 97], [x - 6, 89], [x + 7, 89], [x + 16, 96]], INK, 2);
    }
    // sobrancelha franzida para dentro
    form(s, tube([[x + side * 16, stage ? 80 : 86], [x - side * 12, stage ? 88 : 78]], [2.4, 3]), M.redfur, { bevel: 3 });
  }
  form(s, poly([[90, 100], [96, 122], [90, 127], [83, 123]]), M.skin, { bevel: 6, lift: 0.08, outline: false });
  line(s, [[84, 125], [90, 128], [96, 123]], M.skin.ramp[1], 1, true);
  if (stage === 0) {
    line(s, [[78, 143], [84, 140], [90, 142], [96, 140], [102, 143]], M.skin.ramp[0], 2, true);
    line(s, [[82, 148], [98, 148]], M.skin.ramp[2], 1, true);
    for (const side of [-1, 1]) line(s, [[90 + side * 34, 110], [90 + side * 26, 114], [90 + side * 18, 111]], M.skin.ramp[2], 1, true);
  } else {
    form(s, poly([[70, 136], [110, 136], [104, 152], [90, 156], [76, 152]]), M.black, { bevel: 3 });
    teeth(s, [72, 137], [108, 137], 8, wolf ? 10 : 6, Math.PI / 2);
    teeth(s, [78, 152], [102, 152], 6, wolf ? 8 : 4, -Math.PI / 2);
  }
  if (wolf) {
    // o lado esquerdo vira focinho
    form(s, poly([[86, 56], [60, 46], [44, 68], [40, 104], [20, 124], [10, 142], [20, 154], [48, 148], [62, 160], [86, 158], [80, 140], [62, 136], [80, 118], [86, 96]]), M.fur, { bevel: 18, seed: 9, lift: 0.06 });
    form(s, ellipse(18, 134, 10, 8), M.black, { bevel: 6 });
    form(s, poly([[22, 146], [76, 140], [72, 156], [30, 160]]), M.black, { bevel: 3 });
    teeth(s, [24, 146], [74, 141], 9, 12, Math.PI / 2);
    teeth(s, [32, 160], [70, 156], 7, 10, -Math.PI / 2);
    form(s, poly([[48, 92], [62, 86], [80, 96], [66, 102], [54, 100]]), M.black, { bevel: 3 });
    form(s, ellipse(64, 95, 7, 4), M.corrupt, { bevel: 3, lift: 0.45 });
    line(s, [[64, 92], [64, 98]], INK, 2);
    form(s, poly([[42, 62], [20, 14], [66, 44]]), M.redfur, { bevel: 8, seed: 3 });
    tufts(s, [[44, 70], [42, 88], [40, 104], [30, 118], [52, 56]], 2.8, 18, M.fur, 6, 5);
  }
  // cabelo ruivo espetado, por cima de tudo
  form(s, poly([[42, 82], [44, 50], [62, 30], [90, 24], [118, 30], [136, 50], [138, 82], [128, 62], [118, 76], [110, 54], [100, 70], [90, 50], [80, 72], [70, 52], [60, 76], [52, 62]]), M.redfur, { bevel: 14, seed: 8 });
  tufts(s, [[48, 52], [56, 38], [70, 30], [88, 26], [106, 30], [122, 40], [132, 54]], -1.57, 34, M.redfur, 2, 9);
  tufts(s, [[46, 58], [134, 58], [140, 72], [40, 72]], -0.4, 22, M.redfur, 5, 7);
});

// O rosto do herói, sem os olhos (são desenhados por cima, para abrirem). `white` é o desperto.
const heroClose = (white) => piece(`hero-face${+white}`, 180, 220, (s) => {
  const hair = white ? M.whitefur : M.black;
  const cloth = white ? M.black : M.white;
  form(s, poly([[52, 172], [78, 158], [102, 158], [128, 172], [170, 194], [176, 220], [4, 220], [10, 194]]), cloth, { bevel: 16, seed: 2, lift: white ? 0.16 : -0.06 });
  for (const side of [-1, 1]) form(s, poly([[90 + side * 14, 162], [90 + side * 36, 176], [90 + side * 20, 204], [90 + side * 4, 188]]), white ? M.red : M.navy, { bevel: 7, lift: 0.18 });
  form(s, tube([[90, 130], [90, 172]], [17, 19]), M.skin, { bevel: 12, seed: 3, lift: -0.04 });
  for (const x of [48, 132]) form(s, ellipse(x, 102, 8, 13), M.skin, { bevel: 6, lift: 0.08 });
  form(s, poly([[50, 72], [62, 46], [90, 38], [118, 46], [130, 72], [128, 112], [114, 140], [98, 157], [90, 160], [82, 157], [66, 140], [52, 112]]), M.skin, { bevel: 32, seed: 5, lift: white ? 0.22 : 0.16 });
  for (const side of [-1, 1]) form(s, tube([[90 + side * 36, white ? 82 : 86], [90 + side * 10, white ? 87 : 80]], [1.6, 2.4]), hair, { bevel: 2 });
  form(s, poly([[90, 102], [95, 122], [90, 126], [84, 123]]), M.skin, { bevel: 5, lift: 0.14, outline: false });
  line(s, [[85, 125], [90, 127], [95, 123]], M.skin.ramp[1], 1, true);
  line(s, white ? [[80, 141], [100, 141]] : [[80, 143], [85, 140], [95, 140], [100, 143]], M.skin.ramp[0], 2, true);
  if (white) for (const path of [[[60, 106], [56, 118], [62, 128], [58, 140]], [[66, 108], [68, 120], [74, 128]]]) line(s, path, M.wine.ramp[3], 1, true);
  // franja em mechas
  form(s, poly([[44, 96], [42, 52], [62, 30], [90, 24], [118, 30], [138, 52], [136, 98], [128, 66], [120, 92], [110, 58], [100, 86], [92, 54], [80, 94], [72, 56], [62, 88], [54, 62]]), hair, { bevel: 14, seed: 8, lift: 0.1 });
  tufts(s, [[50, 56], [62, 36], [86, 28], [110, 34], [128, 50]], -1.57, 24, hair, 2, 9);
  tufts(s, [[46, 64], [134, 64], [136, 84], [44, 84]], 1.57, 30, hair, 5, 6);
});

// Um olho pequeno num rosto: `open` 0..1.
function eye(f, x, y, open, iris, sclera) {
  const h = 7 * clamp01(open);
  for (let dx = -13; dx <= 13; dx++) {
    const k = 1 - (dx / 13) ** 2;
    for (let dy = -h * k; dy <= h * k * 0.75; dy++) {
      const d = Math.hypot(dx, dy);
      blend(f, x + dx, y + dy, d < 6 ? mixc(iris, INK, d < 2.2 ? 1 : d / 9) : sclera, 1);
    }
    stroke(f, x + dx, y - h * k - 1, x + dx + 1, y - h * k - 1, INK, 1, h < 1 ? 1 : 2);
  }
  if (h > 4) for (const ox of [-2, -1]) blend(f, x + ox, y - 2, 0xffffff, 0.95);
}

// ---------- mãos ----------
// A mão de Nobilis: luva preta, punho de renda e a manga vinho. Aponta para a direita.
const gloveHand = () => piece('glove', 190, 90, (s) => {
  form(s, tube([[0, 52], [70, 44]], [26, 17]), M.wine, { bevel: 14, seed: 3 });
  form(s, tube([[66, 28], [70, 62]], [5, 5]), M.gold, { bevel: 4 });
  tufts(s, [[72, 30], [74, 38], [74, 46], [74, 54], [72, 60]], 0.1, 14, M.white, 4, 4);
  form(s, ellipse(100, 45, 22, 17), M.black, { bevel: 12, seed: 5, lift: 0.26 });
  [[[108, 34], [138, 26], [160, 30], [180, 40]], [[112, 41], [144, 38], [166, 44], [186, 54]], [[112, 49], [142, 52], [160, 60], [176, 70]], [[108, 56], [130, 64], [144, 72], [156, 80]]]
    .forEach((pts, i) => form(s, tube(pts, [6, 2.2]), M.black, { bevel: 5, seed: 10 + i, lift: 0.24 }));
  form(s, tube([[94, 32], [112, 16], [134, 12]], [8, 3]), M.black, { bevel: 6, lift: 0.3 });
  for (const y of [38, 45, 52]) line(s, [[88, y], [106, y - 2]], M.black.ramp[5], 1, true);
});

// O peito do Zack em close.
const chestClose = () => piece('chest', W, H, (s) => {
  form(s, poly([[96, 0], [224, 0], [236, 40], [300, 60], [320, 240], [0, 240], [20, 60], [84, 40]]), M.black, { bevel: 30, seed: 4, lift: 0.14 });
  form(s, tube([[160, -30], [160, 34]], [38, 46]), M.skin, { bevel: 26, seed: 2, lift: -0.1 });
  for (const side of [-1, 1]) {
    form(s, poly([[160 + side * 44, 26], [160 + side * 74, 46], [160 + side * 150, 72], [160 + side * 170, 240], [160 + side * 72, 240], [160 + side * 56, 96]]), M.navy, { bevel: 24, seed: side + 5, lift: 0.14 });
    line(s, [[160 + side * 48, 34], [160 + side * 62, 100], [160 + side * 76, 238]], M.gold.ramp[4], 3, true);
    line(s, [[160 + side * 84, 118], [160 + side * 128, 108]], M.navy.ramp[1], 2, true);
    line(s, [[160 + side * 38, 40], [160 + side * 14, 54], [160, 48]], M.black.ramp[5], 2, true);
  }
});

// O braço dele: três momentos (mão, garra nascendo, pata).
const armClose = (stage) => piece(`arm${stage}`, W, 200, (s) => {
  form(s, tube([[-20, 40], [70, 70], [130, 100]], [44, 32, 26]), M.navy, { bevel: 20, seed: 2, lift: 0.14 });
  const flesh = stage === 2 ? M.fur : M.skin;
  form(s, tube([[126, 96], [190, 118]], [22 + stage * 5, 18 + stage * 4]), flesh, { bevel: 16, seed: 4 });
  form(s, ellipse(206, 124, 28 + stage * 5, 22 + stage * 5, 0.3), flesh, { bevel: 16, seed: 6 });
  const fingers = [[[220, 108], [252, 104], [276, 116]], [[228, 120], [260, 124], [282, 142]], [[224, 134], [250, 148], [264, 170]], [[210, 142], [222, 164], [228, 184]], [[196, 108], [208, 84], [232, 76]]];
  fingers.forEach((pts, i) => {
    form(s, tube(pts, [9 + stage * 2, 5 + stage]), flesh, { bevel: 7, seed: 12 + i });
    const [[ax, ay], [bx, by]] = pts.slice(-2);
    const a = Math.atan2(by - ay, bx - ax);
    const l = [5, 18, 34][stage];
    form(s, tube([[bx, by], [bx + Math.cos(a) * l * 0.6, by + Math.sin(a) * l * 0.6], [bx + Math.cos(a + 0.6) * l, by + Math.sin(a + 0.6) * l]], [4 + stage, 0.6]), stage ? M.bone : M.skin, { bevel: 3, seed: i, lift: 0.1 });
  });
  if (stage) {
    tufts(s, [[132, 90], [150, 96], [170, 102], [190, 104], [210, 102]], -1.9, 14 + stage * 9, M.fur, 7, 6);
    tufts(s, [[140, 118], [164, 126], [188, 138]], 1.9, 10 + stage * 7, M.fur, 9, 5);
    crystals(s, 122, 76, -1.9, 2 + stage * 2, 16 + stage * 12, M.corrupt, 5);
    for (let i = 0; i < 4; i++) crack(s, 130 + i * 26, 100 + i * 8, i - 1.5, 26, M.corrupt.ramp[4], i + 2);
  }
});

// ---------- o chefe que se enfrenta, montado com as mesmas peças da luta ----------
const bossParts = () => once('boss-zack', () => [...BOSS_ART.zack.parts].sort((a, b) => a.z - b.z).map((p) => ({ p, s: paintPart(p) })));

// `has(id)` escolhe as peças; (cx, cy) é o coração.
function beast(f, t, cx, cy, scale, { has = () => true, tone = null, alpha = 1, calm = false } = {}) {
  for (const { p, s } of bossParts()) {
    if (!has(p.id)) continue;
    const breath = calm ? 0 : Math.sin(t * 2.6 + p.z) * 1.6;
    put(f, s, cx + (p.at[0] - p.pivot[0]) * scale, cy + (p.at[1] - p.pivot[1] + breath) * scale, { scale: scale / RES, tone, alpha });
  }
}

// ---------- a cena da praça ----------
const ZACK = { ax: 45, ay: 148 };
const NOB = { ax: 55, ay: 183 };
const firelit = (c, x) => mixc(mixc(c, 0x1a0c30, 0.18), EMBER, clamp01((130 - x) / 260));

function stageSquare(f, t, calm, { step = 0, back = 0, zackTone = firelit } = {}) {
  plaza(f, t, calm);
  put(f, nobilisStanding(), 214 - step, 184, { ...NOB, scale: 0.92, tone: (c, x) => mixc(c, 0x1a0c30, x > 215 ? 0.34 : 0.12) });
  put(f, zackStanding(), 140 - back, 194 + (calm ? 0 : Math.sin(t * 3) * 0.6), { ...ZACK, tone: zackTone });
}

// Close: o rosto ocupa o quadro e a câmera chega devagar.
function close(f, t, s, { calm, x = 160, tint = 0x2a1050, push = 0.05, dy = 0, tone = null, sh = 0 } = {}) {
  const zoom = 1 + (calm ? 0 : easeOut(t / 5) * push);
  const [sx, sy] = shake(t, sh, calm);
  put(f, s, x + sx, 112 + dy + sy + (calm ? 0 : Math.sin(t * 2.1) * 0.8), { ax: s.w / 2, ay: 100, scale: zoom, tone: tone ?? ((c, px) => mixc(c, tint, 0.1 + 0.3 * clamp01((px - x) / 110))) });
  return { X: (v) => x + sx + (v - s.w / 2) * zoom, Y: (v) => 112 + dy + sy + (v - 100) * zoom };
}

function dusk(f, t, calm, color = VIOLET, strength = 0.2) {
  fill(f, 0x08050f, 0x160a26);
  glow(f, 160, 110, 180, color, strength);
  motes(f, t, 30, color, { calm, speed: 9, seed: 9, alpha: 0.5 });
}

function tear(f, t, x, y, offset) {
  const k = (t * 0.45 + offset) % 1;
  const ty = y + k * k * 46;
  stroke(f, x, y, x + k * 2, ty - 3, 0x9fd4f2, 0.45, 1);
  for (const [dx, dy, c] of [[0, 0, 0xe8f8ff], [1, 0, 0x9fd4f2], [0, 1, 0x9fd4f2], [1, 1, 0x5fa4d2], [0, -1, 0x9fd4f2]]) blend(f, x + k * 2 + dx, ty + dy, c, 1 - k * 0.5);
}

const FACE_VEINS = [
  [[92, 208], [88, 180], [80, 162], [72, 146], [60, 130], [62, 112], [68, 104]],
  [[104, 210], [112, 184], [108, 164], [118, 146], [116, 126], [126, 112]],
  [[76, 200], [62, 184], [66, 166], [54, 148]],
  [[80, 162], [88, 148], [82, 136]],
  [[68, 104], [58, 90], [64, 76]],
];
const faceVeins = (f, at, grow) => FACE_VEINS.forEach((path, i) => vein(f, path.map(([x, y]) => [at.X(x), at.Y(y)]), clamp01(grow * 1.3 - i * 0.07), 3, 0x4a1888, VIOLET, i));

const davi = () => piece('davi', W, H, (s) => {
  form(s, poly([[0, 0], [320, 0], [320, 240], [0, 240]]), M.navy, { bevel: 2, outline: false, lift: -0.04 });
  for (let x = 14; x < 320; x += 26) line(s, [[x, 0], [x, 190]], M.navy.ramp[1], 2, true);
  // o desenho que ele fez: dois irmãos
  form(s, poly([[128, 40], [182, 36], [185, 78], [131, 82]]), M.pale, { bevel: 4 });
  for (const [x, h, hair] of [[146, 18, M.redfur], [167, 12, M.fur]]) {
    line(s, [[x, 70 - h], [x, 70]], INK, 2);
    form(s, ellipse(x, 66 - h, 4.5, 4.5), hair, { bevel: 3, lift: 0.2 });
  }
  line(s, [[146, 62], [156, 66], [167, 64]], INK, 1);
  form(s, poly([[0, 190], [320, 186], [320, 240], [0, 240]]), M.fur, { bevel: 4, lift: -0.2 });
  form(s, poly([[282, 138], [314, 138], [312, 192], [284, 192]]), M.fur, { bevel: 8, lift: 0.04 });
  form(s, tube([[298, 122], [298, 136]], [6, 5]), M.steel, { bevel: 5, lift: 0.2 });
  form(s, poly([[214, 28], [276, 28], [276, 92], [214, 92]]), M.gold, { bevel: 4, lift: -0.3 });
  form(s, poly([[219, 33], [271, 33], [271, 87], [219, 87]]), M.gold, { bevel: 26, lift: 0.34 });
  line(s, [[245, 33], [245, 87]], M.gold.ramp[0], 3);
  line(s, [[219, 60], [271, 60]], M.gold.ramp[0], 3);
  form(s, poly([[30, 92], [58, 88], [60, 196], [34, 196]]), M.fur, { bevel: 9, lift: 0.1 });
  form(s, ellipse(94, 122, 40, 18), M.white, { bevel: 14 });
  form(s, ellipse(98, 108, 18, 19), M.skin, { bevel: 13, lift: 0.06 });
  tufts(s, [[84, 100], [90, 92], [100, 91], [110, 96], [114, 104]], -1.4, 14, M.fur, 3, 5);
  for (const x of [93, 107]) line(s, [[x - 3, 110], [x, 112], [x + 3, 110]], INK, 1);
  line(s, [[97, 119], [103, 119]], M.skin.ramp[1], 1);
  form(s, poly([[76, 126], [130, 120], [220, 134], [268, 150], [272, 188], [52, 192], [56, 144]]), M.red, { bevel: 22, seed: 7 });
  form(s, tube([[92, 138], [134, 148], [156, 142]], [8, 7]), M.red, { bevel: 6, lift: 0.14 });
  form(s, ellipse(160, 141, 7, 6), M.skin, { bevel: 5 });
});

const zackKneel = () => piece('zack-kneel', 100, 100, (s) => {
  form(s, tube([[60, 62], [78, 90], [52, 92]], [12, 8, 6]), M.navy, { bevel: 8, seed: 2, lift: -0.1 });
  form(s, tube([[52, 30], [58, 66]], [16, 14]), M.navy, { bevel: 12, seed: 3, lift: 0.14 });
  form(s, tube([[50, 62], [30, 72], [34, 92]], [11, 8, 6]), M.navy, { bevel: 8, seed: 4, lift: 0.08 });
  for (const [x, hand] of [[40, 24], [62, 76]]) {
    form(s, tube([[x, 36], [hand, 58], [hand + (x < 50 ? -2 : 2), 80]], [6, 4.5, 3.5]), M.navy, { bevel: 5, seed: x, lift: 0.2 });
    form(s, ellipse(hand + (x < 50 ? -2 : 2), 86, 4, 6), M.skin, { bevel: 3 });
  }
  form(s, ellipse(46, 20, 11, 13, -0.4), M.skin, { bevel: 8 });
  tufts(s, [[36, 20], [37, 13], [43, 9], [50, 9], [56, 14], [57, 22]], -2.2, 13, M.redfur, 4, 4);
  for (const [x, y] of [[39, 24], [48, 21]]) line(s, [[x - 3, y], [x, y + 1], [x + 3, y - 1]], INK, 1);
  line(s, [[43, 30], [46, 28], [50, 29]], M.skin.ramp[0], 1);
});

// ---------- o cativeiro ----------
// O herói de joelhos, braços erguidos pelas correntes. `white` é o depois.
const heroChained = (white) => piece(`hero-chained${+white}`, 160, 170, (s) => {
  const hair = white ? M.whitefur : M.black;
  const shirt = white ? M.black : M.white;
  for (const side of [-1, 1]) {
    form(s, tube([[80 + side * 12, 114], [80 + side * 34, 146], [80 + side * 14, 156]], [11, 9, 7]), white ? M.black : M.navy, { bevel: 8, seed: side + 4, lift: 0.08 });
    form(s, tube([[80 + side * 14, 156], [80 + side * 4, 164]], [6, 7]), M.black, { bevel: 4 });
  }
  form(s, poly([[60, 68], [100, 68], [103, 88], [94, 120], [66, 120], [57, 88]]), shirt, { bevel: 14, seed: 3, lift: white ? 0.14 : -0.12 });
  for (let i = 0; i < 9; i++) crack(s, 62 + hash(i, 1) * 36, 72 + hash(i, 2) * 40, hash(i, 3) * 6, 12, white ? M.red.ramp[2] : M.wine.ramp[2], i + 1);
  for (const side of [-1, 1]) {
    form(s, tube([[80 + side * 19, 72], [80 + side * 42, 58], [80 + side * 60, 30]], [7, 5, 3.6]), shirt, { bevel: 5, seed: side + 8, lift: white ? 0.2 : -0.08 });
    form(s, tube([[80 + side * 52, 43], [80 + side * 60, 30]], [3.8, 3]), M.skin, { bevel: 3, lift: 0.12 });
    form(s, ellipse(80 + side * 63, 24, 4.5, 6, side * 0.4), M.skin, { bevel: 3, lift: 0.12 });
    form(s, tube([[80 + side * 57, 34], [80 + side * 61, 30]], [5.4, 5.4]), M.iron, { bevel: 4, lift: 0.1 });
  }
  // cabeça caída (ou erguida, depois)
  const y = white ? 46 : 58;
  form(s, tube([[80, y + 8], [80, 72]], [6, 7]), M.skin, { bevel: 4, lift: -0.2 });
  form(s, ellipse(80, y, 14, 16), M.skin, { bevel: 11, seed: 2, lift: white ? 0.24 : 0.14 });
  form(s, poly([[64, y], [66, y - 14], [80, y - 20], [94, y - 14], [97, y + 2], [91, y - 6], [88, y + 1], [83, y - 9], [76, y + 2], [73, y - 8], [68, y + 2]]), hair, { bevel: 7, seed: 6, lift: 0.14 });
  if (!white) {
    for (const x of [74, 86]) line(s, [[x - 3, y + 4], [x, y + 6], [x + 3, y + 4]], INK, 1);
    line(s, [[77, y + 12], [83, y + 12]], M.skin.ramp[1], 1);
  }
  tufts(s, [[68, y - 12], [74, y - 17], [84, y - 17], [92, y - 12], [66, y - 4], [95, y - 4]], -1.57, 11, hair, 3, 5);
  if (white) {
    for (const x of [74, 86]) form(s, ellipse(x, y + 5, 3, 1.6), M.red, { bevel: 1, lift: 0.5, shadow: false });
    line(s, [[76, y + 12], [84, y + 12]], M.skin.ramp[0], 1);
  }
});

// Alguém sentado e amarrado numa cadeira.
const seated = (who) => piece(`seated-${who}`, 80, 130, (s) => {
  form(s, poly([[14, 20], [22, 20], [22, 124], [14, 124]]), M.fur, { bevel: 4 });
  form(s, poly([[58, 20], [66, 20], [66, 124], [58, 124]]), M.fur, { bevel: 4 });
  form(s, poly([[14, 22], [66, 22], [66, 32], [14, 32]]), M.fur, { bevel: 4 });
  if (who) {
    const cida = who === 'cida';
    for (const side of [-1, 1]) form(s, tube([[40 + side * 9, 80], [40 + side * 13, 96], [40 + side * 11, 120]], [8, 6, 4.5]), cida ? M.navy : M.stone, { bevel: 6, seed: side + 2 });
    form(s, poly([[27, 44], [53, 44], [57, 82], [23, 82]]), cida ? M.wine : M.moss, { bevel: 12, seed: 4, lift: cida ? 0.14 : -0.08 });
    if (cida) form(s, poly([[32, 58], [48, 58], [53, 96], [27, 96]]), M.pale, { bevel: 8 });
    form(s, ellipse(40, 32, 10, 12), M.skin, { bevel: 8 });
    if (cida) {
      form(s, ellipse(40, 24, 12, 8), M.whitefur, { bevel: 7 });
      form(s, ellipse(40, 14, 6, 5), M.whitefur, { bevel: 4 });
    } else {
      form(s, poly([[29, 30], [31, 19], [44, 17], [52, 24], [51, 32], [46, 25], [36, 27]]), M.fur, { bevel: 5, lift: -0.1 });
      form(s, poly([[31, 36], [49, 36], [46, 45], [40, 48], [34, 45]]), M.fur, { bevel: 5 });
    }
    for (const x of [36, 45]) line(s, [[x - 2, 32], [x + 1, 32]], INK, 1);
    form(s, tube([[30, 37], [50, 39]], [2.6, 2.6]), M.white, { bevel: 2, lift: -0.1 });
    for (const y of [58, 66]) form(s, tube([[20, y], [60, y + 3]], [2, 2]), M.bone, { bevel: 2 });
  }
  form(s, poly([[12, 82], [68, 82], [66, 90], [14, 90]]), M.fur, { bevel: 4, lift: 0.08 });
  for (const x of [16, 58]) form(s, poly([[x, 90], [x + 6, 90], [x + 6, 126], [x, 126]]), M.fur, { bevel: 3 });
});

const heroSeated = (white) => piece(`hero-sit${+white}`, 100, 110, (s) => {
  const hair = white ? M.whitefur : M.black;
  const shirt = white ? M.black : M.white;
  const legs = white ? M.black : M.navy;
  form(s, tube([[40, 74], [72, 58], [78, 96]], [12, 9, 6]), legs, { bevel: 8, seed: 2, lift: 0.06 });
  form(s, tube([[34, 36], [38, 74]], [13, 12]), shirt, { bevel: 10, seed: 3, lift: white ? 0.16 : -0.14 });
  form(s, tube([[44, 80], [80, 70], [90, 100]], [11, 8, 6]), legs, { bevel: 8, seed: 4, lift: 0.14 });
  form(s, tube([[36, 40], [52, 62], [70, 60]], [6, 5, 3.5]), shirt, { bevel: 5, lift: white ? 0.24 : -0.06 });
  form(s, ellipse(72, 61, 4, 5), M.skin, { bevel: 3 });
  form(s, ellipse(40, 22, 12, 14, 0.25), M.skin, { bevel: 9, lift: 0.18 });
  form(s, poly([[26, 24], [28, 9], [42, 4], [54, 12], [55, 24], [49, 16], [46, 28], [42, 14], [36, 26], [32, 34]]), hair, { bevel: 7, lift: 0.14 });
  tufts(s, [[30, 12], [38, 7], [48, 8], [28, 20]], -2, 10, hair, 3, 4);
  if (white) form(s, ellipse(47, 25, 2.4, 1.4), M.red, { bevel: 1, lift: 0.5, shadow: false });
  else line(s, [[45, 25], [50, 25]], INK, 1);
});

// As correntes do teto até os pulsos; `broken` 0..1 solta e derruba os elos.
const chains = () => piece('chains', W, H, (s) => {
  chain(s, [8, -6], [97, 66], M.iron, 6);
  chain(s, [312, -6], [223, 66], M.iron, 6);
});

export const DRAMA = {
  // ---- a corrupção do Zack ----
  gate(f, t, calm) {
    stageSquare(f, t, calm, { step: easeInOut(t / 3) * 16 });
    vignette(f);
  },
  crying(f, t, calm) {
    dusk(f, t, calm, EMBER, 0.16);
    const at = close(f, t, zackClose(0), { calm, tint: 0x4a1c10 });
    tear(f, t, at.X(62), at.Y(106), 0);
    tear(f, t, at.X(116), at.Y(106), 0.5);
    vignette(f);
  },
  whisper(f, t, calm) {
    dusk(f, t, calm, VIOLET, 0.24);
    const lean = easeInOut(t / 3.5);
    // a máscara desce atrás do ombro
    put(f, maskClose(), 262 - lean * 26, 96, { ax: 90, ay: 100, scale: 0.86, tone: shade(0x1a0c30, 0.22) });
    const at = close(f, t, zackClose(0), { calm, x: 112, tint: 0x2a1050 });
    tear(f, t, at.X(116), at.Y(106), 0.2);
    for (let i = 0; i < 3; i++) tendril(f, t, [222 - lean * 22, 140 + i * 6], [at.X(134), at.Y(98 + i * 8)], clamp01(t / 2 - i * 0.2), i * 2);
    vignette(f);
  },
  davi(f, t, calm) {
    fill(f, 0x1a0e0a, 0x2a1810);
    put(f, davi(), 0, 0);
    glow(f, 244, 60, 150, 0xffd08a, 0.3);
    motes(f, t, 22, 0xffe0a0, { calm, speed: 4, seed: 5, alpha: 0.55 });
    // a memória azeda: fios roxos tomam as bordas
    const rot = clamp01((t - 1.6) / 3.5);
    for (let i = 0; i < 6; i++) tendril(f, t, [i % 2 ? 330 : -10, 20 + i * 34], [i % 2 ? 190 : 130, 70 + i * 16], rot * (1 - i * 0.05), i);
    glow(f, 160, 120, 220, 0x2a0f52, rot * 0.45);
    vignette(f, 0.9);
  },
  refuse(f, t, calm) {
    stageSquare(f, t, calm, { step: 16, back: easeOut(t / 1.2) * 34 });
    // o Ícor de Nobilis já se arrasta pelo chão atrás dele
    for (let i = 0; i < 4; i++) tendril(f, t, [198, 184 + i * 3], [112 + i * 6, 186 + i * 2], clamp01((t - 0.8 - i * 0.2) / 2), i);
    vignette(f);
  },
  mask(f, t, calm) {
    dusk(f, t, calm, RED, 0.2);
    const at = close(f, t, maskClose(), { calm, push: 0.1, tone: (c, x) => mixc(c, 0x2a0c28, 0.04 + 0.34 * clamp01((x - 150) / 90)) });
    // só o brilho dourado no fundo das cavidades
    const lit = clamp01((t - 0.6) / 1.2);
    for (const x of [65, 115]) {
      glow(f, at.X(x), at.Y(79), 13, 0xffd84a, 0.75 * lit);
      stroke(f, at.X(x) - 2, at.Y(79), at.X(x) + 2, at.Y(79), 0xfff0b0, lit, 2);
    }
    vignette(f);
  },
  pierce(f, t, calm) {
    dusk(f, t, calm);
    const hit = easeOut((t - 0.5) / 0.5);
    const after = clamp01((t - 1) / 2.5);
    const [sx, sy] = shake(t, t > 1 && t < 2 ? 7 : after * 1.5, calm);
    put(f, chestClose(), sx, sy, { tone: shade(0x1a0830, 0.12) });
    glow(f, 160 + sx, 112 + sy, 40 + after * 90, VIOLET, 0.75 * clamp01(t - 0.9));
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3;
      const reach = 70 + hash(i, 2) * 70;
      const mid = [160 + Math.cos(a + 0.3) * reach * 0.5, 112 + Math.sin(a + 0.3) * reach * 0.4];
      vein(f, [[160, 112], mid, [160 + Math.cos(a) * reach, 112 + Math.sin(a) * reach * 0.8], [160 + Math.cos(a - 0.2) * reach * 1.4, 112 + Math.sin(a - 0.2) * reach]], after, 4, 0x4a1888, VIOLET, i);
    }
    put(f, gloveHand(), -190 + hit * 170 + sx, 66 + sy, { tone: (c, x) => mixc(c, VIOLET, clamp01((x - 110) / 70) * 0.35 * after) });
    motes(f, t, t > 1 ? 70 : 0, PALE, { calm, speed: 40, seed: 3, size: 2 });
    vignette(f, 0.6);
  },
  veins(f, t, calm) {
    dusk(f, t, calm, VIOLET, 0.3);
    const grow = clamp01(t / 3.2);
    const at = close(f, t, zackClose(t > 2.2 ? 1 : 0), { calm, push: 0.14, sh: grow * 2.5, tint: 0x4a1888 });
    faceVeins(f, at, grow);
    if (t > 2.2) for (const x of [67, 113]) glow(f, at.X(x), at.Y(97), 14, VIOLET, 0.6);
    else tear(f, t, at.X(116), at.Y(106), 0.3);
    vignette(f);
  },
  claws(f, t, calm) {
    dusk(f, t, calm, VIOLET, 0.28);
    const stage = t < 1.3 ? 0 : t < 2.6 ? 1 : 2;
    const [sx, sy] = shake(t, t < 3.4 ? 4 : 0.8, calm);
    put(f, armClose(stage), sx, 6 + sy, { tone: shade(0x2a1050, 0.14) });
    vein(f, [[60, 72], [120, 100], [178, 116], [222, 120], [262, 126]], clamp01(t / 2.6), 4);
    motes(f, t, 40, PALE, { calm, speed: 22, seed: 8 });
    vignette(f);
  },
  swell(f, t, calm) {
    const grow = clamp01(t / 4);
    const [sx, sy] = shake(t, 2 + grow * 4, calm);
    stageSquare(f, t, calm, { step: 16, back: 34, zackTone: (c) => mixc(c, 0x14041e, 0.3 + grow * 0.7) });
    // coluna de Ícor em volta dele, e por dentro a forma nova crescendo
    const cx = 106 + sx;
    for (let i = 0; i < 12; i++) tendril(f, t * 1.4, [cx - 66 + i * 12, 196], [cx - 24 + i * 4 + Math.sin(t + i) * 12, 30 + hash(i, 4) * 50], clamp01(grow * 1.6 - hash(i, 6) * 0.4), i * 1.7);
    glow(f, cx, 130 + sy, 50 + grow * 70, VIOLET, 0.3 + grow * 0.3);
    beast(f, t, cx + 4, 138 + sy - grow * 20, 0.3 + grow * 0.42, { calm, tone: () => 0x0e0418, alpha: clamp01((t - 0.8) / 1.6) });
    if (t > 2.4) for (const [dx, dy] of [[-22, -38], [-6, -38]]) glow(f, cx + dx * (0.6 + grow * 0.4), 140 + dy, 7, PALE, 0.9);
    motes(f, t, 60, VIOLET, { calm, speed: 46, seed: 6, size: 2 });
    vignette(f, 0.6);
  },
  halfwolf(f, t, calm) {
    dusk(f, t, calm, RED, 0.18);
    const at = close(f, t, zackClose(2), { calm, push: 0.16, sh: t < 1.5 ? 4 : 0.6, tint: 0x2a1050 });
    faceVeins(f, at, 1);
    glow(f, at.X(64), at.Y(95), 17, VIOLET, 0.8);
    glow(f, at.X(113), at.Y(97), 9, VIOLET, 0.35);
    tear(f, t, at.X(116), at.Y(106), 0);
    // bafo quente saindo do focinho
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.6 + i / 3) % 1;
      glow(f, at.X(12) - k * 46, at.Y(140) - k * 14, 6 + k * 18, 0xcfc8d8, 0.3 * (1 - k));
    }
    vignette(f);
  },
  beast(f, t, calm) {
    plaza(f, t, calm);
    put(f, nobilisStanding(), 286, 184, { ...NOB, scale: 0.62, tone: shade(0x1a0c30, 0.4) });
    const [sx, sy] = shake(t, t < 1.6 ? 5 : 0, calm);
    glow(f, 154 + sx, 116, 120, VIOLET, 0.3);
    beast(f, t, 160 + sx, 118 + sy, 0.82, { calm });
    // o uivo abre anéis no ar
    for (let i = 0; i < 3 && !calm; i++) {
      const k = (t * 0.55 + i / 3) % 1;
      for (let a = 0; a < 160; a++) {
        const ang = (a / 160) * Math.PI * 2;
        blend(f, 120 + Math.cos(ang) * k * 150, 62 + Math.sin(ang) * k * 90, PALE, 0.5 * (1 - k));
      }
    }
    motes(f, t, 36, VIOLET, { calm, speed: 18, seed: 12, size: 2 });
    vignette(f);
  },
  kneel(f, t, calm) {
    plaza(f, t, calm);
    glow(f, 160, 170, 80, VIOLET, 0.3 * (1 - clamp01(t / 6)));
    put(f, zackKneel(), 160, 196, { ax: 52, ay: 96, scale: 1.25, tone: firelit });
    // o pelo caindo aos pedaços
    for (let i = 0; i < (calm ? 8 : 34); i++) {
      const k = (t * (0.2 + hash(i, 2) * 0.25) + hash(i, 1)) % 1;
      const x = 112 + hash(i, 3) * 96 + Math.sin(k * 7 + i) * 8;
      const y = 80 + k * 116;
      stroke(f, x, y, x + 3, y + 2, i % 3 ? M.fur.ramp[3] : M.redfur.ramp[4], 1 - k, 2);
    }
    vignette(f);
  },

  // ---- o cativeiro ----
  chains(f, t, calm) {
    cell(f, t, calm);
    const sway = calm ? 0 : Math.sin(t * 1.1) * 1.5;
    put(f, chains(), 0, 0);
    put(f, heroChained(false), 160 + sway * 0.4, 26, { ax: 80 });
    vignette(f);
  },
  visitor(f, t, calm) {
    cell(f, t, calm);
    put(f, chains(), -60, -4, { tone: shade(INK, 0.3) });
    put(f, heroChained(false), 100, 30, { ax: 80 });
    put(f, nobilisStanding(), 330 - easeInOut(t / 3.2) * 104, 194, { ...NOB, scale: 0.98, tone: shade(0x1a0c30, 0.16) });
    vignette(f);
  },
  opencore(f, t, calm) {
    cell(f, t, calm);
    const [sx, sy] = shake(t, 3, calm);
    put(f, chains(), sx, sy);
    put(f, heroChained(false), 160 + sx, 26 + sy, { ax: 80, tone: shade(0x2a0830, 0.18) });
    const beat = 0.5 + 0.5 * Math.sin(t * 5);
    glow(f, 160 + sx, 114 + sy, 36 + beat * 16, VIOLET, 0.85);
    put(f, gloveHand(), -34 + easeInOut(t / 2) * 16 + sx, 76 + sy, { scale: 0.86 });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + t * 0.4;
      tendril(f, t, [160 + sx, 114 + sy], [160 + Math.cos(a) * 92, 114 + Math.sin(a) * 66], clamp01(t / 2), i);
    }
    glow(f, 160 + sx, 114 + sy, 10 + beat * 4, PALE, 0.8);
    motes(f, t, 36, PALE, { calm, speed: 24, seed: 2 });
    vignette(f);
  },
  choice(f, t, calm) {
    cell(f, t, calm);
    glow(f, 84, 90, 70, EMBER, 0.16);
    glow(f, 236, 90, 70, EMBER, 0.16);
    const tremble = calm ? 0 : Math.sin(t * 17) * 0.5;
    put(f, seated('cida'), 84 + tremble, 62, { ax: 40, scale: 1.05 });
    put(f, seated('jonas'), 236 - tremble, 62, { ax: 40, scale: 1.05 });
    put(f, nobilisStanding(), 160, 184, { ...NOB, scale: 0.78, tone: shade(INK, 0.34) });
    vignette(f);
  },
  empty(f, t, calm) {
    cell(f, t, calm);
    const fade = 1 - easeInOut(t / 3);
    for (const [who, x] of [['cida', 84], ['jonas', 236]]) {
      put(f, seated(null), x, 62, { ax: 40, scale: 1.05 });
      if (fade > 0.01) put(f, seated(who), x, 62, { ax: 40, scale: 1.05, alpha: fade });
    }
    glow(f, 160, 130, 190, INK, clamp01(t / 4) * 0.7);
    vignette(f, 0.95);
  },
  beside(f, t, calm) {
    cell(f, t, calm);
    put(f, heroSeated(false), 108, 186, { ax: 45, ay: 100, scale: 1.15, tone: shade(0x0c0820, 0.24) });
    const come = clamp01((t - 0.6) / 2.4);
    glow(f, 214, 140, 70, 0x9a70e0, 0.35 * come);
    put(f, heroSeated(true), 214, 186, { ax: 45, ay: 100, scale: 1.15, flip: true, alpha: come });
    vignette(f);
  },
  stare(f, t, calm) {
    // dois rostos: o que espera e o que já levantou
    fill(f, 0x04020a, 0x0c0618);
    glow(f, 76, 110, 120, 0x2f4a7d, 0.34);
    glow(f, 244, 110, 120, 0x8a1f4c, 0.34);
    const opening = [easeOut(t / 1.4), easeOut((t - 1) / 1.2)];
    for (let side = 0; side < 2; side++) {
      const x = side ? 242 : 78;
      put(f, heroClose(!!side), x, 108 + (calm ? 0 : Math.sin(t * 1.7 + side * 2) * 0.8), { ax: 90, ay: 100, tone: (col, px) => mixc(col, 0x140a2c, 0.12 + 0.4 * clamp01(Math.abs(px - 160) < 40 ? 1 - Math.abs(px - 160) / 40 : 0)) });
      const blink = (t + side * 1.3) % 3.4 < 0.12 ? 0.1 : 1;
      for (const e of [-23, 23]) eye(f, x + e, 105, opening[side] * blink, side ? RED : 0x4a4460, side ? 0x14080e : 0xf1ebe4);
      if (side) glow(f, x - 23, 105, 14, RED, 0.5 * opening[1]);
    }
    for (let y = 0; y < H; y++) for (let x = 158; x <= 161; x++) blend(f, x, y, INK, 1);
    vignette(f);
  },
  awaken(f, t, calm) {
    cell(f, t, calm);
    const burst = clamp01((t - 1.2) / 0.5);
    const [sx, sy] = shake(t, t > 1.2 && t < 2.2 ? 9 : 0, calm);
    glow(f, 160, 112, 60 + easeOut((t - 1.2) / 1.2) * 110, RED, 0.3 + 0.25 * burst);
    if (!burst) put(f, chains(), sx, sy);
    else {
      // elos voando
      for (let i = 0; i < 30; i++) {
        const side = i % 2 ? 1 : -1;
        const k = (i >> 1) / 15;
        const fall = Math.max(0, t - 1.2);
        const x = 160 + side * (63 + k * 90) + side * fall * (20 + hash(i, 1) * 60);
        const y = 66 - k * 70 + fall * fall * (26 + hash(i, 2) * 40) - fall * 20 * hash(i, 3);
        const a = fall * 6 * side + i;
        stroke(f, x, y, x + Math.cos(a) * 7, y + Math.sin(a) * 7, i % 3 ? 0x66626e : 0x9a94a0, 1, 3);
      }
    }
    put(f, heroChained(t > 0.9), 160 + sx, 26 + sy - burst * 6, { ax: 80 });
    for (let i = 0; i < 16 && burst; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r = 62 + easeOut((t - 1.2) / 1.5) * 40;
      stroke(f, 160 + Math.cos(a) * r, 108 + Math.sin(a) * r * 0.7, 160 + Math.cos(a) * (r + 40), 108 + Math.sin(a) * (r + 40) * 0.7, i % 2 ? RED : 0xecebf4, 0.55 * (1 - clamp01((t - 1.2) / 2.5) * 0.6), 2);
    }
    motes(f, t, burst ? 60 : 14, 0xecebf4, { calm, speed: 34, seed: 14 });
    vignette(f, 0.6);
  },
};
