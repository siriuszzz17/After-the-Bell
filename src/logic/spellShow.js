// A coreografia de cada técnica (puro): para um instante t, a lista de peças e onde elas ficam.
// Quem desenha é scenes/spellFx.js; as peças são pintadas em graphics/spellSprites.js.
// Peça: { k, v, x, y, a, s, sx, sy, al, base (apoia embaixo), layer ('under' no chão, 'sort' entre os corpos), tint }
import { BARRAGE, SKILLS } from '../data/skills.js';

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (p) => 1 - (1 - clamp(p)) ** 3;
const noise = (i, seed = 0) => {
  const n = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
// some nos últimos `tail` segundos
const out = (t, dur, tail = 0.3) => clamp((dur - t) / tail);

const glow = (c, x, y, r, al = 0.35, tint = c.skill.color) => ({ k: 'glow', x, y, s: r / 32, al, tint });

// Fragmentos que saem de um ponto, sobem e caem.
function bits(c, t, x, y, n, { speed = 120, life = 0.55, gravity = 260, seed = 0, size = 1, up = 40 } = {}) {
  const items = [];
  if (t < 0 || t >= life) return items;
  const u = c.unit;
  for (let i = 0; i < n; i++) {
    const a = noise(i, seed + c.seed) * TAU;
    const v = speed * (0.4 + noise(i + 17, seed)) * u;
    items.push({
      k: 'bit', v: i % 3, x: x + Math.cos(a) * v * t, y: y + Math.sin(a) * v * t * 0.7 + (gravity * t * t - up * t) * u,
      a: a + t * (i % 2 ? 9 : -9), s: size * u * (0.7 + noise(i + 3, seed) * 0.7), al: out(t, life, life * 0.45),
    });
  }
  return items;
}

const floor = (c, t, dur, width, x = c.to.x, al = 1) => [
  { k: 'floor', x, y: c.ground, sx: (width / 132) * ease(t / 0.22), sy: (width / 132) * ease(t / 0.22), al: al * out(t, dur), layer: 'under' },
];
const sigil = (c, t, dur, width, x, y, spin = 0) => [
  { k: 'sigil', x, y, sx: (width / 128) * ease(t / 0.3), sy: (width / 128) * ease(t / 0.3) * (1 + Math.sin(t * 9 + spin) * 0.06), al: out(t, dur), layer: 'under' },
];

// Cristais (ou chamas, espinhos, raios) que sobem retos do chão, do meio para fora, e quebram no fim.
function spikes(c, t, dur, { x = c.to.x, spread = 150, n = 11, tall = 1, delay = 0.06, rise = 0.16, wave = 0.3, flicker = false } = {}) {
  const items = [];
  const u = c.unit;
  for (let i = 0; i < n; i++) {
    const off = (i / (n - 1) - 0.5) * 2;
    const born = delay + Math.abs(off) * wave + noise(i, c.seed) * 0.06;
    const age = t - born;
    if (age <= 0) continue;
    const grow = clamp(age / rise);
    // passa um pouco do tamanho e assenta: o estalo da subida
    const pop = ease(grow) * (1 + Math.sin(grow * Math.PI) * 0.18);
    const sink = out(t, dur, 0.22);
    const height = tall * (1 - Math.abs(off) * 0.45) * (0.7 + noise(i + 5, c.seed) * 0.5);
    const px = x + off * spread * 0.5 * u + (noise(i + 9, c.seed) - 0.5) * 10 * u;
    const py = c.ground + [(i % 3) * 5 - 3][0] * u;
    items.push({
      k: 'spike', v: flicker ? Math.floor(t * 14 + i) % 3 : i % 3, x: px, y: py, base: true, layer: 'sort',
      sx: u * (0.75 + height * 0.35) * (i % 2 ? -1 : 1), sy: u * height * pop * (0.35 + 0.65 * sink), al: Math.min(1, sink * 2),
    });
    if (age < 0.4) items.push(...bits(c, age, px, py - 4 * u, 3, { speed: 60, seed: i, size: 0.7 }));
    if (t > dur - 0.22) items.push(...bits(c, t - dur + 0.22, px, py - 34 * u * height, 2, { speed: 90, life: 0.22, seed: i + 40 }));
  }
  return items;
}

// Anel que se abre, com peças jogadas para fora.
function nova(c, t, dur, { r = 100, n = 14, piece = 'bolt', twist = 0, center = c.from, squash = 0.75, scale = 0.8 } = {}) {
  const u = c.unit;
  const p = ease(t / dur);
  const reach = r * p * u;
  const items = [{ k: 'ring', x: center.x, y: center.y, sx: (reach * 2) / 108, sy: ((reach * 2) / 108) * squash, a: 0, al: out(t, dur, dur * 0.5) }];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + twist * t + c.seed;
    items.push({
      k: piece, v: i % (piece === 'bit' ? 3 : 1), x: center.x + Math.cos(a) * reach * 0.92, y: center.y + Math.sin(a) * reach * 0.92 * squash,
      a: a + (twist ? Math.PI / 2 : 0), s: u * scale * (0.6 + 0.4 * (1 - p)), al: out(t, dur, dur * 0.4),
    });
  }
  return items;
}

