// Caminho em grade para quem anda sozinho pelo mapa (sem Phaser).
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// Busca em largura. Devolve os passos até `to` (sem a origem), ou null se não der.
export function findPath(walkable, from, to) {
  const key = (x, y) => `${x},${y}`;
  const came = new Map([[key(from.x, from.y), null]]);
  const queue = [{ x: from.x, y: from.y }];
  for (let i = 0; i < queue.length; i++) {
    const here = queue[i];
    if (here.x === to.x && here.y === to.y) {
      const path = [];
      for (let p = here; came.get(key(p.x, p.y)); p = came.get(key(p.x, p.y))) path.unshift(p);
      return path;
    }
    for (const [dx, dy] of SIDES) {
      const [x, y] = [here.x + dx, here.y + dy];
      if (came.has(key(x, y)) || !walkable(x, y)) continue;
      came.set(key(x, y), here);
      queue.push({ x, y });
    }
  }
  return null;
}
