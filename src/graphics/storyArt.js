// Quadros das cenas novas: tudo contado por objetos e luz, sem mostrar ferida. Mesmo contrato de dramaArt.
import { blend, clamp01, glow, H, stroke, W } from './cinemaArt.js';

function rect(f, x, y, w, h, color, alpha = 1) {
  const [x0, y0, x1, y1] = [x | 0, y | 0, (x + w) | 0, (y + h) | 0];
  const solid = alpha >= 1 && x1 - x0 > 2 && y1 - y0 > 2; // só peça cheia tem volume
  for (let py = Math.max(0, y0); py < Math.min(H, y1); py++) {
    for (let px = Math.max(0, x0); px < Math.min(W, x1); px++) {
      if (alpha < 1) { blend(f, px, py, color, alpha); continue; }
      let k = 1;
      if (solid) {
        k = 1.14 - (0.34 * (py - y0)) / (y1 - y0) + (grain(px, py) - 0.5) * 0.12;
        if (py === y0 || px === x0) k *= 1.22;
        if (py === y1 - 1 || px === x1 - 1) k *= 0.5;
      }
      const i = (py * W + px) * 4;
      f.data[i] = (color >> 16) * k; f.data[i + 1] = ((color >> 8) & 255) * k; f.data[i + 2] = (color & 255) * k; f.data[i + 3] = 255;
    }
  }
}
const grain = (x, y) => (((x * 374761393 + y * 668265263) >>> 0) % 997) / 997;
// traço por vários pontos
const path = (f, points, width, color) => points.slice(1).forEach(([x, y], i) => stroke(f, points[i][0], points[i][1], x, y, color, 1, width));
// esfera iluminada do alto à esquerda
function disc(f, cx, cy, r, color, alpha = 1) {
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y) / r;
      if (d > 1) continue;
      const k = d > 0.85 ? 0.55 : 1.25 - Math.hypot(x + r * 0.4, y + r * 0.4) / (r * 2.6);
      const c = [16, 8, 0].reduce((n, s) => n | (Math.min(255, ((color >> s) & 255) * k) << s), 0);
      rect(f, cx + x, cy + y, 1, 1, c, alpha);
    }
  }
}
// parede, chão, poeira no ar e bordas escuras
function stage(f, t, calm, wall, floor) {
  rect(f, 0, 0, W, H, wall);
  for (let x = 0; x < W; x += 32) rect(f, x, 0, 1, 150, 0x05030a, 0.25);
  rect(f, 0, 150, W, H - 150, floor);
  for (let y = 158; y < H; y += 12) rect(f, 0, y, W, 1, 0x05030a, 0.3);
  for (let i = 0; i < 40; i++) {
    const x = (i * 83 + (calm ? 0 : t * (4 + (i % 5)))) % W;
    const y = (i * 47 + (calm ? 0 : t * (7 + (i % 3)))) % H;
    rect(f, x, y, 1, 1, 0xf0ddff, 0.35);
  }
}
const dim = (f) => {
  for (const [k, a] of [[0, 0.5], [14, 0.3], [30, 0.16]]) {
    rect(f, 0, k, 14, H - k * 2, 0x040208, a); rect(f, W - 14, k, 14, H - k * 2, 0x040208, a);
    rect(f, 14, k, W - 28, 14, 0x040208, a); rect(f, 14, H - 14 - k, W - 28, 14, 0x040208, a);
  }
};
const pulse = (t, calm, speed = 2) => (calm ? 0.5 : 0.5 + Math.sin(t * speed) * 0.5);

