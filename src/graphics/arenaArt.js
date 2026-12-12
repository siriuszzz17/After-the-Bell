// Herói, chefes e cenários da arena. Os bonecos são redesenhados a cada quadro; o fundo é pintado uma vez.
import { noise } from './pixels.js';

const TAU = Math.PI * 2;
const OUT = 0x0a0612;
const points = (pts) => pts.map(([x, y]) => ({ x, y }));
const poly = (g, pts) => g.fillPoints(points(pts), true);
const limb = (g, pts, width, color) => {
  for (const [w, c] of [[width + 3, OUT], [width, color]]) {
    g.lineStyle(w, c).strokePoints(points(pts));
    for (const [x, y] of pts) g.fillStyle(c).fillCircle(x, y, w / 2);
  }
};

// Um boneco articulado: as pernas seguem a passada, o casaco arrasta atrás. (x, y) são os pés.
export function drawHero(g, x, y, { face = 1, run = 0, moving = false, vy = 0, air = false, dash = 0, swing = 0, swingDir = 0, pure = false, trail = [] }) {
  const coat = pure ? 0x1a1424 : 0x2f4a7d;
  const cloth = pure ? 0x8a1f2c : 0xf1f0ea;
  const hair = pure ? 0xecebf4 : 0x17131d;
  const lean = dash > 0 ? 9 : air ? 2 : moving ? 4 : 0;
  const bob = moving && !air ? Math.abs(Math.sin(run)) * 2.5 : Math.sin(run) * 0.8;
  const X = (dx) => x + dx * face;
  const hipY = y - 16 - bob;
  const [cx, cy] = [X(lean), y - 30 - bob];
  trail.forEach((t, i) => g.fillStyle(pure ? 0x8a2a4a : 0x4a6ab0, (i / trail.length) * 0.35).fillEllipse(t.x, t.y - 22, 16, 34));
  const leg = (phase, shade) => {
    if (air) return limb(g, [[X(0), hipY], [X(phase ? 8 : -2), y - 9 - (phase ? 3 : 0)], [X(phase ? 3 : -9), y - 1]], 5, shade);
    const s = moving ? Math.sin(run + phase) : phase ? 0.3 : -0.3;
    const lift = moving ? Math.max(0, Math.cos(run + phase)) * 7 : 0;
    return limb(g, [[X(0), hipY], [X(s * 6 + 3), y - 9 - lift * 0.6], [X(s * 11), y - 1 - lift]], 5, shade);
  };
  leg(Math.PI, 0x120d1c);
  // casaco: cauda que ondula conforme a velocidade
  const drag = dash > 0 ? 34 : moving ? 18 : air ? 14 : 8;
  const rise = air ? Math.max(-14, Math.min(16, -vy / 30)) : dash > 0 ? 10 : 0;
  const wave = Math.sin(run * 1.3) * 3;
  g.fillStyle(OUT);
  poly(g, [[cx - 9 * face, cy - 8], [cx + 8 * face, cy - 8], [X(9), y - 8], [X(-drag - 2), y - 4 - rise + wave], [X(-drag + 4), y - 13 - rise]]);
  g.fillStyle(coat);
  poly(g, [[cx - 7 * face, cy - 7], [cx + 6 * face, cy - 7], [X(7), y - 10], [X(-drag + 1), y - 6 - rise + wave], [X(-drag + 6), y - 13 - rise]]);
  g.fillStyle(cloth);
  poly(g, [[cx - 2 * face, cy - 6], [cx + 5 * face, cy - 6], [cx + 2 * face, cy + 5]]);
  leg(0, 0x1d1730);
  // cabeça e cabelo em mechas
  const [hx, hy] = [cx + 2 * face, cy - 17];
  g.fillStyle(OUT).fillCircle(hx, hy, 12);
  g.fillStyle(0xf1cfc0).fillCircle(hx + face, hy + 1, 10);
  const sway = moving || dash ? 5 : Math.sin(run) * 1.5;
  for (const [fill, grow] of [[OUT, 2], [hair, 0]]) {
    g.fillStyle(fill);
    poly(g, [[hx + (11 + grow) * face, hy - 1], [hx + 9 * face, hy - 11 - grow], [hx, hy - 14 - grow], [hx - 10 * face, hy - 10 - grow], [hx - (16 + sway + grow) * face, hy - 6], [hx - 11 * face, hy - 3], [hx - (15 + sway + grow) * face, hy + 4 + grow], [hx - 8 * face, hy + 3], [hx - 9 * face, hy + 10 + grow], [hx - 3 * face, hy + 1], [hx + face, hy - 5], [hx + 4 * face, hy - 1], [hx + 6 * face, hy - 5], [hx + 8 * face, hy - 2]]);
  }
  if (pure) {
    g.fillStyle(0x08050b).fillEllipse(hx + 6 * face, hy + 1, 6, 5);
    g.fillStyle(0xe0222f).fillCircle(hx + 6.5 * face, hy + 1, 1.8);
  } else g.fillStyle(0x17131d).fillEllipse(hx + 6 * face, hy + 1, 3, 5);
  // braço e lâmina
  const s = swing > 0 ? 1 - swing / 0.16 : null;
  const base = swingDir === -1 ? -Math.PI / 2 : swingDir === 1 ? Math.PI / 2 : 0;
  const a = s === null ? 0.9 + (moving ? Math.sin(run) * 0.35 : 0) : base - 1.5 + s * 3;
  const hand = [cx + Math.cos(a) * 14 * face, cy + Math.sin(a) * 14];
  limb(g, [[cx, cy - 4], hand], 5, coat);
  limb(g, [hand, [hand[0] + Math.cos(a) * 24 * face, hand[1] + Math.sin(a) * 24]], 2, pure ? 0xb0283a : 0xc9d4e8);
  if (s === null) return;
  for (const [r, w, color, alpha] of [[44, 9, pure ? 0x8a1f2c : 0x9fb4ff, 0.55], [48, 3, 0xffffff, 0.9], [36, 5, pure ? 0x5a1020 : 0x6a7fd0, 0.3]]) {
    const path = Array.from({ length: 11 }, (_, i) => {
      const t = base - 1.5 + (i / 10) * Math.min(3, s * 3.6);
      return [cx + Math.cos(t) * r * face, cy + Math.sin(t) * r];
    });
    g.lineStyle(w * (1 - s * 0.6), color, alpha * (1 - s * 0.5)).strokePoints(points(path));
  }
}

