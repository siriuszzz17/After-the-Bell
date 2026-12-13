// As sombras comuns, montadas em partes como os chefes (dados puros). Cada espécie tem anatomia própria.
// Tudo é desenhado nas coordenadas do bicho: (0, 0) é o núcleo, que é o alvo da luta, e y = 16 é o chão.
import { chain, crack, crystals, dot, ellipse, form, hash, line, MATERIALS as M, poly, teeth, tube, tufts, vine } from './sculpt.js';

const VIOLET = 0xc47aff;
const RED = 0xff4a5c;
const EMBER = 0xffa02e;
const ICE = 0x9ffff0;
const LIME = 0xd6ff6a;

// Uma parte: caixa [x0, y0, x1, y1] e eixo em coordenadas do bicho; `draw` recebe o pincel já deslocado.
function part(id, [x0, y0, x1, y1], pivot, z, draw, extra = {}) {
  const paint = (s) => {
    const at = ([x, y]) => [x - x0, y - y0];
    const pts = (list) => list.map(at);
    draw({
      E: (x, y, rx, ry, mat, opts, angle) => form(s, ellipse(x - x0, y - y0, rx, ry, angle), mat, opts),
      T: (list, radii, mat, opts) => form(s, tube(pts(list), radii), mat, opts),
      P: (list, mat, opts) => form(s, poly(pts(list)), mat, opts),
      dot: (x, y, color) => dot(s, x - x0, y - y0, color),
      line: (list, color, width = 1) => line(s, pts(list), color, width),
      crack: (x, y, angle, length, color, seed) => crack(s, x - x0, y - y0, angle, length, color, seed),
      crystals: (x, y, angle, count, length, mat, seed) => crystals(s, x - x0, y - y0, angle, count, length, mat, seed),
      teeth: (from, to, count, length, dir, mat) => teeth(s, at(from), at(to), count, length, dir, mat),
      tufts: (list, dir, length, mat, seed, width) => tufts(s, pts(list), dir, length, mat, seed, width),
      chain: (from, to, mat, size) => chain(s, at(from), at(to), mat, size),
      vine: (list, seed, thick) => vine(s, pts(list), seed, thick),
    });
  };
  // res 1: as sombras são desenhadas em tamanho real (os chefes, no dobro)
  return { id, w: x1 - x0, h: y1 - y0, at: pivot, pivot: [pivot[0] - x0, pivot[1] - y0], z, res: 1, paint, ...extra };
}

// Olho aceso: halo escuro, íris e um ponto branco.
function eye(b, x, y, color, r = 2) {
  b.E(x, y, r + 1.6, r + 0.8, M.black, { bevel: 2, shadow: false });
  b.line([[x - r + 0.5, y], [x + r - 0.5, y]], color, 2);
  b.dot(x, y, 0xffffff);
}

// O núcleo: carne aberta em volta de um olho vertical. É o que se acerta.
const core = (color, r = 6, z = 6) => part('nucleo', [-14, -14, 14, 14], [0, 0], z, (b) => {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    b.T([[0, 0], [Math.cos(a) * (r + 5), Math.sin(a) * (r + 4)]], [2.2, 0.4], M.flesh, { bevel: 2, seed: i });
  }
  b.E(0, 0, r, r + 1, M.black, { bevel: 3 });
  b.E(0, 0, r - 2, r - 1, M.flesh, { bevel: r - 2 });
  b.line([[0, -r + 3], [0, r - 3]], color, 2);
  b.dot(0, -1, 0xffffff);
}, { motion: { breathe: [0.1, 4, 0] }, glows: [{ x: 14, y: 14, r, color }] });

const creature = (accent, parts) => ({ k: 1, heart: [0, 0], accent: [accent, 0xffffff], parts });

