import { canvas, INK, SHADOW, WHITE, WOOD } from './pixels.js';

// Texturas do capítulo 4: a Avenida, o Mercado, o Posto de Saúde e o acampamento da floresta.
const GLASS = { base: '#8fcdf0', light: '#d8f1f6', dark: '#5f9cc4' };
const ENAMEL = { base: '#f1f0ea', light: '#ffffff', dark: '#c3c7cf' };

function blob(r, cx, cy, radius, color) {
  for (let y = -radius; y <= radius; y++) {
    const half = Math.round(Math.sqrt(radius * radius - y * y));
    r(cx - half, cy + y, half * 2, 1, color);
  }
}

// A fachada de uma loja: 8 tiles por 4 (128x64).
function market(scene) {
  canvas(scene, 'market', 128, 64, (r, box) => {
    r(3, 60, 125, 4, SHADOW);
    // telhado e letreiro verde
    for (let row = 0; row < 3; row++) r(6 + row * 3, 2 + row * 4, 116 - row * 6, 4, row % 2 ? '#3b6f4a' : '#4c8a5c');
    box(4, 14, 120, 12, { base: '#2f6b4a', light: '#4c8a5c', dark: '#1f4a33' });
    box(4, 26, 120, 34, { base: '#e8dcc0', light: '#f6ecd3', dark: '#c9bb99' });
    // toldo listrado
    for (let x = 6; x < 122; x += 8) {
      r(x, 28, 4, 9, '#fff6e0');
      r(x + 4, 28, 4, 9, '#3b8f5a');
    }
    r(6, 37, 116, 1, INK);
    // vitrines com produtos (latas e caixas)
    for (const x0 of [10, 84]) {
      box(x0, 40, 34, 18, GLASS);
      for (let i = 0; i < 6; i++) {
        r(x0 + 3 + i * 5, 52, 4, 5, ['#c8504a', '#f2c14e', '#5fa05a', '#4f7cb8'][i % 4]);
        r(x0 + 3 + i * 5, 46, 4, 5, ['#f2c14e', '#d98c4a', '#c8504a', '#5fa05a'][i % 4]);
      }
    }
    // porta dupla de vidro
    box(52, 38, 24, 22, WOOD);
    r(55, 41, 8, 17, GLASS.base);
    r(65, 41, 8, 17, GLASS.base);
    r(63, 41, 2, 17, INK);
    r(61, 50, 2, 2, '#f2c14e');
    r(66, 50, 2, 2, '#f2c14e');
    // caixas na calçada
    box(2, 52, 8, 8, WOOD);
    box(118, 52, 8, 8, WOOD);
  });
}

// O Posto de Saúde: parede branca, faixa azul e a cruz vermelha.
function clinic(scene) {
  canvas(scene, 'clinic', 128, 64, (r, box) => {
    r(3, 60, 125, 4, SHADOW);
    for (let row = 0; row < 3; row++) r(6 + row * 3, 2 + row * 4, 116 - row * 6, 4, row % 2 ? '#5a7fa0' : '#6f97bb');
    box(4, 14, 120, 46, ENAMEL);
    r(4, 24, 120, 3, '#4f7d9a');
    // a cruz
    box(52, 28, 24, 24, { base: '#ffffff', light: '#ffffff', dark: '#dfe3ea' });
    r(61, 31, 6, 18, '#c8504a');
    r(55, 37, 18, 6, '#c8504a');
    for (const x0 of [10, 92]) {
      box(x0, 32, 26, 18, GLASS);
      r(x0 + 12, 32, 2, 18, WHITE.base);
      r(x0, 40, 26, 2, WHITE.base);
    }
    box(52, 54, 24, 6, { base: '#c3c7cf', light: '#e1e4ea', dark: '#8f949d' });
    r(2, 54, 6, 6, '#5fa05a');
    blob(r, 5, 52, 4, '#4c8a5c');
    r(120, 54, 6, 6, '#5fa05a');
    blob(r, 123, 52, 4, '#4c8a5c');
  });
}

