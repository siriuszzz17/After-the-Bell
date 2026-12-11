import { canvas, INK, noise } from './pixels.js';

// Retratos de quem fala nas conversas: busto de 64x80 (ampliado 2x).
export const BUSTS = {
  hero: { skin: '#f6d6bf', shade: '#e6b79b', hair: '#15111a', light: '#322a3d', style: 'short', eye: '#6b3d24', brow: '#15111a', shirt: '#f1f0ea', trim: '#2f4a7d', mood: 'smile' },
  'hero-pure': { skin: '#f6d6bf', shade: '#e6b79b', hair: '#eeeef5', light: '#ffffff', style: 'short', eye: '#c4232f', brow: '#c9cbe0', shirt: '#f1f0ea', trim: '#2f4a7d', mood: 'smile' },
  zack: { skin: '#f0c09a', shade: '#d9a37e', hair: '#c9482f', light: '#e8704a', style: 'spiky', eye: '#3a2a22', brow: '#a63a25', shirt: '#33324a', trim: '#f2994a', mood: 'smile' },
  emy: { skin: '#f4cfb0', shade: '#deae8c', hair: '#2b2147', light: '#48386e', style: 'ponytail', eye: '#2a2a3a', brow: '#2b2147', shirt: '#2f8f86', trim: '#f2e3c6', mood: 'soft' },
  mom: { skin: '#f2c8a6', shade: '#dba583', hair: '#7a3b2a', light: '#a45a40', style: 'long', eye: '#5a3a2a', brow: '#6a3224', shirt: '#c65f5f', trim: '#f2e3c6', mood: 'soft', apron: true },
  teacher: { skin: '#efc5a3', shade: '#d6a280', hair: '#3b3340', light: '#5a5062', style: 'long', eye: '#3a3040', brow: '#3b3340', shirt: '#4f7d6a', trim: '#e9ecef', mood: 'soft', glasses: true },
  elder: { skin: '#d9b99c', shade: '#b99878', hair: '#c9c5d0', light: '#e8e5ee', style: 'old', eye: '#4a3a30', brow: '#aaa6b4', shirt: '#6b5a4a', trim: '#a89a85', mood: 'grim', beard: true, veins: true },
};

function ellipse(r, cx, cy, rx, ry, color) {
  for (let y = -ry; y <= ry; y++) {
    const half = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry + 0.0001)));
    r(cx - half, cy + y, half * 2, 1, color);
  }
}
function cap(r, cx, cy, rx, ry, maxY, color) {
  for (let y = -ry; cy + y <= maxY; y++) {
    const half = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry + 0.0001)));
    r(cx - half, cy + y, half * 2, 1, color);
  }
}

