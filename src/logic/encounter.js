import { covers } from './map.js';

// A que distância (em tiles) uma sombra percebe o jogador, e a partir de quando ela aparece.
export const ENCOUNTER_RADIUS = 2;
export const REVEAL_RADIUS = 4;

const reach = (o, radius = ENCOUNTER_RADIUS) => ({ x: o.x - radius, y: o.y - radius, w: (o.w ?? 1) + radius * 2, h: (o.h ?? 1) + radius * 2 });

// O inimigo que já notou o jogador, ou null. `spared` são os que ele deixou para trás.
export function nearbyEnemy(map, player, spared = new Set()) {
  return map.objects.find((o) => o.enemy && !spared.has(o.id) && covers(reach(o), player.x, player.y)) ?? null;
}

// As sombras que o jogador acabou de avistar: ficam escondidas até ele chegar perto.
export function revealedEnemies(map, player, shown) {
  return map.objects.filter((o) => o.enemy && !shown.has(o.id) && covers(reach(o, REVEAL_RADIUS), player.x, player.y));
}
