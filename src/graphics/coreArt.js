// O núcleo em cada classe, 128x128 (dados puros). A casca de cristal é a mesma; o que muda é a energia
// presa na câmara, que gira e se refaz num laço de CORE_FRAMES quadros. O quadro 0 é a imagem parada.
import { dot, ellipse, form, hash, mat, poly, TEX, tube, vnoise } from './artKit.js';
import { line } from './sculpt.js';

export const CORE_FRAMES = 36;

const TAU = Math.PI * 2;
const [CX, CY] = [64, 64];
const GEM = [[64, 5], [95, 25], [108, 64], [95, 103], [64, 123], [33, 103], [20, 64], [33, 25]];
const scaled = (k) => GEM.map(([x, y]) => [CX + (x - CX) * k, CY + (y - CY) * k]);
const CHAMBER = scaled(0.76);

// Distância relativa do centro até a parede da câmara: 0 no miolo, 1 na borda.
const EDGES = CHAMBER.map(([ax, ay], i) => {
  const [bx, by] = CHAMBER[(i + 1) % CHAMBER.length];
  const [nx, ny] = [by - ay, ax - bx];
  const d = nx * (ax - CX) + ny * (ay - CY);
  return [nx / d, ny / d];
});
// medida uma vez por pixel: todos os quadros consultam a mesma tabela
const DEPTH = Float32Array.from({ length: 128 * 128 }, (_, i) => {
  const [x, y] = [(i % 128) + 0.5, Math.floor(i / 128) + 0.5];
  return Math.max(...EDGES.map(([nx, ny]) => nx * (x - CX) + ny * (y - CY)));
});
const depth = (x, y) => DEPTH[(y | 0) * 128 + (x | 0)];
const inChamber = (x, y) => depth(x, y) < 0.97;

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const pick = (ramp, v, x, y) => {
  const n = Math.floor(v * ramp.length + BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47);
  return ramp[Math.max(0, Math.min(ramp.length - 1, n))];
};

// ---------- casca e engaste ----------
const IRON = mat(0x6e6878, TEX.metal);
// garras que saem da capa e da base, abraçam o cristal e cravam a ponta numa faceta
function claws(s) {
  for (const side of [-1, 1]) {
    for (const [end, dir] of [[8, 1], [120, -1]]) {
      const points = [[CX + side * 14, end], [CX + side * 34, end + dir * 4], [CX + side * 49, end + dir * 21], [CX + side * 49, end + dir * 37], [CX + side * 37, end + dir * 45]];
      form(s, tube(points, [5.5, 4.6, 3.6, 2.6, 0.8]), IRON, { bevel: 4 });
    }
  }
}

function shell(s, body) {
  // cada faceta pega a luz do seu jeito
  const faces = [0.16, 0.04, -0.1, -0.18, -0.14, -0.04, 0.1, 0.22];
  GEM.forEach((a, i) => {
    const j = (i + 1) % GEM.length;
    form(s, poly([a, GEM[j], CHAMBER[j], CHAMBER[i]]), mat(body, TEX.metal), { bevel: 5, shadow: false, lift: faces[i] });
  });
  form(s, poly(CHAMBER), mat(0x0c0814), { bevel: 4, shadow: false });
}

// capa e base de ferro, por cima da energia
function setting(s, gem) {
  claws(s);
  form(s, poly([[50, 2], [78, 2], [84, 14], [72, 20], [64, 15], [56, 20], [44, 14]]), IRON, { bevel: 5 });
  form(s, poly([[44, 114], [56, 108], [64, 113], [72, 108], [84, 114], [78, 126], [50, 126]]), IRON, { bevel: 5 });
  form(s, ellipse(CX, 9, 4, 4), mat(gem), { bevel: 4, shadow: false });
  form(s, ellipse(CX, 119, 4, 4), mat(gem), { bevel: 4, shadow: false });
}

// reflexo no vidro: dois riscos curtos que ficam parados enquanto o dentro se mexe
function glass(s, color) {
  line(s, [[40, 46], [47, 33], [58, 26]], color, 2, true);
  line(s, [[37, 58], [38, 53]], color, 2, true);
  line(s, [[82, 96], [90, 84]], color, 1, true);
}

// ---------- energia ----------
// Ruído que volta ao começo: o ponto de amostra anda num círculo ao longo do laço.
const drift = (x, y, p, seed, size = 15) => vnoise(x / size + Math.cos(p) * 1.3, y / size + Math.sin(p) * 1.3, seed);

