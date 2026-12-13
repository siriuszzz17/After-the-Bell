// Os quadros dos três minijogos, sem Phaser: 320x240, pintados por código. A lógica fala em pixels de
// tela (640x480), então tudo aqui é a metade.
import { backdrop, blend, blit, clamp01, glow, orb, paletteOf, stroke } from './cinemaArt.js';
import { dot, ellipse, form, hash, MATERIALS, poly, surface, tube } from './sculpt.js';
import { CORE, inOpening, isHot, phaseOf } from '../logic/gather.js';
import { eyesOf } from '../logic/tricks.js';

const cache = new Map();
const once = (key, make) => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
};
const HAND_SKIN = { ...MATERIALS.skin, ramp: [0x4a232c, 0x7a4240, 0xb0705c, 0xd59a80, 0xefc0a2, 0xfddfc6], tex: () => 0 };

function disc(f, cx, cy, r, color, alpha = 1) {
  for (let y = Math.floor(cy - r); y <= cy + r; y++) {
    for (let x = Math.floor(cx - r); x <= cx + r; x++) if (Math.hypot(x - cx, y - cy) <= r) blend(f, x, y, color, alpha);
  }
}

// ---------- canalização ----------
// A mão que alcança, vista pelas costas: aberta para pegar, fechada em volta do pedaço. O pulso vai para baixo.
const OPEN_HAND = {
  fingers: [[[20, 37], [17, 24], [15, 14]], [[27, 35], [26, 20], [25, 8]], [[34, 36], [35, 21], [36, 11]], [[40, 39], [43, 28], [45, 20]]],
  thumb: [[22, 49], [12, 41], [7, 30]],
};
// fechada: os dedos dobrados mostram os nós, e o polegar atravessa por cima
const CLOSED_HAND = {
  fingers: [[[20, 37], [19, 27], [20, 33]], [[27, 36], [27, 25], [27, 32]], [[34, 36], [34, 26], [34, 33]], [[40, 39], [41, 31], [40, 36]]],
  thumb: [[20, 50], [15, 40], [26, 36]],
};
const reachHand = (closed, sleeve) =>
  once(`reach${closed}${sleeve}`, () => {
    const s = surface(56, 72);
    const { fingers, thumb } = closed ? CLOSED_HAND : OPEN_HAND;
    const cloth = sleeve === 'puro' ? MATERIALS.black : MATERIALS.white;
    form(s, tube([[30, 50], [30, 60]], [10, 10]), HAND_SKIN, { bevel: 7, seed: 2 });
    fingers.forEach((pts, i) => form(s, tube(pts, i === 3 ? [3.8, 3.4, 2.8] : [4.4, 4, 3.3]), HAND_SKIN, { bevel: 4, seed: 10 + i }));
    if (!closed) form(s, tube(thumb, [6.5, 4.8, 3.5]), HAND_SKIN, { bevel: 5, seed: 4 });
    form(s, poly([[17, 36], [24, 33], [34, 33], [43, 38], [41, 51], [37, 57], [23, 57], [18, 48]]), HAND_SKIN, { bevel: 8, seed: 3 });
    if (closed) form(s, tube(thumb, [6, 4.6, 3.6]), HAND_SKIN, { bevel: 5, seed: 4 });
    form(s, tube([[30, 60], [32, 86]], [11, 14]), cloth, { bevel: 9, seed: 6 });
    form(s, tube([[20, 60], [40, 60]], [3.5, 3.5]), cloth, { bevel: 3, seed: 7, lift: 0.1 });
    return s;
  });

function shard(f, x, y, palette, t, hot, id) {
  const [dark, mid, light, core] = hot ? [0x4a0a14, 0xc8263c, 0xff8a70, 0xfff0d8] : palette;
  glow(f, x, y, hot ? 21 : 18, mid, 0.7);
  const spin = t * (hot ? 4 : 1.6) + id;
  const spikes = hot ? 6 : 4;
  const reach = hot ? 12 + Math.sin(t * 18 + id) * 1.5 : 10;
  for (let dy = -14; dy <= 14; dy++) {
    for (let dx = -14; dx <= 14; dx++) {
      const a = Math.atan2(dy, dx) + spin;
      const edge = reach * (0.45 + 0.55 * Math.abs(Math.cos((a * spikes) / 2)) ** (hot ? 3 : 1));
      const d = Math.hypot(dx, dy) / edge;
      if (d > 1) continue;
      blend(f, x + dx, y + dy, d > 0.78 ? dark : d > 0.5 ? mid : d > 0.24 ? light : core, 1);
    }
  }
}

