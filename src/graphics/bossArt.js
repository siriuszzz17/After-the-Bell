// Os oito chefes, cada um montado em partes que se mexem sozinhas (dados puros).
// Desenhados olhando para a esquerda. As medidas são de projeto; quanto mais Ícor (power), maior o `k`.
// `at` é onde o eixo da parte fica em relação ao alvo (o núcleo do chefe); `pivot` é o eixo dentro da parte.
import { BOSSES } from '../data/bosses.js';
import { HORROR } from './bossHorror.js';
import { FOLLOW, JOINS } from './bossJoins.js';
import { chain, crack, crystals, ellipse, form, hash, INK, line, MATERIALS as M, poly, studs, surface, teeth, tube, tufts, vine } from './sculpt.js';

const RED = 0xff4a5c;
const EMBER = 0xffa02e;
const VIOLET = 0xc47aff;
const ICE = 0x9ffff0;
const scaleOf = (power) => 0.66 + power * 0.075;
export const RES = 2; // cada parte é pintada no dobro da resolução

// Onde o coração de cada um foi pintado: é o ponto que a luta usa como alvo.
const HEARTS = {
  enfermeira: [-4, 2], condutor: [-8, -8], afogada: [32, -8], zack: [2, -26],
  sineiro: [-2, -40], nobilis1: [0, 4], nobilis2: [0, -16], reflexo: [2, -26],
};

function part(id, w, h, at, pivot, z, paint, extra = {}) {
  return { id, w, h, at, pivot, z, paint, ...extra };
}

// Aplica o tamanho do chefe a uma parte.
function sized(p, k, horror) {
  const scale = ([x, y]) => [x * k, y * k];
  const w = Math.ceil(p.w * k);
  return {
    ...p,
    w, h: Math.ceil(p.h * k), at: scale(p.at), pivot: scale(p.pivot),
    glows: p.glows?.map((g) => ({ ...g, x: g.x * k, y: g.y * k, r: g.r * k })),
    paint: (s) => {
      s.res = s.w / w;
      s.k = k * s.res;
      p.paint(s);
      horror?.(s);
    },
  };
}

// Placa de armadura com filete de ouro na borda de baixo.
function plate(s, points, mat = M.iron, trim = true, seed = 1) {
  form(s, poly(points), mat, { bevel: 9, seed });
  if (!trim) return;
  const bottom = points.slice(Math.floor(points.length / 2));
  form(s, tube(bottom, [1.8, 1.8]), M.gold, { bevel: 2, shadow: false, seed });
}

// O coração corrompido: costelas abertas em volta de uma massa que pulsa. É o alvo.
function core(s, x, y, r, mat = M.flesh) {
  form(s, ellipse(x, y, r * 1.5, r * 1.7), M.black, { bevel: 3 });
  form(s, ellipse(x, y, r, r * 1.15), mat, { bevel: r, lift: 0.1, seed: 4 });
  for (const [dx, dy] of [[-0.3, -0.4], [0.35, 0.1], [-0.1, 0.45]]) form(s, ellipse(x + dx * r, y + dy * r, r * 0.34, r * 0.3), mat, { bevel: 4, lift: 0.16, seed: 9 });
  for (let i = -2; i <= 2; i++) {
    const yy = y + i * r * 0.52;
    for (const side of [-1, 1]) form(s, tube([[x + side * r * 1.55, yy - 4], [x + side * r * 0.95, yy], [x + side * r * 0.45, yy + 4]], [3.2, 1]), M.bone, { bevel: 3, seed: i + side });
  }
  for (let i = 0; i < 4; i++) line(s, [[x, y], [x + (hash(i, 3) - 0.5) * r * 3, y + (hash(3, i) - 0.2) * r * 3]], mat.ramp[1], 1, true);
}

// ---------- 1. A Enfermeira Sem Rosto: enfermeira fundida a uma aranha ----------
function enfermeira() {
  const leg = (s, hip, knee, foot, seed, mat = M.chitin) => {
    form(s, tube([hip, knee], [6.5, 4.5]), mat, { bevel: 5, seed });
    form(s, tube([knee, foot], [4.5, 0.8]), mat, { bevel: 4, seed });
    form(s, ellipse(knee[0], knee[1], 5.5, 5.5), M.bone, { bevel: 4, seed });
    const mid = [(knee[0] + foot[0]) / 2, (knee[1] + foot[1]) / 2];
    tufts(s, [mid, [(mid[0] + knee[0]) / 2, (mid[1] + knee[1]) / 2]], -Math.PI / 2, 8, mat, seed, 1.6);
  };
  return [
    part('pernas-tras', 190, 110, [0, 10], [95, 30], 0, (s) => {
      for (const [dir, seed] of [[-1, 2], [1, 5]]) {
        leg(s, [95, 36], [95 + dir * 44, 8], [95 + dir * 58, 104], seed, M.black);
        leg(s, [95, 44], [95 + dir * 72, 26], [95 + dir * 90, 100], seed + 1, M.black);
      }
    }, { motion: { bob: [1.5, 2.2, 1] } }),
    part('abdomen', 112, 96, [34, 8], [30, 34], 1, (s) => {
      form(s, ellipse(64, 50, 44, 40, 0.35), M.pale, { bevel: 30, seed: 3, lift: -0.06 });
      for (const [x, y, rx, ry] of [[78, 40, 17, 15], [62, 72, 14, 11], [90, 62, 12, 13], [48, 44, 11, 9]]) form(s, ellipse(x, y, rx, ry), M.flesh, { bevel: 9, seed: x });
      for (const path of [[[34, 26], [54, 56], [60, 86]], [[70, 14], [84, 44], [104, 58]]]) {
        line(s, path, INK, 2, true);
        for (let i = 0; i < 9; i++) {
          const t = i / 9;
          const x = path[0][0] + (path[2][0] - path[0][0]) * t + Math.sin(t * Math.PI) * 4;
          const y = path[0][1] + (path[2][1] - path[0][1]) * t;
          line(s, [[x - 4, y + 2], [x + 4, y - 2]], M.bone.ramp[3], 1, true);
        }
      }
      for (let i = 0; i < 7; i++) crack(s, 64, 50, i * 0.9, 34, M.corrupt.ramp[4], i + 2);
      crystals(s, 90, 24, -0.9, 3, 20, M.corrupt, 4);
    }, { motion: { breathe: [0.045, 2.4, 0] }, glows: [{ x: 78, y: 40, r: 7, color: RED }, { x: 62, y: 72, r: 5, color: RED }] }),
    part('torso', 90, 100, [-4, 4], [45, 78], 2, (s) => {
      form(s, poly([[30, 22], [60, 22], [66, 50], [58, 62], [76, 96], [58, 90], [48, 99], [36, 90], [14, 98], [32, 62], [24, 50]]), M.white, { bevel: 14, seed: 6, lift: -0.04 });
      form(s, poly([[34, 46], [56, 46], [64, 90], [26, 90]]), M.pale, { bevel: 6, seed: 7 });
      form(s, tube([[28, 46], [45, 50], [62, 46]], [3.5, 3.5]), M.wine, { bevel: 3 });
      form(s, poly([[41, 26], [49, 26], [49, 31], [54, 31], [54, 38], [49, 38], [49, 43], [41, 43], [41, 38], [36, 38], [36, 31], [41, 31]]), M.red, { bevel: 3 });
      core(s, 45, 76, 9);
      for (let i = 0; i < 5; i++) crack(s, 45, 74, -1.9 + i * 0.9, 22, M.red.ramp[3], i + 9);
      for (const [x, y] of [[30, 70], [58, 82], [36, 90]]) form(s, ellipse(x, y, 5, 3, x), M.red, { bevel: 2, shadow: false });
    }, { motion: { breathe: [0.025, 2.4, 0.5], bob: [2, 2.4, 0] } }),
    part('cabeca', 76, 84, [-6, -56], [42, 62], 3, (s) => {
      tufts(s, [[52, 26], [56, 34], [58, 42], [55, 50], [28, 30], [25, 40]], Math.PI / 2, 26, M.black, 2, 3.5);
      form(s, tube([[42, 54], [42, 68]], [7, 6]), M.pale, { bevel: 6 });
      form(s, ellipse(40, 38, 17, 21, -0.12), M.porcelain, { bevel: 14, seed: 2 });
      for (const [x, y] of [[32, 38], [47, 36]]) form(s, ellipse(x, y, 4.5, 7, -0.12), M.black, { bevel: 3, shadow: false });
      crack(s, 47, 30, -1.2, 18, INK, 4);
      crack(s, 34, 44, 1.9, 14, INK, 7);
      line(s, [[31, 52], [36, 54], [41, 52], [46, 54]], M.red.ramp[2], 1, true);
      form(s, poly([[22, 26], [24, 8], [40, 3], [58, 8], [58, 25], [40, 19]]), M.white, { bevel: 7, seed: 3 });
      form(s, poly([[37, 7], [43, 7], [43, 10], [46, 10], [46, 15], [43, 15], [43, 18], [37, 18], [37, 15], [34, 15], [34, 10], [37, 10]]), M.red, { bevel: 2 });
    }, { role: 'head', motion: { bob: [2.6, 2.4, 0.4], sway: [0.07, 1.3, 0] }, glows: [{ x: 32, y: 39, r: 2.6, color: RED }, { x: 47, y: 37, r: 2.6, color: RED }] }),
    part('pernas-frente', 210, 118, [0, 22], [105, 24], 4, (s) => {
      leg(s, [88, 26], [42, 4], [22, 112], 11, M.corrupt);
      leg(s, [96, 34], [66, 30], [62, 116], 12, M.corrupt);
      leg(s, [114, 34], [150, 28], [156, 116], 13, M.corrupt);
      leg(s, [122, 26], [172, 2], [196, 110], 14, M.corrupt);
      form(s, ellipse(105, 28, 28, 15), M.chitin, { bevel: 12, seed: 15 });
      studs(s, [[88, 28], [105, 33], [122, 28]], M.bone, 3);
    }, { motion: { bob: [1.2, 2.2, 0] } }),
    part('braco', 130, 92, [-18, -38], [108, 30], 5, (s) => {
      form(s, tube([[108, 30], [88, 58], [62, 46]], [6, 4.5]), M.pale, { bevel: 5, seed: 8 });
      form(s, ellipse(88, 58, 6, 6), M.bone, { bevel: 4 });
      form(s, tube([[66, 47], [30, 40]], [9, 9]), M.steel, { bevel: 8, seed: 2 });
      form(s, tube([[60, 46], [36, 41]], [5.5, 5.5]), M.liquid, { bevel: 5, shadow: false });
      for (let i = 0; i < 4; i++) line(s, [[40 + i * 6, 34 + i], [39 + i * 6, 40 + i]], INK, 1, true);
      form(s, tube([[66, 47], [80, 50]], [2.5, 2.5]), M.iron, { bevel: 2 });
      form(s, tube([[80, 40], [80, 60]], [2.6, 2.6]), M.iron, { bevel: 2 });
      form(s, tube([[30, 40], [2, 34]], [2.2, 0.5]), M.steel, { bevel: 2 });
      tufts(s, [[62, 46], [66, 44], [64, 52]], 2.6, 9, M.pale, 4, 2);
    }, { role: 'weapon', motion: { sway: [0.08, 1.8, 0] }, glows: [{ x: 48, y: 43, r: 6, color: 0x8cff5a }, { x: 3, y: 35, r: 2, color: 0x8cff5a }] }),
  ];
}

