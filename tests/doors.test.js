import { describe, expect, it } from 'vitest';
import { tryStep } from '../src/logic/interaction.js';
import { createMap } from '../src/logic/map.js';
import { createStoryState } from '../src/logic/StoryState.js';

const map = createMap({
  rows: ['#####', '#...#', '#...#', '##.##'],
  doors: [{ x: 2, y: 3, targetMap: 'x', targetX: 1, targetY: 1, facingDirection: 'down', need: (s) => s.seen.includes('chave'), hint: [{ text: 'Trancado por dentro.' }] }],
});
const player = { x: 2, y: 2, facing: 'down' };

describe('portas que dependem da história', () => {
  it('trancada mostra a dica e não deixa passar', () => {
    const step = tryStep(map, player, 'down', createStoryState());
    expect(step.moved).toBe(false);
    expect(step.lines).toEqual([{ text: 'Trancado por dentro.' }]);
  });
  it('aberta deixa passar', () => {
    const step = tryStep(map, player, 'down', { ...createStoryState(), seen: ['chave'] });
    expect(step.door?.targetMap).toBe('x');
  });
});
