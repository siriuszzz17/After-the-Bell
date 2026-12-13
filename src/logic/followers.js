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

// Quem anda com o herói: quem não deixou o Zack voltar segue só com a Emy.
export const companionsOf = (story) => (story.choices?.['zack-volta'] === 'nao' ? ['emy'] : ['zack', 'emy']).map((id) => ({ id }));

// Onde a companhia tem papel: nas visitas do capítulo 2 e nas buscas do capítulo 4.
const VISITS = new Set(['kitchen', 'livingroom', 'street', 'zackhouse', 'emyhouse', 'square', 'clocktower']);
const SEARCH = new Set(['avenue', 'market', 'clinic', 'forest']);

// Quando Zack e Emy andam atrás do herói: só onde a cena precisa deles.
export function partyFollows(story, mapId) {
  if (story.seen.includes('regroup') && !story.night && !story.dayTwo) return true; // a fuga e a volta para casa
  // No Vazio ele anda sozinho: mandou o Zack embora e só volta a ter companhia depois do caderno.
  if (story.seen.includes('beat:voce-nao-serve') && !story.seen.includes('beat:caderno-lido')) return false;
  if (mapId === 'bellhall') return Boolean(story.nobilisBack && !story.ending); // o confronto no Salão
  if (story.ch4Open && !story.ch4Rescued) return SEARCH.has(mapId);
  return Boolean(story.reunited && !story.farmOpen && VISITS.has(mapId));
}
