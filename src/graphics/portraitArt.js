import { canvas, INK, noise } from './pixels.js';

// O retrato do espelho: o protagonista de frente, em 96x112 (ampliado 2x).
const W = 96;
const H = 112;
const SKIN = { base: '#f6d6bf', light: '#fde9d8', shade: '#e6b79b', deep: '#d39c80' };
const LOOKS = {
  portrait: { hair: '#15111a', hairLight: '#322a3d', iris: '#6b3d24', irisLight: '#9a6238', brow: '#15111a', glow: null },
  'portrait-pure': { hair: '#eeeef5', hairLight: '#ffffff', hairShade: '#b9bbd2', iris: '#c4232f', irisLight: '#f05a62', brow: '#c9cbe0', glow: '#ff8a93' },
};

// Meia elipse: só as linhas até maxY (o cabelo não desce sobre o rosto).
function cap(r, cx, cy, rx, ry, maxY, color) {
  for (let y = -ry; cy + y <= maxY; y++) {
    const half = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry + 0.0001)));
    r(cx - half, cy + y, half * 2, 1, color);
  }
}

// Elipse preenchida linha a linha.
function ellipse(r, cx, cy, rx, ry, color) {
  for (let y = -ry; y <= ry; y++) {
    const half = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry + 0.0001)));
    r(cx - half, cy + y, half * 2, 1, color);
  }
}