// ---------- 2. O Condutor: um urso que engoliu o último trem ----------
function condutor() {
  const paw = (s, x, y, seed, mat = M.fur) => {
    form(s, ellipse(x, y, 17, 10), mat, { bevel: 9, seed });
    for (let i = 0; i < 4; i++) form(s, poly([[x - 16 + i * 7, y + 2], [x - 11 + i * 7, y + 3], [x - 18 + i * 7, y + 14]]), M.bone, { bevel: 3, seed: i });
  };
  return [
    part('perna-tras', 96, 92, [44, 14], [48, 20], 0, (s) => {
      form(s, tube([[46, 22], [68, 50], [54, 72]], [22, 9]), M.fur, { bevel: 14, seed: 2, lift: -0.14 });
      paw(s, 48, 74, 3);
    }),
    part('braco-tras', 90, 110, [-18, -4], [58, 22], 1, (s) => {
      form(s, tube([[58, 24], [34, 56], [34, 90]], [19, 9]), M.fur, { bevel: 14, seed: 4, lift: -0.16 });
      paw(s, 30, 92, 5);
    }, { motion: { bob: [1, 1.7, 1.5] } }),
    part('corpo', 186, 150, [8, -8], [92, 84], 2, (s) => {
      form(s, ellipse(102, 62, 66, 50, -0.22), M.fur, { bevel: 34, seed: 6 });
      form(s, ellipse(74, 82, 46, 44), M.fur, { bevel: 30, seed: 7 });
      form(s, ellipse(130, 92, 42, 36), M.fur, { bevel: 26, seed: 8 });
      for (let row = 0; row < 3; row++) {
        const pts = Array.from({ length: 13 }, (_, i) => [52 + i * 10 + (row % 2) * 4, 24 + row * 20 + Math.abs(i - 6) * (3 - row)]);
        tufts(s, pts, 0.55, 15, M.fur, row * 7 + 1, 3.5);
      }
      // trilho e engrenagem encravados no lombo
      form(s, tube([[96, 6], [130, 52]], [3.6, 3.6]), M.iron, { bevel: 3 });
      form(s, tube([[112, 4], [146, 50]], [3.6, 3.6]), M.iron, { bevel: 3 });
      for (let i = 0; i < 4; i++) form(s, tube([[98 + i * 8, 13 + i * 11], [118 + i * 8, 7 + i * 11]], [2.4, 2.4]), M.bone, { bevel: 2 });
      crystals(s, 122, 28, -1.3, 4, 30, M.corrupt, 3);
      core(s, 76, 84, 13);
      for (let i = 0; i < 6; i++) crack(s, 76, 84, i * 1.05 + 0.3, 40, M.corrupt.ramp[4], i + 4);
      chain(s, [38, 48], [112, 130], M.iron, 5);
    }, { motion: { breathe: [0.035, 1.7, 0] }, glows: [{ x: 76, y: 84, r: 10, color: RED }, { x: 126, y: 20, r: 6, color: VIOLET }] }),
    part('cristais', 110, 80, [30, -52], [50, 66], 3, (s) => {
      crystals(s, 30, 66, -1.9, 4, 46, M.corrupt, 11);
      crystals(s, 66, 70, -1.2, 5, 58, M.corrupt, 17);
    }, { phase2: true, motion: { breathe: [0.06, 3.4, 0] }, glows: [{ x: 30, y: 46, r: 6, color: VIOLET }, { x: 72, y: 42, r: 8, color: VIOLET }] }),
    part('perna-frente', 96, 92, [40, 20], [48, 16], 4, (s) => {
      form(s, tube([[46, 18], [30, 46], [46, 70]], [24, 10]), M.fur, { bevel: 16, seed: 12 });
      tufts(s, [[58, 30], [60, 40], [54, 50]], 0.8, 14, M.fur, 3, 3);
      paw(s, 44, 74, 13);
    }),
    part('cabeca', 112, 108, [-48, -30], [86, 56], 5, (s) => {
      for (const [x, y] of [[66, 20], [90, 28]]) {
        form(s, ellipse(x, y, 11, 13, 0.4), M.fur, { bevel: 8, seed: x });
        form(s, ellipse(x - 1, y + 1, 5, 7, 0.4), M.flesh, { bevel: 4 });
      }
      form(s, ellipse(68, 50, 31, 29), M.fur, { bevel: 22, seed: 14 });
      tufts(s, [[86, 34], [96, 48], [94, 62], [82, 74], [64, 78]], 0.7, 17, M.fur, 5, 4);
      form(s, poly([[52, 38], [30, 48], [8, 58], [6, 68], [20, 72], [52, 70]]), M.fur, { bevel: 13, seed: 15, lift: 0.05 });
      form(s, ellipse(10, 60, 9, 7), M.black, { bevel: 6 });
      line(s, [[12, 62], [24, 70]], INK, 1);
      form(s, poly([[20, 71], [54, 68], [52, 80], [24, 80]]), M.black, { bevel: 3 });
      teeth(s, [22, 70], [52, 68], 5, 10, Math.PI / 2);
      // crânio exposto de um lado, com o olho dentro
      form(s, poly([[46, 30], [66, 34], [64, 52], [52, 58], [42, 46]]), M.bone, { bevel: 7, seed: 16 });
      form(s, ellipse(52, 44, 6.5, 5.5), M.black, { bevel: 3, shadow: false });
      crack(s, 58, 34, 1.4, 20, INK, 3);
      // o quepe de maquinista, pequeno demais
      form(s, poly([[52, 20], [56, 6], [82, 8], [84, 24]]), M.navy, { bevel: 7 });
      form(s, tube([[44, 22], [62, 24], [86, 27]], [3, 3]), M.black, { bevel: 3 });
      form(s, tube([[55, 17], [83, 20]], [2.2, 2.2]), M.gold, { bevel: 2 });
      studs(s, [[68, 13]], M.gold, 3.5);
    }, { role: 'head', motion: { bob: [2.2, 1.7, 0.8], sway: [0.05, 0.9, 0] }, glows: [{ x: 52, y: 44, r: 3.4, color: EMBER }] }),
    part('mandibula', 70, 40, [-72, -4], [56, 10], 4.5, (s) => {
      form(s, poly([[58, 6], [62, 22], [34, 30], [10, 24], [8, 16], [30, 14]]), M.fur, { bevel: 9, seed: 18, lift: -0.1 });
      teeth(s, [10, 17], [40, 13], 5, 9, -Math.PI / 2);
    }, { role: 'jaw', motion: { sway: [0.09, 1.7, 0] } }),
    part('braco-frente', 112, 126, [-26, -6], [80, 26], 6, (s) => {
      form(s, tube([[80, 28], [54, 60], [44, 96]], [23, 12]), M.fur, { bevel: 17, seed: 20 });
      tufts(s, [[92, 34], [82, 52], [70, 68], [60, 80]], 0.9, 16, M.fur, 6, 3.5);
      for (const y of [74, 86]) form(s, tube([[30, y], [58, y + 6]], [4, 4]), M.iron, { bevel: 4 });
      studs(s, [[34, 75], [46, 78], [56, 80]], M.gold, 2);
      paw(s, 40, 104, 21);
      // o lampião do trem, pendurado no pulso
      chain(s, [56, 84], [84, 96], M.iron, 3.5);
      form(s, poly([[76, 94], [94, 94], [98, 118], [72, 118]]), M.iron, { bevel: 4 });
      form(s, ellipse(85, 107, 7, 9), M.gold, { bevel: 6, lift: 0.3 });
    }, { role: 'weapon', motion: { bob: [1.4, 1.7, 0] }, glows: [{ x: 85, y: 107, r: 7, color: EMBER }] }),
  ];
}