// Tentáculo que ondula: uma corrente de círculos que afina até a ponta.
function tendril(g, x, y, angle, length, width, color, time, seed) {
  let [px, py] = [x, y];
  let a = angle;
  const n = 12;
  for (let i = 0; i < n; i++) {
    a += Math.sin(time * 3 + seed + i * 0.6) * 0.16;
    px += Math.cos(a) * (length / n);
    py += Math.sin(a) * (length / n);
    g.fillStyle(OUT).fillCircle(px, py, width * (1 - i / n) + 2.5);
    g.fillStyle(color).fillCircle(px, py, width * (1 - i / n) + 0.8);
  }
}

const eyeSlit = (g, x, y, w, h, color) => {
  g.fillStyle(color, 0.25).fillEllipse(x, y, w * 2.2, h * 2.2);
  g.fillStyle(color).fillEllipse(x, y, w, h);
  g.fillStyle(0xffffff, 0.85).fillEllipse(x, y, w * 0.35, h * 0.5);
};

// Cada chefe é um corpo encapuzado que flutua, com a marca que o distingue. (x, y) é o centro.
export function drawBoss(g, boss, time, lookAt) {
  const { x, y, color, eye, shape } = boss;
  const squash = 1 + Math.sin(time * 2.6) * 0.03 + (boss.act && boss.t < 0.6 ? Math.sin(time * 40) * 0.02 : 0);
  const tone = boss.hurt > 0 ? 0xffffff : color;
  const fury = boss.phase === 2;
  g.fillStyle(0x000000, 0.35).fillEllipse(x, 408, 90 - (408 - y) * 0.12, 12);
  for (let i = 0; i < (fury ? 9 : 6); i++) tendril(g, x + (i - (fury ? 4 : 2.5)) * 9, y + 24, Math.PI / 2 + (i - 3) * 0.16, 52 + (i % 3) * 14, 6, shape === 'reflex' ? 0x2a1c34 : 0x140c22, time, i * 1.7);
  if (shape === 'nobilisTrue') for (let i = 0; i < 8; i++) tendril(g, x, y - 6, -Math.PI + (i / 7) * Math.PI, 92, 8, 0x0d0716, time * 1.3, i);
  // manto
  const robe = (grow, fill) => {
    g.fillStyle(fill);
    const pts = [[x - 16 - grow, y - 30 - grow], [x, y - 44 * squash - grow], [x + 16 + grow, y - 30 - grow], [x + 34 + grow, y + 6], [x + 40 + grow, y + 42 + grow]];
    for (let i = 4; i >= -4; i--) pts.push([x + i * 9, y + 36 + (i % 2 ? 12 : 0) + Math.sin(time * 5 + i) * 3 + grow]);
    pts.push([x - 40 - grow, y + 42 + grow], [x - 34 - grow, y + 6]);
    poly(g, pts);
  };
  robe(3, OUT);
  robe(0, tone);
  g.fillStyle(0x000000, 0.3);
  poly(g, [[x + 6, y - 36], [x + 34, y + 6], [x + 40, y + 42], [x + 10, y + 40]]);
  g.fillStyle(0xffffff, 0.12);
  poly(g, [[x - 14, y - 30], [x - 32, y + 6], [x - 36, y + 36], [x - 24, y + 10]]);
  const [hx, hy] = [x, y - 34];
  const look = Math.atan2(lookAt.y - hy, lookAt.x - hx);
  const [ex, ey] = [Math.cos(look) * 3, Math.sin(look) * 2];
  const head = (fill, r = 18) => {
    g.fillStyle(OUT).fillCircle(hx, hy, r + 3);
    g.fillStyle(fill).fillCircle(hx, hy, r);
  };
  if (shape === 'nurse') {
    head(0xd9d2cc);
    g.fillStyle(0xf4f6fa).fillRect(hx - 15, hy - 26, 30, 12);
    g.fillStyle(0xc8303c).fillRect(hx - 2, hy - 25, 4, 10).fillRect(hx - 5, hy - 22, 10, 4);
    for (const dx of [-7, 7]) eyeSlit(g, hx + dx + ex, hy + ey, 5, 9, eye);
    g.lineStyle(3, 0xb8c4d0).strokePoints(points([[x + 38, y - 10], [x + 62, y - 34 + Math.sin(time * 4) * 4]]));
  } else if (shape === 'conductor') {
    head(0x2a2030);
    g.fillStyle(0x1c1822).fillRect(hx - 24, hy - 20, 48, 6).fillRect(hx - 16, hy - 32, 32, 14);
    g.fillStyle(0xd9a441).fillRect(hx - 16, hy - 22, 32, 3);
    eyeSlit(g, hx + ex, hy + ey, 26, 7, eye);
    g.lineStyle(2, 0xd9a441).strokeCircle(x + 46, y + 4 + Math.sin(time * 3) * 8, 9);
  } else if (shape === 'drowned') {
    head(0x9fd0c8);
    for (let i = 0; i < 9; i++) tendril(g, hx + (i - 4) * 4, hy - 14, Math.PI / 2 + (i - 4) * 0.22, 56, 4, 0x0e2a30, time * 0.7, i);
    for (const dx of [-7, 7]) eyeSlit(g, hx + dx + ex, hy + ey, 8, 11, eye);
    g.fillStyle(0x08141a).fillEllipse(hx, hy + 11, 8, 6 + Math.sin(time * 3) * 3);
  } else if (shape === 'ringer') {
    g.fillStyle(OUT);
    poly(g, [[hx - 26, hy + 16], [hx - 18, hy - 22], [hx, hy - 32], [hx + 18, hy - 22], [hx + 26, hy + 16]]);
    g.fillStyle(0xc9983a);
    poly(g, [[hx - 22, hy + 13], [hx - 15, hy - 20], [hx, hy - 28], [hx + 15, hy - 20], [hx + 22, hy + 13]]);
    g.fillStyle(0xffe09a, 0.7).fillRect(hx - 12, hy - 20, 4, 28);
    g.lineStyle(3, 0x3a1c4a).strokePoints(points([[hx + 4, hy - 28], [hx - 3, hy - 10], [hx + 6, hy + 2], [hx + 1, hy + 13]]));
    eyeSlit(g, hx + Math.sin(time * 3) * 8, hy + 20, 10, 7, eye);
  } else if (shape === 'zack' || shape === 'reflex') {
    head(0xf1cfc0, 16);
    g.fillStyle(shape === 'zack' ? 0xc9482f : 0xecebf4);
    for (let i = 0; i < 7; i++) poly(g, [[hx - 18 + i * 5, hy - 4], [hx - 22 + i * 7, hy - 30 - (i % 2) * 6 + Math.sin(time * 6 + i) * 2], [hx - 8 + i * 5, hy - 6]]);
    g.fillEllipse(hx, hy - 9, 34, 14);
    g.fillStyle(0x08050b).fillEllipse(hx + 7 + ex, hy + 1 + ey, 9, 7).fillEllipse(hx - 7 + ex, hy + 1 + ey, 6, 6);
    eyeSlit(g, hx + 7 + ex, hy + 1 + ey, 4, 4, eye);
    for (const [dx, dy] of [[9, 6], [12, 9], [10, 13]]) g.fillStyle(0x8a3a8a).fillCircle(hx + dx, hy + dy, 1.5);
    for (const dir of [-1, 1]) limb(g, [[x + dir * 24, y - 6], [x + dir * 42, y + 8 + Math.sin(time * 4 + dir) * 6], [x + dir * 56, y - 6]], 5, tone);
  } else if (shape === 'nobilis') {
    g.fillStyle(0x14101c).fillEllipse(hx, hy + 6, 46, 52);
    head(0xf4efe6, 16);
    for (const dx of [-7, 7]) {
      g.fillStyle(OUT).fillEllipse(hx + dx, hy - 2, 9, 5);
      eyeSlit(g, hx + dx + ex * 0.6, hy - 2 + ey * 0.6, 4, 3, eye);
    }
    g.lineStyle(2, 0x8a2a3a).beginPath().arc(hx, hy + 1, 10, 0.4, Math.PI - 0.4).strokePath();
    g.lineStyle(1, 0xc99a3c).strokePoints(points([[hx, hy - 16], [hx, hy - 5]]));
    g.lineStyle(3, 0xd4a84a).strokePoints(points([[x - 10, y - 18], [x, y + 14], [x + 10, y - 18]]));
  } else {
    // sem máscara: não há rosto, só um buraco com luz dentro
    head(0x07030d, 20);
    for (let i = 3; i > 0; i--) g.fillStyle(0xc9b0ff, 0.14).fillCircle(hx, hy, i * 5 + Math.sin(time * 4) * 2);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + time * 2;
      eyeSlit(g, hx + Math.cos(a) * 30, hy + Math.sin(a) * 22, 6, 4, eye);
    }
  }
}

