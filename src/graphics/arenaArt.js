// O herói da arena: um boneco articulado, redesenhado a cada quadro. Chefes em bossArt.js, cenário em arenaBackdrop.js.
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

