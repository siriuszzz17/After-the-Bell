// Quadros das cutscenes de Ícor, sem Phaser: tudo é pintado num buffer 320x240 (a cena amplia 2x).
// Cada quadro é uma função do tempo, então a animação é contínua e dá para conferir fora do jogo.
import { drawBust, mix } from './charArt.js';
import { dot, ellipse, form, line, MATERIALS, poly, surface, tube, vnoise, hash } from './sculpt.js';

export const W = 320;
export const H = 240;

export const createFrame = () => ({ w: W, h: H, data: new Uint8ClampedArray(W * H * 4) });

// Cores do Ícor por afinidade: escuro, meio, claro e miolo. `null` é o Ícor ainda sem forma.
export const PALETTES = {
  icor: [0x2a0f52, 0x7b3fc4, 0xb983f2, 0xf0ddff],
  sombras: [0x120822, 0x47207a, 0x8a52c8, 0xc9a2f0],
  luz: [0x8a5a10, 0xe8b640, 0xffe58a, 0xfffbe6],
  chamas: [0x6a1408, 0xd8481c, 0xf9a23c, 0xfff0b0],
  gelo: [0x14466a, 0x3f9ac8, 0x9fe0f4, 0xf2fdff],
  relampago: [0x4a3a08, 0xc9a814, 0xf8ea62, 0xfffef0],
  vento: [0x124a40, 0x3f9c84, 0x9fe8c8, 0xf0fff8],
  // sem magia: a luz fria do corredor
  nervo: [0x101420, 0x2c3650, 0x7c89a8, 0xdfe6f4],
};
export const paletteOf = (affinity) => PALETTES[affinity] ?? PALETTES.icor;

export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const easeOut = (v) => 1 - (1 - clamp01(v)) ** 3;
export const easeInOut = (v) => {
  const t = clamp01(v);
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
};

// ---------- pincéis ----------
// Mistura normal, pixel a pixel. Nada de soma de luz: o efeito nunca lava a imagem.
export function blend(f, x, y, color, alpha) {
  const [px, py] = [x | 0, y | 0];
  if (px < 0 || py < 0 || px >= W || py >= H || alpha <= 0) return;
  const i = (py * W + px) * 4;
  const a = alpha > 1 ? 1 : alpha;
  const d = f.data;
  d[i] += ((color >> 16) - d[i]) * a;
  d[i + 1] += (((color >> 8) & 255) - d[i + 1]) * a;
  d[i + 2] += ((color & 255) - d[i + 2]) * a;
  d[i + 3] = 255;
}

// Escrito direto no buffer: são dezenas de milhares de pixels, várias vezes por quadro.
export function glow(f, cx, cy, radius, color, alpha) {
  if (radius <= 0 || alpha <= 0) return;
  const data = f.data;
  const [r, g, b] = [color >> 16, (color >> 8) & 255, color & 255];
  const [x0, x1] = [Math.max(0, (cx - radius) | 0), Math.min(W - 1, cx + radius)];
  for (let y = Math.max(0, (cy - radius) | 0); y <= Math.min(H - 1, cy + radius); y++) {
    const dy2 = (y - cy) * (y - cy);
    for (let x = x0; x <= x1; x++) {
      const d = 1 - Math.sqrt((x - cx) * (x - cx) + dy2) / radius;
      if (d <= 0) continue;
      const a = Math.min(1, alpha * d * d);
      const i = (y * W + x) * 4;
      data[i] += (r - data[i]) * a;
      data[i + 1] += (g - data[i + 1]) * a;
      data[i + 2] += (b - data[i + 2]) * a;
      data[i + 3] = 255;
    }
  }
}

export function stroke(f, ax, ay, bx, by, color, alpha, width = 1) {
  const n = Math.ceil(Math.hypot(bx - ax, by - ay)) + 1;
  for (let i = 0; i <= n; i++) {
    const x = ax + ((bx - ax) * i) / n;
    const y = ay + ((by - ay) * i) / n;
    for (let dx = 0; dx < width; dx++) for (let dy = 0; dy < width; dy++) blend(f, x + dx - width / 2, y + dy - width / 2, color, alpha);
  }
}

