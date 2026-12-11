import { describe, expect, it } from 'vitest';
import { AFFINITY_INFO, POWERS } from '../src/data/powers.js';
import { createBattle, enemyAct, maxFocusOf, playerAct } from '../src/logic/battle.js';
import { AFFINITIES } from '../src/systems/CoreSystem.js';

const foe = { name: 'Sombra Errante', hp: 500, atk: 10, canFlee: true };
const fixed = { rng: () => 0.5, timing: 1 };
const fight = (affinity, stage = 'corrompido') => createBattle(stage, foe, affinity);

describe('affinity powers', () => {
  it('exist for every affinity, with a description for the old man to read', () => {
    for (const id of AFFINITIES) {
      expect(POWERS[id], id).toBeDefined();
      expect(AFFINITY_INFO[id], id).toBeTruthy();
    }
  });

  it('are locked without an affinity', () => {
    const state = fight(null);
    expect(state.player.maxFocus).toBe(0);
    const result = playerAct(state, 'power', fixed);
    expect(result.state.enemy.hp).toBe(500);
  });

  it('cost focus, and defending gives it back', () => {
    let state = fight('chamas');
    const focus = state.player.focus;
    state = playerAct(state, 'power', fixed).state;
    expect(state.player.focus).toBe(focus - 1);
    state = playerAct(state, 'guard', fixed).state;
    expect(state.player.focus).toBe(focus);
  });

  it('refuse to fire with no focus left', () => {
    let state = fight('luz');
    for (let i = 0; i < state.player.maxFocus; i++) state = playerAct(state, 'power', fixed).state;
    const hp = state.enemy.hp;
    const again = playerAct(state, 'power', fixed);
    expect(again.state.enemy.hp).toBe(hp);
  });

  it('hit harder and last longer with a better core', () => {
    const dealt = (stage) => 500 - playerAct(fight('chamas', stage), 'power', fixed).state.enemy.hp;
    expect(dealt('neutro')).toBeGreaterThan(dealt('corrompido'));
    expect(maxFocusOf('neutro')).toBeGreaterThan(maxFocusOf('corrompido'));
  });

  it('drain heals, light heals, flame burns, ice slows, lightning stuns, wind dodges', () => {
    const hurt = (affinity) => {
      const s = fight(affinity);
      return { ...s, player: { ...s.player, hp: 10 } };
    };
    expect(playerAct(hurt('sombras'), 'power', fixed).state.player.hp).toBeGreaterThan(10);
    expect(playerAct(hurt('luz'), 'power', fixed).state.player.hp).toBeGreaterThan(10);
    expect(playerAct(fight('chamas'), 'power', fixed).state.enemy.burn).toBeGreaterThan(0);
    expect(playerAct(fight('gelo'), 'power', fixed).state.enemy.slow).toBeGreaterThan(0);
    expect(playerAct(fight('relampago'), 'power', { rng: () => 0, timing: 1 }).state.enemy.stun).toBe(1);
    expect(playerAct(fight('vento'), 'power', fixed).state.player.evade).toBe(true);
  });

  it('make the enemy lose its turn, miss, or hit softer', () => {
    const enemyHit = (state) => state.player.maxHp - enemyAct(state, fixed).state.player.hp;
    const base = enemyHit(fight('gelo'));
    const iced = enemyHit(playerAct(fight('gelo'), 'power', fixed).state);
    expect(iced).toBeLessThan(base);
    expect(enemyHit(playerAct(fight('relampago'), 'power', { rng: () => 0, timing: 1 }).state)).toBe(0);
    expect(enemyHit(playerAct(fight('vento'), 'power', fixed).state)).toBe(0);
  });

  it('burn hurts the enemy on its own turn', () => {
    const lit = playerAct(fight('chamas'), 'power', fixed).state;
    const after = enemyAct(lit, fixed).state;
    expect(after.enemy.hp).toBeLessThan(lit.enemy.hp);
    expect(after.enemy.burn).toBe(lit.enemy.burn - 1);
  });
});
