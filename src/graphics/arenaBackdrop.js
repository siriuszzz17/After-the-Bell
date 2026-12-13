// Cenários da arena em pixel art: um por lugar de luta, cada um com fundo, chão e plataformas próprios.
// Desenhado a 320x240 e ampliado 2x. O chão começa em y=204. Fica escuro de propósito: o chefe é quem aparece.
import { chain, crack, crystals, ellipse, form, hash, line, MATERIALS as M, poly, studs, surface, tube, vine } from './sculpt.js';
import { upload } from './upload.js';

const dim = (mat, f) => {
  const shade = (c) => (Math.min(255, ((c >> 16) * f) | 0) << 16) | (Math.min(255, (((c >> 8) & 255) * f) | 0) << 8) | Math.min(255, ((c & 255) * f) | 0);
  return { ...mat, ramp: mat.ramp.map(shade), rim: shade(mat.rim) };
};

// ---------- peças comuns ----------
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// Fundo em degradê pontilhado, de cima para baixo: céu, teto ou fundo d'água.
function sky(s, colors) {
  for (let y = 0; y < s.h; y++) {
    for (let x = 0; x < s.w; x++) {
      const t = Math.min(1, y / 204) * (colors.length - 1) + BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
      s.px[y * s.w + x] = colors[Math.max(0, Math.min(colors.length - 1, Math.round(t)))];
    }
  }
}
const rect = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
const box = (s, x, y, w, h, mat, o = {}) => form(s, rect(x, y, w, h), mat, { bevel: 3, seed: Math.round(x + y), ...o });
const orb = (s, x, y, rx, ry, mat, o = {}) => form(s, ellipse(x, y, rx, ry), mat, { bevel: 4, seed: Math.round(x + y), ...o });
const rod = (s, pts, r, mat, o = {}) => form(s, tube(pts, Array.isArray(r) ? r : [r, r]), mat, { bevel: 3, seed: Math.round(pts[0][0]), ...o });
const speck = (s, n, color, y0, y1, seed = 1) => {
  for (let i = 0; i < n; i++) {
    const [x, y] = [hash(i, seed) * 320, y0 + hash(i, seed + 1) * (y1 - y0)];
    line(s, [[x, y], [x, y]], color, 1);
  }
};
// Perfil de morros ou de entulho, do horizonte até o chão.
const ridge = (s, y, jag, mat, seed) => {
  const top = [];
  for (let x = -8; x <= 336; x += 16) top.push([x, y - hash(x, seed) * jag]);
  form(s, poly([...top, [336, 208], [-8, 208]]), mat, { bevel: 2, seed, outline: false });
};
const house = (s, x, w, h, mat, roof, lit = null) => {
  box(s, x, 206 - h, w, h, mat);
  form(s, poly([[x - 4, 207 - h], [x + w / 2, 207 - h - w * 0.4], [x + w + 4, 207 - h]]), roof, { bevel: 4, seed: x });
  for (let wx = x + 5; wx < x + w - 8; wx += 14) box(s, wx, 214 - h, 7, 9, lit && hash(wx, h) < 0.5 ? lit : dim(M.black, 0.7));
};
const bell = (s, x, y, k, mat) => {
  form(s, poly([[x - 5 * k, y], [x + 5 * k, y], [x + 9 * k, y + 12 * k], [x + 14 * k, y + 20 * k], [x - 14 * k, y + 20 * k], [x - 9 * k, y + 12 * k]]), mat, { bevel: 8, seed: Math.round(x) });
  orb(s, x, y + 22 * k, 3 * k, 3 * k, mat);
};
const drum = (s, x) => {
  box(s, x, 190, 14, 16, dim(M.iron, 0.8));
  for (const [dx, h] of [[3, 12], [7, 18], [11, 10]]) form(s, poly([[x + dx - 3, 190], [x + dx, 190 - h], [x + dx + 3, 190]]), dim(M.redfur, 0.9), { bevel: 3, shadow: false, lift: 0.2 });
};
const deadTree = (s, x, h, mat, seed) => {
  rod(s, [[x, 208], [x + 3, 208 - h * 0.55], [x - 2, 208 - h]], [5, 1.5], mat);
  for (let i = 0; i < 3; i++) {
    const y = 208 - h * (0.45 + i * 0.18);
    const d = (i + seed) % 2 ? 1 : -1;
    rod(s, [[x + 1, y], [x + d * 14, y - 9], [x + d * 22, y - 22]], [2.4, 0.6], mat);
  }
};