// Fundo: escuro com um halo baixo da cor do Ícor e poeira que sobe devagar.
let night = null; // o degradê do fundo não muda: calcula uma vez e copia
function paintNight() {
  const d = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) {
    const k = y / H;
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const shade = 1 - 0.55 * Math.min(1, ((x - 160) / 190) ** 2 + ((y - 120) / 160) ** 2);
      d[i] = (12 + 10 * k) * shade;
      d[i + 1] = (7 + 5 * k) * shade;
      d[i + 2] = (20 + 18 * k) * shade;
      d[i + 3] = 255;
    }
  }
  return d;
}

export function backdrop(f, t, palette, strength = 0.5, calm = false) {
  f.data.set((night ??= paintNight()));
  glow(f, 160, 130, 170, palette[0], 0.25 + 0.45 * strength);
  for (let i = 0; i < (calm ? 14 : 40); i++) {
    const speed = 6 + hash(i, 3) * 14;
    const y = H - ((hash(i, 2) * H + t * speed) % H);
    const x = hash(i, 1) * W + Math.sin(t * 0.7 + i) * 6;
    blend(f, x, y, palette[2], 0.12 + 0.25 * hash(i, 4) * strength);
  }
}

// Cola uma superfície esculpida. `tint` recebe (x, y, cor) e pode devolver outra cor (gelo, brasa...).
export function blit(f, s, dx = 0, dy = 0, tint = null) {
  const [ox, oy] = [Math.round(dx), Math.round(dy)];
  const d = f.data;
  for (let y = Math.max(0, -oy); y < s.h && y + oy < H; y++) {
    for (let x = Math.max(0, -ox); x < s.w && x + ox < W; x++) {
      let color = s.px[y * s.w + x];
      if (color < 0) continue;
      if (tint) color = tint(x, y, color);
      const i = ((y + oy) * W + x + ox) * 4;
      d[i] = color >> 16;
      d[i + 1] = (color >> 8) & 255;
      d[i + 2] = color & 255;
      d[i + 3] = 255;
    }
  }
}

// Mistura duas cores 0xRRGGBB sem criar função nenhuma (roda por pixel, a cada quadro).
export const mixInt = (c, color, k) => {
  const [r, g, b] = [c >> 16, (c >> 8) & 255, c & 255];
  return ((r + ((color >> 16) - r) * k) << 16) | ((g + (((color >> 8) & 255) - g) * k) << 8) | (b + ((color & 255) - b) * k);
};

// Luz do Ícor batendo na pele: só tinge o que a superfície cobre, mais forte perto da fonte.
const lit = (cx, cy, reach, color, strength) => (x, y, c) => {
  const k = strength * clamp01(1 - Math.hypot(x - cx, y - cy) / reach);
  return k <= 0 ? c : mixInt(c, color, k);
};

// ---------- mãos ----------
const cache = new Map();
const once = (key, make) => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
};

const SLEEVES = { uniforme: MATERIALS.white, puro: MATERIALS.black };
const NAIL = { ramp: [0x7a4240, 0xb0705c, 0xd8a090, 0xecbcae, 0xfbded4], rim: 0xfbded4, tex: () => 0 };

// Pele do herói: clara, com sombra rosada.
const SKIN = { ramp: [0x4a232c, 0x7a4240, 0xb0705c, 0xd59a80, 0xefc0a2, 0xfddfc6], rim: 0xc9a0d8, tex: (x, y, seed) => (vnoise(x / 7, y / 7, seed) - 0.5) * 0.09 };

// A mão é uma silhueta só (sem emendas nas juntas): os volumes se fundem numa forma.
const union = (shapes) => ({
  box: [0, 1, 2, 3].map((i) => (i < 2 ? Math.min : Math.max)(...shapes.map((s) => s.box[i]))),
  has: (x, y) => shapes.some((s) => s.has(x, y)),
});

// Unha na ponta e a dobra de cada junta.
function details(s, points, radii) {
  const [a, b] = points.slice(-2);
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const r = radii[radii.length - 1];
  form(s, ellipse(b[0] - Math.cos(angle) * 1.5, b[1] - Math.sin(angle) * 1.5, r * 0.9, r * 0.5, angle), MATERIALS.pale, { bevel: 2, shadow: false, lift: 0.16, outline: false });
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [px, py] = points[i - 1];
    const n = Math.atan2(y - py, x - px) + Math.PI / 2;
    const w = radii[i] * 0.55;
    line(s, [[x - Math.cos(n) * w, y - Math.sin(n) * w], [x + Math.cos(n) * w, y + Math.sin(n) * w]], SKIN.ramp[2], 1, true);
  }
}

