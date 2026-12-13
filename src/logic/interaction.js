import { DOOR_HINTS, INTERACTIONS } from '../data/dialogues.js';
import { covers, doorAt } from './map.js';
import { DIRECTIONS, movePlayer } from './player.js';

export function targetOf(map, player) {
  const { dx, dy } = DIRECTIONS[player.facing];
  const [x, y] = [player.x + dx, player.y + dy];
  const here = [...map.npcs, ...map.objects].filter((t) => t.interact && covers(t, x, y));
  // Marcas no chão (sem colisão) ficam por baixo: o que está em cima delas, como o cristal sobre a marca do sino, vem primeiro.
  return here.find((t) => t.solid !== false) ?? here[0] ?? null;
}

export function interact(map, player, story) {
  const target = targetOf(map, player);
  if (!target) return null;
  const { lines, set, effect } = INTERACTIONS[target.interact](story, target);
  return { target, lines, effect, story: { ...story, ...set } };
}

// Um passo, já considerando portas trancadas pela história.
export function tryStep(map, player, direction, story) {
  const next = movePlayer(player, direction, map);
  const moved = next.x !== player.x || next.y !== player.y;
  const door = moved ? doorAt(map, next.x, next.y) : null;
  const missing = door?.requires?.find((flag) => !story[flag]);
  if (missing) {
    return { player: { ...player, facing: direction }, moved: false, door: null, lines: DOOR_HINTS[missing] };
  }
  // `need(story)`: porta que depende de mais que uma marca (memórias, selo, núcleo); `hint` é a dica.
  if (door?.need && !door.need(story)) {
    return { player: { ...player, facing: direction }, moved: false, door: null, lines: door.hint };
  }
  return { player: next, moved, door, lines: null };
}
