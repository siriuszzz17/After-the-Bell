import { describe, expect, it } from 'vitest';
import { echoesFound, ECHOES, questsMissing } from '../src/logic/quests.js';
import { objectiveFor } from '../src/logic/StoryState.js';
import { INTERACTIONS } from '../src/data/dialogues.js';

const core = (raw, stage = 'quebrado', items = {}) => ({ stage, rawEnergy: raw, refinedEnergy: 0, affinity: null, items });
const day = { riftOpened: true, dayTwo: true, seen: [], metElder: false, defeated: [] };

describe('the Echoes of the rift', () => {
  it('are three, and the first refinement needs them all', () => {
    expect(ECHOES).toEqual(['eco-1', 'eco-2', 'eco-3']);
    expect(questsMissing(day, core(0))).toEqual(ECHOES);
    expect(questsMissing({ ...day, seen: ['eco-2'] }, core(0))).toEqual(['eco-1', 'eco-3']);
    expect(questsMissing({ ...day, seen: ECHOES }, core(0))).toEqual([]);
    expect(echoesFound({ ...day, seen: ['eco-1', 'eco-3', 'x'] })).toBe(2);
  });

  it('are not asked for in later refinements, which have their own items', () => {
    expect(questsMissing(day, core(0, 'corrompido'))).toEqual([]);
  });

  it('are heard once, then the stone goes quiet', () => {
    const first = INTERACTIONS.echo1(day);
    expect(first.set.seen).toContain('eco-1');
    const again = INTERACTIONS.echo1({ ...day, seen: ['eco-1'] });
    expect(again.set).toBeUndefined();
    expect(again.lines.length).toBeLessThan(first.lines.length);
  });
});

describe('the second day goals, story first', () => {
  it('sends the player to the old man before anything else', () => {
    expect(objectiveFor(day, 'street', core(0))).toMatch(/velho/);
    expect(objectiveFor(day, 'street', core(999))).toMatch(/velho/);
  });

  it('then asks for the Echoes, counting them', () => {
    const met = { ...day, metElder: true, seen: ['eco-1'] };
    expect(objectiveFor(met, 'wilds', core(500))).toMatch(/Ecos/);
    expect(objectiveFor(met, 'wilds', core(500))).toContain('1/3');
  });

  it('then energy, with the count, and only then the way back', () => {
    const met = { ...day, metElder: true, seen: ECHOES };
    expect(objectiveFor(met, 'wilds', core(40))).toContain('40/300');
    expect(objectiveFor(met, 'wilds', core(300))).toMatch(/Volte ao velho/);
  });
});