// Clareia (ou escurece) a pele já pintada dentro de uma forma, subindo de tom na própria rampa.
function shade(s, shape, steps) {
  const [x0, y0, x1, y1] = shape.box;
  for (let y = Math.max(0, y0 | 0); y <= Math.min(s.h - 1, y1); y++) {
    for (let x = Math.max(0, x0 | 0); x <= Math.min(s.w - 1, x1); x++) {
      const tone = SKIN.ramp.indexOf(s.px[y * s.w + x]);
      if (tone < 0 || !shape.has(x + 0.5, y + 0.5)) continue;
      s.px[y * s.w + x] = SKIN.ramp[Math.max(1, Math.min(SKIN.ramp.length - 1, tone + steps))];
    }
  }
}

// A mão esquerda vista pelas costas (a direita é o espelho): do mindinho ao indicador, cada dedo
// com base, duas juntas e ponta. Os vãos entre eles são de verdade, o fundo aparece.
const FINGERS = [
  { pts: [[46, 142], [33, 114], [33, 92], [41, 75]], radii: [10, 7.5, 6.5, 5.5] },
  { pts: [[59, 128], [53, 94], [57, 68], [70, 50]], radii: [11, 8.5, 7.5, 6] },
  { pts: [[77, 122], [77, 83], [86, 56], [103, 41]], radii: [11.5, 9, 8, 6.5] },
  { pts: [[94, 128], [101, 93], [111, 72], [127, 60]], radii: [11, 8.5, 7.5, 6] },
];
const THUMB = { pts: [[80, 180], [108, 164], [127, 166], [145, 156]], radii: [17, 11, 9, 6.5] };
const BACK = [[42, 138], [58, 122], [77, 115], [96, 122], [101, 140], [103, 154], [116, 162], [106, 180], [90, 196], [84, 206], [52, 190], [40, 164]];

// Uma mão em concha, com o antebraço saindo do canto. `side` -1 esquerda, 1 direita.
function paintCupped(side, sleeve) {
  const s = surface(W, H);
  const m = (pts) => pts.map(([x, y]) => [side < 0 ? x : W - x, y]);
  const oval = (x, y, rx, ry, angle = 0) => ellipse(m([[x, y]])[0][0], y, rx, ry, side < 0 ? angle : Math.PI - angle);
  const digits = [...FINGERS, THUMB].map(({ pts, radii }) => ({ pts: m(pts), radii }));
  const shape = union([poly(m(BACK)), tube(m([[68, 186], [50, 204]]), [19, 20]), ...digits.map(({ pts, radii }) => tube(pts, radii))]);
  // a luz vem do alto à esquerda nas duas: o volume não espelha, só a forma
  form(s, shape, SKIN, { bevel: 9, seed: 5, lift: 0.04 });

  // nós dos dedos: só a covinha entre um e outro e um risco de luz em cima de cada
  FINGERS.forEach(({ pts: [[x, y]] }, i) => {
    shade(s, oval(x - 1, y + 1, 4.5, 2, -0.15), 1);
    if (i < 3) {
      const [nx, ny] = FINGERS[i + 1].pts[0];
      shade(s, tube(m([[(x + nx) / 2, (y + ny) / 2 + 2], [(x + nx) / 2 + 1, (y + ny) / 2 + 12]]), [1.6, 0.4]), -1);
    }
  });
  // a dobra da pele entre o polegar e o indicador, e o músculo da base do polegar
  shade(s, tube(m([[99, 137], [97, 155], [87, 170]]), [1, 2.6, 0.8]), -1);
  shade(s, oval(93, 176, 10, 4, -0.55), 1);

  digits.forEach(({ pts, radii }, i) => {
    const thumb = i === FINGERS.length;
    // dobras das juntas: dois riscos curtos, não uma volta inteira no dedo
    for (let j = thumb ? 2 : 1; j <= 2; j++) {
      const [x, y] = pts[j];
      const [px, py] = pts[j - 1];
      const [ux, uy] = [(x - px) / Math.hypot(x - px, y - py), (y - py) / Math.hypot(x - px, y - py)];
      const w = radii[j] * 0.5;
      for (const [off, k] of [[0, 1], [2.5, 0.6]]) {
        const [cx, cy] = [x + ux * off, y + uy * off];
        line(s, [[cx + uy * w * k, cy - ux * w * k], [cx - ux, cy - uy], [cx - uy * w * k, cy + ux * w * k]], SKIN.ramp[2], 1, true);
      }
    }
    // unha deitada na última falange
    const [a, b] = pts.slice(-2);
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const r = radii[radii.length - 1];
    const [nx, ny] = [b[0] - Math.cos(angle) * r * 0.35, b[1] - Math.sin(angle) * r * 0.35];
    form(s, ellipse(nx, ny, r * 1.15, r * 0.66, angle), NAIL, { bevel: 3, shadow: false, outline: false });
    dot(s, nx - 1, ny - 1, NAIL.ramp[4]);
    dot(s, nx, ny - 2, NAIL.ramp[4]);
  });

  // manga e punho da camisa, atravessado no pulso
  form(s, tube(m([[-20, 274], [24, 232], [55, 204]]), [38, 29, 23]), SLEEVES[sleeve], { bevel: 17, seed: 3 });
  form(s, poly(m([[39, 180], [48, 178], [86, 214], [84, 222], [72, 232], [65, 230], [29, 194], [30, 189]])), SLEEVES[sleeve], { bevel: 7, seed: 6, lift: 0.08 });
  line(s, m([[35, 186], [76, 226]]), SLEEVES[sleeve].ramp[1], 1, true);
  const [[bx, by]] = m([[72, 212]]);
  form(s, ellipse(bx, by, 3, 3), SLEEVES[sleeve], { bevel: 2, seed: 8, lift: 0.2 });
  return s;
}

