import { describe, expect, it } from 'vitest';
import { SOUND_NAMES } from '../src/audio/recipes.js';
import { CAPTIVITY, CORRUPTION } from '../src/data/saga.js';
import { createFrame } from '../src/graphics/cinemaArt.js';
import { DRAMA } from '../src/graphics/dramaArt.js';

const paint = (art, t, calm = false) => {
  const f = createFrame();
  DRAMA[art](f, t, calm);
  return f.data;
};
const differ = (a, b) => a.reduce((n, v, i) => n + (v === b[i] ? 0 : 1), 0);
const all = [...CORRUPTION, ...CAPTIVITY];

describe('cutscenes pintadas', () => {
  it('cada quadro tem pintura e o texto cabe na faixa de legenda', () => {
    for (const panel of all) {
      expect(DRAMA[panel.art], panel.art).toBeTypeOf('function');
      expect(panel.text.length, panel.text).toBeLessThanOrEqual(120);
      if (panel.sound) expect(SOUND_NAMES).toContain(panel.sound);
    }
  });

  it('cada pintura cobre o quadro inteiro e se mexe no tempo', () => {
    for (const art of new Set(all.map((p) => p.art))) {
      const early = paint(art, 0.4);
      for (let i = 3; i < early.length; i += 4) if (early[i] !== 255) throw new Error(`${art} tem buraco`);
      expect(differ(early, paint(art, 2.9)), art).toBeGreaterThan(300);
      expect(() => paint(art, 9, true)).not.toThrow();
    }
  }, 60000);

  it('a corrupção termina no chefe que se enfrenta, e o cativeiro no despertar', () => {
    expect(CORRUPTION.length).toBeGreaterThanOrEqual(12);
    expect(CORRUPTION.at(-1).art).toBe('beast');
    expect(CAPTIVITY.at(-1).art).toBe('awaken');
  });
});
