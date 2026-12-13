import { surface, form, poly, line, dot, hash, vnoise, INK } from './sculpt.js';
import { drawBust } from './charArt.js';
import { BUSTS } from './bustArt.js';

// O limbo: a caverna de cristais, o cristal grande e o reflexo de corpo inteiro. Puro.
export const REFLECTION = { w: 256, h: 320 }; // o busto de 128x160 em dobro
export const CRYSTAL = { w: 320, h: 344 };

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dither = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

// Três vidros: o de perto, o do meio e o que some na névoa.
const glass = (ramp, rim) => ({ ramp, rim, tex: (x, y, s) => (vnoise(x / 3, y / 17, s) - 0.5) * 0.12 });
const NEAR = glass([0x0b0617, 0x160b2b, 0x251245, 0x3b1e68, 0x5a3296, 0x8c62cc], 0xb79af0);
const MID = glass([0x0a0715, 0x120c24, 0x1c1236, 0x2a1b4e, 0x3c2a6a, 0x574090], 0x7c66b8);
const FAR = glass([0x08060f, 0x0c0917, 0x110d20, 0x17122c, 0x1f183a, 0x2a214c], 0x342a5c);

// ---------- o reflexo ----------
// O mesmo busto do herói desperto, num espelho embaçado: o rosto se vê bem e o resto se perde no vidro.
const MIRRORED = { ...BUSTS['hero-pure'], skin: '#d9c4bd', scars: true };
const HAZE = 0x1a1036;
const mix = (a, b, t) => [16, 8, 0].reduce((c, n) => c | (Math.round(((a >> n) & 255) * (1 - t) + ((b >> n) & 255) * t) << n), 0);

export function paintReflection() {
  const s = surface(REFLECTION.w, REFLECTION.h);
  const bust = drawBust(MIRRORED);
  const glass = paintCrystal();
  const [gx, gy] = [(CRYSTAL.w - s.w) >> 1, (CRYSTAL.h - s.h) >> 1];
  for (let y = 0; y < s.h; y++) {
    for (let x = 0; x < s.w; x++) {
      const [bx, by] = [x >> 1, y >> 1];
      const cell = bust.cells[by * bust.w + bx];
      if (!cell) continue;
      // nítido no meio do rosto; para as bordas o desenho afunda no vidro até sumir
      const d = Math.hypot((bx - 64) / 56, (by - 78) / 72);
      const t = Math.max(0, Math.min(1, (d - 0.55) / 0.45));
      if (t > 0.98 || (t > 0.75 && dither(x, y) < (t - 0.75) * 4)) continue;
      const behind = glass.px[(y + gy) * glass.w + x + gx];
      s.px[y * s.w + x] = mix(parseInt(cell.slice(1), 16), behind >= 0 ? behind : HAZE, 0.14 + t * 0.82);
    }
  }
  return s;
}

// ---------- cristais ----------
// Um prisma de ponta: face clara, face escura, aresta acesa e um brilho na quina.
function prism(s, x, y, angle, length, width, mat, seed) {
  const [ux, uy] = [Math.sin(angle), -Math.cos(angle)];
  const at = (along, side) => [x + ux * along - uy * side, y + uy * along + ux * side];
  const tip = at(length, (hash(seed, 3) - 0.5) * width * 0.6);
  const [l, r, m] = [at(length * 0.74, -width), at(length * 0.8, width), at(length * 0.66, width * 0.12)];
  const face = (points, lift) => form(s, poly(points), mat, { bevel: 2, seed, lift, shadow: false });
  form(s, poly([at(0, -width), l, tip, r, at(0, width)]), mat, { bevel: 3, seed });
  face([at(0, -width), l, m, at(0, width * 0.12)], 0.16);
  face([at(0, width * 0.12), m, r, at(0, width)], -0.16);
  face([l, tip, m], 0.3);
  line(s, [at(2, width * 0.12), m, tip], mat.ramp[4], 1, true);
  if (mat !== FAR) line(s, [l, tip], mat.rim, 1, true);
}

// Um tufo: várias pontas saindo do mesmo pé, as de fora mais curtas e mais abertas.
function cluster(s, x, y, angle, size, mat, seed) {
  const blades = [[-0.55, 0.45], [0.5, 0.55], [-0.24, 0.72], [0.22, 0.62], [0.02, 1]];
  blades.forEach(([turn, long], i) => {
    const jitter = hash(seed, i) - 0.5;
    prism(s, x + turn * size * 0.3, y, angle + turn + jitter * 0.2, size * long * (0.85 + hash(i, seed, 2) * 0.3), size * (0.07 + long * 0.04), mat, seed + i);
  });
}

// Pedra escura com lascas, do teto ou do chão.
function ridge(s, base, depth, dir, color, seed) {
  for (let x = 0; x < s.w; x++) {
    const h = depth * (0.35 + vnoise(x / 46, 0, seed) * 0.8 + vnoise(x / 9, 0, seed + 1) * 0.2);
    for (let i = 0; i < h; i++) dot(s, x, base + i * dir, i > h - 2 ? 0x1b1232 : color);
  }
}