// A borda da mão virada para a esfera acende com a cor dela.
const rimLit = (s, cx, cy, color, strength, base) => (x, y, c) => {
  const lighted = base(x, y, c);
  const d = Math.hypot(cx - x, cy - y) || 1;
  const [tx, ty] = [Math.round(x + ((cx - x) / d) * 2.2), Math.round(y + ((cy - y) / d) * 2.2)];
  if (tx >= 0 && ty >= 0 && tx < s.w && ty < s.h && s.px[ty * s.w + tx] >= 0) return lighted;
  const k = strength * clamp01(1.5 - d / 130);
  return k <= 0 ? lighted : mixInt(lighted, color, k);
};

export const cuppedHand = (side, sleeve = 'uniforme') => once(`cup${side}${sleeve}`, () => paintCupped(side, sleeve));

// Punho direito que segura o cabo, visto de lado: o eixo da arma sobe para a esquerda.
export const GRIP = { x: 196, y: 170, angle: Math.atan2(-0.8, -0.6) };
const Z = 1.4; // o punho é o assunto da cena
export const along = (distance, across = 0) => {
  [distance, across] = [distance * Z, across * Z];
  const [ux, uy] = [Math.cos(GRIP.angle), Math.sin(GRIP.angle)];
  return [GRIP.x + ux * distance - uy * across, GRIP.y + uy * distance + ux * across];
};

export function fist(sleeve = 'uniforme') {
  return once(`fist${sleeve}`, () => {
    const s = surface(W, H);
    form(s, tube([[336, 262], [268, 222], along(-6, 30)], [44, 34, 25]), SLEEVES[sleeve], { bevel: 17, seed: 3 });
    const digits = [-23, -8, 7, 22].map((at, i) => [
      [along(at - 2, 18), along(at, 2), along(at + 1, -14), along(at - 3, -21), along(at - 8, -15)],
      [7.6 + i * 0.5, 8 + i * 0.5, 7.4 + i * 0.4, 6.5, 5].map((r) => r * Z),
    ]);
    const thumb = [[along(-6, 26), along(12, 21), along(28, 8), along(31, -7)], [12, 10.5, 8, 6].map((r) => r * Z)];
    const [bx, by] = along(0, 14);
    form(s, union([
      tube([along(-12, 34), along(0, 14)], [17 * Z, 19 * Z]),
      ellipse(bx, by, 32 * Z, 21 * Z, GRIP.angle),
    ]), SKIN, { bevel: 14, seed: 5 });
    // os dedos dão a volta no cabo, cada um com o próprio contorno
    digits.forEach(([pts, radii], i) => {
      form(s, tube(pts, radii), SKIN, { bevel: radii[0], seed: 20 + i, lift: 0.04 });
      details(s, pts, radii);
    });
    form(s, tube(...thumb), SKIN, { bevel: 10, seed: 30, lift: 0.05 });
    details(s, ...thumb);
    form(s, tube([along(-20, 29), along(2, 42)], [9, 9]), SLEEVES[sleeve], { bevel: 5, seed: 6, lift: 0.1 });
    return s;
  });
}

