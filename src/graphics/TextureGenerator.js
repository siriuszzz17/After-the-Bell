import { ambientTextures } from './ambientTextures.js';
import { symbolTextures } from './symbolArt.js';
import { aftermathTextures } from './aftermathTextures.js';
import { homeTextures } from './homeTextures.js';
import { outdoorTextures } from './outdoorTextures.js';
import { battleTextures } from './battleArt.js';
import { bustTextures } from './bustArt.js';
import { portraitTextures } from './portraitArt.js';
import { wildsTextures } from './wildsTextures.js';
import { canvas, INK, SHADOW, WHITE, WOOD, noise } from './pixels.js';
import { schoolTextures } from './schoolTextures.js';

export const CHARACTERS = {
  'hero-pajama': { hair: '#4a2f27', shirt: '#7fa8d8', trim: '#b9d2f0', pants: '#6f96c6', shoes: '#e7b48c' },
  'hero-uniform': { hair: '#4a2f27', shirt: '#f1f0ea', trim: '#2f4a7d', pants: '#2f4a7d', shoes: '#33232b' },
  mom: { hair: '#7a3b2a', shirt: '#c65f5f', trim: '#f2e3c6', pants: '#4f4a66', shoes: '#33232b', long: true, apron: true },
  teacher: { hair: '#3b3340', shirt: '#4f7d6a', trim: '#e9ecef', pants: '#3d3a4f', shoes: '#33232b', long: true },
  'mate-a': { hair: '#1f1a24', shirt: '#f1f0ea', trim: '#2f4a7d', pants: '#2f4a7d', shoes: '#33232b' },
  'mate-b': { hair: '#b9662f', shirt: '#f1f0ea', trim: '#2f4a7d', pants: '#2f4a7d', shoes: '#33232b', long: true },
  'mate-c': { hair: '#6b4a2f', shirt: '#d98c4a', trim: '#2f4a7d', pants: '#2f4a7d', shoes: '#33232b' },
  zack: { hair: '#c9482f', shirt: '#33324a', trim: '#f2994a', pants: '#51607a', shoes: '#e9ecef', spiky: true },
  // Núcleo Puro: cabelo branco e olhos vermelhos.
  'hero-pure': { hair: '#f1f1f6', shirt: '#f1f0ea', trim: '#2f4a7d', pants: '#2f4a7d', shoes: '#33232b', eyes: '#d62a3a' },
  // O velho sem nome: metade do rosto e um dos olhos tomados por veias roxas.
  elder: { hair: '#c9c5d0', shirt: '#6b5a4a', trim: '#a89a85', pants: '#4a4150', shoes: '#2a1c24', skin: '#d9b99c', veins: true, beard: true },
  // A sombra interior: o protagonista em silhueta, com os olhos acesos.
  shade: { hair: '#120a1e', shirt: '#1b1030', trim: '#5b2a8c', pants: '#120a1e', shoes: '#0b0612', skin: '#1c1230', eyes: '#e7ccff' },
  emy: { hair: '#2b2147', shirt: '#2f8f86', trim: '#f2e3c6', pants: '#33324a', shoes: '#c65f5f', pony: true },
};
export const FACINGS = ['down', 'up', 'left', 'right'];

function floors(scene) {
  canvas(scene, 'floor-wood', 32, 32, (r) => {
    r(0, 0, 32, 32, '#b97f52');
    for (let row = 0; row < 8; row++) {
      const y = row * 4;
      r(0, y, 32, 4, ['#b97f52', '#b0764b', '#bf875a'][row % 3]);
      r(0, y + 3, 32, 1, '#8a573a');
      r((row * 11 + 5) % 32, y, 1, 3, '#8a573a');
      for (let i = 0; i < 3; i++) {
        r(Math.floor(noise(row * 7 + i) * 28), y + 1 + (i % 2), 3, 1, '#c99366');
      }
    }
  });
  canvas(scene, 'floor-tile', 32, 32, (r) => {
    for (let ty = 0; ty < 4; ty++) {
      for (let tx = 0; tx < 4; tx++) {
        const [x, y] = [tx * 8, ty * 8];
        r(x, y, 8, 8, (tx + ty) % 2 ? '#d9d3c4' : '#ece7d9');
        r(x, y + 7, 8, 1, '#b3ab9a');
        r(x + 7, y, 1, 8, '#b3ab9a');
        r(x + 1, y + 1, 2, 1, '#fbf8ef');
      }
    }
  });
}

