import { describe, expect, it } from 'vitest';
import { ATTACK_TIME, blendPose, comboAfter, heroPose } from '../src/logic/heroPose.js';

const base = { moving: false, air: false, vy: 0, dash: 0, attack: null, cast: 0, hurt: 0, flip: 0, land: 0, time: 0, stride: 0 };
const numbers = (p) => Object.values(p).flat();

describe('pose do herói', () => {
  it('parado respira, correndo alterna as pernas', () => {
    expect(heroPose({ ...base, time: 0 }).legF).not.toEqual(heroPose({ ...base, time: 0.8 }).legF);
    const a = heroPose({ ...base, moving: true, stride: Math.PI / 2 });
    expect(Math.sign(a.legF[0])).toBe(-Math.sign(a.legB[0]));
  });
  it('o combo dá a volta em três e zera se demorar', () => {
    expect(comboAfter(null, 0.3)).toBe(0);
    expect(comboAfter(0, 0.3)).toBe(1);
    expect(comboAfter(2, 0.3)).toBe(0);
    expect(comboAfter(1, 2)).toBe(0);
  });
  it('cada golpe move a lâmina num arco grande e sem saltos', () => {
    for (const attack of [{ combo: 0, dir: 0 }, { combo: 1, dir: 0 }, { combo: 2, dir: 0 }, { combo: 0, dir: -1 }, { combo: 0, dir: 1 }]) {
      const angles = [];
      for (let t = 0; t <= ATTACK_TIME; t += 1 / 120) angles.push(heroPose({ ...base, attack: { ...attack, t } }).sword);
      const label = `${attack.combo}/${attack.dir}`;
      expect(Math.max(...angles) - Math.min(...angles), label).toBeGreaterThan(1);
      for (let i = 1; i < angles.length; i++) expect(Math.abs(angles[i] - angles[i - 1]), label).toBeLessThan(1.1);
    }
  });
  it('todas as poses dão números válidos, e a mistura vai de uma à outra', () => {
    for (const extra of [{}, { air: true, vy: -300 }, { air: true, vy: 300 }, { dash: 0.1 }, { cast: 0.2 }, { hurt: 0.2 }, { flip: 0.2 }, { land: 0.1 }]) {
      expect(numbers(heroPose({ ...base, ...extra })).every(Number.isFinite)).toBe(true);
    }
    const a = heroPose(base);
    const b = heroPose({ ...base, dash: 0.1 });
    expect(blendPose(a, b, 0).lean).toBeCloseTo(a.lean);
    expect(blendPose(a, b, 1).lean).toBeCloseTo(b.lean);
  });
});