// Peças que caem do alto, uma depois da outra, e estouram no chão.
function rain(c, t, { n = 7, width = 160, piece = 'extra', v = 0, slant = 0, step = 0.08, fall = 0.28, scale = 1, x = c.to.x, burst = 8, point = false } = {}) {
  const items = [];
  const u = c.unit;
  for (let i = 0; i < n; i++) {
    const at = x + ((i * 0.618 + noise(i, c.seed) * 0.3) % 1 - 0.5) * width * u;
    const age = t - i * step;
    if (age <= 0) continue;
    const y = c.ground - (i % 3) * 5 * u;
    if (age < fall) {
      const left = 1 - age / fall;
      const px = at - slant * left * 220 * u;
      const py = y - left * left * 120 * u - left * 180 * u;
      items.push({ k: piece, v, x: px, y: py, a: point ? Math.PI / 2 - slant * 0.6 : -slant * 0.6, s: u * scale, al: clamp(age / 0.06) });
      items.push({ k: piece, v, x: px - slant * 22 * u, y: py - 30 * u, a: point ? Math.PI / 2 - slant * 0.6 : -slant * 0.6, s: u * scale * 0.7, al: 0.3 });
    } else if (age < fall + 0.45) {
      const since = age - fall;
      items.push({ k: 'ring', x: at, y, sx: (ease(since / 0.3) * 56 * u) / 108, sy: (ease(since / 0.3) * 22 * u) / 108, al: out(since, 0.45, 0.3), layer: 'under' });
      items.push(...bits(c, since, at, y - 4 * u, burst, { speed: 110, life: 0.45, seed: i + 11 }));
    }
  }
  return items;
}

// Feixe: pedaços empilhados do alto até o chão, engordando e afinando.
function column(c, t, dur, { x = c.to.x, wide = 1.4, height = 280, from = 'top', frames = 1, rate = 12 } = {}) {
  const u = c.unit;
  const items = [];
  const open = Math.sin(clamp(t / dur) * Math.PI) ** 0.4;
  const size = 40 * u;
  const count = Math.min(16, Math.ceil((height * u) / size) + 1);
  for (let i = 0; i < count; i++) {
    const reached = from === 'top' ? count - 1 - i <= (t / 0.12) * count : i <= (t / 0.16) * count;
    if (!reached) continue;
    const y = c.ground - size * i - size / 2;
    items.push({ k: 'column', v: frames > 1 ? (Math.floor(t * rate) + i) % frames : 0, x: x + Math.sin(t * 30 + i) * 2 * u, y, sx: u * wide * open * (1 + Math.sin(t * 22 + i * 1.7) * 0.08), sy: u * 1.04, al: out(t, dur, 0.2) });
  }
  return items;
}

