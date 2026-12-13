import { describe, expect, it } from 'vitest';
import { createSneak, createSpray, eyesOf, tickSneak, tickSpray } from '../src/logic/tricks.js';

const DT = 1 / 60;
function play(create, tick, decide, seconds = 90) {
  let state = create();
  const events = [];
  let time = 0;
  for (; time < seconds && !state.done; time += DT) {
    state = tick(state, DT, decide(state));
    events.push(...state.events);
  }
  return { state, events, time };
}

describe('truque do extintor', () => {
  it('mirar nos olhos e dosar o jato cega a coisa', () => {
    let rest = false;
    const { state, time } = play(createSpray, tickSpray, (s) => {
      if (s.tank < 0.05) rest = true;
      if (s.tank > 0.7) rest = false;
      return { target: eyesOf(s), holding: !rest };
    });
    expect(state.done).toBe(true);
    expect(time).toBeLessThan(20);
  });

  it('jatear sem mirar esvazia e não vence', () => {
    const { state, events } = play(createSpray, tickSpray, () => ({ holding: true, target: { x: 60, y: 100 } }), 20);
    expect(state.done).toBe(false);
    expect(events).toContain('empty');
  });
});

describe('truque do carro', () => {
  it('andar só quando ele não olha chega à porta', () => {
    const { state, events } = play(createSneak, tickSneak, (s) => ({ holding: s.guard === 'away' }));
    expect(state.done).toBe(true);
    expect(events).not.toContain('caught');
  });

  it('andar sem parar é visto e não chega', () => {
    const { state, events } = play(createSneak, tickSneak, () => ({ holding: true }), 40);
    expect(state.done).toBe(false);
    expect(events).toContain('caught');
  });

  it('parado não chega', () => {
    expect(play(createSneak, tickSneak, () => ({}), 20).state.progress).toBe(0);
  });
});
