import { describe, expect, it } from 'vitest';
import { actOf, BELLS, betrayalReady, restoreBell, sagaObjective } from '../src/logic/saga.js';
import { REGIONS } from '../src/data/saga.js';
import { BOSSES } from '../src/data/bosses.js';
import { MAPS } from '../src/data/maps.js';
import { isWalkable } from '../src/logic/map.js';
import { createStoryState } from '../src/logic/StoryState.js';

const start = { ...createStoryState(), nobilisBack: true, seen: ['beat:claudio'] };

describe('saga dos sinos', () => {
  it('cada região tem mapa, chefe, memórias e um sino alcançável', () => {
    for (const id of BELLS) {
      const region = REGIONS[id];
      const map = MAPS[id];
      expect(BOSSES[region.boss], id).toBeDefined();
      expect(region.memories.length, id).toBe(3);
      const seen = new Set([`${region.entry.x},${region.entry.y}`]);
      const queue = [region.entry];
      while (queue.length) {
        const { x, y } = queue.shift();
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const key = `${x + dx},${y + dy}`;
          if (seen.has(key) || !isWalkable(map, x + dx, y + dy)) continue;
          seen.add(key);
          queue.push({ x: x + dx, y: y + dy });
        }
      }
      for (const o of map.objects.filter((t) => t.interact)) {
        const near = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [2, 0]].some(([dx, dy]) => seen.has(`${o.x + dx},${o.y + dy}`));
        expect(near, `${id} ${o.interact}`).toBe(true);
      }
    }
  });
  it('quatro sinos, depois a traição, o despertar e o Salão', () => {
    let s = start;
    expect(actOf(s)).toBe(3);
    expect(sagaObjective(s)).toMatch(/0\/4/);
    for (const id of BELLS) s = restoreBell(restoreBell(s, id), id);
    expect(s.bells).toEqual(BELLS);
    expect(betrayalReady(s)).toBe(true);
    s = { ...s, awakened: true };
    expect(betrayalReady(s)).toBe(false);
    expect(actOf(s)).toBe(5);
    expect(sagaObjective(s)).toMatch(/Salão/);
  });
});
