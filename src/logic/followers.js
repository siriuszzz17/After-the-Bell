import { isWalkable } from './map.js';
import { DIRECTIONS } from './player.js';

const same = (a, b) => a.x === b.x && a.y === b.y;
const offset = ({ x, y }, { dx, dy }, sign = 1) => ({ x: x + dx * sign, y: y + dy * sign });

// Posição inicial do grupo ao entrar num mapa: atrás do líder; sem espaço, dos lados;
// em último caso, no mesmo tile de quem vai à frente (eles se separam ao andar).
export function placeBehind(map, leader, count) {
  const facing = DIRECTIONS[leader.facing];
  const sideways = { dx: facing.dy, dy: facing.dx };
  const taken = [leader];
  let ahead = leader;
  return Array.from({ length: count }, () => {
    const options = [offset(ahead, facing, -1), offset(ahead, sideways), offset(ahead, sideways, -1)];
    const free = options.find((o) => isWalkable(map, o.x, o.y) && !taken.some((t) => same(t, o)));
    ahead = free ?? { x: ahead.x, y: ahead.y };
    taken.push(ahead);
    return { ...ahead, facing: leader.facing };
  });
}

function headingTo(from, to) {
  if (to.x !== from.x) return to.x > from.x ? 'right' : 'left';
  return to.y > from.y ? 'down' : 'up';
}

// Seguimento clássico: cada um vai para onde estava quem vai à frente.
export function stepParty(party, leaderBefore) {
  let ahead = leaderBefore;
  return party.map((follower) => {
    if (same(follower, ahead)) return follower;
    const moved = { x: ahead.x, y: ahead.y, facing: headingTo(follower, ahead) };
    ahead = follower;
    return moved;
  });
}
