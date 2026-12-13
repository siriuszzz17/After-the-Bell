// Quadros do Ato 4 (os Vigias): a memória da Vera e a queda do Renan. Mesmo contrato de dramaArt:
// pintura 320x240 sem Phaser, faixa visível de y=16 a y=197. Peças esculpidas uma vez, animadas a cada quadro.
import { drawBust, mix } from './charArt.js';
import { blend, clamp01, easeInOut, glow, H, stroke, W } from './cinemaArt.js';
import { piece, put } from './dramaArt.js';
import { ellipse, form, hash, INK, line, MATERIALS as M, poly, studs, tube, tufts } from './sculpt.js';

const plaster = (mat) => ({ ...mat, tex: M.skin.tex });
const box = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
const slab = (s, x, y, w, h, mat, opts = {}) => form(s, box(x, y, w, h), mat, { bevel: 4, ...opts });
const flat = (s, x, y, w, h, mat, opts = {}) => slab(s, x, y, w, h, mat, { outline: false, shadow: false, ...opts });

// ---------- luz e ar ----------
function sky(f, stops) {
  for (let y = 0; y < H; y++) {
    const k = (y / H) * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(k));
    const [a, b] = [stops[i], stops[i + 1]];
    const c = [16, 8, 0].map((n) => ((a >> n) & 255) + (((b >> n) & 255) - ((a >> n) & 255)) * (k - i));
    for (let x = 0; x < W; x++) f.data.set([c[0], c[1], c[2], 255], (y * W + x) * 4);
  }
}
// feixe que abre a partir de um ponto
function beam(f, [x, y], [tx, ty], spread, color, alpha) {
  const [dx, dy] = [tx - x, ty - y];
  const len = Math.hypot(dx, dy);
  const [ux, uy] = [dx / len, dy / len];
  for (let d = 0; d < len; d++) {
    const half = 2 + (spread * d) / len;
    for (let s = -half; s <= half; s++) blend(f, x + ux * d - uy * s, y + uy * d + ux * s, color, alpha * (1 - d / len) * (1 - (s / half) ** 2));
  }
}
function shadow(f, cx, cy, rx, ry, alpha = 0.55) {
  for (let y = -ry; y <= ry; y++) {
    for (let x = -rx; x <= rx; x++) {
      const d = (x / rx) ** 2 + (y / ry) ** 2;
      if (d < 1) blend(f, cx + x, cy + y, 0x030207, alpha * (1 - d));
    }
  }
}
function dust(f, t, calm, color = 0xf0ddff) {
  for (let i = 0; i < (calm ? 10 : 34); i++) {
    const x = (hash(i, 1) * W + Math.sin(t * 0.5 + i) * 7 + W) % W;
    const y = (hash(i, 2) * 190 + t * (2 + hash(i, 3) * 5)) % 190;
    blend(f, x, y, color, 0.1 + 0.22 * hash(i, 4));
  }
}
function vignette(f, strength = 0.8) {
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const d = ((x - 160) / 180) ** 2 + ((y - 108) / 118) ** 2;
      if (d > 0.4) blend(f, x, y, 0x040208, strength * clamp01((d - 0.4) * 0.9));
    }
  }
}

