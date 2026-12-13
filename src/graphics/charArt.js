import { heroPoint, paintHeroAt } from './heroTitleArt.js';
// Arte dos personagens, sem canvas: cada peça (cabelo, rosto, casaco) é uma camada numa grade,
// ganha o próprio contorno e é empilhada. O resultado é uma lista de cores por pixel.

const OUT = '#1b1020';
const SCLERA = '#08050b';
const RED = '#e0222f';
const VEIN = '#7d2f6a';

export function mix(a, b, t) {
  const at = (s, i) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(at(a, i) * (1 - t) + at(b, i) * t).toString(16).padStart(2, '0')).join('')}`;
}
const dark = (c, t = 0.3) => mix(c, '#24123a', t);
const lite = (c, t = 0.25) => mix(c, '#fff6ea', t);

export function grid(w, h) {
  const cells = new Array(w * h).fill(null);
  const g = { w, h, cells };
  g.set = (x, y, c) => {
    if (x >= 0 && y >= 0 && x < w && y < h) cells[y * w + x] = c;
  };
  g.get = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? cells[y * w + x] : null);
  g.rect = (x, y, rw, rh, c) => {
    for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) g.set(x + i, y + j, c);
  };
  g.ellipse = (cx, cy, rx, ry, c) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) g.set(x, y, c);
      }
    }
  };
  g.poly = (pts, c) => {
    const ys = pts.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const cuts = [];
      pts.forEach(([x1, y1], i) => {
        const [x2, y2] = pts[(i + 1) % pts.length];
        const m = y + 0.5;
        if ((y1 <= m && y2 > m) || (y2 <= m && y1 > m)) cuts.push(x1 + ((m - y1) / (y2 - y1)) * (x2 - x1));
      });
      cuts.sort((a, b) => a - b);
      for (let i = 0; i + 1 < cuts.length; i += 2) {
        for (let x = Math.ceil(cuts[i] - 0.5); x + 0.5 <= cuts[i + 1]; x++) g.set(x, y, c);
      }
    }
  };
  // Desenha uma camada à parte, contorna e cola por cima.
  g.layer = (draw, outline = OUT) => {
    const top = grid(w, h);
    draw(top);
    if (outline) {
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (top.get(x, y)) continue;
          const touches = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
            const n = top.get(x + dx, y + dy);
            return n && n !== outline;
          });
          if (touches) g.set(x, y, outline);
        }
      }
    }
    top.cells.forEach((c, i) => {
      if (c) cells[i] = c;
    });
  };
  return g;
}

const PATCH = { strap: '#26171a', plate: '#9c352c', light: '#b85546', dark: '#6a1a1a', stud: '#c8ccd0' };

const mirrored = (g) => {
  const m = grid(g.w, g.h);
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) m.set(g.w - 1 - x, y, g.get(x, y));
  return m;
};

// ---------------------------------------------------------------- sprite 32x48

function hairBack(g, l, facing, b) {
  const h = l.hair;
  if (l.long) {
    g.layer((t) => t.poly(facing === 'left'
      ? [[14, 10 + b], [27, 10 + b], [29, 34 + b], [17, 34 + b]]
      : [[5, 12 + b], [27, 12 + b], [28, 34 + b], [22, 31 + b], [16, 35 + b], [10, 31 + b], [4, 34 + b]], dark(h, 0.2)));
  }
  if (l.pony && facing !== 'up') {
    g.layer((t) => t.poly(facing === 'left'
      ? [[23, 9 + b], [30, 13 + b], [29, 28 + b], [25, 33 + b], [25, 20 + b]]
      : [[24, 8 + b], [31, 14 + b], [29, 30 + b], [26, 33 + b], [26, 18 + b]], h));
    g.rect(facing === 'left' ? 24 : 25, 12 + b, 4, 2, '#f2c14e');
  }
}

function legs(g, l, side, step) {
  const lift = [step === 1 ? 2 : 0, step === 2 ? 2 : 0];
  const xs = side ? [11, 16] : [10, 17];
  xs.forEach((x, i) => {
    g.layer((t) => {
      t.rect(x, 36, 5, 8 - lift[i], l.pants);
      t.rect(x + 3, 36, 2, 8 - lift[i], dark(l.pants));
      const sx = side ? x - 1 : x;
      t.rect(sx, 43 - lift[i], side ? 6 : 5, 3, l.shoes);
      t.rect(sx, 43 - lift[i], 2, 1, lite(l.shoes, 0.45));
    });
  });
}

function body(g, l, facing, b, step) {
  const side = facing === 'left';
  const shirt = l.shirt;
  const skin = l.skin ?? '#f4c9a5';
  const [x0, x1] = side ? [11, 21] : [9, 23];
  // tronco
  g.layer((t) => {
    t.poly([[x0 + 1, 25 + b], [x1 - 1, 25 + b], [x1, 29 + b], [x1 - 1, 37], [x0 + 1, 37], [x0, 29 + b]], shirt);
    t.rect(x1 - 3, 27 + b, 2, 10 - b, dark(shirt, 0.22));
    t.rect(x0 + 1, 26 + b, 2, 6, lite(shirt, 0.18));
    t.rect(x0 + 1, 35, x1 - x0 - 2, 2, dark(shirt, 0.35));
  });
  if (l.coat) {
    g.layer((t) => {
      t.poly([[x0, 26 + b], [14, 26 + b], [13, 41], [x0 - 2, 40]], shirt);
      t.poly([[side ? 17 : 18, 26 + b], [x1, 26 + b], [x1 + 2, 42], [x1 - 1, 39], [x1 - 3, 43], [19, 40]], dark(shirt, 0.18));
    });
  }
  if (l.pure && facing !== 'up') {
    // gola alta, escura, com o fio de luz na borda
    g.layer((t) => t.poly(side ? [[11, 23 + b], [15, 27 + b], [20, 23 + b], [20, 29 + b], [11, 29 + b]] : [[10, 23 + b], [16, 28 + b], [22, 23 + b], [22, 29 + b], [10, 29 + b]], '#0d0709'));
    for (const [x, d] of side ? [[11, 1], [19, -1]] : [[10, 1], [21, -1]]) for (let i = 0; i < 3; i++) g.set(x + i * d, 23 + b + i, '#e8cfd0');
  } else if (facing === 'down') {
    g.poly([[12, 25 + b], [16, 30 + b], [20, 25 + b]], l.trim);
    g.poly([[14, 25 + b], [16, 28 + b], [18, 25 + b]], skin);
    if (!l.coat && !l.apron && !l.overalls) g.rect(15, 35, 2, 2, '#f2c14e');
  }
  if (l.apron && facing !== 'up') {
    g.layer((t) => t.poly(side ? [[11, 28 + b], [15, 28 + b], [15, 40], [10, 40]] : [[12, 28 + b], [20, 28 + b], [22, 40], [10, 40]], l.trim));
  }
  if (l.overalls && facing !== 'up') {
    g.rect(x0 + 1, 32 + b, x1 - x0 - 2, 6 - b, l.pants);
    for (const x of [x0 + 2, x1 - 4]) g.rect(x, 26 + b, 2, 7, l.pants);
  }
  if (l.backpack) {
    if (facing === 'up') {
      g.layer((t) => {
        t.ellipse(16, 31 + b, 6.5, 6, '#3f3960');
        t.rect(11, 27 + b, 10, 2, '#5a5478');
        t.rect(15, 32 + b, 3, 3, '#f2c14e');
      });
    } else if (side) g.layer((t) => t.rect(20, 27 + b, 4, 9, '#3f3960'));
    else for (const x of [11, 20]) g.rect(x, 26 + b, 2, 8, '#3f3960');
  }
  // braços: balançam ao andar
  const swing = [0, step === 1 ? 1 : step === 2 ? -1 : 0];
  for (const x of side ? [15] : [6, 23]) {
    const d = swing[1] * (x < 16 ? 1 : -1);
    g.layer((t) => {
      t.rect(x, 27 + b, 3, 8 + d, shirt);
      t.rect(x + 2, 27 + b, 1, 8 + d, dark(shirt, 0.3));
      t.rect(x, 33 + b + d, 3, 2, l.trim);
      t.rect(x, 35 + b + d, 3, 3, skin);
    });
    if (l.watch && x < 16 && facing !== 'up') g.rect(x, 34 + b + d, 3, 1, '#d9b04e');
    if (l.bracelet && x > 14 && facing !== 'up') g.rect(x, 34 + b + d, 3, 1, '#e2646b');
  }
  if (l.scarf) {
    g.layer((t) => {
      t.poly([[x0 + 1, 23 + b], [x1 - 1, 23 + b], [x1, 27 + b], [x0, 27 + b]], '#e8ab3c');
      if (facing !== 'up') t.poly([[18, 26 + b], [22, 26 + b], [21, 34 + b], [18, 33 + b]], '#e8ab3c');
    });
  }
  if (l.necklace && facing === 'down') {
    g.rect(13, 28 + b, 6, 1, '#f2c14e');
    g.rect(15, 29 + b, 2, 2, '#e2646b');
  }
}

function face(g, l, facing, b, blink) {
  const skin = l.skin ?? '#f4c9a5';
  const shade = dark(skin, 0.2);
  const iris = l.eyes ?? '#3a2733';
  const side = facing === 'left';
  g.layer((t) => {
    t.poly(side
      ? [[9, 9 + b], [23, 9 + b], [24, 19 + b], [20, 24 + b], [13, 25 + b], [9, 22 + b], [9, 19 + b], [7, 18 + b], [9, 16 + b]]
      : [[7, 10 + b], [25, 10 + b], [25, 19 + b], [21, 24 + b], [16, 26 + b], [11, 24 + b], [7, 19 + b]], skin);
    t.rect(side ? 19 : 22, 14 + b, side ? 3 : 2, 8, shade);
  });
  if (facing === 'up') return;
  const eye = (x, red) => {
    if (blink) {
      g.rect(x, 19 + b, 4, 1, OUT);
      return;
    }
    g.rect(x, 16 + b, 4, 1, OUT);
    g.rect(x, 17 + b, 4, 4, red ? '#c2d0ce' : '#ffffff');
    g.rect(x + 1, 17 + b, 2, 4, red ? '#5c6c6e' : iris);
    if (red) g.rect(x + 1, 18 + b, 2, 2, '#d83022');
    else g.rect(x + 1, 19 + b, 2, 1, lite(iris, 0.4));
    g.set(x + 1, 17 + b, '#ffffff');
  };
  if (side) eye(10, l.pure);
  else {
    if (!l.patch) eye(10, l.pure);
    eye(18, l.pure);
  }
  const mouth = side ? 10 : 15;
  if (l.pure) g.rect(mouth, 23 + b, side ? 3 : 3, 1, '#7a3a44');
  else {
    g.rect(mouth, 23 + b, 2, 1, '#a4524e');
    for (const x of side ? [12] : [9, 21]) g.rect(x, 21 + b, 2, 1, mix(skin, '#e8707a', 0.45));
  }
  if (l.veins) {
    for (const [x, y] of [[9, 12], [10, 13], [10, 14], [9, 15], [11, 22], [10, 23], [13, 14]]) g.set(x, y + b, '#8a4fd0');
    g.rect(11, 18 + b, 2, 2, '#c58bff');
  }
  if (l.freckles && !side) for (const x of [9, 11, 20, 22]) g.set(x, 22 + b, '#b9775c');
  if (l.mustache) g.layer((t) => t.poly([[side ? 8 : 12, 22 + b], [side ? 14 : 20, 22 + b], [side ? 15 : 21, 24 + b], [side ? 9 : 11, 24 + b]], l.hair), null);
  if (l.beard) g.layer((t) => t.poly(side ? [[9, 21 + b], [20, 20 + b], [16, 29 + b], [10, 27 + b]] : [[8, 20 + b], [24, 20 + b], [20, 28 + b], [16, 30 + b], [12, 28 + b]], l.hair));
  if (l.mask) {
    g.layer((t) => t.poly(side ? [[8, 11 + b], [19, 11 + b], [18, 23 + b], [12, 26 + b], [8, 22 + b]] : [[8, 11 + b], [24, 11 + b], [23, 21 + b], [16, 27 + b], [9, 21 + b]], '#f4efe6'), '#c99a3c');
    for (const x of side ? [10] : [10, 18]) {
      g.rect(x, 16 + b, 4, 2, OUT);
      g.rect(x + 1, 17 + b, 2, 1, '#e8c24a');
    }
    const s = side ? 9 : 11;
    g.rect(s + 1, 23 + b, side ? 5 : 8, 1, '#8a2a3a');
    g.set(s, 22 + b, '#8a2a3a');
    g.set(s + (side ? 6 : 9), 22 + b, '#8a2a3a');
  }
  if (l.glasses) {
    for (const x of side ? [9] : [9, 17]) {
      for (const [gx, gy, w, h] of [[x, 15, 6, 1], [x, 21, 6, 1], [x, 15, 1, 7], [x + 5, 15, 1, 7]]) g.rect(gx, gy + b, w, h, '#3a2a44');
    }
    g.rect(side ? 15 : 15, 17 + b, side ? 7 : 2, 1, '#3a2a44');
  }
}

// Mechas: cada estilo é uma silhueta própria, para reconhecer o personagem de longe.
function hairFront(g, l, facing, b) {
  const h = l.pure ? '#dde3de' : l.hair;
  const shade = l.pure ? '#a7b3b0' : dark(h, 0.3);
  const shine = l.pure ? '#fcfdfa' : lite(h, 0.22);
  const y = (v) => v + b;
  const P = (pts) => pts.map(([px, py]) => [px, y(py)]);
  g.layer((t) => {
    if (l.straight) {
      // liso e pesado, caindo até o queixo
      const bob = {
        up: [[5, 23], [5, 10], [10, 3], [22, 3], [27, 10], [27, 23], [22, 25], [16, 24], [10, 25]],
        left: [[8, 14], [9, 6], [14, 2], [22, 3], [27, 9], [27, 23], [23, 24], [20, 22], [20, 14], [16, 12], [13, 16], [11, 12], [9, 15]],
        down: [[6, 22], [5, 9], [10, 3], [16, 2], [22, 3], [27, 9], [26, 22], [23, 23], [23, 13], [20, 16], [18, 12], [16, 19], [13, 12], [10, 16], [9, 13], [9, 23]],
      };
      t.poly(P(bob[facing] ?? bob.down), h);
    } else if (facing === 'up') {
      t.poly(P([[5, 15], [7, 6], [12, 2], [21, 2], [26, 7], [27, 16], [25, 24], [21, 22], [18, 26], [14, 22], [10, 25], [7, 22]]), h);
    } else if (facing === 'left') {
      t.poly(P([[7, 14], [8, 6], [14, 2], [22, 3], [27, 9], [27, 19], [24, 25], [22, 19], [20, 23], [19, 15], [16, 12], [14, 17], [13, 11], [10, 16], [9, 12]]), h);
    } else {
      t.poly(P([[6, 17], [6, 8], [11, 3], [16, 2], [22, 3], [27, 9], [26, 18], [23, 21], [23, 13], [20, 16], [19, 11], [15, 17], [14, 11], [10, 15], [10, 12], [8, 21]]), h);
    }
    if (l.shaggy) {
      t.poly(P([[7, 9], [3, 14], [8, 12]]), h);
      t.poly(P([[24, 6], [30, 11], [25, 12]]), h);
      t.poly(P([[14, 3], [18, 0], [19, 4]]), h);
    }
    if (l.spiky) {
      for (const pts of [[[6, 11], [3, 3], [11, 6]], [[9, 6], [11, 0], [16, 4]], [[15, 4], [21, 0], [21, 5]], [[21, 5], [29, 2], [26, 10]], [[25, 9], [31, 12], [26, 15]], [[6, 12], [2, 15], [7, 17]]]) t.poly(P(pts), h);
    }
  });
  // sombra e brilho dentro do cabelo
  const inside = (x, yy) => g.get(x, yy) === h;
  for (let x = 6; x < 27; x++) {
    for (let yy = 3; yy < 27; yy++) {
      if (inside(x, y(yy)) && (x >= 23 || (facing === 'up' && yy > 18))) g.set(x, y(yy), shade);
    }
  }
  for (const [x, yy] of [[10, 7], [11, 6], [12, 6], [13, 5], [14, 5], [15, 5], [11, 8], [18, 5], [19, 5], [20, 6]]) if (inside(x, y(yy))) g.set(x, y(yy), shine);
  if (l.pure) pureLocks(g, facing, b);
}

// Como na tela de título: mechas compridas até o queixo, pontas frias e uma que cruza o rosto.
function pureLocks(g, facing, b) {
  const lock = (points, color) => g.poly(points.map(([x, y]) => [x, y + b]), color);
  if (facing === 'down') {
    lock([[5, 16], [8, 16], [8, 27], [7, 24], [6, 29], [5, 23]], '#55777a');
    lock([[24, 16], [27, 16], [27, 23], [26, 29], [25, 24], [24, 27]], '#55777a');
    lock([[6, 12], [9, 12], [9, 23], [8, 21], [7, 25]], '#dde3de');
    lock([[23, 12], [26, 12], [26, 22], [25, 25], [24, 20], [23, 23]], '#dde3de');
    lock([[13, 8], [16, 8], [17, 16], [17, 20], [15, 17]], '#eef1ec');
    for (const [x, y] of [[9, 6], [20, 7], [12, 5]]) g.rect(x, y + b, 1, 8, '#a7b3b0');
  } else if (facing === 'left') {
    lock([[21, 17], [27, 17], [26, 28], [25, 24], [23, 30], [22, 24]], '#55777a');
    lock([[20, 12], [25, 12], [24, 26], [22, 22], [21, 27]], '#dde3de');
  } else {
    lock([[5, 20], [27, 20], [26, 30], [23, 26], [20, 31], [16, 27], [12, 31], [9, 26], [6, 30]], '#a7b3b0');
    lock([[5, 18], [27, 18], [25, 26], [21, 23], [16, 26], [11, 23], [7, 26]], '#dde3de');
  }
}

function extras(g, l, facing, b) {
  if (l.pony && facing === 'up') {
    g.layer((t) => t.poly([[13, 18 + b], [20, 18 + b], [21, 31 + b], [17, 36 + b], [12, 30 + b]], l.hair));
    g.rect(13, 18 + b, 7, 2, '#f2c14e');
  }
  if (l.long && facing === 'down') for (const x of [5, 24]) g.layer((t) => t.poly([[x, 13 + b], [x + 3, 14 + b], [x + 3, 30 + b], [x + 1, 33 + b], [x, 28 + b]], l.hair));
  if (l.headphones) {
    g.layer((t) => {
      if (facing !== 'left') for (const x of [4, 24]) t.ellipse(x + 2, 19 + b, 2.5, 4, '#32303e');
      else t.ellipse(20, 18 + b, 3.5, 4, '#32303e');
      t.rect(9, 4 + b, 14, 2, '#32303e');
    });
    for (const x of facing === 'left' ? [19] : [5, 25]) g.rect(x, 17 + b, 2, 4, '#f2994a');
  }
  if (l.bandana) g.layer((t) => t.poly([[6, 10 + b], [9, 5 + b], [23, 5 + b], [26, 10 + b]], '#d9535c'));
  if (l.pencil && facing !== 'up') g.layer((t) => t.rect(24, 8 + b, 2, 8, '#f2c14e'));
}

// Tapa-olho no boneco: chapa vermelha com rebite e correia. `x` é o canto do olho coberto.
function spritePatch(g, x, b, side) {
  const y = 16 + b;
  g.rect(x - 3, y, side ? 17 : 4, 1, PATCH.strap);
  g.rect(x + 4, y - 1, side ? 0 : 12, 1, PATCH.strap);
  g.rect(x - 1, y + 1, 6, 5, PATCH.strap);
  g.rect(x, y + 1, 5, 4, PATCH.plate);
  g.rect(x, y + 1, 5, 1, PATCH.light);
  g.set(x, y + 3, PATCH.stud);
  g.set(x + 4, y + 2, PATCH.stud);
}

export function drawSprite(look, facing, frame) {
  const l = facing === 'right' ? { ...look } : look;
  const dir = facing === 'right' ? 'left' : facing;
  const blink = frame === 3;
  const step = blink ? 0 : frame;
  const b = step ? 1 : 0;
  const g = grid(32, 48);
  g.ellipse(16, 45, 10, 2.5, 'rgba(30, 18, 24, 0.28)');
  hairBack(g, l, dir, b);
  legs(g, l, dir === 'left', step);
  body(g, l, dir, b, step);
  face(g, l, dir, b, blink);
  hairFront(g, l, dir, b);
  extras(g, l, dir, b);
  // o olho coberto é o direito dele: aparece de frente e de perfil para a direita (desenhado espelhado)
  if (l.patch && (facing === 'down' || facing === 'right')) spritePatch(g, 10, b, facing === 'right');
  return facing === 'right' ? mirrored(g) : g;
}

// ---------------------------------------------------------------- busto 128x160

// O desperto usa as formas da tela de título, pintadas pequenas; só o olho e a boca mudam com a fala.
const PURE_SIZE = 124;
const PURE_AT = [2, 8]; // onde o quadro pintado entra no busto
const paintedPure = new Map();
const hexOf = (c) => `#${c.toString(16).padStart(6, '0')}`;
const titlePoint = (p) => heroPoint(PURE_SIZE, p).map((v, i) => v + PURE_AT[i]);

