import { describe, expect, it } from 'vitest';
import { MAPS } from '../src/data/maps.js';
import { covers, isWalkable } from '../src/logic/map.js';
import { DOOR_CLEAR, isFarm, reborn, scatter } from '../src/logic/spawns.js';

const FARM = Object.keys(MAPS).filter((id) => MAPS[id].objects.some((o) => isFarm(id, o)));
const farmOf = (id, story) => scatter(id, MAPS[id], story).objects.filter((o) => isFarm(id, o));

describe('farm de sombras', () => {
  it('vale em vários mapas', () => {
    expect(FARM).toEqual(expect.arrayContaining(['wilds', 'forest', 'street', 'avenue', 'north']));
  });

  it.each(FARM)('%s: nunca em obstáculo, sob copa, na porta ou empilhada', (id) => {
    const bare = { ...MAPS[id], objects: MAPS[id].objects.filter((o) => !o.enemy) };
    const trees = bare.objects.filter((o) => o.type === 'tree');
    for (let roam = 0; roam < 25; roam++) {
      const moved = farmOf(id, { roam }).filter((o) => {
        const home = MAPS[id].objects.find((h) => h.id === o.id);
        return home.x !== o.x || home.y !== o.y;
      });
      for (const o of moved) {
        expect(isWalkable(bare, o.x, o.y), o.id).toBe(true);
        expect(trees.some((t) => covers(t, o.x, o.y + 1) || covers(t, o.x, o.y + 2)), o.id).toBe(false);
        for (const d of bare.doors) expect(Math.max(Math.abs(d.x - o.x), Math.abs(d.y - o.y))).toBeGreaterThanOrEqual(DOOR_CLEAR);
      }
      const all = farmOf(id, { roam }).map((o) => `${o.x},${o.y}`);
      expect(new Set(all).size).toBe(all.length);
    }
  });

  it('muda a cada entrada e, ao renascer, só aquela sombra anda', () => {
    const spots = (story) => farmOf('wilds', story).map((o) => `${o.id}:${o.x},${o.y}`);
    expect(spots({ roam: 1 })).not.toEqual(spots({ roam: 2 }));
    let story = { roam: 1, defeated: ['r1'] };
    for (let i = 0; i < 3; i++) story = reborn(story, 'r1');
    expect(story.defeated).toEqual([]);
    const [before, after] = [spots({ roam: 1 }), spots(story)];
    expect(after.filter((s) => !s.startsWith('r1:'))).toEqual(before.filter((s) => !s.startsWith('r1:')));
  });
});