// ---------- Errante: um esfomeado magro, torto, de braço comprido arrastando no chão ----------
const errante = creature(VIOLET, [
  part('pernas', [-22, -4, 24, 20], [0, 0], 1, (b) => {
    b.T([[-2, 2], [-14, 6], [-8, 11], [-13, 16]], [4, 3, 2.2, 1.4], M.black, { bevel: 3 });
    b.T([[5, 2], [15, 5], [9, 10], [16, 16]], [4, 3, 2.2, 1.4], M.black, { bevel: 3, seed: 2 });
    for (const x of [-13, 16]) for (const d of [-4, 0, 4]) b.T([[x, 15], [x + d, 18]], [1.3, 0.4], M.bone, { bevel: 1, seed: d });
  }),
  part('braco-longo', [6, -34, 42, 22], [10, -28], 2, (b) => {
    b.T([[10, -28], [26, -22], [32, -4], [28, 8], [31, 14]], [4.5, 3.4, 2.6, 2.4, 3], M.darkfur, { bevel: 4 });
    b.E(26, -22, 3.4, 3.4, M.bone, { bevel: 3 });
    for (const [dx, dy] of [[-8, 5], [-3, 8], [3, 8], [8, 4]]) b.T([[31, 14], [31 + dx, 14 + dy]], [1.8, 0.3], M.bone, { bevel: 2, seed: dx });
  }, { role: 'weapon', motion: { sway: [0.07, 1.7, 0] } }),
  part('tronco', [-22, -40, 22, 8], [0, 4], 3, (b) => {
    // a espinha curvada para a frente e as costelas abertas
    b.T([[2, 6], [8, -12], [4, -28], [-8, -32]], [6, 7, 8, 5], M.black, { bevel: 6 });
    for (let i = 0; i < 4; i++) b.tufts([[9 - i, -8 - i * 7]], -0.3 - i * 0.25, 10, M.black, i, 2.6);
    for (let i = 0; i < 4; i++) {
      const y = -24 + i * 6;
      b.T([[4, y], [-6 - i, y + 1], [-9 + i, y + 6]], [2, 1.4, 0.5], M.bone, { bevel: 2, seed: i });
    }
    b.crack(4, -26, 1.7, 18, VIOLET, 3);
  }, { motion: { breathe: [0.035, 2, 0] } }),
  core(VIOLET, 6, 4),
  part('braco-curto', [-28, -34, 0, 2], [-4, -28], 5, (b) => {
    b.T([[-4, -28], [-18, -20], [-19, -8]], [3.4, 2.4, 2], M.black, { bevel: 3 });
    for (const d of [-5, -1, 4]) b.T([[-19, -8], [-21 + d, 0]], [1.4, 0.3], M.bone, { bevel: 1, seed: d });
  }, { motion: { sway: [0.18, 2.3, 1.1] } }),
  // cabeça baixa, projetada, com a boca rachada de alto a baixo
  part('cabeca', [-32, -54, 2, -12], [-8, -32], 7, (b) => {
    b.E(-15, -35, 10, 12, M.pale, { bevel: 9 }, 0.35);
    b.T([[-9, -44], [0, -52]], [3, 0.4], M.black, { bevel: 2 });
    b.T([[-17, -45], [-14, -53]], [2.4, 0.3], M.black, { bevel: 2 });
    b.P([[-20, -42], [-16, -35], [-19, -29], [-15, -21], [-24, -28], [-23, -37]], M.black, { bevel: 2 });
    b.teeth([-20, -41], [-20, -23], 5, 4, 0.15);
    eye(b, -10, -37, VIOLET, 2.4);
    b.line([[-12, -33], [-11, -26]], VIOLET);
  }, { role: 'head', motion: { bob: [1.8, 2.2, 0.6] } }),
]);