// ---------- um cenário por lugar ----------
// wall pinta o fundo; floor: [laje, miolo, filete]; ledge: a plataforma.
export const SCENES = {
  // ala do hospital: azulejo, janelas pregadas, leitos, cortina e soro
  hospital: {
    floor: [dim(M.white, 0.3), dim(M.white, 0.2), 0x2a5a66], ledge: 'maca',
    wall(s) {
      sky(s, [0x0a0e16, 0x121a24, 0x1a2630]);
      for (let y = 112; y < 204; y += 14) for (let x = 0; x < 320; x += 14) box(s, x + 1, y + 1, 12, 12, dim(M.white, 0.17), { shadow: false, lift: (hash(x, y) - 0.5) * 0.3 });
      for (const x of [34, 134, 234]) {
        box(s, x, 24, 52, 68, dim(M.iron, 0.8));
        box(s, x + 4, 28, 44, 60, dim(M.navy, 0.9), { shadow: false });
        box(s, x - 3, 44 + (x % 3) * 4, 58, 6, dim(M.fur, 0.6));
        box(s, x - 3, 68 - (x % 3) * 5, 58, 6, dim(M.fur, 0.5));
      }
      box(s, -4, 106, 328, 6, dim(M.scale, 0.45));
      for (const x of [110, 206]) {
        box(s, x - 3, 36, 6, 18, dim(M.red, 0.55));
        box(s, x - 9, 42, 18, 6, dim(M.red, 0.55));
      }
      for (const x of [4, 282]) {
        rod(s, [[x - 4, 112], [x + 40, 112]], 1, dim(M.steel, 0.6));
        for (let i = 0; i < 4; i++) box(s, x + i * 8, 114, 8, 66 + (i % 2) * 6, dim(M.scale, 0.3));
      }
      for (const x of [46, 196]) {
        box(s, x, 182, 46, 8, dim(M.white, 0.42));
        box(s, x + 2, 176, 12, 7, dim(M.white, 0.55));
        for (const dx of [4, 42]) rod(s, [[x + dx, 190], [x + dx, 204]], 1.4, dim(M.iron, 0.9));
        rod(s, [[x + 52, 204], [x + 52, 150], [x + 58, 148]], 1, dim(M.steel, 0.6));
        orb(s, x + 58, 156, 4, 7, dim(M.liquid, 0.5));
      }
      for (let y = 118; y < 190; y += 3) line(s, [[160 + Math.sin(y / 7) * 2, y], [160, y + 2]], 0x3a0a12, 1);
    },
  },
  // estação enterrada: túnel, pilares, placa sem nome, trem parado e trilhos
  metro: {
    floor: [dim(M.stone, 0.65), dim(M.iron, 0.6), 0x8a6a1a], ledge: 'cano',
    wall(s) {
      sky(s, [0x07060a, 0x0d0b12, 0x15111a]);
      for (const [r, f] of [[132, 0.5], [108, 0.38], [86, 0.26]]) rod(s, Array.from({ length: 9 }, (_, i) => [160 - Math.cos((i * Math.PI) / 8) * r * 1.2, 190 - Math.sin((i * Math.PI) / 8) * r]), 5, dim(M.stone, f));
      box(s, -4, 118, 116, 72, dim(M.steel, 0.42), { bevel: 8 });
      for (let x = 6; x < 100; x += 24) box(s, x, 130, 17, 24, hash(x, 2) < 0.4 ? dim(M.gold, 0.5) : dim(M.black, 0.8));
      box(s, -4, 164, 116, 5, dim(M.red, 0.55));
      for (const x of [22, 82]) orb(s, x, 194, 9, 9, dim(M.iron, 0.8));
      for (const x of [122, 298]) {
        box(s, x, 0, 16, 204, dim(M.iron, 0.75), { bevel: 5 });
        for (let y = 10; y < 196; y += 18) studs(s, [[x + 3, y], [x + 13, y]], dim(M.steel, 0.6), 1.4);
      }
      box(s, 186, 56, 72, 22, dim(M.navy, 0.9));
      for (let x = 192; x < 250; x += 9) box(s, x, 64, 6, 5, dim(M.white, 0.35), { shadow: false });
      for (const y of [10, 22]) rod(s, [[-4, y], [90, y + 4], [200, y - 2], [324, y + 3]], 3, dim(M.iron, 0.8));
      chain(s, [222, 0], [222, 56], dim(M.iron, 0.9), 2);
      for (let x = 0; x < 320; x += 20) box(s, x, 198, 12, 6, dim(M.fur, 0.6));
      for (const y of [196, 201]) line(s, [[0, y], [320, y]], 0x6a6a7a, 1);
      line(s, [[268, 204], [268, 150]], 0x2a2833, 3);
      orb(s, 268, 146, 6, 6, dim(M.red, 0.85));
    },
  },
  // represa: paredão de concreto, comportas vertendo água e volantes
  dam: {
    floor: [dim(M.stone, 0.7), dim(M.scale, 0.4), 0x2a8a90], ledge: 'passarela',
    wall(s) {
      sky(s, [0x050d14, 0x0a1a22, 0x10262e]);
      form(s, poly([[-4, 46], [324, 34], [324, 208], [-4, 208]]), dim(M.stone, 0.42), { bevel: 3 });
      for (let x = 20; x < 320; x += 56) line(s, [[x, 46], [x - 4, 200]], 0x0a0c12, 2);
      box(s, -4, 30, 328, 12, dim(M.stone, 0.6));
      for (let x = 4; x < 320; x += 18) rod(s, [[x, 30], [x, 18]], 1, dim(M.iron, 0.9));
      line(s, [[0, 18], [320, 18]], 0x3a3844, 2);
      for (const x of [36, 132, 244]) {
        box(s, x, 80, 40, 30, dim(M.black, 0.9));
        box(s, x + 2, 76, 36, 12, dim(M.iron, 0.85));
        for (let dx = 6; dx < 36; dx += 3) {
          const c = [0x14454e, 0x1f6a72, 0x46989a][Math.floor(hash(x + dx, 3) * 3)];
          line(s, [[x + dx, 104], [x + dx + (hash(x, dx) - 0.5) * 8, 200]], c, 2);
        }
        for (let i = 0; i < 14; i++) orb(s, x + 2 + hash(x, i) * 40, 196 + hash(i, x) * 8, 4, 2.5, dim(M.scale, 0.8), { shadow: false });
      }
      for (const x of [104, 214]) {
        orb(s, x, 62, 13, 13, dim(M.redfur, 0.55));
        orb(s, x, 62, 8, 8, dim(M.black, 0.8));
        for (const a of [0, 1.05, 2.1]) line(s, [[x - Math.cos(a) * 11, 62 - Math.sin(a) * 11], [x + Math.cos(a) * 11, 62 + Math.sin(a) * 11]], 0x5a2a1a, 2);
      }
      speck(s, 140, 0x2a6a72, 120, 204, 7);
    },
  },
  // cidade afogada: lua, casas com água até a janela, a torre da igreja e poste torto
  drowned: {
    floor: [dim(M.navy, 0.9), dim(M.navy, 0.6), 0x4a48a8], ledge: 'telha',
    wall(s) {
      sky(s, [0x07081a, 0x10123a, 0x1c1e52, 0x2a2862]);
      speck(s, 60, 0x8a8ad0, 0, 90, 3);
      orb(s, 262, 40, 16, 16, dim(M.porcelain, 0.6));
      for (const [x, w, h] of [[-6, 50, 96], [52, 36, 62], [214, 44, 74], [272, 54, 108]]) house(s, x, w, h, dim(M.navy, 0.75), dim(M.black, 0.9), dim(M.gold, 0.55));
      box(s, 134, 92, 24, 116, dim(M.navy, 0.55));
      form(s, poly([[130, 94], [146, 54], [162, 94]]), dim(M.black, 0.9), { bevel: 4 });
      bell(s, 146, 104, 0.7, dim(M.gold, 0.45));
      rod(s, [[108, 208], [116, 132], [130, 128]], 1.6, dim(M.iron, 0.9));
      box(s, -4, 170, 328, 40, dim(M.navy, 0.62), { bevel: 1, outline: false });
      for (let y = 172; y < 204; y += 4) for (let x = (y * 7) % 23; x < 320; x += 34) line(s, [[x, y], [x + 8 + hash(x, y) * 10, y]], y % 8 ? 0x4a48a8 : 0x7a78c8, 1);
    },
  },
  // praça, o último abrigo: torre do relógio, lonas, barricada e tambores de fogo
  square: {
    floor: [dim(M.stone, 0.75), dim(M.stone, 0.5), 0x5a2a4a], ledge: 'tabua',
    wall(s) {
      sky(s, [0x140a1c, 0x241030, 0x3a1638]);
      for (const [x, w, h] of [[-4, 40, 70], [40, 34, 50], [232, 40, 58], [280, 46, 80]]) house(s, x, w, h, dim(M.black, 0.95), dim(M.black, 0.8));
      box(s, 138, 46, 44, 160, dim(M.stone, 0.4), { bevel: 8 });
      form(s, poly([[130, 50], [160, 16], [190, 50]]), dim(M.wine, 0.6), { bevel: 8 });
      orb(s, 160, 72, 15, 15, dim(M.porcelain, 0.55));
      line(s, [[160, 72], [160, 61]], 0x0a0612, 2);
      line(s, [[160, 72], [168, 76]], 0x0a0612, 2);
      for (const [x, m] of [[30, M.wine], [236, M.moss]]) {
        form(s, poly([[x, 204], [x + 28, 156], [x + 58, 204]]), dim(m, 0.5), { bevel: 6 });
        form(s, poly([[x + 20, 204], [x + 28, 174], [x + 36, 204]]), dim(M.black, 0.8), { bevel: 2 });
      }
      line(s, [[0, 92], [80, 116], [138, 96]], 0x3a2a30, 1);
      line(s, [[182, 96], [250, 118], [320, 90]], 0x3a2a30, 1);
      for (const [x, y] of [[36, 104], [80, 118], [112, 107], [216, 108], [256, 118], [292, 103]]) orb(s, x, y, 2.5, 3, dim(M.gold, 0.8));
      for (let x = 92; x < 230; x += 22) rod(s, [[x, 204], [x + 14, 182 + hash(x, 1) * 10]], 3, dim(M.fur, 0.6));
      drum(s, 6);
      drum(s, 300);
    },
  },
  // enfermaria do abrigo: dentro da lona, macas em fila e lampiões
  infirmary: {
    floor: [dim(M.fur, 0.75), dim(M.fur, 0.5), 0x6a4a2a], ledge: 'tabua',
    wall(s) {
      sky(s, [0x14100e, 0x221a14, 0x30241a]);
      for (let i = 0; i < 7; i++) form(s, poly([[160, -20], [-60 + i * 66, 130], [6 + i * 66, 130]]), dim(M.bone, i % 2 ? 0.24 : 0.3), { bevel: 14, seed: i, outline: false });
      box(s, -4, 126, 328, 82, dim(M.bone, 0.17), { bevel: 2 });
      for (const x of [14, 110, 206, 306]) rod(s, [[x, 208], [x, 40]], 2.4, dim(M.fur, 0.8));
      for (const x of [62, 160, 258]) {
        chain(s, [x, 0], [x, 56], dim(M.iron, 0.9), 2);
        orb(s, x, 64, 6, 8, dim(M.gold, 0.85));
      }
      for (const x of [26, 122, 218]) {
        box(s, x, 184, 62, 6, dim(M.bone, 0.45));
        orb(s, x + 34, 181, 22, 6, dim(M.wine, 0.55));
        orb(s, x + 8, 180, 6, 5, dim(M.pale, 0.45));
        for (const dx of [6, 56]) rod(s, [[x + dx, 190], [x + dx, 204]], 1.4, dim(M.fur, 0.8));
      }
      for (const x of [96, 290]) box(s, x, 188, 14, 16, dim(M.fur, 0.8));
    },
  },
  // portão da praça à noite: paliçada, sininhos e a rua escura do outro lado
  gate: {
    floor: [dim(M.stone, 0.55), dim(M.stone, 0.35), 0x6a4a2a], ledge: 'tabua',
    wall(s) {
      sky(s, [0x04040c, 0x0a0a1a, 0x141028]);
      speck(s, 40, 0x6a6a9a, 0, 70, 9);
      for (const [x, w, h] of [[96, 34, 74], [190, 38, 92]]) house(s, x, w, h, dim(M.black, 0.9), dim(M.black, 0.7));
      for (const x of [-4, 232]) {
        for (let i = 0; i < 8; i++) {
          const [px, y] = [x + i * 12, 58 + hash(i, x) * 16];
          form(s, poly([[px, 208], [px, y + 12], [px + 6, y], [px + 11, y + 12], [px + 11, 208]]), dim(M.fur, 0.55), { bevel: 3, seed: i });
        }
      }
      for (const x of [92, 228]) box(s, x, 40, 10, 168, dim(M.fur, 0.75));
      line(s, [[96, 50], [160, 66], [232, 50]], 0x4a3a30, 1);
      for (const [x, y] of [[112, 55], [130, 60], [150, 65], [172, 66], [194, 61], [214, 55]]) bell(s, x, y + 2, 0.34, dim(M.gold, 0.7));
      for (let x = 104; x < 224; x += 30) rod(s, [[x, 204], [x + 22, 178]], 2.6, dim(M.fur, 0.6));
      drum(s, 74);
      drum(s, 236);
    },
  },
  // floresta: copas fechadas, troncos em três fundos, raízes, cogumelos e um fio de lua
  forest: {
    floor: [dim(M.moss, 0.5), dim(M.fur, 0.45), 0x3a6a2a], ledge: 'galho',
    wall(s) {
      sky(s, [0x04100c, 0x0a2018, 0x123024]);
      for (const x of [88, 206]) form(s, poly([[x, 0], [x + 14, 0], [x - 24, 204], [x - 56, 204]]), dim(M.moss, 0.3), { bevel: 1, shadow: false, outline: false, lift: -0.1 });
      for (const [n, f, r, y] of [[12, 0.22, 4, 176], [6, 0.38, 8, 190]]) {
        for (let i = 0; i < n; i++) {
          const x = (i + hash(i, n) * 0.7) * (320 / n);
          rod(s, [[x, 208], [x + (hash(i, 2) - 0.5) * 14, 90], [x + (hash(i, 3) - 0.5) * 20, -10]], [r * 1.3, r * 0.7], dim(M.fur, f));
        }
        ridge(s, y, 16, dim(M.moss, f * 0.9), n);
      }
      for (const [x, d] of [[10, 1], [308, -1]]) {
        rod(s, [[x, 208], [x + d * 6, 100], [x - d * 2, -10]], [17, 11], dim(M.fur, 0.6), { bevel: 8 });
        for (const k of [1, 2, 3]) rod(s, [[x, 190], [x + d * k * 14, 200], [x + d * k * 20, 208]], [5, 1.5], dim(M.fur, 0.55));
        orb(s, x + d * 6, 120, 5, 9, dim(M.black, 0.9));
      }
      for (let i = 0; i < 46; i++) orb(s, hash(i, 5) * 330, -4 + hash(i, 6) * 34, 13 + hash(i, 7) * 10, 9 + hash(i, 8) * 6, dim(M.moss, 0.28 + hash(i, 9) * 0.22));
      for (let i = 0; i < 12; i++) vine(s, [[14 + i * 27, 14], [20 + i * 27, 30 + hash(i, 1) * 30], [12 + i * 27, 40 + hash(i, 2) * 50]], i + 3, 1.2);
      for (const x of [42, 58, 262, 274]) {
        rod(s, [[x, 204], [x, 196]], 1.4, dim(M.bone, 0.6));
        orb(s, x, 194, 5, 3, dim(M.liquid, 0.7));
      }
      speck(s, 24, 0xa8d860, 60, 190, 11);
    },
  },
  // Campos da Fenda: campo aberto, morros, árvores mortas e a fenda no céu
  wilds: {
    floor: [dim(M.moss, 0.42), dim(M.fur, 0.4), 0x6a44b0], ledge: 'rocha',
    wall(s) {
      sky(s, [0x100820, 0x241040, 0x3e1c5a, 0x5a2a66]);
      speck(s, 70, 0x9a80c0, 0, 100, 2);
      for (const [x, y, ang, len] of [[196, 0, 1.75, 116], [208, 30, 1.2, 44], [182, 52, 2.5, 36]]) {
        crack(s, x, y, ang, len, 0xd8a8ff, x);
        crack(s, x + 2, y, ang, len, 0x8a4ac8, x);
      }
      ridge(s, 160, 40, dim(M.corrupt, 0.45), 4);
      ridge(s, 188, 18, dim(M.moss, 0.25), 8);
      deadTree(s, 30, 130, dim(M.fur, 0.5), 1);
      deadTree(s, 290, 100, dim(M.fur, 0.5), 2);
      for (const [x, h] of [[66, 30], [254, 44]]) form(s, poly([[x - 8, 208], [x - 5, 208 - h], [x + 4, 202 - h], [x + 9, 208]]), dim(M.stone, 0.55), { bevel: 5 });
      for (let x = 2; x < 320; x += 7) line(s, [[x, 204], [x + (hash(x, 1) - 0.5) * 6, 196 - hash(x, 2) * 8]], 0x2a3a22, 1);
    },
  },
  // treino: o quintal do velho, a cerca e o poste onde a sombra fica amarrada
  training: {
    floor: [dim(M.fur, 0.7), dim(M.fur, 0.45), 0x7a5a2a], ledge: 'tabua',
    wall(s) {
      sky(s, [0x1a1430, 0x3a2444, 0x6a3a48, 0x9a5a48]);
      ridge(s, 150, 30, dim(M.corrupt, 0.4), 12);
      house(s, 224, 74, 70, dim(M.fur, 0.6), dim(M.wine, 0.6), dim(M.gold, 0.8));
      box(s, 276, 92, 10, 30, dim(M.stone, 0.5));
      for (let x = 4; x < 224; x += 16) box(s, x, 174 + hash(x, 3) * 8, 6, 34, dim(M.fur, 0.6));
      for (const y of [184, 196]) rod(s, [[-4, y], [222, y + 2]], 1.6, dim(M.fur, 0.55));
      box(s, 154, 86, 12, 122, dim(M.fur, 0.8), { bevel: 5 });
      for (const [x, y] of [[96, 204], [226, 204]]) {
        chain(s, [160, 100], [x, y], M.iron, 2.6);
        box(s, x - 5, y - 8, 10, 10, dim(M.iron, 0.9));
      }
      deadTree(s, 36, 120, dim(M.fur, 0.45), 3);
    },
  },
  // Sombra Interior: o quarto do herói partido em pedaços que boiam no escuro
  inner: {
    floor: [dim(M.black, 1.6), dim(M.black, 1.1), 0x6a1030], ledge: 'caco',
    wall(s) {
      sky(s, [0x020106, 0x0a0410, 0x1a0818]);
      speck(s, 50, 0x6a3a5a, 0, 200, 13);
      for (const [x, y, f] of [[50, 120, 0.5], [264, 96, 0.55], [150, 180, 0.35]]) {
        form(s, poly([[x - 26, y], [x + 22, y - 4], [x + 8, y + 10], [x - 4, y + 18], [x - 16, y + 9]]), dim(M.corrupt, f), { bevel: 4, seed: x });
      }
      box(s, 26, 100, 46, 20, dim(M.navy, 0.7));
      box(s, 28, 94, 14, 8, dim(M.white, 0.3));
      box(s, 250, 40, 30, 56, dim(M.fur, 0.6));
      orb(s, 265, 62, 9, 16, dim(M.steel, 0.55));
      crack(s, 262, 50, 1.9, 26, 0xc8d8ff, 4);
      box(s, 92, 34, 40, 32, dim(M.fur, 0.55));
      box(s, 96, 38, 32, 24, dim(M.wine, 0.6));
      for (let i = 0; i < 6; i++) vine(s, [[30 + i * 52, -4], [44 + i * 52, 40], [24 + i * 56, 60 + hash(i, 1) * 90]], i + 9, 1.6);
      for (let i = 0; i < 5; i++) crack(s, 20 + i * 70, 204, -1.6 + (i - 2) * 0.2, 46, 0x8a1830, i + 1);
    },
  },
  // Bosque de Vidro: árvores de cristal
  glass: {
    floor: [dim(M.scale, 0.55), dim(M.scale, 0.3), 0x8ff0e0], ledge: 'cristal',
    wall(s) {
      sky(s, [0x04161c, 0x0a2c36, 0x16485a]);
      speck(s, 80, 0xbff8ee, 0, 190, 17);
      ridge(s, 184, 14, dim(M.scale, 0.3), 21);
      for (const [x, h, f] of [[26, 140, 0.6], [86, 80, 0.32], [236, 96, 0.34], [292, 150, 0.6]]) {
        rod(s, [[x, 208], [x, 208 - h]], [5, 2], dim(M.steel, f));
        for (let i = 0; i < 5; i++) crystals(s, x, 208 - h + i * 16, -Math.PI / 2 + (i % 2 ? 1 : -1) * (0.3 + i * 0.18), 3, 16 + i * 4, dim(M.scale, f + 0.1), x + i);
      }
      for (const x of [58, 140, 206, 262]) crystals(s, x, 208, -Math.PI / 2, 4, 18, dim(M.scale, 0.5), x);
    },
  },
  // Ruínas Suspensas: céu aberto, ilhas de pedra presas por correntes, torre caída
  ruins: {
    floor: [dim(M.bone, 0.45), dim(M.stone, 0.4), 0x9a8a5a], ledge: 'rocha',
    wall(s) {
      sky(s, [0x1a2448, 0x32406a, 0x5a5a84, 0x8a7a8a]);
      for (let i = 0; i < 16; i++) orb(s, hash(i, 31) * 320, 120 + hash(i, 32) * 80, 26 + hash(i, 33) * 20, 6, dim(M.white, 0.45), { outline: false, shadow: false });
      const island = (x, y, w, f) => {
        form(s, poly([[x - w, y], [x + w, y - 2], [x + w * 0.4, y + w * 0.6], [x, y + w * 1.1], [x - w * 0.6, y + w * 0.5]]), dim(M.stone, f), { bevel: 5, seed: x });
        box(s, x - w, y - 5, w * 2, 6, dim(M.moss, f * 0.8));
      };
      island(52, 80, 36, 0.55);
      island(270, 56, 30, 0.45);
      island(206, 128, 18, 0.4);
      for (const x of [34, 68]) box(s, x, 44 + (x % 7) * 3, 9, 34 - (x % 7) * 3, dim(M.bone, 0.5));
      chain(s, [70, 96], [206, 126], dim(M.iron, 0.8), 2.4);
      chain(s, [266, 80], [216, 126], dim(M.iron, 0.8), 2.4);
      form(s, poly([[238, 208], [262, 118], [288, 128], [276, 208]]), dim(M.bone, 0.38), { bevel: 6 });
      bell(s, 30, 172, 1.1, dim(M.gold, 0.4));
    },
  },
  // Mar de Cinzas: dunas, móveis queimados meio enterrados e brasas
  ash: {
    floor: [dim(M.stone, 0.6), dim(M.stone, 0.38), 0xb85a2a], ledge: 'brasa',
    wall(s) {
      sky(s, [0x140c0c, 0x2a1612, 0x4a2418, 0x6a3420]);
      orb(s, 70, 60, 22, 22, dim(M.redfur, 0.7));
      ridge(s, 150, 30, dim(M.stone, 0.28), 41);
      box(s, 214, 110, 6, 70, M.black);
      box(s, 252, 120, 6, 60, M.black);
      for (const y of [116, 140]) rod(s, [[216, y], [256, y + 8]], 2, M.black);
      ridge(s, 180, 22, dim(M.stone, 0.4), 43);
      for (const [x, a] of [[40, -8], [120, 10], [284, -4]]) {
        box(s, x, 178, 22, 4, M.black);
        rod(s, [[x + 2, 180], [x + 2 + a, 158]], 1.6, M.black);
        rod(s, [[x + 20, 180], [x + 20, 196]], 1.6, M.black);
      }
      ridge(s, 200, 8, dim(M.stone, 0.5), 47);
      speck(s, 90, 0xe08a3a, 30, 204, 19);
      speck(s, 140, 0x8a8290, 0, 204, 23);
    },
  },
  // Catedral dos Ecos: nave alta, rosácea, colunas e o molde do sino
  cathedral: {
    floor: [dim(M.porcelain, 0.36), dim(M.stone, 0.35), 0xdcab3a], ledge: 'lapide',
    wall(s) {
      sky(s, [0x08060e, 0x140e1c, 0x241624]);
      orb(s, 160, 46, 36, 36, dim(M.stone, 0.55));
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        orb(s, 160 + Math.cos(a) * 22, 46 + Math.sin(a) * 22, 8, 8, dim([M.gold, M.wine, M.navy, M.scale][i % 4], 0.75));
      }
      orb(s, 160, 46, 9, 9, dim(M.gold, 0.8));
      for (const [x, r, f] of [[94, 4, 0.3], [226, 4, 0.3], [58, 7, 0.45], [262, 7, 0.45], [14, 11, 0.6], [306, 11, 0.6]]) {
        const d = x < 160 ? 1 : -1;
        box(s, x - r, 0, r * 2, 204, dim(M.stone, f), { bevel: r });
        box(s, x - r - 3, 190, r * 2 + 6, 14, dim(M.stone, f));
        rod(s, [[x, 40], [x + d * 24, 8], [x + d * 52, -6]], r * 0.45, dim(M.stone, f));
      }
      form(s, poly([[120, 208], [132, 152], [188, 152], [200, 208]]), dim(M.redfur, 0.35), { bevel: 8 });
      orb(s, 160, 153, 28, 5, dim(M.gold, 0.55));
      for (const x of [34, 40, 46, 274, 280, 286]) {
        box(s, x, 190 - (x % 5) * 2, 3, 14 + (x % 5) * 2, dim(M.bone, 0.6));
        orb(s, x + 1.5, 186 - (x % 5) * 2, 1.5, 3, M.gold);
      }
    },
  },
  // Salão do Sino: o sino enorme no alto, cortinas vinho e sinos menores
  bellhall: {
    floor: [dim(M.wine, 0.5), dim(M.black, 1.4), 0xdcab3a], ledge: 'lapide',
    wall(s) {
      sky(s, [0x0c0616, 0x1a0c2c, 0x2a1240]);
      chain(s, [160, -4], [160, 24], dim(M.gold, 0.6), 4);
      bell(s, 160, 24, 3.4, dim(M.gold, 0.3));
      crack(s, 166, 40, 1.8, 50, 0x9a5cc4, 3);
      for (const [x, y] of [[88, 34], [232, 34]]) {
        chain(s, [x, -4], [x, y], dim(M.gold, 0.6), 2.4);
        bell(s, x, y, 1.1, dim(M.gold, 0.45));
      }
      for (const [x, d] of [[0, 1], [320, -1]]) {
        for (let i = 3; i >= 0; i--) form(s, poly([[x, -4], [x + d * (22 + i * 14), -4], [x + d * (10 + i * 12), 90], [x + d * (26 + i * 10), 208], [x, 208]]), dim(M.wine, 0.7 - i * 0.11), { bevel: 7, seed: i + d });
        box(s, x + d * 6 - 10, 116, 20, 5, dim(M.gold, 0.6));
      }
      for (let y = 176; y < 204; y += 10) box(s, 80 - (y - 176), y, 160 + (y - 176) * 2, 9, dim(M.stone, 0.35));
    },
  },
  // o Reflexo: a caverna do limbo, cristais e o espelho embaçado
  limbo: {
    floor: [dim(M.corrupt, 0.6), dim(M.black, 1.3), 0x9a5cc4], ledge: 'cristal',
    wall(s) {
      sky(s, [0x07030e, 0x140822, 0x200e30]);
      orb(s, 160, 112, 54, 82, dim(M.iron, 0.8));
      orb(s, 160, 112, 47, 75, dim(M.steel, 0.3));
      for (const [x, y] of [[138, 60], [148, 52]]) line(s, [[x, y], [x - 12, y + 60]], 0x5a6a8a, 1);
      for (let i = 0; i < 18; i++) {
        const x = i * 19 + hash(i, 1) * 10;
        const h = 18 + hash(i, 2) * 46 * (Math.abs(i - 8.5) / 8.5 + 0.2);
        form(s, poly([[x - 9, -4], [x + 9, -4], [x + (hash(i, 3) - 0.5) * 6, h]]), dim(M.black, 1.5), { bevel: 5, seed: i });
      }
      for (const [x, len] of [[18, 70], [66, 36], [256, 42], [300, 78]]) crystals(s, x, 208, -Math.PI / 2, 5, len, dim(M.corrupt, 0.75), x);
    },
  },
};

