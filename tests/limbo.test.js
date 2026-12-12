import { describe, expect, it } from 'vitest';
import { LIMBO_AT, addStrike, estimateStrikes } from '../src/logic/limbo.js';
import { createStoryState } from '../src/logic/StoryState.js';
import { restore, snapshot } from '../src/logic/saveGame.js';
import { createCore } from '../src/systems/CoreSystem.js';
import { LIMBO_LINES } from '../src/data/dialogues.js';

const where = { mapId: 'wilds', x: 60, y: 30, facing: 'left' };

describe('o limbo no 15º golpe', () => {
  it('conta cada golpe e só dispara no 15º', () => {
    let story = createStoryState();
    for (let i = 1; i < LIMBO_AT; i += 1) {
      const result = addStrike(story);
      expect(result.limbo).toBe(false);
      story = result.story;
    }
    const fifteenth = addStrike(story);
    expect(fifteenth.story.strikes).toBe(LIMBO_AT);
    expect(fifteenth.limbo).toBe(true);
    expect(fifteenth.story.seen).toContain('limbo');
  });

  it('acontece uma vez só', () => {
    const done = addStrike({ ...createStoryState(), strikes: LIMBO_AT - 1 }).story;
    const after = addStrike(done);
    expect(after.limbo).toBe(false);
    expect(after.story.strikes).toBe(LIMBO_AT + 1);
  });

  it('quem já passou dos 15 golpes vê a cena no golpe seguinte', () => {
    const veteran = { ...createStoryState(), strikes: 40 };
    expect(addStrike(veteran).limbo).toBe(true);
  });

  it('saves antigos, sem contador, são estimados pelo caminho percorrido', () => {
    const story = createStoryState();
    expect(estimateStrikes(story, null)).toBe(0);
    expect(estimateStrikes({ ...story, coreAwakened: true }, createCore())).toBeGreaterThan(0);
    expect(estimateStrikes({ ...story, coreAwakened: true }, createCore())).toBeLessThan(LIMBO_AT);
    expect(estimateStrikes(story, { ...createCore(), stage: 'corrompido' })).toBe(LIMBO_AT);

    const old = snapshot({ story: { ...story, coreAwakened: true }, core: { ...createCore(), stage: 'neutro' }, where, now: 1 });
    delete old.story.strikes;
    expect(restore(old).story.strikes).toBe(LIMBO_AT);
    const modern = snapshot({ story: { ...story, strikes: 7 }, core: createCore(), where, now: 1 });
    expect(restore(modern).story.strikes).toBe(7);
  });

  it('o reflexo avisa para tomar cuidado e não cria vilão nenhum', () => {
    const spoken = LIMBO_LINES.filter((l) => l.speaker === 'Reflexo').map((l) => l.text).join(' ');
    expect(spoken).toMatch(/cuidado/i);
    expect(LIMBO_LINES.length).toBeGreaterThan(5);
  });

});
