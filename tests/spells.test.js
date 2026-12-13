import { describe, expect, it } from 'vitest';
import { SKILLS, skillsFor } from '../src/data/skills.js';
import { AFFINITIES } from '../src/systems/CoreSystem.js';
import { createArena, step } from '../src/logic/arena.js';
import { addFoe, createSkirmish, stepSkirmish } from '../src/logic/skirmish.js';
import { BOSSES } from '../src/data/bosses.js';
import { ENEMIES } from '../src/data/enemies.js';
import { burstShow, castShow, castTime, shotShow } from '../src/logic/spellShow.js';
import { spellSprites } from '../src/graphics/spellSprites.js';

const at = { from: { x: 100, y: 300 }, to: { x: 400, y: 200 }, ground: 408 };

describe('técnicas por afinidade', () => {
  it('cada afinidade tem seis e uma suprema', () => {
    for (const a of AFFINITIES) {
      const list = SKILLS.filter((s) => s.affinity === a);
      expect(list).toHaveLength(7);
      expect(list.filter((s) => s.kind === 'ult')).toEqual([list[6]]);
    }
  });

  it('liberam uma ou duas a cada núcleo', () => {
    const count = (stage) => skillsFor('gelo', stage).length;
    expect(['quebrado', 'corrompido', 'neutro', 'energizado', 'puro', 'supremo'].map(count)).toEqual([0, 2, 4, 5, 6, 7]);
  });

  it('ids e nomes não se repetem', () => {
    expect(new Set(SKILLS.map((s) => s.id)).size).toBe(SKILLS.length);
    expect(new Set(SKILLS.map((s) => s.name)).size).toBe(SKILLS.length);
  });
});

describe('desenho das técnicas', () => {
  it('toda técnica tem coreografia própria, com sprites que existem e em número contido', () => {
    const seen = new Set();
    for (const skill of SKILLS) {
      const sprites = spellSprites(skill.affinity);
      const frames = [0.05, 0.3, 0.6].map((k) => castShow(skill, castTime(skill) * k, at));
      expect(frames.flat().length, skill.id).toBeGreaterThan(5);
      for (const items of frames) {
        expect(items.length, skill.id).toBeLessThanOrEqual(160);
        for (const item of items) if (item.k !== 'glow') expect(sprites[item.k]?.[item.v ?? 0], `${skill.id} ${item.k}`).toBeDefined();
      }
      seen.add(JSON.stringify(frames[1].map((i) => [i.k, Math.round(i.x), Math.round(i.y)])));
      expect(castShow(skill, castTime(skill) + 0.01, at)).toEqual([]);
    }
    expect(seen.size).toBe(SKILLS.length);
  });

  it('o glaciar é um piso com cristais retos que sobem do chão', () => {
    const skill = SKILLS.find((s) => s.id === 'glaciar');
    const early = castShow(skill, 0.2, at);
    const late = castShow(skill, 0.8, at);
    expect(late.some((i) => i.k === 'floor' && i.y === at.ground)).toBe(true);
    const spikes = late.filter((i) => i.k === 'spike');
    expect(spikes.length).toBeGreaterThan(6);
    expect(spikes.every((i) => !i.a && i.y >= at.ground - 4 && i.y <= at.ground + 12)).toBe(true);
    const height = (items) => Math.max(0, ...items.filter((i) => i.k === 'spike').map((i) => i.sy ?? i.s ?? 1));
    expect(height(late)).toBeGreaterThan(height(early));
  });

  it('a lança aponta para onde voa e o impacto solta fragmentos', () => {
    const skill = SKILLS.find((s) => s.id === 'estilhaco');
    const items = shotShow(skill, { x: 0, y: 0, vx: 0, vy: 100 }, 1);
    expect(items.filter((i) => i.k === 'lance').at(-1).a).toBeCloseTo(Math.PI / 2, 5);
    expect(items.some((i) => i.k === 'bolt')).toBe(false);
    expect(spellSprites(skill.affinity).lance).toHaveLength(1);
    expect(burstShow(skill, 10, 10, 0.1).filter((i) => i.k === 'bit').length).toBeGreaterThan(5);
  });

  it('cada afinidade pinta os próprios sprites, sem estourar a moldura', () => {
    const inks = AFFINITIES.map((a) => {
      const sprites = spellSprites(a);
      for (const [role, list] of Object.entries(sprites)) {
        for (const s of list) expect(s.px.some((c) => c >= 0), `${a} ${role}`).toBe(true);
      }
      return sprites.bolt[0].px.join(',');
    });
    expect(new Set(inks).size).toBe(AFFINITIES.length);
  });
});