// ---------- 3. A Afogada: a moça que vive na testa de um peixe abissal ----------
function afogada() {
  const tentacle = (s, pts, width, seed, mat) => {
    form(s, tube(pts, [width, 1]), mat, { bevel: width, seed });
    for (let i = 1; i < pts.length - 1; i++) form(s, ellipse(pts[i][0] - 2, pts[i][1] + 2, width * 0.3, width * 0.3), M.pale, { bevel: 2 });
  };
  const fin = (s, root, tips, seed) => {
    form(s, poly([root, ...tips]), M.scale, { bevel: 3, seed, lift: -0.1 });
    for (const tip of tips) form(s, tube([root, tip], [2.4, 0.6]), M.bone, { bevel: 2, shadow: false });
  };
  return [
    part('tentaculos', 190, 110, [20, 30], [95, 16], 0, (s) => {
      tentacle(s, [[80, 16], [52, 38], [34, 66], [40, 92], [58, 100]], 11, 1, M.scale);
      tentacle(s, [[96, 18], [96, 46], [78, 66], [84, 90], [72, 106]], 10, 2, M.corrupt);
      tentacle(s, [[112, 16], [132, 40], [128, 66], [150, 84], [166, 78]], 11, 3, M.scale);
      tentacle(s, [[124, 12], [158, 22], [176, 44], [170, 62]], 9, 4, M.corrupt);
    }, { motion: { sway: [0.09, 1.2, 0], breathe: [0.05, 1.6, 0] } }),
    part('barbatana', 90, 100, [58, -28], [14, 60], 1, (s) => {
      fin(s, [10, 62], [[34, 4], [56, 16], [74, 34], [84, 58], [72, 80], [50, 92]], 3);
    }, { motion: { sway: [0.16, 2, 0] } }),
    part('peixe', 160, 112, [0, -2], [80, 56], 2, (s) => {
      form(s, poly([[14, 40], [40, 14], [82, 6], [122, 18], [148, 44], [154, 74], [138, 70], [118, 88], [70, 76], [40, 60]]), M.scale, { bevel: 30, seed: 5 });
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 9; col++) {
          const [x, y] = [60 + col * 9 + (row % 2) * 4, 18 + row * 11];
          line(s, [[x - 4, y], [x - 2, y + 4], [x + 3, y + 4], [x + 5, y]], M.scale.ramp[1], 1, true);
        }
      }
      for (const [x, y] of [[92, 12], [108, 16], [124, 24], [138, 38]]) form(s, poly([[x - 5, y + 6], [x + 6, y + 8], [x + 8, y - 12]]), M.bone, { bevel: 3 });
      form(s, ellipse(44, 34, 13, 12), M.black, { bevel: 4 });
      form(s, ellipse(43, 34, 8, 8), M.pale, { bevel: 7, lift: 0.2 });
      form(s, ellipse(41, 34, 3, 6), M.black, { bevel: 2, shadow: false });
      form(s, poly([[14, 42], [62, 56], [112, 70], [112, 80], [60, 72], [20, 54]]), M.black, { bevel: 4 });
      teeth(s, [16, 44], [108, 70], 12, 17, Math.PI / 2 - 0.1);
      core(s, 112, 50, 11);
      for (let i = 0; i < 5; i++) crack(s, 112, 50, i * 1.25, 34, M.scale.ramp[5], i + 1);
    }, { motion: { breathe: [0.028, 1.6, 0] }, glows: [{ x: 41, y: 34, r: 3.5, color: ICE }, { x: 112, y: 50, r: 9, color: RED }] }),
    part('mandibula', 130, 60, [34, 24], [112, 16], 3, (s) => {
      form(s, poly([[116, 8], [124, 30], [88, 52], [38, 54], [4, 26], [24, 26], [62, 36], [96, 26]]), M.scale, { bevel: 14, seed: 8, lift: -0.08 });
      form(s, tube([[14, 28], [48, 42], [88, 34]], [4, 4]), M.flesh, { bevel: 4 });
      teeth(s, [6, 26], [62, 36], 8, 18, -Math.PI / 2 - 0.15);
      teeth(s, [62, 36], [104, 22], 4, 12, -Math.PI / 2);
      tufts(s, [[40, 54], [56, 56], [72, 54]], Math.PI / 2, 14, M.moss, 4, 2);
    }, { role: 'jaw', motion: { sway: [0.08, 1.3, 1] } }),
    part('moca', 104, 112, [6, -46], [52, 86], 4, (s) => {
      for (let i = 0; i < 9; i++) form(s, tube([[50 + i, 22], [66 + i * 3, 40 + i * 2], [60 + i * 4.4, 72 + (i % 3) * 8]], [4.2, 0.8]), M.black, { bevel: 3, seed: i, lift: 0.1 });
      form(s, poly([[38, 44], [60, 44], [56, 66], [64, 92], [52, 86], [44, 94], [34, 86], [42, 66]]), M.white, { bevel: 9, seed: 9, lift: -0.1 });
      form(s, tube([[40, 48], [24, 66], [16, 86]], [4.6, 2.4]), M.pale, { bevel: 4 });
      for (let i = 0; i < 4; i++) form(s, tube([[16, 86], [8 + i * 4, 100]], [1.6, 0.4]), M.pale, { bevel: 2 });
      form(s, tube([[58, 48], [72, 62], [70, 80]], [4.6, 2.4]), M.pale, { bevel: 4 });
      form(s, ellipse(47, 28, 13, 16, -0.2), M.pale, { bevel: 11, seed: 2 });
      for (const [x, y] of [[41, 27], [52, 26]]) form(s, ellipse(x, y, 3.4, 4), M.black, { bevel: 2, shadow: false });
      form(s, ellipse(47, 38, 2.8, 4.5), M.black, { bevel: 2, shadow: false });
      for (let i = 0; i < 6; i++) form(s, tube([[50, 14], [34 - i, 22 + i * 5], [30 + i, 46 + i * 7]], [3.2, 0.6]), M.black, { bevel: 3, seed: i + 20, lift: 0.08 });
      form(s, ellipse(52, 17, 15, 9, 0.2), M.black, { bevel: 7, lift: 0.14 });
      vine(s, [[34, 58], [46, 68], [62, 62]], 5, 1.6);
    }, { role: 'head', motion: { bob: [2.8, 1.6, 0], sway: [0.07, 1.1, 0.6] }, glows: [{ x: 41, y: 28, r: 2.4, color: ICE }, { x: 52, y: 27, r: 2.4, color: ICE }] }),
    part('isca', 96, 96, [-40, -40], [78, 78], 5, (s) => {
      form(s, tube([[80, 80], [70, 34], [44, 10], [20, 20], [14, 40]], [4, 1.6]), M.scale, { bevel: 3 });
      form(s, ellipse(15, 52, 11, 13), M.liquid, { bevel: 10, lift: 0.3 });
      form(s, tube([[8, 42], [15, 39], [22, 42]], [3, 3]), M.bone, { bevel: 3 });
      for (let i = 0; i < 4; i++) form(s, tube([[9 + i * 4, 63], [6 + i * 6, 76 + (i % 2) * 6]], [1.4, 0.5]), M.scale, { bevel: 1 });
    }, { role: 'weapon', motion: { sway: [0.12, 1.8, 0.3] }, glows: [{ x: 15, y: 52, r: 11, color: ICE }] }),
  ];
}

