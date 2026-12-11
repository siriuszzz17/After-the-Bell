import { describe, expect, it } from 'vitest';
import { createMap, isWalkable } from '../src/logic/map.js';
import { createPlayer, movePlayer } from '../src/logic/player.js';

const map = createMap({
  rows: ['....', '.#..', '....'],
  objects: [{ type: 'table', x: 2, y: 1, w: 2, h: 1 }, { type: 'rug', x: 0, y: 2, solid: false }],
  npcs: [{ id: 'mom', x: 3, y: 0 }],
  doors: [{ x: 1, y: 1 }],
});

describe('map', () => {
  it('reads its size from the rows', () => {
    expect([map.width, map.height]).toEqual([4, 3]);
  });

  it('blocks everything outside the grid', () => {
    expect(isWalkable(map, -1, 0)).toBe(false);
    expect(isWalkable(map, 4, 0)).toBe(false);
    expect(isWalkable(map, 0, 3)).toBe(false);
  });

  it('blocks every tile of a solid object and every npc', () => {
    expect(isWalkable(map, 2, 1)).toBe(false);
    expect(isWalkable(map, 3, 1)).toBe(false);
    expect(isWalkable(map, 3, 0)).toBe(false);
  });

  it('lets the player walk over rugs and into doors set in walls', () => {
    expect(isWalkable(map, 0, 2)).toBe(true);
    expect(isWalkable(map, 1, 1)).toBe(true);
  });
});

describe('movePlayer', () => {
  const open = createMap({ rows: ['.....', '.....', '.....', '.....', '.....'] });

  it.each([
    ['up', 2, 1],
    ['down', 2, 3],
    ['left', 1, 2],
    ['right', 3, 2],
  ])('steps one tile %s', (direction, x, y) => {
    expect(movePlayer(createPlayer(2, 2), direction, open)).toEqual({ x, y, facing: direction });
  });

  it('stays put when blocked but turns to face it', () => {
    expect(movePlayer(createPlayer(1, 0), 'right', createMap({ rows: ['..#'] }))).toEqual({
      x: 1, y: 0, facing: 'right',
    });
  });

  it('does not mutate the previous state', () => {
    const player = createPlayer(0, 0);
    movePlayer(player, 'right', open);
    expect(player).toEqual({ x: 0, y: 0, facing: 'down' });
  });
});
