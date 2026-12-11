import { canvas, INK, noise, SHADOW, WHITE, WOOD } from './pixels.js';

const GLASS = { base: '#8fcdf0', light: '#d8f1f6', dark: '#5f9cc4' };
const LEAF = { dark: '#25593a', base: '#38804a', light: '#63ab58' };

function grounds(scene) {
  const speckle = (r, size, count, colors, seed) => {
    for (let i = 0; i < count; i++) {
      const x = Math.floor(noise(seed + i) * (size - 1));
      const y = Math.floor(noise(seed + i + 91) * (size - 2));
      r(x, y, 1, 1 + (i % 2), colors[i % colors.length]);
    }
  };
  canvas(scene, 'ground-g', 16, 16, (r) => {
    r(0, 0, 16, 16, '#5f9a48');
    speckle(r, 16, 22, ['#518a3e', '#74ad55', '#518a3e'], 3);
  });
  canvas(scene, 'ground-s', 16, 16, (r) => {
    r(0, 0, 16, 16, '#c3bdb4');
    speckle(r, 16, 8, ['#b1aaa0', '#d4cfc6'], 11);
    r(0, 15, 16, 1, '#9b948b');
    r(15, 0, 1, 16, '#9b948b');
  });
  const asphalt = (r) => {
    r(0, 0, 16, 16, '#55535f');
    speckle(r, 16, 18, ['#494753', '#64616d'], 29);
  };
  canvas(scene, 'ground-a', 16, 16, asphalt);
  canvas(scene, 'ground-r', 16, 16, asphalt);
  canvas(scene, 'ground-z', 16, 16, (r) => {
    asphalt(r);
    for (const x of [1, 9]) r(x, 0, 5, 16, '#e4e2dc');
    speckle(r, 16, 5, ['#c9c6bf'], 47);
  });
  canvas(scene, 'path', 16, 16, (r) => {
    for (const [x, y, w, h] of [[2, 0, 7, 7], [9, 2, 5, 6], [3, 8, 5, 7], [9, 9, 6, 6]]) {
      r(x, y, w, h, '#8f877d');
      r(x, y, w, h - 1, '#c3bdb4');
      r(x + 1, y + 1, 2, 1, '#dcd8d0');
    }
  });
}

// Casa de frente: telhado, paredes, duas janelas e porta no terceiro tile.
function house(scene, key, wall, roof) {
  canvas(scene, key, 96, 76, (r, box) => {
    r(3, 72, 93, 4, SHADOW);
    r(70, 2, 10, 18, INK); // chaminé
    r(71, 3, 8, 16, '#a2564a');
    r(70, 2, 10, 3, '#7c3f38');
    // telhado em fileiras de telhas, alargando para baixo
    for (let row = 0; row < 7; row++) {
      const inset = 12 - row * 2;
      const y = 8 + row * 4;
      r(inset - 1, y, 98 - inset * 2, 4, INK);
      r(inset, y, 96 - inset * 2, 3, roof.base);
      r(inset, y, 96 - inset * 2, 1, roof.light);
      for (let x = inset + (row % 2) * 3; x < 94 - inset; x += 6) r(x, y + 1, 1, 2, roof.dark);
    }
    r(0, 36, 96, 3, INK);
    box(2, 38, 92, 36, wall);
    for (let y = 43; y < 71; y += 5) r(3, y, 90, 1, wall.dark);
    for (const x of [8, 66]) {
      box(x, 44, 22, 17, WHITE);
      r(x + 2, 46, 18, 13, GLASS.base);
      r(x + 3, 47, 5, 2, GLASS.light);
      r(x + 10, 46, 2, 13, WHITE.base);
      r(x + 2, 51, 18, 1, WHITE.base);
      box(x - 1, 61, 24, 5, WOOD);
      for (let i = 0; i < 6; i++) r(x + 1 + i * 4, 60, 2, 2, i % 2 ? '#e2646b' : '#f2c14e');
    }
    box(31, 46, 18, 29, WOOD);
    r(34, 49, 12, 9, WOOD.dark);
    r(35, 50, 10, 7, GLASS.base);
    r(34, 61, 12, 11, WOOD.dark);
    r(44, 59, 2, 2, '#f2c14e');
    r(29, 43, 22, 3, roof.dark);
    r(29, 74, 22, 2, '#8f877d');
  });
}

