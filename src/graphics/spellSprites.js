// Sprites das técnicas (dados puros, motor de sculpt.js). Cada afinidade pinta o próprio jogo de peças uma vez;
// depois o combate só move imagens prontas, sem redesenhar formas a cada quadro.
// Peças: bolt (projétil, aponta para +x), bit (fragmento), spike (sobe do chão), floor (piso), blade (meia-lua),
// orb (núcleo), lance (lança), column (pedaço de feixe, empilha), ring (anel com os motivos), sigil (selo no chão), extra (o que só ela tem).
import { dot, ellipse, form, hash, line, poly, surface, tube, vnoise } from './sculpt.js';

const TAU = Math.PI * 2;
const mat = (ramp, rim, tex) => ({ ramp, rim, tex });
const grain = (x, y, s) => (vnoise(x / 3, y / 3, s) - 0.5) * 0.22 + (hash(x, y, s) < 0.035 ? 0.4 : 0);
const facet = (x, y, s) => Math.sign(vnoise((x + y) / 9, (x - y) / 4, s) - 0.5) * 0.13 + (hash(x, y, s) < 0.02 ? 0.5 : 0);
const lick = (x, y, s) => (vnoise(x / 5 + vnoise(x / 4, y / 4, s + 4) * 2, y / 3, s) - 0.5) * 0.7;

const ICE = mat([0x123a66, 0x1f5f94, 0x3a8cc4, 0x6ab9e4, 0xa8def6, 0xf0fcff], 0xc8f0ff, facet);
const DEEP = mat([0x081c3a, 0x10305a, 0x1c4a80, 0x2e6aa6, 0x4c92c8, 0x86c0e8], 0x9ad8ff, facet);
const SHADE = mat([0x07030f, 0x140826, 0x26103f, 0x3c1a63, 0x5c2c92, 0x9a62d0], 0xc08aff, grain);
const VOID = mat([0x030108, 0x080312, 0x10061e, 0x1a0a2e, 0x2a1248, 0x3e1c66], 0x8a4fd0, grain);
const RADIANT = mat([0x8a5a14, 0xbc8a26, 0xe4b84a, 0xf6da7e, 0xfff0b8, 0xffffff], 0xfff4c0, facet);
const EMBER = mat([0x4a0c06, 0x86180a, 0xc23810, 0xee6a1c, 0xffa83a, 0xffe27a], 0xffd060, lick);
const CORE = mat([0xb84a10, 0xe8801c, 0xffb030, 0xffd458, 0xffec9a, 0xfffbe0], 0xfff0b0, lick);
const ROCK = mat([0x120a0a, 0x241512, 0x3a221a, 0x523024, 0x6e4232, 0x8e5a40], 0xff8a40, grain);
const VOLT = mat([0x6a5200, 0x9a7c08, 0xd0b014, 0xf5e030, 0xfff47a, 0xffffff], 0xfffbd0, grain);
const AIR = mat([0x0e4a3e, 0x1c6e5a, 0x349678, 0x5cc09c, 0x9ee6c8, 0xeafff6], 0xd0ffec, lick);
const LEAF = mat([0x0c2a18, 0x174426, 0x2a6636, 0x468a46, 0x70b45c, 0xa8dc80], 0xd0ffb0, grain);

const paint = (w, h, draw) => {
  const s = surface(w, h);
  draw(s);
  return s;
};
const P = (s, points, m, extra) => form(s, poly(points), m, { bevel: 3, shadow: false, ...extra });
const E = (s, x, y, rx, ry, m, extra) => form(s, ellipse(x, y, rx, ry), m, { bevel: Math.max(2, Math.min(rx, ry) * 0.7), shadow: false, ...extra });
const T = (s, points, radii, m, extra) => form(s, tube(points, radii), m, { bevel: 3, shadow: false, ...extra });
const around = (cx, cy, rx, ry, k, n) => [cx + Math.cos((k / n) * TAU) * rx, cy + Math.sin((k / n) * TAU) * ry];
const ringShape = (cx, cy, rx, ry, thick) => ({
  box: [cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1],
  has: (x, y) => {
    const out = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
    const inn = ((x - cx) / (rx - thick)) ** 2 + ((y - cy) / (ry - thick)) ** 2;
    return out <= 1 && inn > 1;
  },
});

