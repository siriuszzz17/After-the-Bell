import { canvas, INK, noise } from './pixels.js';

const VOID = '#120a1e';
const BODY2 = '#1d1030';
const EDGE = '#3a1c5c';
const GLOW = '#b46bff';
const BRIGHT = '#e7ccff';

const hex = (n) => [(n >> 16) & 255, (n >> 8) & 255, n & 255];
const mix = (a, b, t) => {
  const [x, y] = [hex(parseInt(a.slice(1), 16)), hex(parseInt(b.slice(1), 16))];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`;
};

// Uma criatura de sombra: silhueta rasgada, rachaduras acesas, olhos, chifres e garras.
// O quadro (0 ou 1) muda o desalinho das bordas e a fumaça, para ela "respirar".
function foe(scene, key, c, frame) {
  canvas(scene, `${key}-${frame}`, c.w, c.h, (r) => {
    const cx = c.w / 2;
    r(cx - c.base, c.h - 4, c.base * 2, 3, 'rgba(30,18,24,0.4)');
    const top = c.top + frame;
    // fumaça que escorre da base
    for (let i = 0; i < c.smoke; i++) {
      const x = Math.round(cx - c.base + 3 + (i * (c.base * 2 - 6)) / (c.smoke - 1));
      const len = 4 + Math.round(noise(i + c.seed) * 7) + frame * (i % 2 ? 2 : -1);
      r(x, c.h - 5 - len, 1, len, i % 2 ? EDGE : BODY2);
    }
    c.rows.forEach((half, i) => {
      const y = top + i;
      const wob = Math.round((noise(c.seed + i * 5 + frame * 31) - 0.5) * 2);
      const left = Math.round(cx - half) + wob;
      r(left - 1, y, half * 2 + 2, 1, EDGE);
      r(left, y, half * 2, 1, VOID);
      // luz fria de um lado e sombra do outro
      r(left, y, Math.max(1, Math.round(half * 0.35)), 1, BODY2);
      if (i % 3 === 0) r(left + half * 2 - 2, y, 2, 1, '#0a0614');
    });
    // chifres
    for (const [x, y, h, lean] of c.horns) {
      for (let i = 0; i < h; i++) {
        r(x + Math.round((lean * i) / h), y + frame - i, Math.max(1, 3 - Math.floor(i / 3)), 1, VOID);
        r(x + Math.round((lean * i) / h) - 1, y + frame - i, 1, 1, EDGE);
      }
    }
    // garras
    for (const [x, y, len] of c.claws) {
      r(x, y + frame, 4, len, VOID);
      for (let k = 0; k < 3; k++) r(x + k * 2 - 1, y + len + frame, 1, 3 + (k % 2), GLOW);
      r(x, y + frame, 1, len, EDGE);
    }
    // rachaduras: passeio aleatório descendo pelo peito
    for (const [sx, sy, steps] of c.cracks) {
      let [x, y] = [sx, sy + frame];
      for (let s = 0; s < steps; s++) {
        r(x - 1, y, 3, 1, 'rgba(91,42,140,0.8)');
        r(x, y, 1, 1, s % 4 === 0 ? BRIGHT : GLOW);
        x += noise(c.seed + s * 9 + sx) > 0.6 ? 1 : noise(c.seed + s * 4 + sy) > 0.6 ? -1 : 0;
        y += 1;
      }
    }
    // olhos
    for (const [x, y, w, slant] of c.eyes) {
      r(x - 1, y + frame - 1, w + 2, 4, EDGE);
      r(x, y + frame + (slant ? 1 : 0), w, 2, GLOW);
      r(x + 1, y + frame, w - 2, 2, BRIGHT);
      r(x + Math.floor(w / 2), y + frame, 1, 2, VOID);
    }
    // faíscas soltas
    for (let i = 0; i < c.sparks; i++) {
      r(Math.round(cx - c.base + noise(i * 3 + c.seed) * c.base * 2), Math.round(top + noise(i * 7) * c.rows.length * 0.8), 1, 1, i % 2 ? GLOW : BRIGHT);
    }
  });
}

const FOES = {
  // Sombra Errante: esguia, de chifres tortos
  'foe-errante': {
    w: 40, h: 56, base: 14, top: 7, seed: 5, smoke: 7, sparks: 8,
    rows: [3, 5, 6, 7, 7, 7, 6, 6, 7, 8, 10, 12, 13, 14, 14, 14, 13, 13, 12, 12, 11, 11, 10, 10, 10, 9, 9, 8, 8, 7, 7, 6, 6, 5, 5, 4, 4, 3],
    horns: [[12, 9, 8, -3], [26, 9, 7, 3]],
    claws: [[3, 24, 14], [33, 22, 15]],
    cracks: [[20, 22, 14], [15, 28, 8], [25, 26, 9]],
    eyes: [[14, 12, 5, false], [22, 12, 5, true]],
  },
  // Sombra Densa: larga, ombros pesados e olhos fundos
  'foe-densa': {
    w: 48, h: 64, base: 18, top: 7, seed: 11, smoke: 9, sparks: 12,
    rows: [4, 6, 8, 9, 9, 9, 8, 9, 11, 14, 17, 19, 20, 20, 20, 19, 19, 18, 18, 17, 17, 16, 16, 15, 15, 14, 14, 13, 13, 12, 12, 11, 11, 10, 10, 9, 8, 7, 6, 5],
    horns: [[13, 10, 10, -3], [32, 10, 10, 3], [20, 8, 5, -1], [26, 8, 5, 1]],
    claws: [[2, 28, 16], [42, 28, 16]],
    cracks: [[24, 22, 20], [17, 30, 10], [31, 28, 12], [24, 40, 8]],
    eyes: [[16, 14, 6, false], [27, 14, 6, true]],
  },
  // Sombra Ancestral: enorme, coroa de chifres e três olhos
  'foe-ancestral': {
    w: 64, h: 72, base: 24, top: 8, seed: 23, smoke: 11, sparks: 16,
    rows: [5, 7, 9, 10, 11, 11, 10, 10, 12, 15, 19, 23, 26, 27, 28, 28, 28, 27, 27, 26, 26, 25, 25, 24, 24, 23, 22, 22, 21, 20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 6],
    horns: [[14, 10, 12, -4], [24, 8, 9, -2], [32, 7, 10, 0], [40, 8, 9, 2], [49, 10, 12, 4]],
    claws: [[2, 30, 20], [58, 30, 20]],
    cracks: [[32, 26, 26], [22, 34, 14], [42, 32, 16], [32, 50, 10], [14, 40, 8]],
    eyes: [[20, 16, 7, false], [37, 16, 7, true], [29, 22, 6, false]],
  },
  // Sombra Interior: o protagonista em silhueta, tomado pela fumaça
  'foe-interior': {
    w: 40, h: 56, base: 12, top: 5, seed: 31, smoke: 8, sparks: 10,
    rows: [4, 6, 7, 7, 8, 8, 8, 8, 7, 7, 6, 5, 3, 3, 9, 12, 14, 14, 14, 13, 13, 11, 11, 10, 10, 10, 10, 9, 9, 8, 8, 8, 8, 8, 8, 7, 7, 7, 7, 6],
    horns: [],
    claws: [[5, 20, 16], [31, 20, 16]],
    cracks: [[20, 18, 16], [16, 24, 10], [24, 26, 8]],
    eyes: [[14, 9, 4, false], [22, 9, 4, false]],
  },
};

// O protagonista visto de costas, mais detalhado que o do mapa. 36x52.
function heroBack(scene, key, look) {
  canvas(scene, key, 36, 52, (r) => {
    r(6, 48, 24, 4, 'rgba(30,18,24,0.4)');
    // pernas e sapatos
    for (const x of [10, 19]) {
      r(x - 1, 36, 8, 14, INK);
      r(x, 36, 6, 11, '#2f4a7d');
      r(x, 36, 1, 11, '#3c5d9c');
      r(x - 1, 46, 8, 5, INK);
      r(x, 46, 6, 4, '#33232b');
    }
    // tronco e braços
    r(6, 20, 24, 18, INK);
    r(7, 21, 22, 16, look.shirt);
    r(8, 22, 8, 14, '#ffffff');
    r(7, 35, 22, 2, '#2f4a7d');
    r(17, 21, 1, 15, '#d3d4d8');
    for (const x of [3, 29]) {
      r(x, 21, 5, 16, INK);
      r(x + 1, 22, 3, 12, look.shirt);
      r(x + 1, 33, 3, 4, '#f6d6bf');
    }
    // pescoço e gola
    r(14, 15, 8, 7, INK);
    r(15, 16, 6, 5, '#e6b79b');
    r(12, 20, 12, 2, '#2f4a7d');
    // cabeça e cabelo
    r(9, 2, 18, 16, INK);
    r(10, 3, 16, 14, look.hair);
    r(7, 8, 3, 8, INK);
    r(8, 9, 1, 6, '#f6d6bf');
    r(26, 8, 3, 8, INK);
    r(27, 9, 1, 6, '#f6d6bf');
    for (let i = 0; i < 7; i++) r(12 + i * 2, 4 + (i % 3), 2, 1, look.light);
    for (const [x, h] of [[11, 4], [15, 5], [19, 4], [23, 5]]) r(x, 13, 3, h, look.hair);
    r(13, 16, 10, 1, look.hair);
  });
}

// O cenário da batalha: crepúsculo roxo, a fenda no céu e a trilha escura. 320x165.
function backdrop(scene) {
  canvas(scene, 'battle-bg', 320, 165, (r) => {
    // céu em faixas, do índigo ao violeta perto do horizonte
    for (let y = 0; y < 96; y++) r(0, y, 320, 1, mix('#0b0818', '#3d1a58', (y / 96) ** 1.4));
    for (let i = 0; i < 40; i++) r(Math.floor(noise(i) * 320), Math.floor(noise(i + 50) * 70), 1, 1, i % 3 ? '#6a55a0' : '#a89bd0');
    // a fenda: um corte irregular descendo do céu, com as bordas acesas
    let x = 232;
    for (let y = 0; y < 90; y++) {
      x += Math.round((noise(y * 2.3) - 0.5) * 3);
      const half = 1 + Math.round(5 * Math.sin((y / 90) * Math.PI) * (0.6 + noise(y) * 0.5));
      r(x - half - 2, y, half * 2 + 4, 1, '#4a2470');
      r(x - half, y, half * 2, 1, '#07030c');
      if (y % 5 === 0) r(x - half - 3, y, 2, 1, GLOW);
    }
    // colinas ao longe e a mata
    for (let px = 0; px < 320; px++) {
      const h = 88 + Math.round(5 * Math.sin(px / 23) + 3 * Math.sin(px / 9 + 1));
      r(px, h, 1, 100 - h + 10, '#1a1030');
    }
    for (let px = 0; px < 320; px += 5) {
      const th = 10 + Math.round(noise(px) * 12);
      const base = 100;
      r(px, base - th, 4, th, '#140c24');
      r(px + 1, base - th - 3, 2, 3, '#140c24');
    }
    // o chão, com a trilha clareando no meio
    for (let y = 100; y < 165; y++) r(0, y, 320, 1, mix('#1c1230', '#120a1e', (y - 100) / 65));
    for (let y = 100; y < 165; y++) {
      const t = (y - 100) / 65;
      const half = Math.round(30 + 110 * t);
      r(150 - half, y, half * 2, 1, mix('#2b1d3a', '#1d1429', t));
    }
    for (let i = 0; i < 70; i++) {
      const y = 104 + Math.floor(noise(i + 9) * 58);
      r(Math.floor(noise(i + 2) * 318), y, 2, 1, i % 2 ? '#2f2142' : '#0f0818');
    }
    for (let i = 0; i < 14; i++) r(Math.floor(noise(i + 77) * 318), 98 + Math.floor(noise(i + 3) * 60), 1, 1, '#7f55b8');
  });
}

// Nobilis em batalha: casaco de vinho e ouro, cabelo preto, máscara de porcelana com sorriso pintado.
// Na segunda fase a máscara racha e veias roxas sobem pelo casaco.
function nobilisFoe(scene, key, cracked, frame) {
  canvas(scene, `${key}-${frame}`, 48, 72, (r) => {
    const bob = frame;
    r(8, 68, 32, 3, 'rgba(30,18,24,0.4)');
    // fumaça na base
    for (let i = 0; i < 9; i++) r(8 + i * 4, 60 - (i % 3) * 2 + (i % 2 ? bob : 0), 2, 9 + (i % 3) * 2, i % 2 ? EDGE : BODY2);
    // casaco
    for (let y = 0; y < 46; y++) {
      const half = 9 + Math.round(y * 0.3) + (y > 34 ? (y - 34) : 0);
      const top = 22 + y + bob;
      r(24 - half - 1, top, half * 2 + 2, 1, INK);
      r(24 - half, top, half * 2, 1, y % 9 === 0 ? '#3a1530' : '#4a1f3d');
      r(24 - half, top, 2, 1, '#6a2f58');
    }
    r(23, 24 + bob, 2, 44, '#d4a84a'); // botoeira dourada
    for (const y of [30, 38, 46]) r(21, y + bob, 6, 1, '#d4a84a');
    r(14, 22 + bob, 20, 3, '#d4a84a'); // gola
    // braços e mãos pálidas
    for (const x of [8, 38]) {
      r(x, 26 + bob, 3, 22, INK);
      r(x + 1, 26 + bob, 2, 20, '#4a1f3d');
      r(x, 46 + bob, 3, 5, '#e9dcd8');
    }
    // cabelo comprido
    r(12, 8 + bob, 24, 18, INK);
    r(13, 9 + bob, 22, 16, '#14101c');
    r(11, 14 + bob, 3, 20, '#14101c');
    r(34, 14 + bob, 3, 20, '#14101c');
    // máscara
    for (let y = -10; y <= 10; y++) {
      const half = Math.round(8 * Math.sqrt(Math.max(0, 1 - (y * y) / 121)));
      r(24 - half - 1, 17 + y + bob, half * 2 + 2, 1, '#d4a84a');
      r(24 - half, 17 + y + bob, half * 2, 1, '#f4efe6');
    }
    for (const x of [18, 26]) {
      r(x, 14 + bob, 4, 3, INK);
      r(x + 1, 15 + bob, 2, 1, '#c4a24a');
    }
    for (let x = 17; x <= 31; x++) r(x, 22 + Math.round(2 * (1 - ((x - 24) / 7.5) ** 2)) + bob, 1, 1, '#8a2a3a');
    if (cracked) {
      for (let y = 8; y < 27; y++) r(24 + Math.round(Math.sin(y * 0.9) * 2), y + bob, 1, 1, '#ffe9a8');
      r(21, 18 + bob, 5, 1, '#ffe9a8');
      // veias roxas
      for (const [x, y, h] of [[16, 34, 10], [30, 36, 12], [22, 46, 9], [27, 50, 8]]) r(x, y + bob, 1, h, GLOW);
    }
  });
}

export function battleTextures(scene) {
  for (const frame of [0, 1]) {
    nobilisFoe(scene, 'foe-nobilis', false, frame);
    nobilisFoe(scene, 'foe-nobilis-cracked', true, frame);
  }
  for (const [key, c] of Object.entries(FOES)) for (const frame of [0, 1]) foe(scene, key, c, frame);
  heroBack(scene, 'hero-back', { hair: '#17131d', light: '#2e2a3b', shirt: '#f1f0ea' });
  heroBack(scene, 'hero-back-pure', { hair: '#eeeef5', light: '#ffffff', shirt: '#f1f0ea' });
  backdrop(scene);
}