// ---------- a memória da Vera ----------
const street = () => piece('v-street', W, H, (s) => {
  for (const [x, w, top] of [[0, 46, 74], [40, 38, 96], [214, 40, 88], [248, 72, 66]]) {
    form(s, poly([[x, top], [x + w / 2, top - 14], [x + w, top], [x + w, 150], [x, 150]]), M.navy, { bevel: 7, seed: x, lift: -0.26 });
    for (let j = top + 8; j < 138; j += 17) for (let i = x + 6; i < x + w - 8; i += 14) slab(s, i, j, 6, 8, hash(i, j) < 0.12 ? M.gold : M.black, { bevel: 2 });
  }
  form(s, tube([[196, 150], [196, 44], [182, 40]], [2.4, 2]), M.iron, { bevel: 2 });
  form(s, ellipse(180, 42, 8, 4), M.iron, { bevel: 3 });
  flat(s, 0, 150, W, 16, M.stone, { lift: -0.2 });
  flat(s, 0, 166, W, 74, M.iron, { lift: -0.3 });
  line(s, [[0, 166], [W, 166]], INK, 2);
  for (let x = 6; x < W; x += 52) slab(s, x, 194, 24, 3, M.pale, { bevel: 1 });
});
const wheel = () => piece('v-wheel', 36, 36, (s) => {
  form(s, ellipse(18, 18, 17, 17), M.black, { bevel: 6, lift: 0.1 });
  form(s, ellipse(18, 18, 9, 9), M.steel, { bevel: 5 });
  form(s, ellipse(18, 18, 3, 3), M.iron, { bevel: 2 });
});
const cruiser = () => piece('v-cruiser', 190, 82, (s) => {
  form(s, poly([[46, 34], [66, 8], [126, 8], [150, 34]]), M.navy, { bevel: 10, seed: 2, lift: 0.08 });
  form(s, poly([[58, 32], [72, 14], [94, 14], [94, 32]]), M.steel, { bevel: 5, lift: -0.22 });
  form(s, poly([[100, 14], [122, 14], [138, 32], [100, 32]]), M.steel, { bevel: 5, lift: -0.3 });
  form(s, poly([[6, 40], [22, 32], [160, 32], [184, 42], [186, 62], [176, 70], [12, 70], [4, 60]]), M.navy, { bevel: 12, seed: 4, lift: 0.14 });
  slab(s, 62, 38, 76, 24, M.white, { bevel: 7, lift: -0.18 });
  line(s, [[99, 36], [99, 66]], INK, 1);
  form(s, ellipse(80, 49, 7, 7), M.gold, { bevel: 4 });
  slab(s, 108, 44, 14, 3, M.iron, { bevel: 1 });
  slab(s, 4, 46, 12, 8, M.pale, { bevel: 3, lift: 0.3 });
  slab(s, 176, 48, 10, 9, M.red, { bevel: 3 });
  slab(s, 76, 2, 40, 7, M.iron, { bevel: 2 });
  for (const x of [42, 148]) form(s, ellipse(x, 70, 21, 17), M.black, { bevel: 3, outline: false });
});
function juliaCar(f, t, calm) {
  sky(f, [0x1b1030, 0x4a2342, 0xa8543c, 0xd88a4a, 0x2a1826]);
  glow(f, 266, 92, 58, 0xffd08a, 0.7);
  glow(f, 266, 92, 18, 0xfff0c8, 1);
  put(f, street(), 0, 0);
  const park = calm ? 1 : 1 - (1 - clamp01(t / 2.4)) ** 3; // chega freando
  const x = 56 + (1 - park) * 190;
  const bob = !calm && t > 2.4 && t < 3 ? Math.sin((t - 2.4) * 22) * 2 * (3 - t) : 0;
  shadow(f, x + 95, 178, 104, 9, 0.7);
  put(f, cruiser(), x, 100 + bob);
  put(f, wheel(), x + 24, 152);
  put(f, wheel(), x + 130, 152);
  // raios girando com o carro
  if (park < 1) for (const cx of [x + 42, x + 148]) stroke(f, cx, 170, cx + Math.cos(-x / 9) * 8, 170 + Math.sin(-x / 9) * 8, 0x14141c, 1, 2);
  const red = calm || Math.floor(t * 3) % 2 === 0;
  slab2(f, x + 77, 103 + bob, 18, red ? 0xff5a52 : 0x5a1a1e);
  slab2(f, x + 97, 103 + bob, 18, red ? 0x1c2a5a : 0x6a9aff);
  glow(f, red ? x + 86 : x + 106, 105 + bob, 26, red ? 0xff5a52 : 0x6a9aff, 0.45);
  beam(f, [x + 6, 150 + bob], [x - 90, 178], 20, 0xffe6b0, 0.4);
  dust(f, t, calm, 0xffd8a0);
}
const slab2 = (f, x, y, w, color) => { for (let j = 0; j < 4; j++) stroke(f, x, y + j, x + w, y + j, color, 1, 1); };