// ---------- 4. Zack: metade rapaz, metade lobo ----------
function zack() {
  const claws = (s, x, y, dir, seed) => {
    for (let i = 0; i < 4; i++) form(s, tube([[x + i * 4 * dir, y + i], [x + (i * 6 - 6) * dir, y + 13 + i], [x + (i * 6 - 12) * dir, y + 19 + i]], [2.8, 0.4]), M.bone, { bevel: 2, seed: seed + i });
  };
  const wolfLeg = (s, hip, seed, lift) => {
    form(s, tube([hip, [hip[0] - 18, hip[1] + 30]], [17, 9]), M.fur, { bevel: 12, seed, lift });
    form(s, tube([[hip[0] - 18, hip[1] + 30], [hip[0] + 8, hip[1] + 52], [hip[0] - 8, hip[1] + 72]], [8, 5]), M.fur, { bevel: 6, seed, lift });
    form(s, ellipse(hip[0] - 14, hip[1] + 74, 13, 7), M.fur, { bevel: 6, seed, lift });
    claws(s, hip[0] - 25, hip[1] + 70, 1, seed);
  };
  return [
    part('cauda', 120, 100, [30, 18], [14, 30], 0, (s) => {
      form(s, tube([[14, 32], [52, 26], [82, 44], [92, 72], [112, 84]], [10, 2]), M.fur, { bevel: 9, seed: 1 });
      tufts(s, [[40, 30], [62, 34], [78, 46], [88, 62], [98, 76]], 1, 20, M.redfur, 2, 4.5);
    }, { motion: { sway: [0.2, 2.6, 0] } }),
    part('perna-tras', 80, 100, [26, 16], [44, 12], 1, (s) => wolfLeg(s, [44, 14], 3, -0.18)),
    part('braco-tras', 70, 112, [20, -28], [20, 16], 1.5, (s) => {
      form(s, tube([[20, 18], [44, 46], [34, 80]], [11, 7]), M.fur, { bevel: 9, seed: 4, lift: -0.2 });
      claws(s, 26, 80, 1, 5);
    }, { motion: { sway: [0.1, 2.6, 2] } }),
    part('tronco', 118, 112, [4, -14], [62, 72], 2, (s) => {
      form(s, ellipse(62, 40, 34, 30, -0.25), M.fur, { bevel: 22, seed: 6 });
      form(s, poly([[42, 40], [80, 46], [72, 84], [62, 100], [48, 84]]), M.fur, { bevel: 14, seed: 7 });
      form(s, poly([[38, 26], [54, 34], [48, 76], [30, 64], [28, 40]]), M.red, { bevel: 8, seed: 8 });
      form(s, poly([[74, 30], [92, 40], [90, 70], [72, 92], [68, 60]]), M.red, { bevel: 8, seed: 9 });
      tufts(s, [[30, 62], [40, 72], [86, 68], [80, 82]], Math.PI / 2, 12, M.red, 3, 4);
      for (const [a, b] of [[[34, 30], [46, 40]], [[80, 36], [86, 52]]]) line(s, [a, b], M.gold.ramp[3], 2, true);
      core(s, 60, 60, 9, M.corrupt);
      for (let i = 0; i < 6; i++) crack(s, 60, 60, i * 1.05, 30, M.corrupt.ramp[4], i + 3);
      tufts(s, [[48, 16], [60, 10], [74, 12], [86, 20], [94, 30]], -1, 22, M.redfur, 7, 5);
      crystals(s, 90, 26, -0.8, 3, 22, M.corrupt, 8);
      form(s, tube([[48, 90], [72, 90]], [4, 4]), M.black, { bevel: 3 });
      studs(s, [[60, 90]], M.gold, 4);
    }, { motion: { breathe: [0.04, 3, 0] }, glows: [{ x: 60, y: 60, r: 8, color: VIOLET }] }),
    part('cabeca', 104, 100, [-30, -58], [60, 70], 5.5, (s) => {
      // juba de cabelo ruivo espetado
      tufts(s, [[58, 22], [68, 22], [76, 28], [82, 38], [82, 50], [74, 58]], -0.35, 30, M.redfur, 9, 5.5);
      for (const x of [52, 74]) form(s, poly([[x - 7, 30], [x + 9, 28], [x + 8, 2]]), M.redfur, { bevel: 6, seed: x });
      form(s, ellipse(56, 42, 20, 21), M.skin, { bevel: 15, seed: 10 });
      // o lado do lobo
      form(s, poly([[52, 38], [30, 46], [10, 54], [12, 64], [30, 66], [56, 60]]), M.fur, { bevel: 10, seed: 11 });
      form(s, ellipse(13, 55, 6, 5), M.black, { bevel: 4 });
      form(s, poly([[14, 64], [50, 62], [46, 76], [20, 74]]), M.black, { bevel: 3 });
      teeth(s, [15, 64], [48, 62], 6, 9, Math.PI / 2);
      teeth(s, [20, 74], [46, 74], 5, 7, -Math.PI / 2);
      tufts(s, [[48, 24], [56, 20], [66, 22]], 2.5, 24, M.redfur, 12, 5);
      tufts(s, [[58, 24], [68, 28]], -1.6, 20, M.redfur, 13, 5);
      form(s, ellipse(42, 40, 5.5, 4.5), M.black, { bevel: 3, shadow: false });
      form(s, ellipse(63, 42, 4.5, 4), M.porcelain, { bevel: 3 });
      form(s, ellipse(62, 42, 1.4, 2), M.black, { bevel: 1, shadow: false });
      for (let i = 0; i < 4; i++) crack(s, 44, 40, 0.3 + i * 0.7, 20, M.corrupt.ramp[4], i + 5);
      line(s, [[56, 32], [70, 36]], M.fur.ramp[0], 2, true);
    }, { role: 'head', motion: { bob: [2, 3, 0.6], sway: [0.07, 2, 0] }, glows: [{ x: 42, y: 40, r: 2.8, color: VIOLET }] }),
    part('perna-frente', 80, 100, [-4, 22], [44, 12], 4, (s) => wolfLeg(s, [44, 14], 14, 0)),
    part('braco-frente', 100, 130, [-20, -26], [78, 18], 5, (s) => {
      form(s, tube([[78, 20], [54, 50], [58, 66]], [15, 9]), M.fur, { bevel: 11, seed: 15 });
      form(s, tube([[58, 66], [32, 92]], [12, 9]), M.fur, { bevel: 9, seed: 16 });
      tufts(s, [[74, 36], [62, 52], [64, 66], [50, 78]], 0.9, 16, M.fur, 17, 4);
      form(s, ellipse(70, 26, 16, 13, -0.6), M.red, { bevel: 9 });
      form(s, ellipse(28, 96, 13, 10, -0.5), M.skin, { bevel: 8, seed: 18 });
      claws(s, 17, 98, 1, 19);
      for (let i = 0; i < 3; i++) crack(s, 44, 80, 2 + i * 0.6, 24, M.corrupt.ramp[4], i + 8);
    }, { role: 'weapon', motion: { sway: [0.1, 2.6, 0] } }),
  ];
}