function bust(scene, key, c) {
  canvas(scene, key, 64, 80, (r) => {
    // cabelo que cai atrás dos ombros
    if (c.style === 'long') {
      ellipse(r, 32, 42, 21, 31, INK);
      ellipse(r, 32, 42, 20, 30, c.hair);
    }
    if (c.style === 'ponytail') {
      r(45, 18, 8, 34, INK);
      r(46, 19, 6, 32, c.hair);
      r(46, 24, 6, 2, '#f2c14e');
      r(47, 44, 4, 8, c.light);
    }

    // ombros e roupa
    ellipse(r, 32, 90, 31, 25, INK);
    ellipse(r, 32, 90, 29, 23, c.shirt);
    r(4, 80, 56, 1, c.shirt);
    for (let i = 0; i < 9; i++) {
      r(26 + i, 65 + i, 3, 1, c.trim);
      r(35 - i, 65 + i, 3, 1, c.trim);
    }
    r(28, 65, 8, 2, c.trim);
    if (c.apron) {
      r(18, 66, 4, 14, c.trim);
      r(42, 66, 4, 14, c.trim);
      r(18, 66, 4, 1, INK);
      r(42, 66, 4, 1, INK);
    }
    for (const [x, y, h] of [[12, 70, 10], [51, 70, 10]]) r(x, y, 1, h, c.shade);

    // pescoço
    r(27, 52, 10, 15, INK);
    r(28, 52, 8, 14, c.skin);
    r(28, 58, 8, 5, c.shade);

    // orelhas e cabeça
    for (const x of [14, 46]) {
      r(x, 31, 4, 9, INK);
      r(x + (x < 30 ? 1 : 0), 32, 3, 7, c.skin);
    }
    ellipse(r, 32, 33, 16, 20, INK);
    ellipse(r, 32, 33, 15, 19, c.skin);
    for (let y = -18; y <= 18; y++) {
      const half = Math.round(15 * Math.sqrt(1 - (y * y) / (19 * 19)));
      r(32 + half - 4, 33 + y, 4, 1, c.shade);
    }
    ellipse(r, 27, 30, 6, 8, c.skin === '#f6d6bf' ? '#fde9d8' : c.skin);

    // olhos
    for (const [x0, left] of [[22, true], [35, false]]) {
      r(x0, 31, 8, 1, INK);
      r(x0, 32, 8, 5, INK);
      r(x0 + 1, 33, 6, 3, '#ffffff');
      const eye = c.veins && left ? '#c58bff' : c.eye;
      r(x0 + 2, 32, 4, 5, INK);
      r(x0 + 2, 33, 4, 4, eye);
      r(x0 + 3, 34, 2, 2, INK);
      r(x0 + (left ? 2 : 5), 33, 1, 1, '#ffffff');
      r(x0 + 1, 37, 6, 1, c.shade);
      if (c.veins && left) r(x0 + 1, 38, 6, 1, 'rgba(197,139,255,0.5)');
    }
    // sobrancelhas
    const lift = c.mood === 'grim' ? 1 : 0;
    for (let i = 0; i < 8; i++) {
      r(21 + i, 28 + (c.mood === 'grim' ? Math.floor(i / 3) : -Math.floor(i / 6)), 1, 2, c.brow);
      r(35 + i, 28 + (c.mood === 'grim' ? 2 - Math.floor(i / 3) : Math.floor(i / 6) - 1), 1, 2, c.brow);
    }
    // nariz
    r(31, 35, 2, 7, c.shade);
    r(29, 42, 6, 1, c.shade);
    r(30, 36, 1, 4, c.skin);
    // bochechas
    if (c.mood !== 'grim') for (const x of [20, 40]) r(x, 41, 4, 2, 'rgba(240,150,140,0.55)');
    // boca
    const bend = c.mood === 'smile' ? 2 : c.mood === 'soft' ? 1 : 0;
    for (let x = 25; x <= 39; x++) {
      const y = 46 + (c.mood === 'grim' ? 1 : Math.round(bend * (1 - ((x - 32) / 7.5) ** 2) * 1.5));
      r(x, y, 1, 1, '#a24d48');
      if (c.mood === 'smile' && Math.abs(x - 32) <= 5) r(x, y + 1, 1, 2, '#ffffff');
      else if (c.mood === 'soft' && Math.abs(x - 32) <= 3) r(x, y + 1, 1, 1, '#c1675d');
    }

    // barba
    if (c.beard) {
      for (let y = 45; y <= 58; y++) {
        const half = Math.round(12 * Math.sqrt(Math.max(0, 1 - ((y - 45) / 15) ** 2))) + 1;
        r(32 - half, y, half * 2, 1, c.hair);
        r(32 - half + 3 + (y % 4) * 4, y, 1, 1, c.light);
      }
      r(26, 45, 12, 2, c.hair);
      for (let x = 27; x <= 37; x++) r(x, 46 + Math.round(1 * (1 - ((x - 32) / 6) ** 2)), 1, 1, '#a24d48');
    }
    // veias roxas do lado esquerdo do rosto
    if (c.veins) {
      r(17, 28, 14, 16, 'rgba(138,79,208,0.16)');
      let x = 17;
      for (let y = 26; y < 46; y++) {
        x += noise(y * 3) > 0.55 ? 1 : noise(y) > 0.7 ? -1 : 0;
        r(Math.max(16, Math.min(31, x)), y, 1, 1, '#8a4fd0');
        if (y % 5 === 0) r(Math.max(16, Math.min(31, x + 2)), y, 2, 1, '#8a4fd0');
      }
      r(21, 33, 1, 6, '#8a4fd0');
      r(30, 30, 1, 5, '#8a4fd0');
    }
    // óculos
    if (c.glasses) {
      for (const x0 of [20, 34]) {
        r(x0, 30, 11, 1, INK);
        r(x0, 38, 11, 1, INK);
        r(x0, 30, 1, 9, INK);
        r(x0 + 10, 30, 1, 9, INK);
      }
      r(31, 33, 3, 1, INK);
    }

    // cabelo da frente
    const hair = c.hair;
    if (c.style === 'old') {
      cap(r, 32, 24, 17, 14, 24, INK);
      cap(r, 32, 24, 16, 13, 23, hair);
      for (const x of [14, 47]) {
        r(x, 24, 4, 14, INK);
        r(x + 1, 24, 2, 13, hair);
      }
      r(22, 21, 20, 2, c.light);
    } else {
      cap(r, 32, 22, 17, 16, 27, INK);
      cap(r, 32, 22, 16, 15, 26, hair);
      r(14, 22, 4, 16, INK);
      r(15, 22, 2, 15, hair);
      r(46, 22, 4, 16, INK);
      r(47, 22, 2, 15, hair);
      for (let x = 17; x < 47; x += 4) r(x, 26, 3, 3 + ((x * 7) % 4), hair);
      if (c.style === 'spiky') for (const [x, h] of [[19, 7], [25, 9], [31, 8], [37, 9], [43, 7]]) {
        for (let i = 0; i < h; i++) r(x + Math.floor(i / 4), 10 - i + 4, Math.max(1, 4 - Math.floor(i / 2)), 1, hair);
      }
      if (c.style === 'long') {
        r(14, 30, 5, 28, INK);
        r(15, 30, 3, 27, hair);
        r(45, 30, 5, 28, INK);
        r(46, 30, 3, 27, hair);
      }
    }
    for (let i = 0; i < 10; i++) r(21 + i * 2, 12 + Math.round(Math.sin(i / 2) * 2), 2, 1, c.light);
  });
}

export function bustTextures(scene) {
  for (const [name, look] of Object.entries(BUSTS)) bust(scene, `bust-${name}`, look);
}

// Quem fala em cada fala (o nome que aparece na caixa) e o busto dele.
export const BUST_OF = { Você: 'hero', Zack: 'zack', Emy: 'emy', Mãe: 'mom', Professora: 'teacher', '???': 'elder' };
