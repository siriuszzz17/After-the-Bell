// A arma de cada afinidade: a lâmina que nasce do punho e o elemento que sobe pela pele.
import { along, arcs, backdrop, blend, blit, clamp01, fist, glow, GRIP, H, hilt, paletteOf, stroke, W } from './cinemaArt.js';
import { hash, vnoise } from './sculpt.js';

export const SWORD_NAMES = { sombras: 'Espada de Sombras', luz: 'Espada de Luz', chamas: 'Espada de Chamas', gelo: 'Espada de Gelo', relampago: 'Espada de Relâmpago', vento: 'Espada de Vento' };

const GUARD = 52; // distância do punho até onde a lâmina começa
const LENGTH = 148;

// Forma da lâmina: para uma distância `u` ao longo dela, o desvio do eixo e a meia largura de cada lado.
const SHAPES = {
  luz: () => ({ bend: 0, left: 10, right: 10 }),
  gelo: (u) => ({ bend: 0, left: 11 + hash(Math.floor(u / 13), 1) * 7, right: 11 + hash(Math.floor(u / 17), 2) * 7 }),
  chamas: (u, t) => ({ bend: (vnoise(u / 24 - t * 3, 1, 4) - 0.5) * 7, left: 8 + vnoise(u / 8 - t * 6, 2, 5) * 11, right: 8 + vnoise(u / 8 - t * 6, 9, 6) * 11 }),
  relampago: (u, t) => {
    const k = u / 26;
    const zig = (i) => (hash(i, Math.floor(t * 9)) - 0.5) * 15;
    return { bend: zig(Math.floor(k)) * (1 - (k % 1)) + zig(Math.floor(k) + 1) * (k % 1), left: 7, right: 7 };
  },
  vento: (u) => ({ bend: -Math.sin((u / LENGTH) * Math.PI) * 17, left: 9, right: 5 }),
  sombras: (u, t) => ({ bend: 0, left: 10, right: 9 + ((u / 17) % 1) * 9 + vnoise(u / 9 + t, 3, 8) * 3 }),
};

export function blade(f, affinity, grow, t) {
  if (grow <= 0) return;
  const palette = paletteOf(affinity);
  const shape = SHAPES[affinity];
  const [ux, uy] = [Math.cos(GRIP.angle), Math.sin(GRIP.angle)];
  const reach = LENGTH * grow;
  const dark = affinity === 'sombras';
  for (let u = 0; u < reach; u += 22) {
    const [gx, gy] = along(0, 0);
    glow(f, gx + ux * (GUARD + u), gy + uy * (GUARD + u), 34, palette[1], 0.26);
  }
  const tipX = GRIP.x + ux * (GUARD + reach);
  const tipY = GRIP.y + uy * (GUARD + reach);
  const [x0, x1] = [Math.max(0, Math.min(GRIP.x, tipX) - 36), Math.min(W - 1, Math.max(GRIP.x, tipX) + 36)];
  const [y0, y1] = [Math.max(0, Math.min(GRIP.y, tipY) - 36), Math.min(H - 1, Math.max(GRIP.y, tipY) + 36)];
  for (let y = y0 | 0; y <= y1; y++) {
    for (let x = x0 | 0; x <= x1; x++) {
      const u = (x - GRIP.x) * ux + (y - GRIP.y) * uy - GUARD;
      if (u < 0 || u > reach) continue;
      const { bend, left, right } = shape(u, t);
      const v = -(x - GRIP.x) * uy + (y - GRIP.y) * ux - bend;
      const width = (v < 0 ? left : right) * Math.min(1, (reach - u) / 26);
      const k = Math.abs(v) / Math.max(width, 0.01);
      if (k > 1) continue;
      let color = k > 0.82 ? palette[dark ? 2 : 0] : k > 0.5 ? palette[dark ? 1 : 1] : k > 0.22 ? palette[dark ? 0 : 2] : palette[dark ? 0 : 3];
      // textura de cada elemento
      if (affinity === 'gelo' && Math.abs(vnoise((u + v * 2) / 9, v / 5, 11) - 0.5) < 0.05) color = palette[3];
      if (affinity === 'chamas' && vnoise(u / 6 - t * 8, v / 4, 12) > 0.66) color = palette[3];
      if (affinity === 'vento' && Math.sin(u / 7 - t * 14 + v / 3) > 0.75) color = palette[3];
      if (affinity === 'luz' && Math.abs(v) < 1.2) color = 0xffffff;
      if (dark && Math.abs(vnoise(u / 10 - t * 2, v / 4, 13) - 0.5) < 0.04) color = palette[3];
      blend(f, x, y, color, affinity === 'vento' ? 0.82 : 1);
    }
  }
  // ponta que está nascendo
  if (grow < 1) glow(f, tipX, tipY, 16, palette[3], 0.9);
}