// ---------- 5. O Sineiro: o cavaleiro colossal que toca o sino com a espada ----------
function sineiro() {
  const legArmor = (s, x, seed, lift) => {
    form(s, tube([[x, 12], [x - 4, 40]], [15, 12]), M.iron, { bevel: 11, seed, lift });
    form(s, ellipse(x - 6, 42, 13, 12), M.gold, { bevel: 9, seed, lift });
    form(s, poly([[x - 17, 48], [x + 8, 46], [x + 4, 78], [x - 14, 80]]), M.iron, { bevel: 10, seed, lift });
    form(s, poly([[x - 30, 90], [x - 20, 76], [x + 4, 76], [x + 12, 90]]), M.iron, { bevel: 8, seed, lift });
    form(s, tube([[x - 12, 50], [x - 9, 76]], [1.8, 1.8]), M.gold, { bevel: 2 });
    studs(s, [[x - 6, 42]], M.iron, 4);
  };
  return [
    part('capa', 190, 170, [20, -54], [80, 16], 0, (s) => {
      form(s, poly([[50, 8], [116, 8], [154, 70], [176, 150], [156, 138], [150, 164], [130, 140], [114, 162], [98, 136], [72, 156], [68, 110], [46, 60]]), M.wine, { bevel: 20, seed: 1, lift: -0.14 });
      for (const x of [86, 112, 138]) line(s, [[x - 14, 30], [x, 80], [x + 6, 144]], M.wine.ramp[0], 2, true);
    }, { motion: { sway: [0.05, 1.1, 0], breathe: [0.03, 1.5, 0] } }),
    part('perna-tras', 70, 96, [34, -14], [38, 12], 1, (s) => legArmor(s, 40, 2, -0.2)),
    part('braco-tras', 100, 130, [36, -58], [26, 24], 1.5, (s) => {
      form(s, tube([[28, 26], [56, 54], [52, 90]], [13, 10]), M.iron, { bevel: 10, seed: 3, lift: -0.18 });
      form(s, ellipse(52, 96, 13, 12), M.iron, { bevel: 9, lift: -0.1 });
      chain(s, [52, 100], [76, 126], M.iron, 5);
    }, { motion: { sway: [0.05, 1.2, 1] } }),
    part('perna-frente', 70, 96, [-12, -12], [38, 12], 2, (s) => legArmor(s, 40, 4, 0)),
    part('torso', 156, 132, [6, -34], [76, 70], 3, (s) => {
      plate(s, [[30, 24], [62, 8], [112, 10], [134, 34], [120, 76], [104, 98], [52, 100], [32, 70]], M.iron, true, 5);
      plate(s, [[36, 30], [62, 18], [60, 56], [34, 58]], M.iron, true, 6);
      plate(s, [[96, 18], [128, 34], [118, 62], [94, 56]], M.iron, true, 7);
      for (let i = 0; i < 3; i++) plate(s, [[46 + i * 3, 90 + i * 11], [110 - i * 3, 88 + i * 11], [104 - i * 4, 104 + i * 11], [52 + i * 4, 106 + i * 11]], M.iron, true, i + 8);
      core(s, 68, 64, 15);
      for (const [x, y] of [[44, 26], [116, 30], [40, 70], [118, 72]]) studs(s, [[x, y]], M.gold, 3.5);
      for (let i = 0; i < 7; i++) crack(s, 68, 64, i * 0.9 + 0.2, 46, M.gold.ramp[4], i + 2);
      vine(s, [[24, 36], [52, 46], [92, 36], [108, 62], [100, 96], [118, 116]], 3, 3.4);
      vine(s, [[62, 8], [86, 30], [120, 24]], 9, 2.4);
    }, { motion: { breathe: [0.022, 1.3, 0] }, glows: [{ x: 68, y: 64, r: 13, color: RED }] }),
    part('cabeca', 110, 116, [-16, -74], [58, 92], 4, (s) => {
      // o elmo é um sino rachado
      form(s, poly([[50, 6], [66, 6], [70, 20], [46, 20]]), M.gold, { bevel: 6 });
      form(s, poly([[42, 20], [74, 20], [86, 44], [90, 74], [102, 90], [14, 90], [28, 74], [30, 44]]), M.iron, { bevel: 26, seed: 9 });
      form(s, tube([[16, 89], [58, 94], [100, 89]], [5, 5]), M.gold, { bevel: 5 });
      form(s, tube([[34, 34], [58, 39], [82, 34]], [3, 3]), M.gold, { bevel: 3 });
      form(s, poly([[26, 52], [72, 58], [70, 68], [26, 64]]), M.black, { bevel: 3 });
      form(s, poly([[50, 56], [58, 57], [56, 86], [46, 84]]), M.black, { bevel: 3 });
      line(s, [[30, 58], [66, 62]], EMBER, 3, true);
      line(s, [[52, 60], [51, 80]], EMBER, 2, true);
      crack(s, 70, 22, 2.0, 46, M.gold.ramp[5], 4);
      crack(s, 40, 74, -0.4, 24, EMBER, 6);
      studs(s, [[30, 82], [44, 85], [72, 86], [86, 82]], M.gold, 2.6);
      for (const [from, ctrl, to] of [[[34, 30], [10, 26], [6, 4]], [[80, 30], [100, 24], [102, 2]]]) form(s, tube([from, ctrl, to], [7, 1]), M.bone, { bevel: 6 });
      vine(s, [[82, 40], [92, 66], [88, 100], [96, 112]], 12, 2.2);
    }, { role: 'head', motion: { bob: [2, 1.3, 0.5], sway: [0.035, 0.8, 0] }, glows: [{ x: 36, y: 59, r: 5, color: EMBER }, { x: 56, y: 61, r: 5, color: EMBER }] }),
    part('ombro', 92, 76, [28, -62], [42, 40], 5, (s) => {
      for (let i = 2; i >= 0; i--) plate(s, [[8 + i * 4, 34 + i * 11], [24 + i * 3, 10 + i * 12], [58 + i * 4, 10 + i * 12], [78 - i * 2, 34 + i * 11], [44, 46 + i * 11]], i ? M.iron : M.gold, true, i + 11);
      crystals(s, 58, 16, -1, 3, 24, M.corrupt, 13);
      studs(s, [[40, 28]], M.iron, 5);
    }, { motion: { bob: [1.4, 1.3, 0.2] } }),
    part('espada', 150, 200, [-36, -76], [112, 44], 6, (s) => {
      form(s, tube([[122, 36], [104, 62], [84, 90]], [15, 10]), M.iron, { bevel: 12, seed: 14 });
      plate(s, [[98, 24], [132, 20], [140, 46], [112, 56]], M.gold, false, 15);
      // lâmina larga, lascada, fincando para a frente e para baixo
      form(s, poly([[74, 80], [96, 100], [66, 142], [58, 138], [52, 160], [6, 196], [10, 160], [30, 142], [26, 134], [48, 112]]), M.steel, { bevel: 12, seed: 16, lift: -0.1 });
      line(s, [[80, 94], [46, 138], [16, 182]], M.gold.ramp[3], 3, true);
      for (let i = 0; i < 5; i++) crack(s, 72 - i * 13, 104 + i * 18, 2.3, 16, M.gold.ramp[5], i + 3);
      form(s, tube([[62, 68], [108, 112]], [6, 6]), M.gold, { bevel: 6 });
      form(s, tube([[84, 90], [100, 70]], [5, 5]), M.black, { bevel: 4 });
      form(s, ellipse(84, 90, 14, 13), M.iron, { bevel: 10, seed: 17 });
      for (let i = 0; i < 3; i++) form(s, tube([[72 + i * 7, 86 + i * 6], [80 + i * 7, 96 + i * 6]], [3.4, 3.4]), M.iron, { bevel: 3 });
      form(s, ellipse(101, 68, 5, 5), M.red, { bevel: 4, lift: 0.3 });
      vine(s, [[120, 30], [96, 54], [100, 86], [76, 100]], 18, 2.4);
    }, { role: 'weapon', motion: { sway: [0.035, 1.3, 0] }, glows: [{ x: 101, y: 68, r: 4, color: RED }] }),
  ];
}