// ---------- Amarrada: ajoelhada entre estacas, de máscara selada e correntes ----------
const treino = creature(ICE, [
  part('estacas', [-40, -30, 40, 20], [0, 16], 0, (b) => {
    for (const side of [-1, 1]) {
      b.T([[side * 33, 17], [side * 31, -22]], [3.6, 2.8], M.iron, { bevel: 3, seed: side });
      b.E(side * 31, -24, 4.4, 4.4, M.iron, { bevel: 3 });
      b.E(side * 31, -24, 1.6, 1.6, M.black, { bevel: 1, shadow: false });
    }
  }),
  part('massa', [-24, -26, 24, 20], [0, 16], 2, (b) => {
    // joelhos dobrados que viram poça
    b.E(0, 13, 20, 6, M.navy, { bevel: 5 });
    b.P([[-14, -20], [14, -20], [19, 4], [13, 13], [-13, 13], [-19, 4]], M.navy, { bevel: 12 });
    for (const x of [-15, -6, 6, 14]) b.T([[x, 6], [x * 1.2, 17]], [3.4, 1], M.navy, { bevel: 3, seed: x });
  }, { motion: { breathe: [0.05, 1.6, 0] } }),
  core(ICE, 6, 3),
  part('cabeca', [-14, -48, 14, -14], [0, -18], 4, (b) => {
    b.E(0, -30, 11, 13, M.black, { bevel: 8 });
    b.P([[-8, -40], [8, -40], [9, -28], [4, -18], [-4, -18], [-9, -28]], M.porcelain, { bevel: 6 });
    // o selo: olhos costurados e uma tira escrita
    for (const x of [-4, 4]) b.line([[x - 2, -31], [x + 2, -31]], 0x1a0e22);
    for (const x of [-5, -3, 3, 5]) b.line([[x, -33], [x, -29]], 0x1a0e22);
    b.P([[-2.5, -46], [2.5, -46], [2.5, -34], [-2.5, -34]], M.bone, { bevel: 2 });
    for (let y = -44; y < -35; y += 3) b.line([[-1, y], [1, y + 1]], 0x6b1a24);
    b.line([[-2, -23], [2, -23]], ICE);
  }, { role: 'head', motion: { bob: [1.2, 1.4, 0] } }),
  part('correntes', [-36, -30, 36, 12], [0, -8], 5, (b) => {
    for (const side of [-1, 1]) {
      b.chain([side * 30, -22], [side * 11, -10], M.iron, 3.4);
      b.chain([side * 30, -12], [side * 14, 6], M.iron, 2.8);
      b.T([[side * 12, -12], [side * 12, -5]], [3, 3], M.iron, { bevel: 2 });
    }
  }, { motion: { sway: [0.02, 3, 0] } }),
]);

// ---------- Densa: um brutamontes de ombros enormes, apoiado nos punhos ----------
const densaArm = (side) => part(side < 0 ? 'punho' : 'punho-tras', side < 0 ? [-46, -40, -6, 20] : [6, -40, 46, 20], [side * 18, -30], side < 0 ? 6 : 0, (b) => {
  const mat = side < 0 ? M.corrupt : M.black;
  b.T([[side * 18, -30], [side * 33, -16], [side * 30, 4]], [9, 7.5, 6], mat, { bevel: 7, seed: side + 2 });
  b.E(side * 31, 9, 10, 8, mat, { bevel: 7 });
  for (let i = -1; i <= 2; i++) b.E(side * 31 + i * 5 - 2, 14, 2.6, 2.4, M.bone, { bevel: 2, seed: i });
  b.crystals(side * 36, -14, side < 0 ? Math.PI : 0, 2, 9, M.corrupt, 4);
}, side < 0 ? { role: 'weapon', motion: { sway: [0.05, 1.6, 0] } } : { motion: { sway: [0.05, 1.6, 2] } });

const densa = creature(RED, [
  densaArm(1),
  part('quadril', [-18, -6, 18, 20], [0, 4], 1, (b) => {
    for (const side of [-1, 1]) {
      b.T([[side * 6, 0], [side * 13, 8], [side * 10, 16]], [6, 4.5, 4], M.black, { bevel: 5, seed: side });
      b.E(side * 11, 16, 5.5, 2.6, M.black, { bevel: 2 });
    }
  }),
  part('torso', [-32, -58, 32, 8], [0, 4], 2, (b) => {
    b.crystals(-12, -40, -Math.PI / 2 - 0.5, 3, 16, M.corrupt, 7);
    b.crystals(14, -40, -Math.PI / 2 + 0.55, 3, 14, M.corrupt, 11);
    b.P([[-26, -34], [-14, -46], [14, -46], [26, -34], [15, -8], [8, 6], [-8, 6], [-15, -8]], M.corrupt, { bevel: 14 });
    for (const side of [-1, 1]) b.E(side * 19, -34, 12, 11, M.black, { bevel: 9, seed: side });
    for (let i = 0; i < 3; i++) b.line([[-9 + i, -13 + i * 5], [9 - i, -13 + i * 5]], 0x0b0414);
    b.crack(-18, -32, 0.9, 18, RED, 5);
    b.crack(17, -34, 2.3, 14, RED, 9);
  }, { motion: { breathe: [0.04, 1.8, 0] } }),
  core(RED, 7, 3),
  // cabeça pequena, enterrada entre os ombros
  part('cabeca', [-14, -56, 14, -24], [0, -34], 5, (b) => {
    b.E(0, -38, 10, 9, M.black, { bevel: 7 });
    for (const side of [-1, 1]) b.T([[side * 7, -42], [side * 13, -45], [side * 11, -54]], [3.4, 2.2, 0.4], M.bone, { bevel: 2, seed: side });
    b.P([[-8, -35], [8, -35], [6, -27], [-6, -27]], M.black, { bevel: 3 });
    b.teeth([-7, -35], [7, -35], 4, 4, Math.PI / 2);
    b.teeth([-6, -28], [6, -28], 3, 5, -Math.PI / 2);
    for (const x of [-4, 4]) eye(b, x, -40, RED, 1.6);
  }, { role: 'head', motion: { bob: [1.2, 1.8, 0.4] } }),
  densaArm(-1),
]);

