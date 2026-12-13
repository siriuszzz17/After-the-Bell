import { canvas, INK } from './pixels.js';
import { drawBust } from './charArt.js';
import { BUSTS } from './bustArt.js';
import { paintHeroAt } from './heroTitleArt.js';

// O retrato do espelho: o mesmo desenho dos diálogos dentro de uma moldura de 96x112 (ampliada 2x).
const W = 96;
const H = 112;
const LOOKS = {
  portrait: { bust: BUSTS.hero, face: 'sorriso' },
  'portrait-after': { bust: BUSTS.hero, face: 'triste' },
  // O reflexo do limbo: o desperto com cicatrizes, dentro de um cristal escuro em vez de um espelho.
  'portrait-reflex': { bust: { ...BUSTS['hero-pure'], skin: '#d9c4bd', scars: true }, reflex: true },
};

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
  if (scene.textures.exists(key)) return;
  canvas(scene, key, W, H, (r) => (look.reflex ? crystalFrame(r) : mirrorFrame(r)));
  // o busto entra por cima, encostado na base da moldura, pixel a pixel
  const bust = drawBust(look.bust, look.face);
  const texture = scene.textures.get(key);
  const ctx = texture.getContext();
  const [left, top] = [W - bust.w / 2, H * 2 - bust.h - 12];
  bust.cells.forEach((color, i) => {
    if (!color) return;
    ctx.fillStyle = color;
    ctx.fillRect(left + (i % bust.w), top + Math.floor(i / bust.w), 1, 1);
  });
  texture.refresh();
}

// O desperto no espelho é a pintura da tela de título, inteira em resolução: moldura ampliada 2x, rosto 1x.
function pureMirror(scene, key) {
  if (scene.textures.exists(key)) return;
  const [w, h, size] = [W * 4, H * 4, 400];
  const texture = scene.textures.createCanvas(key, w, h);
  const ctx = texture.getContext();
  const r = (x, y, width, height, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x * 4, y * 4, width * 4, height * 4);
  };
  mirrorFrame(r);
  const art = paintHeroAt(size);
  ctx.save();
  ctx.beginPath();
  ctx.rect(28, 28, w - 56, h - 56); // só dentro do vidro
  ctx.clip();
  const [left, top] = [(w - size) / 2, h - 28 - size];
  art.px.forEach((color, i) => {
    if (color < 0) return;
    ctx.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
    ctx.fillRect(left + (i % size), top + Math.floor(i / size), 1, 1);
  });
  ctx.restore();
  texture.refresh();
}

export function portraitTextures(scene) {
  pureMirror(scene, 'portrait-pure');
  for (const [key, look] of Object.entries(LOOKS)) portrait(scene, key, look);
}