export function paintGather(f, state, { affinity, sleeve, calm, core }) {
  const palette = paletteOf(affinity);
  const t = state.t;
  const phase = phaseOf(state);
  const [cx, cy] = [CORE.x / 2, CORE.y / 2];
  backdrop(f, t, palette, 0.2 + state.progress * 0.6, calm);
  glow(f, cx, cy, 60 + state.progress * 30, palette[1], 0.5);
  // com o núcleo desenhado por cima (ritual), só o halo; senão a própria esfera
  if (!core) orb(f, cx, cy, 13 + state.progress * 9, palette, t, state.progress, calm);
  if (phase === 2) {
    const r = CORE.r / 2 + 3;
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * Math.PI * 2;
      const open = inOpening(state, a);
      const [ux, uy] = [Math.cos(a), Math.sin(a)];
      if (open) blend(f, cx + ux * (r + 6), cy + uy * (r + 6), palette[3], 0.55);
      else stroke(f, cx + ux * r, cy + uy * r, cx + ux * (r + 4), cy + uy * (r + 4), i % 9 < 2 ? palette[2] : 0x6a6480, 0.95);
    }
  }
  // rastro de quem acabou de saltar ou foi jogado
  for (const p of state.shards) {
    const speed = Math.hypot(p.vx, p.vy);
    if (p.mode !== 'held' && speed > 60) stroke(f, p.x / 2, p.y / 2, (p.x - p.vx * 0.05) / 2, (p.y - p.vy * 0.05) / 2, palette[2], 0.55, 3);
  }
  const [hx, hy] = [state.hand.x / 2, state.hand.y / 2];
  for (const p of state.shards) {
    // o pedaço que vai apagar pisca
    if (p.mode === 'loose' && p.age > 5 && Math.sin(t * 16) > 0) continue;
    if (p.mode !== 'held') shard(f, p.x / 2, p.y / 2, palette, t, isHot(state, p), p.id);
  }
  const jitter = state.stun > 0 && !calm ? Math.sin(t * 60) * 2 : 0;
  const hand = reachHand(state.held, sleeve);
  blit(f, hand, hx - 29 + jitter, hy - 30, state.stun > 0 ? (x, y, c) => ((x + y) % 2 ? 0xa03040 : c) : null);
  const held = state.shards.find((p) => p.mode === 'held');
  if (held) shard(f, hx, hy - 6, palette, t, false, held.id);
}

// ---------- extintor ----------
const thing = () =>
  once('thing', () => {
    const s = surface(220, 190);
    const flesh = { ...MATERIALS.black, ramp: [0x05030a, 0x0d0916, 0x171024, 0x241a36, 0x34264c], rim: 0x5a3f80 };
    [[[60, 90], [22, 120], [8, 178]], [[160, 90], [198, 112], [214, 182]], [[76, 60], [40, 36], [20, 62]], [[146, 58], [182, 30], [204, 54]]].forEach((pts, i) =>
      form(s, tube(pts, [13, 8, 2]), flesh, { bevel: 7, seed: i + 2 }));
    form(s, poly([[62, 190], [52, 108], [74, 66], [110, 54], [146, 66], [168, 108], [158, 190]]), flesh, { bevel: 26, seed: 9 });
    form(s, ellipse(110, 62, 42, 36), flesh, { bevel: 22, seed: 11 });
    for (let i = 0; i < 9; i++) form(s, tube([[88 + i * 5.5, 82], [89 + i * 5.5, 90 + hash(i, 4) * 8]], [2.4, 0.6]), MATERIALS.bone, { bevel: 2, shadow: false });
    return s;
  });