const scenes = {
  'julia-car'(f, t, calm) {
    stage(f, t, calm, 0x3a2236, 0x1c141c);
    disc(f, 252, 62, 22, 0xd88a4a);
    rect(f, 70, 112, 150, 40, 0x2a3040); rect(f, 100, 88, 88, 28, 0x2a3040); rect(f, 108, 94, 34, 20, 0x6a8ab0); rect(f, 148, 94, 34, 20, 0x6a8ab0);
    disc(f, 102, 154, 14, 0x0c0a10); disc(f, 190, 154, 14, 0x0c0a10);
    rect(f, 130, 82, 14, 6, pulse(t, calm, 6) > 0.5 ? 0xd03a3a : 0x3a4ad0);
  },
  'julia-sofa'(f, t, calm) {
    stage(f, t, calm, 0x241c30, 0x2a2028);
    rect(f, 70, 110, 140, 44, 0x4a3a52); rect(f, 70, 88, 140, 26, 0x3c2e44); rect(f, 108, 118, 58, 14, 0x32283a);
    rect(f, 236, 78, 56, 40, 0x0c0a10); rect(f, 240, 82, 48, 32, 0x8aa6c0, 0.35 + pulse(t, calm, 9) * 0.45);
  },
  'julia-shoe'(f, t, calm) {
    stage(f, t, calm, 0x1a1422, 0x241a22);
    for (let i = 0; i < 6; i++) rect(f, 170 + i * 22, 148 - i * 18, 130, 14, 0x32242c);
    rect(f, 108, 171, 52, 2, 0x05030a, 0.5);
    rect(f, 132, 150, 20, 10, 0xd8d0e0); rect(f, 118, 157, 34, 11, 0xd8d0e0); disc(f, 119, 162, 6, 0xd8d0e0);
    rect(f, 112, 167, 42, 5, 0xb04a6a); rect(f, 136, 148, 12, 3, 0x6a5a7a);
    for (let i = 0; i < 4; i++) path(f, [[128 + i * 5, 157], [133 + i * 5, 153]], 1, 0x6a3a5a);
    glow(f, 134, 160, 40, 0xf0ddff, 0.12 + pulse(t, calm) * 0.12);
  },
  'julia-window'(f, t, calm) {
    stage(f, t, calm, 0x141024, 0x100c18);
    rect(f, 60, 40, 200, 112, 0x2a2236); rect(f, 108, 72, 104, 54, 0x0c0a14);
    glow(f, 160, 98, 60, 0xffd9a0, 0.1 + pulse(t, calm, 1) * 0.2);
    rect(f, 158, 72, 3, 54, 0x2a2236); rect(f, 108, 98, 104, 3, 0x2a2236);
  },
  'renan-lamp'(f, t, calm) {
    stage(f, t, calm, 0x141822, 0x1a1a22);
    for (const x of [34, 128, 222]) { rect(f, x, 122, 70, 12, 0x6a6478); rect(f, x + 4, 134, 4, 22, 0x2a2636); rect(f, x + 62, 134, 4, 22, 0x2a2636); }
    const sway = calm ? 0 : Math.round(Math.sin(t * 1.4) * 8);
    glow(f, 90 + sway, 86, 50, 0xffe4b0, 0.45);
    glow(f, 232 - sway, 86, 50, 0xbcd8ff, 0.45);
  },
  'renan-bell'(f, t, calm) {
    stage(f, t, calm, 0x141822, 0x20202a);
    const roll = calm ? 0 : Math.round(clamp01(t / 2.5) * 70 + Math.sin(t * 3) * 3);
    const x = 92 + roll;
    rect(f, x, 160, 20, 14, 0xc9a23c); rect(f, x + 3, 154, 14, 8, 0xc9a23c); rect(f, x + 8, 146, 4, 10, 0x6a4a2a);
    rect(f, 214, 128, 34, 46, 0x2a2230); rect(f, 210, 168, 52, 12, 0x0c0a10);
    glow(f, x + 10, 166, 34, 0xffe4b0, 0.18 + pulse(t, calm) * 0.14);
  },
  'davi-desk'(f, t, calm) {
    stage(f, t, calm, 0x1c1a30, 0x241e2a);
    rect(f, 60, 128, 200, 12, 0x6a4a32); rect(f, 74, 140, 8, 36, 0x4a3222); rect(f, 238, 140, 8, 36, 0x4a3222);
    rect(f, 108, 112, 66, 16, 0xe8e0d0);
    path(f, [[118, 124], [130, 116], [142, 124], [156, 118]], 2, 0x6a2aa8);
    const fall = calm ? 0 : Math.min(48, Math.max(0, (t - 1.5) * 50));
    rect(f, 188 + fall / 4, 122 + fall, 14, 4, 0xe0455a);
    glow(f, 230, 90, 60, 0xffd9a0, 0.25 + pulse(t, calm) * 0.1);
  },
  'davi-wall'(f, t, calm) {
    stage(f, t, calm, 0x8a8298, 0x3a3444);
    const grow = calm ? 1 : clamp01(t / 2.5);
    const house = [[100, 140], [100, 92], [140, 62], [180, 92], [180, 140], [100, 140]];
    path(f, house.slice(0, 2 + Math.round(grow * 4)), 2, 0x3a1060);
    for (const x of [126, 154]) { disc(f, x, 112, 6, 0x3a1060, grow); rect(f, x - 2, 118, 5, 22, 0x3a1060, grow); }
    glow(f, 250, 50, 80, 0xffe4b0, 0.35);
  },
};

export const STORY_ART = Object.fromEntries(Object.entries(scenes).map(([id, paint]) => [id, (f, t, calm = false) => {
  paint(f, t, calm);
  dim(f);
}]));
