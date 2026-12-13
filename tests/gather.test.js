import { describe, expect, it } from 'vitest';
import { CORE, createGather, inOpening, isDone, isHot, phaseOf, tick } from '../src/logic/gather.js';

const DT = 1 / 60;
// Um jogador atento: busca o pedaço frio mais perto, segura e solta quando o caminho está livre.
function bot(s) {
  if (s.held) {
    const open = phaseOf(s) < 2 || inOpening(s, Math.atan2(s.hand.y - CORE.y, s.hand.x - CORE.x), 0.35);
    return { holding: !open };
  }
  const calm = s.shards.filter((p) => p.mode === 'loose' && !isHot(s, p));
  calm.sort((a, b) => Math.hypot(a.x - s.hand.x, a.y - s.hand.y) - Math.hypot(b.x - s.hand.x, b.y - s.hand.y));
  if (!calm[0]) return { holding: false };
  return { target: { x: calm[0].x, y: calm[0].y }, holding: Math.hypot(calm[0].x - s.hand.x, calm[0].y - s.hand.y) < 20 };
}
function play(level, decide, seconds = 90) {
  let state = createGather(level);
  const events = [];
  let time = 0;
  for (; time < seconds && !isDone(state); time += DT) {
    state = tick(state, DT, decide(state));
    events.push(...state.events);
  }
  return { state, events, time };
}

describe('canalização: recolher o Ícor', () => {
  it('quem joga bem vence todos os níveis, passando pelas três fases', () => {
    for (let level = 0; level <= 4; level++) {
      const { state, events, time } = play(level, bot);
      expect(isDone(state)).toBe(true);
      expect(time).toBeGreaterThan(8);
      expect(time).toBeLessThan(60);
      expect(events.filter((e) => e === 'phase')).toHaveLength(2);
    }
  });

  it('não fazer nada, ou segurar sem soltar, não vence', () => {
    expect(play(0, () => ({}), 20).state.progress).toBe(0);
    expect(play(0, () => ({ holding: true, target: { x: 80, y: 100 } }), 20).state.progress).toBe(0);
  });

  const shard = { id: 1, x: 100, y: 250, vx: 0, vy: 0, mode: 'loose', age: 0, offset: 0 };
  const near = (extra) => ({ ...createGather(), hand: { x: 100, y: 250 }, shards: [shard], ...extra });

  it('pegar um pedaço instável queima a mão', () => {
    let state = near({ progress: 0.4 });
    state = { ...state, shards: [{ ...shard, offset: -state.t * 2 + Math.PI / 2 }] };
    expect(isHot(state, state.shards[0])).toBe(true);
    state = tick(state, DT, { holding: true });
    expect(state.events).toContain('burn');
    expect(state.held).toBe(false);
    expect(state.stun).toBeGreaterThan(0);
  });

  it('na última fase, o núcleo fechado devolve o pedaço', () => {
    let state = near({ progress: 0.75, spin: 0 }); // abertura virada para a direita, mão à esquerda
    state = tick(state, DT, { holding: true });
    const events = [];
    for (let i = 0; i < 60; i++) {
      state = tick({ ...state, spin: 0 }, DT, { holding: false });
      events.push(...state.events);
    }
    expect(events).toContain('bounce');
    expect(events).not.toContain('feed');
  });

  it('um pedaço perdido não apaga fase já vencida', () => {
    let state = { ...near({ progress: 1 / 3 }), shards: [{ ...shard, age: 99 }] };
    state = tick(state, DT, {});
    expect(state.events).toContain('lost');
    expect(state.progress).toBeCloseTo(1 / 3);
  });
});
