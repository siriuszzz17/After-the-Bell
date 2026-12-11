import { canvas, INK, noise, WHITE, WOOD } from './pixels.js';

// A cena da janela é desenhada numa grade de 320x240 e ampliada 2x.
const W = 320;
const H = 240;

function disc(r, cx, cy, radius, color) {
  for (let y = -radius; y <= radius; y++) {
    const half = Math.round(Math.sqrt(radius * radius - y * y));
    r(cx - half, cy + y, half * 2, 1, color);
  }
}

function sky(scene) {
  canvas(scene, 'cs-sky', W, H, (r) => {
    const bands = ['#2f6fc4', '#3a7fd0', '#4a91da', '#5ea3e2', '#76b6ea', '#92c8f0', '#aed9f5', '#c9e8f8', '#e2f3f7'];
    const height = 20;
    bands.forEach((color, i) => {
      r(0, i * height, W, height, color);
      // pontilhado para suavizar a passagem entre as faixas
      if (i === 0) return;
      for (let x = 0; x < W; x += 2) r(x, i * height - 1, 1, 1, color);
      for (let x = 1; x < W; x += 4) r(x, i * height - 3, 1, 1, color);
    });
    r(0, bands.length * height, W, H - bands.length * height, '#e2f3f7');
    // brilho do sol da manhã, fora da janela à esquerda
    for (const [radius, alpha] of [[62, 0.05], [44, 0.08], [28, 0.12], [16, 0.22]]) {
      disc(r, 36, 40, radius, `rgba(255, 244, 200, ${alpha})`);
    }
    disc(r, 36, 40, 9, '#fffbe6');
  });
}

function clouds(scene) {
  const cloud = (key, puffs) =>
    canvas(scene, key, 96, 40, (r) => {
      for (const [x, y, s] of puffs) disc(r, x, y + 3, s, '#b9d7ef');
      for (const [x, y, s] of puffs) disc(r, x, y, s, '#e9f5fc');
      for (const [x, y, s] of puffs) disc(r, x - 2, y - 2, Math.max(s - 4, 2), '#ffffff');
    });
  cloud('cs-cloud-a', [[18, 24, 10], [34, 18, 15], [54, 21, 13], [72, 26, 9], [44, 27, 11]]);
  cloud('cs-cloud-b', [[26, 24, 8], [40, 20, 11], [55, 25, 8]]);
}

function town(scene) {
  canvas(scene, 'cs-town', W, H, (r) => {
    const hill = (base, amp, step, color) => {
      for (let x = 0; x < W; x += 2) {
        const y = Math.round(base - Math.sin(x / step) * amp - Math.sin(x / (step / 3)) * (amp / 4));
        r(x, y, 2, H - y, color);
      }
    };
    hill(142, 11, 46, '#93b7d6');
    hill(154, 8, 31, '#78a3b8');
    // prédios ao longe
    for (let i = 0, x = 6; x < W; i++) {
      const width = 14 + Math.floor(noise(i + 3) * 18);
      const top = 134 + Math.floor(noise(i + 20) * 24);
      r(x, top, width, H - top, i % 2 ? '#8a93ad' : '#9aa0b8');
      r(x, top, width, 2, '#b7bdd0');
      for (let wy = top + 5; wy < 164; wy += 6) {
        for (let wx = x + 3; wx < x + width - 3; wx += 5) r(wx, wy, 2, 3, noise(wx + wy) > 0.8 ? '#f7e6a0' : '#6d7690');
      }
      x += width + 4 + Math.floor(noise(i + 50) * 12);
    }
    // caixa d'água
    r(248, 116, 22, 14, '#6d7690');
    r(250, 112, 18, 4, '#8a93ad');
    for (const x of [251, 258, 265]) r(x, 130, 2, 30, '#6d7690');
    // telhados e árvores próximas
    for (let i = 0, x = -6; x < W; i++, x += 38) {
      const top = 160 + Math.floor(noise(i + 77) * 8);
      const roof = ['#b9564c', '#9a6a43', '#5a5f7a'][i % 3];
      for (let row = 0; row < 8; row++) r(x + 12 - row * 1.5, top + row, 12 + row * 3, 1, roof);
      r(x + 3, top + 8, 30, H, ['#e8d3a6', '#c9d8e4', '#d6c0b0'][i % 3]);
      r(x + 9, top + 12, 6, 6, '#5f7690');
      r(x + 22, top + 12, 6, 6, '#5f7690');
      disc(r, x + 36, top + 11, 9, '#38804a');
      disc(r, x + 34, top + 8, 5, '#63ab58');
    }
    // poste e fios
    r(62, 104, 3, 80, '#4a4452');
    r(54, 110, 19, 2, '#4a4452');
    for (let x = 0; x < W; x += 1) {
      r(x, Math.round(112 + 9 * Math.abs(Math.sin((x - 63) / 80))), 1, 1, '#4a4452');
    }
  });
}

