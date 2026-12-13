// O detalhe das áreas fundas (puro): chão de cada lugar em várias versões, o que há caído nele e o que há
// preso nas paredes. Mesma forma do resto: cada chave é [largura, altura, pintura].
import { block, dot, ellipse, form, hash, line, mat, mix, poly, shade, TEX, tube, vnoise } from './artKit.js';
import { crystals, MATERIALS } from './sculpt.js';

const put = (s, x, y, c) => dot(s, x, y, c);
const each = (s, fn) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) fn(x, y); };

// mancha de borda irregular
function blob(s, cx, cy, rx, ry, color, seed, hard = 0.55) {
  for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) {
    for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + (vnoise(x / 3, y / 3, seed) - 0.5) * 0.9;
      if (d < hard || (d < 1 && (x + y) % 2 === 0)) put(s, x, y, color);
    }
  }
}

// risco torto com um fio de luz do lado de baixo
function fissure(s, x, y, angle, length, dark, light, seed) {
  let a = angle;
  for (let i = 0; i < length; i++) {
    put(s, x, y, dark);
    if (light !== null && i % 3) put(s, x, y + 1, light);
    a += (hash(i, seed) - 0.5) * 0.9;
    x += Math.cos(a);
    y += Math.sin(a);
    if (i === Math.floor(length / 2) && length > 9) fissure(s, x, y, a + 1.1, length / 3, dark, null, seed + 3);
  }
}

// cacos ou lascas soltas, cada uma com um lado claro
function chips(s, n, colors, seed, size = 3, spread = [3, 3, 29, 29]) {
  const [x0, y0, x1, y1] = spread;
  for (let i = 0; i < n; i++) {
    const [x, y] = [x0 + hash(i, seed) * (x1 - x0), y0 + hash(i, seed + 1) * (y1 - y0)];
    const r = 1 + hash(i, seed + 2) * size;
    const c = colors[i % colors.length];
    for (let j = 0; j < r; j++) {
      for (let k = 0; k <= r - j; k++) put(s, x + k, y + j, j === 0 ? mix(c, 0xffffff, 0.35) : c);
      put(s, x + r - j, y + j + 1, 0x18101f);
    }
  }
}

// ---------- chão ----------
// Lajes de `w` x `h` em vários tons, com quina iluminada, grão e furos. Fecha certo de tile para tile.
const tiles = (tones, w, h, seed, { offset = 0, round = 0, joint = 0.45, extra } = {}) => (s) => {
  each(s, (x, y) => {
    const row = Math.floor(y / h);
    const sx = (x + (row % 2) * offset) % 32;
    const col = Math.floor(sx / w);
    const [u, v] = [sx % w, y % h];
    const base = tones[Math.floor(hash(col, row, seed) * tones.length)];
    let c = shade(base, 0.92 + hash(row, col, seed + 1) * 0.16);
    c = mix(c, shade(c, 0.62), vnoise(x / 5, y / 5, seed + 2) * 0.55);
    if (hash(x, y, seed + 3) < 0.05) c = shade(c, 0.7);
    else if (hash(x, y, seed + 4) < 0.03) c = mix(c, 0xfff2c8, 0.2);
    if (u === 0 || v === 0) c = mix(c, 0xffffff, 0.14);
    if (u === w - 2 || v === h - 2) c = shade(c, 0.74);
    const corner = round && Math.min(u, w - 2 - u) + Math.min(v, h - 2 - v) < round;
    if (u === w - 1 || v === h - 1 || corner) c = mix(shade(base, joint), 0x180e28, 0.35);
    s.px[y * s.w + x] = c;
  });
  extra?.(s);
};

