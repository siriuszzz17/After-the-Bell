// Cenários da arena em pixel art: parede de pedra em camadas, arcos, o detalhe de cada lugar, chão e plataformas.
// Desenhado a 320x240 e ampliado 2x. Fica escuro de propósito: o chefe é quem aparece.
import { chain, crack, crystals, ellipse, form, hash, line, MATERIALS as M, poly, studs, surface, tube, vine } from './sculpt.js';

const dim = (mat, f) => {
  const shade = (c) => (((c >> 16) * f) << 16) | ((((c >> 8) & 255) * f) << 8) | ((c & 255) * f);
  return { ...mat, ramp: mat.ramp.map(shade), rim: shade(mat.rim) };
};

const THEMES = {
  hospital: { wall: M.white, f: 0.2, accent: 0x2a5a66, props: 'hospital' },
  metro: { wall: M.stone, f: 0.55, accent: 0x6a3a1a, props: 'metro' },
  dam: { wall: M.scale, f: 0.55, accent: 0x1e6a70, props: 'dam' },
  drowned: { wall: M.stone, f: 0.5, accent: 0x3a3478, props: 'drowned' },
  square: { wall: M.stone, f: 0.6, accent: 0x5a2a4a, props: 'square' },
  bell: { wall: M.corrupt, f: 0.42, accent: 0x6a44b0, props: 'bell' },
  limbo: { wall: M.flesh, f: 0.3, accent: 0x6a1030, props: 'limbo' },
};

