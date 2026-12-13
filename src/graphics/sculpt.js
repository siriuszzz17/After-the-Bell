// Escultura em pixel art (dados puros): cada forma ganha volume, luz, textura de material, contorno e sombra
// sobre o que está atrás. Um `surface` guarda uma cor por pixel (-1 = vazio); `k` amplia o desenho inteiro.
export const INK = 0x07040c;

export const surface = (w, h, k = 1) => ({ w, h, k, px: new Int32Array(w * h).fill(-1) });

// ---------- ruído ----------
export const hash = (x, y, seed = 0) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
};
const smooth = (t) => t * t * (3 - 2 * t);
export function vnoise(x, y, seed = 0) {
  const [ix, iy] = [Math.floor(x), Math.floor(y)];
  const [fx, fy] = [smooth(x - ix), smooth(y - iy)];
  // cada canto uma vez só: o ruído roda milhões de vezes
  const [a0, b0] = [hash(ix, iy, seed), hash(ix, iy + 1, seed)];
  const a = a0 + (hash(ix + 1, iy, seed) - a0) * fx;
  const b = b0 + (hash(ix + 1, iy + 1, seed) - b0) * fx;
  return a + (b - a) * fy;
}

// ---------- materiais: rampa do escuro ao claro, luz de recorte e textura ----------
const material = (ramp, rim, tex) => ({ ramp, rim, tex });
const stone = (x, y, s) => (vnoise(x / 5, y / 5, s) - 0.5) * 0.34 + (hash(x, y, s) < 0.06 ? -0.24 : 0);
const metal = (x, y, s) => (vnoise(x / 13, y / 2, s) - 0.5) * 0.24 + (hash(x, y, s) < 0.012 ? 0.45 : 0) + (Math.abs(vnoise(x / 6, y / 6, s + 9) - 0.5) < 0.02 ? -0.3 : 0);
const fur = (x, y, s) => (vnoise(x / 1.4 + y * 0.3, y / 6, s) - 0.5) * 0.7;
const flesh = (x, y, s) => (vnoise(x / 4, y / 4, s) - 0.5) * 0.24 + (Math.abs(vnoise(x / 8, y / 8, s + 3) - 0.5) < 0.035 ? -0.34 : 0);
const bone = (x, y, s) => (vnoise(x / 3, y / 9, s) - 0.5) * 0.2 + (hash(x, y, s) < 0.03 ? -0.28 : 0);
const chitin = (x, y, s) => Math.sin(y * 0.85 + vnoise(x / 8, y / 8, s) * 5) * 0.11 + (hash(x, y, s) < 0.018 ? 0.35 : 0);
const cloth = (x, y, s) => Math.sin(x * 0.42 + vnoise(x / 11, y / 15, s) * 6.5) * 0.19;
const skin = (x, y, s) => (vnoise(x / 6, y / 6, s) - 0.5) * 0.12;