function walls(scene) {
  const paint = (key, base, stripe, accent) =>
    canvas(scene, key, 16, 32, (r) => {
      r(0, 0, 16, 32, base);
      for (let x = 0; x < 16; x += 8) r(x, 0, 3, 24, stripe);
      for (let y = 4; y < 22; y += 8) {
        r(5, y, 1, 1, accent);
        r(13, y + 4, 1, 1, accent);
      }
      r(0, 0, 16, 3, INK);
      r(0, 3, 16, 1, SHADOW);
      r(0, 24, 16, 7, WOOD.base); // rodapé de madeira
      r(0, 24, 16, 1, WOOD.light);
      r(7, 25, 1, 6, WOOD.dark);
      r(0, 31, 16, 1, INK);
    });
  paint('wallpaper-blue', '#8ea4c0', '#839ab7', '#c4d3e6');
  paint('wallpaper-yellow', '#e0bd72', '#d6b066', '#f4dfa8');

  canvas(scene, 'door-top', 16, 32, (r, box) => {
    r(0, 0, 16, 32, INK);
    box(1, 3, 14, 29, WOOD);
    r(3, 6, 10, 10, WOOD.dark);
    r(4, 7, 8, 8, WOOD.base);
    r(3, 19, 10, 10, WOOD.dark);
    r(4, 20, 8, 8, WOOD.base);
    r(11, 17, 2, 2, '#f2c14e');
  });
  canvas(scene, 'door-bottom', 16, 16, (r) => {
    r(0, 0, 16, 16, '#17101a');
    r(1, 0, 14, 9, '#5a3a2b'); // capacho de saída
    r(2, 1, 12, 7, '#a9784f');
    for (let x = 3; x < 13; x += 2) r(x, 2, 1, 5, '#8b5f3f');
  });
}

