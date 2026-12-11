import { isWalkable } from '../src/logic/map.js';
import { DIRECTIONS } from '../src/logic/player.js';

// Todos os tiles alcançáveis andando a partir de um ponto (portas contam, mas não se atravessa).
export function reachable(map, from) {
  const seen = new Set([`${from.x},${from.y}`]);
  const queue = [from];
  while (queue.length) {
    const { x, y } = queue.shift();
    for (const { dx, dy } of Object.values(DIRECTIONS)) {
      const next = { x: x + dx, y: y + dy };
      const key = `${next.x},${next.y}`;
      if (seen.has(key) || !isWalkable(map, next.x, next.y)) continue;
      seen.add(key);
      if (!map.doors.some((d) => d.x === next.x && d.y === next.y)) queue.push(next);
    }
  }
  return seen;
}