function room(scene) {
  canvas(scene, 'cs-room', W, H, (r, box) => {
    const wall = '#8fa890';
    r(0, 0, 18, H, wall);
    r(W - 18, 0, 18, H, wall);
    r(0, 0, W, 10, wall);
    r(0, 184, W, H - 184, '#6f8a76');

    // moldura da janela
    const frame = (x, y, w, h) => {
      r(x, y, w, h, WHITE.base);
      r(x, y, w, 1, WHITE.light);
      r(x, y + h - 1, w, 1, WHITE.dark);
    };
    r(16, 8, W - 32, 2, INK);
    frame(18, 10, W - 36, 7);
    frame(18, 10, 7, 170);
    frame(W - 25, 10, 7, 170);
    for (const x of [86, 234]) {
      frame(x, 17, 4, 160);
      r(x + 4, 17, 1, 160, 'rgba(40, 60, 90, 0.35)');
    }
    r(88, 92, 1, 12, INK); // puxadores
    r(235, 92, 1, 12, INK);
    // reflexos no vidro
    for (let i = 0; i < 40; i++) {
      r(60 - i, 24 + i, 3, 1, 'rgba(255,255,255,0.16)');
      r(290 - i, 40 + i, 2, 1, 'rgba(255,255,255,0.12)');
    }

    // peitoril com um vaso
    box(10, 175, W - 20, 11, WOOD);
    box(40, 160, 18, 16, { base: '#c2673f', light: '#e08a5c', dark: '#93492c' });
    for (const [x, y, s] of [[45, 152, 6], [54, 150, 7], [49, 143, 5]]) {
      disc(r, x, y, s, '#2f6b3f');
      disc(r, x - 1, y - 1, s - 3, '#58a05a');
    }

    // cortinas amarradas
    const curtain = (x, mirror) => {
      for (let y = 8; y < 176; y++) {
        const pinch = y < 118 ? (y / 118) * 16 : 16 - ((y - 118) / 58) * 9;
        const width = Math.round(34 - pinch);
        const left = mirror ? W - x - width : x;
        r(left, y, width, 1, '#d9786b');
        for (let fold = 5; fold < width; fold += 9) r(left + fold, y, 3, 1, '#b85b55');
        r(mirror ? left : left + width - 1, y, 1, 1, '#8f3f40');
      }
      r(mirror ? W - x - 22 : x, 114, 22, 6, '#f2c14e');
    };
    curtain(0, false);
    curtain(0, true);
    box(4, 3, W - 8, 6, WOOD);

    // carteira em primeiro plano
    for (let row = 0; row < 42; row++) r(34 - row, 198 + row, 252 + row * 2, 1, row < 2 ? WOOD.light : '#a86f45');
    for (let i = 0; i < 30; i++) r(Math.floor(noise(i) * 270) + 20, 204 + Math.floor(noise(i + 9) * 34), 14, 1, '#96603c');
    r(34, 197, 252, 1, INK);

    // caderno aberto
    box(88, 203, 70, 37, { base: '#fff6e0', light: '#ffffff', dark: '#d8ccab' });
    box(157, 203, 70, 37, { base: '#fff6e0', light: '#ffffff', dark: '#d8ccab' });
    for (let y = 209; y < 238; y += 5) {
      r(93, y, 58, 1, '#a9c2dd');
      r(163, y, 58, 1, '#a9c2dd');
    }
    for (let y = 208; y < 234; y += 5) r(95, y, 20 + Math.floor(noise(y) * 32), 2, '#4a4e6b');
    disc(r, 196, 221, 9, '#4a4e6b'); // rabisco do sol da aula
    disc(r, 196, 221, 7, '#fff6e0');
    for (const [x, y, w, h] of [[195, 207, 2, 4], [195, 232, 2, 4], [181, 220, 4, 2], [208, 220, 4, 2]]) r(x, y, w, h, '#4a4e6b');

    // mãos com as mangas do uniforme
    const arm = (x, flip) => {
      const left = flip ? x - 6 : x;
      box(left, 224, 30, 20, { base: '#f1f0ea', light: '#ffffff', dark: '#c4c6cc' });
      r(left + 1, 224, 28, 3, '#2f4a7d');
      box(left + 5, 210, 20, 16, { base: '#f0c09a', light: '#f8d3b3', dark: '#d79f7a' });
      for (const fx of [10, 15, 20]) r(left + fx, 211, 1, 6, '#d79f7a');
      // polegar voltado para o caderno
      box(flip ? left - 1 : left + 21, 214, 10, 7, { base: '#f0c09a', light: '#f8d3b3', dark: '#d79f7a' });
    };
    arm(66, false);
    arm(228, true);
    // lápis na mão direita
    for (let i = 0; i < 28; i++) r(232 - i, 214 - i * 0.6, 3, 3, i > 23 ? '#f0c09a' : '#f2c14e');
    r(204, 197, 2, 2, INK);
    box(250, 204, 18, 9, { base: '#e2828a', light: '#f4a8ae', dark: '#b85b66' });
  });
}

export function cutsceneArt(scene) {
  sky(scene);
  clouds(scene);
  town(scene);
  room(scene);
}