// Cristal de pé com três faces e aresta iluminada: serve ao gelo e à luz.
function crystal(s, cx, base, half, height, m, dark, lean = 0) {
  const tip = [cx + lean, base - height];
  const shoulder = base - height * 0.68;
  P(s, [[cx - half, base], [cx - half * 0.85 + lean * 0.5, shoulder], tip, [cx + lean * 0.4, base]], m, { seed: Math.round(cx) });
  P(s, [[cx + lean * 0.4, base], tip, [cx + half * 0.85 + lean * 0.5, shoulder], [cx + half, base]], dark, { seed: Math.round(cx) + 3 });
  line(s, [[cx - half * 0.3, base - 2], [cx - half * 0.25 + lean * 0.5, shoulder], tip], 0xf6ffff);
  line(s, [[cx + half * 0.45, base - 4], [cx + half * 0.5 + lean * 0.5, shoulder + 3]], 0x9ad8ff);
}

// Caco alongado, pontudo nas duas pontas, com facetas: o estilhaço.
function shard(s, x1, x2, cy, half, m, dark, seed = 1) {
  const mid = x1 + (x2 - x1) * 0.38;
  P(s, [[x1, cy], [mid, cy - half], [mid + 6, cy - half * 0.6], [x2, cy]], m, { seed });
  P(s, [[x1, cy], [x2, cy], [mid + 4, cy + half * 0.75], [mid - 3, cy + half]], dark, { seed: seed + 2 });
  line(s, [[x1 + 2, cy], [x2 - 2, cy]], 0xf6ffff);
  line(s, [[mid, cy - half + 1], [mid + 3, cy]], 0xffffff);
}

const flame = (s, cx, base, half, height, m, lean, seed) =>
  P(s, [[cx - half, base], [cx - half * 1.1, base - height * 0.3], [cx - half * 0.3, base - height * 0.55], [cx + lean, base - height],
    [cx + half * 0.25, base - height * 0.6], [cx + half * 0.9, base - height * 0.72], [cx + half * 1.1, base - height * 0.28], [cx + half, base]], m, { seed, outline: false });

function jag(points, x1, y1, x2, y2, n, amp, seed) {
  for (let i = 0; i <= n; i++) {
    const off = i === 0 || i === n ? 0 : (hash(i, seed, 7) - 0.5) * 2 * amp;
    const [dx, dy] = [x2 - x1, y2 - y1];
    const len = Math.hypot(dx, dy) || 1;
    points.push([x1 + (dx * i) / n - (dy / len) * off, y1 + (dy * i) / n + (dx / len) * off]);
  }
  return points;
}
function bolt(s, x1, y1, x2, y2, width, seed, amp = 5) {
  const points = jag([], x1, y1, x2, y2, 6, amp, seed);
  T(s, points, [Math.max(0.6, width * 0.4), width], VOLT);
  line(s, points, 0xffffff);
  // galhos curtos
  for (const i of [2, 4]) line(s, [points[i], [points[i][0] + 5, points[i][1] + (hash(i, seed) - 0.5) * 14]], 0xfff47a);
}