// O cabo aparece acima e abaixo do punho; a cor é a da afinidade.
export function hilt(affinity) {
  return once(`hilt${affinity}`, () => {
    const s = surface(W, H);
    const p = paletteOf(affinity);
    const mat = { ramp: [mix2(p[0], 0x000000, 0.5), p[0], mix2(p[0], p[1], 0.5), p[1], p[2], p[3]], rim: p[2], tex: (x, y, seed) => (vnoise(x / 3, y / 3, seed) - 0.5) * 0.35 };
    form(s, tube([along(-40), along(34)], [6.5 * Z, 6.5 * Z]), mat, { bevel: 6, seed: 2 });
    const [kx, ky] = along(-44);
    form(s, ellipse(kx, ky, 10 * Z, 10 * Z), mat, { bevel: 8, seed: 7, lift: 0.1 });
    form(s, poly([along(32, -26), along(40, -8), along(38, 8), along(32, 26), along(27, 8), along(27, -8)]), mat, { bevel: 6, seed: 9 });
    return s;
  });
}
const mix2 = (a, b, k) => parseInt(mix(hexOf(a), hexOf(b), k).slice(1), 16);
const hexOf = (c) => `#${c.toString(16).padStart(6, '0')}`;

// ---------- a esfera ----------
// `form` 0 é fiapo solto; 1 é a bola fechada, lisa, com casca.
export function orb(f, cx, cy, radius, palette, t, formed, calm = false) {
  if (radius < 1) return;
  glow(f, cx, cy, radius * 2.3, palette[1], 0.55);
  const ragged = 1 - formed;
  for (let y = Math.floor(cy - radius * 1.6); y <= cy + radius * 1.6; y++) {
    for (let x = Math.floor(cx - radius * 1.6); x <= cx + radius * 1.6; x++) {
      const [dx, dy] = [x - cx, y - cy];
      const d = Math.hypot(dx, dy) / radius;
      if (d > 1.6) continue;
      const angle = Math.atan2(dy, dx);
      const swirl = vnoise(Math.cos(angle + d * 2.2 - t * 2.4) * 2.6 + d * 3, Math.sin(angle + d * 2.2 - t * 2.4) * 2.6 - t, 7);
      const edge = 1 + (swirl - 0.5) * (0.25 + ragged * 1.1);
      if (d > edge) continue;
      const depth = 1 - d / edge;
      const v = depth * 0.85 + swirl * 0.5 - 0.15 + formed * 0.12;
      const color = palette[v > 0.8 ? 3 : v > 0.5 ? 2 : v > 0.22 ? 1 : 0];
      blend(f, x, y, color, clamp01(0.35 + depth * 1.4 + formed * 0.35));
    }
  }
  // casca: aparece conforme fecha
  if (formed > 0.35) {
    for (let a = 0; a < 200; a++) {
      const ang = (a / 200) * Math.PI * 2;
      const lit = 0.35 + 0.65 * Math.max(0, Math.cos(ang + 2.3));
      blend(f, cx + Math.cos(ang) * radius, cy + Math.sin(ang) * radius, palette[3], (formed - 0.35) * 1.3 * lit);
    }
    glow(f, cx - radius * 0.38, cy - radius * 0.4, radius * 0.45, 0xffffff, formed * 0.7);
  }
  // fios que orbitam
  for (let i = 0; i < (calm ? 2 : 4); i++) {
    const tilt = i * 0.8 + t * 0.3;
    for (let k = 0; k < 26; k++) {
      const a = t * (2.2 + i * 0.4) - k * 0.09 + i * 1.6;
      const [ex, ey] = [Math.cos(a) * radius * 1.28, Math.sin(a) * radius * 0.42];
      blend(f, cx + ex * Math.cos(tilt) - ey * Math.sin(tilt), cy + ex * Math.sin(tilt) + ey * Math.cos(tilt), palette[k < 4 ? 3 : 2], (1 - k / 26) * 0.75);
    }
  }
}

