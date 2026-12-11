import { canvas, INK, noise, SHADOW, WOOD } from './pixels.js';

const COUCH = { base: '#4f7d8a', light: '#76a3b0', dark: '#35596a' };
const SKIN = { base: '#f0c09a', light: '#f8d3b3', dark: '#d79f7a' };
const PILLOW = { base: '#f2e3c6', light: '#fff6e0', dark: '#cdb98f' };

function couch(r, box) {
  r(2, 27, 46, 3, SHADOW);
  r(3, 25, 3, 4, WOOD.dark);
  r(42, 25, 3, 4, WOOD.dark);
  box(2, 2, 44, 14, COUCH); // encosto
  box(0, 10, 7, 16, COUCH); // braços
  box(41, 10, 7, 16, COUCH);
  box(6, 14, 36, 11, COUCH); // assento
  r(23, 15, 1, 9, COUCH.dark);
  r(10, 5, 10, 1, COUCH.light);
  r(28, 5, 10, 1, COUCH.light);
}

function sofa(scene) {
  canvas(scene, 'sofa', 48, 30, couch);
  // A mãe deitada, de cabeça no braço esquerdo, coberta pela manta xadrez.
  canvas(scene, 'sofa-mom', 48, 30, (r, box) => {
    couch(r, box);
    box(8, 11, 10, 7, PILLOW);
    box(9, 9, 8, 8, SKIN);
    r(9, 9, 8, 3, '#7a3b2a');
    r(9, 9, 2, 8, '#7a3b2a');
    r(13, 14, 2, 1, INK);
    box(15, 12, 27, 12, { base: '#d98c4a', light: '#f0b070', dark: '#a8662f' });
    for (let x = 18; x < 40; x += 5) r(x, 13, 1, 10, '#b9702f');
    for (let y = 15; y < 23; y += 4) r(16, y, 25, 1, '#b9702f');
    r(10, 19, 5, 3, SKIN.base); // mão sobre a manta
  });
}

function tvBase(scene, key, screen) {
  canvas(scene, key, 32, 28, (r, box) => {
    r(2, 25, 30, 3, SHADOW);
    box(1, 15, 30, 11, WOOD);
    r(13, 20, 6, 1, '#f2c14e');
    box(6, 1, 20, 16, { base: '#454050', light: '#6b6475', dark: INK });
    r(8, 3, 16, 12, '#26303a');
    screen(r);
    r(10, 0, 1, 2, INK);
    r(21, 0, 1, 2, INK);
  });
}

function television(scene) {
  tvBase(scene, 'tv', (r) => {
    r(9, 4, 5, 2, '#3f4f5c');
    r(18, 11, 4, 1, '#3f4f5c');
  });
  // Chuvisco: pontos claros e escuros espalhados, sempre iguais.
  tvBase(scene, 'tv-static', (r) => {
    r(8, 3, 16, 12, '#8d99a6');
    for (let i = 0; i < 46; i++) {
      r(8 + Math.floor(noise(i) * 15), 3 + Math.floor(noise(i + 60) * 11), 2, 1, i % 2 ? '#e9ecef' : '#454050');
    }
  });
}

function decor(scene) {
  canvas(scene, 'family-photo', 16, 20, (r, box) => {
    box(2, 3, 12, 15, WOOD);
    r(4, 5, 8, 11, PILLOW.base);
    r(4, 12, 8, 4, '#8fcdf0');
    r(4, 15, 8, 1, '#e0bd72');
    for (const [x, h, shirt] of [[5, 5, '#d95d5d'], [7, 4, '#4f7cb8'], [9, 5, '#3f7d5a']]) {
      r(x, 12 - h, 2, 2, SKIN.base);
      r(x, 14 - h, 2, h - 1, shirt);
    }
  });
  canvas(scene, 'floor-lamp', 16, 40, (r, box) => {
    r(3, 37, 11, 3, SHADOW);
    r(5, 35, 6, 3, INK);
    r(6, 35, 4, 2, '#8d99a6');
    r(7, 12, 2, 23, '#8d99a6');
    box(3, 3, 10, 10, { base: '#f2c14e', light: '#fbe08a', dark: '#c99a2e' });
  });
}

function sleepingBags(scene) {
  const bag = (key, tone) =>
    canvas(scene, key, 32, 16, (r, box) => {
      r(2, 13, 29, 3, SHADOW);
      box(1, 3, 30, 11, tone);
      box(2, 4, 8, 9, PILLOW);
      r(12, 4, 1, 9, tone.dark);
      r(14, 8, 16, 1, tone.dark);
    });
  bag('sleeping-bag-a', { base: '#d98c4a', light: '#f0b070', dark: '#a8662f' });
  bag('sleeping-bag-b', { base: '#2f8f86', light: '#5cc0b5', dark: '#1f655f' });
  bag('sleeping-bag-c', { base: '#4f7cb8', light: '#7ea6da', dark: '#375a8c' });
}

export function homeTextures(scene) {
  sofa(scene);
  television(scene);
  decor(scene);
  sleepingBags(scene);
}