const livingRoom = () => piece('v-living', W, H, (s) => {
  flat(s, 0, 0, W, 150, plaster(M.wine), { lift: -0.3 });
  for (let x = 8; x < W; x += 24) line(s, [[x, 0], [x, 146]], M.wine.ramp[0], 1);
  flat(s, 0, 146, W, 8, M.fur, { lift: -0.1 });
  flat(s, 0, 154, W, 86, M.fur, { lift: -0.26 });
  for (let y = 164; y < H; y += 13) line(s, [[0, y], [W, y]], M.fur.ramp[0], 1);
  // porta entreaberta
  slab(s, 14, 42, 56, 112, M.black);
  form(s, poly([[14, 42], [50, 50], [50, 160], [14, 154]]), M.fur, { bevel: 6, seed: 7, lift: 0.04 });
  form(s, ellipse(44, 106, 3, 3), M.gold, { bevel: 2 });
  // quadro torto
  form(s, poly([[112, 44], [152, 48], [148, 78], [108, 74]]), M.gold, { bevel: 3 });
  form(s, poly([[115, 48], [148, 51], [145, 74], [112, 71]]), M.navy, { bevel: 2 });
  // sofá
  form(s, poly([[82, 106], [92, 90], [200, 90], [210, 106], [208, 140], [84, 140]]), M.navy, { bevel: 14, seed: 3, lift: 0.1 });
  slab(s, 84, 128, 124, 28, M.navy, { bevel: 8, lift: 0.04 });
  for (const x of [72, 196]) slab(s, x, 112, 24, 48, M.navy, { bevel: 10, lift: 0.16, seed: x });
  line(s, [[146, 130], [146, 154]], INK, 1);
  // a marca de quem deitou, e a manta que escorregou
  form(s, ellipse(122, 134, 24, 5), M.black, { bevel: 3, outline: false, shadow: false, lift: 0.14 });
  form(s, poly([[152, 122], [190, 118], [196, 150], [204, 172], [176, 166], [168, 140]]), M.red, { bevel: 8, seed: 12, lift: -0.08 });
  form(s, ellipse(100, 126, 12, 9, -0.3), M.pale, { bevel: 7, lift: -0.22 });
  // móvel e TV
  slab(s, 234, 124, 76, 34, M.fur, { lift: 0.08 });
  slab(s, 240, 72, 66, 50, M.black, { bevel: 6, lift: 0.14 });
});
function juliaSofa(f, t, calm) {
  put(f, livingRoom(), 0, 0);
  const flick = calm ? 0.6 : 0.45 + 0.4 * hash(Math.floor(t * 11), 5);
  for (let y = 78; y < 116; y++) {
    for (let x = 246; x < 300; x++) {
      const n = calm ? hash(x, y) : hash(x, y, Math.floor(t * 14));
      blend(f, x, y, mix2(n, flick), 1);
    }
  }
  beam(f, [250, 98], [70, 168], 56, 0x9ac0e0, 0.34 * flick);
  glow(f, 272, 98, 74, 0x9ac0e0, 0.3 * flick);
  beam(f, [16, 70], [120, 190], 26, 0xffd9a0, 0.26);
  dust(f, t, calm);
}
const mix2 = (n, k) => {
  const v = (60 + n * 150) * (0.6 + k * 0.5);
  return (Math.min(255, v * 0.85) << 16) | (Math.min(255, v) << 8) | Math.min(255, v * 1.15);
};

const stairs = () => piece('v-stairs', W, H, (s) => {
  flat(s, 0, 0, W, H, plaster(M.navy), { lift: -0.32 });
  for (let i = 0; i < 7; i++) {
    const x = 156 + i * 22;
    const y = 152 - i * 20;
    slab(s, x, y, W - x, 20, M.fur, { bevel: 4, seed: i, lift: -0.06 - i * 0.04 });
    slab(s, x - 4, y, W - x + 4, 5, M.fur, { bevel: 2, lift: 0.1 - i * 0.03 });
  }
  form(s, tube([[150, 118], [300, -16]], [3.4, 3]), M.fur, { bevel: 3, lift: 0.16 });
  for (let i = 0; i < 6; i++) form(s, tube([[166 + i * 22, 104 - i * 20], [166 + i * 22, 152 - i * 20]], [2, 2]), M.fur, { bevel: 2 });
  flat(s, 0, 172, W, 68, M.stone, { lift: -0.22 });
  for (let x = -20; x < 340; x += 36) line(s, [[x, 172], [160 + (x - 160) * 1.5, H]], M.stone.ramp[0], 1);
});
const sneaker = () => piece('v-sneaker', 66, 36, (s) => {
  form(s, poly([[6, 16], [18, 6], [30, 5], [34, 14], [50, 18], [62, 23], [62, 28], [6, 28]]), M.white, { bevel: 8, seed: 2 });
  form(s, poly([[4, 26], [62, 26], [63, 31], [56, 33], [8, 33], [3, 30]]), M.red, { bevel: 3, lift: 0.1 });
  form(s, ellipse(21, 9, 9, 3.4), M.black, { bevel: 2 });
  for (let i = 0; i < 4; i++) line(s, [[31 + i * 5, 13 + i], [37 + i * 5, 19 + i]], M.wine.ramp[4], 1);
  line(s, [[34, 14], [30, 24], [22, 34]], M.wine.ramp[3], 1); // o cadarço solto
  form(s, ellipse(13, 20, 3, 3), M.gold, { bevel: 2 });
});
function juliaShoe(f, t, calm) {
  put(f, stairs(), 0, 0);
  beam(f, [6, 10], [130, 182], 40, 0xc8d0f8, 0.32);
  shadow(f, 118, 186, 46, 7);
  put(f, sneaker(), 84, 153, { scale: 1.06 });
  glow(f, 118, 168, 54, 0xf0ddff, 0.1 + (calm ? 0.04 : 0.06 * Math.sin(t * 2.2)));
  dust(f, t, calm);
}