// ---------- Espreitadora: caçadora baixa, de patas em arco, focinho comprido e cauda em foice ----------
const leg = (id, hip, knee, foot, z, mat, phase) => {
  const xs = [hip[0], knee[0], foot[0]];
  return part(id, [Math.min(...xs) - 9, knee[1] - 6, Math.max(...xs) + 9, 20], hip, z, (b) => {
    b.T([hip, knee, [foot[0] + (knee[0] - foot[0]) * 0.25, 6], foot], [4.4, 3, 2, 1.6], mat, { bevel: 3, seed: phase + 2 });
    b.E(knee[0], knee[1], 2.6, 2.6, M.bone, { bevel: 2 });
    for (const d of [-4, -1, 3]) b.T([foot, [foot[0] + d - 2, foot[1] + 2.5]], [1.4, 0.3], M.bone, { bevel: 1, seed: d });
  }, { motion: { sway: [0.035, 2.6, phase] } });
};

const espreitadora = creature(EMBER, [
  leg('pata-tras-1', [-8, -4], [-18, -16], [-20, 15], 0, M.black, 2),
  leg('pata-tras-2', [14, -6], [22, -22], [18, 15], 0, M.black, 4),
  part('cauda', [8, -48, 50, 4], [14, -8], 1, (b) => {
    b.T([[14, -8], [32, -12], [42, -26], [36, -40], [26, -42]], [6, 4.4, 3, 2, 1.4], M.darkfur, { bevel: 4 });
    b.P([[29, -45], [20, -44], [13, -32], [23, -38], [28, -38]], M.bone, { bevel: 3 });
  }, { motion: { sway: [0.14, 2.8, 0] } }),
  part('dorso', [-26, -34, 28, 14], [0, 0], 2, (b) => {
    b.T([[-14, -10], [0, -6], [16, -10]], [9, 10, 7], M.darkfur, { bevel: 9 });
    b.tufts([[-12, -17], [-5, -16], [2, -15], [9, -16], [16, -16]], -Math.PI / 2 + 0.55, 12, M.darkfur, 3, 3);
    for (let i = 0; i < 4; i++) b.T([[-9 + i * 6, -8], [-11 + i * 6, 3]], [1.3, 0.5], M.bone, { bevel: 1, seed: i });
    b.crack(10, -12, 2.6, 20, EMBER, 2);
  }, { motion: { breathe: [0.04, 2.6, 0] } }),
  core(EMBER, 5.5, 3),
  leg('pata-frente-1', [-13, -6], [-28, -20], [-31, 15], 4, M.darkfur, 0),
  leg('pata-frente-2', [9, -2], [16, -12], [6, 16], 4, M.darkfur, 1),
  part('cabeca', [-46, -34, -6, 4], [-16, -12], 7, (b) => {
    for (const d of [0, 6]) b.T([[-20 + d, -18], [-14 + d, -30], [-7 + d, -32]], [2.8, 1.4, 0.3], M.black, { bevel: 2, seed: d });
    b.P([[-14, -20], [-24, -21], [-42, -11], [-40, -8], [-22, -8], [-14, -6]], M.darkfur, { bevel: 7 });
    b.P([[-18, -5], [-38, -2], [-35, 2], [-18, 0]], M.black, { bevel: 3 });
    b.teeth([-39, -8], [-22, -8], 6, 4.5, Math.PI / 2);
    b.teeth([-36, -2], [-22, -4], 4, 4, -Math.PI / 2);
    eye(b, -25, -15, EMBER, 2.2);
    eye(b, -18, -16, EMBER, 1.2);
  }, { role: 'head', motion: { bob: [1.6, 2.6, 0.6] } }),
]);