export function paintCavern() {
  const s = surface(640, 480);
  // fundo: degradê em retícula, com o violeta juntando atrás do cristal
  const tones = [0x040209, 0x06040d, 0x090613, 0x0d081b, 0x120b25, 0x180f31, 0x1f133f];
  for (let y = 0; y < s.h; y++) {
    for (let x = 0; x < s.w; x++) {
      const glow = Math.max(0, 1 - Math.hypot((x - 320) / 300, (y - 190) / 250));
      const mist = vnoise(x / 70, y / 40, 4) * 0.22 + vnoise(x / 21, y / 13, 5) * 0.08;
      const v = (glow * 0.95 + mist) * (tones.length - 1);
      s.px[y * s.w + x] = tones[Math.min(tones.length - 1, Math.floor(v + dither(x, y) - 0.5 < 0 ? 0 : v + dither(x, y) - 0.5))];
    }
  }
  // névoa de longe
  for (const [x, y, a, size, seed] of [[96, 318, 0.1, 150, 11], [170, 322, -0.12, 100, 17], [478, 320, 0.14, 112, 23], [562, 316, -0.08, 160, 29], [40, 90, 2.7, 80, 31], [604, 100, 3.6, 92, 37]]) cluster(s, x, y, a, size, FAR, seed);
  ridge(s, 0, 40, 1, 0x050309, 3);
  ridge(s, 479, 170, -1, 0x070410, 8);
  // meio
  for (const [x, y, a, size, seed] of [[58, 350, 0.3, 176, 41], [588, 346, -0.34, 190, 47], [150, 12, 3.3, 92, 53], [500, 8, 2.95, 108, 59]]) cluster(s, x, y, a, size, MID, seed);
  // de perto, nos cantos
  for (const [x, y, a, size, seed] of [[2, 344, 0.62, 132, 61], [636, 348, -0.6, 140, 67], [14, 2, 2.45, 104, 71], [630, 0, 3.85, 112, 73], [132, 356, -0.28, 70, 79], [514, 358, 0.3, 76, 83]]) cluster(s, x, y, a, size, NEAR, seed);
  return s;
}

// O cristal grande: casca lapidada em volta de um miolo escuro, sobre um leito de lascas.
export function paintCrystal() {
  const s = surface(CRYSTAL.w, CRYSTAL.h);
  const cx = CRYSTAL.w / 2;
  const outer = [[cx, 3], [cx + 86, 52], [cx + 134, 104], [cx + 126, 268], [cx + 66, 326], [cx - 70, 328], [cx - 128, 262], [cx - 134, 108], [cx - 82, 46]];
  const inner = [[cx, 22], [cx + 76, 66], [cx + 112, 112], [cx + 106, 258], [cx + 56, 308], [cx - 60, 310], [cx - 108, 254], [cx - 112, 116], [cx - 72, 62]];
  const core = poly(inner);
  for (let y = 0; y < s.h; y++) {
    for (let x = 0; x < s.w; x++) {
      if (!core.has(x + 0.5, y + 0.5)) continue;
      const glow = Math.max(0, 1 - Math.hypot((x - cx) / 130, (y - 150) / 180));
      const streak = vnoise((x + y * 0.55) / 14, (y - x * 0.2) / 90, 6) * 0.3;
      const tones = [0x070411, 0x0b0718, 0x110a23, 0x190f33, 0x231546];
      s.px[y * s.w + x] = tones[Math.max(0, Math.min(4, Math.floor((glow + streak) * 4 + dither(x, y) - 0.5)))];
    }
  }
  // a casca: uma faceta por lado, mais clara do lado da luz
  const light = [0.02, -0.2, -0.3, -0.22, -0.1, -0.06, 0.12, 0.26, 0.3];
  outer.forEach((point, i) => {
    const j = (i + 1) % outer.length;
    form(s, poly([point, outer[j], inner[j], inner[i]]), NEAR, { bevel: 4, seed: i + 2, lift: light[i], shadow: false });
    line(s, [point, inner[i]], NEAR.ramp[4], 1);
  });
  line(s, [...inner, inner[0]], 0x6a48aa, 1);
  line(s, [outer[6], outer[7], outer[8], outer[0], outer[1]], NEAR.rim, 2);
  // riscos de vidro nos cantos, longe do rosto
  for (const [a, b] of [[[cx - 100, 122], [cx - 62, 76]], [[cx - 100, 146], [cx - 78, 118]], [[cx + 98, 236], [cx + 72, 282]]]) line(s, [a, b], 0x7a62b8, 1);
  for (const [x, y, a, size, seed] of [[cx - 108, 340, -0.55, 74, 91], [cx + 112, 340, 0.55, 80, 97], [cx - 50, 343, -0.2, 34, 101], [cx + 56, 343, 0.24, 38, 103]]) cluster(s, x, y, a, size, NEAR, seed);
  for (const x of [cx - 1, cx, cx + 1]) dot(s, x, 2, INK);
  return s;
}

// Lasca solta que boia em volta do cristal.
export function paintShard(seed) {
  const s = surface(26, 52);
  const lean = (hash(seed, 1) - 0.5) * 0.5;
  form(s, poly([[13 + lean * 20, 2], [21, 18], [15, 48], [5, 30]]), NEAR, { bevel: 4, seed, shadow: false, lift: 0.08 });
  form(s, poly([[13 + lean * 20, 2], [13, 22], [15, 48], [5, 30]]), NEAR, { bevel: 2, seed, shadow: false, lift: 0.24 });
  line(s, [[13 + lean * 20, 3], [13, 22], [15, 46]], NEAR.rim, 1, true);
  return s;
}