const house = () => piece('v-house', W, H, (s) => {
  form(s, poly([[46, 76], [160, 22], [274, 76]]), M.wine, { bevel: 8, seed: 3, lift: -0.22 });
  for (let y = 40; y < 76; y += 9) line(s, [[160 - (y - 20) * 2, y], [160 + (y - 20) * 2, y]], M.wine.ramp[0], 1, true);
  slab(s, 62, 74, 196, 96, M.stone, { bevel: 6, lift: -0.3 });
  slab(s, 102, 90, 116, 60, M.fur, { bevel: 4, lift: 0.1 });
  slab(s, 106, 94, 108, 52, M.black, { bevel: 2 });
  slab(s, 98, 148, 124, 7, M.stone, { bevel: 2, lift: 0.06 });
  flat(s, 0, 170, W, 70, M.moss, { lift: -0.34 });
  for (let x = 4; x < W; x += 7) tufts(s, [[x, 172 + hash(x, 1) * 22]], -Math.PI / 2, 8, M.moss, x, 1.5);
  form(s, tube([[20, 186], [24, 112], [16, 70]], [7, 4]), M.black, { bevel: 4 });
  for (const [x, y] of [[14, 62], [34, 78], [6, 90], [30, 50]]) form(s, ellipse(x, y, 22, 17), M.moss, { bevel: 10, seed: x, lift: -0.3 });
});
function juliaWindow(f, t, calm) {
  sky(f, [0x070514, 0x140f2e, 0x0a0818]);
  for (let i = 0; i < 60; i++) blend(f, hash(i, 1) * W, hash(i, 2) * 70, 0xcfd8ff, 0.3 + 0.4 * hash(i, 3));
  put(f, house(), 0, 0);
  // o clarão: acende na cozinha, uma vez, e apaga
  const flash = calm ? 0.35 : t < 0.9 ? 0.3 : Math.max(0.04, 1 - (t - 0.9) * 0.8);
  for (let y = 96; y < 144; y++) for (let x = 108; x < 212; x++) blend(f, x, y, 0xffd9a0, 0.2 + 0.7 * flash * (1 - Math.abs(x - 160) / 90));
  // as silhuetas por trás do vidro: a mesa e quem monta o lanche
  if (flash > 0.2) {
    for (let y = 108; y < 146; y++) for (let x = 140; x < 168; x++) if (((x - 154) / 11) ** 2 + ((y - 118) / 10) ** 2 < 1 || (y > 126 && Math.abs(x - 154) < 7 + (y - 126) / 2)) blend(f, x, y, 0x1a0c18, 0.85);
    for (let y = 134; y < 146; y++) stroke(f, 112, y, 208, y, 0x2a1420, 0.7);
  }
  stroke(f, 160, 94, 160, 146, 0x1e1513, 1, 3);
  stroke(f, 106, 120, 214, 120, 0x1e1513, 1, 3);
  glow(f, 160, 120, 96, 0xffd9a0, 0.34 * flash);
  beam(f, [160, 146], [160, 200], 80, 0xffd9a0, 0.28 * flash);
  dust(f, t, calm);
}