function pureArt(bare) {
  if (!paintedPure.has(bare)) paintedPure.set(bare, paintHeroAt(PURE_SIZE, { bare, lens: false }));
  return paintedPure.get(bare);
}

function pureEye(g, e, face, blink) {
  const [x, y] = titlePoint([1116, 297]);
  const open = blink ? 0 : e.open;
  const [outer, inner] = e.brow;
  g.poly([[x + 11, y - 9 + outer / 2], [x - 10, y - 8 + inner / 2], [x - 10, y - 7 + inner / 2], [x + 11, y - 8 + outer / 2]], '#6c8283');
  if (open === 0) {
    g.poly(face === 'dor' && !blink ? [[x - 11, y - 3], [x, y + 2], [x + 11, y - 2], [x, y + 4]] : [[x - 11, y - 1], [x, y + 3], [x + 11, y - 1], [x, y + 5]], '#46595c');
    return;
  }
  const tall = Math.max(2, Math.round(4 * Math.min(1.2, open)));
  g.poly([[x - 11, y], [x - 5, y - tall], [x + 4, y - tall], [x + 11, y - 1], [x + 4, y + tall - 1], [x - 5, y + tall - 1]], '#c2d0ce');
  const r = 3.5 * (e.pupil ?? 1);
  g.ellipse(x, y, r + 0.5, Math.min(tall, r + 0.5), '#5c6c6e');
  g.rect(x - 1, y - 1, 3, 3, '#d83022');
  g.set(x, y, '#8a1a14');
  g.set(x + 1, y + 2, '#ffffff');
  // pálpebra pesada em cima, fio fino embaixo
  g.poly([[x - 12, y], [x - 5, y - tall - 1], [x + 4, y - tall - 1], [x + 12, y - 1], [x + 4, y - tall + 1], [x - 5, y - tall + 1]], '#46595c');
  g.rect(x - 5, y + tall, 10, 1, '#93a9aa');
}

