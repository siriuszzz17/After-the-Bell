// A figura de cada golpe de chefe (dados puros, motor de sculpt.js). Medidas já em pixels de tela.
// `form`: 'shot' projétil · 'spin' projétil que gira · 'aim' projétil que aponta para onde vai · 'wave' onda no chão ·
// 'column' sobe do chão · 'band' esticado na área · 'body' coisa que atravessa · 'jaws' duas metades que fecham ·
// 'ring' gomo repetido em volta do anel · 'pull' centro que puxa. `tint` é a cor do aviso.
import { chain, crack, crystals, dot, ellipse, form, hash, line, MATERIALS as M, poly, studs, teeth, tube, tufts } from './sculpt.js';

const art = (w, h, shape, tint, paint) => ({ w, h, form: shape, tint, paint });
const orb = (s, x, y, r, mat, o = {}) => form(s, ellipse(x, y, r, r), mat, { bevel: r, lift: 0.1, ...o });
const speck = (s, n, colors, seed = 1) => {
  for (let i = 0; i < n; i++) dot(s, hash(i, seed) * s.w, hash(seed, i) * s.h, colors[i % colors.length], true);
};
const teethColumn = (s, x, from, to, n, len, dir, mat = M.bone) => teeth(s, [x, from], [x, to], n, len, dir, mat);

