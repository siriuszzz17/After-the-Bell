import { describe, expect, it } from 'vitest';
import {
  createBattle, enemyAct, maxHpOf, playerAct, powerOf, rewardFor, timingMultiplier,
} from '../src/logic/battle.js';
import { ENEMIES, innerShadow } from '../src/data/enemies.js';
import { awakenCore, CORE_STAGES } from '../src/systems/CoreSystem.js';

const half = () => 0.5;
const weak = ENEMIES['sombra-fraca'];

describe('strength', () => {
  it('grows with the class of the core', () => {
    for (let i = 1; i < CORE_STAGES.length; i++) {
      expect(powerOf(CORE_STAGES[i])).toBeGreaterThan(powerOf(CORE_STAGES[i - 1]));
      expect(maxHpOf(CORE_STAGES[i])).toBeGreaterThan(maxHpOf(CORE_STAGES[i - 1]));
    }
  });

  it('rewards good timing and punishes a miss', () => {
    expect(timingMultiplier(0.5)).toBeGreaterThan(timingMultiplier(0.4));
    expect(timingMultiplier(0.4)).toBeGreaterThan(timingMultiplier(0.25));
    expect(timingMultiplier(0.25)).toBeGreaterThan(timingMultiplier(0.02));
    expect(timingMultiplier(0.02)).toBe(timingMultiplier(0.98));
  });
});

describe('a battle', () => {
  it('starts with everyone at full health, still going', () => {
    const state = createBattle('quebrado', weak);
    expect(state.player.hp).toBe(maxHpOf('quebrado'));
    expect(state.enemy.hp).toBe(weak.hp);
    expect(state.over).toBeNull();
  });

  it('hits harder with better timing, without mutating', () => {
    const state = createBattle('quebrado', ENEMIES['sombra-densa']);
    const good = playerAct(state, 'wave', { rng: half, timing: 1.8 });
    const bad = playerAct(state, 'wave', { rng: half, timing: 0.4 });
    expect(good.state.enemy.hp).toBeLessThan(bad.state.enemy.hp);
    expect(state.enemy.hp).toBe(ENEMIES['sombra-densa'].hp);
    expect(good.lines.length).toBeGreaterThan(0);
  });

  it('is won when the enemy runs out of health', () => {
    let state = createBattle('quebrado', weak);
    for (let i = 0; i < 20 && !state.over; i++) state = playerAct(state, 'wave', { rng: half, timing: 1.8 }).state;
    expect(state.over).toBe('won');
  });

  it('halves the next hit when guarding, and heals a little', () => {
    const base = createBattle('quebrado', ENEMIES['sombra-densa']);
    const hurt = { ...base, player: { ...base.player, hp: 20 } };
    const open = enemyAct(hurt, { rng: half }).state.player.hp;
    const guarded = playerAct(hurt, 'guard', { rng: half });
    expect(guarded.state.player.hp).toBeGreaterThan(20);
    const after = enemyAct(guarded.state, { rng: half }).state.player;
    expect(guarded.state.player.hp - after.hp).toBeLessThan(20 - open + guarded.state.player.hp - 20 + 1);
    expect(after.guard).toBe(false);
  });

  it('is lost when the player runs out of health', () => {
    let state = createBattle('quebrado', ENEMIES['sombra-ancestral']);
    for (let i = 0; i < 40 && !state.over; i++) state = enemyAct(state, { rng: half }).state;
    expect(state.over).toBe('lost');
  });

  it('lets you flee from ordinary enemies, never from the ones that forbid it', () => {
    const ok = playerAct(createBattle('quebrado', weak), 'flee', { rng: () => 0.1 });
    expect(ok.state.over).toBe('fled');
    const stay = playerAct(createBattle('quebrado', weak), 'flee', { rng: () => 0.99 });
    expect(stay.state.over).toBeNull();
    const boss = playerAct(createBattle('quebrado', innerShadow('quebrado')), 'flee', { rng: () => 0.1 });
    expect(boss.state.over).toBeNull();
  });

  it('does not let a finished battle go on', () => {
    const won = { ...createBattle('quebrado', weak), over: 'won' };
    expect(enemyAct(won, { rng: half }).state).toBe(won);
    expect(playerAct(won, 'wave', { rng: half, timing: 1 }).state).toBe(won);
  });
});

describe('enemies', () => {
  it('get stronger zone by zone', () => {
    const order = ['sombra-fraca', 'sombra-densa', 'sombra-ancestral'].map((id) => ENEMIES[id]);
    for (let i = 1; i < order.length; i++) {
      expect(order[i].hp).toBeGreaterThan(order[i - 1].hp);
      expect(order[i].atk).toBeGreaterThan(order[i - 1].atk);
    }
    expect(ENEMIES.cacador).toBeUndefined(); // os caçadores só entram mais adiante na história
  });

  it('give between 20 and 40 energy before the core takes its share', () => {
    for (const [id, enemy] of Object.entries(ENEMIES)) expect(enemy.energy, id).toEqual(id === 'sombra-treino' || id.startsWith('nobilis') ? [0, 0] : [20, 40]);
  });

  it('has an inner shadow that grows with the class and cannot be fled from', () => {
    const [first, second] = [innerShadow('quebrado'), innerShadow('corrompido')];
    expect(second.hp).toBeGreaterThan(first.hp);
    expect(second.atk).toBeGreaterThan(first.atk);
    expect(first.canFlee).toBe(false);
    expect(first.energy).toBeUndefined();
  });

  it('drops the grey seal only from the ancestral shadow', () => {
    expect(ENEMIES['sombra-ancestral'].drops).toEqual([{ item: 'selo-cinza', chance: 1 }]);
    expect(ENEMIES['sombra-ancestral'].canFlee).toBe(false);
    expect(ENEMIES['sombra-fraca'].drops ?? []).toEqual([]);
  });
});

describe('rewards', () => {
  it('rolls 20 to 40 energy, shared by the efficiency of the core', () => {
    const low = rewardFor(weak, awakenCore(0), () => 0);
    const high = rewardFor(weak, awakenCore(0), () => 0.999);
    expect([low.roll, high.roll]).toEqual([20, 40]);
    expect([low.energy, high.energy]).toEqual([20, 40]);
    const second = rewardFor(weak, { ...awakenCore(0), stage: 'corrompido' }, () => 0.999);
    expect(second.roll).toBe(40);
    expect(second.energy).toBe(32);
  });

  it('drops items by chance', () => {
    const elite = ENEMIES['sombra-ancestral'];
    expect(rewardFor(elite, awakenCore(0), () => 0.5).items).toEqual(['selo-cinza']);
    expect(rewardFor(weak, awakenCore(0), () => 0).items).toEqual([]);
  });
});