function pureBust(c, face, { blink = false, talk = false } = {}) {
  const e = EXPRESSIONS[face] ?? EXPRESSIONS.neutro;
  const g = grid(128, 160);
  // o casaco continua abaixo do quadro pintado, até a base do retrato
  g.layer((t) => {
    t.poly([[24, 122], [104, 122], [126, 132], [126, 160], [2, 160], [2, 132]], '#45171b');
    t.poly([[98, 128], [126, 132], [126, 160], [100, 160]], '#231014');
    t.poly([[52, 126], [76, 126], [72, 160], [56, 160]], '#0d0709');
    t.poly([[3, 134], [30, 123], [32, 127], [6, 139]], '#93393a');
  });
  const quiet = e.mouth === 'flat' && !talk; // a boca fechada é a do título
  const art = pureArt(!quiet);
  // o olho sempre é desenhado aqui: no quadro pintado ele é limpo com a pele em volta
  for (let y = 0; y < art.h; y++) {
    for (let x = 0; x < art.w; x++) {
      const color = art.px[y * art.w + x];
      if (color >= 0) g.set(x + PURE_AT[0], y + PURE_AT[1], hexOf(color));
    }
  }
  // a pintura do título sai do quadro por cima; no retrato a cabeça fecha redonda
  const [left, right] = [titlePoint([430, 0])[0], titlePoint([1448, 0])[0]];
  g.poly([[left, 9], [left + 8, 4], [left + 26, 1], [right - 26, 1], [right - 8, 4], [right, 9]], '#dde3de');
  g.poly([[left + 14, 6], [left + 30, 3], [left + 24, 9]], '#fcfdfa');
  g.poly([[right - 22, 4], [right - 6, 7], [right - 4, 9], [right - 18, 9]], '#c6cfca');
  pureEye(g, e, face, blink);
  if (!quiet) {
    const [mx, my] = titlePoint([918, 599]);
    const lips = grid(128, 160);
    bustMouth(lips, e.mouth, talk, '#93a9aa');
    lips.cells.forEach((color, i) => color && g.set((i % 128) + mx - 64, Math.floor(i / 128) + my - 92, color));
  }
  if (e.tears) {
    const [x, y] = titlePoint([1150, 340]);
    g.rect(x, y, 2, 14, '#9fd4f2');
    g.ellipse(x + 1, y + 15, 2, 2.5, '#9fd4f2');
  }
  if (e.sweat) {
    g.ellipse(100, 46, 3, 4, '#bfe4f8');
    g.poly([[97, 44], [100, 36], [103, 44]], '#bfe4f8');
  }
  if (e.vein) for (const [x, y, w, h] of [[92, 28, 8, 2], [95, 25, 2, 8]]) g.rect(x, y, w, h, '#c4353f');
  if (c.scars) {
    for (let i = 0; i < 18; i++) g.rect(72 + Math.floor(i * 0.7), 58 + i, 2, 2, '#a8485a');
    for (let i = 0; i < 12; i++) g.rect(46 + i, 72 + i, 2, 2, '#a8485a');
  }
  return g;
}


