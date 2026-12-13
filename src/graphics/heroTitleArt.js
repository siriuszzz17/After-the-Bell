import { chain, crack, dot, ellipse, form, line, MATERIALS as M, poly, studs, surface, tube } from './sculpt.js';

// O herói desperto em tamanho grande, de frente: corpo (parado) e cabeça com os cabelos ao vento (em laço). Puro.
export const HERO = { w: 240, h: 360, neck: [120, 100] };
export const HAIR_FRAMES = 12;

const RED = 0xff3048;
const VEIN = 0x6a2a8a;

export function paintHeroBody() {
  const s = surface(HERO.w, HERO.h);

  // pernas em guarda e botas
  form(s, tube([[104, 205], [96, 262], [90, 318]], [17, 14, 10]), M.navy, { bevel: 12, seed: 2, lift: -0.12 });
  form(s, tube([[136, 205], [146, 262], [152, 318]], [17, 14, 10]), M.navy, { bevel: 12, seed: 3, lift: -0.12 });
  for (const [x, way] of [[90, -1], [152, 1]]) {
    form(s, tube([[x, 296], [x, 338]], [13, 12]), M.black, { bevel: 10, lift: 0.05 });
    form(s, ellipse(x + way * 8, 343, 18, 9), M.black, { bevel: 8, lift: 0.08 });
    for (const y of [300, 314, 328]) form(s, tube([[x - 13, y], [x + 13, y + 3]], [3, 3]), M.iron, { bevel: 3 });
    studs(s, [[x + way * 6, 302], [x + way * 6, 316]], M.gold, 2);
  }

  // o casaco longo: abas abertas, rasgadas na barra
  form(s, poly([[88, 180], [72, 250], [62, 300], [76, 290], [80, 308], [94, 286], [102, 296], [114, 190]]), M.black, { bevel: 14, seed: 4 });
  form(s, poly([[152, 180], [168, 244], [180, 294], [166, 288], [162, 304], [148, 282], [138, 296], [126, 190]]), M.black, { bevel: 14, seed: 5 });
  line(s, [[114, 192], [102, 292]], 0x8a1f2c, 2, true);
  line(s, [[126, 192], [138, 292]], 0x8a1f2c, 2, true);

  // tronco, camisa e lapelas
  form(s, poly([[76, 104], [100, 94], [140, 94], [164, 104], [154, 150], [146, 196], [94, 196], [86, 150]]), M.black, { bevel: 20, seed: 6, lift: 0.06 });
  form(s, poly([[106, 98], [134, 98], [128, 168], [112, 168]]), M.wine, { bevel: 8, seed: 7 });
  form(s, poly([[96, 96], [111, 98], [118, 166], [98, 132]]), M.black, { bevel: 5, lift: 0.16 });
  form(s, poly([[144, 96], [129, 98], [122, 166], [142, 132]]), M.black, { bevel: 5, lift: 0.16 });
  line(s, [[96, 96], [98, 132], [118, 166]], 0x8a1f2c, 1, true);
  line(s, [[144, 96], [142, 132], [122, 166]], 0x8a1f2c, 1, true);
  crack(s, 120, 140, -1.2, 26, 0x9a5cf0, 3); // o Ícor do núcleo vaza pela camisa
  form(s, ellipse(120, 140, 5, 5), M.corrupt, { bevel: 4, lift: 0.4 });
  dot(s, 119, 139, 0xffffff);

  // cinto, fivela, bolsa e a correia atravessada
  form(s, poly([[92, 178], [148, 178], [147, 192], [93, 192]]), M.fur, { bevel: 4, seed: 8 });
  form(s, poly([[112, 176], [128, 176], [128, 194], [112, 194]]), M.gold, { bevel: 4 });
  line(s, [[116, 180], [124, 180], [124, 190], [116, 190], [116, 180]], 0x2a1708);
  form(s, poly([[93, 190], [108, 190], [106, 212], [94, 210]]), M.fur, { bevel: 5, seed: 9 });
  studs(s, [[100, 185], [140, 185], [101, 196]], M.gold, 2);
  form(s, tube([[88, 112], [150, 176]], [4, 4]), M.fur, { bevel: 4, seed: 10 });
  studs(s, [[104, 128], [128, 153]], M.iron, 3);

  // ombreira de ferro à esquerda
  for (const [dy, rx] of [[20, 17], [10, 20], [0, 23]]) form(s, ellipse(76, 106 + dy, rx, 12, -0.5), M.iron, { bevel: 8, seed: 11 + dy });
  form(s, poly([[60, 100], [48, 82], [72, 94]]), M.iron, { bevel: 4 });
  studs(s, [[66, 108], [78, 98], [90, 96]], M.gold, 2.2);

  // braço esquerdo, solto, com o punho fechado
  form(s, tube([[76, 118], [62, 158], [58, 196]], [14, 11, 9]), M.black, { bevel: 9, seed: 12, lift: 0.05 });
  form(s, tube([[60, 178], [57, 204]], [11, 9]), M.iron, { bevel: 7 });
  form(s, ellipse(56, 213, 9, 11), M.skin, { bevel: 6, lift: 0.16 });
  for (const y of [209, 214, 219]) line(s, [[50, y], [60, y + 1]], 0x66342a, 1, true);
  crack(s, 56, 206, 1.7, 16, VEIN, 6);

  // a espada fincada: lâmina longa com fio de Ícor
  form(s, poly([[190, 214], [204, 214], [202, 330], [197, 352], [192, 330]]), M.steel, { bevel: 7, seed: 13 });
  line(s, [[197, 220], [197, 330]], 0x2a3346, 2, true);
  line(s, [[191, 216], [193, 330], [197, 350]], 0xb47cff, 2, true);
  for (let y = 236; y < 320; y += 18) line(s, [[195, y], [199, y + 4], [195, y + 8]], 0x9a5cf0, 1, true);
  form(s, poly([[176, 204], [190, 208], [204, 208], [218, 204], [212, 216], [182, 216]]), M.gold, { bevel: 5 });
  form(s, ellipse(197, 212, 5, 5), M.corrupt, { bevel: 4, lift: 0.3 });
  form(s, tube([[197, 180], [197, 206]], [4, 5]), M.fur, { bevel: 4 });
  form(s, ellipse(197, 175, 6, 6), M.gold, { bevel: 5 });

  // braço direito, apoiado no punho da espada
  form(s, tube([[162, 116], [186, 148], [196, 182]], [14, 11, 9]), M.black, { bevel: 9, seed: 14, lift: 0.05 });
  form(s, tube([[189, 160], [196, 184]], [11, 9]), M.iron, { bevel: 7 });
  form(s, ellipse(197, 192, 10, 10), M.skin, { bevel: 6, lift: 0.16 });
  for (const y of [188, 193, 198]) line(s, [[190, y], [204, y - 1]], 0x66342a, 1, true);
  form(s, ellipse(164, 106, 18, 13, 0.5), M.black, { bevel: 9, lift: 0.14 });
  return s;
}