// ---------- Carapaça: um besouro pesado, de casco em placas e pinças ----------
const carapaca = creature(EMBER, [
  part('patas', [-46, -18, 46, 22], [0, 0], 0, (b) => {
    for (const side of [-1, 1]) {
      for (const [sx, kx, ky, fx] of [[10, 24, -12, 22], [18, 34, -10, 34], [24, 42, 0, 42]]) {
        b.T([[side * sx, -2], [side * kx, ky], [side * fx, 17]], [4.2, 3, 1], M.chitin, { bevel: 3, seed: kx + side });
      }
    }
  }, { motion: { breathe: [0.025, 2, 0] } }),
  part('casco', [-40, -52, 40, 14], [0, 8], 2, (b) => {
    b.E(0, -18, 35, 26, M.chitin, { bevel: 18 });
    // as placas e a fresta por onde o núcleo aparece
    for (const [y, rx] of [[-33, 24], [-23, 32], [-12, 34]]) {
      b.line([[-rx, y + 6], [-rx / 2, y], [0, y - 2], [rx / 2, y], [rx, y + 6]], 0x07040c, 2);
      b.line([[-rx / 2, y + 2], [0, y], [rx / 2, y + 2]], 0x80589a);
    }
    for (let i = -2; i <= 2; i++) b.T([[i * 13, -38 + Math.abs(i) * 6], [i * 17, -49 + Math.abs(i) * 8]], [3.4, 0.3], M.bone, { bevel: 3, seed: i });
    b.E(0, 0, 11, 12, M.black, { bevel: 4 });
    b.crack(-20, -26, 0.6, 16, EMBER, 4);
    b.crack(18, -30, 2.2, 12, EMBER, 8);
  }, { motion: { breathe: [0.03, 1.5, 0] } }),
  core(EMBER, 6, 3),
  part('cabeca', [-18, 0, 18, 22], [0, 6], 4, (b) => {
    b.E(0, 10, 11, 7, M.black, { bevel: 5 });
    for (const x of [-6, -2, 2, 6]) eye(b, x, 8 + Math.abs(x) / 4, EMBER, 1);
  }, { role: 'head', motion: { bob: [1, 1.5, 0.5] } }),
  ...[-1, 1].map((side) => part(side < 0 ? 'pinca' : 'pinca-2', side < 0 ? [-32, -2, -4, 24] : [4, -2, 32, 24], [side * 9, 12], 5, (b) => {
    b.T([[side * 9, 12], [side * 23, 7], [side * 27, 16], [side * 15, 21]], [3.6, 4, 2.4, 0.5], M.bone, { bevel: 3, seed: side });
    b.T([[side * 22, 10], [side * 17, 13]], [1.6, 0.3], M.bone, { bevel: 1 });
  }, { motion: { sway: [side * 0.12, 3, 0] }, ...(side < 0 && { role: 'weapon' }) })),
]);

