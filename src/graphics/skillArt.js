// Desenho das técnicas, quadro a quadro, num Graphics. Cada afinidade tem forma e movimento próprios.
// Só mistura normal: o brilho é feito com camadas translúcidas da mesma cor.
const TAU = Math.PI * 2;

const poly = (g, points) => g.fillPoints(points.map(([x, y]) => ({ x, y })), true);
const line = (g, points) => g.strokePoints(points.map(([x, y]) => ({ x, y })));
const turn = (x, y, a, points) => points.map(([px, py]) => [x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)]);
const glow = (g, x, y, r, color) => {
  for (const [k, a] of [[2.6, 0.08], [1.8, 0.16], [1.25, 0.28]]) g.fillStyle(color, a).fillCircle(x, y, r * k);
};
function zigzag(g, x1, y1, x2, y2, time, width, color, alpha = 1) {
  g.lineStyle(width, color, alpha).beginPath().moveTo(x1, y1);
  const n = 7;
  const [nx, ny] = [y1 - y2, x2 - x1];
  const len = Math.hypot(nx, ny) || 1;
  for (let i = 1; i < n; i++) {
    const off = Math.sin(i * 12.7 + Math.floor(time * 30) * 5.3) * 12;
    g.lineTo(x1 + ((x2 - x1) * i) / n + (nx / len) * off, y1 + ((y2 - y1) * i) / n + (ny / len) * off);
  }
  g.lineTo(x2, y2).strokePath();
}

// Um projétil em voo. `a` é a direção.
export function drawShot(g, skill, x, y, a, r, time) {
  const { affinity: kind, color, light } = skill;
  glow(g, x, y, r * 0.8, color);
  if (kind === 'sombras') {
    // garra: três unhas curvas que se abrem e fecham
    const open = 0.5 + Math.sin(time * 22) * 0.2;
    for (const s of [-1, 0, 1]) {
      g.fillStyle(0x10061c, 1);
      poly(g, turn(x, y, a + s * open, [[-r, -2], [r * 0.6, -4], [r * 1.9, s * 3], [r * 0.4, 3]]));
      g.lineStyle(1.5, light, 0.9);
      line(g, turn(x, y, a + s * open, [[-r * 0.5, -3], [r * 0.8, -3], [r * 1.9, s * 3]]));
    }
    g.fillStyle(color).fillCircle(x, y, r * 0.55);
  } else if (kind === 'chamas') {
    for (let i = 4; i >= 0; i--) {
      const back = i * r * 0.55;
      const wob = Math.sin(time * 26 + i * 2) * i * 1.4;
      g.fillStyle(i > 2 ? 0x9a2a1a : i > 0 ? color : light, 1 - i * 0.13);
      g.fillCircle(x - Math.cos(a) * back - Math.sin(a) * wob, y - Math.sin(a) * back + Math.cos(a) * wob, r * (1 - i * 0.14));
    }
    g.fillStyle(0xffffff, 0.9).fillCircle(x, y, r * 0.35);
  } else if (kind === 'gelo') {
    g.fillStyle(color);
    poly(g, turn(x, y, a, [[r * 2, 0], [0, -r * 0.7], [-r * 1.2, 0], [0, r * 0.7]]));
    g.fillStyle(light);
    poly(g, turn(x, y, a, [[r * 2, 0], [0, -r * 0.7], [-r * 0.3, 0]]));
    g.lineStyle(1, 0xffffff, 0.9);
    line(g, turn(x, y, a, [[-r * 1.2, 0], [r * 2, 0]]));
  } else if (kind === 'relampago') {
    const [bx, by] = [x - Math.cos(a) * r * 4, y - Math.sin(a) * r * 4];
    zigzag(g, bx, by, x, y, time, 6, color, 0.45);
    zigzag(g, bx, by, x, y, time, 2, light);
    g.fillStyle(0xffffff).fillCircle(x, y, r * 0.4);
  } else {
    // luz e vento: meia-lua; a do vento gira
    const spin = kind === 'vento' ? time * 24 : a;
    const arc = (k, sy, i) => {
      const t = -1.35 + (i / 10) * 2.7;
      return [Math.cos(t) * r * k, Math.sin(t) * r * sy];
    };
    const outer = Array.from({ length: 11 }, (_, i) => arc(1.6, 1.6, i));
    const inner = Array.from({ length: 11 }, (_, i) => arc(0.7, 1.45, 10 - i));
    g.fillStyle(color);
    poly(g, turn(x, y, spin, [...outer, ...inner]));
    g.lineStyle(2, light);
    line(g, turn(x, y, spin, outer));
  }
}

