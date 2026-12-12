import { describe, expect, it } from 'vitest';
import { createArena, FLOOR, step } from '../src/logic/arena.js';
import { BOSSES } from '../src/data/bosses.js';
import { SKILLS, skillsFor } from '../src/data/skills.js';

const idle = {};
const run = (state, input, seconds) => {
  let s = state;
  const events = [];
  for (let t = 0; t < seconds; t += 1 / 60) {
    const out = step(s, typeof input === 'function' ? input(s) : input, 1 / 60);
    s = out.state;
    events.push(...out.events);
  }
  return { s, events };
};
const arena = (extra) => createArena({ boss: BOSSES.enfermeira, stage: 'energizado', affinity: 'chamas', ...extra });

describe('técnicas', () => {
  it('cada afinidade tem três, liberadas pela classe do núcleo', () => {
    for (const a of ['sombras', 'luz', 'chamas', 'gelo', 'relampago', 'vento']) {
      expect(SKILLS.filter((s) => s.affinity === a), a).toHaveLength(3);
      expect(skillsFor(a, 'corrompido')).toHaveLength(1);
      expect(skillsFor(a, 'energizado')).toHaveLength(3);
    }
    expect(new Set(SKILLS.map((s) => s.name)).size).toBe(18);
  });
});

describe('arena', () => {
  it('pula, pula de novo no ar e volta ao chão', () => {
    let { s } = run(arena(), idle, 0.5);
    expect(s.hero.y).toBe(FLOOR);
    s = step(s, { jump: true }, 1 / 60).state;
    s = run(s, idle, 0.15).s;
    const first = s.hero.y;
    expect(first).toBeLessThan(FLOOR);
    s = step(s, { jump: true }, 1 / 60).state;
    expect(s.hero.vy).toBeLessThan(0);
    expect(step(s, { jump: true }, 1 / 60).state.hero.jumps).toBe(0);
    expect(run(s, idle, 2).s.hero.y).toBe(FLOOR);
  });
  it('a esquiva deixa intocável', () => {
    const s = step(arena(), { dash: true }, 1 / 60).state;
    const hit = { ...s, shots: [{ x: s.hero.x, y: s.hero.y - 16, vx: 0, vy: 0, r: 30, dmg: 10, life: 1, foe: true }] };
    expect(step(hit, idle, 1 / 60).state.hero.hp).toBe(s.hero.hp);
  });
  it('o golpe machuca o chefe ao alcance e devolve foco', () => {
    const base = arena();
    const s = { ...base, hero: { ...base.hero, focus: 0 }, boss: { ...base.boss, x: base.hero.x + 50, y: base.hero.y - 20, rest: 99 } };
    const out = step(s, { attack: true }, 1 / 60);
    expect(out.state.boss.hp).toBeLessThan(s.boss.hp);
    expect(out.state.hero.focus).toBeGreaterThan(0);
  });
  it('a técnica gasta foco, entra em recarga e acerta', () => {
    const s = arena();
    const out = step(s, { skill: 0 }, 1 / 60);
    expect(out.state.hero.focus).toBeLessThan(s.hero.focus);
    expect(out.state.hero.cool[0]).toBeGreaterThan(0);
    expect(run(out.state, idle, 2).s.boss.hp).toBeLessThan(s.boss.hp);
  });
  it('todo chefe ataca, entra na segunda fase e pode vencer ou ser vencido', () => {
    for (const [id, boss] of Object.entries(BOSSES)) {
      const s = createArena({ boss, stage: 'puro', affinity: 'sombras' });
      const lost = run(s, idle, 90);
      expect(lost.s.over, id).toBe('lost');
      const weak = { ...s, boss: { ...s.boss, hp: s.boss.maxHp * 0.4 } };
      expect(step(weak, idle, 1 / 60).state.boss.phase, id).toBe(2);
      const dying = { ...s, boss: { ...s.boss, hp: 0 } };
      expect(step(dying, idle, 1 / 60).state.over, id).toBe('won');
    }
  });
});