// Móveis: largura = tiles * 16; a altura pode passar do tile ocupado (para cima).
function furniture(scene) {
  canvas(scene, 'bed', 32, 52, (r, box) => {
    r(2, 48, 30, 4, SHADOW);
    box(0, 0, 31, 14, WOOD);
    box(1, 8, 29, 41, WHITE);
    box(6, 11, 19, 9, WHITE);
    box(1, 22, 29, 24, { base: '#4f7cb8', light: '#7ea6da', dark: '#375a8c' });
    r(2, 23, 27, 4, '#dfe9f6');
    for (let y = 31; y < 43; y += 6) for (let x = 5; x < 27; x += 7) r(x, y, 2, 2, '#7ea6da');
    box(0, 45, 31, 6, WOOD);
  });
  canvas(scene, 'wardrobe', 32, 36, (r, box) => {
    r(2, 33, 30, 3, SHADOW);
    box(0, 0, 31, 34, WOOD);
    box(1, 3, 15, 24, WOOD);
    box(15, 3, 15, 24, WOOD);
    r(13, 13, 1, 5, '#f2c14e');
    r(17, 13, 1, 5, '#f2c14e');
    box(1, 27, 29, 6, WOOD);
    r(13, 29, 5, 1, '#f2c14e');
  });
  canvas(scene, 'mirror', 16, 36, (r, box) => {
    r(3, 33, 12, 3, SHADOW);
    box(2, 1, 12, 30, WOOD);
    r(4, 3, 8, 26, '#9fd0df');
    r(5, 4, 2, 12, '#d8f1f6');
    r(8, 6, 1, 8, '#d8f1f6');
    r(3, 31, 2, 4, INK);
    r(11, 31, 2, 4, INK);
  });
  canvas(scene, 'desk', 32, 30, (r, box) => {
    r(2, 27, 30, 3, SHADOW);
    r(2, 16, 3, 13, WOOD.dark);
    r(26, 16, 3, 13, WOOD.dark);
    box(0, 11, 31, 9, WOOD);
    box(4, 8, 11, 6, WHITE);
    for (let y = 10; y < 13; y++) r(6, y, 7, 1, y % 2 ? '#b9c2cc' : '#fff');
    r(23, 4, 6, 4, '#d95d5d'); // luminária
    r(25, 8, 2, 6, INK);
    r(22, 13, 8, 2, INK);
    r(17, 10, 4, 3, '#3f7d5a');
  });
  canvas(scene, 'shelf', 32, 28, (r, box) => {
    r(2, 25, 30, 3, SHADOW);
    box(0, 2, 31, 24, WOOD);
    const spines = ['#d95d5d', '#4f7cb8', '#3f7d5a', '#f2c14e', '#8a5fa8'];
    for (const y of [4, 14]) {
      r(2, y, 27, 8, '#4a2c22');
      for (let x = 3, i = y; x < 27; x += 3, i++) r(x, y + 1 + (i % 2), 2, 7 - (i % 2), spines[i % 5]);
    }
  });
  canvas(scene, 'plant', 16, 28, (r, box) => {
    r(3, 25, 12, 3, SHADOW);
    box(4, 18, 9, 9, { base: '#c2673f', light: '#e08a5c', dark: '#93492c' });
    const leaf = (x, y, w, h) => {
      r(x, y, w, h, '#2f6b3f');
      r(x + 1, y, w - 2, 2, '#58a05a');
    };
    leaf(5, 3, 6, 15);
    leaf(1, 8, 5, 8);
    leaf(10, 6, 5, 10);
    leaf(4, 13, 9, 6);
  });
  canvas(scene, 'window', 32, 20, (r, box) => {
    box(1, 0, 30, 19, WHITE);
    r(3, 2, 26, 15, '#8fcdf0');
    r(3, 11, 26, 6, '#c9e8f8');
    r(6, 5, 8, 2, '#fff');
    r(19, 8, 7, 2, '#fff');
    r(15, 2, 2, 15, WHITE.base);
    r(0, 18, 32, 2, WOOD.light);
    r(3, 2, 3, 15, '#d9786b'); // cortinas
    r(26, 2, 3, 15, '#d9786b');
  });
  canvas(scene, 'poster', 16, 20, (r, box) => {
    box(2, 3, 12, 16, { base: '#2f3560', light: '#444b80', dark: '#222646' });
    r(5, 7, 5, 5, '#f2c14e');
    r(4, 8, 7, 3, '#f2c14e');
    r(4, 15, 8, 1, '#e9ecef');
  });
  const rug = (key, w, h, base, edge, mark) =>
    canvas(scene, key, w, h, (r) => {
      r(1, 1, w - 2, h - 2, edge);
      r(3, 3, w - 6, h - 6, base);
      for (let x = 7; x < w - 7; x += 8) for (let y = 6; y < h - 6; y += 8) r(x, y, 2, 2, mark);
    });
  rug('rug-blue', 64, 32, '#5873a6', '#394e7a', '#c4d3e6');
  rug('doormat', 16, 16, '#a9784f', '#5a3a2b', '#d9ae7f');

  const cabinet = (r, box, w) => {
    r(1, 25, w, 3, SHADOW);
    box(0, 6, w, 20, WOOD);
    for (let x = 1; x + 14 <= w; x += 15) {
      box(x, 14, 15, 11, WOOD);
      r(x + 6, 17, 3, 1, '#f2c14e');
    }
    box(0, 6, w, 7, WHITE);
  };
  canvas(scene, 'counter', 16, 28, (r, box) => cabinet(r, box, 16));
  canvas(scene, 'counter-wide', 32, 28, (r, box) => {
    cabinet(r, box, 32);
    r(5, 3, 6, 6, '#d95d5d'); // potes
    r(6, 2, 4, 1, INK);
    r(15, 5, 5, 4, '#f2e3c6');
    box(22, 4, 8, 6, WOOD);
  });
  canvas(scene, 'sink', 32, 28, (r, box) => {
    cabinet(r, box, 32);
    r(8, 7, 16, 5, WHITE.dark);
    r(9, 8, 14, 3, '#8fcdf0');
    r(15, 1, 2, 7, '#8d99a6');
    r(15, 1, 5, 2, '#8d99a6');
  });
  canvas(scene, 'stove', 16, 28, (r, box) => {
    r(1, 25, 15, 3, SHADOW);
    box(0, 6, 16, 20, WHITE);
    r(1, 7, 14, 6, '#454050');
    r(2, 8, 5, 4, INK);
    r(9, 8, 5, 4, INK);
    r(8, 5, 8, 4, '#6b6475'); // frigideira
    r(10, 6, 4, 2, '#f2c14e');
    box(2, 16, 12, 8, { base: '#454050', light: '#6b6475', dark: INK });
  });
  canvas(scene, 'fridge', 16, 40, (r, box) => {
    r(1, 37, 15, 3, SHADOW);
    box(0, 0, 16, 38, WHITE);
    r(1, 13, 14, 1, WHITE.dark);
    r(12, 5, 1, 6, '#6b6475');
    r(12, 17, 1, 9, '#6b6475');
    r(3, 18, 6, 6, '#f2e3c6');
    r(5, 17, 2, 2, '#d95d5d');
  });
  canvas(scene, 'table', 48, 36, (r, box) => {
    r(3, 32, 45, 4, SHADOW);
    r(3, 24, 4, 10, WOOD.dark);
    r(41, 24, 4, 10, WOOD.dark);
    box(0, 4, 48, 27, WOOD);
    box(9, 8, 30, 18, { base: '#f2e3c6', light: '#fff6e0', dark: '#cdb98f' });
    box(13, 12, 10, 8, WHITE); // pratos com pão
    r(15, 14, 6, 4, '#d99a4e');
    box(28, 11, 6, 7, { base: '#d95d5d', light: '#f08a8a', dark: '#a23f3f' });
    r(29, 12, 4, 2, '#5a3a2b');
    r(34, 13, 2, 3, '#a23f3f');
  });
  const chair = (key, backX) =>
    canvas(scene, key, 16, 26, (r, box) => {
      r(3, 23, 11, 3, SHADOW);
      r(3, 18, 2, 7, WOOD.dark);
      r(11, 18, 2, 7, WOOD.dark);
      box(2, 13, 12, 7, WOOD);
      box(backX, 2, 4, 14, WOOD);
    });
  chair('chair-left', 2);
  chair('chair-right', 10);
}

