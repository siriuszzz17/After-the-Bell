// A segunda camada dos chefes (dados puros): o que assusta quando se olha de perto. Cada entrada pinta por cima
// da parte de mesmo nome em bossArt.js, nas mesmas medidas de projeto. A arte sai no dobro da resolução, então
// linha de largura 1 é fio fino.
import { chain, crack, crystals, ellipse, form, hash, INK, line, MATERIALS as M, poly, studs, teeth, tube, tufts } from './sculpt.js';

const RED = 0xff4a5c;
const BLOOD = 0x7a0f18;
const BLOOD_LIGHT = 0xc23030;

const orb = (s, x, y, rx, ry, mat, o = {}) => form(s, ellipse(x, y, rx, ry), mat, { bevel: Math.min(rx, ry), ...o });
const hole = (s, x, y, rx, ry, angle = 0) => form(s, ellipse(x, y, rx, ry, angle), M.black, { bevel: 2, shadow: false, lift: -0.1 });

// olho molhado: branco doente, veias, íris, pupila em fenda e um ponto de luz
function eye(s, x, y, r, iris = M.red) {
  orb(s, x, y, r * 1.45, r * 1.25, M.black, { shadow: false });
  orb(s, x, y, r, r * 0.85, M.porcelain, { lift: -0.05 });
  for (let i = 0; i < 5; i++) {
    const a = i * 1.3 + hash(i, x) * 0.5;
    line(s, [[x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8], [x + Math.cos(a + 0.3) * r * 0.5, y + Math.sin(a + 0.3) * r * 0.4]], BLOOD_LIGHT, 1, true);
  }
  orb(s, x, y, r * 0.55, r * 0.55, iris, { lift: 0.3, shadow: false });
  hole(s, x, y, r * 0.16, r * 0.5);
  line(s, [[x - r * 0.35, y - r * 0.35], [x - r * 0.15, y - r * 0.45]], 0xffffff);
}

// escorre: um fio fino que termina em gota
function drip(s, x, y, length, mat = M.red) {
  const bend = (hash(x, y) - 0.5) * 3;
  form(s, tube([[x, y], [x + bend, y + length * 0.6], [x + bend * 0.6, y + length]], [1.1, 0.35]), mat, { bevel: 1, shadow: false, outline: false, lift: 0.1 });
  orb(s, x + bend * 0.6, y + length, 1.2, 1.7, mat, { shadow: false, lift: 0.3 });
}

// pontos de sutura atravessando um corte
function stitches(s, points, size = 3) {
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[i + 1];
    const len = Math.hypot(bx - ax, by - ay);
    const [ux, uy] = [(bx - ax) / len, (by - ay) / len];
    line(s, [[ax, ay], [bx, by]], BLOOD, 2, true);
    for (let d = 2; d < len; d += 4) {
      const [x, y] = [ax + ux * d, ay + uy * d];
      line(s, [[x - uy * size, y + ux * size], [x + uy * size, y - ux * size]], INK, 1, true);
      line(s, [[x - uy * size + 1, y + ux * size], [x - uy * size * 0.3 + 1, y + ux * size * 0.3]], 0xc4b48e, 1, true);
    }
  }
}

// veias finas que se abrem a partir de um ponto
function veins(s, x, y, count, length, color, seed = 1) {
  for (let i = 0; i < count; i++) {
    let [px, py] = [x, y];
    let a = (i / count) * Math.PI * 2 + hash(i, seed);
    for (let j = 0; j < length / 3; j++) {
      a += (hash(i, j, seed) - 0.5) * 1.1;
      const [nx, ny] = [px + Math.cos(a) * 3, py + Math.sin(a) * 3];
      line(s, [[px, py], [nx, ny]], color, 1, true);
      if (hash(j, i, seed) < 0.2) line(s, [[nx, ny], [nx + Math.cos(a + 1.2) * 5, ny + Math.sin(a + 1.2) * 5]], color, 1, true);
      [px, py] = [nx, ny];
    }
  }
}

