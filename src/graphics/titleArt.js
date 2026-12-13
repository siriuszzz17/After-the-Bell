import { noise } from './pixels.js';
import { boltPath } from '../logic/storm.js';
import { paintBell } from './bellArt.js';
import { CAPE_FRAMES, paintCape } from './capeArt.js';
import { HAIR_FRAMES, paintHeroBody, paintHeroHead, rimOf, stack } from './heroTitleArt.js';
import { crystals, form, MATERIALS as M, poly, surface, vnoise } from './sculpt.js';
import { upload } from './upload.js';

// Tela de título: céu de tempestade rachado pela fenda, a cidade em ruínas, a torre do sino, o penhasco e o herói.
export const BOLTS = 6;
export const BOLT_W = 220;
export const BOLT_H = 330;
export const FIRES = [[34, 372], [176, 392], [262, 366], [318, 398], [598, 372]];

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

// Ruído de várias oitavas que se repete na largura `period` (para a nuvem que anda emendar).
function fbm(x, y, period, seed) {
  let value = 0;
  const k = (((x % period) + period) % period) / period;
  for (let o = 0, amp = 0.5, scale = 64; o < 4; o++, amp /= 2, scale /= 2) {
    const [u, v] = [(k * period) / scale, y / (scale * 0.6)];
    // mistura as duas pontas para fechar a volta
    value += amp * (vnoise(u, v, seed + o) * (1 - k) + vnoise(u - period / scale, v, seed + o) * k);
  }
  return value;
}

function canvas(scene, key, w, h, draw) {
  const texture = scene.textures.createCanvas(key, w, h);
  draw(texture.getContext());
  texture.refresh();
}

function pixels(ctx, w, h, paint) {
  const image = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const color = paint(x, y, BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47);
      if (color) image.data.set(color, (y * w + x) * 4);
    }
  }
  ctx.putImageData(image, 0, 0);
}

const rgb = (hex, a = 255) => [hex >> 16, (hex >> 8) & 255, hex & 255, a];

function path(ctx, points) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
}

function sky(ctx) {
  const ramp = [0x05030c, 0x0a0717, 0x100c24, 0x171333, 0x1f1c46, 0x2a285a, 0x36386c, 0x44497c, 0x55608c];
  pixels(ctx, 640, 480, (x, y, bayer) => {
    const swirl = fbm(x + Math.sin(y / 34) * 40, y * 1.7, 640, 11);
    const glow = Math.max(0, 1 - Math.hypot((x - 480) / 250, (y - 150) / 190));
    const v = (y / 400) * 0.6 + (swirl - 0.45) * 0.85 + glow * 0.42;
    return rgb(ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length + bayer)))]);
  });
  for (let i = 0; i < 110; i++) {
    ctx.fillStyle = `rgba(220,230,255,${0.12 + noise(i + 5) * 0.4})`;
    ctx.fillRect(Math.floor(noise(i + 1) * 640), Math.floor(noise(i + 2) * 200), 1, 1);
  }
  // a fenda: halo, rasgo, ramos e lascas soltas
  const spine = [[586, -10], [556, 34], [578, 62], [532, 108], [550, 134], [504, 186], [520, 212], [486, 268], [492, 300]];
  const branches = [[spine[3], [488, 98], [466, 122], [430, 112]], [spine[5], [548, 214], [554, 252]], [spine[1], [612, 66], [638, 104]], [spine[4], [602, 150], [624, 190]]];
  ctx.lineJoin = 'bevel';
  for (const [width, color] of [[76, 'rgba(130,70,210,0.09)'], [36, 'rgba(150,90,230,0.17)'], [15, 'rgba(190,140,255,0.5)'], [6, '#d9c2ff'], [2, '#ffffff']]) {
    ctx.strokeStyle = color;
    for (const points of [spine, ...branches]) {
      ctx.lineWidth = points === spine ? width : width * 0.42;
      path(ctx, points);
      ctx.stroke();
    }
  }
  for (let i = 0; i < 46; i++) {
    const t = noise(i + 61) * (spine.length - 1);
    const [a, b] = [spine[Math.floor(t)], spine[Math.min(spine.length - 1, Math.floor(t) + 1)]];
    const x = a[0] + (b[0] - a[0]) * (t % 1) + (noise(i + 62) - 0.5) * 90;
    const y = a[1] + (b[1] - a[1]) * (t % 1) + (noise(i + 63) - 0.5) * 40;
    const r = 1 + noise(i + 64) * 4;
    ctx.fillStyle = i % 3 ? '#0b0616' : '#b79cf0';
    path(ctx, [[x, y - r], [x + r * 0.7, y], [x - r * 0.2, y + r * 1.4], [x - r * 0.8, y]]);
    ctx.fill();
  }
}