function school(scene) {
  canvas(scene, 'school', 160, 96, (r, box) => {
    const brick = { base: '#b96a50', light: '#d28668', dark: '#8f4a39' };
    r(3, 92, 157, 4, SHADOW);
    box(0, 14, 160, 80, brick);
    for (let y = 20; y < 90; y += 5) {
      r(1, y, 158, 1, brick.dark);
      for (let x = 4 + ((y / 5) % 2) * 5; x < 156; x += 10) r(x, y - 4, 1, 4, brick.dark);
    }
    const stone = { base: '#e6dcc4', light: '#f8f0dc', dark: '#bfb293' };
    box(0, 8, 160, 10, stone);
    box(52, 0, 56, 34, stone); // frontão com relógio e placa
    box(72, 3, 16, 14, WHITE);
    r(79, 5, 2, 6, INK);
    r(80, 9, 5, 2, INK);
    box(55, 19, 50, 12, { base: '#2f4a7d', light: '#46649c', dark: '#22365c' });
    for (const x of [6, 28, 116, 138]) {
      for (const y of [24, 58]) {
        box(x, y, 16, 24, stone);
        r(x + 2, y + 2, 12, 20, GLASS.base);
        r(x + 3, y + 3, 3, 9, GLASS.light);
        r(x + 7, y + 2, 2, 20, stone.base);
        r(x + 2, y + 11, 12, 2, stone.base);
        r(x - 1, y + 24, 18, 2, stone.dark);
      }
    }
    box(56, 42, 48, 52, stone);
    // porta dupla: ocupa os tiles 5 e 6 da fachada
    for (const x of [64, 80]) {
      box(x, 62, 16, 32, WOOD);
      r(x + 3, 66, 10, 12, GLASS.base);
      r(x + 4, 67, 3, 6, GLASS.light);
      r(x + 3, 82, 10, 8, WOOD.dark);
    }
    r(77, 79, 2, 4, '#f2c14e');
    r(81, 79, 2, 4, '#f2c14e');
    box(60, 52, 40, 8, WOOD); // marquise sobre a porta
  });
}

function nature(scene) {
  const blob = (r, cx, cy, radius, color) => {
    for (let y = -radius; y <= radius; y++) {
      const half = Math.round(Math.sqrt(radius * radius - y * y));
      r(cx - half, cy + y, half * 2, 1, color);
    }
  };
  canvas(scene, 'tree', 32, 46, (r) => {
    blob(r, 17, 42, 3, SHADOW);
    r(6, 42, 22, 3, SHADOW);
    r(12, 28, 8, 16, INK);
    r(13, 28, 6, 15, '#7c4c33');
    r(14, 30, 2, 12, '#a86f45');
    for (const [x, y, s] of [[10, 21, 10], [22, 21, 10], [16, 12, 12]]) blob(r, x, y, s, INK);
    for (const [x, y, s] of [[10, 21, 9], [22, 21, 9], [16, 12, 11]]) blob(r, x, y, s, LEAF.dark);
    for (const [x, y, s] of [[9, 19, 7], [21, 19, 7], [15, 10, 9]]) blob(r, x, y, s, LEAF.base);
    for (const [x, y, s] of [[7, 17, 3], [13, 7, 5], [20, 16, 3]]) blob(r, x, y, s, LEAF.light);
    for (let i = 0; i < 24; i++) r(4 + Math.floor(noise(i) * 24), 5 + Math.floor(noise(i + 5) * 22), 2, 1, i % 3 ? LEAF.dark : '#84c46a');
  });
  canvas(scene, 'bush', 16, 16, (r) => {
    r(1, 13, 15, 3, SHADOW);
    blob(r, 8, 8, 7, INK);
    blob(r, 8, 8, 6, LEAF.dark);
    blob(r, 7, 7, 4, LEAF.base);
    blob(r, 6, 6, 2, LEAF.light);
  });
  canvas(scene, 'flowers', 16, 16, (r) => {
    for (let i = 0; i < 6; i++) {
      const x = 1 + Math.floor(noise(i + 2) * 12);
      const y = 2 + Math.floor(noise(i + 40) * 10);
      r(x + 1, y + 2, 1, 3, LEAF.dark);
      r(x, y, 3, 3, ['#f2f0ea', '#e2646b', '#f2c14e'][i % 3]);
      r(x + 1, y + 1, 1, 1, '#8a5a1f');
    }
  });
}

