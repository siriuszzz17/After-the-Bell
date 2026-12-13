// Objetos das masmorras dos sinos e das zonas que vieram com a fenda (puro). Mesma forma dos outros:
// [largura, altura, pintura], medidas em pixels de tela.
import { block, dot, ellipse, form, ground, hash, line, mat, mix, poly, TEX, tube } from './artKit.js';
import { crack, crystals, MATERIALS } from './sculpt.js';

const TAU = Math.PI * 2;
const STONE = mat(0x8a8290, TEX.stone);
const DARKSTONE = mat(0x4a4458, TEX.stone);
const BONE = mat(0xd8ccb4, TEX.rough);
const GLASS = mat(0x9ad8e8, TEX.metal);
const DEEPGLASS = mat(0x4a8ab0, TEX.metal);
const ASH = mat(0x6a6470, TEX.rough);
const THREAD = 0xc8283c;
const GLOW = 0xb47aff;
const HOT = 0xe9d2ff;

// A passagem para a próxima ala: arco de pedra, degraus descendo para o escuro.
const passage = [32, 64, (s) => {
  ground(s, 16, 60, 15, 4);
  form(s, poly([[2, 62], [2, 18], [6, 8], [16, 4], [26, 8], [30, 18], [30, 62]]), DARKSTONE, { bevel: 5, seed: 3 });
  form(s, poly([[8, 62], [8, 22], [11, 15], [16, 13], [21, 15], [24, 22], [24, 62]]), mat(0x120c1c), { bevel: 2, outline: false, shadow: false });
  for (let i = 0; i < 5; i++) block(s, 9, 34 + i * 6, 14, 3, mat(mix(0x3a3048, 0x8a7aa8, i / 5), TEX.stone), { bevel: 1, outline: false });
  for (let y = 24; y < 34; y++) if (hash(1, y) < 0.6) dot(s, 12 + hash(y, 2) * 8, y, GLOW, true);
  line(s, [[16, 6], [16, 11]], HOT, 1, true);
}];

// Um fio vermelho enrolado num prego: uma memória presa.
const memoryKnot = [32, 48, (s) => {
  ground(s, 16, 45, 9, 3);
  form(s, tube([[16, 18], [16, 44]], [2, 2.5]), mat(0x6a6070, TEX.metal), { bevel: 2 });
  for (let a = 0; a < TAU * 3; a += 0.18) {
    const r = 5 + Math.sin(a * 1.7) * 2;
    dot(s, 16 + Math.cos(a) * r, 22 + Math.sin(a) * r * 0.7 + a * 0.6, THREAD);
  }
  line(s, [[16, 30], [10, 38], [4, 46]], THREAD, 1);
  line(s, [[16, 30], [24, 40], [30, 47]], THREAD, 1);
  for (const [x, y] of [[9, 14], [23, 16], [16, 9]]) dot(s, x, y, 0xffb4c0);
}];

// O selo diante do sino: um círculo gravado no chão (plano, sem colisão).
const sealMark = [64, 64, (s) => {
  for (let a = 0; a < TAU; a += 0.02) {
    for (const [r, c] of [[29, 0x2a1a3c], [28, 0x55347a], [23, 0x8a5ad0], [22, GLOW], [21, 0x6a44b0]]) dot(s, 32 + Math.cos(a) * r, 34 + Math.sin(a) * r * 0.62, c);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    line(s, [[32 + Math.cos(a) * 22, 34 + Math.sin(a) * 13.6], [32 + Math.cos(a + 2) * 22, 34 + Math.sin(a + 2) * 13.6]], 0x6a44b0, 1);
  }
  for (let i = 0; i < 18; i++) dot(s, 32 + (hash(i, 6) - 0.5) * 30, 34 + (hash(i, 7) - 0.5) * 18, HOT);
}];

// Árvore de vidro do Bosque: tronco translúcido e folhas que são cacos.
const glassTree = [64, 96, (s) => {
  ground(s, 32, 91, 22, 5);
  form(s, tube([[32, 92], [30, 70], [33, 50], [31, 36]], [7, 3]), DEEPGLASS, { bevel: 5, seed: 2 });
  for (const [x, y, a] of [[31, 40, -1.2], [32, 54, -0.4], [30, 62, -2.6]]) form(s, tube([[x, y], [x + Math.cos(a) * 16, y + Math.sin(a) * 16]], [3, 1]), DEEPGLASS, { bevel: 2 });
  for (let i = 0; i < 26; i++) {
    const [cx, cy] = [32 + (hash(i, 9) - 0.5) * 50, 10 + hash(i, 8) * 46];
    const h = 5 + hash(i, 7) * 8;
    form(s, poly([[cx, cy - h], [cx + 3, cy], [cx, cy + h * 0.6], [cx - 3, cy]]), i % 3 ? GLASS : mat(0xe0f6ff, TEX.metal), { bevel: 2, seed: i });
  }
  for (let i = 0; i < 8; i++) dot(s, 10 + hash(i, 3) * 44, 6 + hash(i, 4) * 50, 0xffffff, true);
}];

// Cristais roxos que brotaram do chão.
const crystalCluster = [32, 48, (s) => {
  ground(s, 16, 44, 13, 4);
  crystals(s, 16, 44, -Math.PI / 2, 4, 34, MATERIALS.corrupt, 5);
  for (const [x, y] of [[12, 20], [20, 14]]) dot(s, x, y, HOT, true);
}];

