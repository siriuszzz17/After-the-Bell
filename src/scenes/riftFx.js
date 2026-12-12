import { riftOutline, shatter, visibleSegments } from '../logic/crack.js';

// Tudo que a fenda desenha a cada quadro. Sem clarão e sem modo de mistura: só formas.
const EYE = { x: 345, y: 136 };
const WEBS = [
  { from: 0.12, ...shatter({ seed: 5, center: [366, 44], radius: 62, rays: 9, rings: 2 }) },
  { from: 0.34, ...shatter({ seed: 9, center: [344, 112], radius: 118, rays: 11, rings: 3 }) },
  { from: 0.62, ...shatter({ seed: 13, center: [322, 208], radius: 92, rays: 10, rings: 3 }) },
];
// onde a janela da sala trinca
const PANE = [
  shatter({ seed: 21, center: [150, 118], radius: 130, rays: 12, rings: 4 }),
  shatter({ seed: 27, center: [512, 232], radius: 92, rays: 9, rings: 3 }),
];

const xy = ([x, y]) => ({ x, y });

// Vidro quebrado: raios que seguem além dos anéis, poucas pontes entre eles (teia fecha o círculo,
// vidro não) e alguns cacos que já saíram do plano e pegam outra luz.
function web(g, lines, width, color, alpha) {
  const { rays, rings } = lines;
  rings[0].forEach((a, k) => {
    if (k % 3) return;
    const b = rings[1]?.[(k + 1) % rays.length];
    if (b) g.fillStyle(color, alpha * 0.22).fillTriangle(a[0], a[1], b[0], b[1], rays[(k + 1) % rays.length][1][0], rays[(k + 1) % rays.length][1][1]);
  });
  rays.forEach((path, i) => {
    const [a, b] = [path.at(-2), path.at(-1)];
    const reach = 1.4 + (i % 4) * 0.45;
    g.lineStyle(width, color, alpha).strokePoints(path.map(xy));
    g.lineStyle(Math.max(1, width - 1), color, alpha * 0.55);
    g.lineBetween(b[0], b[1], b[0] + (b[0] - a[0]) * reach, b[1] + (b[1] - a[1]) * reach + (i % 2 ? 7 : -7));
  });
  g.lineStyle(width, color, alpha);
  rings.forEach((ring, i) => {
    for (let k = 0; k < ring.length; k++) {
      if ((k * 5 + i * 3) % 7 > 2) continue;
      const [a, b] = [ring[k], ring[(k + 1) % ring.length]];
      // cada ponte sai torta, para o anel seguinte
      const end = rings[i + 1] && k % 2 ? rings[i + 1][(k + 1) % ring.length] : b;
      g.lineBetween(a[0], a[1], end[0], end[1]);
    }
  });
}

// A trinca no céu: teias nos pontos de impacto e o risco principal, escuro com borda clara.
export function drawCracks(g, crack, grow, open) {
  for (const lines of WEBS) {
    if (grow < lines.from) continue;
    web(g, lines, 3, 0x2a1046, 0.35);
    web(g, lines, 1, 0xf4ecff, 0.85);
  }
  const segments = visibleSegments(crack, grow);
  for (const [extra, color, alpha] of [[10 + open * 14, 0x6a2fa8, 0.16], [4, 0xe6d2ff, 1], [0, 0x07030f, 1]]) {
    for (const s of segments) {
      g.lineStyle(Math.max(1, s.width * (1 + open * (s.depth ? 1.1 : 1.6)) + extra), color, alpha);
      g.lineBetween(s.from[0], s.from[1], s.to[0], s.to[1]);
    }
  }
}

// O que há do outro lado: camadas cada vez mais fundas, fios esticados, garras na borda e o olho.
export function drawVoid(g, crack, { open, eye, grip }, time) {
  if (open <= 0) return;
  const trunk = crack.filter((s) => s.depth === 0);
  const pulse = 1 + Math.sin(time / 620) * 0.05;
  const layer = (width, color, alpha, shift = 0) => {
    const shape = riftOutline(trunk, width * open * pulse).map((p, i) => ({
      x: p.x + Math.sin(time / 230 + i * 2.1) * 1.6 + shift,
      y: p.y + Math.cos(time / 310 + i) * 1.2,
    }));
    g.fillStyle(color, alpha).fillPoints(shape, true);
    return shape;
  };
  layer(92, 0x3b1466, 0.45);
  const rim = layer(70, 0x2a0b4a, 1);
  g.lineStyle(3, 0xd9b8ff, 0.9).strokePoints(rim, true);
  layer(56, 0x16052a, 1, 2);
  layer(38, 0x0a0214, 1, -2);
  layer(16, 0x020006, 1);

  // fios que ainda seguram os dois lados do céu
  const half = rim.length / 2;
  for (let i = 1; i < half - 1; i++) {
    const [a, b] = [rim[i], rim[rim.length - 1 - i - (i % 2)]];
    const sag = 8 + Math.sin(time / 500 + i) * 3;
    g.lineStyle(i % 3 ? 1 : 2, 0x8d5cc4, 0.5 * open).strokePoints([a, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + sag }, b]);
  }

  drawEye(g, eye, time);

  // dedos longos saindo do escuro e agarrando a borda
  for (const [index, side, length] of [[3, -1, 52], [6, -1, 44], [4, 1, 56], [8, 1, 48]]) {
    if (grip <= 0) break;
    const base = side < 0 ? rim[index] : rim[rim.length - 1 - index];
    const reach = length * grip * (0.94 + Math.sin(time / 340 + index) * 0.06);
    // três dedos por mão, com garra
    for (const [lift, curl, scale] of [[-10, -8, 0.82], [1, -13, 1], [12, -5, 0.7]]) {
      const root = { x: base.x, y: base.y + lift * 0.6 };
      const knuckle = { x: root.x + side * reach * scale * 0.6, y: root.y + curl };
      const tip = { x: root.x + side * reach * scale, y: root.y + 14 };
      g.fillStyle(0x05010c, 1);
      g.fillTriangle(root.x, root.y - 6, root.x, root.y + 6, knuckle.x, knuckle.y);
      g.fillTriangle(knuckle.x, knuckle.y - 5, knuckle.x, knuckle.y + 5, tip.x, tip.y);
      g.fillCircle(knuckle.x, knuckle.y, 4.5);
      g.lineStyle(1.5, 0x9a58d8, 0.9).strokePoints([{ x: root.x, y: root.y - 6 }, knuckle, tip]);
    }
  }

  // o escuro escorre sobre a cidade
  for (let i = 0; i < 9; i++) {
    const from = rim[2 + (i % (half - 3))];
    const fall = ((time / (900 + i * 90) + i * 0.37) % 1) ** 2;
    const length = 30 + (i % 4) * 16;
    g.fillStyle(0x0a0214, 0.85 * open).fillRect(from.x - 1, from.y, 2, length * open);
    g.fillCircle(from.x, from.y + length * open + fall * 150, 2.4 * (1 - fall * 0.5));
  }
}