describe('campo e suprema', () => {
  const run = (state, seconds, first) => {
    const events = [];
    for (let i = 0; i < seconds * 60; i++) {
      const out = step(state, i === 0 ? first : {}, 1 / 60);
      state = out.state;
      state.hero.hp = state.hero.maxHp;
      events.push(...out.events);
    }
    return { state, events };
  };
  const arena = (stage) => createArena({ boss: BOSSES.sineiro, stage, affinity: 'gelo' });

  it('o campo fere várias vezes e depois some', () => {
    const s = arena('neutro');
    s.boss.rest = 99;
    const index = s.skills.findIndex((k) => k.kind === 'field');
    const out = run(s, 2.5, { skill: index });
    expect(out.events.filter((e) => e.type === 'hit').length).toBeGreaterThan(2);
    expect(out.state.fields).toEqual([]);
  });

  it('a suprema só existe no Supremo e acerta de qualquer lugar', () => {
    expect(arena('puro').skills.some((k) => k.kind === 'ult')).toBe(false);
    const s = arena('supremo');
    s.boss.rest = 99;
    const before = s.boss.hp;
    const out = run(s, 3, { skill: 6 });
    expect(before - out.state.boss.hp).toBeGreaterThan(s.hero.power * 5);
  });

  it('no mapa o campo também fere em pulsos e não conta golpe a golpe', () => {
    let s = createSkirmish({ stage: 'neutro', affinity: 'gelo' });
    const enemy = Object.values(ENEMIES).find((e) => e.name === 'Sombra Densa');
    s = addFoe(s, { id: 'a', enemy, x: 4, y: 1 });
    const index = s.skills.findIndex((k) => k.kind === 'field');
    const events = [];
    for (let i = 0; i < 90; i++) {
      const out = stepSkirmish(s, { hero: { x: 1, y: 1, face: 'right' }, skill: i === 0 ? index : null }, 1 / 60, () => true);
      s = out.state;
      events.push(...out.events);
    }
    const hits = events.filter((e) => e.type === 'hit');
    expect(hits.length).toBeGreaterThan(1);
    expect(hits.every((e) => e.tick)).toBe(true);
  });
});

describe('barragem de lanças', () => {
  const FIRST = ['garra', 'lamina', 'brasa', 'estilhaco', 'faisca', 'navalha'];
  const fire = (affinity) => {
    let s = createArena({ boss: BOSSES.sineiro, stage: 'corrompido', affinity });
    s.boss.rest = 99;
    const events = [];
    let queued = 0;
    for (let i = 0; i < 150; i++) {
      const out = step(s, i === 0 ? { skill: 0 } : {}, 1 / 60);
      s = out.state;
      s.hero.hp = s.hero.maxHp;
      if (i === 0) queued = s.shots.filter((x) => !x.foe).length;
      events.push(...out.events.filter((e) => e.type === 'hit').map((e) => ({ ...e, frame: i })));
    }
    return { events, queued };
  };

  it('a primeira técnica de cada afinidade é uma barragem', () => {
    expect(SKILLS.filter((s) => s.kind === 'lance').map((s) => s.id)).toEqual(FIRST);
  });

  it('na arena são quatro lanças, uma depois da outra, cada uma com o seu dano', () => {
    for (const a of AFFINITIES) {
      const { events, queued } = fire(a);
      expect(queued, a).toBe(4);
      expect(events, a).toHaveLength(4);
      expect(new Set(events.map((e) => e.frame)).size, a).toBe(4);
    }
  });

  it('no mapa acertam quatro vezes, e a que sobra procura outra sombra', () => {
    const enemy = Object.values(ENEMIES).find((e) => e.name === 'Sombra Densa');
    let s = createSkirmish({ stage: 'corrompido', affinity: 'chamas' });
    s = addFoe(s, { id: 'a', enemy, x: 4, y: 1 });
    s.foes[0].born = 0;
    s.foes[0].hp = 1;
    s = addFoe(s, { id: 'b', enemy, x: 4, y: 3 });
    s.foes[1].born = 0;
    s.foes[1].hp = 9999;
    const events = [];
    for (let i = 0; i < 120; i++) {
      const out = stepSkirmish(s, { hero: { x: 1, y: 1, face: 'right' }, skill: i === 0 ? 0 : null }, 1 / 60, () => true);
      s = out.state;
      s.hero.hp = s.hero.maxHp;
      events.push(...out.events.filter((e) => e.type === 'hit'));
    }
    expect(events.map((e) => e.id)).toEqual(['a', 'b', 'b', 'b']);
  });
});
