// Pixel art gerada por código. Tudo é desenhado numa grade de 16 px por tile e
// ampliado 2x, então cada "pixel" da arte vale 2x2 pixels do jogo.
export const SCALE = 2;
export const SHADOW = 'rgba(30, 18, 24, 0.28)';
export const INK = '#2a1c24';

export const WOOD = { base: '#a86f45', light: '#c48b5a', dark: '#7c4c33' };
export const WHITE = { base: '#e9ecef', light: '#ffffff', dark: '#b9c2cc' };

export function canvas(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, w * SCALE, h * SCALE);
  const ctx = texture.getContext();
  const r = (x, y, width, height, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x * SCALE, y * SCALE, width * SCALE, height * SCALE);
  };
  // Bloco com contorno, luz em cima e sombra embaixo.
  const box = (x, y, width, height, tone) => {
    r(x, y, width, height, INK);
    r(x + 1, y + 1, width - 2, height - 2, tone.base);
    r(x + 1, y + 1, width - 2, 1, tone.light);
    r(x + 1, y + height - 2, width - 2, 1, tone.dark);
  };
  draw(r, box);
  texture.refresh();
}

// Ruído determinístico: a textura sai igual a cada execução.
export const noise = (n) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;

// Pinta uma grade de charArt.js num canvas do mesmo tamanho em pixels (cada célula vale 1 pixel da textura).
export function paintGrid(scene, key, grid) {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, grid.w, grid.h);
  const ctx = texture.getContext();
  grid.cells.forEach((color, i) => {
    if (!color) return;
    ctx.fillStyle = color;
    ctx.fillRect(i % grid.w, Math.floor(i / grid.w), 1, 1);
  });
  texture.refresh();
}