function each(s, paint) {
  for (let y = 12; y < 116; y++) {
    for (let x = 28; x < 100; x++) {
      const d = depth(x, y);
      if (d >= 0.93) continue;
      const [dx, dy] = [x - CX, (y - CY) * 0.82];
      const color = paint(Math.hypot(dx, dy) / 34, Math.atan2(dy, dx), d, x, y);
      if (color !== undefined) s.px[y * s.w + x] = color;
    }
  }
}

// Redemoinho: braços em espiral, entortados por ruído, mais acesos perto do miolo.
function swirl(s, p, ramp, { arms = 2, twist = 7, glow = 0.7, warp = 2.4, seed = 1 } = {}) {
  each(s, (r, a, d, x, y) => {
    const w = (drift(x, y, p, seed) - 0.5) * warp;
    const arm = 0.5 + 0.5 * Math.sin(arms * a + r * twist - p + w * 2);
    const v = arm * 0.55 + (1 - r) * glow + (drift(x, y, -p, seed + 5, 8) - 0.5) * 0.3 - (d > 0.8 ? 0.2 : 0);
    return pick(ramp, v, x, y);
  });
}

// Um raio: caminho quebrado por deslocamento do ponto do meio.
function jagged(from, to, seed, roughness = 0.34) {
  let points = [from, to];
  for (let level = 0; level < 4; level++) {
    const next = [points[0]];
    for (let i = 0; i < points.length - 1; i++) {
      const [[ax, ay], [bx, by]] = [points[i], points[i + 1]];
      const off = (hash(i, level, seed) - 0.5) * roughness * 2;
      next.push([(ax + bx) / 2 - (by - ay) * off, (ay + by) / 2 + (bx - ax) * off], [bx, by]);
    }
    points = next;
  }
  return points;
}

function stroke(s, points, color, radius, keep) {
  for (let i = 0; i < points.length - 1; i++) {
    const [[ax, ay], [bx, by]] = [points[i], points[i + 1]];
    const n = Math.ceil(Math.hypot(bx - ax, by - ay)) + 1;
    // afina da raiz até a ponta
    const r = radius * (1 - (i / points.length) * 0.6);
    for (let t = 0; t <= n; t++) {
      const [x, y] = [ax + ((bx - ax) * t) / n, ay + ((by - ay) * t) / n];
      for (let oy = -Math.ceil(r); oy <= r; oy++) {
        for (let ox = -Math.ceil(r); ox <= r; ox++) {
          if (ox * ox + oy * oy <= r * r && keep(x + ox, y + oy)) dot(s, x + ox, y + oy, color);
        }
      }
    }
  }
}

// Raios que saem do miolo, andam em volta e trocam de forma a cada 3 quadros.
// Cada um passa um terço do tempo apagado, e nunca todos de uma vez.
function bolts(s, frame, p, { count, halo, body, seed, spin = 1, reach = 0.98, from = 0.14, width = 1.7 }) {
  const beat = Math.floor(frame / 3);
  for (let i = 0; i < count; i++) {
    if ((beat + i * 2) % (count + 2) === 0) continue;
    const k = seed + i * 31 + beat * 7;
    const a = (i / count) * TAU + p * spin / count + (hash(i, beat, seed) - 0.5) * 0.9;
    const at = (angle, r) => [CX + Math.cos(angle) * 34 * r, CY + Math.sin(angle) * 42 * r];
    const path = jagged(at(a + Math.PI * 0.8, from), at(a, reach * (0.75 + hash(beat, i, seed + 2) * 0.25)), k);
    const mid = path[7];
    const fork = jagged(mid, at(a + (hash(i, beat, seed + 3) > 0.5 ? 0.75 : -0.75), reach * 0.9), k + 3);
    const paths = [[path, width], [fork, width * 0.55]];
    for (const [pts, w] of paths) stroke(s, pts, halo, w + 1.5, inChamber);
    for (const [pts, w] of paths) stroke(s, pts, body, w, inChamber);
  }
}

// Miolo que pulsa, com três faixas do mais fraco ao mais aceso.
function heart(s, p, [edge, mid, hot], size, beats = 1) {
  const r = size * (1 + Math.sin(p * beats) * 0.13);
  for (const [color, k] of [[edge, 1.45], [mid, 1], [hot, 0.55]]) {
    for (let y = Math.floor(CY - r * k * 1.2); y <= CY + r * k * 1.2; y++) {
      for (let x = Math.floor(CX - r * k); x <= CX + r * k; x++) {
        const q = Math.hypot((x - CX) / (r * k), (y - CY) / (r * k * 1.18));
        // borda pontilhada, para a luz não virar um disco chapado
        if (q <= 1 && (q < 0.8 || (x + y) % 2 === 0)) dot(s, x, y, color);
      }
    }
  }
}