// ---------- 6. Nobilis: o convidado, meio aristocrata, meio corvo ----------
function nobilis1() {
  const wing = (s, seed, mat) => {
    form(s, tube([[14, 74], [44, 30], [96, 12], [140, 24]], [11, 3]), mat, { bevel: 9, seed });
    for (let i = 0; i < 13; i++) {
      const t = i / 12;
      const [x, y] = [24 + t * 112, 62 - Math.sin(t * Math.PI * 0.75) * 46];
      const len = 40 + Math.sin(t * Math.PI) * 44;
      form(s, poly([[x - 6, y], [x + 7, y - 2], [x + 8 + t * 24, y + len * 0.6], [x + 2 + t * 30, y + len]]), mat, { bevel: 5, seed: seed + i, lift: (i % 2) * 0.08 });
      line(s, [[x, y + 4], [x + 2 + t * 28, y + len - 5]], mat.ramp[4], 1, true);
    }
  };
  const hand = (s, x, y, dir) => {
    form(s, ellipse(x, y, 6, 7), M.porcelain, { bevel: 5 });
    for (let i = 0; i < 4; i++) form(s, tube([[x + dir * 2, y - 4 + i * 3], [x + dir * 12, y - 6 + i * 5], [x + dir * 17, y + i * 6]], [1.7, 0.4]), M.porcelain, { bevel: 2 });
  };
  return [
    part('asa-tras', 176, 150, [14, -44], [14, 74], 0, (s) => wing(s, 1, M.black), { motion: { sway: [0.12, 1.4, 0] } }),
    part('leque', 110, 110, [-16, -40], [100, 56], 0.5, (s) => {
      for (let i = 0; i < 6; i++) {
        const a = Math.PI * 0.78 + i * 0.14;
        form(s, tube([[100, 56], [100 + Math.cos(a) * 54, 56 + Math.sin(a) * 40], [100 + Math.cos(a) * 92, 56 + Math.sin(a) * 30 + 22]], [6, 7, 1]), M.black, { bevel: 5, seed: i + 40, lift: (i % 2) * 0.1 });
        line(s, [[96, 58], [100 + Math.cos(a) * 90, 56 + Math.sin(a) * 30 + 21]], M.black.ramp[4], 1, true);
      }
    }, { motion: { sway: [0.1, 1.4, 2] } }),
    part('casaco', 150, 160, [0, 4], [75, 58], 2, (s) => {
      form(s, poly([[52, 14], [98, 14], [106, 60], [132, 144], [112, 132], [104, 156], [90, 134], [78, 158], [64, 132], [50, 154], [42, 130], [18, 146], [46, 58]]), M.wine, { bevel: 22, seed: 3 });
      form(s, poly([[62, 16], [88, 16], [80, 92], [70, 92]]), M.black, { bevel: 7 });
      for (const side of [-1, 1]) {
        form(s, tube([[75 + side * 17, 14], [75 + side * 13, 52], [75 + side * 28, 120], [75 + side * 46, 138]], [2.6, 1.8]), M.gold, { bevel: 2 });
        form(s, poly([[75 + side * 13, 16], [75 + side * 32, 24], [75 + side * 16, 50], [75 + side * 7, 36]]), M.wine, { bevel: 6, lift: 0.14 });
      }
      for (let i = 0; i < 4; i++) studs(s, [[63, 68 + i * 14], [87, 68 + i * 14]], M.gold, 2.6);
      form(s, poly([[68, 18], [82, 18], [86, 34], [75, 46], [64, 34]]), M.white, { bevel: 6 });
      core(s, 75, 58, 10, M.corrupt);
      for (let i = 0; i < 5; i++) crack(s, 75, 58, i * 1.25 + 1, 30, M.gold.ramp[4], i + 6);
      tufts(s, [[30, 136], [48, 144], [66, 146], [86, 148], [104, 144], [120, 134]], Math.PI / 2, 14, M.black, 4, 5);
    }, { motion: { breathe: [0.02, 1.5, 0], bob: [3, 1.2, 0] }, glows: [{ x: 75, y: 58, r: 9, color: VIOLET }] }),
    part('bracos-tras', 190, 100, [4, -36], [95, 18], 1, (s) => {
      for (const side of [-1, 1]) {
        form(s, tube([[95 + side * 20, 18], [95 + side * 62, 14], [95 + side * 74, 62]], [7, 3.4]), M.wine, { bevel: 6, seed: side + 3, lift: -0.14 });
        hand(s, 95 + side * 76, 68, side);
      }
    }, { motion: { sway: [0.09, 1.1, 1.5], bob: [3, 1.2, 0.6] } }),
    part('cabeca', 92, 110, [-2, -50], [46, 88], 3, (s) => {
      tufts(s, [[26, 62], [30, 74], [38, 80], [54, 80], [62, 74], [66, 62], [70, 52], [22, 52]], Math.PI / 2, 24, M.black, 5, 5.5);
      // galhada pequena, como uma coroa
      for (const side of [-1, 1]) {
        form(s, tube([[46 + side * 10, 30], [46 + side * 22, 16], [46 + side * 24, 2]], [3.6, 0.8]), M.bone, { bevel: 3 });
        form(s, tube([[46 + side * 21, 18], [46 + side * 36, 10]], [2.4, 0.6]), M.bone, { bevel: 2 });
      }
      form(s, ellipse(46, 50, 25, 29), M.black, { bevel: 14, seed: 6, lift: 0.08 });
      form(s, poly([[28, 40], [34, 28], [46, 25], [58, 28], [64, 40], [62, 60], [52, 76], [46, 79], [40, 76], [30, 60]]), M.porcelain, { bevel: 14, seed: 7 });
      for (const [x, dir] of [[37, 1], [55, -1]]) form(s, poly([[x - 7, 45 - dir], [x, 41], [x + 7, 45 + dir], [x, 49]]), M.black, { bevel: 2, shadow: false });
      line(s, [[34, 62], [40, 68], [46, 69], [52, 68], [58, 62]], M.red.ramp[2], 2, true);
      line(s, [[46, 26], [46, 42]], M.gold.ramp[4], 1, true);
      line(s, [[29, 40], [34, 30], [46, 27], [58, 30], [63, 40]], M.gold.ramp[3], 1, true);
      line(s, [[37, 50], [35, 58], [36, 62]], M.gold.ramp[4], 1, true);
      crack(s, 58, 32, 2.2, 14, INK, 3);
    }, { role: 'head', motion: { bob: [3.4, 1.2, 0.4], sway: [0.11, 0.7, 0] }, glows: [{ x: 37, y: 45, r: 2.6, color: 0xffd84a }, { x: 55, y: 45, r: 2.6, color: 0xffd84a }] }),
    part('asa-frente', 176, 150, [24, -34], [14, 74], 1.5, (s) => wing(s, 30, M.navy), { motion: { sway: [0.16, 1.4, 0.7] } }),
    part('bengala', 110, 160, [-24, -26], [92, 20], 4, (s) => {
      form(s, tube([[94, 20], [70, 46], [40, 52]], [9, 4.5]), M.wine, { bevel: 7, seed: 8 });
      form(s, tube([[40, 52], [46, 52]], [6, 6]), M.gold, { bevel: 5 });
      form(s, tube([[34, 20], [20, 150]], [3, 1.4]), M.black, { bevel: 3, lift: 0.2 });
      form(s, ellipse(36, 14, 10, 10), M.gold, { bevel: 9 });
      form(s, ellipse(36, 14, 5, 5), M.corrupt, { bevel: 4, lift: 0.3 });
      for (let i = 0; i < 5; i++) form(s, tube([[28 + i, 34 + i * 24], [36 - i * 3, 36 + i * 24]], [2, 2]), M.gold, { bevel: 2 });
      hand(s, 32, 54, -1);
    }, { role: 'weapon', motion: { sway: [0.07, 1.2, 0], bob: [3, 1.2, 0.3] }, glows: [{ x: 36, y: 14, r: 5, color: VIOLET }] }),
  ];
}

