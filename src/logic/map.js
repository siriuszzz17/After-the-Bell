export const WALL = '#';
// Tiles do chão que bloqueiam: parede, asfalto (só a faixa 'z' atravessa a rua) rio ('w'; congelado vira 'i') e água funda ('~').
const BLOCKING = new Set([WALL, 'a', 'w', '~']);

export function createMap({ rows, objects = [], npcs = [], doors = [], ...rest }) {
  return { ...rest, rows, objects, npcs, doors, width: rows[0].length, height: rows.length };
}

// Um objeto ocupa o retângulo w x h a partir do canto superior esquerdo.
export function covers(thing, x, y) {
  return x >= thing.x && x < thing.x + (thing.w ?? 1) && y >= thing.y && y < thing.y + (thing.h ?? 1);
}

export function doorAt(map, x, y) {
  return map.doors.find((door) => door.x === x && door.y === y) ?? null;
}

export function isWalkable(map, x, y) {
  const inside = x >= 0 && y >= 0 && x < map.width && y < map.height;
  if (!inside) return false;
  if (doorAt(map, x, y)) return true; // portas ficam dentro das paredes
  if (BLOCKING.has(map.rows[y][x])) return false;
  return ![...map.objects, ...map.npcs].some((t) => t.solid !== false && covers(t, x, y));
}
