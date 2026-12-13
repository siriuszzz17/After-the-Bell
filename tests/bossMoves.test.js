import { describe, expect, it } from 'vitest';
import { BOSSES } from '../src/data/bosses.js';
import { MOVES } from '../src/data/bossMoves.js';
import { foeFor } from '../src/data/foes.js';
import { ATTACK_ART } from '../src/graphics/attackArt.js';
import { surface } from '../src/graphics/sculpt.js';
import { createArena, FLOOR, step } from '../src/logic/arena.js';

const GENERIC = ['aimed', 'ring', 'rain', 'charge', 'slam', 'sweep'];
const movesOf = (boss) => [...new Set(boss.phases.flat())];
// põe o golpe no instante do disparo e devolve o que nasceu
const cast = (boss, id, phase = 1) => {
  const base = createArena({ boss, stage: 'puro' });
  let s = { ...base, boss: { ...base.boss, phase, hp: phase === 2 ? base.boss.maxHp * 0.4 : base.boss.hp, act: id, t: 0, done: false, aim: { x: base.hero.x, y: base.hero.y - 22 } } };
  for (let i = 0; i < 200 && !s.boss.done && s.boss.act === id; i++) s = step(s, {}, 1 / 60).state;
  return s;
};
// roda o golpe sozinho, com o herói parado em x, e diz se ele apanhou
const hits = (boss, id, x) => {
  const base = createArena({ boss, stage: 'puro' });
  let s = { ...base, hero: { ...base.hero, x }, boss: { ...base.boss, act: id, t: 0, done: false, aim: { x, y: FLOOR - 22 } } };
  for (let i = 0; i < 360; i++) {
    const out = step(s, {}, 1 / 60);
    s = out.state;
    if (out.events.some((e) => e.type === 'hurt')) return true;
    if (!s.boss.act) s = { ...s, boss: { ...s.boss, rest: 99 } };
  }
  return false;
};

describe('golpes dos chefes', () => {
  it('cada chefe tem pelo menos cinco golpes só dele, nenhum genérico', () => {
    const owner = new Map();
    for (const [id, boss] of Object.entries(BOSSES)) {
      expect(movesOf(boss).length, id).toBeGreaterThanOrEqual(5);
      for (const move of movesOf(boss)) {
        expect(MOVES[move], `${id}/${move}`).toBeDefined();
        expect(GENERIC, `${id}/${move}`).not.toContain(move);
        expect(owner.get(move) ?? id, `${move} repetido`).toBe(id);
        owner.set(move, id);
      }
    }
  });
  it('todo golpe avisa antes, e tem desenho para tudo que solta', () => {
    for (const boss of Object.values(BOSSES)) {
      for (const id of movesOf(boss)) {
        expect(MOVES[id].tell, id).toBeGreaterThanOrEqual(0.5);
        const s = cast(boss, id);
        const born = [...s.shots, ...s.hazards, ...s.rings, ...s.pulls];
        expect(born.length > 0 || Boolean(MOVES[id].move), id).toBe(true);
        for (const thing of born) expect(ATTACK_ART[thing.look], `${id}: ${thing.look}`).toBeDefined();
      }
    }
  });
  it('todo golpe consegue acertar alguém parado em algum lugar', () => {
    for (const boss of Object.values(BOSSES)) {
      for (const id of movesOf(boss)) {
        const some = [40, 120, 228, 320, 420, 520, 600].some((x) => hits(boss, id, x));
        expect(some, id).toBe(true);
      }
    }
  });
  it('as sombras da arena também não soltam orbe genérico', () => {
    const foe = foeFor({ name: 'Sombra Ancestral', hp: 30, atk: 10, traits: [] });
    for (const id of movesOf(foe)) {
      const s = cast(foe, id);
      for (const thing of [...s.shots, ...s.hazards, ...s.rings]) expect(ATTACK_ART[thing.look], `${id}: ${thing.look}`).toBeDefined();
    }
  });
  it('o anel tem uma brecha por onde se passa', () => {
    const base = createArena({ boss: BOSSES.sineiro, stage: 'puro' });
    const ring = (gap) => ({ ...base, boss: { ...base.boss, rest: 99 }, rings: [{ x: base.hero.x - 100, y: base.hero.y - 22, r: 100, vr: 0, max: 400, gap, open: 0.4, dmg: 5, look: 'toll' }] });
    expect(step(ring(0), {}, 1 / 60).state.hero.hp).toBe(base.hero.hp);
    expect(step(ring(Math.PI), {}, 1 / 60).state.hero.hp).toBeLessThan(base.hero.hp);
  });
  it('da maré se escapa em qualquer laje, nas duas fases', () => {
    for (const phase of [1, 2]) {
      const [tide] = cast(BOSSES.afogada, 'mare', phase).hazards;
      expect(tide.y, `fase ${phase}`).toBeGreaterThanOrEqual(310 - 4);
    }
  });
  it('a teia prende e o puxão arrasta', () => {
    const base = createArena({ boss: BOSSES.afogada, stage: 'puro' });
    const calm = { ...base, boss: { ...base.boss, rest: 99 } };
    const free = step(calm, { right: true }, 0.1).state.hero.x;
    const web = { ...calm, hazards: [{ x: 0, y: FLOOR - 10, w: 640, h: 10, tell: 0, life: 2, dmg: 0, slow: true, look: 'webpatch' }] };
    expect(step(web, { right: true }, 0.1).state.hero.x).toBeLessThan(free);
    const pulled = { ...calm, pulls: [{ x: 600, y: 300, force: 120, life: 1, look: 'lure' }] };
    expect(step(pulled, {}, 0.1).state.hero.x).toBeGreaterThan(base.hero.x);
  });
});

describe('desenho dos golpes', () => {
  it('cada figura pinta alguma coisa', () => {
    for (const [look, art] of Object.entries(ATTACK_ART)) {
      const s = surface(art.w, art.h);
      art.paint(s);
      expect(s.px.some((c) => c >= 0), look).toBe(true);
    }
  });
});