// Nuvens pesadas em faixa, que andam devagar e emendam.
function clouds(ctx, w, h) {
  pixels(ctx, w, h, (x, y, bayer) => {
    const edge = 1 - Math.abs(y / h - 0.36) * 2.1;
    const here = fbm(x, y * 1.9, w, 29);
    const v = here + edge * 0.34 - 0.62 + bayer * 0.04;
    if (v <= 0) return null;
    const step = Math.min(3, Math.floor(v * 16));
    const lit = step < 2 && fbm(x + 3, (y + 9) * 1.9, w, 29) < here;
    return rgb(lit ? 0x57558a : [0x3b3a68, 0x2a2850, 0x1b1836, 0x100d22][step], [120, 180, 220, 240][step]);
  });
}

function city(ctx) {
  const fill = (color, x, y, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const shape = (color, points) => {
    ctx.fillStyle = color;
    path(ctx, points);
    ctx.closePath();
    ctx.fill();
  };
  const row = ({ base, color, edge, seed, min, max, lit }) => {
    for (let x = -20, i = 0; x < 660; i++) {
      const w = 24 + Math.floor(noise(seed + i) * 48);
      const h = min + Math.floor(noise(seed + i * 3 + 1) * (max - min));
      const top = base - h;
      const roof = [[x, top + noise(seed + i + 9) * 18], [x + w * 0.3, top], [x + w * 0.45, top + 15], [x + w * 0.7, top + 4], [x + w, top + 24 * noise(seed + i + 4)]];
      shape(color, [[x, base], ...roof, [x + w, base]]);
      // luz fria na parede virada para a fenda
      fill(edge, x + w - 2, roof[4][1] + 2, 2, base - roof[4][1] - 2);
      if (noise(seed + i + 31) > 0.6) {
        fill(color, x + w * 0.3, top - 18, 1, 20);
        fill(color, x + w * 0.3 - 5, top - 14, 11, 1);
      }
      for (let wy = top + 24; wy < base - 8; wy += 13) {
        fill(edge, x + 3, wy - 5, w - 8, 1);
        for (let wx = x + 5; wx < x + w - 7; wx += 9) {
          const n = noise(seed + wx * 7 + wy * 3);
          fill(n > 0.965 && lit ? lit : 'rgba(3,2,10,0.55)', wx, wy, 4, 6);
        }
      }
      x += w + 2 + Math.floor(noise(seed + i + 50) * 8);
    }
    fill(color, 0, base - 2, 640, 480 - base + 2);
  };
  row({ base: 352, color: '#222c52', edge: '#2d3864', seed: 3, min: 30, max: 118 });
  fill('rgba(110,90,180,0.14)', 0, 330, 640, 40);
  row({ base: 390, color: '#161c3a', edge: '#252f56', seed: 40, min: 28, max: 92, lit: 'rgba(255,196,110,0.6)' });

  // a torre do sino, rachada, com o relógio parado
  shape('#0d0f28', [[20, 430], [30, 236], [18, 236], [46, 196], [50, 156], [53, 138], [56, 156], [60, 196], [88, 236], [76, 236], [86, 430]]);
  fill('#2b3560', 74, 238, 3, 190);
  fill('#232c56', 18, 234, 70, 4);
  shape('#2a3560', [[38, 284], [38, 258], [46, 248], [60, 248], [68, 258], [68, 284]]);
  shape('#e8b64a', [[45, 276], [48, 260], [58, 260], [61, 276]]);
  fill('#0d0f28', 52, 252, 2, 9);
  ctx.fillStyle = '#b9c4e0';
  ctx.beginPath();
  ctx.arc(53, 318, 14, 0, 7);
  ctx.fill();
  ctx.strokeStyle = '#0d0f28';
  ctx.lineWidth = 2;
  path(ctx, [[53, 308], [53, 318], [61, 324]]);
  ctx.stroke();
  path(ctx, [[46, 306], [55, 320], [50, 331]]);
  ctx.stroke();

  row({ base: 432, color: '#0a0b1e', edge: '#181e3e', seed: 77, min: 14, max: 54, lit: 'rgba(255,150,80,0.6)' });
  // postes tortos e fios caídos
  ctx.strokeStyle = '#05040c';
  ctx.lineWidth = 3;
  for (const [x, lean] of [[124, -8], [238, 6], [350, -5]]) {
    path(ctx, [[x, 440], [x + lean, 356], [x + lean + 14, 358]]);
    ctx.stroke();
  }
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(116, 358);
  ctx.quadraticCurveTo(180, 410, 244, 356);
  ctx.quadraticCurveTo(300, 420, 345, 360);
  ctx.stroke();
}

// O penhasco de pedra quebrada onde o herói pisa (faixa de 640x80, ao pé da tela), com Ícor nas frestas.
function ledge() {
  const s = surface(640, 80);
  const rock = (points, seed, lift = -0.18) => form(s, poly(points), M.stone, { bevel: 14, seed, lift });
  rock([[0, 80], [0, 50], [40, 40], [86, 56], [120, 80]], 1);
  rock([[90, 80], [132, 60], [190, 66], [230, 80]], 2);
  rock([[190, 80], [252, 58], [300, 64], [352, 80]], 3);
  rock([[324, 80], [376, 42], [430, 48], [452, 80]], 4);
  rock([[548, 80], [566, 40], [606, 24], [640, 32], [640, 80]], 5);
  rock([[384, 80], [396, 52], [436, 38], [520, 34], [580, 46], [596, 80]], 6, -0.04);
  rock([[420, 80], [448, 58], [500, 62], [520, 80]], 7, -0.2);
  crystals(s, 372, 70, -1.9, 3, 22, M.corrupt, 2);
  crystals(s, 610, 44, -1.2, 4, 26, M.corrupt, 5);
  crystals(s, 62, 62, -1.6, 3, 18, M.corrupt, 9);
  return s;
}

export function titleTextures(scene) {
  if (scene.textures.exists('title-sky')) return;
  canvas(scene, 'title-sky', 640, 480, sky);
  canvas(scene, 'title-clouds', 512, 256, (ctx) => clouds(ctx, 512, 256));
  canvas(scene, 'title-city', 640, 480, city);
  upload(scene, 'title-ledge', ledge());
  canvas(scene, 'title-glow', 256, 256, (ctx) => {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(205,215,255,0.9)');
    g.addColorStop(0.4, 'rgba(150,130,230,0.35)');
    g.addColorStop(1, 'rgba(90,60,170,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  });
  for (let n = 0; n < BOLTS; n++) {
    canvas(scene, `title-bolt-${n}`, BOLT_W, BOLT_H, (ctx) => {
      const paths = boltPath(n + 1, BOLT_W, BOLT_H);
      ctx.lineJoin = 'bevel';
      for (const [width, color] of [[11, 'rgba(150,120,240,0.16)'], [5, 'rgba(180,170,255,0.45)'], [2, '#ffffff']]) {
        ctx.strokeStyle = color;
        paths.forEach((points, i) => {
          ctx.lineWidth = i ? width * 0.5 : width;
          path(ctx, points);
          ctx.stroke();
        });
      }
    });
  }
  const body = paintHeroBody();
  upload(scene, 'title-body', body);
  for (let f = 0; f < HAIR_FRAMES; f++) upload(scene, `title-head-${f}`, paintHeroHead(f));
  upload(scene, 'title-rim', rimOf(stack(body, paintHeroHead(0))));
  for (let f = 0; f < CAPE_FRAMES; f++) upload(scene, `title-cape-${f}`, paintCape(f));
  upload(scene, 'title-bell', paintBell(128));
}
