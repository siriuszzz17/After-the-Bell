import { canvas } from './pixels.js';

// Símbolos da história, em 16x16. Cada um vem de um ponto do mundo:
//   sym-sino   o sinal da escola, rachado pela fenda (o nome do jogo; marca o salvamento)
//   sym-fenda  a rachadura no céu
//   sym-icor   a gota de Ícor, a energia das sombras
//   sym-eco    um Eco da Fenda, a pedra com uma memória
//   sym-selo   o selo que existia atrás da fenda
const GOLD = { base: '#f2c14e', light: '#ffe9a8', dark: '#b8862b' };
const VIOLET = { base: '#9a5cf0', light: '#e7ccff', dark: '#5a2fa0' };
const VOID = '#0b0612';
const DEEP = '#1a0f2e';

// Desenha uma forma dada por linhas [y, x0, x1], com contorno escuro, luz à esquerda e sombra à direita.
function shape(r, rows, tone) {
  rows.forEach(([y, a, b], i) => {
    r(a - 1, y, b - a + 3, 1, VOID);
    if (i === 0) r(a, y - 1, b - a + 1, 1, VOID);
    if (i === rows.length - 1) r(a, y + 1, b - a + 1, 1, VOID);
  });
  for (const [y, a, b] of rows) {
    r(a, y, b - a + 1, 1, tone.base);
    r(a, y, 1, 1, tone.light);
    r(b, y, 1, 1, tone.dark);
  }
}

export function symbolTextures(scene) {
  canvas(scene, 'sym-sino', 16, 16, (r) => {
    r(6, 0, 4, 1, VOID);
    r(7, 1, 2, 1, GOLD.base);
    shape(r, [
      [2, 6, 9], [3, 5, 10], [4, 4, 11], [5, 4, 11], [6, 4, 11],
      [7, 3, 12], [8, 3, 12], [9, 3, 12], [10, 2, 13], [11, 1, 14], [12, 1, 14],
    ], GOLD);
    r(5, 3, 1, 5, GOLD.light); // brilho no ombro
    // a fenda corta o sino de cima a baixo
    for (const [x, y, h] of [[8, 2, 2], [7, 4, 2], [8, 6, 2], [7, 8, 2], [8, 10, 2], [7, 12, 1]]) {
      r(x, y, 1, h, VIOLET.base);
    }
    r(8, 4, 1, 1, VIOLET.light);
    r(7, 9, 1, 1, VIOLET.light);
    r(6, 13, 4, 2, VOID);
    r(7, 13, 2, 1, GOLD.dark);
  });

  canvas(scene, 'sym-fenda', 16, 16, (r) => {
    const path = [[8, 0], [7, 2], [9, 4], [6, 6], [9, 8], [7, 10], [9, 12], [8, 14]];
    path.forEach(([x, y], i) => {
      const next = path[i + 1] ?? [x, 16];
      const [top, bottom] = [y, next[1]];
      r(x - 2, top, 5, bottom - top, VOID);
    });
    path.forEach(([x, y], i) => {
      const next = path[i + 1] ?? [x, 16];
      r(x - 1, y, 3, next[1] - y, DEEP);
      r(x, y, 1, next[1] - y, VIOLET.base);
    });
    r(8, 5, 1, 1, VIOLET.light);
    r(8, 9, 1, 1, VIOLET.light);
  });

  canvas(scene, 'sym-icor', 16, 16, (r) => {
    shape(r, [
      [1, 7, 8], [2, 7, 8], [3, 6, 9], [4, 6, 9], [5, 5, 10], [6, 4, 11], [7, 4, 11],
      [8, 3, 12], [9, 3, 12], [10, 3, 12], [11, 4, 11], [12, 4, 11], [13, 5, 10], [14, 6, 9],
    ], VIOLET);
    r(5, 8, 2, 3, VIOLET.light);
    r(5, 8, 1, 1, '#ffffff');
  });

  canvas(scene, 'sym-eco', 16, 16, (r) => {
    shape(r, [
      [1, 7, 8], [2, 6, 9], [3, 5, 10], [4, 5, 10], [5, 4, 11], [6, 4, 11], [7, 4, 11],
      [8, 4, 11], [9, 4, 11], [10, 5, 10], [11, 5, 10], [12, 6, 9], [13, 7, 8],
    ], { base: '#4a3a66', light: '#7b66a3', dark: '#2a1c44' });
    for (const [x, y] of [[8, 3], [8, 4], [7, 5], [7, 6], [8, 7], [8, 8], [7, 9], [8, 10]]) r(x, y, 1, 1, VIOLET.base);
    r(8, 4, 1, 1, VIOLET.light);
    r(7, 8, 1, 1, VIOLET.light);
  });

  canvas(scene, 'sym-selo', 16, 16, (r) => {
    const ring = [[0, 5, 10], [1, 3, 12], [2, 2, 13], [3, 1, 14], ...Array.from({ length: 8 }, (_, i) => [4 + i, 0, 15]), [12, 1, 14], [13, 2, 13], [14, 3, 12], [15, 5, 10]];
    shape(r, ring, GOLD);
    const hole = [[3, 5, 10], [4, 3, 12], [5, 3, 12], [6, 3, 12], [7, 3, 12], [8, 3, 12], [9, 3, 12], [10, 3, 12], [11, 3, 12], [12, 5, 10]];
    for (const [y, a, b] of hole) r(a, y, b - a + 1, 1, DEEP);
    // um selo que já foi rompido: a fenda atravessa o meio
    for (const [x, y] of [[8, 3], [7, 4], [8, 5], [7, 6], [8, 7], [7, 8], [8, 9], [7, 10], [8, 11]]) r(x, y, 1, 1, VIOLET.base);
    r(8, 5, 1, 1, VIOLET.light);
    r(7, 8, 1, 1, VIOLET.light);
  });
}
