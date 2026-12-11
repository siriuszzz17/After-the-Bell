import { canvas, INK, noise, SHADOW, WHITE, WOOD } from './pixels.js';

// Texturas do capítulo 2: a praça, a torre do relógio e as casas dos amigos.
const STONE = { base: '#b9b2a6', light: '#d8d2c6', dark: '#8c857a' };
const BRASS = { base: '#c9a14a', light: '#f0d68a', dark: '#8a6a2a' };
const VIOLET = '#8a4fd0';

function blob(r, cx, cy, radius, color) {
  for (let y = -radius; y <= radius; y++) {
    const half = Math.round(Math.sqrt(radius * radius - y * y));
    r(cx - half, cy + y, half * 2, 1, color);
  }
}

function ground(scene) {
  canvas(scene, 'ground-p', 16, 16, (r) => {
    r(0, 0, 16, 16, '#a79f94');
    for (const [x, y, w, h] of [[0, 0, 7, 5], [8, 0, 8, 5], [0, 6, 5, 5], [6, 6, 6, 5], [13, 6, 3, 5], [0, 12, 8, 4], [9, 12, 7, 4]]) {
      r(x, y, w, h, '#bfb8ac');
      r(x, y, w, 1, '#d2ccc0');
      r(x, y + h - 1, w, 1, '#8c857a');
    }
    for (let i = 0; i < 5; i++) r(Math.floor(noise(i + 7) * 14), Math.floor(noise(i + 31) * 14), 1, 1, '#9a9288');
  });
}

function inside(scene) {
  // A cama onde a Vó Nina dorme: cabelo grisalho no travesseiro, colcha de retalhos.
  canvas(scene, 'bed-nina', 32, 52, (r, box) => {
    r(2, 48, 30, 4, SHADOW);
    box(0, 0, 31, 14, WOOD);
    box(1, 8, 29, 41, WHITE);
    box(6, 11, 19, 9, WHITE);
    box(11, 11, 10, 9, { base: '#e8c4a0', light: '#f2d6b8', dark: '#c9a07a' });
    r(11, 10, 10, 4, '#cfcad6');
    r(10, 12, 2, 6, '#cfcad6');
    r(20, 12, 2, 6, '#cfcad6');
    r(13, 16, 2, 1, INK);
    r(18, 16, 2, 1, INK);
    box(1, 22, 29, 24, { base: '#9a6a8f', light: '#c08ab4', dark: '#6e4a66' });
    const patches = ['#e2646b', '#f2c14e', '#5fa0a0', '#d9c6ef'];
    for (let y = 24; y < 44; y += 5) for (let x = 3; x < 27; x += 6) r(x, y, 5, 4, patches[(x + y) % 4]);
    r(2, 23, 27, 1, '#f2e3c6');
    box(0, 45, 31, 6, WOOD);
    r(26, 30, 2, 10, '#e2646b'); // a linha vermelha na mão
  });

  // Desenhos de criança presos na parede.
  canvas(scene, 'kid-drawings', 32, 20, (r) => {
    const sheet = (x, y, w, h, tone, draw) => {
      r(x, y, w, h, INK);
      r(x + 1, y + 1, w - 2, h - 2, tone);
      draw(x + 1, y + 1);
    };
    sheet(1, 2, 12, 14, '#fff6e0', (x, y) => {
      r(x + 2, y + 2, 4, 4, '#f2c14e');
      r(x + 1, y + 8, 9, 3, '#5fa05a');
    });
    sheet(15, 4, 14, 12, '#e9ecef', (x, y) => {
      r(x + 1, y + 6, 11, 3, '#4f7cb8');
      r(x + 5, y + 1, 3, 5, VIOLET);
      r(x + 6, y + 2, 1, 1, INK);
    });
    r(7, 1, 1, 2, '#e2646b');
    r(21, 3, 1, 2, '#e2646b');
  });
}