// ---------- Sentinela da Mata: a mata que se levantou. Tronco oco, galhada, braço de tora e cipó ----------
const sentinela = creature(LIME, [
  part('galhada', [-58, -108, 58, -48], [0, -56], 0, (b) => {
    for (const side of [-1, 1]) {
      b.T([[side * 8, -58], [side * 24, -72], [side * 30, -90], [side * 44, -104]], [6, 4.4, 3, 0.8], M.fur, { bevel: 4, seed: side });
      b.T([[side * 24, -72], [side * 44, -74], [side * 54, -86]], [3.6, 2.4, 0.6], M.fur, { bevel: 3, seed: side * 2 });
      b.T([[side * 30, -90], [side * 20, -104]], [2.4, 0.6], M.fur, { bevel: 2 });
      for (const [x, y, rx] of [[46, -96, 9], [52, -82, 7], [22, -100, 7], [38, -76, 8]]) {
        // copa rala e rasgada, com barba de musgo pendurada
        const cx = side * x;
        for (let i = 0; i < 7; i++) b.tufts([[cx + (hash(i, x) - 0.5) * rx, y + (hash(x, i) - 0.5) * 5]], (i / 7) * Math.PI * 2, rx, M.moss, x + i, 2.6);
        for (let i = 0; i < 3; i++) b.T([[cx - 5 + i * 5, y], [cx - 4 + i * 5, y + 7 + hash(i, y) * 9]], [1.4, 0.3], M.moss, { bevel: 1, seed: i });
      }
    }
  }, { motion: { sway: [0.02, 1.2, 0] } }),
  part('raizes', [-40, -12, 40, 22], [0, 0], 1, (b) => {
    for (const side of [-1, 1]) {
      b.T([[side * 9, -10], [side * 17, 2], [side * 16, 15]], [9, 7, 6], M.fur, { bevel: 7, seed: side + 4 });
      for (const [dx, t] of [[-10, 2.4], [2, 2.8], [18, 2]]) b.T([[side * 16, 11], [side * (18 + dx * 0.6), 16], [side * (16 + dx), 19]], [3.6, t, 0.6], M.fur, { bevel: 2, seed: dx });
    }
  }),
  part('braco-cipo', [8, -60, 62, 22], [18, -44], 2, (b) => {
    b.T([[18, -44], [36, -40], [42, -20]], [8, 6, 4.5], M.fur, { bevel: 6 });
    b.vine([[40, -22], [50, -8], [44, 4], [54, 16]], 3, 3.4);
    b.vine([[38, -26], [30, -10], [38, 2]], 8, 2.4);
  }, { motion: { sway: [0.06, 1.5, 1] } }),
  part('tronco', [-28, -66, 28, 8], [0, 2], 3, (b) => {
    b.P([[-21, -48], [-10, -62], [10, -62], [21, -48], [15, -22], [19, 2], [8, -4], [0, 6], [-8, -4], [-19, 2], [-15, -22]], M.fur, { bevel: 13 });
    for (const x of [-13, -6, 8, 14]) b.line([[x, -46], [x - 2, -32], [x + 1, -18], [x - 1, -4]], 0x1e1513);
    // o rosto é um oco na casca
    b.P([[-12, -50], [-2, -45], [2, -45], [12, -50], [9, -34], [4, -28], [0, -33], [-4, -28], [-9, -34]], M.black, { bevel: 4 });
    b.teeth([-8, -34], [8, -34], 5, 5, -Math.PI / 2, M.fur);
    for (const x of [-6, 6]) eye(b, x, -43, LIME, 2.4);
    // o oco do peito, onde pulsa o núcleo
    b.E(0, 0, 10, 12, M.black, { bevel: 4 });
    for (const [x, y, rx, ry] of [[-18, -48, 11, 7], [17, -46, 10, 7], [-6, -61, 8, 4]]) b.E(x, y, rx, ry, M.moss, { bevel: 5, seed: x });
    b.tufts([[-22, -44], [-16, -42], [-10, -43], [15, -41], [22, -43]], Math.PI / 2, 14, M.moss, 5, 2.4);
    b.vine([[-14, -18], [-4, -12], [13, -16]], 11, 2);
  }, { motion: { breathe: [0.02, 1.1, 0] } }),
  core(LIME, 7, 4),
  part('braco-tora', [-62, -60, -8, 22], [-18, -44], 6, (b) => {
    b.T([[-18, -44], [-34, -36], [-40, -18]], [8, 7, 6], M.fur, { bevel: 6, seed: 9 });
    b.T([[-40, -20], [-46, 10]], [9, 14], M.fur, { bevel: 9, seed: 12 });
    b.E(-46, 11, 14, 8, M.bone, { bevel: 4 });
    for (const r of [9, 5]) for (let i = 0; i < 24; i++) b.dot(-46 + Math.cos(i / 3.8) * r, 11 + Math.sin(i / 3.8) * r * 0.5, 0x4a3a2a);
    b.crystals(-48, -10, Math.PI + 0.3, 3, 14, M.moss, 6);
    b.E(-38, -36, 9, 6, M.moss, { bevel: 4 });
  }, { role: 'weapon', motion: { sway: [0.04, 1.3, 0] } }),
]);

// ---------- Ancestral: um colosso velho, halo partido, três máscaras e quatro braços ----------
const ancestralArm = (id, side, [ex, ey], [hx, hy], z, mat, phase) => part(id, side < 0 ? [-66, ey - 14, -8, hy + 18] : [8, ey - 14, 66, hy + 18], [side * 14, -44], z, (b) => {
  b.T([[side * 14, -44], [side * ex, ey], [side * hx, hy]], [7, 4.4, 3], mat, { bevel: 5, seed: phase });
  b.E(side * ex, ey, 4, 4, M.bone, { bevel: 3 });
  b.E(side * hx, hy, 5, 4, M.pale, { bevel: 3 });
  for (const d of [-7, -2, 3, 8]) b.T([[side * hx, hy], [side * hx + d, hy + 8], [side * hx + d * 1.2, hy + 15]], [2, 1.2, 0.2], M.bone, { bevel: 1, seed: d });
}, { motion: { sway: [0.07, 1.4, phase] }, ...(id === 'garra' && { role: 'weapon' }) });

