import { BEATS } from '../src/data/story/index.js';
import { describe, expect, it } from 'vitest';
import { REGIONS } from '../src/data/saga.js';
import { INTERACTIONS } from '../src/data/dialogues.js';
import { MAPS, START } from '../src/data/maps.js';
import { doorAt, isWalkable } from '../src/logic/map.js';
import { DIRECTIONS } from '../src/logic/player.js';
import { createStoryState } from '../src/logic/StoryState.js';
import { mapFor } from '../src/logic/world.js';

// Todos os tiles que o jogador alcança andando a partir de um ponto.
function reachable(map, x, y) {
  const seen = new Set([`${x},${y}`]);
  const queue = [[x, y]];
  while (queue.length) {
    const [cx, cy] = queue.shift();
    for (const { dx, dy } of Object.values(DIRECTIONS)) {
      const [nx, ny] = [cx + dx, cy + dy];
      if (seen.has(`${nx},${ny}`) || !isWalkable(map, nx, ny)) continue;
      seen.add(`${nx},${ny}`);
      if (!doorAt(map, nx, ny)) queue.push([nx, ny]);
    }
  }
  return seen;
}

const entries = (id) => {
  // Portas que só existem depois de certos acontecimentos (a escola vira o telhado, no capítulo 3).
  const late = mapFor('street', { ...createStoryState(), riftOpened: true, dayTwo: true, reunited: true, schoolOpen: true });
  const fromDoors = [...Object.values(MAPS).flatMap((m) => m.doors), ...late.doors]
    .filter((d) => d.targetMap === id)
    .map((d) => [d.targetX, d.targetY]);
  // Masmorras e zonas da fenda: entra-se pelas passagens (data/dungeons.js).
  const fromPassages = Object.values(MAPS).flatMap((m) => m.objects)
    .filter((o) => o.interact === 'passage' && o.to.mapId === id).map((o) => [o.to.x, o.to.y]);
  if (fromPassages.length) return [...fromPassages, ...fromDoors];
  // As regiões dos sinos se alcançam pela pedra da praça, não por porta (scenes/sagaScript.js).
  if (REGIONS[id]) return [[REGIONS[id].entry.x, REGIONS[id].entry.y]];
  // O quarteirão dos Vigias e a Vila do Sino se alcançam por cena (data/story), no ponto do reinício.
  const scene = BEATS.find((b) => b.restart?.mapId === id);
  if (scene) return [[scene.restart.x, scene.restart.y]];
  return START.mapId === id ? [[START.x, START.y], ...fromDoors] : fromDoors;
};

describe.each(Object.entries(MAPS))('map %s', (id, map) => {
  it('has rows of equal width', () => {
    expect(map.rows.every((row) => row.length === map.width)).toBe(true);
  });

  it('has fully declared doors that land on a free, non-door tile', () => {
    for (const door of map.doors) {
      expect(Object.keys(DIRECTIONS)).toContain(door.facingDirection);
      expect(Number.isInteger(door.targetX) && Number.isInteger(door.targetY)).toBe(true);
      const target = MAPS[door.targetMap];
      expect(target, door.targetMap).toBeDefined();
      expect(isWalkable(target, door.targetX, door.targetY)).toBe(true);
      expect(doorAt(target, door.targetX, door.targetY)).toBeNull();
    }
  });

  it('only names interactions that exist', () => {
    for (const thing of [...map.objects, ...map.npcs].filter((t) => t.interact)) {
      expect(Object.keys(INTERACTIONS)).toContain(thing.interact);
    }
  });

  it('lets the player reach every door and interactive thing from every entry', () => {
    expect(entries(id).length).toBeGreaterThan(0);
    for (const [x, y] of entries(id)) {
      const tiles = reachable(map, x, y);
      for (const door of map.doors) expect(tiles).toContain(`${door.x},${door.y}`);
      for (const thing of [...map.objects, ...map.npcs].filter((t) => t.interact)) {
        const touchable = [...tiles].some((key) => {
          const [tx, ty] = key.split(',').map(Number);
          return Object.values(DIRECTIONS).some(
            ({ dx, dy }) =>
              tx + dx >= thing.x && tx + dx < thing.x + (thing.w ?? 1) &&
              ty + dy >= thing.y && ty + dy < thing.y + (thing.h ?? 1),
          );
        });
        expect(touchable, thing.interact).toBe(true);
      }
    }
  });
});

describe('the way to school', () => {
  it('connects every environment of the morning', () => {
    const visited = new Set([START.mapId]);
    for (const id of visited) MAPS[id].doors.forEach((d) => visited.add(d.targetMap));
    expect([...visited].sort()).toEqual(['avenue', 'bedroom', 'bellhall', 'classroom', 'clinic', 'clocktower', 'elderhouse', 'emyhouse', 'forest', 'hall', 'kitchen', 'livingroom', 'market', 'north', 'square', 'street', 'wilds', 'zackhouse']);
  });

  it('can only cross the road on the crosswalk', () => {
    const { rows, ...street } = MAPS.street;
    const closed = { ...street, rows: rows.map((row) => row.replaceAll('z', 'a')) };
    const home = MAPS.kitchen.doors.find((d) => d.targetMap === 'street');
    const school = MAPS.street.doors.find((d) => d.targetMap === 'hall');
    const goal = `${school.x},${school.y}`;
    expect(reachable(MAPS.street, home.targetX, home.targetY)).toContain(goal);
    expect(reachable(closed, home.targetX, home.targetY)).not.toContain(goal);
  });
});

describe('a passagem rua <-> praça', () => {
  it('cada porta da rua tem a sua volta na praça, lado a lado, sem cruzar o asfalto', () => {
    const gates = MAPS.street.doors.filter((d) => d.targetMap === 'square');
    expect(gates).toHaveLength(4);
    for (const door of gates) {
      const back = MAPS.square.doors.find((d) => d.x === door.targetX && d.targetMap === 'street');
      expect(back, `volta de ${door.x}`).toBeTruthy();
      expect(back.targetX).toBe(door.x);
      expect(MAPS.street.rows[door.y][door.x]).toBe('r');
      expect(MAPS.square.rows[door.targetY][door.targetX]).toBe('r');
    }
  });
});