// Pedras de tamanhos diferentes. A borda do tile é sempre rejunte, então qualquer versão encaixa na outra.
const flags = (tones, { worn = 1.5, joint = 0.5 } = {}) => (seed, extra) => (s) => {
  const split = 10 + Math.floor(hash(seed, 1) * 13);
  const rows = [[0, split], [split, 32]].map(([y0, y1], r) => {
    const cuts = [0];
    while (cuts.at(-1) < 32) {
      const next = cuts.at(-1) + 9 + Math.floor(hash(seed, r, cuts.length) * 15);
      cuts.push(next > 25 ? 32 : next);
    }
    return { y0, y1, cuts };
  });
  each(s, (x, y) => {
    const r = y < split ? 0 : 1;
    const { y0, y1, cuts } = rows[r];
    const i = cuts.findIndex((c) => c > x) - 1;
    const [u, v, w, h] = [x - cuts[i], y - y0, cuts[i + 1] - cuts[i], y1 - y0];
    let c = shade(tones[Math.floor(hash(seed, r * 7 + i, 3) * tones.length)], 0.9 + hash(seed, i, r + 9) * 0.2);
    c = mix(c, shade(c, 0.6), vnoise(x / 6, y / 6, seed) * 0.6);
    if (hash(x, y, seed + 3) < 0.06) c = shade(c, 0.72);
    else if (hash(x, y, seed + 4) < 0.035) c = mix(c, 0xfff2c8, 0.2);
    // quinas gastas, cada uma de um jeito
    const corner = Math.min(u, w - 1 - u) + Math.min(v, h - 1 - v) < worn + vnoise(x / 2, y / 2, seed + 5) * 2.5;
    if (u === 1 || v === 1) c = mix(c, 0xffffff, 0.13);
    if (u === w - 1 || v === h - 1) c = shade(c, 0.76);
    if (u === 0 || v === 0 || corner) c = mix(shade(c, joint), 0x180e28, 0.45);
    s.px[y * s.w + x] = c;
  });
  extra?.(s);
};

const stain = (color, seed) => (s) => blob(s, 8 + hash(seed, 1) * 16, 8 + hash(seed, 2) * 16, 7, 5, color, seed, 0.35);
const broken = (color, seed) => (s) => fissure(s, 2 + hash(seed, 3) * 10, 3 + hash(seed, 4) * 20, 0.4, 26, shade(color, 0.4), mix(color, 0xffffff, 0.25), seed);
const moss = (seed) => (s) => {
  blob(s, 6 + hash(seed, 5) * 20, 6 + hash(seed, 6) * 20, 8, 5, 0x3f5a38, seed, 0.4);
  chips(s, 7, [0x6a8a48, 0x52703e], seed + 4, 1);
};
const grit = (colors, seed) => (s) => chips(s, 6, colors, seed, 2);

// Cinco versões de um chão: rachada, manchada, gasta, com limo ou cascalho.
const variants = (name, make, marks) => Object.fromEntries(marks.map((mark, i) => [`${name}-${i + 1}`, make(31 + i * 13, mark)]));