// Faíscas presas que sobem pela câmara.
function motes(s, frame, color, count, seed) {
  for (let i = 0; i < count; i++) {
    const t = (hash(i, seed) + frame / CORE_FRAMES) % 1;
    const x = CX + (hash(i, seed + 1) - 0.5) * 44 + Math.sin(t * TAU + i) * 3;
    const y = 104 - t * 80;
    if (!inChamber(x, y)) continue;
    dot(s, x, y, color);
    if (i % 3 === 0) dot(s, x, y - 1, color);
  }
}

// Lascas que orbitam por fora; as de trás ficam escondidas pela casca.
function orbit(s, p, front, count, color) {
  for (let i = 0; i < count; i++) {
    const a = p / count + (i / count) * TAU;
    if (Math.sin(a) > 0 !== front) continue;
    const [x, y] = [CX + Math.cos(a) * 57, CY + Math.sin(a) * 17 + Math.cos(a) * 12];
    const h = front ? 11 : 8;
    form(s, poly([[x, y - h], [x + h * 0.55, y], [x, y + h], [x - h * 0.55, y]]), mat(color, TEX.metal), { bevel: 4, shadow: false });
  }
}

// ---------- rachaduras ----------
const CRACKS = [
  [[64, 8], [56, 38], [73, 57], [54, 80], [68, 96], [61, 121]],
  [[56, 38], [37, 46], [23, 66]],
  [[73, 57], [92, 60], [106, 70]],
  [[54, 80], [42, 94], [36, 104]],
];
function cracks(s, frame, p) {
  const lit = [0x4a2478, 0x7a3fc4, 0xb47cf0];
  const tone = Math.round(1 + Math.sin(p));
  for (const points of CRACKS) line(s, points, 0x08040c, 4, true);
  for (const points of CRACKS) line(s, points, lit[tone], 2, true);
  // uma brasa escorre por cada rachadura
  CRACKS.forEach((points, i) => {
    const t = ((frame / CORE_FRAMES + i * 0.23) % 1) * (points.length - 1);
    const [[ax, ay], [bx, by]] = [points[Math.floor(t)], points[Math.floor(t) + 1]];
    const [x, y] = [ax + (bx - ax) * (t % 1), ay + (by - ay) * (t % 1)];
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [2, 1], [0, -1], [1, 2]]) dot(s, x + dx, y + dy, 0xead4ff, true);
  });
}