const mask = (b, x, y, r, tilt, eyes = RED) => {
  b.P([[x - r, y - r], [x, y - r * 1.4], [x + r, y - r], [x + r * 0.7, y + r * 0.6], [x + tilt, y + r * 1.5], [x - r * 0.7, y + r * 0.6]], M.porcelain, { bevel: r });
  for (const side of [-1, 1]) {
    b.E(x + side * r * 0.45, y - r * 0.15, r * 0.28, r * 0.2, M.black, { bevel: 1, shadow: false }, side * 0.35);
    b.dot(x + side * r * 0.45, y - r * 0.15, eyes);
    b.line([[x + side * r * 0.45, y + r * 0.1], [x + side * r * 0.5, y + r * 0.8]], 0x611522);
  }
  b.line([[x - r * 0.35, y + r * 0.8], [x, y + r * 0.65], [x + r * 0.35, y + r * 0.8]], 0x1a0e22);
};

const ancestral = creature(RED, [
  part('halo', [-46, -110, 46, -32], [0, -68], 0, (b) => {
    for (let i = 0; i < 22; i++) {
      if (i === 3 || i === 4 || i === 16) continue; // quebrado
      const [a, z] = [(i / 22) * Math.PI * 2, ((i + 0.8) / 22) * Math.PI * 2];
      b.T([[Math.cos(a) * 34, -70 + Math.sin(a) * 30], [Math.cos(z) * 34, -70 + Math.sin(z) * 30]], [2.6, 2.6], M.gold, { bevel: 2, seed: i });
      if (i % 3 === 0) b.T([[Math.cos(a) * 35, -70 + Math.sin(a) * 31], [Math.cos(a) * 45, -70 + Math.sin(a) * 39]], [2.2, 0.2], M.gold, { bevel: 2, seed: i });
    }
  }, { motion: { sway: [0.06, 0.7, 0] } }),
  ancestralArm('braco-alto', 1, [42, -62], [52, -34], 1, M.black, 2),
  ancestralArm('braco-alto-2', -1, [42, -62], [52, -34], 1, M.black, 3.4),
  part('manto', [-42, -52, 42, 24], [0, -40], 2, (b) => {
    b.P([[-18, -50], [18, -50], [28, -16], [36, 10], [-36, 10], [-28, -16]], M.black, { bevel: 16 });
    // a barra se desfaz em tentáculos
    for (let i = -3; i <= 3; i++) b.T([[i * 9, -4], [i * 11 + (i % 2 ? 4 : -4), 10], [i * 12, 20 - Math.abs(i)]], [6, 3, 0.5], i % 2 ? M.corrupt : M.black, { bevel: 4, seed: i + 5 });
    b.T([[-14, -46], [-8, -20], [-16, 8]], [3.4, 2.4, 1], M.gold, { bevel: 2 });
    b.T([[14, -46], [8, -20], [16, 8]], [3.4, 2.4, 1], M.gold, { bevel: 2 });
    b.E(0, 0, 10, 12, M.black, { bevel: 4 });
    b.crack(-24, -14, 1.2, 20, RED, 3);
    b.crack(22, -20, 1.9, 24, RED, 7);
  }, { motion: { breathe: [0.025, 1.3, 0], sway: [0.015, 0.9, 0] } }),
  core(RED, 7, 3),
  part('ombros', [-32, -62, 32, -28], [0, -44], 4, (b) => {
    for (const side of [-1, 1]) {
      b.E(side * 17, -46, 13, 9, M.corrupt, { bevel: 8, seed: side });
      b.crystals(side * 24, -50, -Math.PI / 2 + side * 0.7, 3, 12, M.corrupt, side + 4);
      mask(b, side * 18, -43, 5, side, VIOLET);
    }
  }, { motion: { breathe: [0.03, 1.3, 1] } }),
  ancestralArm('braco-baixo', 1, [44, -22], [34, 0], 5, M.corrupt, 1),
  ancestralArm('garra', -1, [44, -22], [34, 0], 5, M.corrupt, 0),
  part('cabeca', [-32, -100, 32, -42], [0, -52], 7, (b) => {
    for (const side of [-1, 1]) {
      b.T([[side * 8, -70], [side * 22, -74], [side * 28, -86], [side * 22, -97]], [6, 4.6, 3, 0.4], M.bone, { bevel: 4, seed: side });
      for (const k of [0, 1, 2]) b.line([[side * (13 + k * 6), -77 - k * 5], [side * (18 + k * 5), -70 - k * 5]], 0x4a3a2a);
    }
    b.E(0, -64, 13, 15, M.black, { bevel: 10 });
    mask(b, 0, -66, 9, 0);
    eye(b, 0, -77, RED, 1.8);
  }, { role: 'head', motion: { bob: [2, 1.1, 0] } }),
]);

