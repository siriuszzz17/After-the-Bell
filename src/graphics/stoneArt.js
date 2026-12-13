// A pedra da praça: um monólito irmão dos Ecos, muito maior. Cada estágio é a mesma pedra, menos enterrada.
// `stone-N` é a pedra com o calçamento partido; `stone-veins-N` são só os veios, para pulsarem por cima.
import { crack, crystals, MATERIALS, vine } from './sculpt.js';
import { dot, ellipse, form, ground, hash, line, mat, mix, poly, TEX } from './artKit.js';

export const STONE_W = 192;
export const STONE_H = 208;
const BASE = 186; // a linha do chão
export const STONE_SHOWN = [0, 40, 86, 132, 178]; // altura para fora do chão em cada estágio

const ROCK = mat(0x443c5c, TEX.stone);
const PAVE = mat(0x8a8290, TEX.stone);
const MOSS = mat(0x50703c, TEX.leaf);

// desenhada inteira (topo em y=8); `sink` empurra para dentro da terra
const BODY = [[94, 8], [108, 20], [122, 30], [132, 60], [146, 84], [148, 128], [156, 164], [140, 190], [52, 190], [38, 162], [44, 118], [50, 74], [66, 40], [78, 30], [84, 14]];
// as faces lascadas: cada uma com o seu tom, é o que dá volume de rocha
const FACETS = [
  [[[94, 8], [100, 46], [86, 82], [50, 74], [66, 40], [78, 30], [84, 14]], 0x625680],
  [[[94, 8], [122, 30], [132, 60], [110, 74], [100, 46]], 0x383052],
  [[[50, 74], [86, 82], [80, 134], [44, 118]], 0x524870],
  [[[110, 74], [146, 84], [148, 128], [116, 140], [104, 104]], 0x312a48],
  [[[86, 82], [104, 104], [116, 140], [96, 190], [70, 190], [80, 134]], 0x584c78],
  [[[44, 118], [80, 134], [70, 190], [52, 190], [38, 162]], 0x40385a],
  [[[116, 140], [148, 128], [156, 164], [140, 190], [96, 190]], 0x2c2642],
];
const VEINS = [
  [[94, 14], [92, 40], [100, 58], [92, 82], [102, 108], [92, 140], [96, 186]],
  [[92, 40], [76, 54], [70, 76], [56, 90]],
  [[100, 58], [116, 72], [120, 98], [138, 112]],
  [[92, 82], [72, 104], [74, 136], [58, 158], [54, 180]],
  [[102, 108], [122, 130], [118, 158], [134, 180]],
  [[92, 140], [76, 162], [80, 184]],
];
// o sinete talhado: um sino dentro de dois anéis
const SIGIL = { x: 94, y: 112, r: 19 };
const BELL = [[86, 120], [88, 108], [94, 102], [100, 108], [102, 120], [86, 120]];
const CRACKS = [[[96, 188], [58, 194], [30, 188], [3, 198]], [[96, 188], [132, 196], [164, 190], [189, 200]], [[72, 192], [60, 204]], [[120, 192], [136, 205]], [[96, 190], [92, 206]]];

const sinkOf = (stage) => BASE - 8 - STONE_SHOWN[stage];
const move = (points, dy) => points.map(([x, y]) => [x, y + dy]);
const cut = (s) => { for (let i = s.w * BASE; i < s.px.length; i++) s.px[i] = -1; };
const glow = (y) => mix(0xf0ddff, 0x8a4ae0, Math.min(1, Math.max(0, y) / BASE));

function veins(s, stage) {
  const sink = sinkOf(stage);
  if (stage) {
    for (const [i, vein] of VEINS.entries()) {
      const points = move(vein, sink);
      for (let j = 1; j < points.length; j++) line(s, [points[j - 1], points[j]], glow(points[j - 1][1] - sink), i ? 2 : 3);
    }
    const y = SIGIL.y + sink;
    for (let a = 0; a < Math.PI * 2; a += 0.05) {
      dot(s, SIGIL.x + Math.cos(a) * SIGIL.r, y + Math.sin(a) * SIGIL.r, 0xc890ff);
      if (Math.floor(a * 5) % 3) dot(s, SIGIL.x + Math.cos(a) * (SIGIL.r + 5), y + Math.sin(a) * (SIGIL.r + 5), 0x7a48c0);
    }
    line(s, move(BELL, sink), 0xf0ddff, 2);
    line(s, move([[94, 98], [94, 102]], sink), 0xf0ddff, 2);
    dot(s, 94, 124 + sink, 0xffffff);
    // runas em coluna pelos dois lados do sinete
    for (let i = 0; i < 6; i++) {
      const [x, ry] = [i % 2 ? 128 : 60, 96 + Math.floor(i / 2) * 26 + sink];
      line(s, [[x, ry], [x + (i % 3) * 3 - 3, ry + 5], [x + 4, ry + 9]], 0xa070e0, 1);
      line(s, [[x - 3, ry + 4], [x + 4, ry + 3]], 0xa070e0, 1);
    }
    cut(s);
  }
  // a luz que escapa pelo chão partido
  for (const [i, [from, to]] of CRACKS.entries()) {
    const at = (t) => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
    for (let k = 0; k < 4; k++) line(s, [at(k / 4), at((k + 1) / 4)], mix(0xe9d2ff, 0x5e3690, k / 4 + i * 0.03), 1);
  }
}