// Tapa-olho no busto, por cima da franja, igual ao da tela de título.
function bustPatch(g) {
  // correias: somem no cabelo dos dois lados
  g.poly([[60, 56], [92, 40], [94, 44], [62, 61]], PATCH.strap);
  g.poly([[30, 68], [42, 60], [43, 65], [31, 73]], PATCH.strap);
  g.layer((t) => t.poly([[39, 62], [50, 56], [63, 55], [65, 63], [56, 74], [43, 77], [39, 72]], PATCH.plate), PATCH.strap);
  g.poly([[41, 63], [50, 58], [62, 57], [63, 60], [50, 62], [41, 68]], PATCH.light);
  g.poly([[41, 73], [56, 70], [63, 63], [56, 73], [43, 76]], PATCH.dark);
  for (const [x, y] of [[43, 71], [59, 60]]) {
    g.rect(x, y, 3, 3, PATCH.stud);
    g.rect(x, y, 1, 1, '#ffffff');
  }
}

// Cada expressão: sobrancelha [ponta de fora, ponta de dentro] (positivo desce), abertura do olho,
// tamanho da pupila e a boca. Os retratos só sorriem quando a fala pede.
const EXPRESSIONS = {
  neutro: { brow: [0, 0], open: 1, mouth: 'flat' },
  sorriso: { brow: [-1, -1], open: 0.92, mouth: 'curve', blush: true },
  feliz: { brow: [-3, -2], open: 0.85, mouth: 'grin', blush: true },
  triste: { brow: [2, -5], open: 0.72, mouth: 'frown' },
  choro: { brow: [3, -7], open: 0.55, mouth: 'sob', tears: true },
  preocupado: { brow: [1, -4], open: 0.92, mouth: 'wavy', pupil: 0.85 },
  medo: { brow: [-3, -7], open: 1.15, mouth: 'gasp', pupil: 0.55, sweat: true },
  susto: { brow: [-7, -7], open: 1.2, mouth: 'round', pupil: 0.7 },
  serio: { brow: [-1, 3], open: 0.78, mouth: 'line' },
  raiva: { brow: [-4, 7], open: 0.75, mouth: 'teeth', pupil: 0.8, vein: true },
  dor: { brow: [-1, 5], open: 0, mouth: 'teeth', sweat: true },
};