// ---------- a queda do Renan ----------
const ward = () => piece('v-ward', W, H, (s) => {
  flat(s, 0, 0, W, 134, plaster(M.steel), { lift: -0.42 });
  for (const x of [30, 134, 238]) {
    slab(s, x, 24, 52, 62, M.fur, { lift: -0.1 });
    slab(s, x + 4, 28, 44, 54, M.navy, { bevel: 2, lift: -0.1 });
    line(s, [[x + 26, 28], [x + 26, 82]], M.fur.ramp[2], 2);
    line(s, [[x + 4, 54], [x + 48, 54]], M.fur.ramp[2], 2);
  }
  flat(s, 0, 134, W, 106, M.fur, { lift: -0.3 });
  for (let x = -60; x < 380; x += 40) line(s, [[160 + (x - 160) * 0.55, 134], [160 + (x - 160) * 1.5, H]], M.fur.ramp[0], 1);
  for (const x of [14, 122, 230]) {
    for (const leg of [x + 4, x + 68]) form(s, tube([[leg, 128], [leg, 158]], [2.4, 2.4]), M.iron, { bevel: 2 });
    slab(s, x, 118, 76, 12, M.white, { lift: -0.3 });
    form(s, poly([[x + 20, 122], [x + 30, 108], [x + 62, 110], [x + 76, 124], [x + 72, 132], [x + 22, 132]]), M.navy, { bevel: 8, seed: x, lift: 0.04 });
    form(s, ellipse(x + 13, 112, 9, 9), M.skin, { bevel: 6, lift: -0.2 });
    tufts(s, [[x + 6, 108], [x + 11, 105], [x + 17, 107]], -2.4, 8, M.fur, x, 3);
    form(s, tube([[x, 98], [x, 150]], [2.4, 2.4]), M.iron, { bevel: 2 });
  }
});
// Gente de pé, de casaco, do lado de onde a lanterna bate.
const person = (name, coat, hair, extra = 0) => piece(`v-person-${name}`, 56, 122, (s) => {
  for (const side of [-1, 1]) {
    form(s, tube([[28 + side * 6, 74], [28 + side * 8, 114]], [6, 4.5]), M.black, { bevel: 4, lift: 0.14 });
    form(s, ellipse(28 + side * 9, 117, 8, 4), M.fur, { bevel: 3 });
  }
  form(s, poly([[17, 34], [39, 34], [43, 58], [41, 82 + extra], [15, 82 + extra], [13, 58]]), coat, { bevel: 10, seed: 3, lift: 0.08 });
  for (const side of [-1, 1]) {
    form(s, tube([[28 + side * 12, 40], [28 + side * 17, 60], [28 + side * 15, 74]], [5, 3.6, 3]), coat, { bevel: 4, seed: side });
    form(s, ellipse(28 + side * 15, 78, 3.4, 4), M.skin, { bevel: 2 });
  }
  form(s, ellipse(28, 21, 9, 11), M.skin, { bevel: 7 });
  tufts(s, [[20, 18], [23, 12], [29, 10], [35, 13], [37, 19]], -Math.PI / 2, 6, hair, 5, 3.4);
  line(s, [[23, 21], [26, 21]], INK, 1);
  line(s, [[30, 21], [33, 21]], INK, 1);
  line(s, [[18, 68], [38, 68]], M.gold.ramp[2], 2, true);
});
const renan = () => person('renan', M.moss, M.black);
const claudio = () => person('claudio', M.fur, M.iron, 12);
const lantern = (f, x, y) => {
  stroke(f, x - 3, y - 6, x + 3, y - 6, 0x44424f, 1, 1);
  for (let j = -4; j <= 4; j++) stroke(f, x - 4, y + j, x + 4, y + j, Math.abs(j) === 4 ? 0x2d2c38 : 0xffe4a0, 1, 1);
  glow(f, x, y, 30, 0xffe4b0, 0.7);
};
// os olhos fechados dos que dormem e o sino em cada mão
function sleepers(f, t, calm) {
  for (const [i, x] of [14, 122, 230].entries()) {
    const sway = calm ? 0 : Math.round(Math.sin(t * 1.3 + i * 2));
    stroke(f, x + 62, 122, x + 66 + sway, 134, 0xc4815c, 1, 2);
    put(f, smallBell(), x + 60 + sway, 134);
  }
}
const smallBell = () => piece('v-small-bell', 12, 14, (s) => {
  form(s, poly([[4, 3], [8, 3], [10, 10], [11, 12], [1, 12], [2, 10]]), M.gold, { bevel: 3 });
  form(s, tube([[6, 0], [6, 3]], [1.6, 1.6]), M.fur, { bevel: 1 });
});

