import { describe, expect, it } from 'vitest';
import { MISSIONS } from '../src/data/missions.js';
import { elderStep } from '../src/logic/elderFlow.js';
import { BOSS_ICOR, LOST_ECHO_ICOR, TIER } from '../src/logic/icor.js';
import { LESSONS, nextLesson } from '../src/logic/quests.js';
import { createStoryState } from '../src/logic/StoryState.js';
import { awakenCore, canRefine, isFreeRefinement, REFINEMENTS } from '../src/systems/CoreSystem.js';

const story = (extra = {}) => ({ ...createStoryState(), metElder: true, ...extra, seen: ['treino-onda', ...(extra.seen ?? [])] });
const core = (stage, energy = 0) => ({ ...awakenCore(energy), stage });

describe('o Neutro não vem de graça', () => {
  it('só o primeiro refino é grátis', () => {
    expect(isFreeRefinement(core('quebrado'))).toBe(true);
    expect(isFreeRefinement(core('corrompido'))).toBe(false);
    expect(canRefine(core('corrompido', 0))).toBe(false);
  });

  it('depois das lições o velho manda para casa, sem refinar', () => {
    expect(elderStep(story({ seen: LESSONS }), core('corrompido', 9999))).toBe('sendHome');
    expect(elderStep(story({ seen: LESSONS, homeward: true }), core('corrompido', 9999))).toBe('goHome');
    expect(nextLesson(story({ seen: LESSONS }), core('corrompido'))).toBeNull();
  });

  it('com a farm aberta, pede caçada e Ícor', () => {
    const farm = { seen: LESSONS, homeward: true, farmOpen: true };
    const hunted = { ...farm, kills: { 'sombra-fraca': 8 } };
    expect(elderStep(story(farm), core('corrompido', 9999))).toBe('waitQuest');
    expect(elderStep(story(hunted), core('corrompido', 10))).toBe('waitEnergy');
    expect(elderStep(story(hunted), core('corrompido', REFINEMENTS.corrompido.energy))).toBe('ritual');
  });
});

describe('o Ícor não sobra', () => {
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  it('nenhum pagamento isolado fecha um refino', () => {
    const big = Math.max(...Object.values(BOSS_ICOR), ...Object.values(MISSIONS).map((m) => m.reward.icor ?? 0));
    expect(big).toBeLessThan(REFINEMENTS.corrompido.energy);
    expect(LOST_ECHO_ICOR).toBeLessThanOrEqual(60);
    expect(Math.max(...Object.values(TIER))).toBeLessThanOrEqual(3);
  });

  it('chefes e missões juntos não pagam a escada inteira', () => {
    const paid = sum(Object.values(BOSS_ICOR)) + sum(Object.values(MISSIONS).map((m) => m.reward.icor ?? 0));
    expect(paid).toBeLessThan(sum(Object.values(REFINEMENTS).map((r) => r.energy)) * 0.6);
  });
});