// O elemento toma a pele: avança a partir do cabo. `creep` 0..1.
function skinTint(affinity, creep, t) {
  if (creep <= 0) return null;
  const palette = paletteOf(affinity);
  const [sx, sy] = along(28, 0);
  const radius = creep * 118;
  const to = (c, color, k) => {
    const at = (shift) => ((c >> shift) & 255) + (((color >> shift) & 255) - ((c >> shift) & 255)) * k;
    return (at(16) << 16) | (at(8) << 8) | at(0);
  };
  return (x, y, c) => {
    const left = radius - (Math.hypot(x - sx, y - sy) + (vnoise(x / 9, y / 9, 21) - 0.5) * 38);
    if (left <= 0) return c;
    if (left < 2.5) return to(c, palette[3], 0.5); // a frente que avança
    const soft = clamp01(left / 40);
    if (affinity === 'gelo') {
      if (Math.abs(vnoise(x / 6, y / 6, 22) - 0.5) < 0.05) return to(c, palette[3], 0.9);
      return to(c, palette[vnoise(x / 4, y / 4, 23) > 0.55 ? 2 : 1], 0.3 + 0.4 * soft);
    }
    if (affinity === 'chamas') {
      // línguas estreitas e altas, subindo
      const n = vnoise(x / 3 + Math.sin(y / 7 + t * 5) * 0.8, y / 9 + t * 4, 24);
      return n > 0.74 ? to(c, palette[3], 0.85) : n > 0.57 ? to(c, palette[2], 0.65) : to(c, palette[1], 0.32 * soft);
    }
    if (affinity === 'luz') return Math.abs(vnoise(x / 11, y / 11, 25) - 0.5) < 0.04 ? to(c, palette[3], 0.95) : to(c, palette[2], 0.22 + 0.2 * soft);
    if (affinity === 'relampago') return Math.abs(vnoise(x / 8, y / 8, 26 + Math.floor(t * 11)) - 0.5) < 0.04 ? to(c, palette[3], 0.95) : to(c, palette[1], 0.18 * soft);
    if (affinity === 'vento') return Math.sin((x + y * 1.4) / 6 - t * 11) > 0.8 ? to(c, palette[3], 0.7) : to(c, palette[2], 0.2 * soft);
    return Math.abs(vnoise(x / 9, y / 9 - t * 0.6, 27) - 0.5) < 0.07 ? to(c, palette[0], 0.95) : to(c, palette[1], 0.2 + 0.3 * soft);
  };
}

// O que solta da lâmina: gelo cai, brasa sobe, luz flutua, raio estala, vento gira, sombra esfumaça.
function motes(f, affinity, grow, t, calm) {
  const palette = paletteOf(affinity);
  for (let i = 0; i < (calm ? 14 : 46); i++) {
    const u = GUARD + hash(i, 31) * LENGTH * grow;
    const [gx, gy] = along(u / 1.4, (hash(i, 32) - 0.5) * 16);
    const life = (t * (0.4 + hash(i, 33) * 0.6) + hash(i, 34)) % 1;
    const a = (1 - life) * grow;
    if (affinity === 'vento') {
      const turn = t * 5 + i;
      stroke(f, gx + Math.cos(turn) * (10 + life * 16), gy + Math.sin(turn) * 8, gx + Math.cos(turn + 0.5) * (10 + life * 16), gy + Math.sin(turn + 0.5) * 8, palette[3], a * 0.6);
      continue;
    }
    const rise = { chamas: -46, luz: -18, gelo: 34, sombras: -30, relampago: 0 }[affinity];
    const x = gx + Math.sin(life * 7 + i) * 7;
    const y = gy + rise * life;
    if (affinity === 'sombras') glow(f, x, y, 4 + life * 7, palette[0], a * 0.8);
    else {
      blend(f, x, y, palette[3], a);
      if (affinity === 'gelo' || affinity === 'luz') for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) blend(f, x + dx, y + dy, palette[2], a * 0.7);
      else blend(f, x, y + 1, palette[2], a * 0.8);
    }
  }
  if (affinity === 'relampago') for (const u of [30, 68, 104]) if (u < LENGTH * grow / 1.1) arcs(f, ...along((GUARD + u) / 1.4), 10, palette[3], t + u, 0.85);
}

// O punho fechado no cabo, a lâmina nascendo (`grow`) e o elemento subindo pela mão (`creep`).
export function swordShot(f, { t, affinity, grow, creep, sleeve = 'uniforme', calm = false }) {
  const palette = paletteOf(affinity);
  backdrop(f, t, palette, 0.25 + grow * 0.5, calm);
  const sway = calm ? 0 : Math.sin(t * 2) * 1.5 + (hash(Math.floor(t * 30), 1) - 0.5) * 2 * (grow > 0 && grow < 1 ? 1 : 0);
  blit(f, hilt(affinity), 0, sway);
  blade(f, affinity, grow, t);
  const tint = skinTint(affinity, creep, t);
  blit(f, fist(sleeve), 0, sway, tint);
  glow(f, ...along(36, 0), 30 + grow * 16, palette[2], 0.45 * clamp01(grow * 2));
  motes(f, affinity, grow, t, calm);
}
