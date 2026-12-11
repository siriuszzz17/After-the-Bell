import { describe, expect, it } from 'vitest';
import { createChanneling, cursorOf, isDone, press, tick, zoneOf } from '../src/logic/channeling.js';

// Coloca o cursor num ponto do percurso de ida.
const at = (state, position) => ({ ...state, phase: position });
const middle = (state) => zoneOf(state).start + zoneOf(state).width / 2;
const hit = (state) => press(at(state, middle(state)));
const miss = (state) => {
  const { start } = zoneOf(state);
  return press(at(state, start > 0.5 ? 0 : 1));
};

describe('channeling', () => {
  it('moves the cursor back and forth inside the bar, even after a long frame', () => {
    let state = createChanneling();
    const seen = [];
    for (let i = 0; i < 40; i++) {
      state = tick(state, 0.1);
      seen.push(cursorOf(state));
    }
    expect(Math.min(...seen)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...seen)).toBeLessThanOrEqual(1);
    expect(seen.some((v, i) => i && v < seen[i - 1])).toBe(true);
    expect(cursorOf(tick(state, 37))).toBeLessThanOrEqual(1);
  });

  it('is complete after three hits in the zone', () => {
    let state = createChanneling();
    for (let i = 0; i < 3; i++) {
      expect(isDone(state)).toBe(false);
      const result = hit(state);
      expect(result.hit).toBe(true);
      state = result.state;
    }
    expect(isDone(state)).toBe(true);
  });

  it('recoils a little on a miss, never below zero, and can still be completed', () => {
    const first = miss(createChanneling());
    expect(first.hit).toBe(false);
    expect(first.state.charge).toBe(0);

    const one = hit(createChanneling()).state;
    const recoiled = miss(one).state;
    expect(recoiled.charge).toBeLessThan(one.charge);
    expect(recoiled.charge).toBeGreaterThan(0);

    let state = recoiled;
    for (let i = 0; i < 3 && !isDone(state); i++) state = hit(state).state;
    expect(isDone(state)).toBe(true);
  });

  it('widens the zone a little after misses, up to a limit', () => {
    let state = createChanneling();
    const narrow = zoneOf(state).width;
    for (let i = 0; i < 4; i++) state = miss(state).state;
    const wide = zoneOf(state).width;
    expect(wide).toBeGreaterThan(narrow);
    for (let i = 0; i < 10; i++) state = miss(state).state;
    expect(zoneOf(state).width).toBe(wide);
    expect(zoneOf(state).start + wide).toBeLessThanOrEqual(1);
  });
});

describe('harder channeling', () => {
  it('narrows the zone and speeds the cursor up with the level', () => {
    const easy = createChanneling();
    const hard = createChanneling(1);
    expect(zoneOf(hard).width).toBeLessThan(zoneOf(easy).width);
    expect(tick(hard, 0.1).phase).toBeGreaterThan(tick(easy, 0.1).phase);
  });

  it('still gets completed with three clean hits', () => {
    let state = createChanneling(1);
    for (let i = 0; i < 3; i++) state = press(at(state, zoneOf(state).start + zoneOf(state).width / 2)).state;
    expect(isDone(state)).toBe(true);
  });
});
