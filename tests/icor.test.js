import { describe, expect, it } from 'vitest';
import { BOSS_ICOR, grant, tierOf } from '../src/logic/icor.js';
import { rewardFor } from '../src/logic/battle.js';
import { ENEMIES } from '../src/data/enemies.js';
import { awakenCore, REFINEMENTS } from '../src/systems/CoreSystem.js';

const core = (stage, energy = 0) => ({ ...awakenCore(energy), stage });

describe('Ícor sem farm', () => {
  it('lugares mais fundos rendem mais por sombra', () => {
    expect(tierOf('street')).toBe(1);
    expect(tierOf('wilds')).toBeGreaterThan(1);
    expect(tierOf('hospital')).toBeGreaterThanOrEqual(3);
    expect(tierOf('hospital-2')).toBe(tierOf('hospital'));
    expect(tierOf('cathedral')).toBeGreaterThan(tierOf('glass'));
  });

  it('a sombra da região dos sinos vale o triplo da mesma sombra na rua', () => {
    const weak = ENEMIES['sombra-fraca'];
    const street = rewardFor(weak, core('neutro'), () => 0.5, tierOf('street'));
    const deep = rewardFor(weak, core('neutro'), () => 0.5, tierOf('hospital'));
    expect(deep.energy).toBe(street.energy * 3);
  });

  it('Ícor de missão e de chefe entra inteiro, sem a eficiência do núcleo', () => {
    expect(grant(core('puro', 10), 500).rawEnergy).toBe(510);
  });

  it('o refino pede menos e cada chefe de sino paga uma boa parte dele', () => {
    expect(REFINEMENTS.neutro.energy).toBe(2000);
    expect(REFINEMENTS.energizado.energy).toBe(6000);
    expect(REFINEMENTS.puro.energy).toBe(15000);
    for (const id of ['enfermeira', 'condutor', 'afogada', 'sineiro']) expect(BOSS_ICOR[id]).toBeGreaterThanOrEqual(1500);
  });
});