// Olho: pálpebras em amêndoa, íris que procura e pupila em fenda que trava em quem olha.
function drawEye(g, eye, time) {
  if (eye.open <= 0) return;
  const [w, h] = [52, 24 * eye.open];
  const lid = (sign) => Array.from({ length: 13 }, (_, i) => {
    const t = -1 + i / 6;
    return { x: EYE.x + t * w, y: EYE.y + sign * h * (1 - t * t) + t * 6 };
  });
  const almond = [...lid(-1), ...lid(1).reverse()];
  g.fillStyle(0xd8c9d8, 1).fillPoints(almond, true);
  const x = EYE.x + eye.look * 16;
  const r = Math.min(17, h * 0.9);
  if (r > 2) {
    g.fillStyle(0x7a0f2a, 1).fillCircle(x, EYE.y, r);
    g.fillStyle(0xd8283f, 1).fillCircle(x, EYE.y, r * 0.74);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      g.lineStyle(1, 0xff8a6a, 0.8).lineBetween(x, EYE.y, x + Math.cos(a) * r * 0.72, EYE.y + Math.sin(a) * r * 0.72);
    }
    g.fillStyle(0x020006, 1).fillEllipse(x, EYE.y, eye.pupil * r, r * 1.7);
    g.fillStyle(0xffffff, 0.8).fillRect(x + r * 0.35, EYE.y - r * 0.55, 3, 3);
  }
  // veias no branco do olho
  g.lineStyle(1, 0x9a2038, 0.8 * eye.open);
  for (const side of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      g.strokePoints([{ x: EYE.x + side * (w - 4), y: EYE.y + side * 6 }, { x: EYE.x + side * (w - 18), y: EYE.y + i * h * 0.3 + Math.sin(time / 200 + i) }, { x: x + side * (r + 2), y: EYE.y + i * h * 0.18 }]);
    }
  }
  g.lineStyle(4, 0x05010c, 1).strokePoints(almond, true);
}

// Pedaços do céu que se soltam e caem, girando.
export function makeShards(scene, crack, count) {
  const trunk = crack.filter((s) => s.depth === 0);
  return Array.from({ length: count }, (_, i) => {
    const [x, y] = trunk[i % trunk.length].to;
    const size = 8 + (i % 5) * 5;
    const side = i % 2 ? 1 : -1;
    const shard = scene.add.graphics({ x: x + side * (10 + (i % 3) * 12), y });
    const points = [{ x: -size, y: -size * 0.3 }, { x: size * 0.4, y: -size }, { x: size * 0.8, y: size * 0.7 }];
    shard.fillStyle([0x92c8f0, 0xaed9f5, 0x5ea3e2][i % 3], 0.95).fillPoints(points, true);
    shard.lineStyle(1.5, 0xffffff, 0.9).strokePoints(points, true);
    scene.tweens.add({
      targets: shard,
      x: shard.x + side * (30 + ((i * 37) % 140)),
      y: 420 + (i % 4) * 30,
      angle: side * (200 + ((i * 71) % 320)),
      scaleX: { from: 1, to: -1 },
      delay: (i % 12) * 55 + (i > 17 ? 900 : 0),
      duration: 1500 + ((i * 131) % 1300),
      ease: 'Quad.easeIn',
      onComplete: () => shard.destroy(),
    });
    return shard;
  });
}

// O vidro da janela trinca quando o céu se abre.
export function drawPane(g, amount) {
  g.clear();
  if (amount <= 0) return;
  PANE.forEach((lines, i) => {
    if (i === 1 && amount < 0.6) return;
    web(g, lines, 3, 0x1a0b2e, 0.3);
    web(g, lines, 1, 0xffffff, 0.75);
  });
}