// fios soltos de cabelo ou pelo, um pixel cada
function strands(s, x, y, spread, length, color, count, seed = 1) {
  for (let i = 0; i < count; i++) {
    const sx = x + (hash(i, seed) - 0.5) * spread;
    const bend = (hash(seed, i) - 0.5) * length * 0.35;
    const l = length * (0.5 + hash(i, seed, 2) * 0.6);
    line(s, [[sx, y + hash(i, seed, 3) * 4], [sx + bend * 0.4, y + l * 0.5], [sx + bend, y + l]], color);
  }
}

// rosto de alguém preso debaixo da pele, gritando
function trapped(s, x, y, r, mat) {
  orb(s, x, y, r, r * 1.3, mat, { lift: 0.06 });
  for (const side of [-1, 1]) hole(s, x + side * r * 0.42, y - r * 0.35, r * 0.27, r * 0.34, side * 0.4);
  orb(s, x, y - r * 0.05, r * 0.16, r * 0.35, mat, { lift: 0.14 });
  hole(s, x, y + r * 0.62, r * 0.3, r * 0.52);
  line(s, [[x - r * 0.7, y - r * 0.75], [x - r * 0.15, y - r * 0.55]], INK, 1, true);
  line(s, [[x + r * 0.7, y - r * 0.75], [x + r * 0.15, y - r * 0.55]], INK, 1, true);
}

// boca aberta: fundo escuro, gengiva e duas fileiras de agulhas
function maw(s, points, top, bottom, count, length) {
  form(s, poly(points), M.black, { bevel: 3, lift: -0.1 });
  for (const [from, to, dir] of [[top[0], top[1], Math.PI / 2], [bottom[0], bottom[1], -Math.PI / 2]]) {
    form(s, tube([from, to], [1.8, 1.8]), M.flesh, { bevel: 2, shadow: false });
    teeth(s, from, to, count, length, dir);
    teeth(s, [from[0] + 2, from[1]], [to[0] + 2, to[1]], count - 1, length * 0.55, dir, M.porcelain);
  }
}

