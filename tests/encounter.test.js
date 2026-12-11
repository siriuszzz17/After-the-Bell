import { describe, expect, it } from 'vitest';
import { nearbyEnemy, ENCOUNTER_RADIUS, REVEAL_RADIUS, revealedEnemies } from '../src/logic/encounter.js';
import { villainObjects } from '../src/logic/world.js';

const map = {
  objects: [
    { id: 'a', enemy: 'sombra-fraca', x: 10, y: 10 },
    { id: 'b', enemy: 'sombra-ancestral', x: 20, y: 10, w: 2 },
    { type: 'tree', x: 11, y: 12 },
  ],
};

describe('shadows noticing the player', () => {
  it('notices the player within the radius, never farther', () => {
    expect(ENCOUNTER_RADIUS).toBe(2);
    expect(REVEAL_RADIUS).toBeGreaterThan(ENCOUNTER_RADIUS);
    expect(nearbyEnemy(map, { x: 10, y: 12 })?.id).toBe('a');
    expect(nearbyEnemy(map, { x: 12, y: 8 })?.id).toBe('a');
    expect(nearbyEnemy(map, { x: 10, y: 13 })).toBeNull();
    expect(nearbyEnemy(map, { x: 13, y: 10 })).toBeNull();
  });

  it('counts every tile of a wide enemy', () => {
    expect(nearbyEnemy(map, { x: 23, y: 10 })?.id).toBe('b');
    expect(nearbyEnemy(map, { x: 24, y: 10 })).toBeNull();
  });

  it('skips the ones that were spared', () => {
    expect(nearbyEnemy(map, { x: 10, y: 12 }, new Set(['a']))).toBeNull();
  });

  it('ignores scenery', () => {
    expect(nearbyEnemy({ objects: [{ type: 'tree', x: 1, y: 1 }] }, { x: 1, y: 2 })).toBeNull();
  });
});

describe('shadows hiding until close', () => {
  it('shows only the ones within the reveal radius, and not twice', () => {
    expect(revealedEnemies(map, { x: 10, y: 14 }, new Set()).map((o) => o.id)).toEqual(['a']);
    expect(revealedEnemies(map, { x: 10, y: 15 }, new Set())).toEqual([]);
    expect(revealedEnemies(map, { x: 10, y: 14 }, new Set(['a']))).toEqual([]);
  });
});

describe('villains arriving with the story', () => {
  const villain = { id: 'v1', map: 'wilds', x: 5, y: 6, look: { type: 'distorted' }, when: (story) => story.seen.includes('v1-cue'), enemy: { name: 'X' } };

  it('only show on their map, once the story reaches them', () => {
    expect(villainObjects([villain], 'wilds', { seen: [] })).toEqual([]);
    expect(villainObjects([villain], 'street', { seen: ['v1-cue'] })).toEqual([]);
    const [object] = villainObjects([villain], 'wilds', { seen: ['v1-cue'] });
    expect(object).toMatchObject({ id: 'v1', enemy: 'v1', x: 5, y: 6, type: 'distorted' });
  });

  it('start empty until the user creates them', async () => {
    const { VILLAINS } = await import('../src/data/villains.js');
    expect(VILLAINS).toEqual([]);
  });
});