function squareThings(scene) {
  canvas(scene, 'fountain', 64, 48, (r, box) => {
    r(2, 44, 62, 4, SHADOW);
    box(0, 14, 64, 32, STONE);
    r(4, 18, 56, 22, '#4a6f8f');
    r(6, 20, 52, 4, '#6f9bbd');
    for (let x = 8; x < 54; x += 9) r(x, 28 + ((x / 9) % 2) * 3, 5, 1, '#9fc4dc');
    box(26, 6, 12, 32, STONE);
    box(22, 2, 20, 8, STONE);
    r(24, 3, 16, 3, '#6f9bbd');
    r(31, 0, 2, 4, '#9fc4dc');
  });

  canvas(scene, 'clock-tower', 64, 96, (r, box) => {
    r(6, 92, 54, 4, SHADOW);
    box(10, 22, 44, 72, STONE);
    for (let y = 30; y < 90; y += 8) for (let x = 12 + ((y / 8) % 2) * 4; x < 52; x += 8) r(x, y, 7, 1, STONE.dark);
    // telhado em pirâmide
    for (let row = 0; row < 18; row++) {
      const inset = 30 - row;
      r(32 - inset, 4 + row, inset * 2, 1, row % 3 ? '#5a5f7a' : '#767c9a');
    }
    r(22, 22, 20, 2, INK);
    r(31, 0, 2, 6, INK);
    // mostrador marcando sete e meia
    blob(r, 32, 40, 13, INK);
    blob(r, 32, 40, 12, '#f2e3c6');
    blob(r, 32, 40, 10, '#fff6e0');
    for (const [dx, dy] of [[0, -9], [9, 0], [0, 9], [-9, 0]]) r(32 + dx, 40 + dy, 1, 1, INK);
    r(32, 40, 1, 8, INK); // minutos: seis
    r(32, 40, 6, 1, INK); // hora: perto do sete
    r(31, 40, 3, 3, INK);
    r(38, 41, 1, 1, '#c8504a');
    for (const x of [16, 44]) {
      r(x, 58, 4, 12, INK);
      r(x + 1, 59, 2, 10, '#4a5a7a');
    }
    // a porta de madeira, na base
    box(24, 72, 16, 22, WOOD);
    r(26, 74, 5, 18, WOOD.dark);
    r(33, 74, 5, 18, WOOD.dark);
    r(35, 83, 2, 2, '#f2c14e');
  });

  canvas(scene, 'bakery', 96, 64, (r, box) => {
    r(3, 60, 93, 4, SHADOW);
    for (let row = 0; row < 5; row++) r(6 + row * 2, 4 + row * 4, 84 - row * 4, 4, row % 2 ? '#8a3b36' : '#b9564c');
    r(4, 24, 88, 3, INK);
    box(4, 26, 88, 34, { base: '#f0dcae', light: '#fbeec9', dark: '#d3bb87' });
    // toldo listrado
    for (let x = 6; x < 90; x += 8) {
      r(x, 28, 4, 9, '#fff6e0');
      r(x + 4, 28, 4, 9, '#c8504a');
    }
    r(6, 37, 84, 1, INK);
    // vitrine com pães
    box(10, 40, 30, 18, { base: '#8fcdf0', light: '#d8f1f6', dark: '#5f9cc4' });
    for (let i = 0; i < 4; i++) {
      blob(r, 16 + i * 6, 52, 3, '#c98a3a');
      r(14 + i * 6, 50, 3, 1, '#e6b160');
    }
    box(46, 38, 20, 22, WOOD);
    r(50, 42, 12, 14, '#f2e3c6');
    r(60, 49, 2, 2, '#f2c14e');
    box(72, 40, 16, 16, { base: '#8fcdf0', light: '#d8f1f6', dark: '#5f9cc4' });
    r(79, 40, 2, 16, WHITE.base);
  });

  canvas(scene, 'market-stall', 48, 36, (r, box) => {
    r(2, 32, 46, 4, SHADOW);
    for (const x of [2, 42]) r(x, 6, 3, 28, INK);
    for (let x = 0; x < 48; x += 8) {
      r(x, 2, 4, 9, '#fff6e0');
      r(x + 4, 2, 4, 9, '#2f8f86');
    }
    r(0, 11, 48, 1, INK);
    box(3, 20, 42, 13, WOOD);
    const fruit = ['#e2646b', '#f2c14e', '#7fbf5a', '#e2646b', '#f28a3a'];
    for (let i = 0; i < 9; i++) blob(r, 8 + i * 4, 20, 2, fruit[i % 5]);
  });

  canvas(scene, 'cat', 16, 16, (r) => {
    r(3, 13, 10, 3, SHADOW);
    blob(r, 8, 10, 5, INK);
    blob(r, 8, 10, 4, '#7e7d86');
    blob(r, 8, 5, 4, INK);
    blob(r, 8, 5, 3, '#8e8d97');
    r(4, 1, 2, 3, INK);
    r(10, 1, 2, 3, INK);
    r(5, 2, 1, 1, '#c9a0a0');
    r(10, 2, 1, 1, '#c9a0a0');
    r(6, 5, 1, 1, '#f2e66a');
    r(10, 5, 1, 1, '#f2e66a');
    r(8, 7, 1, 1, '#c9a0a0');
    r(12, 11, 3, 1, '#7e7d86');
    r(14, 9, 1, 3, '#7e7d86');
    r(5, 9, 1, 3, '#9a99a3');
  });
}

