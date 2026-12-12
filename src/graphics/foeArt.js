// As sombras comuns, montadas em partes como os chefes (dados puros). Menores, mas do mesmo material.
// O corpo gira em volta do olho-núcleo, que é o alvo da luta.
import { crystals, dot, ellipse, form, hash, line, MATERIALS as M, poly, teeth, tube, tufts } from './sculpt.js';

const VIOLET = 0xc47aff;
const RED = 0xff4a5c;
const EMBER = 0xffa02e;
const ICE = 0x9ffff0;

const part = (id, w, h, at, pivot, z, paint, extra = {}) => ({ id, w, h, at, pivot, z, paint, ...extra });

// Um braço de sombra terminado em três garras.
const arm = (side, mat, len) => (s) => {
  const x = (v) => (side > 0 ? v : s.w - v);
  form(s, tube([[x(6), 8], [x(22), 20], [x(26), len]], [6, 3.4]), mat, { bevel: 5, seed: side + 3 });
  for (const [dx, dy] of [[-6, 12], [1, 15], [8, 11]]) form(s, tube([[x(26), len - 2], [x(26 + dx), len + dy]], [2.4, 0.5]), M.bone, { bevel: 2, seed: dx });
};

// O manto que se desfaz embaixo.
const robe = (mat, seed) => (s) => {
  const cx = s.w / 2;
  form(s, poly([[cx - 14, 2], [cx + 14, 2], [cx + 22, 26], [cx + 26, 46], [cx + 14, 38], [cx + 9, 54], [cx, 40], [cx - 8, 56], [cx - 15, 38], [cx - 27, 48], [cx - 21, 24]]), mat, { bevel: 12, seed });
  for (let i = 0; i < 26; i++) dot(s, cx - 22 + hash(i, seed) * 44, 34 + hash(seed, i) * 26, mat.ramp[1]);
};

const head = (mat, eye, horns, seed) => (s) => {
  const cx = s.w / 2;
  if (horns) for (const side of [-1, 1]) form(s, tube([[cx + side * 9, 18], [cx + side * 20, 10], [cx + side * horns, 1]], [4.5, 0.7]), M.bone, { bevel: 3, seed: seed + side });
  form(s, ellipse(cx, 24, 15, 16), mat, { bevel: 12, seed });
  form(s, ellipse(cx - 2, 27, 10, 9), M.black, { bevel: 4 });
  form(s, ellipse(cx - 6, 24, 3.6, 2.6), M.black, { bevel: 2, shadow: false });
  for (const [x, r] of [[-6, 2.4], [3, 1.8]]) {
    dot(s, cx + x, 24, eye);
    line(s, [[cx + x - r, 24], [cx + x + r, 24]], eye, 2);
  }
  teeth(s, [cx - 8, 31], [cx + 4, 31], 4, 3.4, Math.PI / 2);
};

// O olho no peito: é o que se acerta.
const heart = (color, r) => (s) => {
  form(s, ellipse(s.w / 2, s.h / 2, r + 3, r + 4), M.black, { bevel: 3 });
  form(s, ellipse(s.w / 2, s.h / 2, r, r), M.flesh, { bevel: r });
  dot(s, s.w / 2, s.h / 2, color);
};

// Um bicho: os arremates de cada espécie vão em `extra`.
function shade({ mat = M.black, cloak = M.navy, eye = VIOLET, horns = 0, extra = [] }) {
  return {
    k: 1,
    heart: [0, 0],
    parts: [
      part('manto', 64, 62, [0, 4], [32, 8], 1, robe(cloak, 3), { motion: { sway: [0.08, 2.4, 0], breathe: [0.04, 2, 0] } }),
      part('braco-tras', 36, 56, [8, -10], [30, 8], 0, arm(-1, M.black, 36), { motion: { sway: [0.16, 1.9, 1.4] } }),
      part('cabeca', 48, 44, [0, -14], [24, 36], 3, head(mat, eye, horns, 7), { role: 'head', motion: { bob: [2, 2.2, 0.6] } }),
      part('nucleo', 24, 24, [0, 0], [12, 12], 4, heart(eye, 6), { motion: { breathe: [0.1, 4, 0] }, glows: [{ x: 12, y: 12, r: 6, color: eye }] }),
      part('braco', 36, 56, [-10, -9], [6, 8], 5, arm(1, mat, 36), { role: 'weapon', motion: { sway: [0.14, 2.1, 0] } }),
      ...extra,
    ],
  };
}