export const ATTACK_ART = {
  // ---------- enfermeira ----------
  syringe: art(46, 16, 'aim', 0x8cff5a, (s) => {
    form(s, tube([[14, 8], [34, 8]], [5, 5]), M.steel, { bevel: 5 });
    form(s, tube([[17, 8], [30, 8]], [3, 3]), M.liquid, { bevel: 3, lift: 0.25, shadow: false });
    for (let i = 0; i < 4; i++) line(s, [[18 + i * 4, 4], [18 + i * 4, 7]], 0x0a0612, 1);
    form(s, tube([[34, 8], [45, 8]], [1.4, 0.4]), M.porcelain, { bevel: 1 });
    form(s, tube([[4, 8], [14, 8]], [1.4, 1.4]), M.iron, { bevel: 1 });
    form(s, tube([[3, 3], [3, 13]], [1.8, 1.8]), M.iron, { bevel: 2 });
    dot(s, 45, 8, 0xc4ff9a);
  }),
  web: art(30, 30, 'spin', 0xdad7e8, (s) => {
    orb(s, 15, 15, 9, M.white, { lift: -0.05 });
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7;
      line(s, [[15, 15], [15 + Math.cos(a) * 14, 15 + Math.sin(a) * 14]], 0xeae6e0);
      line(s, [[15 + Math.cos(a) * 10, 15 + Math.sin(a) * 10], [15 + Math.cos(a + 0.7) * 10, 15 + Math.sin(a + 0.7) * 10]], 0xaaa3a6);
    }
  }),
  webpatch: art(100, 14, 'band', 0xdad7e8, (s) => {
    for (let i = 0; i < 15; i++) line(s, [[hash(i, 1) * 100, 13], [hash(i, 2) * 100, 2 + hash(i, 3) * 6]], i % 2 ? 0xdad7e8 : 0x89849f);
    for (const y of [6, 9, 12]) for (let x = 2; x < 96; x += 8) line(s, [[x, y], [x + 4, y + 2], [x + 8, y]], 0xcfc8c6);
    for (let i = 0; i < 6; i++) orb(s, 8 + i * 17, 11, 2.5, M.white);
  }),
  drip: art(12, 20, 'shot', 0x66dc5c, (s) => {
    form(s, poly([[6, 0], [9, 9], [11, 14], [8, 19], [4, 19], [1, 14], [3, 9]]), M.liquid, { bevel: 5, lift: 0.15 });
    dot(s, 4, 13, 0xffffff);
  }),
  acid: art(46, 14, 'band', 0x66dc5c, (s) => {
    form(s, ellipse(23, 11, 22, 4), M.liquid, { bevel: 4 });
    for (let i = 0; i < 6; i++) orb(s, 6 + i * 7, 9 - hash(i, 4) * 6, 1.5 + hash(i, 5) * 2, M.liquid, { lift: 0.25 });
  }),
  spiderling: art(30, 22, 'shot', 0xb83c46, (s) => {
    for (let i = 0; i < 4; i++) {
      const x = 7 + i * 5;
      const dir = i < 2 ? -1 : 1;
      form(s, tube([[x, 12], [x + dir * 6, 4 + (i % 2) * 3], [x + dir * 8, 21]], [1.6, 0.5]), M.chitin, { bevel: 2 });
    }
    form(s, ellipse(17, 12, 8, 7), M.pale, { bevel: 6, lift: -0.1 });
    crack(s, 17, 10, 1.4, 8, M.red.ramp[3], 2);
    orb(s, 9, 13, 5, M.chitin);
    for (const [x, y] of [[6, 11], [9, 10], [7, 14]]) dot(s, x, y, 0xff5a6a);
  }),
  leg: art(34, 120, 'column', 0xb05a8a, (s) => {
    form(s, tube([[17, 122], [8, 72], [24, 46]], [10, 7]), M.chitin, { bevel: 8, seed: 3 });
    form(s, tube([[24, 46], [15, 22], [17, 1]], [7, 0.6]), M.corrupt, { bevel: 5, seed: 4, lift: 0.1 });
    orb(s, 24, 46, 8, M.bone);
    orb(s, 8, 72, 7, M.bone);
    tufts(s, [[20, 36], [14, 58], [10, 80], [12, 92], [20, 26]], -0.4, 9, M.chitin, 6, 1.4);
    for (let i = 0; i < 3; i++) crack(s, 13, 92 - i * 26, -1.3, 14, M.red.ramp[3], i + 3);
  }),

  // ---------- condutor ----------
  claw: art(44, 44, 'aim', 0xeadfbc, (s) => {
    for (const [dy, len] of [[-12, 34], [0, 42], [12, 34]]) {
      form(s, tube([[2, 22 + dy * 1.5], [len * 0.55, 22 + dy], [len, 22 + dy * 0.45]], [0.5, 4.2]), M.bone, { bevel: 4, seed: dy + 20 });
      line(s, [[6, 22 + dy * 1.4], [len - 4, 22 + dy * 0.5]], 0xffffff);
    }
  }),
  lantern: art(32, 40, 'spin', 0xffa02e, (s) => {
    chain(s, [16, 0], [16, 9], M.iron, 3);
    form(s, poly([[8, 9], [24, 9], [28, 34], [4, 34]]), M.iron, { bevel: 4 });
    orb(s, 16, 22, 8, M.gold, { lift: 0.35 });
    for (const x of [9, 16, 23]) line(s, [[x, 11], [x, 33]], 0x1c1b24, 2);
    form(s, poly([[3, 34], [29, 34], [27, 39], [5, 39]]), M.iron, { bevel: 2 });
    dot(s, 14, 20, 0xffffff);
    crack(s, 10, 14, 1.1, 18, 0xffe08a, 4);
  }),
  coal: art(22, 22, 'spin', 0xffa02e, (s) => {
    form(s, poly([[4, 6], [12, 1], [20, 8], [19, 17], [9, 21], [2, 14]]), M.black, { bevel: 7, lift: 0.14 });
    crack(s, 6, 8, 0.6, 14, 0xffa02e, 3);
    crack(s, 14, 5, 2, 12, 0xffd84a, 8);
  }),
  fire: art(56, 30, 'band', 0xffa02e, (s) => {
    for (let i = 0; i < 9; i++) {
      const x = 4 + i * 6;
      const h = 12 + hash(i, 7) * 18;
      form(s, poly([[x - 6, 30], [x - 2, 30 - h * 0.6], [x + 2, 30 - h], [x + 2, 30 - h * 0.55], [x + 7, 30]]), M.redfur, { bevel: 4, seed: i, lift: 0.3 });
      form(s, poly([[x - 3, 30], [x + 1, 30 - h * 0.45], [x + 4, 30]]), M.gold, { bevel: 3, lift: 0.4, outline: false, shadow: false });
    }
  }),
  train: art(260, 46, 'body', 0x9ffff0, (s) => {
    for (const [x, w] of [[92, 80], [178, 80]]) {
      form(s, poly([[x, 6], [x + w, 6], [x + w, 38], [x, 38]]), M.scale, { bevel: 7, seed: x });
      for (let i = 0; i < 4; i++) {
        form(s, poly([[x + 6 + i * 18, 12], [x + 18 + i * 18, 12], [x + 18 + i * 18, 25], [x + 6 + i * 18, 25]]), M.black, { bevel: 2 });
        // rostos nas janelas
        if (hash(i, x) < 0.75) {
          orb(s, x + 12 + i * 18, 19, 4.5, M.porcelain);
          dot(s, x + 10 + i * 18, 18, 0x07040c);
          dot(s, x + 13 + i * 18, 18, 0x07040c);
          line(s, [[x + 11 + i * 18, 21], [x + 12 + i * 18, 23]], 0x07040c, 2);
        }
      }
      crack(s, x + 20, 30, 0.2, 40, 0x9ffff0, x);
      form(s, tube([[x - 6, 30], [x + 2, 30]], [2, 2]), M.iron, { bevel: 2 });
    }
    // a locomotiva, de frente para a esquerda
    form(s, poly([[14, 14], [34, 4], [88, 4], [88, 38], [10, 38]]), M.iron, { bevel: 14, seed: 2 });
    form(s, poly([[2, 40], [20, 24], [24, 40]]), M.steel, { bevel: 3 });
    for (let i = 0; i < 3; i++) line(s, [[6 + i * 5, 39], [20, 26 + i * 4]], 0x0d0c12, 1);
    orb(s, 20, 19, 8, M.gold, { lift: 0.35 });
    orb(s, 20, 19, 4, M.porcelain, { lift: 0.3 });
    form(s, poly([[40, 4], [44, -2], [56, -2], [54, 4]]), M.black, { bevel: 3 });
    teeth(s, [26, 30], [60, 30], 7, 8, Math.PI / 2);
    studs(s, Array.from({ length: 8 }, (_, i) => [34 + i * 7, 8]), M.gold, 1.6);
    for (let i = 0; i < 9; i++) orb(s, 20 + i * 29, 39, 6.5, M.black, { lift: 0.2 });
    for (let i = 0; i < 9; i++) orb(s, 20 + i * 29, 39, 2, M.gold);
  }),
  steam: art(30, 30, 'ring', 0xdce1ea, (s) => {
    for (const [x, y, r] of [[15, 15, 10], [8, 18, 6], [22, 11, 7], [20, 21, 5]]) orb(s, x, y, r, M.white, { seed: x, outline: false, lift: -0.08 });
    speck(s, 40, [0x60677e, 0xfbfdff], 3);
  }),

  // ---------- afogada ----------
  tide: art(160, 80, 'band', 0x66bcae, (s) => {
    form(s, poly([[-4, 12], [20, 4], [40, 11], [60, 3], [80, 12], [100, 4], [120, 11], [140, 3], [164, 12], [164, 84], [-4, 84]]), M.scale, { bevel: 6, seed: 5 });
    for (let i = 0; i < 8; i++) line(s, [[i * 20 + 2, 8], [i * 20 + 9, 5], [i * 20 + 15, 10]], 0x8ff0e0, 2, true);
    // mãos de afogados na água
    for (const x of [34, 112]) {
      form(s, tube([[x, 60], [x + 3, 30]], [4, 3]), M.pale, { bevel: 3, lift: -0.2 });
      for (let i = 0; i < 4; i++) form(s, tube([[x + 3, 30], [x - 3 + i * 4, 18 + (i % 2) * 3]], [1.6, 0.4]), M.pale, { bevel: 1, lift: -0.2 });
    }
  }),
  bubble: art(30, 30, 'shot', 0x9ffff0, (s) => {
    form(s, ellipse(15, 15, 13, 13), M.liquid, { bevel: 4 });
    form(s, ellipse(15, 15, 10, 10), M.scale, { bevel: 10, lift: -0.2, shadow: false, outline: false });
    // um rosto preso lá dentro
    orb(s, 15, 16, 5.5, M.pale, { lift: -0.1 });
    for (const x of [13, 17]) orb(s, x, 15, 1.2, M.black);
    orb(s, 15, 19, 1.5, M.black);
    line(s, [[7, 9], [10, 6]], 0xfbfdff, 2);
  }),
  lure: art(36, 36, 'pull', 0x9ffff0, (s) => {
    orb(s, 18, 18, 13, M.liquid, { lift: 0.3 });
    orb(s, 18, 18, 6, M.white, { lift: 0.3, outline: false });
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785;
      line(s, [[18 + Math.cos(a) * 14, 18 + Math.sin(a) * 14], [18 + Math.cos(a) * 17, 18 + Math.sin(a) * 17]], 0x9ffff0);
    }
  }),
  jaws: art(110, 70, 'jaws', 0x66bcae, (s) => {
    form(s, poly([[2, 0], [108, 0], [104, 24], [88, 40], [55, 48], [22, 40], [6, 24]]), M.scale, { bevel: 18, seed: 6 });
    form(s, poly([[14, 18], [96, 18], [82, 38], [55, 44], [28, 38]]), M.flesh, { bevel: 8, seed: 7 });
    teeth(s, [8, 24], [52, 46], 6, 22, Math.PI / 2 - 0.2);
    teeth(s, [58, 46], [102, 24], 6, 22, Math.PI / 2 + 0.2);
    for (const x of [26, 84]) {
      orb(s, x, 10, 5, M.porcelain);
      orb(s, x, 10, 1.8, M.black);
    }
  }),
  tentacle: art(40, 170, 'column', 0x358a86, (s) => {
    form(s, tube([[20, 172], [10, 130], [28, 90], [14, 50], [24, 18], [34, 6], [30, 2]], [13, 1]), M.scale, { bevel: 9, seed: 8 });
    for (const [x, y, r] of [[18, 148, 5], [13, 126, 5], [22, 104, 4.4], [26, 86, 4], [18, 66, 3.6], [16, 46, 3], [22, 28, 2.4]]) {
      orb(s, x, y, r, M.pale);
      orb(s, x, y, r * 0.45, M.black);
    }
  }),
  fish: art(30, 18, 'aim', 0x66bcae, (s) => {
    form(s, poly([[1, 1], [10, 9], [1, 17]]), M.scale, { bevel: 2 });
    form(s, ellipse(17, 9, 11, 7), M.scale, { bevel: 6 });
    orb(s, 22, 7, 3, M.porcelain);
    dot(s, 23, 7, 0x07040c);
    form(s, poly([[22, 11], [29, 9], [28, 15]]), M.black, { bevel: 2 });
    teeth(s, [22, 11], [28, 10], 4, 4, Math.PI / 2);
  }),

  // ---------- sineiro ----------
  bell: art(38, 40, 'shot', 0xffc45a, (s) => {
    chain(s, [19, -2], [19, 6], M.iron, 3);
    form(s, poly([[13, 6], [25, 6], [30, 20], [32, 28], [37, 33], [1, 33], [6, 28], [8, 20]]), M.gold, { bevel: 12, seed: 3 });
    form(s, tube([[2, 33], [36, 33]], [2.6, 2.6]), M.gold, { bevel: 2 });
    orb(s, 19, 36, 3.5, M.iron);
    crack(s, 22, 10, 1.9, 24, 0x07040c, 5);
    for (const x of [14, 24]) orb(s, x, 20, 2.4, M.black);
    line(s, [[13, 27], [19, 29], [25, 27]], 0x07040c, 2);
  }),
  'toll-burst': art(120, 34, 'band', 0xffc45a, (s) => {
    for (let r = 0; r < 3; r++) {
      const w = 58 - r * 18;
      line(s, Array.from({ length: 13 }, (_, i) => [60 - Math.cos((i / 12) * Math.PI) * w, 33 - Math.sin((i / 12) * Math.PI) * (30 - r * 8)]), [0xdcab3a, 0xffe08a, 0xfffdf6][r], 3 - r);
    }
    for (let i = 0; i < 14; i++) line(s, [[60 + (hash(i, 1) - 0.5) * 90, 32], [60 + (hash(i, 1) - 0.5) * 118, 14 + hash(i, 2) * 14]], 0xffc45a);
  }),
  toll: art(24, 24, 'ring', 0xffc45a, (s) => {
    form(s, poly([[3, 4], [13, 1], [23, 12], [13, 23], [3, 20], [12, 12]]), M.gold, { bevel: 4 });
    line(s, [[5, 5], [13, 3], [20, 12]], 0xfffdf6);
  }),
  shock: art(40, 44, 'wave', 0xffc45a, (s) => {
    for (const [x, h] of [[8, 24], [19, 42], [31, 30]]) form(s, poly([[x - 8, 44], [x - 1, 44 - h], [x + 9, 44]]), M.stone, { bevel: 6, seed: x });
    crack(s, 19, 6, 1.6, 36, 0xffe08a, 3);
  }),
  greatsword: art(320, 36, 'band', 0xe4eefa, (s) => {
    form(s, poly([[0, 18], [40, 5], [268, 8], [272, 28], [40, 31]]), M.steel, { bevel: 12, seed: 4 });
    line(s, [[30, 18], [266, 18]], 0x2a3346, 3);
    for (let i = 0; i < 9; i++) crack(s, 36 + i * 26, 12 + (i % 2) * 12, 0.3, 18, 0xffe08a, i + 2);
    form(s, tube([[272, 2], [272, 34]], [4, 4]), M.gold, { bevel: 4 });
    form(s, tube([[276, 18], [304, 18]], [5, 5]), M.black, { bevel: 4 });
    orb(s, 310, 18, 8, M.gold);
    orb(s, 310, 18, 3, M.red);
  }),
  chain: art(20, 408, 'column', 0x9a94a0, (s) => {
    chain(s, [10, 0], [10, 384], M.iron, 9);
    form(s, poly([[10, 408], [2, 384], [8, 388], [10, 380], [12, 388], [18, 384]]), M.steel, { bevel: 5 });
    speck(s, 120, [0x681218, 0x400a10], 9);
  }),

  // ---------- zack ----------
  fang: art(30, 20, 'aim', 0xcc5528, (s) => {
    for (const [y, c] of [[4, 2], [16, -2]]) form(s, tube([[2, y], [16, y + c], [29, y + c * 4]], [4.4, 0.5]), M.bone, { bevel: 4, seed: y });
    crack(s, 3, 10, 0, 18, 0xc47aff, 4);
  }),
  rend: art(36, 54, 'aim', 0xcc5528, (s) => {
    for (let i = 0; i < 3; i++) {
      const x = i * 9;
      form(s, tube([[x + 2, 3], [x + 16, 16], [x + 18, 27], [x + 16, 38], [x + 2, 51]], [0.4, 3.6, 4.2, 3.6, 0.4]), M.redfur, { bevel: 4, seed: i, lift: 0.25 });
    }
    line(s, [[20, 6], [34, 27], [20, 48]], 0xffd0b0);
  }),
  howl: art(22, 22, 'ring', 0xf08a44, (s) => {
    form(s, poly([[3, 2], [12, 2], [21, 11], [12, 20], [3, 20], [11, 11]]), M.redfur, { bevel: 4, lift: 0.2 });
    line(s, [[5, 3], [15, 11], [5, 19]], 0xf8d3b0);
  }),
  spikewave: art(40, 40, 'wave', 0xc47aff, (s) => crystals(s, 20, 40, -Math.PI / 2, 4, 36, M.corrupt, 7)),
  crystal: art(34, 140, 'column', 0xc47aff, (s) => {
    crystals(s, 17, 140, -Math.PI / 2, 1, 136, M.corrupt, 2);
    crystals(s, 12, 140, -1.9, 2, 80, M.corrupt, 5);
    crystals(s, 23, 140, -1.25, 2, 70, M.corrupt, 9);
    crack(s, 17, 130, -1.57, 100, 0xe8c4ff, 3);
  }),

  // ---------- nobilis ----------
  feather: art(34, 14, 'aim', 0xc3a0f0, (s) => {
    form(s, poly([[1, 7], [10, 2], [24, 3], [33, 7], [24, 11], [10, 12]]), M.navy, { bevel: 4, lift: 0.15 });
    for (let x = 6; x < 26; x += 3) line(s, [[x + 3, 7], [x, 3]], 0x0c0f20), line(s, [[x + 3, 7], [x, 11]], 0x0c0f20);
    line(s, [[1, 7], [33, 7]], 0xdcab3a);
  }),
  featherpatch: art(30, 18, 'band', 0xc3a0f0, (s) => {
    for (const [x, tip] of [[5, -2], [14, 2], [23, -1]]) {
      form(s, poly([[x + 1, 18], [x - 3, 8], [x + tip + 2, 0], [x + 5, 9]]), M.navy, { bevel: 3, lift: 0.2 });
      line(s, [[x + 1, 18], [x + tip + 2, 1]], 0xdcab3a);
    }
  }),
  crow: art(40, 28, 'aim', 0x7a5ab0, (s) => {
    form(s, poly([[14, 14], [4, 0], [22, 6], [26, 13]]), M.black, { bevel: 4, lift: 0.14 });
    form(s, poly([[14, 14], [2, 27], [20, 22], [26, 15]]), M.black, { bevel: 4 });
    form(s, poly([[1, 10], [14, 12], [1, 18], [6, 14]]), M.black, { bevel: 3 });
    form(s, ellipse(20, 14, 10, 6), M.navy, { bevel: 5, lift: 0.1 });
    orb(s, 29, 13, 5, M.black, { lift: 0.2 });
    form(s, poly([[32, 11], [39, 15], [32, 16]]), M.bone, { bevel: 2 });
    orb(s, 30, 12, 1.8, M.gold, { lift: 0.4 });
    for (let i = 0; i < 4; i++) line(s, [[20 - i * 4, 12], [12 - i * 2, 3 + i]], 0x3c3458);
  }),
  pillar: art(44, 250, 'column', 0xffc45a, (s) => {
    form(s, poly([[14, 250], [30, 250], [27, 14], [22, 2], [17, 14]]), M.gold, { bevel: 7, seed: 3, lift: 0.1 });
    for (let y = 30; y < 240; y += 26) {
      form(s, tube([[8, y + 8], [22, y], [36, y + 8]], [2, 2]), M.gold, { bevel: 2 });
      orb(s, 22, y + 10, 3, M.corrupt, { lift: 0.3 });
    }
    line(s, [[22, 8], [22, 250]], 0xfffdf6, 2);
  }),
  caneslash: art(160, 48, 'band', 0xffc45a, (s) => {
    form(s, poly([[0, 34], [40, 8], [110, 2], [160, 18], [108, 16], [52, 24]]), M.gold, { bevel: 6, lift: 0.3 });
    form(s, poly([[20, 44], [70, 30], [130, 30], [156, 40], [118, 40], [72, 42]]), M.wine, { bevel: 4, lift: 0.2 });
    line(s, [[4, 32], [50, 10], [112, 5], [156, 17]], 0xfffdf6, 2);
  }),
  moon: art(60, 60, 'spin', 0xfff0c0, (s) => {
    orb(s, 30, 30, 27, M.porcelain, { bevel: 22, seed: 4 });
    for (const [x, y, r] of [[18, 16, 5], [44, 20, 3.5], [38, 46, 6], [16, 40, 3]]) form(s, ellipse(x, y, r, r), M.pale, { bevel: 3, lift: -0.2 });
    // a lua sorri como a máscara
    for (const x of [21, 39]) form(s, poly([[x - 6, 27], [x, 22], [x + 6, 27], [x, 30]]), M.black, { bevel: 2 });
    line(s, [[15, 36], [22, 43], [30, 45], [38, 43], [45, 36]], M.red.ramp[2], 3);
    crack(s, 34, 6, 1.9, 26, 0x4a4650, 6);
  }),
  moonburst: art(190, 40, 'band', 0xfff0c0, (s) => {
    for (let i = 0; i < 17; i++) {
      const x = 6 + i * 11;
      const h = 38 - Math.abs(i - 8) * 3.4;
      form(s, poly([[x - 7, 40], [x, 40 - h], [x + 7, 40]]), M.porcelain, { bevel: 5, seed: i, lift: 0.1 });
    }
  }),
  'eyebeam': art(320, 24, 'band', 0xe06a66, (s) => {
    form(s, tube([[0, 12], [320, 12]], [8, 8]), M.corrupt, { bevel: 8, lift: 0.3, outline: false });
    form(s, tube([[0, 12], [320, 12]], [3, 3]), M.porcelain, { bevel: 3, lift: 0.3, outline: false, shadow: false });
    for (let x = 30; x < 320; x += 70) {
      form(s, ellipse(x, 12, 15, 10), M.porcelain, { bevel: 8 });
      orb(s, x, 12, 6, M.red, { lift: 0.3 });
      form(s, ellipse(x, 12, 1.8, 6), M.black, { bevel: 1 });
    }
  }),
  hand: art(92, 150, 'column', 0x9a5cc4, (s) => {
    form(s, tube([[46, 152], [42, 100]], [20, 15]), M.black, { bevel: 14, seed: 2, lift: 0.18 });
    form(s, ellipse(44, 88, 26, 24), M.corrupt, { bevel: 18, seed: 3 });
    for (const [knuckle, tip, claw] of [[[22, 62], [8, 34], [6, 14]], [[36, 50], [32, 20], [36, 1]], [[52, 50], [58, 22], [54, 3]], [[66, 62], [80, 40], [80, 20]]]) {
      form(s, tube([[44, 86], knuckle, tip], [9, 5]), M.corrupt, { bevel: 7, seed: knuckle[0] });
      orb(s, knuckle[0], knuckle[1], 7, M.bone);
      form(s, tube([tip, claw], [4.5, 0.4]), M.bone, { bevel: 4 });
    }
    form(s, tube([[60, 92], [84, 78], [86, 60]], [8, 2]), M.corrupt, { bevel: 6 });
    orb(s, 44, 90, 11, M.porcelain);
    form(s, ellipse(44, 90, 3, 10), M.black, { bevel: 2 });
    for (let i = 0; i < 6; i++) crack(s, 44, 90, i * 1.05, 34, 0xc47aff, i + 4);
  }),
  antler: art(38, 170, 'column', 0xeadfbc, (s) => {
    form(s, tube([[19, 172], [14, 110], [22, 60], [18, 2]], [9, 0.8]), M.bone, { bevel: 7, seed: 5 });
    for (const [from, to] of [[[15, 116], [3, 80]], [[20, 90], [36, 56]], [[21, 56], [8, 30]], [[20, 36], [31, 16]]]) form(s, tube([from, to], [4, 0.5]), M.bone, { bevel: 4, seed: from[1] });
    for (let i = 0; i < 3; i++) crack(s, 17, 160 - i * 40, -1.57, 30, 0xc47aff, i + 7);
  }),
  void: art(80, 80, 'pull', 0xc47aff, (s) => {
    orb(s, 40, 40, 30, M.corrupt, { bevel: 6 });
    form(s, ellipse(40, 40, 22, 22), M.black, { bevel: 22, lift: -0.3 });
    teeth(s, [22, 28], [58, 28], 8, 12, Math.PI / 2);
    teeth(s, [22, 52], [58, 52], 8, 12, -Math.PI / 2);
    for (let i = 0; i < 10; i++) {
      const a = i * 0.628;
      form(s, tube([[40 + Math.cos(a) * 28, 40 + Math.sin(a) * 28], [40 + Math.cos(a + 0.5) * 36, 40 + Math.sin(a + 0.5) * 36], [40 + Math.cos(a + 0.9) * 39, 40 + Math.sin(a + 0.9) * 39]], [4, 0.5]), M.corrupt, { bevel: 3, seed: i });
    }
  }),
  voidshard: art(18, 18, 'spin', 0xc47aff, (s) => {
    form(s, poly([[9, 0], [12, 7], [18, 9], [11, 12], [9, 18], [6, 11], [0, 9], [7, 6]]), M.corrupt, { bevel: 4, lift: 0.2 });
    orb(s, 9, 9, 2.5, M.porcelain);
  }),
  ribs: art(90, 130, 'body', 0xeadfbc, (s) => {
    form(s, tube([[6, 0], [10, 130]], [8, 8]), M.bone, { bevel: 7, seed: 2 });
    for (let i = 0; i < 6; i++) {
      const y = 10 + i * 21;
      form(s, tube([[8, y], [50, y - 8], [76, y + 2], [89, y + 16]], [7, 0.8]), M.bone, { bevel: 6, seed: i });
      form(s, tube([[10, y + 8], [30, y + 4]], [4, 1]), M.flesh, { bevel: 3 });
    }
  }),

  // ---------- reflexo ----------
  blade: art(46, 12, 'aim', 0xff4a5c, (s) => {
    form(s, poly([[10, 3], [34, 1], [45, 6], [34, 11], [10, 9]]), M.whitefur, { bevel: 4 });
    line(s, [[12, 6], [42, 6]], M.red.ramp[3], 2);
    form(s, tube([[10, 0], [10, 12]], [2, 2]), M.iron, { bevel: 2 });
    form(s, tube([[1, 6], [9, 6]], [2.4, 2.4]), M.black, { bevel: 2 });
  }),
  shard: art(16, 28, 'spin', 0xdad7e8, (s) => {
    form(s, poly([[7, 0], [15, 11], [9, 27], [1, 15]]), M.steel, { bevel: 5, lift: 0.2 });
    line(s, [[7, 2], [8, 25]], 0xfbfdff);
    orb(s, 7, 13, 2, M.red);
  }),
  shardpatch: art(34, 14, 'band', 0xdad7e8, (s) => {
    for (const [x, h] of [[5, 9], [13, 14], [22, 8], [29, 12]]) form(s, poly([[x - 4, 14], [x, 14 - h], [x + 4, 14]]), M.steel, { bevel: 3, seed: x, lift: 0.2 });
  }),
  mirrorslash: art(120, 50, 'band', 0xff6a7a, (s) => {
    form(s, poly([[0, 46], [46, 20], [120, 0], [74, 30]]), M.whitefur, { bevel: 5, lift: 0.2 });
    form(s, poly([[10, 6], [58, 22], [112, 46], [48, 30]]), M.red, { bevel: 4, lift: 0.25 });
    line(s, [[2, 45], [48, 22], [118, 1]], 0xffffff, 2);
  }),
  mirrorwave: art(36, 46, 'wave', 0xff6a7a, (s) => {
    for (const [x, h] of [[8, 28], [18, 46], [28, 32]]) form(s, poly([[x - 8, 46], [x - 2, 46 - h], [x + 8, 46]]), M.steel, { bevel: 5, seed: x, lift: 0.15 });
    crack(s, 18, 6, 1.6, 36, 0xff4a5c, 5);
  }),

  // ---------- as sombras ----------
  gloom: art(24, 18, 'aim', 0x9a5cc4, (s) => {
    form(s, tube([[1, 9], [10, 7], [17, 9]], [0.5, 6]), M.black, { bevel: 4, lift: 0.14 });
    orb(s, 16, 9, 7, M.corrupt);
    orb(s, 18, 8, 2.2, M.porcelain);
    for (const y of [3, 15]) line(s, [[14, y], [5, y + (y < 9 ? -1 : 1)]], 0x68348f);
  }),
  gloomsweep: art(160, 30, 'band', 0x9a5cc4, (s) => {
    form(s, poly([[0, 15], [30, 5], [70, 9], [110, 3], [160, 13], [120, 24], [80, 20], [36, 27]]), M.corrupt, { bevel: 9, seed: 3 });
    form(s, tube([[8, 15], [152, 14]], [3, 3]), M.black, { bevel: 3 });
    for (let x = 14; x < 150; x += 22) orb(s, x, 14 + (x % 3), 2, M.porcelain);
  }),
};
