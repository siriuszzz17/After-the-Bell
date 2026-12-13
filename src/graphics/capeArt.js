import { INK, surface, vnoise } from './sculpt.js';

// A capa do herói na tela de título: pano ao vento, pintado quadro a quadro em laço. Puro.
export const CAPE_FRAMES = 32;
export const CAPE = { w: 400, h: 340, anchor: [330, 26] };

const OUTER = [0x07050c, 0x0e0a17, 0x171124, 0x231a35, 0x332647, 0x48355f];
const LINING = [0x1c0508, 0x3d0a12, 0x66101c, 0x911a28, 0xbd2c34, 0xe25245];
const RIM = 0x8a62c8;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export function paintCape(frame) {
  const s = surface(CAPE.w, CAPE.h);
  const phase = (frame / CAPE_FRAMES) * Math.PI * 2; // só múltiplos inteiros: o laço fecha
  const [ax, ay] = CAPE.anchor;
  const STEPS_U = 420;
  const STEPS_T = 520;
  for (let j = 0; j <= STEPS_T; j++) {
    const t = j / STEPS_T;
    for (let i = 0; i <= STEPS_U; i++) {
      const u = i / STEPS_U; // 0 = borda solta (esquerda), 1 = borda junto do corpo
      const free = 1 - u;
      // o vento puxa para a esquerda, mais forte embaixo e na borda solta
      const wind = t ** 1.5 * (30 + free * 190);
      const wave = Math.sin(t * 7.5 - phase + u * 2.2) * 17 * t + Math.sin(t * 15 - phase * 2 + u * 5) * 5 * t * free;
      const x = ax - 58 + u * 116 + (u - 0.5) * t * 44 - wind + wave;
      const length = 232 + u * 30 + Math.sin(u * 9 - phase) * 9 + Math.sin(u * 23 + phase * 2) * 4;
      const lift = t * t * free * free * (92 + Math.sin(phase - u * 3) * 20);
      const y = ay + t * length - lift + Math.sin(u * Math.PI) * 6 * (1 - t) + Math.cos(t * 6 - phase + u * 4) * 7 * t;
      // barra rasgada
      if (t > 0.8 && t > 0.83 + vnoise(u * 21, 0.5, 4) * 0.2) continue;
      const [px, py] = [Math.round(x), Math.round(y)];
      if (px < 0 || py < 0 || px >= s.w || py >= s.h) continue;
      // dobras que descem pelo pano e andam com o vento
      const bend = u * 17 + Math.sin(t * 5 - phase) * 1.8 + t * 3;
      const fold = Math.sin(bend);
      // a borda solta vira e mostra o forro vermelho
      const turned = u < 0.1 + Math.max(0, Math.sin(t * 5.5 - phase)) * 0.3 * t;
      const ramp = turned ? LINING : OUTER;
      const light = 0.34 + fold * 0.2 + Math.cos(bend) * 0.16 + Math.sin(t * 7.5 - phase + u * 2.2) * 0.14 * t + u * 0.12 - t * 0.06 + (vnoise(px / 2.5, py / 7, 3) - 0.5) * 0.12;
      const bayer = BAYER[(py & 3) * 4 + (px & 3)] / 16 - 0.47;
      let color = ramp[Math.max(0, Math.min(5, Math.floor(light * 6 + bayer * 0.8)))];
      if (!turned && t > 0.74 && t < 0.775) color = LINING[fold > 0 ? 4 : 2]; // galão vermelho perto da barra
      s.px[py * s.w + px] = color;
    }
  }
  return outlined(s);
}

// Contorno escuro, e luz violeta da fenda na borda de cima e da direita.
function outlined(s) {
  const { w, h, px } = s;
  const src = px.slice();
  const empty = (x, y) => x < 0 || y < 0 || x >= w || y >= h || src[y * w + x] < 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (src[y * w + x] < 0) continue;
      if (empty(x + 2, y - 1)) px[y * w + x] = RIM;
      else if (empty(x - 1, y) || empty(x, y + 1)) px[y * w + x] = INK;
    }
  }
  return s;
}
