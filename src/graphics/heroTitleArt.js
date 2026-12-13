import { surface } from './sculpt.js';

// O herói desperto na tela de título: close de frente, queixo erguido, cabelo branco liso e caído, tapa-olho. Puro.
// Pintura chapada com retícula, em coordenadas de um quadro 1920x1080 (a composição de referência do autor),
// recortado no quadrado central e reduzido à grade de pixels.
export const HERO = { w: 480, h: 480, scale: 1 };
export const HAIR_FRAMES = 8;

let K = HERO.w / 1080;
const LEFT = 395;
const toGrid = (x, y) => [Math.round((x - LEFT) * K), Math.round(y * K)];
HERO.eye = toGrid(1115, 300);
HERO.patch = toGrid(715, 345);
HERO.shoulders = [toGrid(560, 960), toGrid(1330, 960)];

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

const SKIN = { glow: 0xffffff, light: 0xeef8f6, base: 0xdcecec, soft: 0xcbdedf, mid: 0xb3c8c9, shade: 0x93a9aa, deep: 0x6c8283, line: 0x46595c };
const HAIR = { glint: 0xfcfdfa, light: 0xeef1ec, base: 0xdde3de, mid: 0xc6cfca, shade: 0xa7b3b0, deep: 0x7d8d8d };
const TEAL = { light: 0x7b9b9b, base: 0x55777a, shade: 0x375458, deep: 0x1d3034 };
const VOID = 0x0a0c10;
const PLATE = { dark: 0x3a0c10, deep: 0x6a1a1a, base: 0x9c352c, light: 0xb85546, hot: 0xd69a8c };
const LEATHER = { black: 0x120a0c, base: 0x26171a, edge: 0x6a5356 };
const COAT = { black: 0x0d0709, dark: 0x231014, base: 0x45171b, mid: 0x662126, light: 0x93393a, edge: 0xe8cfd0 };
const RED = { hot: 0xff5a3c, base: 0xd83022, deep: 0x8a1a14 };

// ---------- pincéis ----------
const at = ([x, y]) => [(x - LEFT) * K, y * K];

// Curva suave fechada pelos pontos (Catmull-Rom); ponto com 1 no terceiro valor é quina.
function curve(points, steps = 8) {
  const out = [];
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [points[(i - 1 + n) % n], points[i], points[(i + 1) % n], points[(i + 2) % n]];
    const a = p1[2] ? p1 : p0;
    const d = p2[2] ? p2 : p3;
    for (let j = 0; j < steps; j++) {
      const t = j / steps;
      out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (p2[k] - a[k]) * t + (2 * a[k] - 5 * p1[k] + 4 * p2[k] - d[k]) * t * t + (3 * p1[k] - a[k] - 3 * p2[k] + d[k]) * t * t * t)));
    }
  }
  return out;
}

// Preenche um polígono. `mix` (0 a 1) deixa a tinta em retícula; `fade(x, y)` varia a cobertura.
function fill(s, points, color, { mix = 1, fade } = {}) {
  const pts = points.map(at);
  const ys = pts.map((p) => p[1]);
  for (let y = Math.max(0, Math.floor(Math.min(...ys))); y < Math.min(s.h, Math.ceil(Math.max(...ys))); y++) {
    const cuts = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[j];
      if (ay > y + 0.5 !== by > y + 0.5) cuts.push(ax + ((bx - ax) * (y + 0.5 - ay)) / (by - ay));
    }
    cuts.sort((a, b) => a - b);
    for (let c = 0; c + 1 < cuts.length; c += 2) {
      for (let x = Math.max(0, Math.round(cuts[c])); x < Math.min(s.w, Math.round(cuts[c + 1])); x++) {
        const cover = fade ? mix * fade(x / K + LEFT, y / K) : mix;
        if (cover >= 1 || (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < cover) s.px[y * s.w + x] = color;
      }
    }
  }
}

const shape = (s, points, color, options) => fill(s, curve(points), color, options);
// Só quinas retas: mechas e recortes de ponta seca.
const cut = (s, points, color, options) => fill(s, points, color, options);
const oval = (s, cx, cy, rx, ry, color, options) =>
  fill(s, Array.from({ length: 32 }, (_, i) => [cx + Math.cos((i * Math.PI) / 16) * rx, cy + Math.sin((i * Math.PI) / 16) * ry]), color, options);