// Personagem de 16x24. step: 0 parado, 1 e 2 alternam as pernas.
function character(scene, name, look, facing, step) {
  const key = `${name}-${facing}-${step}`;
  const side = facing === 'left' || facing === 'right';
  const flip = facing === 'right';
  canvas(scene, key, 16, 24, (draw) => {
    // A direita é o espelho da esquerda.
    const r = (x, y, w, h, color) => draw(flip ? 16 - x - w : x, y, w, h, color);
    const skin = look.skin ?? '#f0c09a';
    const eyes = look.eyes ?? INK;
    const bob = step ? 1 : 0;
    r(3, 21, 10, 3, SHADOW);

    // pernas
    const left = step === 1 ? -1 : 0;
    const right = step === 2 ? -1 : 0;
    for (const [x, lift] of side ? [[5, left], [8, right]] : [[4, left], [9, right]]) {
      r(x, 17, 3, 5 + lift, INK);
      r(x, 17, 3, 3 + lift, look.pants);
      r(x, 20 + lift, 3, 2, look.shoes);
    }

    // tronco
    const tx = side ? 5 : 3;
    const tw = side ? 6 : 10;
    r(tx - 1, 11 + bob, tw + 2, 7, INK);
    r(tx, 11 + bob, tw, 6, look.shirt);
    r(tx, 16 + bob, tw, 1, look.trim);
    if (facing === 'down') r(7, 11 + bob, 2, 3, look.trim);
    if (look.apron && facing !== 'up') r(side ? 5 : 5, 12 + bob, side ? 2 : 6, 6, look.trim);
    // braços
    for (const x of side ? [7] : [2, 12]) {
      r(x, 12 + bob, 2, 4, look.shirt);
      r(x, 16 + bob, 2, 2, skin);
    }

    // cabeça
    r(3, 1 + bob, 10, 11, INK);
    r(4, 2 + bob, 8, 9, skin);
    r(4, 1 + bob, 8, 3, look.hair);
    r(3, 2 + bob, 1, 5, look.hair);
    r(12, 2 + bob, 1, 5, look.hair);
    if (facing === 'down') {
      r(4, 4 + bob, 3, 1, look.hair);
      r(10, 4 + bob, 2, 1, look.hair);
      r(5, 6 + bob, 2, 2, eyes);
      r(9, 6 + bob, 2, 2, eyes);
      r(7, 9 + bob, 2, 1, look.skin && !look.beard ? skin : '#b9705f');
    } else if (facing === 'up') {
      r(4, 2 + bob, 8, 8, look.hair);
      r(6, 3 + bob, 3, 1, 'rgba(255,255,255,0.18)');
    } else {
      r(8, 3 + bob, 4, 6, look.hair); // nuca
      r(5, 6 + bob, 2, 2, eyes);
      r(3, 8 + bob, 1, 1, skin); // nariz
    }
    if (look.beard) {
      r(5, 9 + bob, 6, 2, look.hair);
      if (facing === 'down') r(7, 9 + bob, 2, 1, INK);
    }
    if (look.veins && facing !== 'up') {
      // metade do rosto e um olho tomados pela corrupção
      const [vx, ex] = facing === 'down' ? [4, 5] : [4, 5];
      for (const [x, y] of [[vx, 3], [vx + 1, 4], [vx, 5], [vx + 1, 7], [vx, 8], [vx + 2, 3], [vx + 2, 6]]) r(x, y + bob, 1, 1, '#8a4fd0');
      r(ex, 6 + bob, 2, 2, '#c58bff');
    }
    if (look.spiky) {
      for (const x of [4, 7, 10]) r(x, bob, 2, 1, look.hair);
      r(3, 1 + bob, 1, 1, look.hair);
      r(12, 1 + bob, 1, 1, look.hair);
    }
    if (look.pony) {
      // rabo de cavalo preso por uma fita amarela
      if (facing === 'up') {
        r(6, 8 + bob, 4, 7, look.hair);
        r(6, 8 + bob, 4, 1, '#f2c14e');
      } else {
        r(side ? 12 : 13, 3 + bob, 3, 9, look.hair);
        r(side ? 12 : 13, 4 + bob, 2, 1, '#f2c14e');
      }
    }
    if (look.long) {
      if (facing === 'up') r(3, 8 + bob, 10, 6, look.hair);
      else if (side) r(9, 8 + bob, 4, 6, look.hair);
      else {
        r(2, 5 + bob, 2, 9, look.hair);
        r(12, 5 + bob, 2, 9, look.hair);
      }
    }
  });
}

