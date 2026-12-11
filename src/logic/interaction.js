import { DOOR_HINTS, INTERACTIONS } from '../data/dialogues.js';
import { covers, doorAt } from './map.js';
import { DIRECTIONS, movePlayer } from './player.js';

export function targetOf(map, player) {
  const { dx, dy } = DIRECTIONS[player.facing];
  const [x, y] = [player.x + dx, player.y + dy];
  return [...map.npcs, ...map.objects].find((t) => t.interact && covers(t, x, y)) ?? null;
}

export function interact(map, player, story) {
  const target = targetOf(map, player);
  if (!target) return null;
  const { lines, set, effect } = INTERACTIONS[target.interact](story);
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
  return { player: next, moved, door, lines: null };
}
