import { canvas, INK, noise } from './pixels.js';

// O retrato do espelho: o protagonista de frente, em 96x112 (ampliado 2x).
const W = 96;
const H = 112;
const BASE_SKIN = { base: '#f6d6bf', light: '#fde9d8', shade: '#e6b79b', deep: '#d39c80' };
// A pele do reflexo do limbo: pálida, de quem já passou por muito.
const ASH_SKIN = { base: '#d9c4bd', light: '#ebd8d0', shade: '#b79a98', deep: '#9a7c7e' };
const LOOKS = {
  portrait: { hair: '#14111a', hairLight: '#2e2a3b', iris: '#2a2833', irisLight: '#4a4660', brow: '#14111a', glow: null },
  // O reflexo do limbo: o protagonista mais velho e mais forte, de cabelo branco e olhos vermelhos,
  // com cicatrizes, roupa em farrapos e a boca séria. A moldura é um cristal escuro, não um espelho.
  'portrait-reflex': { hair: '#eeeef5', hairLight: '#ffffff', hairShade: '#9ea0bb', iris: '#d3202e', irisLight: '#ff5a64', brow: '#b9bbd2', glow: '#ff8a93', reflex: true },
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

// Moldura de madeira e vidro do espelho.
function mirrorFrame(r) {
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
}

// O reflexo do limbo vive dentro de um cristal escuro: facetas de violeta quase preto, sem moldura de madeira.
function crystalFrame(r) {
  r(0, 0, W, H, INK);
  for (let y = 2; y < H - 2; y++) {
    const t = (y - 2) / (H - 4);
    r(2, y, W - 4, 1, t < 0.4 ? '#2a1a45' : t < 0.75 ? '#1f1236' : '#170c2a');
  }
  // facetas: faixas inclinadas mais claras e mais escuras
  for (let i = 0; i < 34; i++) r(8 + i * 2, 4 + i * 3, 3, 1, '#4a2f78');
  for (let i = 0; i < 22; i++) r(W - 14 - i * 2, 6 + i * 4, 2, 1, '#38225e');
  for (const [x, y, w, h] of [[3, 3, W - 6, 1], [3, 3, 1, H - 6], [W - 4, 3, 1, H - 6], [3, H - 4, W - 6, 1]]) r(x, y, w, h, '#7550b8');
  for (let i = 0; i < 10; i++) r(5 + i, 5 + i, 1, 1, '#a98be0');
}

function portrait(scene, key, look) {
  const SKIN = look.reflex ? ASH_SKIN : BASE_SKIN;
  canvas(scene, key, W, H, (r) => {
    if (look.reflex) crystalFrame(r);
    else mirrorFrame(r);

    // ombros e camisa do uniforme
    ellipse(r, 48, 110, 42, 30, INK);
    ellipse(r, 48, 110, 40, 28, look.reflex ? '#4b4753' : '#f1f0ea');
    r(7, 94, W - 14, 12, look.reflex ? '#4b4753' : '#f1f0ea');
    // gola azul em V
    for (let i = 0; i < 11; i++) {
      r(38 + i, 80 + i, 3, 1, look.reflex ? '#25202e' : '#2f4a7d');
      r(55 - i, 80 + i, 3, 1, look.reflex ? '#25202e' : '#2f4a7d');
    }
    r(40, 80, 16, 2, look.reflex ? '#25202e' : '#2f4a7d');
    r(45, 88, 6, 4, SKIN.shade);
    // dobras da camisa
    for (const [x, y, h] of [[20, 88, 14], [76, 88, 14], [30, 96, 8], [66, 96, 8]]) r(x, y, 1, h, look.reflex ? '#2e2a36' : '#d3d4d8');
    if (look.reflex) {
      // rasgos na roupa, manchas escuras e um fio solto
      for (const [x, y, w] of [[14, 98, 10], [60, 100, 14], [28, 106, 8], [72, 94, 8]]) r(x, y, w, 2, INK);
      for (const [x, y] of [[24, 92], [64, 90], [50, 98]]) { r(x, y, 4, 5, '#3a1c2a'); r(x + 1, y + 5, 2, 2, '#3a1c2a'); }
      for (let i = 0; i < 6; i++) r(34 + i * 6, 109 + (i % 2), 1, 3, '#4b4753');
    }

    // pescoço
    r(43, 72, 10, 12, INK);
    r(44, 72, 8, 11, SKIN.base);
    r(44, 76, 8, 5, SKIN.shade);
    r(49, 76, 3, 7, SKIN.shade);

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
    const locks = [[27, 9], [32, 6], [38, 8], [43, 5], [49, 7], [54, 9], [60, 6]];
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

    if (look.reflex) {
      // olheiras e cicatrizes: um corte que atravessa a sobrancelha esquerda e a bochecha, outro no nariz e na face direita
      for (const x0 of [34, 55]) r(x0, 52, 9, 2, '#6e5a78');
      for (let i = 0; i < 20; i++) r(31 + Math.floor(i * 0.7), 38 + i, 1, 2, '#b4616f');
      for (const i of [4, 9, 14]) r(29 + Math.floor(i * 0.7), 38 + i, 5, 1, '#e8c2c5');
      for (let i = 0; i < 9; i++) r(50 + i, 52 + i, 1, 2, '#b4616f');
      for (let i = 0; i < 7; i++) r(61 - Math.floor(i / 2), 52 + i * 2, 1, 2, '#b4616f');
      r(64, 58, 4, 1, '#e8c2c5');
    }

    // nariz
    r(47, 49, 2, 8, SKIN.shade);
    r(45, 58, 6, 2, SKIN.shade);
    r(44, 59, 2, 1, SKIN.deep);
    r(50, 59, 2, 1, SKIN.deep);
    r(46, 55, 1, 3, SKIN.light);

    // bochechas coradas
    for (const x of look.reflex ? [] : [33, 59]) {
      r(x, 58, 5, 2, '#f2a9a0');
      r(x + 1, 60, 3, 1, '#f2a9a0');
    }

    // sorriso: uma curva que sobe nos cantos, com os dentes aparecendo
    const curve = (x) => 66 + Math.round(2 * (1 - ((x - 48) / 10) ** 2));
    for (let x = 38; x <= 58; x++) {
      if (look.reflex) {
        // boca séria, quase reta, com um canto caído
        r(x, 68 + (x > 54 ? 1 : 0), 1, 1, '#5a3438');
        continue;
      }
      const y = curve(x);
      r(x, y, 1, 1, '#a24d48');
      if (Math.abs(x - 48) <= 5) r(x, y + 1, 1, 1, '#c1675d');
    }
    if (!look.reflex) {
      r(37, 64, 1, 2, SKIN.deep);
      r(59, 64, 1, 2, SKIN.deep);
      r(36, 63, 1, 2, SKIN.deep);
      r(60, 63, 1, 2, SKIN.deep);
    }
    r(43, 72, 10, 1, SKIN.shade);

    // sardas e pequenos detalhes de pele
    if (!look.reflex) for (let i = 0; i < 8; i++) r(36 + Math.floor(noise(i + 7) * 24), 55 + Math.floor(noise(i + 2) * 4), 1, 1, '#e0a98c');
  });
}

export function portraitTextures(scene) {
  for (const [key, look] of Object.entries(LOOKS)) portrait(scene, key, look);
}