function paint(theme) {
  const { wall, f, accent, props } = THEMES[theme];
  const s = surface(320, 240);
  const far = dim(wall, f * 0.55);
  const mid = dim(wall, f);
  const near = dim(wall, f * 1.3);
  // fundo liso
  form(s, poly([[-4, -4], [324, -4], [324, 244], [-4, 244]]), far, { bevel: 1, outline: false, lift: -0.16 });
  // blocos de pedra
  for (let row = 0; row < 14; row++) {
    for (let col = -1; col < 12; col++) {
      const [x, y] = [col * 30 + (row % 2) * 15, row * 15];
      form(s, poly([[x + 1, y + 1], [x + 29, y + 1], [x + 29, y + 14], [x + 1, y + 14]]), far, { bevel: 3, seed: row * 13 + col, shadow: false, lift: (hash(col, row) - 0.5) * 0.22 });
    }
  }
  // duas fileiras de arcos, como uma galeria funda
  for (const [top, height, mat] of [[26, 66, mid], [112, 78, mid]]) {
    for (let i = 0; i < 4; i++) {
      const x = 16 + i * 80;
      const arch = [[x, top + height], [x, top + 24], [x + 6, top + 12], [x + 16, top + 3], [x + 24, top], [x + 32, top + 3], [x + 42, top + 12], [x + 48, top + 24], [x + 48, top + height]];
      form(s, poly(arch), dim(M.black, 0.8), { bevel: 4, seed: i });
      form(s, tube(arch.slice(1, -1), [4, 4]), mat, { bevel: 4, seed: i + 4 });
      for (const [kx, ky] of arch.slice(2, -2)) form(s, ellipse(kx, ky, 2.4, 2.4), near, { bevel: 2 });
      for (const px of [x, x + 48]) {
        form(s, poly([[px - 4, top + 24], [px + 4, top + 24], [px + 4, top + height], [px - 4, top + height]]), mat, { bevel: 4, seed: px });
        form(s, poly([[px - 7, top + 20], [px + 7, top + 20], [px + 4, top + 28], [px - 4, top + 28]]), near, { bevel: 3 });
      }
    }
    form(s, poly([[-4, top + height], [324, top + height], [324, top + height + 7], [-4, top + height + 7]]), near, { bevel: 3, seed: top });
    for (let x = 4; x < 320; x += 12) form(s, poly([[x, top + height + 7], [x + 7, top + height + 7], [x + 5, top + height + 12], [x + 2, top + height + 12]]), mat, { bevel: 2 });
  }
  const P = (mat) => dim(mat, 0.55);
  if (props === 'hospital') {
    for (const x of [56, 216]) {
      for (const dx of [-12, 2]) form(s, poly([[x + dx, 52], [x + dx + 10, 52], [x + dx + 10, 78], [x + dx, 78]]), P(M.scale), { bevel: 3 });
      form(s, poly([[x - 3, 36], [x + 3, 36], [x + 3, 41], [x + 8, 41], [x + 8, 47], [x + 3, 47], [x + 3, 52], [x - 3, 52], [x - 3, 47], [x - 8, 47], [x - 8, 41], [x - 3, 41]]), P(M.red), { bevel: 2 });
    }
    for (const x of [20, 140, 268]) {
      form(s, poly([[x, 178], [x + 34, 178], [x + 34, 186], [x, 186]]), P(M.white), { bevel: 3 });
      form(s, tube([[x + 4, 186], [x + 4, 198]], [1.4, 1.4]), P(M.iron), { bevel: 1 });
      form(s, tube([[x + 30, 186], [x + 30, 198]], [1.4, 1.4]), P(M.iron), { bevel: 1 });
      form(s, tube([[x + 40, 198], [x + 40, 156], [x + 46, 154]], [1, 1]), P(M.steel), { bevel: 1 });
      form(s, ellipse(x + 46, 160, 3.5, 6), P(M.liquid), { bevel: 3 });
    }
  } else if (props === 'metro') {
    for (const y of [14, 22, 104]) form(s, tube([[-4, y], [90, y + 3], [200, y - 2], [324, y + 2]], [3.4, 3.4]), P(M.iron), { bevel: 3, seed: y });
    for (const x of [44, 150, 260]) {
      chain(s, [x, 0], [x + 4, 46], P(M.iron), 2.6);
      form(s, poly([[x - 4, 46], [x + 12, 46], [x + 16, 58], [x - 8, 58]]), P(M.gold), { bevel: 4 });
    }
    for (let x = 0; x < 320; x += 22) form(s, poly([[x, 196], [x + 14, 196], [x + 16, 202], [x - 2, 202]]), P(M.bone), { bevel: 2 });
  } else if (props === 'dam') {
    for (const x of [40, 120, 200, 280]) {
      form(s, ellipse(x, 100, 12, 12), P(M.iron), { bevel: 6 });
      form(s, ellipse(x, 100, 8, 8), P(M.black), { bevel: 3 });
      for (const [w, a] of [[5, 0x3a8a90], [2, 0x8fd8d0]]) line(s, [[x, 106], [x + 2, 160], [x - 1, 206]], a, w, true);
    }
    for (let y = 190; y < 208; y += 4) for (let x = (y % 8) * 3; x < 320; x += 24) line(s, [[x, y], [x + 12, y]], accent, 1);
  } else if (props === 'drowned') {
    for (const [x, h] of [[8, 60], [96, 44], [188, 70], [276, 50]]) {
      form(s, poly([[x, 208], [x, 208 - h], [x + 20, 208 - h - 18], [x + 40, 208 - h], [x + 40, 208]]), P(M.navy), { bevel: 4, seed: x });
      for (const dx of [8, 24]) form(s, poly([[x + dx, 214 - h], [x + dx + 8, 214 - h], [x + dx + 8, 224 - h], [x + dx, 224 - h]]), P(M.gold), { bevel: 2 });
    }
    for (let x = 0; x < 320; x += 26) line(s, [[x, 196 + (x % 3) * 3], [x + 16, 196 + (x % 3) * 3]], accent, 1);
  } else if (props === 'square') {
    form(s, poly([[138, 40], [182, 40], [186, 208], [134, 208]]), P(M.stone), { bevel: 10 });
    form(s, poly([[130, 44], [160, 8], [190, 44]]), P(M.wine), { bevel: 8 });
    form(s, ellipse(160, 66, 15, 15), P(M.porcelain), { bevel: 4 });
    line(s, [[160, 66], [160, 55]], 0x0a0612, 2);
    line(s, [[160, 66], [168, 70]], 0x0a0612, 2);
    for (const x of [18, 70, 232, 290]) {
      form(s, tube([[x, 208], [x, 170]], [2, 2]), P(M.iron), { bevel: 2 });
      form(s, ellipse(x, 166, 4, 5), P(M.gold), { bevel: 4 });
    }
  } else if (props === 'bell') {
    for (const [x, y, k] of [[40, 40, 1], [280, 46, 1.1], [160, 22, 1.5]]) {
      chain(s, [x, -4], [x, y], P(M.gold), 2.4);
      form(s, poly([[x - 5 * k, y], [x + 5 * k, y], [x + 9 * k, y + 12 * k], [x + 14 * k, y + 20 * k], [x - 14 * k, y + 20 * k], [x - 9 * k, y + 12 * k]]), P(M.gold), { bevel: 8, seed: x });
      crack(s, x + 2, y + 4, 1.8, 16 * k, M.corrupt.ramp[4], x);
    }
    for (const x of [6, 310]) {
      form(s, poly([[x - 9, 30], [x + 9, 30], [x + 7, 120], [x, 108], [x - 7, 122]]), P(M.wine), { bevel: 4 });
      studs(s, [[x, 48]], P(M.gold), 3);
    }
  } else {
    for (const [x, len] of [[20, 60], [70, 40], [250, 46], [300, 68]]) crystals(s, x, 208, -Math.PI / 2, 4, len, dim(M.corrupt, 0.6), x);
    for (let i = 0; i < 6; i++) crack(s, 30 + i * 54, 10 + (i % 2) * 40, 1.7, 80, 0x8a1830, i + 1);
  }
  // o que cresceu por cima de tudo
  for (let i = 0; i < 9; i++) {
    const x = 10 + i * 38 + hash(i, 4) * 16;
    const len = 20 + hash(i, 9) * 60;
    vine(s, [[x, -4], [x + 6, len * 0.5], [x - 3, len]], i + 3, 1.2);
  }
  // chão: lajes e entulho
  const floor = surface(320, 36);
  form(floor, poly([[-4, 0], [324, 0], [324, 40], [-4, 40]]), dim(M.black, 0.8), { bevel: 1, outline: false });
  for (let col = 0; col < 12; col++) {
    const x = col * 28 - 6;
    form(floor, poly([[x, 0], [x + 27, 0], [x + 26, 9], [x + 1, 10]]), near, { bevel: 4, seed: col });
    form(floor, poly([[x + 14, 11], [x + 41, 11], [x + 40, 22], [x + 15, 23]]), mid, { bevel: 4, seed: col + 30, lift: -0.1 });
  }
  for (let i = 0; i < 26; i++) form(floor, ellipse(hash(i, 1) * 320, 4 + hash(i, 2) * 28, 1.5 + hash(i, 3) * 4, 1 + hash(i, 4) * 2), mid, { bevel: 3, seed: i });
  line(floor, [[0, 0], [320, 0]], accent, 1);
  return { wall: s, floor };
}