// Peças girando em funil em volta de um eixo.
function vortex(c, t, dur, { x = c.to.x, height = 130, r = 56, n = 26, piece = 'bit', speed = 9, scale = 1, rings = 5 } = {}) {
  const u = c.unit;
  const items = [];
  const grow = ease(t / 0.3);
  for (let i = 0; i < rings; i++) {
    const k = i / Math.max(1, rings - 1);
    const wide = r * (0.35 + k * 0.85) * grow * u;
    items.push({ k: 'ring', x: x + Math.sin(t * 7 + i) * 6 * u, y: c.ground - k * height * grow * u, sx: (wide * 2) / 108, sy: (wide * 0.6) / 108, al: 0.75 * out(t, dur) });
  }
  for (let i = 0; i < n; i++) {
    const k = (noise(i, c.seed) + t * 0.7) % 1;
    const a = t * speed + i * 2.4;
    const wide = r * (0.3 + k * 0.9) * grow * u;
    items.push({ k: piece, v: i % 3, x: x + Math.cos(a) * wide, y: c.ground - k * height * grow * u + Math.sin(a) * wide * 0.25, a: a + Math.PI / 2, s: u * scale * (Math.sin(a) > 0 ? 1.15 : 0.75), al: out(t, dur) * clamp((1 - k) * 4) });
  }
  return items;
}

// Peças em órbita (escudos).
function orbit(c, t, dur, { n = 8, r = 34, piece = 'bit', speed = 4, scale = 1, v = 0 } = {}) {
  const u = c.unit;
  const items = [];
  const open = ease(t / 0.25);
  for (let i = 0; i < n; i++) {
    const a = t * speed + (i / n) * TAU;
    items.push({ k: piece, v: piece === 'bit' ? i % 3 : v, x: c.from.x + Math.cos(a) * r * open * u, y: c.from.y + Math.sin(a) * r * 0.42 * open * u - (i % 2) * 12 * u, a: piece === 'spike' ? 0 : a + Math.PI / 2, s: u * scale * (Math.sin(a) > 0 ? 1.1 : 0.8), al: out(t, dur, 0.5), base: piece === 'spike' });
  }
  return items;
}

// Rastro da investida: cópias da meia-lua pelo caminho e cortes cruzados no alvo.
function dash(c, t, { n = 7, piece = 'blade', cuts = 3, scale = 0.7 } = {}) {
  const u = c.unit;
  const items = [];
  const dx = c.to.x - c.from.x;
  const dy = c.to.y - c.from.y;
  const len = Math.min(Math.hypot(dx, dy), 190 * u) || 1;
  const a = Math.atan2(dy, dx);
  for (let i = 0; i < n; i++) {
    const age = t - i * 0.025;
    if (age <= 0 || age > 0.35) continue;
    const at = (len * (i + 1)) / n;
    const x = c.from.x + Math.cos(a) * at;
    const y = c.from.y + Math.sin(a) * at;
    items.push({ k: piece, v: 0, x, y, a, s: u * scale * (0.6 + i / n), al: out(age, 0.35, 0.3) });
    items.push(...bits(c, age, x, y, 3, { speed: 70, life: 0.35, seed: i }));
  }
  for (let i = 0; i < cuts; i++) {
    const age = t - 0.16 - i * 0.07;
    if (age <= 0 || age > 0.3) continue;
    const turn = a + (i - (cuts - 1) / 2) * 1.3 + c.seed;
    items.push({ k: 'blade', v: 0, x: c.to.x, y: c.to.y, a: turn, sx: u * (0.9 + ease(age / 0.3) * 1.1), sy: u * (1.6 - age * 3), al: out(age, 0.3, 0.2) });
    items.push(...bits(c, age, c.to.x, c.to.y, 6, { speed: 150, life: 0.3, seed: i + 20 }));
  }
  return items;
}

// Elos do raio entre a mão e o alvo.
function chain(c, t, dur) {
  const u = c.unit;
  const items = [];
  const dx = c.to.x - c.from.x;
  const dy = c.to.y - c.from.y;
  const len = Math.hypot(dx, dy) || 1;
  const a = Math.atan2(dy, dx);
  const count = Math.min(10, Math.ceil(len / (58 * u)));
  for (const [lane, size, al] of [[0, 1, 1], [1, 0.55, 0.7]]) {
    for (let i = 0; i < count; i++) {
      if (i > (t / 0.12) * count) break;
      const k = (i + 0.5) / count;
      const wob = (noise(i + Math.floor(t * 18), lane + c.seed) - 0.5) * (lane ? 44 : 14) * u;
      items.push({ k: 'extra', v: (i + Math.floor(t * 18)) % 2, x: c.from.x + dx * k - Math.sin(a) * wob, y: c.from.y + dy * k + Math.cos(a) * wob, a, sx: len / count / 60, sy: u * size, al: al * out(t, dur, 0.2) });
    }
  }
  return items;
}

