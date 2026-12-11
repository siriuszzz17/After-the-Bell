import { canvas, INK, SHADOW, noise } from './pixels.js';

const VOID = '#120a1e';
const GLOW = '#b46bff';
const GLOW_DIM = '#5b2a8c';
const MOTE = '#7f55b8';
const SKIN = '#f0c09a';

// Quem desmaiou: o corpo deitado de lado, com a cabeça à esquerda (32x16).
function fallen(scene, who, look) {
  canvas(scene, `fallen-${who}`, 32, 16, (r) => {
    r(2, 12, 28, 3, SHADOW);
    // pernas, uma dobrada sobre a outra
    r(19, 6, 11, 8, INK);
    r(20, 7, 7, 3, look.pants);
    r(20, 11, 6, 2, look.pants);
    r(27, 7, 2, 3, look.shoes);
    r(26, 11, 2, 2, look.shoes);
    // tronco e braço estendido
    r(10, 4, 11, 10, INK);
    r(11, 5, 9, 8, look.shirt);
    r(18, 5, 2, 8, look.trim);
    r(12, 12, 6, 3, INK);
    r(12, 13, 4, 1, look.shirt);
    r(16, 13, 2, 1, SKIN);
    // cabeça de olhos fechados
    r(1, 3, 11, 11, INK);
    r(2, 4, 9, 9, SKIN);
    r(2, 4, 9, 3, look.hair);
    r(2, 4, 3, 9, look.hair);
    if (look.long) r(1, 12, 9, 3, look.hair);
    r(6, 9, 2, 1, INK);
    r(9, 9, 2, 1, INK);
  });
}

// Silhueta rasgada, linha a linha. O quadro muda o desalinho: o bicho "treme".
function silhouette(r, { rows, top, center, frame, seed }) {
  rows.forEach((half, i) => {
    const jitter = Math.round(noise(seed + i * 3 + frame * 41) * 2) - 1;
    const x = center - half + (i % 3 === 0 ? jitter : 0);
    r(x - 1, top + i, half * 2 + 2, 1, GLOW_DIM);
    r(x, top + i, half * 2, 1, VOID);
  });
}

function distorted(scene, frame) {
  canvas(scene, `distorted-${frame}`, 16, 24, (r) => {
    r(2, 21, 12, 3, SHADOW);
    const rows = [2, 3, 3, 3, 2, 2, 4, 5, 5, 4, 4, 5, 4, 4, 3, 3, 4, 4];
    silhouette(r, { rows, top: 3 + frame, center: 8, frame, seed: 7 });
    // chifres e garras
    r(4, 1 + frame, 1, 3, VOID);
    r(11, 2 + frame, 1, 2, VOID);
    r(1, 11 + frame, 2, 6, VOID);
    r(13, 10 + frame, 2, 7, VOID);
    r(1, 17 + frame, 1, 2, GLOW);
    r(14, 17 + frame, 1, 2, GLOW);
    // olhos tortos e rachaduras acesas
    r(5, 6 + frame, 2, 1, GLOW);
    r(9, 5 + frame, 2, 2, GLOW);
    r(8, 11 + frame, 1, 3, GLOW);
    r(7, 14 + frame, 1, 2, GLOW);
    r(9, 10 + frame, 1, 1, GLOW);
  });
}

function bigDistorted(scene, frame) {
  canvas(scene, `distorted-big-${frame}`, 32, 40, (r) => {
    r(2, 36, 28, 4, SHADOW);
    const rows = [
      3, 5, 6, 6, 6, 5, 4, 8, 11, 13, 14, 14, 13, 13, 12, 12, 11, 11,
      10, 10, 11, 11, 10, 11, 12, 12, 12, 13, 13, 14, 14, 14,
    ];
    silhouette(r, { rows, top: 6 + frame, center: 16, frame, seed: 19 });
    for (const [x, y, h] of [[8, 2, 8], [23, 1, 9], [6, 0, 4], [25, 0, 3]]) r(x, y + frame, 2, h, VOID);
    // olhos
    r(11, 9 + frame, 3, 2, GLOW);
    r(19, 9 + frame, 3, 2, GLOW);
    r(12, 9 + frame, 1, 1, '#ffffff');
    r(20, 9 + frame, 1, 1, '#ffffff');
    // fenda no peito
    const cracks = [[16, 15, 1, 5], [15, 19, 2, 4], [14, 22, 2, 4], [16, 25, 1, 5], [12, 21, 3, 1], [17, 18, 4, 1]];
    for (const [x, y, w, h] of cracks) r(x, y + frame, w, h, GLOW);
    r(15, 21 + frame, 1, 3, '#f1ddff');
    // garras
    r(0, 18 + frame, 4, 14, VOID);
    r(28, 18 + frame, 4, 14, VOID);
    for (const x of [0, 2, 29, 31]) r(x, 32 + frame, 1, 3, GLOW);
  });
}

function energy(scene) {
  canvas(scene, 'mote', 3, 3, (r) => {
    r(1, 0, 1, 3, MOTE);
    r(0, 1, 3, 1, MOTE);
  });
  canvas(scene, 'raw-orb', 8, 8, (r) => {
    r(2, 0, 4, 8, GLOW_DIM);
    r(0, 2, 8, 4, GLOW_DIM);
    r(2, 1, 4, 6, '#8f63cf');
    r(1, 2, 6, 4, '#8f63cf');
    r(3, 3, 2, 2, '#c9b0f0');
  });
  canvas(scene, 'alert', 9, 14, (r) => {
    r(0, 0, 9, 14, INK);
    r(1, 1, 7, 12, '#fff6e0');
    r(3, 3, 3, 5, '#a23fd0');
    r(3, 10, 3, 2, '#a23fd0');
  });
}

// Quem aparece caído além dos personagens que andam.
const ADULTS = {
  'adult-a': { hair: '#8a8a92', shirt: '#6b7a8f', trim: '#e9ecef', pants: '#33324a', shoes: '#1f1a24' },
  'adult-b': { hair: '#7a3b2a', shirt: '#d98c4a', trim: '#f2e3c6', pants: '#51607a', shoes: '#33232b', long: true },
};

// Vinheta escura nas bordas: prende o olhar no centro sem lavar a imagem.
function vignette(scene) {
  if (scene.textures.exists('vignette')) return;
  const texture = scene.textures.createCanvas('vignette', 640, 480);
  const ctx = texture.getContext();
  const fade = ctx.createRadialGradient(320, 240, 170, 320, 240, 400);
  fade.addColorStop(0, 'rgba(8, 4, 16, 0)');
  fade.addColorStop(1, 'rgba(8, 4, 16, 0.55)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 640, 480);
  texture.refresh();
}

export function aftermathTextures(scene, characters) {
  const looks = { ...characters, ...ADULTS };
  for (const who of ['teacher', 'mate-a', 'mate-b', 'mate-c', 'mom', ...Object.keys(ADULTS)]) {
    fallen(scene, who, looks[who]);
  }
  vignette(scene);
  for (const frame of [0, 1]) {
    distorted(scene, frame);
    bigDistorted(scene, frame);
  }
  energy(scene);
}