// ---------- o que há no chão ----------
const puddle = (deep, shine, seed) => (s) => {
  blob(s, 16, 18, 13, 8, shade(deep, 0.7), seed, 0.75);
  blob(s, 16, 18, 10, 6, deep, seed, 0.75);
  for (const [x, y, n] of [[9, 15, 7], [15, 20, 9], [20, 16, 4]]) for (let i = 0; i < n; i++) put(s, x + i, y, mix(deep, shine, 0.7));
};
const pool = (color, seed) => (s) => {
  blob(s, 14, 17, 10, 8, shade(color, 0.6), seed, 0.7);
  blob(s, 13, 16, 7, 5, color, seed, 0.7);
  chips(s, 8, [color], seed + 1, 1);
  for (let i = 0; i < 4; i++) put(s, 11 + i, 13, mix(color, 0xffffff, 0.45));
};
const drag = (color, seed) => (s) => {
  for (let i = 0; i < 30; i++) {
    const y = 8 + i * 0.5 + Math.sin(i / 5) * 2;
    for (let k = -3; k <= 3; k++) if (hash(i, k, seed) < 0.75 - Math.abs(k) * 0.16 - i / 90) put(s, 1 + i, y + k, k < 0 ? color : shade(color, 0.7));
  }
  chips(s, 5, [shade(color, 0.5), mix(color, 0xffffff, 0.2)], seed, 2, [2, 9, 26, 24]);
};
const papers = (paper, seed) => (s) => {
  for (let i = 0; i < 5; i++) {
    const [x, y] = [3 + hash(i, seed) * 20, 3 + hash(i, seed + 1) * 20];
    const lean = (hash(i, seed + 2) - 0.5) * 5;
    form(s, poly([[x, y], [x + 8, y + lean], [x + 7 - lean, y + 9 + lean], [x - lean, y + 9]]), mat(paper, TEX.flat), { bevel: 1, seed: i });
    for (let r = 2; r < 8; r += 2) line(s, [[x + 2, y + r], [x + 6, y + r + lean * 0.5]], 0x7a6a78, 1, true);
  }
};
const rubble = (color, seed, n = 7) => (s) => {
  for (let i = 0; i < n; i++) {
    const [x, y] = [6 + hash(i, seed) * 20, 8 + hash(i, seed + 1) * 18];
    const r = 1.5 + hash(i, seed + 2) * (i ? 2.5 : 5);
    form(s, poly([[x - r, y + r * 0.5], [x - r * 0.4, y - r * 0.8], [x + r * 0.8, y - r * 0.5], [x + r, y + r * 0.6]]), mat(color, TEX.stone), { bevel: 2, seed: i });
  }
  chips(s, 6, [color], seed + 3, 1);
};
const planks = (wood, seed) => (s) => {
  for (const [x0, y0, x1, y1] of [[4, 21, 25, 14]]) {
    form(s, tube([[x0, y0], [x1, y1]], [2.4, 1.8]), mat(wood, TEX.grain), { bevel: 2, seed });
    put(s, x0 + 2, y0 - 1, 0xc8c0b8);
  }
  chips(s, 7, [wood, shade(wood, 0.7)], seed, 2);
};
const drain = (metal, glow) => (s) => {
  form(s, ellipse(16, 17, 12, 8), mat(metal, TEX.metal), { bevel: 3 });
  form(s, ellipse(16, 17, 8, 5), mat(0x14101c), { bevel: 1, outline: false, shadow: false });
  for (let x = 10; x <= 22; x += 3) line(s, [[x, 13], [x, 21]], shade(metal, 0.9), 1);
  if (glow) for (const x of [12, 15, 19]) put(s, x, 18, glow);
};
const roots = (color, seed) => (s) => {
  for (let i = 0; i < 4; i++) {
    const y = 4 + i * 7 + hash(i, seed) * 4;
    const points = [[0, y], [9, y + (hash(i, seed + 1) - 0.5) * 12], [18, y + (hash(i, seed + 2) - 0.5) * 14], [31, y + (hash(i, seed + 3) - 0.5) * 10]];
    if (i % 2) form(s, tube(points, [2, 0.6]), mat(color, TEX.grain), { bevel: 1, seed: i });
    else line(s, points, shade(color, 0.8), 1);
  }
};
const tuft = (green, bloom, seed) => (s) => {
  for (let i = 0; i < 26; i++) {
    const [x, y] = [6 + hash(i, seed) * 20, 14 + hash(i, seed + 1) * 14];
    line(s, [[x, y], [x + (hash(i, seed + 2) - 0.5) * 5, y - 3 - hash(i, seed + 3) * 5]], i % 3 ? green : mix(green, 0xfff2c8, 0.3), 1);
  }
  for (let i = 0; i < 4; i++) {
    const [x, y] = [8 + hash(i, seed + 4) * 16, 10 + hash(i, seed + 5) * 12];
    for (const [dx, dy] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) put(s, x + dx, y + dy, bloom);
    put(s, x, y, 0xfff2c8);
  }
};
const veins = (color, hot, seed) => (s) => {
  for (let i = 0; i < 3; i++) fissure(s, 16, 16, i * 2.2 + seed, 15, color, null, seed + i);
  for (let i = 0; i < 7; i++) put(s, 7 + hash(i, seed) * 18, 7 + hash(i, seed + 1) * 18, mix(color, 0x40206a, 0.4));
  blob(s, 16, 16, 3, 2, hot, seed, 0.8);
};
const candles = (wax, seed) => (s) => {
  blob(s, 16, 24, 11, 4, shade(wax, 0.6), seed, 0.7);
  for (const [x, y, h] of [[9, 23, 7], [16, 25, 11], [22, 22, 6], [19, 27, 4]]) {
    block(s, x - 2, y - h, 4, h, mat(wax), { bevel: 2 });
    for (const [dx, dy, c] of [[0, -1, 0xff8a30], [0, -2, 0xffc050], [0, -3, 0xffc050], [0, -4, 0xfff2c8], [-1, -2, 0xff8a30], [1, -2, 0xff8a30]]) put(s, x + dx, y - h + dy, c);
  }
};
const cluster = (material, seed) => (s) => {
  blob(s, 16, 25, 10, 4, 0x1c1430, seed, 0.6);
  crystals(s, 16, 25, -Math.PI / 2, 3, 14, material, seed);
  chips(s, 6, [0x9ad8e8, 0xd8c8ff], seed, 2, [3, 18, 29, 29]);
};
const rope = (color) => (s) => {
  for (let a = 0; a < 19; a += 0.12) {
    const r = 3 + a * 0.45;
    put(s, 15 + Math.cos(a) * r, 17 + Math.sin(a) * r * 0.6, Math.floor(a * 4) % 2 ? color : shade(color, 0.65));
  }
  line(s, [[24, 19], [28, 24], [31, 25]], mix(color, 0xfff2c8, 0.35), 1);
  chips(s, 3, [shade(color, 0.45)], 4, 1, [4, 4, 28, 10]);
};
const bones = (seed) => (s) => {
  const bone = mat(0xd8ccb4, TEX.rough);
  for (const [x0, y0, x1, y1] of [[7, 22, 19, 17], [13, 26, 24, 24]]) {
    form(s, tube([[x0, y0], [x1, y1]], [1.3, 1.3]), bone, { bevel: 1, seed });
    for (const [x, y] of [[x0, y0], [x1, y1]]) form(s, ellipse(x, y, 2, 1.7), bone, { bevel: 1 });
  }
  form(s, ellipse(21, 12, 4.5, 4), bone, { bevel: 3 });
  put(s, 19, 12, 0x201830);
  put(s, 23, 12, 0x201830);
};
const mosaic = (stone, gold, light) => (s) => {
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      const [dx, dy] = [x - 31.5, y - 31.5];
      const r = Math.hypot(dx, dy);
      if (r > 30) continue;
      const slice = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2)) * 14);
      let c = r > 26 ? gold : r > 23 ? shade(stone, 0.55) : slice % 2 ? stone : light;
      if (r < 10) c = r > 7 ? gold : light;
      if (hash(Math.floor(x / 3), Math.floor(y / 3), 9) < 0.16) c = shade(c, 0.7);
      if (hash(x, y, 11) < 0.07) continue;
      put(s, x, y, mix(c, shade(c, 0.55), vnoise(x / 6, y / 6, 4) * 0.6));
    }
  }
  form(s, poly([[32, 24], [37, 34], [39, 38], [25, 38], [27, 34]]), mat(gold, TEX.metal), { bevel: 3 });
  fissure(s, 6, 20, 0.5, 52, shade(stone, 0.35), light, 12);
};
const chasm = (stone, deep, glow) => (s) => {
  blob(s, 32, 32, 28, 22, mix(stone, 0xffffff, 0.2), 7, 0.8);
  blob(s, 32, 33, 25, 19, shade(stone, 0.5), 7, 0.8);
  blob(s, 32, 36, 21, 14, deep, 7, 0.8);
  for (let i = 0; i < 16; i++) put(s, 16 + hash(i, 1) * 32, 28 + hash(i, 2) * 18, glow);
  chips(s, 18, [stone, shade(stone, 0.8)], 8, 4, [4, 6, 58, 58]);
};
const flood = (liquid, shine) => (s) => {
  blob(s, 32, 34, 29, 21, shade(liquid, 0.65), 5, 0.8);
  blob(s, 32, 34, 25, 17, liquid, 5, 0.8);
  for (let i = 0; i < 9; i++) {
    const [x, y] = [14 + hash(i, 3) * 28, 24 + hash(i, 4) * 20];
    for (let k = 0; k < 4 + hash(i, 5) * 8; k++) put(s, x + k, y, mix(liquid, shine, 0.6));
  }
  chips(s, 8, [0x6a8a48, 0x8a6a40], 6, 3, [10, 22, 52, 44]);
};