const THEMES = {
  hospital: ['#0c1622', '#1e3544', '#14222e', 'arches'], metro: ['#120e16', '#3a2c30', '#1c161e', 'pipes'],
  dam: ['#06141c', '#124050', '#0b2630', 'pillars'], drowned: ['#0e0a20', '#2a2352', '#181434', 'houses'],
  square: ['#14101e', '#3a2a48', '#201830', 'houses'], bell: ['#07040f', '#22164a', '#140d2c', 'arches'], limbo: ['#050208', '#2a0c20', '#160612', 'crystals'],
};

// Fundo da arena em camadas, pintado uma vez por tema.
export function arenaBackdrop(scene, theme) {
  const key = `arena-${theme}`;
  if (scene.textures.exists(key)) return key;
  const texture = scene.textures.createCanvas(key, 640, 480);
  const ctx = texture.getContext();
  const [top, mid, near, motif] = THEMES[theme];
  const sky = ctx.createLinearGradient(0, 0, 0, 408);
  sky.addColorStop(0, top);
  sky.addColorStop(1, mid);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 640, 480);
  const light = ctx.createRadialGradient(320, 190, 20, 320, 190, 280);
  light.addColorStop(0, 'rgba(170,160,255,0.18)');
  light.addColorStop(1, 'rgba(170,160,255,0)');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, 640, 480);
  for (const [layer, alpha, offset] of [[0, 0.45, 0], [1, 0.8, 37]]) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = near;
    ctx.strokeStyle = near;
    for (let i = 0; i < 9; i++) {
      const x = i * 82 + offset - 30;
      const h = 130 + noise(i + layer * 20) * 150 + layer * 30;
      ctx.beginPath();
      if (motif === 'arches') {
        ctx.rect(x, 408 - h, 16, h);
        ctx.fill();
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(x + 49, 408 - h + 6, 41, Math.PI, 0);
        ctx.stroke();
        continue;
      }
      if (motif === 'pipes') {
        ctx.rect(x, 0, 10 + noise(i) * 16, h);
        ctx.rect(x - 20, h - 40, 90, 8);
      } else {
        const shapes = {
          houses: [[0, 0], [0, -0.6 * h], [36, -0.85 * h], [70, -0.55 * h], [70, 0]],
          crystals: [[0, 0], [20 + noise(i + 3) * 20, -h], [46, 0]],
          pillars: [[0, 0], [8, -h], [30, -h], [40, 0]],
        };
        shapes[motif].forEach(([dx, dy], k) => (k ? ctx.lineTo(x + dx, 408 + dy) : ctx.moveTo(x + dx, 408 + dy)));
      }
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#05030a';
  ctx.fillRect(0, 408, 640, 72);
  ctx.fillStyle = mid;
  ctx.fillRect(0, 408, 640, 3);
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = i % 3 ? '#0d0916' : mid;
    ctx.fillRect(noise(i + 4) * 640, 412 + noise(i + 9) * 60, 3 + noise(i) * 14, 2);
  }
  texture.refresh();
  return key;
}
