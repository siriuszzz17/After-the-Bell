import { ambientTextures } from './ambientTextures.js';
import { symbolTextures } from './symbolArt.js';
import { aftermathTextures } from './aftermathTextures.js';
import { battleTextures } from './battleArt.js';
import { bustTextures } from './bustArt.js';
import { portraitTextures } from './portraitArt.js';
import { canvas, INK, paintGrid } from './pixels.js';
import { worldTextures } from './worldTextures.js';
import { drawSprite } from './charArt.js';
import { moodTextures } from './moodArt.js';
import { titleTextures } from './titleArt.js';

export const CHARACTERS = {
  'hero-pajama': { hair: '#17131d', shirt: '#7fa8d8', trim: '#b9d2f0', pants: '#6f96c6', shoes: '#e7b48c', eyes: '#2a2833', shaggy: true, watch: true },
  'hero-uniform': { hair: '#17131d', eyes: '#2a2833', shaggy: true, backpack: true, watch: true, shirt: '#f1f0ea', trim: '#2f4a7d', pants: '#2f4a7d', shoes: '#33232b' },
  mom: { hair: '#7a3b2a', shirt: '#c65f5f', trim: '#f2e3c6', pants: '#4f4a66', shoes: '#33232b', long: true, apron: true, necklace: true },
  teacher: { hair: '#3b3340', shirt: '#4f7d6a', trim: '#e9ecef', pants: '#3d3a4f', shoes: '#33232b', long: true, glasses: true },
  'mate-a': { hair: '#1f1a24', shirt: '#f1f0ea', trim: '#2f4a7d', pants: '#2f4a7d', shoes: '#33232b' },
  'mate-b': { hair: '#b9662f', shirt: '#f1f0ea', trim: '#2f4a7d', pants: '#2f4a7d', shoes: '#33232b', long: true },
  'mate-c': { hair: '#6b4a2f', shirt: '#d98c4a', trim: '#2f4a7d', pants: '#2f4a7d', shoes: '#33232b' },
  zack: { hair: '#c9482f', shirt: '#33324a', trim: '#f2994a', pants: '#51607a', shoes: '#e9ecef', spiky: true, headphones: true, bracelet: true },
  // Desperto (núcleo Puro): cabelo branco em mechas, olho vermelho, tapa-olho sobre o que ficou roxo, casaco negro.
  'hero-pure': { straight: true, pure: true, patch: true, coat: true, hair: '#dde3de', shirt: '#45171b', trim: '#93393a', pants: '#17131f', shoes: '#0e0b14', skin: '#dcecec' },
  // O velho sem nome: metade do rosto e um dos olhos tomados por veias roxas.
  elder: { hair: '#c9c5d0', shirt: '#6b5a4a', trim: '#a89a85', pants: '#4a4150', shoes: '#2a1c24', skin: '#d9b99c', veins: true, beard: true },
  // A sombra interior: o protagonista em silhueta, com os olhos acesos.
  shade: { hair: '#120a1e', shirt: '#1b1030', trim: '#5b2a8c', pants: '#120a1e', shoes: '#0b0612', skin: '#1c1230', eyes: '#e7ccff' },
  emy: { hair: '#2b2147', shirt: '#2f8f86', trim: '#f2e3c6', pants: '#33324a', shoes: '#c65f5f', pony: true, scarf: true, bracelet: true },
  // Capítulo 2
  davi: { hair: '#6b4a2f', shirt: '#e6b94a', trim: '#f2e3c6', pants: '#51607a', shoes: '#c65f5f', shaggy: true, freckles: true, pencil: true },
  tomas: { hair: '#8d8a94', shirt: '#6f7480', trim: '#a8adb8', pants: '#4a4f5c', shoes: '#2a1c24', skin: '#e0b894', mustache: true, overalls: true },
  helena: { hair: '#3a2a30', shirt: '#e9ecef', trim: '#4f7d9a', pants: '#3d3a4f', shoes: '#33232b', long: true, glasses: true, coat: true },
  orlando: { hair: '#4a3328', shirt: '#f1f0ea', trim: '#c8504a', pants: '#51607a', shoes: '#33232b', skin: '#e8b48c', bandana: true, apron: true },
  bia: { hair: '#8a4a2a', shirt: '#d98c4a', trim: '#f1f0ea', pants: '#2f4a7d', shoes: '#f1f0ea', pony: true, freckles: true },
  // Capítulo 4: os sobreviventes da floresta e o vilão principal.
  marta: { hair: '#5a3a2a', shirt: '#7a9a6a', trim: '#f2e3c6', pants: '#4f4a66', shoes: '#33232b', long: true, scarf: true, skin: '#e4b894' },
  lia: { hair: '#3a2a22', shirt: '#e6b94a', trim: '#f2e3c6', pants: '#4f7d9a', shoes: '#c65f5f', pony: true, freckles: true },
  caio: { hair: '#2f2a22', shirt: '#d9684a', trim: '#f1f0ea', pants: '#51607a', shoes: '#e9ecef', shaggy: true, freckles: true },
  alvaro: { hair: '#9a9aa4', shirt: '#8a4a3a', trim: '#c9a14a', pants: '#4a4150', shoes: '#2a1c24', skin: '#d6ad88', beard: true, overalls: true },
  // Os Vigias e quem só aparece quando a história chama
  vera: { hair: '#4a3a36', shirt: '#2f3a5a', trim: '#c9a14a', pants: '#232838', shoes: '#14101c', skin: '#d9a57e', pony: true, coat: true, eyes: '#2a2420' },
  renan: { hair: '#2a2018', shirt: '#5a6a3a', trim: '#e2d9b8', pants: '#33302a', shoes: '#1c1410', shaggy: true },
  claudio: { hair: '#5a5560', shirt: '#4a4436', trim: '#c9a14a', pants: '#2c2a32', shoes: '#1c1410', skin: '#d6ad88', beard: true, coat: true },
  cida: { hair: '#b8b4bc', shirt: '#8a5a7a', trim: '#f2e3c6', pants: '#4f4a66', shoes: '#33232b', long: true, apron: true, skin: '#e0b894' },
  jonas: { hair: '#1f1a24', shirt: '#4f7d9a', trim: '#f2e3c6', pants: '#4a4150', shoes: '#2a1c24', skin: '#b98660' },
  alcides: { hair: '#8d8a94', shirt: '#7a6a52', trim: '#e9ecef', pants: '#3d3a4f', shoes: '#33232b', glasses: true },
  rute: { hair: '#8a3a2a', shirt: '#6a4a8a', trim: '#f2e3c6', pants: '#33324a', shoes: '#33232b', long: true, headphones: true },
  menino: { hair: '#17131d', shirt: '#f1f0ea', trim: '#2f4a7d', pants: '#2f4a7d', shoes: '#33232b', shaggy: true, skin: '#cfc4c4' },
  // Nobilis: casaco longo de vinho e ouro, cabelo preto comprido, pele muito pálida. Elegante, e é isso que assusta.
  nobilis: { hair: '#14101c', shirt: '#4a1f3d', trim: '#d4a84a', pants: '#171220', shoes: '#0d0a12', skin: '#e9dcd8', long: true, coat: true, scarf: true, eyes: '#c4a24a', mask: true },
};
export const FACINGS = ['down', 'up', 'left', 'right'];

