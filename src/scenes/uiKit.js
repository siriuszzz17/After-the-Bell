import Phaser from 'phaser';

// Linguagem visual da interface: tinta índigo, ouro e creme. Só desenho, sem regra de jogo.
export const PAL = {
  void: 0x0b0612,
  ink: 0x120a1e,
  deep: 0x1b1230,
  mid: 0x2a1f3e,
  edge: 0x4a3a62,
  pale: 0xd8d4ee,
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

// Arabesco: um floreio espelhado no meio da borda, como gravura. `up` aponta para fora.
function flourish(g, cx, y, half, up, color) {
  const dir = up ? -1 : 1;
  g.fillStyle(PAL.void).fillRect(cx - half - 2, y - 2, half * 2 + 4, 5);
  g.lineStyle(1.5, color, 0.95);
  for (const side of [-1, 1]) {
    const at = (dx, dy) => new Phaser.Math.Vector2(cx + side * dx, y + dir * dy);
    new Phaser.Curves.CubicBezier(at(5, 1), at(half * 0.45, 7), at(half * 0.75, -3), at(half, 0)).draw(g, 16);
    new Phaser.Curves.CubicBezier(at(5, 1), at(14, 12), at(24, 8), at(17, 4)).draw(g, 12);
  }
  g.fillStyle(color).fillTriangle(cx - 4, y, cx + 4, y, cx, y + dir * 9).fillTriangle(cx - 4, y, cx + 4, y, cx, y - dir * 4);
}

// Painel: tinta quase preta, filete duplo pálido, cantos em gancho e arabescos em cima e embaixo.
export function panel(g, x, y, w, h, { accent = PAL.gold, alpha = 0.95, studs = true, tone = PAL.void } = {}) {
  const line = accent === PAL.gold ? PAL.pale : accent;
  for (const [grow, a] of [[6, 0.12], [3, 0.22]]) chamfer(g, x - grow, y - grow + 3, w + grow * 2, h + grow * 2, 0x000000, a, 8);
  chamfer(g, x, y, w, h, tone, alpha, 8);
  g.fillStyle(PAL.edge, 0.16).fillRect(x + 8, y + 4, w - 16, Math.max(3, h * 0.18));
  g.lineStyle(1.5, line, 0.9).strokeRect(x + 3.5, y + 3.5, w - 7, h - 7);
  g.lineStyle(1, line, 0.28).strokeRect(x + 7.5, y + 7.5, w - 15, h - 15);
  if (!studs) return;
  g.lineStyle(2, line, 1);
  for (const [cx, sx] of [[x + 3, 1], [x + w - 3, -1]]) {
    for (const [cy, sy] of [[y + 3, 1], [y + h - 3, -1]]) {
      new Phaser.Curves.CubicBezier(
        new Phaser.Math.Vector2(cx, cy + sy * 16), new Phaser.Math.Vector2(cx - sx * 7, cy - sy * 7),
        new Phaser.Math.Vector2(cx - sx * 7, cy - sy * 7), new Phaser.Math.Vector2(cx + sx * 16, cy),
      ).draw(g, 12);
    }
  }
  if (w < 140) return;
  const half = Math.min(74, w * 0.28);
  flourish(g, x + w / 2, y + 3, half, true, line);
  flourish(g, x + w / 2, y + h - 3, half, false, line);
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

// Rastro da vida perdida: desce devagar atrás da barra, para o golpe ser visto.
export const trail = (ghost, ratio, dt) => (ghost === null || ratio >= ghost ? ratio : Math.max(ratio, ghost - dt * 0.6));

// Barra de vida: moldura de tinta com filete pálido, sangue em três tons e entalhes.
export function lifeBar(g, x, y, w, h, ratio, { ghost = 0, notches = 0, color = 0xb5334f, light = 0xf07a8c } = {}) {
  const width = (r) => Math.max(0, Math.min(1, r)) * w;
  chamfer(g, x - 3, y - 3, w + 6, h + 6, PAL.void, 1, 2);
  g.fillStyle(PAL.pale, 0.75).fillRect(x - 2, y - 2, w + 4, h + 4);
  g.fillStyle(PAL.void).fillRect(x - 1, y - 1, w + 2, h + 2);
  g.fillStyle(PAL.mid).fillRect(x, y, w, h);
  if (ghost > ratio) g.fillStyle(PAL.cream, 0.85).fillRect(x, y, width(ghost), h);
  g.fillStyle(color).fillRect(x, y, width(ratio), h);
  g.fillStyle(light).fillRect(x, y, width(ratio), Math.max(1, Math.floor(h / 3)));
  if (h >= 8) g.fillStyle(PAL.void, 0.4).fillRect(x, y + h - 3, width(ratio), 3);
  for (let i = 1; i < notches; i++) g.fillStyle(PAL.void, 0.75).fillRect(x + Math.round((w * i) / notches), y, 1, h);
}