function insideThings(scene) {
  // Prateleira de mercado, com latas, caixas e pacotes (dois tiles de largura, dois de altura).
  canvas(scene, 'shelf-food', 32, 32, (r, box) => {
    r(1, 29, 31, 3, SHADOW);
    box(0, 2, 32, 28, WOOD);
    for (const y of [10, 19]) r(2, y, 28, 2, '#7c4c33');
    const goods = ['#c8504a', '#f2c14e', '#5fa05a', '#4f7cb8', '#d98c4a', '#e9ecef'];
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 6; i++) {
        const h = 5 + ((i + row) % 3);
        r(3 + i * 4, 8 + row * 9 - h + 3, 3, h, goods[(i + row * 2) % goods.length]);
        r(3 + i * 4, 8 + row * 9 - h + 3, 3, 1, '#fff6e0');
      }
    }
  });

  // Armário de remédios: vidro, prateleiras e a cruz.
  canvas(scene, 'med-cabinet', 16, 32, (r, box) => {
    r(1, 29, 15, 3, SHADOW);
    box(1, 2, 14, 28, ENAMEL);
    box(3, 5, 10, 11, GLASS);
    for (const [x, y, c] of [[4, 11, '#c8504a'], [7, 12, '#f2c14e'], [10, 11, '#4f7cb8'], [5, 7, '#e9ecef'], [9, 7, '#d98c4a']]) r(x, y, 2, 4, c);
    r(3, 17, 10, 1, '#c3c7cf');
    r(6, 20, 4, 8, '#c8504a');
    r(4, 22, 8, 4, '#c8504a');
  });

  canvas(scene, 'crate', 16, 16, (r, box) => {
    r(1, 14, 15, 2, SHADOW);
    box(0, 2, 15, 13, WOOD);
    r(0, 7, 15, 1, '#7c4c33');
    r(5, 2, 1, 13, '#7c4c33');
    r(10, 2, 1, 13, '#7c4c33');
  });

  // Carrinho de compras abandonado, com uma sacola dentro.
  canvas(scene, 'cart', 32, 26, (r) => {
    r(2, 23, 29, 3, SHADOW);
    r(2, 6, 26, 1, '#9aa3ae');
    for (let x = 2; x < 28; x += 4) r(x, 6, 1, 10, '#9aa3ae');
    r(2, 16, 26, 1, '#9aa3ae');
    r(28, 2, 3, 14, '#9aa3ae');
    r(5, 8, 10, 8, '#d98c4a');
    r(6, 9, 8, 2, '#f2c14e');
    for (const x of [5, 24]) { blob(r, x, 21, 2, INK); r(x, 20, 1, 1, '#9aa3ae'); }
  });
}

function camp(scene) {
  // Barraca de lona remendada (3 tiles por 2).
  canvas(scene, 'tent', 48, 32, (r, box) => {
    r(2, 29, 46, 3, SHADOW);
    for (let y = 0; y < 26; y++) {
      const half = Math.round(4 + (y / 26) * 20);
      r(24 - half, 2 + y, half * 2, 1, y < 2 ? INK : y % 7 === 0 ? '#5a6b44' : '#6f8250');
      r(24 - half, 2 + y, 1, 1, INK);
      r(24 + half - 1, 2 + y, 1, 1, INK);
    }
    r(24, 2, 1, 26, '#4a5a38');
    // abertura escura e remendos
    for (let y = 0; y < 18; y++) r(24 - Math.round(1 + y * 0.35), 10 + y, Math.round(2 + y * 0.7), 1, '#1f1a22');
    box(8, 18, 8, 6, { base: '#c9a14a', light: '#e6c675', dark: '#8a6a2a' });
    box(32, 14, 7, 6, { base: '#c65f5f', light: '#e08585', dark: '#8f3d3d' });
    r(4, 28, 40, 2, '#3a3a2a');
  });

  // Fogueira: toras cruzadas e chama pequena.
  canvas(scene, 'campfire', 16, 16, (r) => {
    r(1, 13, 15, 3, SHADOW);
    r(2, 11, 12, 3, '#6a4529');
    r(4, 9, 8, 3, '#7c4c33');
    r(2, 11, 12, 1, '#a86f45');
    for (let y = 0; y < 9; y++) {
      const half = Math.round(4 - y * 0.35);
      r(8 - half, 1 + y, half * 2, 1, y < 3 ? '#f2c14e' : y < 6 ? '#f2994a' : '#c8504a');
    }
    r(7, 4, 2, 4, '#fff1b8');
  });
}