// ---------- 7. Nobilis sem a máscara: o que estava dentro ----------
function nobilis2() {
  const antler = (s, side, seed) => {
    const x = (v) => 100 + side * v;
    form(s, tube([[x(14), 96], [x(36), 66], [x(68), 50], [x(84), 16]], [9, 1.4]), M.bone, { bevel: 7, seed });
    form(s, tube([[x(38), 66], [x(40), 36], [x(52), 14]], [5, 0.8]), M.bone, { bevel: 4, seed: seed + 1 });
    form(s, tube([[x(68), 50], [x(92), 46], [x(98), 26]], [4.5, 0.8]), M.bone, { bevel: 4, seed: seed + 2 });
    form(s, tube([[x(40), 36], [x(26), 22], [x(26), 8]], [3, 0.6]), M.bone, { bevel: 3, seed: seed + 3 });
    for (let i = 0; i < 3; i++) chain(s, [x(48 + i * 14), 58 - i * 8], [x(52 + i * 14), 84 - i * 6], M.gold, 2.6);
  };
  const giantArm = (s, seed, lift) => {
    form(s, tube([[112, 24], [74, 46], [56, 82]], [19, 11]), M.corrupt, { bevel: 14, seed, lift });
    form(s, tube([[56, 82], [44, 112], [30, 128]], [13, 9]), M.black, { bevel: 10, seed, lift: lift + 0.14 });
    form(s, ellipse(72, 48, 13, 12), M.bone, { bevel: 9, seed, lift });
    crystals(s, 82, 38, -2, 4, 30, M.corrupt, seed);
    form(s, ellipse(28, 134, 17, 13, -0.4), M.corrupt, { bevel: 11, seed, lift });
    for (let i = 0; i < 4; i++) form(s, tube([[20 + i * 8, 136], [6 + i * 10, 156], [2 + i * 12, 172]], [4.4, 0.5]), M.bone, { bevel: 4, seed: seed + i, lift });
    for (let i = 0; i < 5; i++) crack(s, 66, 66, i * 1.3, 40, VIOLET, seed + i);
  };
  return [
    part('galhada', 200, 110, [0, -54], [100, 96], 0, (s) => {
      antler(s, -1, 1);
      antler(s, 1, 9);
    }, { motion: { sway: [0.03, 0.8, 0], bob: [3, 1, 0.3] } }),
    part('massa', 210, 140, [6, 18], [105, 40], 1, (s) => {
      for (let i = 0; i < 11; i++) {
        const side = (i - 5) / 5;
        form(s, tube([[105 + side * 26, 30], [105 + side * 60, 62 + (i % 2) * 14], [105 + side * 88 + (i % 3) * 6, 104], [105 + side * 96, 124 + (i % 2) * 10]], [13 - Math.abs(side) * 4, 1]), i % 2 ? M.corrupt : M.black, { bevel: 9, seed: i, lift: i % 2 ? -0.08 : 0.1 });
      }
      form(s, ellipse(105, 34, 44, 30), M.corrupt, { bevel: 22, seed: 13 });
      for (const [x, y] of [[76, 40], [132, 46], [106, 56]]) {
        form(s, ellipse(x, y, 9, 8), M.porcelain, { bevel: 7 });
        form(s, ellipse(x - 2, y, 2.4, 6), M.black, { bevel: 2, shadow: false });
      }
    }, { motion: { sway: [0.04, 1, 0], breathe: [0.05, 1.4, 0] }, glows: [{ x: 74, y: 40, r: 3, color: RED }, { x: 130, y: 46, r: 3, color: RED }, { x: 104, y: 56, r: 3, color: RED }] }),
    part('braco-tras', 150, 180, [34, -36], [112, 24], 1.5, (s) => giantArm(s, 3, -0.22), { motion: { sway: [0.09, 1, 2] } }),
    part('torso', 150, 140, [0, -10], [75, 72], 2, (s) => {
      form(s, poly([[34, 22], [75, 6], [116, 22], [128, 50], [104, 92], [94, 126], [56, 126], [46, 92], [22, 50]]), M.black, { bevel: 26, seed: 14, lift: 0.12 });
      for (let i = 0; i < 5; i++) {
        const y = 32 + i * 15;
        for (const side of [-1, 1]) form(s, tube([[75 + side * (46 - i * 4), y - 8], [75 + side * (28 - i * 2), y + 4], [75 + side * 8, y + 8]], [5, 1.8]), M.bone, { bevel: 4, seed: i + side });
      }
      form(s, tube([[75, 20], [75, 122]], [4, 3]), M.bone, { bevel: 4 });
      core(s, 75, 66, 18, M.corrupt);
      for (let i = 0; i < 9; i++) crack(s, 75, 66, i * 0.7, 52, VIOLET, i + 2);
      for (const side of [-1, 1]) crystals(s, 75 + side * 46, 28, -Math.PI / 2 + side * 0.8, 4, 34, M.corrupt, side + 5);
      // o que sobrou do casaco
      tufts(s, [[30, 44], [40, 84], [52, 112], [100, 112], [112, 84], [122, 46]], Math.PI / 2, 34, M.wine, 15, 8);
    }, { motion: { breathe: [0.03, 1.4, 0.4], bob: [3, 1, 0] }, glows: [{ x: 75, y: 66, r: 17, color: VIOLET }] }),
    part('cranio', 120, 110, [-4, -70], [60, 84], 3, (s) => {
      form(s, ellipse(60, 46, 36, 34), M.black, { bevel: 20, seed: 16, lift: 0.1 });
      form(s, poly([[34, 34], [46, 18], [74, 18], [86, 34], [80, 56], [70, 68], [66, 92], [54, 94], [50, 70], [40, 58]]), M.bone, { bevel: 15, seed: 17 });
      for (const [x, y, r] of [[48, 40, 7], [72, 40, 7], [60, 26, 4.5], [40, 30, 3], [80, 30, 3], [56, 56, 3], [66, 57, 3]]) form(s, ellipse(x, y, r, r * 0.85), M.black, { bevel: 3, shadow: false });
      teeth(s, [46, 68], [74, 68], 7, 12, Math.PI / 2);
      crack(s, 70, 20, 1.9, 36, INK, 4);
      crack(s, 46, 24, 2.3, 22, INK, 8);
      // um caco da máscara ainda preso
      form(s, poly([[72, 18], [88, 32], [84, 54], [74, 44]]), M.porcelain, { bevel: 7 });
      line(s, [[72, 19], [87, 33]], M.gold.ramp[4], 1, true);
      line(s, [[76, 48], [82, 52]], M.red.ramp[2], 2, true);
    }, { role: 'head', motion: { bob: [3.6, 1, 0.6], sway: [0.06, 0.6, 0] }, glows: [{ x: 48, y: 40, r: 4.5, color: 0xffffff }, { x: 72, y: 40, r: 4.5, color: 0xffffff }, { x: 60, y: 26, r: 3, color: VIOLET }] }),
    part('braco-frente', 150, 180, [-32, -34], [112, 24], 4, (s) => giantArm(s, 21, 0), { role: 'weapon', motion: { sway: [0.08, 1, 0] }, glows: [{ x: 72, y: 66, r: 7, color: VIOLET }] }),
  ];
}