// Uma mecha: nasce em `a`, curva por `b` e termina fina em `c`; o vento mexe a ponta.
function lock(s, a, b, c, width, frame, i, mat = M.whitefur) {
  const phase = (frame / HAIR_FRAMES) * Math.PI * 2 + i * 0.9;
  const end = [c[0] + Math.sin(phase) * 4.5, c[1] + Math.cos(phase) * 3];
  const mid = [b[0] + Math.sin(phase - 1) * 2, b[1] + Math.cos(phase - 1) * 1.5];
  form(s, tube([a, mid, end], [width, width * 0.7, 0.6]), mat, { bevel: width, seed: i + 2, lift: 0.04, shadow: i % 2 === 0 });
}

export function paintHeroHead(frame) {
  const s = surface(HERO.w, HERO.h);

  // cabelo de trás, soprado para a esquerda
  form(s, ellipse(122, 50, 31, 32), M.whitefur, { bevel: 18, seed: 1, lift: -0.28 });
  [
    [[108, 40], [82, 34], [56, 46], 9], [[106, 54], [80, 58], [60, 74], 8], [[108, 66], [90, 80], [72, 96], 7],
    [[140, 50], [156, 68], [150, 92], 7], [[112, 30], [88, 16], [62, 20], 8], [[130, 30], [150, 30], [162, 50], 8],
  ].forEach(([a, b, c, w], i) => lock(s, a, b, c, w, frame, i, M.pale));

  // pescoço e rosto
  form(s, tube([[120, 72], [120, 100]], [11, 13]), M.skin, { bevel: 8, seed: 2, lift: -0.08 });
  form(s, poly([[98, 44], [142, 44], [143, 66], [136, 80], [126, 90], [120, 92], [114, 90], [104, 80], [97, 66]]), M.skin, { bevel: 16, seed: 3, lift: 0.2 });
  form(s, ellipse(143, 62, 4, 8), M.skin, { bevel: 3 });

  // olhos acesos: esclera negra e íris vermelha
  const eye = (x) => {
    form(s, poly([[x - 9, 62], [x - 3, 59], [x + 7, 60], [x + 9, 63], [x + 2, 67], [x - 5, 66]]), M.black, { bevel: 2, shadow: false });
    for (const [dx, dy, c] of [[0, 0, RED], [1, 0, RED], [2, 0, RED], [0, 1, RED], [1, 1, 0xffffff], [2, 1, RED], [1, 2, 0x8a0f20], [0, 2, 0x8a0f20], [-1, 1, 0x8a0f20], [3, 1, 0x8a0f20]]) {
      dot(s, x - 1 + dx, 62 + dy, c);
    }
  };
  eye(108);
  eye(130);
  line(s, [[97, 55], [105, 54], [117, 59]], 0x2a2440, 2);
  line(s, [[142, 55], [134, 54], [123, 59]], 0x2a2440, 2);
  line(s, [[121, 64], [122, 74], [118, 76]], 0x99583f, 1, true);
  line(s, [[112, 82], [119, 81], [128, 82]], 0x3a0b14, 1, true);
  line(s, [[116, 85], [124, 85]], 0x99583f, 1, true);
  crack(s, 107, 68, 1.9, 18, VEIN, 5);
  crack(s, 103, 66, 2.6, 12, VEIN, 8);
  line(s, [[133, 70], [138, 78]], 0x8c2432, 1, true); // cicatriz

  // franja e mechas da frente
  [
    [[122, 24], [100, 30], [88, 56], 9], [[126, 24], [110, 36], [104, 54], 7], [[126, 22], [122, 40], [117, 54], 5],
    [[128, 24], [138, 36], [138, 60], 8], [[134, 28], [148, 44], [146, 74], 6], [[114, 26], [92, 34], [72, 60], 7],
    [[124, 22], [100, 8], [76, 12], 7], [[128, 22], [122, 4], [100, 0], 6], [[132, 24], [142, 10], [156, 12], 6],
    [[100, 42], [90, 58], [92, 82], 5],
  ].forEach(([a, b, c, w], i) => lock(s, a, b, c, w, frame, i + 6));
  form(s, ellipse(123, 27, 24, 12), M.whitefur, { bevel: 10, seed: 20, lift: 0.06, shadow: false, outline: false });

  // gola alta da capa, fechos e corrente
  form(s, poly([[92, 78], [108, 100], [104, 112], [76, 106]]), M.black, { bevel: 6, seed: 15, lift: 0.12 });
  form(s, poly([[148, 78], [132, 100], [136, 112], [164, 106]]), M.black, { bevel: 6, seed: 16, lift: 0.12 });
  line(s, [[92, 78], [108, 100], [104, 111]], 0xbd2c34, 2, true);
  line(s, [[148, 78], [132, 100], [136, 111]], 0xbd2c34, 2, true);
  chain(s, [104, 106], [136, 106], M.gold, 3);
  for (const x of [102, 138]) {
    form(s, ellipse(x, 106, 7, 7), M.gold, { bevel: 5 });
    form(s, ellipse(x, 106, 3, 3), M.red, { bevel: 2, lift: 0.3 });
  }
  return s;
}

// Só a beirada virada para o raio (esquerda e cima), em claro: acende quando o céu estala.
export function rimOf(source, color = 0xdfe8ff) {
  const { w, h, px } = source;
  const s = surface(w, h);
  const empty = (x, y) => x < 0 || y < 0 || px[y * w + x] < 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (px[y * w + x] >= 0 && (empty(x - 2, y) || empty(x, y - 2))) s.px[y * w + x] = color;
    }
  }
  return s;
}

// Camadas numa superfície só.
export function stack(...layers) {
  const s = surface(layers[0].w, layers[0].h);
  for (const layer of layers) layer.px.forEach((c, i) => c >= 0 && (s.px[i] = c));
  return s;
}