export function cityTextures(scene) {
  market(scene);
  clinic(scene);
  insideThings(scene);
  camp(scene);
  bellArchTexture(scene);
  ruinTextures(scene);
}

// A entrada do Salão do Sino, no extremo oeste dos Campos: arco de pedra preta com um sino rachado no topo (2x2 tiles).
export function bellArchTexture(scene) {
  canvas(scene, 'bell-arch', 64, 64, (r, box) => {
    r(4, 60, 58, 4, SHADOW);
    box(0, 6, 64, 54, { base: '#4a4458', light: '#6a6480', dark: '#2a2638' });
    for (let y = 0; y < 38; y++) {
      const half = Math.round(11 * Math.sqrt(Math.max(0, 1 - Math.max(0, 14 - y) ** 2 / 196)));
      r(32 - half, 22 + y, half * 2, 1, '#120a1e');
    }
    r(31, 8, 2, 12, '#d4a84a');
    blob(r, 32, 22, 6, '#d4a84a');
    r(30, 21, 4, 3, '#120a1e');
    r(31, 14, 1, 14, '#8a4fd0');
    for (const x of [6, 52]) r(x, 14, 6, 44, '#3a3548');
    r(20, 56, 24, 4, '#8a4fd0');
  });
}

// Marcas do fim do mundo: barricada de tábuas e lata, entulho e um tambor com fogo.
export function ruinTextures(scene) {
  canvas(scene, 'barricade', 32, 16, (r) => {
    r(1, 14, 31, 2, SHADOW);
    r(2, 3, 2, 12, INK);
    r(28, 3, 2, 12, INK);
    for (const [y, tone] of [[4, '#7c4c33'], [8, '#6a4529'], [11, '#8a5a3a']]) {
      r(1, y, 30, 3, INK);
      r(2, y, 28, 2, tone);
      r(2, y, 28, 1, '#a86f45');
    }
    r(9, 1, 12, 13, INK);
    r(10, 2, 10, 11, '#8f949d'); // chapa de metal
    r(10, 2, 10, 1, '#c3c7cf');
    for (const [x, y] of [[11, 3], [18, 3], [11, 11], [18, 11]]) r(x, y, 1, 1, INK);
    r(14, 5, 3, 1, '#8a2a3a');
    r(13, 7, 5, 1, '#8a2a3a'); // marca de garra
    r(15, 9, 3, 1, '#8a2a3a');
  });
  canvas(scene, 'rubble', 16, 16, (r) => {
    r(1, 14, 15, 2, SHADOW);
    for (const [x, y, w, h, c] of [[2, 9, 6, 5, '#7a7488'], [7, 6, 7, 8, '#8f8a9c'], [10, 10, 5, 4, '#6a6478'], [4, 5, 4, 4, '#9a95a8']]) {
      r(x - 1, y - 1, w + 2, h + 2, INK);
      r(x, y, w, h, c);
      r(x, y, w, 1, '#b7b2c4');
    }
    r(11, 3, 1, 6, '#8a2a3a');
  });
  canvas(scene, 'fire-barrel', 16, 16, (r) => {
    r(2, 14, 13, 2, SHADOW);
    r(3, 6, 10, 9, INK);
    r(4, 7, 8, 7, '#4a4458');
    r(4, 9, 8, 1, '#2a2638');
    r(4, 12, 8, 1, '#2a2638');
    for (let y = 0; y < 7; y++) {
      const half = Math.round(3 - y * 0.35);
      r(8 - half, 1 + y, half * 2, 1, y < 2 ? '#f2c14e' : y < 5 ? '#f2994a' : '#c8504a');
    }
    r(7, 3, 2, 3, '#fff1b8');
  });
}
