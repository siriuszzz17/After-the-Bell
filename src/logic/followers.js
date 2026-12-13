import { GENERATED } from '../data/dungeons.js';
import { isWalkable } from './map.js';
import { DIRECTIONS } from './player.js';
import { BELLS } from './saga.js';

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

// Quando Zack e Emy andam atrás do herói.
// Quem anda com o herói: quem não deixou o Zack voltar segue só com a Emy.
export const companionsOf = (story) => (story.choices?.['zack-volta'] === 'nao' ? ['emy'] : ['zack', 'emy']).map((id) => ({ id }));

export function partyFollows(story, mapId) {
  if (BELLS.includes(mapId) || GENERATED[mapId]) return false; // a Pedra só leva o herói; alas e zonas da fenda também são dele
  const escaping = story.seen.includes('regroup') && !story.night && !story.dayTwo;
  const searching = story.ch4Open && !story.ch4Rescued; // capítulo 4: Zack e Emy ajudam na procura
  // No Vazio ele anda sozinho: mandou o Zack embora e só volta a ter companhia depois do caderno.
  if (story.seen.includes('beat:voce-nao-serve') && !story.seen.includes('beat:caderno-lido')) return false;
  const bell = story.nobilisBack && !story.ending; // Parte 2: Zack e Emy entram no Salão do Sino
  return Boolean(escaping || bell || (story.reunited && (!story.farmOpen || searching)));
}