function extras(scene) {
  // Protagonista dormindo: cabeça no travesseiro e o cobertor subindo.
  canvas(scene, 'sleeper', 32, 52, (r, box) => {
    box(11, 11, 10, 9, { base: '#f0c09a', light: '#f8d3b3', dark: '#d79f7a' });
    r(11, 10, 10, 4, '#4a2f27');
    r(13, 16, 2, 1, INK);
    r(18, 16, 2, 1, INK);
    box(2, 19, 27, 26, { base: '#4f7cb8', light: '#7ea6da', dark: '#375a8c' });
    r(3, 20, 25, 3, '#dfe9f6');
    r(8, 27, 15, 15, '#5b88c4');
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
  floors(scene);
  walls(scene);
  furniture(scene);
  extras(scene);
  outdoorTextures(scene);
  schoolTextures(scene);
  homeTextures(scene);
  aftermathTextures(scene, CHARACTERS);
  wildsTextures(scene);
  portraitTextures(scene);
  bustTextures(scene);
  battleTextures(scene);
  ambientTextures(scene);
  symbolTextures(scene);
  for (const [name, look] of Object.entries(CHARACTERS)) {
    for (const facing of FACINGS) {
      for (const step of [0, 1, 2]) character(scene, name, look, facing, step);
    }
  }
}
