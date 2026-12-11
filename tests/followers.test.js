import { describe, expect, it } from 'vitest';
import { placeBehind, stepParty } from '../src/logic/followers.js';
import { createMap } from '../src/logic/map.js';

const hall = createMap({ rows: ['#####', '#...#', '#...#', '#...#', '#####'] });
const spot = ({ x, y }) => [x, y];

describe('placeBehind', () => {
  it('lines the group up behind the leader', () => {
    const party = placeBehind(hall, { x: 2, y: 1, facing: 'up' }, 2);
    expect(party.map(spot)).toEqual([[2, 2], [2, 3]]);
    expect(party.every((f) => f.facing === 'up')).toBe(true);
  });

  it('never puts anyone inside a wall', () => {
    const party = placeBehind(hall, { x: 2, y: 3, facing: 'up' }, 2);
    for (const { x, y } of party) expect(hall.rows[y][x]).toBe('.');
    expect(party).toHaveLength(2);
  });
});

describe('stepParty', () => {
  it('moves each follower to where the one ahead was', () => {
    const party = [{ x: 2, y: 2, facing: 'up' }, { x: 2, y: 3, facing: 'up' }];
    const next = stepParty(party, { x: 2, y: 1 });
    expect(next.map(spot)).toEqual([[2, 1], [2, 2]]);
  });

  it('turns followers to where they walk', () => {
    const [first] = stepParty([{ x: 1, y: 1, facing: 'up' }], { x: 2, y: 1 });
    expect(first.facing).toBe('right');
  });

  it('spreads a stacked group out over the next steps', () => {
    let party = [{ x: 1, y: 1, facing: 'down' }, { x: 1, y: 1, facing: 'down' }];
    for (const before of [{ x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 1 }]) party = stepParty(party, before);
    expect(party.map(spot)).toEqual([[3, 1], [2, 1]]);
  });
});