// A cara iluminada de baixo pela lanterna do outro.
const faces = new Map();
function face(f, name, look, mood, x, y, { flip = false, light = 0xffe4b0 } = {}) {
  const key = `${name}-${mood}`;
  if (!faces.has(key)) faces.set(key, drawBust(look, mood));
  const grid = faces.get(key);
  for (let j = 0; j < grid.h; j++) {
    for (let i = 0; i < grid.w; i++) {
      const c = grid.cells[j * grid.w + (flip ? grid.w - 1 - i : i)];
      if (!c) continue;
      const k = clamp01(j / grid.h);
      blend(f, x + i, y + j, parseInt(mix(mix(c, '#0b0818', 0.38 - k * 0.2), `#${light.toString(16)}`, k * 0.2).slice(1), 16), 1);
    }
  }
}
const LOOKS = {
  renan: { skin: '#f0c09a', hair: '#2a2018', style: 'shaggy', eye: '#3a2a22', brow: '#2a2018', shirt: '#335e22', trim: '#e2d9b8', mood: 'soft' },
  claudio: { skin: '#d6ad88', hair: '#5a5560', style: 'old', eye: '#3a3040', brow: '#4a4650', shirt: '#4a4436', trim: '#c9a14a', mood: 'grim', beard: true },
};

function renanLamp(f, t, calm) {
  put(f, ward(), 0, 0);
  sleepers(f, t, calm);
  const enter = calm ? 1 : easeInOut(t / 2.2);
  const x = 340 - enter * 112;
  shadow(f, x + 28, 190, 34, 6);
  put(f, claudio(), x, 72);
  const sway = calm ? 0 : Math.sin(t * 1.6) * 5;
  lantern(f, x + 6 + sway * 0.4, 150);
  beam(f, [x + 4, 148], [40 + sway * 6, 112], 30, 0xffe4b0, 0.42);
  beam(f, [-6, 176], [x + 24, 98 - sway], 26, 0xbcd8ff, 0.4); // a sua
  dust(f, t, calm, 0xffe4b0);
}
function renanFaces(f, t, calm) {
  sky(f, [0x080a14, 0x141a28, 0x06060c]);
  const near = calm ? 1 : easeInOut(t / 3);
  beam(f, [-20, 200], [230, 90], 76, 0xbcd8ff, 0.3);
  glow(f, 214, 190, 120, 0xffe4b0, 0.3);
  face(f, 'claudio', LOOKS.claudio, 'susto', Math.round(146 + (1 - near) * 40), 30, { flip: true });
  lantern(f, 70 + Math.round((1 - near) * 30), 172);
  dust(f, t, calm, 0xbcd8ff);
}
function renanAdvance(f, t, calm) {
  put(f, ward(), 0, 0);
  sleepers(f, t, calm);
  const step = calm ? 1 : clamp01(t / 2.4);
  const x = 250 - step * 176;
  const hop = calm || step >= 1 ? 0 : Math.abs(Math.sin(t * 8)) * 3;
  shadow(f, x + 28, 190, 30, 6);
  put(f, renan(), x, 72 - hop, { flip: true });
  lantern(f, x + 6, 150 - hop);
  beam(f, [x + 4, 148 - hop], [6, 118], 34, 0xffe4b0, 0.5);
  put(f, claudio(), 262, 72);
  dust(f, t, calm);
}