function portrait(scene, key, look) {
  canvas(scene, key, W, H, (r) => {
    // moldura de madeira e vidro
    r(0, 0, W, H, INK);
    r(2, 2, W - 4, H - 4, '#7c4c33');
    r(3, 3, W - 6, 2, '#c48b5a');
    r(3, 3, 2, H - 6, '#a86f45');
    r(W - 5, 3, 2, H - 6, '#5e3826');
    r(4, H - 6, W - 8, 2, '#5e3826');
    r(6, 6, W - 12, H - 12, INK);
    for (let y = 7; y < H - 7; y++) {
      const t = (y - 7) / (H - 14);
      r(7, y, W - 14, 1, t < 0.5 ? '#cfe3ec' : t < 0.8 ? '#bcd5e1' : '#a9c4d2');
    }
    // reflexo da luz no vidro
    for (let i = 0; i < 24; i++) r(10 + i, 10 + i * 2, 2, 1, '#eef8fb');
    for (let i = 0; i < 12; i++) r(16 + i, 14 + i * 2, 1, 1, '#eef8fb');

    // ombros e camisa do uniforme
    ellipse(r, 48, 118, 42, 30, INK);
    ellipse(r, 48, 118, 40, 28, '#f1f0ea');
    r(7, 96, W - 14, 10, '#f1f0ea');
    // gola azul em V
    for (let i = 0; i < 11; i++) {
      r(38 + i, 84 + i, 3, 1, '#2f4a7d');
      r(55 - i, 84 + i, 3, 1, '#2f4a7d');
    }
    r(40, 84, 16, 2, '#2f4a7d');
    r(45, 93, 6, 4, SKIN.shade);
    // dobras da camisa
    for (const [x, y, h] of [[20, 92, 12], [76, 92, 12], [30, 98, 8], [66, 98, 8]]) r(x, y, 1, h, '#d3d4d8');

    // pescoço
    r(41, 72, 14, 16, INK);
    r(42, 72, 12, 15, SKIN.base);
    r(42, 78, 12, 6, SKIN.shade);
    r(49, 78, 5, 9, SKIN.shade);

    // orelhas
    for (const x of [24, 68]) {
      r(x, 46, 5, 12, INK);
      r(x + (x < 40 ? 1 : 0), 47, 4, 10, SKIN.base);
      r(x + (x < 40 ? 2 : 1), 49, 2, 6, SKIN.shade);
    }

    // rosto: contorno, pele, sombra do lado direito
    ellipse(r, 48, 52, 23, 28, INK);
    ellipse(r, 48, 52, 22, 27, SKIN.base);
    for (let y = -26; y <= 26; y++) {
      const half = Math.round(22 * Math.sqrt(1 - (y * y) / (27 * 27)));
      r(48 + half - 5, 52 + y, 5, 1, SKIN.shade);
    }
    ellipse(r, 41, 46, 9, 12, SKIN.light);
    r(34, 74, 28, 2, SKIN.shade); // sombra do queixo

    // cabelo: só a parte de cima da cabeça, franja repicada e costeletas
    cap(r, 48, 34, 26, 22, 36, INK);
    cap(r, 48, 34, 25, 21, 35, look.hair);
    for (const x of [22, 68]) {
      r(x, 34, 6, 20, INK);
      r(x + 1, 34, 4, 19, look.hair);
    }
    // franja: mechas que caem em ponta sobre a testa
    const locks = [[27, 7], [32, 9], [38, 6], [43, 8], [49, 7], [54, 9], [60, 7]];
    for (const [x, h] of locks) {
      for (let i = 0; i < h; i++) r(x + Math.floor(i / 4), 34 + i, Math.max(1, 6 - i), 1, look.hair);
    }
    r(26, 33, 44, 3, look.hair);
    // brilho do cabelo
    for (let i = 0; i < 16; i++) r(30 + i * 2, 18 + Math.round(Math.sin(i / 2.5) * 3), 2, 1, look.hairLight);
    for (let i = 0; i < 6; i++) r(33 + i * 5, 26 + (i % 2), 1, 3, look.hairLight);
    if (look.hairShade) for (let i = 0; i < 10; i++) r(28 + i * 4, 31 + (i % 3), 2, 1, look.hairShade);
    // mechas soltas
    r(47, 11, 1, 5, look.hair);
    r(52, 10, 2, 6, look.hair);
    r(42, 12, 2, 4, look.hair);

    // sobrancelhas
    for (let i = 0; i < 9; i++) {
      r(32 + i, 40 - Math.floor(i / 5), 1, 2, look.brow);
      r(55 + i, 39 + Math.floor(i / 5), 1, 2, look.brow);
    }

    // olhos: pálpebras, íris, brilho
    for (const [x0, flip] of [[34, 0], [55, 1]]) {
      r(x0, 45, 9, 1, INK); // cílio de cima
      r(x0 - 1, 46, 11, 1, SKIN.shade);
      r(x0, 46, 9, 5, INK);
      r(x0 + 1, 47, 7, 3, '#ffffff');
      r(x0 + 3, 46, 4, 5, INK);
      r(x0 + 3, 47, 4, 4, look.iris);
      r(x0 + 3, 47, 4, 1, look.irisLight);
      r(x0 + 4, 48, 2, 2, INK);
      r(x0 + (flip ? 3 : 6), 47, 1, 1, '#ffffff');
      r(x0 + 1, 50, 7, 1, SKIN.deep);
      // olhar sorrindo: a pálpebra de baixo sobe nos cantos
      r(x0, 49, 1, 1, SKIN.base);
      r(x0 + 8, 49, 1, 1, SKIN.base);
      if (look.glow) {
        r(x0 + 2, 46, 6, 1, look.glow);
        r(x0 + 2, 51, 6, 1, 'rgba(255,138,147,0.5)');
      }
    }

    // nariz
    r(47, 49, 2, 8, SKIN.shade);
    r(45, 58, 6, 2, SKIN.shade);
    r(44, 59, 2, 1, SKIN.deep);
    r(50, 59, 2, 1, SKIN.deep);
    r(46, 55, 1, 3, SKIN.light);

    // bochechas coradas
    for (const x of [33, 59]) {
      r(x, 58, 5, 2, '#f2a9a0');
      r(x + 1, 60, 3, 1, '#f2a9a0');
    }

    // sorriso: uma curva que sobe nos cantos, com os dentes aparecendo
    const curve = (x) => 66 + Math.round(2 * (1 - ((x - 48) / 10) ** 2));
    for (let x = 38; x <= 58; x++) {
      const y = curve(x);
      r(x, y, 1, 1, '#a24d48');
      if (Math.abs(x - 48) <= 7) {
        r(x, y + 1, 1, 2, '#ffffff');
        if ((x - 41) % 4 === 0) r(x, y + 1, 1, 2, '#dcd6e0');
        r(x, y + 3, 1, 1, '#e6e1ea');
      }
      if (Math.abs(x - 48) <= 6) r(x, y + 4, 1, 1, '#c1675d');
    }
    r(37, 64, 1, 2, SKIN.deep);
    r(59, 64, 1, 2, SKIN.deep);
    r(36, 63, 1, 2, SKIN.deep);
    r(60, 63, 1, 2, SKIN.deep);
    r(43, 72, 10, 1, SKIN.shade);

    // sardas e pequenos detalhes de pele
    for (let i = 0; i < 8; i++) r(36 + Math.floor(noise(i + 7) * 24), 55 + Math.floor(noise(i + 2) * 4), 1, 1, '#e0a98c');
  });
}

export function portraitTextures(scene) {
  for (const [key, look] of Object.entries(LOOKS)) portrait(scene, key, look);
}