export const MATERIALS = {
  stone: material([0x14141c, 0x22232e, 0x333644, 0x474b5a, 0x626776, 0x868b96], 0x6d5a86, stone),
  iron: material([0x0d0c12, 0x1c1b24, 0x2d2c38, 0x44424f, 0x66626e, 0x9a94a0], 0x7a6a9a, metal),
  gold: material([0x2a1708, 0x4d2d0c, 0x7a4c12, 0xae7a1e, 0xdcab3a, 0xffe08a], 0xffc45a, metal),
  steel: material([0x151a26, 0x2a3346, 0x465470, 0x6c7d9a, 0x9fb0c8, 0xe4eefa], 0xa8c8ff, metal),
  fur: material([0x0f0a0b, 0x1e1513, 0x33241d, 0x4d372a, 0x6d523c, 0x93745a], 0x8a6fb0, fur),
  darkfur: material([0x0a0810, 0x151120, 0x221c33, 0x342b4a, 0x4b3f66, 0x6a5b88], 0x9a78d0, fur),
  redfur: material([0x22070a, 0x44100f, 0x6e1f16, 0x9e341d, 0xcc5528, 0xf08a44], 0xffb060, fur),
  whitefur: material([0x3a3650, 0x5e5978, 0x89849f, 0xb4b0c6, 0xdad7e8, 0xffffff], 0xc9b8ff, fur),
  flesh: material([0x1c050a, 0x3a0b14, 0x611522, 0x8c2432, 0xb83c46, 0xe06a66], 0xff7a88, flesh),
  corrupt: material([0x0b0414, 0x190a2c, 0x2c1248, 0x452068, 0x68348f, 0x9a5cc4], 0xc08aff, flesh),
  pale: material([0x35323c, 0x58545e, 0x827c84, 0xaaa3a6, 0xcfc8c6, 0xf1ebe4], 0xb8a8e0, skin),
  skin: material([0x3a1c18, 0x66342a, 0x99583f, 0xc4815c, 0xe4aa82, 0xf8d3b0], 0xd0a0d0, skin),
  porcelain: material([0x4a4650, 0x77727c, 0xa7a2a8, 0xcfcbcb, 0xeae6e0, 0xfffdf6], 0xd8c8ff, skin),
  bone: material([0x2a2018, 0x4a3a2a, 0x726044, 0x9c8a66, 0xc4b48e, 0xeadfbc], 0xbfa8e0, bone),
  chitin: material([0x08060c, 0x140e1a, 0x241830, 0x37264a, 0x54396a, 0x80589a], 0xc89aff, chitin),
  scale: material([0x04131a, 0x0a2630, 0x12404a, 0x1e6066, 0x358a86, 0x66bcae], 0x8ff0e0, chitin),
  white: material([0x3c4054, 0x60677e, 0x8c94a8, 0xb6bdcc, 0xdce1ea, 0xfbfdff], 0xb8c8ff, cloth),
  wine: material([0x140409, 0x2a0914, 0x471022, 0x681a32, 0x8e2844, 0xb84460], 0xff7aa0, cloth),
  navy: material([0x05060f, 0x0c0f20, 0x151a34, 0x222a4c, 0x343f68, 0x4e5c8a], 0x8a9cff, cloth),
  black: material([0x040308, 0x0a0812, 0x120f1e, 0x1d182c, 0x2a2440, 0x3c3458], 0x7a5ab0, cloth),
  red: material([0x20050a, 0x400a10, 0x681218, 0x941c22, 0xc23030, 0xee5a44], 0xff8a6a, cloth),
  moss: material([0x0a140a, 0x132612, 0x20401a, 0x335e22, 0x52802c, 0x86aa40], 0xb8e070, stone),
  liquid: material([0x06240e, 0x0d4a1c, 0x187a2a, 0x2eae3e, 0x66dc5c, 0xc4ff9a], 0xd8ffb0, skin),
};

// ---------- formas ----------
export const ellipse = (cx, cy, rx, ry, angle = 0) => {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const r = Math.max(rx, ry);
  return {
    box: [cx - r, cy - r, cx + r, cy + r],
    has: (x, y) => {
      const [dx, dy] = [x - cx, y - cy];
      return ((dx * c + dy * s) / rx) ** 2 + ((dy * c - dx * s) / ry) ** 2 <= 1;
    },
  };
};

export const poly = (points) => {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  return {
    box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
    has: (x, y) => {
      let inside = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [ax, ay] = points[i];
        const [bx, by] = points[j];
        if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
      }
      return inside;
    },
  };
};

// Um membro: segue os pontos e vai de uma grossura à outra (raios). Serve a braço, chifre, tentáculo.
export const tube = (points, radii) => {
  const radius = (i) => (radii.length === points.length ? radii[i] : radii[0] + (radii[radii.length - 1] - radii[0]) * (i / (points.length - 1)));
  const max = Math.max(...radii);
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  return {
    box: [Math.min(...xs) - max, Math.min(...ys) - max, Math.max(...xs) + max, Math.max(...ys) + max],
    has: (x, y) => {
      for (let i = 0; i < points.length - 1; i++) {
        const [ax, ay] = points[i];
        const [bx, by] = points[i + 1];
        const [vx, vy] = [bx - ax, by - ay];
        const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1)));
        const r = radius(i) + (radius(i + 1) - radius(i)) * t;
        if ((x - ax - vx * t) ** 2 + (y - ay - vy * t) ** 2 <= r * r) return true;
      }
      return false;
    },
  };
};

// ---------- pintura ----------
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const LIGHT = [-0.56, -0.64, 0.53];
const darken = (c, f) => (((c >> 16) * f) << 16) | ((((c >> 8) & 255) * f) << 8) | ((c & 255) * f);

