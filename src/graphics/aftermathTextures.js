import { canvas, INK } from './pixels.js';
import { fallenArt } from './indoorArt.js';
import { surface } from './sculpt.js';
import { upload } from './upload.js';

const GLOW_DIM = '#5b2a8c';
const MOTE = '#7f55b8';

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
    const s = surface(64, 32);
    fallenArt(looks[who])(s);
    upload(scene, `fallen-${who}`, s);
  }
  vignette(scene);
  energy(scene);
}