// Explosão em volta de um ponto; p vai de 0 a 1.
export function drawNova(g, skill, x, y, p, radius, time) {
  const { affinity: kind, color, light } = skill;
  const ease = 1 - (1 - p) ** 3;
  const r = radius * ease;
  const fade = 1 - p * p;
  g.fillStyle(color, 0.22 * fade).fillCircle(x, y, r);
  g.lineStyle(6 * fade + 1, color, fade).strokeCircle(x, y, r);
  g.lineStyle(2, light, fade).strokeCircle(x, y, r * 0.92);
  if (kind === 'sombras') {
    g.fillStyle(0x07030d, 0.9 * fade).fillCircle(x, y, r * 0.55);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + time * 3;
      const at = (angle, k) => [x + Math.cos(angle) * r * k, y + Math.sin(angle) * r * k];
      g.lineStyle(5 * fade, 0x10061c, fade);
      line(g, [at(a, 0.4), at(a + 0.35, 0.85), at(a + 0.2, 1.2)]);
    }
    return;
  }
  const n = kind === 'vento' ? 14 : 18;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + (kind === 'vento' ? time * 9 + i : 0);
    const at = kind === 'vento' ? r * (0.35 + (((i * 7) % n) / n) * 0.7) : r;
    const [px, py] = [x + Math.cos(a) * at, y + Math.sin(a) * at * (kind === 'vento' ? 0.6 : 1)];
    if (kind === 'gelo') {
      g.fillStyle(light, fade);
      poly(g, turn(px, py, a, [[20 * fade + 6, 0], [-6, -5], [-6, 5]]));
    } else if (kind === 'chamas') drawShot(g, skill, px, py, a, 7 * fade + 2, time + i);
    else if (kind === 'relampago') zigzag(g, x, y, px, py, time + i, 2, light, fade);
    else if (kind === 'vento') g.lineStyle(3 * fade, light, fade).beginPath().arc(x, y, at, a, a + 0.9).strokePath();
    else {
      g.lineStyle(3 * fade, light, fade);
      line(g, [[px, py], [x + Math.cos(a) * at * 1.25, y + Math.sin(a) * at * 1.25]]);
    }
  }
}

// Feixe que desce sobre o alvo (luz e relâmpago).
export function drawBeam(g, skill, x, y, p, time) {
  const w = Math.sin(Math.min(1, p * 1.4) * Math.PI) * 34 + 1;
  if (skill.affinity === 'relampago') {
    for (const [dx, width, color, alpha] of [[-26, 3, skill.color, 0.7], [0, 12, skill.color, 0.35], [0, 4, skill.light, 1], [22, 3, skill.color, 0.7]]) {
      zigzag(g, x + dx * 2, -10, x + dx * 0.3, y, time + dx, width * (1 - p * 0.6), color, alpha * (1 - p * p));
    }
  } else {
    for (const [k, a, color] of [[1.7, 0.18, skill.color], [1, 0.5, skill.color], [0.55, 0.9, skill.light], [0.2, 1, 0xffffff]]) {
      g.fillStyle(color, a * (1 - p * p)).fillRect(x - (w * k) / 2, -10, w * k, y + 10);
    }
  }
  drawNova(g, skill, x, y, p, 60, time);
}