// ---------- 8. O Reflexo: o herói que aceitou tudo ----------
function reflexo() {
  const wing = (s, side, seed) => {
    const x = (v) => 100 + side * v;
    for (const [from, to, w] of [[[8, 92], [52, 6], 17], [[16, 96], [92, 28], 16], [[18, 102], [99, 68], 13], [[16, 108], [82, 112], 11], [[8, 90], [20, 2], 11]]) {
      const [ax, ay, bx, by] = [x(from[0]), from[1], x(to[0]), to[1]];
      const len = Math.hypot(bx - ax, by - ay);
      const [ux, uy] = [(bx - ax) / len, (by - ay) / len];
      const at = (along, off) => [ax + ux * along - uy * off, ay + uy * along + ux * off];
      form(s, poly([at(10, -w * 0.4), at(len * 0.7, -w), at(len, 0), at(len * 0.6, w * 0.7), at(14, w * 0.3)]), M.corrupt, { bevel: w, seed: seed + w, lift: 0.1 });
      line(s, [at(12, 0), at(len - 2, 0)], M.whitefur.ramp[4], 1, true);
      crack(s, ...at(len * 0.45, 0), Math.atan2(uy, ux) + 1.2, 14, VIOLET, seed + len);
    }
  };
  const boot = (s, x, seed, lift) => {
    form(s, tube([[x, 12], [x - 6, 40], [x - 2, 62]], [12, 8]), M.black, { bevel: 9, seed, lift: lift + 0.14 });
    plate(s, [[x - 16, 48], [x + 6, 46], [x + 8, 76], [x - 14, 78]], M.iron, false, seed);
    form(s, poly([[x - 30, 86], [x - 16, 72], [x + 8, 74], [x + 10, 86]]), M.iron, { bevel: 7, seed, lift });
    form(s, poly([[x - 14, 40], [x - 4, 34], [x - 24, 26]]), M.bone, { bevel: 4, seed });
    for (let i = 0; i < 3; i++) crack(s, x - 4, 60, -1.6 + i * 1.6, 18, RED, seed + i);
  };
  return [
    part('asas', 200, 130, [14, -44], [100, 96], 0, (s) => {
      wing(s, -1, 1);
      wing(s, 1, 30);
    }, { motion: { breathe: [0.05, 1.5, 0], bob: [3, 1.8, 0] } }),
    part('casaco', 150, 130, [16, -16], [58, 18], 1, (s) => {
      form(s, poly([[38, 10], [80, 10], [108, 56], [142, 122], [120, 104], [110, 126], [92, 100], [74, 122], [62, 90], [42, 110], [44, 56]]), M.black, { bevel: 16, seed: 2, lift: 0.08 });
      line(s, [[60, 20], [84, 66], [112, 116]], M.red.ramp[2], 2, true);
    }, { motion: { sway: [0.11, 2, 0] } }),
    part('perna-tras', 60, 92, [24, 0], [34, 12], 1.5, (s) => boot(s, 36, 3, -0.2)),
    part('perna-frente', 60, 92, [-6, 2], [34, 12], 2, (s) => boot(s, 36, 4, 0)),
    part('torso', 110, 112, [4, -26], [54, 58], 3, (s) => {
      form(s, poly([[24, 22], [54, 10], [84, 22], [80, 56], [68, 82], [72, 100], [38, 100], [42, 80], [30, 56]]), M.black, { bevel: 18, seed: 5, lift: 0.16 });
      plate(s, [[22, 22], [44, 14], [46, 40], [28, 46]], M.iron, false, 6);
      plate(s, [[64, 14], [92, 22], [84, 46], [66, 40]], M.iron, false, 7);
      form(s, poly([[42, 20], [66, 20], [58, 38], [54, 46], [50, 38]]), M.red, { bevel: 7 });
      core(s, 52, 58, 11);
      for (let i = 0; i < 8; i++) crack(s, 52, 58, i * 0.8, 38, RED, i + 3);
      form(s, tube([[38, 82], [72, 80]], [4, 4]), M.iron, { bevel: 3 });
      studs(s, [[55, 81]], M.gold, 3.5);
      crystals(s, 86, 20, -0.8, 3, 24, M.corrupt, 4);
    }, { motion: { breathe: [0.03, 1.8, 0], bob: [2.4, 1.8, 0] }, glows: [{ x: 52, y: 58, r: 10, color: RED }] }),
    part('cabeca', 116, 108, [-2, -62], [56, 80], 4, (s) => {
      tufts(s, [[60, 28], [70, 30], [76, 40], [78, 52], [72, 60], [66, 24]], 0.15, 34, M.whitefur, 8, 6.5);
      form(s, tube([[56, 66], [56, 84]], [7, 7]), M.skin, { bevel: 6 });
      form(s, poly([[36, 36], [50, 24], [68, 28], [74, 46], [66, 64], [52, 74], [40, 66]]), M.pale, { bevel: 14, seed: 9 });
      form(s, ellipse(46, 47, 6.5, 5), M.black, { bevel: 3, shadow: false });
      line(s, [[58, 46], [66, 45]], INK, 2, true);
      line(s, [[44, 62], [54, 61]], M.red.ramp[1], 1, true);
      for (let i = 0; i < 4; i++) crack(s, 46, 48, 1.1 + i * 0.6, 22, M.red.ramp[3], i + 4);
      tufts(s, [[48, 24], [58, 22], [66, 24]], 2.45, 30, M.whitefur, 10, 6);
      tufts(s, [[46, 24], [56, 18], [68, 22]], -1.9, 24, M.whitefur, 11, 6);
      tufts(s, [[62, 24], [72, 32]], -0.5, 28, M.whitefur, 12, 6);
      form(s, ellipse(58, 25, 19, 10, 0.2), M.whitefur, { bevel: 8, seed: 13, lift: 0.1 });
      // chifre de cristal de um lado só
      crystals(s, 70, 26, -0.9, 2, 30, M.corrupt, 14);
    }, { role: 'head', motion: { bob: [3, 1.8, 0.5], sway: [0.05, 1, 0] }, glows: [{ x: 46, y: 47, r: 3, color: RED }] }),
    part('lamina', 140, 150, [-18, -36], [112, 30], 5, (s) => {
      form(s, tube([[112, 30], [96, 58], [74, 70]], [10, 7]), M.black, { bevel: 8, seed: 15, lift: 0.18 });
      plate(s, [[102, 16], [126, 18], [128, 40], [108, 46]], M.iron, false, 16);
      form(s, poly([[60, 74], [70, 86], [46, 108], [40, 102], [28, 124], [2, 148], [10, 122], [24, 102], [20, 94], [42, 86]]), M.corrupt, { bevel: 10, seed: 17, lift: 0.14 });
      line(s, [[60, 84], [34, 110], [10, 138]], 0xff8a9a, 2, true);
      form(s, tube([[52, 62], [82, 92]], [4.5, 4.5]), M.iron, { bevel: 4 });
      form(s, ellipse(72, 72, 10, 9), M.pale, { bevel: 7 });
      for (let i = 0; i < 3; i++) form(s, tube([[66 + i * 4, 70 + i * 4], [58 + i * 5, 78 + i * 5]], [2.6, 1.2]), M.black, { bevel: 2, lift: 0.3 });
      for (let i = 0; i < 4; i++) crack(s, 94, 52, 2 + i * 0.5, 22, RED, i + 6);
    }, { role: 'weapon', motion: { sway: [0.06, 1.8, 0], bob: [2.4, 1.8, 0.2] }, glows: [{ x: 34, y: 108, r: 5, color: RED }] }),
  ];
}

const BUILDERS = { enfermeira, condutor, afogada, zack, sineiro, nobilis1, nobilis2, reflexo };

export const BOSS_ART = Object.fromEntries(Object.entries(BUILDERS).map(([id, build]) => {
  const k = scaleOf(BOSSES[id].power);
  return [id, { k, heart: [HEARTS[id][0] * k, HEARTS[id][1] * k], parts: [...build(), ...(JOINS[id] ?? [])].map((p) => sized({ ...p, follow: p.follow ?? FOLLOW[id]?.[p.id] }, k, HORROR[id]?.[p.id])) }];
}));

// Pinta uma parte: devolve a superfície pronta para virar textura.
export function paintPart(p) {
  const res = p.res ?? RES;
  const s = surface(p.w * res, p.h * res);
  p.paint(s);
  return s;
}
