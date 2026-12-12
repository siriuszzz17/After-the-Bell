import { canvas, INK, noise } from './pixels.js';

// Retratos de quem fala nas conversas: busto de 64x80 (ampliado 2x).
export const BUSTS = {
  // Protagonista no estilo do Kaneki antes de acordar: franja preta bagunçada, olhos escuros e um sorriso tímido.
  hero: { skin: '#f6d6bf', shade: '#e6b79b', hair: '#14111a', light: '#2e2a3b', style: 'shaggy', eye: '#2a2833', brow: '#14111a', shirt: '#f1f0ea', trim: '#2f4a7d', mood: 'gentle' },
  'hero-pure': { skin: '#f6d6bf', shade: '#e6b79b', hair: '#eeeef5', light: '#ffffff', style: 'shaggy', eye: '#c4232f', brow: '#c9cbe0', shirt: '#f1f0ea', trim: '#2f4a7d', mood: 'gentle' },
  zack: { skin: '#f0c09a', shade: '#d9a37e', hair: '#c9482f', light: '#e8704a', style: 'spiky', eye: '#3a2a22', brow: '#a63a25', shirt: '#33324a', trim: '#f2994a', mood: 'smile' },
  emy: { skin: '#f4cfb0', shade: '#deae8c', hair: '#2b2147', light: '#48386e', style: 'ponytail', eye: '#2a2a3a', brow: '#2b2147', shirt: '#2f8f86', trim: '#f2e3c6', mood: 'soft' },
  mom: { skin: '#f2c8a6', shade: '#dba583', hair: '#7a3b2a', light: '#a45a40', style: 'long', eye: '#5a3a2a', brow: '#6a3224', shirt: '#c65f5f', trim: '#f2e3c6', mood: 'soft', apron: true },
  teacher: { skin: '#efc5a3', shade: '#d6a280', hair: '#3b3340', light: '#5a5062', style: 'long', eye: '#3a3040', brow: '#3b3340', shirt: '#4f7d6a', trim: '#e9ecef', mood: 'soft', glasses: true },
  davi: { skin: '#f4cfb0', shade: '#deae8c', hair: '#6b4a2f', light: '#8d6a47', style: 'shaggy', eye: '#3a2a22', brow: '#5a3a24', shirt: '#e6b94a', trim: '#f2e3c6', mood: 'smile' },
  tomas: { skin: '#e0b894', shade: '#c49a76', hair: '#8d8a94', light: '#b4b1bb', style: 'old', eye: '#3a3040', brow: '#7a7782', shirt: '#6f7480', trim: '#a8adb8', mood: 'soft' },
  helena: { skin: '#e4b894', shade: '#c9967a', hair: '#3a2a30', light: '#5a4a52', style: 'long', eye: '#3a2a22', brow: '#3a2a30', shirt: '#e9ecef', trim: '#4f7d9a', mood: 'soft', glasses: true },
  orlando: { skin: '#e8b48c', shade: '#cf946c', hair: '#4a3328', light: '#6a4a3a', style: 'spiky', eye: '#3a2a22', brow: '#3a2418', shirt: '#f1f0ea', trim: '#c8504a', mood: 'smile', apron: true },
  bia: { skin: '#f2c8a6', shade: '#dba583', hair: '#8a4a2a', light: '#aa6a42', style: 'ponytail', eye: '#3a2a22', brow: '#7a3e22', shirt: '#d98c4a', trim: '#f1f0ea', mood: 'smile' },
  marta: { skin: '#e4b894', shade: '#c9967a', hair: '#5a3a2a', light: '#7a5a42', style: 'long', eye: '#3a2a22', brow: '#4a2e22', shirt: '#7a9a6a', trim: '#f2e3c6', mood: 'soft' },
  lia: { skin: '#f4cfb0', shade: '#deae8c', hair: '#3a2a22', light: '#5a4636', style: 'ponytail', eye: '#2a2a3a', brow: '#3a2a22', shirt: '#e6b94a', trim: '#f2e3c6', mood: 'soft' },
  caio: { skin: '#f4cfb0', shade: '#deae8c', hair: '#2f2a22', light: '#4a4234', style: 'shaggy', eye: '#2a2a3a', brow: '#2f2a22', shirt: '#d9684a', trim: '#f1f0ea', mood: 'soft' },
  alvaro: { skin: '#d6ad88', shade: '#b98e6c', hair: '#9a9aa4', light: '#c2c2ca', style: 'old', eye: '#3a3040', brow: '#8a8a94', shirt: '#8a4a3a', trim: '#c9a14a', mood: 'grim', beard: true },
  // Nobilis: pálido, olhar dourado e calmo, cabelo preto comprido; sorri pouco e só com a boca.
  nobilis: { skin: '#e9dcd8', shade: '#c9b7b4', hair: '#14101c', light: '#2e2840', style: 'long', eye: '#c4a24a', brow: '#14101c', shirt: '#4a1f3d', trim: '#d4a84a', mood: 'grim', mask: true },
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
    ellipse(r, 32, 84, 31, 25, INK);
    ellipse(r, 32, 84, 29, 23, c.shirt);
    r(4, 80, 56, 1, c.shirt);
    for (let i = 0; i < 9; i++) {
      r(26 + i, 61 + i, 3, 1, c.trim);
      r(35 - i, 61 + i, 3, 1, c.trim);
    }
    r(28, 61, 8, 2, c.trim);
    if (c.apron) {
      r(18, 62, 4, 18, c.trim);
      r(42, 62, 4, 18, c.trim);
      r(18, 62, 4, 1, INK);
      r(42, 62, 4, 1, INK);
    }
    for (const [x, y, h] of [[12, 66, 14], [51, 66, 14]]) r(x, y, 1, h, c.shade);

    // pescoço: curto e fino, entra no colarinho
    r(28, 50, 8, 11, INK);
    r(29, 50, 6, 10, c.skin);
    r(29, 53, 6, 5, c.shade);
    r(27, 58, 10, 2, INK);
    r(28, 58, 8, 1, c.shade);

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
    const bend = c.mood === 'smile' ? 2 : c.mood === 'soft' || c.mood === 'gentle' ? 1 : 0;
    for (let x = 25; x <= 39; x++) {
      const y = 46 + (c.mood === 'grim' ? 1 : Math.round(bend * (1 - ((x - 32) / 7.5) ** 2) * 1.5));
      r(x, y, 1, 1, '#a24d48');
      if (c.mood === 'smile' && Math.abs(x - 32) <= 5) r(x, y + 1, 1, 2, '#ffffff');
      else if (c.mood === 'soft' && Math.abs(x - 32) <= 3) r(x, y + 1, 1, 1, '#c1675d');
    }

    // Máscara de porcelana: cobre o rosto inteiro, deixa só os olhos e um sorriso pintado que nunca muda.
    if (c.mask) {
      ellipse(r, 32, 38, 16, 16, '#d4a84a');
      ellipse(r, 32, 38, 15, 15, '#f4efe6');
      ellipse(r, 27, 34, 6, 8, '#fffaf0');
      for (const x0 of [22, 35]) {
        r(x0, 31, 8, 6, INK);
        r(x0 + 1, 32, 6, 4, c.eye);
        r(x0 + 3, 33, 2, 2, INK);
      }
      r(31, 38, 2, 5, '#ddd5c6');
      for (let x = 24; x <= 40; x++) r(x, 45 + Math.round(2 * (1 - ((x - 32) / 8.5) ** 2)), 1, 1, '#8a2a3a');
      r(23, 44, 1, 2, '#8a2a3a');
      r(41, 44, 1, 2, '#8a2a3a');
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
      if (c.style === 'shaggy') {
        // franja comprida e bagunçada, mechas caindo sobre a testa
        for (const [x, w, h] of [[17, 5, 9], [21, 4, 5], [25, 4, 3], [29, 3, 6], [32, 4, 3], [36, 4, 5], [40, 4, 4], [44, 3, 9]]) {
          r(x, 26, w, h, INK);
          r(x + 1, 26, w - 2, h - 1, hair);
        }
        r(22, 26, 1, 4, c.light);
        r(41, 26, 1, 3, c.light);
        for (const x of [16, 47]) r(x, 38, 2, 5, hair);
      }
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
export const BUST_OF = { Você: 'hero', Zack: 'zack', Emy: 'emy', Mãe: 'mom', Professora: 'teacher', '???': 'elder',
  Davi: 'davi', 'Seu Tomás': 'tomas', 'Dra. Helena': 'helena', Orlando: 'orlando', Bia: 'bia',
  Lia: 'lia', Marta: 'marta', Caio: 'caio', 'Seu Álvaro': 'alvaro', Nobilis: 'nobilis',
};
