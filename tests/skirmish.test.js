import { describe, expect, it } from 'vitest';
import { enemyById } from '../src/data/enemies.js';
import { addFoe, createSkirmish, dashTile, isBasic, stepSkirmish } from '../src/logic/skirmish.js';

const open = () => true;
const DT = 1 / 60;
const hero = { x: 5, y: 5, face: 'right' };
const start = (enemy = 'sombra-fraca', x = 8, affinity = null, stage = 'quebrado') =>
  addFoe(createSkirmish({ stage, affinity }), { id: 'a', enemy: enemyById(enemy), x, y: 5 });

// roda a luta por `seconds`, mandando a mesma entrada (golpe e técnica só no primeiro quadro)
function run(state, seconds, input = {}, at = hero, walkable = open) {
  const events = [];
  for (let i = 0; i < seconds / DT; i++) {
    const out = stepSkirmish(state, { hero: at, attack: i === 0 && input.attack, skill: i === 0 ? input.skill : null }, DT, walkable);
    state = out.state;
    events.push(...out.events);
  }
  return { state, events };
}

describe('luta no próprio mapa', () => {
  it('só as sombras básicas lutam no mapa; chefes e sombras especiais continuam na arena', () => {
    for (const id of ['sombra-fraca', 'sombra-densa', 'sombra-espreitadora', 'sombra-carapaca']) expect(isBasic(enemyById(id))).toBe(true);
    for (const id of ['sombra-treino', 'sombra-ancestral', 'sentinela-da-mata', 'nobilis-1']) expect(isBasic(enemyById(id))).toBe(false);
  });

  it('a sombra vem atrás do herói e não atravessa parede', () => {
    const chased = run(start(), 1).state.foes[0];
    expect(chased.x).toBeLessThan(7);
    const walled = run(start(), 3, {}, hero, (x) => x >= 7).state.foes[0];
    expect(walled.x).toBeGreaterThanOrEqual(6.5);
  });

  it('dá a volta num obstáculo para alcançar o herói', () => {
    // um muro de pé em x=7, com passagem só em y=8
    const wall = (x, y) => !(x === 7 && y < 8) && x >= 0 && y >= 0 && x < 20 && y < 12;
    const { events } = run(start('sombra-fraca', 9), 8, {}, hero, wall);
    expect(events.some((e) => e.type === 'hurt')).toBe(true);
  });

  it('sai de cima do que estava no tile onde nasceu', () => {
    const moved = run(start(), 1, {}, hero, (x, y) => !(x === 8 && y === 5)).state.foes[0];
    expect(moved.x).toBeLessThan(7);
  });

  it('avisa antes do bote, e o bote machuca uma vez só', () => {
    const { state, events } = run(start('sombra-fraca', 6), 1.2);
    const names = events.map((e) => e.type);
    expect(names.indexOf('tell')).toBeGreaterThanOrEqual(0);
    expect(names.indexOf('tell')).toBeLessThan(names.indexOf('hurt'));
    expect(names.filter((t) => t === 'hurt')).toHaveLength(1);
    expect(state.hero.hp).toBeLessThan(state.hero.maxHp);
  });

  it('o golpe procura quem está perto, para qualquer lado; a carapaça engole metade', () => {
    const hit = (enemy, x, face = 'right') => {
      const { events } = run(start(enemy, x), DT, { attack: true }, { ...hero, face });
      return events.find((e) => e.type === 'hit')?.damage ?? 0;
    };
    expect(hit('sombra-fraca', 6)).toBeGreaterThan(0);
    expect(hit('sombra-fraca', 9)).toBe(0);
    expect(hit('sombra-fraca', 6.2, 'left')).toBeGreaterThan(0);
    expect(hit('sombra-carapaca', 6)).toBe(Math.round(hit('sombra-fraca', 6) / 2));
  });

  it('a sombra cai quando a vida acaba, e sem herói em pé a luta é perdida', () => {
    let state = start('sombra-fraca', 6);
    state.foes[0].hp = 1;
    const { events } = run(state, DT, { attack: true });
    expect(events).toContainEqual(expect.objectContaining({ type: 'down', id: 'a' }));
    state = start('sombra-fraca', 5.5);
    state.hero.hp = 1;
    expect(run(state, 2).events.some((e) => e.type === 'lost')).toBe(true);
  });

  it('a técnica pede afinidade e foco, e alcança de longe', () => {
    expect(run(start(), DT, { skill: 0 }).events.some((e) => e.type === 'cast')).toBe(false);
    const cast = run(start('sombra-fraca', 9, 'chamas', 'corrompido'), 1, { skill: 0 });
    expect(cast.events.some((e) => e.type === 'cast')).toBe(true);
    expect(cast.events.some((e) => e.type === 'hit')).toBe(true);
    expect(cast.state.hero.focus).toBeLessThan(cast.state.hero.maxFocus);
    const nobody = createSkirmish({ stage: 'corrompido', affinity: 'chamas' });
    expect(run(nobody, DT, { skill: 0 }).events.some((e) => e.type === 'cast')).toBe(true);
  });

  it('quem foge para longe é deixado em paz, menos quando a luta é da história', () => {
    const far = { ...hero, x: 30 };
    expect(run(start(), DT, {}, far).events.some((e) => e.type === 'gave')).toBe(true);
    const bound = addFoe(createSkirmish({ stage: 'quebrado' }), { id: 'b', enemy: enemyById('sombra-fraca'), x: 8, y: 5, bound: true });
    expect(run(bound, DT, {}, far).state.foes).toHaveLength(1);
  });

  it('o avanço da técnica para na parede', () => {
    expect(dashTile((x) => x < 7, { x: 5, y: 5 }, { dx: 1, dy: 0 }, 3)).toEqual({ x: 6, y: 5 });
  });
});