function streetThings(scene) {
  canvas(scene, 'lamppost', 16, 56, (r) => {
    r(5, 53, 10, 3, SHADOW);
    r(6, 12, 4, 42, INK);
    r(7, 13, 2, 40, '#6d7480');
    r(5, 50, 6, 4, INK);
    r(2, 2, 12, 12, INK);
    r(3, 3, 10, 3, '#4a505c');
    r(4, 6, 8, 6, '#f8e7a8');
    r(5, 7, 2, 4, '#fffdf0');
  });
  canvas(scene, 'mailbox', 16, 24, (r, box) => {
    r(4, 21, 10, 3, SHADOW);
    r(7, 13, 3, 10, WOOD.dark);
    box(2, 4, 12, 11, { base: '#c8504a', light: '#e57a6c', dark: '#8f3533' });
    r(4, 8, 8, 1, INK);
    r(13, 1, 2, 7, '#f2c14e');
  });
  canvas(scene, 'bench', 32, 22, (r, box) => {
    r(2, 19, 30, 3, SHADOW);
    for (const x of [3, 26]) r(x, 10, 3, 11, INK);
    box(1, 2, 30, 6, WOOD);
    box(0, 10, 32, 7, WOOD);
  });
  canvas(scene, 'school-sign', 32, 26, (r, box) => {
    r(4, 23, 26, 3, SHADOW);
    for (const x of [6, 24]) r(x, 14, 3, 11, INK);
    box(1, 3, 30, 14, { base: '#2f4a7d', light: '#46649c', dark: '#22365c' });
    for (const [y, w] of [[7, 22], [11, 16]]) r(5, y, w, 2, '#e9ecef');
  });
  canvas(scene, 'fence', 32, 18, (r, box) => {
    r(0, 15, 32, 3, SHADOW);
    r(0, 7, 32, 2, WHITE.dark);
    r(0, 12, 32, 2, WHITE.dark);
    for (let x = 1; x < 32; x += 8) box(x, 2, 5, 15, WHITE);
  });
  const car = (key, base, light, dark) =>
    canvas(scene, key, 32, 52, (r, box) => {
      r(5, 48, 26, 4, SHADOW);
      for (const y of [8, 35]) {
        r(2, y, 4, 10, INK);
        r(26, y, 4, 10, INK);
      }
      box(4, 2, 24, 48, { base, light, dark });
      box(7, 14, 18, 24, { base: light, light, dark });
      r(8, 15, 16, 7, GLASS.base);
      r(9, 16, 5, 2, GLASS.light);
      r(8, 31, 16, 5, GLASS.dark);
      for (const x of [7, 21]) {
        r(x, 4, 4, 3, '#f8e7a8');
        r(x, 46, 4, 2, '#c8504a');
      }
    });
  car('car-red', '#c8504a', '#e57a6c', '#8f3533');
  car('car-white', '#dfe3e8', '#ffffff', '#a8b2bf');
}

export function outdoorTextures(scene) {
  grounds(scene);
  house(scene, 'house-home', { base: '#f0dcae', light: '#fbeec9', dark: '#d3bb87' }, { base: '#b9564c', light: '#d4766a', dark: '#8a3b36' });
  house(scene, 'house-blue', { base: '#a9c3da', light: '#c9dcec', dark: '#86a2bd' }, { base: '#5a5f7a', light: '#767c9a', dark: '#3f435a' });
  house(scene, 'house-green', { base: '#bcd3a8', light: '#d6e7c6', dark: '#98b184' }, { base: '#9a6a43', light: '#b8865a', dark: '#704a2d' });
  school(scene);
  nature(scene);
  streetThings(scene);
}