// Peça grande que brota do chão (prisão de gelo, mão da treva).
function rise(c, t, dur, x, { scale = 1, delay = 0, sway = 0, flip = 1 } = {}) {
  const age = t - delay;
  if (age <= 0) return [];
  const u = c.unit;
  const grow = ease(age / 0.22) * (1 + Math.sin(clamp(age / 0.22) * Math.PI) * 0.15);
  const items = [{ k: 'extra', v: 0, x, y: c.ground + 2 * u, base: true, layer: 'sort', sx: u * scale * flip, sy: u * scale * grow * (0.4 + 0.6 * out(t, dur, 0.25)), a: Math.sin(age * 6 + x) * sway, al: out(t, dur, 0.18) }];
  if (age < 0.45) items.push(...bits(c, age, x, c.ground, 6, { speed: 90, seed: Math.round(x) }));
  return items;
}

// A esfera no alto, pulsando, com o halo em volta.
const orbAt = (c, t, dur, x, y, size) => {
  const u = c.unit;
  const s = size * ease(t / 0.35) * (1 + Math.sin(t * 16) * 0.05);
  return [glow(c, x, y, 62 * s * u, 0.4 * out(t, dur)), { k: 'orb', v: c.skill.affinity === 'relampago' ? Math.floor(t * 12) % 2 : 0, x, y, a: t * 1.6, s: s * u, al: out(t, dur) }];
};

// Clarão curto na mão de quem solta um projétil.
const muzzle = (c, t) => [
  glow(c, c.from.x, c.from.y, 30 * c.unit, 0.45 * out(t, 0.35)),
  { k: 'ring', x: c.from.x, y: c.from.y, sx: (ease(t / 0.3) * 54 * c.unit) / 108, sy: (ease(t / 0.3) * 54 * c.unit) / 108, al: out(t, 0.35, 0.25) },
  ...bits(c, t, c.from.x, c.from.y, 8 + c.index, { speed: 100, life: 0.35 }),
];

const volley = (t, c) => Array.from({ length: BARRAGE.count }, (_, i) => (t >= i * BARRAGE.every ? muzzle({ ...c, seed: c.seed + i }, t - i * BARRAGE.every) : [])).flat();

// A suprema: selo no chão inteiro, um astro no alto, ondas, a chuva e a subida próprias da afinidade.
function ult({ fall, v = 0, point = false, slant = 0, grow = true, whirl = false, fallScale = 1.1 }) {
  return (t, c, dur) => {
    const u = c.unit;
    const cx = c.from.x;
    const top = c.ground - 190 * u;
    return [
      ...sigil(c, t, dur, 320 * u, cx, c.ground, c.seed),
      ...orbAt(c, t, dur, cx, top, 2.4),
      ...(t > 0.3 ? nova(c, (t - 0.3) % 0.8, 0.8, { r: 230, n: 12, piece: 'blade', center: { x: cx, y: top }, twist: 2 }) : []),
      ...(grow ? spikes(c, t, dur, { x: cx, spread: 420, n: 17, tall: 1.25, delay: 0.45, wave: 0.8 }) : []),
      ...(whirl ? [-130, 130].flatMap((dx) => vortex(c, t, dur, { x: cx + dx * u, height: 190, r: 52, n: 16, rings: 4 })) : []),
      ...(fall && t > 0.5 ? rain(c, t - 0.5, { n: 12, width: 420, piece: fall, v, x: cx, step: 0.14, point, slant, scale: fallScale, burst: 5 }) : []),
    ];
  };
}

