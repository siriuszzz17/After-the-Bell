// Atalhos para pintar o mundo com o motor de escultura (dados puros). Medidas em pixels de tela.
import { dot, ellipse, form, hash, INK, line, poly, tube, vnoise } from './sculpt.js';

export { dot, ellipse, form, hash, INK, line, poly, tube, vnoise };

const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
const rgb = (r, g, b) => (clamp(r) << 16) | (clamp(g) << 8) | clamp(b);
export const shade = (c, f) => rgb((c >> 16) * f, ((c >> 8) & 255) * f, (c & 255) * f);
export const mix = (a, b, t) => rgb((a >> 16) + ((b >> 16) - (a >> 16)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, (a & 255) + ((b & 255) - (a & 255)) * t);

// ---------- texturas ----------
const smooth = (x, y, s) => (vnoise(x / 6, y / 6, s) - 0.5) * 0.12;
export const TEX = {
  flat: smooth,
  stone: (x, y, s) => (vnoise(x / 5, y / 5, s) - 0.5) * 0.28 + (hash(x, y, s) < 0.05 ? -0.2 : 0),
  grain: (x, y, s) => (vnoise(x / 14, y / 1.6, s) - 0.5) * 0.3,
  upright: (x, y, s) => (vnoise(x / 1.6, y / 14, s) - 0.5) * 0.3,
  leaf: (x, y, s) => (vnoise(x / 2.2, y / 2.2, s) - 0.5) * 0.55 + (hash(x, y, s) < 0.05 ? 0.3 : 0),
  cloth: (x, y, s) => Math.sin(x * 0.5 + vnoise(x / 9, y / 12, s) * 5) * 0.11,
  metal: (x, y, s) => (vnoise(x / 11, y / 2, s) - 0.5) * 0.2 + (hash(x, y, s) < 0.01 ? 0.4 : 0),
  rough: (x, y, s) => (hash(x, y, s) - 0.5) * 0.22 + (vnoise(x / 7, y / 7, s) - 0.5) * 0.2,
};

// Um material a partir de uma cor: sombras puxam para o roxo, luzes para o amarelado.
const cache = new Map();
export function mat(base, tex = TEX.flat) {
  const key = `${base}-${tex.name}`;
  if (!cache.has(key)) {
    const ramp = [0.38, 0.56, 0.76, 0.93, 1.06, 1.2].map((f) => (f < 1 ? mix(shade(base, f), 0x2a1440, (1 - f) * 0.4) : mix(shade(base, f), 0xfff2c8, (f - 1) * 1.1)));
    cache.set(key, { ramp, rim: mix(shade(base, 0.6), 0x8a6fd0, 0.35), tex });
  }
  return cache.get(key);
}

export const rect = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);

// Bloco com volume.
export const block = (s, x, y, w, h, m, opts = {}) => form(s, rect(x, y, w, h), m, { bevel: 4, shadow: false, ...opts });

export const fill = (s, x, y, w, h, color) => {
  for (let j = Math.max(0, Math.floor(y)); j < Math.min(s.h, y + h); j++) {
    for (let i = Math.max(0, Math.floor(x)); i < Math.min(s.w, x + w); i++) s.px[j * s.w + i] = color;
  }
};

// Chão que se repete: cada pixel sai de uma função.
export const paintAll = (s, fn) => {
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px[y * s.w + x] = fn(x, y);
};

// Sombra no chão sob um objeto: um xadrez escuro, sem precisar de transparência.
export function ground(s, cx, cy, rx, ry, color = 0x241830) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d <= 1 && (d < 0.55 || (x + y) % 2 === 0)) dot(s, x, y, color);
    }
  }
}

// Vidro: degradê do céu, um brilho atravessado e a moldura.
export function glass(s, x, y, w, h, frame = mat(0xe6e0d0), top = 0x9fd4ee, bottom = 0x35567e, panes = [2, 2]) {
  block(s, x - 3, y - 3, w + 6, h + 6, frame, { bevel: 3 });
  fill(s, x - 1, y - 1, w + 2, h + 2, INK);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      let c = mix(top, bottom, j / h);
      const d = (i + j) % Math.round(w * 1.3);
      if (d > w * 0.35 && d < w * 0.5) c = mix(c, 0xffffff, 0.45);
      dot(s, x + i, y + j, c);
    }
  }
  const [cols, rows] = panes;
  for (let i = 1; i < cols; i++) block(s, x + (w * i) / cols - 1, y, 3, h, frame, { bevel: 2 });
  for (let j = 1; j < rows; j++) block(s, x, y + (h * j) / rows - 1, w, 3, frame, { bevel: 2 });
}

// Porta de madeira com duas almofadas e maçaneta.
export function door(s, x, y, w, h, wood = mat(0x8a5230, TEX.upright)) {
  block(s, x - 3, y - 3, w + 6, h + 3, mat(0x5a3422, TEX.grain), { bevel: 3 });
  block(s, x, y, w, h, wood, { bevel: 3 });
  for (const [py, ph] of [[0.08, 0.36], [0.53, 0.36]]) {
    fill(s, x + 4, y + h * py - 1, w - 8, h * ph + 2, shade(wood.ramp[1], 0.8));
    block(s, x + 5, y + h * py, w - 10, h * ph, wood, { bevel: 5, lift: 0.05 });
  }
  form(s, ellipse(x + w - 7, y + h * 0.52, 2.6, 2.6), mat(0xe0aa3a, TEX.metal), { bevel: 3, shadow: false });
}