export function paintSpray(f, state, { calm }) {
  const t = state.t;
  backdrop(f, t, paletteOf('nervo'), 0.5, calm);
  // o corredor ao fundo
  for (const x of [30, 70, 250, 290]) stroke(f, x, 30, 160 + (x - 160) * 0.35, 110, 0x2c3650, 0.6);
  const eyes = eyesOf(state);
  const [ex, ey] = [eyes.x / 2, eyes.y / 2];
  const blind = state.progress;
  blit(f, thing(), ex - 110, ey - 60 + Math.sin(t * 3) * 2);
  for (const side of [-1, 1]) {
    glow(f, ex + side * 12, ey, 13, 0xff5a3a, 0.9 * (1 - blind * 0.8));
    disc(f, ex + side * 12, ey, 3.2 * (1 - blind * 0.6), 0xffd27a);
  }
  // espuma que fica grudada
  for (let i = 0; i < Math.floor(blind * 46); i++) disc(f, ex + (hash(i, 1) - 0.5) * 50, ey + (hash(i, 2) - 0.5) * 24 + hash(i, 3) * 6, 2 + hash(i, 4) * 3, i % 3 ? 0xe8eef8 : 0xb9c4da, 0.92);

  const [ax, ay] = [state.aim.x / 2, state.aim.y / 2];
  const [bx, by] = [160 + (ax - 160) * 0.3, 196];
  if (state.spraying) {
    for (let i = 0; i < (calm ? 40 : 110); i++) {
      const life = (t * 3 + hash(i, 6)) % 1;
      const spread = 2 + life * 15;
      disc(f, bx + (ax - bx) * life + (hash(i, 7) - 0.5) * spread, by + (ay - by) * life + (hash(i, 8) - 0.5) * spread, 0.8 + life * 2.6, 0xe8eef8, 0.75 - life * 0.4);
    }
  }
  // mira
  const color = state.onEyes ? 0x9fe8c8 : 0xf2e6c8;
  for (let a = 0; a < 64; a++) if (a % 16 > 2) blend(f, ax + Math.cos((a / 64) * Math.PI * 2) * 15, ay + Math.sin((a / 64) * Math.PI * 2) * 15, color, 0.95);
  disc(f, ax, ay, 1.2, color);
  // o bico do extintor e o cilindro
  stroke(f, 214, 236, bx, by, 0x14101c, 1, 9);
  stroke(f, bx, by, bx + (ax - bx) * 0.12, by + (ay - by) * 0.12, 0x3a3448, 1, 7);
  const can = once('can', () => {
    const s = surface(52, 60);
    form(s, tube([[26, 14], [26, 60]], [19, 19]), { ...MATERIALS.skin, ramp: [0x2a060a, 0x5a1016, 0x8c1c22, 0xbe2f2c, 0xe4604a], tex: () => 0 }, { bevel: 14, seed: 2 });
    form(s, tube([[26, 4], [26, 14]], [6, 6]), MATERIALS.iron, { bevel: 4, seed: 3 });
    for (let x = 14; x < 38; x++) dot(s, x, 34, 0xf2e6c8);
    return s;
  });
  blit(f, can, 190, 186);
}

// ---------- o carro ----------
const car = () =>
  once('car', () => {
    const s = surface(110, 62);
    form(s, poly([[4, 46], [8, 30], [28, 26], [42, 8], [78, 8], [94, 26], [106, 32], [108, 46]]), MATERIALS.iron, { bevel: 12, seed: 4 });
    form(s, poly([[34, 26], [45, 13], [58, 13], [58, 26]]), MATERIALS.black, { bevel: 3, shadow: false });
    form(s, poly([[63, 13], [75, 13], [86, 26], [63, 26]]), MATERIALS.black, { bevel: 3, shadow: false });
    for (const x of [28, 86]) form(s, ellipse(x, 47, 12, 12), MATERIALS.black, { bevel: 6, seed: x });
    return s;
  });