const RECIPES = {
  // sombras
  garra: [0.7, volley],
  espinhos: [1.6, (t, c, d) => [...floor(c, t, d, 170 * c.unit), ...spikes(c, t, d, { spread: 140, n: 9, tall: 0.95, wave: 0.25 })]],
  eclipse: [0.95, (t, c, d) => [...orbAt(c, t, d, c.from.x, c.from.y - 46 * c.unit, 1.5), ...nova(c, t, d, { r: 110, n: 12, piece: 'blade', twist: 3, scale: 0.7 }), ...bits(c, t - 0.25, c.from.x, c.from.y, 16, { speed: 190, life: 0.6, gravity: 0, up: 0 })]],
  devorar: [0.75, (t, c, d) => [...dash(c, t, { n: 8, piece: 'orb', cuts: 2, scale: 0.55 }), ...(t > 0.3 ? orbAt(c, t - 0.3, d - 0.3, c.to.x + (c.from.x - c.to.x) * ease((t - 0.3) / 0.4), c.to.y + (c.from.y - c.to.y) * ease((t - 0.3) / 0.4), 0.6) : [])]],
  maos: [1.7, (t, c, d) => [...floor(c, t, d, 190 * c.unit), ...[-62, -26, 14, 52].flatMap((dx, i) => rise(c, t, d, c.to.x + dx * c.unit, { delay: 0.08 + i * 0.11, scale: 0.9 + (i % 2) * 0.4, sway: 0.16, flip: dx > 0 ? -1 : 1 }))]],
  corvos: [1.5, (t, c) => [...[-1, 1].flatMap((side) => Array.from({ length: 7 }, (_, i) => {
    const p = clamp((t - i * 0.09) / 0.55);
    if (p <= 0 || p >= 1) return [];
    const x = c.to.x + side * (1 - p) * (170 + i * 8) * c.unit;
    const y = c.to.y - (1 - p) ** 2 * (150 - i * 9) * c.unit + Math.sin(t * 24 + i) * 7 * c.unit;
    return [{ k: 'extra', v: 1, x, y, sx: -side * c.unit, sy: c.unit * (0.75 + Math.abs(Math.sin(t * 20 + i)) * 0.5) }, { k: 'bit', v: 1, x: x + side * 20 * c.unit, y, a: t * 9, s: c.unit, al: 0.5 }];
  }).flat()), ...(t > 0.55 ? bits(c, t - 0.55, c.to.x, c.to.y, 24, { speed: 180, life: 0.7 }) : [])]],
  noite: [2.8, ult({ fall: 'extra', v: 1, fallScale: 1.7 })],

  // luz
  lamina: [0.7, volley],
  santuario: [1.4, (t, c, d) => [...sigil(c, t, d, 120 * c.unit, c.from.x, c.from.y + 22 * c.unit), ...orbit(c, t, d, { n: 6, piece: 'blade', r: 36, speed: 3, scale: 0.45 }), ...column(c, t, 0.6, { x: c.from.x, wide: 1.1, height: 140 })]],
  lancas: [1.3, (t, c, d) => [...floor(c, t, d, 200 * c.unit), ...rain(c, t, { n: 7, width: 170, piece: 'extra', step: 0.09 })]],
  prisma: [0.95, (t, c, d) => [...nova(c, t, d, { r: 120, n: 10, piece: 'bolt', scale: 1 }), ...(t > 0.18 ? nova(c, t - 0.18, d - 0.18, { r: 80, n: 7, piece: 'blade', scale: 0.6 }) : []), ...orbAt(c, t, d, c.from.x, c.from.y - 30 * c.unit, 0.9)]],
  julgamento: [1.1, (t, c, d) => [...sigil(c, t, d, 150 * c.unit, c.to.x, c.ground), glow(c, c.to.x, c.ground, 90 * c.unit, 0.4 * out(t, d)), ...column(c, t, d, { wide: 1.8 }), ...bits(c, t - 0.14, c.to.x, c.ground, 22, { speed: 200, life: 0.6 }), ...orbit({ ...c, from: c.to }, t, d, { n: 6, r: 60, piece: 'bit', speed: 6, scale: 1.3 })]],
  selo: [1.7, (t, c, d) => [...sigil(c, t, d, 200 * c.unit, c.to.x, c.ground), ...floor(c, t, d, 130 * c.unit), ...[-64, -22, 22, 64].flatMap((dx, i) => (t > 0.1 + i * 0.1 ? column(c, t - 0.1 - i * 0.1, d - 0.5, { x: c.to.x + dx * c.unit, wide: 0.45, height: 120, from: 'ground' }) : [])), ...spikes(c, t, d, { spread: 120, n: 6, tall: 0.6, delay: 0.4 })]],
  alvorada: [2.8, ult({ fall: 'extra', grow: true })],

  // chamas
  brasa: [0.7, volley],
  pilar: [1.2, (t, c, d) => [...floor(c, t, d, 120 * c.unit), glow(c, c.to.x, c.ground - 20 * c.unit, 80 * c.unit, 0.4 * out(t, d)), ...column(c, t, d, { wide: 1.5, height: 200, from: 'ground' }), ...spikes(c, t, d, { spread: 90, n: 5, tall: 1.1, flicker: true }), ...bits(c, (t * 1.6) % 0.55, c.to.x, c.ground - 60 * c.unit, 10, { speed: 90, up: 260, gravity: 40 })]],
  roda: [0.95, (t, c, d) => [...nova(c, t, d, { r: 120, n: 16, piece: 'bolt', twist: 5, scale: 0.75 }), ...bits(c, t - 0.1, c.from.x, c.from.y, 18, { speed: 170, up: 160 })]],
  cometa: [0.75, (t, c) => [...dash(c, t, { n: 8, piece: 'extra', cuts: 2, scale: 0.8 }), ...(t > 0.18 ? nova(c, t - 0.18, 0.55, { r: 66, n: 10, piece: 'bit', center: c.to, scale: 1.4 }) : [])]],
  meteoro: [1.7, (t, c) => rain(c, t, { n: 8, width: 210, piece: 'extra', slant: 0.6, step: 0.11, fall: 0.34, burst: 11 })],
  lava: [1.7, (t, c, d) => [...floor(c, t, d, 210 * c.unit), ...spikes(c, t, d, { spread: 170, n: 10, tall: 0.62, flicker: true, delay: 0.15 }), ...bits(c, (t * 1.3) % 0.7, c.to.x, c.ground - 8 * c.unit, 12, { speed: 100, life: 0.7, up: 200, gravity: 200 })]],
  solcaido: [2.8, (t, c, d) => {
    const fallen = ease((t - 0.2) / 0.9) ** 2;
    const y = c.ground - (230 - 210 * fallen) * c.unit;
    return [...orbAt(c, t, d, c.from.x, y, 1.4 + fallen * 1.6), ...ult({ fall: 'extra', slant: 0.5 })(t, { ...c, seed: c.seed + 1 }, d).filter((i) => i.k !== 'orb' && i.k !== 'glow')];
  }],

  // gelo
  estilhaco: [0.7, volley],
  glaciar: [1.8, (t, c, d) => [...floor(c, t, d, 220 * c.unit), ...spikes(c, t, d, { spread: 180, n: 13, tall: 1.05, delay: 0.14, rise: 0.14, wave: 0.45 })]],
  geada: [1.1, (t, c, d) => {
    const feet = { ...c, ground: c.from.y + 20 * c.unit };
    return [...floor(feet, t, d, 190 * c.unit, c.from.x), ...Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * TAU;
      return spikes({ ...feet, seed: c.seed + i, ground: feet.ground + Math.sin(a) * 30 * c.unit }, t, d, { x: c.from.x + Math.cos(a) * 76 * c.unit, spread: 6, n: 2, tall: 0.6, delay: 0.05 + i * 0.015 });
    }).flat(), ...nova(c, t, 0.6, { r: 100, n: 12, piece: 'bit', scale: 1.2 })];
  }],
  lancasgelo: [1.3, (t, c, d) => [...floor(c, t, d, 180 * c.unit), ...rain(c, t, { n: 8, width: 160, piece: 'bolt', point: true, step: 0.07, scale: 1.3 })]],
  couraca: [1.5, (t, c, d) => [...sigil(c, t, d, 100 * c.unit, c.from.x, c.from.y + 22 * c.unit), ...orbit(c, t, d, { n: 7, piece: 'spike', r: 38, speed: 2.6, scale: 0.48 }), ...bits(c, t, c.from.x, c.from.y, 12, { speed: 90 })]],
  prisao: [1.5, (t, c, d) => [...floor(c, t, d, 150 * c.unit), ...rise(c, t, d, c.to.x, { scale: 1.5 }), ...[-42, 42].flatMap((dx) => rise(c, t, d, c.to.x + dx * c.unit, { scale: 0.7, delay: 0.14, flip: dx > 0 ? -1 : 1 })), ...(t > d - 0.2 ? bits(c, t - d + 0.2, c.to.x, c.to.y, 26, { speed: 220, life: 0.2 }) : [])]],
  eradogelo: [2.8, ult({ fall: 'bolt', point: true, fallScale: 1.5 })],

  // relâmpago
  faisca: [0.7, volley],
  passo: [0.65, (t, c) => [...(t < 0.3 ? chain(c, t, 0.3) : []), ...dash(c, t, { n: 6, piece: 'orb', cuts: 3, scale: 0.5 })]],
  esfera: [0.95, (t, c, d) => [...orbAt(c, t, d, c.from.x, c.from.y, 1.9), ...nova(c, t, d, { r: 120, n: 10, piece: 'bolt', twist: 1.5 })]],
  corrente: [0.9, (t, c, d) => [...chain(c, t, d), ...orbAt(c, t, d, c.from.x, c.from.y, 0.5), ...(t > 0.1 ? orbAt(c, t - 0.1, d - 0.1, c.to.x, c.to.y, 1.1) : []), ...bits(c, t - 0.12, c.to.x, c.to.y, 18, { speed: 190 })]],
  estatico: [1.7, (t, c, d) => [...floor(c, t, d, 210 * c.unit), ...[0, 1, 2].flatMap((i) => {
    const beat = Math.floor(t * 8) + i * 3;
    const x = c.to.x + (noise(beat, c.seed) - 0.5) * 170 * c.unit;
    return [...spikes({ ...c, seed: beat }, (t * 8) % 1 / 8 + 0.1, 1, { x, spread: 14, n: 2, tall: 0.7, delay: 0, rise: 0.05 })];
  }), ...orbit({ ...c, from: { x: c.to.x, y: c.ground - 16 * c.unit } }, t, d, { n: 9, r: 82, piece: 'bit', speed: 8 })]],
  tempestade: [1.5, (t, c) => [...[-1, 0, 1].map((dx) => ({ k: 'orb', v: Math.floor(t * 10 + dx) & 1, x: c.to.x + dx * 46 * c.unit, y: c.ground - 210 * c.unit, sx: 1.5 * c.unit, sy: 0.8 * c.unit, al: out(t, 1.5) })), ...[0, 1, 2, 3, 4].flatMap((i) => {
    const age = t - 0.12 - i * 0.2;
    if (age <= 0 || age > 0.42) return [];
    const x = c.to.x + [0, -54, 48, -24, 30][i] * c.unit;
    return [...column({ ...c, seed: i }, age, 0.42, { x, wide: 1.1, height: 210, frames: 2, rate: 20 }), ...bits(c, age, x, c.ground, 10, { speed: 160, life: 0.42, seed: i }), ...floor(c, age, 0.42, 90 * c.unit, x)];
  })]],
  iradoceu: [2.8, (t, c, d) => [...ult({ grow: true })(t, c, d), ...[-150, -75, 0, 75, 150].flatMap((dx, i) => {
    const age = (t - 0.5 - i * 0.13) % 0.8;
    if (t < 0.5 + i * 0.13 || age > 0.3 || t > d - 0.3) return [];
    return column({ ...c, seed: i }, age, 0.3, { x: c.from.x + dx * c.unit, wide: 1, height: 190, frames: 2, rate: 24 });
  })]],

  // vento
  navalha: [0.7, volley],
  rajada: [0.65, (t, c) => dash(c, t, { n: 9, piece: 'bolt', cuts: 3, scale: 0.8 })],
  ciclone: [1.3, (t, c, d) => [...vortex(c, t, d, { x: c.from.x, height: 90, r: 96, n: 28, speed: 11 }), ...orbit(c, t, d, { n: 8, r: 92, piece: 'blade', speed: 9, scale: 0.55 })]],
  manto: [1.5, (t, c, d) => [...sigil(c, t, d, 100 * c.unit, c.from.x, c.from.y + 22 * c.unit), ...orbit(c, t, d, { n: 12, piece: 'bit', r: 40, speed: 6, scale: 1.5 }), ...orbit(c, t, d, { n: 4, piece: 'blade', r: 28, speed: -5, scale: 0.4 })]],
  tufao: [1.7, (t, c, d) => [...floor(c, t, d, 150 * c.unit), ...vortex(c, t, d, { height: 170, r: 58, n: 30, rings: 8 })]],
  guilhotina: [1.3, (t, c) => rain(c, t, { n: 5, width: 130, piece: 'extra', step: 0.13, scale: 1.4, burst: 10 })],
  olho: [2.8, ult({ fall: 'extra', grow: false, whirl: true })],
};

