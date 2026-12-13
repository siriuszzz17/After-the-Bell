import { describe, expect, it } from 'vitest';
import { drawBust, drawSprite } from '../src/graphics/charArt.js';
import { BUSTS } from '../src/graphics/bustArt.js';
import { CHARACTERS, FACINGS } from '../src/graphics/TextureGenerator.js';

const colors = (g) => new Set(g.cells.filter(Boolean));
const same = (a, b) => a.cells.join() === b.cells.join();

describe('arte dos personagens', () => {
  it('desenha todo personagem em toda direção, na grade de 32x48', () => {
    for (const [name, look] of Object.entries(CHARACTERS)) {
      for (const facing of FACINGS) {
        for (const frame of [0, 1, 2, 3]) {
          const g = drawSprite(look, facing, frame);
          expect([g.w, g.h], name).toEqual([32, 48]);
          expect(g.cells.filter(Boolean).length, name).toBeGreaterThan(250);
        }
      }
    }
  });
  it('pisca e anda', () => {
    const hero = CHARACTERS['hero-uniform'];
    expect(same(drawSprite(hero, 'down', 0), drawSprite(hero, 'down', 3))).toBe(false);
    expect(same(drawSprite(hero, 'down', 1), drawSprite(hero, 'down', 2))).toBe(false);
  });
  it('o protagonista desperto tem o olho cinza de pupila vermelha da tela de título', () => {
    for (const g of [drawSprite(CHARACTERS['hero-pure'], 'down', 0), drawBust(BUSTS['hero-pure'])]) {
      expect(colors(g)).toContain('#d83022'); // pupila
      expect(colors(g)).not.toContain('#08050b'); // sem esclera negra
    }
  });
  it('o retrato do desperto muda com a fala e pisca', () => {
    const look = BUSTS['hero-pure'];
    const base = drawBust(look);
    expect(same(base, drawBust(look, 'raiva'))).toBe(false);
    expect(same(base, drawBust(look, 'neutro', { blink: true }))).toBe(false);
    expect(same(base, drawBust(look, 'neutro', { talk: true }))).toBe(false);
  });
  it('desenha todo busto em 128x160, cada um diferente', () => {
    const seen = new Set();
    for (const look of Object.values(BUSTS)) {
      const g = drawBust(look);
      expect([g.w, g.h]).toEqual([128, 160]);
      seen.add(g.cells.join());
    }
    expect(seen.size).toBe(Object.keys(BUSTS).length);
  });
});