// ---------- o sininho que cai e rola ----------
const floor = () => piece('v-floor', W, H, (s) => {
  flat(s, 0, 0, W, 76, plaster(M.steel), { lift: -0.45 });
  flat(s, 0, 72, W, 7, M.fur, { lift: -0.1 });
  flat(s, 0, 78, W, 162, M.fur, { lift: -0.24 });
  for (let x = -200; x < 520; x += 46) line(s, [[160 + (x - 160) * 0.45, 79], [160 + (x - 160) * 1.7, H]], M.fur.ramp[0], 1);
  for (const [y, shift] of [[92, 10], [112, 44], [140, 22], [176, 60]]) for (let x = shift; x < W; x += 92) line(s, [[x, y], [x + 34, y]], M.fur.ramp[0], 1);
  for (const x of [8, 36, 92, 120]) form(s, tube([[x, 24], [x, 96]], [3, 3]), M.iron, { bevel: 2 });
  slab(s, 0, 56, 132, 14, M.white, { lift: -0.32 });
  form(s, poly([[4, 58], [130, 60], [122, 82], [84, 76], [40, 86], [8, 74]]), M.navy, { bevel: 8, seed: 5 });
});
// As duas botas e a barra do casaco do Cláudio, do tamanho de quem olha para o chão.
const boots = () => piece('v-boots', 112, 190, (s) => {
  for (const [x, dy] of [[66, -14], [24, 0]]) {
    form(s, tube([[x + 24, 0], [x + 20, 80 + dy], [x + 18, 140 + dy]], [19, 15, 12]), M.black, { bevel: 12, seed: x, lift: 0.14 });
    form(s, poly([[x + 4, 120 + dy], [x + 31, 122 + dy], [x + 34, 164 + dy], [x - 14, 168 + dy], [x - 22, 160 + dy], [x - 14, 150 + dy], [x + 3, 144 + dy]]), M.fur, { bevel: 14, seed: x + 3, lift: 0.04 });
    form(s, poly([[x - 23, 162 + dy], [x + 35, 160 + dy], [x + 34, 172 + dy], [x - 19, 174 + dy]]), M.black, { bevel: 4 });
    for (let j = 0; j < 4; j++) line(s, [[x + 6, 124 + dy + j * 7], [x + 24, 128 + dy + j * 7]], M.pale.ramp[2], 1, true);
    studs(s, [[x + 5, 124 + dy], [x + 26, 128 + dy]], M.iron, 1.8);
  }
  form(s, poly([[44, 0], [112, 0], [112, 82], [96, 70], [78, 88], [58, 66], [34, 74]]), M.moss, { bevel: 14, seed: 9, lift: -0.34 });
});
// O sino de mão em pé, boca para baixo; o cabo de madeira em cima.
const BELL = { w: 40, h: 56 };
const handBell = (spin) => piece(`v-bell-${spin}`, BELL.w, BELL.h, (s) => {
  form(s, tube([[20, 4], [20, 22]], [4.6, 3.4]), M.redfur, { bevel: 4, lift: 0.1 });
  form(s, ellipse(20, 5, 5.4, 4.4), M.fur, { bevel: 4, lift: 0.15 });
  form(s, poly([[14, 22], [26, 22], [30, 30], [32, 42], [37, 49], [3, 49], [8, 42], [10, 30]]), M.gold, { bevel: 13, seed: 4 });
  form(s, ellipse(20, 49, 17, 4.6), M.gold, { bevel: 2, lift: 0.14 });
  form(s, ellipse(20, 50, 13, 2.8), M.black, { bevel: 2, shadow: false });
  form(s, ellipse(20 + Math.sin((spin / 8) * Math.PI * 2) * 6, 52, 3, 3), M.iron, { bevel: 2 });
  // a marca no bronze dá a volta: é ela que mostra o sino girando
  const a = (spin / 8) * Math.PI * 2;
  if (Math.cos(a) > -0.2) {
    const x = 20 + Math.sin(a) * 9;
    line(s, [[x, 27], [x + Math.sin(a) * 4, 43]], M.gold.ramp[1], 2, true);
    studs(s, [[x + Math.sin(a) * 2, 35]], M.iron, 2.2);
  }
  line(s, [[11, 34], [29, 34]], M.gold.ramp[1], 1, true);
});

// Cola girada em `angle` em volta do centro da peça.
function spun(f, s, cx, cy, angle, scale = 1) {
  const [c, n] = [Math.cos(angle), Math.sin(angle)];
  const r = Math.ceil((Math.hypot(s.w, s.h) / 2) * scale);
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      const sx = Math.floor((x * c + y * n) / scale + s.w / 2);
      const sy = Math.floor((-x * n + y * c) / scale + s.h / 2);
      if (sx < 0 || sy < 0 || sx >= s.w || sy >= s.h) continue;
      const color = s.px[sy * s.w + sx];
      if (color >= 0) blend(f, cx + x, cy + y, color, 1);
    }
  }
}