const indexOf = (skill) => SKILLS.findIndex((s) => s.id === skill.id);

export const castTime = (skill) => RECIPES[skill.id][0];

// from: quem solta; to: o alvo; ground: a linha do chão sob o alvo; unit: tamanho (1 no mapa).
export function castShow(skill, t, { from, to, ground, unit = 1 }) {
  const [dur, draw] = RECIPES[skill.id];
  if (t < 0 || t >= dur) return [];
  const index = indexOf(skill);
  const items = draw(t, { skill, from, to, ground, unit, index, seed: index * 0.37 + 1 }, dur);
  return items.length > 160 ? items.slice(0, 160) : items;
}

// A lança em voo: a haste, um vulto atrás e poucos fragmentos.
function lanceShow(skill, shot, time, unit) {
  const a = Math.atan2(shot.vy, shot.vx);
  const at = (back, side = 0) => ({ x: shot.x - Math.cos(a) * back * unit - Math.sin(a) * side * unit, y: shot.y - Math.sin(a) * back * unit + Math.cos(a) * side * unit });
  const items = [{ k: 'glow', ...at(0), s: (20 * unit) / 32, al: 0.3, tint: skill.color }];
  for (let i = 0; i < 3; i++) {
    const drift = (time * 4 + i / 3) % 1;
    items.push({ k: 'bit', v: i, ...at(30 + drift * 34, Math.sin(i * 2.4 + time * 9) * 6 * drift), a: time * 12 + i, s: unit * (0.7 - drift * 0.4), al: 1 - drift });
  }
  items.push({ k: 'lance', ...at(20), a, s: unit, al: 0.3 }, { k: 'lance', ...at(0), a, s: unit });
  return items;
}

