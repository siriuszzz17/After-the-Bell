import { describe, it, expect } from 'vitest';
import { paintReflection, paintCavern, paintCrystal, REFLECTION, CRYSTAL } from '../src/graphics/limboArt.js';

const filled = (s, x, y) => s.px[y * s.w + x] >= 0;

describe('arte do limbo', () => {
  it('o reflexo some no vidro antes das bordas, sem recorte à mostra', () => {
    const s = paintReflection();
    expect([s.w, s.h]).toEqual([REFLECTION.w, REFLECTION.h]);
    for (let x = 0; x < s.w; x++) expect(filled(s, x, 0) || filled(s, x, s.h - 1)).toBe(false);
    for (let y = 0; y < s.h; y++) expect(filled(s, 0, y) || filled(s, s.w - 1, y)).toBe(false);
    expect(filled(s, s.w >> 1, s.h >> 1)).toBe(true);
  });

  it('a caverna cobre a tela e o cristal tem o miolo pintado', () => {
    const cave = paintCavern();
    expect(cave.px.every((c) => c >= 0)).toBe(true);
    const crystal = paintCrystal();
    expect([crystal.w, crystal.h]).toEqual([CRYSTAL.w, CRYSTAL.h]);
    expect(filled(crystal, crystal.w >> 1, crystal.h >> 1)).toBe(true);
  });
});