// Laje talhada, com pontas de pedra penduradas.
function ledge() {
  const s = surface(69, 20);
  form(s, poly([[2, 2], [67, 2], [65, 8], [4, 8]]), M.stone, { bevel: 4 });
  for (let i = 0; i < 4; i++) form(s, poly([[8 + i * 15, 7], [20 + i * 15, 7], [14 + i * 15, 13 + (i % 2) * 5]]), dim(M.stone, 0.7), { bevel: 3, seed: i });
  studs(s, [[6, 5], [63, 5]], M.gold, 1.8);
  line(s, [[4, 2], [65, 2]], M.stone.ramp[5], 1, true);
  vine(s, [[52, 3], [58, 10], [56, 18]], 4, 0.9);
  return s;
}

function upload(scene, key, s) {
  const texture = scene.textures.createCanvas(key, s.w, s.h);
  const image = texture.getContext().createImageData(s.w, s.h);
  s.px.forEach((color, i) => {
    if (color >= 0) image.data.set([color >> 16, (color >> 8) & 255, color & 255, 255], i * 4);
  });
  texture.getContext().putImageData(image, 0, 0);
  texture.refresh();
}

// Cria (uma vez) e devolve as chaves das texturas do tema.
export function arenaTextures(scene, theme) {
  const keys = { wall: `arena-${theme}`, floor: `arena-floor-${theme}`, ledge: 'arena-ledge' };
  if (!scene.textures.exists(keys.wall)) {
    const { wall, floor } = paint(theme);
    upload(scene, keys.wall, wall);
    upload(scene, keys.floor, floor);
  }
  if (!scene.textures.exists(keys.ledge)) upload(scene, keys.ledge, ledge());
  return keys;
}
