// Um ícone para cada técnica (dados puros, motor de sculpt.js), 32x32. A forma conta o que o golpe faz,
// a matéria conta de qual afinidade ele é.
import { crack, crystals, ellipse, form, line, MATERIALS as M, poly, surface, tube } from './sculpt.js';

export const ICON = 32;
const PI = Math.PI;
const at = (cx, cy, a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));

const DARK = 0x0b0612;
const WHITE = 0xffffff;
// matéria de cada afinidade: corpo, miolo claro
const SHADE = [M.corrupt, 0xd9b3ff];
const LIGHT = [M.gold, 0xfffbe6];
const FIRE = [M.redfur, 0xffd84a];
const ICE = [M.steel, 0xe8fbff];
const BOLT = [M.gold, 0xfff27a];
const WIND = [M.scale, 0xecfff6];

const body = (s, shape, [mat], o = {}) => form(s, shape, mat, { bevel: 4, lift: 0.2, seed: 3, ...o });
const poly_ = (s, pts, m, o) => body(s, poly(pts), m, o);
const orb = (s, x, y, r, m, o = {}) => body(s, ellipse(x, y, r, r), m, { bevel: r, ...o });
const shine = (s, pts, [, light], w = 1) => line(s, pts, light, w);
const ring = (s, cx, cy, r, m, width = 2.4, from = 0, to = PI * 2) => body(s, tube(many(15, (i) => at(cx, cy, from + ((to - from) * i) / 14, r)), [width, width]), m, { bevel: width });
const rays = (s, cx, cy, from, to, n, m, w = 2.4, turn = 0) => many(n, (i) => {
  const a = turn + (i / n) * PI * 2;
  poly_(s, [at(cx, cy, a - 0.24, from), at(cx, cy, a, to), at(cx, cy, a + 0.24, from)], m, { bevel: w });
});
const spike = (s, x, y, w, h, m, lean = 0) => {
  poly_(s, [[x - w, y], [x + lean, y - h], [x + w, y]], m, { bevel: w });
  shine(s, [[x, y - 2], [x + lean * 0.8, y - h + 3]], m);
};
const drop = (s, x, y, r, m, tail, dir) => {
  poly_(s, [at(x, y, dir + PI / 2, r), at(x, y, dir, tail), at(x, y, dir - PI / 2, r)], m);
  orb(s, x, y, r, m, { shadow: false });
  orb(s, x - 0.8, y - 0.8, r * 0.42, m, { lift: 0.6, shadow: false, outline: false });
};
const bolt = (s, pts, m, w = 2.6) => {
  body(s, tube(pts, [w, 0.6]), m, { bevel: w, lift: 0.3 });
  shine(s, pts, [0, WHITE]);
};
const ground = (s, m) => body(s, poly([[3, 26], [29, 26], [27, 30], [5, 30]]), m, { bevel: 2, lift: -0.15 });
const crescent = (s, cx, cy, r, from, to, m, thick = 4) => {
  const outer = many(12, (i) => at(cx, cy, from + ((to - from) * i) / 11, r));
  const inner = many(12, (i) => at(cx, cy, to - ((to - from) * i) / 11, r - Math.sin((i / 11) * PI) * thick - 0.6));
  poly_(s, [...outer, ...inner], m, { bevel: 2.5 });
  shine(s, outer.slice(2, 10), m);
};
const eye = (s, x, y, rx, ry, m) => {
  body(s, ellipse(x, y, rx, ry), [M.porcelain], { bevel: ry });
  orb(s, x, y, ry * 0.75, m, { shadow: false });
  body(s, ellipse(x, y, 1, ry * 0.65), [M.black], { bevel: 1, shadow: false, lift: 0 });
};
const sword = (s, x0, y0, x1, y1, m, w = 2.8) => {
  const a = Math.atan2(y1 - y0, x1 - x0);
  poly_(s, [at(x0, y0, a + PI / 2, w), at(x1, y1, a + PI, 5), [x1, y1], at(x0, y0, a - PI / 2, w)], m, { bevel: w });
  shine(s, [[x0, y0], [x1, y1]], m);
  body(s, tube([at(x0, y0, a + PI / 2, 5), at(x0, y0, a - PI / 2, 5)], [1.3, 1.3]), [M.gold], { bevel: 1.3 });
  body(s, tube([[x0, y0], at(x0, y0, a + PI, 5)], [1.3, 1.3]), [M.black], { bevel: 1.3 });
};

