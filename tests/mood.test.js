import { describe, expect, it } from 'vitest';
import { lightsOf, moodFor } from '../src/data/mood.js';
import { MAPS } from '../src/data/maps.js';
import { createStoryState } from '../src/logic/StoryState.js';

const before = createStoryState();
const after = { ...before, riftOpened: true };

describe('clima visual', () => {
  it('antes da fenda o mundo é claro; depois, escuro, com névoa e cinza no ar', () => {
    expect(moodFor('street', before)).toMatchObject({ dark: 0, fog: 0 });
    const ruin = moodFor('street', after);
    expect(ruin.dark).toBeGreaterThan(0.4);
    expect(ruin.fog).toBeGreaterThan(0);
    expect(ruin.particle).toBe('ash');
  });
  it('tem clima próprio para todo mapa, sem apagar a leitura', () => {
    for (const id of Object.keys(MAPS)) {
      const mood = moodFor(id, after);
      expect(mood.dark, id).toBeGreaterThan(0);
      expect(mood.dark, id).toBeLessThanOrEqual(0.85);
    }
    expect(moodFor('forest', after).particle).toBe('spore');
    expect(moodFor('wilds', after).tint).not.toBe(moodFor('avenue', after).tint);
  });
  it('acha as fontes de luz do mapa', () => {
    const map = { objects: [{ type: 'fire-barrel', x: 2, y: 3 }, { type: 'lamppost', x: 5, y: 5, h: 1 }, { type: 'plant', x: 1, y: 1 }] };
    const lights = lightsOf(map);
    expect(lights).toHaveLength(2);
    expect(lights[0]).toMatchObject({ x: 2.5, flicker: true });
  });
});
