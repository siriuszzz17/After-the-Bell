// Linguagem visual da interface: tinta índigo, ouro e creme. Só desenho, sem regra de jogo.
export const PAL = {
  void: 0x0b0612,
  ink: 0x120a1e,
  deep: 0x1b1230,
  mid: 0x2a1f3e,
  edge: 0x4a3a62,
  gold: 0xf2c14e,
  goldDark: 0xb9923a,
  bronze: 0xc48b5a,
  cream: 0xfff6e0,
  violet: 0xb46bff,
  mint: 0x5fd0a0,
  rose: 0xd95d7a,
};
export const TEXT = { cream: '#fff6e0', dim: '#b9a8cc', gold: '#f2c14e', violet: '#d9b3ff', mint: '#9fe0d0', ink: '#2a1c24' };

// Retângulo com os cantos cortados, no estilo pixel art.
export function chamfer(g, x, y, w, h, color, alpha = 1, cut = 3) {
  g.fillStyle(color, alpha);
  g.fillRect(x + cut, y, w - cut * 2, h);
  g.fillRect(x, y + cut, w, h - cut * 2);
  g.fillRect(x + 1, y + 1, w - 2, h - 2);
}

// Painel: sombra, contorno de tinta, filete de ouro, corpo em degradê e rebites nos cantos.
export function panel(g, x, y, w, h, { accent = PAL.gold, alpha = 0.95, studs = true, tone = PAL.deep } = {}) {
  chamfer(g, x + 3, y + 4, w, h, 0x000000, 0.35);
  chamfer(g, x, y, w, h, PAL.void, 1);
  chamfer(g, x + 1, y + 1, w - 2, h - 2, PAL.bronze, 1);
  chamfer(g, x + 2, y + 2, w - 4, h - 4, accent === PAL.gold ? PAL.goldDark : accent, 1);
  chamfer(g, x + 3, y + 3, w - 6, h - 6, PAL.void, 1);
  // corpo: quatro faixas, mais clara no alto
  const bands = [0.55, 0.35, 0.2, 0.1];
  const inner = { x: x + 4, y: y + 4, w: w - 8, h: h - 8 };
  chamfer(g, inner.x, inner.y, inner.w, inner.h, tone, alpha, 2);
  const step = Math.max(2, Math.floor(inner.h / (bands.length * 2)));
  bands.forEach((a, i) => g.fillStyle(PAL.edge, a * 0.45).fillRect(inner.x + 2, inner.y + 1 + i * step, inner.w - 4, step));
  g.fillStyle(PAL.cream, 0.18).fillRect(inner.x + 3, inner.y + 1, inner.w - 6, 1);
  if (!studs) return;
  g.fillStyle(accent === PAL.gold ? PAL.gold : accent);
  for (const [sx, sy] of [[x + 5, y + 5], [x + w - 8, y + 5], [x + 5, y + h - 8], [x + w - 8, y + h - 8]]) g.fillRect(sx, sy, 3, 3);
  g.fillStyle(PAL.cream, 0.8);
  for (const [sx, sy] of [[x + 5, y + 5], [x + w - 8, y + 5], [x + 5, y + h - 8], [x + w - 8, y + h - 8]]) g.fillRect(sx, sy, 1, 1);
}

// Plaquinha dourada, para nomes.
export function tag(g, x, y, w, h) {
  chamfer(g, x, y, w, h, PAL.void, 1, 2);
  chamfer(g, x + 1, y + 1, w - 2, h - 2, PAL.goldDark, 1, 2);
  chamfer(g, x + 2, y + 2, w - 4, h - 4, PAL.gold, 1, 2);
  g.fillStyle(0xffe9a8, 0.8).fillRect(x + 4, y + 3, w - 8, 2);
}

// Barra de progresso com brilho no alto.
export function meter(g, x, y, w, h, ratio, color, light) {
  g.fillStyle(PAL.void).fillRect(x - 2, y - 2, w + 4, h + 4);
  g.fillStyle(PAL.mid).fillRect(x, y, w, h);
  const fill = Math.max(0, Math.min(1, ratio)) * (w - 2);
  g.fillStyle(color).fillRect(x + 1, y + 1, fill, h - 2);
  g.fillStyle(light).fillRect(x + 1, y + 1, fill, Math.max(2, Math.floor(h / 4)));
  g.fillStyle(PAL.void, 0.5).fillRect(x + 1, y + h - 3, fill, 2);
}
