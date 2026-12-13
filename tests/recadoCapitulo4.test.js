import { describe, expect, it } from 'vitest';
import { INTERACTIONS } from '../src/data/dialogues.js';
import { createStoryState } from '../src/logic/StoryState.js';

// A Dra. Helena conduz o capítulo 4; o lembrete dela não pode engolir o recado.
const ch4 = { ...createStoryState(), farmOpen: true, plazaDefended: true, ch4Open: true, seen: ['recado-orlando-1'] };

describe('recado do Orlando durante o capítulo 4', () => {
  it('a Dra. Helena recebe o recado', () => {
    expect(INTERACTIONS.helenaTalk(ch4).set.seen).toContain('recado-orlando');
  });

  it('entregue o recado, ela volta a cobrar a comida', () => {
    const after = { ...ch4, seen: ['recado-orlando-1', 'recado-orlando'] };
    expect(INTERACTIONS.helenaTalk(after).lines[0].text).toContain('despensa');
  });

  it('uma entrega do capítulo 4 vem antes do recado', () => {
    const full = { ...ch4, seen: [...ch4.seen, 'food-a', 'food-b', 'food-c', 'food-d', 'food-e'] };
    expect(INTERACTIONS.helenaTalk(full).set.ch4Food).toBe(true);
  });
});