export const HORROR = {
  enfermeira: {
    abdomen: (s) => {
      trapped(s, 54, 56, 9, M.pale);
      trapped(s, 86, 52, 7, M.pale);
      trapped(s, 70, 30, 6, M.pale);
      veins(s, 54, 56, 9, 24, M.corrupt.ramp[4], 3);
      veins(s, 86, 52, 7, 18, BLOOD_LIGHT, 8);
      form(s, poly([[62, 66], [78, 66], [72, 74], [78, 84], [62, 84], [68, 74]]), M.red, { bevel: 4, lift: 0.1 });
      for (let i = 0; i < 22; i++) orb(s, 30 + hash(i, 4) * 22, 66 + hash(4, i) * 18, 2, 2, M.porcelain, { lift: -0.2 });
      for (let i = 0; i < 6; i++) drip(s, 44 + i * 9, 82 + (i % 2) * 4, 8 + (i % 3) * 3, M.liquid);
    },
    torso: (s) => {
      stitches(s, [[32, 30], [40, 44], [34, 58]]);
      stitches(s, [[60, 58], [56, 72]]);
      veins(s, 45, 76, 8, 26, BLOOD_LIGHT, 5);
      for (const [x, y, l] of [[33, 70, 16], [56, 80, 14], [40, 86, 9], [62, 88, 8]]) drip(s, x, y, l);
      for (let i = 0; i < 30; i++) orb(s, 24 + hash(i, 7) * 44, 56 + hash(7, i) * 36, 0.8, 0.8, M.red, { shadow: false, outline: false });
    },
    cabeca: (s) => {
      // a boca rasgada até as orelhas, costurada e arrebentada
      maw(s, [[24, 45], [32, 50], [40, 48], [48, 50], [57, 44], [52, 58], [40, 64], [29, 57]], [[26, 48], [54, 48]], [[30, 59], [50, 59]], 9, 5);
      stitches(s, [[24, 45], [22, 36]], 2);
      stitches(s, [[57, 44], [58, 34]], 2);
      // olhos de aranha na testa
      for (const [x, y, r] of [[30, 29, 2.4], [37, 26, 1.8], [44, 25.5, 2], [51, 28, 2.6]]) eye(s, x, y, r);
      for (const [x, y, l] of [[31, 43, 9], [33, 42, 5], [48, 42, 11]]) drip(s, x, y, l, M.black);
      // quelíceras saindo dos cantos da boca
      for (const side of [-1, 1]) form(s, tube([[40 + side * 13, 52], [40 + side * 19, 64], [40 + side * 9, 74]], [3, 0.4]), M.chitin, { bevel: 3 });
      strands(s, 27, 22, 12, 46, M.black.ramp[2], 22, 3);
      strands(s, 55, 22, 10, 54, M.black.ramp[3], 20, 9);
      for (let i = 0; i < 3; i++) drip(s, 34 + i * 6, 61, 5 + i * 3);
    },
    'pernas-frente': (s) => {
      for (const [x, y] of [[42, 4], [66, 30], [150, 28], [172, 2]]) strands(s, x, y - 8, 16, 14, M.chitin.ramp[5], 12, x);
      for (const [x, y] of [[22, 112], [62, 116], [156, 116], [196, 110]]) {
        form(s, poly([[x - 3, y - 14], [x + 3, y - 14], [x, y + 3]]), M.bone, { bevel: 3 });
        drip(s, x, y - 18, 7);
      }
    },
    braco: (s) => {
      stitches(s, [[104, 34], [90, 54]], 3);
      for (let i = 0; i < 4; i++) form(s, tube([[68 + i * 5, 44 + i], [66 + i * 5, 54 + i]], [1.4, 1.4]), M.white, { bevel: 1, lift: -0.2 });
      drip(s, 3, 35, 16, M.liquid);
      drip(s, 40, 48, 12, M.liquid);
    },
  },

  condutor: {
    corpo: (s) => {
      // o limpa-trilhos do trem cravado no peito
      for (let i = 0; i < 6; i++) form(s, tube([[34 + i * 9, 92], [24 + i * 11, 128]], [2.6, 1.8]), M.iron, { bevel: 3, seed: i });
      form(s, tube([[32, 94], [84, 90]], [3.4, 3.4]), M.iron, { bevel: 3 });
      form(s, tube([[22, 128], [82, 126]], [3.4, 3.4]), M.iron, { bevel: 3 });
      studs(s, [[36, 93], [52, 92], [68, 91], [82, 90]], M.gold, 2);
      // a chaminé rasgando o lombo
      form(s, poly([[142, 34], [138, 8], [134, 2], [164, 2], [160, 10], [160, 36]]), M.iron, { bevel: 8, seed: 3 });
      form(s, ellipse(149, 4, 15, 3.5), M.black, { bevel: 2 });
      veins(s, 149, 36, 8, 24, BLOOD_LIGHT, 2);
      for (const [a, b] of [[[96, 70], [118, 100]], [[140, 62], [152, 92]]]) stitches(s, [a, b], 4);
      for (const [x, y] of [[104, 108], [126, 78]]) eye(s, x, y, 5, M.gold);
      for (let i = 0; i < 5; i++) drip(s, 62 + i * 8, 96, 14 + (i % 3) * 7);
    },
    cabeca: (s) => {
      maw(s, [[6, 66], [58, 62], [62, 84], [44, 98], [14, 92]], [[10, 69], [56, 65]], [[16, 90], [52, 92]], 8, 13);
      // bochecha arrancada
      form(s, poly([[54, 56], [68, 58], [72, 70], [58, 72]]), M.flesh, { bevel: 4 });
      teeth(s, [56, 60], [70, 62], 4, 7, Math.PI / 2);
      for (const [x, y, r] of [[68, 36, 4], [78, 44, 2.6], [40, 40, 2.8]]) eye(s, x, y, r, M.gold);
      stitches(s, [[60, 24], [74, 40], [88, 56]], 3.5);
      veins(s, 52, 44, 8, 18, INK, 6);
      for (const [x, l] of [[14, 18], [24, 10], [36, 24], [48, 14]]) drip(s, x, 90, l);
      for (const [x, l] of [[18, 12], [42, 16]]) drip(s, x, 74, l, M.pale);
    },
    'braco-frente': (s) => {
      for (let i = 0; i < 4; i++) {
        form(s, tube([[26 + i * 9, 108], [18 + i * 10, 118], [14 + i * 11, 126]], [3.4, 0.4]), M.bone, { bevel: 3, seed: i });
        drip(s, 15 + i * 11, 112, 9);
      }
      stitches(s, [[70, 36], [54, 70]], 5);
    },
    mandibula: (s) => {
      for (let i = 0; i < 5; i++) drip(s, 14 + i * 9, 24, 8 + (i % 2) * 7);
    },
  },

  afogada: {
    moca: (s) => {
      // o rosto de quem se afogou: órbitas fundas, a boca caída até o peito
      for (const [x, y] of [[41, 26], [53, 25]]) {
        hole(s, x, y, 4.4, 5.2);
        orb(s, x, y + 1, 1.1, 1.1, M.porcelain, { lift: 0.4, shadow: false });
        drip(s, x - 1, y + 5, 10, M.black);
      }
      hole(s, 47, 40, 4.4, 9);
      teeth(s, [44, 34], [50, 34], 4, 3, Math.PI / 2);
      teeth(s, [44, 47], [50, 47], 3, 3, -Math.PI / 2);
      veins(s, 47, 22, 9, 16, M.navy.ramp[4], 4);
      strands(s, 40, 14, 16, 58, M.black.ramp[2], 26, 7);
      strands(s, 58, 14, 14, 70, M.black.ramp[4], 24, 11);
      stitches(s, [[40, 52], [56, 62]], 2);
      for (let i = 0; i < 6; i++) drip(s, 36 + i * 5, 84 + (i % 2) * 5, 9, M.liquid);
    },
    peixe: (s) => {
      for (const [x, y, r] of [[60, 24, 4], [68, 34, 2.8], [57, 44, 2.2], [28, 30, 2.4], [74, 22, 2]]) eye(s, x, y, r, M.liquid);
      teeth(s, [22, 48], [100, 68], 16, 10, Math.PI / 2 + 0.2, M.porcelain);
      stitches(s, [[84, 16], [96, 40], [130, 56]], 4);
      for (let i = 0; i < 40; i++) orb(s, 90 + hash(i, 2) * 52, 56 + hash(2, i) * 22, 1.6 + hash(i, 5), 1.6 + hash(i, 5), M.bone, { lift: -0.2 });
      for (let i = 0; i < 8; i++) form(s, tube([[50 + i * 11, 72 + (i % 3) * 4], [48 + i * 11 + (i % 2) * 5, 96 + (i % 3) * 5]], [2.2, 0.5]), M.moss, { bevel: 2, seed: i, shadow: false });
      veins(s, 112, 50, 12, 30, BLOOD_LIGHT, 9);
    },
    mandibula: (s) => {
      // a mão de alguém que ainda tenta sair da boca
      form(s, tube([[78, 40], [58, 24], [52, 10]], [4.4, 2.6]), M.pale, { bevel: 4, lift: -0.1 });
      for (let i = 0; i < 4; i++) form(s, tube([[52, 10], [44 + i * 5, 0 + (i % 2) * 3]], [1.7, 0.4]), M.pale, { bevel: 2 });
      teeth(s, [10, 27], [96, 27], 17, 9, -Math.PI / 2, M.porcelain);
      for (let i = 0; i < 6; i++) drip(s, 18 + i * 15, 46 + (i % 2) * 4, 7 + (i % 3) * 3, M.liquid);
    },
  },

  zack: {
    cabeca: (s) => {
      maw(s, [[8, 62], [52, 58], [56, 74], [40, 88], [16, 82]], [[12, 65], [50, 61]], [[18, 82], [46, 83]], 8, 10);
      for (const [x, l] of [[16, 14], [28, 8], [40, 11]]) drip(s, x, 82, l);
      eye(s, 42, 40, 5, M.corrupt);
      eye(s, 33, 46, 2.4, M.corrupt);
      eye(s, 36, 32, 1.8, M.corrupt);
      // o olho que ainda é dele chora
      drip(s, 63, 45, 15, M.black);
      stitches(s, [[52, 24], [54, 40], [58, 58]], 3);
      veins(s, 46, 42, 10, 20, M.corrupt.ramp[5], 12);
    },
    tronco: (s) => {
      for (let i = 0; i < 7; i++) {
        const [x, y] = [70 + i * 5, 6 + i * i * 1.3];
        form(s, poly([[x - 4, y + 16], [x + 4, y + 18], [x + 9, y]]), M.bone, { bevel: 3, seed: i });
      }
      for (let i = 0; i < 4; i++) form(s, tube([[44, 66 + i * 6], [56, 70 + i * 6], [66, 66 + i * 6]], [1.8, 1]), M.bone, { bevel: 2, seed: i });
      veins(s, 60, 60, 11, 30, M.corrupt.ramp[5], 4);
      stitches(s, [[34, 34], [30, 56], [44, 76]], 3);
      for (const [x, y] of [[50, 82], [70, 84], [78, 70]]) drip(s, x, y, 12);
    },
    'braco-frente': (s) => {
      for (let i = 0; i < 4; i++) {
        form(s, tube([[18 + i * 5, 102 + i], [6 + i * 7, 116], [6 + i * 8, 128]], [2.6, 0.4]), M.porcelain, { bevel: 2, seed: i });
        drip(s, 8 + i * 8, 116, 8);
      }
      stitches(s, [[72, 34], [58, 58]], 4);
      crystals(s, 62, 44, -2.4, 3, 24, M.corrupt, 6);
    },
  },

  sineiro: {
    capa: (s) => {
      for (const [x, y, r] of [[128, 96, 9], [92, 120, 7], [146, 130, 6]]) trapped(s, x, y, r, M.wine);
      for (let i = 0; i < 16; i++) hole(s, 76 + hash(i, 3) * 80, 60 + hash(3, i) * 86, 1.5 + hash(i, 6) * 3, 2 + hash(6, i) * 5, hash(i, i));
    },
    cabeca: (s) => {
      // gente fundida no bronze do sino
      trapped(s, 42, 76, 6.5, M.gold);
      trapped(s, 76, 46, 7, M.gold);
      trapped(s, 84, 74, 6, M.gold);
      // a boca do sino abre em dentes
      maw(s, [[20, 90], [96, 90], [88, 108], [58, 114], [28, 108]], [[22, 93], [94, 93]], [[32, 108], [84, 108]], 11, 10);
      eye(s, 58, 103, 5, M.gold);
      crack(s, 36, 24, 1.3, 42, 0xffa02e, 9);
      for (const [x, l] of [[34, 12], [58, 8], [78, 15]]) drip(s, x, 110, l, M.redfur);
      for (const [x, y] of [[30, 59], [66, 63]]) drip(s, x, y + 3, 17, M.gold);
    },
    torso: (s) => {
      // as espadas de quem tentou
      for (const [from, to] of [[[6, 4], [42, 44]], [[150, 66], [110, 82]], [[8, 110], [46, 92]]]) {
        form(s, tube([from, to], [2.6, 1.4]), M.steel, { bevel: 3 });
        orb(s, from[0], from[1], 4, 4, M.gold);
        veins(s, to[0], to[1], 5, 9, BLOOD_LIGHT, from[0]);
        drip(s, to[0], to[1], 14);
      }
      for (const x of [50, 68, 86, 104]) {
        orb(s, x, 116, 7, 7.5, M.bone);
        for (const side of [-1, 1]) hole(s, x + side * 2.6, 115, 2, 2.4);
        teeth(s, [x - 4, 120], [x + 4, 120], 4, 3, Math.PI / 2);
      }
    },
    'braco-tras': (s) => {
      for (const [x, y] of [[62, 108], [76, 122]]) {
        form(s, poly([[x - 4, y - 6], [x + 4, y - 6], [x + 8, y + 6], [x - 8, y + 6]]), M.gold, { bevel: 5 });
        hole(s, x, y + 7, 6, 1.8);
      }
    },
    espada: (s) => {
      veins(s, 62, 112, 7, 22, BLOOD_LIGHT, 8);
      for (const [x, y, l] of [[20, 184, 13], [40, 158, 10], [58, 140, 8]]) drip(s, x, y, l);
      eye(s, 85, 90, 7, M.gold);
    },
  },

  nobilis1: {
    leque: (s) => {
      // um leque de penas rasgadas, com olhos
      tufts(s, [[58, 40], [44, 50], [36, 64], [40, 80], [52, 92]], Math.PI * 0.85, 34, M.black, 21, 6);
      for (const [x, y, r] of [[60, 52, 3.4], [44, 72, 2.6]]) eye(s, x, y, r, M.gold);
    },
    'asa-tras': (s) => {
      for (const [x, y, r] of [[54, 46, 4], [86, 40, 5], [112, 52, 3.4], [70, 66, 3]]) eye(s, x, y, r, M.gold);
    },
    'asa-frente': (s) => {
      for (const [x, y, r] of [[46, 52, 3.6], [74, 34, 5.5], [98, 46, 4], [116, 68, 3], [90, 72, 2.6]]) eye(s, x, y, r, M.gold);
      strands(s, 90, 40, 80, 50, M.navy.ramp[5], 30, 5);
    },
    casaco: (s) => {
      // mãos empurrando o forro por dentro
      for (const [x, y, side] of [[42, 104, -1], [108, 92, 1]]) {
        orb(s, x, y, 6, 8, M.wine, { lift: 0.18 });
        for (let i = 0; i < 4; i++) form(s, tube([[x + side * 2, y - 6 + i * 3], [x + side * 10, y - 12 + i * 6]], [2, 0.8]), M.wine, { bevel: 2, lift: 0.18 });
      }
      // outra máscara, de quem veio antes, pendurada na corrente
      chain(s, [88, 62], [106, 86], M.gold, 2.4);
      trapped(s, 110, 98, 8, M.porcelain);
      veins(s, 75, 58, 10, 28, M.corrupt.ramp[5], 3);
      for (const [x, y] of [[64, 84], [86, 96], [72, 110]]) drip(s, x, y, 16, M.black);
    },
    cabeca: (s) => {
      // o sorriso pintado racha e há dentes de verdade atrás
      maw(s, [[31, 61], [40, 67], [46, 66], [53, 68], [62, 60], [55, 74], [46, 78], [37, 73]], [[34, 64], [58, 63]], [[38, 74], [54, 74]], 9, 5);
      line(s, [[31, 61], [28, 54]], M.red.ramp[3], 2, true);
      line(s, [[62, 60], [65, 53]], M.red.ramp[3], 2, true);
      for (const x of [37, 55]) {
        hole(s, x, 45, 5.6, 3.6);
        orb(s, x, 45, 1.4, 1.4, M.gold, { lift: 0.45, shadow: false });
        drip(s, x - 1, 48, 13, M.black);
      }
      for (const [x, y, r] of [[25, 62, 2.2], [68, 54, 2.6], [66, 74, 1.8], [24, 48, 1.6]]) eye(s, x, y, r, M.gold);
      veins(s, 58, 32, 6, 12, INK, 15);
    },
    bengala: (s) => {
      eye(s, 36, 14, 6, M.gold);
      for (let i = 0; i < 4; i++) form(s, tube([[30, 50 + i * 4], [18, 54 + i * 6], [16, 66 + i * 7]], [1.5, 0.3]), M.porcelain, { bevel: 2, seed: i });
    },
  },

  nobilis2: {
    massa: (s) => {
      for (const [x, y, r] of [[92, 30, 5], [118, 28, 3.6], [62, 56, 3], [150, 66, 3.4], [44, 76, 2.6], [128, 76, 4], [88, 68, 2.6], [176, 92, 2.4], [30, 100, 2.2]]) eye(s, x, y, r, M.red);
      trapped(s, 56, 40, 7, M.corrupt);
      trapped(s, 154, 42, 8, M.corrupt);
      for (let i = 0; i < 9; i++) drip(s, 40 + i * 17, 62 + (i % 3) * 8, 18, M.corrupt);
    },
    torso: (s) => {
      // o peito é uma boca em pé, em volta do coração
      teeth(s, [50, 40], [58, 100], 8, 14, 0);
      teeth(s, [100, 40], [92, 100], 8, 14, Math.PI);
      for (const [x, y, r] of [[40, 40, 4], [112, 56, 3], [52, 108, 3.4], [98, 112, 2.6], [75, 20, 5]]) eye(s, x, y, r, M.gold);
      veins(s, 75, 66, 14, 46, 0xc47aff, 2);
      for (let i = 0; i < 6; i++) drip(s, 58 + i * 7, 96 + (i % 2) * 8, 20, M.black);
    },
    cranio: (s) => {
      // a mandíbula se parte em duas e continua abrindo
      maw(s, [[47, 70], [73, 70], [70, 92], [60, 104], [50, 92]], [[48, 72], [72, 72]], [[52, 93], [68, 93]], 7, 9);
      for (const [x, y, r] of [[48, 40, 4.6], [72, 40, 4.6], [60, 26, 3.2], [40, 30, 2], [80, 30, 2]]) eye(s, x, y, r, M.red);
      veins(s, 60, 26, 9, 26, INK, 21);
      for (const [x, l] of [[50, 10], [61, 14], [70, 7]]) drip(s, x, 92, l, M.black);
    },
    'braco-frente': (s) => {
      for (const [x, y, r] of [[92, 38, 4], [62, 70, 3], [50, 108, 2.4]]) eye(s, x, y, r, M.red);
      veins(s, 30, 132, 7, 18, 0xc47aff, 7);
      for (let i = 0; i < 4; i++) drip(s, 6 + i * 11, 162 + (i % 2) * 6, 10);
    },
    'braco-tras': (s) => {
      for (const [x, y, r] of [[84, 44, 3.4], [56, 90, 2.8]]) eye(s, x, y, r, M.red);
    },
  },

  reflexo: {
    asas: (s) => {
      // em cada lâmina de cristal, um rosto que ele deixou para trás
      for (const [x, y] of [[62, 34], [140, 34], [30, 70], [170, 70]]) trapped(s, x, y, 6, M.whitefur);
      for (let i = 0; i < 14; i++) crack(s, 20 + hash(i, 1) * 160, 10 + hash(1, i) * 96, hash(i, i) * 6, 18, 0xfbfdff, i + 30);
    },
    cabeca: (s) => {
      // o rosto é um espelho partido, e o sorriso não é do herói
      crack(s, 52, 26, 1.7, 46, 0xfbfdff, 6);
      crack(s, 70, 50, 3.1, 30, 0xfbfdff, 12);
      form(s, poly([[56, 30], [68, 32], [72, 44], [60, 46]]), M.steel, { bevel: 3, lift: 0.2 });
      eye(s, 46, 47, 5, M.red);
      eye(s, 64, 39, 3, M.red);
      eye(s, 67, 52, 1.8, M.red);
      maw(s, [[40, 57], [50, 61], [64, 53], [60, 68], [50, 72], [42, 66]], [[43, 60], [62, 57]], [[45, 68], [58, 67]], 7, 4.5);
      for (const [x, y, l] of [[44, 52, 18], [48, 52, 10]]) drip(s, x, y, l);
      strands(s, 68, 26, 14, 46, M.whitefur.ramp[5], 18, 4);
    },
    torso: (s) => {
      veins(s, 52, 58, 13, 36, RED, 5);
      for (let i = 0; i < 4; i++) form(s, tube([[34 + i, 46 + i * 9], [52, 54 + i * 8], [72 - i, 46 + i * 9]], [1.6, 1]), M.bone, { bevel: 2, seed: i, shadow: false });
      chain(s, [26, 26], [80, 86], M.iron, 3.6);
      stitches(s, [[34, 24], [46, 36]], 3);
      for (const [x, y] of [[44, 90], [62, 94]]) drip(s, x, y, 14);
    },
    casaco: (s) => {
      for (const [x, y, r] of [[96, 76, 3.6], [110, 104, 2.6], [68, 80, 2.2]]) eye(s, x, y, r, M.red);
      tufts(s, [[60, 96], [86, 104], [112, 112]], Math.PI / 2, 18, M.black, 9, 4);
    },
    lamina: (s) => {
      eye(s, 46, 94, 4.5, M.red);
      veins(s, 40, 104, 6, 24, 0xff8a9a, 14);
      for (const [x, y, l] of [[6, 146, 4], [26, 122, 12], [44, 104, 9]]) drip(s, x, y, l);
    },
  },
};