function towerThings(scene) {
  canvas(scene, 'gear', 32, 32, (r) => {
    blob(r, 16, 16, 14, INK);
    blob(r, 16, 16, 12, BRASS.dark);
    blob(r, 16, 16, 10, BRASS.base);
    blob(r, 15, 15, 4, BRASS.light);
    blob(r, 16, 16, 3, INK);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const [x, y] = [16 + Math.round(Math.cos(a) * 14), 16 + Math.round(Math.sin(a) * 14)];
      r(x - 2, y - 2, 4, 4, INK);
      r(x - 1, y - 1, 2, 2, BRASS.base);
    }
    for (const [dx, dy] of [[0, -6], [6, 0], [0, 6], [-6, 0]]) r(16 + dx - 1, 16 + dy - 1, 2, 2, INK);
  });

  // O pêndulo preso: uma crosta roxa cobre o disco. Depois de solto, só o latão.
  for (const [key, crust] of [['pendulum', true], ['pendulum-free', false]]) canvas(scene, key, 32, 64, (r) => {
    r(6, 60, 26, 4, SHADOW);
    r(14, 0, 4, 40, INK);
    r(15, 0, 2, 40, '#8a8f99');
    blob(r, 16, 46, 12, INK);
    blob(r, 16, 46, 11, BRASS.dark);
    blob(r, 16, 46, 9, BRASS.base);
    blob(r, 14, 43, 4, BRASS.light);
    if (crust) for (const [x, y, w, h] of [[6, 38, 5, 3], [18, 36, 6, 4], [10, 50, 4, 5], [20, 48, 5, 4], [14, 8, 4, 8]]) {
      r(x, y, w, h, VIOLET);
      r(x, y, w, 1, '#c58bff');
    }
  });

  canvas(scene, 'tower-bell', 32, 32, (r, box) => {
    r(10, 29, 16, 3, SHADOW);
    box(5, 1, 22, 4, WOOD);
    r(15, 5, 2, 4, INK);
    for (let row = 0; row < 18; row++) {
      const half = 5 + Math.round(row * 0.55) + (row > 14 ? 2 : 0);
      r(16 - half - 1, 8 + row, half * 2 + 2, 1, INK);
      r(16 - half, 8 + row, half * 2, 1, row % 4 ? '#7a5a34' : '#9a7444');
    }
    r(9, 26, 14, 2, INK);
    r(12, 12, 2, 10, '#c9a14a');
    r(14, 26, 4, 3, INK);
    r(15, 28, 2, 2, BRASS.base);
  });
}

// O telhado: a marca de sino queimada no concreto e o cristal ciano deixado em cima dela.
function roofThings(scene) {
  canvas(scene, 'bell-scorch', 32, 32, (r) => {
    for (let row = 0; row < 14; row++) {
      const half = 3 + Math.round(row * 0.55);
      r(8 - half, 6 + row, half * 2, 1, row % 5 ? '#26212c' : '#3a3342');
    }
    r(0, 20, 16, 2, '#26212c');
    r(6, 3, 4, 3, '#26212c');
    r(7, 22, 2, 3, '#26212c');
  });
  canvas(scene, 'crystal-cyan', 16, 16, (r) => {
    r(3, 13, 10, 3, SHADOW);
    for (let row = 0; row < 11; row++) {
      const half = row < 4 ? 1 + row : 5 - Math.floor((row - 4) / 3);
      r(8 - half - 1, 2 + row, half * 2 + 2, 1, INK);
      r(8 - half, 2 + row, half * 2, 1, row % 3 ? '#6fd6e8' : '#a8f0fa');
    }
    r(6, 4, 2, 5, '#e6fcff');
    r(10, 7, 1, 4, '#3a9db0');
  });
}

export function chapterTextures(scene) {
  roofThings(scene);
  ground(scene);
  inside(scene);
  squareThings(scene);
  towerThings(scene);
}