// ---------- Interior: o contorno do próprio herói, rachado por dentro, sem rosto além dos olhos ----------
const interior = creature(ICE, [
  part('fumaca', [-26, -52, 26, 20], [0, 16], 0, (b) => {
    for (const [x, y, s] of [[-12, -20, -1], [12, -24, 1], [-8, -40, -1], [10, -6, 1]]) {
      b.T([[x, y], [x + s * 6, y - 4], [x + s * 3, y - 9], [x + s * 7, y - 13]], [3, 2.4, 1.4, 0.3], M.black, { bevel: 2, seed: x });
      b.E(x + s * 10, y - 18, 1.6, 2, M.black, { bevel: 1 });
    }
  }, { motion: { sway: [0.08, 1.8, 0] } }),
  part('pernas', [-16, -2, 16, 20], [0, 2], 1, (b) => {
    for (const side of [-1, 1]) {
      b.T([[side * 4, 0], [side * 6, 9], [side * 7, 16]], [4.4, 3.4, 3], M.black, { bevel: 4, seed: side });
      b.E(side * 8, 17, 4.4, 2.2, M.black, { bevel: 2 });
    }
  }),
  part('braco-tras', [4, -24, 22, 14], [9, -18], 1, (b) => {
    b.T([[9, -19], [15, -6], [16, 8]], [3.6, 3, 2], M.black, { bevel: 3 });
  }, { motion: { sway: [0.06, 1.6, 1.4] } }),
  part('tronco', [-16, -28, 16, 8], [0, 4], 2, (b) => {
    b.P([[-13, -22], [13, -22], [9, -4], [10, 6], [-10, 6], [-9, -4]], M.navy, { bevel: 9 });
    b.P([[-5, -22], [0, -12], [5, -22]], M.black, { bevel: 2 });
    b.crack(-6, -18, 1.3, 20, ICE, 2);
    b.crack(7, -14, 2.0, 14, ICE, 6);
  }, { motion: { breathe: [0.03, 1.9, 0] } }),
  core(ICE, 5, 3),
  part('braco', [-26, -24, -4, 18], [-9, -18], 4, (b) => {
    b.T([[-9, -19], [-16, -6], [-18, 6]], [3.6, 3, 2.2], M.navy, { bevel: 3 });
    // a mão virou lâmina
    b.P([[-20, 4], [-15, 6], [-24, 17], [-22, 9]], M.steel, { bevel: 2 });
  }, { role: 'weapon', motion: { sway: [0.06, 1.9, 0] } }),
  part('cabeca', [-16, -48, 16, -18], [0, -22], 5, (b) => {
    b.E(0, -31, 9, 10, M.black, { bevel: 7 });
    b.E(0, -37, 11, 6, M.black, { bevel: 5 });
    for (let i = 0; i < 6; i++) {
      const x = -10 + i * 4;
      b.P([[x - 2, -37], [x + 3, -38], [x + (hash(i, 3) - 0.3) * 4, -29 + (i % 2) * 3]], M.black, { bevel: 2, seed: i });
    }
    b.tufts([[-7, -40], [0, -42], [7, -40]], -Math.PI / 2, 7, M.black, 4, 3);
    for (const x of [-4, 4]) eye(b, x, -30, ICE, 1.6);
  }, { role: 'head', motion: { bob: [1.6, 1.9, 0.6] } }),
]);

export const FOE_ART = { errante, treino, densa, carapaca, espreitadora, sentinela, ancestral, interior };
