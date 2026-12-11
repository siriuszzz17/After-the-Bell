import { canvas, INK, SHADOW, WHITE, WOOD } from './pixels.js';

const METAL = { base: '#8d99a6', light: '#b8c2cd', dark: '#636d7a' };

export function schoolTextures(scene) {
  canvas(scene, 'floor-hall', 32, 32, (r) => {
    for (let ty = 0; ty < 2; ty++) {
      for (let tx = 0; tx < 2; tx++) {
        const [x, y] = [tx * 16, ty * 16];
        r(x, y, 16, 16, (tx + ty) % 2 ? '#b9c4b4' : '#d3d9c8');
        r(x, y + 15, 16, 1, '#9aa595');
        r(x + 15, y, 1, 16, '#9aa595');
        r(x + 2, y + 2, 5, 1, '#e6ebde');
        r(x + 9, y + 10, 2, 1, '#aab3a2');
      }
    }
  });
  canvas(scene, 'wallpaper-green', 16, 32, (r) => {
    r(0, 0, 16, 32, '#cfd8bf');
    r(0, 0, 16, 3, INK);
    r(0, 3, 16, 1, SHADOW);
    r(0, 20, 16, 11, '#6f9079'); // barrado pintado
    r(0, 20, 16, 1, '#a9c2ac');
    r(0, 31, 16, 1, INK);
  });

  const locker = (key, tone) =>
    canvas(scene, key, 16, 38, (r, box) => {
      r(1, 35, 15, 3, SHADOW);
      box(0, 0, 16, 36, tone);
      for (let y = 4; y < 12; y += 2) r(4, y, 8, 1, tone.dark);
      r(11, 18, 2, 5, '#f2c14e');
      r(1, 27, 14, 1, tone.dark);
    });
  locker('locker', { base: '#4f7cb8', light: '#7ea6da', dark: '#375a8c' });
  locker('locker-red', { base: '#b9564c', light: '#d4766a', dark: '#8a3b36' });

  canvas(scene, 'notice-board', 32, 20, (r, box) => {
    box(1, 0, 30, 20, WOOD);
    r(3, 2, 26, 16, '#c99a63');
    const papers = [[5, 4, '#fff6e0'], [13, 3, '#bfe0f0'], [21, 5, '#f6c9c4'], [9, 11, '#f7e6a0'], [18, 11, '#fff6e0']];
    for (const [x, y, color] of papers) {
      r(x, y, 6, 5, color);
      r(x + 1, y + 2, 4, 1, '#8d99a6');
      r(x + 2, y, 1, 1, '#c8504a');
    }
  });
  canvas(scene, 'trophy-case', 32, 36, (r, box) => {
    r(2, 33, 30, 3, SHADOW);
    box(0, 0, 32, 34, WOOD);
    r(2, 3, 28, 22, '#bfe0f0');
    r(2, 13, 28, 2, WOOD.dark);
    const cup = (x, y, color) => {
      r(x, y, 6, 4, color);
      r(x + 2, y + 4, 2, 3, color);
      r(x + 1, y + 7, 4, 2, INK);
      r(x + 1, y + 1, 1, 2, '#fff');
    };
    cup(5, 4, '#f2c14e');
    cup(19, 4, '#c9d1da');
    cup(12, 16, '#c8864a');
    r(15, 3, 1, 22, WHITE.base);
  });
  canvas(scene, 'hall-bench', 48, 20, (r, box) => {
    r(2, 17, 46, 3, SHADOW);
    for (const x of [4, 22, 41]) r(x, 9, 3, 10, METAL.dark);
    box(0, 5, 48, 7, WOOD);
  });

  canvas(scene, 'blackboard', 96, 24, (r, box) => {
    box(0, 0, 96, 22, WOOD);
    r(3, 3, 90, 16, '#2f5a48');
    // desenho de giz: sol, camadas da atmosfera e texto
    r(8, 6, 6, 6, '#f7e6a0');
    r(10, 4, 2, 10, '#f7e6a0');
    r(6, 8, 10, 2, '#f7e6a0');
    for (let i = 0; i < 3; i++) for (let x = 24 + i * 3; x < 52 - i * 3; x += 3) r(x, 14 - i * 4, 2, 1, '#cfe6dc');
    for (const [x, y, w] of [[60, 6, 24], [60, 10, 28], [60, 14, 16]]) {
      for (let i = 0; i < w; i += 4) r(x + i, y, 3, 1, '#e9f2ee');
    }
    r(4, 22, 88, 2, WOOD.dark);
    r(70, 21, 5, 1, '#fff');
  });
  canvas(scene, 'clock', 16, 18, (r, box) => {
    box(2, 3, 12, 12, WHITE);
    r(7, 5, 2, 5, INK);
    r(8, 8, 4, 2, INK);
  });
  canvas(scene, 'teacher-desk', 32, 28, (r, box) => {
    r(2, 25, 30, 3, SHADOW);
    box(0, 8, 32, 19, WOOD);
    box(2, 15, 28, 9, WOOD);
    box(0, 7, 32, 7, WOOD);
    box(4, 3, 9, 6, { base: '#4f7cb8', light: '#7ea6da', dark: '#375a8c' });
    box(5, 1, 8, 4, { base: '#b9564c', light: '#d4766a', dark: '#8a3b36' });
    r(22, 3, 5, 5, '#c8504a'); // maçã
    r(24, 1, 1, 2, '#3f7d5a');
  });
  // A carteira é dividida em tampo (atrás do aluno) e cadeira (na frente dele).
  canvas(scene, 'school-desk', 16, 22, (r, box) => {
    r(2, 19, 14, 3, SHADOW);
    r(2, 12, 2, 9, METAL.dark);
    r(12, 12, 2, 9, METAL.dark);
    box(0, 6, 16, 10, WOOD);
    r(3, 8, 7, 5, '#fff6e0');
    r(4, 10, 5, 1, '#8d99a6');
    r(11, 8, 1, 5, '#f2c14e');
  });
  canvas(scene, 'school-chair', 16, 14, (r, box) => {
    r(3, 11, 2, 3, METAL.dark);
    r(11, 11, 2, 3, METAL.dark);
    box(2, 2, 12, 9, { base: '#4f7cb8', light: '#7ea6da', dark: '#375a8c' });
  });
  canvas(scene, 'side-window', 16, 32, (r, box) => {
    r(0, 0, 16, 32, '#3b2a35');
    box(2, 1, 9, 30, WHITE);
    r(4, 3, 5, 26, '#8fcdf0');
    r(5, 5, 1, 9, '#e8f7fb');
    r(4, 15, 5, 2, WHITE.base);
    r(0, 0, 3, 32, WHITE.dark);
  });
  canvas(scene, 'sunbeam', 32, 32, (r) => {
    for (let row = 0; row < 32; row++) {
      const left = Math.floor(row / 3);
      r(left, row, 32 - left, 1, 'rgba(255, 236, 170, 0.16)');
    }
  });
}