export const FALL = 0.62; // cai da mão
const HOP = 0.34; // quica
export const ROLL = 2.6; // rola até a bota
const DROP = { x: 46, y: 146 };
const STOP = { x: 176, y: 158 };
const CTRL = { x: 92, y: 188 };
const LIE = Math.PI * 5.5; // termina deitado, com o cabo para trás // puxa a curva para a frente: cone não rola em linha reta

// Onde o sino está em cada instante: chão (x, y), altura, giro do corpo e fase da marca.
export function bellAt(t) {
  if (t < FALL) {
    const k = t / FALL;
    return { x: DROP.x - 14 * (1 - k), y: DROP.y, lift: 96 * (1 - k * k), angle: k * 4.4, spin: 0 };
  }
  if (t < FALL + HOP) {
    const k = (t - FALL) / HOP;
    return { x: DROP.x + 8 * k, y: DROP.y + 3 * k, lift: 4 * 22 * k * (1 - k), angle: 4.4 + k * 1.75, spin: 1 };
  }
  const k = clamp01((t - FALL - HOP) / ROLL);
  const e = 1 - (1 - k) ** 2; // perde força
  const from = { x: DROP.x + 8, y: DROP.y + 3 };
  const bez = (a, b, c) => (1 - e) ** 2 * a + 2 * (1 - e) * e * b + e * e * c;
  const [x, y] = [bez(from.x, CTRL.x, STOP.x), bez(from.y, CTRL.y, STOP.y)];
  // dá a volta enquanto anda; no fim, embala para lá e para cá até parar
  const after = Math.max(0, t - FALL - HOP - ROLL);
  const rock = Math.sin(e * 17) * 0.2 * (1 - k) + Math.sin(after * 9) * 0.22 * Math.exp(-after * 3);
  const turns = e * 26;
  const angle = 6.15 + (LIE - 6.15) * e + rock;
  return { x, y, lift: Math.abs(Math.cos(angle)) * 9, angle, spin: Math.floor(turns * 1.6) % 8 };
}

function renanBell(f, t, calm) {
  put(f, floor(), 0, 0);
  glow(f, 160, 150, 130, 0xffe4b0, 0.3);
  shadow(f, 252, 180, 74, 14, 0.8);
  put(f, boots(), 196, 6);
  const time = calm ? FALL + HOP + ROLL + 9 : t;
  const bell = bellAt(time);
  // o rastro do caminho na poeira
  for (let past = FALL + HOP; past < Math.min(time - 0.12, FALL + HOP + ROLL); past += 0.045) {
    const p = bellAt(past);
    blend(f, p.x, p.y + 11, 0x8a7a68, 0.34);
    blend(f, p.x + 1, p.y + 11, 0x8a7a68, 0.2);
  }
  const near = 0.86 + ((bell.y - 150) / 40) * 0.2; // mais perto, maior
  shadow(f, bell.x + 3, bell.y + 13, Math.round(30 - bell.lift * 0.16), 7, 0.75 - bell.lift / 220);
  spun(f, handBell(bell.spin), bell.x, bell.y - bell.lift, bell.angle, near);
  glow(f, bell.x, bell.y - bell.lift, 30, 0xffd880, 0.22);
  // cada batida no chão solta o som em riscos
  for (const [at, size] of [[FALL, 1], [FALL + HOP, 0.6], [FALL + HOP + ROLL, 0.5]]) {
    const k = (time - at) / 0.5;
    if (calm || k < 0 || k >= 1) continue;
    const p = bellAt(at);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i / 6) * Math.PI;
      const [r0, r1] = [18 + k * 20 * size, 24 + k * 30 * size];
      stroke(f, p.x + Math.cos(a) * r0, p.y + Math.sin(a) * r0 * 0.7, p.x + Math.cos(a) * r1, p.y + Math.sin(a) * r1 * 0.7, 0xffe8b0, 1 - k, 1);
    }
  }
  dust(f, t, calm, 0xffe4b0);
}

const scenes = {
  'julia-car': juliaCar,
  'julia-sofa': juliaSofa,
  'julia-shoe': juliaShoe,
  'julia-window': juliaWindow,
  'renan-lamp': renanLamp,
  'renan-faces': renanFaces,
  'renan-advance': renanAdvance,
  'renan-bell': renanBell,
};

export const VIGIA_ART = Object.fromEntries(Object.entries(scenes).map(([id, paint]) => [id, (f, t, calm = false) => {
  paint(f, t, calm);
  vignette(f);
}]));
