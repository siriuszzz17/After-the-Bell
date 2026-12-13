import { describe, expect, it } from 'vitest';
import { RIFT_ART } from '../src/graphics/riftArt.js';
import { REGION_ART } from '../src/graphics/regionArt.js';
import { surface } from '../src/graphics/sculpt.js';

const paint = ([w, h, fn]) => {
  const s = surface(w, h);
  fn(s);
  return s.px.filter((c) => c >= 0).length;
};

describe('arte das masmorras e da fenda', () => {
  it('todo objeto pinta alguma coisa, sem erro', () => {
    for (const [id, entry] of Object.entries(RIFT_ART)) expect(paint(entry), id).toBeGreaterThan(40);
  });
  it('as zonas da fenda têm chão, parede e vazio', () => {
    for (const theme of ['glass', 'ruins', 'ash', 'cathedral']) {
      for (const part of ['floor', 'alt', 'face', 'top', 'water', 'edge']) {
        expect(paint(REGION_ART[`rg-${theme}-${part}`]), `${theme} ${part}`).toBe(32 * 32);
      }
    }
  });
});