// Degradê em retícula entre duas alturas.
const down = (a, b) => (_, y) => Math.max(0, Math.min(1, (y - a) / (b - a)));

// Linha de 1 pixel.
function line(s, points, color) {
  const pts = points.map(at);
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[ax, ay], [bx, by]] = [pts[i], pts[i + 1]];
    const steps = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1;
    for (let j = 0; j <= steps; j++) {
      const [x, y] = [Math.round(ax + ((bx - ax) * j) / steps), Math.round(ay + ((by - ay) * j) / steps)];
      if (x >= 0 && y >= 0 && x < s.w && y < s.h) s.px[y * s.w + x] = color;
    }
  }
}

// Fio de cabelo: traço que afina nas pontas, de `from` até `to`, curvando por `via`.
function strand(s, from, via, to, width, color, options) {
  const spine = Array.from({ length: 17 }, (_, i) => {
    const t = i / 16;
    return [0, 1].map((k) => (1 - t) ** 2 * from[k] + 2 * (1 - t) * t * via[k] + t * t * to[k]);
  });
  const sides = [[], []];
  spine.forEach((p, i) => {
    const [a, b] = [spine[Math.max(0, i - 1)], spine[Math.min(16, i + 1)]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const r = (width / 2) * Math.sin(Math.PI * (0.12 + 0.88 * (i / 16)));
    const [nx, ny] = [(-(b[1] - a[1]) / len) * r, ((b[0] - a[0]) / len) * r];
    sides[0].push([p[0] + nx, p[1] + ny]);
    sides[1].unshift([p[0] - nx, p[1] - ny]);
  });
  fill(s, [...sides[0], ...sides[1]], color, options);
}

// ---------- gola e ombros ----------
function collar(s) {
  cut(s, [[315, 1080], [330, 1040], [480, 990], [665, 930], [690, 1080]], COAT.base);
  cut(s, [[1190, 890], [1300, 935], [1520, 1030], [1550, 1080], [1180, 1080]], COAT.base);
  cut(s, [[330, 1045], [665, 938], [668, 985], [420, 1080], [330, 1080]], COAT.mid, { mix: 0.8 });
  cut(s, [[1195, 900], [1500, 1025], [1440, 1080], [1280, 1000]], COAT.mid, { mix: 0.8 });
  cut(s, [[500, 1010], [640, 968], [600, 1080], [470, 1080]], COAT.dark, { mix: 0.7 });
  // a luz que corre na borda dos ombros
  strand(s, [318, 1052], [480, 990], [668, 934], 16, COAT.edge);
  strand(s, [1192, 894], [1350, 945], [1535, 1040], 18, COAT.edge);
  strand(s, [400, 1045], [520, 1005], [640, 975], 8, COAT.light);
  // a gola alta: corpo escuro e duas abas curvas, abertas sobre o pescoço
  shape(s, [[668, 1100, 1], [672, 850], [720, 820], [820, 830], [880, 880], [935, 905], [1000, 870], [1060, 805], [1150, 790], [1190, 800, 1], [1195, 1100, 1]], COAT.black);
  for (const [outer, inner, deep] of [
    [[[690, 848], [800, 830], [885, 900], [905, 1100]], [[700, 880], [790, 870], [848, 930], [860, 1100]], [[705, 925], [770, 915], [810, 965], [820, 1100]]],
    [[[1180, 815], [1065, 830], [985, 905], [962, 1100]], [[1170, 855], [1075, 870], [1025, 935], [1008, 1100]], [[1165, 905], [1100, 915], [1063, 970], [1050, 1100]]],
  ]) {
    for (const [path, width, color] of [[outer, 34, COAT.dark], [inner, 30, COAT.base], [deep, 22, COAT.dark]]) {
      strand(s, path[0], path[1], path[2], width, color);
      strand(s, path[2], [path[2][0], path[2][1] + 60], path[3], width, color);
    }
    strand(s, outer[0], outer[1], outer[2], 9, COAT.light);
    strand(s, inner[0], inner[1], inner[2], 6, COAT.mid);
  }
  line(s, [[690, 835], [760, 822], [825, 838]], COAT.edge);
  line(s, [[1075, 808], [1140, 795], [1185, 800]], COAT.edge);
  // respingos gastos na gola
  for (const [x, y, r] of [[735, 940, 9], [760, 975, 6], [722, 1005, 12], [748, 1040, 7], [1095, 955, 7], [1130, 990, 11], [1108, 1030, 6], [1142, 1052, 9]]) {
    oval(s, x, y, r, r, COAT.mid, { mix: 0.7 });
    oval(s, x + 3, y + 2, r / 2, r / 2, COAT.black);
  }
}

// ---------- pescoço ----------
function neck(s) {
  cut(s, [[692, 620], [1188, 620], [1186, 800], [1060, 860], [935, 905], [820, 860], [690, 830]], SKIN.mid);
  cut(s, [[692, 660], [800, 760], [860, 830], [935, 905], [820, 865], [690, 830]], SKIN.shade, { mix: 0.75 });
  cut(s, [[1186, 680], [1188, 800], [1070, 858], [1130, 760]], SKIN.deep, { mix: 0.6 });
  // sombra que o queixo joga
  shape(s, [[692, 640, 1], [740, 740], [860, 830], [960, 832], [1080, 770], [1188, 650, 1], [1150, 800], [1000, 860], [880, 868], [760, 800]], SKIN.shade);
  shape(s, [[800, 790], [880, 836], [960, 826], [1040, 800], [980, 850], [890, 858]], SKIN.deep, { mix: 0.55 });
}

// ---------- rosto ----------
const FACE = [
  [588, 200, 1], [586, 420], [600, 520], [632, 615], [690, 695], [775, 772], [855, 822], [905, 830],
  [962, 815], [1052, 762], [1132, 688], [1192, 600], [1232, 515], [1252, 415], [1262, 200, 1],
];

function face(s, bare = false) {
  shape(s, FACE, SKIN.base);
  // orelha
  shape(s, [[1246, 525], [1275, 500], [1302, 515], [1296, 555], [1265, 580], [1232, 585, 1]], SKIN.soft);
  line(s, [[1258, 530], [1280, 522], [1282, 545], [1262, 565]], SKIN.deep);
  line(s, [[1236, 583], [1262, 580], [1296, 553]], SKIN.shade);
  // o queixo e a base do rosto clareiam; as laterais esfriam
  shape(s, [[700, 560], [880, 640], [1040, 610], [1150, 620], [1052, 750], [905, 828], [780, 770], [690, 690]], SKIN.light, { fade: down(560, 800), mix: 0.9 });
  shape(s, [[586, 420, 1], [600, 520], [632, 615], [690, 695], [775, 772], [855, 822], [760, 720], [680, 620], [640, 500]], SKIN.mid, { mix: 0.8 });
  shape(s, [[1252, 420, 1], [1232, 515], [1192, 600], [1132, 688], [1052, 762], [962, 815, 1], [1060, 720], [1150, 600], [1195, 470]], SKIN.mid, { mix: 0.7 });
  oval(s, 890, 770, 75, 46, SKIN.glow, { mix: 0.45 });

  // testa e órbitas na sombra fria do cabelo
  shape(s, [[600, 180, 1], [1262, 180, 1], [1255, 390, 1], [1190, 385, 1], [1000, 382], [930, 335], [900, 312], [830, 360], [740, 455], [640, 470], [590, 430]], SKIN.soft);
  shape(s, [[620, 180, 1], [1250, 180, 1], [1240, 300], [1100, 240], [960, 290], [900, 280], [700, 300], [610, 320]], SKIN.mid, { mix: 0.85 });
  shape(s, [[950, 250], [1050, 225], [1180, 240], [1240, 300], [1225, 372], [1120, 378], [1020, 372], [965, 340]], SKIN.mid);
  shape(s, [[985, 345], [1060, 362], [1140, 366], [1215, 340], [1190, 376], [1080, 378]], SKIN.shade, { mix: 0.8 });
  shape(s, [[955, 270], [1000, 255], [990, 330], [965, 320]], SKIN.shade, { mix: 0.7 });

  // a faixa de luz que corta o nariz e a face
  cut(s, [[728, 462], [893, 310], [935, 335], [1000, 382], [1192, 386], [1150, 448], [1055, 482], [965, 476], [870, 494], [790, 486]], SKIN.glow);
  cut(s, [[700, 492], [728, 462], [790, 486], [870, 494], [820, 515], [740, 510]], SKIN.glow, { mix: 0.5 });
  line(s, [[1000, 379], [1060, 381], [1188, 383]], 0xe8a0a4);
  line(s, [[732, 468], [792, 490], [868, 498]], 0xe8a0a4);

  // nariz: só a sombra de baixo, as narinas e um brilho na ponta; a ponte some na luz
  shape(s, [[850, 478], [876, 488], [910, 496], [944, 486], [976, 468], [964, 490], [930, 503], [890, 503], [864, 494]], SKIN.mid);
  shape(s, [[866, 482], [882, 485], [894, 494], [876, 492]], SKIN.deep);
  shape(s, [[934, 490], [948, 481], [962, 479], [948, 492]], SKIN.deep);
  line(s, [[846, 476], [847, 462], [856, 450], [868, 446]], SKIN.mid);
  line(s, [[893, 408], [889, 432], [880, 444]], SKIN.soft);
  oval(s, 908, 464, 20, 11, SKIN.glow);

  if (bare) return; // quem desenha a expressão põe a própria boca
  // boca fechada: lábios quase da cor da pele, um risco frio no meio
  shape(s, [[815, 600, 1], [862, 580], [898, 576], [918, 584], [940, 576], [980, 581], [1038, 598, 1], [975, 594], [918, 598], [862, 596]], SKIN.mid);
  line(s, [[812, 600], [850, 593], [884, 592], [918, 599], [952, 592], [992, 592], [1042, 599]], SKIN.deep);
  line(s, [[884, 592], [918, 599], [952, 592]], SKIN.line);
  shape(s, [[850, 604], [918, 606], [995, 602], [965, 626], [920, 634], [878, 628]], SKIN.soft);
  oval(s, 920, 612, 44, 8, SKIN.glow, { mix: 0.75 });
  shape(s, [[880, 640], [920, 648], [962, 638], [920, 660]], SKIN.mid, { mix: 0.7 });
}

// O olho que se vê: pálpebra pesada, íris cinza e pupila vermelha. `shut` é a piscada.
function eye(s, shut) {
  // sobrancelha fina e clara, quase toda sob a franja
  strand(s, [1020, 238], [1090, 215], [1200, 240], 11, SKIN.shade);
  line(s, [[1035, 262], [1085, 240], [1150, 240], [1212, 268]], SKIN.deep);
  if (shut) {
    shape(s, [[1018, 300], [1062, 270], [1135, 266], [1215, 296], [1150, 326], [1075, 328]], SKIN.soft);
    strand(s, [1018, 302], [1110, 340], [1220, 298], 13, SKIN.line);
  } else {
    shape(s, [[1022, 303, 1], [1062, 278], [1115, 270], [1170, 278], [1214, 298, 1], [1168, 318], [1108, 324], [1055, 318]], 0xc2d0ce);
    shape(s, [[1022, 303, 1], [1062, 278], [1115, 270], [1170, 278], [1214, 298, 1], [1120, 292]], 0x8b9d9c);
    oval(s, 1116, 297, 34, 29, 0x5c6c6e);
    oval(s, 1116, 298, 28, 25, 0x93a4a3);
    oval(s, 1116, 297, 17, 16, RED.base);
    oval(s, 1116, 290, 14, 8, RED.deep);
    oval(s, 1112, 300, 6, 6, RED.hot);
    oval(s, 1117, 309, 10, 7, 0xffffff);
    strand(s, [1014, 308], [1100, 244], [1222, 298], 15, SKIN.line);
    line(s, [[1040, 316], [1090, 326], [1150, 322], [1200, 308]], SKIN.deep);
  }
  line(s, [[1030, 342], [1095, 360], [1165, 352], [1205, 334]], SKIN.shade);
}

// Tapa-olho: couro preto preso por cima e a chapa vermelha com dois rebites.
function patch(s) {
  shape(s, [[566, 270, 1], [640, 232], [760, 218], [850, 205, 1], [870, 255], [700, 330], [590, 400, 1]], LEATHER.black);
  // correia que sobe para dentro do cabelo
  cut(s, [[820, 262], [905, 200], [930, 232], [848, 300]], LEATHER.base);
  cut(s, [[838, 296], [905, 244], [900, 262], [850, 312]], LEATHER.black);
  line(s, [[822, 262], [905, 201]], LEATHER.edge);
  cut(s, [[578, 376], [640, 345], [742, 288], [836, 243], [856, 262], [846, 300], [792, 372], [690, 440], [634, 456], [606, 442], [590, 400]], LEATHER.black);
  cut(s, [[590, 384], [742, 298], [834, 252], [843, 296], [788, 366], [690, 430], [636, 444], [608, 432]], PLATE.base);
  cut(s, [[590, 384], [742, 298], [834, 252], [830, 278], [740, 330], [598, 408]], PLATE.light);
  cut(s, [[790, 262], [834, 252], [843, 296], [812, 336]], PLATE.deep);
  cut(s, [[608, 432], [690, 418], [790, 350], [842, 296], [788, 366], [690, 430], [636, 444]], PLATE.deep);
  cut(s, [[590, 384], [700, 322], [690, 360], [600, 410]], PLATE.dark, { mix: 0.45 });
  line(s, [[592, 384], [742, 299], [832, 253]], PLATE.hot);
  line(s, [[606, 436], [636, 447], [692, 432], [790, 367], [845, 298]], 0xb9aaac);
  // desgaste na chapa
  for (const [x, y, r] of [[662, 388, 7], [712, 372, 4], [748, 318, 5], [676, 418, 4], [806, 292, 6], [634, 396, 3]]) oval(s, x, y, r, r, PLATE.hot, { mix: 0.6 });
  for (const [x, y] of [[641, 411], [776, 338]]) {
    oval(s, x, y, 15, 15, LEATHER.black);
    oval(s, x, y, 11, 11, 0x9a9296);
    oval(s, x - 3, y - 3, 5, 5, 0xeee8ea);
  }
}

// Rosto, gola e pescoço: a parte parada.
export function paintHeroBody(shut = false, bare = false) {
  const s = surface(HERO.w, HERO.h);
  neck(s);
  collar(s);
  face(s, bare);
  if (!bare) eye(s, shut);
  patch(s);
  return s;
}

// ---------- cabelo ----------
// O vento mexe só as pontas: quanto mais embaixo, mais o ponto anda.
const sway = (phase) => ([x, y]) => {
  const loose = Math.max(0, Math.min(1, (y - 230) / 480));
  return [x + Math.sin(phase + x / 190) * 13 * loose, y + Math.cos(phase + x / 140) * 4 * loose];
};

// Mechas de trás, frias e na sombra, atrás do pescoço e das faces.
export function paintHeroBack(frame) {
  const s = surface(HERO.w, HERO.h);
  const move = sway((frame / HAIR_FRAMES) * Math.PI * 2);
  const locks = (points, color, options) => cut(s, points.map(move), color, options);
  locks([[470, 220], [700, 220], [715, 620], [690, 700], [668, 845], [640, 735], [622, 800], [605, 720], [578, 770], [560, 690], [535, 700], [520, 560], [480, 420]], TEAL.base);
  locks([[520, 420], [600, 520], [640, 660], [618, 650], [622, 760], [585, 660], [578, 745], [545, 610]], TEAL.shade);
  locks([[540, 470], [580, 560], [565, 640], [545, 560]], TEAL.light, { mix: 0.7 });
  locks([[1140, 220], [1420, 220], [1385, 480], [1355, 590], [1345, 690], [1320, 640], [1290, 720], [1272, 660], [1235, 768], [1222, 690], [1185, 790], [1182, 620], [1150, 450]], TEAL.base);
  locks([[1180, 520], [1262, 560], [1240, 700], [1228, 660], [1190, 770], [1192, 640]], TEAL.shade);
  locks([[1290, 400], [1350, 420], [1335, 610], [1312, 600], [1300, 660], [1296, 540]], TEAL.light, { mix: 0.8 });
  locks([[500, 420], [545, 520], [552, 640], [522, 600]], TEAL.deep, { mix: 0.8 });
  return s;
}

// A massa do cabelo: lisa, pesada, caindo reta até as pontas secas na altura do queixo.
const CAP = [
  [425, -40], [1448, -40], [1466, 140], [1466, 300], [1452, 420], [1425, 540], [1398, 632], [1368, 668],
  [1372, 570], [1345, 640], [1322, 500], [1282, 590], [1284, 470], [1245, 505], [1262, 370], [1235, 300],
  // a abertura do olho que se vê
  [1232, 240], [1215, 205], [1190, 150], [1165, 215], [1140, 190], [1115, 150], [1085, 225], [1068, 150], [1040, 225],
  // o meio, o tapa-olho e a franja
  [1000, 190], [960, 150], [905, 170], [870, 232], [850, 205], [826, 262], [812, 215], [776, 300], [770, 222],
  [736, 330], [722, 245], [688, 372], [676, 262], [632, 345], [628, 282], [588, 405], [590, 320],
  // o lado esquerdo desce
  [578, 430], [598, 505], [568, 470], [575, 560], [545, 520], [540, 640], [528, 712], [500, 660], [470, 600], [475, 650],
  [440, 520], [412, 455], [397, 300], [400, 150],
];

export function paintHeroHair(frame) {
  const s = surface(HERO.w, HERO.h);
  const move = sway((frame / HAIR_FRAMES) * Math.PI * 2);
  const locks = (points, color, options) => cut(s, points.map(move), color, options);
  const fio = (from, via, to, width, color, options) => strand(s, move(from), move(via), move(to), width, color, options);

  locks(CAP, HAIR.base);
  // volumes largos
  locks([[425, -40], [560, -40], [500, 180], [478, 420], [470, 600], [440, 520], [412, 455], [397, 300], [400, 150]], HAIR.mid, { mix: 0.8 });
  locks([[560, -40], [760, -40], [640, 160], [575, 330], [540, 560], [512, 420], [520, 200]], HAIR.light);
  locks([[1180, -40], [1340, -40], [1410, 170], [1400, 420], [1350, 560], [1345, 360], [1290, 160]], HAIR.light);
  locks([[1400, -40], [1448, -40], [1466, 140], [1466, 300], [1425, 540], [1398, 632], [1430, 350]], HAIR.mid);
  locks([[780, -40], [900, -40], [880, 90], [800, 190], [740, 260], [780, 100]], HAIR.light, { mix: 0.85 });
  // separações: poucas, longas e finas
  for (const [a, b, c, w] of [
    [[640, 0], [520, 200], [500, 620], 12], [[700, -10], [590, 180], [555, 500], 9], [[780, 0], [690, 130], [622, 330], 10],
    [[800, 40], [760, 140], [715, 285], 8], [[560, 60], [450, 250], [462, 520], 10], [[900, -10], [880, 80], [830, 215], 9],
    [[1240, 0], [1370, 180], [1352, 560], 12], [[1300, 60], [1420, 240], [1400, 520], 8], [[1180, 20], [1290, 160], [1300, 430], 9],
    [[520, 250], [500, 420], [520, 640], 7],
  ]) fio(a, b, c, w, HAIR.shade);
  for (const [a, b, c, w] of [
    [[610, 20], [480, 210], [455, 480], 18], [[720, 10], [600, 160], [560, 380], 14], [[1220, 30], [1340, 190], [1330, 440], 18],
    [[1330, 20], [1440, 200], [1430, 420], 12], [[850, -10], [780, 90], [718, 230], 14],
  ]) fio(a, b, c, w, HAIR.glint);

  // vãos escuros entre as mechas
  cut(s, [[716, -40], [748, -40], [762, 70], [786, 205], [744, 110], [724, 60]], VOID);
  cut(s, [[968, -40], [1018, 20], [1062, 110], [1088, 172], [1030, 168], [1008, 206], [968, 222], [968, 80]], VOID);
  cut(s, [[1118, 96], [1185, 72], [1186, 106], [1120, 134]], VOID);
  cut(s, [[968, 120], [988, 60], [1000, 180], [968, 222]], TEAL.deep);
  for (const [x, y] of [[990, 90], [1030, 130], [1008, 160], [1055, 150], [736, 90], [1150, 100]]) line(s, [[x, y], [x + 4, y]], 0x8a9a98);

  // a mecha do meio, que cruza até a ponte do nariz
  fio([875, -40], [870, 210], [1022, 416], 118, HAIR.base);
  fio([862, -30], [852, 190], [968, 352], 44, HAIR.light);
  fio([918, -20], [940, 200], [1010, 396], 26, HAIR.mid);
  fio([906, 0], [906, 200], [1018, 408], 7, HAIR.shade);
  // as duas menores, ao lado dela
  fio([900, -20], [850, 120], [846, 300], 58, HAIR.light);
  fio([945, -20], [962, 90], [968, 250], 34, HAIR.mid);
  // fios soltos que atravessam o vão escuro
  fio([955, -20], [1010, 70], [1022, 214], 20, HAIR.light);
  fio([990, -30], [1070, 50], [1100, 196], 26, HAIR.base);
  fio([975, -10], [1030, 90], [1062, 196], 8, HAIR.mid);
  // o lado direito: a mecha longa que passa rente ao olho
  fio([1070, -40], [1215, 140], [1226, 300], 120, HAIR.base);
  fio([1150, 40], [1262, 230], [1176, 440], 74, HAIR.light);
  fio([1200, 80], [1300, 260], [1238, 500], 46, HAIR.base);
  fio([1110, 10], [1210, 150], [1202, 330], 9, HAIR.shade);
  fio([1190, 130], [1262, 270], [1188, 428], 6, HAIR.shade);
  // franja fina sobre o tapa-olho
  fio([800, 30], [700, 170], [682, 368], 46, HAIR.light);
  fio([760, 20], [640, 160], [592, 396], 54, HAIR.base);
  fio([830, 40], [760, 160], [762, 300], 32, HAIR.base);
  fio([740, 60], [660, 180], [628, 330], 7, HAIR.shade);
  fio([800, 60], [722, 190], [696, 330], 6, HAIR.shade);
  return s;
}

// A imagem montada de um quadro. O corpo pode vir pronto, para não repintar a cada quadro.
export function paintHero(frame, shut = false, body = paintHeroBody(shut)) {
  const hair = paintHeroHair(frame);
  const skin = stack(body);
  castShadow(skin, hair);
  return fringe(stack(paintHeroBack(frame), skin, hair));
}

// O mesmo desenho em outro tamanho (lado do quadrado, em pixels), para o espelho e os retratos.
// `bare` deixa sem olho e sem boca, para a expressão da fala; `lens` é a franja colorida das bordas.
export function paintHeroAt(size, { bare = false, lens = true } = {}) {
  const [w, h, k] = [HERO.w, HERO.h, K];
  [HERO.w, HERO.h, K] = [size, size, size / 1080];
  const hair = paintHeroHair(0);
  const skin = stack(paintHeroBody(false, bare));
  castShadow(skin, hair);
  const whole = stack(paintHeroBack(0), skin, hair);
  const art = lens ? fringe(whole) : whole;
  [HERO.w, HERO.h, K] = [w, h, k];
  return art;
}

// Onde um ponto da composição cai num quadro daquele tamanho.
export const heroPoint = (size, [x, y]) => [Math.round(((x - LEFT) * size) / 1080), Math.round((y * size) / 1080)];

// A franja joga sombra na pele logo abaixo: cada tom desce um degrau.
const DARKER = new Map([[SKIN.glow, SKIN.light], [SKIN.light, SKIN.soft], [SKIN.base, SKIN.mid], [SKIN.soft, SKIN.mid], [SKIN.mid, SKIN.shade]]);
function castShadow(body, hair) {
  const { w, h } = body;
  const [dx, dy] = [Math.round(9 * K), Math.round(24 * K)];
  for (let y = dy; y < h; y++) {
    for (let x = dx; x < w; x++) {
      const i = y * w + x;
      if (hair.px[i - dy * w - dx] >= 0 && DARKER.has(body.px[i])) body.px[i] = DARKER.get(body.px[i]);
    }
  }
}

// A franja de lente nas bordas: vermelho e âmbar à esquerda, azul à direita.
function fringe(source) {
  const { w, h, px } = source;
  const s = stack(source);
  const empty = (x, y) => x >= 0 && x < w && y >= 0 && y < h && px[y * w + x] < 0;
  const high = 750 * K;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (px[i] < 0) {
        if (x + 3 < w && px[i + 3] >= 0 && (x + y) % 2 === 0) s.px[i] = 0x5a0a10;
        else if (x >= 2 && px[i - 2] >= 0 && (x + y) % 2 === 0) s.px[i] = 0x0e1c34;
        continue;
      }
      if (empty(x - 1, y)) s.px[i] = y < high ? 0xffb43a : 0xd8262c;
      else if (empty(x - 2, y)) s.px[i] = y < high ? 0xe8402c : 0xf0a090;
      else if (empty(x + 1, y)) s.px[i] = 0x4a6a9a;
    }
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
