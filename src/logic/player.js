import { isWalkable } from './map.js';

export const DIRECTIONS = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

export function createPlayer(x, y) {
  return { x, y, facing: 'down' };
}

// Retorna um novo estado. Se o destino está bloqueado, o jogador só vira.
export function movePlayer(player, direction, map) {
  const { dx, dy } = DIRECTIONS[direction];
  const x = player.x + dx;
  const y = player.y + dy;
  if (!isWalkable(map, x, y)) return { ...player, facing: direction };
  return { x, y, facing: direction };
}