export const ICONS = {
  // ---------- sombras ----------
  garra: (s) => many(3, (i) => {
    body(s, tube([[6 + i * 7, 3], [14 + i * 6, 14], [9 + i * 7, 29]], [0.5, 3.2, 0.4]), SHADE, { bevel: 3 });
    shine(s, [[7 + i * 7, 5], [13 + i * 6, 14]], SHADE);
  }),
  espinhos: (s) => {
    ground(s, SHADE);
    spike(s, 8, 27, 3.4, 15, SHADE, -3);
    spike(s, 16, 27, 4.4, 24, SHADE);
    spike(s, 24, 27, 3.4, 18, SHADE, 3);
  },
  eclipse: (s) => {
    rays(s, 16, 16, 10, 16, 12, SHADE);
    orb(s, 16, 16, 11.5, SHADE, { lift: 0.35 });
    body(s, ellipse(18, 14, 9, 9), [M.black], { bevel: 9, lift: 0 });
  },
  devorar: (s) => {
    body(s, ellipse(16, 16, 13, 13), SHADE);
    body(s, ellipse(16, 16, 10, 8.5), [M.black], { bevel: 3, lift: 0 });
    for (const [y, d] of [[8.5, 1], [23.5, -1]]) many(4, (i) => poly_(s, [[8 + i * 4.3, y], [10.2 + i * 4.3, y + d * 7], [12 + i * 4.3, y]], [M.bone], { bevel: 1.5 }));
  },
  maos: (s) => {
    ground(s, SHADE);
    for (const [x, top, lean] of [[9, 9, -2], [21, 4, 2]]) {
      body(s, tube([[x, 28], [x + lean, top + 9]], [3, 2.4]), SHADE);
      orb(s, x + lean, top + 8, 3.6, SHADE);
      many(4, (i) => body(s, tube([[x + lean, top + 8], [x + lean - 5 + i * 3.4, top + (i === 0 || i === 3 ? 3 : 0)]], [1.4, 0.4]), SHADE, { bevel: 1.4 }));
    }
  },
  corvos: (s) => {
    for (const [x, y, k] of [[11, 9, 1.3], [21, 18, 1.15], [9, 25, 0.9]]) {
      poly_(s, [[x, y], [x - 9 * k, y - 6 * k], [x - 2 * k, y - 1], [x + 2 * k, y - 1], [x + 9 * k, y - 6 * k], [x + 2 * k, y + 3 * k], [x, y + 6 * k], [x - 2 * k, y + 3 * k]], SHADE, { bevel: 2, lift: 0.45 });
      orb(s, x, y + k, 1.7, BOLT, { lift: 0.6 });
    }
  },
  noite: (s) => {
    body(s, ellipse(16, 16, 14, 14), [M.navy], { bevel: 6, lift: 0.1 });
    crescent(s, 15, 16, 11, PI * 0.35, PI * 1.65, SHADE, 8);
    for (const [x, y] of [[22, 8], [25, 18], [19, 24]]) rays(s, x, y, 0.6, 3.4, 4, SHADE, 1);
  },

  // ---------- luz ----------
  lamina: (s) => {
    crescent(s, 6, 17, 22, -1.05, 1.05, LIGHT, 8);
    crescent(s, 2, 17, 15, -0.8, 0.8, LIGHT, 4);
  },
  santuario: (s) => {
    ring(s, 16, 8, 8, LIGHT, 1.8);
    body(s, poly([[13, 12], [19, 12], [19, 17], [25, 17], [25, 23], [19, 23], [19, 30], [13, 30], [13, 23], [7, 23], [7, 17], [13, 17]]), LIGHT, { bevel: 3, lift: 0.3 });
    shine(s, [[16, 14], [16, 28]], LIGHT);
  },
  lancas: (s) => {
    for (const [x, y] of [[8, 25], [16, 30], [24, 22]]) {
      body(s, tube([[x, y - 22], [x, y - 7]], [1.2, 1.2]), LIGHT, { bevel: 1.2 });
      poly_(s, [[x - 3.6, y - 8], [x, y], [x + 3.6, y - 8], [x, y - 11]], LIGHT, { bevel: 2 });
      shine(s, [[x, y - 9], [x, y - 1]], LIGHT);
    }
  },
  prisma: (s) => {
    many(3, (i) => body(s, tube([[17, 17], [30, 8 + i * 8]], [0.8, 2.4]), [LIGHT, ICE, FIRE][i], { bevel: 2 }));
    poly_(s, [[13, 3], [23, 26], [3, 26]], ICE, { bevel: 7 });
    shine(s, [[13, 6], [13, 24], [20, 25]], ICE);
  },
  julgamento: (s) => {
    ground(s, LIGHT);
    poly_(s, [[11, 1], [21, 1], [23, 27], [9, 27]], LIGHT, { bevel: 5, lift: 0.35 });
    shine(s, [[16, 2], [16, 26]], [0, WHITE], 3);
    for (const d of [-1, 1]) many(2, (i) => spike(s, 16 + d * (10 + i * 3), 27, 1.5, 8 - i * 3, LIGHT, d * 2));
  },
  selo: (s) => {
    ring(s, 16, 16, 13, LIGHT, 1.6);
    ring(s, 16, 16, 8, LIGHT, 1.2);
    rays(s, 16, 16, 2.5, 12, 6, LIGHT, 1.6, -PI / 2);
    orb(s, 16, 16, 3, LIGHT, { lift: 0.55 });
  },
  alvorada: (s) => {
    many(7, (i) => {
      const a = PI + (i / 6) * PI;
      poly_(s, [at(16, 24, a - 0.14, 10), at(16, 24, a, 20), at(16, 24, a + 0.14, 10)], LIGHT, { bevel: 2 });
    });
    orb(s, 16, 24, 10, LIGHT, { lift: 0.4 });
    body(s, poly([[1, 24], [31, 24], [31, 30], [1, 30]]), [M.navy], { bevel: 3 });
    shine(s, [[4, 25], [28, 25]], LIGHT);
  },

  // ---------- chamas ----------
  brasa: (s) => {
    drop(s, 20, 20, 8, FIRE, 24, -PI * 0.75);
    drop(s, 8, 24, 3, FIRE, 9, -PI * 0.75);
  },
  pilar: (s) => {
    ground(s, FIRE);
    poly_(s, [[9, 27], [6, 17], [11, 20], [9, 8], [15, 13], [17, 1], [20, 13], [25, 6], [23, 20], [27, 17], [23, 27]], FIRE, { bevel: 6 });
    poly_(s, [[13, 27], [12, 19], [16, 12], [20, 19], [19, 27]], BOLT, { bevel: 4, lift: 0.4 });
  },
  roda: (s) => {
    many(8, (i) => {
      const a = (i / 8) * PI * 2;
      poly_(s, [at(16, 16, a - 0.3, 9), at(16, 16, a + 0.55, 16), at(16, 16, a + 0.35, 9)], FIRE, { bevel: 2 });
    });
    ring(s, 16, 16, 8.5, FIRE, 2.8);
    ring(s, 16, 16, 8.5, BOLT, 0.9);
  },
  cometa: (s) => {
    for (const [dy, len] of [[-6, 16], [0, 22], [6, 14]]) body(s, tube([[20, 16 + dy * 0.6], [20 - len, 16 + dy * 1.6]], [3.6, 0.4]), FIRE, { bevel: 3 });
    orb(s, 22, 16, 8.5, FIRE);
    orb(s, 24, 15, 4.5, BOLT, { lift: 0.5 });
  },
  meteoro: (s) => {
    for (const [x, y, r] of [[22, 23, 5.5], [10, 16, 4], [25, 8, 3]]) {
      body(s, tube([[x - r * 2.4, y - r * 2.4], [x, y]], [0.4, r * 0.8]), FIRE, { bevel: 2 });
      orb(s, x, y, r, [M.stone], { lift: 0.05 });
      crack(s, x - r * 0.6, y - r * 0.3, 0.6, r * 2, 0xffa02e, x);
    }
  },
  lava: (s) => {
    body(s, poly([[2, 22], [30, 22], [28, 30], [4, 30]]), [M.stone], { bevel: 4, lift: -0.1 });
    crack(s, 6, 24, 0.2, 22, 0xffa02e, 4);
    for (const [x, h, w] of [[9, 12, 3.4], [17, 19, 4.6], [25, 10, 3]]) poly_(s, [[x - w, 23], [x - 1, 23 - h * 0.6], [x + 1, 23 - h], [x + w * 0.6, 23 - h * 0.45], [x + w, 23]], FIRE, { bevel: 3 });
  },
  solcaido: (s) => {
    rays(s, 16, 14, 9, 15, 10, FIRE, 2.4, 0.2);
    orb(s, 16, 14, 9.5, BOLT, { lift: 0.3 });
    crack(s, 12, 8, 1.3, 16, DARK, 6);
    crack(s, 21, 12, 2.4, 12, DARK, 9);
    ground(s, FIRE);
  },

  // ---------- gelo ----------
  estilhaco: (s) => {
    for (const a of [-0.6, 0, 0.6]) {
      const [x, y] = at(4, 16, a, 16);
      poly_(s, [at(x, y, a, -9), at(x, y, a + PI / 2, 3.4), at(x, y, a, 12), at(x, y, a - PI / 2, 3.4)], ICE, { bevel: 3 });
      shine(s, [at(x, y, a, -6), at(x, y, a, 9)], ICE);
    }
  },
  glaciar: (s) => {
    ground(s, ICE);
    for (const [x, h, w] of [[8, 14, 3.6], [23, 18, 3.8], [15, 25, 4.8]]) {
      poly_(s, [[x - w, 28], [x - w, 28 - h + 5], [x, 28 - h], [x + w, 28 - h + 5], [x + w, 28]], ICE, { bevel: w });
      shine(s, [[x - 1, 26], [x - 1, 28 - h + 5]], ICE);
    }
  },
  geada: (s) => {
    many(9, (i) => {
      const a = PI * 0.95 + (i / 8) * PI * 1.1;
      poly_(s, [at(16, 22, a - 0.15, 9), at(16, 22, a, i % 2 ? 15 : 20), at(16, 22, a + 0.15, 9)], ICE, { bevel: 2 });
    });
    ring(s, 16, 22, 9, ICE, 2.6, PI, PI * 2);
    ring(s, 16, 22, 9, ICE, 1.4, 0, PI);
  },
  lancasgelo: (s) => {
    for (const [x, y] of [[9, 29], [20, 23], [27, 30]]) {
      poly_(s, [[x - 3, y - 17], [x, y - 21], [x + 3, y - 17], [x, y]], ICE, { bevel: 3 });
      shine(s, [[x - 1, y - 17], [x, y - 3]], ICE);
    }
  },
  couraca: (s) => {
    poly_(s, [[16, 2], [28, 7], [26, 20], [16, 30], [6, 20], [4, 7]], ICE, { bevel: 6 });
    poly_(s, [[16, 8], [22, 11], [21, 19], [16, 24], [11, 19], [10, 11]], ICE, { bevel: 4, lift: 0.4 });
    for (const [a, b] of [[[16, 2], [16, 8]], [[28, 7], [22, 11]], [[4, 7], [10, 11]], [[16, 30], [16, 24]]]) shine(s, [a, b], ICE);
  },
  prisao: (s) => {
    body(s, poly([[7, 8], [16, 3], [26, 8], [26, 27], [7, 27]]), ICE, { bevel: 8, lift: 0.25 });
    body(s, ellipse(16.5, 14, 3, 3.4), [M.black], { bevel: 3, shadow: false, lift: 0.3 });
    body(s, poly([[12, 26], [13, 18], [20, 18], [21, 26]]), [M.black], { bevel: 2, shadow: false, lift: 0.3 });
    for (const [a, b] of [[[9, 10], [14, 7]], [[10, 13], [10, 24]], [[22, 10], [24, 14]]]) line(s, [a, b], WHITE);
    ground(s, ICE);
  },
  eradogelo: (s) => {
    many(6, (i) => {
      const a = (i / 6) * PI * 2 - PI / 2;
      body(s, tube([[16, 16], at(16, 16, a, 14)], [2.2, 0.8]), ICE, { bevel: 2 });
      for (const d of [-0.9, 0.9]) body(s, tube([at(16, 16, a, 8), at(...at(16, 16, a, 8), a + d, 5)], [1.3, 0.4]), ICE, { bevel: 1.3 });
    });
    orb(s, 16, 16, 4, ICE, { lift: 0.5 });
  },

  // ---------- relâmpago ----------
  faisca: (s) => {
    bolt(s, [[20, 2], [12, 13], [19, 15], [9, 30]], BOLT, 3.2);
    for (const [x, y] of [[25, 9], [7, 12], [23, 23]]) rays(s, x, y, 0.8, 4, 4, BOLT, 1);
  },
  passo: (s) => {
    bolt(s, [[2, 24], [13, 17], [11, 12], [23, 10]], BOLT, 2.8);
    poly_(s, [[19, 3], [31, 8], [22, 17]], BOLT, { bevel: 4 });
    for (const y of [27, 30]) body(s, tube([[4, y], [18 - (y - 27) * 3, y - 2]], [1, 0.3]), BOLT, { bevel: 1 });
  },
  esfera: (s) => {
    many(5, (i) => {
      const a = (i / 5) * PI * 2 + 0.3;
      bolt(s, [at(16, 16, a, 7), at(16, 16, a + 0.35, 11), at(16, 16, a - 0.1, 15)], BOLT, 1.6);
    });
    orb(s, 16, 16, 8, BOLT, { lift: 0.3 });
    orb(s, 14, 14, 3, BOLT, { lift: 0.6, outline: false });
  },
  corrente: (s) => {
    for (const [x, y] of [[6, 25], [26, 7]]) orb(s, x, y, 4.6, BOLT);
    bolt(s, [[7, 23], [10, 14], [16, 19], [19, 9], [25, 8]], BOLT, 2);
    bolt(s, [[8, 25], [15, 27], [19, 20], [26, 9]], BOLT, 1.4);
  },
  estatico: (s) => {
    body(s, ellipse(16, 26, 14, 4), BOLT, { bevel: 3, lift: -0.05 });
    for (const [x, h, d] of [[7, 13, -3], [16, 22, 2], [25, 16, 3]]) bolt(s, [[x, 26], [x + d, 26 - h * 0.4], [x - d * 0.6, 26 - h * 0.65], [x + d * 0.4, 26 - h]], BOLT, 2);
  },
  tempestade: (s) => {
    for (const [x, y, r] of [[9, 10, 6], [18, 7, 7.5], [25, 11, 5.5]]) orb(s, x, y, r, [M.iron], { lift: 0.1 });
    bolt(s, [[11, 15], [7, 22], [11, 22], [6, 31]], BOLT, 2);
    bolt(s, [[22, 14], [18, 21], [22, 21], [19, 29]], BOLT, 2.4);
  },
  iradoceu: (s) => {
    eye(s, 16, 8, 13, 6, BOLT);
    bolt(s, [[16, 14], [11, 21], [17, 21], [12, 31]], BOLT, 3);
    bolt(s, [[7, 13], [3, 20], [6, 21], [2, 27]], BOLT, 1.4);
    bolt(s, [[25, 13], [29, 20], [26, 21], [30, 27]], BOLT, 1.4);
  },

  // ---------- vento ----------
  navalha: (s) => {
    crescent(s, 14, 13, 13, -PI * 0.75, PI * 0.3, WIND, 7);
    crescent(s, 18, 19, 12, PI * 0.25, PI * 1.3, WIND, 6);
  },
  rajada: (s) => {
    for (const [y, x, w] of [[8, 4, 16], [15, 1, 22], [22, 6, 14]]) body(s, tube([[x, y], [x + w * 0.6, y - 2], [x + w, y]], [0.4, 2, 1]), WIND, { bevel: 2 });
    sword(s, 10, 27, 30, 5, WIND);
  },
  ciclone: (s) => {
    for (const [y, rx] of [[5, 13], [11, 10.5], [17, 8], [22, 5.5], [27, 3]]) {
      body(s, tube(many(10, (i) => [16 + Math.cos(-0.4 + i * 0.66) * rx, y + Math.sin(-0.4 + i * 0.66) * 2.6]), [0.6, 1.8]), WIND, { bevel: 2 });
    }
  },
  manto: (s) => {
    for (const d of [-1, 1]) crescent(s, 16, 16, 14, d > 0 ? -1.2 : PI - 1.2, d > 0 ? 1.2 : PI + 1.2, WIND, 4);
    for (const [x, y, a] of [[16, 6, 0.6], [11, 17, 2.4], [20, 20, -0.7]]) {
      poly_(s, [at(x, y, a, -5), at(x, y, a + PI / 2, 3), at(x, y, a, 6), at(x, y, a - PI / 2, 3)], [M.moss], { bevel: 2.5 });
      line(s, [at(x, y, a, -5), at(x, y, a, 5)], 0xb8e070);
    }
  },
  tufao: (s) => {
    poly_(s, [[2, 4], [30, 4], [23, 12], [21, 20], [17, 30], [13, 29], [12, 20], [9, 12]], WIND, { bevel: 7 });
    for (const [y, x0, x1] of [[9, 7, 26], [15, 11, 22], [21, 13, 20]]) shine(s, [[x0, y - 2], [(x0 + x1) / 2, y + 1], [x1, y - 3]], WIND);
  },
  guilhotina: (s) => {
    for (const x of [3, 29]) body(s, tube([[x, 2], [x, 30]], [1.6, 1.6]), [M.darkfur], { bevel: 1.6 });
    body(s, tube([[3, 3], [29, 3]], [1.6, 1.6]), [M.darkfur], { bevel: 1.6 });
    poly_(s, [[5, 9], [27, 9], [27, 16], [5, 27]], WIND, { bevel: 5 });
    shine(s, [[6, 26], [26, 16]], [0, WHITE], 2);
  },
  olho: (s) => {
    for (const from of [0, PI]) crescent(s, 16, 16, 15, from + 0.15, from + PI * 0.9, WIND, 5);
    ring(s, 16, 16, 9.5, WIND, 1.4, 0.8, PI * 2);
    eye(s, 16, 16, 7, 4.5, WIND);
  },
};

export function paintIcon(id) {
  const s = surface(ICON, ICON);
  ICONS[id](s);
  return s;
}