export const FOE_ART = {
  errante: shade({ eye: VIOLET }),
  treino: shade({
    cloak: M.navy, eye: ICE,
    // as correntes que o velho usa para segurá-la
    extra: [part('correntes', 56, 40, [0, 6], [28, 6], 6, (s) => {
      for (const [a, b] of [[[4, 4], [50, 30]], [[52, 6], [6, 34]]]) {
        for (let i = 0; i <= 9; i++) form(s, ellipse(a[0] + (b[0] - a[0]) * (i / 9), a[1] + (b[1] - a[1]) * (i / 9), i % 2 ? 3 : 4, i % 2 ? 4 : 2.6), M.iron, { bevel: 2, seed: i });
      }
    }, { motion: { sway: [0.03, 3, 0] } })],
  }),
  densa: shade({
    mat: M.corrupt, eye: RED, horns: 23,
    extra: [part('ombros', 76, 34, [0, -12], [38, 18], 2, (s) => {
      for (const side of [-1, 1]) form(s, ellipse(38 + side * 22, 20, 13, 10), M.corrupt, { bevel: 8, seed: side });
      crystals(s, 16, 18, -2, 3, 15, M.corrupt, 5);
      crystals(s, 60, 18, -1.1, 3, 15, M.corrupt, 9);
    }, { motion: { breathe: [0.05, 2, 1] } })],
  }),
  carapaca: shade({
    mat: M.chitin, cloak: M.chitin, eye: EMBER,
    extra: [part('casco', 84, 66, [4, -6], [42, 36], 2, (s) => {
      for (const [y, rx, ry] of [[46, 38, 14], [33, 34, 14], [20, 26, 14]]) {
        form(s, ellipse(42, y, rx, ry), M.chitin, { bevel: 10, seed: y });
        for (let i = -2; i <= 2; i++) form(s, ellipse(42 + i * rx * 0.36, y + 3 - Math.abs(i), 2.6, 2.6), M.bone, { bevel: 2, seed: i });
      }
    }, { motion: { breathe: [0.04, 1.6, 0] } })],
  }),
  espreitadora: shade({
    mat: M.darkfur, cloak: M.darkfur, eye: EMBER, horns: 16,
    extra: [part('cauda', 64, 30, [14, 26], [4, 8], 0, (s) => {
      const path = [[4, 8], [26, 20], [46, 16], [60, 4]];
      form(s, tube(path, [6, 1]), M.darkfur, { bevel: 5 });
      tufts(s, path, Math.PI / 2, 7, M.darkfur, 4, 2);
    }, { motion: { sway: [0.3, 3, 0] } })],
  }),
  sentinela: shade({
    mat: M.moss, cloak: M.moss, eye: EMBER, horns: 24,
    extra: [part('galhos', 96, 60, [0, -26], [48, 46], 0, (s) => {
      for (const side of [-1, 1]) {
        form(s, tube([[48 + side * 8, 46], [48 + side * 28, 26], [48 + side * 42, 4]], [5, 1]), M.bone, { bevel: 4, seed: side });
        form(s, tube([[48 + side * 26, 28], [48 + side * 20, 6]], [3, 0.6]), M.bone, { bevel: 2, seed: side * 3 });
        form(s, ellipse(48 + side * 30, 36, 10, 8), M.moss, { bevel: 6, seed: side });
      }
    }, { motion: { sway: [0.03, 1.3, 0] } })],
  }),
  ancestral: shade({
    mat: M.corrupt, cloak: M.black, eye: RED, horns: 24,
    extra: [part('coroa', 80, 46, [0, -40], [40, 30], 6, (s) => {
      form(s, tube([[14, 30], [40, 22], [66, 30]], [3, 3]), M.gold, { bevel: 3 });
      for (let i = 0; i < 5; i++) form(s, tube([[18 + i * 11, 27], [18 + i * 11 + (i - 2) * 3, 8 + Math.abs(i - 2) * 5]], [3, 0.5]), M.gold, { bevel: 2, seed: i });
    }, { motion: { bob: [2.5, 1.6, 0] } })],
  }),
  // A sombra interior usa o seu contorno: cabelo curto, sem chifre, olhos claros.
  interior: shade({
    mat: M.navy, cloak: M.black, eye: ICE,
    extra: [part('cabelo', 48, 30, [0, -38], [24, 18], 6, (s) => {
      form(s, ellipse(24, 17, 17, 10), M.black, { bevel: 8 });
      for (let i = 0; i < 6; i++) form(s, poly([[8 + i * 6, 18], [12 + i * 6, 28 - (i % 2) * 4], [15 + i * 6, 17]]), M.black, { bevel: 3, seed: i });
    }, { motion: { bob: [2, 2.2, 0.6] } })],
  }),
};