// ---------- o que há nas paredes (transparente por fora, vai sobre a face) ----------
const arch = (x, y, w, h) => poly([[x, y + h], [x, y + w * 0.4], [x + w * 0.2, y + 2], [x + w / 2, y], [x + w * 0.8, y + 2], [x + w, y + w * 0.4], [x + w, y + h]]);
const windowAt = (frame, glassTones, bars = true) => (s) => {
  form(s, arch(6, 2, 20, 26), mat(frame, TEX.stone), { bevel: 3 });
  form(s, arch(9, 5, 14, 20), mat(0x140c20), { bevel: 1, outline: false, shadow: false });
  for (let y = 7; y < 24; y++) {
    for (let x = 10; x < 22; x++) {
      const c = glassTones[Math.floor(hash(Math.floor((x + y) / 5), Math.floor((x - y + 32) / 5), 3) * glassTones.length)];
      if (hash(x, y, 4) < 0.9) put(s, x, y, mix(c, 0x140c20, y / 60));
    }
  }
  if (bars) { line(s, [[16, 6], [16, 24]], shade(frame, 0.6), 1); line(s, [[10, 15], [22, 15]], shade(frame, 0.6), 1); }
  block(s, 5, 26, 22, 3, mat(frame, TEX.stone), { bevel: 1 });
};
const pipe = (metal, leak) => (s) => {
  form(s, tube([[0, 9], [31, 9]], [3.5, 3.5]), mat(metal, TEX.metal), { bevel: 3 });
  for (const x of [5, 25]) block(s, x, 4, 4, 11, mat(shade(metal, 0.75), TEX.metal), { bevel: 2 });
  form(s, tube([[17, 10], [17, 24]], [2.5, 2.5]), mat(metal, TEX.metal), { bevel: 2 });
  form(s, ellipse(17, 19, 5, 5), mat(0x9a3a30, TEX.metal), { bevel: 2 });
  for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) put(s, 17 + dx, 19 + dy, 0xd8a050);
  if (leak) { line(s, [[17, 25], [17, 29]], leak, 1); blob(s, 17, 30, 4, 1.5, leak, 2, 0.8); }
};
const vines = (green, seed) => (s) => {
  for (let i = 0; i < 6; i++) {
    let x = 3 + i * 5 + hash(i, seed) * 3;
    const length = 9 + hash(i, seed + 1) * 20;
    for (let y = 0; y < length; y++) {
      x += (hash(i, y, seed) - 0.5) * 1.2;
      put(s, x, y, shade(green, 0.7));
      if (y % 3 === 0) for (const [dx, c] of [[1, green], [2, mix(green, 0xfff2c8, 0.25)], [-1, shade(green, 0.85)]]) put(s, x + dx, y + (dx > 0 ? 0 : 1), c);
    }
  }
};
const lamp = (metal, light) => (s) => {
  for (let r = 11; r > 3; r -= 1) for (let a = 0; a < 6.3; a += 0.3) if ((Math.floor(a * 10) + r) % 3 === 0) put(s, 16 + Math.cos(a) * r, 13 + Math.sin(a) * r, mix(light, 0x302438, r / 13));
  block(s, 12, 5, 8, 4, mat(metal, TEX.metal), { bevel: 2 });
  form(s, ellipse(16, 13, 4.5, 5), mat(light, TEX.flat), { bevel: 3 });
  put(s, 15, 11, 0xffffff);
  line(s, [[16, 0], [16, 5]], shade(metal, 0.7), 1);
};
const poster = (paper, ink, seed) => (s) => {
  form(s, poly([[7, 3], [25, 4], [24, 25], [20, 23], [15, 27], [8, 24]]), mat(paper, TEX.rough), { bevel: 1, seed });
  block(s, 10, 6, 12, 7, mat(ink, TEX.rough), { bevel: 1, outline: false });
  for (let y = 16; y < 23; y += 2) line(s, [[10, y], [10 + 5 + hash(y, seed) * 8, y]], shade(paper, 0.55), 1, true);
  for (const [x, y] of [[9, 5], [23, 6]]) put(s, x, y, 0x241830);
  chips(s, 4, [shade(paper, 0.8)], seed, 2, [6, 22, 26, 29]);
};
const banner = (cloth, gold) => (s) => {
  block(s, 6, 1, 20, 3, mat(gold, TEX.metal), { bevel: 1 });
  form(s, poly([[8, 4], [24, 4], [24, 26], [20, 23], [16, 29], [12, 23], [8, 26]]), mat(cloth, TEX.cloth), { bevel: 3 });
  form(s, poly([[16, 9], [19, 15], [20, 17], [12, 17], [13, 15]]), mat(gold, TEX.metal), { bevel: 2 });
  put(s, 16, 19, gold);
};
const relief = (stone, gold) => (s) => {
  form(s, arch(5, 2, 22, 26), mat(stone, TEX.stone), { bevel: 3 });
  form(s, arch(8, 5, 16, 21), mat(shade(stone, 0.45)), { bevel: 2, outline: false, shadow: false });
  form(s, poly([[16, 9], [20, 13], [21, 19], [23, 21], [9, 21], [11, 19], [12, 13]]), mat(gold, TEX.metal), { bevel: 4 });
  form(s, ellipse(16, 23, 2, 2), mat(gold, TEX.metal), { bevel: 1 });
  line(s, [[16, 5], [16, 9]], shade(gold, 0.7), 1);
};
const growth = (material, seed) => (s) => {
  crystals(s, 10, 31, -1.35, 3, 17, material, seed);
  crystals(s, 24, 2, 1.8, 3, 11, material, seed + 4);
  chips(s, 5, [0xe0f6ff], seed, 1);
};
const chains = (metal) => (s) => {
  for (const [x, n] of [[8, 6], [21, 9]]) {
    for (let i = 0; i < n; i++) {
      for (let a = 0; a < 6.3; a += 0.5) put(s, x + Math.cos(a) * (i % 2 ? 1 : 2.4), 2 + i * 3.2 + Math.sin(a) * 2.2, a < 3 ? shade(metal, 0.7) : mix(metal, 0xffffff, 0.2));
    }
  }
  form(s, poly([[18, 29], [21, 26], [24, 29], [23, 31], [19, 31]]), mat(metal, TEX.metal), { bevel: 2 });
};
const fire = (color, hot, seed) => (s) => {
  blob(s, 14, 24, 8, 4, mix(color, 0x1a0c20, 0.55), seed, 0.5);
  for (let i = 0; i < 3; i++) fissure(s, 6 + i * 9, 2, 1.45, 26, color, null, seed + i);
  for (let i = 0; i < 14; i++) put(s, 3 + hash(i, seed) * 26, 4 + hash(i, seed + 1) * 24, hot);
};
const cross = (s) => {
  block(s, 7, 4, 18, 18, mat(0xe6e0d0), { bevel: 2 });
  block(s, 14, 7, 4, 12, mat(0xb03038), { bevel: 1, outline: false });
  block(s, 10, 11, 12, 4, mat(0xb03038), { bevel: 1, outline: false });
  drag(0x6a1a24, 21)(s);
};

