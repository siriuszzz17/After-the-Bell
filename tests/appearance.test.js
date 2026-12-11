import { describe, expect, it } from 'vitest';
import { heroLook, isPure } from '../src/logic/appearance.js';
import { awakenCore } from '../src/systems/CoreSystem.js';

describe('how the hero looks', () => {
  it('changes only from the pure core on', () => {
    expect(isPure(null)).toBe(false);
    for (const stage of ['quebrado', 'corrompido', 'neutro', 'energizado']) {
      expect(isPure({ ...awakenCore(0), stage })).toBe(false);
    }
    expect(isPure({ ...awakenCore(0), stage: 'puro' })).toBe(true);
    expect(isPure({ ...awakenCore(0), stage: 'supremo' })).toBe(true);
  });

  it('wears pajamas until dressed, the uniform after, and white hair when pure', () => {
    expect(heroLook({ isDressed: false }, null)).toBe('hero-pajama');
    expect(heroLook({ isDressed: true }, awakenCore(0))).toBe('hero-uniform');
    expect(heroLook({ isDressed: false }, { ...awakenCore(0), stage: 'puro' })).toBe('hero-pure');
  });
});