export function form(s, shape, mat, { bevel = 7, seed = 1, shadow = true, lift = 0, outline = true } = {}) {
  const { k } = s;
  const [bx0, by0, bx1, by1] = shape.box;
  const x0 = Math.max(0, Math.floor(bx0 * k) - 1);
  const y0 = Math.max(0, Math.floor(by0 * k) - 1);
  const w = Math.min(s.w, Math.ceil(bx1 * k) + 4) - x0;
  const h = Math.min(s.h, Math.ceil(by1 * k) + 5) - y0;
  if (w <= 0 || h <= 0) return;
  const inside = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) inside[y * w + x] = shape.has((x0 + x + 0.5) / k, (y0 + y + 0.5) / k) ? 1 : 0;

  // sombra que esta forma joga no que já está pintado atrás dela
  if (shadow) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y0 + y) * s.w + x0 + x;
        if (inside[y * w + x] || s.px[i] < 0) continue;
        if ((x >= 2 && y >= 3 && inside[(y - 3) * w + x - 2]) || (x >= 1 && y >= 1 && inside[(y - 1) * w + x - 1])) s.px[i] = darken(s.px[i], 0.58);
      }
    }
  }

  // distância até a borda (duas passadas)
  const dist = new Float32Array(w * h);
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : dist[y * w + x]);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (inside[y * w + x]) dist[y * w + x] = Math.min(at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.4, at(x + 1, y - 1) + 1.4);
    }
  }
  for (let y = h - 1; y >= 0; y--) {
    for (let x = w - 1; x >= 0; x--) {
      if (inside[y * w + x]) dist[y * w + x] = Math.min(dist[y * w + x], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.4, at(x - 1, y + 1) + 1.4);
    }
  }
  const b = bevel * k;
  const height = (x, y) => {
    const t = Math.min(at(x, y), b) / b;
    return b * 0.8 * Math.sqrt(t * (2 - t));
  };
  const { ramp, rim, tex } = mat;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!inside[y * w + x]) continue;
      const [px, py] = [x0 + x, y0 + y];
      const gx = (height(x + 1, y) - height(x - 1, y)) / 2;
      const gy = (height(x, y + 1) - height(x, y - 1)) / 2;
      const len = Math.hypot(gx, gy, 1);
      const lambert = (-gx * LIGHT[0] - gy * LIGHT[1] + LIGHT[2]) / len;
      const v = 0.06 + Math.max(0, lambert) * 0.8 + (0.5 - y / h) * 0.24 + tex(px, py, seed) + lift;
      const bayer = BAYER[(py & 3) * 4 + (px & 3)] / 16 - 0.47;
      const tone = Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length + bayer * 0.7)));
      let color = ramp[tone];
      const d = at(x, y);
      if (outline && d <= 1.05) color = lambert > 0.75 ? ramp[1] : INK;
      else if (d <= 2.4 && (-gx - gy) / len > 0.35 && lambert < 0.4) color = rim;
      s.px[py * s.w + px] = color;
    }
  }
}

// ---------- detalhes ----------
export function dot(s, x, y, color, only = false) {
  const [px, py] = [Math.floor(x), Math.floor(y)];
  if (px < 0 || py < 0 || px >= s.w || py >= s.h) return;
  if (only && s.px[py * s.w + px] < 0) return;
  s.px[py * s.w + px] = color;
}

export function line(s, points, color, width = 1, only = false) {
  const { k, res = 1 } = s;
  // em arte de resolução dobrada, traço grosso engrossa junto; fio de 1 continua fio
  if (width > 1) width *= res;
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay] = [points[i][0] * k, points[i][1] * k];
    const [bx, by] = [points[i + 1][0] * k, points[i + 1][1] * k];
    const n = Math.ceil(Math.hypot(bx - ax, by - ay)) + 1;
    for (let t = 0; t <= n; t++) {
      const x = ax + ((bx - ax) * t) / n;
      const y = ay + ((by - ay) * t) / n;
      for (let dx = 0; dx < width; dx++) for (let dy = 0; dy < width; dy++) dot(s, x + dx, y + dy, color, only);
    }
  }
}

// Rachadura que caminha torta: borda escura e miolo aceso. Só risca o que já existe.
export function crack(s, x, y, angle, length, core, seed = 1) {
  const width = s.res > 1 ? 2 : 1;
  const points = [[x, y]];
  let a = angle;
  for (let i = 1; i <= length / 4; i++) {
    a += (hash(i, seed, 5) - 0.5) * 1.4;
    const [px, py] = points[i - 1];
    points.push([px + Math.cos(a) * 4, py + Math.sin(a) * 4]);
    if (hash(i, seed, 8) < 0.22 && length > 12) crack(s, px, py, a + (hash(i, seed, 2) < 0.5 ? 1 : -1), length / 3, core, seed + i);
  }
  line(s, points.map(([px, py]) => [px + 1, py + 1]), INK, 1, true);
  line(s, points, core, width === 1 ? 1 : width / s.res, true);
}