// Ícor fugindo pelos vãos dos dedos: jatos que saem, caem e somem.
const GAPS = [[115, 57, -0.5, -1], [205, 57, 0.5, -1], [87, 50, -0.7, -1], [233, 50, 0.7, -1], [52, 80, -1, -0.3], [268, 80, 1, -0.3], [160, 180, 0, 1], [106, 142, -0.9, 0.4], [214, 142, 0.9, 0.4]];
export function leaks(f, cx, cy, amount, palette, t, calm = false) {
  if (amount <= 0.02) return;
  const jets = calm ? 4 : GAPS.length;
  for (let j = 0; j < jets; j++) {
    const [gx, gy, vx, vy] = GAPS[j];
    for (let i = 0; i < (calm ? 10 : 40); i++) {
      const life = (t * (0.9 + hash(j, i) * 0.6) + hash(i, j)) % 1;
      const out = life * (20 + 40 * amount);
      // sai da bola, passa pelo vão e vai embora
      const leg = Math.min(1, life * 2.2);
      const x = cx + (gx - cx) * leg + vx * out * leg + Math.sin(life * 9 + j) * 4 * life;
      const y = cy + (gy - cy) * leg + vy * out * leg + life * life * 26;
      const a = (1 - life) * clamp01(amount * 1.4);
      blend(f, x, y, palette[life < 0.3 ? 3 : 2], a);
      blend(f, x + 1, y, palette[2], a * 0.8);
      blend(f, x, y + 1, palette[2], a * 0.8);
      blend(f, x + 1, y + 1, palette[1], a * 0.7);
    }
  }
}

// Arcos que estalam quando a pressão passa do ponto.
export function arcs(f, cx, cy, radius, color, t, amount) {
  if (amount <= 0) return;
  for (let i = 0; i < 5; i++) {
    const seed = Math.floor(t * 14) * 7 + i;
    let a = hash(seed, 1) * Math.PI * 2;
    let [x, y] = [cx + Math.cos(a) * radius, cy + Math.sin(a) * radius];
    for (let k = 0; k < 4; k++) {
      a += (hash(seed, k + 2) - 0.5) * 1.8;
      const [nx, ny] = [x + Math.cos(a) * 9, y + Math.sin(a) * 9];
      stroke(f, x, y, nx, ny, color, amount * (1 - k / 5));
      [x, y] = [nx, ny];
    }
  }
}

/**
 * As duas mãos tentando prender o Ícor.
 * progress 0..1 (tamanho e forma), leak 0..1, strain 0..1, rise 0..1 (as mãos entrando em quadro).
 */