function bustMouth(g, type, talk, s2) {
  const LIP = '#7a2a34';
  const curve = (depth) => {
    for (let x = 56; x <= 72; x++) g.rect(x, 91 + Math.round(depth * (1 - ((x - 64) / 8) ** 2)), 1, 2, '#9c4248');
  };
  if (type === 'grin') {
    g.layer((t) => t.poly([[53, 88], [75, 88], [70, talk ? 99 : 96], [64, talk ? 101 : 98], [58, talk ? 99 : 96]], LIP), '#8a3a40');
    g.rect(55, 89, 18, 3, '#ffffff');
    g.rect(60, 95, 8, 1, '#d9686a');
    return;
  }
  if (type === 'teeth') {
    const low = talk ? 99 : 95;
    g.layer((t) => t.poly([[54, 89], [74, 89], [71, low], [57, low]], LIP), '#8a3a40');
    g.rect(56, 90, 16, 2, '#ffffff');
    for (let x = 59; x < 72; x += 4) g.rect(x, 90, 1, 2, '#c9bfc4');
    return;
  }
  if (type === 'round' || type === 'gasp' || type === 'sob') {
    const [rx, ry] = type === 'round' ? [6, 7] : type === 'gasp' ? [7, 4] : [8, 4];
    g.ellipse(64, 93, rx, ry + (talk ? 2 : 0), LIP);
    g.ellipse(64, 95, rx - 3, 2, '#d9686a');
    if (type === 'sob') g.rect(58, 89, 12, 2, '#ffffff');
    return;
  }
  if (talk) {
    g.ellipse(64, 93, 6, 3.5, LIP);
    g.ellipse(64, 94, 3, 1.5, '#d9686a');
    return;
  }
  if (type === 'curve') curve(3);
  else if (type === 'frown') curve(-4);
  else if (type === 'wavy') for (let x = 56; x <= 72; x++) g.rect(x, 91 + (Math.floor((x - 56) / 4) % 2), 1, 2, '#9c4248');
  else if (type === 'line') g.rect(55, 91, 18, 2, '#6a2a34');
  else g.rect(58, 91, 12, 2, '#8a3a40');
  if (type === 'flat' || type === 'line') g.rect(60, 95, 8, 1, s2);
}