export function paintScene(theme) {
  const { wall: draw, floor: [top, body, edge] } = SCENES[theme];
  const wall = surface(320, 240);
  draw(wall);
  // chão: lajes e entulho, com o material do lugar
  const floor = surface(320, 36);
  form(floor, rect(-4, 0, 328, 40), dim(M.black, 0.8), { bevel: 1, outline: false });
  for (let col = 0; col < 12; col++) {
    const x = col * 28 - 6;
    form(floor, poly([[x, 0], [x + 27, 0], [x + 26, 9], [x + 1, 10]]), top, { bevel: 4, seed: col });
    form(floor, poly([[x + 14, 11], [x + 41, 11], [x + 40, 22], [x + 15, 23]]), body, { bevel: 4, seed: col + 30, lift: -0.1 });
  }
  for (let i = 0; i < 26; i++) form(floor, ellipse(hash(i, 1) * 320, 4 + hash(i, 2) * 28, 1.5 + hash(i, 3) * 4, 1 + hash(i, 4) * 2), body, { bevel: 3, seed: i });
  line(floor, [[0, 0], [320, 0]], edge, 1);
  return { wall, floor };
}

// ---------- plataformas (69x20): o topo, onde se pisa, fica sempre em y=2 ----------
const slab = (s, mat, h = 6) => form(s, poly([[2, 2], [67, 2], [65, 2 + h], [4, 2 + h]]), mat, { bevel: 4 });
const LEDGES = {
  maca(s) {
    slab(s, dim(M.white, 0.7));
    rod(s, [[8, 8], [20, 17]], 1.2, M.iron);
    rod(s, [[61, 8], [49, 17]], 1.2, M.iron);
    for (const x of [20, 49]) orb(s, x, 17, 2.4, 2.4, M.iron);
  },
  cano(s) {
    rod(s, [[5, 6], [64, 6]], 4, M.iron);
    for (const x of [12, 34, 56]) box(s, x, 1, 5, 11, M.steel);
  },
  passarela(s) {
    slab(s, M.iron, 4);
    for (let x = 6; x < 62; x += 8) line(s, [[x, 6], [x + 6, 13]], 0x66626e, 1);
    line(s, [[5, 13], [64, 13]], 0x44424f, 2);
  },
  telha(s) {
    for (let x = 2; x < 62; x += 10) form(s, poly([[x, 2], [x + 12, 2], [x + 10, 10], [x + 6, 13], [x + 2, 10]]), dim(M.wine, 0.8), { bevel: 4, seed: x });
  },
  tabua(s) {
    slab(s, M.fur);
    for (const x of [10, 56]) box(s, x, 7, 4, 10, dim(M.fur, 0.7));
    studs(s, [[7, 4], [62, 4]], M.iron, 1.4);
  },
  galho(s) {
    rod(s, [[3, 6], [34, 8], [66, 5]], [4, 3], M.fur);
    rod(s, [[46, 8], [54, 16]], [2, 0.6], M.fur);
    for (const x of [8, 20, 44, 60]) orb(s, x, 3, 6, 2.6, M.moss);
  },
  rocha(s) {
    form(s, poly([[2, 2], [67, 2], [60, 9], [44, 14], [30, 10], [18, 17], [6, 8]]), dim(M.stone, 0.85), { bevel: 5 });
    for (let x = 4; x < 66; x += 9) orb(s, x + 2, 3, 5, 1.8, M.moss);
  },
  caco(s) {
    form(s, poly([[2, 2], [67, 2], [52, 9], [40, 17], [28, 8], [10, 12]]), M.corrupt, { bevel: 4 });
  },
  cristal(s) {
    slab(s, M.scale, 5);
    for (const [x, l] of [[14, 9], [34, 12], [54, 8]]) form(s, poly([[x - 5, 6], [x + 5, 6], [x, 7 + l]]), M.scale, { bevel: 3, seed: x });
  },
  brasa(s) {
    slab(s, dim(M.black, 2), 8);
    for (const x of [16, 34, 50]) crack(s, x, 3, 1.3, 8, 0xe07a2a, x);
  },
  lapide(s) {
    slab(s, M.stone);
    for (let i = 0; i < 4; i++) form(s, poly([[8 + i * 15, 7], [20 + i * 15, 7], [14 + i * 15, 13 + (i % 2) * 5]]), dim(M.stone, 0.7), { bevel: 3, seed: i });
    studs(s, [[6, 5], [63, 5]], M.gold, 1.8);
  },
};

export function paintLedge(theme) {
  const s = surface(69, 20);
  LEDGES[SCENES[theme].ledge](s);
  return s;
}

// Cria (uma vez) e devolve as chaves das texturas do tema.
export function arenaTextures(scene, theme) {
  const keys = { wall: `arena-${theme}`, floor: `arena-floor-${theme}`, ledge: `arena-ledge-${theme}` };
  if (!scene.textures.exists(keys.wall)) {
    const { wall, floor } = paintScene(theme);
    upload(scene, keys.wall, wall);
    upload(scene, keys.floor, floor);
    upload(scene, keys.ledge, paintLedge(theme));
  }
  return keys;
}