// Cristais de Ícor que brotam: lascas com face clara e face escura.
export function crystals(s, x, y, angle, count, length, mat = MATERIALS.corrupt, seed = 1) {
  for (let i = 0; i < count; i++) {
    const a = angle + (i - (count - 1) / 2) * 0.42 + (hash(i, seed) - 0.5) * 0.3;
    const l = length * (0.55 + hash(i, seed, 1) * 0.55);
    const w = 2 + l * 0.14;
    const [ux, uy, vx, vy] = [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a)];
    const at = (along, side) => [x + ux * along + vx * side, y + uy * along + vy * side];
    form(s, poly([at(-2, -w), at(l * 0.7, -w * 0.7), at(l, 0), at(l * 0.7, w * 0.7), at(-2, w)]), mat, { bevel: w, seed: seed + i, lift: 0.14 });
    line(s, [at(0, 0), at(l - 1, 0)], mat.ramp[5], 1, true);
  }
}

// Rebites ou cravos ao longo de uma linha.
export function studs(s, points, mat = MATERIALS.gold, r = 2.2) {
  for (const [x, y] of points) form(s, ellipse(x, y, r, r), mat, { bevel: r });
}

// Corrente de elos alternados.
export function chain(s, from, to, mat = MATERIALS.iron, size = 4) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const n = Math.max(1, Math.floor(Math.hypot(dx, dy) / (size * 1.3)));
  const a = Math.atan2(dy, dx);
  for (let i = 0; i <= n; i++) {
    const [cx, cy] = [from[0] + (dx * i) / n, from[1] + (dy * i) / n];
    const [rx, ry] = i % 2 ? [size, size * 0.42] : [size, size * 0.78];
    const outer = ellipse(cx, cy, rx, ry, a);
    const hole = ellipse(cx, cy, rx * 0.45, ry * 0.35, a);
    form(s, { box: outer.box, has: (x, y) => outer.has(x, y) && !hole.has(x, y) }, mat, { bevel: 2 });
  }
}

// Cipó grosso com folhas, que se enrosca no que quiser.
export function vine(s, points, seed = 1, thick = 3) {
  form(s, tube(points, [thick, thick * 0.5]), MATERIALS.moss, { bevel: thick, seed, lift: -0.12 });
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[i + 1];
    const n = Math.floor(Math.hypot(bx - ax, by - ay) / 6);
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const side = hash(i, j, seed) < 0.5 ? -1 : 1;
      form(s, ellipse(ax + (bx - ax) * t + side * (thick + 1), ay + (by - ay) * t + (hash(j, i, seed) - 0.5) * 5, 3, 1.6, side * 0.7), MATERIALS.moss, { bevel: 2, seed: j, lift: 0.1 });
    }
  }
}

// Dentes em fileira: do ponto `from` ao `to`, apontando para `dir`.
export function teeth(s, from, to, count, length, dir, mat = MATERIALS.bone) {
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = from[0] + (to[0] - from[0]) * t;
    const y = from[1] + (to[1] - from[1]) * t;
    const l = length * (0.65 + hash(i, count) * 0.6);
    const w = Math.hypot(to[0] - from[0], to[1] - from[1]) / count / 2;
    const n = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
    const [ux, uy] = [(to[0] - from[0]) / n, (to[1] - from[1]) / n];
    form(s, poly([[x - ux * w, y - uy * w], [x + ux * w, y + uy * w], [x + Math.cos(dir) * l, y + Math.sin(dir) * l]]), mat, { bevel: 2, shadow: false, lift: 0.15 });
  }
}

// Mechas soltas que quebram a silhueta: pelo, cabelo, penas.
export function tufts(s, points, dir, length, mat, seed = 1, width = 3) {
  points.forEach(([x, y], i) => {
    const a = dir + (hash(i, seed) - 0.5) * 0.7;
    const l = length * (0.6 + hash(i, seed, 1) * 0.7);
    const [vx, vy] = [-Math.sin(a) * width, Math.cos(a) * width];
    form(s, poly([[x - vx, y - vy], [x + vx, y + vy], [x + Math.cos(a) * l, y + Math.sin(a) * l]]), mat, { bevel: width, seed: seed + i });
  });
}