const crescent = (s, cx, cy, r, m, inner = 0.72) => {
  const outer = Array.from({ length: 13 }, (_, i) => {
    const a = -1.5 + (i / 12) * 3;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
  const back = Array.from({ length: 13 }, (_, i) => {
    const a = 1.5 - (i / 12) * 3;
    return [cx - r * 0.42 + Math.cos(a) * r * inner, cy + Math.sin(a) * r * 0.99];
  });
  P(s, [...outer, ...back], m);
  line(s, outer.slice(1, -1), 0xffffff);
  line(s, outer.slice(3, -3).map(([x, y]) => [x - 4, y]), m.ramp[4]);
};

// Anel com um motivo repetido em volta.
function ring(m, motif, n) {
  return paint(128, 128, (s) => {
    form(s, ringShape(64, 64, 52, 52, 4), m, { shadow: false, bevel: 2 });
    for (let k = 0; k < n; k++) motif(s, ...around(64, 64, 52, 52, k, n), (k / n) * TAU, k);
  });
}
// Selo deitado no chão: dois anéis achatados, raios e marcas.
function sigil(m, mark, points) {
  return paint(128, 44, (s) => {
    form(s, ringShape(64, 22, 62, 20, 3), m, { shadow: false, bevel: 2 });
    form(s, ringShape(64, 22, 42, 13, 2), m, { shadow: false, bevel: 1 });
    const star = Array.from({ length: points + 1 }, (_, k) => around(64, 22, 42, 13, (k * 2) % points, points));
    line(s, star, m.ramp[4]);
    for (let k = 0; k < 12; k++) mark(s, ...around(64, 22, 52, 16.5, k, 12), k);
  });
}

const KITS = {
  gelo: () => ({
    bolt: [0, 1, 2].map((i) => paint(48, 22, (s) => {
      shard(s, 2 + i * 2, 46, 11, 8 - i, ICE, DEEP, i + 1);
      shard(s, 6, 26, 5 - i, 3, ICE, DEEP, i + 5);
      shard(s, 4, 22, 17 + i, 3, ICE, DEEP, i + 9);
    })),
    bit: [
      paint(14, 14, (s) => { P(s, [[1, 9], [6, 1], [13, 5], [7, 12]], ICE); line(s, [[2, 9], [12, 5]], 0xffffff); }),
      paint(12, 12, (s) => { P(s, [[1, 2], [11, 4], [4, 11]], ICE); dot(s, 4, 4, 0xffffff); }),
      paint(10, 16, (s) => { P(s, [[5, 0], [9, 9], [4, 15], [1, 7]], DEEP); line(s, [[5, 1], [4, 13]], 0xc8f0ff); }),
    ],
    spike: [0, 1, 2].map((i) => paint(30, 78, (s) => {
      crystal(s, 15 + (i - 1), 77, 8, 74 - i * 8, ICE, DEEP, (i - 1) * 2);
      crystal(s, 6, 77, 4, 26 + i * 5, DEEP, DEEP, -2);
      crystal(s, 24, 77, 5, 36 - i * 6, ICE, DEEP, 3);
    })),
    floor: [paint(132, 34, (s) => {
      E(s, 66, 19, 64, 13, DEEP, { bevel: 4 });
      E(s, 60, 17, 46, 9, ICE, { bevel: 3, outline: false });
      for (let k = 0; k < 9; k++) {
        const [x, y] = around(66, 19, 54, 10, k, 9);
        crystal(s, x, y + 3, 3, 6 + (k % 3) * 3, ICE, DEEP, (x - 66) / 14);
      }
      for (const [x, y, dx] of [[30, 18, 22], [62, 14, 30], [70, 23, 26], [92, 17, -18]]) line(s, [[x, y], [x + dx / 2, y - 3], [x + dx, y + 1]], 0xf0fcff);
    })],
    blade: [paint(56, 56, (s) => crescent(s, 30, 28, 24, ICE))],
    orb: [paint(44, 44, (s) => {
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU;
        P(s, [around(22, 22, 8, 8, k - 0.5, 6), [22 + Math.cos(a) * 21, 22 + Math.sin(a) * 21], around(22, 22, 8, 8, k + 0.5, 6)], k % 2 ? ICE : DEEP);
      }
      E(s, 22, 22, 9, 9, ICE);
      dot(s, 19, 19, 0xffffff);
    })],
    column: [paint(48, 40, (s) => {
      crystal(s, 24, 39, 14, 39, ICE, DEEP);
      crystal(s, 8, 39, 7, 30, DEEP, DEEP, -3);
      crystal(s, 40, 39, 7, 34, ICE, DEEP, 3);
    })],
    ring: [ring(ICE, (s, x, y, a) => P(s, [[x + Math.cos(a) * 12, y + Math.sin(a) * 12], [x - Math.sin(a) * 4, y + Math.cos(a) * 4], [x - Math.cos(a) * 8, y - Math.sin(a) * 8], [x + Math.sin(a) * 4, y - Math.cos(a) * 4]], ICE), 14)],
    sigil: [sigil(ICE, (s, x, y, k) => crystal(s, x, y + 3, 2, 6 + (k % 2) * 3, ICE, DEEP), 6)],
    extra: [paint(64, 84, (s) => {
      crystal(s, 32, 82, 18, 80, ICE, DEEP);
      crystal(s, 14, 82, 11, 56, DEEP, DEEP, -6);
      crystal(s, 50, 82, 11, 64, ICE, DEEP, 6);
      crystal(s, 22, 82, 7, 34, ICE, DEEP, -2);
      crystal(s, 44, 82, 6, 26, ICE, DEEP, 3);
    })],
  }),

  sombras: () => ({
    bolt: [0, 1, 2].map((i) => paint(48, 24, (s) => {
      for (const [dy, bend] of [[-7 - i, -3], [0, 0], [7 + i, 3]]) {
        T(s, [[4, 12 + dy * 0.4], [22, 12 + dy], [36, 12 + dy * 0.9 + bend], [46, 12 + dy * 0.4 + bend * 2]], [4.5, 0.6], SHADE);
        line(s, [[20, 11 + dy], [34, 11 + dy * 0.9 + bend], [45, 12 + dy * 0.4 + bend * 2]], 0xd9b3ff);
      }
      E(s, 9, 12, 8, 7, VOID);
      dot(s, 11, 10, 0xf0dcff);
    })),
    bit: [
      paint(12, 12, (s) => { E(s, 6, 6, 5, 5, VOID); dot(s, 5, 4, 0xc08aff); }),
      paint(16, 10, (s) => T(s, [[1, 8], [7, 2], [15, 4]], [3, 0.5], SHADE)),
      paint(10, 10, (s) => P(s, [[0, 5], [5, 0], [9, 6], [4, 9]], SHADE)),
    ],
    spike: [0, 1, 2].map((i) => paint(30, 78, (s) => {
      T(s, [[15, 77], [12 + i * 3, 52], [17 - i * 2, 28], [13 + i * 4, 2 + i * 6]], [9, 0.6], VOID);
      line(s, [[14, 70], [11 + i * 3, 52], [16 - i * 2, 28], [13 + i * 4, 4 + i * 6]], 0xa672e8);
      for (const [y, dir] of [[62, -1], [46, 1], [32, -1]]) T(s, [[14, y], [14 + dir * 7, y - 6], [14 + dir * 11, y - 13]], [3.5, 0.5], SHADE);
    })),
    floor: [paint(132, 34, (s) => {
      E(s, 66, 19, 64, 12, VOID, { bevel: 3 });
      E(s, 66, 18, 40, 8, SHADE, { bevel: 4, outline: false });
      E(s, 66, 18, 22, 5, VOID, { bevel: 2 });
      for (let k = 0; k < 8; k++) {
        const [x, y] = around(66, 19, 60, 11, k, 8);
        line(s, [[66 + (x - 66) * 0.5, 19 + (y - 19) * 0.5], [x, y - 3], [x + (x > 66 ? 6 : -6), y - 1]], 0x7a3fc4);
      }
    })],
    blade: [paint(56, 56, (s) => crescent(s, 30, 28, 24, SHADE))],
    orb: [paint(48, 48, (s) => {
      for (let k = 0; k < 11; k++) T(s, [[24, 24], around(24, 24, 17, 17, k + 0.3, 11), around(24, 24, 23, 23, k + 0.9, 11)], [4, 0.5], SHADE);
      E(s, 24, 24, 15, 15, VOID, { bevel: 5 });
      form(s, ringShape(24, 24, 15, 15, 2), SHADE, { shadow: false, outline: false, bevel: 1 });
      line(s, [[16, 18], [20, 14], [26, 13]], 0xe8d0ff);
    })],
    column: [paint(48, 40, (s) => {
      for (const [x, lean] of [[12, 8], [24, -9], [36, 6]]) T(s, [[x, 40], [x + lean, 24], [x - lean * 0.4, 10], [x, 0]], [6, 5], x === 24 ? VOID : SHADE);
      line(s, [[24, 40], [16, 24], [27, 10], [24, 0]], 0xc08aff);
    })],
    ring: [ring(SHADE, (s, x, y, a) => T(s, [[x, y], [x + Math.cos(a + 0.7) * 8, y + Math.sin(a + 0.7) * 8], [x + Math.cos(a + 1.5) * 13, y + Math.sin(a + 1.5) * 13]], [4, 0.5], SHADE), 12)],
    sigil: [sigil(SHADE, (s, x, y, k) => T(s, [[x, y + 2], [x + (k % 2 ? 2 : -2), y - 4], [x, y - 8]], [2, 0.5], VOID), 5)],
    // mão que sobe da treva
    extra: [paint(40, 62, (s) => {
      T(s, [[20, 61], [17, 44], [20, 32]], [8, 6], VOID);
      E(s, 20, 29, 9, 8, SHADE);
      for (const [x0, x1, x2, y2] of [[13, 5, 3, 12], [17, 13, 14, 2], [22, 23, 26, 1], [27, 32, 35, 9]]) {
        T(s, [[x0, 28], [x1, 17], [x2, y2]], [3.4, 0.6], SHADE);
        dot(s, x2, y2, 0xf0dcff);
      }
      T(s, [[27, 32], [35, 28], [37, 20]], [3.6, 0.6], SHADE);
    }), paint(36, 24, (s) => {
      // corvo de sombra
      P(s, [[18, 10], [4, 1], [9, 8], [1, 9], [10, 13], [6, 17], [17, 16]], VOID);
      P(s, [[18, 10], [27, 0], [24, 8], [33, 6], [25, 13], [30, 17], [19, 16]], SHADE);
      E(s, 20, 14, 8, 5, VOID);
      P(s, [[26, 11], [35, 14], [26, 16]], SHADE);
      dot(s, 25, 13, 0xf0dcff);
    })],
  }),

  luz: () => ({
    bolt: [0, 1, 2].map((i) => paint(48, 26, (s) => {
      shard(s, 2, 34, 13, 4, RADIANT, RADIANT, i);
      crescent(s, 30, 13, 12 - i * 0.6, RADIANT, 0.8);
    })),
    bit: [
      paint(14, 14, (s) => { P(s, [[7, 0], [9, 5], [13, 7], [9, 9], [7, 13], [5, 9], [0, 7], [5, 5]], RADIANT); dot(s, 7, 7, 0xffffff); }),
      paint(10, 10, (s) => { P(s, [[5, 0], [9, 5], [5, 9], [0, 5]], RADIANT); }),
      paint(20, 9, (s) => { T(s, [[1, 5], [9, 3], [19, 4]], [1, 3], RADIANT); line(s, [[2, 5], [18, 4]], 0xffffff); }),
    ],
    spike: [0, 1, 2].map((i) => paint(30, 78, (s) => {
      crystal(s, 15, 77, 6, 75 - i * 9, RADIANT, RADIANT);
      crystal(s, 6, 77, 3, 30 + i * 6, RADIANT, RADIANT, -3);
      crystal(s, 24, 77, 3, 38 - i * 5, RADIANT, RADIANT, 3);
    })),
    floor: [paint(132, 34, (s) => {
      for (let k = 0; k < 16; k++) {
        const [x, y] = around(66, 19, 64, 13, k, 16);
        line(s, [[66 + (x - 66) * 0.55, 19 + (y - 19) * 0.55], [x, y]], 0xf6da7e);
      }
      form(s, ringShape(66, 19, 50, 11, 4), RADIANT, { shadow: false, bevel: 2 });
      E(s, 66, 19, 24, 6, RADIANT, { bevel: 3, outline: false });
    })],
    blade: [paint(56, 56, (s) => crescent(s, 30, 28, 24, RADIANT))],
    orb: [paint(48, 48, (s) => {
      for (let k = 0; k < 16; k++) {
        const far = k % 2 ? 16 : 23;
        P(s, [around(24, 24, 7, 7, k - 0.7, 16), around(24, 24, far, far, k, 16), around(24, 24, 7, 7, k + 0.7, 16)], RADIANT);
      }
      E(s, 24, 24, 10, 10, RADIANT, { bevel: 6 });
      E(s, 22, 22, 4, 4, RADIANT, { outline: false });
    })],
    column: [paint(48, 40, (s) => {
      P(s, [[8, 0], [40, 0], [40, 40], [8, 40]], RADIANT, { bevel: 12, outline: false });
      for (const x of [2, 6, 42, 46]) line(s, [[x, 0], [x, 39]], 0xf6da7e);
      for (const x of [20, 27]) line(s, [[x, 0], [x, 39]], 0xffffff, 2);
      for (const y of [6, 26]) line(s, [[12, y + 6], [24, y], [36, y + 6]], 0xffffff);
    })],
    ring: [ring(RADIANT, (s, x, y, a, k) => P(s, [[x - Math.sin(a) * 4, y + Math.cos(a) * 4], [x + Math.cos(a) * (k % 2 ? 7 : 12), y + Math.sin(a) * (k % 2 ? 7 : 12)], [x + Math.sin(a) * 4, y - Math.cos(a) * 4]], RADIANT), 16)],
    sigil: [sigil(RADIANT, (s, x, y) => { line(s, [[x - 3, y], [x + 3, y]], 0xffffff); line(s, [[x, y - 4], [x, y + 3]], 0xffffff); }, 7)],
    // lança da aurora, apontada para baixo
    extra: [paint(22, 76, (s) => {
      T(s, [[11, 1], [11, 52]], [1.4, 2.6], RADIANT);
      P(s, [[11, 75], [4, 56], [11, 48], [18, 56]], RADIANT);
      P(s, [[2, 46], [11, 51], [20, 46], [11, 57]], RADIANT);
      line(s, [[11, 50], [11, 73]], 0xffffff);
      for (const y of [8, 16]) P(s, [[11, y], [2, y - 6], [11, y + 5], [20, y - 6]], RADIANT);
    })],
  }),

  chamas: () => ({
    bolt: [0, 1, 2].map((i) => paint(52, 26, (s) => {
      P(s, [[1, 9 + i * 3], [16, 7], [30, 2], [42, 4], [50, 13], [42, 22], [28, 23], [14, 20 - i], [3, 22 - i * 4], [13, 14]], EMBER, { bevel: 6, seed: i + 2, outline: false });
      E(s, 39, 13, 10, 8, CORE, { outline: false });
      E(s, 42, 12, 4, 3, CORE, { outline: false });
      line(s, [[6, 10 + i * 3], [20, 11], [32, 9]], 0xffe27a);
    })),
    bit: [
      paint(10, 14, (s) => flame(s, 5, 13, 4, 12, EMBER, 1, 1)),
      paint(8, 8, (s) => { E(s, 4, 4, 3, 3, CORE, { outline: false }); }),
      paint(12, 12, (s) => { P(s, [[1, 5], [6, 1], [11, 6], [7, 11], [2, 9]], ROCK); line(s, [[3, 6], [6, 5], [9, 7]], 0xffa83a); }),
    ],
    spike: [0, 1, 2].map((i) => paint(34, 80, (s) => {
      flame(s, 17, 79, 13, 77 - i * 6, EMBER, (i - 1) * 6, i + 1);
      flame(s, 9, 79, 7, 40 + i * 6, EMBER, -4, i + 4);
      flame(s, 26, 79, 7, 46 - i * 6, EMBER, 4, i + 7);
      flame(s, 17, 79, 7, 46 - i * 4, CORE, (1 - i) * 3, i + 10);
    })),
    floor: [paint(132, 34, (s) => {
      E(s, 66, 19, 64, 13, ROCK, { bevel: 4 });
      for (const [a, b, c] of [[[10, 19], [34, 14], [54, 22]], [[54, 22], [78, 15], [104, 22]], [[34, 14], [50, 9], [72, 10]], [[78, 15], [96, 11], [122, 18]], [[54, 22], [64, 29], [88, 27]]]) {
        line(s, [a, b, c], 0xee6a1c, 2);
        line(s, [a, b, c], 0xffe27a);
      }
      for (let k = 0; k < 10; k++) {
        const [x, y] = around(66, 19, 52, 10, k, 10);
        flame(s, x, y + 2, 3, 6 + (k % 3) * 4, EMBER, (k % 2) * 3 - 1, k);
      }
    })],
    blade: [paint(56, 56, (s) => crescent(s, 30, 28, 24, EMBER))],
    orb: [paint(48, 48, (s) => {
      for (let k = 0; k < 12; k++) T(s, [around(24, 24, 9, 9, k, 12), around(24, 24, 17, 17, k + 0.5, 12), around(24, 24, 23, 23, k + 1.4, 12)], [5, 0.5], EMBER, { outline: false });
      E(s, 24, 24, 14, 14, EMBER, { bevel: 6, outline: false });
      E(s, 23, 23, 9, 9, CORE, { bevel: 5, outline: false });
    })],
    column: [paint(48, 40, (s) => {
      P(s, [[8, 40], [4, 26], [12, 16], [6, 6], [14, 0], [34, 0], [42, 8], [36, 18], [45, 28], [40, 40]], EMBER, { bevel: 8, outline: false });
      P(s, [[18, 40], [15, 24], [22, 12], [19, 0], [30, 0], [27, 14], [34, 26], [30, 40]], CORE, { bevel: 4, outline: false });
    })],
    ring: [ring(EMBER, (s, x, y, a) => T(s, [[x, y], [x + Math.cos(a + 0.5) * 7, y + Math.sin(a + 0.5) * 7], [x + Math.cos(a + 1.1) * 12, y + Math.sin(a + 1.1) * 12]], [5, 0.5], EMBER, { outline: false }), 18)],
    sigil: [sigil(EMBER, (s, x, y, k) => flame(s, x, y + 2, 2.5, 7 + (k % 2) * 3, CORE, 1, k), 5)],
    // meteoro em brasa
    extra: [paint(46, 46, (s) => {
      P(s, [[5, 3], [20, 12], [30, 10], [14, 24], [3, 20], [12, 18]], EMBER, { outline: false });
      P(s, [[16, 20], [30, 14], [42, 24], [40, 38], [28, 44], [16, 36]], ROCK, { bevel: 6 });
      for (const points of [[[20, 24], [28, 28], [26, 38]], [[28, 28], [38, 24]], [[28, 28], [36, 38]]]) {
        line(s, points, 0xee6a1c, 2);
        line(s, points, 0xffe27a);
      }
      form(s, ringShape(29, 29, 15, 16, 2), EMBER, { shadow: false, outline: false, bevel: 1 });
    })],
  }),

  relampago: () => ({
    bolt: [0, 1, 2].map((i) => paint(52, 24, (s) => {
      bolt(s, 2, 12, 46, 12, 2.6, i + 1, 7);
      E(s, 45, 12, 5, 5, VOLT, { outline: false });
      for (const d of [-1, 1]) line(s, [[44, 12], [49, 12 + d * 6], [51, 12 + d * 10]], 0xffffff);
    })),
    bit: [
      paint(14, 14, (s) => { line(s, [[1, 3], [7, 6], [4, 8], [12, 12]], 0xf5e030, 2); line(s, [[1, 3], [7, 6], [4, 8], [12, 12]], 0xffffff); }),
      paint(10, 10, (s) => { P(s, [[5, 0], [6, 4], [10, 5], [6, 6], [5, 10], [4, 6], [0, 5], [4, 4]], VOLT, { outline: false }); }),
      paint(12, 8, (s) => line(s, [[0, 6], [5, 1], [6, 5], [11, 2]], 0xfff47a)),
    ],
    spike: [0, 1, 2].map((i) => paint(30, 80, (s) => {
      bolt(s, 15, 79, 8 + i * 7, 2 + i * 7, 3.4, i + 3, 8);
      bolt(s, 15, 70, i % 2 ? 2 : 28, 44, 1.6, i + 11, 4);
    })),
    floor: [paint(132, 34, (s) => {
      form(s, ringShape(66, 19, 64, 13, 3), VOLT, { shadow: false, bevel: 1 });
      for (let k = 0; k < 7; k++) {
        const [x, y] = around(66, 19, 60, 11, k, 7);
        const points = jag([], 66, 19, x, y, 5, 4, k);
        line(s, points, 0xd0b014, 2);
        line(s, points, 0xfffbd0);
      }
      E(s, 66, 19, 10, 4, VOLT, { outline: false });
    })],
    blade: [paint(56, 56, (s) => crescent(s, 30, 28, 24, VOLT))],
    orb: [0, 1].map((i) => paint(48, 48, (s) => {
      for (let k = 0; k < 7; k++) {
        const [x, y] = around(24, 24, 23, 23, k + i * 0.5, 7);
        bolt(s, 24, 24, x, y, 1.6, k + i * 9, 4);
      }
      E(s, 24, 24, 9, 9, VOLT, { bevel: 6, outline: false });
      E(s, 23, 23, 4, 4, VOLT, { outline: false });
    })),
    column: [0, 1].map((i) => paint(48, 40, (s) => {
      bolt(s, 24, 0, 24, 40, 6, 21 + i, 9);
      bolt(s, 14, 0, 10, 40, 1.4, 31 + i, 6);
      bolt(s, 34, 0, 38, 40, 1.4, 41 + i, 6);
    })),
    ring: [ring(VOLT, (s, x, y, a, k) => bolt(s, x, y, x + Math.cos(a + 0.4) * 11, y + Math.sin(a + 0.4) * 11, 1.6, k, 4), 14)],
    sigil: [sigil(VOLT, (s, x, y, k) => line(s, [[x - 2, y - 5], [x + 2, y - 1], [x - 1, y], [x + 2, y + 4]], k % 2 ? 0xffffff : 0xfff47a), 8)],
    // arco deitado, para a corrente
    extra: [0, 1].map((i) => paint(64, 20, (s) => bolt(s, 0, 10, 63, 10, 2.8, 51 + i * 4, 8))),
  }),

  vento: () => ({
    bolt: [0, 1, 2].map((i) => paint(48, 28, (s) => {
      crescent(s, 30, 14, 13, AIR, 0.82);
      for (const [y, x] of [[5 + i, 6], [14, 2], [23 - i, 9]]) line(s, [[x, y], [x + 12, y], [x + 18, y + (14 - y) * 0.15]], 0x9ee6c8);
    })),
    bit: [
      paint(14, 10, (s) => { P(s, [[0, 6], [6, 1], [13, 3], [8, 8]], LEAF); line(s, [[1, 6], [12, 3]], 0xd0ffb0); }),
      paint(12, 8, (s) => { line(s, [[0, 6], [4, 2], [9, 1], [11, 3]], 0xeafff6); line(s, [[2, 7], [6, 4], [10, 4]], 0x5cc09c); }),
      paint(10, 10, (s) => { P(s, [[1, 5], [8, 1], [9, 8]], AIR); }),
    ],
    spike: [0, 1, 2].map((i) => paint(34, 80, (s) => {
      for (let k = 0; k < 9; k++) {
        const y = 76 - k * 8.4;
        const half = 4 + k * 1.3;
        const x = 17 + Math.sin(k * 1.4 + i * 2) * 3;
        line(s, [[x - half, y], [x - half * 0.4, y + 3], [x + half * 0.5, y + 2], [x + half, y - 2]], k % 2 ? 0x9ee6c8 : 0x5cc09c, 2);
        line(s, [[x - half * 0.4, y + 2], [x + half * 0.4, y + 1]], 0xeafff6);
      }
    })),
    floor: [paint(132, 34, (s) => {
      for (const [rx, ry, color] of [[64, 13, 0x349678], [46, 9, 0x5cc09c], [28, 6, 0x9ee6c8]]) {
        for (let k = 0; k < 3; k++) line(s, Array.from({ length: 9 }, (_, i) => around(66, 19, rx, ry, k * 8 + i + rx, 24)), color, 2);
      }
      for (let k = 0; k < 8; k++) {
        const [x, y] = around(66, 19, 56, 11, k, 8);
        P(s, [[x - 4, y], [x, y - 3], [x + 5, y - 1], [x, y + 2]], LEAF);
      }
    })],
    blade: [paint(56, 56, (s) => crescent(s, 30, 28, 25, AIR, 0.78))],
    orb: [paint(48, 48, (s) => {
      for (let k = 0; k < 3; k++) {
        T(s, Array.from({ length: 10 }, (_, i) => around(24, 24, 4 + i * 2, 4 + i * 2, k * 8 + i * 1.6, 24)), [4, 0.6], AIR);
      }
      E(s, 24, 24, 5, 5, AIR);
    })],
    column: [paint(48, 40, (s) => {
      for (let k = 0; k < 5; k++) {
        const y = 4 + k * 8;
        line(s, [[4, y - 3], [14, y + 3], [32, y + 3], [44, y - 3]], k % 2 ? 0x9ee6c8 : 0x349678, 3);
        line(s, [[14, y + 2], [30, y + 2]], 0xeafff6);
      }
    })],
    ring: [ring(AIR, (s, x, y, a) => T(s, [[x, y], [x + Math.cos(a + 1.3) * 9, y + Math.sin(a + 1.3) * 9], [x + Math.cos(a + 1.9) * 16, y + Math.sin(a + 1.9) * 16]], [3.5, 0.4], AIR), 12)],
    sigil: [sigil(AIR, (s, x, y, k) => P(s, [[x - 3, y], [x + 1, y - 3], [x + 4, y - 1], [x, y + 2]], k % 2 ? LEAF : AIR), 9)],
    // lâmina grande que cai, apontada para baixo
    extra: [paint(34, 78, (s) => {
      P(s, [[17, 77], [6, 52], [4, 30], [10, 10], [17, 2], [15, 26], [19, 46], [28, 58]], AIR, { bevel: 5 });
      line(s, [[17, 75], [7, 52], [5, 30], [11, 11], [17, 3]], 0xffffff);
      line(s, [[16, 68], [11, 48], [10, 28], [13, 16]], 0x9ee6c8);
    })],
  }),
};

// Lança: ponta em folha, colarinho, haste que afina e duas farpas. Aponta para +x.
const LANCE = { sombras: [SHADE, VOID], luz: [RADIANT, RADIANT], chamas: [CORE, EMBER], gelo: [ICE, DEEP], relampago: [VOLT, VOLT], vento: [AIR, AIR] };
function lance(affinity) {
  const [head, shaft] = LANCE[affinity];
  return paint(72, 20, (s) => {
    T(s, [[1, 10], [26, 10], [50, 10]], [0.6, 2, 2.4], shaft);
    P(s, [[44, 10], [38, 3], [53, 8]], shaft);
    P(s, [[44, 10], [38, 17], [53, 12]], shaft);
    P(s, [[46, 10], [55, 3], [71, 10]], head, { seed: 5 });
    P(s, [[46, 10], [71, 10], [55, 17]], shaft, { seed: 7 });
    E(s, 48, 10, 3, 4, head);
    line(s, [[6, 10], [44, 10]], head.ramp[4]);
    line(s, [[50, 9], [69, 10]], 0xffffff);
    if (affinity === 'chamas') for (const [x, side] of [[40, -1], [30, 1], [20, -1]]) P(s, [[x, 10], [x - 4, 10 + side * 8], [x - 16, 10 + side * 5], [x - 7, 10 + side * 2]], EMBER, { outline: false });
    if (affinity === 'relampago') line(s, jag([], 4, 10, 54, 10, 7, 5, 3), 0xfffbd0);
    if (affinity === 'vento') for (const y of [5, 15]) line(s, [[10, y], [26, y - 1], [40, y]], 0xeafff6);
    if (affinity === 'sombras') for (const x of [14, 26, 36]) line(s, [[x, 8], [x - 8, 3]], 0x9a62d0);
  });
}

const cache = new Map();
export function spellSprites(affinity) {
  if (!cache.has(affinity)) cache.set(affinity, { ...KITS[affinity](), lance: [lance(affinity)] });
  return cache.get(affinity);
}