export function drawBust(c, face = 'neutro', { blink = false, talk = false } = {}) {
  if (c.pure) return pureBust(c, face, { blink, talk });
  const e = EXPRESSIONS[face] ?? EXPRESSIONS.neutro;
  const g = grid(128, 160);
  const skin = c.skin;
  const s1 = dark(skin, 0.14);
  const s2 = dark(skin, 0.3);
  const h = c.hair;
  const hs = c.pure ? '#aca8c4' : dark(h, 0.35);
  const hl = c.pure ? '#ffffff' : lite(h, 0.2);
  const shirt = c.shirt;
  const female = c.style === 'long' || c.style === 'ponytail';

  // cabelo atrás
  if (c.style === 'long') g.layer((t) => t.poly([[30, 40], [98, 40], [110, 100], [116, 146], [98, 134], [90, 150], [64, 120], [38, 150], [30, 134], [12, 146], [18, 100]], hs));
  if (c.style === 'ponytail') {
    g.layer((t) => t.poly([[88, 30], [112, 44], [118, 82], [108, 124], [100, 138], [102, 100], [96, 70]], h));
    g.layer((t) => t.poly([[92, 40], [103, 38], [108, 48], [98, 52]], '#f2c14e'));
  }

  // ombros e roupa
  g.layer((t) => {
    t.poly([[48, 112], [80, 112], [112, 128], [124, 160], [4, 160], [16, 128]], shirt);
    t.poly([[96, 122], [112, 128], [124, 160], [94, 160]], dark(shirt, 0.22));
    t.poly([[20, 130], [36, 122], [28, 160], [10, 160]], lite(shirt, 0.12));
    for (const x of [30, 96]) t.rect(x, 140, 2, 20, dark(shirt, 0.3));
  });
  // pescoço
  g.layer((t) => {
    t.poly([[52, 90], [76, 90], [78, 118], [64, 126], [50, 118]], s1);
    t.poly([[52, 90], [76, 90], [74, 108], [64, 112], [54, 104]], s2);
  });
  // gola
  g.layer((t) => t.poly([[48, 112], [56, 110], [66, 132], [60, 138], [42, 118]], c.trim));
  g.layer((t) => t.poly([[80, 112], [72, 110], [62, 132], [68, 138], [86, 118]], dark(c.trim, 0.18)));
  if (c.apron) for (const x of [34, 86]) g.layer((t) => t.rect(x, 126, 8, 34, c.trim));
  if (c.coat || c.pure) {
    g.layer((t) => t.poly([[14, 130], [44, 108], [50, 122], [46, 138], [58, 160], [6, 160]], dark(shirt, 0.1)));
    g.layer((t) => t.poly([[114, 130], [84, 108], [78, 122], [82, 138], [70, 160], [122, 160]], dark(shirt, 0.25)));
  }
  if (c.pure) {
    // casaco rasgado
    for (const [x, y] of [[24, 144], [98, 138], [108, 150]]) g.poly([[x, y], [x + 8, y + 3], [x + 2, y + 5]], '#5a1622');
  }

  // orelhas e rosto: queixo fino, traço de mangá
  for (const x of [35, 93]) g.layer((t) => { t.ellipse(x, 68, 6, 9, skin); t.ellipse(x, 69, 2.5, 5, s2); });
  g.layer((t) => {
    const jaw = female ? [[92, 72], [84, 90], [70, 101], [64, 103], [58, 101], [44, 90], [36, 72]] : [[92, 74], [86, 90], [72, 102], [64, 104], [56, 102], [42, 90], [36, 74]];
    t.poly([[36, 46], [44, 28], [64, 22], [84, 28], [92, 46], ...jaw], skin);
  });
  g.poly([[84, 40], [92, 46], [92, 74], [84, 90], [70, 101], [80, 84], [85, 66]], s1);

  // olhos
  const grim = c.mood === 'grim';
  // Olhar estreito para quem é velho, duro ou já quebrou.
  const narrow = c.style === 'old' || grim || c.pure ? 0.7 : 1;
  const open = blink ? 0 : e.open * narrow;
  const pupil = e.pupil ?? 1;
  const eye = (x, flip, red, color) => {
    const m = (dx) => (flip ? x + 19 - dx : x + dx);
    const Y = (dy) => Math.round(66 + (dy - 66) * open);
    const P = (pts) => pts.map(([dx, dy]) => [m(dx), Y(dy)]);
    if (open === 0) {
      // olho fechado: um arco, apertado na dor
      const lid = face === 'dor' && !blink ? [[0, 62], [10, 68], [20, 63], [10, 71]] : [[0, 65], [10, 69], [20, 65], [10, 72]];
      g.poly(lid.map(([dx, dy]) => [m(dx), dy]), OUT);
      return;
    }
    g.poly(P([[0, 63], [5, 58], [15, 57], [20, 61], [18, 72], [10, 75], [3, 72]]), red ? SCLERA : '#ffffff');
    const tall = Math.min(open, 1) * pupil;
    g.ellipse(x + 10, 66.5, (red ? 4 : 6) * pupil, (red ? 5 : 8) * tall, red ? RED : color);
    g.ellipse(x + 10, 67, (red ? 2 : 4) * pupil, (red ? 2 : 5) * tall, red ? '#ff6a55' : dark(color, 0.35));
    g.ellipse(x + 10, 66, (red ? 1 : 2) * pupil, (red ? 2 : 3) * tall, red ? SCLERA : OUT);
    g.rect(x + 7, Y(63), 2, 2, '#ffffff');
    if (!red && pupil === 1) g.rect(x + 13, Y(70), 2, 2, lite(color, 0.55));
    g.poly(P([[-2, 62], [5, 55], [16, 55], [22, 60], [15, 58], [6, 59], [1, 65]]), OUT); // cílio
    if (female) g.poly(P([[-2, 62], [-6, 58], [2, 59]]), OUT);
    g.poly(P([[4, 75], [15, 75], [10, 77]]), s2);
  };
  if (!c.patch) eye(42, false, c.pure, c.veins ? '#c58bff' : c.eye);
  eye(67, true, c.pure, c.eye);
  // sobrancelhas: a base é de quem fala, a expressão empurra as pontas
  const [outer, inner] = e.brow;
  const tilt = grim || c.pure ? 2 : 0;
  if (!c.patch) g.poly([[41, 49 + outer], [61, 50 + inner + tilt], [61, 53 + inner + tilt], [42, 52 + outer]], c.brow);
  g.poly([[87, 49 + outer], [67, 50 + inner + tilt], [67, 53 + inner + tilt], [86, 52 + outer]], c.brow);
  // nariz
  g.poly([[64, 70], [67, 82], [62, 83], [65, 80]], s2);
  g.rect(62, 74, 2, 6, lite(skin, 0.3));
  // bochechas
  if (e.blush && !grim && !c.pure) for (const x of [46, 82]) for (let i = 0; i < 4; i++) g.rect(x - 6 + i * 3, 79 + (i % 2), 2, 1, mix(skin, '#e8606a', 0.5));
  if (!c.beard) bustMouth(g, e.mouth, talk, s2);
  if (e.tears) {
    for (const x of [47, 79]) {
      g.rect(x, 74, 3, 16, '#9fd4f2');
      g.rect(x, 74, 1, 16, '#e8f8ff');
      g.ellipse(x + 1.5, 91, 2.5, 3, '#9fd4f2');
    }
  }
  if (e.sweat) {
    g.ellipse(89, 57, 3, 4, '#bfe4f8');
    g.poly([[86, 55], [89, 47], [92, 55]], '#bfe4f8');
  }
  if (e.vein) for (const [x, y, w, h] of [[80, 38, 8, 2], [83, 35, 2, 8]]) g.rect(x, y, w, h, '#c4353f');

  if (c.veins) {
    let x = 46;
    for (let y = 30; y < 94; y += 2) {
      x += (y * 7) % 5 > 2 ? 2 : -1;
      x = Math.max(38, Math.min(56, x));
      if (y < 54 || y > 78) {
        g.rect(x, y, 2, 3, '#8a4fd0');
        if (y % 6 === 0) g.rect(x - 5, y + 1, 5, 1, '#8a4fd0');
      }
    }
  }
  if (c.mask) {
    g.layer((t) => t.poly([[38, 44], [64, 34], [90, 44], [89, 74], [80, 94], [64, 108], [48, 94], [39, 74]], '#f4efe6'), '#c99a3c');
    g.poly([[78, 40], [90, 44], [89, 74], [80, 94], [68, 104], [78, 84]], '#d9d0c4');
    for (const x of [44, 68]) {
      g.layer((t) => t.poly([[x, 62], [x + 8, 57], [x + 16, 61], [x + 9, 68]], OUT), '#c99a3c');
      g.ellipse(x + 8, 62, 3, 2.5, '#e8c24a');
      g.rect(x + 7, 69, 2, 9, '#c99a3c');
    }
    for (let x = 48; x <= 80; x++) g.rect(x, 86 + Math.round(7 * (1 - ((x - 64) / 16) ** 2)), 1, 2, '#8a2a3a');
    g.rect(63, 36, 2, 20, '#c99a3c');
  }
  if (c.beard) {
    g.layer((t) => t.poly([[38, 76], [52, 86], [64, 84], [76, 86], [90, 76], [88, 100], [78, 118], [64, 130], [50, 118], [40, 100]], h));
    for (const [x, y] of [[50, 98], [58, 108], [70, 104], [76, 94], [64, 116]]) g.rect(x, y, 2, 8, hs);
    bustMouth(g, e.mouth, talk, s2);
  }
  if (c.glasses) {
    for (const x of [39, 67]) for (const [dx, dy, w, hh] of [[0, 0, 24, 2], [0, 22, 24, 2], [0, 0, 2, 23], [22, 0, 2, 23]]) g.rect(x + dx, 54 + dy, w, hh, '#3a2a44');
    g.rect(63, 62, 4, 2, '#3a2a44');
  }

  if (c.scars) {
    for (let i = 0; i < 26; i++) g.rect(34 + i, 44 + Math.floor(i * 1.4), 2, 2, '#a8485a');
    for (let i = 0; i < 14; i++) g.rect(76 + i, 76 + i, 2, 2, '#a8485a');
  }

  // cabelo da frente em mechas pontudas
  const top = [[30, 66], [27, 40], [36, 22], [52, 12], [70, 11], [88, 18], [99, 34], [99, 58], [96, 76]];
  g.layer((t) => {
    if (c.style === 'straight') {
      // liso: cai reto dos lados e a franja abre só o olho que se vê
      t.poly([[30, 104], [25, 70], [27, 38], [37, 19], [52, 10], [74, 9], [92, 18], [102, 38], [103, 70], [99, 102], [95, 90], [92, 100], [91, 66], [88, 50], [84, 58], [80, 45], [75, 55], [70, 43], [66, 74], [59, 48], [55, 66], [51, 47], [46, 68], [43, 52], [39, 80], [37, 66], [36, 98], [33, 90]], h);
      return;
    }
    if (c.style === 'old') {
      t.poly([[32, 56], [33, 34], [46, 20], [64, 16], [82, 20], [95, 34], [96, 56], [90, 44], [82, 34], [64, 32], [46, 34], [38, 44]], h);
      return;
    }
    const bangs = {
      shaggy: [[92, 60], [86, 44], [83, 66], [76, 46], [70, 60], [66, 40], [58, 68], [55, 46], [47, 62], [44, 46], [37, 70], [36, 54]],
      spiky: [[92, 56], [84, 42], [78, 54], [72, 36], [62, 50], [56, 34], [48, 52], [44, 38], [36, 58]],
      ponytail: [[92, 70], [86, 48], [76, 40], [68, 58], [64, 34], [52, 54], [44, 46], [38, 74], [34, 92], [32, 70]],
      long: [[94, 90], [88, 52], [74, 36], [66, 30], [60, 44], [50, 52], [40, 66], [36, 92], [31, 76]],
    }[c.style] ?? [[92, 56], [80, 44], [64, 40], [48, 44], [36, 56]];
    t.poly([...top, ...bangs], h);
    if (c.style === 'shaggy') {
      for (const pts of [[[30, 34], [16, 46], [33, 46]], [[92, 24], [112, 36], [97, 42]], [[56, 14], [62, 2], [72, 13]], [[34, 26], [28, 14], [46, 16]]]) t.poly(pts, h);
    }
    if (c.style === 'spiky') {
      for (const pts of [[[30, 42], [12, 24], [40, 24]], [[36, 24], [36, 2], [58, 14]], [[54, 14], [72, 0], [78, 16]], [[76, 14], [104, 8], [94, 30]], [[94, 28], [116, 40], [99, 52]], [[30, 46], [14, 58], [32, 62]]]) t.poly(pts, h);
    }
  });
  // fios: sombra do lado direito e faixa de brilho
  for (let y = 4; y < 92; y++) {
    for (let x = 12; x < 118; x++) {
      if (g.get(x, y) !== h || y > 94) continue;
      if (x + (y % 7) > 88) g.set(x, y, hs);
      else {
        // faixa de brilho em arco, quebrada em dois pontos
        const arc = 24 + Math.round(((x - 62) / 14) ** 2);
        if (y >= arc && y < arc + 3 && x > 40 && x < 84 && x !== 55 && x !== 56 && x !== 72) g.set(x, y, hl);
      }
    }
  }
  for (const [x, y, dx] of [[44, 34, -1], [56, 26, -1], [70, 24, 1], [82, 30, 1], [50, 30, -1]]) {
    for (let i = 0; i < 14; i++) if (g.get(x + Math.floor((i * dx) / 3), y + i) === h) g.set(x + Math.floor((i * dx) / 3), y + i, hs);
  }
  if (c.patch) bustPatch(g);
  return g;
}