// Um projétil em voo: a cabeça, os companheiros em leque e os fragmentos que ficam para trás.
export function shotShow(skill, shot, time, unit = 1) {
  if (skill.kind === 'lance') return lanceShow(skill, shot, time, unit);
  const a = Math.atan2(shot.vy, shot.vx);
  const [ux, uy] = [Math.cos(a), Math.sin(a)];
  const at = (back, side) => ({ x: shot.x - ux * back * unit - uy * side * unit, y: shot.y - uy * back * unit + ux * side * unit });
  const frame = Math.floor(time * 16);
  const kind = skill.affinity;
  const spin = kind === 'vento' ? time * 22 : a;
  const items = [{ k: 'glow', ...at(0, 0), s: (26 * unit) / 32, al: 0.35, tint: skill.color }];
  // os de trás vêm antes, para a cabeça ficar por cima
  for (let i = 0; i < 4; i++) {
    const drift = (time * 3 + i * 0.25) % 1;
    items.push({ k: 'bit', v: i % 3, ...at(14 + drift * 40, Math.sin(i * 2.4 + time * 8) * 10 * drift), a: time * 12 + i, s: unit * (0.9 - drift * 0.5), al: 1 - drift });
  }
  for (const side of [-1, 1]) items.push({ k: 'bolt', v: (frame + 1) % 3, ...at(17, side * 9), a: a + side * 0.1, s: unit * 0.6, al: 0.9 });
  if (kind === 'relampago') items.push({ k: 'extra', v: frame % 2, ...at(34, 0), a, sx: unit, sy: unit, al: 0.8 });
  items.push({ k: 'bolt', v: kind === 'gelo' || kind === 'luz' ? 0 : frame % 3, ...at(0, 0), a: spin, s: unit });
  return items;
}

export const BURST = 0.4;
// O impacto: um anel curto e os fragmentos.
export function burstShow(skill, x, y, t, unit = 1) {
  if (t >= BURST) return [];
  const c = { skill, unit, seed: indexOf(skill) * 0.37 + 2 };
  const size = (ease(t / 0.3) * 58 * unit) / 108;
  return [
    { k: 'glow', x, y, s: (34 * unit) / 32, al: 0.5 * out(t, BURST), tint: skill.color },
    { k: 'ring', x, y, sx: size, sy: size * 0.8, al: out(t, BURST, 0.25) },
    ...bits(c, t, x, y, 10, { speed: 150, life: BURST }),
  ];
}
