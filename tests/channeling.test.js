import { describe, expect, it } from 'vitest';
import { createChanneling, isDone, leakOf, phaseOf, surgeWarning, tick, zoneOf } from '../src/logic/channeling.js';

// Joga por `seconds`, decidindo a cada quadro se segura.
function play(level, decide, seconds = 90) {
  let state = createChanneling(level);
  const events = [];
  let time = 0;
  for (; time < seconds && !isDone(state); time += 1 / 60) {
    state = tick(state, 1 / 60, decide(state));
    if (state.event) events.push(state.event);
  }
  return { state, events, time };
}
const skilled = (s) => s.pressure + s.velocity * 0.22 < zoneOf(s).start + zoneOf(s).width / 2;

describe('canalização', () => {
  it('quem controla bem fecha a esfera em todos os níveis, passando pelas três fases', () => {
    for (let level = 0; level <= 4; level++) {
      const { state, events, time } = play(level, skilled);
      expect(isDone(state)).toBe(true);
      expect(time).toBeGreaterThan(11);
      expect(time).toBeLessThan(45);
      expect(events.filter((e) => e === 'phase')).toHaveLength(2);
      expect(events).toContain('surge');
    }
  });

  it('segurar sem parar estoura e não vence', () => {
    const { state, events } = play(0, () => true, 30);
    expect(isDone(state)).toBe(false);
    expect(events).toContain('burst');
    expect(state.progress).toBeLessThan(0.34);
  });

  it('não fazer nada não vence', () => {
    expect(play(0, () => false, 30).state.progress).toBeLessThan(0.2);
  });

  it('um estouro não apaga fase já vencida, e a faixa alarga um pouco', () => {
    let state = { ...createChanneling(), progress: 0.4, pressure: 1, strain: 0.89 };
    const width = zoneOf(state).width;
    state = tick(state, 1 / 60, true);
    expect(state.event).toBe('burst');
    expect(state.progress).toBeCloseTo(1 / 3);
    expect(zoneOf(state).width).toBeGreaterThan(width);
    expect(phaseOf(state)).toBe(1);
  });

  it('a faixa fica dentro da barra e o vazamento vai de 0 a 1', () => {
    let state = createChanneling(4);
    for (let i = 0; i < 1200; i++) {
      state = tick({ ...state, progress: 0.7 }, 1 / 30, i % 50 < 25);
      const { start, width } = zoneOf(state);
      expect(start).toBeGreaterThanOrEqual(0);
      expect(start + width).toBeLessThanOrEqual(1);
      expect(leakOf(state)).toBeGreaterThanOrEqual(0);
      expect(leakOf(state)).toBeLessThanOrEqual(1);
    }
  });

  it('o pico é avisado antes, e só a partir da segunda fase', () => {
    expect(surgeWarning({ ...createChanneling(), surge: 0.2 })).toBe(false);
    expect(surgeWarning({ ...createChanneling(), progress: 0.5, surge: 0.2 })).toBe(true);
  });
});