// pedra solta no vazio, com o lado de baixo pendurado e raízes
const islet = (stone, top, glow, seed) => (s) => {
  const r = 7 + hash(seed, 1) * 5;
  form(s, poly([[16 - r, 13], [16 - r * 0.4, 8], [16 + r * 0.7, 9], [16 + r, 14], [19, 22], [16, 28], [11, 20]]), mat(stone, TEX.stone), { bevel: 4, seed });
  form(s, ellipse(16, 12, r * 0.85, 3), mat(top, TEX.leaf), { bevel: 2, shadow: false });
  line(s, [[14, 23], [12, 30]], shade(stone, 0.6), 1);
  put(s, 18, 19, glow);
  put(s, 18, 20, glow);
};
const float = (paint, ripple) => (s) => {
  for (let a = 0; a < 6.3; a += 0.14) if (Math.floor(a * 5) % 3) put(s, 16 + Math.cos(a) * 14, 20 + Math.sin(a) * 7, ripple);
  paint(s);
};

const list = (kind, paints, size = 32) => Object.fromEntries(paints.map((paint, i) => [`${kind}-${i + 1}`, [size, size, paint]]));
// piso base e alternativo, com as versões gastas
const ground = (floor, alt, base) => ({
  floor: [32, 32, floor(1, undefined)], alt: [32, 32, alt(2, undefined)],
  ...Object.fromEntries(Object.entries({
    ...variants('floor', (seed, extra) => floor(seed, extra), [broken(base, 1), stain(shade(base, 0.6), 2), grit([base, shade(base, 0.7)], 3), moss(4), broken(base, 5)]),
    ...variants('alt', (seed, extra) => alt(seed, extra), [broken(base, 6), stain(shade(base, 0.55), 7), grit([base], 8)]),
  }).map(([key, paint]) => [key, [32, 32, paint]])),
});
const slabs = (tones, w, h, opts = {}) => (seed, extra) => tiles(tones, w, h, seed, { ...opts, extra });

