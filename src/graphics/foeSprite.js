// O sprite do mapa nasce do mesmo corpo da arena (puro): monta as partes numa imagem só, mexe cada uma
// como o boneco faria e reduz. Assim a sombra que anda é a mesma que luta.
import { FOE_ART } from './foeArt.js';
import { INK, surface } from './sculpt.js';

export const FRAMES = 4;
// quantos pixels da arte viram um pixel na tela
const SHRINK = { sentinela: 1.35, ancestral: 1.35, errante: 1.5, densa: 1.45, carapaca: 1.5, espreitadora: 1.5, treino: 1.5, interior: 1.45 };
const MARGIN = 8; // folga para o balanço das partes

function bounds(art) {
  const boxes = art.parts.map((p) => [p.at[0] - p.pivot[0], p.at[1] - p.pivot[1], p.w, p.h]);
  return [
    Math.min(...boxes.map((b) => b[0])) - MARGIN,
    Math.min(...boxes.map((b) => b[1])) - MARGIN,
    Math.max(...boxes.map((b) => b[0] + b[2])) + MARGIN,
    Math.max(...boxes.map((b) => b[1] + b[3])) + MARGIN,
  ];
}

// Carimba uma parte girada e deslocada: cada pixel de destino busca o seu na origem.
function stamp(target, source, part, [left, top], dy, angle) {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const [ox, oy] = [part.at[0] - left, part.at[1] + dy - top];
  const reach = Math.ceil(Math.hypot(source.w, source.h));
  for (let y = Math.max(0, Math.floor(oy - reach)); y < Math.min(target.h, oy + reach); y++) {
    for (let x = Math.max(0, Math.floor(ox - reach)); x < Math.min(target.w, ox + reach); x++) {
      const [rx, ry] = [x + 0.5 - ox, y + 0.5 - oy];
      const sx = Math.floor(rx * c + ry * s + part.pivot[0]);
      const sy = Math.floor(ry * c - rx * s + part.pivot[1]);
      if (sx < 0 || sy < 0 || sx >= source.w || sy >= source.h) continue;
      const color = source.px[sy * source.w + sx];
      if (color >= 0) target.px[y * target.w + x] = color;
    }
  }
}

// Reduz por blocos: vale a cor mais comum, mas olho e núcleo nunca somem.
function shrink(big, factor, accent) {
  const small = surface(Math.ceil(big.w / factor), Math.ceil(big.h / factor));
  for (let y = 0; y < small.h; y++) {
    for (let x = 0; x < small.w; x++) {
      const tally = new Map();
      let cells = 0;
      let filled = 0;
      let bright = -1;
      for (let by = Math.floor(y * factor); by < Math.min(big.h, Math.ceil((y + 1) * factor)); by++) {
        for (let bx = Math.floor(x * factor); bx < Math.min(big.w, Math.ceil((x + 1) * factor)); bx++) {
          cells++;
          const color = big.px[by * big.w + bx];
          if (color < 0) continue;
          filled++;
          if (accent.includes(color)) bright = color;
          tally.set(color, (tally.get(color) ?? 0) + 1);
        }
      }
      if (bright >= 0) small.px[y * small.w + x] = bright;
      else if (filled && filled >= cells * 0.4) {
        small.px[y * small.w + x] = [...tally].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
      }
    }
  }
  // contorno de fora, para descolar do chão
  const edge = [];
  for (let y = 0; y < small.h; y++) {
    for (let x = 0; x < small.w; x++) {
      if (small.px[y * small.w + x] >= 0) continue;
      const solid = (dx, dy) => x + dx >= 0 && y + dy >= 0 && x + dx < small.w && y + dy < small.h && small.px[(y + dy) * small.w + x + dx] >= 0;
      if (solid(1, 0) || solid(-1, 0) || solid(0, 1) || solid(0, -1)) edge.push(y * small.w + x);
    }
  }
  for (const i of edge) small.px[i] = INK;
  return small;
}

// Os quadros do parado, todos do mesmo tamanho e com os pés na última linha.
export function shadowFrames(id) {
  const art = FOE_ART[id];
  const [left, top, right, bottom] = bounds(art);
  const painted = [...art.parts].sort((a, b) => a.z - b.z).map((part) => {
    const s = surface(part.w, part.h);
    part.paint(s);
    return { part, s };
  });
  const frames = Array.from({ length: FRAMES }, (_, f) => {
    const big = surface(right - left, bottom - top);
    const turn = (f / FRAMES) * Math.PI * 2;
    for (const { part, s } of painted) {
      const m = part.motion ?? {};
      const wave = ([amp, , phase]) => amp * Math.sin(turn + phase);
      const dy = (m.bob ? wave(m.bob) : 0) + (m.breathe ? -wave(m.breathe) * 24 : 0);
      stamp(big, s, part, [left, top], Math.round(dy), m.sway ? wave(m.sway) : 0);
    }
    return shrink(big, SHRINK[id] ?? 1.5, art.accent);
  });
  // corta o vazio comum a todos os quadros
  const used = (x, y) => frames.some((s) => s.px[y * s.w + x] >= 0);
  const { w, h } = frames[0];
  const columns = [...Array(w).keys()].filter((x) => [...Array(h).keys()].some((y) => used(x, y)));
  const rows = [...Array(h).keys()].filter((y) => columns.some((x) => used(x, y)));
  // simétrico em volta do núcleo, para o sprite centrar no tile
  const center = Math.round(-left / (SHRINK[id] ?? 1.5));
  const half = Math.max(center - columns[0], columns[columns.length - 1] + 1 - center);
  const [y0, y1] = [rows[0], rows[rows.length - 1] + 1];
  return frames.map((s) => {
    const out = surface(half * 2, y1 - y0);
    for (let y = y0; y < y1; y++) {
      for (let x = 0; x < half * 2; x++) {
        const from = center - half + x;
        if (from >= 0 && from < s.w) out.px[(y - y0) * out.w + x] = s.px[y * s.w + from];
      }
    }
    return out;
  });
}