function stone(s, stage) {
  ground(s, 96, 192, 54 + stage * 9, 11 + stage);
  if (stage) {
    const sink = sinkOf(stage);
    form(s, poly(move(BODY, sink)), ROCK, { bevel: 18, seed: 3, shadow: false });
    for (const [i, [points, tone]] of FACETS.entries()) {
      form(s, poly(move(points, sink)), mat(tone, TEX.stone), { bevel: 7, seed: i + 5, shadow: false, outline: false });
    }
    // lascas, veios secos da rocha e o musgo que já pegou nela
    for (const [x, y, a, l] of [[60, 66, 1.1, 26], [128, 96, 2.3, 30], [70, 150, -0.6, 22], [134, 160, -2.4, 24], [84, 28, 1.7, 18]]) {
      crack(s, x, y + sink, a, l, 0x241c38, x);
    }
    for (let i = 0; i < 46; i++) {
      const [x, y] = [52 + hash(i, 1) * 90, 30 + hash(i, 2) * 150 + sink];
      dot(s, x, y, 0x8a7ca8, true);
      dot(s, x + 1, y + 1, 0x241c38, true);
    }
    cut(s);
    if (stage >= 3) vine(s, [[48, 184], [46, 160], [56, 142], [52, 122]].map(([x, y]) => [x, Math.min(BASE - 2, y + sink)]), 4, 2);
    for (const [x, y, r] of [[54, 180, 11], [138, 182, 9], [118, 185, 7]]) form(s, ellipse(x, y, r, r * 0.45), MOSS, { bevel: 3, seed: x, outline: false, shadow: false });
  }
  for (const path of CRACKS) line(s, path, 0x231a34, 3);
  // as pedras-filhas e os cristais que furam o calçamento em volta
  if (stage >= 2) {
    const h = stage * 9;
    for (const [x, w, k] of [[24, 13, 1], [170, 12, 0.8], [42, 9, 0.55], [152, 8, 0.6]]) {
      form(s, poly([[x - w, BASE + 4], [x - w * 0.6, BASE - h * k], [x + 2, BASE - h * k - 9], [x + w * 0.8, BASE - h * k * 0.6], [x + w, BASE + 4]]), ROCK, { bevel: w, seed: x });
      line(s, [[x, BASE - h * k - 4], [x - 2, BASE - h * k * 0.5], [x + 2, BASE - 4]], 0xb47aff, 1);
    }
    crystals(s, 36, BASE + 4, -2, 3, 8 + stage * 4, MATERIALS.corrupt, 5);
    crystals(s, 158, BASE + 4, -1.1, 3, 8 + stage * 4, MATERIALS.corrupt, 9);
  }
  // lascas do calçamento empurradas para os lados: quanto mais alta a pedra, mais longe
  const spread = 34 + stage * 10;
  for (const [side, dx, dy, r] of [[-1, 0, 2, 12], [1, 3, 3, 13], [-1, -16, 12, 8], [1, -15, 14, 9], [-1, -32, 16, 7], [1, -34, 17, 6]]) {
    const [x, y] = [96 + side * (spread + dx), BASE - 2 + dy];
    form(s, poly([[x - r, y + 3], [x - r * 0.5, y - r * 0.6], [x + r * 0.6, y - r * 0.3], [x + r, y + 4], [x, y + 7]]), PAVE, { bevel: 4, seed: x });
  }
  veins(s, stage);
}

export const STONE_ART = Object.fromEntries(STONE_SHOWN.flatMap((_, stage) => [
  [`stone-${stage}`, [STONE_W, STONE_H, (s) => stone(s, stage)]],
  [`stone-veins-${stage}`, [STONE_W, STONE_H, (s) => veins(s, stage)]],
]));