export const DETAIL = {
  hospital: {
    ...ground(slabs([0xbccbc2, 0xa9bdb6, 0xcfd3bf, 0x98aeb0], 16, 16), slabs([0x9a8674, 0x846e66, 0xa89478], 32, 8, { offset: 12 }), 0xb0beb6),
    ...list('decal', [pool(0x7a2430, 3), drag(0x6a1e28, 4), papers(0xe4dcc4, 5), rubble(0x9aa8a4, 6), drain(0x7a8a90), puddle(0x4a6a70, 0xd8f0e8, 7), papers(0xc8d8d0, 8)]),
    ...list('wall', [windowAt(0xb8c8c0, [0x1c2a4a, 0x2a3c62, 0x1a2038]), cross, pipe(0x6a9088, 0x5a2a30), lamp(0x8a9a9a, 0xd8f0c0), poster(0xd8d0b8, 0x4a7a80, 2)]),
    ...list('big', [mosaic(0x8fb0a8, 0x8a3040, 0xd8dccc), chasm(0x9a8a7c, 0x140e1c, 0x6a5a7a)], 64),
  },
  metro: {
    ...ground(slabs([0x5e5a66, 0x6a5e60, 0x52545e, 0x625868], 32, 16, { offset: 16 }), slabs([0x8c8274, 0x7a7068, 0x968668], 16, 16), 0x66606a),
    ...list('decal', [puddle(0x23303c, 0xc9a23c, 11), papers(0xb0a890, 12), rubble(0x6e625c, 13), drain(0x5a5660), pool(0x6a3a22, 14), planks(0x5c4232, 15), bones(16), roots(0x2a2430, 17)]),
    ...list('wall', [pipe(0x4a7a5a, 0x23504a), poster(0xd8c48c, 0x9a3a30, 3), lamp(0x5a5660, 0xffc860), windowAt(0x6e5a4a, [0x0c0a12, 0x14101c], true), poster(0x9ab0b8, 0x33465a, 4), pipe(0x9a5a34)]),
    ...list('big', [flood(0x1c2a34, 0xc9a23c), chasm(0x6a5c56, 0x0c0810, 0x9a7a40)], 64),
  },
  dam: {
    ...ground(flags([0x7a7c6c, 0x6c786c, 0x87806a, 0x647470]), slabs([0x8c6a48, 0x7a5a3c, 0x9a744c], 32, 8, { offset: 12 }), 0x7c7a6c),
    ...list('decal', [puddle(0x174450, 0x9ae0d8, 21), tuft(0x52784a, 0xc8d8a0, 22), rope(0xb09058), rubble(0x6a7470, 23), drain(0x5a7a76), planks(0x7a5a3c, 24), pool(0x2a4a38, 25)]),
    ...list('wall', [pipe(0x8a5a3c, 0x3a8a90), vines(0x4a7a4a, 26), lamp(0x55645e, 0xc0f0e0), chains(0x7a8a86), pipe(0x55807a, 0x3a8a90)]),
    ...list('float', [float(planks(0x7a5a3c, 81), 0x4f9aa0), float(tuft(0x52784a, 0xc8d8a0, 82), 0x4f9aa0), float(rubble(0x6a7470, 83, 4), 0x4f9aa0)]),
    ...list('big', [flood(0x14404c, 0xb0f0e8), chasm(0x7c7a6e, 0x06181e, 0x4f9aa0)], 64),
  },
  drowned: {
    ...ground(flags([0x52506c, 0x45506a, 0x60527a, 0x3f4660], { worn: 3 }), slabs([0x6a6478, 0x78687a, 0x5a6078], 16, 16, { round: 3 }), 0x565270),
    ...list('decal', [puddle(0x1e2058, 0xc0c8ff, 31), tuft(0x3f6a60, 0xa890e0, 32), planks(0x5a4450, 33), papers(0xa8a4bc, 34), rubble(0x6a6484, 35), pool(0x20385a, 36), drain(0x54506a, 0x6a70c0)]),
    ...list('wall', [windowAt(0x8a7a90, [0xffc870, 0xd89858, 0x3a3060]), vines(0x3f6a62, 37), windowAt(0x70688a, [0x151238, 0x23205a]), poster(0xb0acc4, 0x4a4470, 5), lamp(0x54506a, 0xffd890)]),
    ...list('float', [float(papers(0xa8a4bc, 84), 0x6a70c0), float(planks(0x5a4450, 85), 0x6a70c0), float(tuft(0x3f6a60, 0xa890e0, 86), 0x6a70c0), float(rubble(0x6a6484, 87, 4), 0x6a70c0)]),
    ...list('big', [flood(0x1a1c54, 0xc8d0ff), mosaic(0x5a5482, 0x8a7ac0, 0x8c84ac)], 64),
  },
  glass: {
    ...ground(flags([0x5c7c8c, 0x4f6c90, 0x6a8a94, 0x54608a], { worn: 0.5, joint: 0.7 }), slabs([0x7a96a8, 0x8a86b4, 0x66a0a4], 32, 16, { offset: 16 }), 0x6c8c9c),
    ...list('decal', [cluster(MATERIALS.scale, 41), veins(0xbff0ff, 0xffffff, 1), tuft(0x6ab4b0, 0xe0c8ff, 42), puddle(0x2a6488, 0xf0ffff, 43), rubble(0x9ac8d8, 44, 9), veins(0xc8a8ff, 0xf0e0ff, 3), cluster(MATERIALS.corrupt, 45)]),
    ...list('wall', [growth(MATERIALS.scale, 46), windowAt(0x8ab0c4, [0xc8f0ff, 0x8ab8e8, 0xd8c8ff], false), vines(0x8ac8d0, 47), growth(MATERIALS.corrupt, 48)]),
    ...list('float', [float(rubble(0x9ac8d8, 88, 4), 0xc8f0ff), float(cluster(MATERIALS.scale, 89), 0xc8f0ff), float(tuft(0x6ab4b0, 0xe0c8ff, 90), 0xc8f0ff)]),
    ...list('big', [flood(0x245878, 0xf0ffff), mosaic(0x5a94b0, 0xc8b8f0, 0xb8e4f0)], 64),
  },
  ruins: {
    ...ground(flags([0x8a8076, 0x7c7480, 0x968468, 0x6e6c70]), flags([0x6a7456, 0x7a7860, 0x5c6a5a], { worn: 3 }), 0x847a74),
    ...list('decal', [tuft(0x66844a, 0xd8a8ff, 51), rubble(0x8a8290, 52), roots(0x5a4432, 53), veins(0xb48cff, 0xe9d2ff, 2), rubble(0x9a4a3c, 54, 9), papers(0xd0c4a0, 55), tuft(0x7a8a48, 0xffc870, 56), cluster(MATERIALS.corrupt, 57)]),
    ...list('wall', [relief(0x8a7c70, 0xb08a3c), vines(0x5c7a44, 58), windowAt(0x8a7e74, [0x9a3a50, 0x3a5a9a, 0xc9a23c, 0x3a7a6a]), banner(0x5a2a44, 0xc9a23c), fire(0xb48cff, 0xe9d2ff, 59)]),
    ...list('float', [islet(0x7a7068, 0x5c7a44, 0xb48cff, 91), islet(0x6a6070, 0x8a8076, 0xe9d2ff, 92), islet(0x8a7a6a, 0x6a844a, 0xb48cff, 93)]),
    ...list('big', [mosaic(0x6a5a74, 0xc09a48, 0xa89c8c), chasm(0x8a7e74, 0x0c0818, 0xb48cff)], 64),
  },
  ash: {
    ...ground(flags([0x6e6668, 0x5e5860, 0x7a6c66, 0x544c54], { worn: 2.2, joint: 0.7 }), slabs([0x5c5054, 0x6a4c44, 0x4c444c], 16, 16, { offset: 8, round: 3 }), 0x6e6466),
    ...list('decal', [veins(0xff7a3a, 0xffc070, 4), planks(0x2c2224, 61), bones(62), papers(0x9a8a78, 63), rubble(0x4a4046, 64), pool(0x2a2024, 65), tuft(0x7a6450, 0xff9a50, 66), rope(0x5a4438)]),
    ...list('wall', [fire(0xff6a2a, 0xffc070, 67), chains(0x6a5c60), relief(0x4c4248, 0x8a4a2a), poster(0x8a7c6c, 0x3a2a2a, 6)]),
    ...list('float', [islet(0x4a4046, 0x6e6668, 0xff7a3a, 94), islet(0x3e343a, 0x5a4c50, 0xffc070, 95), islet(0x54484c, 0x7a6c66, 0xff7a3a, 96)]),
    ...list('big', [chasm(0x5a4c50, 0x2a0c08, 0xff7a3a), mosaic(0x4a3c44, 0x9a4a2a, 0x6e6064)], 64),
  },
  cathedral: {
    ...ground(slabs([0x544872, 0x4a4a7a, 0x66508a, 0x3e3864], 16, 16, { joint: 0.5 }), slabs([0x74628e, 0x6c5a86, 0x8a6a7a], 32, 32, { round: 6 }), 0x5c5080),
    ...list('decal', [candles(0xd8ccb4, 71), veins(0xe9c870, 0xfff2c8, 5), papers(0xd8d0e8, 72), rubble(0x6c5a86, 73), candles(0x9a3a50, 74), tuft(0x8a80b0, 0xfff2c8, 75), cluster(MATERIALS.corrupt, 76)]),
    ...list('wall', [windowAt(0x8a7aa8, [0xc9a23c, 0x9a3a6a, 0x4a5ac0, 0x8a50c0], true), banner(0x3a2a6a, 0xd8b04c), relief(0x5a4a78, 0xc9a23c), lamp(0xc9a23c, 0xffd890)]),
    ...list('float', [islet(0x4a3e66, 0x74628e, 0xe9d2ff, 97), islet(0x3e3456, 0x8a6a7a, 0xffd890, 98), candles(0xd8ccb4, 99)]),
    ...list('big', [mosaic(0x6a3a7a, 0xd8b04c, 0x9a86c0), mosaic(0x3a4a8a, 0xd8b04c, 0x7a80b8)], 64),
  },
};