// ---------- as seis classes ----------
const BLACK = 0x05030a;
const STAGES = {
  quebrado: {
    body: 0x342c44, gem: 0x4a2a70, glint: 0x8a7ca8,
    energy: (s, f, p) => {
      swirl(s, p, [0x07040c, 0x0e0816, 0x1a0f2a, 0x2c1848, 0x45246e], { arms: 1, twist: 4, glow: 0.4, warp: 4 });
      // o miolo falha: apaga de vez em quando
      if (Math.floor(f / 3) % 4 !== 2) heart(s, p, [0x2c1848, 0x5a3290, 0x9a6ad8], 7, 3);
    },
    over: cracks,
  },
  corrompido: {
    body: 0x241b32, gem: 0x6a2a9a, glint: 0x7a6498,
    energy: (s, f, p) => {
      swirl(s, p, [BLACK, 0x0c0614, 0x1c0c30, 0x38145a, 0x5c2290, 0x8a3cc8], { arms: 3, twist: 9, glow: 0.45, warp: 3.4 });
      bolts(s, f, p, { count: 4, halo: 0x6a2aa8, body: BLACK, seed: 40, spin: -1, width: 2.1 });
      heart(s, p, [0x4a1a72, 0x8a3cc8, 0xd09af8], 9, 2);
    },
  },
  neutro: {
    body: 0x7c7c88, gem: 0xc8c8d4, glint: 0xf0f0f8,
    energy: (s, f, p) => {
      swirl(s, p, [0x24242e, 0x3c3c48, 0x5c5c6a, 0x82828e, 0xaaaab6, 0xd4d4de], { arms: 2, twist: 6, glow: 0.55 });
      motes(s, f, 0xf4f4fc, 14, 5);
      heart(s, p, [0xaaaab6, 0xd4d4de, 0xffffff], 9);
    },
  },
  energizado: {
    body: 0x1c8aa8, gem: 0x3cc4dc, glint: 0xe4fcff,
    energy: (s, f, p) => {
      swirl(s, p, [0x06303e, 0x0a5266, 0x137e98, 0x22b4d0, 0x5ee4f4, 0xb8faff], { arms: 2, twist: 8, glow: 0.65 });
      heart(s, p, [0x5ee4f4, 0xb8faff, 0xffffff], 9, 2);
      bolts(s, f, p, { count: 4, halo: 0xd4fdff, body: BLACK, seed: 7, spin: 1, width: 1.9 });
    },
    // um arco escapa da casca de vez em quando
    over: (s, f) => {
      const beat = Math.floor(f / 3);
      if (beat % 3) return;
      const side = beat % 2 ? 1 : -1;
      const y = 40 + hash(beat, 9) * 46;
      const path = jagged([CX + side * 34, y], [CX + side * 61, y + (hash(beat, 4) - 0.5) * 40], beat + 90, 0.5);
      stroke(s, path, 0x9af4ff, 2.2, () => true);
      stroke(s, path, BLACK, 0.8, () => true);
    },
  },
  puro: {
    body: 0xc4c8da, gem: 0xfffdf0, glint: 0xffffff,
    energy: (s, f, p) => {
      swirl(s, p, [0x8c90b0, 0xacb0cc, 0xcacee2, 0xe2e4f2, 0xf4f5fc, 0xffffff], { arms: 3, twist: 7, glow: 0.6 });
      // raios de luz que giram devagar e respiram
      each(s, (r, a, d, x, y) => (Math.sin(a * 8 + p) > 0.86 - Math.sin(p) * 0.06 && r > 0.3 && (x + y) % 2 === 0 ? 0xfffdf0 : undefined));
      motes(s, f, 0x8c90b0, 16, 11);
      heart(s, p, [0xf4f5fc, 0xfffbe8, 0xffffff], 13);
    },
  },
  supremo: {
    body: 0x3a1466, gem: 0x8a4ad8, glint: 0xe7ccff,
    back: (s, f, p) => orbit(s, p, false, 4, 0x8a4ad8),
    energy: (s, f, p) => {
      // duas correntes trançadas, uma branca e uma preta, sobre o roxo
      each(s, (r, a, d, x, y) => {
        const w = (drift(x, y, p, 3) - 0.5) * 2.2;
        const v = Math.sin(2 * a + r * 8 - p * 2 + w);
        if (v > 0.68) return pick([0x9a6ae0, 0xd4b4ff, 0xf4ecff, 0xffffff], (v - 0.68) * 3.2, x, y);
        if (v < -0.3) return pick([0x2a0e50, 0x12061f, BLACK, BLACK], (-v - 0.3) * 2.4, x, y);
        return pick([0x26104a, 0x3a1466, 0x58249a, 0x7a38c4], (1 - r) * 0.8 + (drift(x, y, -p, 9, 8) - 0.3) * 0.6, x, y);
      });
      bolts(s, f, p, { count: 3, halo: 0x8a4ad8, body: 0xffffff, seed: 21, spin: 2, width: 1.9 });
      bolts(s, f + 1, p, { count: 3, halo: 0xd4b4ff, body: BLACK, seed: 63, spin: -2, width: 1.9 });
      heart(s, p, [BLACK, 0x58249a, 0xf4ecff], 8, 2);
    },
    over: (s, f, p) => orbit(s, p, true, 4, 0x9a5ae8),
  },
};

// A casca não muda de um quadro para o outro: esculpe uma vez e copia.
const shells = new Map();
function baseOf(id) {
  if (!shells.has(id)) {
    const s = { w: 128, h: 128, k: 1, px: new Int32Array(128 * 128).fill(-1) };
    shell(s, STAGES[id].body);
    shells.set(id, s.px);
  }
  return shells.get(id);
}

function paintCore(id, s, frame) {
  const look = STAGES[id];
  const f = ((frame % CORE_FRAMES) + CORE_FRAMES) % CORE_FRAMES;
  const p = (f / CORE_FRAMES) * TAU;
  look.back?.(s, f, p);
  baseOf(id).forEach((color, i) => {
    if (color >= 0) s.px[i] = color;
  });
  look.energy(s, f, p);
  glass(s, look.glint);
  setting(s, look.gem);
  look.over?.(s, f, p);
}

export const CORE_ART = Object.fromEntries(Object.keys(STAGES).map((id) => [id, [128, 128, (s, frame = 0) => paintCore(id, s, frame)]]));