export function handsShot(f, { t, progress, leak, strain = 0, rise = 1, stretch = 0, affinity = null, sleeve = 'uniforme', calm = false }) {
  const palette = paletteOf(affinity);
  backdrop(f, t, palette, 0.25 + progress * 0.6, calm);
  const shake = calm ? 0 : strain * 3 + leak * 1.2;
  const [sx, sy] = [(hash(Math.floor(t * 30), 1) - 0.5) * shake, (hash(Math.floor(t * 30), 2) - 0.5) * shake];
  const breathe = Math.sin(t * 2.2) * 1.5;
  const drop = (1 - easeOut(rise)) * 130;
  const squeeze = (1 - progress) * 8; // as mãos se fecham conforme a bola ganha corpo
  const [cx, cy] = [160 + sx, 112 + sy + drop * 0.4];
  const size = (9 + 37 * easeInOut(progress) + Math.sin(t * 7) * 1.2 * (1 - progress)) * clamp01(rise * 1.3);
  glow(f, cx, cy, 90, palette[1], 0.3 * rise);
  const tint = lit(cx, cy, 130 + progress * 40, palette[2], (0.22 + progress * 0.35) * rise);
  for (const side of [-1, 1]) {
    const hand = cuppedHand(side, sleeve);
    const [dx, dy] = [side * squeeze + sx, drop + breathe + sy];
    blit(f, hand, dx, dy, rimLit(hand, cx - dx, cy - dy, palette[2], (0.35 + progress * 0.5) * rise, tint));
  }
  // a esfera se estica em lâmina
  if (stretch > 0) {
    const reach = 92 * easeInOut(stretch);
    const [ux, uy] = [-0.6, -0.8];
    for (const [width, color, alpha] of [[13, palette[1], 0.5], [7, palette[2], 0.85], [3, palette[3], 1]]) {
      stroke(f, cx - ux * reach * 0.45, cy - uy * reach * 0.45, cx + ux * reach, cy + uy * reach, color, alpha * clamp01(stretch * 3), Math.ceil(width * stretch) + 1);
    }
  }
  orb(f, cx, cy, size * (1 - 0.65 * clamp01(stretch)), palette, t, progress * (1 - leak * 0.6), calm);
  leaks(f, cx, cy, leak * rise, palette, t, calm);
  arcs(f, cx, cy, size + 2, palette[3], t, clamp01(strain));
}

// ---------- o rosto ----------
const bust = (look, face, opts) =>
  once(`bust${look.hair}${face}${+!!opts.blink}`, () => {
    const g = drawBust(look, face, opts);
    const s = surface(g.w, g.h);
    g.cells.forEach((c, i) => {
      if (c) s.px[i] = parseInt(c.slice(1, 7), 16);
    });
    return s;
  });

// Close no rosto: o busto ampliado, com a luz do Ícor subindo de baixo. `zoom` empurra a câmera.
export function faceShot(f, { t, look, face = 'serio', affinity = null, light = 0.5, zoom = 0, sparks = true, calm = false }) {
  const palette = paletteOf(affinity);
  backdrop(f, t, palette, light, calm);
  const s = bust(look, face, { blink: (t + 1.3) % 3.1 < 0.12 });
  const scale = 1.9 + (calm ? 0 : zoom * 0.22);
  const [fx, fy] = [64, 66]; // o meio do rosto no busto
  const [tx, ty] = [160, 132 + Math.sin(t * 1.8) * 1.5];
  for (let y = 0; y < H; y++) {
    const by = Math.floor(fy + (y - ty) / scale);
    if (by < 0 || by >= s.h) continue;
    for (let x = 0; x < W; x++) {
      const bx = Math.floor(fx + (x - tx) / scale);
      if (bx < 0 || bx >= s.w) continue;
      const c = s.px[by * s.w + bx];
      if (c < 0) continue;
      const i = (y * W + x) * 4;
      f.data[i] = c >> 16;
      f.data[i + 1] = (c >> 8) & 255;
      f.data[i + 2] = c & 255;
      // sombra em cima, luz colorida vinda das mãos embaixo
      blend(f, x, y, 0x0c0718, 0.34 * clamp01(1 - y / 150) + 0.3 * clamp01((y - 190) / 50));
      blend(f, x, y, palette[2], light * 0.36 * clamp01((y - 90) / 150) ** 1.2 * (0.9 + 0.1 * Math.sin(t * 9)));
    }
  }
  for (let i = 0; i < (!sparks ? 0 : calm ? 8 : 22); i++) {
    const life = (t * (0.25 + hash(i, 5) * 0.3) + hash(i, 6)) % 1;
    const x = 40 + hash(i, 7) * 240 + Math.sin(life * 6 + i) * 8;
    const y = 250 - life * 170;
    const a = light * (1 - life);
    blend(f, x, y, palette[3], a);
    blend(f, x, y + 1, palette[2], a * 0.7);
  }
}

// Dissolve entre dois quadros: `k` é quanto do segundo aparece.
export function dissolve(into, from, k) {
  if (k >= 1) return;
  const a = into.data;
  const b = from.data;
  for (let i = 0; i < a.length; i += 4) {
    a[i] = b[i] + (a[i] - b[i]) * k;
    a[i + 1] = b[i + 1] + (a[i + 1] - b[i + 1]) * k;
    a[i + 2] = b[i + 2] + (a[i + 2] - b[i + 2]) * k;
  }
}