// Personagem de 32x48 (charArt.js). step: 0 parado, 1 e 2 alternam as pernas; 3 é o piscar.
function character(scene, name, look, facing, frame) {
  paintGrid(scene, `${name}-${facing}-${frame}`, drawSprite(look, facing, frame));
}

function extras(scene) {
  canvas(scene, 'sunbeam', 32, 32, (r) => {
    for (let row = 0; row < 32; row++) {
      const left = Math.floor(row / 3);
      r(left, row, 32 - left, 1, 'rgba(255, 236, 170, 0.16)');
    }
  });
  canvas(scene, 'prompt', 20, 15, (r) => {
    r(1, 0, 18, 12, INK);
    r(0, 1, 20, 10, INK);
    r(1, 1, 18, 10, '#fff6e0');
    r(8, 12, 4, 1, INK);
    r(9, 13, 2, 1, INK);
  });
}

export function generateTextures(scene) {
  worldTextures(scene);
  extras(scene);
  aftermathTextures(scene, CHARACTERS);
  portraitTextures(scene);
  bustTextures(scene);
  battleTextures(scene);
  ambientTextures(scene);
  symbolTextures(scene);
  moodTextures(scene);
  titleTextures(scene);
  for (const [name, look] of Object.entries(CHARACTERS)) {
    for (const facing of FACINGS) {
      for (const step of [0, 1, 2, 3]) character(scene, name, look, facing, step);
    }
  }
}
