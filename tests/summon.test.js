import { describe, expect, it } from 'vitest';
import { enemyById } from '../src/data/enemies.js';
import { FOE_ART } from '../src/graphics/foeArt.js';
import { FRAMES, shadowFrames } from '../src/graphics/foeSprite.js';
import { addFoe, createSkirmish, stepSkirmish } from '../src/logic/skirmish.js';
import { summonAt, summonPlan } from '../src/logic/summon.js';

const DT = 1 / 60;

describe('surgimento das sombras', () => {
  it('começa na poça e termina com o corpo inteiro e os fios recolhidos', () => {
    const start = summonAt(0);
    expect(start.reveal).toBe(0);
    expect(start.reach).toBe(0);
    const mid = summonAt(0.45);
    expect(mid.reach).toBeGreaterThan(mid.reveal);
    const end = summonAt(1);
    expect(end).toMatchObject({ reveal: 1, heat: 0, pool: 0, fade: 0 });
  });

  it('o corpo só cresce, nunca recua', () => {
    let last = 0;
    for (let i = 0; i <= 40; i++) {
      const { reveal } = summonAt(i / 40);
      expect(reveal).toBeGreaterThanOrEqual(last);
      last = reveal;
    }
  });

  it('os fios saem do chão e terminam dentro do corpo, iguais para a mesma semente', () => {
    const plan = summonPlan(7, 60, 80);
    expect(summonPlan(7, 60, 80)).toEqual(plan);
    for (const t of plan.tendrils) {
      expect(t.from[1]).toBe(0);
      expect(Math.abs(t.to[0])).toBeLessThanOrEqual(30);
      expect(t.to[1]).toBeLessThan(0);
      expect(t.to[1]).toBeGreaterThanOrEqual(-80);
    }
  });

  it('sombra ainda em formação não anda, não ataca e não apanha', () => {
    const hero = { x: 5, y: 5, face: 'right' };
    let state = addFoe(createSkirmish({ stage: 'quebrado' }), { id: 'a', enemy: enemyById('sombra-fraca'), x: 6, y: 5, born: 1 });
    const hp = state.foes[0].hp;
    for (let i = 0; i < 30; i++) state = stepSkirmish(state, { hero, attack: i === 0, skill: null }, DT, () => true).state;
    expect(state.foes[0]).toMatchObject({ x: 6, mode: 'chase', hp });
    for (let i = 0; i < 90; i++) state = stepSkirmish(state, { hero, attack: false, skill: null }, DT, () => true).state;
    expect(state.foes[0].mode).not.toBe('chase');
  });
});

describe('sprite da sombra no mapa', () => {
  it('cada espécie tem quadros do mesmo tamanho e um desenho só dela', () => {
    const seen = new Set();
    for (const id of Object.keys(FOE_ART)) {
      const frames = shadowFrames(id);
      expect(frames).toHaveLength(FRAMES);
      expect(new Set(frames.map((f) => `${f.w}x${f.h}`)).size, id).toBe(1);
      expect(frames[0].px.some((c) => c >= 0), id).toBe(true);
      seen.add(frames[0].px.join());
    }
    expect(seen.size).toBe(Object.keys(FOE_ART).length);
  });

  it('a Sentinela e a Ancestral são bem maiores que as comuns', () => {
    const tall = (id) => shadowFrames(id)[0].h;
    for (const id of ['sentinela', 'ancestral']) expect(tall(id)).toBeGreaterThan(tall('errante') * 1.6);
  });
});