const guardian = (turned) =>
  once(`guardian${turned}`, () => {
    const s = surface(90, 140);
    const flesh = { ...MATERIALS.black, ramp: [0x07040c, 0x120c20, 0x201632, 0x32234a, 0x473266], rim: 0x7a55a8 };
    for (const side of [-1, 1]) {
      form(s, tube([[45 + side * 20, 52], [45 + side * 38, 92], [45 + side * 34, 134]], [10, 7, 3]), flesh, { bevel: 7, seed: 20 + side });
      form(s, tube([[45 + side * 10, 96], [45 + side * 13, 140]], [10, 8]), flesh, { bevel: 7, seed: 30 + side });
    }
    form(s, poly([[24, 46], [45, 34], [66, 46], [60, 104], [30, 104]]), flesh, { bevel: 18, seed: 5 });
    form(s, ellipse(turned ? 50 : 45, 28, 17, 19), flesh, { bevel: 12, seed: 6 });
    if (turned === 0) for (let y = 40; y < 100; y += 9) form(s, ellipse(45, y, 4, 3), flesh, { bevel: 3, lift: 0.2 });
    return s;
  });

export function paintSneak(f, state, { calm, sleeve }) {
  const t = state.t;
  backdrop(f, t, paletteOf('nervo'), 0.4, calm);
  const up = 22;
  for (let y = 176 - up; y < 240; y++) for (let x = 0; x < 320; x++) blend(f, x, y, y < 180 - up ? 0x3a3f55 : 0x14121f, 1);
  // a porta de casa, com luz
  for (let y = 100 - up; y < 176 - up; y++) for (let x = 14; x < 52; x++) blend(f, x, y, x < 18 || x > 47 || y < 104 - up ? 0x4a3420 : 0x9a6a30, 1);
  glow(f, 33, 140 - up, 50, 0xf2c14e, 0.3);

  const look = state.guard === 'look';
  const warn = state.guard === 'warn';
  const gx = 84 + (warn && !calm ? Math.sin(t * 40) * 1.5 : 0);
  if (look) {
    for (let x = gx + 10; x < 250; x++) {
      const k = (x - gx) / 170;
      for (let y = 66 - up + k * 30; y < 66 - up + k * 150 && y < 178 - up; y++) blend(f, x, y, 0xc04a5a, 0.16 * (1 - k * 0.7));
    }
  }
  blit(f, guardian(look ? 2 : warn ? 1 : 0), gx - 45, 40 - up);
  if (look) for (const dx of [2, 14]) {
    glow(f, gx + dx, 66 - up, 9, 0xff4a4a, 0.95);
    disc(f, gx + dx, 66 - up, 2.2, 0xffd0a0);
  }
  if (warn) for (const [dy, h] of [[0, 9], [13, 3]]) for (let y = 0; y < h; y++) stroke(f, gx + 22, 34 + dy + y, gx + 26, 34 + dy + y, 0xf2c14e, 1);

  // o carro gritando
  const blink = Math.floor(t * (calm ? 1.5 : 4)) % 2;
  blit(f, car(), 204, 128 - up);
  glow(f, 208, 160 - up, blink ? 30 : 14, 0xf2c14e, blink ? 0.8 : 0.3);
  glow(f, 310, 160 - up, blink ? 14 : 30, 0xf2c14e, blink ? 0.3 : 0.8);

  // o herói, agachado, do carro até a porta
  const x = 244 - state.progress * 200;
  const step = state.walking ? Math.sin(t * 11) * 6 : 0;
  const dark = 0x0a0712;
  const rim = look ? 0xd86a70 : 0x8a92b8;
  for (const side of [-1, 1]) stroke(f, x, 196 - up, x + side * step, 212 - up, dark, 1, 5);
  stroke(f, x + 3, 196 - up, x - 3, 180 - up, sleeve === 'puro' ? dark : 0x4a5070, 1, 11);
  disc(f, x - 5, 172 - up, 7.5, dark);
  stroke(f, x - 12, 172 - up, x - 5, 164 - up, rim, 0.9);
  stroke(f, x - 5, 164 - up, x + 2, 170 - up, rim, 0.9);
  stroke(f, x + 2, 178 - up, x + 8, 195 - up, rim, 0.6);
  glow(f, x, 214 - up, 14, 0x000000, 0.6);
  // quanto falta
  stroke(f, 44, 222 - up, 244, 222 - up, 0x3a3f55, 1, 3);
  stroke(f, x, 222 - up, 244, 222 - up, 0xf2c14e, clamp01(state.progress * 8), 3);
}