// Rocha que flutua sobre o vazio, com raízes penduradas.
const floatingRock = [64, 64, (s) => {
  ground(s, 32, 60, 20, 3, 0x120c1c);
  form(s, poly([[6, 18], [20, 8], [44, 6], [60, 16], [52, 34], [36, 44], [22, 40], [10, 30]]), STONE, { bevel: 7, seed: 9 });
  form(s, poly([[8, 18], [22, 10], [44, 9], [58, 17], [40, 20], [20, 20]]), mat(0x5a7048, TEX.leaf), { bevel: 3, shadow: false });
  for (const x of [18, 30, 42]) line(s, [[x, 38], [x - 2, 46], [x + 1, 52]], 0x4a3a2a, 1);
  crack(s, 32, 24, 1.2, 14, GLOW, 3);
}];

// Ossos amontoados no Mar de Cinzas.
const bonePile = [32, 32, (s) => {
  ground(s, 16, 28, 14, 3);
  form(s, ellipse(16, 24, 12, 5), ASH, { bevel: 3 });
  for (const [x0, y0, x1, y1] of [[5, 22, 20, 16], [12, 26, 28, 20], [8, 18, 22, 25]]) {
    form(s, tube([[x0, y0], [x1, y1]], [1.6, 1.6]), BONE, { bevel: 1 });
    for (const [x, y] of [[x0, y0], [x1, y1]]) form(s, ellipse(x, y, 2.4, 2), BONE, { bevel: 1 });
  }
  form(s, ellipse(22, 12, 5, 4.5), BONE, { bevel: 3 });
  dot(s, 20, 12, 0x241830);
  dot(s, 24, 12, 0x241830);
}];

// Coluna quebrada das Ruínas.
const brokenPillar = [32, 64, (s) => {
  ground(s, 16, 60, 13, 4);
  block(s, 4, 52, 24, 9, STONE, { bevel: 3 });
  form(s, poly([[8, 52], [8, 22], [12, 16], [18, 20], [22, 14], [24, 22], [24, 52]]), STONE, { bevel: 5, seed: 6 });
  for (const x of [12, 16, 20]) line(s, [[x, 24], [x, 50]], 0x5a5268, 1);
  crack(s, 16, 30, 1.4, 18, GLOW, 2);
}];

// Pilar da Catedral dos Ecos: alto, com sinos pequenos gravados.
const cathedralPillar = [32, 96, (s) => {
  ground(s, 16, 92, 14, 4);
  block(s, 3, 84, 26, 10, DARKSTONE, { bevel: 3 });
  block(s, 7, 12, 18, 74, mat(0x5a4a78, TEX.stone), { bevel: 4 });
  block(s, 3, 4, 26, 10, DARKSTONE, { bevel: 3 });
  for (const y of [28, 50, 70]) {
    form(s, poly([[16, y - 6], [20, y + 2], [12, y + 2]]), mat(0xc9a23c, TEX.metal), { bevel: 2 });
    dot(s, 16, y + 4, 0xc9a23c);
  }
  for (let y = 14; y < 84; y += 3) if (hash(y, 4) < 0.3) dot(s, 9 + hash(y, 5) * 14, y, GLOW, true);
}];

// Eco Perdido: um caco claro que boia, preso ao chão por um fio de luz.
const lostEcho = [32, 48, (s) => {
  ground(s, 16, 45, 7, 2);
  line(s, [[16, 44], [16, 30]], 0x8a6ad0, 1);
  form(s, poly([[16, 8], [23, 18], [16, 30], [9, 18]]), mat(0xd8c8ff, TEX.metal), { bevel: 4, seed: 4 });
  line(s, [[14, 12], [12, 19]], 0xffffff, 1);
  for (let i = 0; i < 21; i += 3) dot(s, 16 + Math.cos(i * 0.3) * 11, 19 + Math.sin(i * 0.3) * 11, HOT);
}];

// Monte de cinza com brasas.
const ashMound = [64, 32, (s) => {
  form(s, ellipse(32, 24, 28, 8), ASH, { bevel: 6, seed: 8 });
  form(s, ellipse(26, 20, 14, 5), mat(0x86808c, TEX.rough), { bevel: 3, shadow: false, outline: false });
  for (let i = 0; i < 9; i++) dot(s, 10 + hash(i, 1) * 44, 18 + hash(i, 2) * 10, i % 3 ? 0xff7a3a : 0xffc070, true);
}];

// O mural da praça: tábuas em dois postes, bilhetes presos com prego.
const missionBoard = [64, 64, (s) => {
  ground(s, 32, 60, 26, 4);
  const WOOD = mat(0x7a4a30, TEX.upright);
  for (const x of [8, 52]) block(s, x, 14, 5, 48, WOOD, { bevel: 2 });
  block(s, 2, 10, 60, 34, mat(0x5a3424, TEX.grain), { bevel: 3 });
  block(s, 0, 6, 64, 6, WOOD, { bevel: 2 });
  for (const [x, y, w, h, c] of [[7, 15, 13, 15, 0xe8dcc0], [23, 13, 12, 12, 0xd8ccb0], [38, 16, 16, 12, 0xeee2c8], [14, 30, 14, 10, 0xd0c4a8], [34, 29, 18, 11, 0xe8dcc0]]) {
    block(s, x, y, w, h, mat(c, TEX.flat), { bevel: 1, shadow: false });
    for (let r = y + 3; r < y + h - 2; r += 3) line(s, [[x + 2, r], [x + w - 3, r]], 0x8a7a68, 1, true);
    dot(s, x + w / 2, y + 1, 0x3a3048);
  }
}];

export const RIFT_ART = {
  'mission-board': missionBoard,
  passage,
  'memory-knot': memoryKnot,
  'seal-mark': sealMark,
  'glass-tree': glassTree,
  'crystal-cluster': crystalCluster,
  'floating-rock': floatingRock,
  'bone-pile': bonePile,
  'broken-pillar': brokenPillar,
  'cathedral-pillar': cathedralPillar,
  'lost-echo': lostEcho,
  'ash-mound': ashMound,
};
