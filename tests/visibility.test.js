import { describe, expect, it } from 'vitest';
import { createStoryState } from '../src/logic/StoryState.js';
import { mapFor } from '../src/logic/world.js';

const story = createStoryState();
const open = { ...story, riftOpened: true, ch4Open: true };
const has = (id, s, interact, affinity) => mapFor(id, s, affinity).objects.some((o) => o.interact === interact);

describe('o que o mapa mostra', () => {
  it('só o que está solto some com o saque; móvel fica', () => {
    expect(has('avenue', open, 'avenueCart')).toBe(true);
    expect(has('avenue', { ...open, seen: ['food-cart'] }, 'avenueCart')).toBe(true);
    expect(has('market', { ...open, seen: ['food-crate'] }, 'marketCrate')).toBe(false);
    expect(has('market', { ...open, seen: ['food-crate'] }, 'marketShelf1')).toBe(true);
  });

  it('o ponto de saque da Avenida some até a noite repor', () => {
    expect(has('avenue', { ...open, survival: { searched: [], dead: [] } }, 'spot1')).toBe(true);
    expect(has('avenue', { ...open, survival: { searched: ['spot1'], dead: [] } }, 'spot1')).toBe(false);
  });

  it('só aparece o lugar da própria afinidade', () => {
    const spots = (affinity) => mapFor('wilds', story, affinity).objects.map((o) => o.interact).filter((i) => i?.startsWith('spot'));
    expect(spots(null)).toEqual([]);
    expect(spots('chamas')).toEqual(['spot_chamas']);
    expect(mapFor('wilds', story, 'chamas').rows.join('')).not.toContain('w');
    expect(mapFor('wilds', story, 'gelo').rows.join('')).toContain('w');
  });

  it('os Ecos só aparecem depois de falar com o velho', () => {
    expect(has('wilds', story, 'echo1')).toBe(false);
    expect(has('wilds', { ...story, metElder: true }, 'echo1')).toBe(true);
  });
});
